// Mobile shell and WebGL garage integration checks against the built site.
// npm run build && node tests/layout.mjs
// Optional ENGINE=webkit WEBKIT_EXECUTABLE=... SHOTS=/tmp/... selects the engine and saves evidence.
// Simulated screen/zoom/inset changes do not replace independent testing on an iPhone.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {webkit,chromium} from 'playwright';
import chrome from '@sparticuz/chromium';
const root=fileURLToPath(new URL('../',import.meta.url));
const files=Object.fromEntries(['index.html','assets/crew.webp','assets/scenes.webp','assets/beijing.jpg','assets/jiangnan.jpg']
  .map(file=>[file,fs.readFileSync(path.join(root,file))]));
const shots=process.env.SHOTS;
if (shots) fs.mkdirSync(shots,{recursive:true});
const engines=process.env.ENGINE ? [process.env.ENGINE] : ['chromium','webkit'];
const errors=[];
function expect(ok,note) {
  if (!ok) {errors.push(note);console.error('FAIL',note);}
}
async function run(name) {
  const engine=name==='webkit'?webkit:chromium;
  const opts=engine===webkit?{executablePath:process.env.WEBKIT_EXECUTABLE||webkit.executablePath()}:
    {args:chrome.args,executablePath:await chrome.executablePath()};
  const browser=await engine.launch(opts);
  console.log(name,browser.version());
  try {
    const page=await browser.newPage({viewport:{width:393,height:708},screen:{width:393,height:852},
      hasTouch:true,isMobile:true,deviceScaleFactor:2,locale:'zh-CN'});
    page.setDefaultTimeout(18000);
    page.on('pageerror',e=>expect(false,name+' '+e.message.slice(0,180)));
    page.on('console',m=>{
      if(m.type()==='error'&&/WebGL|[Ff]ailed|[Ee]rror/.test(m.text())) expect(false,name+' '+m.text().slice(0,180));
    });
    await page.route('https://test.invalid/**',r=>{
      const uri=new URL(r.request().url()).pathname;
      const file=uri.endsWith('/')?'index.html':uri.split('/guangzhou-kart/').at(-1);
      if (!Object.hasOwn(files,file)) return r.fulfill({status:404});
      return r.fulfill({body:files[file],contentType:file.endsWith('.webp')?'image/webp':file.endsWith('.jpg')?'image/jpeg':'text/html;charset=utf-8'});
    });
    const open=async()=>{
      await page.goto('https://test.invalid/guangzhou-kart/');
      await page.locator('#crew button').first().waitFor();
      await page.evaluate(()=>document.fonts.ready);
    };
    const tap=sel=>page.locator(sel).tap();
    async function inspect(tag,scale=1) {
      const data=await page.evaluate(()=>{
        const v=visualViewport;
        const panel=document.querySelector('#garage').hidden?'home':'garage';
        const el=document.getElementById(panel);
        const app=document.getElementById('app');
        const issues=[],minor=[], list=[];
        const near=(a,b)=>Math.abs(a-b)<1.5;
        const r=app.getBoundingClientRect();
        if(!near(r.left,v.offsetLeft)||!near(r.top,v.offsetTop)||!near(r.width,v.width)||!near(r.height,v.height))issues.push('frame outside visual viewport');
        for(const e of el.querySelectorAll('button')){
          const b=e.getBoundingClientRect(), label=e.id||e.textContent.trim().slice(0,12);
          if(!(b.width>1&&b.height>1)) {issues.push(label+' hidden');continue;}
          if(b.left<v.offsetLeft-1||b.top<v.offsetTop-1||b.bottom>v.offsetTop+v.height+1||b.right>v.offsetLeft+v.width+1)issues.push(label+' clipped');
          const hit=document.elementFromPoint((b.left+b.right)/2,(b.top+b.bottom)/2);
          if(!e.contains(hit))issues.push(label+' covered at centre by '+(hit?.id||hit?.className||hit?.tagName||'nothing'));
          const min=Math.min(b.width,b.height)*v.scale;
          if(min<31.5)minor.push(label+' target '+Math.round(min)+'px');
          for(const [other,z] of list)if(Math.min(b.right,z.right)>Math.max(b.left,z.left)+2 && Math.min(b.bottom,z.bottom)>Math.max(b.top,z.top)+2)minor.push(label+' intersects '+other);
          list.push([label,b]);
        }
        if (panel==='home'){
          if(document.querySelectorAll('#crew button').length!==4)issues.push('four drivers missing');
          if(document.querySelectorAll('#tracks button').length!==5)issues.push('five tracks missing');
          if(document.querySelectorAll('#modes button').length!==4)issues.push('four modes missing');
          const a=document.querySelector('.brand').getBoundingClientRect(), u=document.querySelector('.utilities').getBoundingClientRect();
          if(Math.min(a.right,u.right)>Math.max(a.left,u.left)+1)minor.push('brand intersects settings');
        } else {
          const canvas=document.querySelector('#studio canvas'), b=canvas?.getBoundingClientRect();
          if(!canvas || !(b.width>100&&b.height>100) || canvas.width<100 || canvas.height<100)issues.push('missing 3D canvas');
        }
        return {panel,scale:v.scale,rect:[v.width,v.height].map(Math.round),issues,minor};
      });
      console.log(name,tag,data.panel,data.rect.join('x'),'scale',data.scale.toFixed(2),...data.minor);
      expect(Math.abs(data.scale-scale)<.04,name+' '+tag+' zoom');
      expect(data.issues.length===0,name+' '+tag+' '+data.issues.join(', '));
      if(shots) await page.screenshot({path:path.join(shots,name+'-'+tag+'.png'),scale:'css'});
    }
    async function resize(width,height,tag,edges=[0,0,0,0]){
      await page.setViewportSize({width,height});
      await page.evaluate(edges=>{
        const app=document.getElementById('app');
        for(const [i,k] of ['--t','--r','--b','--l'].entries())app.style.setProperty(k,edges[i]+'px');
        dispatchEvent(new Event('resize'));
      },edges);
      await page.waitForTimeout(290);
      await inspect(tag);
    }
    await open();
    await inspect('cold');
    await open();
    await inspect('reload');
    await resize(393,790,'portrait-safe',[47,0,34,0]);
    await resize(390,642,'phone12');
    await resize(320,500,'small');
    await resize(667,296,'wide-short');
    await resize(852,393,'wide-safe',[0,59,21,59]);
    await resize(844,322,'wide-bars',[0,47,21,47]);
    await resize(393,708,'rotated-back');
    if(engine===chromium) {
      const cdp=await page.context().newCDPSession(page);
      await cdp.send('Emulation.setPageScaleFactor',{pageScaleFactor:1.67});
      await page.waitForTimeout(240);await inspect('zoom',1.67);
      await cdp.send('Emulation.setPageScaleFactor',{pageScaleFactor:1});
    }else{
      await page.evaluate(()=>{
        const v=visualViewport;
        for(const [k,x] of Object.entries({width:235.33,height:423.95,scale:1.67,offsetLeft:68,offsetTop:94}))
          Object.defineProperty(v,k,{value:x,configurable:true});
        v.dispatchEvent(new Event('resize'));v.dispatchEvent(new Event('scroll'));
      });
      await page.waitForTimeout(240);await inspect('zoom-emulated',1.67);
      await page.evaluate(()=>{
        for(const k of ['width','height','scale','offsetLeft','offsetTop'])delete visualViewport[k];
        visualViewport.dispatchEvent(new Event('resize'));
      });
    }
    await page.waitForTimeout(210);
    await inspect('zoom-restored');
    for(const id of ['help','settings']){
      await tap('#'+id);await page.locator('#modal').waitFor();
      await tap('#close');await page.locator('#modal').waitFor({state:'hidden'});
    }
    for(const sel of ['#crew','#tracks','#modes']){
      for(const b of await page.locator(sel+' button').all()) {
        await b.tap();
        expect(await b.evaluate(e=>e.classList.contains('active')||e.getAttribute('aria-pressed')==='true'),name+' '+sel+' failed to select '+await b.textContent());
      }
    }
    await tap('#gallery');
    await page.locator('#studio canvas').waitFor();
    await page.waitForTimeout(410);
    await inspect('garage');
    const previous=await page.locator('#driver').textContent();
    await tap('#garNext');
    await page.waitForFunction(prev=>document.getElementById('driver').textContent!==prev,previous);
    await tap('#garPrev');
    await page.waitForFunction(prev=>document.getElementById('driver').textContent===prev,previous);
    await tap('#closeup');
    await page.waitForTimeout(400);
    await inspect('head');
    await resize(852,393,'head-wide',[0,59,21,59]);
    await tap('#closeup');
    await resize(844,322,'garage-landscape',[0,47,21,47]);
    await resize(320,500,'garage-small');
    await resize(393,790,'garage-safe',[47,0,34,0]);
    await tap('#pick');
    await page.locator('#home').waitFor();
    await inspect('picked');
    await tap('#gallery');
    await page.locator('#studio canvas').waitFor();
    await tap('#garExit');
    await page.locator('#home').waitFor();
    await inspect('back');
  } finally {await browser.close()}
}
for(const engine of engines){
  try {await run(engine)}catch(e){expect(false,engine+' '+e.message.slice(0,550))}
}
if(errors.length)throw new Error(errors.join('\n'));
console.log('Mobile layout checks passed');

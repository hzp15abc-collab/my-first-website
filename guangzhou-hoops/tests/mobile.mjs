// Real browser engines with touch-enabled mobile viewports, not physical devices.
// SHOTS=/tmp/hoops ENGINE=webkit WEBKIT_EXECUTABLE=... node tests/mobile.mjs
import {chromium,webkit} from 'playwright';
import chrome from '@sparticuz/chromium';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const root=fileURLToPath(new URL('../',import.meta.url));
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hoops-qa-')), file=path.join(dir,'index.html');
const shots=process.env.SHOTS;
if(shots)fs.mkdirSync(shots,{recursive:true});
const engines=process.env.ENGINE?[process.env.ENGINE]:['chromium','webkit'];
const base='https://hoops.test/my-first-website/guangzhou-hoops/';
const homeKeys=['#start','#studio','#venues','#challenges','#help','#records','#settings','#sound',...'135'.split('').map(n=>'[data-mode="'+n+'v'+n+'"]')];
const gameKeys=['#stick','#shoot','#drive','#pass','#pause'];
const wait=55000;

async function run(engine){
  assert.ok(['chromium','webkit'].includes(engine));
  const wk=engine==='webkit';
  const browser=wk?await webkit.launch({executablePath:process.env.WEBKIT_EXECUTABLE||webkit.executablePath()}):
    await chromium.launch({args:chrome.args,executablePath:await chrome.executablePath()});
  const issues=[];
  let p,cdp;
  const log=(...args)=>console.log(engine,...args);
  const check=()=>p.evaluate(()=>hoopsStatus());
  const state=screen=>p.waitForFunction(s=>s.includes(window.hoopsStatus?.().screen),[].concat(screen));
  const tap=selector=>p.locator(selector+':visible').first().tap();
  const tick=(seconds,dir)=>p.evaluate(([s,input])=>{hoopsTest.step(s,input);return hoopsStatus()},[seconds,dir]);
  const settled=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));
  const capture=async tag=>{
    await settled();
    const bytes=await p.screenshot({path:shots?path.join(shots,engine+'-'+tag+'.jpg'):undefined,type:'jpeg',quality:94,scale:'css'});
    // Detect black/pure white fallback canvases, including silent shader failure.
    if(['3v3','1v1','5v5','studio','head'].includes(tag)){
      const metrics=await p.evaluate(async ([data,head])=>{
        const im=new Image(); im.src='data:image/jpeg;base64,'+data; await im.decode();
        const c=document.createElement('canvas');c.width=90;c.height=56;
        const ctx=c.getContext('2d');ctx.drawImage(im,0,0,90,56);
        const pixels=ctx.getImageData(15,8,60,40).data;
        let visible=0;const colors=new Set();
        for(let i=0;i<pixels.length;i+=4){
          if(pixels[i]+pixels[i+1]+pixels[i+2]>143)visible++;
          colors.add(((pixels[i]>>4)<<8)+((pixels[i+1]>>4)<<4)+(pixels[i+2]>>4));
        }
        // A constant UV into the uniform atlas produced isolated black pixels
        // on arms in some WebKit drivers. Look for dark one-pixel holes
        // surrounded by lit skin in the shoulder bands of the 393×708 view.
        let spots=0;
        if(head){
          const W=c.width=im.width,H=c.height=im.height,stride=W*4;
          ctx.drawImage(im,0,0);
          const skin=ctx.getImageData(0,0,W,H).data;
          const near=[-4,4,stride,-stride,stride-4,stride+4,4-stride,-4-stride];
          for(let i=Math.ceil(H*.45)*stride;i<skin.length*.8;i+=4){
            if(Math.abs((i%stride)/stride-.5)<.39||skin[i]>85||skin[i+1]>75||skin[i+2]>75)continue;
            const count=near.filter(d=>{
              const j=i+d,r=skin[j],g=skin[j+1],b=skin[j+2];
              return r>126&&r-b>24&&r-g>14&&g>70&&g-b<42;
            }).length;
            if(count>=6)spots++;
          }
        }
        return [visible,colors.size,spots];
      },[bytes.toString('base64'),tag==='head']);
      assert.ok(metrics[2]<20,'shoulders show isolated dark pixels '+metrics[2]);
      assert.ok(metrics[0]>220&&metrics[1]>35,tag+' rendering anomaly '+metrics);
    }
  };
  async function layout(label,keys=homeKeys,scale=1){
    await settled();
    const data=await p.evaluate(keys=>{
      const v=visualViewport,bad=[],small=[];
      const app=document.querySelector('#app').getBoundingClientRect();
      const near=(a,b)=>Math.abs(a-b)<2;
      if(!(near(app.left,v.offsetLeft)&&near(app.top,v.offsetTop)&&near(app.width,v.width)&&near(app.height,v.height)))bad.push('app outside viewport');
      for(const sel of keys){
        const b=document.querySelector(sel);
        const r=b?.getBoundingClientRect();
        if(!r||!r.width||!r.height){bad.push(sel+' missing');continue}
        if(r.left<v.offsetLeft-2||r.top<v.offsetTop-2||r.right>v.offsetLeft+v.width+2||r.bottom>v.offsetTop+v.height+2)bad.push(sel+' clipped '+[r.x,r.y,r.width,r.height].map(Math.round));
        const h=document.elementFromPoint(r.left+r.width*.5,r.top+r.height*.5);
        if(!b.contains(h))bad.push(sel+' masked by '+(h?.id||h?.className||h?.tagName));
        if(Math.min(r.width,r.height)*v.scale<31.5)small.push(sel);
      }
      return {bad,small,scale:v.scale,w:v.width,h:v.height};
    },keys);
    log(label,Math.round(data.w)+'x'+Math.round(data.h),'scale',data.scale.toFixed(2),data.small.length?'small targets '+data.small.join(','):'');
    assert.ok(Math.abs(data.scale-scale)<.05,'unexpected page scale '+data.scale);
    assert.deepEqual(data.bad,[],label+' '+JSON.stringify(data.bad));
  }
  const resize=async(width,height)=>{
    await p.setViewportSize({width,height});
    await p.waitForFunction(([w,h])=>Math.abs(hoopsStatus().width-w)<2&&Math.abs(hoopsStatus().height-h)<2,[width,height],{timeout:6500}).catch(async err=>{
      log('resize mismatch',width,height,await p.evaluate(()=>({innerWidth,innerHeight,scale:visualViewport.scale,width:visualViewport.width,height:visualViewport.height})));
      throw err;
    });
    await settled();
  };
  const load=async()=>{
    await p.goto(base);await state('home');await p.evaluate(()=>document.fonts.ready);
  };
  const back=async()=>{await tap('[data-back]');await state('home')};
  async function ready(){
    await state(['count','game']);
    if((await check()).screen==='count')await tick(3.15);
    await state('game');
    await settled();
    const s=await check();
    const n=parseInt(s.mode,10)*2;
    assert.equal(Array.isArray(s.players)?s.players.length:s.players,n,'incorrect team size');
    assert.ok(s.draws>0&&s.triangles>1200,'missing geometry '+JSON.stringify(s));
    log(s.mode,s.draws+' draws',s.triangles+' triangles');
    return s;
  }
  async function begin(mode){
    await tap('[data-mode="'+mode+'"]');await tap('#start');
    const s=await ready();
    assert.equal(s.mode,mode);return s;
  }
  async function pause(){
    await tap('#pause');await state('pause');const s=await check();
    await p.waitForTimeout(250);assert.equal((await check()).time,s.time,'time moved while paused');
  }
  async function quit(){await tap('#quit');await state('home')}
  try{
    p=await browser.newPage({viewport:{width:393,height:708},screen:{width:393,height:852},deviceScaleFactor:1,locale:'zh-CN',hasTouch:true,isMobile:true});
    p.setDefaultTimeout(wait);
    p.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,250))});
    p.on('pageerror',e=>issues.push(e.message.slice(0,350)));
    await p.route('**/*',async r=>{
      const url=r.request().url().split(/[?#]/,1)[0];
      if(url==='https://hoops.test/favicon.ico')return r.fulfill({status:204});
      if(!url.startsWith(base)){issues.push('external dependency '+url.slice(0,85));return r.abort()}
      const name=decodeURIComponent(url.slice(base.length));
      if(!name||name==='index.html')return r.fulfill({path:file,contentType:'text/html;charset=utf-8'});
      const f=path.resolve(root,name);
      if(!f.startsWith(root)||!fs.existsSync(f)){issues.push('missing asset '+name);return r.fulfill({status:404})}
      return r.fulfill({path:f});
    });
    log(browser.version());
    cdp=wk?null:await p.context().newCDPSession(p);
    await load();
    await layout('cold');await capture('home');
    await load();await layout('reload');
    for(const [w,h] of [[390,642],[320,520],[667,294],[844,325],[852,393],[393,708]]){
      await resize(w,h);await layout('resize');
      if(w===852)await capture('wide');
    }
    // Test zoom before any tap. WebKit has no CDP emulation, so give its
    // visualViewport the measurements of a panned, magnified Safari view.

    if(cdp)await cdp.send('Emulation.setPageScaleFactor',{pageScaleFactor:1.67});
    else await p.evaluate(()=>{
      const v=visualViewport;
      for(const [k,x] of Object.entries({width:235.33,height:423.95,scale:1.67,offsetLeft:68,offsetTop:94}))
        Object.defineProperty(v,k,{value:x,configurable:true});
      v.dispatchEvent(new Event('resize'));v.dispatchEvent(new Event('scroll'));
    });
    await p.waitForTimeout(210);await layout('restored zoom',homeKeys,1.67);
    if(cdp)await cdp.send('Emulation.setPageScaleFactor',{pageScaleFactor:1});
    else await p.evaluate(()=>{
      for(const k of ['width','height','scale','offsetLeft','offsetTop'])delete visualViewport[k];
      visualViewport.dispatchEvent(new Event('resize'));
    });
    await p.waitForTimeout(210);await layout('normal');
    await tap('#sound');await tap('#sound');
    for(const id of ['settings','help','records','challenges']){
      await tap('#'+id);await state(id);if(shots)await capture(id);await back();
    }
    await tap('#studio');await state('studio');
    await tap('[data-player="0"]');
    await layout('studio',['#rotate','#focus']);
    await capture('studio');await tap('#focus');await p.waitForTimeout(460);await capture('head');
    const r=await p.locator('#rotate').boundingBox();
    const x=r.x+r.width*.5,y=r.y+r.height*.45;
    await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+r.width*.32,y,{steps:5});await p.mouse.up();
    if(shots)await capture('profile');
    await tap('[data-player="3"]');
    await resize(852,393);await p.waitForTimeout(360);if(shots)await capture('hun');
    await tap('#otherTeam');await tap('[data-player="8"]');
    await p.waitForTimeout(250);if(shots)await capture('away');
    await back();
    await resize(393,708);
    await begin('1v1');
    await layout('rotated game',gameKeys);await capture('portrait-game');
    await resize(852,393);if((await check()).screen==='pause')await tap('#resume');
    await state('game');await layout('landscape game',gameKeys);await capture('1v1');
    await pause();if(shots)await capture('paused');
    await tap('#resume');await state('game');
    await p.evaluate(()=>window.dispatchEvent(new Event('blur')));await state('pause');
    await tap('#retry');await ready();
    assert.deepEqual((await check()).score,[0,0]);
    // Trusted Chromium touch events exercise simultaneous steering, gathering,
    // and a cancelled gesture. A release after cancellation must not shoot.
    if(cdp){
      const point=async(selector,id)=>{
        const {x,y,width:w,height:h}=await p.locator(selector).boundingBox();
        return {x:x+w*.5,y:y+h*.5,id};
      };
      const a=await point('#stick',1),b=await point('#shoot',2);
      const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
      await send('touchStart',[a]);await send('touchMove',[{...a,x:a.x+24}]);
      await send('touchStart',[{...a,x:a.x+24},b]);
      const held=await tick(.16);
      assert.ok(held.charge>0,'simultaneous stick and shot not recognized');
      const strength=await p.evaluate(()=>Math.hypot(hoopsTest.game.input.x,hoopsTest.game.input.z));
      assert.ok(strength>.15,'steering was lost while gathering');
      await send('touchCancel',[]);
      assert.equal((await tick(.1)).charge,-1,'shoot remained held on cancellation');
      assert.equal(await p.evaluate(()=>hoopsTest.game.stats[0].fga),0,'cancelled shot counted');
      assert.ok(await p.evaluate(()=>Math.hypot(hoopsTest.game.input.x,hoopsTest.game.input.z)<.01),'steering stuck after cancellation');
    }
    await tap('#shoot');await tick(1.35);
    assert.ok(await p.evaluate(()=>hoopsTest.game.stats[0].fga>0),'shoot tap missed');
    await pause();await quit();
    for(const [mode,court] of [['3v3',1],['5v5',3]]){
      await tap('#venues');await state('venues');
      await tap('[data-venue="'+court+'"]');await state('home');
      const s=await begin(mode);assert.equal(s.court,court);
      await layout(mode,gameKeys);await capture(mode);
      await tap('#pass');await tick(.70);await tap('#drive');await tick(.38,{x:0,z:-1});
      await pause();await quit();
    }
    await layout('home after 3 matches');
    assert.deepEqual(issues,[]);log('passed');
  }catch(e){
    console.error(engine,'issues',issues,'status',await check().catch(()=>null));
    if(shots&&p)await p.screenshot({path:path.join(shots,engine+'-failure.jpg'),timeout:6000}).catch(()=>{});
    throw e;
  }finally{await browser.close()}
}
try{
  execFileSync('node',['build.mjs'],{cwd:root,env:{...process.env,HOOPS_TEST:file}});
  const production=path.join(root,'index.html');
  if(fs.existsSync(production))assert.ok(!fs.readFileSync(production,'utf8').includes('window.hoopsTest='),'test hook in production');
  for(const engine of engines)await run(engine);
}finally{fs.rmSync(dir,{recursive:true,force:true})}

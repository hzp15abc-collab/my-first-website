// Run after npm run build. Install Playwright WebKit for the second engine.
// HTML=... ORIGINAL=... VIEWPORT_SHOTS=/tmp/screens ENGINE=webkit node tests/viewport.mjs
import fs from 'node:fs';
import path from 'node:path';
import chrome from '@sparticuz/chromium';
import {chromium,webkit} from 'playwright';

const html=fs.readFileSync(process.env.HTML||'dist/index.html','utf8');
const original=process.env.ORIGINAL||(fs.existsSync('../kof95-guangzhou/index.html')?'../kof95-guangzhou/index.html':'/tmp/oldfull.html');
const shots=process.env.VIEWPORT_SHOTS;
if(shots)fs.mkdirSync(shots,{recursive:true});
const problems=[];
const check=(ok,message)=>{if(!ok){problems.push(message);console.error(message)}};
async function run(engine){
  const browser=await engine.launch(engine===webkit?{executablePath:webkit.executablePath()}:{args:chrome.args,executablePath:await chrome.executablePath()});
  try{
    const p=await browser.newPage({viewport:{width:393,height:708},isMobile:true,hasTouch:true,deviceScaleFactor:1});
    p.setDefaultTimeout(16000);
    const engineName=engine.name();
    p.on('pageerror',e=>check(false,engineName+' '+e.message.slice(0,200)));
    let pageHtml=html;
    await p.route('https://game.test/**',r=>r.fulfill(r.request().url().includes('kof95')?{path:original,contentType:'text/html'}:{body:pageHtml,contentType:'text/html'}));
    async function ready(){
      await p.waitForSelector('#loading[hidden]',{state:'attached'});
      await p.waitForSelector('#players button');
    }
    async function home(){
      await p.goto('https://game.test/jitou-3d/');
      await ready();
    }
    async function inspect(tag,expectedScale=1){
      const data=await p.evaluate(()=>{
        const v=visualViewport, left=v.offsetLeft, top=v.offsetTop;
        const mode=duel.state().mode;
        const q=mode==='home'?'#home button, #home .logo':'#game, #pause, #guide, #stick, #keys button, #skillrow button'+(duel.state().street?', #lock, #extra button':'');
        const trouble=[];
        for(const el of document.querySelectorAll(q)){
          const rect=el.getBoundingClientRect();
          const label=el.id||el.dataset.id||el.dataset.act||el.textContent.trim().slice(0,12);
          if(rect.width<=0||rect.height<=0){trouble.push(label+':hidden');continue}
          if(rect.left<left-1||rect.top<top-1||rect.right>left+v.width+1||rect.bottom>top+v.height+1)trouble.push(label+':cropped');
          if(el.matches('button,#stick')){
            const hit=document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2);
            if(!el.contains(hit))trouble.push(label+':covered by '+(hit?.id||hit?.className||hit?.tagName||'?'));
          }
        }
        if(mode==='fight'&&duel.state().street){
          const [clock,range]=['#clock','#range'].map(sel=>document.querySelector(sel).getBoundingClientRect());
          if(!range.width||!range.height)trouble.push('missing distance');
          if(Math.min(clock.right,range.right)>Math.max(clock.left,range.left)+1&&Math.min(clock.bottom,range.bottom)>Math.max(clock.top,range.top)+1)trouble.push('distance overlaps clock');
        }
        const cardCount=document.querySelectorAll('#players button').length;
        return {mode,scale:v.scale,visible:[v.width,v.height].map(Math.round),rotated:duel.state().rotated,cardCount,trouble};
      });
      const title=engineName+' '+tag;
      console.log(title, data.mode,data.visible.join('x'),data.scale.toFixed(2),data.rotated?'rotated':'');
      check(data.cardCount===8,title+' roster size '+data.cardCount);
      check(Math.abs(data.scale-expectedScale)<.05,title+' missing requested page scale');
      check(data.trouble.length===0,title+' '+data.trouble.join(', '));
      if(shots)await p.screenshot({path:path.join(shots,engineName+'-'+tag+'.png')});
    }
    async function resize(w,h,tag){
      await p.setViewportSize({width:w,height:h});
      await p.waitForTimeout(520);
      await inspect(tag);
    }
    await home();
    await inspect('cold');
    await p.reload();await ready();await inspect('reload');
    await resize(393,852,'toolbar-hidden');
    await resize(320,568,'small');
    await resize(568,320,'small-wide');
    await resize(852,393,'wide');
    await resize(393,708,'back');
    await p.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})));
    await p.waitForTimeout(520);await inspect('pageshow');
    await p.locator('#help').tap();
    check(await p.locator('#dialog select').evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=16),engineName+' small form text');
    await p.locator('#dialog .dismiss').tap();
    if(engine===chromium){
      // Chromium honors a magnified initial scale in a fixture. This exercises
      // the layout/visual mismatch, not the unknown cause on a real iPhone.
      pageHtml=html.replace(/<meta name="viewport" [^>]*>/,'<meta name="viewport" content="width=device-width,initial-scale=1.67,maximum-scale=5,user-scalable=yes,viewport-fit=cover">');
      await home();await inspect('zoom-first',1.67);
      await p.waitForTimeout(520);await inspect('zoom-settled',1.67);
      const client=await p.context().newCDPSession(p);
      await client.send('Emulation.setPageScaleFactor',{pageScaleFactor:1});
      await p.waitForTimeout(520);await inspect('zoom-reset');
    }
    if(engine===webkit){
      // Synthetic viewport inputs exercise scroll offsets too. Playwright's
      // desktop WebKit does not model iOS initial-scale restoration.
      await p.evaluate(()=>{
        const vv=visualViewport;
        for(const [k,value] of Object.entries({width:235.33,height:423.95,scale:1.67,offsetLeft:68,offsetTop:90})){
          Object.defineProperty(vv,k,{value,configurable:true});
        }
        vv.dispatchEvent(new Event('resize'));
        vv.dispatchEvent(new Event('scroll'));
      });
      await p.waitForTimeout(120);await inspect('offset-emulated',1.67);
      await p.evaluate(()=>{
        for(const k of ['width','height','scale','offsetLeft','offsetTop'])delete visualViewport[k];
        visualViewport.dispatchEvent(new Event('resize'));
      });
      await p.waitForTimeout(120);await inspect('offset-cleared');
    }
    if(process.env.HOME_ONLY)return;
    if(engine===chromium){pageHtml=html;await home()}
    await p.locator('[data-id=maoshen]').tap();
    await p.locator('#tab1').tap();await p.locator('[data-id=baolong]').tap();
    check(await p.evaluate(()=>duel.state().selected.join(',')==='maoshen,baolong'),engineName+' selection missed');
    async function begin(){
      await p.locator('#go').tap();
      await p.waitForFunction(()=>duel.state().mode==='fight'&&duel.engine.phase==='fight',null,{timeout:60000});
    }
    if(await p.locator('#streetmode').count()){
      await p.locator('#streetmode').tap();
      check(await p.evaluate(()=>duel.state().street&&document.querySelector('#streetmode').getAttribute('aria-pressed')==='true'),engineName+' street mode not selected');
      await begin();
      // Keep the CPU idle for reproducible camera movement, then put it back.
      await p.evaluate(()=>{
        const e=duel.engine;
        e.arena.cpuVector=null;
        e._decideCPU=()=>({});
        const update=e.update;
        e.update=function(dt,input){if(input?.punch)window.punchReceived=true;return update.call(this,dt,input)};
      });
      await inspect('street-portrait');
      // Chromium supports touch drags over CDP. WebKit uses native taps and
      // mouse pointer drags over the same canvas and joystick handlers.
      const client=engine===chromium?await p.context().newCDPSession(p):null;
      const point=async(type,x,y)=>{
        if(client)return client.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:type==='End'?[]:[{x,y,id:1}]});
        if(type==='Start'){await p.mouse.move(x,y);await p.mouse.down()}
        if(type==='Move')await p.mouse.move(x,y);
        if(type==='End')await p.mouse.up();
      };
      const camera=async(rotated)=>{
        await p.locator('#lock').tap();
        check(await p.evaluate(()=>duel.engine.arena.free),engineName+' free camera not enabled');
        const yaw=await p.evaluate(()=>duel.engine.arena.cameraYaw);
        const {width,height}=p.viewportSize();
        await point('Start',width/2,height/2);
        await point('Move',width/2+(rotated?0:110),height/2+(rotated?110:0));
        await point('End');
        await p.waitForTimeout(320);
        const state=await p.evaluate(()=>{const s=duel.engine.arena;return {angle:s.cameraYaw,dragging:s.dragging,free:s.free,locked:document.querySelector('#lock').textContent}});
        console.log(engineName,'camera',yaw,state);
        check(Math.abs(state.angle-yaw+.99)<.04&&state.free&&!state.dragging&&state.locked==='回正',engineName+' drag failed');
        await inspect(rotated?'street-drag-vertical':'street-drag-horizontal');
        await p.locator('#lock').tap();
        await p.waitForFunction(()=>{const s=duel.engine.arena;return !s.free&&!s.dragging&&!s.linger&&Math.cos(s.cameraYaw-s.yaw)>.999});
      };
      await camera(true);
      await resize(852,393,'street-wide');
      await camera(false);
      const {x,y,width,height}=await p.locator('#stick').boundingBox();
      const before=await p.evaluate(()=>duel.engine.arena.positions[0]);
      await point('Start',x+width*.87,y+height*.5);
      try{
        await p.waitForFunction(before=>{const f=duel.engine.arena.positions[0];return Math.hypot(f.x-before.x,f.z-before.z)>.18},before,{timeout:4500});
      }finally{await point('End')}
      await p.locator('[data-act=punch]').tap();
      await p.waitForFunction(()=>window.punchReceived);
      await inspect('street-moved');
      await p.evaluate(()=>{delete duel.engine._decideCPU;delete duel.engine.update;delete window.punchReceived});
      await p.locator('#pause').tap();await p.getByText('返回选人').tap();
      await p.locator('#classic').tap();
      await resize(393,708,'classic-selected');
      check(await p.evaluate(()=>!duel.state().street&&document.querySelector('#classic').getAttribute('aria-pressed')==='true'),engineName+' classic mode not selected');
    }
    await begin();
    check(await p.evaluate(()=>!duel.engine.arena)&&await p.locator('#lock').isHidden(),engineName+' street mode still active');
    await inspect('fight');
    check(await p.evaluate(()=>duel.state().rotated),engineName+' portrait not rotated');
    await resize(852,393,'fight-wide');
    check(await p.evaluate(()=>!duel.state().rotated),engineName+' landscape rotated');
    await resize(393,708,'fight-portrait');
    await p.locator('#pause').tap();await p.getByText('返回选人').tap();
    await inspect('returned');
  }finally{await browser.close()}
}
for(const engine of [chromium,webkit]){
  if(process.env.ENGINE&&process.env.ENGINE!==engine.name())continue;
  if(!process.env.ENGINE&&engine===webkit&&!fs.existsSync(webkit.executablePath())){console.warn('Skipping WebKit. Install using playwright install webkit.');continue}
  try{await run(engine)}catch(e){check(false,engine.name()+' '+e.message.slice(0,600))}
}
if(problems.length)process.exitCode=1;

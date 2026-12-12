// Desktop engines with mobile viewports. The unshipped test clock advances the
// same fixed-step integrator as requestAnimationFrame, without skipping physics.
import {chromium,webkit} from 'playwright';
import chrome from '@sparticuz/chromium';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const shots=process.env.SHOTS;
if(shots)fs.mkdirSync(shots,{recursive:true});
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'kart-tests-')),file=dir+'/test.html';
execFileSync('node',['build.mjs'],{env:{...process.env,KART_TEST:file}});
assert.ok(!fs.readFileSync('index.html','utf8').includes('window.kartTest='));
const engines=process.env.ENGINE?[process.env.ENGINE]:['chromium','webkit'];
async function run(engine){
 const wk=engine==='webkit';
 const b=wk?await webkit.launch({executablePath:process.env.WEBKIT_EXECUTABLE||webkit.executablePath()}):await chromium.launch({args:chrome.args,executablePath:await chrome.executablePath()});
 const issues=[];
 try{
  const p=await b.newPage({viewport:{width:393,height:708},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const tap=s=>p.locator(s).tap({timeout:45000}),check=()=>p.evaluate(()=>kartStatus());
  const step=(t,x={})=>p.evaluate(([t,x])=>{kartTest.step(t,x);return kartStatus()},[t,x]);
  const shot=async tag=>{
   const bytes=await p.screenshot({path:shots?path.join(shots,engine+'-'+tag+'.jpg'):undefined,type:'jpeg',quality:94,timeout:45000});
   if(['market','start','rotated','yumcha','river','beijing','jiangnan'].includes(tag)){
    const stats=await p.evaluate(async data=>{
     const im=new Image();im.src='data:image/jpeg;base64,'+data;await im.decode();
     const canvas=document.createElement('canvas');canvas.width=104;canvas.height=56;
     const ctx=canvas.getContext('2d');ctx.drawImage(im,0,0,104,56);
     const pix=ctx.getImageData(0,0,104,56).data;let bright=0,black=0;
     for(let i=0;i<pix.length;i+=4){const v=pix[i]+pix[i+1]+pix[i+2];if(v>294)bright++;if(v<69)black++}
     return {bright,black}
    },bytes.toString('base64'));
    assert(stats.bright>1150&&stats.black<2800,engine+' missing textures: '+tag+JSON.stringify(stats));
   }
  };
  const wait=phase=>p.waitForFunction(s=>kartStatus().phase===s,phase,{timeout:55000});
  p.setDefaultTimeout(45000);
  p.on('console',m=>{if(m.type()==='error')issues.push('ERR '+m.text().slice(0,250))});p.on('pageerror',e=>issues.push(e.message));
  await p.route('https://kart.test/**',r=>{const url=new URL(r.request().url());const item=url.pathname.slice(1);return r.fulfill(item?{path:item}:{path:file,contentType:'text/html;charset=utf-8'})});
  await p.goto('https://kart.test/');await p.evaluate(()=>document.fonts.ready);
  await tap('[data-driver="2"]');await tap('[data-mode="1"]');await tap('#start');
  async function ready(){
   await p.waitForFunction(()=>['count','race'].includes(kartStatus().phase));await step(4.4);await wait('race')
  }
  await ready();
  const ok=()=>p.evaluate(()=>[...document.querySelectorAll('#hud button')].every(b=>{if(b.hidden)return true;
    const r=b.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===b
  }));
  assert(await ok());await shot('rotated');
  await p.setViewportSize({width:852,height:393});await p.waitForFunction(()=>kartStatus().width===852);assert(await ok());
  await shot('market');
  await tap('#pause');await wait('pause');
  const stop=await check();await p.waitForTimeout(290);assert.equal((await check()).elapsed,stop.elapsed);
  await tap('#resume');await wait('race');
  if(!wk){
    const cdp=await p.context().newCDPSession(p);
    const pos=async(s,id)=>{const a=await p.locator(s).boundingBox();return {id,x:a.x+a.width/2,y:a.y+a.height/2}};
    const points=[await pos('[data-key="right"]',1),await pos('#slip',2),await pos('#burst',3)];
    const send=(what,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type:what,touchPoints});
    await send('touchStart',points);const held=await step(.18);assert(held.steer>.22);
    await send('touchEnd',[]);assert(Math.abs((await step(.48)).steer)<.02);
    // Interleave independent pointer IDs and cancellation, including a lift
    // between rendered frames. Captured pointers are already exercised above.
    const n=await p.evaluate(()=>{
      let cleared=0;const els=['[data-key="left"]','#slip','#burst'].map(s=>document.querySelector(s));
      for(let j=0;j<30;j++){
       for(const [i,b] of els.entries()){
        const id=100+j*3+i;
        b.setPointerCapture=()=>{};
        b.dispatchEvent(new PointerEvent('pointerdown',{pointerId:id,pointerType:'touch'}));
        delete b.setPointerCapture;
       }
       if(!els.every(b=>b.classList.contains('on')))throw Error('multitouch missing');
       for(const [i,b] of els.entries())b.dispatchEvent(new PointerEvent((i+j)%3===0?'pointercancel':'pointerup',{pointerId:100+j*3+i,pointerType:'touch'}));
       if(!els.some(b=>b.classList.contains('on')))cleared++
      }return cleared
    });assert.equal(n,30)
  }
  await p.evaluate(()=>window.dispatchEvent(new Event('blur')));await wait('pause');await tap('#retry');await ready();
  assert.equal((await check()).legs,0);
  for(let i=0;i<5;i++){
   const st=await check();assert.equal(st.route,i);assert.equal(st.driver,2);
   await shot(['start','yumcha','river','beijing','jiangnan'][i]);
   const end=await step(182);assert.equal(end.phase,'finish');assert.equal(end.lap,3);
   const points=await p.locator('#scoreList small').allTextContents();
   assert.equal(points.reduce((s,n)=>s+parseInt(n),0),11*(i+1));
   console.log(engine,'cup',i,end.elapsed.toFixed(2),points.join(' '));
   if(i===4)await shot('supper');
   if(i<4){await tap('#next');await ready()}
  }
  await tap('#ret');await wait('menu');
  await tap('[data-mode="2"]');await tap('[data-route="2"]');await tap('[data-driver="3"]');await tap('#start');await ready();
  assert.equal((await check()).driver,3);assert.equal(await p.evaluate(()=>kartTest.race.cars.length),1);
  await step(128);await wait('finish');await shot('time');
  assert.equal(await p.locator('#scoreList .scoreMember').count(),3);
  const best=await p.evaluate(()=>JSON.parse(localStorage.gzkart_v1v2best2));
  assert(best.time>90&&best.time<120&&best.path.length>600);
  await tap('#ret');await p.reload();await wait('menu');assert.match(await p.locator('#course').textContent(),/个人最佳/);
  await tap('[data-mode="0"]');await tap('[data-driver="1"]');await tap('#start');await ready();
  assert.equal((await check()).driver,1);
  await tap('#mute');await tap('#pause');await tap('#retire');await wait('menu');
  assert.deepEqual(issues,[]);console.log(engine,'passed game flow')
 }catch(e){console.error(engine,issues);throw e}finally{await b.close()}
}
try{for(const e of engines)await run(e)}finally{fs.rmSync(dir,{recursive:true,force:true})}

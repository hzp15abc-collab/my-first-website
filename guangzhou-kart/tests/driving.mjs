// End-to-end controls, next-frame item pickup, air boost, real HUD and finish.
// In the test-only build we stop RAF and precisely position a kart for each
// exercise. The regular physics loop still runs every intervening substep.
import {chromium,webkit} from 'playwright';
import chrome from '@sparticuz/chromium';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import {execFileSync} from 'node:child_process';
const shots=process.env.SHOTS;
if(shots)fs.mkdirSync(shots,{recursive:true});
const dir=fs.mkdtempSync(os.tmpdir()+'/kart-handling-'),file=dir+'/test.html';
execFileSync('node',['build.mjs'],{env:{...process.env,KART_TEST:file}});
async function check(engine){
 const b=engine==='webkit'?await webkit.launch({executablePath:process.env.WEBKIT_EXECUTABLE||webkit.executablePath()}):
   await chromium.launch({executablePath:await chrome.executablePath(),args:chrome.args});
 try{
  const issues=[];
  const p=await b.newPage({viewport:{width:852,height:393},hasTouch:true,isMobile:true,locale:'zh-CN'});
  p.setDefaultTimeout(50000);
  p.on('pageerror',e=>issues.push(e.message));
  await p.route('https://kart.test/**',r=>r.fulfill({path:new URL(r.request().url()).pathname.slice(1)||file}));
  const tap=sel=>p.locator(sel).tap();
  const shot=async name=>{if(shots)await p.screenshot({path:shots+'/'+engine+'-'+name+'.jpg',quality:94})};
  const step=(s,x)=>p.evaluate(([s,x])=>{kartTest.step(s,x);return kartStatus()},[s,x]);
  await p.goto('https://kart.test/?mode=3&route=3');
  await tap('#settings');await tap('[data-pref="hard"]');
  assert.match(await p.locator('[data-pref="hard"]').textContent(),/高手/);
  await tap('[data-pref="language"]');assert.match(await p.locator('[data-pref="language"]').textContent(),/粤语/);
  await tap('[data-pref="language"]');await tap('#close');
  await tap('#start');
  await p.waitForFunction(()=>kartStatus().phase==='count');
  const remain=await p.evaluate(()=>{kartTest.freeze();return kartTest.count});
  await step(remain-.64);
  assert.equal(await p.innerText('#slip strong'),'起步');
  await tap('#slip');await step(.02);
  assert(await p.evaluate(()=>kartTest.race.player.launchReady));
  await shot('launch');
  const started=await step(.73);assert.equal(started.phase,'race');assert(started.boost>.47);
  await step(1.12);assert(await p.locator('#banter').isVisible());await shot('items');
  await p.evaluate(()=>Object.assign(kartTest.race.player,{x:0,vx:0,s:kartTest.race.items.marks[0]-1,speed:30}));
  assert((await step(.12)).item>0);
  await tap('#bag');assert.equal((await step(.03)).item,0);
  await p.evaluate(()=>Object.assign(kartTest.race.player,{x:-3.45,vx:0,s:kartTest.track.ramps[0].s-3,speed:32}));
  await step(.22);assert.equal(await p.innerText('#slip strong'),'空喷');
  await tap('#slip');const airborne=await step(.24);
  assert(airborne.air>1&&airborne.boost>0);
  await shot('flight');const landed=await step(.64);
  assert.equal(landed.air,0);assert(landed.boost>0);
  await p.evaluate(()=>Object.assign(kartTest.race.player,{s:159,x:-1,vx:0,cooldown:0,speed:28,drift:true,driftDir:-1,charge:.64,driftHeld:true}));
  await step(.03);assert.equal(await p.innerText('#slip strong'),'双喷');
  await tap('#slip');await step(.05);
  assert(await p.evaluate(()=>!kartTest.race.player.doubleWindow&&kartTest.race.player.boost>.68));
  assert.equal((await step(180)).phase,'finish');
  await tap('#ret');
  await tap('[data-route="4"]');await tap('#start');
  await p.waitForFunction(()=>kartStatus().phase==='count');
  await p.evaluate(()=>{kartTest.freeze();kartTest.step(kartTest.count+1.41)});
  await shot('night');
  assert.equal((await step(180)).phase,'finish');
  assert.deepEqual(issues,[]);
  console.log(engine,'launch, Mandarin subtitles, items, air boost, landing, double tap and two new course finishes passed');
 }finally{await b.close()}
}
try{for(const e of process.env.ENGINE?[process.env.ENGINE]:['chromium','webkit'])await check(e)}
finally{fs.rmSync(dir,{recursive:true,force:true})}

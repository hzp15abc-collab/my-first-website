import chrome from '@sparticuz/chromium';import {chromium} from 'playwright';import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
const b=await chromium.launch({args:chrome.args,executablePath:await chrome.executablePath()});
const p=await b.newPage({viewport:{width:393,height:852},hasTouch:true,isMobile:true,deviceScaleFactor:1});
const errors=[];p.on('pageerror',e=>errors.push(e.stack));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,240))});
p.setDefaultTimeout(16000);
if(!process.env.FILE)await p.route('https://game.test/**',r=>r.fulfill({path:r.request().url().includes('kof95')?(process.env.ORIGINAL||(fs.existsSync('../kof95-guangzhou/index.html')?'../kof95-guangzhou/index.html':'/tmp/oldfull.html')):'dist/index.html',contentType:'text/html'}));
await p.goto(process.env.FILE||'https://game.test/jitou-3d/');
const snap=async n=>{await p.screenshot({path:'/tmp/gz'+n+'.jpg',quality:93,timeout:20000})};
const tap=s=>p.locator(s).tap();
const read=()=>p.evaluate(()=>[duel.state(),duel.engine.phase,duel.engine.fighters.map(f=>[f.id,f.state,f.hp,f.x]),duel.sound.getDiagnostics().musicKey,duel.sound.getDiagnostics().loadErrors]);
const client=await p.context().newCDPSession(p);
async function hit(selector,dx=0,dy=0,id=1){let {x,y,width:w,height:h}=await p.locator(selector).boundingBox();return {x:x+w*(.5+dx),y:y+h*(.5+dy),id}}
const touch=(type,...touchPoints)=>client.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints});
try{
await p.waitForSelector('#loading',{state:'hidden'});await tap('[data-id=maoshen]');await tap('#tab1');await tap('[data-id=baolong]');await tap('#arena');await tap('.stageChoice:nth-child(3)');await tap('#levels button:nth-child(2)');await snap('chosen');await tap('#go');
await p.waitForFunction(()=>duel.engine.phase==='fight');await p.evaluate(()=>{duel.engine._decideCPU=()=>({});window.inputs=[];const fn=duel.engine.update.bind(duel.engine);duel.engine.update=(dt,x)=>{inputs.push({...x});fn(dt,x)}});
console.log('start',await read());
await snap('turned');
const right=await hit('#stick',0,.37), punch=await hit('[data-act=punch]',0,0,2);
await touch('Start',right);await p.waitForTimeout(170);await touch('Start',right,punch);await p.waitForTimeout(200);await touch('End');
await p.waitForTimeout(430);console.log('dual',await read());
assert(await p.evaluate(()=>inputs.some(x=>x.right&&x.punch)));
await tap('#skillrow button:nth-child(4)');await p.waitForTimeout(220);console.log('skill',await read());
await tap('#pause');await snap('pause');await tap('#dialog .primary');
await tap('#guide');await snap('guide');await tap('#dialog .dismiss');await tap('#next');await p.waitForTimeout(250);
console.log('song',await read());
await p.setViewportSize({width:852,height:393});await p.waitForTimeout(360);await snap('wide');
await tap('#pause');await p.getByText('返回选人').tap();await snap('hwide');
await tap('#arena');await tap('.stageChoice:nth-child(4)');await tap('#tab0');await tap('[data-id=kun]');await tap('#go');
await p.waitForFunction(()=>duel.engine.phase==='fight');await snap('evening');
await p.evaluate(()=>duel.engine.fighters[0].power=100);
await tap('[data-act=super]');await p.waitForTimeout(280);await snap('super');console.log('end',await read());
console.log('errors',errors);assert.equal(errors.length,0);
}catch(e){console.log('FAIL',e.stack,errors);await snap('error');process.exitCode=1}
await b.close()

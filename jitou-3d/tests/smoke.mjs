import chrome from '@sparticuz/chromium';import {chromium} from 'playwright';import fs from 'node:fs';import path from 'node:path';
const b=await chromium.launch({args:chrome.args,executablePath:await chrome.executablePath()});
const p=await b.newPage({viewport:{width:393,height:852},hasTouch:true});
p.on('pageerror',e=>console.log('ERROR',e.stack));p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.type(),m.text().slice(0,560))});
p.setDefaultTimeout(9000);
if(!process.env.FILE)await p.route('https://game.test/**',r=>r.fulfill({path:r.request().url().includes('kof95')?(process.env.ORIGINAL||(fs.existsSync('../kof95-guangzhou/index.html')?'../kof95-guangzhou/index.html':'/tmp/oldfull.html')):'dist/index.html',contentType:'text/html'}))
await p.goto(process.env.FILE||'https://game.test/jitou-3d/');
const snap=async n=>{await p.screenshot({path:'/tmp/gz'+n+'.jpg',quality:92,timeout:18000})}
try{
await p.waitForSelector('#players button');await p.waitForSelector('#loading',{state:'hidden'});
await snap('portrait');await p.setViewportSize({width:1080,height:600});await p.waitForTimeout(220);await snap('home');
await p.locator('#go').click();await p.waitForTimeout(1600);await snap('intro');await p.waitForTimeout(2500);await snap('fight');
console.log(await p.evaluate(()=>[duel.state(),duel.engine.elapsed,duel.world()?.diagnostics(),duel.sound.getDiagnostics().loadErrors,duel.sound.getDiagnostics().musicKey]));
await p.keyboard.press('u');await p.waitForTimeout(320);await snap('special');
await p.locator('#pause').click();await p.getByText('返回选人').click();await p.locator('#gallery').click();await p.waitForTimeout(620);await snap('gallery');
await p.locator('#closer').click();await p.waitForTimeout(250);await snap('close');
}catch(e){console.log('test failure',e.message);console.log(await p.evaluate(()=>document.querySelector('#loadingtext')?.textContent));await snap('fail')}
await b.close()

import chrome from '@sparticuz/chromium';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const browser=await chromium.launch({args:chrome.args,executablePath:await chrome.executablePath()});
try{
 const errors=[];
 const p=await browser.newPage({viewport:{width:393,height:708},isMobile:true,hasTouch:true});
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://game.test/**',r=>{
   const path=new URL(r.request().url()).pathname.split('/jitou-3d/')[1];
   return r.fulfill({path:!path?'dist/standalone.html':path,contentType:!path||path.endsWith('html')?'text/html':path.endsWith('.png')?'image/png':'image/jpeg'})
 });
 const url='https://game.test/jitou-3d/review.html';
 await p.goto(url);
 for(const width of [320,393,852,1280]){
   await p.setViewportSize({width,height:width<600?800:640});
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   if(width===393)await p.screenshot({path:'/tmp/review-mobile.jpg',quality:92})
 }
 await p.setViewportSize({width:393,height:720});
 for(const id of ['versions','scenes']){
    const buttons=await p.locator('#'+id+' button').all();
    for(const [i,btn] of buttons.entries()){
      await btn.tap();await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
      assert.equal(await btn.getAttribute('aria-pressed'),'true');
      if(id==='scenes')assert.equal(await p.locator('#launch').getAttribute('href'),i===3?'./?v=2':'./?mode=street&stage='+i+'&v=2');
    }
 }
 await p.locator('nav a[href="#actors"]').tap();await p.waitForTimeout(900);
 await p.screenshot({path:'/tmp/review-cast.jpg',quality:92});
 assert.equal(await p.locator('#cast a').count(),8);
 await p.locator('#cast a').nth(3).tap();
 await p.waitForFunction(()=>window.duel?.state().mode==='view');
 await p.waitForTimeout(600);
 await p.screenshot({path:'/tmp/review-inspect.jpg',quality:92});
 assert.equal(await p.locator('#closer').innerText(),'全身');
 assert.equal(await p.locator('#showname').innerText(),'鸡霸');
 assert.deepEqual(errors,[]);
 console.log('Review OK: layout, comparisons, stage links, model deep link, no errors.');
}finally{await browser.close()}

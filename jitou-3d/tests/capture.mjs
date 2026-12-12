// Record the model renders and four in-game frames for review.html.
// The two viewport comparison PNGs are generated separately with viewport.mjs.
import chrome from '@sparticuz/chromium';
import {chromium} from 'playwright';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
fs.mkdirSync('evidence',{recursive:true});
const browser=await chromium.launch({args:chrome.args,executablePath:await chrome.executablePath()});
try{
 const p=await browser.newPage({viewport:{width:1000,height:520}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
   let callbacks=[],now=100;
   window.requestAnimationFrame=fn=>callbacks.push(fn);
   window.advance=()=>{now+=1000/60;const jobs=callbacks;callbacks=[];jobs.forEach(fn=>fn(now))};
 });
 await p.goto(pathToFileURL('dist/standalone.html').href);
 await p.waitForFunction(()=>window.duel&&document.getElementById('loading').hidden,null,{polling:100});
 const ids=await p.evaluate(async()=>{
   const ids=[...document.querySelectorAll('.pick')].map(c=>c.dataset.id);
   const grid=document.createElement('div');
   grid.id='models';grid.style='position:fixed;inset:0 auto auto 0;z-index:90;display:grid;grid-template-columns:repeat(4,240px);background:#121b31';
   document.body.appendChild(grid);
   for(const id of ids){
     const img=new Image();img.style='width:240px;height:250px;object-fit:cover;background:radial-gradient(circle at 76% 32%,#365776,#0d1425 80%);';
     img.src=duel.world().bust(id);grid.appendChild(img);await img.decode()
   }
   return ids;
 });
 console.log(ids);
 const snap=path=>({path:'evidence/'+path+'.jpg',quality:94,timeout:30000});
 await p.screenshot({...snap('portraits'),clip:{x:0,y:0,width:960,height:500}});
 await p.evaluate(()=>document.getElementById('models').remove());
 for(const [stage,a,b,n] of [[0,2,3,'rain'],[1,0,1,'sun'],[2,7,4,'night'],[0,5,6,'classic']]){
   await p.evaluate(([stage,a,b,n])=>{
     const $=id=>document.getElementById(id),all=sel=>[...document.querySelectorAll(sel)];
     duel.home();duel.sound.enabled=false;
     $(n==='classic'?'classic':'streetmode').click();
     $('tab0').click();all('.pick')[a].click();$('tab1').click();all('.pick')[b].click();
     $('arena').click();all('.stageChoice')[stage].click();$('go').click();
     const k=duel.engine;
     for(let i=0;i<152&&k.phase==='intro';i++)k.update(1/60,{});
     k._decideCPU=()=>({});
     for(let i=0;i<54;i++)k.update(1/60,i<28?{forward:true,right:n==='classic'}:{});
     if(n==='rain'||n==='classic'){
       for(let i=0;i<26;i++)k.update(1/60,{special:i===0});
     }
     if(n==='night')k.arena.pan(.38);
     for(let i=0;i<12;i++)advance();
     delete k._decideCPU;
   },[stage,a,b,n]);
   await p.screenshot(snap(n))
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}

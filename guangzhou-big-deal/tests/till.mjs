// Real mix for a receipt. Render each effect into a stereo buffer at its
// own timeline position without waiting for a hardware audio device.
import {build} from 'esbuild'
import {webkit,chromium} from 'playwright'
import chrome from '@sparticuz/chromium'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const js=(await build({stdin:{contents:"import {cashShot} from './src/cashShow.js';import {Band} from './src/music.js';window.mixer={cashShot,Band}",resolveDir:process.cwd()},format:'iife',bundle:true,write:false})).outputFiles[0].text
const scenes=[
 ['buy',2.8,{type:'buy',amount:78},'pay stamp cash open'],
 ['upgrade',3.6,{type:'upgrade',amount:35},'pay stamp hammer hammer hammer stamp open'],
 ['rent',3,{type:'rent',id:2,other:0,amount:31,gross:31},'cash rent'],
 ['pay',3,{type:'rent',other:4,amount:38,gross:38},'whoosh pay'],
 ['free',3,{type:'rent',other:4,amount:0,gross:15},'open'],
 ['subsidy',3,{type:'rent',id:3,other:0,amount:0,gross:15},'open rent'],
 ['demolish',3.2,{type:'demolish'},'stamp hammer hammer tear stamp'],
 ['restore',2.8,{type:'restore',amount:-5},'pay stamp hammer hammer hammer stamp open']
]
for(const engine of (process.env.ENGINE?[process.env.ENGINE]:['webkit','chromium'])){
 const b=engine==='webkit'?await webkit.launch({executablePath:process.env.WEBKIT_EXECUTABLE||webkit.executablePath()}):await chromium.launch({args:chrome.args,executablePath:await chrome.executablePath()})
 try{
  const page=await b.newPage({viewport:{width:390,height:450}})
  await page.route('**/*',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"><main style="width:390px;height:440px"></main></body>'}))
  await page.goto('https://local.test/')
  await page.addScriptTag({content:js})
  for(const [key,duration,event,sequence] of scenes){
   const result=await page.evaluate(async({duration,event,exporting})=>{
     const {cashShot,Band}=mixer,ctx=new OfflineAudioContext(2,duration*48000,48000)
     const Base=window.AudioContext
     window.AudioContext=function(){return ctx}
     const band=new Band()
     band.opts={fx:true,music:false,voice:false}
     band.scene='old';band.wake=band.watch=()=>{}
     band.unlock()
     window.AudioContext=Base
     let current=0
     Object.defineProperty(ctx,'currentTime',{get:()=>current,configurable:true})
     const cues=[]
     const view=cashShot(document.querySelector('main'),{hero:0,players:[{cash:150}]},{tile:6,id:0,...event},{before:228,fx:key=>{cues.push(key);band.cue(key)}})
     for(let i=0;i<=100;i++){
       current=duration*i/100
       view.update(i/100);view.update(i/100)
     }
     view.dispose()
     delete ctx.currentTime
     ctx.removeEventListener('statechange',band.stateChange)
     const buf=await ctx.startRendering()
     const pcm=new Int16Array(buf.length*2)
     let peak=0,sq=0
     for(let c=0;c<2;c++){
       const samples=buf.getChannelData(c)
       for(let i=0;i<samples.length;i++){
         const s=samples[i];peak=Math.max(peak,Math.abs(s));sq+=s*s
         pcm[2*i+c]=Math.round(s*32767)
       }
     }
     let audio=''
     if(exporting){
       const bytes=new Uint8Array(pcm.buffer)
       for(let i=0;i<bytes.length;i+=12000)audio+=String.fromCharCode(...bytes.subarray(i,i+12000))
     }
     return {cues:cues.join(' '),peak,rms:Math.sqrt(sq/pcm.length),audio:btoa(audio)}
   },{duration,event,exporting:!!process.env.TILL_PCM})
   assert.equal(result.cues,sequence)
   assert.ok(result.peak<1&&result.peak>.015&&result.rms>.0001)
   console.log(engine,key,sequence,result.peak.toFixed(3),result.rms.toFixed(4))
   if(process.env.TILL_PCM){
     mkdirSync(process.env.TILL_PCM,{recursive:true})
     writeFileSync(process.env.TILL_PCM+'/'+key+'.raw',Buffer.from(result.audio,'base64'))
   }
  }
 }finally{await b.close()}
}

// node tests/audio.mjs [--quick] — exercises only sound.js, no game or GPU.
// Web Audio is real Chromium here. The voice inventories and offline clock are fixtures.
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import chrome from '@sparticuz/chromium';

const source=await readFile(new URL('../src/sound.js',import.meta.url),'utf8');
const quick=process.argv.includes('--quick'), errors=[];
const browser=await chromium.launch({
  executablePath:process.env.CHROMIUM_PATH||await chrome.executablePath(),
  args:[...chrome.args,'--autoplay-policy=no-user-gesture-required']
});
try {
  const page=await browser.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  await page.evaluate(async src=>{
    const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
    window.createSound=(await import(url)).createSound;
    URL.revokeObjectURL(url);
  },source);

  const voices=await page.evaluate(()=>{
    const outputs=[];
    window.AudioContext=window.webkitAudioContext=undefined;
    window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
    for(const list of [[],['zh-HK:remote'],['zh-CN','zh-TW','en-US'],['zh_HK'],
      ['zh-Hant-HK'],['zh-CN','yue-Hans-CN','zh-HK']]){
      const spoken=[];
      Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
        getVoices:()=>list.map(entry=>({lang:entry.split(':')[0],name:entry,localService:!entry.endsWith(':remote')})),
        speak:u=>spoken.push(u.lang),cancel(){}
      }});
      const s=createSound();
      s.say('未开声');s.unlock();s.say('就到喇！');s.say('唔该晒');s.pause();s.dispose();
      outputs.push(spoken);
    }
    return outputs;
  });
  assert.deepEqual(voices,[[],[],[],['zh_HK'],['zh-Hant-HK'],['yue-Hans-CN']]);

  // Reload to restore the browser's real audio constructors.
  await page.reload();
  const live=await page.evaluate(async src=>{
    const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
    window.createSound=(await import(url)).createSound;
    URL.revokeObjectURL(url);
    const Native=window.AudioContext, sleep=ms=>new Promise(r=>setTimeout(r,ms));
    let ctx, n=0;
    window.AudioContext=class extends Native{
      constructor(){super();ctx=this}
      createBufferSource(){n++;return super.createBufferSource()}
    };
    async function check(state){
      for(let i=0;i<100&&ctx.state!==state;i++)await sleep(10);
      if(ctx.state!==state)throw Error('Expected '+state+', got '+ctx.state);
    }
    const s=createSound();
    s.mode('menu');await sleep(400);
    if(ctx)throw Error('Audio device opened before the gesture');
    s.unlock();await check('running');
    s.mode('count',2);s.set({fx:false});const before=n;s.event('click');
    if(n!==before)throw Error('Muted click');
    s.set({fx:true});s.event('click');s.event('beep');s.mode('race',2);s.event('go');
    const effects=['lap','finish','drift','mini','boost','food','hit','pass','wall','win','lose'];
    for(const cue of effects){
      const count=n;s.tick(30,true,true,3);s.event(cue);
      if(n<=count)throw Error('Missing sound '+cue);
      await sleep(45);
    }
    for(let i=0;i<10;i++){
      s.pause();await check('suspended');s.resume();await check('running');
    }
    s.set({music:false,fx:false});s.set({music:true,fx:true});
    s.mode('finish');s.event('win');s.mode('off');s.dispose();await check('closed');
    return {voices:6,events:effects.length+3,restarts:10};
  },source);
  console.log('Audio lifecycle and speech selection passed',live);

  // Schedule on a clock advanced in 50 ms steps. OfflineAudioContext then renders
  // each complete mix. Check both channels for NaN, clipping, and silence.
  const rows=[];
  for(const stage of (quick?[-1,0,4,5]:[-1,0,1,2,3,4,5])){
    const row=await page.evaluate(async({stage,seconds})=>{
      const sr=44100, output=new OfflineAudioContext(2,sr*seconds,sr);
      const jobs=new Map();let now=0,id=0;
      window.setInterval=cb=>{jobs.set(++id,cb);return id};
      window.clearInterval=i=>jobs.delete(i);
      window.AudioContext=function(){return new Proxy(output,{
        get(target,key){
          if(key==='currentTime')return now;
          if(key==='resume')return ()=>Promise.resolve();
          const v=target[key];return typeof v==='function'?v.bind(target):v;
        }
      })};
      const s=createSound(), lap=stage>2?3:1;
      s.mode(stage<0?'menu':'race',stage%3);s.unlock();
      for(let step=0;step<seconds*20;step++){
        now=step/20;
        const part=now/seconds;
        s.tick(19+part*17,part>.2&&part<.34,part>.34&&part<.46,lap);
        if(stage>2){
          if(step===seconds*7)s.event('boost');
          if(step===seconds*10)s.event('food');
          if(step===seconds*14)s.event('hit');
        }
        for(const advance of jobs.values())advance();
      }
      const audio=await output.startRendering();s.dispose();
      if(jobs.size)throw Error('Audio timer leak');
      let peak=0,total=0;
      for(let ch=0;ch<2;ch++){
        for(const x of audio.getChannelData(ch)){
          if(!Number.isFinite(x))throw Error('Invalid sample');
          peak=Math.max(peak,Math.abs(x));total+=x*x;
        }
      }
      const db=x=>Math.round(200*Math.log10(x))/10;
      return {track:stage<0?'menu':stage%3,lap,peakDBFS:db(peak),rmsDBFS:db(Math.sqrt(total/(audio.length*2)))};
    },{stage,seconds:quick?5:18});
    assert.ok(row.peakDBFS<0&&row.rmsDBFS>-42,JSON.stringify(row));
    rows.push(row);
  }
  console.table(rows);
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
}

// node tests/audio.mjs [--quick] — no game or GPU required.
// Real Web Audio. Voice inventories and the offline scheduling clock are fixtures.
// Run again with ENGINE=webkit and optionally WEBKIT_EXECUTABLE to exercise WebKit.
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import chrome from '@sparticuz/chromium';

const source=await readFile(new URL('../src/sound.js',import.meta.url),'utf8');
const quick=process.argv.includes('--quick'), errors=[];
const wk=process.env.ENGINE==='webkit';
const browser=wk?await webkit.launch({
  executablePath:process.env.WEBKIT_EXECUTABLE||webkit.executablePath()
}):await chromium.launch({
  executablePath:process.env.CHROMIUM_PATH||await chrome.executablePath(),
  args:[...chrome.args,'--autoplay-policy=no-user-gesture-required']
});
try {
  const page=await browser.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  async function setup(){
    await page.evaluate(async src=>{
      const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
      window.createSound=(await import(url)).createSound;
      URL.revokeObjectURL(url);
    },source);
  }
  await setup();
  const voices=await page.evaluate(()=>{
    window.AudioContext=window.webkitAudioContext=undefined;
    window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
    let list=[],spoken=[],signals=[],cancels=0;
    const handlers=new Set();
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
      getVoices:()=>list.map(entry=>({lang:entry.split(':')[0],name:entry,localService:!entry.endsWith(':remote')})),
      addEventListener:(ev,fn)=>handlers.add(fn),removeEventListener:(ev,fn)=>handlers.delete(fn),
      speak:u=>spoken.push(u),cancel:()=>{cancels++}
    }});
    const outputs=[];
    for(const inventory of [[],['zh-HK:remote'],['zh-CN','zh-TW','en-US'],['zh_HK'],
      ['zh-Hant-HK'],['zh-CN','yue-Hans-CN','zh-HK'],['zh-TW'],['en-US','zh-Hans-CN','cmn-Hans-CN']]){
      list=inventory;spoken=[];
      const s=createSound();
      s.say('未开声');s.unlock();s.say('马上就到！');s.say('现在不能插嘴');
      s.set({language:1});s.say('就到喇！');s.pause();s.dispose();
      outputs.push(spoken.map(x=>x.voice?.lang||'default:'+x.lang));
    }
    list=[];spoken=[];
    const s=createSound();
    s.set({onSpeaking:x=>signals.push(x)});
    s.unlock();
    list=['en-US','zh-CN:A','zh-CN:B','zh-CN:C','zh-CN:D','zh-HK'];
    for(const fn of handlers)fn();
    for(let d=0;d<4;d++){
      if(!s.say('现在轮到我说话',d))throw Error('Speech was rejected');
      spoken.at(-1).onend();
    }
    s.say('还在说');s.say('到终点了',3,true);
    const late=spoken.at(-1).onerror;
    s.set({voice:false});late();
    if(s.say('不能再开声'))throw Error('Speech not muted');
    s.set({voice:true});s.say('再试一次');s.pause();s.dispose();
    return {outputs,signals,listenerCount:handlers.size,cancels,
      cast:spoken.slice(0,4).map(u=>[u.voice.name,u.pitch,u.rate])};
  });
  assert.deepEqual(voices.outputs,[
    ['default:zh-CN'],['default:zh-CN'],['zh-CN'],['default:zh-CN','zh_HK'],
    ['default:zh-CN','zh-Hant-HK'],['zh-CN','yue-Hans-CN'],['zh-TW'],['zh-Hans-CN']
  ]);
  for(const i of [0,1,2])assert.equal(new Set(voices.cast.map(a=>a[i])).size,4);
  assert.deepEqual(voices.signals,Array.from({length:14},(_,i)=>!(i%2)));
  assert.equal(voices.listenerCount,0);assert(voices.cancels>=3);

  // Restore native audio constructors. Activate in a real click handler in WebKit.
  await page.reload();await setup();
  await page.evaluate(()=>{
    const Native=window.AudioContext||window.webkitAudioContext;
    window.count=0;
    window.AudioContext=class extends Native{
      constructor(){super();window.ctx=this}
      createBufferSource(){window.count++;return super.createBufferSource()}
    };
    window.s=createSound();s.mode('menu');
    const b=document.createElement('button');b.textContent='play';
    b.onclick=()=>s.unlock();document.body.appendChild(b);
  });
  await page.waitForTimeout(400);
  assert.equal(await page.evaluate(()=>!!window.ctx),false,'Audio device opened before gesture');
  await page.click('button');
  const live=await page.evaluate(async()=>{
    const sleep=ms=>new Promise(r=>setTimeout(r,ms));
    async function check(state){
      for(let i=0;i<100&&ctx.state!==state;i++)await sleep(10);
      if(ctx.state!==state)throw Error('Expected '+state+', got '+ctx.state);
    }
    await check('running');
    const music=new Audio(), source=s.media(music);
    if(!(source instanceof MediaElementAudioSourceNode)||s.media(music)!==source)throw Error('Personal music binding');
    s.mode('count',2);s.set({fx:false});const before=count;s.event('click');
    if(count!==before)throw Error('Muted click');
    s.set({fx:true});s.event('click');s.event('beep');s.mode('race',2);s.event('go');
    const effects=['lap','finish','drift','mini','boost','food','hit','pass','wall','win','lose',
      'launch','double','draft','jump','airboost','land'];
    for(const cue of effects){
      const before=count;s.tick(30,true,true,3);s.event(cue);
      if(count<=before)throw Error('Missing sound '+cue);
      await sleep(45);
    }
    for(let i=0;i<10;i++){
      s.pause();await check('suspended');s.resume();await check('running');
    }
    s.set({music:false,fx:false});const stopped=count;
    await sleep(300);if(count!==stopped)throw Error('Music still scheduling');
    s.set({music:true,fx:true,soundtrack:1});if(count===stopped)throw Error('Missing soundtrack');
    s.set({soundtrack:0});s.mode('finish');s.event('win');s.mode('off');s.dispose();await check('closed');
    return {events:effects.length+3,restarts:10};
  });
  console.log('Audio lifecycle and speech selection passed',wk?'WebKit':'Chromium',live,voices.cast);

  // Send a known signal through the personal player bus, drive the speech
  // envelope and measure the rendered level before, during and after a line.
  const duck=await page.evaluate(async()=>{
    const sr=44100, output=new OfflineAudioContext(2,sr*3,sr);
    let now=0, utterance;
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
      getVoices:()=>[],speak:u=>{utterance=u},cancel(){}
    }});
    window.SpeechSynthesisUtterance=class{};
    window.AudioContext=function(){return new Proxy(output,{
      get(target,key){
        if(key==='currentTime')return now;
        if(key==='resume')return ()=>Promise.resolve();
        if(key==='createMediaElementSource')return ()=>{
          const osc=target.createOscillator();osc.start();return osc;
        };
        const v=target[key];return typeof v==='function'?v.bind(target):v;
      }
    })};
    const sound=createSound();sound.set({music:false,fx:false});sound.unlock();
    sound.media(new Audio());now=1;sound.say('请让一下');now=2;utterance.onend();
    const result=await output.startRendering(), data=result.getChannelData(0);
    sound.dispose();
    return [0,1,2].map(i=>{
      let sum=0;
      for(let k=sr*(i+.75);k<sr*(i+1);k++)sum+=data[k]*data[k];
      return Math.sqrt(sum/(sr*.25));
    });
  });
  assert(duck[0]>.1&&duck[1]<duck[0]*.5&&duck[2]>duck[0]*.9,JSON.stringify(duck));
  console.log('Personal music speech ducking (RMS)',duck);
  await page.reload();await setup();

  // OfflineAudioContext renders full stereo mixes. Advance scheduling in 50 ms
  // steps, independent from the browser frame rate and system audio hardware.
  const rows=[];
  const tests=quick?[-1,0,3,4,9]:[-1,0,1,2,3,4,5,6,7,8,9];
  for(const soundtrack of [0,1])for(const stage of tests){
    const row=await page.evaluate(async({stage,soundtrack,seconds})=>{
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
      const s=createSound(), lap=stage>4?3:1;
      s.set({soundtrack,fx:lap===3});
      s.mode(stage<0?'menu':'race',stage%5);s.unlock();
      for(let step=0;step<seconds*20;step++){
        now=step/20;
        const part=now/seconds;
        s.tick(19+part*17,part>.2&&part<.34,part>.34&&part<.46,lap);
        if(lap===3){
          if(step===0){s.event('go');s.event('launch')}
          if(step===seconds*7)s.event('boost');
          if(step===seconds*10)s.event('food');
          if(step===seconds*14)s.event('hit');
          if(step===seconds*16)s.event('jump');
          if(step===seconds*16+4)s.event('airboost');
          if(step===seconds*16+12)s.event('land');
        }
        for(const advance of jobs.values())advance();
      }
      const audio=await output.startRendering();s.dispose();
      if(jobs.size)throw Error('Audio timer leak');
      let peak=0,total=0,hash=1;
      for(let ch=0;ch<2;ch++){
        let sample=0;
        for(const x of audio.getChannelData(ch)){
          if(!Number.isFinite(x))throw Error('Invalid sample');
          peak=Math.max(peak,Math.abs(x));total+=x*x;
          if(sample++%2205===0)hash=(Math.imul(31,hash)+Math.round(x*32000))|0;
        }
      }
      const db=x=>Math.round(200*Math.log10(x))/10;
      return {soundtrack,track:stage<0?'menu':stage%5,lap,peakDBFS:db(peak),rmsDBFS:db(Math.sqrt(total/(audio.length*2))),hash};
    },{stage,soundtrack,seconds:quick?5:20});
    assert.ok(row.peakDBFS<0&&row.rmsDBFS>-42,JSON.stringify(row));
    rows.push(row);
  }
  console.table(rows);
  assert.equal(new Set(rows.map(r=>r.hash)).size,rows.length,'Duplicate arrangement');
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
}

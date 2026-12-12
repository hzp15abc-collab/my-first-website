// Actual Web Audio synthesis, a deterministic offline clock and fixture voice
// inventories. ENGINE=webkit optionally uses Playwright WebKit instead.
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {build} from 'esbuild';
import archive from '@sparticuz/chromium';
import {fileURLToPath} from 'node:url';

const {outputFiles}=await build({
  entryPoints:[fileURLToPath(new URL('../src/audio.js',import.meta.url))],
  bundle:true,write:false,format:'iife',globalName:'hoopsAudio',target:'es2020'
});
const webkitTest=process.env.ENGINE==='webkit';
const browser=webkitTest?await webkit.launch({executablePath:process.env.WEBKIT_EXECUTABLE||webkit.executablePath()}):
  await chromium.launch({args:archive.args,executablePath:process.env.CHROMIUM_PATH||await archive.executablePath()});
try{
  const p=await browser.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  async function load(){
    await p.reload();
    await p.addScriptTag({content:outputFiles[0].text});
  }
  await load();
  // Capture spoken language, actual speaker attribution and stale events. No
  // native voice is invoked, including if the host has only remote voices.
  const dialogue=await p.evaluate(async()=>{
    window.AudioContext=window.webkitAudioContext=undefined;
    const list=[],spoken=[],lines=[],listeners=new Set();let cancelled=0;
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
      getVoices:()=>list,
      speak:x=>spoken.push(x),cancel:()=>cancelled++,
      addEventListener:(event,f)=>listeners.add(f),removeEventListener:(event,f)=>listeners.delete(f)
    }});
    window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
    const e=new hoopsAudio.AudioEngine();
    const game={mode:'5v5',score:[2,0],players:[{id:0},{id:5}]};
    e.onLine=(who,what)=>lines.push([who,what]);
    e.mode('game');e.unlock();
    e.event('go',game);
    if(lines.length!==1||spoken.length)throw Error('Missing silent-device subtitle fallback');
    list.push({lang:'zh-HK',localService:false},{lang:'zh_Hant_HK',localService:true},
      {lang:'en-US',localService:true},{lang:'zh-CN',localService:true});
    for(const f of listeners)f();
    e.mode('menu');e.mode('game');
    e.event({type:'score',team:0,player:0,pts:2},game);
    e.event({type:'score',team:0,player:0,pts:2},game);
    if(lines.length!==2||spoken.length!==1)throw Error('Score spam');
    const stale=spoken[0].onend;
    e.mode('pause');e.mode('game');
    e.event({type:'block',team:1,player:1},game);stale();
    if(e.line!==spoken[1])throw Error('Cancelled utterance interrupted its successor');
    e.event({type:'score',team:0,player:0,pts:2},game);
    e.mode('pause');
    if(e.pending)throw Error('Queued call after pause');
    e.set({voice:false});e.mode('game');e.event('win',game);
    e.dispose();
    return {lines,spoken:spoken.map(x=>x.lang),cancelled,listeners:listeners.size};
  });
  assert.deepEqual(dialogue.spoken,['zh_Hant_HK','zh-CN']);
  assert.equal(dialogue.lines[1][0],'七星瓢虫');assert.equal(dialogue.lines.length,4);
  assert.equal(dialogue.cancelled,2);assert.equal(dialogue.listeners,0);
  console.log('Dialogue, language selection and pause cancellation passed.');

  await load();
  await p.evaluate(()=>{
    const b=document.createElement('button');
    window.band=new hoopsAudio.AudioEngine();band.set({voice:false});
    b.textContent='start';b.onclick=()=>band.unlock();document.body.appendChild(b);
  });
  assert.equal(await p.evaluate(()=>!!band.ctx),false,'Opened device before tap');
  await p.click('button');
  const active=await p.evaluate(async()=>{
    const c=band.ctx,wait=ms=>new Promise(r=>setTimeout(r,ms));
    if(!c)throw Error('No live AudioContext');
    async function expect(state){
      for(let i=0;i<125&&c.state!==state;i++)await wait(10);
      if(state!==c.state)throw Error('Expected '+state+', got '+c.state);
    }
    await expect('running');band.mode('game',3);
    const g={mode:'5v5',players:[{id:1,x:5}],score:[2,0],full:true,clock:8,maxShot:24,shotClock:3,owner:0};
    const livePlay=band.play.bind(band),seen=[];
    band.play=(...args)=>{seen.push(args[1]);livePlay(...args)};
    band.set({music:false,fx:false});
    band.event('bounce',g);
    if(seen.length)throw Error('Muted engine scheduled sounds');
    band.set({fx:true});
    const keys=['click','beep','go','bounce','squeak','pass','shoot','board','rim','net','dunk','whistle',
      'rebound','steal','block','cross','fake','screen','switch','score','win','lose'];
    for(const type of keys){
      const before=seen.length;
      band.event({type,player:0,team:0,pts:2},g);
      if(before===seen.length)throw Error('Missing '+type);
    }
    band.tick(g);const count=seen.length;
    band.tick(g);if(seen.length!==count)throw Error('Countdown triggered twice');
    for(let i=0;i<6;i++){
      band.set({music:true});band.mode('pause');await expect('suspended');
      band.unlock();band.mode('game');await expect('running');
    }
    band.set({music:false,fx:false});const size=seen.length;
    await wait(300);
    if(seen.length!==size||band.clock!=null)throw Error('Scheduling on muted bus');
    band.mode('silent');await expect('suspended');
    band.mode('menu');await expect('running');
    band.dispose();await expect('closed');
    return {cues:keys.length,cycles:6};
  });
  console.log('Live AudioContext',webkitTest?'WebKit':'Chromium',active);

  await load();
  const rows=[];
  for(const stage of [-1,0,1,2,3,4]){
    const row=await p.evaluate(async({stage,full})=>{
      let t=0;const seconds=full?77:9,sr=24000;
      const ctx=new OfflineAudioContext(2,sr*seconds,sr);
      window.AudioContext=function(){
        return new Proxy(ctx,{get(target,key){
          if(key==='currentTime')return t;
          if(key==='resume'||key==='suspend'||key==='close')return ()=>Promise.resolve();
          const val=target[key];return typeof val==='function'?val.bind(target):val;
        }});
      };
      const e=new hoopsAudio.AudioEngine();
      e.set({voice:false,captions:false});
      e.mode(stage===-1?'menu':stage===4?'result':'game',stage);
      e.unlock();clearInterval(e.clock);
      const g={mode:'5v5',players:[{id:1,x:5.2}],score:[2,0],clock:48,maxShot:24,shotClock:4,owner:0};
      for(let i=0;i<seconds*20;i++){
        t=i*.05;
        if(stage>=0&&stage<=3){
          if(i===2)e.event('go',g);
          if(i%11===0)e.event({type:'bounce',player:0},g);
          if(i%27===0)e.event({type:'squeak',player:0},g);
          if(i===52)e.event('pass',g);
          if(i===89)e.event('block',g);
          if(i===121)for(const type of ['dunk','score','net'])e.event({type,player:0,team:0,pts:2,style:'dunk'},g);
          if(i===132)e.event({type:'whistle',text:'完场'},g);
          if(i===147)e.tension=true;
        }
        if(!i&&stage===4)e.event('win',g);
        e.stepBand();
      }
      const buf=await ctx.startRendering();e.dispose();
      let peak=0,total=0,side=0,hash=0;
      const right=buf.getChannelData(1);
      for(const ch of [0,1]){
        const out=buf.getChannelData(ch);
        for(let i=0;i<out.length;i++){
          const x=out[i];if(!Number.isFinite(x))throw Error('Invalid PCM sample');
          peak=Math.max(Math.abs(x),peak);total+=x*x;
          if(i%173===0)hash=(Math.imul(hash,31)+Math.round(x*32768))|0;
          if(ch===0)side+=Math.abs(x-right[i]);
        }
      }
      const db=x=>Math.round(Math.log10(x)*200)/10;
      return {stage,peak:db(peak),rms:db(Math.sqrt(total/(buf.length*2))),side:db(side/buf.length),hash};
    },{stage,full:process.argv.includes('--long')});
    assert.ok(row.peak<0&&row.rms>-39&&row.side>-75,JSON.stringify(row));
    rows.push(row);
  }
  console.table(rows);
  assert.equal(new Set(rows.map(r=>r.hash)).size,rows.length);
  assert.deepEqual(errors,[]);
}finally{await browser.close()}

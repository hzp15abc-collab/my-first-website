// node tests/music.mjs [--long]
// ENGINE=webkit WEBKIT_EXECUTABLE=/path/to/pw_run.sh node tests/music.mjs
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {build} from 'esbuild';
import {chromium,webkit} from 'playwright';
import archive from '@sparticuz/chromium';

const source=await readFile(new URL('../src/music.js',import.meta.url),'utf8');
const {outputFiles}=await build({
  stdin:{contents:source+'\nexport {scores,pitch,recipes,intervals,makeSample};',sourcefile:'music.js'},
  format:'iife',globalName:'audioTest',write:false,target:'es2020'
});
const useWebkit=process.env.ENGINE==='webkit';
const browser=useWebkit?
  await webkit.launch({executablePath:process.env.WEBKIT_EXECUTABLE||webkit.executablePath()}):
  await chromium.launch({args:archive.args,executablePath:process.env.CHROMIUM_PATH||await archive.executablePath()});
const long=process.argv.includes('--long');
const cues='tap step deal buy upgrade negative rent cash news auction bid card turn win lose select whoosh dice'.split(' ');
const modes='menu old city river bid victory loss'.split(' ');
try{
  const p=await browser.newPage({viewport:{width:390,height:741},isMobile:true,hasTouch:true});
  const errors=[];
  p.on('pageerror',error=>errors.push(error.message));
  async function load(){
    await p.reload();
    await p.addScriptTag({content:outputFiles[0].text});
  }
  await load();
  const count=await p.evaluate(()=>{
    const {scores,pitch}=audioTest;
    let n=0;
    for(const [id,s] of Object.entries(scores)){
      for(const [chord,line] of s.lines){
        if(!chord||line.length!==16||[...line].some(x=>!(x in pitch||x==='.'||x==='-')))
          throw Error('Invalid bar '+id+' '+line);
        n++;
      }
    }
    return n;
  });
  assert.equal(count,88);
  console.log(useWebkit?'WebKit':'Chromium',browser.version(),count,'written bars');
  await p.evaluate(()=>{
    window.AudioContext=window.webkitAudioContext=undefined;
    const b=new audioTest.Band();
    b.mode('old');b.unlock();b.cue('dice');b.duck(2);b.mode('pause');b.dispose();
    if(b.ctx)throw Error('Fallback opened a device');
  });
  await load();
  await p.evaluate(()=>{
    document.head.innerHTML='<meta name="viewport" content="width=device-width, initial-scale=1">';
    const btn=document.createElement('button');
    btn.style.cssText='width:180px;height:110px;touch-action:manipulation';
    btn.textContent='Play';document.body.appendChild(btn);
    window.band=new audioTest.Band();
    btn.onclick=()=>{
      const start=performance.now();
      band.unlock();window.openMs=Math.round(performance.now()-start);
    };
  });
  assert.equal(await p.evaluate(()=>!!band.ctx),false,'Device opened before gesture');
  await p.tap('button');
  const live=await p.evaluate(async names=>{
    const b=window.band,c=b.ctx,sleep=ms=>new Promise(r=>setTimeout(r,ms));
    if(!c)throw Error('No live AudioContext');
    const expect=async state=>{
      for(let i=0;i<180&&c.state!==state;i++)await sleep(10);
      if(c.state!==state)throw Error('Expected '+state+', received '+c.state);
    };
    await expect('running');
    if(!b.output||b.output.gain.value!==1)throw Error('No unity dialogue bus');
    const timer=b.clock;
    b.unlock();b.mode('menu');
    if(b.ctx!==c||b.clock!==timer)throw Error('Duplicate context or scheduler');
    b.mode('old');
    const meter=c.createAnalyser();b.master.connect(meter);
    meter.fftSize=4096;
    await sleep(245);
    const pcm=new Float32Array(meter.fftSize);
    meter.getFloatTimeDomainData(pcm);
    const peak=Math.max(...pcm.map(x=>Math.abs(x)));
    if(!(peak>.002))throw Error('No live sound');
    b.duck(.33);await sleep(86);b.duck(.18);await sleep(83);
    const duck=[b.music.gain.value,b.effects.gain.value];
    if(duck[0]>.33||duck[1]>.62||duck[0]<=0)throw Error('Ducking failed '+duck.join(','));
    await sleep(600);
    if(b.music.gain.value<.95||b.effects.gain.value<.95)throw Error('Ducking stuck');
    b.mode('river');
    if(!(b.cursors.old>=4))throw Error('Lost the old town cursor');
    b.mode('old');
    if(b.index<4)throw Error('Replayed the intro on returning');
    const before=b.index;
    b.next-=9;
    b.pump();
    if(b.index-before<55||b.nodes.size>22)throw Error('Replayed elapsed beats after a stall');
    b.set({music:false,fx:false});b.cue('buy');
    if(b.nodes.size||b.clock!=null)throw Error('Muted output scheduled notes');
    b.set({fx:true});
    for(const name of names){
      b.cue(name);
      const first=b.nodes.size;
      if(!first)throw Error('Missing cue '+name);
      b.cue(name);
      if(b.nodes.size!==first)throw Error('Repeated cue '+name);
      b.set({fx:false});b.set({fx:true});
    }
    b.set({music:true});b.mode('city');
    await sleep(90);
    for(let i=0;i<6;i++){
      b.mode('river');b.mode('bid');b.mode('city');b.mode('pause');
      b.unlock();b.cue('turn');
      await expect('suspended');
      if(b.nodes.size||b.clock!=null)throw Error('Paused scheduler still active');
      b.mode('city');await expect('running');
    }
    Object.defineProperty(document,'hidden',{configurable:true,value:true});
    document.dispatchEvent(new Event('visibilitychange'));await expect('suspended');
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));await expect('running');
    window.dispatchEvent(new Event('pagehide'));await expect('suspended');
    b.mode('old');b.cue('dice');b.unlock();
    if(b.nodes.size||b.clock!=null)throw Error('Hidden game produced sound');
    window.dispatchEvent(new Event('pageshow'));await expect('running');
    if(b.clock==null)throw Error('Music did not resume');
    for(const name of names)b.cue(name);
    const burst=[...b.nodes].filter(x=>x.kind==='fx').length;
    if(burst>24)throw Error('FX polyphony '+burst);
    b.set({music:false,fx:false});
    await sleep(325);meter.getFloatTimeDomainData(pcm);
    const residual=Math.max(...pcm.map(Math.abs));
    if(residual>.0001)throw Error('Residual sound after mute '+residual);
    b.mode('pause');await expect('suspended');
    b.mode('menu');await expect('running');
    const bytes=Object.values(b.bank).reduce((sum,x)=>sum+4*x.length,0);
    b.dispose();await expect('closed');b.unlock();
    if(b.ctx||b.clock!=null)throw Error('Leaked device');
    return {openMs,peak,duck,burst,sampleBytes:bytes,residual};
  },cues);
  console.log('Gesture, pause, pagehide, controls, duck, caps and teardown passed',live);

  await load();
  // A hot calibration tone goes through the same unity input as prerecorded
  // dialogue. It must stay inside the ceiling during a coincident money cue.
  const combined=await p.evaluate(async()=>{
    const ctx=new OfflineAudioContext(2,24000,24000);
    const ac=window.AudioContext;
    window.AudioContext=function(){
      return new Proxy(ctx,{get(target,key){
        if(['resume','suspend','close'].includes(key))return ()=>Promise.resolve();
        const value=target[key];return typeof value==='function'?value.bind(target):value;
      }});
    };
    const b=new audioTest.Band();
    b.mode('city');b.unlock();clearInterval(b.clock);b.duck(1);
    const tone=ctx.createOscillator(),g=ctx.createGain();
    tone.frequency.value=290;g.gain.value=.96;tone.connect(g);g.connect(b.output);
    tone.start();b.cue('cash');b.cue('buy');b.cue('dice');
    const out=await ctx.startRendering();
    let peak=0;
    for(const ch of [0,1])for(const f of out.getChannelData(ch))peak=Math.max(Math.abs(f),peak);
    b.dispose();window.AudioContext=ac;
    return peak;
  });
  assert.ok(combined>.71&&combined<.77,'Dialogue bus ceiling '+combined);
  console.log('Protected calibration tone plus music and cues',combined.toFixed(4));
  const estimates=await p.evaluate(()=>{
    const ctx=new OfflineAudioContext(1,256,24000);
    const out={};
    for(const id of ['bass','ep','gaohu','yangqin','guitar','flute','neon','lute','horn','pad','bell']){
      const b=audioTest.makeSample(id,ctx),data=b.getChannelData(0),target=id==='bass'?110:440;
      let best=-1,found=0;
      // Narrow-band projection measures the strongest line near concert pitch.
      for(let hz=target*.96;hz<=target*1.04;hz+=target*.0005){
        let sine=0,cosine=0;
        for(let i=1200;i<(id==='horn'?6700:11000);i++){
          sine+=Math.sin(2*Math.PI*i*hz/b.sampleRate)*data[i];
          cosine+=Math.cos(2*Math.PI*i*hz/b.sampleRate)*data[i];
        }
        const power=sine*sine+cosine*cosine;
        if(power>best){best=power;found=hz}
      }
      out[id]=Math.round(1200*Math.log2(found/target)*10)/10;
    }
    return out;
  });
  console.log('Tuning offsets in cents',estimates);
  for(const [name,cents] of Object.entries(estimates))assert.ok(Math.abs(cents)<18,name+' tuning '+cents);
  const rows=[];
  for(const scene of [...modes,'fx','burst']){
    const stats=await p.evaluate(async ({scene,long,cues})=>{
      const s=audioTest.scores[scene],sr=24000;
      const seconds=s?(long?Math.ceil(s.lines.length*32*s.step+1.5):9):scene==='fx'?cues.length*1.6:3;
      const context=new OfflineAudioContext(2,Math.ceil(sr*seconds),sr);
      let now=0;
      window.AudioContext=function(){
        return new Proxy(context,{get(target,key){
          if(key==='currentTime')return now;
          if(['resume','suspend','close'].includes(key))return ()=>Promise.resolve();
          const value=target[key];return typeof value==='function'?value.bind(target):value;
        }});
      };
      const b=new audioTest.Band();
      if(s)b.mode(scene);
      if(scene==='fx')b.set({music:false});
      b.unlock();clearInterval(b.clock);
      let layers=0;
      for(let tick=0;tick<seconds*20;tick++){
        now=tick*.05;
        if(scene==='fx'&&tick%32===0)b.cue(cues[tick/32]);
        if(scene==='burst'&&tick%5===0)for(const id of cues)b.cue(id);
        b.pump();layers=Math.max(layers,b.nodes.size);
      }
      const rendered=await context.startRendering();b.dispose();
      const left=rendered.getChannelData(0),right=rendered.getChannelData(1);
      let power=0,peak=0,side=0,hash=9,hot=0;
      const eventPeaks=cues.map(()=>0);
      for(let i=0;i<left.length;i++){
        const a=left[i],r=right[i],q=Math.max(Math.abs(a),Math.abs(r));
        if(!Number.isFinite(q))throw Error('Invalid PCM');
        peak=Math.max(q,peak);power+=a*a+r*r;side+=(a-r)**2;
        if(q>.765)hot++;
        if(i%173===0)hash=Math.imul(31,hash)+Math.round(a*32768)|0;
        if(scene==='fx'){
          const cue=Math.floor(i/(sr*1.6));
          eventPeaks[cue]=Math.max(q,eventPeaks[cue]);
        }
      }
      if(scene==='fx')eventPeaks.forEach((v,i)=>{
        if(!(v>.016&&v<.75))throw Error(cues[i]+' peak '+v);
      });
      const db=x=>Math.round(200*Math.log10(x))/10;
      return {scene,seconds,layers,peak:db(peak),rms:db(Math.sqrt(power/(2*left.length))),
        side:db(Math.sqrt(side/left.length)),hot,hash};
    },{scene,long,cues});
    assert.ok(stats.peak<=-2&&stats.rms>-40&&stats.side>-60,JSON.stringify(stats));
    if(scene!=='burst')assert.equal(stats.hot,0,'Repeated soft clipping in '+scene);
    rows.push(stats);
    if(long)console.log('Rendered '+stats.scene+' '+stats.seconds+'s');
  }
  console.table(rows);
  assert.equal(new Set(rows.map(x=>x.hash)).size,rows.length);
  const rms=rows.filter(r=>modes.includes(r.scene)).map(r=>r.rms);
  assert.ok(Math.max(...rms)-Math.min(...rms)<3.5,'Large change in music level between districts');
  assert.deepEqual(errors,[]);
}finally{await browser.close()}

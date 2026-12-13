// Real Web Audio with injected interruption modes. This cannot check a physical Bluetooth route.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {chromium,webkit} from 'playwright';
import archive from '@sparticuz/chromium';

const {outputFiles}=await build({
  stdin:{contents:"export {Band} from './music.js';export {Voice} from './voice.js'",
    resolveDir:fileURLToPath(new URL('../src/',import.meta.url))},
  target:'es2020',bundle:true,format:'iife',globalName:'snd',write:false
});
const engine=process.env.ENGINE||'chromium';
const browser=engine==='webkit'
  ?await webkit.launch({executablePath:process.env.WEBKIT_EXECUTABLE||webkit.executablePath()})
  :await chromium.launch({args:archive.args,executablePath:process.env.CHROMIUM_PATH||await archive.executablePath()});
try{
  const page=await browser.newPage({viewport:{width:390,height:780},hasTouch:true,isMobile:true});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.setContent('<meta name="viewport" content="width=device-width, initial-scale=1"><button style="width:220px;height:90px">试听</button><div id="caption"></div>');
  await page.addScriptTag({content:outputFiles[0].text});
  await page.evaluate(()=>{
    const AC=window.AudioContext;
    window.notices=[];window.historyOfDevices=[];
    window.AudioContext=function(){
      const device={native:new AC(),resume:0,suspend:0,close:0,fail:window.nextFault};
      window.nextFault=null;
      historyOfDevices.push(device);
      return new Proxy(device.native,{get(ctx,k){
        if(k==='state'&&device.fail)return device.fail==='frozen'?'running':'interrupted';
        if(k==='currentTime'&&device.fail==='frozen')return device.time;
        if(k==='resume'||k==='suspend'||k==='close')return ()=>{
          ++device[k];
          if(k==='close')return ctx.close();
          if(device.fail==='reject')return Promise.reject(Error('No audio route'));
          if(device.fail==='hung'||device.fail==='frozen')return new Promise(()=>{});
          if(device.fail==='temporary')device.fail=null;
          return ctx[k]();
        };
        const v=ctx[k];return typeof v==='function'?v.bind(ctx):v;
      }});
    };
    window.device=()=>historyOfDevices[historyOfDevices.length-1];
    window.b=new snd.Band();
    b.onRecovery=value=>notices.push(value);
    b.set({music:false,voice:false,fx:false});
    window.v=new snd.Voice(b,b.opts,document.querySelector('#caption'),()=>{});
    window.command='muted';
    document.querySelector('button').onclick=()=>{
      b.unlock();
      if(command==='enable'){
        b.set({fx:true,music:true,voice:true});
        b.mode('river');
      }else if(command==='replace'){
        const p=b.reconnect();
        window.samePromise=p===b.reconnect();
        window.result=p;
      }
    };
  });
  const tap=async command=>{
    await page.evaluate(s=>{window.command=s},command);
    await page.tap('button');
  };
  const ready=()=>page.waitForFunction(()=>b.ctx?.state==='running'&&b.ctx.currentTime>.05&&!b.blocked);
  const warning=()=>page.waitForFunction(()=>b.recoveryNeeded,null,{timeout:5000});
  const replace=async(expected=true)=>{
    const before=await page.evaluate(()=>historyOfDevices.length);
    await tap('replace');
    assert.equal(await page.evaluate(()=>result),expected,'Clock probe on new device');
    const checks=await page.evaluate(()=>({
      count:historyOfDevices.length,
      unique:samePromise,
      oldReleased:historyOfDevices.slice(0,-1).every(d=>d.close===1&&d.native.state==='closed'),
      active:b.clock!==null,scene:b.scene
    }));
    assert.deepEqual(checks,{count:before+1,unique:true,oldReleased:true,active:expected,scene:'river'});
  };
  await tap('muted');
  assert.equal(await page.evaluate(()=>b.ctx===null&&b.probe==null),true);
  await tap('enable');await ready();

  // The original background/foreground path. Test both event orderings.
  await page.evaluate(async()=>{
    const emit=type=>window.dispatchEvent(new Event(type));
    const hidden=val=>{
      if(val)Object.defineProperty(document,'hidden',{configurable:true,value:true});
      else delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    };
    const expect=async state=>{
      for(let i=0;i<120&&b.ctx.state!==state;i++)await new Promise(r=>setTimeout(r,12));
      if(b.ctx.state!==state)throw Error('Unexpected state '+b.ctx.state);
    };
    for(let n=0;n<6;n++){
      b.cue('rent');
      n%2?(hidden(true),emit('pagehide')):(emit('pagehide'),hidden(true));
      await expect('suspended');
      if(b.clock!=null||b.nodes.size||b.probe!=null||b.recoveryNeeded)throw Error('Leak in background');
      n%2?(hidden(false),emit('pageshow')):(emit('pageshow'),hidden(false));
      await expect('running');
    }
    if(historyOfDevices.length!==1||notices.length)throw Error('Spurious replacement');
  });
  await ready();
  await page.evaluate(async()=>{
    const c=b.ctx;
    v.buffer=c.createBuffer(1,72000,24000);
    await v.say('start');
    if(!v.src)throw Error('Voice did not start');
    b.cue('pay');
    await new Promise(r=>setTimeout(r,102));
    if(!(b.actions.gain.value>.8&&b.effects.gain.value<.62))throw Error('Foreground gesture lost under speech');
    if(b.track.gain.value>.6)throw Error('Music masked the transaction');
    v.stop();
    await new Promise(r=>setTimeout(r,320));
    if(v.src||b.music.gain.value<.95||b.actions.gain.value<.95)throw Error('Stale duck');
    await new Promise(r=>setTimeout(r,660));
    if(b.track.gain.value<.95)throw Error('Music did not recover after the transaction');
    await v.say('start');
    const d=device();
    d.fail='temporary';
    d.native.dispatchEvent(new Event('statechange'));
    if(v.src||b.nodes.size||b.clock!=null)throw Error('Old scene active after interruption');
  });
  await ready();
  assert.equal(await page.evaluate(()=>b.clock!=null&&historyOfDevices.length===1&&!notices.length),true);

  // A rejected promise, a permanently pending promise and a frozen "running"
  // clock must all be recoverable by one click, with no automatic retry storm.
  for(const mode of ['reject','hung','frozen']){
    const before=await page.evaluate(mode=>{
      const d=device(),count=d.resume;
      if(mode==='frozen')window.dispatchEvent(new Event('pagehide'));
      d.time=d.native.currentTime;d.fail=mode;
      if(mode==='frozen')window.dispatchEvent(new Event('pageshow'));
      else d.native.dispatchEvent(new Event('statechange'));
      return count;
    },mode);
    await warning();
    const fault=await page.evaluate(()=>{
      b.cue('pay');
      return {attempts:device().resume,silent:b.blocked&&!b.nodes.size&&b.clock==null};
    });
    assert.ok(fault.attempts>before&&fault.attempts-before<=2,mode+' retry count');
    assert.ok(fault.silent,mode+' stale sound');
    await replace();
    await ready();
  }
  assert.deepEqual(await page.evaluate(()=>notices),[true,false,true,false,true,false]);
  // If a new graph also fails, the recovery command has a bounded outcome.
  await page.evaluate(()=>{window.nextFault='hung'});
  await replace(false);await warning();await replace();
  // A late fetch completion cannot attach a stale phrase to the new output.
  await page.evaluate(()=>{
    const old=v.buffer;
    v.buffer=null;
    v.preload=()=>new Promise(r=>{window.late=()=>{v.buffer=old;r()}});
    window.speechDone=v.say('start');
  });
  await replace();
  assert.equal(await page.evaluate(async()=>{
    late();await speechDone;
    if(v.src||b.until)return false;
    await v.say('start');
    return !!v.src&&v.src.context===device().native;
  }),true);
  await page.evaluate(async()=>{
    b.stop('fx',true);
    b.cue('rent');b.stop('fx',true);b.cue('rent');
    if(!b.nodes.size||!b.fired.rent)throw Error('Skipped cue suppressed subsequent settlement');
    b.set({voice:false,music:false,fx:false});
    if(await b.reconnect()||v.src||b.clock!=null||b.nodes.size||b.probe!=null)throw Error('Muted device reopened');
    b.dispose();
    window.dispatchEvent(new Event('focus'));b.unlock();
    if(b.ctx||device().close!==1)throw Error('Device not disposed');
  });
  // Render each cue, measuring independent PCM tails and the common safety ceiling.
  const rows=await page.evaluate(async()=>{
    const report=[];
    for(const name of ['pay','rent','cash','hammer','tear','stamp','open']){
      const sr=24000,c=new OfflineAudioContext(2,sr,sr);
      window.AudioContext=function(){
        return new Proxy(c,{get(ctx,k){
          if(['resume','suspend','close'].includes(k))return ()=>Promise.resolve();
          const v=ctx[k];return typeof v==='function'?v.bind(ctx):v;
        }});
      };
      const band=new snd.Band();band.set({music:false});band.unlock();band.cue(name);
      const count=band.nodes.size;band.cue(name);
      if(!count||band.nodes.size!==count)throw Error('Throttle '+name);
      const audio=await c.startRendering();
      let peak=0,duration=0,total=0,hash=0;
      for(const ch of [0,1]){
        const a=audio.getChannelData(ch);
        for(let i=0;i<sr;i++){
          peak=Math.max(peak,Math.abs(a[i]));
          if(Math.abs(a[i])>.002)duration=Math.max(duration,i/sr);
          if(i%61===0)hash=Math.imul(31,hash)+Math.round(a[i]*32768)|0;
          total+=a[i]**2;
        }
      }
      report.push({name,count,peak:+peak.toFixed(3),ms:Math.round(1000*duration),
        rms:+(10*Math.log10(total/(2*sr))).toFixed(1),hash});
      band.dispose();
    }
    return report;
  });
  console.table(rows);
  assert.equal(new Set(rows.map(r=>r.hash)).size,7);
  for(const r of rows)assert.ok(r.peak>.09&&r.peak<.74&&r.ms>120&&r.rms>-45,JSON.stringify(r));
  assert.deepEqual(errors,[]);
  console.log(engine,browser.version(),'audio3 passed — device lifecycle, resumed clock, gesture, 7 cues, mute and dialogue');
}finally{await browser.close()}

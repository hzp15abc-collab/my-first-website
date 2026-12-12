// Exercise the integrated player offline. The game and mixer are real.
// The cross-origin frame is a placeholder: no Apple account or stream needed.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readdirSync,rmSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium,webkit} from 'playwright';
import chrome from '@sparticuz/chromium';

const root=fileURLToPath(new URL('../',import.meta.url));
const site='https://kart.test/',apple='https://embed.music.apple.com/';
const playlist='/hk/playlist/intro-to-lmf/pl.3732205ac0734cf587226cc8e5e9029b';
const shots=process.env.SHOTS;
const assets=new Set(readdirSync(join(root,'assets')).map(f=>'assets/'+f));

// Generate two distinct PCM fixtures, long enough to avoid natural transitions.
function sample(name,hz) {
  const rate=8000,frames=rate*35,wav=Buffer.alloc(44+2*frames);
  wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);
  wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);
  wav.writeUInt32LE(rate,24);wav.writeUInt32LE(2*rate,28);wav.writeUInt16LE(2,32);
  wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(2*frames,40);
  for(let i=0;i<frames;i++)wav.writeInt16LE(Math.round(1800*Math.sin(2*Math.PI*hz*i/rate)),44+2*i);
  return {name:name+'.wav',mimeType:'audio/wav',buffer:wav};
}
async function run(engine,file){
  const b=engine==='webkit'?await webkit.launch({executablePath:process.env.WEBKIT_EXECUTABLE||webkit.executablePath()}):
    await chromium.launch({executablePath:await chrome.executablePath(),args:chrome.args});
  const issues=[];
  let embeds=0;
  try{
    const p=await b.newPage({viewport:{width:393,height:708},hasTouch:true,isMobile:true,locale:'zh-CN'});
    p.setDefaultTimeout(35000);
    p.on('pageerror',e=>issues.push(e.message));
    await p.context().route('**/*',route=>{
      const req=route.request(),url=req.url();
      if(req.method()==='GET'&&!req.postDataBuffer()){
        if(url===site||url===site+'?radio=lmf')return route.fulfill({path:file,contentType:'text/html;charset=utf-8'});
        if(url.startsWith(site)&&assets.has(url.slice(site.length)))return route.fulfill({path:join(root,url.slice(site.length))});
        if(url.startsWith(apple)&&new URL(url).pathname===playlist&&req.resourceType()==='document'){
          embeds++;
          return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Offline player</title><button>Test</button>'});
        }
        if(url.startsWith('blob:'+site)||url.startsWith('data:'))return route.continue();
      }
      issues.push('Unexpected network request: '+req.method()+' '+url.slice(0,140));
      return route.abort();
    });
    await p.addInitScript(()=>{
      if(window.top!==window)return;
      // Count the original score's scheduling between taps, outside the race.
      window.scoreNotes=0;window.queueUrls=new Set();
      const ctx=window.AudioContext||window.webkitAudioContext;
      const make=ctx.prototype.createBufferSource,play=HTMLMediaElement.prototype.play;
      const open=URL.createObjectURL,drop=URL.revokeObjectURL;
      ctx.prototype.createBufferSource=function(...args){window.scoreNotes++;return make.apply(this,args)};
      HTMLMediaElement.prototype.play=function(...args){window.deckPlayer=this;return play.apply(this,args)};
      URL.createObjectURL=function(file){
        const u=open.call(this,file);if(file instanceof File)window.queueUrls.add(u);return u;
      };
      URL.revokeObjectURL=function(u){window.queueUrls.delete(u);return drop.call(this,u)};
    });
    const tap=sel=>p.locator(sel).tap();
    const inspectFrame=async()=>{
      await p.waitForFunction(()=>{
        const frame=document.querySelector('#appleFrame iframe');
        if(!frame)return false;
        const outer=frame.parentNode.getBoundingClientRect(), inner=frame.getBoundingClientRect();
        // Reserve enough layout height for all playlist controls, then
        // scale its displayed rectangle into the actual mobile viewport.
        return frame.clientHeight>=450 && Math.abs(outer.bottom-inner.bottom)<1.2 &&
          Math.abs(outer.right-inner.right)<1.2 && inner.height>325;
      },null,{timeout:6000})
    };
    const shot=tag=>shots?p.screenshot({path:join(shots,engine+'-radio-'+tag+'.png')}):undefined;
    const press=async n=>{
      const loc='#stations [data-station="'+n+'"]';
      await tap(loc);
      assert.equal(await p.locator(loc).getAttribute('aria-pressed'),'true');
    };
    const playState=async on=>{
      await p.waitForFunction(want=>window.deckPlayer&&(!deckPlayer.paused)===want&&
        (!want||deckPlayer.currentTime>0&&deckPlayer.readyState>=2),on,{timeout:10000});
      if(on)assert(await p.evaluate(()=>deckPlayer.currentSrc.startsWith('blob:')&&queueUrls.size===1));
    };
    const score=async on=>{
      const start=await p.evaluate(()=>scoreNotes);
      if(on)await p.waitForFunction(n=>scoreNotes>n,start,{timeout:4500});
      else {await p.waitForTimeout(950);assert.equal(await p.evaluate(()=>scoreNotes),start,'Original music overlap')}
    };
    const active=async name=>assert.match(await p.locator('#nowPlaying').textContent(),new RegExp(name));
    await p.goto(site);
    await tap('#radio');await press(0);await score(true);await shot('score');
    await press(1);await score(true);await tap('#musicPower');await score(false);
    await tap('#musicPower');await score(true);
    assert.equal(embeds,0);
    await press(3);await score(false);
    const chooser=p.waitForEvent('filechooser');
    await tap('#addFiles');
    const pick=await chooser;
    assert(pick.isMultiple());
    await pick.setFiles([sample('个人测试甲',220),sample('个人测试乙',330)]);
    await playState(true);await active('个人测试甲');await shot('local');
    await tap('#nextSong');await active('个人测试乙');await playState(true);
    await tap('#nextSong');await active('个人测试甲');
    await tap('#backSong');await active('个人测试乙');await playState(true);
    await p.evaluate(()=>{deckPlayer.currentTime=deckPlayer.duration-.25});
    await p.waitForFunction(()=>document.getElementById('nowPlaying').textContent.includes('个人测试甲'),null,{timeout:9000});
    await playState(true);
    await tap('#playSong');await playState(false);await tap('#playSong');await playState(true);
    await tap('#musicPower');await playState(false);await tap('#musicPower');await playState(true);
    await tap('#tracksLocal button:last-child');await active('个人测试乙');await playState(true);
    await press(0);await playState(false);await score(true);
    await press(3);await playState(true);await score(false);
    assert.equal(embeds,0);
    assert(!await p.evaluate(()=>JSON.stringify(localStorage).includes('个人测试')));
    await press(2);await playState(false);await score(false);
    await p.frameLocator('#appleFrame iframe').locator('button').waitFor();
    assert.equal(embeds,1);
    assert.equal(new URL(await p.locator('#appleLink').getAttribute('href')).pathname,playlist);
    await inspectFrame();await shot('lmf');
    await tap('#minRadio');await p.setViewportSize({width:852,height:393});
    await p.waitForFunction(()=>document.getElementById('app').classList.contains('land'));
    await tap('#start');
    await p.waitForFunction(()=>['count','race'].includes(kartStatus().phase));
    await p.evaluate(()=>kartTest.step(4.5));
    assert.equal(await p.evaluate(()=>kartStatus().phase),'race');
    assert.equal(await p.locator('#appleFrame iframe').count(),1);
    assert.equal(embeds,1,'Minimising / starting reloaded the external player');
    await tap('#mute');assert.equal(await p.locator('#appleFrame iframe').count(),0);
    await tap('#mute');await tap('#pause');await tap('#pauseRadio');
    await press(2);await p.frameLocator('#appleFrame iframe').locator('button').waitFor();
    await inspectFrame();await shot('wide');await tap('#leaveLMF');
    assert.equal(await p.locator('#appleFrame iframe').count(),0);
    await press(3);await tap('#radioClose');await tap('#resume');
    await playState(true);await tap('#mute');await playState(false);await tap('#mute');await playState(true);
    await tap('#pause');await tap('#retire');await tap('#radio');
    await tap('#clearSongs');await playState(false);
    assert.equal(await p.locator('#tracksLocal button').count(),0);
    assert.equal(await p.evaluate(()=>queueUrls.size),0);
    await tap('#minRadio');await score(true);
    await tap('#radio');await press(3);await tap('#musicPower');await tap('#minRadio');await score(false);
    await p.goto(site+'?radio=lmf');
    await p.frameLocator('#appleFrame iframe').locator('button').waitFor();
    assert(await p.locator('#radioPanel').isVisible());
    assert.equal(await p.locator('#tracksLocal button').count(),0);
    await tap('#musicPower');assert.equal(await p.locator('#appleFrame iframe').count(),0);
    await tap('#musicPower');await p.frameLocator('#appleFrame iframe').locator('button').waitFor();
    await tap('#leaveLMF');await score(true);
    assert.deepEqual(issues,[]);
    console.log(engine,'radio passed: two scores, WAV queue, no upload, embedded player lifecycle, pause and mute');
  }catch(e){console.error(engine,issues);throw e}finally{await b.close()}
}
const dir=mkdtempSync(join(tmpdir(),'kart-radio-')),file=join(dir,'test.html');
try{
  if(shots)mkdirSync(shots,{recursive:true});
  execFileSync('node',['build.mjs'],{cwd:root,env:{...process.env,KART_TEST:file}});
  for(const engine of process.env.ENGINE?[process.env.ENGINE]:['chromium','webkit'])await run(engine,file);
}finally{rmSync(dir,{recursive:true,force:true})}

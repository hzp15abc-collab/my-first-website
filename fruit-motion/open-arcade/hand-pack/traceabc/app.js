import {createHandLandmarker,openVideo,stopVideo} from "../shared/hand-model.js";

const $=id=>document.getElementById(id);
const cam=$('cam'), cv=$('cv'), dctx=cv.getContext('2d');
const guide=document.createElement('canvas'), gctx=guide.getContext('2d');   // faint target to show
const paint=document.createElement('canvas'), pctx=paint.getContext('2d');   // child's coloring
let W=0,H=0, samples=[], coverage=0, current='A', stars=0, voiceOn=true, won=false;
const LETTERS='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''), NUMS='0123456789'.split('');
let set=LETTERS;

/* ---------- audio ---------- */
let AC=null; function ac(){ if(!AC) AC=new (window.AudioContext||window.webkitAudioContext)(); return AC; }
function tone(f,t0,d){ const c=ac(),o=c.createOscillator(),g=c.createGain(); o.frequency.value=f; o.type='triangle';
  o.connect(g); g.connect(c.destination); g.gain.setValueAtTime(0.0001,c.currentTime+t0); g.gain.exponentialRampToValueAtTime(0.25,c.currentTime+t0+0.02); g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+t0+d); o.start(c.currentTime+t0); o.stop(c.currentTime+t0+d); }
function winSound(){ [523,659,784,1047].forEach((f,i)=>tone(f,i*0.12,0.3)); }
function speak(t){ if(!voiceOn||!('speechSynthesis'in window))return; try{ const v=speechSynthesis.getVoices().find(v=>v.localService && v.lang.toLowerCase().startsWith('en')); if(!v)return; speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(t); u.voice=v;u.rate=0.95;u.pitch=1.2;speechSynthesis.speak(u);}catch(e){} }
$('voice-btn').onclick=()=>{ voiceOn=!voiceOn; $('voice-btn').textContent=voiceOn?'🔊':'🔇'; };
$('full-btn').onclick=()=>{ if(!document.fullscreenElement) document.documentElement.requestFullscreen?.(); else document.exitFullscreen?.(); };

/* ---------- glyph ---------- */
function buildGrid(){ $('grid').innerHTML=''; set.forEach(ch=>{ const b=document.createElement('button');
  b.textContent=ch; b.className='aspect-square rounded-xl font-extrabold text-lg '+(ch===current?'bg-yellow-400 text-purple-800':'bg-white/25 hover:bg-white/40');
  b.onclick=()=>{ current=ch; buildGrid(); newGlyph(); }; $('grid').appendChild(b); }); }
function buildGlyph(){
  guide.width=paint.width=W; guide.height=paint.height=H;
  // mask for sampling
  const m=document.createElement('canvas'); m.width=W; m.height=H; const mc=m.getContext('2d');
  mc.fillStyle='#fff'; mc.textAlign='center'; mc.textBaseline='middle';
  const fs=Math.min(W,H)*0.72; mc.font=`900 ${fs}px 'Comic Sans MS',system-ui`;
  mc.fillText(current, W/2, H/2);
  const d=mc.getImageData(0,0,W,H).data; samples=[];
  const step=Math.max(7, Math.floor(Math.min(W,H)/46));
  for(let y=0;y<H;y+=step) for(let x=0;x<W;x+=step) if(d[(y*W+x)*4+3]>60) samples.push({x,y,c:false});
  // faint guide (fill + dashed outline)
  gctx.clearRect(0,0,W,H);
  gctx.fillStyle='rgba(255,255,255,0.18)'; gctx.textAlign='center'; gctx.textBaseline='middle'; gctx.font=mc.font; gctx.fillText(current,W/2,H/2);
  gctx.lineWidth=4; gctx.setLineDash([10,10]); gctx.strokeStyle='rgba(255,255,255,0.6)'; gctx.strokeText(current,W/2,H/2); gctx.setLineDash([]);
  pctx.clearRect(0,0,W,H); coverage=0; won=false; $('cover-bar').style.width='0%'; if($('pct'))$('pct').textContent='0%'; $('win').style.opacity='0';
}
function newGlyph(){ liftPen(); buildGlyph(); $('prompt').textContent = '跟着写：'+current; speak((set===LETTERS?'Trace the letter ':'Trace the number ')+current+'!'); }
function resize(){ W=cv.parentElement.clientWidth; H=cv.parentElement.clientHeight; cv.width=W; cv.height=H; buildGlyph(); }
window.addEventListener('resize', resize);

$('tab-az').onclick=()=>{ set=LETTERS; current='A'; tabStyle(); buildGrid(); newGlyph(); };
$('tab-09').onclick=()=>{ set=NUMS; current='0'; tabStyle(); buildGrid(); newGlyph(); };
function tabStyle(){ $('tab-az').className='flex-1 font-bold rounded-xl py-2 '+(set===LETTERS?'bg-white text-purple-700':'bg-white/30'); $('tab-09').className='flex-1 font-bold rounded-xl py-2 '+(set===NUMS?'bg-white text-purple-700':'bg-white/30'); }
$('next').onclick=()=>{ const i=set.indexOf(current); current=set[(i+1)%set.length]; buildGrid(); newGlyph(); };

/* ---------- painting + coverage ---------- */
let lastX=null,lastY=null;
function paintAt(x,y){
  // visual stroke
  pctx.lineCap='round'; pctx.lineJoin='round'; pctx.strokeStyle='#fde047'; pctx.lineWidth=Math.max(14,Math.min(W,H)*0.04);
  pctx.shadowColor='#f59e0b'; pctx.shadowBlur=12;
  if(lastX!=null){ pctx.beginPath(); pctx.moveTo(lastX,lastY); pctx.lineTo(x,y); pctx.stroke(); }
  else { pctx.beginPath(); pctx.arc(x,y,pctx.lineWidth/2,0,7); pctx.fillStyle='#fde047'; pctx.fill(); }
  lastX=x; lastY=y;
  // score: mark nearby samples covered
  const r=Math.max(22,Math.min(W,H)*0.05), r2=r*r; let cnt=0;
  for(const s of samples){ if(!s.c && (s.x-x)**2+(s.y-y)**2<r2) s.c=true; if(s.c) cnt++; }
  coverage=samples.length? cnt/samples.length : 0;
  $('cover-bar').style.width=Math.round(coverage*100)+'%';
  $('pct').textContent=Math.round(coverage*100)+'%';
  if(!won && coverage>=0.72) win();
}
function liftPen(){ lastX=lastY=null; }
function win(){ won=true; stars++; $('stars').textContent=stars; $('win').style.opacity='1'; winSound();
  speak('好棒！ That is '+current+'.');
  setTimeout(()=>{ const i=set.indexOf(current); current=set[(i+1)%set.length]; buildGrid(); newGlyph(); }, 2200);
}

/* ---------- render ---------- */
let cursor=null;
function frame(){
  dctx.clearRect(0,0,W,H);
  dctx.drawImage(guide,0,0);
  dctx.drawImage(paint,0,0);
  if(cursor){ dctx.beginPath(); dctx.arc(cursor.x,cursor.y,16,0,7); dctx.fillStyle='#22d3ee'; dctx.shadowColor='#22d3ee'; dctx.shadowBlur=20; dctx.fill(); dctx.shadowBlur=0;
    dctx.beginPath(); dctx.arc(cursor.x,cursor.y,5,0,7); dctx.fillStyle='#fff'; dctx.fill(); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ---------- mouse ---------- */
let mdown=false;
function mxy(e){ const r=cv.getBoundingClientRect(); const t=e.touches?e.touches[0]:e; return {x:t.clientX-r.left,y:t.clientY-r.top}; }
cv.addEventListener('mousedown',e=>{ ac().resume().catch(()=>{}); mdown=true; const p=mxy(e); cursor=p; paintAt(p.x,p.y); });
cv.addEventListener('mousemove',e=>{ const p=mxy(e); cursor=p; if(mdown) paintAt(p.x,p.y); });
window.addEventListener('mouseup',()=>{ mdown=false; liftPen(); });
cv.addEventListener('touchstart',e=>{ ac().resume().catch(()=>{}); mdown=true; const p=mxy(e); cursor=p; paintAt(p.x,p.y); e.preventDefault(); },{passive:false});
cv.addEventListener('touchmove',e=>{ const p=mxy(e); cursor=p; if(mdown) paintAt(p.x,p.y); e.preventDefault(); },{passive:false});
window.addEventListener('touchend',()=>{ mdown=false; liftPen(); });

/* ---------- hand tracking (kid points; index tip paints when hand visible) ---------- */
let lm=null, running=false, lastT=-1; let fxv=null,fyv=null, poseT=0;
class OE{ constructor(mc=1.6){this.mc=mc;this.b=0.02;this.dc=1;this.x=null;this.dx=0;this.t=null;} a(c,dt){const tau=1/(2*Math.PI*c);return 1/(1+tau/dt);} f(x,t){ if(this.x===null){this.x=x;this.t=t;return x;} const dt=Math.max(1e-3,(t-this.t)/1000),dx=(x-this.x)/dt,aD=this.a(this.dc,dt); const dxh=aD*dx+(1-aD)*this.dx,cut=this.mc+this.b*Math.abs(dxh),a=this.a(cut,dt); const xh=a*x+(1-a)*this.x;this.x=xh;this.dx=dxh;this.t=t;return xh;} }
let session=0, pending=false, cameraRAF=0;
function stopCamera(showHint=true){
  session++; pending=false; running=false;
  cancelAnimationFrame(cameraRAF); stopVideo(cam);
  if(lm){ try{lm.close()}catch(_){} lm=null; }
  cursor=null; lastT=-1; liftPen();
  $('start').disabled=false; $('start').textContent='▶ 开启摄像头';
  if(showHint) $('prompt').textContent='相机关闭 · 跟着写：'+current;
}
async function start(){
  if(running){stopCamera();return;}
  if(pending)return;
  const id=++session; pending=true; $('start').disabled=true;$('start').textContent='载入模型…';
  ac().resume().catch(()=>{});
  let model=null;
  try{
    model=await createHandLandmarker({numHands:1});
    if(id!==session || document.hidden){model.close();return;}
    await openVideo(cam,()=>id===session);
    if(id!==session || document.hidden){model.close();stopVideo(cam);return;}
    lm=model; pending=false; running=true; fxv=new OE();fyv=new OE();poseT=-1000;
    $('start').disabled=false;$('start').textContent='关闭摄像头';$('prompt').textContent='跟着写：'+current;
    loop();
  }catch(e){
    if(model)try{model.close()}catch(_){}
    if(id!==session)return;
    stopCamera(false);
    $('prompt').textContent='相机暂不可用 · 触屏试玩';
  }
}
$('start').onclick=start;
window.addEventListener('pagehide',()=>stopCamera(false));
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopCamera();if(AC)AC.suspend().catch(()=>{});if('speechSynthesis'in window)speechSynthesis.cancel();}});
function loop(){ if(!running) return; const now=performance.now();
  if(cam.readyState>=2 && cam.videoWidth>0 && cam.currentTime!==lastT){ lastT=cam.currentTime;
    try{ const r=lm.detectForVideo(cam,now); const hands=r.landmarks||[];
      if(hands.length){ const h=hands[0], tip=h[8];
        const x=fxv.f((1-tip.x)*W,now), y=fyv.f(tip.y*H,now); cursor={x,y};
        // require TWO fingers (index+middle up, ring+pinky down) so a single shaky finger never paints
        const ext=(t,p)=>Math.hypot(h[0].x-h[t].x,h[0].y-h[t].y)>Math.hypot(h[0].x-h[p].x,h[0].y-h[p].y);
        const two=ext(8,6)&&ext(12,10)&&!ext(16,14)&&!ext(20,18);
        if(two) poseT=now;
        const draw = two || (now-poseT<220);   // small grace so brief dropouts don't lift the pen
        if(draw && !won) paintAt(x,y); else liftPen();
      } else { cursor=null; liftPen(); }
    }catch(e){} }
  cameraRAF=requestAnimationFrame(loop);
}

/* init */
function boot(){ resize(); buildGrid(); $('prompt').textContent='跟着写：A'; }
boot();

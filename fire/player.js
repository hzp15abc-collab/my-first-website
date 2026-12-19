'use strict';
(()=>{
const el=id=>document.getElementById(id);
const [stage,sky,poster,drawer,seek,track,hint,play,movie,audio]=
 'stage sky poster drawer seek track hint play movie audio'.split(' ').map(el);
const acts=[
 [0,'双星初现','低空的红弧渐渐排成五盏灯'],
 [54,'金扇托月','水面扇形升起，红白花冠交替'],
 [81,'赤霞漫湖','多层红球照亮水边烟雾'],
 [129,'紫藤垂落','紫色彗星划过蓝色星屑'],
 [173,'红菊连天','五轮花冠向两边舒展'],
 [218,'蓝紫浮灯','红扇隐去，蓝紫花球在高处绽开'],
 [249,'一柱擎花','三束引线升空，中央主花接连盛放'],
 [277,'金线落雨','金色尾迹落向湖面']
];
const glyph={
 programme:'M3 6h1m5 0h12M3 12h1m5 0h12M3 18h1m5 0h12',
 notes:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 close:'M5 5l14 14M5 19L19 5',next:'M9 6l6 6-6 6',
 play:'M6 4Q6 2.8 7.5 3.6L21 11.3q1 .7 0 1.4L7.5 20.4Q6 21 6 20Z',
 pause:'M5.5 5q0-1 1-1H9q1 0 1 1v14q0 1-1 1H6.5q-1 0-1-1ZM14 5q0-1 1-1h2.5q1 0 1 1v14q0 1-1 1H15q-1 0-1-1Z',
 end:'M4 4v5h5M4 9a8 8 0 1 1 1 8',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 exit:'M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3',
 sound:'M3 9h4l5-4v14l-5-4H3ZM16 8q3 4 0 8m3-11q6 7 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m0-5-5 5'
};
const svg=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path '+(['play','pause'].includes(k)?'fill="currentColor" stroke="none" ':'')+'d="'+glyph[k]+'"/></svg>';
function setIcon(button,k,label,key){
 if(button.dataset.icon===k)return;
 button.dataset.icon=k;button.innerHTML=svg(k);
 button.setAttribute('aria-label',label);button.title=label+' ('+key+')';
}
for(const k of ['programme','notes','close'])el(k).insertAdjacentHTML('afterbegin',svg(k));
const fmt=t=>[Math.floor(t/60),Math.floor(t%60)].map(v=>String(v).padStart(2,'0')).join(':');
const act=t=>acts.findLastIndex(a=>a[0]<=t);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let loading=false,pending=0,waiting=false,media=audio,front=true,render,lastFrame=-1,active=-1,drag=false,afterDrag=false,afterPanel=false,fadeTimer,toastTimer,raf;
function toast(s){
 clearTimeout(toastTimer);el('toast').textContent=s;el('toast').hidden=false;
 toastTimer=setTimeout(()=>el('toast').hidden=true,2700);
}
function reveal(){
 stage.classList.remove('quiet');clearTimeout(fadeTimer);
 if(!media.paused&&!drag&&!drawer.open)fadeTimer=setTimeout(()=>{
  if(!media.paused&&!drag&&!drawer.open&&hint.hidden)stage.classList.add('quiet');
 },2450);
}
function cover(){
 if(!front)return;
 let scale=Math.min(2,devicePixelRatio,2400/Math.max(innerWidth,innerHeight));
 poster.width=Math.round(innerWidth*scale);poster.height=Math.round(innerHeight*scale);
 window.paintFront(poster,performance.now()/1000);
}
let stamp=0;
function shimmer(now){
 if(!front)return;
 if(now-stamp>53&&!drawer.open&&!reduce.matches&&!document.hidden){
  window.paintFront(poster,now/1000);stamp=now;
 }
 requestAnimationFrame(shimmer);
}
function uncover(fade){
 if(!front)return;
 front=false;
 if(fade&&!reduce.matches)poster.animate([{opacity:1},{opacity:0}],{duration:1380,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>poster.hidden=true;
 else poster.hidden=true;
}
const rows=acts.map(([start,name,desc],i)=>{
 const b=document.createElement('button');b.className='cue';b.title=desc;
 b.innerHTML='<img alt="" src="assets/'+i+'.jpg"><span><time>'+fmt(start)+'</time>'+name+'</span>'+svg('next');
 b.onclick=()=>jump(start);el('chapters').append(b);
 if(i){let dot=document.createElement('i');dot.style.left=start/3+'%';el('marks').append(dot)}
 return b;
});
function paint(){
 const t=Math.min(300,media.currentTime),i=act(t),frame=Math.floor(t*24);
 if(i!==active){
  active=i;
  rows.forEach((b,j)=>{
   b.classList.toggle('current',j===i);
   if(j===i)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');
   if(j)el('marks').children[j-1].classList.toggle('past',j<=i);
  });
 }
 const time=fmt(t);
 if(el('elapsed').textContent!==time)el('elapsed').textContent=time;
 seek.setAttribute('aria-valuetext',time+' '+acts[i][1]);
 if(!drag)seek.value=t;
 track.style.setProperty('--at',t/3+'%');
 const ended=t>=300||media.ended,running=waiting||!media.paused||drag&&afterDrag;
 setIcon(play,ended?'end':running?'pause':'play',ended?'重新播放':running?'暂停':'播放','空格');
 if(!front&&render&&frame!==lastFrame){
  lastFrame=frame;
  try{
   const job=render(t),id=++pending;
   loading=!!job;
   if(job){
    waiting=waiting||!media.paused;
    media.pause();
    toast('正在载入烟花…');
    job.then(()=>{
      if(id!==pending||media===movie)return;
      el('toast').hidden=true;
      loading=false;const resume=waiting;waiting=false;lastFrame=-1;
      if(resume&&!drawer.open&&!document.hidden)start();else paint();
    }).catch(()=>{if(id===pending)fallback(waiting)});
   }else if(waiting){
    waiting=false;el('toast').hidden=true;
    if(!drawer.open&&!document.hidden&&!drag)start();
   }
  }catch{fallback()}
 }
}
function loop(){paint();if(!media.paused)raf=requestAnimationFrame(loop)}
function sound(){
 setIcon(el('sound'),media.muted?'mute':'sound',media.muted?'开启声音':'静音','M');
 el('sound').setAttribute('aria-pressed',String(!media.muted));
}
function start(){
 if(loading){waiting=true;toast('正在载入演出…');return}
 if(media.ended||media.currentTime>=300)media.currentTime=0;
 uncover(true);
 const m=media;
 m.play().catch(e=>{
  if(m!==media||e.name==='AbortError')return;
  if(e.name==='NotSupportedError'&&m!==movie)fallback(true);
  else toast('请再次点击播放，或刷新页面');
 });
 paint();reveal();
}
function pause(){waiting=false;media.pause();paint();reveal()}
function toggle(){if(!drawer.open)(media.paused&&!waiting?start:pause)()}
function go(t){
 uncover(false);
 t=Math.min(300,Math.max(0,t));
 if(t===300){waiting=false;media.pause()}
 media.currentTime=t;paint();reveal();
}
function jump(t){afterPanel=false;drawer.close();go(t);start()}
function fallback(resume=!media.paused){
 if(media===movie)return;loading=false;waiting=false;el("toast").hidden=true;
 const t=audio.currentTime;media=movie;render=null;audio.pause();
 movie.preload='auto';movie.muted=audio.muted;sky.hidden=true;movie.hidden=false;movie.currentTime=t;
 loading=true;waiting=resume;
 const parts=Array.from({length:7},async(_,i)=>{
  const r=await fetch('film'+i+'.bin');
  if(!r.ok)throw Error('film');
  return r.blob();
 });
 Promise.all(parts).then(data=>{
  const at=movie.currentTime;
  movie.src=URL.createObjectURL(new Blob(data,{type:'video/mp4'}));
  movie.currentTime=at;
  loading=false;el('toast').hidden=true;
  const playNow=waiting;waiting=false;
  if(playNow&&!drawer.open&&!document.hidden)start();
 }).catch(()=>{loading=waiting=false;toast('视频载入失败，请刷新重试')});
}
for(const m of [audio,movie]){
 m.onplay=()=>{if(media===m){cancelAnimationFrame(raf);loop();reveal()}};
 m.onpause=m.onended=m.onseeked=()=>{if(media===m){paint();reveal()}};
 m.onerror=()=>{if(media===m){if(m===audio)fallback();else toast('视频无法播放，请刷新重试')}};
}
function panel(notes){
 afterPanel=waiting||!media.paused;pause();
 el('heading').textContent=notes?'演出手记':'节目单';
 el('kicker').textContent=notes?'FIELD NOTES':'PROGRAMME';
 el('journal').hidden=!notes;el('chapters').hidden=notes;
 drawer.showModal();el('contents').scrollTop=0;
 if(!notes)rows[active].scrollIntoView({block:'nearest'});
}
drawer.onclose=()=>{
 if(afterPanel&&!document.hidden)start();
 afterPanel=false;reveal();
};
drawer.onclick=e=>{if(e.target===drawer)drawer.close()};
el('programme').onclick=()=>panel(false);el('notes').onclick=()=>panel(true);
el('close').onclick=()=>drawer.close();
document.querySelectorAll('[data-at]').forEach(b=>b.onclick=()=>jump(+b.dataset.at));
play.onclick=toggle;
el('surface').onclick=e=>{
 if(e.pointerType==='touch'&&stage.classList.contains('quiet'))reveal();else toggle();
};
el('sound').onclick=()=>{media.muted=!media.muted;sound();reveal()};
const fullscreen=()=>document.fullscreenElement||document.webkitFullscreenElement;
function fullIcon(){setIcon(el('full'),fullscreen()?'exit':'full',fullscreen()?'退出全屏':'全屏','F')}
el('full').onclick=async()=>{
 const root=document.documentElement;
 try{
  if(fullscreen())await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
  else if(root.requestFullscreen||root.webkitRequestFullscreen)await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);
  else toast('当前浏览器不支持全屏，横屏观看可展开全景');
 }catch{toast('浏览器暂未允许全屏')}
 reveal();
};
for(let name of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(name,fullIcon);
function tooltip(e){
 const box=track.getBoundingClientRect(),x=Math.min(box.width,Math.max(0,e.clientX-box.left)),t=300*x/box.width;
 hint.textContent=fmt(t)+'  ·  '+acts[act(t)][1];hint.hidden=false;
 const edge=hint.offsetWidth/2+5;
 hint.style.left=Math.max(edge-box.left,Math.min(x,innerWidth-box.left-edge))+'px';
}
seek.onpointermove=tooltip;
seek.onpointerleave=()=>{hint.hidden=true;reveal()};
seek.onpointerdown=e=>{
 afterDrag=waiting||!media.paused;waiting=false;drag=true;media.pause();seek.setPointerCapture(e.pointerId);tooltip(e);reveal();
};
seek.oninput=()=>go(+seek.value);
seek.onlostpointercapture=seek.onpointercancel=()=>{
 if(!drag)return;
 drag=false;hint.hidden=true;go(+seek.value);
 if(afterDrag&&media.currentTime<300)start();afterDrag=false;
};
document.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')reveal()});
document.addEventListener('focusin',reveal);
document.addEventListener('keydown',e=>{
 if(drawer.open||e.metaKey||e.ctrlKey||e.altKey)return;
 const step=e.shiftKey?15:5;
 const commands={Space:toggle,ArrowLeft:()=>go(media.currentTime-step),ArrowRight:()=>go(media.currentTime+step),Home:()=>go(0),End:()=>go(300),KeyF:()=>el('full').click(),KeyM:()=>el('sound').click()};
 if(commands[e.code]){e.preventDefault();commands[e.code]();reveal()}
});
document.onvisibilitychange=()=>{if(document.hidden){afterPanel=afterDrag=false;pause()}};
window.addEventListener('resize',cover);
sky.onwebglcontextlost=e=>{e.preventDefault();fallback()};
cover();requestAnimationFrame(shimmer);paint();sound();fullIcon();
try{
 if(location.search.includes('video=1')||!window.DecompressionStream)throw Error('gzip');
 render=window.createShow(sky);
}catch{fallback()}
})();

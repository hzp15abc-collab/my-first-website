'use strict';
const $=s=>document.querySelector(s),audio=$('audio'),play=$('#play'),seek=$('input'),stage=$('section'),clock=$('output'),statusLine=$('#status'),stats=$('#stats'),errorLine=$('#error'),mute=$('#mute'),wide=$('#wide');
const labels='江岸初亮 银花升空 金柳垂落 银白齐射 疏星与余烟 江面扇火 金雨铺开 白光层叠 蓝粉星阵 烟中花环 红色天幕 高空巨花 焰火与倒影 烟中点火 玫红花海 蓝色星幕 夜空余韵 江岸收束'.split(' ');
const fmt=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
const chapter=t=>min(17,Math.floor(t/60));
let raf=0,op=0,loading=true,running=false,dragging=false,resumeDrag=false,finished=false,shown=-1,chosen=-1,frameCount=0,drawMs=0,fpsTime=0,wakeTimer=0,painted=0,maxGap=0,tailStart=0;
const buttons=labels.map((name,i)=>{let b=document.createElement('button');b.innerHTML='<time>'+fmt(i*60)+'</time>'+name;b.onclick=()=>{jump(i*60,true);stage.scrollIntoView({block:'center'})};$('nav').appendChild(b);return b});
function statusText(msg){statusLine.textContent=msg}
function wake(){clearTimeout(wakeTimer);stage.classList.remove('quiet');if(running&&(document.fullscreenElement||document.body.classList.contains('wide')))wakeTimer=setTimeout(()=>stage.classList.add('quiet'),2600)}
function ui(){play.disabled=loading;play.textContent=loading?'准备':finished?'重播':running?'暂停':shown>0?'继续':'播放';wake()}
function paint(t){
 const j=chapter(t);if(!scores.has(j))return false;
 const tic=performance.now();draw(t,scores.get(j));drawMs+=performance.now()-tic;frameCount++;painted++;
 if(shown>=0&&running)maxGap=max(maxGap,t-shown);shown=t;
 if(!dragging)seek.value=t;clock.textContent=t>=D?'17:12.6':fmt(t);
 if(j!==chosen){chosen=j;buttons.forEach((b,i)=>b.setAttribute('aria-current',String(i===j)))}
 if(running&&tic-fpsTime>=1200){stats.textContent='1× · '+Math.round(1000*frameCount/(tic-fpsTime))+' fps';frameCount=0;drawMs=0;fpsTime=tic}
 return true
}
function freeze(){
 tailStart=0;
 ++op;running=false;loading=false;audio.pause();cancelAnimationFrame(raf);ui()
}
function pauseShow(){
 freeze();if(!finished&&scores.has(chapter(audio.currentTime)))paint(audio.currentTime);statusText(finished?'全篇结束':'已暂停')
}
function failed(e){freeze();errorLine.textContent=String(e.message||e)+'。请检查浏览器和网络，点播放重试。';statusText('加载中断')}
function prefetch(i){if(i<17&&!pending.has(i+1)&&!scores.has(i+1))getScore(i+1).catch(()=>{})}
function tick(){
 if(!running)return;
 let t=audio.currentTime,j=chapter(t);target=j;
 if(!scores.has(j)){jump(t,true);return}
 if(t-j*60>39)prefetch(j);
 if(t>shown+.005||t<shown)paint(t);
 raf=requestAnimationFrame(tick)
}
function begin(){
 if(running||loading||document.hidden||audio.paused)return;
 running=true;fpsTime=performance.now();frameCount=drawMs=0;ui();statusText('实时绘制中');tick()
}
function finishTail(t){
 const start=performance.now(),token=op;
 tailStart=t;running=true;
 const last=()=>{if(!running||op!==token)return;
  const at=Math.min(D,t+(performance.now()-start)/1000);paint(at);
  if(at<D)raf=requestAnimationFrame(last);else{freeze();finished=true;ui();statusText('全篇结束')}
 };last()
}
function soundStart(token){
 if(token!==op||document.hidden)return;
 audio.playbackRate=1;audio.defaultPlaybackRate=1;
 audio.play().then(()=>{if(token===op)begin()}).catch(e=>{if(token===op&&e.name!=='AbortError'){if(e.name==='NotAllowedError'){pauseShow();statusText('轻点播放以开启原声')}else failed(e)}})
}
async function jump(t,run){
 freeze();const token=op;t=min(D,max(0,t));target=chapter(t);finished=t>=D;errorLine.textContent='';
 loading=!scores.has(target);ui();if(loading)statusText('正在准备 '+fmt(t)+'…');
 try{
  audio.currentTime=min(t,Number.isFinite(audio.duration)?audio.duration:D);
  if(loading)await getScore(target);
  if(token!==op)return;loading=false;
  paint(t);ui();
  if(run&&!finished&&Number.isFinite(audio.duration)&&t>=audio.duration)finishTail(t);else if(run&&!finished)soundStart(token);else statusText(finished?'全篇结束':t===0?'点播放，开启原声':'已暂停')
 }catch(e){if(token===op)failed(e)}
}
function toggle(){if(running)pauseShow();else if(!loading)jump(finished?0:max(shown,audio.currentTime),true)}
audio.onended=()=>{if(!running)return;cancelAnimationFrame(raf);finishTail(min(D,audio.currentTime))};
audio.onwaiting=()=>{if(running)statusText('正在缓冲原声…')};
audio.onplaying=()=>{if(running)statusText('实时绘制中')};
audio.onerror=()=>failed(Error('无法载入原声'));
audio.onratechange=()=>{if(audio.playbackRate!==1)audio.playbackRate=1};
audio.onpause=()=>{if(running&&audio.paused&&!audio.ended)pauseShow()};
play.onclick=toggle;surface.onclick=()=>{if(stage.classList.contains('quiet'))wake();else toggle()};
mute.onclick=()=>{audio.muted=!audio.muted;mute.textContent=audio.muted?'开声':'静音';wake()};
seek.oninput=()=>{if(!dragging){resumeDrag=running;dragging=true;freeze()}let t=+seek.value;clock.textContent=fmt(t);if(scores.has(chapter(t)))paint(t)};
seek.onchange=()=>{dragging=false;jump(+seek.value,resumeDrag);resumeDrag=false};
wide.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.body.classList.contains('wide'))document.body.classList.remove('wide');else await stage.requestFullscreen()}catch{document.body.classList.toggle('wide')}syncWide()};
function syncWide(){wide.textContent=document.fullscreenElement||document.body.classList.contains('wide')?'退出':'全屏';wake()}
document.onfullscreenchange=syncWide;
document.onkeydown=e=>{if(e.code==='Space'&&!e.target.closest('button,input')){e.preventDefault();toggle()}if(e.key==='Escape'){document.body.classList.remove('wide');syncWide()}};
stage.onpointermove=e=>{if(e.pointerType==='mouse')wake()};
function hide(){if(running||loading||!audio.paused)pauseShow();dragging=resumeDrag=false}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hide()});window.addEventListener('pagehide',hide);
jump(0,false);

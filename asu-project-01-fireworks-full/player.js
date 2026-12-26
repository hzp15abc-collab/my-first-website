'use strict';
const $=s=>document.querySelector(s),audio=$('audio'),play=$('#play'),seek=$('input'),stage=$('section'),clock=$('output'),statusLine=$('#status'),stats=$('#stats'),errorLine=$('#error'),mute=$('#mute'),wide=$('#wide');
const labels='江岸初亮 银花升空 金柳垂落 银白齐射 疏星与余烟 江面扇火 金雨铺开 白光层叠 蓝粉星阵 烟中花环 红色天幕 高空巨花 焰火与倒影 烟中点火 玫红花海 蓝色星幕 夜空余韵 江岸收束'.split(' ');
const fmt=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
const chapter=t=>min(17,Math.floor(t/60));
let raf=0,op=0,loading=true,running=false,dragging=false,resumeDrag=false,finished=false,shown=-1,chosen=-1,frameCount=0,drawMs=0,fpsTime=0,wakeTimer=0,painted=0,maxGap=0,tailStart=0;
const buttons=labels.map((name,i)=>{let b=document.createElement('button');b.innerHTML='<time>'+fmt(i*60)+'</time>'+name;b.onclick=()=>{jump(i*60,true);stage.scrollIntoView({block:'center'})};$('nav').appendChild(b);return b});
function statusText(msg){statusLine.textContent=msg}
let light=false,anchor=0,started=0,lastAudio=0,lastAdvance=0;
const hint=$('#hint');
function warn(msg=''){
 hint.hidden=!msg;hint.textContent=msg;
 if(msg){clearTimeout(wakeTimer);stage.classList.remove('quiet');statusText(msg)}
}
function wake(){clearTimeout(wakeTimer);stage.classList.remove('quiet');if(running&&hint.hidden&&(document.fullscreenElement||document.body.classList.contains('wide')))wakeTimer=setTimeout(()=>stage.classList.add('quiet'),2600)}
function ui(){mute.disabled=shown<0&&loading;mute.textContent=light?'接回原声':'轻量静音';play.disabled=loading;play.textContent=loading?'准备':finished?'重播':running?'暂停':shown>0?'继续':'播放';wake()}
let limit=60,recovery=0,nextWarm=0,attempt=0;
function adapt(ms){
 const budget=ms>28?20:ms>13?30:60;
 if(budget<limit){limit=budget;recovery=0}
 else if(ms<(limit===20?23:10)&&limit<60){if(++recovery>=3){limit=limit===20?30:60;recovery=0}}
 else recovery=0
}
function paint(t){
 const j=chapter(t),i=blockAt(t);if(!scores.has(i))return false;
 const tic=performance.now();draw(t,scores.get(i));drawMs+=performance.now()-tic;frameCount++;painted++;
 if(shown>=0&&running)maxGap=max(maxGap,t-shown);shown=t;
 if(!dragging)seek.value=t;clock.textContent=t>=D?'17:12.6':fmt(t);
 if(j!==chosen){chosen=j;buttons.forEach((b,i)=>b.setAttribute('aria-current',String(i===j)))}
 if(running&&tic-fpsTime>=1200){adapt(drawMs/frameCount);stats.textContent=(limit<60?'节能 ':'')+'1× · '+Math.round(1000*frameCount/(tic-fpsTime))+' fps';frameCount=0;drawMs=0;fpsTime=tic}
 return true
}
function freeze(){
 tailStart=0;warn();
 ++op;running=false;loading=false;audio.pause();cancelAnimationFrame(raf);ui()
}
function pauseShow(){
 freeze();if(!light&&!finished&&audio.readyState&&scores.has(blockAt(audio.currentTime)))paint(audio.currentTime);statusText(finished?'全篇结束':'已暂停')
}
function failed(e){freeze();play.textContent='重试';errorLine.textContent=String(e.message||e)+'。请检查浏览器和网络，点播放重试。';statusText('加载中断')}
function prefetch(i){
 const now=performance.now();if(now<nextWarm||pending.size)return;
 nextWarm=now+300;
 for(let k=i+1;k<=min(i+3,103);k++)if(!scores.has(k)){
  getScore(k).catch(()=>{nextWarm=performance.now()+1400});break
 }
}
function tick(){
 if(!running)return;
 const now=performance.now();
 let t=light?min(D,anchor+(now-started)/1000):audio.currentTime,j=blockAt(t);
 if(light&&t>=D){paint(D);freeze();finished=true;ui();statusText('全篇结束');return}
 if(!light){
  if(t!==lastAudio){lastAudio=t;lastAdvance=now;if(!hint.hidden){warn();statusText('Canvas 实时绘制中')}}
  else if(now-lastAdvance>1000&&hint.hidden)warn('原声等待中 · 可选轻量静音')
 }
 if(j!==target){target=j;trim()}
 if(!scores.has(j)){jump(t,true);return}
 if(t-j*10>.7)prefetch(j);
 if(t-shown>(limit===60?.005:.88/limit)||t<shown)paint(t);
 raf=requestAnimationFrame(tick)
}
function begin(){
 if(running||loading||document.hidden||audio.paused)return;
 warn();lastAdvance=performance.now();lastAudio=audio.currentTime;running=true;fpsTime=performance.now();frameCount=drawMs=0;ui();statusText('Canvas 实时绘制中');tick()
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
 warn('同步原声中 · 可选轻量静音');play.textContent='暂停';
 const since=performance.now(),watch=setInterval(()=>{
  if(token!==op||running||audio.paused){clearInterval(watch);return}
  statusText('原声缓冲中 · 已等 '+Math.floor((performance.now()-since)/1000)+' 秒')
 },1000);
 audio.playbackRate=1;audio.defaultPlaybackRate=1;
 audio.play().then(()=>{if(token===op)begin()}).catch(e=>{if(token===op&&e.name!=='AbortError'){if(e.name==='NotAllowedError'){pauseShow();statusText('轻点播放以开启原声')}else soundFailure()}})
}
async function jump(t,run){
 freeze();const token=op;t=min(D,max(0,t));attempt=t;target=blockAt(t);trim();nextWarm=0;finished=t>=D;errorLine.textContent='';
 loading=!scores.has(target);ui();if(loading)statusText('正在准备 '+fmt(t)+'…');
 try{
  if(!light){
  if(run&&!audio.hasAttribute('src')){
   if(t>0)audio.addEventListener('loadedmetadata',()=>{
    if(op===token&&!light&&abs(audio.currentTime-t)>.25)audio.currentTime=min(t,audio.duration)
   },{once:true});
   audio.src=audio.dataset.src;audio.load()
  }
  if((run&&t>0)||audio.readyState||audio.error){
   if(audio.error)audio.load();
   audio.currentTime=min(t,Number.isFinite(audio.duration)?audio.duration:D)
  }
  }
  if(loading)await getScore(target);
  if(token!==op)return;loading=false;
  paint(t);ui();
  if(light){
   if(run&&!finished&&!document.hidden){
    anchor=t;started=fpsTime=performance.now();frameCount=drawMs=0;running=true;ui();statusText('轻量静音 · 实时绘制');tick()
   }else statusText(finished?'全篇结束':'轻量静音 · 已暂停');
   return
  }
  if(run&&!finished&&Number.isFinite(audio.duration)&&t>=audio.duration)finishTail(t);else if(run&&!finished)soundStart(token);else statusText(finished?'全篇结束':t===0?'点播放听原声，弱网选轻量静音':'已暂停')
 }catch(e){if(token===op)failed(e)}
}
function toggle(){if(running||!audio.paused)pauseShow();else if(!loading)jump(errorLine.textContent?attempt:finished?0:max(0,shown),true)}
audio.onended=()=>{if(light||!running)return;cancelAnimationFrame(raf);finishTail(min(D,audio.currentTime))};
function soundFailure(){
 if(light||!audio.hasAttribute('src'))return;
 attempt=max(0,loading?attempt:shown);freeze();play.textContent='重试';warn('原声中断 · 可选轻量静音')
}
audio.onwaiting=()=>{if(!light&&running)warn('原声缓冲中 · 可选轻量静音')};
audio.onplaying=()=>{if(!light&&running){warn();statusText('Canvas 实时绘制中')}};
audio.onerror=()=>{if(audio.error)soundFailure()};
audio.onratechange=()=>{if(audio.playbackRate!==1)audio.playbackRate=1};
audio.onpause=()=>{if(!light&&running&&audio.paused&&!audio.ended){if(audio.error)soundFailure();else pauseShow()}};
play.onclick=toggle;surface.onclick=()=>{if(stage.classList.contains('quiet'))wake();else toggle()};
mute.onclick=()=>{
 const at=finished?0:loading?attempt:max(0,shown);
 freeze();light=!light;
 if(light&&audio.hasAttribute('src')){audio.removeAttribute('src');audio.load()}
 jump(at,true)
};
seek.oninput=()=>{if(!dragging){resumeDrag=running;dragging=true;freeze()}let t=+seek.value;clock.textContent=fmt(t);if(scores.has(blockAt(t)))paint(t)};
seek.onchange=()=>{dragging=false;jump(+seek.value,resumeDrag);resumeDrag=false};
wide.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.body.classList.contains('wide'))document.body.classList.remove('wide');else await stage.requestFullscreen()}catch{document.body.classList.toggle('wide')}syncWide()};
function syncWide(){wide.textContent=document.fullscreenElement||document.body.classList.contains('wide')?'退出':'全屏';wake()}
document.onfullscreenchange=syncWide;
document.onkeydown=e=>{if(e.code==='Space'&&!e.target.closest('button,input')){e.preventDefault();toggle()}if(e.key==='Escape'){document.body.classList.remove('wide');syncWide()}};
stage.onpointermove=e=>{if(e.pointerType==='mouse')wake()};
function hide(){if(running||loading||!audio.paused)pauseShow();dragging=resumeDrag=false}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hide()});window.addEventListener('pagehide',hide);
if(location.protocol==='file:'&&!embedded(0)){
 const picker=$('#offline');picker.hidden=false;
 statusText('选择解压目录 data 下所有 .bin 文件');
 picker.onchange=()=>{files.clear();for(const f of picker.files)if(/^\d{3}\.bin$/.test(f.name))files.set(parseInt(f.name),f);
 if(files.size!==104){statusText('请选齐 104 份参数');return}
 picker.hidden=true;jump(0,false)}
}else jump(0,false);

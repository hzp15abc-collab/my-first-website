import {WebGLRenderer} from 'three';
import {icons,icon} from './icons.js';
import {fitViewport,monitorViewport} from './viewport.js';
import {tracks,makeTrack} from './track.js';
import {createRace} from './race.js';
import {makeStage,makeShow,makeParty} from './world.js';
import {names,cars,modes,clock,makeHUD,bindControls} from './hud.js';
import {createSound} from './sound.js';
import {createRadio} from './radio.js';
import {createDialogue} from './dialogue.js';
import {createItems} from './snacks.js';
const $=id=>document.getElementById(id), app=$('app');
const {min,max,PI}=Math;
const storageKey='gzkart_v1';
function read(k){try{return JSON.parse(localStorage.getItem(storageKey+k))}catch{return null}}
function write(k,x){try{localStorage.setItem(storageKey+k,JSON.stringify(x))}catch{}}
const prefs=Object.assign({driver:0,route:0,mode:0,assist:true,music:true,voice:true,fx:true,quality:0,language:0,soundtrack:0,hard:false},read('prefs')||{});
for(const [k,n] of Object.entries({driver:4,route:tracks.length,mode:4,quality:3,language:2,soundtrack:2}))if(!(Number.isInteger(prefs[k])&&prefs[k]>=0&&prefs[k]<n))prefs[k]=0;
const query=new URLSearchParams(location.search);
if(/^[0-4]$/.test(query.get('route')))prefs.route=+query.get('route');
if(/^[0-3]$/.test(query.get('mode')))prefs.mode=+query.get('mode');
const personalBest=id=>'v2best'+id;
let phase='menu',pausedFrom,view,screen={width:0,height:0},renderer=null,scene,track,race,hud,anim=0,frame=0;
let angle=.48,face=false,drag=null,spin=true,old=0,acc=0,count=0,muted=false,unlocked=false;
let cup=null,run=0,order=[],path=[],record,renderScale=1,slow=0,reportAt=0,screenFrames=0,skip=false,started=0;
let dialogue=null,speechEnds=0;
const controls=bindControls(()=>['race','count'].includes(phase),()=>{
 if(phase==='count'&&count<=1.34&&count>0&&race.launch())audio.event('food');
});
const audio=createSound();
const radio=createRadio(prefs,audio,()=>{muted=false;write('prefs',prefs);output()},()=>{
 if(phase==='pause'){audio.pause();radio.pause()}
});
audio.mode('menu');
function output(){
 audio.set({...prefs,music:!muted&&prefs.music&&radio.station<2,voice:!muted&&prefs.voice,fx:!muted&&prefs.fx,onSpeaking:radio.duck});
 radio.sync(muted);
 $('mute').innerHTML=icon(muted?'silent':'sound')
}
function speak(i,text){
 const b=$('banter');
 $('speaker').className='avatar av'+i;
 b.querySelector('b').textContent=names[i];b.querySelector('span').textContent=text;
 b.hidden=false;speechEnds=race.time+(phase==='finish'?anim:0)+max(2.45,text.length*.225);
 audio.say(text,i,true)
}
function chatter(time){
 if(time>speechEnds)$('banter').hidden=true;
 dialogue?.tick(time)
}
function unlock(){if(!unlocked){audio.unlock();unlocked=true}}
document.addEventListener('pointerdown',unlock,{capture:true,passive:true});
document.addEventListener('keydown',unlock,{capture:true});
function click(){audio.event('click')}
function state(p){phase=p;app.dataset.phase=p}
function screenOnly(id){for(const name of ['home','garage','game'])$(name).hidden=name!==id;view=id}
function getRenderer(){
 if(!renderer){
  renderer=new WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance',stencil:false});
  renderer.setClearColor(0x000000,0);
  const canvas=renderer.domElement;
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(phase==='race'||phase==='count')pause();$('here').textContent='画面恢复后点继续'});
  canvas.addEventListener('webglcontextrestored',()=>{sizeCanvas();$('here').textContent='已恢复，继续比赛吧'});
 }
 return renderer
}
function dispose(){
 cancelAnimationFrame(frame);frame=0;
 if(scene){scene.dispose();scene=null}
 renderer?.renderLists.dispose();controls.clear();old=0
}
function sizeCanvas(){
 if(!renderer||!renderer.domElement.parentNode)return;
 const el=renderer.domElement.parentNode;
 const w=el.clientWidth,h=el.clientHeight;
 if(!w||!h)return;
 screen={width:w,height:h};
 const px=min(Math.max(.8,window.devicePixelRatio||1),renderScale,Math.sqrt(2100000/(w*h)));
 const W=Math.round(w*px),H=Math.round(h*px);
 if(renderer.domElement.width!==W||renderer.domElement.height!==H){
  renderer.setSize(W,H,false);return true
 }
 return false
}
function fit(){
 const {width:w,height:h}=fitViewport(app),land=w>h;
 app.classList.toggle('land',land);app.classList.toggle('squat',h<362&&land);
 const W=Math.max(w,h),H=Math.min(w,h),game=$('game'),s=game.style;
 s.setProperty('--gw',W+'px');s.setProperty('--gh',H+'px');s.width=W+'px';s.height=H+'px';
 s.transform=land?'none':'translateX('+H+'px) rotate(90deg)';
 s.setProperty('--safex',land?'max(var(--l),var(--r))':'max(var(--t),var(--b))');
 s.setProperty('--safey',land?'max(var(--t),var(--b))':'max(var(--l),var(--r))');
 const changed=sizeCanvas();
 if((changed||phase==='pause')&&scene&&phase!=='loading')draw();
}
function startView(id){
 const r=getRenderer();$(id).appendChild(r.domElement);
 renderScale=prefs.quality===2?1:prefs.quality===1?2:1.67;
 slow=0;screenFrames=0;reportAt=0;sizeCanvas()
}
function failure(e){
 console.error(e);home();
 dialog('暂时未能载入','<p>请用 Safari 或 Chrome 打开游戏，并允许 WebGL 2 图形加速。关闭其他高负载页面后可再试一次。</p>')
}
const off=['50%','0%','100%','50%','50%'];
function update(){
 const {driver,route,mode}=prefs,tr=tracks[route];
 $('crew').innerHTML=names.map((name,i)=>'<button data-driver="'+i+'" class="'+(driver===i?'active':'')+'" aria-pressed="'+(driver===i)+'"><div class="avatar av'+i+'"></div><span class="chosen">'+icon('tick')+'</span><b>'+name+'</b></button>').join('');
 $('tracks').innerHTML=tracks.map((m,i)=>'<button data-route="'+i+'" class="'+(route===i?'active':'')+'" aria-pressed="'+(route===i)+'"><div class="area" style="--off:'+off[i]+'"></div><span class="chosen">'+icon('tick')+'</span><b>'+m.name+'</b></button>').join('');
 $('tracks').classList.toggle('cup',mode===1);
 document.querySelectorAll('[data-mode]').forEach(b=>{const active=+b.dataset.mode===mode;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});
 const rec=read(personalBest(route));
 $('modeInfo').textContent=['4 人 · 3 圈','5 站 · 积分赛','单人 · 3 圈','4 人 · 道具赛'][mode];
 $('course').textContent=mode===1?'首站 '+tr.name+' · 跑齐五站':mode===2&&rec?.time?'个人最佳 '+clock(rec.time):tr.course;
 $('location').innerHTML=icon('pin')+tr.name+' · '+tr.title;
 write('prefs',prefs);
}
$('home').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 click();for(const k of ['driver','route','mode'])if(b.dataset[k]!==undefined){prefs[k]=+b.dataset[k];update();break}
});
function dialog(title,content){
 $('modalTitle').textContent=title;$('modalContent').innerHTML=content;$('modal').hidden=false;$('sheet').scrollTop=0
}
function hideDialog(){$('modal').hidden=true}
$('close').onclick=hideDialog;$('modal').onclick=e=>{if(e.target===$('modal'))hideDialog()};
$('help').onclick=()=>dialog('点样玩？','<p>七点半约食饭，四个都话「就到喇！」。跑完三圈，包尾嗰个埋单。</p>'+
 '<p><b>起步喷</b>　倒数出现 1，点一下右下方的起步键。自动给油，左手点按或长按转向。</p>'+
 '<p><b>连续双喷</b>　弯中按住方向和漂移，外圈变金色松手短喷，0.8 秒内再点一下同一个键。</p>'+
 '<p><b>跳台飞跃</b>　对准蓝色箭头上坡，飞起来再点空喷，落地自动补喷。跟在对手正后方约一秒，还能借尾流加速。</p>'+
 '<p><b>道具赛</b>　穿过问号箱，点右侧道具键。蒸笼挡一次干扰，肠粉留在路上让后车打滑，凉茶给自己提速，冻柠让前一名短暂减速。发现雪花提示时可开盾。</p>'+
 '<p><b>一盅两件</b>　跟金色路标收虾饺、凤爪。一笼短冲，两笼一次长冲。抄内线也可以抢位。</p>'+
 '<p><b>街坊杯</b>　五站按名次积 5、3、2、1 分，同分看最后一站。计时赛的最佳成绩存在本机。</p>'+
 '<p>电脑用 ← → 转向，空格起步、漂移和连喷，Shift 冲刺，C 用道具，Esc 暂停。</p>');
function settings(){
 const items={language:'对白语言',voice:'车手说话',music:'背景音乐',fx:'引擎和音效',hard:'对手难度',assist:'转向辅助',quality:'画质'};
 const labels={language:['普通话','粤语'][prefs.language],hard:prefs.hard?'高手':'街坊',quality:['自动','精细','流畅'][prefs.quality]};
 dialog('驾驶设置',Object.keys(items).map(k=>'<button class="pref '+(labels[k]||prefs[k]?'on':'')+'" data-pref="'+k+'">'+items[k]+'<span>'+(labels[k]||(prefs[k]?'开':'关'))+'</span></button>').join('')+
 '<p>对白使用手机的系统语音。没有合适音色时仍会显示字幕。可在车载电台切换配乐，在线歌单由 Apple Music 控制。</p><p>画质选自动，连续掉帧时会降低渲染分辨率。</p>');
}
$('radio').onclick=()=>radio.open();
$('pauseRadio').onclick=()=>{audio.mode('menu',track.id);audio.resume();radio.open();radio.resume()};
$('settings').onclick=settings;$('modalContent').onclick=e=>{
 const k=e.target.closest('[data-pref]')?.dataset.pref;if(!k)return;
 prefs[k]=k==='quality'?(prefs[k]+1)%3:k==='language'?1-prefs[k]:!prefs[k];muted=false;
 write('prefs',prefs);output();click();const scroll=$('sheet').scrollTop;settings();$('sheet').scrollTop=scroll;
 if(k==='language'||k==='voice'&&prefs.voice)audio.say(prefs.language?'就到喇！开波！':'马上就到，开跑了！',prefs.driver,true);
};
function home(){
 ++run;dispose();screenOnly('home');state('menu');hideDialog();
 $('game').classList.remove('supper');$('loading').hidden=$('results').hidden=$('pausePanel').hidden=true;
 if(renderer)renderer.domElement.remove();
 muted=false;output();audio.mode('menu');if(unlocked)audio.resume();
 cup=null;race=track=hud=dialogue=null;drag=null;update()
}
function garage(d=prefs.driver){
 try{
  dispose();state('garage');screenOnly('garage');prefs.driver=d;
  angle=face?.04:.5;spin=!face;drag=null;
  $('carID').textContent='GUANGZHOU   /   0'+(d+1);$('driver').textContent=names[d];$('vehicle').textContent=cars[d];
  $('closeup').textContent=face?'睇车':'睇样';startView('studio');scene=makeShow(renderer,d);request();
 }catch(e){failure(e)}
}
$('gallery').onclick=()=>{face=false;garage()};
$('garExit').onclick=home;$('pick').onclick=home;
$('garNext').onclick=()=>{click();garage((prefs.driver+1)%4)};
$('garPrev').onclick=()=>{click();garage((prefs.driver+3)%4)};
$('closeup').onclick=()=>{face=!face;angle=face?.01:.49;spin=!face;$('closeup').textContent=face?'睇车':'睇样'};
$('studio').onpointerdown=e=>{
 if(drag)return;drag={id:e.pointerId,x:e.clientX,a:angle};spin=false;$('studio').setPointerCapture(e.pointerId)
};
$('studio').onpointermove=e=>{if(drag?.id===e.pointerId)angle=drag.a+PI*2*(e.clientX-drag.x)/$('studio').clientWidth};
$('studio').onlostpointercapture=()=>{drag=null};
function go(){
 cup=prefs.mode===1?{stage:0,points:[0,0,0,0]}:null;
 launch(true)
}
function begin(){
 if(phase!=='loading'||!scene||!hud)return;
 $('loading').hidden=true;$('hud').hidden=false;
 state('count');count=3.42;old=0;acc=0;
 audio.mode('count',track.id);hud.announce('3');audio.event('beep');audio.say('三、二、一');
 hud.tick(count);request();
}
$('skip').onclick=()=>{skip=true;begin()};
async function launch(intro=false){
 const token=++run;dispose();
 const id=(prefs.route+(cup?.stage||0))%tracks.length;
 screenOnly('game');state('loading');$('game').classList.remove('supper');
 $('pausePanel').hidden=$('results').hidden=$('hud').hidden=$('banter').hidden=true;
 $('loading').dataset.route=id;
 $('loading').hidden=false;
 $('loading').style.setProperty('--off',off[id]);
 $('loc').textContent=[tracks[id].name,tracks[id].title,cup?'第 '+(cup.stage+1)+' / '+tracks.length+' 站':modes[prefs.mode]].join('　/　');
 $('friends').innerHTML=names.map((name,i)=>'<div class="fr" style="--d:'+i*.21+'s"><div class="avatar av'+i+'"></div><span>就到喇！</span></div>').join('');
 $('loadTips').textContent='四部车仲未着火…　转横手机，左转向 · 右漂移';
 if(unlocked)audio.resume();audio.mode('off');output();hud=null;race=null;
 skip=!intro;started=performance.now();anim=0;acc=0;count=3.42;path=[];
 try{
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  if(document.fonts)await Promise.allSettled([document.fonts.load('44px Ink','就到喇！'),document.fonts.ready]);
  if(run!==token)return;
  startView('view');
  track=makeTrack(id);
  record=read(personalBest(id));
  const seed=Date.now()>>>0;
  race=createRace(track,{player:prefs.driver,solo:prefs.mode===2,assist:prefs.assist,hard:prefs.hard,seed,grid:cup?[0,2,1,3,0][cup.stage]:0});
  if(prefs.mode===3)race.items=createItems(track,race,seed);
  dialogue=createDialogue({track,race,language:prefs.language,play:speak});
  scene=makeStage(renderer,track,race);
  hud=makeHUD(track,race,audio,record);
  scene.draw(0,count,screen.width/screen.height);
  $('loadTips').textContent=prefs.mode===3?'穿过问号箱，点道具键　·　倒数到 1 点起步':'倒数到 1 点起步　·　漂移亮金松手，再点双喷';
  const delay=skip?0:max(0,2500-(performance.now()-started));
  setTimeout(()=>{if(run===token)begin()},delay)
 }catch(e){failure(e)}
}
$('start').onclick=go;
$('pause').onclick=pause;
function pause(){
 if(phase!=='race'&&phase!=='count')return;
 pausedFrom=phase;state('pause');controls.clear();audio.pause();radio.pause();
 cancelAnimationFrame(frame);frame=0;old=0;
 $('here').textContent=track.name+' · '+track.title+'　'+clock(race.time);
 $('pausePanel').hidden=false;
}
function resume(){
 if(phase!=='pause')return;
 $('pausePanel').hidden=true;audio.mode(pausedFrom,track.id);audio.resume();radio.resume();state(pausedFrom);old=0;request()
}
$('resume').onclick=resume;
$('retry').onclick=()=>launch();
$('retire').onclick=home;
$('mute').onclick=()=>{
 if(!prefs.music&&!prefs.fx&&!prefs.voice){prefs.fx=true;prefs.music=true;muted=false;write('prefs',prefs)}
 else muted=!muted;
 output()
 if(!muted&&radio.station===2&&prefs.music)hud.talk('暂停 → 电台，重新点播 LMF',2.45,6)
};
function finish(){
 state('finish');controls.clear();
 const p=race.player,solo=prefs.mode===2;
 const fresh=!record||!record.time||p.finish<record.time;
 if(solo&&fresh)write(personalBest(track.id),{time:p.finish,path,driver:p.id});
 const round=race.order.map(c=>c.id);
 if(cup)round.forEach((id,i)=>cup.points[id]+=[5,3,2,1][i]);
 order=cup?round.slice().sort((a,b)=>cup.points[b]-cup.points[a]||round.indexOf(a)-round.indexOf(b)):round;
 const more=!!cup&&cup.stage<tracks.length-1;
 const won=solo?fresh:order[0]===p.id;
 $('hud').hidden=true;$('results').hidden=false;
 audio.mode('finish',track.id);audio.event(won?'win':'lose');
 $('banter').hidden=true;dialogue.finish(order.at(-1),more);
 $('eventTitle').textContent=track.name+'  /  '+modes[prefs.mode]+(cup?'　'+(cup.stage+1)+' / '+tracks.length:'');
 $('resultTitle').textContent=solo?(fresh?'新纪录！':'到埗喇！'):more?'第'+['一','二','三','四'][cup.stage]+'站完赛！':won?'赢咗喇！':names[order[3]]+'埋单！';
 $('record').textContent=names[p.id]+'　'+clock(p.finish)+(solo?'　个人最佳 '+clock(fresh?p.finish:record.time):'　单圈最快 '+clock(min(...p.laps)));
 $('scoreHeader').textContent=cup?(more?'街坊杯 · 暂时排名':'街坊杯 · 最终排名'):solo?'三圈用时':'包尾埋单 · 完赛排名';
 $('scoreList').innerHTML=solo?p.laps.map((s,i)=>'<div class="scoreMember"><b>'+(i+1)+'</b>第 '+(i+1)+' 圈<small>'+clock(s)+'</small></div>').join(''):order.map((id,i)=>{
   const c=race.cars.find(c=>c.id===id);
   const value=cup?cup.points[id]+' 分':c.finish?clock(c.finish):'余 '+Math.ceil(3*track.length-c.s)+' m';
   return '<div class="scoreMember '+(id===p.id?'mine':'')+'"><b>'+(i+1)+'</b><div class="avatar av'+id+'"></div>'+names[id]+(id===p.id?' · 你':'')+'<small>'+value+'</small></div>'
 }).join('');
 $('next').textContent=more?'下一站 · '+tracks[(track.id+1)%tracks.length].name:cup?'再跑一杯':'再嚟一局';
 $('next').onclick=()=>{click();if(more){cup.stage++;launch()}else go()};
 $('ret').onclick=home;
 scene.dispose();scene=null;
 $('game').classList.add('supper');sizeCanvas();
 scene=solo?makeShow(renderer,p.id):makeParty(renderer,order);
 anim=0;old=0
}
function simulate(dt){
 if(phase==='count'){
   const previous=count;count=max(0,count-dt);
   if(count<=0){
    controls.resetTaps();state('race');audio.mode('race',track.id);audio.event('go');hud.announce('开波！',.78);reportAt=0;
   }else if(previous>2.36&&count<=2.36||previous>1.34&&count<=1.34){
    audio.event('beep');hud.announce(count>1.34?'2':'1')
   }
 }
 if(phase==='race'){
   acc+=dt;
   while(acc>=1/120&&!race.done){
    const cmd=controls.read();race.step(1/120,cmd);race.items?.step(1/120,cmd);acc-=1/120;
    if(prefs.mode===2){while(path.length*5<=race.player.s)path.push(Math.round(100*race.time))}
    for(const e of race.events){hud.event(e);dialogue.event(e)}
   }
   if(race.done){finish();return}
   const p=race.player;audio.tick(p.speed,p.drift,p.boost>0,p.lap);chatter(race.time)
 }
 if(phase==='race'||phase==='count')hud.tick(count)
}
function draw(){
 if(!scene)return;
 const aspect=screen.width/screen.height;
 if(phase==='garage')scene.draw(anim,aspect,angle,face);
 else if(phase==='finish')scene.draw(anim,aspect,.46+.24*Math.sin(anim),false,'win');
 else if(race)scene.draw(anim,count,aspect)
}
function request(){if(!frame&&!document.hidden&&['garage','race','count','finish'].includes(phase))frame=requestAnimationFrame(loop)}
function loop(ts){
 frame=0;if(document.hidden)return;
 const ms=old?max(0,ts-old):0;
 if(ms>0&&ms<(phase==='garage'||phase==='finish'?31:7)){request();return}
 const dt=min(.105,ms/1000);old=ts;anim+=dt;
 if(phase==='garage'&&spin)angle+=dt*.38;
 if(phase==='finish')chatter(race.time+anim);
 if(phase==='count'||phase==='race')simulate(dt);
 if(phase==='race'&&!prefs.quality){
   if(!reportAt){reportAt=ts;screenFrames=0}
   screenFrames++;
   if(ts-reportAt>1600){
    const fps=1000*screenFrames/(ts-reportAt);
    if(fps<33)slow++;else slow=0;
    if(slow>0&&renderScale>.91){renderScale=max(.9,renderScale-.27);sizeCanvas()}
    reportAt=ts;screenFrames=0;
   }
 }
 draw();request()
}
function sleep(){
 if(['race','count'].includes(phase))pause();else{controls.clear();if(unlocked)audio.pause();radio.pause()}
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)sleep();
 else{if(phase!=='pause'&&unlocked){audio.resume();radio.resume()}old=0;request()}
});
window.addEventListener('blur',()=>{if(phase==='race'||phase==='count')pause();else controls.clear()});
window.addEventListener('pagehide',sleep);
window.addEventListener('pageshow',()=>{if(unlocked&&phase!=='pause')audio.resume();old=0;request()});
document.addEventListener('keydown',e=>{
 if(e.repeat)return;
 if(e.code==='Escape'||e.code==='KeyP'){
   if(radio.active)radio.close();else if(!$('modal').hidden)hideDialog();else if(phase==='pause')resume();else if(phase==='garage')home();else pause()
 }
 if(e.code==='Enter'&&document.activeElement===document.body&&$('modal').hidden&&!radio.active&&phase==='menu')go();
});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('touchmove',e=>{if(!e.target.closest('#sheet,#radioSheet'))e.preventDefault()},{passive:false});
document.addEventListener('dblclick',e=>e.preventDefault(),{passive:false});
icons();output();state('menu');view='home';update();monitorViewport(fit);
if(query.get('radio')==='lmf')radio.open(true);
// Read-only observations. Test builds also expose a deterministic stepping clock.
window.kartStatus=()=>({phase,route:track?.id,elapsed:race?.time,driver:prefs.driver,mode:prefs.mode,legs:cup?.stage,food:race?.player?.food,lap:race?.player?.lap,steer:race?.player?.steer,charge:race?.player?.charge,rank:race?.player?.rank,boost:race?.player?.boost,draws:renderer?.info.render.calls,triangles:renderer?.info.render.triangles,width:screen.width,height:screen.height,air:race?.player?.air,item:race?.player?.item,station:radio.station});
if(KART_TEST)window.kartTest={freeze(){cancelAnimationFrame(frame);frame=0;old=0},get count(){return count},step(t,input){
 const x=controls.input,prev={...x};Object.assign(x,input);
 for(let i=0;i<t*60&&['count','race'].includes(phase);i++){anim+=1/60;simulate(1/60)}
 Object.assign(x,prev);draw()
},get race(){return race},get track(){return track},get scene(){return scene}};

import * as T from './three.module.js';
import {create,step,press} from './game.js';
import {axes} from './camera.js';
import {stage3} from './stage.js';
import {Frame} from './hud.js';
const {min,max,hypot,round,sqrt}=Math;
const clamp=(v,a,b)=>max(a,min(v,b)),id=s=>document.getElementById(s);
const field=id('playfield'),canvas=id('view'),hud=id('hud'),safe=id('safe'),nav=id('nav');
const c=hud.getContext('2d'),frame=Frame(c),boot=id('boot');
const attrs={alpha:false,antialias:true,powerPreference:'high-performance',stencil:false};
const context=canvas.getContext('webgl2',attrs);
const renderer=context?new T.WebGLRenderer({...attrs,canvas,context}):(await import('./lite.js')).lite(canvas);
const camera=new T.PerspectiveCamera(54,2,.078,120);
let save={mute:false,best:{},run:null,pending:null},key='tideblade-3d-v1';
try{const data=JSON.parse(localStorage.getItem(key));if(data?.best)save=data}catch{}
function store(){try{localStorage.setItem(key,JSON.stringify(save))}catch{}}
if(save.mute)Snd.mute(true);
let state='title',back='title',g=create(),view=stage3(g,camera,true),start,anchor;
let down='',buttons=[],lastNav='',layout,quality=1,last=0,acc=0,delay=0,time=0,slow=0,fast=0,lastFlip=0;
let lost=false,repaint=true;
const pointers=new Map(),keyboard=new Set(),held={},axis={x:0,z:0};
const controls=['sword','jump','dash','cannon'];
const codes={KeyW:'up',KeyA:'left',KeyS:'down',KeyD:'right',ArrowUp:'up',ArrowDown:'down',ArrowRight:'right',ArrowLeft:'left',KeyJ:'sword',KeyK:'jump',Space:'jump',KeyL:'dash',ShiftLeft:'dash',KeyI:'cannon',KeyU:'cannon'};
let stick=null,look=null;
function reset(){
  pointers.clear();keyboard.clear();down='';stick=look=null;acc=axis.x=axis.z=0;
  for(const k of controls){held[k]=false;g.buffer[k]=0}
  g.keys=0;
}
function resolution(){
  const {w,h}=layout,scale=renderer.isLite?min(1,570/w,291/h):min(window.devicePixelRatio||1,1.8,sqrt(1220000/(w*h)))*quality;
  const width=round(w*scale),height=round(h*scale);
  if(canvas.width!==width||canvas.height!==height)renderer.setSize(width,height,false);
  repaint=true;
}
function resize(){
  const width=innerWidth,height=innerHeight,rot=height>width,w=rot?height:width,h=rot?width:height;
  if(!w||!h)return;
  const css=getComputedStyle(safe);
  let [l,r,t,b]=['Left','Right','Top','Bottom'].map(side=>parseFloat(css['padding'+side])||0);
  if(rot)[l,r,t,b]=[t,b,r,l];
  const S=min(h/500,(w-l-r)/730),u=clamp(.795/S,1,1.29);
  const W=w/S,H=h/S,dpr=min(devicePixelRatio||1,2.3,sqrt(1870000/(w*h)));
  const prev=layout;
  layout={W,H,w,h,S,L:l/S,R:r/S,T:t/S,B:b/S,rot,u,width,height,dpr};
  field.style.width=w+'px';field.style.height=h+'px';
  field.style.transform=rot?'translateX('+width+'px) rotate(90deg)':'none';
  hud.width=round(w*dpr);hud.height=round(h*dpr);c.setTransform(hud.width/W,0,0,hud.height/H,0,0);
  camera.aspect=w/h;camera.updateProjectionMatrix();resolution();lastNav='';
  if(prev&&(prev.rot!==rot||Math.abs(prev.w-w)>36)){
    if(state==='game'&&g.time>.36)pause();else reset()
  }
}
function set(next){reset();state=next;buttons=[];lastNav='';repaint=true;last=0}
function initGame(mode,opts={}){
  start={stage:opts.stage||1,score:opts.startScore??opts.score??0,crystals:opts.startCrystals??opts.crystals??0,perks:opts.perks||[]};
  anchor={...start,...opts};
  view.dispose();g=create(mode,start.stage,anchor);
  if(mode==='story'){save.run=anchor;save.pending=null;store()}
  camera.fov=54;view=stage3(g,camera);frame.init(g);set('game');
  if(g.beacon?.lit)frame.notice('从潮灯继续',1.65);
  else if(mode==='story'&&g.stage===2)frame.notice('幽月回廊  ·  长按炮追踪飞鳐',2.4);
  else if(mode==='story'&&g.stage===3)frame.notice('熔潮王座  ·  闪出红圈',2.4);
  Snd.sleep(false);Snd.scene('stage'+g.stage);Snd.fx('start');
}
function pause(){if(state==='game'){set('pause');Snd.sleep(true)}}
function events(){
  for(const e of g.events){
    frame.effect(e);view.fx(e);
    if(e.type==='boss')Snd.scene('boss');
    if(e.type==='wave')Snd.scene('stage2');
    if(e.type==='checkpoint'){
      anchor={...start,startScore:start.score,startCrystals:start.crystals,score:g.score,crystals:g.crystals,checkpoint:true};
      save.run=anchor;store()
    }
    if(!['open','wave','land'].includes(e.type))Snd.fx(e.type,e.combo||1);
  }
  g.events.length=0
}
function finish(){
  delay=g.status==='dead'?.51:.71;set('ending');
  save.best[g.mode]=max(save.best[g.mode]||0,g.score);
  if(g.status==='clear'){
    Snd.scene('clear');
    if(g.mode==='story'){
      save.run=null;
      save.pending=g.stage<3?{stage:g.stage,score:g.score,crystals:g.crystals,perks:g.perks}:null;
    }
  }
  store()
}
function act(action){
  Snd.unlock();
  if(action!=='sound'&&action!=='pause')Snd.fx('ui');
  switch(action){
    case 'sound':save.mute=!save.mute;Snd.mute(save.mute);Snd.fx('ui');store();break;
    case 'help':back=state;set('help');break;
    case 'back':set(back);break;
    case 'home':
      view.dispose();g=create();view=stage3(g,camera,true);
      Snd.scene('menu');Snd.sleep(false);set('title');break;
    case 'center':view.follow.center(g);break;
    case 'pause':pause();break;
    case 'resume':Snd.sleep(false);set('game');break;
    case 'story':
      if(save.pending){g=create('story',save.pending.stage,save.pending);set('perk')}
      else initGame('story',save.run||{});break;
    case 'boss':case 'endless':initGame(action);break;
    case 'retry':initGame(g.mode,anchor);break;
    case 'restart':initGame(g.mode,start);break;
    case 'again':initGame('story');break;
    case 'perk':set('perk');break;
    case 'life':case 'wind':case 'fire':case 'edge':
      initGame('story',{stage:g.stage+1,perks:[...g.perks,action],score:g.score,crystals:g.crystals});break
  }
}
function input(){
  let x=+keyboard.has('right')-keyboard.has('left'),z=+keyboard.has('down')-keyboard.has('up');
  if(stick){x+=stick.dx;z+=stick.dz}
  let m=max(1,hypot(x,z));axis.x=x/m;axis.z=z/m;
  for(const k of controls){
    let on=keyboard.has(k);
    for(const p of pointers.values())if(p.id===k)on=true;
    if(on&&!held[k]&&state==='game')press(g,k);held[k]=on
  }
}
function locate(e){
  const {S,rot,width}=layout,x=(rot?e.clientY:e.clientX)/S,y=(rot?width-e.clientX:e.clientY)/S;
  let id='',d=Infinity;
  for(const b of buttons){
    const dx=x-b.x-b.w*.5,dy=y-b.y-b.h*.5;
    if(Math.abs(dx)<=b.w*.5&&Math.abs(dy)<=b.h*.5&&dx*dx+dy*dy<d){
      d=dx*dx+dy*dy;id=b.id
    }
  }
  return {x,y,id}
}
function tilt(x,y){
  const dx=x-stick.x,dy=y-stick.y,n=hypot(dx,dy);
  const v=clamp((n-5)/(44*layout.u),0,1)/max(.1,n);
  stick.dx=dx*v;stick.dz=dy*v;input()
}
document.addEventListener('pointerdown',e=>{
  if(lost||e.button>0)return;
  e.preventDefault();Snd.unlock();
  const pt=locate(e),{L,B,H,W,u}=layout;
  if(!pt.id&&state==='game'){
    if(!stick&&pt.x<W*.39&&pt.y>H*.32){
      const x=L+110*u,y=H-B-107*u;
      const fixed=hypot(pt.x-x,pt.y-y)<81*u;
      stick={x:fixed?x:clamp(pt.x,L+57,W*.39),y:fixed?y:clamp(pt.y,H*.34,H-B-55),dx:0,dz:0};
      pt.id='stick';tilt(pt.x,pt.y)
    }else if(!look){pt.id='look';look=pt}
  }
  if(!pt.id)return;
  try{hud.setPointerCapture(e.pointerId)}catch{}
  pointers.set(e.pointerId,pt);
  if(controls.includes(pt.id))input();
  else if(!['stick','look'].includes(pt.id))down=pt.id
},{passive:false});
document.addEventListener('pointermove',e=>{
  const p=pointers.get(e.pointerId);if(!p||state!=='game')return;
  const at=locate(e);
  if(p.id==='look'){
    view.follow.drag((at.x-p.x)*.0054,(at.y-p.y)*.0036);p.x=at.x;p.y=at.y
  }else if(p.id==='stick')tilt(at.x,at.y);
  else if(controls.includes(p.id)&&controls.includes(at.id)&&at.id!==p.id&&hypot(p.x-at.x,p.y-at.y)>29){
    p.id=at.id;p.x=at.x;p.y=at.y;input()
  }
});
function release(e){
  const p=pointers.get(e.pointerId);if(!p)return;
  pointers.delete(e.pointerId);
  if(p.id==='stick')stick=null;if(p.id==='look')look=null;
  if(down===p.id)down='';input();
  if(e.type==='pointerup'&&!controls.includes(p.id)&&locate(e).id===p.id)act(p.id)
}
for(const name of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(name,release);
for(const name of ['touchmove','contextmenu','gesturestart','selectstart'])document.addEventListener(name,e=>e.preventDefault(),{passive:false});
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.target.tagName==='BUTTON'&&['Enter','Space'].includes(e.code))return;
  if(e.code==='Escape'||e.code==='KeyP'){
    if(e.repeat)return;
    if(state==='game')pause();else if(state==='pause')act('resume');else if(state==='help')act('back');return
  }
  if(e.code==='Enter'&&!e.repeat){
    const action={title:'story',pause:'resume',dead:'retry',help:'back',clear:g.mode==='story'?(g.stage===3?'again':'perk'):'retry'}[state];
    if(action)act(action);return
  }
  if(state!=='game')return;
  if(e.code==='KeyR')view.follow.center(g);
  const k=codes[e.code];if(k){e.preventDefault();Snd.unlock();keyboard.add(k);input()}
});
document.addEventListener('keyup',e=>{keyboard.delete(codes[e.code]);input()});
function suspend(){pause();reset();Snd.sleep(true);last=0}
function restore(){if(!document.hidden&&state!=='pause'&&!(state==='help'&&back==='pause'))Snd.sleep(false);last=0;repaint=true}
window.addEventListener('blur',suspend);window.addEventListener('focus',restore);
window.addEventListener('pagehide',suspend);window.addEventListener('pageshow',restore);
document.addEventListener('visibilitychange',()=>document.hidden?suspend():restore());
canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();lost=true;suspend();boot.style.display='flex';boot.textContent='正在恢复画面，轻触可刷新';
  boot.style.pointerEvents='auto';boot.onclick=()=>location.reload()
});
canvas.addEventListener('webglcontextrestored',()=>{
  lost=false;boot.style.display='none';boot.style.pointerEvents='none';restore();resize()
});
window.addEventListener('resize',resize);window.visualViewport?.addEventListener('resize',resize);
function navSync(){
  const stamp=state+buttons.map(b=>b.id).join('');
  if(stamp===lastNav)return;
  lastNav=stamp;nav.replaceChildren();const {S}=layout;
  for(const b of buttons){
    const btn=document.createElement('button');
    btn.type='button';btn.setAttribute('aria-label',b.label);btn.dataset.action=b.id;
    btn.style.cssText='left:'+b.x*S+'px;top:'+b.y*S+'px;width:'+b.w*S+'px;height:'+b.h*S+'px';
    btn.addEventListener('click',e=>{
      if(e.detail!==0)return;
      if(!controls.includes(b.id))act(b.id);else if(state==='game')press(g,b.id)
    });nav.appendChild(btn)
  }
}
function paint(dt){
  const live=state==='game'||state==='title'||state==='ending';
  if(repaint||live){
    view.draw(time,dt,held);renderer.render(view.scene,camera);repaint=false
  }
  buttons=frame.draw(state,g,layout,{down,save,held,axis,stick,yaw:view.follow.yaw,lite:renderer.isLite,hit:44/layout.S},time,dt,camera);
  navSync()
}
function tick(now){
  if(!lost&&!document.hidden){
    const idle=state!=='game'&&state!=='ending';
    if(!repaint&&idle&&now-lastFlip<(renderer.isLite?90:31)){requestAnimationFrame(tick);return}
    const delta=last?(now-last)/1000:0,dt=min(.084,delta);
    last=lastFlip=now;
    if(!idle)time+=dt;else if(state==='title')time+=min(.12,delta);
    if(state==='game'){
      acc+=dt;
      const keys={...held,...axes(axis.x,axis.z,view.follow.yaw)};
      while(acc>=1/90&&g.status==='play'){step(g,1/90,keys);acc-=1/90}
      if(g.events.length)events();
      if(g.status!=='play')finish();
      if(!renderer.isLite&&delta>0){
        slow=delta>.029?slow+1:max(0,slow-1);fast=delta<.018?fast+1:0;
        if(slow>16&&quality>.61){quality=max(.61,quality*.82);slow=0;resolution()}
        if(fast>165&&quality<1){quality=min(1,quality+.075);fast=0;resolution()}
      }
    }else if(state==='ending'&&(delay-=dt)<=0)set(g.status);
    paint(dt)
  }
  requestAnimationFrame(tick)
}
resize();paint(0);boot.style.display='none';requestAnimationFrame(tick);

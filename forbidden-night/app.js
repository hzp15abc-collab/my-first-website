import * as T from './three.module.js';
import {step,create} from './survival.js';
import {axes} from './cam.js';
import {stage} from './stage.js';
import {ink} from './ink.js';

const {min,max,hypot,round,sqrt,abs}=Math,clamp=(v,a,b)=>max(a,min(b,v));
const byId=s=>document.getElementById(s);
const field=byId('playfield'),canvas=byId('view'),hud=byId('hud'),safe=byId('safe'),nav=byId('nav'),boot=byId('boot');
const c=hud.getContext('2d'),ui=ink(c,byId('art'));
const attrs={alpha:false,antialias:true,powerPreference:'high-performance',stencil:false};
const context=canvas.getContext('webgl2',attrs);
const renderer=context?new T.WebGLRenderer({...attrs,canvas,context}):(await import('./lite.js')).lite(canvas);
const camera=new T.PerspectiveCamera(55,2,.08,450);
let view=null;
const key='forbidden-night-1';
let save={best:0,wins:0,clears:0,mute:false,spawn:0,outfit:0,mode:0};
try{const data=JSON.parse(localStorage.getItem(key));if(data&&Number.isInteger(data.best))save={...save,...data}}catch{}
function store(){try{localStorage.setItem(key,JSON.stringify(save))}catch{}}
if(save.mute)Snd.mute(true);
let state='title',back='title',prev='game',spawn=clamp(save.spawn|0,0,3);
let outfit=clamp(save.outfit|0,0,2),mode=save.mode===1?1:0;
let g=create({spawn,mode,outfit});
let down='',buttons=[],lastNav='',layout,quality=1,last=0,acc=0,fly=0,fade=0,time=0,slow=0,fast=0,lastFlip=0;
let lost=false,repaint=true,stick=null,look=null;
const pointers=new Map(),keyboard=new Set(),held={},pulse={},axis={x:0,z:0};
const controls=['fire','jump','dash','heal','swap'];
const codes={KeyW:'up',KeyA:'left',KeyS:'down',KeyD:'right',ArrowUp:'up',ArrowDown:'down',ArrowRight:'right',ArrowLeft:'left',
 KeyJ:'fire',KeyK:'swap',Space:'jump',KeyL:'dash',ShiftLeft:'dash',KeyH:'heal'};
function reset(){
  pointers.clear();keyboard.clear();down='';stick=look=null;acc=axis.x=axis.z=0;
  for(const k of controls)held[k]=pulse[k]=false
}
function resolution(){
  const {w,h}=layout;
  const scale=renderer.isLite?min(1,760/w,388/h):min(window.devicePixelRatio||1,1.85,sqrt(1390000/(w*h)))*quality;
  const width=round(w*scale),height=round(h*scale);
  if(canvas.width!==width||canvas.height!==height)renderer.setSize(width,height,false);
  repaint=true
}
function resize(){
  const width=innerWidth,height=innerHeight,rot=height>width,w=rot?height:width,h=rot?width:height;
  if(!w||!h)return;
  const css=getComputedStyle(safe);
  let [l,r,t,b]=['Left','Right','Top','Bottom'].map(side=>parseFloat(css['padding'+side])||0);
  if(rot)[l,r,t,b]=[t,b,r,l];
  const S=min((h-t-b)/428,h/469,(w-l-r)/836),u=min(clamp(.81/S,1,1.32),(w-l-r)/(756*S));
  const W=w/S,H=h/S,dpr=min(devicePixelRatio||1,2.25,sqrt(1830000/(w*h)));
  const before=layout;
  layout={W,H,w,h,S,L:l/S,R:r/S,T:t/S,B:b/S,rot,u,width,height,dpr};
  field.style.width=w+'px';field.style.height=h+'px';
  field.style.transform=rot?'translateX('+width+'px) rotate(90deg)':'none';
  hud.width=round(w*dpr);hud.height=round(h*dpr);c.setTransform(hud.width/W,0,0,hud.height/H,0,0);
  camera.aspect=w/h;camera.updateProjectionMatrix();resolution();lastNav='';
  if(before&&(before.rot!==rot||abs(before.w-w)>36)){pause();reset()}
}
function set(mode){
  reset();state=mode;buttons=[];lastNav='';repaint=true;last=0
}
function prep(show=false){
  if(!view)view=stage(camera,!!renderer.isLite);
  const seed=show?988:(Math.random()*4294967296)>>>0;
  g=create({spawn:show?0:spawn,mode,outfit,seed});g.events.length=0;
  view.reset(g)
}
function start(){
  save.spawn=spawn;save.outfit=outfit;save.mode=mode;store();fly=0;fade=.8;
  prep();ui.start();set('intro');
  Snd.sleep(false);Snd.scene('stage1');Snd.fx('start')
}
function pause(){
  if(state==='game'||state==='intro'){prev=state;set('pause');Snd.sleep(true)}
}
function events(){
  const p=g.p;
  for(const e of g.events){
    ui.effect(e,g);view.fx(e,g);
    const {type,actor,victim}=e,d=hypot(p.x-e.x,p.z-e.z);
    if(type==='kill'&&actor===0)Snd.fx('kill');
    if(type==='hit'){
      if(actor===0)Snd.fx('hit');
      if(victim===0)Snd.fx('hurt')
    }
    if(type==='drop')Snd.fx('checkpoint');
    if(type==='shrink'||type==='curse')Snd.fx('warn');
    if(type==='wave'||type==='rest')Snd.fx(type);
    if(type==='shot'||type==='slash'){
      if(actor===0)Snd.fx(type,e.combo);
      else if(d<19)Snd.fx('other')
    }
    if(d<10&&['wake','blast','claw'].includes(type))Snd.fx(type);
    if(!actor&&['jump','land','dash','pickup','heal','swap'].includes(type))Snd.fx(type)
  }
  g.events.length=0;
  Snd.scene(g.mode?['','stage1','stage2','boss'][g.wave]:g.alive<=3?'boss':g.zone.phase>=3?'stage3':g.zone.phase===2?'stage2':'stage1')
}
function finish(){
  const win=g.status==='win';set(g.status);fade=.64;
  if(win)save[g.mode?'clears':'wins']++;
  save.best=max(save.best,g.p.kills);store();
  Snd.fx(win?'clear':'death');Snd.scene(win?'clear':'menu')
}
function act(action){
  Snd.unlock();
  if(action!=='sound'&&action!=='pause')Snd.fx('ui');
  if(/^point[0-3]$/.test(action)){spawn=+action[5];save.spawn=spawn;store();return}
  if(/^cloth[0-2]$/.test(action)){outfit=+action[5];save.outfit=outfit;store();prep(true);return}
  if(action==='battle'||action==='siege'){mode=+(action==='siege');save.mode=mode;store();return}
  switch(action){
    case 'sound':save.mute=!save.mute;Snd.mute(save.mute);store();break;
    case 'robe':prep(true);back=state;set('robe');break;
    case 'help':case 'ports':back=state;set(action);break;
    case 'map':back=prev=state;set('map');Snd.sleep(true);break;
    case 'backHelp':case 'back':set(back);if(back==='game')Snd.sleep(false);break;
    case 'home':Snd.scene('menu');Snd.sleep(false);fade=.34;set('title');break;
    case 'center':view.follow.center(g);break;
    case 'pause':pause();break;
    case 'resume':Snd.sleep(false);set(prev);break;
    case 'leave':set('leave');break;
    case 'start':case 'again':start();break
  }
}
function input(){
  let x=+keyboard.has('right')-keyboard.has('left'),z=+keyboard.has('down')-keyboard.has('up');
  if(stick){x+=stick.dx;z+=stick.dz}
  const m=max(1,hypot(x,z));axis.x=x/m;axis.z=z/m;
  for(const k of controls){
    let on=keyboard.has(k);
    for(const p of pointers.values())if(p.id===k)on=true;
    if(on&&!held[k]&&state==='game'){
      pulse[k]=true;
      if(k==='heal'){
        if(!g.p.kits)ui.notice('没有药葫芦',.7);
        else if(g.p.hp>=100)ui.notice('生命已满',.7);
        else if(g.p.healCD>0)ui.notice('稍后再用药',.7)
      }
    }
    held[k]=on
  }
}
function locate(e){
  const {S,rot,width}=layout,x=(rot?e.clientY:e.clientX)/S,y=(rot?width-e.clientX:e.clientY)/S;
  let id='',d=Infinity;
  for(const b of buttons){
    const dx=x-b.x-b.w*.5,dy=y-b.y-b.h*.5;
    if(abs(dx)<=b.w*.5&&abs(dy)<=b.h*.5&&dx*dx+dy*dy<d){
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
      const x=L+105*u,y=H-B-100*u;
      const fixed=hypot(pt.x-x,pt.y-y)<82*u;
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
  if(p.id==='look'||p.id==='fire'){
    // Let subpixel thumb motion accumulate without interrupting target tracking.
    if(p.id==='fire'&&hypot(at.x-p.x,at.y-p.y)*layout.S<4)return;
    view.follow.drag((at.x-p.x)*.0057,(at.y-p.y)*.0038);p.x=at.x;p.y=at.y
  }else if(p.id==='stick')tilt(at.x,at.y)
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
    if(state==='game'||state==='intro')pause();else if(state==='pause'||state==='leave')act('resume');else if(['help','ports','map','robe'].includes(state))act('back');return
  }
  if(e.code==='Enter'&&!e.repeat){
    const action={title:'start',ports:'start',pause:'resume',win:'again',dead:'again',map:'resume',help:'back',robe:'back'}[state];
    if(action)act(action);return
  }
  if(state!=='game')return;
  if(e.code==='KeyR')view.follow.center(g);
  if(e.code==='KeyM'&&!e.repeat)act('map');
  const k=codes[e.code];if(k){e.preventDefault();Snd.unlock();keyboard.add(k);input()}
});
document.addEventListener('keyup',e=>{keyboard.delete(codes[e.code]);input()});
function suspend(){pause();reset();Snd.sleep(true);last=0}
function restore(){
  if(!document.hidden&&!['pause','map','leave'].includes(state)&&!(state==='help'&&back==='pause'))Snd.sleep(false);
  last=0;repaint=true
}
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
  const stamp=state+buttons.map(b=>b.id+b.label).join('');
  if(stamp===lastNav)return;
  lastNav=stamp;nav.replaceChildren();const {S}=layout;
  for(const b of buttons){
    const btn=document.createElement('button');
    btn.type='button';btn.setAttribute('aria-label',b.label);btn.dataset.action=b.id;
    btn.style.cssText='left:'+b.x*S+'px;top:'+b.y*S+'px;width:'+b.w*S+'px;height:'+b.h*S+'px';
    btn.addEventListener('click',e=>{
      if(e.detail!==0)return;
      if(!controls.includes(b.id))act(b.id);else if(state==='game'){Snd.unlock();pulse[b.id]=true}
    });nav.appendChild(btn)
  }
}
function paint(dt){
  const display=state==='title'||state==='ports'||state==='help'&&back==='title';
  if(view&&!display&&(repaint||['game','intro','robe'].includes(state))){
    const layer=['game','intro','robe'].includes(state)?state:['win','dead'].includes(state)?'end':prev;
    view.draw(g,time,dt,held,layer,fly);
    if(!renderer.isLite)view.reflection(renderer,camera,time,quality,repaint);
    renderer.render(view.scene,camera)
  }
  repaint=false;
  buttons=ui.draw(state,g,layout,{down,save,held,axis,stick,yaw:view?.follow.yaw||0,lite:renderer.isLite,hit:44/layout.S,spawn,mode,outfit,fly,fade,back},time,dt,camera);
  navSync()
}
function tick(now){
  if(!lost&&!document.hidden){
    const idle=state!=='game'&&state!=='intro';
    if(!repaint&&idle&&now-lastFlip<(renderer.isLite?82:31)){requestAnimationFrame(tick);return}
    // Leave headroom on high-refresh phones. Keep advancing the simulation at 60 Hz.
    if(!repaint&&!idle&&now-lastFlip<12){requestAnimationFrame(tick);return}
    const delta=last?(now-last)/1000:0,dt=min(.091,delta);
    last=lastFlip=now;fade=max(0,fade-dt*2.4);
    if(!idle)time+=dt;else if(state==='title'||state==='win'||state==='robe')time+=min(.12,delta);
    if(state==='game'){
      acc+=view.freeze(dt);
      const dir=axes(axis.x,axis.z,view.follow.yaw);
      while(acc>=1/60&&g.status==='play'){
        step(g,1/60,{...dir,...pulse,fire:held.fire||pulse.fire});
        for(const k of controls)pulse[k]=false;
        acc-=1/60
      }
      if(g.events.length)events();
      if(g.status!=='play')finish();
      if(!renderer.isLite&&delta>0){
        slow=delta>.027?slow+1:max(0,slow-1);fast=delta<.018?fast+1:0;
        if(slow>18&&quality>.6){quality=max(.6,quality*.82);slow=0;resolution()}
        if(fast>185&&quality<1){quality=min(1,quality+.075);fast=0;resolution()}
      }
    }else if(state==='intro'){
      fly=min(1,fly+dt/1.65);
      if(fly===1){set('game');Snd.fx(mode?'wave':'land')}
    }
    paint(dt)
  }
  requestAnimationFrame(tick)
}
const art=byId('art');
if(art.decode)try{await art.decode()}catch{}
resize();paint(0);boot.style.display='none';requestAnimationFrame(tick);

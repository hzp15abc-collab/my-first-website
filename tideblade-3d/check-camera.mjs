// Independent mobile camera tests. Uses production physics, transforms, lens
// and stick mapping. Tests run without browser-only rendering dependencies.
import {create,step} from './game.js';
import {axes,Follow} from './camera.js';
import {PerspectiveCamera,Vector3} from './three.module.js';
import assert from 'node:assert/strict';

const {atan2,sin,cos,abs,min,max,hypot,PI}=Math;
const D=180/PI, clamp=(a,lo,hi)=>max(lo,min(hi,a));
const wrap=r=>atan2(sin(r),cos(r)),fixed=n=>Number(n.toFixed(3));
let failed=0;
function check(cond,label,actual){if(!cond){console.error('FAIL',label,actual); failed++}}
// Accept integer and fractional ratios between render and physics frequency.
function run({mode='story',stage=1,seconds=10,aspect=852/393,hz=90,init=()=>{},input=()=>({}),sample=()=>{}}){
  const g=create(mode,stage), p=g.p, c=new PerspectiveCamera(54,aspect,.08,180),f=new Follow(c,p);
  const data={g,p,c,f},stats={falls:0,turn:0,head:-10,foot:10,torso:-10,headClip:0,footClip:0,centerClip:0,visibleGap:0,hiddenGap:0,camJerk:0,camStep:0};
  init(data);
  let sim=0,lastYaw=f.yaw,py=null;
  for(let n=0;n<seconds*hz&&g.status==='play';n++){
    const t=n/hz, keys=input(data,t,n);
    const k={...keys,...axes(keys.x||0,keys.z||0,f.yaw)};
    while(sim<Math.floor(90*(n+1)/hz)){
      step(g,1/90,k);sim++;
      for(const e of g.events)if(e.type==='hurt'&&e.fall)stats.falls++;
      g.events.length=0;
    }
    f.update(g,1/hz,k);
    stats.turn+=abs(wrap(f.yaw-lastYaw))*D; lastYaw=f.yaw;
    const proj=y=>new Vector3(p.x,p.y+y,p.z).project(c);
    const top=proj(1.85),feet=proj(0),chest=proj(.92);
    assert(Number.isFinite(top.x+top.y+chest.y+feet.y+f.yaw+c.position.y),'finite projection');
    if(py!==null)stats.camStep=max(stats.camStep,abs(c.position.y-py));py=c.position.y;
    if(p.y>=0){
      stats.head=max(stats.head,top.y);stats.foot=min(stats.foot,feet.y);
      stats.torso=max(stats.torso,abs(chest.y));
      if(top.y>1)stats.headClip++;
      if(feet.y< -1)stats.footClip++;
      if(abs(chest.y)>1||abs(chest.x)>1)stats.centerClip++;
    }
    if(g.nav?.jump){
      const landing=g.main[p.pad+1];
      const probe=new Vector3(clamp(g.nav.x,landing.x-landing.w/2+.5,landing.x+landing.w/2-.5),landing.y,landing.z+landing.d/2-.45).project(c);
      if(abs(probe.x)<1&&abs(probe.y)<1&&abs(probe.z)<1)stats.visibleGap++;
      else stats.hiddenGap++;
    }
    sample(data,k,t,stats);
  }
  return {x:fixed(p.x),z:fixed(p.z),yaw:fixed(f.yaw*D),...Object.fromEntries(Object.entries(stats).map(([k,v])=>[k,fixed(v)]))};
}

for(let i=-1000;i<=1000;i++){
  const yaw=i*PI/65,a=axes(0,-1,yaw),r=axes(1,0,yaw),diag=axes(1,-1,yaw);
  assert(abs(hypot(diag.x,diag.z)-1)<1e-9);
  assert(abs(a.x*r.x+a.z*r.z)<1e-9&&abs(a.x+sin(yaw))+abs(a.z+cos(yaw))<1e-9);
}
console.log('PASS stick transforms and diagonal normalization (2,001 incl wrap)');
const rows=[];
for(const hz of [30,60,90])for(const stage of [1,2,3])for(const action of ['sword','cannon']){
  let cross=0,visitedLast=false,crossMax=0;
  const out=run({stage,hz,seconds:11,
    input:({g})=>({z:-1,[action]:true,jump:g.nav?.jump||false}),
    sample:({g,p,f})=>{
      if(p.pad===g.main.length-1)visitedLast=true;
      if(!visitedLast){cross=max(cross,-p.z);crossMax=max(crossMax,abs(wrap(f.yaw))*D)}
    }});
  const q={stage,action,hz,x:out.x,z:out.z,progress:fixed(cross),yawBridge:fixed(crossMax),yawTotal:out.turn,falls:out.falls,hiddenGap:out.hiddenGap};
  rows.push(q);
  check(q.progress>=57&&q.yawBridge<20&&!q.falls&&visitedLast,'Forward attack should not strand the player before final island',q);
  check(out.visibleGap>0&&!out.hiddenGap,'Approach to gaps should show the next landing',q);
}
console.table(rows);
const leaps=[];
for(const aspect of [1.54,2.17,2.5])for(const pitch of [.071,.36,.91])for(const moving of [false,true]){
  const out=run({aspect,seconds:3,init:({f})=>{f.pitch=pitch},input:(_,t,n)=>({jump:n===90||n===128,z:moving&&t>.80?-1:0})});
  const q={aspect,pitch,moving,top:out.head,bottom:out.foot,headClip:out.headClip,footClip:out.footClip,centerClip:out.centerClip};
  leaps.push(q);
  check(!q.centerClip&&q.headClip<=2&&q.footClip<=2,'Double jump: body should remain in frame',q);
}
console.table(leaps);
const rot=run({seconds:1,init:({g,f,p})=>{
  f.yaw=f.goal=(179/D);const a=-179/D;
  // Angular branch cut is an isolated lens test; no simulated clear depends on this target.
  const goal={x:p.x-sin(a),z:p.z-cos(a)};f.center({...g,target:goal,nav:goal,gate:goal})
}});
check(rot.turn<2.01&&rot.turn>1.99,'Manual center should not orbit 358 degrees',rot);
console.log('Center across ±pi',rot.turn,'deg');
const centering=[];let centerAttempts=0;
for(let stage=1;stage<=3;stage++)for(const hold of [1.2,1.4,1.65,2.0]){
  let delta=0,screenEnemy=0,screenRoute=0;
  run({stage,seconds:hold+.55,
    input:({g,p,f},t,n)=>{
      if(n===Math.round(hold*90)&&g.target&&g.nav){
        centerAttempts++;
        const angle=q=>atan2(p.x-q.x,p.z-q.z);
        screenEnemy=fixed(angle(g.target)*D);screenRoute=fixed(angle(g.nav)*D);f.center(g);
        delta=fixed(abs(wrap(f.goal-angle(g.nav)))*D);
      }return {z:t<=hold?-1:0}
    }});
  if(delta>75)centering.push({stage,hold,delta,screenEnemy,screenRoute});
}
check(centerAttempts>0&&!centering.length,'Manual recenter while traversing islands should favor the route over enemies',centering);
console.log('User recenter >75 degrees from intended route',centering,'of',centerAttempts);
const lens=[];
for(let stage=1;stage<=3;stage++){
  // Static sweep deliberately isolates lens behavior next to a raised island.
  const g=create('story',stage),p=g.p;
  for(const pad of g.pads.filter(q=>q.side)){
    const main=g.main.find(a=>abs(pad.z-a.z)<a.d/2),dir=Math.sign(pad.x-main.x);
    const x=main.x+dir*(main.w/2-.13);
    Object.assign(p,{x,y:main.y,z:pad.z,ground:true,pad:g.pads.indexOf(main)});
    const c=new PerspectiveCamera(54,2.17,.08,180),f=new Follow(c,p);
    f.manual=200;f.pitch=.085;let last=null,maxStep=0,maxY=0,angle=0;
    for(let i=0;i<720;i++){
      f.goal=f.yaw=i*PI/360;
      f.update(g,1/90,{});
      if(last!==null&&abs(c.position.y-last)>maxStep){maxStep=abs(c.position.y-last);angle=i/2}
      maxY=max(maxY,c.position.y);last=c.position.y;
    }
    lens.push({stage,sideX:pad.x,peak:fixed(maxY),step:fixed(maxStep),angle});
  }
}
console.table(lens);
for(const q of lens)check(q.step<.55,'No sudden camera rise while panning near a high platform',q);
console.log('Camera tests with issues:',failed);
if(failed)process.exitCode=1;

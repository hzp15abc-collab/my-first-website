// Palace survival. All randomness comes from the round seed. World -Z is north.
// The rendering loop advances this simulation at 60 Hz and drains g.events.
// x,z are world-space movement. fire is held. swap, jump, dash, heal are edges.
import {blocks,spawns} from './court.js';
export const spawnPoints=spawns;
const {abs,sin,cos,min,max,atan2,sqrt,floor,round,PI}=Math, TAU=PI*2;
const clamp=(v,a,b)=>min(b,max(a,v)), len=(x,z)=>sqrt(x*x+z*z);
const dist=(a,b)=>len(b.x-a.x,b.z-a.z), bearing=(a,b)=>atan2(a.x-b.x,a.z-b.z);
const R=.44, chest=1.12, CLEAR=.68, XMAX=90-R, ZMAX=105-R;
const point=(x,z)=>({x,z});
const walls=blocks.map(({x,z,w,d,h})=>({x0:x-w*.5,x1:x+w*.5,z0:z-d*.5,z1:z+d*.5,h}));
const bins=Array.from({length:21*18},()=>[]);
for(const w of walls){
  for(let z=0;z<21;z++) for(let x=0;x<18;x++){
    if(w.x0-2<(x+1)*10-90&&w.x1+2>x*10-90&&w.z0-2<(z+1)*10-105&&w.z1+2>z*10-105)bins[x+z*18].push(w)
  }
}
const nearby=(x,z)=>bins[clamp(floor((x+90)/10),0,17)+18*clamp(floor((z+105)/10),0,20)];
function occupied(x,z,m=R){
  if(abs(x)>90-m||abs(z)>105-m)return true;
  for(const b of m<=2?nearby(x,z):walls)
    if(x>b.x0-m&&x<b.x1+m&&z>b.z0-m&&z<b.z1+m)return true;
  return false
}
// Segment against the same footprints used by the character controller.
// With no Y coordinates the test is horizontal, for walking routes.
function clip(x,z,X,Z,m=0,y=0,Y=0){
  const dx=X-x,dz=Z-z,ix=dx?1/dx:0,iz=dz?1/dz:0;
  const left=min(x,X),right=max(x,X),top=min(z,Z),bottom=max(z,Z),low=min(y,Y);
  let best=2;
  for(const b of max(abs(dx),abs(dz))+m<2?nearby(x,z):walls){
    if(low>b.h||right<=b.x0-m||left>=b.x1+m||bottom<=b.z0-m||top>=b.z1+m)continue;
    let enter=0,exit=1;
    if(dx){
      const a=(b.x0-x-m)*ix,c=(b.x1-x+m)*ix;
      enter=max(enter,min(a,c));exit=min(exit,max(a,c))
    }
    if(dz){
      const a=(b.z0-z-m)*iz,c=(b.z1-z+m)*iz;
      enter=max(enter,min(a,c));exit=min(exit,max(a,c))
    }
    if(y>b.h)enter=max(enter,(b.h-y)/(Y-y));
    else if(Y>b.h)exit=min(exit,(b.h-y)/(Y-y));
    if(enter<=exit&&enter<best){
      if(low===0&&Y===0&&y===0)return 0;
      best=enter
    }
  }
  return best
}
export function lineClear(a,b){
  return clip(a.x,a.z,b.x,b.z,0,(a.y??0)+chest,(b.y??0)+chest)>1
}
const walk=(a,b,m=R-.002)=>clip(a.x,a.z,b.x,b.z,m)>1;
// Build one reusable graph of expanded corners. Warm it up at creation so the first frame stays smooth.
let routes;
function chart(){
  const nodes=[];
  for(const b of walls)for(const x of [b.x0-CLEAR,b.x1+CLEAR])for(const z of [b.z0-CLEAR,b.z1+CLEAR]){
    if(!occupied(x,z,.52)&&abs(x)<89.5&&abs(z)<104.5)nodes.push({x,z,i:nodes.length})
  }
  const n=nodes.length,D=Array.from(nodes,()=>new Float32Array(n).fill(1e6));
  for(let i=0;i<n;i++){
    D[i][i]=0;
    for(let j=0;j<i;j++)if(walk(nodes[i],nodes[j]))D[i][j]=D[j][i]=dist(nodes[i],nodes[j])
  }
  for(let k=0;k<n;k++){
    const row=D[k];
    for(let i=0;i<n;i++){
      const cur=D[i],a=cur[k];if(a>1e5)continue;
      for(let j=0;j<n;j++){const via=a+row[j];if(via<cur[j])cur[j]=via}
    }
  }
  return {nodes,D}
}
function fromGoal(nodes,b){
  const dst=[];
  for(const a of nodes)if(walk(b,a))dst.push({i:a.i,d:dist(a,b)});
  return dst
}
export function waypoint(a,b){
  if(walk(a,b))return b;
  if(!routes)routes=chart();
  const {nodes,D}=routes,dst=fromGoal(nodes,b);
  let best=1e7,leg=0,p=b;
  for(const u of nodes){
    const d=dist(a,u);
    if(d<.076||d+dist(u,b)>best+.001||!walk(a,u))continue;
    const row=D[u.i];
    for(const v of dst){
      const score=d+row[v.i]+v.d;
      if(score<best-.0001||score<best+.0001&&d>leg){
        p=u;best=score;leg=d
      }
    }
  }
  if(!leg){
    for(const q of nodes){
      const d=dist(a,q)+dist(q,b);
      if(d<best&&dist(a,q)>.35&&walk(a,q)){best=d;p=q}
    }
  }
  return p
}
const names=['你','凌霜','沈砚','月白','乌云骑','燕千里','洛英','秋水','余长风','墨竹','南山客','玉兰','马九','素问','青骢','顾北'];
const range=(g,a,b)=>a+g.random()*(b-a),pick=(g,a)=>a[floor(g.random()*a.length)];
function event(g,type,p,info={}){
  g.events.push({type,x:p.x,y:p.y??0,z:p.z,...info})
}
function actor(g,id,x,z,zombie=false){
  const wave=g.wave||1,life=zombie?(g.mode?[0,74,160,249][wave]:152):100;
  const a={id,name:zombie?'宫尸':names[id],zombie,outfit:id?floor(g.random()*3):g.outfit,
    x,z,y:0,yaw:id?range(g,-PI,PI):0,vx:0,vz:0,vy:0,ground:true,water:false,alive:true,
    kills:0,slain:0,hp:life,hpMax:life,shieldMax:60,shield:zombie?0:id?pick(g,[10,20,30,45]):30,kits:zombie?0:id?floor(g.random()*1.6):1,
    gun:zombie?2:0,tier:0,flash:0,fire:0,dash:0,dashCD:0,healCD:0,cool:0,inv:zombie ? .28:id?1.2:2.5,
    combo:1,chain:0,wind:0,hitIn:0,stun:0,impactX:0,impactZ:0,
    speed:0,damage:0,zoneTimer:0,tag:-1,tagLeft:0};
  if(id)a.ai={rate:range(g,.71,1.04),turn:range(g,13,23),drive:range(g,.72,.99),think:range(g,0,.2),
    rush:g.random()<.46,aimSpeed:range(g,19,29),shoot:range(g,2.8,5.1),goal:null,goalLife:0,target:null,
    side:g.random()<.5?-1:1,sideLeft:1};
  g.actors[id]=a;return a
}
// Every random site needs ground clearance. Storm centres additionally have
// to fall in the intersection of two discs so all five forecasts are truthful.
function spot(g,x,z,r,pad=1,check=null){
  for(let i=0;i<125;i++){
    const a=g.random()*TAU,d=sqrt(g.random())*r;
    const dx=x+sin(a)*d,dz=z+cos(a)*d;
    if(!occupied(dx,dz,pad)&&(!check||check(dx,dz)))return point(dx,dz)
  }
  return null
}
const free=(g,x,z,r,pad=1)=>spot(g,x,z,r,pad)||spot(g,x,z,28,pad)||point(0,0);
function addItem(g,kind,x,z){
  const q={id:++g.nextItem,kind,x,z,y:.58};g.items.push(q);return q
}
const waiting=[12,10,8,6,5],closing=[19,16,13,11,9],radii=[96,59,34,17,5];
function setZone(g,i){
  const s=g.zone,n=g.path[i];
  Object.assign(s,{phase:i+1,cx:s.x,cz:s.z,cr:s.r,nx:n.x,nz:n.z,nr:radii[i],left:waiting[i],shrinking:false});
  event(g,'zone',s)
}
function makePath(g){
  const end=free(g,0,0,81,3.3);
  let next=end;
  for(let i=4;i>=0;i--){
    const previousRadius=i?radii[i-1]:150;
    const margin=previousRadius-radii[i]-.65;
    let q=next;
    if(i<4){
      const offset=radii[i]-radii[i+1]-.5,alpha=1-offset*.66/max(dist(next,{x:0,z:0}),offset);
      q=spot(g,next.x*alpha,next.z*alpha,offset*.76,1.5,(x,z)=>
        len(next.x-x,next.z-z)<=offset&&len(x,z)<150-radii[i]-1);
      if(!q)q=next
    }
    if(i===0&&len(q.x,q.z)>margin){
      q=spot(g,next.x*.5,next.z*.5,22,1,(x,z)=>len(x,z)<margin&&len(next.x-x,next.z-z)<36.5);
      if(!q)q=next
    }
    g.path[i]=next=q
  }
  setZone(g,0)
}
function evolve(g,dt){
  const s=g.zone,i=s.phase-1;
  s.left=max(0,s.left-dt);
  if(s.left<.00001)s.left=0;
  if(s.shrinking){
    const a=1-s.left/closing[i];
    s.r=s.cr+(s.nr-s.cr)*a;s.x=s.cx+(s.nx-s.cx)*a;s.z=s.cz+(s.nz-s.cz)*a;
    if(!s.left&&i+1<radii.length)setZone(g,i+1);
    else if(!s.left&&i+1===radii.length&&!s.last){
      s.last=true;s.cx=s.x;s.cz=s.z;s.cr=s.r;s.nr=0;s.left=closing[i];event(g,'shrink',s)
    }
  }else if(!s.left){s.left=closing[i];s.shrinking=true;event(g,'shrink',s)}
  if(g.time>=g.dropTime&&i<4){
    const q=free(g,s.nx,s.nz,min(s.nr*.67,33),1.4);
    event(g,'drop',addItem(g,'drop',q.x,q.z));
    g.dropTime+=range(g,27,32)
  }
}
function firstShade(g){
  const p=g.p;
  // Keep the first encounter visible above the open shoulder of the guard.
  return spot(g,p.x,p.z-9,4,1.1,(x,z)=>x>p.x-.32&&walk(p,{x,z})&&dist(p,{x,z})>7)||
    spot(g,p.x,p.z,14,1.1,(x,z)=>walk(p,{x,z})&&dist(p,{x,z})>6)||point(p.x,p.z-3)
}
function beginWave(g,wave){
  g.wave=wave;g.curse=null;g.trigger=1.18;g.remaining=[0,30,36,42][wave];g.rest=0;
  g.undead=[0,5,8,12][wave];
  const p=g.p;
  event(g,'wave',p,{wave});
  for(let i=1;i<=12;i++){
    const r=20+min(i*1.6,13);
    const site=i>g.undead?p:i===1&&wave===1?firstShade(g):
      spot(g,p.x,p.z,r,1,(x,z)=>len(x-p.x,z-p.z)>min(8+i*1.6,18)&&
        !g.actors.slice(1,i).some(a=>len(a.x-x,a.z-z)<4.8))||
      free(g,p.x,p.z,r,1);
    const a=actor(g,i,site.x,site.z,true);a.alive=i<=g.undead;a.yaw=bearing(a,p);
    a.wake=wave===1?0:Math.max(0,i-3)*1.1;
    if(wave===3&&i===12){
      a.elite=true;a.name='尸王';a.hp=a.hpMax=500;a.ai.drive=0.94
    }
    if(a.alive)event(g,'wake',a,{actor:i});else a.hp=0
  }
}
function afterWave(g,dt){
  if(g.rest>0){
    g.rest=max(0,g.rest-dt);
    if(g.rest<1e-5)beginWave(g,g.wave+1);
    return
  }
  g.remaining=max(0,g.remaining-dt);
  if(g.undead&&g.remaining>1e-5){
    // A visible warning marks the player's current spot. Stepping out or
    // timing a dodge avoids the curse without any direction-specific input.
    if(g.wave>1){
      g.trigger-=dt;
      if(g.trigger<=0){
        g.curse={x:g.p.x,z:g.p.z,r:3.7,left:1.4};
        g.trigger=g.wave===3?4.15:4.55;
        event(g,'curse',g.curse)
      }
      if(g.curse&&(g.curse.left-=dt)<=0){
        if(dist(g.curse,g.p)<g.curse.r)hit(g,g.p,-1,43,-2);
        g.curse=null
      }
    }
    return
  }
  g.curse=null;
  for(const a of g.actors)if(a.zombie){a.alive=false;a.hp=0}
  g.target=null;g.undead=0;g.remaining=0;g.balls.length=0;
  if(g.wave===3){g.status='win';event(g,'win',g.p);return}
  g.rest=5;
  const p=g.p,dx=-sin(p.yaw),dz=-cos(p.yaw);
  const q=spot(g,p.x+dx*3,p.z+dz*3,3,.78,(x,z)=>walk(p,{x,z}))||p;
  addItem(g,'drop',q.x,q.z);
  p.hp=min(100,p.hp+24);
  event(g,'rest',p,{wave:g.wave})
}
export function create({spawn=0,seed=123,mode=0,outfit=0}={}){
  if(!routes)routes=chart();
  let n=seed>>>0;
  const random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
  const count=mode?1:16;
  const g={seed,spawn,mode,outfit,random,time:0,alive:count,undead:0,actors:[],items:[],events:[],balls:[],
    status:'play',rank:count,lastHit:null,target:null,nextItem:0,phaseCount:5,zone:{x:0,z:0,r:150},
    path:[],dropTime:19,rest:0,wave:0,curse:null,remaining:0};
  const start=spawns[spawn]||spawns[0];
  g.p=actor(g,0,start.x,start.z);
  for(let j=0;j<4;j++)random();
  if(mode){
    g.zone={x:0,z:0,r:180,nx:start.x,nz:start.z,nr:180,left:0,phase:1,shrinking:false};
    beginWave(g,1)
  }else{
    makePath(g);
    const shade=firstShade(g);
    for(let i=1;i<=27;i++){
      const zombie=i>=16;
      const separated=(x,z,r)=>!g.actors.some(a=>len(x-a.x,z-a.z)<r)&&len(x-shade.x,z-shade.z)>5;
      let p;
      if(i===1)p=spot(g,start.x,start.z,26,1,(x,z)=>separated(x,z,17)&&walk(start,{x,z}));
      if(i===16)p=shade;
      if(!p)p=spot(g,0,0,133,1.2,(x,z)=>separated(x,z,zombie?12:18))||free(g,0,0,126,1.3);
      const a=actor(g,i,p.x,p.z,zombie);if(zombie)g.undead++;
      if(i===16)a.yaw=bearing(shade,start)
    }
  }
  for(const [k,dx,dz] of [['chip',0,-3.6],['shield',-4,-1.2],['heal',4,1.2]]){
    const q=point(start.x+dx,start.z+dz);
    if(!occupied(q.x,q.z,.72))addItem(g,k,q.x,q.z)
  }
  for(let i=0;i<(mode?34:66);i++){
    const q=mode?free(g,start.x,start.z,49):free(g,0,0,125);
    if(!g.items.some(b=>dist(q,b)<3.75))addItem(g,pick(g,['shield','shield','heal','chip','chip']),q.x,q.z)
  }
  g.target=choose(g,g.p.yaw);
  return g
}
function choose(g,yaw){
  const p=g.p;let target=null,cost=Infinity;
  for(const q of g.actors){
    if(q===p||!q.alive)continue;
    const d=dist(q,p);if(d>(p.gun?46:24))continue;
    const dot=((p.x-q.x)*sin(yaw)+(p.z-q.z)*cos(yaw))/max(d,.0001);
    if(d>6.8&&dot<.367)continue;
    const score=d<4.45?d*.38-.8*q.wind-.3*dot:
      d*(.62+.38*(1-dot))+.7*(1-dot)-(g.target===q?1.22:0);
    if(score<cost&&lineClear(p,q)){target=q;cost=score}
  }
  return target
}
function slide(p,dx,dz){
  // Resolve axes separately. A single-pass correction at adjoining walls can
  // move a runner back into the previous wall when sprinting into a corner.
  let x=clamp(p.x+dx,-XMAX,XMAX),z=clamp(p.z+dz,-ZMAX,ZMAX),top=0;
  const local=nearby(p.x,p.z);
  for(const b of local){
    if(p.y+.028>=b.h||x<=b.x0-R||x>=b.x1+R||p.z<=b.z0-R||p.z>=b.z1+R)continue;
    x=dx>0?b.x0-R:b.x1+R
  }
  for(const b of local){
    if(x<=b.x0-R||x>=b.x1+R||z<=b.z0-R||z>=b.z1+R)continue;
    if(p.y+.028>=b.h){top=max(top,b.h);continue}
    z=dz>0?b.z0-R:b.z1+R
  }
  p.x=x;p.z=z;return top
}
const slashes=[0,.34,.38,.51],contact=[0,.115,.135,.196],reach=[0,3.35,3.66,4.4];
function advance(g,p,dt,key){
  const id=p.id,fx={actor:id};
  for(const k of ['cool','healCD','dashCD','inv','tagLeft','chain','stun'])p[k]=max(0,p[k]-dt);
  p.flash=max(0,p.flash-dt/.17);p.fire=max(0,p.fire-dt/(p.zombie ? .37:p.gun ? .48:slashes[p.combo]));
  if(key.swap&&!p.zombie){
    p.gun=1-p.gun;p.hitIn=p.fire=p.chain=0;event(g,'swap',p,{...fx,gun:p.gun})
  }
  if(key.heal&&p.kits&&p.hp<100&&!p.healCD){
    p.kits--;p.hp=min(100,p.hp+45);p.healCD=5;event(g,'heal',p,fx)
  }
  let x=key.x||0,z=key.z||0;
  const mag=len(x,z),yaw=key.yaw??p.yaw;
  x/=max(1,mag);z/=max(1,mag);
  if(key.jump&&p.ground&&!p.stun){
    p.vy=9.45;p.ground=false;event(g,'jump',p,fx)
  }
  if(key.dash&&!p.dashCD&&!p.zombie){
    p.dash=1;p.dashCD=2.2;p.inv=max(p.inv,.31);p.stun=0;
    p.dashX=mag>.1?x*max(1,mag)/mag:-sin(yaw);
    p.dashZ=mag>.1?z*max(1,mag)/mag:-cos(yaw);
    event(g,'dash',p,fx)
  }
  const t=key.aim?.alive?key.aim:null;
  const desired=p.wind?p.swing:key.fire?t?bearing(p,t):yaw:mag>.08?atan2(-x,-z):yaw;
  p.yaw+=atan2(sin(desired-p.yaw),cos(desired-p.yaw))*min(1,dt*(key.fire?(p.ai?.aimSpeed??32):(p.ai?.turn??20)));
  if(p.wind>0){
    p.wind=max(0,p.wind-dt/.48);
    if(!p.wind){
      p.fire=1;p.hitIn=.08;p.cool=p.elite ? .61:1.12;p.impactX=-sin(p.swing)*10;p.impactZ=-cos(p.swing)*10;
      event(g,'claw',p,{...fx,yaw:p.swing,gun:2})
    }
  }
  if(!p.stun&&!p.wind&&!p.hitIn&&key.fire&&!p.cool&&p.dash<.25){
    const dir=t?bearing(p,t):yaw,d=t?dist(p,t):0;
    if(p.zombie){p.wind=1;p.swing=dir}
    else if(p.gun)spell(g,p,t,dir);
    else{
      p.combo=p.chain?p.combo%3+1:1;
      p.fire=1;p.chain=.97;p.hitIn=contact[p.combo];p.cool=slashes[p.combo]*(id?1.30/p.ai.rate:1);
      p.swing=dir;
      if(t&&d<5.8&&d>1.95){
        const lunge=min(12,(d-1.95)*4.5);p.impactX=-sin(dir)*lunge;p.impactZ=-cos(dir)*lunge
      }
      event(g,'slash',p,{...fx,yaw:dir,gun:0,combo:p.combo})
    }
  }
  if(p.hitIn>0){
    p.hitIn=max(0,p.hitIn-dt);
    if(!p.hitIn)sweep(g,p)
  }
  const pace=(p.zombie?(g.mode?3.45+g.wave*1.2:5.9):6.65)*(p.wake>0 ? .22:1)*(p.ai?.drive??1)*(p.wind||p.stun?0:1);
  const boost=p.dash>0,a=boost?1:min(1,dt*(p.ground?24:14));
  p.vx+=((boost?19.2*p.dashX:pace*x)-p.vx)*a;p.vz+=((boost?19.2*p.dashZ:pace*z)-p.vz)*a;
  if(boost)p.dash=max(0,p.dash-dt/.235);
  const oldX=p.x,oldZ=p.z;
  const floorY=slide(p,(p.vx+p.impactX)*dt,(p.vz+p.impactZ)*dt);
  p.impactX*=.85;p.impactZ*=.85;
  p.speed=len(p.x-oldX,p.z-oldZ)/dt;
  p.vy-=24*dt;p.y+=p.vy*dt;
  if(p.y<=floorY||p.ground&&p.y-floorY<.18){
    if(p.vy<-5)event(g,'land',p,fx);
    p.y=floorY;p.ground=true;p.vy=0
  }else p.ground=false
}
function hit(g,v,actor,damage,gun){
  if(g.status!=='play'||!v.alive||v.inv>0)return;
  const source=g.actors[actor],id=v.id;
  if(source){
    // Running with the sword sheds part of the damage from hostile spells.
    if(gun===1&&!v.zombie&&!v.gun&&v.speed>2&&v.fire>.04)damage=round(damage*0.64);
    damage=min(v.shield+v.hp,damage);
    const take=min(v.shield,damage);
    v.shield-=take;v.hp=max(0,v.hp-damage+take);source.damage+=damage;
    v.tag=actor;v.tagLeft=3;
    if(!gun){
      const finisher=source.combo===3;
      const f=finisher?15:3,u=f/max(.15,dist(source,v));
      v.impactX=(v.x-source.x)*u;v.impactZ=(v.z-source.z)*u;
      if(finisher&&v.zombie&&v.hpMax<140){v.stun=.37;v.wind=v.hitIn=0}
    }
    if(gun===2&&id===0)v.inv=.27
  }else {damage=min(v.hp,damage);v.hp-=damage}
  v.flash=1;event(g,'hit',v,{actor,victim:id,damage,gun,y:v.y+chest});
  if(v.hp>0)return;
  v.alive=false;v.hp=v.inv=v.wind=v.hitIn=0;
  if(!id){
    g.lastHit=source||null;g.rank=g.alive;g.status='dead';
    g.cause=source?(source.zombie?'zombie':'rival'):gun===-2?'curse':'fog'
  }
  if(v.zombie)g.undead--;else g.alive--;
  if(source&&!source.zombie){
    if(v.zombie)source.slain++;else source.kills++;
    if(source.alive)source.shield=min(60,source.shield+(v.zombie?3:12))
  }
  event(g,'kill',v,{actor,victim:id,zombie:v.zombie});
  if(!id){event(g,'dead',v,{actor});return}
  if(!v.zombie||g.random()<.26)addItem(g,v.tier>0?'chip':v.kits>0?'heal':'shield',v.x,v.z);
  g.rank=g.alive;
  if(!g.mode&&g.alive===1){g.status='win';event(g,'win',g.p)}
}
function sweep(g,p){
  const z=p.zombie,r=z?(p.elite?3.5:2.8):reach[p.combo],edge=z ? .34:[0,.10,-.17,-1][p.combo];
  const f=-sin(p.swing),h=-cos(p.swing);
  for(const a of g.actors){
    if(a===p||!a.alive||z&&a.zombie||abs(a.y-p.y)>(z?1.25:1.9))continue;
    const d=dist(a,p);if(d>r||d>.78&&(f*(a.x-p.x)+h*(a.z-p.z))<edge*d||!lineClear(p,a))continue;
    const n=z?(g.mode?(p.elite?36:13+5*g.wave):28):[0,33,38,59][p.combo]*(p.id ? .63:1.05)*(1+p.tier*.15);
    hit(g,a,p.id,round(n),p.gun)
  }
}
function spell(g,p,q,dir){
  const bot=!!p.id,threat=min(1,g.time/95),v=44;
  const theta=dir+(bot?range(g,-.096,.096)*(1.7-p.ai.rate):0);
  const b={owner:p.id,x:p.x,y:p.y+chest,z:p.z,r:.21,gun:1,vx:-sin(theta)*v,vz:-cos(theta)*v,
    vy:q?v*(q.y-p.y)/max(1,dist(p,q)):0,damage:round(41*(1+p.tier*.15)*(bot ? .5+threat*.17:1)),
    life:48/v,v,guide:q&&(!bot||g.random()<.19+threat*0.52)?q.id:-1};
  p.cool=bot?(1.55-.43*threat)/p.ai.rate:(g.mode ? .71:0.8);p.fire=1;
  g.balls.push(b);event(g,'shot',b,{gun:1,actor:p.id,yaw:theta})
}
function projectiles(g,dt){
  let j=0;
  for(const b of g.balls){
    if(g.status!=='play')break;
    const q=g.actors[b.guide];
    if(q?.alive){
      const d=max(1,dist(q,b)),wt=min(1,dt*(b.owner?4.7:8.4));
      b.vx+=((q.x-b.x)*b.v/d-b.vx)*wt;
      b.vy+=((q.y+chest-b.y)*b.v/d-b.vy)*wt;
      b.vz+=((q.z-b.z)*b.v/d-b.vz)*wt
    }
    const x=b.x+b.vx*dt,y=b.y+b.vy*dt,z=b.z+b.vz*dt;
    const at=clip(b.x,b.z,x,z,0,b.y,y);
    b.x+=(x-b.x)*min(1,at);b.y+=(y-b.y)*min(1,at);b.z+=(z-b.z)*min(1,at);
    b.life-=dt;
    let victim=null;
    if(at>1)for(const a of g.actors){
      if(!a.alive||a.id===b.owner||a.inv>0)continue;
      if(abs(a.y+1-b.y)<.89+b.r&&dist(a,b)<.53+b.r){victim=a;break}
    }
    if(victim||b.life<=0||at<=1||b.y<0||abs(b.x)>=90||abs(b.z)>=105){
      event(g,'blast',b,{actor:b.owner,gun:1});
      if(victim)hit(g,victim,b.owner,b.damage,1)
    }else g.balls[j++]=b
  }
  g.balls.length=j
}
const useful=(p,k)=>k==='drop'||(k==='heal'?p.kits<3:k==='shield'?p.shield<60:p.tier<3);
function collect(g){
  let j=0;
  for(const q of g.items){
    let gone=false;
    for(let i=0;i<(g.mode?1:16);i++){
      const p=g.actors[i];
      if(!p.alive||abs(q.x-p.x)>1.66||abs(q.z-p.z)>1.66||p.y>1.4||
        dist(p,q)>(p.id?1.32:1.66)||!useful(p,q.kind)||!lineClear(p,q))continue;
      if(q.kind==='drop'){
        p.tier=min(3,p.tier+1);p.shield=60;p.kits=min(3,p.kits+1)
      }else if(q.kind==='heal')p.kits++;
      else if(q.kind==='shield')p.shield=min(60,p.shield+35);
      else p.tier++;
      event(g,'pickup',q,{actor:p.id,kind:q.kind});gone=true;break
    }
    if(!gone)g.items[j++]=q
  }
  g.items.length=j
}
// Each AI makes decisions at staggered intervals. Rivals react to visible foes.
// The undead can sense humans past a wall, but their strike requires clear sight.
function decide(g,p,ai){
  const s=g.zone,d=dist(p,s),safe=point(s.nx,s.nz),toSafe=dist(p,safe);
  const urgent=!g.mode&&(d>s.r-5||s.shrinking&&toSafe>s.nr-1&&s.left<max(4,(toSafe-s.nr)/3.15+3.2));
  const pursue=!g.mode&&s.shrinking&&toSafe>s.nr+3;
  let t=null,cost=p.zombie?Infinity:min(42,24+g.time*.18);
  for(const a of g.actors){
    if(a===p||!a.alive||p.zombie&&a.zombie)continue;
    const score=dist(p,a)*(a===ai.target ? .76:1)*(p.tagLeft&&p.tag===a.id ? .78:1);
    if(score<cost&&(p.zombie||lineClear(p,a))){cost=score;t=a}
  }
  ai.target=t;
  let prize=null,price=t?5:16;
  if(!urgent&&!p.zombie)for(const item of g.items){
    if(!useful(p,item.kind)||dist(item,s)>s.r-2)continue;
    const score=dist(p,item)*(item.kind==='drop' ? .38:1);
    if(score<price){prize=item;price=score}
  }
  let goal;
  if(p.zombie&&t&&(!urgent||dist(p,t)<7))goal=t;
  else if(urgent||pursue&&!t){
    if(!ai.entry||ai.phase!==s.phase||dist(p,ai.entry)<2||dist(ai.entry,s)>s.r-1){
      ai.phase=s.phase;
      const k=s.nr*.67/max(1,toSafe);
      ai.entry=spot(g,safe.x+(p.x-safe.x)*k,safe.z+(p.z-safe.z)*k,min(s.nr*.24,9),.8)||safe
    }
    goal=ai.entry
  }else if(prize)goal=prize;
  else if(t){
    const n=max(.1,dist(p,t)),ux=(t.x-p.x)/n,uz=(t.z-p.z)/n;
    if(n<(ai.rush?16:6))goal=t;
    else{
      const f=clamp(n-14,-4,7),l=ai.side*(3+ai.drive);
      const side=point(p.x+ux*f-uz*l,p.z+uz*f+ux*l);
      if(dist(side,s)>s.r-1)goal=safe;
      else if(occupied(side.x,side.z)||!walk(p,side)){ai.side*=-1;goal=t}
      else goal=side
    }
  }else{
    if(!ai.goal||ai.goalLife<0||dist(p,ai.goal)<2||dist(ai.goal,s)>s.r){
      ai.goalLife=range(g,3.2,6);
      const patrol=s.phase<=2;
      ai.goal=patrol?free(g,p.x,p.z,18,1):free(g,safe.x,safe.z,max(1,s.nr*.65),1);
      if(dist(ai.goal,s)>s.r-2)ai.goal=safe
    }
    goal=ai.goal
  }
  if(ai.sideLeft<=0){ai.sideLeft=range(g,.95,3.12);ai.side*=-1}
  const spotNow=waypoint(p,goal);
  let dx=spotNow.x-p.x,dz=spotNow.z-p.z;
  if(ai.old&&dist(p,ai.old)<.18&&p.speed<.5&&!p.wind){
    ai.stuck=(ai.stuck||0)+1;
    if(ai.stuck>=2){
      ai.jump=true;ai.goalLife=0;
      if(ai.stuck>4){
        const a=range(g,0,TAU);dx=4*sin(a);dz=4*cos(a)
      }
    }
  }else ai.stuck=0;
  ai.old=point(p.x,p.z);
  ai.dest=spotNow===t?t:point(p.x+dx,p.z+dz);
  const under=t&&dist(p,t)<27;
  ai.tryDash=!p.zombie&&(urgent||under&&g.random()<.16)&&len(dx,dz)>5;
  if(!p.zombie&&under&&g.random()<.057)ai.jump=true;
  ai.think=range(g,.23,.43)
}
function bot(g,p,dt){
  const ai=p.ai;
  // The back of each wave shambles forward, then accelerates.
  if(p.wake>0){
    if(p.flash||dist(g.p,p)<7)p.wake=0;else p.wake=max(0,p.wake-dt);
  }
  ai.goalLife-=dt;ai.sideLeft-=dt;ai.think-=dt;
  if(ai.think<=0||!ai.dest||ai.target&&!ai.target.alive)decide(g,p,ai);
  const to=ai.dest,d=dist(p,to),u=1/max(.6,d),aim=ai.target,n=aim?dist(p,aim):Infinity;
  if(d<.44&&to!==aim)ai.think=min(ai.think,.025);
  let x=(to.x-p.x)*u,z=(to.z-p.z)*u;
  if(aim===to&&n<(p.zombie?1.28:1.8))x=z=0;
  // Avoid stacking enemies into a single silhouette when several converge.
  for(const q of g.actors){
    if(!q.alive||q===p||abs(q.x-p.x)>1.58||abs(q.z-p.z)>1.58)continue;
    const v=dist(p,q),s=max(0,1.5-v)/max(.15,v);
    x+=(p.x-q.x)*s;z+=(p.z-q.z)*s
  }
  const gun=+!!(aim&&n>(p.gun?4.5:6.1));
  const key={x,z,yaw:aim?bearing(p,aim):bearing(p,to),aim,
    swap:!!aim&&gun!==p.gun&&!p.hitIn,
    fire:aim&&(p.zombie?n<(p.elite?3.69:3.13):g.time>ai.shoot&&(gun?n<40:n<3.6))&&(p.cool>dt||lineClear(p,aim)),
    dash:ai.tryDash,jump:ai.jump,heal:p.hp<50};
  ai.jump=ai.tryDash=false;
  advance(g,p,dt,key)
}
export function step(g,dt,input={}){
  if(g.status!=='play'||!(dt>0))return;
  g.time+=dt;
  if(!g.mode)evolve(g,dt);
  const p=g.p,s=g.zone;
  g.target=choose(g,input.yaw??p.yaw);
  advance(g,p,dt,{...input,aim:g.target});
  for(let i=1;i<g.actors.length&&g.status==='play';i++){
    const a=g.actors[i];if(a.alive)bot(g,a,dt)
  }
  if(g.status!=='play')return;
  collect(g);projectiles(g,dt);
  if(g.status!=='play')return;
  if(g.mode)afterWave(g,dt);
  else for(const a of g.actors){
    if(!a.alive)continue;
    if(dist(a,s)>s.r||s.r<=0){
      a.zoneTimer+=dt;
      if(a.zoneTimer>=.5){
        a.zoneTimer-=.5;hit(g,a,-1,s.r<=0?18:[0,2,3,5,7,11][s.phase],-1)
      }
    }else a.zoneTimer=0
  }
  g.target=choose(g,input.yaw??p.yaw)
}

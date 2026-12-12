// Harbour Royale: fixed-step, seeded arcade simulation. Camera and drawing are independent.
// create({seed,spawn}) -> g. step(g,1/60,{x,z,yaw,fire,dash,jump,swap,heal}); consume g.events.
// Actor positions are at the feet. North = -Z. Buttons other than fire are one-step edges.
import {blocks} from './city.js';
const {abs,sin,cos,min,max,atan2,sqrt,floor,PI}=Math, TAU=2*PI;
const clamp=(v,a,b)=>min(b,max(a,v)), len=(x,z)=>sqrt(x*x+z*z);
const dist=(a,b)=>len(b.x-a.x,b.z-a.z), bearing=(a,b)=>atan2(a.x-b.x,a.z-b.z);
const R=.44, chest=1.12, CLEAR=.64;
const floorAt=z=>abs(z)<16?-.16:0;
const point=(x,z)=>({x,z});
export const spawnPoints=[point(-42,-23),point(35,-23),point(-34,23),point(43,23)];
const walls=blocks.map(({x,z,w,d,h})=>({x0:x-w*.5,x1:x+w*.5,z0:z-d*.5,z1:z+d*.5,h}));
function occupied(x,z,m=R){
  for(const b of walls)if(x>b.x0-m&&x<b.x1+m&&z>b.z0-m&&z<b.z1+m)return true;
  return false
}
// Segment against the same footprints used by the character controller.
// With no Y coordinates the test is horizontal, for walking routes.
function clip(x,z,X,Z,m=0,y=0,Y=0){
  const dx=X-x,dz=Z-z,ix=dx?1/dx:0,iz=dz?1/dz:0;
  const left=min(x,X),right=max(x,X),top=min(z,Z),bottom=max(z,Z),low=min(y,Y);
  let best=2;
  for(const b of walls){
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
    if(!occupied(x,z,.52)&&abs(x)<95.6&&abs(z)<75.6)nodes.push({x,z,i:nodes.length})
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
const names=['你','渡口猫','夜班叮叮','春卷','海风七号','蓝调','云吞仔','波子','落日橙','黑胶','小巴灯','冰室老板','鱼蛋','滑浪星','街角电台','奶茶加冰'];
const range=(g,a,b)=>a+g.random()*(b-a),pick=(g,a)=>a[floor(g.random()*a.length)];
function event(g,type,p,info={}){
  g.events.push({type,x:p.x,y:p.y??0,z:p.z,...info})
}
// Difficulty comes from different mobility, turn damping, reaction intervals and skill preference.
function actor(g,id,x,z){
  const p={id,name:names[id],x,z,y:floorAt(z),yaw:z<0?PI:0,vx:0,vz:0,vy:0,ground:true,water:abs(z)<16,
    alive:true,kills:0,hp:100,shield:id?pick(g,[20,30,40,55]):35,kits:id?floor(g.random()*1.42):1,
    gun:id&&g.random()<.32?1:0,tier:0,flash:0,fire:0,dash:0,dashCD:0,healCD:0,cool:0,
    inv:id?1.5:3,speed:0,damage:0,zoneTimer:0,tag:-1,tagLeft:0};
  if(id)p.ai={rate:range(g,.72,1.03),turn:range(g,16,24),drive:range(g,.67,.97),think:range(g,0,.28),
    aimSpeed:range(g,24,36),shoot:range(g,2.8,5.3),goal:null,goalLife:0,target:null,
    side:g.random()<.5?-1:1,sideLeft:1};
  g.actors.push(p); return p
}
const wait=[12,10,8,6,4],closing=[21,17,12,10,9],radii=[84,51,30,16,4.5];
function setZone(g,i){
  const zone=g.zone,q=g.path[i];
  Object.assign(zone,{phase:i+1,cx:zone.x,cz:zone.z,cr:zone.r,nx:q.x,nz:q.z,nr:radii[i],
    left:wait[i],shrinking:false});
  event(g,'zone',zone)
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
      // One final continuous contraction prevents passive stalemates inside the last ring.
      s.last=true;s.cx=s.x;s.cz=s.z;s.cr=s.r;s.nr=0;s.left=closing[i];event(g,'shrink',s)
    }
  }else if(!s.left){
    s.left=closing[i];s.shrinking=true;event(g,'shrink',s)
  }
  if(g.time>=g.dropTime&&i<4){
    const q=findSpot(g,s.nx,s.nz,min(s.nr*.61,30),2.5);
    const item=addItem(g,'drop',q.x,q.z);item.y=18;event(g,'drop',item);
    g.dropTime+=range(g,25,29)
  }
}
function findSpot(g,x,z,r,m=1){
  for(let i=0;i<80;i++){
    const a=g.random()*TAU,d=sqrt(g.random())*r;
    const dx=clamp(x+sin(a)*d,-94,94),dz=clamp(z+cos(a)*d,-74,74);
    if(!occupied(dx,dz,m))return point(dx,dz)
  }
  return point(0,0)
}
function addItem(g,kind,x,z){
  const item={id:++g.nextItem,kind,x,y:floorAt(z)+.76,z};
  g.items.push(item);return item
}
export function create({spawn=0,seed=123}={}){
  if(!routes)routes=chart();
  let n=seed>>>0;
  const random=()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296);
  const g={seed,spawn,random,time:0,alive:16,actors:[],items:[],events:[],balls:[],status:'play',rank:16,lastHit:null,
    target:null,nextItem:0,phaseCount:5,zone:{x:0,z:0,r:128},path:[],dropTime:17};
  const start=spawnPoints[spawn]||spawnPoints[0];
  const k=Math.sign(start.z);
  g.p=actor(g,0,start.x,start.z);
  // Expand short numeric seeds before choosing a final district.
  for(let j=0;j<4;j++)random();
  const shore=random()<.5?-1:1;
  const end=findSpot(g,range(g,-56,56),shore*26,7,3.1);
  for(const t of [.25,.52,.76,.91,1]){
    const w=t===1?0:min(7,(1-t)*22);
    g.path.push(point(end.x*t+range(g,-w,w),end.z*t+range(g,-w,w)))
  }
  // Fit each announced circle wholly inside its predecessor, preserving the final shore.
  for(let i=g.path.length-2;i>=0;i--){
    const p=g.path[i],q=g.path[i+1],m=radii[i]-radii[i+1]-.15,d=dist(p,q);
    if(d>m){p.x=q.x+(p.x-q.x)*m/d;p.z=q.z+(p.z-q.z)*m/d}
  }
  setZone(g,0);
  let rival=point(start.x+range(g,-8,8),-18.3*k);
  if(occupied(rival.x,rival.z,.92)||!lineClear(start,rival))rival=point(start.x,-18.3*k);
  actor(g,1,rival.x,rival.z);
  for(let id=2;id<16;id++){
    let x,z;
    for(let i=0;i<250;i++){
      x=range(g,-92,92);z=range(g,id<6?50:18,72)*(id%2?1:-1);
      if(occupied(x,z,1.4)||dist({x,z},start)<23||g.actors.some(a=>dist({x,z},a)<13))continue;
      break
    }
    actor(g,id,x,z)
  }
  addItem(g,'chip',start.x,k*18.6);
  addItem(g,'shield',start.x,-k*5);
  addItem(g,'heal',start.x-4.3,k*26);
  for(let i=0;i<54;i++){
    const a=findSpot(g,range(g,-81,81),(i&1?-1:1)*range(g,14,60),17);
    if(!g.items.some(b=>dist(a,b)<4))addItem(g,pick(g,['shield','shield','heal','chip','chip']),a.x,a.z)
  }
  g.target=choose(g,g.p.yaw);
  return g
}
function choose(g,yaw){
  const p=g.p;let target=null,cost=Infinity;
  for(const q of g.actors){
    if(q===p||!q.alive)continue;
    const d=dist(q,p);if(d>46)continue;
    const dot=((p.x-q.x)*sin(yaw)+(p.z-q.z)*cos(yaw))/max(d,.0001);
    if(d>8&&dot<.3746)continue;
    const score=d*(.53+.47*(1-dot))+.73*(1-dot)-(g.target===q?1.35:0);
    if(score<cost&&lineClear(p,q)){target=q;cost=score}
  }
  return target
}
function move(p,x,z){
  x=clamp(x,-96+R,96-R);z=clamp(z,-76+R,76-R);
  let y=floorAt(z);
  for(const b of walls){
    if(x<=b.x0-R||x>=b.x1+R||z<=b.z0-R||z>=b.z1+R)continue;
    if(p.y+.033>=b.h){y=max(y,b.h);continue}
    if(p.x<=b.x0-R)x=b.x0-R;
    else if(p.x>=b.x1+R)x=b.x1+R;
    else if(p.z<=b.z0-R)z=b.z0-R;
    else if(p.z>=b.z1+R)z=b.z1+R
  }
  p.x=x;p.z=z;return y
}
function advance(g,p,dt,key){
  const id=p.id,fx={actor:id};
  for(const k of ['cool','healCD','dashCD','inv','tagLeft'])p[k]=max(0,p[k]-dt);
  p.flash=max(0,p.flash-dt*5.8);p.fire=max(0,p.fire-dt*6.4);
  if(key.swap){p.gun=1-p.gun;event(g,'swap',p,fx)}
  if(key.heal&&p.kits&&p.hp<100&&!p.healCD){
    p.kits--;p.hp=min(100,p.hp+45);p.healCD=5;event(g,'heal',p,fx)
  }
  let x=key.x||0,z=key.z||0;const mag=len(x,z),yaw=key.yaw??p.yaw;
  x/=max(1,mag);z/=max(1,mag);
  if(key.jump&&p.ground){
    p.vy=9.5;p.ground=false;event(g,'jump',p,fx)
  }
  if(key.dash&&!p.dashCD){
    p.dash=1;p.dashCD=2.2;p.inv=max(p.inv,.21);
    p.dashX=mag>.1?x*max(1,mag)/mag:-sin(yaw);
    p.dashZ=mag>.1?z*max(1,mag)/mag:-cos(yaw);
    event(g,'dash',p,fx)
  }
  const pace=(p.water?12.2:7.6)*(p.ai?.drive??1),boost=p.dash>0;
  const a=boost?1:min(1,dt*(p.ground?24:14));
  p.vx+=((boost?23*p.dashX:pace*x)-p.vx)*a;p.vz+=((boost?23*p.dashZ:pace*z)-p.vz)*a;
  if(boost)p.dash=max(0,p.dash-dt/.205);
  const oldX=p.x,oldZ=p.z;
  const floorY=move(p,p.x+p.vx*dt,p.z+p.vz*dt);
  p.speed=len(p.x-oldX,p.z-oldZ)/dt;
  p.vy-=24*dt;p.y+=p.vy*dt;
  if(p.y<=floorY||p.ground&&floorY>-.44&&p.y-floorY<.18){
    if(p.vy<-5)event(g,'land',p,fx);
    p.y=floorY;p.ground=true;p.vy=0
  }else p.ground=false;
  p.water=abs(p.z)<16;
  const desired=key.fire?(key.aim?bearing(p,key.aim):yaw):mag>.08?atan2(-x,-z):yaw;
  p.yaw+=atan2(sin(desired-p.yaw),cos(desired-p.yaw))*min(1,dt*(key.fire?(p.ai?.aimSpeed??32):(p.ai?.turn??20)));
  if(key.fire&&!p.cool&&p.dash<.28)shoot(g,p,key.aim,yaw)
}
// Arcade powers. Holding fire repeatedly emits cyan pulses or an orange nova.
function shoot(g,p,q,yaw){
  const big=p.gun===1,bot=p.id!==0,threat=min(1,g.time/69),standing=q&&q.speed<2,d=q?dist(p,q):46,v=big?24:39;
  let dir=q?bearing(p,q):yaw;
  const wobble=bot?range(g,-.085,.085)*(1.46-p.ai.rate)*(standing ? .5:1):0;
  dir+=wobble;
  const b={owner:p.id,x:p.x,y:p.y+chest,z:p.z,r:big ? .37:.16,
    gun:p.gun,vx:-sin(dir)*v,vz:-cos(dir)*v,vy:q?v*(q.y-p.y)/max(1,d):0,
    damage:Math.round((big?40:12)*(1+p.tier*.15)*(bot ? .68+threat*.24:1)),life:50/v,v,
    guide:q&&(!bot||g.random()<(.16+threat*0.357)*p.ai.rate)?q.id:-1};
  p.cool=(big ? .84:.17)*(bot?(1.70-0.550*threat)/p.ai.rate:1);p.fire=1;
  g.balls.push(b);event(g,'shot',b,{gun:p.gun,actor:p.id})
}
function hit(g,v,actor,damage,gun){
  if(g.status!=='play'||!v.alive||v.inv>0)return;
  const source=g.actors[actor],id=v.id;
  if(source){
    damage=min(v.shield+v.hp,damage);
    const take=min(v.shield,damage);
    v.shield-=take;v.hp=max(0,v.hp-damage+take);source.damage+=damage;
    v.tag=actor;v.tagLeft=3
  }else v.hp=max(0,v.hp-damage);
  v.flash=1;event(g,'hit',v,{actor,victim:id,damage,gun,y:v.y+chest});
  if(v.hp>0)return;
  v.alive=false;v.hp=0;v.inv=0;
  if(!id){g.lastHit=source||null;g.rank=g.alive;g.status='dead'}
  g.alive--;
  if(source){
    source.kills++;
    if(source.alive)source.shield=min(60,source.shield+(source===g.p?8:18))
  }
  event(g,'kill',v,{actor,victim:id});
  if(!id){event(g,'dead',v,{actor});return}
  addItem(g,v.tier>0?'chip':v.kits>0?'heal':'shield',v.x,v.z);
  g.rank=g.alive;
  if(g.alive===1){g.status='win';event(g,'win',g.p)}
}
function projectiles(g,dt){
  let j=0;
  for(const b of g.balls){
    if(g.status!=='play')break;
    const q=g.actors[b.guide];
    if(q?.alive){
      const d=max(1,dist(q,b)),u=1/d,wt=min(1,dt*(b.owner?6.72:b.gun?2.4:4.12));
      b.vx+=((q.x-b.x)*u*b.v-b.vx)*wt;
      b.vy+=((q.y+chest-b.y)*u*b.v-b.vy)*wt;
      b.vz+=((q.z-b.z)*u*b.v-b.vz)*wt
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
    if(victim||b.life<=0||at<=1||b.y<floorAt(b.z)){
      if(b.gun){
        event(g,'blast',b,{actor:b.owner});
        for(const a of g.actors){
          if(!a.alive||a.id===b.owner||abs(a.y+1-b.y)>3)continue;
          const d=dist(b,a);
          if(d>4.4||a!==victim&&clip(a.x,a.z,b.x,b.z,0,a.y+chest,b.y)<.99)continue;
          hit(g,a,b.owner,Math.round(b.damage*min(1,1.18-.17*d)),1)
        }
      }else if(victim)hit(g,victim,b.owner,b.damage,0)
    }else g.balls[j++]=b
  }
  g.balls.length=j
}
const useful=(p,k)=>k==='drop'||(k==='heal'?p.kits<3:k==='shield'?p.shield<60:p.tier<3);
function collect(g,dt){
  let j=0;
  for(const q of g.items){
    if(q.kind==='drop')q.y=max(floorAt(q.z)+.76,q.y-dt*4.8);
    let gone=false;
    for(const p of g.actors){
      if(!p.alive||abs(q.x-p.x)>1.68||abs(q.z-p.z)>1.68||abs(q.y-p.y-.76)>1.46||
        dist(p,q)>(p.id?1.35:1.68)||!useful(p,q.kind))continue;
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
// Opponents choose their own rivals, prize routes and shrinking-circle destinations.
// Only short steering decisions run each frame; long paths and searches are staggered.
function decide(g,p,ai){
  const s=g.zone,d=dist(p,s),safe={x:s.nx,z:s.nz},toSafe=dist(p,safe);
  const urgent=d>s.r-4||s.shrinking&&toSafe>s.nr-1&&s.left<max(3,(toSafe-s.nr)/4.1+2);
  const pursue=s.shrinking&&toSafe>s.nr+8;
  let t=null,cost=min(43,20+g.time*.27);
  for(const a of g.actors){
    if(a===p||!a.alive)continue;
    const score=dist(p,a)*(a===ai.target ? .8:1)*(p.tagLeft&&p.tag===a.id ? .81:1);
    if(score<cost&&lineClear(p,a)){cost=score;t=a}
  }
  ai.target=t;
  let prize=null,price=t?6:17;
  if(!urgent)for(const item of g.items){
    if(!useful(p,item.kind)||item.y>2||dist(item,s)>s.r-2)continue;
    const cost=dist(p,item)*(item.kind==='drop' ? .31:1);
    if(cost<price){prize=item;price=cost}
  }
  let goal;
  if(urgent||pursue&&!t){
    if(!ai.entry||ai.phase!==s.phase||dist(p,ai.entry)<2||dist(ai.entry,s)>s.r-1){
      ai.phase=s.phase;
      const r=s.nr*.76/max(1,toSafe);
      ai.entry=findSpot(g,safe.x+(p.x-safe.x)*r,safe.z+(p.z-safe.z)*r,min(s.nr*.21,7),1)
    }
    goal=ai.entry
  }else if(prize)goal=prize;
  else if(t){
    const n=max(.1,dist(p,t)),ux=(t.x-p.x)/n,uz=(t.z-p.z)/n;
    const f=clamp(n-(8+6*ai.drive),-4,7),l=ai.side*(3+ai.drive);
    const sidestep=point(p.x+ux*f-uz*l,p.z+uz*f+ux*l);
    if(dist(sidestep,s)>s.r-1)goal=s;
    else if(!walk(p,sidestep)){
      ai.side*=-1;goal=t
    }else goal=sidestep
  }else{
    if(!ai.goal||ai.goalLife<0||dist(p,ai.goal)<2||dist(ai.goal,s)>s.r){
      ai.goalLife=range(g,3.2,6);
      const stay=s.phase<=2||s.phase===3&&!s.shrinking;
      const r=stay?13:min(s.nr*.76,32);
      const x=stay?p.x:safe.x,z=stay?Math.sign(p.z||1)*min(66,max(32,abs(p.z))):safe.z;
      ai.goal=findSpot(g,x,z,r,1);
      if(dist(ai.goal,s)>s.r-2)ai.goal=findSpot(g,safe.x,safe.z,max(1,s.nr*.65),1)
    }
    goal=ai.goal
  }
  if(ai.sideLeft<=0){ai.sideLeft=range(g,.95,3.12);ai.side*=-1}
  const spot=waypoint(p,goal);
  let dx=spot.x-p.x,dz=spot.z-p.z;
  if(ai.old&&dist(p,ai.old)<.18&&p.speed<.5){
    ai.stuck=(ai.stuck||0)+1;
    if(ai.stuck>=2){
      ai.jump=true;ai.goalLife=0;
      if(ai.stuck>3){
        const a=range(g,0,TAU);dx=4*sin(a);dz=4*cos(a)
      }
    }
  }else ai.stuck=0;
  ai.old=point(p.x,p.z);
  ai.dest=point(p.x+dx,p.z+dz);
  const under=t&&dist(p,t)<34;
  ai.tryDash=(urgent||under&&g.random()<.195)&&len(dx,dz)>4.8;
  if(under&&g.random()<.078)ai.jump=true;
  ai.think=range(g,.21,.4)
}
function bot(g,p,dt){
  const ai=p.ai;
  ai.goalLife-=dt;ai.sideLeft-=dt;ai.think-=dt;
  if(ai.think<=0||!ai.dest||ai.target&&!ai.target.alive)decide(g,p,ai);
  const to=ai.dest,d=dist(p,to),u=1/max(.6,d),aim=ai.target;
  if(d<.54)ai.think=min(ai.think,.04);
  const key={x:(to.x-p.x)*u,z:(to.z-p.z)*u,yaw:aim?bearing(p,aim):bearing(p,to),aim,
    fire:aim&&g.time>ai.shoot&&(p.cool>dt||lineClear(p,aim)),
    dash:ai.tryDash,jump:ai.jump,heal:p.hp<50};
  ai.jump=ai.tryDash=false;
  advance(g,p,dt,key)
}
export function step(g,dt,input={}){
  if(g.status!=='play'||!(dt>0))return;
  g.time+=dt;evolve(g,dt);
  const p=g.p,zone=g.zone;
  g.target=choose(g,input.yaw??p.yaw);
  advance(g,p,dt,{...input,aim:g.target});
  for(let i=1;i<g.actors.length;i++){
    const a=g.actors[i];if(a.alive)bot(g,a,dt)
  }
  collect(g,dt);projectiles(g,dt);
  for(const a of g.actors){
    if(!a.alive)continue;
    if(dist(a,zone)>zone.r||zone.r<=0){
      a.zoneTimer+=dt;
      if(a.zoneTimer>=.5){
        a.zoneTimer-=.5;hit(g,a,-1,zone.r<=0?16:[0,2,3,5,7,11][zone.phase],-1)
      }
    }else a.zoneTimer=0
  }
  g.target=choose(g,input.yaw??p.yaw);
}

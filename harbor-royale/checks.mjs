// Harbour Royale: independent deterministic gameplay and street tests.
// Run "node checks.mjs" for the release checks. "batch 4" compares play styles
// across all four starts. To compare touch results only use "batch 5 touch".
// For a single replay: node checks.mjs trace '{"spawn":2,"seed":143,"style":"touch"}'
// The controller only passes ordinary inputs to step(). The public event queue
// is drained exactly once per tick. No edits to actors, inventory, clock or RNG.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {blocks} from './city.js';
import {Follow,axes} from './camera.js';
import {PerspectiveCamera} from './three.module.js';
const {abs,round,hypot,min,max,cos,sin,atan2,PI,floor}=Math;
const dt=1/60,spawns=[[-42,-23],[35,-23],[-34,23],[43,23]].map(([x,z])=>({x,z}));
const rest=Object.freeze({x:0,z:0,yaw:0,fire:false,dash:false,jump:false,heal:false,swap:false});
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const edge=(a,b)=>max(abs(a.x-b.x)-b.w/2,abs(a.z-b.z)-b.d/2);
const fixed=n=>+n.toFixed(2);
const wrap=a=>atan2(sin(a),cos(a));
const bearing=(p,q)=>atan2(p.x-q.x,p.z-q.z);
const towards=(a,b)=>{const n=dist(a,b)||1;return {x:(b.x-a.x)/n,z:(b.z-a.z)/n}};
const randomFor=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
const W=191,D=151,N=W*D,key=(x,z)=>round(x)+95+(round(z)+75)*W;
const coords=i=>({x:i%W-95,z:floor(i/W)-75});
const cli=process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href;
const mode=process.argv[2]||'smoke';
const {create,step,lineClear,waypoint}=cli&&mode==='map'?{}:await import('./match.js');

export function checkMap(){
  let clearance=Infinity,lane=Infinity;
  assert(blocks.length>=40,'street data missing');
  for(const [i,b] of blocks.entries()){
    assert(Number.isFinite(b.x+b.z+b.w+b.h+b.d)&&min(b.w,b.d,b.h)>0,'invalid city block');
    assert(abs(b.x)+b.w/2<96&&abs(b.z)+b.d/2<76&&abs(b.z)-b.d/2>=16,'obstacle at shoreline or border');
    for(const a of spawns)clearance=min(clearance,hypot(max(0,abs(a.x-b.x)-b.w/2),max(0,abs(a.z-b.z)-b.d/2)));
    for(let j=i+1;j<blocks.length;j++){
      const c=blocks[j];
      lane=min(lane,hypot(max(0,abs(b.x-c.x)-(b.w+c.w)/2),max(0,abs(b.z-c.z)-(b.d+c.d)/2)));
    }
  }
  assert(clearance>4&&lane>=2,'spawn or passage obstructed');
  // A conservative 0.7 m horizontal clearance on a metre grid. Every
  // remaining sample must be reachable without jumping or cutting corners.
  const seen=new Uint8Array(N),queue=new Uint32Array(N);
  let free=0,tail=1;
  for(let i=0;i<N;i++){
    const a=coords(i);
    if(blocks.some(b=>edge(a,b)<.7))seen[i]=1;else free++;
  }
  queue[0]=key(0,0);seen[queue[0]]=2;
  for(let n=0;n<tail;n++){
    const i=queue[n];
    for(const j of [i-W,i+W,i-1,i+1]){
      if(j<0||j>=N||seen[j]||abs(j%W-i%W)>1)continue;
      queue[tail++]=j;seen[j]=2;
    }
  }
  for(const p of spawns)assert.equal(seen[key(p.x,p.z)],2,'spawn cannot reach water');
  assert.equal(tail,free,'disconnected floor sample');
  return {blocks:blocks.length,spawnRoom:fixed(clearance),lane:fixed(lane),reachable:tail,total:free};
}
if(cli&&mode==='map')console.log(checkMap());

function aimTurn(yaw,p,q,speed){
  const delta=wrap(bearing(p,q)-yaw);
  return yaw+max(-speed,min(speed,delta));
}
function closest(g,p){
  let target=null,d=46;
  for(const a of g.actors){
    if(a===p||!a.alive)continue;
    const length=dist(p,a);
    if(length<d&&lineClear(p,a)){target=a;d=length}
  }
  return {target,d};
}
function nearestLoot(g,p,inner,yaw=null){
  let goal,score=15;
  for(const q of g.items){
    if(yaw!==null&&abs(wrap(bearing(p,q)-yaw))>PI*.25)continue;
    if(q.y>2||q.kind==='heal'&&p.kits>=2||q.kind==='shield'&&p.shield>=50||q.kind==='chip'&&p.tier>=3)continue;
    const d=dist(p,q)*(q.kind==='drop'?.56:q.kind==='heal'?1.35:1);
    if(d<score&&dist(q,inner)<inner.r-1&&lineClear(p,q)){score=d;goal=q}
  }
  return goal;
}
// Makes choices every 110–210 ms. The player can move, pan and hold fire.
// A tap interrupts firing for one tick, mirroring sliding the right thumb.
function choose(g,m,style){
  const {zone:a,p}=g,rand=m.rand;
  const input={...rest,yaw:m.yaw};
  if(style==='idle')return input;
  if(style==='fixed'){input.fire=true;return input}
  if(style==='fuzz'){
    const turn=rand()*2*PI;
    input.yaw=m.yaw=wrap(m.yaw+rand()*1.6-.8);
    input.x=sin(turn);input.z=cos(turn);
    const n=rand();
    if(n<.04)input.jump=true;else if(n<.08)input.dash=true;else if(n<.11)input.swap=true;
    else if(n<.16)input.heal=true;else if(n<.93)input.fire=true;
    return input;
  }
  const {target,d}=closest(g,p),novice=style==='casual',hold=style==='hold';
  const inner={x:a.nx,z:a.nz,r:a.nr};
  const risk=dist(p,a)>a.r-7||a.shrinking&&dist(p,inner)>inner.r-2;
  if(style==='shelter'){
    // Run to a quiet side street, then follow each new circle from its edge.
    // No opening shots. Fight only when approached or in the last three.
    const start=spawns[g.spawn],sx=Math.sign(start.x),sz=Math.sign(start.z);
    const next=a.shrinking||risk||a.phase>=4||g.alive<4;
    const ref=next?inner:a;
    const path={x:ref.x+min(46,.49*ref.r)*sx,z:ref.z+min(55,.64*ref.r)*sz};
    const goal=blocks.some(b=>edge(path,b)<.6)||abs(path.x)>95||abs(path.z)>75?inner:path;
    const leg=waypoint(p,goal)||goal,aim=target||leg;
    if(dist(p,goal)>1.3)Object.assign(input,towards(p,leg));
    input.yaw=m.yaw=aimTurn(m.yaw,p,aim,.62);
    if(p.hp<57&&p.kits&&!p.healCD)input.heal=true;
    else if((g.time<1.5||risk)&&!p.dashCD&&dist(p,leg)>5)input.dash=true;
    else if(target&&(d<=21||g.alive<=3))input.fire=true;
    return input;
  }
  const loot=nearestLoot(g,p,a);
  const travel=!risk&&!target&&loot?loot:inner;
  const to=waypoint(p,travel)||travel;
  const looking=target||to;
  if(dist(p,looking)>.6)m.yaw=aimTurn(m.yaw,p,looking,novice?.38:.74);
  input.yaw=m.yaw;
  if(hold){input.fire=true;return input}
  let walking=to;
  if(target&&!risk&&style!=='evade'){
    // Keep moving mostly sideways when a rival approaches. Retain a bias
    // towards the marked circle so the guide does not blindly walk out.
    const dx=(target.x-p.x)/(d||1),dz=(target.z-p.z)/(d||1);
    const side=m.sign*(novice?.45:1),push=max(-.86,min(1,(d-14)/6));
    const x=p.x+4*(push*dx-dz*side),z=p.z+4*(push*dz+dx*side);
    if(dist({x,z},a)<a.r-.8)walking={x,z};
  }else if(!target&&dist(p,inner)<min(13,inner.r*.34)&&!loot){
    walking={x:inner.x+m.sign*min(inner.r*.4,13),z:inner.z+min(inner.r*.32,12)*cos(g.time*.6)};
  }
  const mv=towards(p,walking);
  input.x=mv.x;input.z=mv.z;
  const heavy=style==='burst'||style==='mixed'&&target&&d<15;
  if(p.hp<=59&&p.kits>0&&p.healCD<=0){input.heal=true}
  else if(!novice&&style!=='evade'&&target&&p.gun!==+heavy&&g.time-m.swap>1.5){input.swap=true;m.swap=g.time}
  else if(!novice&&!p.dashCD&&(risk||target&&rand()<.145)&&dist(p,walking)>2)input.dash=true;
  else if(!novice&&p.ground&&g.time-m.jump>1.3&&rand()<.085){
    input.jump=true;m.jump=g.time;
  }else if(style!=='evade'&&target)input.fire=true;
  if(g.time>=m.turn){m.sign=-m.sign;m.turn+=1.9+rand()*2}
  return input;
}

// The mobile controller may see only the HUD target, circle and nearby
// visible rewards. It pans only while not shooting and never reads the other
// actors, their decisions, routes or the future circles.
function swipe(g,m,follow){
  const {zone:s,p,target:t}=g,cmd={...rest};
  const z={x:s.nx,z:s.nz,r:s.nr},danger=dist(p,s)>s.r-8||s.shrinking&&dist(p,z)>z.r-5;
  const d=t?dist(p,t):Infinity;
  const loot=!t&&!danger?nearestLoot(g,p,s,follow.yaw):null;
  const goal=loot||z;
  let a=bearing(p,goal),speed=1;
  if(!danger&&t){
    a=bearing(p,t)+m.sign*(d>=25?.86:d>13?1.16:1.89);
  }else if(!danger&&!loot&&dist(p,goal)<min(8,z.r/3)){
    a=follow.yaw+m.sign*.88;
    speed=.81;
  }
  // Screen-relative tilt persists until the next decision. The thumb therefore
  // follows any assistance-induced turn instead of compensating each frame.
  cmd.x=-sin(a-follow.yaw)*speed;cmd.z=-cos(a-follow.yaw)*speed;
  if(g.time>m.turn){m.sign*=-1;m.turn=g.time+1.4+m.rand()*1.3}
  if(p.speed<.42&&g.time>1)m.still=(m.still||0)+1;else m.still=0;
  if(m.still>1){
    cmd.x=m.sign;cmd.z=-.2;
    if(p.ground)cmd.jump=true;
  }
  if(!cmd.jump){
    if(p.hp<62&&p.kits>0&&!p.healCD)cmd.heal=true;
    else if(!p.dashCD&&(danger||t&&d<20&&m.rand()<.16))cmd.dash=true;
    else if(t&&g.time-m.swap>3&&((p.gun===0&&d<11)||(p.gun===1&&d>21))){
      cmd.swap=true;m.swap=g.time;
    }else if(t)cmd.fire=true;
    else{
      const delta=wrap(a-follow.goal);
      const turn=(!loot&&!danger&&g.time-m.turn<-.7)?m.sign*.76:max(-.73,min(.73,delta));
      follow.drag(-turn,0);
    }
  }
  return cmd;
}


function valid(g,walk=false){
  const a=g.zone;
  assert(Number.isFinite(a.x+a.z+a.r+a.nx+a.nz+a.nr+a.phase+a.left+g.time)&&min(a.r,a.nr)>=0,'invalid zone');
  assert.equal(g.actors.length,16,'wrong participant count');
  assert.equal(g.actors.filter(a=>a.alive).length,g.alive,'standings desynchronised');
  for(const p of g.actors){
    assert(Number.isFinite(p.x+p.y+p.z+p.vx+p.vz+p.vy+p.hp+p.shield+p.kills+p.yaw+p.speed),'invalid actor '+p.id);
    assert(abs(p.x)<=96.001&&abs(p.z)<=76.001,'left playable map');
    assert(p.hp>=0&&p.hp<=100&&p.shield>=0&&p.shield<=60&&p.alive===(p.hp>0),'life state invalid');
    assert(p.tier>=0&&p.tier<=3&&p.kits>=0&&p.kits<=3,'invalid inventory');
    if(walk&&p.alive)for(const b of blocks){
      if(p.y+.12<b.h&&edge(p,b)<-.03)throw Error('Inside '+b.kind+' '+b.x+','+b.z+' at '+g.time+' actor='+p.id);
    }
  }
  assert(g.items.length<500&&g.balls.length<256,'unbounded transient objects');
  for(const b of g.balls)assert(Number.isFinite(b.x+b.y+b.z+b.vx+b.vy+b.vz+b.r),'invalid particle');
}
const newGame=(spawn,seed)=>create({spawn,seed});
function begin(g,spawn){
  valid(g,true);
  assert.equal(g.alive,16);assert.equal(g.p.id,0);
  assert.deepEqual(g.actors.map(a=>a.id).sort((a,b)=>a-b),Array.from({length:16},(_,i)=>i));
  assert(dist(g.p,spawns[spawn])<.1,'wrong drop point');
  for(const a of g.actors.filter(a=>a.id))assert(dist(a,g.p)>3,'spawn conflict');
}
export function trial({seed=21,spawn=0,style='mixed',audit=false,trace=false,cap=180}={}){
  const g=newGame(spawn,seed),p=g.p;
  begin(g,spawn);
  let next=0,input=rest,events=0,phase=0,water=0,duels=0,first=-1,stuck=0,actions=0;
  const m={yaw:p.yaw,swap:-3,jump:-3,turn:2,sign:1,rand:randomFor(seed+391*spawn)};
  const follow=style==='touch'?new Follow(new PerspectiveCamera(53,852/393,.08,430),p):null;
  const movement=g.actors.map(a=>({x:a.x,z:a.z,still:0,dist:0}));
  const counts={},enemy=new Set(),elims=new Set();
  let prev=16,r=g.zone.r;
  function log(){
    const z=g.zone;
    console.log([fixed(g.time),g.alive,z.phase,z.shrinking?'close':'rest',fixed(z.r),fixed(p.x),fixed(p.z),p.gun,p.kills,fixed(p.hp),p.shield,p.kits].join(' '));
  }
  for(let i=0;i<cap*60&&g.status==='play';i++){
    if(i>=next){
      input=follow?swipe(g,m,follow):choose(g,m,style);
      next=i+(follow?15:style==='casual'?17:7)+floor(m.rand()*7);
    }else if(input.dash||input.jump||input.heal||input.swap){
      input={...input,dash:false,jump:false,heal:false,swap:false};
    }
    if(follow){
      const k={...input,...axes(input.x,input.z,follow.yaw)};
      step(g,dt,k);follow.update(g,dt,k);
      const v=follow.cam.position;assert(Number.isFinite(v.x+v.y+v.z+follow.yaw),'invalid camera');
    }else step(g,dt,input);
    if(p.water)water+=dt;
    if(g.alive>prev||g.zone.r>r+.001)throw Error('nonmonotone zone or count');
    prev=g.alive;r=g.zone.r;phase=max(phase,g.zone.phase);
    if(i%60===0){
      if(trace)log();
      for(const a of g.actors){
        if(!a.alive||!a.id)continue;
        const rec=movement[a.id],d=dist(a,rec);
        rec.dist+=d;
        rec.still=d<.38&&g.time>1.5?rec.still+1:0;
        rec.x=a.x;rec.z=a.z;stuck=max(stuck,rec.still);
      }
    }
    if(i%(audit?15:120)===0)valid(g,audit&&i%60===0);
    for(const e of g.events){
      events++;
      if(e.actor===0||['drop','zone','shrink'].includes(e.type)){
        counts[e.type]=(counts[e.type]||0)+1;
      }
      if(e.type==='kill'){
        if(elims.has(e.victim))throw Error('duplicate elimination '+e.victim);
        elims.add(e.victim);
        if(e.actor>0&&e.victim>0)duels++;
      }
      if(e.type==='hit'&&e.actor>=0&&(e.actor===0||e.victim===0)){
        if(first<0)first=g.time;
        enemy.add(e.actor===0?e.victim:e.actor)
      }
      if(e.actor>0&&(e.type==='hit'||e.type==='pickup'))actions++;
      if(trace&&['dead','kill','win','drop','zone','shrink'].includes(e.type))console.log(fixed(g.time),e.type,e.actor??'',e.victim??'');
    }
    g.events.length=0;
  }
  valid(g);
  assert(g.status!=='play','timeout '+JSON.stringify({style,seed,spawn}));
  assert.equal(g.status,p.alive?'win':'dead');
  assert.equal(g.alive,16-elims.size);
  if(g.status==='win'){assert.equal(g.alive,1);assert.equal(g.rank,1)}
  else assert(g.rank>=2&&g.rank<=16,'incorrect rank '+g.rank);
  assert.equal(g.rank,g.status==='win'?1:g.alive+1,'rank disagrees with elimination order');
  assert.equal(counts.kill||0,p.kills,'kill count diverged');
  const terminal=[g.time,g.status,g.rank,p.hp,g.alive,p.kills];
  step(g,dt,{...rest,x:1,fire:true,heal:true});
  assert.deepEqual([g.time,g.status,g.rank,p.hp,g.alive,p.kills],terminal,'finished match accepted inputs');
  assert.equal(g.events.length,0,'extra events after game over');
  return {seed,spawn,style,win:+(g.status==='win'),rank:g.rank,time:fixed(g.time),phase,
    kills:p.kills,hp:fixed(p.hp),first:fixed(first),water:fixed(water),rivals:enemy.size,
    duels,actions,events,stuck,counts};
}


function rays(){
  const actor=(x,z)=>({x,z,y:0});
  let obstructed=0;
  for(const b of blocks.filter(e=>e.h>2)){
    const l=actor(b.x-b.w/2-1,b.z),r=actor(b.x+b.w/2+1,b.z);
    assert(!lineClear(l,r)&&!lineClear(r,l),'line should meet '+b.kind);
    const north=actor(b.x,b.z-b.d/2-1),south=actor(b.x,b.z+b.d/2+1);
    assert(!lineClear(north,south)&&!lineClear(south,north),'line should meet '+b.kind);
    obstructed+=4;
  }
  for(const a of spawns){
    const b=actor(a.x,-Math.sign(a.z)*17);
    assert(lineClear({...a,y:0},b)&&lineClear(b,{...a,y:0}),'open passage should be visible');
  }
  return {obstructed,clear:8};
}
function apply(g,keys){
  step(g,dt,{...rest,...keys});valid(g,true);return g.events.splice(0);
}
function cross(spawn){
  const g=newGame(spawn,509+spawn),p=g.p,dir=-Math.sign(p.z);
  const start=[],floating=[];
  let boarded=false,chip=false,shield=false;
  for(let n=0;n<360&&g.status==='play'&&p.z*dir<17.3;n++){
    for(const e of apply(g,{x:0,z:dir,yaw:dir<0?0:PI})){
      if(e.type!=='pickup')continue;
      if(e.kind==='chip'&&e.actor===0)chip=true;
      // The water cache is contested and can be taken by a rival first.
      if(e.kind==='shield'&&abs(e.x-spawns[spawn].x)<.01&&abs(e.z-5*dir)<.01)shield=true;
    }
    if(p.water)boarded=true;
    if(abs(p.z)>19&&n>=8)start.push(p.speed);
    if(abs(p.z)<11)floating.push(p.speed);
  }
  assert(chip&&shield&&p.tier>0,'missing starting supplies');
  assert(boarded&&!p.water&&p.z*dir>=17,'shore transition');
  assert(floating.length>20&&max(...floating)>max(...start)*1.10,'ride speed missing');
  return {spawn,time:fixed(g.time),walk:fixed(max(...start)),board:fixed(max(...floating))};
}
function jumpAndBlock(){
  const g=newGame(0,27),p=g.p,b=blocks.find(a=>a.x===-31&&a.kind==='planter');
  let top=false,peak=0,land=false;
  for(let i=0;i<93;i++)apply(g,{x:1,z:i<8?.34:0,yaw:-PI/2});
  assert(p.x<b.x-b.w/2&&p.x>b.x-b.w/2-1.4,'ground movement passed through a planter');
  for(let i=0;i<120;i++){
    apply(g,{x:1,yaw:-PI/2,jump:i===0});
    peak=max(p.y,peak);
    if(p.ground&&abs(p.y-b.h)<.08)top=true;
    if(top&&p.ground&&p.y<.1)land=true;
  }
  assert(peak>b.h&&top&&land&&p.x>b.x+b.w/2,'cannot jump over planter');
  return {peak:fixed(peak),top,land};
}
function buttons(){
  const g=newGame(1,25),p=g.p,events=[];
  const start=p.gun;
  const act=k=>{
    for(const e of apply(g,k))if(e.actor===0)events.push(e.type);
  };
  act({swap:true});assert.notEqual(p.gun,start,'swap');
  for(let i=0;i<60;i++)act({fire:true});
  assert(events.includes('shot'),'held attack');
  for(let i=0;i<20;i++)act({x:1,dash:i===0||i===6});
  assert.equal(events.filter(k=>k==='dash').length,1,'dash cooldown');
  return events;
}
function aggregate(results){
  const avg=key=>fixed(results.reduce((s,r)=>s+r[key],0)/results.length);
  return {n:results.length,wins:results.reduce((s,r)=>s+r.win,0),
    rank:avg('rank'),time:avg('time'),kills:avg('kills'),first:avg('first'),rivals:avg('rivals'),late:max(...results.map(a=>a.phase)),
    duels:avg('duels'),maxStill:max(...results.map(r=>r.stuck))};
}
const styles=['idle','fixed','hold','evade','shelter','casual','pulse','burst','mixed','fuzz','touch'];
function batch(count,labels=styles){
  for(const k of labels)assert(styles.includes(k),'unknown controller '+k);
  const games=[];
  for(const label of labels){
    for(let spawn=0;spawn<4;spawn++)for(let k=0;k<count;k++)games.push(trial({seed:143+k*6997,spawn,style:label,audit:label==='fuzz'}));
    console.log(label,JSON.stringify(aggregate(games.filter(a=>a.style===label))));
  }
  const mobile=games.filter(a=>['casual','pulse','burst','mixed','touch'].includes(a.style));
  const rows=mobile.length?mobile:games;
  console.log('By landing',mobile.length?'(active strategies)':'(selected strategies)');
  console.table(spawns.map((_,spawn)=>({spawn,...aggregate(rows.filter(a=>a.spawn===spawn))})));
  console.log('matches',games.length,'with zero timeouts');
}
function seeds(){
  // Inspect each generated map before the first frame. Walking the public graph
  // to a prize or final circle catches shore-to-shore two-node loops.
  let paths=0,maxTurns=0;
  for(let seed=1;seed<=1000;seed++){
    const g=newGame(seed%4,seed);
    begin(g,seed%4);
    const final=g.path[g.path.length-1];
    const points=[g.zone,...g.path],radii=[128,84,51,30,16,4.5];
    assert.equal(points.length,radii.length);
    for(let n=1;n<points.length;n++){
      assert(dist(points[n-1],points[n])+radii[n]<=radii[n-1]+.001,'announced area outside zone for seed '+seed);
    }
    assert(!blocks.some(b=>edge(final,b)<.5),'final point inside building');
    for(const t of g.items)assert(!blocks.some(b=>edge(t,b)<.43),'unreachable pickup');
    if(seed>120)continue;
    for(const a of g.actors){
      let q=a;
      const goal=seed%3===0?g.items[(seed*7+a.id*6)%g.items.length]:final;
      const seen=new Set();
      while(dist(q,goal)>.55){
        const v=waypoint(q,goal),len=dist(q,v),dx=(v.x-q.x)/len,dz=(v.z-q.z)/len;
        assert(len>.001&&!seen.has(v)&&seen.size<60,'navigation cycle seed='+seed+', id='+a.id);
        for(let d=0;d<len;d+=.4){
          const p={x:q.x+dx*d,z:q.z+dz*d};
          assert(!blocks.some(b=>edge(p,b)<.435),'route crosses wall seed='+seed+', id='+a.id);
        }
        seen.add(v);q=v;
      }
      paths++;maxTurns=max(seen.size,maxTurns);
    }
  }
  return {rounds:1000,paths,maxTurns};
}
function health(){
  const g=newGame(0,1),p=g.p;
  let elapsed=0;
  while(g.status==='play'&&p.hp>55&&elapsed++<60*90)apply(g,{});
  assert(p.hp>0&&p.hp<=55,'first injury missing');
  const last=p.hp,n=p.kits;
  const used=apply(g,{heal:true});
  assert(used.some(e=>e.type==='heal'&&e.actor===0),'healing unavailable');
  assert.equal(p.kits,n-1);assert.equal(p.hp,last+45);assert(p.healCD>0);
  apply(g,{heal:true});assert.equal(p.kits,n-1);
  return {before:last,after:p.hp,kits:p.kits};
}


function smoke(){
  console.log('Street access',checkMap());
  console.log('Line of sight',rays());
  console.log('Safe-zone nesting and AI routes',seeds());
  console.log('Recovery',health());
  console.table(spawns.map((_,i)=>cross(i)));
  console.log('Collision and jump',jumpAndBlock());
  console.log('Actions',buttons());
  let wins=0,deaths=0,phase=0;
  const sums={};
  for(let spawn=0;spawn<4;spawn++){
    const idle=trial({spawn,style:'idle',audit:true});
    assert(!idle.win&&idle.kills===0,'idle player should not win');
    deaths++;
    const run=trial({spawn,style:'mixed',audit:true});
    assert(run.actions>0&&run.duels>0,'no independent AI interaction');
    if(run.win)wins++;else deaths++;
    phase=max(phase,run.phase);
    for(const [k,v] of Object.entries(run.counts))sums[k]=(sums[k]||0)+v;
    if(!spawn)assert.deepEqual(trial({spawn,style:'mixed'}),run,'same-seed replay diverged');
    console.log('Landing',spawn,JSON.stringify(run));
  }
  assert(wins>=1&&deaths>=4,'missing win or loss');
  assert(phase>1&&sums.pickup&&sums.kill&&sums.shrink,'ring or supply loop missing');
  // Keep the same decisions on two fixed sets of rings and rival spawns.
  const touch=[];
  for(let spawn=0;spawn<4;spawn++){
    for(const seed of [143,21134])touch.push(trial({seed,spawn,style:'touch',audit:true}));
  }
  console.log('Camera + dual thumb',aggregate(touch));
  assert(touch.some(a=>a.win)&&touch.some(a=>!a.win),'touch controller needs both outcomes');
  console.log('Harbour match checks passed');
}
if(cli&&mode!=='map'){
  if(mode==='trace')console.log(trial({...JSON.parse(process.argv[3]||'{}'),trace:true}));
  else if(mode==='batch')batch(max(1,+process.argv[3]||3),process.argv[4]?.split(','));
  else if(mode==='smoke')smoke();
  else throw Error('Use map, smoke, batch <count> or trace <JSON options>');
}

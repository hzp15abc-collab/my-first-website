// Forbidden Night • offline regression runner. Requires Node, no package dependencies.
// node verify.mjs                 | release checks
// node verify.mjs map             | check the palace before starting a game
// node verify.mjs batch 2         | two seeds per district, controller and mode
// node verify.mjs trace '{"seed":59,"mode":0,"spawn":2,"style":"mobile"}'
// Full rounds advance only by step() and controller inputs. No animation timing,
// AI state, future zone positions, health or inventory are modified by a replay.
import check from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {blocks,spawns,district} from './court.js';
const {abs,max,min,cos,sin,atan2,hypot,floor,round,PI}=Math;
const dt=1/60,radius=.44;
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const bearing=(a,b)=>atan2(a.x-b.x,a.z-b.z);
const wrap=v=>atan2(sin(v),cos(v));
const clamp=(v,a,b)=>min(max(v,a),b);
const fmt=v=>round(v*100)/100;
const random=seed=>()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
const cli=process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href;
const command=cli?process.argv[2]||'smoke':'';
const {create,step,spawnPoints,lineClear,waypoint}=command==='map'?{}:await import('./survival.js');
const freeMargin=(q,b)=>max(abs(q.x-b.x)-b.w/2,abs(q.z-b.z)-b.d/2);
const margin=q=>min(90-abs(q.x),105-abs(q.z),...blocks.map(b=>freeMargin(q,b)));
const neutral={x:0,z:0,yaw:0,jump:false,dash:false,heal:false,fire:false,swap:false};

export function survey(){
  check.equal(spawns.length,4);
  check.equal(new Set(spawns.map(p=>p.name)).size,4);
  for(const b of blocks){
    check(Number.isFinite(b.x+b.z+b.h+b.w+b.d)&&min(b.w,b.h,b.d)>0);
    check(abs(b.x)+b.w/2<=90&&abs(b.z)+b.d/2<=105,'off-map block '+JSON.stringify(b));
  }
  // 0.5 m square flood fill, no diagonal cuts or jumps. Only compare samples
  // whose complete actor footprint fits between the structures.
  const w=359,h=419,n=w*h,queue=new Uint32Array(n),seen=new Uint8Array(n);
  const key=p=>round(p.x*2)+179+w*(round(p.z*2)+209);
  const point=i=>({x:(i%w-179)*.5,z:(floor(i/w)-209)*.5});
  let total=0,tail=1;
  for(let i=0;i<n;i++){
    const p=point(i);
    if(blocks.some(b=>freeMargin(p,b)<radius))seen[i]=1;
    else total++;
  }
  const room=min(...spawns.map(margin));
  check(room>=3,'insufficient room to start '+room);
  queue[0]=key(spawns[0]);seen[queue[0]]=2;
  for(let j=0;j<tail;j++){
    const i=queue[j];
    for(const k of [i-1,i+1,i-w,i+w]){
      if(k<0||k>=n||seen[k]||abs(i%w-k%w)>1)continue;
      seen[k]=2;queue[tail++]=k;
    }
  }
  const areas=new Set();
  for(let i=0;i<n;i++)if(seen[i]===2){
    const {x,z}=point(i);areas.add(district(x,z));
  }
  check.equal(tail,total,'inaccessible palace floor '+JSON.stringify(point(seen.indexOf(0))));
  for(const p of spawns){
    check.equal(district(p.x,p.z),p.name);
    check.equal(seen[key(p)],2,p.name+' isolated');
    check(margin({x:p.x,z:p.z-4})>=radius,'entry lane blocked');
  }
  return {blocks:blocks.length,regions:[...areas],total,reachable:tail,room:fmt(room)};
}

function sight(){
  let occluded=0;
  const both=(l,r,ok)=>{
    check.equal(lineClear(l,r),ok,'inconsistent visibility at '+JSON.stringify([l,r]));
    check.equal(lineClear(r,l),ok,'asymmetric visibility');
  };
  for(const b of blocks.filter(q=>q.h>=2)){
    both({x:b.x-b.w/2-1,z:b.z},{x:b.x+b.w/2+1,z:b.z},false);
    both({x:b.x,z:b.z-b.d/2-1},{x:b.x,z:b.z+b.d/2+1},false);
    // A segment shorter than 2 also exercises the neighbourhood index.
    const edge=b.x+b.w/2;
    both({x:edge+.56,z:b.z},{x:edge-.19,z:b.z},false);
    occluded+=6;
  }
  for(const p of spawns)both(p,{x:p.x,z:p.z-3},true);
  return {occluded,clear:2*spawns.length};
}

// Separating axes of a route segment and a body-expanded rectangle.
// Unlike runtime navigation this does not cast a ray at the building.
function obstruction(a,b){
  const dx=(b.x-a.x)*.5,dz=(b.z-a.z)*.5,x=a.x+dx,z=a.z+dz;
  for(const q of blocks){
    const hw=q.w*.5+radius-.003,hd=q.d*.5+radius-.003;
    if(abs(x-q.x)>=hw+abs(dx)||abs(z-q.z)>=hd+abs(dz))continue;
    if(abs((x-q.x)*dz-(z-q.z)*dx)<hw*abs(dz)+hd*abs(dx))return q;
  }
}
function route(start,end,tag){
  const seen=new Set();
  let a=start;
  while(dist(a,end)>.12){
    const b=waypoint(a,end);
    check(b&&Number.isFinite(b.x+b.z)&&dist(a,b)>.001,'invalid waypoint '+tag);
    const k=fmt(b.x)+','+fmt(b.z);
    check(!seen.has(k)&&seen.size<90,'loop '+tag+' at '+k);
    const body=obstruction(a,b);
    if(body)throw Error('route crosses '+body.kind+' at '+body.x+','+body.z+' in '+tag+' '+JSON.stringify([a.x,a.z,b.x,b.z]));
    seen.add(k);a=b;
  }
  return seen.size;
}


function routes(n){
  const rng=random(18453193);
  const sample=()=>{
    for(;;){
      const v={x:rng()*179.1-89.55,z:rng()*209.1-104.55};
      if(margin(v)>=radius)return v;
    }
  };
  let longest=0;
  for(let i=0;i<n;i++){
    const a=sample(),b=sample();
    longest=max(longest,route(a,b,'case='+i));
  }
  return {routes:n,longest};
}
function inspect(g,geometry=false){
  const z=g.zone;
  check(Number.isFinite(z.x+z.z+z.r+z.nx+z.nz+z.nr+z.phase+z.left+g.time)&&min(z.r,z.nr)>=0,'bad zone');
  let living=0,undead=0;
  for(const [id,a] of g.actors.entries()){
    check.equal(a.id,id,'unstable pool index');
    if(!a.alive)continue;
    if(a.zombie)undead++;else living++;
    check(Number.isFinite(a.x+a.y+a.z+a.yaw+a.vx+a.vz+a.vy+a.hp+a.hpMax+a.speed),'bad actor '+id);
    check(a.hp>0&&a.hp<=a.hpMax&&a.y>=-.01,'life or floor '+id);
    check(abs(a.x)<=90-radius+.001&&abs(a.z)<=105-radius+.001,'crossed outer wall');
    if(!a.zombie){
      check(a.tier>=0&&a.tier<=3&&a.kits>=0&&a.kits<=3&&a.shield>=0&&a.shield<=60,'inventory overflow');
      check(a.outfit>=0&&a.outfit<=2&&a.kills>=0&&a.slain>=0,'invalid human');
    }
    if(geometry)for(const b of blocks){
      if(a.y+.045<b.h&&freeMargin(a,b)<radius-.008)
        throw Error('embedded at t='+fmt(g.time)+' actor='+id+' pos='+[a.x,a.y,a.z]+' in '+JSON.stringify(b));
    }
  }
  check.equal(living,g.alive,'wrong human count');
  check.equal(undead,g.undead,'wrong undead count');
  check(g.items.length<512&&g.balls.length<200,'unbounded pool');
  for(const q of g.balls)check(Number.isFinite(q.x+q.y+q.z+q.vx+q.vy+q.vz),'invalid effect');
  if(g.mode){
    check(g.wave>=1&&g.wave<=3&&g.zone.r>=150,'wave bounds');
    if(g.rest>0)check.equal(g.undead,0,'undead still present in intermission');
  }else{
    check(dist(z,{x:z.nx,z:z.nz})+z.nr<=z.r+.003,'unsafe preview circle');
    check(g.alive<=16&&g.alive>=1,'impossible standing');
  }
}
function begin(cfg){
  const g=create(cfg);
  check.equal(g.mode,cfg.mode);
  check.equal(g.spawn,cfg.spawn);
  check.equal(g.p.outfit,cfg.outfit);
  check.equal(g.p.id,0);
  check.equal(g.actors.length,g.mode?13:28);
  check.equal(g.alive,g.mode?1:16);
  check.equal(g.actors.filter(a=>!a.zombie).length,g.alive);
  check.equal(g.actors.filter(a=>a.zombie).length,12);
  check.equal(g.undead,g.mode?5:12);
  check(g.target?.alive&&lineClear(g.p,g.target),'starting encounter obstructed');
  check(dist(g.p,spawns[g.spawn])<.01,'spawn differs from selected district');
  check.equal(g.status,'play');
  inspect(g,true);
  for(const a of g.actors){
    if(!a.alive||!a.id)continue;
    check(dist(a,g.p)>6,'opponent on spawn');
    for(const b of g.actors){
      if(!b.alive||b.id>=a.id)continue;
      check(dist(a,b)>.8,'actor overlap '+[cfg.mode,cfg.seed,cfg.spawn,a.id,b.id]);
    }
  }
  return g;
}
function generators(n){
  check.deepEqual(spawns,spawnPoints);
  let paths=0,loot=0,room=Infinity;
  const areas=new Set();
  for(let seed=1;seed<=n;seed++){
    const mode=(seed>>2)%2;
    const g=begin({mode,spawn:seed%4,outfit:seed%3,seed});
    for(const a of g.actors)if(a.id&&a.alive)room=min(room,dist(a,g.p));
    for(const q of g.items){
      check(margin(q)>=.437,'pickup in wall '+[seed,q.x,q.z]);loot++;
    }
    if(!mode){
      const radii=[150,96,59,34,17,5],points=[g.zone,...g.path];
      check.equal(points.length,radii.length);
      for(let i=1;i<points.length;i++)
        check(dist(points[i-1],points[i])+radii[i]<=radii[i-1]+.001,'unsafe circle seed '+seed);
      const end=points.at(-1);
      check(g.path.every(p=>margin(p)>.5),'zone centre inside an obstacle '+seed);
      areas.add(district(end.x,end.z));
      if(seed<=40)for(const a of g.actors.filter(q=>q.alive)){
        const goal=seed%3===0?g.items[(seed+a.id)%g.items.length]:end;
        route(a,goal,'seed='+seed+', id='+a.id);paths++;
      }
    }
  }
  return {seeds:n,paths,loot,room:fmt(room),finalDistricts:areas.size};
}


// "mobile" uses the highlighted focus, nearby visible pickups, forecast and
// warnings. Screen-relative stick movement persists until the next decision.
// "mixed" is deliberately optimistic: it knows paths through a courtyard.
import {Follow,axes} from './cam.js';
import {PerspectiveCamera} from './three.module.js';
const styles=['idle','hold','blade','ranged','mobile','mixed','fuzz'];
function nearest(g,p,limit){
  let best=null,d=limit;
  for(const a of g.actors){
    if(a===p||!a.alive)continue;
    const len=dist(p,a);
    if(len<d&&lineClear(a,p)){best=a;d=len}
  }
  return best;
}
function supply(g,yaw){
  const p=g.p;
  let q=null,price=15;
  for(const b of g.items){
    if(b.kind==='shield'&&p.shield>52||b.kind==='heal'&&p.kits>=2||b.kind==='chip'&&p.tier>=3)continue;
    const cost=dist(p,b)*(b.kind==='drop' ? .58:b.kind==='heal'?1.18:1);
    if(cost>=price||abs(wrap(bearing(p,b)-yaw))>1.57||!lineClear(p,b))continue;
    price=cost;q=b;
  }
  return q;
}
function steer(g,m,style,cam){
  const c={...neutral,yaw:m.yaw},rand=m.rand;
  if(style==='idle')return c;
  if(style==='hold'){c.fire=true;return c}
  if(style==='fuzz'){
    const angle=PI*2*rand(),v=rand();
    c.x=sin(angle);c.z=cos(angle);c.yaw=m.yaw=wrap(m.yaw+rand()*1.8-.9);
    if(v<.12)c.jump=true;else if(v<.24)c.dash=true;else if(v<.32)c.heal=true;
    else if(v<.48)c.swap=true;else c.fire=true;
    return c;
  }
  const {p,zone:z}=g,goal={x:z.nx,z:z.nz};
  const danger=!g.mode&&(dist(z,p)>z.r-6||z.shrinking&&dist(p,goal)>z.nr-4);
  const mobile=style==='mobile',t=mobile?g.target:nearest(g,p,45),d=t?dist(p,t):Infinity;
  const loot=!danger&&d>5?supply(g,cam?.yaw??m.yaw):null;
  if(g.time>=m.turn){m.sign*=-1;m.turn=g.time+1.5+rand()*1.85}
  if(g.time>1&&p.speed<.5)m.still++;else m.still=0;
  const wantsGun=style==='ranged'||style!=='blade'&&(p.gun?d>4.6:d>9)&&(!!t||!!p.gun);
  if(p.hp<58&&p.kits>0&&!p.healCD)c.heal=true;
  else if(Number(wantsGun)!==p.gun&&(t||style==='ranged')&&g.time-m.swap>1.1){
    c.swap=true;m.swap=g.time;
  }else if(m.still>1&&p.ground)c.jump=true;
  else if(!p.dashCD&&(danger||t&&t.wind>.1&&d<3.4||t&&d>4&&rand()<.055))c.dash=true;
  else if(t)c.fire=true;
  const s=loot||goal;
  let aim,a,speed=1;
  if(danger||loot||!t){
    const q=mobile?s:waypoint(p,s);
    a=bearing(p,q);
    if(dist(p,s)<(loot ? .9:min(7,z.nr*.45))){
      a=m.sign*1.15+(cam?.yaw??m.yaw);speed=.72;
    }
    aim=t?bearing(p,t):a;
  }else{
    aim=bearing(p,t);
    a=aim+m.sign*(wantsGun?(d>24?.79:d>13?1.22:d>7?1.65:2.25):(d>4?.1:d>2?.59:1.6));
    if(!wantsGun&&d<2.6)speed=.45;
  }
  if(m.still>2){a+=m.sign*1.05;if(m.still>5)m.sign*=-1}
  if(g.curse&&dist(p,g.curse)<g.curse.r+1.4){
    const d=dist(g.curse,p);
    if(d>.28)a=bearing(g.curse,p);
    speed=1;
    if(!p.dashCD&&!c.jump&&!c.heal&&!c.swap&&g.curse.left<.78&&d<g.curse.r){
      c.dash=true;c.fire=false;
    }
  }
  if(mobile){
    c.x=-sin(a-cam.yaw)*speed;c.z=-cos(a-cam.yaw)*speed;
    if(!t){
      const delta=wrap(aim-cam.goal);
      const turn=!loot&&!danger&&g.time-m.turn<-.67?m.sign*.67:clamp(delta,-.75,.75);
      cam.drag(-turn,0);
    }
  }else{
    c.x=-sin(a)*speed;c.z=-cos(a)*speed;
    c.yaw=m.yaw=wrap(m.yaw+clamp(wrap(aim-m.yaw),-.66,.66));
  }
  return c;
}

export function roundtrip({mode=0,spawn=0,seed=59,outfit=spawn%3,style='mobile',trace=false,audit=true}={}){
  const options={mode,spawn,seed,outfit,style};
  check(styles.includes(style),'invalid input style '+style);
  const g=begin(options),p=g.p,m={yaw:p.yaw,rand:random(seed+391*spawn),swap:-3,turn:2,sign:1,still:0};
  const cam=style==='mobile'?new Follow(new PerspectiveCamera(55,852/393,.08,450),p):null;
  const cap=mode?150:180,counts={},record=[],encountered=new Set(),dead=new Set();
  let input=neutral,due=0,first=-1,wave=0,duels=0,stalled=0,r=g.zone.r,live=g.alive,phase=0;
  let playerKills=0,monsterKills=0,againstAI=0,hostile=0,aiVsUndead=0,warnings=0,penalties=0,elite=false;
  const freeze=()=>[g.time,g.status,g.rank,g.alive,g.undead,g.wave,p.kills,p.slain,p.hp,p.shield,p.x,p.y,p.z];
  for(let i=0;i<cap*60&&g.status==='play';i++){
    if(i>=due){
      input=steer(g,m,style,cam);
      due=i+floor(m.rand()*5)+(style==='mobile'?14:8);
    }else if(input.jump||input.swap||input.heal||input.dash){
      input={...input,jump:false,swap:false,heal:false,dash:false};
    }
    const k=cam?{...input,...axes(input.x,input.z,cam.yaw)}:input;
    const warn=g.curse;
    step(g,dt,k);
    if(g.curse){
      check(mode&&g.wave>=2&&!g.rest&&g.curse.r>0&&g.curse.left>=0&&
        Number.isFinite(g.curse.x+g.curse.z+g.curse.r+g.curse.left),'bad warning');
      if(!warn)warnings++;
    }
    if(cam){
      cam.update(g,dt,k);
      check(Number.isFinite(cam.yaw+cam.cam.position.x+cam.cam.position.z),'invalid camera');
    }
    if(g.alive>live||g.zone.r>r+.001||g.wave<wave||g.zone.phase<phase)throw Error('non-monotone round state');
    if(g.wave>wave&&mode){
      check.equal(g.wave,wave+1);
      check.equal(g.undead,[0,5,8,12][g.wave]);
      const leaders=g.actors.filter(a=>a.alive&&a.elite);
      check.equal(leaders.length,g.wave===3?1:0,'elite at wrong wave');
      if(leaders.length)elite=true;
      dead.clear();
    }
    live=g.alive;r=g.zone.r;phase=g.zone.phase;wave=g.wave;
    if(i%60===0){
      for(const a of g.actors){
        const last=record[a.id];
        const still=last&&a.id&&a.alive&&last.alive&&a===last.source&&dist(a,last)<.32?last.still+1:0;
        stalled=max(stalled,still);record[a.id]={source:a,x:a.x,z:a.z,alive:a.alive,still};
      }
      if(trace)console.log('state',fmt(g.time),[fmt(p.x),fmt(p.z)],p.hp,p.shield,p.kills,p.slain,live,g.undead,wave,phase,fmt(r));
    }
    if(i%(audit?12:90)===0)inspect(g,audit&&i%60===0);
    for(const e of g.events){
      if(e.actor===0||e.actor===undefined||e.type==='dead')counts[e.type]=(counts[e.type]||0)+1;
      if(e.type==='kill'){
        check(!dead.has(e.victim),'duplicate elimination '+e.victim);
        dead.add(e.victim);
        if(e.actor===0){if(g.actors[e.victim].zombie)monsterKills++;else playerKills++}
        if(e.actor>0&&e.victim>0)duels++;
      }
      if(e.type==='hit'&&e.gun===-2){
        check(warn&&warn.left<=dt+.001,'damage without warning');
        check.equal(e.victim,0);
        check(dist(p,warn)<=warn.r+.01,'warning region exceeded');
        penalties++;
      }
      if(e.type==='hit'&&e.actor>=0){
        if(e.actor===0||e.victim===0){
          if(first<0)first=g.time;
          const foe=g.actors[e.actor===0?e.victim:e.actor];
          encountered.add(g.wave+':'+foe.id);
          if(foe.zombie)hostile++;else againstAI++;
        }else if(g.actors[e.actor].zombie!==g.actors[e.victim].zombie)aiVsUndead++;
      }
      if(trace&&(e.type==='kill'||e.type==='shrink'||e.type==='rest'||e.type==='zone'||e.type==='wave'))console.log(fmt(g.time),e.type,e.actor??'',e.victim??'');
    }
    g.events.length=0;
  }
  inspect(g,audit);
  check.notEqual(g.status,'play','timeout '+JSON.stringify(options));
  const win=+(g.status==='win');
  check.equal(g.status,p.alive?'win':'dead');
  if(!win)check((mode?['zombie','curse']:['zombie','rival','fog']).includes(g.cause),'unknown loss reason');
  check.equal(p.kills,playerKills);check.equal(p.slain,monsterKills);
  if(mode){
    check.equal(g.rank,1);
    if(win){check.equal(g.wave,3);check.equal(g.undead,0);check.equal(counts.rest,2);check(elite)}
  }else {
    check.equal(g.rank,win?1:g.alive+1);
    check.equal(g.alive,16-[...dead].filter(id=>!g.actors[id].zombie).length);
    if(win)check.equal(g.alive,1);
  }
  check.equal(counts[win?'win':'dead'],1,'terminal event missing');
  const terminal=freeze();
  step(g,dt,{...neutral,z:1,fire:true,jump:true});
  check.deepEqual(freeze(),terminal,'finished match accepted movement');
  check.equal(g.events.length,0,'terminal event replayed');
  return {...options,win,rank:g.rank,sec:fmt(g.time),first:fmt(first),phase,wave,kills:p.kills,slain:p.slain,
    hp:p.hp,foes:encountered.size,duels,stalled,againstAI,hostile,aiVsUndead,warnings,penalties,counts};
}


function controls(){
  // A separate new game per check so loot choices do not affect later checks.
  const make=(spawn=0,mode=1,seed=13)=>begin({mode,spawn,outfit:0,seed});
  function tick(g,key={}){
    step(g,dt,{...neutral,...key});
    inspect(g,true);
    return g.events.splice(0).filter(e=>e.actor===0);
  }
  const menu=[];
  for(let s=0;s<4;s++){
    const looted=[];
    for(const [x,z,kind] of [[0,-1,'chip'],[-1,-.3,'shield'],[1,.3,'heal']]){
      const g=make(s);
      for(let i=0;i<35;i++)for(const e of tick(g,{x,z}))if(e.type==='pickup')looted.push(e.kind);
      check(looted.includes(kind),'no '+kind+' at spawn '+s);
      check(kind==='chip'?g.p.tier===1:kind==='shield'?g.p.shield>30:g.p.kits===2,'pickup not applied');
    }
    menu.push({district:spawns[s].name,items:looted.join(' ')});
  }
  const g=make();
  const actions=[];
  for(let i=0;i<63;i++)actions.push(...tick(g,{fire:true}));
  check.deepEqual(actions.filter(e=>e.type==='slash').slice(0,3).map(e=>e.combo),[1,2,3],'combo');
  actions.push(...tick(g,{swap:true}));check.equal(g.p.gun,1);
  for(let i=0;i<80;i++)actions.push(...tick(g,{fire:true}));
  check(actions.some(e=>e.type==='shot'),'no second ability');
  for(let i=0;i<20;i++)actions.push(...tick(g,{x:1,dash:i===0||i===7}));
  check.equal(actions.filter(e=>e.type==='dash').length,1,'double dash');
  const h=make(1);let i=0;
  while(h.p.hp>60&&h.status==='play'&&i++<60*90)tick(h);
  const hp=h.p.hp,kits=h.p.kits;
  check(hp>0&&hp<=60,'no health loss');
  check(tick(h,{heal:true}).some(e=>e.type==='heal'),'heal unavailable');
  check.equal(h.p.kits,kits-1);
  check.equal(h.p.hp,min(hp+45,100));check(h.p.healCD>0);
  check(tick(h,{heal:true}).every(e=>e.type!=='heal'),'double heal');
  // At Wenhua, a low chest blocks walking but the avatar should be able to
  // stand on it, step down, then stop at the tall hall even when dashing.
  const test=make(1),b=blocks.find(b=>b.kind==='box'&&b.x===65&&b.z===29);
  let top=false,down=false,peak=0;
  for(let n=0;n<185;n++){
    tick(test,{x:n<69 ? .875:0,z:-1,jump:n===84,dash:n===152});
    const a=test.p;
    if(n===83)check(abs(a.z-b.z-b.d/2-radius)<.02,'low object collision');
    if(a.ground&&abs(a.y-b.h)<.02)top=true;
    if(top&&a.ground&&a.y===0&&a.z<b.z-b.d/2)down=true;
    peak=max(peak,a.y);
  }
  check(top&&down&&peak>b.h&&test.p.z>20.5,'jump, landing or wall collision');
  return {menu,actions:actions.map(e=>e.type).join(' '),heal:[hp,h.p.hp],jump:fmt(peak)};
}

function summary(list){
  const mean=k=>fmt(list.reduce((s,v)=>s+v[k],0)/list.length);
  return {games:list.length,wins:list.reduce((s,v)=>s+v.win,0),sec:mean('sec'),rank:mean('rank'),kills:mean('kills'),
    slain:mean('slain'),firstHit:mean('first'),peak:max(...list.map(v=>v.mode?v.wave:v.phase)),
    maxStill:max(...list.map(v=>v.stalled)),duels:mean('duels'),
    ...(list[0]?.mode?{warnings:mean('warnings'),penalties:mean('penalties')}:{})};
}
function batch(n,labels=styles,modes=[0,1]){
  const games=[];
  for(const mode of modes){
    for(const style of labels){
      const tests=[];
      for(let spawn=0;spawn<4;spawn++)for(let i=0;i<n;i++){
        const cfg={seed:59+34337*i,mode,spawn,outfit:(spawn+i)%3,style,audit:style==='fuzz'||i===0};
        try{tests.push(roundtrip(cfg))}
        catch(e){console.error('Reproduce with trace',JSON.stringify(cfg));throw e}
      }
      games.push(...tests);
      console.log(mode,style,JSON.stringify(summary(tests)));
    }
    const rows=games.filter(v=>v.mode===mode),active=rows.filter(a=>!['idle','hold','fuzz'].includes(a.style));
    console.log('By district',mode,active.length?'active controllers':'selected controllers');
    console.table(spawns.map((p,i)=>({district:p.name,...summary((active.length?active:rows).filter(v=>v.spawn===i))})));
  }
  console.log('Completed',games.length,'matches without timeouts or invalid endings.');
  return games;
}
function smoke(){
  console.log('Palace',survey());console.log('Sight lines',sight());
  console.log('Routing',routes(1000));
  console.log('Generation',generators(1000));
  console.log('Actions and recovery',controls());
  const runs=batch(1,['idle','hold','mixed','mobile']);
  for(const mode of [0,1]){
    const list=runs.filter(a=>a.mode===mode);
    check(list.some(a=>a.win)&&list.some(a=>!a.win),'missing outcome in mode '+mode);
    check(list.every(a=>a.style!=='idle'||!a.win),'idle player won');
    check(list.some(a=>a.hostile>0),'no encounter with undead');
    if(mode){
      check(list.some(a=>a.warnings>0&&a.penalties===0&&a.win),'no successful warning escape');
      check(list.some(a=>a.penalties>0&&!a.win),'warnings never matter');
    }else{
      check(list.some(a=>a.againstAI>0&&a.duels&&a.aiVsUndead),'no independent interaction');
      check(list.some(a=>a.counts.shrink&&a.counts.drop),'no ring closure or timed cache');
    }
    const prior=list.find(a=>a.style==='mobile');
    check.deepEqual(roundtrip(prior),prior,'deterministic replay divergence');
  }
  console.log('Palace checks passed.');
}
if(cli){
  if(command==='map')console.log(survey());
  else if(command==='routes')console.log(routes(+process.argv[3]||10000));
  else if(command==='trace')console.log(roundtrip({...JSON.parse(process.argv[3]||'{}'),trace:true}));
  else if(command==='batch')batch(max(1,floor(+process.argv[3]||2)),process.argv[4]?.split(','),process.argv[5]?.split(',').map(Number));
  else if(command==='smoke')smoke();
  else throw Error('Usage: node verify.mjs [map|routes [N]|trace JSON|batch [N] [styles] [modes]]');
}


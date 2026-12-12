// Tideblade 3D | Deterministic fixed-step simulation. All distances in metres.
// create('story'|'boss'|'endless',stage=1,{perks:[],checkpoint:false,score:0,crystals:0})
// step(g,1/90,{x,z,yaw,sword,cannon,jump,dash})  x/z in world space. Y up, -Z forward.
// Player and enemies are anchored at foot level. Forward = (-sin(yaw),0,-cos(yaw)).
// g.status = play/clear/dead. The landing pad index is p.pad. g.beacon = null or {x,y,z,lit}.
// g.gate = {x,y,z,open} (display in story only). g.target = current aim actor or null.
// g.nav = {x,y,z,kind:'gate'|'guard'|'beacon'|'path'|'enemy',jump:boolean} or null.
// g.items: {x,y,z,kind:'gem'|'pearl'|'heal'} centres. g.crystals counts collected value.
// g.balls: {x,y,z,vx,vy,vz,r,friend,heavy}. g.hazards = ground marks, likewise centred.
// g.hazards: {x,y,z,r,age,delay,life,kind:'burst'|'ring'} seconds. Harmful when
// age >= delay. Ring expands its radius r over time, only its rim is damaging.
// Enemy e.guard flags a lock guardian. e.pattern 0=shot,1=charge,2=slam.
// While e.action==='windup' the telegraph aims at (e.aimX,e.aimY,e.aimZ).
// g.events is consumed/emptied by caller. Each event has {type,x,y,z,...}.
// jump double dash land slash{combo} shot{heavy} parry hurt{fall} death hit{damage,melee}
// kill{big} heal pickup{n} checkpoint boss warn enemy blast wave{n} open clear.
const {abs,max,min,hypot,sin,cos,atan2,PI}=Math;
const clamp=(v,lo,hi)=>min(hi,max(lo,v));
const pad=(x,w,near,far,y=0,side=false)=>({x,z:-(near+far)/2,w,d:far-near,y,side});
export function layout(stage=1,mode='story'){
  if(mode!=='story')return [pad(0,31,-10,23)];
  if(stage===1)return [
    pad(0,17,-8,13),pad(0,12,13,26),pad(-2,18,28,45,.4),
    pad(1,13,45,58,.4),pad(0,25,60.4,87,0),
    pad(10,7,16,23,1.2,true),pad(-11,8,48,55,1.65,true)];
  if(stage===2)return [
    pad(0,18,-8,10),pad(3,14,12.6,25,.65),pad(-2,19,25,40,.65),
    pad(-4,14,43,58,1.25),pad(2,13,58,70,1.25),pad(1,24,73.2,98,.45),
    pad(-9,7,14,22,1.8,true),pad(8,7,46,54,2.4,true)];
  return [
    pad(0,18,-8,11),pad(-3,14,14,29,.75),pad(3,15,29,42,.75),
    pad(2,18,45.4,60,1.35),pad(-2,12,60,72,1.35),pad(0,32,75.5,107,.35),
    pad(10,7,17,24,1.9,true),pad(-10,8,32,39,2,true),pad(10,8,63,70,2.4,true)];
}
const D=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const face=(a,b)=>atan2(a.x-b.x,a.z-b.z);
const center=e=>e.y+({ray:.4,crab:.62,shell:.86,boss:1.75}[e.kind]??.91);
const body=e=>e.kind==='boss'?1.85:e.kind==='shell'?.72:.66;
const near=q=>q.z+q.d/2,far=q=>q.z-q.d/2;
const has=(q,x,z,m=0)=>abs(x-q.x)<=q.w*.5-m&&abs(z-q.z)<=q.d*.5-m;
const trace=(g,type,a,rest={})=>g.events.push({type,x:a.x,y:a.y,z:a.z,...rest});
function point(x,y,z){return {x,y,z}}
const item=(g,k,x,y,z)=>g.items.push({kind:k,x,y,z});
function spawn(g,pad,x,z,kind,guard=false) {
  const big=kind==='boss',floor=g.pads[pad].y;
  const health=big?(g.mode==='boss'?224:g.mode==='endless'?min(150,52+g.wave*4):97):
    ({crab:6,ray:5,shell:8}[kind]+(g.mode==='endless'?min(11,g.wave>>1):g.stage-1)+(guard?12:0));
  const e={x,z,y:floor+(kind==='ray'?1.93:0),pad,kind,guard,yaw:PI,speed:0,vy:0,
    hp:health,max:health,flash:0,action:'idle',phase:0,age:0,awake:g.mode!=='story',
    pattern:0,turn:0,cool:big?1.1:.77+abs(x+z)%3*.2,flank:x>0?-1:1,
    aimX:g.p.x,aimY:center(g.p),aimZ:g.p.z,stun:0};
  e.yaw=face(e,g.p);
  g.mobs.push(e);if(big)g.boss=e;
}
function wave(g) {
  g.wave++;g.boss=null;g.inter=0;g.tide=3;
  const p=g.p;
  p.inv=1.35;p.ammo=6;
  if(g.wave<=7||g.wave%5===1)p.hp=min(p.max,p.hp+1);
  if(g.wave%5===0)spawn(g,0,0,p.z<-5?4:-15,'boss',true);
  else {
    const n=min(3+Math.floor(g.wave/2),8);
    let i=0;
    for(let j=0;j<14&&i<n;j++){
      const angle=2*PI*((j*5+g.wave)%14)/14;
      const x=11*sin(angle),z=-6-12*cos(angle);
      if(hypot(p.x-x,p.z-z)<7)continue;
      spawn(g,0,x,z,['crab','ray','shell'][(i+g.wave-1)%3]);
      i++;
    }
  }
  trace(g,'wave',p,{n:g.wave});
}
const packs=[null,[
  [0,1,-10,'crab'],[1,-3,-19,'crab'],[1,2.7,-22,'shell'],
  [2,-5,-39,'crab'],[2,3,-40,'ray'],[3,0,-52,'shell'],
  [4,-6,-72,'crab'],[4,4,-74,'crab'],[4,0,-77,'shell',true]
],[
  [0,-2,-8,'ray'],[1,4,-19,'shell'],[1,-2,-22,'crab'],[2,-5,-33,'ray'],
  [2,2,-36,'crab'],[3,-6,-54,'shell'],[3,0,-53,'crab'],
  [4,6,-65,'ray'],[4,-2,-64,'shell'],[5,-6,-85,'crab',true],
  [5,2,-88,'shell',true],[5,6,-84,'ray']
],[
  [0,2,-9,'shell'],[0,-4,-8,'crab'],[1,-4,-21,'crab'],[1,2,-24,'ray'],
  [1,-7,-26,'shell'],[2,4,-36,'crab'],[2,8,-37,'shell'],
  [3,5,-55,'ray'],[3,-3,-53,'crab'],[3,8,-51,'crab'],[4,-4,-66,'shell'],
  [4,1,-69,'ray'],[5,0,-95,'boss',true]
]];
export function create(mode='story',stage=1,opts={}){
  const story=mode==='story';
  if(!story)stage=mode==='boss'?3:2;
  const pads=layout(stage,mode),main=pads.filter(a=>!a.side),last=main.at(-1);
  const cp=story?[0,2,3,5][stage]:0,q=pads[cp];
  const beacon=story?{x:q.x,y:q.y,z:near(q)-3.8,lit:!!opts.checkpoint}:null;
  const at=beacon?.lit?beacon:point(0,0,0);
  const perks=opts.perks||[],maxHP=perks.includes('life')?8:6;
  const p={x:at.x,y:at.y,z:at.z,yaw:0,vx:0,vy:0,vz:0,speed:0,flash:0,ground:true,
    hp:maxHP,max:maxHP,ammo:6,combo:0,streak:0,chain:0,dashCD:0,aimPitch:0,
    action:'idle',phase:0,duration:1,age:0,pad:beacon?.lit?cp:0,air:1,coyote:.11,shots:0,
    charge:0,inv:0,lunging:0,reflected:false,targets:new Set()};
  const g={mode,stage,status:'play',p,pads,main,perks,beacon,cp,
    gate:{x:last.x,y:last.y,z:far(last)+3.2,open:false},mobs:[],items:[],balls:[],hazards:[],events:[],
    nav:null,target:null,boss:null,safe:{x:p.x,y:p.y,z:p.z,pad:p.pad},time:0,score:opts.score||0,
    crystals:opts.crystals||0,kills:0,wave:0,streak:0,high:0,chain:0,freeze:0,keys:0,tide:2.75,
    buffer:{jump:0,dash:0,cannon:0,sword:0}};
  if(story){
    for(const args of packs[stage])if(args[0]>=p.pad)spawn(g,...args);
    const cutoff=beacon?.lit?beacon.z-1:Infinity;
    const gem=(x,y,z,k='gem')=>{if(z<cutoff)item(g,k,x,y,z)};
    for(const [i,a] of main.entries()){
      const b=main[i+1];
      // Most crystals trace the safe route, with side trails to optional high-value caches.
      for(let j=0;j<3;j++)gem(a.x*.48,a.y+.86,a.z-2.1*j);
      if(b&&far(a)-near(b)>1){
        for(let j=0;j<5;j++){
          const f=j*.25;
          gem(a.x*.48*(1-f)+b.x*.48*f,a.y*(1-f)+b.y*f+.88+sin(f*PI)*1.54,
            (far(a)+1.45)*(1-f)+(near(b)-1.45)*f);
        }
      }
    }
    for(const a of pads.filter(a=>a.side)){
      gem(a.x,a.y+.8,a.z-1.5,'heal');gem(a.x,a.y+1,a.z+1,'pearl');
      for(let j=1;j<=3;j++)gem(a.x-Math.sign(a.x)*j*1.5,a.y+.73,a.z);
    }
    for(const d of [-1,1])gem(last.x+d*last.w*.36,last.y+.76,last.z,'heal');
  }else if(mode==='boss'){
    spawn(g,0,0,-14,'boss',true);
    for(const d of [-1,1])item(g,'heal',11*d,.85,-6);
  }else wave(g);
  navigation(g);return g;
}
function target(g,yaw,range=18) {
  const p=g.p;
  let best=Infinity,enemy=null;
  for(const e of g.mobs){
    if(e.hp<=0||(!e.awake&&e.guard))continue;
    const d=D(e,p);
    if(d>range+body(e))continue;
    const alignment=cos(face(p,e)-yaw);
    let score=d*(1.42-.42*alignment);
    if(e===g.target)score*=.87;
    if(score<best){best=score;enemy=e}
  }
  return enemy;
}
function navigation(g) {
  const {p,gate,main}=g;
  if(g.mode!=='story'){
    const e=g.target??g.mobs[0];
    g.nav=e?{...point(e.x,e.y,e.z),kind:'enemy',jump:false}:null;return;
  }
  const here=g.pads[p.pad];
  if(here.side){
    // Return from a cache before guiding the jump to the next island.
    const home=main.find(q=>here.z<=near(q)&&here.z>=far(q));
    const dir=Math.sign(here.x-home.x);
    const jump=p.ground&&dir*(p.x-here.x)+here.w*.5<2.25;
    g.nav={x:home.x+dir*(home.w*.5-2.75),y:home.y,z:here.z-.75,kind:'path',jump};return;
  }
  const i=!p.ground?p.pad:main.findIndex(a=>p.z>=far(a)-.28);
  const last=main.length-1;
  if(i===last||i<0){
    const e=g.mobs.filter(a=>a.guard&&a.hp>0).sort((a,b)=>D(a,p)-D(b,p))[0];
    g.nav=e?{...point(e.x,e.y,e.z),kind:'guard',jump:false}:{...gate,kind:'gate',jump:false};return;
  }
  const a=main[i],b=main[i+1];
  const gap=far(a)-near(b)>1;
  const jump=p.ground&&gap&&p.z-far(a)<2.25;
  const x=clamp(b.x*.48,max(a.x-a.w*.5,b.x-b.w*.5)+1,min(a.x+a.w*.5,b.x+b.w*.5)-1);
  g.nav={x,y:b.y,z:near(b)-3.8,kind:i+1===g.cp?'beacon':'path',jump};
}
function hurt(g,fall=false){
  const p=g.p;
  if(p.hp<=0||(!fall&&(p.inv>0||p.action==='dash')))return;
  p.hp--;p.flash=1;p.inv=1.32;p.action='idle';p.lunging=0;g.streak=0;
  if(fall){Object.assign(p,g.safe);p.vx=p.vy=p.vz=p.speed=0;p.ground=true;p.air=1;p.coyote=.11}
  trace(g,'hurt',p,{fall});g.freeze=.072;
  if(!p.hp){g.status='dead';trace(g,'death',p)}
}
function hit(g,e,damage,melee=false) {
  if(e.hp<=0)return;
  e.hp=max(0,e.hp-damage);e.flash=1;
  if(melee){
    g.p.ammo=min(6,g.p.ammo+.87);g.freeze=max(g.freeze,g.p.combo===3?.065:.037);
    if(e.kind!=='boss'&&e.action==='idle')e.stun=.18;
  }
  g.streak++;g.chain=2.25;g.high=max(g.high,g.streak);g.score+=damage*10;
  trace(g,'hit',e,{damage,melee,y:center(e)});
  if(!e.hp){
    g.kills++;g.score+=70+min(16,g.streak)*5+(e.guard?150:0);
    const big=e.kind==='boss';
    if(big){g.score+=600;g.hazards.length=0;g.balls.length=0}
    trace(g,'kill',e,{big,y:center(e)});
    const arena=g.mode==='endless';
    const ration=arena?min(15,5+Math.floor(g.wave/2)):4;
    if(!big&&g.kills%ration===0&&(!arena||g.items.length<2))item(g,'heal',e.x,g.pads[e.pad].y+.68,e.z);
    g.freeze=max(g.freeze,big?.14:.05);
  }
}
function shoot(g,pos,yaw,pitch,friend,heavy,damage,aim=null) {
  const v=friend?31:heavy?11.1:9.8;
  g.balls.push({...pos,vx:-sin(yaw)*cos(pitch)*v,vy:sin(pitch)*v,vz:-cos(yaw)*cos(pitch)*v,
    life:friend?.92:2.48,r:heavy?.34:.21,friend,heavy,damage,aim});
}
function action(g,name,duration,dir) {
  const p=g.p;
  p.action=name;p.age=p.phase=0;p.duration=duration;g.buffer[name]=0;
  p.targets.clear();p.lunging=0;p.aimPitch=0;
  if(name==='sword'){
    p.combo=p.chain>0?p.combo%3+1:1;p.chain=.77;p.reflected=false;
    const e=target(g,dir,4.3);
    if(e){
      p.yaw=face(p,e);
      const q=g.pads[p.pad];
      if(p.ground&&e.pad===p.pad&&has(q,p.x,p.z,1.2))p.lunging=clamp(D(e,p)-body(e)-1.6,0,.96);
    }
    trace(g,'slash',p,{combo:p.combo});
  }else if(name==='cannon'){
    const e=g.target,dx=e?D(p,e):20,dy=e?center(e)-p.y-1.08:0;
    p.yaw=e?face(p,e):dir;p.aimPitch=atan2(dy,max(.05,dx));
    const heavy=++p.shots%3===0,reach=min(.92,dx*.55);
    const at=point(p.x-sin(p.yaw)*reach,p.y+1.08+sin(p.aimPitch)*reach,p.z-cos(p.yaw)*reach);
    shoot(g,at,p.yaw,p.aimPitch,true,heavy,(heavy?6:2)+(g.perks.includes('fire')?1:0),e);
    p.ammo--;p.charge=.19;
    trace(g,'shot',at,{heavy});
  }else {
    p.yaw=dir;p.dashCD=g.perks.includes('wind')?.54:.9;p.inv=max(p.inv,.27);p.vy=0;
    trace(g,'dash',p);
  }
}
function player(g,dt,input) {
  const {p,buffer:b}=g,yaw=input.yaw||0;
  const x=input.x||0,z=input.z||0,mag=hypot(x,z),dir=mag>.06?atan2(-x,-z):yaw;
  p.age+=dt;p.phase=min(1,p.age/p.duration);
  if(p.phase>=1)p.action='idle';
  p.flash=max(0,p.flash-6.4*dt);
  for(const k of ['inv','dashCD','chain','charge','coyote'])p[k]=max(0,p[k]-dt);
  if(!p.charge)p.ammo=min(6,p.ammo+dt*2.28);
  if(p.ground){p.air=1;p.coyote=.117}
  g.target=target(g,yaw);
  if(p.action!=='dash'){
    if(p.action==='idle'){
      const delta=dir-p.yaw;
      if(mag>.06)p.yaw+=atan2(sin(delta),cos(delta))*min(1,dt*20);
    }
    if(b.dash>0&&!p.dashCD){
      if(b.jump>0)b.jump=.23;
      action(g,'dash',.168,dir);
    }else{
      if(b.jump>0&&(p.coyote||p.air)){
        const first=p.coyote>0;if(!first)p.air=0;
        p.coyote=0;p.vy=first?9.6:8.8;p.ground=false;b.jump=0;
        trace(g,first?'jump':'double',p);
      }
      if(p.action==='idle'){
        if(b.sword>0||input.sword&&!b.cannon)action(g,'sword',p.chain&&p.combo===2?.395:.276,yaw);
        else if((b.cannon||input.cannon)&&p.ammo>=1)action(g,'cannon',.302,yaw);
      }
    }
  }
  const dash=p.action==='dash';
  if(dash){p.vx=-24*sin(p.yaw);p.vz=-24*cos(p.yaw);p.vy=0}
  else{
    const F=8/max(1,mag),a=dt*(p.ground?61:45);
    const approach=(v,n)=>clamp(v+clamp(n-v,-a,a),-8,8);
    p.vx=approach(clamp(p.vx,-8,8),x*F);p.vz=approach(clamp(p.vz,-8,8),z*F);
    p.vy=max(-22,p.vy-22.5*dt);
  }
  const stride=p.action==='sword'&&p.phase<.46?p.lunging*dt/(p.duration*.46):0;
  p.x+=p.vx*dt-sin(p.yaw)*stride;p.z+=p.vz*dt-cos(p.yaw)*stride;
  p.speed=hypot(p.vx,p.vz);
  const prev=p.y,standing=p.ground;
  p.y+=p.vy*dt;p.ground=false;
  if(g.mode!=='story'){
    const a=g.pads[0];p.x=clamp(p.x,-a.w*.5+.44,a.w*.5-.44);
    p.z=clamp(p.z,far(a)+.44,near(a)-.44);
  }
  for(const [i,a] of g.pads.entries()){
    if(p.vy<=0&&prev>=a.y-.04&&p.y<=a.y+.01&&has(a,p.x,p.z,-.21)){
      if(!standing&&p.vy<-4)trace(g,'land',p);
      p.ground=true;p.y=a.y;p.vy=0;p.pad=i;p.air=1;
      if(has(a,p.x,p.z,.93)){
        g.safe.x=clamp(p.x,a.x-a.w/2+1.65,a.x+a.w/2-1.65);g.safe.y=a.y;
        g.safe.z=clamp(p.z,far(a)+1.95,near(a)-1.95);g.safe.pad=i;
      }
      break;
    }
  }
  if(p.y<-4.3)hurt(g,true);
  // The last gap ends the pursuit. Don't pull auto-aim or the camera back
  // towards abandoned enemies on the opposite side during the gate fight.
  if(g.mode==='story'&&!g.arrived&&p.ground&&p.pad===g.main.length-1){
    g.arrived=true;
    g.mobs=g.mobs.filter(e=>e.pad===p.pad);
    g.balls=g.balls.filter(b=>b.friend&&(!b.aim||b.aim.pad===p.pad));
    g.hazards.length=0;
    g.target=target(g,yaw);
  }
  if(p.action==='sword'&&p.phase>=.205&&p.phase<=.77||dash&&g.perks.includes('wind')){
    for(const e of g.mobs){
      const range=dash?1.08:p.combo===3?3.07:2.84;
      if(e.hp<=0||(!e.awake&&e.guard)||p.targets.has(e)||D(e,p)>body(e)+range)continue;
      if(abs(center(e)-center(p))>(e.kind==='boss'?2.55:1.97))continue;
      if(!dash&&p.combo!==3&&cos(face(p,e)-p.yaw)<-.46&&D(e,p)>1.5)continue;
      p.targets.add(e);
      hit(g,e,dash?2:(p.combo===3?7:4)+(g.perks.includes('edge')?1:0),true);
    }
  }
  if(g.mode==='story'&&p.ground&&!g.beacon.lit&&p.pad>=g.cp&&!g.pads[p.pad].side&&p.z<=g.beacon.z+.9){
    g.beacon.lit=true;p.hp=p.max;p.ammo=6;p.inv=max(1,p.inv);
    trace(g,'checkpoint',g.beacon);
  }
}
function marker(g,kind,x,y,z,r,delay,span) {
  g.hazards.push({kind,x,y,z,r,delay,age:0,life:delay+span});
}
function warn(g,e) {
  const p=g.p,big=e.kind==='boss';
  e.age=e.phase=e.speed=0;e.action='windup';e.done=false;
  e.pattern=big?e.turn%3:e.kind==='crab'?1:e.kind==='shell'&&g.stage>1&&e.turn%2?2:0;
  e.turn++;
  e.wait=big?[.82,.87,1.02][e.pattern]:e.pattern===1?.57:e.pattern===2?.99:.69;
  e.aimX=p.x;e.aimY=center(p);e.aimZ=p.z;e.yaw=face(e,p);
  // At half health the endless king marks a delayed eruption with each volley.
  // It is safe to parry the projectiles first, then move clear of the marker.
  if(big&&e.pattern===0&&e.hp<=e.max*.5&&g.mode==='endless'){
    marker(g,'burst',p.x,g.pads[e.pad].y,p.z,1.95,e.wait+.59,.34);
  }
  if(e.pattern===2){
    const a=g.pads[e.pad];
    marker(g,'burst',p.x,a.y,p.z,big?2.6:1.83,e.wait,.32);
    if(big)marker(g,'ring',e.x,a.y,e.z,.52,e.wait,2.22);
  }
  trace(g,'warn',e);
}
function launch(g,e) {
  const big=e.kind==='boss',enraged=e.hp<=e.max*.5;
  e.age=e.phase=0;e.action='attack';
  e.duration=e.pattern===1?(big?.74:.39):.37;
  if(e.pattern===0){
    const n=big?(enraged?3:2):(g.stage>=2&&e.kind==='shell'?1:0);
    const at=point(e.x,center(e),e.z);
    const pitch=atan2(e.aimY-at.y,max(.05,hypot(e.aimX-e.x,e.aimZ-e.z)));
    for(let i=-n;i<=n;i++)shoot(g,at,e.yaw+i*(big?.21:.29),pitch,false,big,1);
  }
  if(e.pattern===1)e.speed=big?(enraged?17.8:15.1):9.2;
  trace(g,'enemy',e,{y:center(e)});
}
function foes(g,dt){
  const p=g.p;
  for(const e of g.mobs){
    if(e.hp<=0)continue;
    const big=e.kind==='boss',fly=e.kind==='ray',crab=e.kind==='crab',pad=g.pads[e.pad],d=D(e,p);
    e.flash=max(0,e.flash-dt*8);e.stun=max(0,e.stun-dt);
    if(fly){e.y=pad.y+1.82+.39*sin(g.time*2.44+e.z*.25);e.vy=.95*cos(g.time*2.44+e.z*.25)}
    if(!e.awake){
      if(e.guard?p.pad!==e.pad:d>15.7)continue;
      e.awake=true;
    }
    if(big&&!e.announced){trace(g,'boss',e);e.announced=true}
    if(g.mode==='story'&&d>22&&!e.guard)continue;
    e.age+=dt;
    let dx=0,dz=0;
    if(e.action==='idle'){
      e.cool-=dt;
      e.yaw=face(e,p);
      const desired=big?4.6:crab?1.97:fly?6.9:8.4;
      e.speed=e.stun?0:d>desired?(big?3.35:crab?3.48:fly?3.75:1.88):0;
      dx=-sin(e.yaw)*e.speed;dz=-cos(e.yaw)*e.speed;
      if(fly){dx+=cos(e.yaw)*e.flank*1.8;dz-=sin(e.yaw)*e.flank*1.8}
      if(e.cool<=0&&!e.stun&&d<(big?21:crab?4.05:13.75))warn(g,e);
    }else if(e.action==='windup'){
      e.phase=min(1,e.age/e.wait);
      if(e.phase===1)launch(g,e);
    }else{
      e.phase=min(1,e.age/e.duration);
      if(e.pattern===1){
        dx=-sin(e.yaw)*e.speed;dz=-cos(e.yaw)*e.speed;
        if(!e.done&&d<(big?2.63:1.4)&&abs(p.y-e.y)<(big?2.19:1.07)){
          e.done=true;
          if(!big&&p.action==='sword'&&p.phase<.43){
            trace(g,'parry',p);hit(g,e,4,true);
          }else hurt(g);
        }
      }
      if(e.phase===1){
        e.action='idle';e.age=e.speed=0;
        e.cool=big?(e.hp<e.max*.5?.49:.83):crab?.89:fly?1.38:1.68;
      }
    }
    const margin=body(e)*1.13;
    e.x=clamp(e.x+dx*dt,pad.x-pad.w*.5+margin,pad.x+pad.w*.5-margin);
    e.z=clamp(e.z+dz*dt,far(pad)+margin,near(pad)-margin);
    // The king's shell is solid, except during dashes and charge attacks.
    // Constrain contact to the arena so it can never push a player into water.
    if(big&&p.pad===e.pad&&p.action!=='dash'&&!(e.action==='attack'&&e.pattern===1)&&p.y>=e.y&&p.y<e.y+2.2){
      const dist=D(p,e),radius=2.42;
      if(dist<radius){
        const nx=dist>.001?(p.x-e.x)/dist:-sin(e.yaw);
        const nz=dist>.001?(p.z-e.z)/dist:-cos(e.yaw);
        const amount=min(radius-dist,18*dt);
        p.x=clamp(p.x+amount*nx,pad.x-pad.w*.5+.3,pad.x+pad.w*.5-.3);
        p.z=clamp(p.z+amount*nz,far(pad)+.3,near(pad)-.3);
      }
    }
    if(!fly&&!big&&e.action==='idle'&&d<1.76&&d>.01){
      const k=min(.075,1.76-d);
      e.x=clamp(e.x+(e.x-p.x)*k/d,pad.x-pad.w*.5+margin,pad.x+pad.w*.5-margin);
      e.z=clamp(e.z+(e.z-p.z)*k/d,far(pad)+margin,near(pad)-margin);
    }
  }
}
function projectiles(g,dt){
  const p=g.p;
  for(const b of g.balls){
    if(b.aim&&b.aim.hp>0){
      const a=b.aim,dist=hypot(a.x-b.x,center(a)-b.y,a.z-b.z);
      const v=31/max(.001,dist);
      b.vx=(a.x-b.x)*v;b.vy=(center(a)-b.y)*v;b.vz=(a.z-b.z)*v;
    }
    b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
    if(b.friend){
      for(const e of g.mobs)if(e.hp>0&&(!e.guard||e.awake)&&D(b,e)<body(e)+b.r&&abs(center(e)-b.y)<body(e)+b.r){
        b.life=0;hit(g,e,b.damage);break;
      }
    }else{
      const d=D(b,p),dy=abs(center(p)-b.y);
      if(d<2.7&&dy<1.5&&p.action==='sword'&&p.phase<.43){
        const e=g.target;
        if(!e||p.reflected){b.life=0;continue}
        p.reflected=true;b.life=1.12;b.damage=5;b.friend=true;b.aim=e;b.heavy=true;
        b.vx*=-1;b.vy*=-1;b.vz*=-1;p.ammo=min(6,p.ammo+1);
        trace(g,'parry',b);g.freeze=max(g.freeze,.045);
      }else if(d<.44+b.r&&dy<.77+b.r){b.life=0;hurt(g)}
    }
  }
  g.balls=g.balls.filter(b=>b.life>0&&b.y>-.66&&b.y<15);
  for(const h of g.hazards){
    h.age+=dt;
    if(h.age<h.delay)continue;
    if(!h.fired){h.fired=true;trace(g,'blast',h)}
    if(h.kind==='ring'){
      h.r+=10.2*dt;
      if(abs(D(h,p)-h.r)<.64&&p.y-h.y<.81)hurt(g);
    }else if(D(h,p)<h.r+.16&&p.y-h.y<1.62)hurt(g);
  }
  g.hazards=g.hazards.filter(h=>h.age<h.life);
  g.mobs=g.mobs.filter(e=>e.hp>0);
  if(g.target?.hp===0)g.target=null;
}
function advance(g,dt) {
  const p=g.p;
  for(const q of g.items){
    if(q.kind==='heal'&&p.hp===p.max)continue;
    const d=hypot(p.x-q.x,center(p)-q.y,p.z-q.z);
    if(d<1.12){
      q.used=true;
      if(q.kind==='heal'){p.hp=min(p.max,p.hp+2);trace(g,'heal',q)}
      else {
        const n=q.kind==='pearl'?5:1;g.crystals+=n;g.score+=15*n;
        if(n===5){p.ammo=6;p.inv=max(2.5,p.inv)}
        trace(g,'pickup',q,{n});
      }
    }else if(d<2.35){
      const f=dt*12;
      q.x+=(p.x-q.x)*f;q.y+=(center(p)-q.y)*f;q.z+=(p.z-q.z)*f;
    }
  }
  g.items=g.items.filter(q=>!q.used);
  if(g.mode==='endless'){
    if(!g.mobs.length){
      g.balls.length=g.hazards.length=0;g.inter+=dt;
      if(g.inter>2.05)wave(g);
    }else if(!g.boss&&g.wave>=4&&(g.tide-=dt)<0){
      marker(g,'burst',p.x,0,p.z,2.1,.96,.36);
      g.tide=max(2.55,4.6-g.wave*.16);
    }
  }else{
    // During the trial's second phase, the king repeatedly marks the player's
    // current position. There is enough lead time to dodge in any direction.
    if(g.mode==='boss'&&g.boss.hp>0&&g.boss.hp<g.boss.max*.65&&(g.tide-=dt)<=0){
      marker(g,'burst',p.x,0,p.z,2.24,1.15,.33);trace(g,'warn',p);
      g.tide=1.95;
    }
    if(g.mode==='story'&&g.stage===3&&!g.boss?.awake&&(g.tide-=dt)<0){
      if(p.pad>0&&p.ground&&!g.pads[p.pad].side){
        marker(g,'burst',p.x,p.y,p.z,2.14,1.26,.32);trace(g,'warn',p);
      }
      g.tide=3.48;
    }
    if(!g.gate.open&&!g.mobs.some(e=>e.guard)){
      g.gate.open=true;trace(g,'open',g.gate);
    }
    if(g.gate.open&&(g.mode==='boss'||D(p,g.gate)<2.25&&abs(p.y-g.gate.y)<2.9)){
      g.status='clear';g.score+=50*p.hp;trace(g,'clear',p);
    }
  }
  navigation(g);
}
export function press(g,k){
  if(Object.hasOwn(g.buffer,k))g.buffer[k]=k==='jump'?(g.p.action==='dash'?.21:.154):k==='dash'?.125:.187;
}
export function step(g,dt,input={}){
  if(g.status!=='play')return;
  let flags=0,bit=1;
  for(const k of ['jump','dash','sword','cannon']){
    if(input[k]){
      flags|=bit;if(!(g.keys&bit))press(g,k);
    }
    bit*=2;
  }
  g.keys=flags;g.time+=dt;
  if(g.freeze>0){g.freeze-=dt;return}
  if((g.chain-=dt)<=0)g.streak=0;
  player(g,dt,input);
  if(g.status==='play')foes(g,dt);
  if(g.status==='play')projectiles(g,dt);
  if(g.status==='play')advance(g,dt);
  for(const k in g.buffer)g.buffer[k]=max(0,g.buffer[k]-dt);
}

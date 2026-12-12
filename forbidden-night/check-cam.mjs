// Independent geometric checks. Test the production camera against palace
// footprints using Three's box/line intersections, separate from its boom math.
import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3,Box3,Ray} from './three.module.js';
import {Follow,axes} from './cam.js';
import {blocks as central,spawns} from './court.js';
const blocks=central.slice();
for(const s of [-1,1]){
  blocks.push({x:90.7*s,z:0,w:1,d:214,h:7},{x:0,z:105.7*s,w:184,d:1,h:7})
}

const {abs,hypot,min,max,sin,cos,PI,atan2}=Math,dt=1/60;
const angle=a=>atan2(sin(a),cos(a));
const V=(x,y,z)=>new Vector3(x,y,z),eye=new Vector3(),nearPoint=new Vector3(),hit=new Vector3(),r=new Ray();
const walls=blocks.map(b=>new Box3(V(b.x-b.w/2,-3,b.z-b.d/2),V(b.x+b.w/2,b.h,b.z+b.d/2)));
const stats={checked:0,cut:0,near:0,chest:0,clip:0,peakOrbit:0,peakWalk:0,peakPitch:0,first:{}};
function camera(p,aspect=2.17){
  return new Follow(new PerspectiveCamera(55,aspect,.08,450),p)
}
function inspect(f,p,label){
  const c=f.cam;
  assert(Number.isFinite(c.position.x+c.position.y+c.position.z+f.yaw+f.fade+c.fov));
  const problem=(name,i)=>{stats[name]++;if(!stats.first[name])
    stats.first[name]={label,i,x:p.x,z:p.z,y:p.y,c:c.position.toArray().map(x=>+x.toFixed(3)),a:+f.yaw.toFixed(3),fade:f.fade}};
  stats.checked++;
  const chest=eye.set(p.x,p.y+1.12,p.z),d=c.position.distanceTo(chest);
  r.origin.copy(chest);r.direction.copy(c.position).sub(chest).normalize();
  for(let i=0;i<walls.length;i++){
    const b=walls[i];
    if(p.x>b.max.x+7||p.x<b.min.x-7||p.z>b.max.z+7||p.z<b.min.z-7)continue;
    if(b.containsPoint(c.position))problem('cut',i);
    if(r.intersectBox(b,hit)&&hit.distanceTo(chest)<d)problem('chest',i);
    if(b.distanceToPoint(c.position)<.5){
      for(const x of [-1,0,1])for(const y of [-1,0,1]){
        nearPoint.set(x,y,-1).unproject(c);
        if(b.containsPoint(nearPoint))problem('near',i)
      }
    }
  }
  if(f.fade>.99){
    let top=eye.set(p.x,p.y+1.89,p.z).project(c).y;
    let foot=eye.set(p.x,p.y,p.z).project(c).y;
    if(top>1||foot< -1)problem('clip');
  }
}
for(let i=-720;i<=720;i++){
  const a=i*PI/180;
  const u=axes(0,-1,a),right=axes(1,0,a),d=axes(1,1,a);
  assert(abs(u.x+sin(a))+abs(u.z+cos(a))<1e-8);
  assert(abs(right.x*u.x+right.z*u.z)<1e-8);
  assert(abs(hypot(d.x,d.z)-1)<1e-8);
}
for(const aspect of [1.41,2.17,2.86]){
  const p={x:0,y:0,z:0,yaw:PI*.994},g={p,target:{x:.24,z:13,alive:true}},f=camera(p,aspect);
  for(let i=0;i<60;i++)f.update(g,dt);
  const c=f.cam,head=V(0,1.9,0).project(c),feet=V(0,0,0).project(c),height=(head.y-feet.y)/2;
  assert(height>.35&&height<.46&&head.x<0&&head.x>-.255);
  f.center(g);let total=0;
  for(let i=0;i<50;i++){
    const a=f.yaw;f.update(g,dt);total+=abs(f.yaw-a)
  }
  assert(total<.04&&total>.033,'Recenter took long route around the seam');
  const yaw=f.yaw;g.target.x=45;
  for(let i=0;i<45;i++)f.update(g,dt);
  assert(abs(f.yaw-yaw)<1e-5,'Without firing, moving opponents must not drag the camera.');
  for(let i=0;i<90;i++){
    const a=f.yaw;f.update(g,dt,{fire:true});assert(abs(f.yaw-a)<.056);
  }
  assert(abs(angle(f.yaw-atan2(-45,-13)))<.01);
  f.drag(1.12,0);
  for(let i=0;i<32;i++)f.update(g,dt,{fire:true});
  assert(abs(f.goal-f.yaw)<.001,'Firing should not block manual steering');
  g.target=null;g.zone={x:35,z:42,nx:-40,nz:0};f.center(g);
  for(let i=0;i<32;i++)f.update(g,dt);
  assert(abs(angle(f.yaw-PI/2))<.003);
  for(const point of spawns){
    const p={...point,y:0,yaw:0,gun:0},f=camera(p,aspect);
    const g={p,mode:1};
    for(let j=0;j<60;j++){f.update(g,dt);inspect(f,p,'spawn')}
    assert.equal(f.fade,1);
    const npc=V(p.x,1.6,p.z-1.65);
    g.target={x:npc.x,z:npc.z,alive:true};
    f.center(g);
    for(let j=0;j<120;j++){f.update(g,dt,{fire:true});inspect(f,p,'melee')}
    const me=V(p.x,1.65,p.z).project(f.cam);
    const other=npc.clone().project(f.cam);
    assert(me.x<other.x-.075&&me.y<other.y-.10, 'Close target obscured by avatar');
    assert(abs(other.y)<.72, 'Close target outside field of view');
    p.gun=1;g.target.z-=16;
    for(let j=0;j<120;j++){f.update(g,dt,{fire:true});inspect(f,p,'aim')}
    const distant=V(p.x,1.6,g.target.z).project(f.cam);
    assert(abs(distant.x)<.09&&abs(distant.y)<.27, 'Distant target outside focus');
    g.target=null;p.yaw=-PI/2;f.center(g);
    for(let j=0;j<60;j++)f.update(g,dt);
    assert(abs(f.yaw+PI/2)<.002,'No storm in vigil mode');
  }
  console.log('Aspect',aspect,'avatar height',Math.round(height*100)+'%');
}
// Place the actor on each edge, at all four corners, and at several distances
// from every footprint. These are camera probes, not gameplay completions.
for(const [i,b] of blocks.entries())for(const offset of [.44,1.24,3.15]){
  for(const [u,v] of [[1,0],[1,1],[0,-1],[-1,-1],[-1,0],[-1,1],[0,1],[1,-1]]){
    const p={x:b.x+(b.w/2+offset)*u,z:b.z+(b.d/2+offset)*v,y:0,yaw:PI,ground:true};
    if(abs(p.x)>89.56||abs(p.z)>104.56||blocks.some(a=>abs(a.x-p.x)<a.w*.5+.439&&abs(a.z-p.z)<a.d*.5+.439))continue;
    for(const pitch of [.089,.335,.775]){
      const f=camera(p,i%2?2.17:2.68);
      f.pitch=f.tilt=pitch;
      let prev=null;
      for(let j=0;j<=60;j++){
        f.yaw=f.goal=j*PI/30;
        f.update({p},1/30);inspect(f,p,'orbit');
        if(prev)stats.peakOrbit=max(stats.peakOrbit,prev.distanceTo(f.cam.position));
        prev=f.cam.position.clone()
      }
    }
  }
}

for(const b of blocks){
  for(const dir of [-1,1]){
    const p={x:b.x-b.w*.5-3,z:b.z+dir*(b.d/2+.62),y:0,yaw:dir===1?PI:0,ground:true,vx:6.65,speed:6.65};
    const f=camera(p);let prev=null,lens=null;
    for(let j=0;j< (b.w+6)/(6.65*dt);j++){
      p.x+=dt*6.65;
      if(abs(p.x)>89.56||abs(p.z)>104.56||blocks.some(a=>abs(a.x-p.x)<a.w*.5+.439&&abs(a.z-p.z)<a.d*.5+.439)){prev=null;continue}
      f.update({p},dt);
      if(prev){
        stats.peakWalk=max(prev.distanceTo(f.cam.position),stats.peakWalk);
        stats.peakPitch=max(stats.peakPitch,abs(lens-f.cam.rotation.x));
      }
      prev=f.cam.position.clone();lens=f.cam.rotation.x;
      inspect(f,p,'alongside')
    }
  }
}

// Jump and turn using the live simulation.
const {create,step}=await import('./survival.js');
let air=0;
for(const mode of [0,1])for(let spawn=0;spawn<4;spawn++){
  const g=create({seed:392,spawn,mode}),p=g.p,f=camera(p,2.24);
  for(let i=0;i<840&&g.status==='play';i++){
    const k={...axes(i<330?0:sin(i*.03),-1,f.yaw),jump:i%118===55,dash:i%103===40,fire:i>295};
    if(i>322&&i%6===0)f.drag(.088,sin(i/61)*.16);
    step(g,dt,k);g.events.length=0;f.update(g,dt,k);
    if(!p.ground)air++;
    inspect(f,p,'route')
  }
}
console.log('Total',JSON.stringify(stats),'air frames',air);
assert(air>90);
assert(stats.peakPitch<.12&&stats.peakWalk<.8&&stats.peakOrbit<1.38,'Abrupt camera transition');
assert.equal(stats.cut,0,'Camera inside obstacle');
assert.equal(stats.near,0,'Near clipping plane inside obstacle');
assert.equal(stats.chest,0,'Chest ray blocked by obstacle');
assert.equal(stats.clip,0,'Full-opacity player out of view');

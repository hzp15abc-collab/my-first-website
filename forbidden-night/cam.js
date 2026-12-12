// Follow camera, +Y up. Camera yaw and the thumb stick share the same basis.
import {blocks} from './court.js';
const bounds=blocks.slice(),ceilings=[];
for(const side of [-1,1]){
  bounds.push({x:90.7*side,z:0,w:1,d:214,h:7},{x:0,z:105.7*side,w:184,d:1,h:7});
}
for(const b of blocks){
  const [out,y]=({wall:[.5,2.91],hall:[1.34,3.98],pine:[2.4,3.53]})[b.kind]||[];
  if(out)ceilings.push({x:b.x,z:b.z,w:b.w*.5+out,d:b.d*.5+out,y});
  if(b.kind==='hall'){
    // The hanging tassel on the lowest lanterns extends beneath the eave.
    const k=Math.min(1.2,b.h/9.7),roof=b.h*(b.h>10.9?.485:.615);
    const height=Math.max(3.54,roof-1.77*k)-.85*k-.025;
    if(height<y)ceilings.push({x:b.x,z:b.z,w:b.w*.5-2,d:b.d*.5+.82,y:height})
  }
}
for(const z of [-67,-5,63])for(const x of [-63.5,0,63.5])
  ceilings.push({x,z,w:7,d:2.75,y:4.46});
const {min,max,abs,hypot,sin,cos,atan,atan2,tan,exp,PI}=Math;
const clamp=(x,a,b)=>max(a,min(x,b));
const wrap=x=>atan2(sin(x),cos(x));
const damp=(a,b,k,dt)=>a+(b-a)*(1-exp(-dt*k));
export function axes(x,z,yaw){
  const m=max(1,hypot(x,z)),s=sin(yaw),c=cos(yaw);
  return {x:(x*c+z*s)/m,z:(z*c-x*s)/m,yaw}
}

// Trace the whole boom, not just the camera endpoint. At each distance u the
// safety envelope has half width guard + slope*u. The centre trace is solid.
// Wider cones give advance warning while orbiting past the edge of a building.
function armLimit(p,x,z,h,range,guard,origin=p){
  let limit=range;
  for(const b of bounds){
    let dx=p.x-b.x,dz=p.z-b.z;
    const hw=b.w*.5,hd=b.d*.5,dy=b.h-1.12;
    if(abs(dx)>hw+range+2||abs(dz)>hd+range+2)continue;
    if(b.h<1.73){
      // Low cover: the lens may travel over it as long as the torso remains visible.
      continue;
    }
    // Never predict a viewpoint inside the wall that stops the player.
    if(origin!==p&&abs(dx)<hw+.44&&abs(dz)<hd+.44){
      if(abs(origin.x-b.x)>=hw+.439)dx=Math.sign(origin.x-b.x)*(hw+.44);
      else dz=Math.sign(origin.z-b.z)*(hd+.44)
    }
    for(let k=0;k<=14;k++){
      const slope=k*.026,fx=hw+guard,fz=hd+guard;
      let enter=0,end=range;
      for(let i=0;i<4;i++){
        const delta=i===0?dx-fx:i===1?-dx-fx:i===2?dz-fz:-dz-fz;
        const speed=slope+(i===0?-x:i===1?x:i===2?-z:z);
        if(speed>0)enter=max(enter,delta/speed);
        else if(delta>0){end=-1;break}
        else if(speed<0)end=min(end,delta/speed);
      }
      if(enter>end||h*enter>dy+guard+enter*slope)continue;
      limit=min(limit,enter+(range-enter)*k/15);
      if(limit<=range*(k+1)/15)break;
    }
  }
  return max(.015,limit-.012)
}

// Anticipate balustrades and the urns using the distance from the player's
// feet to their footprint. Pitch up continuously rather than snap into them.
function lowCover(p,ux,uz,range){
  let slope=0;
  for(const b of blocks){
    const post=b.kind==='rail'||b.kind==='canal';
    const dy=b.h+(post?.16:0)-p.y-1.12;if(dy<-.2||b.h>=1.73)continue;
    const dx=b.x-p.x,dz=b.z-p.z;
    const mx=max(0,abs(dx)-b.w*.5),mz=max(0,abs(dz)-b.d*.5);
    if(max(mx,mz)>range+.6)continue;
    const d=max(.4,hypot(mx,mz));
    // The separating normal points from the actor toward the closest face.
    const dot=(Math.sign(dx)*mx*ux+Math.sign(dz)*mz*uz)/d;
    const lift=max(0,(dy+.08)/d,(dy+.29)/max(1.8,range));
    slope=max(slope,lift*clamp(dot+.32,0,1)*clamp((range+.55-d)*2,0,1))
  }
  return slope
}
export class Follow{
  constructor(camera,p){
    this.cam=camera;this.goal=this.yaw=p.yaw||0;this.pitch=this.tilt=.215;
    this.jolt=this.manual=0;this.fade=1;this.dist=4.29;this.ratio=1;
    this.y=p.y||0;this.lagX=this.lagZ=0;this.aim=this.crest=this.melee=0;this.ceiling=7;
  }
  drag(dx,dy){
    this.goal-=dx;this.pitch=clamp(this.pitch+dy,.089,.775);this.manual=1.32
  }
  center(g){
    const p=g.p,q=g.target?.alive!==false&&g.target?g.target:g.mode===1?null:g.zone;
    const x=q?.nx??q?.x,z=q?.nz??q?.z;
    const to=hypot(x-p.x,z-p.z)>.45?atan2(p.x-x,p.z-z):p.yaw;
    this.goal=this.yaw+wrap(to-this.yaw);this.pitch=.215;this.manual=.39
  }
  update(g,dt,keys={}){
    const p=g.p,c=this.cam,q=g.target;
    const fired=keys.fire&&q&&q.alive!==false;
    this.manual=max(0,this.manual-dt);
    const distance=fired?hypot(p.x-q.x,p.z-q.z):Infinity;
    const melee=p.gun===0&&fired?clamp((7-distance)/3,0,1):0;
    this.melee=damp(this.melee,melee,6,dt);
    if(fired&&!this.manual){
      // Slightly offset the duel to the right, so a foe at arm’s length
      // can still be seen over the shoulder. Never whip round on contact.
      if(distance>.52){
        const bias=this.melee*atan2(.51,max(distance,1.42));
        const error=wrap(atan2(p.x-q.x,p.z-q.z)+bias-this.goal);
        const cap=3.1*dt*clamp(distance*1.2,.42,1);
        this.goal+=clamp(error*(1-exp(-7.9*dt)),-cap,cap)
      }
    }
    this.yaw+=clamp(wrap(this.goal-this.yaw)*(1-exp(-dt*17.8)),-8.1*dt,8.1*dt);
    this.aim=damp(this.aim,fired&&p.gun===1?1:0,7,dt);
    this.tilt=damp(this.tilt,this.pitch+this.aim*.026+this.melee*.187,12,dt);
    this.jolt=clamp(this.jolt-dt*.88,0,.104);
    this.y=damp(this.y,p.y,10,dt);
    const v=clamp((p.speed||0)/10,0,1),dash=clamp(p.dash||0,0,1);
    this.dist=damp(this.dist,4.29+v*.16+dash*.38+.23*this.melee-.36*this.aim,7,dt);
    this.lagX=damp(this.lagX,clamp((p.vx||0)*-.021,-.24,.24),9,dt);
    this.lagZ=damp(this.lagZ,clamp((p.vz||0)*-.021,-.24,.24),9,dt);
    const yaw=this.yaw,s=sin(yaw),a=cos(yaw),pitch=this.tilt;
    const back=this.dist*cos(pitch),side=.74+.144*this.aim+.21*this.melee;
    const dx=s*back+a*side+this.lagX,dz=a*back-s*side+this.lagZ;
    const radius=hypot(dx,dz),ux=dx/radius,uz=dz/radius;
    const dy=this.dist*sin(pitch)+clamp(this.y-p.y,-.78,.78)*.78;
    // Shorten the horizontal projection as the boom goes up and over a plinth.
    // A high facade stays solid through a jump even when the player's chest
    // briefly rises above the lower edge. This avoids a hard snap on landing.
    this.crest=max(lowCover(p,ux,uz,radius),damp(this.crest,0,5,dt));
    const rise=max(.038,dy/radius,this.crest);
    const range=min(radius,hypot(radius,dy)/hypot(1,rise));
    const tanFov=tan(c.fov*PI/360);
    const guard=clamp(.121+c.near*tanFov*hypot(c.aspect,1),.236,.30);
    let limit=armLimit(p,ux,uz,rise,range,guard);
    // Probe the approaching edge before a lateral sprint rounds a corner.
    if(v>.15){
      const vx=p.vx||0,vz=p.vz||0;
      for(let i=1;i<10;i++){
        const ahead={x:p.x+vx*.01667*i,z:p.z+vz*.01667*i,y:p.y};
        const cap=armLimit(ahead,ux,uz,rise,range,guard,p);
        limit=min(limit,max(cap+range*i/10,range*(this.ratio-9*dt)));
        if(limit<=range*(i+1)/10)break
      }
    }
    this.ratio=min(limit/range,damp(this.ratio,1,6.3,dt));
    const d=this.ratio*range,elev=d*rise;
    this.fade=clamp((hypot(elev,d)-1.35)/2.01,0,1);
    // Ease toward eye height in narrow passages while keeping free look.
    const eye=(1-this.fade)*.46;
    // The stone footprint is narrower than a roof. Keep the lens below
    // eaves and timber lintels while looking down or crossing a threshold.
    const x=p.x+d*ux,z=p.z+d*uz;
    let cap=7;
    for(const b of ceilings){
      const r=max(abs(b.x-x)-b.w,abs(b.z-z)-b.d,0);
      if(r<3.8)cap=min(cap,b.y-guard+max(0,r-guard)*1.1)
    }
    this.ceiling=min(cap,damp(this.ceiling,7,5,dt));
    c.position.set(x,min(p.y+1.12+elev+eye,this.ceiling),z);
    const open=clamp((d-1.04)/max(1,range-1.04),0,1);
    const drift=atan2(c.position.y-p.y-1.12-eye,max(.01,d*back/radius))-pitch;
    const targetPitch=pitch-.122+(drift*.73)*open+this.melee*.095;
    const shake=this.jolt*.16*sin((g.time||0)*179);
    const desired=clamp(55+(2.14-c.aspect)*3.5,54,58)+dash*4+v*1.9+(1-open)*6-this.aim*2.5+this.melee*4;
    c.fov=damp(c.fov,desired,8.2,dt);
    // Allow vertical eye motion while keeping the feet in frame during a jump.
    const h=c.position.y-p.y,depth=d*(s*ux+a*uz),vf=tan(c.fov*PI/360);
    const lower=atan2(h,depth)-atan(vf*.83);
    const upper=atan2(h-1.93,depth)+atan(vf*.70);
    const limited=clamp(targetPitch,lower,max(lower,upper));
    const down=targetPitch+(limited-targetPitch)*this.fade;
    c.rotation.set(-down+shake,yaw+shake*.62,0,'YXZ');
    c.updateProjectionMatrix();c.updateMatrixWorld()
  }
}

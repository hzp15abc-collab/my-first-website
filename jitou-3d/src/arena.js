// The original clock, attacks, damage and AI timing remain authoritative.
// In the plaza, a fresh line between the two people supplies their range;
// world positions and the trajectory of each projectile remain independent.
import './core.js';
const {hypot,atan2,min,max,cos,sin,PI,exp}=Math;
const clamp=(n,lo,hi)=>max(lo,min(hi,n));
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const shortest=(a,b)=>atan2(sin(b-a),cos(b-a));
function onSegment(p,q,point){
 const dx=q.x-p.x,dz=q.z-p.z;
 const u=clamp(((point.x-p.x)*dx+(point.z-p.z)*dz)/(dx*dx+dz*dz||1),0,1);
 return hypot(point.x-p.x-u*dx,point.z-p.z-u*dz)
}
const blocked=(p,q,list,pad=0)=>list.some(o=>onSegment(p,q,o)<o.r+pad-1e-5);
function slide(p,obstacles){
 for(const o of obstacles){
   const d=dist(p,o),r=o.r+.31;if(d<r){
     const k=r/(d||1);
     p.x=o.x+(d?(p.x-o.x)*k:r);p.z=o.z+(p.z-o.z)*k;
   }
 }
 p.x=clamp(p.x,-7,7);p.z=clamp(p.z,-6,6);
}
function navMesh(list){
 const nodes=[];
 for(const o of list)for(let i=0;i<14;i++){
   const a=i*PI/7,p={x:o.x+(o.r+.42)*cos(a),z:o.z+(o.r+.42)*sin(a)};
   if(Math.abs(p.x)<6.94&&Math.abs(p.z)<5.94&&!blocked(p,p,list,.31))nodes.push(p);
 }
 const graph=nodes.map(p=>nodes.map(q=>blocked(p,q,list,.31)?Infinity:dist(p,q)));
 // All pairs shortest paths on the small ring graph; runtime only needs
 // visibility at the two moving endpoints, not a grid scan on every frame.
 for(let k=0;k<nodes.length;k++)for(let i=0;i<nodes.length;i++)for(let j=0;j<nodes.length;j++)
    graph[i][j]=min(graph[i][j],graph[i][k]+graph[k][j]);
 return (p,target)=>{
    let cost=Infinity,waypoint=target;
    const end=nodes.map(q=>blocked(q,target,list,.305)?Infinity:dist(q,target));
    for(let i=0;i<nodes.length;i++){
      if(blocked(p,nodes[i],list,.305)||dist(p,nodes[i])<.08)continue;
      const first=dist(p,nodes[i]);
      for(let j=0;j<nodes.length;j++){
        const alt=first+graph[i][j]+end[j];
        if(alt<cost){cost=alt;waypoint=nodes[i]}
      }
    }
    return waypoint
 }
}
function newArena(obstacles){
 const s={positions:[{x:0,z:2.1},{x:0,z:-2.1}],obstacles,yaw:0,cameraYaw:0,free:false,dragging:false,linger:0,
   route:navMesh(obstacles),dist:4.2,dx:0,dz:-1};
 s.pan=delta=>{s.cameraYaw+=delta;s.linger=1.3};
 s.lock=()=>{s.free=false;s.linger=0;s.dragging=false};
 return s;
}
export class Duel extends window.KofEngine{
 setArena(objects){this.arena=objects?newArena(objects):null}
 _beginRound(first){
   if(this.arena){
     Object.assign(this.arena,{positions:[{x:0,z:2.1},{x:0,z:-2.1}],yaw:0,cameraYaw:0,dist:4.2,dx:0,dz:-1,linger:0,dragging:false,path:null,pathTime:0});
   }
   super._beginRound(first);
   if(this.arena)this._axis();
 }
 _axis(){
   const s=this.arena,[a,b]=s.positions,d=dist(a,b);
   s.dist=d;
   if(d>.001){s.dx=(b.x-a.x)/d;s.dz=(b.z-a.z)/d;s.yaw=atan2(s.dx,-s.dz)}
   this.fighters[0].x=480-50*d;this.fighters[1].x=480+50*d;
   for(const p of this.projectiles)if(p.world){
     const [x,z]=this._local(p.world);p.x=480+100*x;p.depth=z;
   }
 }
 _local(p){
   const {positions:[a],dx,dz,dist:d}=this.arena;
   return [(p.x-a.x)*dx+(p.z-a.z)*dz-d*.5,(p.z-a.z)*dx-(p.x-a.x)*dz]
 }
 update(dt,input={}){
   const s=this.arena;if(!s)return super.update(dt,input);
   s.linger=max(0,s.linger-dt);
   if(!s.dragging&&!s.free&&!s.linger)s.cameraYaw+=shortest(s.cameraYaw,s.yaw)*(1-exp(-dt*12));
   const forward=Number(!!input.forward)-Number(!!input.back),
     side=Number(!!input.right)-Number(!!input.left),
     length=max(1,hypot(forward,side));
   const yaw=s.free||s.dragging||s.linger?s.cameraYaw:s.yaw;
   const x=(forward*sin(yaw)+side*cos(yaw))/length,z=(-forward*cos(yaw)+side*sin(yaw))/length;
   const front=s.dx*x+s.dz*z;
   s.intent={x,z};
   super.update(dt,{...input,left:front<-.15,right:front>.15,guard:input.guard||front<-.65});
   // The original engine returns early on the first super prelude tick.
   if(this.superScene?.phase==="prelude")this._separateBodies();
 }
 _decideCPU(dt){
   const plan=super._decideCPU(dt),s=this.arena;
   if(!s)return plan;
   const [p,c]=s.positions;
   s.cpuVector=null;
   if(blocked(c,p,s.obstacles,.303)){
     if(!s.path||s.pathTime<this.elapsed||dist(s.path,c)<.12||blocked(c,s.path,s.obstacles,.3)){
       s.path=s.route(c,p);s.pathTime=this.elapsed+.32;
     }
     const d=dist(c,s.path)||1;
     s.cpuVector={x:(s.path.x-c.x)/d,z:(s.path.z-c.z)/d};
     return {left:true}
   }
   s.path=null;
   if(s.dist>5&&!plan.special&&!plan.super&&!plan.charge)return {left:true};
   // A sidestep changes the approach angle without accelerating the AI clock.
   if(plan.left&&!plan.jump&&s.dist>1.85&&s.dist<4.8){
     const lateral=.32*sin(this.elapsed*1.75+this.round);
     s.cpuVector={x:-s.dx+lateral*s.dz,z:-s.dz-lateral*s.dx};
   }
   return plan
 }
 _stepFighter(f,dt){
   const s=this.arena;
   if(!s)return super._stepFighter(f,dt);
   const old=f.x;
   super._stepFighter(f,dt);
   // Resolve planar displacement once. The core has already resolved jump
   // height, stun, attack motion, recovery and the current input buffer.
   f.x=old;
   const p=s.positions[f.index],startX=p.x,startZ=p.z;
   let v=f.index===0?s.intent:s.cpuVector;
   // Commit to the original world-space dodge direction even after finger-up.
   if(f.state==='dodge'){
     if(!f.rollVector){
       f.rollVector=v&&hypot(v.x,v.z)>.01?{...v}:{x:s.dx*f._dodgeDirection,z:s.dz*f._dodgeDirection};
     }
     v=f.rollVector
   }else f.rollVector=null;
   let x=s.dx*f.vx/100,z=s.dz*f.vx/100;
   if(v&&!f.attack&&f.stun<=0&&!f.crouching&&['walk','idle','jump','dodge'].includes(f.state)){
     const n=hypot(v.x,v.z);
     if(n>.01){
       let rate=f.speed*.01;
       if(f.state==='dodge')rate=absSpeed(f.vx);
       else if(f.state==='jump')rate*=.82;
       else if(f.input.guard)rate*=.74;
       else if(f.index===0)rate*=1.15;
       x=v.x/n*rate;z=v.z/n*rate;
       if(f.state==='idle')this._setState(f,'walk');
     }
   }
   p.x+=dt*x;p.z+=dt*z;slide(p,s.obstacles);
   const dx=(p.x-startX)/dt,dz=(p.z-startZ)/dt,sign=f.index?-1:1;
   f.arenaForward=sign*(dx*s.dx+dz*s.dz);
   f.arenaSide=sign*(dz*s.dx-dx*s.dz);
 }
 _separateBodies(){
   const s=this.arena;if(!s)return super._separateBodies();
   const [a,b]=s.positions;
   const r=.005*(this.fighters[0].width+this.fighters[1].width);
   for(let i=0;i<6;i++){
     const d=dist(a,b);if(d>=r-1e-5)break;
     const dx=d>.0001?(b.x-a.x)/d:s.dx,dz=d>.0001?(b.z-a.z)/d:s.dz;
     const h=(r-d)*.5;
     a.x-=dx*h;a.z-=dz*h;b.x+=dx*h;b.z+=dz*h;
     slide(a,s.obstacles);slide(b,s.obstacles);
   }
   this._axis();
 }
 _processAttack(f){
   if(this.arena&&f.attack&&f.attack.activeEnd>=0&&blocked(...this.arena.positions,this.arena.obstacles,-.18)){
     // Let the core release a ranged component even when the strike is blocked.
     const a=f.attack,end=a.activeEnd;
     a.activeEnd=-1;
     try{super._processAttack(f)}finally{a.activeEnd=end}
     return
   }
   super._processAttack(f)
 }
 _spawnProjectile(f,attack){
   super._spawnProjectile(f,attack);
   const s=this.arena;if(!s)return;
   const p=this.projectiles.at(-1),a=s.positions[f.index],delta=(p.x-f.x)*.01;
   p.world={x:a.x+s.dx*delta,z:a.z+s.dz*delta,vx:s.dx*p.vx*.01,vz:s.dz*p.vx*.01};
   if(p.y>335&&blocked(a,p.world,s.obstacles,-.16))p.life=0;
 }
 _updateProjectiles(dt){
   if(!this.arena)return super._updateProjectiles(dt);
   const s=this.arena;
   for(const p of this.projectiles){
     const w=p.world;w.x+=dt*w.vx;w.z+=dt*w.vz;
     if(p.gravity)p.vy+=p.gravity*dt;
     p.t+=dt;p.life-=dt;p.y+=(p.vy||0)*dt;
     const [x,z]=this._local(w);p.x=480+100*x;p.depth=z;
     if(p.life<=0||Math.abs(w.x)>8.5||Math.abs(w.z)>7.5||
       (p.y>345&&blocked(w,w,s.obstacles,-.16))){p.life=0;continue}
     const a=this.fighters[p.owner],b=this.fighters[1-p.owner];
     const top=b.y-(b.crouching?b.crouchHeight:b.height),bottom=b.y-6;
     if(b.hp<=0||b.invuln>0||100*dist(w,s.positions[b.index])>=p.size+.45*b.width||p.y+p.radiusY<=top||p.y-p.radiusY>=bottom)continue;
     const hit={...p,key:p.super?'super':'special',x:b.x-14*p.facing,y:clamp(p.y,top+12,bottom-10),unblockable:false};
     if(this._applyHit(a,b,hit)){p.life=0;p.sourceAttack.connected=true}
   }
   for(let i=0;i<this.projectiles.length;i++){
     const a=this.projectiles[i];if(a.life<=0)continue;
     for(const b of this.projectiles.slice(i+1)){
       if(a.owner===b.owner||b.life<=0||dist(a.world,b.world)*100>=.8*(a.size+b.size)||Math.abs(a.y-b.y)>=a.radiusY+b.radiusY)continue;
       if(a.super&&!b.super&&!a.pierced){b.life=0;a.pierced=true}
       else if(b.super&&!a.super&&!b.pierced){a.life=0;b.pierced=true}
       else a.life=b.life=0;
       this._emit({type:'clash',who:-1,x:(a.x+b.x)/2,y:(a.y+b.y)/2,color:'#fff0bb'});
       if(a.life<=0)break
     }
   }
   this.projectiles=this.projectiles.filter(p=>p.life>0)
 }
 _updateIntermission(dt){
    if(!this.arena||this.phase!=='ko')return super._updateIntermission(dt);
    const old=this.fighters;
    super._updateIntermission(dt);
    if(this.fighters!==old)return;
    const s=this.arena;
    for(const f of old){
       const p=s.positions[f.index];
       p.x+=s.dx*f.vx*dt*.01;p.z+=s.dz*f.vx*dt*.01;
       slide(p,s.obstacles)
    }
    this._axis()
 }
}
function absSpeed(v){return Math.abs(v)*.01}

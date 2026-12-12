// A single persistent scene. Replaying changes simulation state, never rebuilds the city.
import * as T from './three.module.js';
import {skyline} from './skyline.js';
import {streets} from './streets.js';
import {dusk} from './sky.js';
import {pilot} from './pilot.js';
import {Follow} from './camera.js';
import {blocks} from './city.js';
const {min,max,sin,cos,hypot,abs,atan2,PI,random}=Math,TAU=PI*2;
const clamp=v=>max(0,min(1,v)),mix=(a,b,t)=>a+(b-a)*t;
const ground=z=>abs(z)<16?-.44:0;
function base(a=1){return new T.MeshBasicMaterial({opacity:a,transparent:a<1,side:T.DoubleSide,depthWrite:a===1})}
function flightWing(){
 const wing=new T.Group(),geo=new T.BufferGeometry(),v=[],c=[];
 const tri=(a,b,d,n)=>{
   v.push(...a,...b,...d);const col=new T.Color(n).toArray();c.push(...col,...col,...col)
 };
 for(const s of [-1,1]){
   const a=[0,3,-.92],b=[s*2.6,2.1,.48],d=[s*1.42,2.59,.24],e=[0,2.85,.47];
   tri(a,b,d,0xff651a);tri(a,d,e,0xffc530);tri(a,[0,2.8,-.51],b,0x222844);
   tri([s*.32,2.9,-.75],[s*1.96,2.37,.14],[s*1.56,2.54,.1],0xf7fbff);
   for(const u of [d,b])tri([.23*s,1.16,0],[.26*s,1.16,.02],u,0x0c153a);
   tri([0,2.87,.41],d,[s*.51,2.44,.81],0x1df3f6)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
 const mat=base();mat.vertexColors=true;
 wing.add(new T.Mesh(geo,mat));return wing
}
function cylinder(scene,lite){
 const mesh=new T.Mesh(new T.CylinderGeometry(1,1,1,128,1,true),
   lite?new T.MeshBasicMaterial({transparent:true,opacity:.24,color:0xf33589,depthWrite:false,side:T.DoubleSide})
   :new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{clock:{value:0},radius:{value:0}},
   vertexShader:`varying vec2 uv0; void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 uv0; uniform float clock; uniform float radius;
   void main(){
     vec2 at=vec2(uv0.x*radius*3.14159,uv0.y*10.-clock*.75);
     vec2 cell=abs(fract(vec2(at.x+at.y,at.x-at.y))-.5);
     float net=smoothstep(.463,.5,max(cell.x,cell.y));
     float stripe=smoothstep(.88,1.,fract(2.*at.y-clock*.34));
     gl_FragColor=vec4(1.,.061+.08*net,.31+.18*stripe,(.21+.27*net+.22*stripe)*(1.-smoothstep(.15,.94,uv0.y)));
     #include <colorspace_fragment>
   }`}));
 mesh.renderOrder=6;scene.add(mesh);
 return (z,t)=>{
   mesh.visible=!!z&&z.r<124;
   if(!mesh.visible)return;
   mesh.position.set(z.x,9.4,z.z);mesh.scale.set(z.r,20,z.r);
   if(!lite){mesh.material.uniforms.radius.value=z.r;mesh.material.uniforms.clock.value=t}
 }
}
export function world(camera,lite=false){
 const scene=new T.Scene(),sky=dusk(scene),harbour=skyline(true),town=streets(),zone=cylinder(scene,lite);
 const pilots=Array.from({length:16},(_,i)=>pilot(i));
 scene.add(harbour.root,town.root,...pilots.map(x=>x.root));
 const wing=flightWing(),tip=new T.Vector3();scene.add(wing);
 const temp=new T.Object3D(),color=new T.Color(),groups=[];
 function batch(geo,mat,limit,order=0){
   const mesh=new T.InstancedMesh(geo,mat,limit);
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0;mesh.frustumCulled=false;mesh.renderOrder=order;
   groups.push(mesh);scene.add(mesh);
   return (tint,x,y,z,sx,sy=sx,sz=sx,yaw=0,tilt=0,roll=0)=>{
     if(mesh.count>=limit)return;
     temp.position.set(x,y,z);temp.scale.set(sx,sy,sz);temp.rotation.set(tilt,yaw,roll,'YXZ');temp.updateMatrix();
     mesh.setMatrixAt(mesh.count,temp.matrix);mesh.setColorAt(mesh.count++,color.set(tint))
   }
 }
 const lam=new T.MeshPhongMaterial({shininess:20,specular:0x858285,flatShading:true});
 const block=batch(new T.BoxGeometry(),lam,156);
 const enamel=batch(new T.BoxGeometry(),base(),210);
 const trail=batch(new T.BoxGeometry(),base(.42),98,2);
 const line=batch(new T.BoxGeometry(),base(.64),158,2);
 const shadow=batch(new T.CircleGeometry(1,16).rotateX(-PI/2),base(.26),50,1);
 const ring=batch(new T.RingGeometry(.939,1,36).rotateX(-PI/2),base(.85),64,3);
 const orb=batch(new T.IcosahedronGeometry(1,0),base(),90);
 const crystal=batch(new T.OctahedronGeometry(1),base(),266);
 const halo=batch(new T.OctahedronGeometry(1),base(.16),128,4);
 const mats=new Map();pilots[0].root.traverse(o=>{
   if(o.isMesh&&!mats.has(o.material)){const m=o.material;mats.set(m,{opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite})}
 });
 function fadePlayer(v){
   pilots[0].root.visible=v>.04;
   for(const [m,orig] of mats){
     const alpha=v<.97||orig.transparent;
     if(m.transparent!==alpha){m.needsUpdate=true;m.transparent=alpha}
     m.depthWrite=v<.97?false:orig.depthWrite;m.opacity=orig.opacity*v
   }
 }
 const sparks=[],waves=[];
 const glidePosition=new T.Vector3(),glideRotation=new T.Quaternion();
 let follow,flare=0,landingFov=55;
 function fx(e,g){
   const {type,x,y,z,actor,victim}=e;
   if(hypot(x-g.p.x,z-g.p.z)>68)return;
   let col=0x41f7fa,n=0,k=1,rad=0;
   if(type==='jump'||type==='land'){rad=1;n=5}
   if(type==='heal'||type==='pickup'){col=type==='heal'?0x40ffc1:0xffed46;n=10;rad=.96}
   if(type==='dash'){rad=.96;n=9}
   if(type==='shot'&&actor===0){follow.jolt=max(follow.jolt,e.gun?.069:.018)}
   if(type==='hit'){
     col=victim===0?0xf74457:0xffe23b;n=7;
     if(victim===0)follow.jolt=.09
   }
   if(type==='kill'){rad=1.94;n=32;k=1.64;col=0xff8733}
   if(type==='blast'){rad=4.4;n=31;k=2.4;col=0xff8f2a}
   if(type==='win')flare=.55;
   if(rad)waves.push({x,y:ground(z)+.135,z,age:0,col,rad});
   for(let j=0;j<n;j++){
     const a=random()*TAU,d=(1+random()*5)*k;
     sparks.push({x,z,y:y+random()*.6,dx:sin(a)*d,dy:(random()*5+.1)*k,dz:cos(a)*d,col:j%4?col:0xfffbe7,life:.15+random()*.39})
   }
 }
 function reset(g){
   follow=new Follow(camera,g.p);sparks.length=waves.length=0;flare=0;camera.fov=landingFov=55
 }
 function draw(g,t,dt,keys,mode,fly=1){
   const p=g.p,menu=mode==='title',drop=mode==='drop',won=mode==='win';
   for(const b of groups)b.count=0;
   const hero=pilots[0];
   let pos=p,fade=1;
   if(menu||won){
     const yaw=-.4+.15*sin(t*.74);
     pos={...p,x:-camera.aspect*.55,z:-18.85,y:0,showcase:menu,win:won,yaw,water:false,ground:true,speed:0,vx:0,vz:0,vy:0,flash:0,fire:0,dash:0,gun:0};
     camera.position.set(.09*sin(t*.62),.81+.025*cos(t*.9),-21.65);
     camera.lookAt(0,1.015,-18.85);camera.fov=49
   }else if(drop){
     const a=1-fly,dir=p.z>0?1:-1;
     const off=4.4*a,alt=19*a;
     pos={...p,x:p.x+off,z:p.z+dir*4*a,y:alt,drop:true};
     camera.position.set(p.x+off*1.4,pos.y+3.03+9*a,p.z+dir*(4.74+8.5*a));
     camera.lookAt(pos.x,pos.y+1-a*4,p.z-dir*2.4);camera.fov=56+9*a;
     if(fly>.76){
       // Keep both shots relative to the moving body as the canopy folds.
       glidePosition.copy(camera.position);glideRotation.copy(camera.quaternion);
       camera.fov=landingFov;follow.update(g,dt);landingFov=camera.fov;
       camera.position.x+=off;camera.position.y+=alt;camera.position.z+=dir*4*a;
       const k=a/.24,ease=k*k*(3-2*k);
       camera.position.lerp(glidePosition,ease);camera.quaternion.slerp(glideRotation,ease);
       camera.fov=mix(landingFov,56+9*a,ease)
     }
   }else{
     follow.update(g,dt,keys);fade=follow.fade??1;
   }
   camera.updateProjectionMatrix();camera.updateMatrixWorld();
   sky(camera,t);harbour.update(t,dt,camera,menu||won);town.update(t,dt,camera,pos);
   zone(menu||won?null:g.zone,t);
   hero.root.position.set(pos.x,pos.y,pos.z);hero.root.rotation.y=pos.yaw;
   hero.update(pos,t,dt);fadePlayer(fade);
   wing.visible=drop;if(drop){
     wing.position.copy(hero.root.position);wing.rotation.set(0,pos.yaw,.11*sin(t*3));
     wing.scale.setScalar(clamp((1-fly)*12))
   }
   const foot=(a,r)=>{
     const surface=a.ground&&a.y>.06?a.y:ground(a.z);
     shadow(0x100f35,a.x,surface+.047,a.z,r,r,r*.72);shadow(0x080a29,a.x,surface+.049,a.z,r*.65,r,r*.49);
     if(a.water&&a.speed>.7&&!a.drop){
       const yaw=atan2(-a.vx,-a.vz);
       for(const j of [-1,1]){
         const q=yaw+j*.23;
         line(0x76fdf7,a.x+sin(q)*1.8,-.366,a.z+cos(q)*1.8,.085,.04,3.64,q)
       }
     }
     if(a.dash>.05){
       for(const j of [-1,0,1]){
         const d=a.dash;
         trail(0x79ffff,a.x-a.dashX*1.85,a.y+.88+.22*j,a.z-a.dashZ*1.85,.11*d,.105*d,4,atan2(a.dashX,a.dashZ))
       }
     }
     if(a.fire>.07){
       const q=a.yaw;tip.set(a.x+cos(q)*.38-sin(q),a.y+1.08,a.z-sin(q)*.38-cos(q));if(!a.id&&hero.tip)hero.tip.getWorldPosition(tip);
       const r=a.fire*(a.gun?.52:.25);
       crystal(0xfffcad,tip.x,tip.y,tip.z,r,r,r*1.68,q);halo(0xffc635,tip.x,tip.y,tip.z,1.9*r)
     }
   };
   foot(pos,.69);
   for(let i=1;i<16;i++){
     const v=pilots[i],a=g.actors[i],r=hypot(p.x-a.x,p.z-a.z);
     v.root.visible=!menu&&!won&&a.alive&&r<73;
     if(!v.root.visible)continue;
     v.root.position.set(a.x,a.y,a.z);v.root.rotation.y=a.yaw;v.update(a,t,dt);
     foot(a,.61);
     if(a===g.target)ring(0xff5028,a.x,ground(a.z)+.102,a.z,.91);
   }
   if(!menu&&!won){
     for(const q of g.items){
       const {x,z,kind}=q;
       if(kind!=='drop'&&hypot(x-p.x,z-p.z)>33)continue;
       const y=q.y+.08*sin(t*2.85+q.id),yaw=t*1.43+q.id;
       const tint=kind==='chip'?0xffce3d:kind==='heal'?0x22ef9c:kind==='drop'?0xff5e1c:0x42dcff;
       if(kind==='drop'){
         block(0x18223d,x,y,z,1.24,1.1,1.24);
         block(0xff6428,x,y+.13,z,1.31,.5,1.31);
         for(const s of [-1,1])enamel(0xffef84,x+s*.38,y,z,.1,1.19,1.37);
         trail(0xffb34b,x,y+6,z,.19,12,.19);line(0xff602c,x,y+7,z,.056,14,.055)
       }else if(kind==='heal'){
         block(0xfdffef,x,y,z,.61,.53,.36,yaw);
         enamel(0x09c47e,x,y,z,.13,.43,.4,yaw);enamel(0x09c47e,x,y,z,.4,.135,.4,yaw)
       }else if(kind==='shield'){
         block(0x262253,x,y,z,.38,.68,.38,yaw);
         for(const s of [-1,0,1])enamel(tint,x,y+s*.235,z,.43,.14,.43,yaw)
       }else{
         block(0x4a2744,x,y,z,.55,.55,.12,yaw,0,.785);
         enamel(tint,x,y,z,.44,.44,.145,yaw,0,.785);
         enamel(0xfffce8,x,y,z,.18,.18,.17,yaw,0,.785)
       }
       ring(tint,x,ground(z)+.052,z,kind==='drop'?1.25:.53);
       halo(tint,x,y,z,.68,.79,.68,yaw)
     }
     for(const b of g.balls){
       const tint=b.gun===1?0xff8e29:b.owner===0?0x3bfff8:0xff435b;
       const speed=hypot(b.vx,b.vz),r=max(b.r,b.gun?.28:.135),yaw=atan2(b.vx,b.vz);
       orb(0xffffc4,b.x,b.y,b.z,r);
       halo(tint,b.x,b.y,b.z,r*2.57);
       line(tint,b.x-.026*b.vx,b.y-.026*b.vy,b.z-.026*b.vz,r,r,max(.28,speed*.056),yaw,-atan2(b.vy,speed));
     }
     if(p.inv>.25)ring(0x97fffb,p.x,p.y+.15,p.z,.71+.09*sin(t*6));
     const z=g.zone;
     for(let i=0;i<104;i++){
       const a=i*TAU/104,b=sin(a),d=cos(a);
       if(hypot(p.x-z.x-b*z.r,p.z-z.z-d*z.r)>65)continue;
       const x=z.x+b*z.r,k=z.z+d*z.r;
       line(0xff5293,x,ground(k)+.17,k,max(.4,TAU*z.r/102),.23,.14,a);
       if(!(i%3))line(0xff8ba4,x,1.8,k,.09,4,.09)
     }
     for(let i=waves.length-1;i>=0;i--){
       const w=waves[i];w.age+=dt;if(w.age>.34){waves.splice(i,1);continue}
       ring(w.col,w.x,w.y,w.z,w.rad*min(1,.1+w.age*3));
     }
     for(let i=sparks.length-1;i>=0;i--){
       const s=sparks[i];s.life-=dt;if(s.life<=0){sparks.splice(i,1);continue}
       s.x+=dt*s.dx;s.y+=dt*s.dy;s.z+=dt*s.dz;s.dy-=14*dt;
       const r=.197*s.life;crystal(s.col,s.x,s.y,s.z,r,r,r*2.2,atan2(s.dx,s.dz),-atan2(s.dy,4))
     }
   }
   for(const b of groups){
     b.visible=b.count>0;if(!b.count)continue;
     b.instanceMatrix.needsUpdate=true;b.instanceColor.needsUpdate=true
   }
 }
 return {scene,reset,draw,fx,get follow(){return follow}}
}

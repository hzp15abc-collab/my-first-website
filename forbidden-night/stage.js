import * as T from './three.module.js';
import {palace} from './palace.js';
import {atmosphere} from './atmosphere.js';
import {Follow} from './cam.js';
import {figure} from './figures.js';
import {paving} from './paving.js';
const {sin,cos,abs,atan2,min,max,hypot,sqrt,PI,random}=Math,tau=PI*2;
const sat=x=>max(0,min(1,x));
const plain=(a=1,c=0xffffff)=>new T.MeshBasicMaterial({color:c,transparent:a<1,side:T.DoubleSide,opacity:a,depthWrite:a>=1});
function fogbank(scene,lite){
 const mat=lite?plain(.29,0xa33634):new T.ShaderMaterial({
   transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{age:{value:0}},
   vertexShader:`varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:`varying vec3 p; uniform float age;
    float hash(vec2 x){vec3 a=fract(x.xyx*vec3(.1253,.2149,.1835));a+=dot(a,a.yxz+15.12);return fract((a.x+a.y)*a.z);}
    float field(vec2 p){vec2 f=fract(p),w=f*f*(3.-2.*f),q=floor(p);return mix(mix(hash(q),hash(q+vec2(1.,0.)),w.x),mix(hash(q+vec2(0.,1.)),hash(q+1.),w.x),w.y);}
    void main(){
      vec2 q=vec2((p.x+p.z)*.28+age*.21,p.y*.2-age*.42);
      float v=field(q)+.48*field(q*3.67)+.21*field(q*7.);
      float a=(.15+.48*smoothstep(.34,1.14,v))*(1.-smoothstep(.28,8.,p.y));
      gl_FragColor=vec4(mix(vec3(.121,.006,.029),vec3(.69,.107,.039),v*.75),a);
      #include <colorspace_fragment>
    }`});
 const fog=new T.Mesh(new T.CylinderGeometry(1,1,10,124,1,true),mat);scene.add(fog);
 return (g,t)=>{
   const z=g.zone;fog.visible=!g.mode&&z.r<137&&z.r>.05;
   if(!fog.visible)return;
   if(!lite)mat.uniforms.age.value=t;
   fog.position.set(z.x,4.7,z.z);fog.scale.set(z.r,1,z.r)
 }
}
function crescents(scene){
 // Dynamically tapered ribbons. Carry the luminous outer edge just beyond the blade.
 const n=32,maxStrikes=8,geo=new T.BufferGeometry();
 const pos=new T.Float32BufferAttribute(new Float32Array(n*36*maxStrikes),3),colour=pos.clone();
 geo.setAttribute('position',pos);geo.setAttribute('color',colour);
 const mat=plain(.64);mat.vertexColors=true;mat.blending=T.AdditiveBlending;
 const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.renderOrder=5;scene.add(mesh);
 const tmp=new T.Color(),a0=new T.Vector3(),a1=a0.clone(),b0=a0.clone(),b1=a0.clone();
 return g=>{
   let v=0;
   function vertex(p,light){
     pos.setXYZ(v,p.x,p.y,p.z);colour.setXYZ(v++,tmp.r*light,tmp.g*light,tmp.b*light)
   }
   for(const a of g.actors){
     if(!a.alive||a.gun===1||!a.fire||v>=n*12*maxStrikes||hypot(a.x-g.p.x,a.z-g.p.z)>26)continue;
     const u=1-a.fire,sweep=sat((u-.025)*1.74);
     if(sweep<.045||u>.83)continue;
     const reverse=a.combo===2?1:-1,big=a.combo===3,arc=big?5.61:2.89;
     tmp.set(a.zombie?0xe63322:a.id?0xf19c75:big?0xffc77c:0xc4e8fb);
     for(let j=0;j<=n;j++){
       const f=j/n,k=sat(sweep-.6*(1-f)),q=a.swing+reverse*(k-.5)*arc,r=(a.zombie?1.46:big?2.48:2.17);
       const y=a.y+1.08+sin(k*PI*1.3+.73)*(big?.19:.37);
       const width=.38*sin(f*PI)*sat((.85-u)*3),l=sat((.85-u)*4)*f;
       b0.set(a.x-sin(q)*r,y,a.z-cos(q)*r);b1.set(a.x-sin(q)*(r-width),y-.11*width,a.z-cos(q)*(r-width));
       if(j){
         vertex(a0,l);vertex(a1,.02);vertex(b1,.02);vertex(b1,.02);vertex(b0,l);vertex(a0,l)
       }
       a0.copy(b0);a1.copy(b1)
     }
   }
   geo.setDrawRange(0,v);pos.needsUpdate=colour.needsUpdate=true;mesh.visible=v>0
 }
}
export function stage(camera,lite=false){
 const scene=new T.Scene(),city=palace(lite);
 scene.add(city.root);scene.userData.lamps=city.lights;
 const updateAir=atmosphere(scene,lite),reflection=paving(scene,city.lights,lite);
 const wall=fogbank(scene,lite),trails=crescents(scene);
 const actors=[],cache={},batches=[],o=new T.Object3D(),color=new T.Color();
 const flare=new T.PointLight(0xffa448,0,6,1.61);if(!lite)scene.add(flare);
 function batch(geo,mat,n,order=0){
   const m=new T.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.renderOrder=order;m.count=0;
   m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(m);batches.push(m);
   return (tint,x,y,z,w,h=w,d=w,yaw=0,pitch=0,roll=0)=>{
     if(m.count>=n)return;
     o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(pitch,yaw,roll,'YXZ');o.updateMatrix();
     m.setMatrixAt(m.count,o.matrix);m.setColorAt(m.count++,color.set(tint))
   }
 }
 const shadow=batch(new T.CircleGeometry(1,20).rotateX(-PI/2),plain(.151),180,1);
 const omen=batch(new T.CircleGeometry(1,56).rotateX(-PI/2),plain(.34),2,2);
 const halo=batch(new T.RingGeometry(.94,1,40).rotateX(-PI/2),plain(.78),68,2);
 const glint=batch(new T.BoxGeometry(),plain(),271);
 const ray=batch(new T.BoxGeometry(),plain(.22),140,4);
 const bead=batch(new T.SphereGeometry(1,9,6),new T.MeshPhongMaterial({shininess:22}),128);
 const chunk=batch(new T.BoxGeometry(),new T.MeshPhongMaterial({shininess:24}),180);
 const sparks=batch(new T.OctahedronGeometry(1,0),plain(),315);
 const dust=[],rings=[],dead=new Map();
 let follow,hero,stepTime=0,hitPause=0;
 function pick(type,style,id){
   const list=cache[type+style]??=[];
   if(!list[id]){
     const model=figure(type,style,lite);
     list[id]=model;scene.add(model.root);model.root.visible=false;
     model.vis=[];
     model.root.traverse(m=>{if(m.isMesh&&m.material&&!Array.isArray(m.material))model.vis.push([m.material,m.material.opacity,m.material.transparent,m.material.depthWrite])})
   }
   return list[id]
 }
 function reset(g){
   actors.forEach(a=>a.root.visible=false);actors.length=0;
   const counts={};
   for(const a of g.actors){
     const type=!a.id?'hero':a.zombie?'undead':'rival',style=a.zombie?a.id%2:a.outfit;
     const k=type+style,j=counts[k]||0;counts[k]=j+1;
     actors.push(pick(type,style,j))
   }
   hero=actors[0];camera.fov=55;
   follow=new Follow(camera,g.p);dead.clear();dust.length=rings.length=0;stepTime=hitPause=flare.intensity=0
 }
 function fx(e,g){
   const {x,y,z,type,actor,victim}=e;
   if(type==='kill')dead.set(victim,0);
   if(type==='wake')dead.delete(actor);
   if(hypot(x-g.p.x,z-g.p.z)>39)return;
   let count=0,tint=0xfce5b8,big=1,r=0,Y=y,burst=0,X=x,Z=z;
   if(type==='hit'){
     if(actor===0){follow.jolt=e.gun?.032:.072;hitPause=e.gun?0:.031}
     if(victim===0)follow.jolt=.098;
     count=12;tint=g.actors[victim]?.zombie?0xa8ecdc:0xffc079
   }
   if(type==='heal'||type==='pickup'){tint=type==='heal'?0x6bbd9b:0xfacf89;count=10;r=1}
   if(type==='dash'||type==='jump'||type==='land'){tint=0x9db6b9;count=8;big=.63;r=.75}
   if(type==='shot'){
     if(!actor)follow.jolt=.078;
     count=9;burst=22;tint=0xffb43c;X-=sin(e.yaw);Z-=cos(e.yaw);
   }
   if(type==='blast'){count=10;burst=7;tint=0xffa666}
   if(type==='kill'){count=29;r=1.46;big=1.4;tint=e.zombie?0x98ead6:0xffb54e;Y+=.97}
   if(type==='wake'){r=1.21;count=8;tint=0x96c2a9}
   if(burst){flare.position.set(X,Y+.25,Z);flare.intensity=burst}
   if(r)rings.push({x,z,r,tint,age:0});
   for(let k=0;k<count;k++){
     const angle=random()*tau,speed=big*(random()*4+.85);
     dust.push({x:X,y:Y+.12,z:Z,vx:sin(angle)*speed,vz:cos(angle)*speed,vy:random()*5+.62,angle,tint:k%3?tint:0xfff3db,life:.18+random()*.32,size:big*(.009+random()*.018)})
   }
 }
 function props(g,t){
   for(const q of g.items){
     const {x,z,kind}=q,d=hypot(x-g.p.x,z-g.p.z);
     if(d>34&&kind!=='drop')continue;
     const a=q.id*.615+t*.94,h=.36+.04*sin(a*2);
     const tint=kind==='heal'?0x8ad9a5:kind==='shield'?0x87cef5:kind==='drop'?0xfa8652:0xf4c16f;
     shadow(0x02070b,x,.016,z,.49,1,.41);
     if(kind==='drop'){
       chunk(0x781c12,x,.33,z,1.21,.6,.8);
       for(const j of [-1,1])chunk(0xcea557,x+j*.44,.33,z,.078,.66,.84);
       chunk(0xaa873e,x,.37,z,1.24,.12,.84);
       glint(0xffb165,x,.43,z+.43,.13,.17,.038);
       ray(0xff8843,x,3.7,z,.13,7.3,.13)
     }else if(kind==='heal'){
       bead(0x578e7b,x,h-.05,z,.15,.18,.15);bead(0x5d9a7a,x,h+.12,z,.10,.106,.1);
       chunk(0xc29755,x,h+.25,z,.1,.1,.1);glint(tint,x,h+.01,z,.229,.04,.229,a)
     }else if(kind==='chip'){
       chunk(0xe8ad55,x,h,z,.19,.41,.052,a,0,.23);
       glint(0x992d18,x,h,z,.13,.104,.062,a,0,.23);
       glint(0xffde91,x,h+.13,z,.13,.085,.066,a,0,.23)
     }else{
       chunk(0x405a68,x,h,z,.339,.362,.146,a);
       for(const i of [-1,1])glint(tint,x,h+i*.116,z,.35,.026,.16,a)
     }
     halo(tint,x,.043,z,kind==='drop'?1.13:.34,1,kind==='drop'?1.13:.34);
     const height=.84+.063*sin(a*2);
     ray(tint,x,height*.5,z,.036,height,.036);
     glint(tint,x,height,z,.091,.091,.047,a,0,PI*.25)
   }
 }
 function draw(g,t,dt,keys,mode,progress=1){
   const p=g.p,salon=mode==='robe',intro=mode==='intro';
   for(const b of batches)b.count=0;
   if(salon){
     camera.position.set(.02,1.15,55.98);camera.fov=43;
     camera.lookAt(-camera.aspect*.435,.99,53)
   }else{
     if(intro)camera.fov=55;
     follow.update(g,dt,keys);
     if(intro){
       // Descend from directly above the chosen courtyard into shoulder view.
       const k=(1-progress)**3;
       camera.position.y+=k*14.8;
       camera.rotation.x-=k*1.07;camera.fov+=k*12
     }
   }
   camera.updateProjectionMatrix();camera.updateMatrixWorld();
   updateAir(t,dt,camera,p,city.lights);city.update(t,dt,camera,p);
   wall(salon?{mode:1,zone:g.zone}:g,t);
   flare.intensity*=Math.exp(-dt*21);
   for(const a of g.actors){
     const model=actors[a.id],m=model.root;
     const gone=!a.alive,fall=gone?(dead.get(a.id)??3):0;
     if(gone)dead.set(a.id,fall+dt);
     m.visible=!(fall>.62||a.id&&(salon||hypot(a.x-p.x,a.z-p.z)>(lite?51:70)));
     if(!m.visible)continue;
     const r=salon?{...a,x:0,z:53,yaw:PI-.31+.27*sin(t*.93),showcase:true}:a;
     const v=!a.id&&!salon&&!gone?follow.fade:1;
     if(v<.04){m.visible=false;continue}
     if(!a.id)for(const [mat,op,alpha,depth] of model.vis){
       const blend=alpha||v<.98;
       if(mat.transparent!==blend){mat.needsUpdate=true;mat.transparent=blend}
       mat.opacity=v*op;mat.depthWrite=v<.98?false:depth
     }
     m.scale.setScalar(a.elite?1.26:1);m.position.set(r.x,r.y-fall**2*3,r.z);m.rotation.set(-sat(fall*2.12)*1.49,r.yaw,0,'YXZ');
     model.update(r,t,dt);
     const level=r.ground?r.y:0;
     for(let j=0;j<(a.id?3:7);j++){
       const sc=1+j*.135;
       shadow(0x02060b,r.x+.085*sc,level+.016+j*.002,r.z+.105*sc,.32*sc,1,.41*sc,-.48)
     }
     if(r.wind>.01){
       const danger=r.elite?3.5:2.8;halo(0xff5e3a,r.x,.062,r.z,danger,1,danger);
       halo(0xffcf86,r.x,.058,r.z,.12+r.wind*(danger-.12),1,.12+r.wind*(danger-.12))
     }
     if(!a.id&&!salon&&a.speed>2.4&&a.ground&&g.time>stepTime){
       stepTime=g.time+max(.216,1.76/a.speed);if(mode==='game')globalThis.Snd?.fx('step')
     }
   }
   if(!salon){
     trails(g);props(g,t);
     const c=g.curse;
     if(c){
       const radius=max(.06,c.r*(1-c.left/1.4));
       omen(0xcd2b0d,c.x,.04,c.z,c.r,1,c.r);
       omen(0xff4315,c.x,.046,c.z,radius,1,radius);
       halo(0xff6738,c.x,.066,c.z,c.r,1,c.r);
       halo(0xffc293,c.x,.071,c.z,radius,1,radius)
     }
     for(const b of g.balls){
       const a=atan2(b.vx,b.vz);
       glint(0xffe398,b.x,b.y,b.z,.069,.069,.53,a);
       ray(0xf8a74a,b.x-b.vx*.019,b.y,b.z-b.vz*.019,.122,.123,1.78,a)
     }
     for(let j=rings.length-1;j>=0;j--){
       const q=rings[j];q.age+=dt;
       if(q.age>.26){rings.splice(j,1);continue}
       const s=sqrt(q.age*3.846)*q.r;halo(q.tint,q.x,.032,q.z,s,1,s)
     }
     for(let j=dust.length-1;j>=0;j--){
       const s=dust[j];s.life-=dt;
       if(s.life<=0){dust.splice(j,1);continue}
       s.x+=s.vx*dt;s.z+=s.vz*dt;s.y+=s.vy*dt;s.vy-=15*dt;
       const k=s.size*min(s.life*6,1);
       sparks(s.tint,s.x,s.y,s.z,k,k,k*4,s.angle,atan2(-s.vy,4))
     }
     const z=g.zone;if(!g.mode)halo(0xe76741,z.x,.044,z.z,z.r,1,z.r)
   }
   for(const b of batches){
     b.visible=b.count>0;b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true
   }
 }
 return {scene,reset,draw,fx,reflection,get follow(){return follow},freeze(dt){const k=min(dt,hitPause);hitPause-=k;return dt-k}}
}

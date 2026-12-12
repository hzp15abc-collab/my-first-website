// The drowned causeway. Shared geometry for pickups, schools, particles and telegraphs.
import * as T from './three.module.js';
import {Follow} from './camera.js';
import {environment} from './environment.js';
import {beast,whale} from './beasts.js';
import {shoal} from './shoal.js';
import {hero} from './hero.js';
const {sin,cos,PI,min,max,abs,hypot,atan2,random}=Math,TAU=2*PI;
const V=(...a)=>new T.Vector3(...a),color=n=>new T.Color(n),clamp=n=>max(0,min(1,n));
const palette=[[],[0x139ebd,0x90ffed,0x032a55,0xebfff8,0x4dbaff],
 [0x5352ae,0x98dfff,0x180f4a,0xe9e6ff,0x947aff],
 [0xb44452,0xffb669,0x21102e,0xffe4d6,0xec4f39]];
function ocean(scene,pal){
 const [fog,top,bottom]=pal;
 const t={value:0},uniforms={t,mid:{value:color(fog)},high:{value:color(top)},low:{value:color(bottom)}};
 const sky=new T.Mesh(new T.SphereGeometry(84,28,16),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,uniforms,
   vertexShader:'varying vec3 d; void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 d;
   uniform float t; uniform vec3 low,mid,high;
   void main(){
     vec3 v=normalize(d);
     vec2 p=v.xz*10./max(.18,v.y+.21);
     p+=sin(p.yx*.78+t*.4)*.48;
     float wave=abs(sin(p.x*.68+t*.63)+cos(p.y+t*.32)+sin(p.x*.63+p.y*.81)*.51);
     float rays=sin(v.x*36.+.8*sin(t*.46+v.z*7.)-v.y*19.)*.5+.5;
     vec3 c=mix(low,mid,smoothstep(-.68,.06,v.y));
     c=mix(c,high,smoothstep(-.06,.6,v.y)*.84);
     c+=high*(.16*(1.-smoothstep(.01,.23,wave))*smoothstep(.13,.58,v.y)+.083*rays*rays);
     gl_FragColor=vec4(c,1.);
     #include <colorspace_fragment>
   }`
 }));
 sky.renderOrder=-10;scene.add(sky);
 const shafts=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,uniforms,
   vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`varying vec2 v;uniform float t;uniform vec3 high;
   void main(){
     float a=v.x-.23*v.y+.025*sin(t*.37+v.y*.91);
     float q=sin(28.*a-.3*t)+.52*sin(51.*a+.57*t)+.21*sin(144.*a-.21*t)+.12*sin(227.*a);
     float beam=.095*max(q,0.)+.034;
     gl_FragColor=vec4(high,beam*v.y*v.y);
     #include <colorspace_fragment>
   }`
 }));
 shafts.frustumCulled=false;shafts.renderOrder=110;scene.add(shafts);
 const n=370,buf=new Float32Array(n*3),geo=new T.BufferGeometry();
 for(let j=0;j<n;j++){buf[j*3]=(random()-.5)*39;buf[j*3+1]=random()*17;buf[j*3+2]=(random()-.5)*41}
 geo.setAttribute('position',new T.BufferAttribute(buf,3));
 const dust=new T.Points(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms,blending:T.AdditiveBlending,
  vertexShader:`uniform float t; varying float a;
  void main(){
    vec3 s=position; s.x+=.25*sin(t*1.2+s.y);s.y=mod(s.y+t*(.48+.14*sin(s.z)),17.)-4.;
    vec4 p=modelViewMatrix*vec4(s,1.);
    gl_Position=projectionMatrix*p;
    gl_PointSize=clamp(29./max(1.,-p.z),1.,15.);
    a=.54*smoothstep(1.,4.,-p.z)*(1.-smoothstep(9.,19.,-p.z));
  }`,
  fragmentShader:`varying float a; void main(){float r=length(gl_PointCoord-.5); gl_FragColor=vec4(.78,1.,1.,a*(1.-smoothstep(.35,.5,r))*(.38+smoothstep(.17,.32,r)));}`
 }));
 dust.frustumCulled=false;scene.add(dust);
 return (cam,p,time)=>{sky.position.copy(cam.position);dust.position.set(p.x,0,p.z);t.value=time}
}
export function stage3(g,camera,menu=false){
 const scene=new T.Scene(),follow=new Follow(camera,g.p),pal=palette[g.stage];
 scene.fog=new T.FogExp2(pal[0],menu?.042:.028);scene.background=color(pal[0]);
 const sea=ocean(scene,pal);
 const hem=new T.HemisphereLight(pal[3],0x80add6,2.12);
 const sun=new T.DirectionalLight(0xfff3db,2.49);sun.position.set(-5,8,5);
 const rim=new T.DirectionalLight(pal[1],1.43);rim.position.set(4,2,-6);
 scene.add(hem,rim,sun);
 const reef=shoal();scene.add(reef.root);
 const env=environment(g.stage,g.pads),player=hero(),leviathan=whale();
 scene.add(env.root,player.root,leviathan.root);
 const duo=new T.Object3D(),clr=new T.Color(),batches=[];
 const lit=()=>new T.MeshPhongMaterial({flatShading:true,shininess:34,specular:0x739191});
 const basic=(alpha=1)=>new T.MeshBasicMaterial({transparent:alpha<1,opacity:alpha,depthWrite:alpha===1,side:T.DoubleSide});
 function batch(geometry,mat,count,order=0){
   const obj=new T.InstancedMesh(geometry,mat,count);
   obj.frustumCulled=false; obj.count=0;obj.renderOrder=order;
   obj.instanceMatrix.setUsage(T.DynamicDrawUsage);batches.push(obj);scene.add(obj);
   return (c,x,y,z,sx,sy=sx,sz=sx,yaw=0,pitch=0,roll=0)=>{
     if(obj.count>=count)return;
     duo.position.set(x,y,z);duo.scale.set(sx,sy,sz);duo.rotation.set(pitch,yaw,roll,'YXZ');duo.updateMatrix();
     obj.setMatrixAt(obj.count,duo.matrix);obj.setColorAt(obj.count++,clr.set(c))
   }
 }
 const crystal=batch(new T.OctahedronGeometry(1),lit(),112);
 const glow=batch(new T.OctahedronGeometry(1),basic(.22),80,4);
 const light=batch(new T.OctahedronGeometry(1),basic(),252);
 const globe=batch(new T.IcosahedronGeometry(1,1),basic(),64);
 const line=batch(new T.BoxGeometry(),basic(.42),28,3);
 const ring=batch(new T.RingGeometry(.87,1,52).rotateX(-PI/2),basic(.88),52,5);
 const disk=batch(new T.CircleGeometry(1,40).rotateX(-PI/2),basic(.36),30,2);
 const shadow=batch(new T.CircleGeometry(1,24).rotateX(-PI/2),basic(.27),42,1);
 const hoop=batch(new T.TorusGeometry(1,.042,6,52),basic(),10);
 const sfn=(c,x,y,z,r,a=1)=>{shadow(0x041936,x,y+.034,z,r,r,r*a);shadow(0x011735,x,y+.036,z,r*.68,r,r*a*.78)};
 const enemies=new Map(),pool=[],sparks=[],waves=[];
 function fx(e){
   const {type,x,y,z}=e;
   let c=0xaffcff,n=0,power=1;
   if(type==='hurt'||type==='kill'||type==='parry'||type==='hit'||type==='blast'||type==='shot'){
     follow.jolt=max(follow.jolt,e.big?.21:type==='hurt'?.139:type==='hit'?.065:type==='shot'&&!e.heavy?.016:.09);
     c=type==='hurt'||type==='blast'?0xff4f41:type==='parry'||e.melee?0x5bfff7:0xffbd2c;
     n=e.big?85:type==='kill'?31:type==='blast'?37:type==='shot'&&!e.heavy?5:14;
     power=e.big?3:type==='blast'?2.23:1.2
   }
   if(['dash','jump','double','land','parry','kill','blast','checkpoint','open'].includes(type)){
     waves.push({x,y:y+.075,z,age:0,c,r:type==='land'?1.05:e.big?5:type==='blast'?2.75:1.64});
     n=n||9
   }
   if(type==='pickup'||type==='heal'){c=type==='heal'?0xff6863:0xffd044;n=7}
   for(let i=0;i<n;i++){
     let a=random()*TAU,f=(1+random()*4)*power;
     sparks.push({x,y,z,c:i%3?c:0xfffbe4,dx:sin(a)*f,dy:(random()*6-.75)*power,dz:cos(a)*f,life:.15+random()*.31})
   }
 }
 function portals(t){
   const b=g.beacon;
   if(!b)return;
   if(abs(g.p.z-b.z)<36){
     const tint=b.lit?0x8ffffc:0xffdf72;
     ring(tint,b.x,b.y+.052,b.z,1.52);
     hoop(tint,b.x,b.y+1.37,b.z,.77,.77,.77,t*.8);
     glow(tint,b.x,b.y+2.4,b.z,.52,5,.52);
     light(tint,b.x,b.y+1.37+.12*sin(t*2),b.z,.24,.5,.24,t*2)
   }
   const a=g.gate;
   if(abs(g.p.z-a.z)<41){
     let col=a.open?0x65ffed:0xffb950,y=a.y+1.97;
     for(let j=0;j<3;j++){
       let size=2.3-j*.16;
       hoop(j!==1?col:0xfff2bc,a.x,y,a.z,size,size,size,.26*(j-1)*sin(t*2))
     }
     for(let j=0;j<12;j++){
       let f=j*PI/6+t*.27;
       crystal(0xffbb40,a.x+sin(f)*2.28,y+cos(f)*2.28,a.z,.14,.28,.14,0,0,-f)
     }
     if(a.open){
       disk(0x3bffef,a.x,y,a.z,2,2,2,0,PI/2);
       for(let i=0;i<12;i++)light(0xf6fffa,a.x+1.7*sin(i+t),y+1.65*cos(i*5-t),a.z+sin(t*i)*.28,.048,.17,.048)
     }
   }
 }
 function draw(t,dt,keys={}){
   const p=g.p;for(const b of batches)b.count=0;
   if(menu){
     camera.fov=46;camera.position.set(.08*sin(t*.45),1.2+sin(t*.73)*.049,2.84);
     camera.lookAt(0,.99,0);camera.updateProjectionMatrix();camera.updateMatrixWorld();
     player.root.position.set(.53*camera.aspect,0,0);
     player.root.rotation.y=3.01+sin(t*.57)*.12;
   }else{
     follow.update(g,dt,keys);player.root.position.set(p.x,p.y,p.z);player.root.rotation.y=p.yaw;
   }
   player.update(p,t,dt);
   env.update(t,dt,camera,player.root.position);sea(camera,p,t);
   const pos=player.root.position;
   const ground=g.pads.find(q=>abs(q.x-pos.x)<q.w/2&&abs(q.z-pos.z)<q.d/2);
   if(ground&&ground.y<pos.y+.18)sfn(0,pos.x,ground.y,pos.z,.65,.71);
   // A breaching whale in the flooded skyline and two schools closer to the bridge.
   leviathan.root.position.set(-16*sin(.137*t+.26),menu?3.95+.76*sin(t*.5):6.97+1.22*sin(t*.48),p.z-(menu?18:24)+3*cos(t*.21));
   leviathan.root.rotation.set(.09*sin(t*.63),PI*.5+.17*sin(t*.32),.08);
   leviathan.update({},t,dt);
   reef.update(t,p,menu,g.stage);
   if(!menu){
     if(p.inv>.3)ring(0x6efffd,p.x,p.y+.18+.09*cos(t*6),p.z,.81);
     if(p.action==='dash')for(let i=1;i<7;i++){
       let k=.28*i;
       light(0x70ffff,p.x+sin(p.yaw)*k,p.y+.18+i*.19,p.z+cos(p.yaw)*k,.04,.045,1.1,p.yaw)
     }
     portals(t);
     for(const q of g.items){
       if(abs(p.z-q.z)>34)continue;
       const {x,z,kind}=q,y=q.y+.112*sin(t*3+x+z),a=t*2.3+z;
       const c=kind==='gem'?0xffbd21:kind==='heal'?0xff445a:0x7afaf8;
       if(kind==='heal'){
         globe(c,x,y,z,.32);
         light(0xfffbeb,x,y,z,.074,.46,.11);
         light(0xfffbeb,x,y,z,.46,.074,.11)
       }else if(kind==='pearl'){
         globe(0xd5fffb,x,y,z,.24);hoop(c,x,y,z,.54,.54,.54,a*.55,.61);
       }else{
         crystal(c,x,y,z,.19,.33,.19,a);
         light(0xfff194,x,y,z,.205,.139,.205,a)
       }
       glow(c,x,y,z,.35,.52,.35,a)
     }
     for(const [e,v] of enemies)if(!g.mobs.includes(e)||abs(e.z-p.z)>36){
       v.root.visible=false;enemies.delete(e);pool.push(v)
     }
     for(const e of g.mobs){
       if(abs(e.z-p.z)>36)continue;
       if(!enemies.has(e)){
         const i=pool.findIndex(o=>o.kind===e.kind);
         let v=i<0?beast(e.kind):pool.splice(i,1)[0];
         v.kind=e.kind;v.root.visible=true;if(!v.root.parent)scene.add(v.root);enemies.set(e,v)
       }
       const v=enemies.get(e),floor=g.pads[e.pad].y,r=e.kind==='boss'?2.47:e.kind==='shell'?.96:.73;
       v.root.position.set(e.x,e.y,e.z);v.root.rotation.y=e.yaw;v.update(e,t,dt);
       // Fade a charging enemy if it passes between the lens and the knight.
       const dx=camera.position.x-p.x,dz=camera.position.z-p.z;
       const along=((e.x-p.x)*dx+(e.z-p.z)*dz)/(dx*dx+dz*dz+.001);
       const lateral=hypot(e.x-p.x-dx*along,e.z-p.z-dz*along);
       const obscure=along>-(r*.41)/max(1,hypot(dx,dz))&&along<1.18&&lateral<r*1.08&&p.y<e.y+r*1.23;
       if(!v.mat)v.root.traverse(o=>{if(o.isMesh&&!v.mat)v.mat=o.material});
       if(v.mat&&v.mat.transparent!==obscure){
         v.mat.transparent=obscure;v.mat.opacity=obscure?.26:1;v.mat.depthWrite=!obscure;v.mat.needsUpdate=true
       }
       sfn(0,e.x,floor,e.z,r,.83);
       if(e.guard||e===g.target)ring(e.guard?0xffc448:0x85ffff,e.x,floor+.052,e.z,r*1.18);
       if(e.action==='windup'&&e.pattern!==2){
         const l=e.pattern===1?e.kind==='boss'?12:4.24:hypot(e.aimX-e.x,e.aimZ-e.z);
         line(0xff364b,e.x-sin(e.yaw)*l*.5,floor+.077,e.z-cos(e.yaw)*l*.5,e.pattern===1?r*1.54:.18,.025,l,e.yaw);
         ring(0xff7857,e.x,floor+.096,e.z,r*(1.7-e.phase*.71))
       }
     }
     for(const b of g.balls){
       const r=max(b.r,.13),c=b.friend?b.heavy?0xff762e:0xffbe42:0xff224e;
       globe(c,b.x,b.y,b.z,r*1.34);glow(c,b.x,b.y,b.z,r*2,r*2,r*2);
       for(let i=1;i<=3;i++)light(i===1?0xffffdf:c,b.x-b.vx*i*.018,b.y-b.vy*i*.018,b.z-b.vz*i*.018,r*(1-i*.21))
     }
     for(const h of g.hazards){
       const {x,z,r}=h,y=h.y+.099,k=clamp(h.age/h.delay);
       ring(k<1?0xff274d:0xffe291,x,y,z,r);
       if(h.kind==='burst'){
         disk(k<1?0xff1d35:0xff712e,x,y-.03,z,r*k);
         ring(0xfff8af,x,y+.012,z,r*max(.01,k));
         if(k===1)for(let i=0;i<10;i++)light(0xff6f31,x+r*.69*sin(i*TAU/10),y,z+r*.69*cos(i*TAU/10),.15,1.7*sin((h.age-h.delay)*9),.15)
       }
     }
     for(let i=waves.length-1;i>=0;i--){
       const w=waves[i];w.age+=dt;
       if(w.age>.28){waves.splice(i,1);continue}
       ring(w.c,w.x,w.y,w.z,w.r*(.19+w.age*3))
     }
     for(let i=sparks.length-1;i>=0;i--){
       const s=sparks[i];s.life-=dt;if(s.life<=0){sparks.splice(i,1);continue}
       s.x+=s.dx*dt;s.z+=s.dz*dt;s.y+=s.dy*dt;s.dy-=13*dt;
       const l=s.life*.18;light(s.c,s.x,s.y,s.z,l,l,l*2,atan2(s.dx,s.dz),-atan2(s.dy,3))
     }
   }
   for(const b of batches){
     b.visible=!!b.count;if(!b.count)continue;
     b.instanceMatrix.needsUpdate=true;b.instanceColor.needsUpdate=true
   }
 }
 function dispose(){
   const resources=new Set();
   scene.traverse(o=>{if(o.geometry)resources.add(o.geometry);if(o.material)resources.add(o.material);if(o.isInstancedMesh)resources.add(o)});
   for(const r of resources)r.dispose();
   scene.clear();
 }
 return {scene,follow,draw,fx,dispose}
}

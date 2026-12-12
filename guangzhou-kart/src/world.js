import * as T from 'three';
import {makeTrails} from './effects.js';
import {makeRoad} from './road.js';
import {makeDistrict} from './district.js';
import {makeLandmarks} from './landmarks.js';
import {makeKart} from './karts.js';
import {makeItemEffects} from './snacks.js';

export const ids=['nansha','liangguan','jiba','linghun'];
const {cos,sin,PI,max,min,abs,pow}=Math;
const clamp=(x,a,b)=>min(b,max(x,a)),ease=x=>x*x*(3-2*x);
function light(scene,id){
 const night=id===2||id===4;
 const sun=new T.DirectionalLight(night?0xffc7aa:id===3?0xffe2ba:0xfff3dc,night?1.53:2.07);
 sun.position.set(7,10,5);
 const rim=new T.DirectionalLight(id===4?0xbb9cff:night?0x9cbcff:0xffd08a,night?1.7:.86);
 rim.position.set(-3,5,-7);
 scene.add(new T.HemisphereLight(night?0xb1c3ff:0xfffbff,night?0xad728e:0xd6b2bd,night?1.48:1.87),sun,rim);
}
function fadeTexture(c){
 const image=document.createElement('canvas');image.width=image.height=96;
 const ctx=image.getContext('2d'),g=ctx.createRadialGradient(48,48,4,48,48,48);
 g.addColorStop(0,c);g.addColorStop(.5,c+'b0');g.addColorStop(.84,c+'2b');g.addColorStop(1,c+'00');ctx.fillStyle=g;ctx.fillRect(0,0,96,96);
 return new T.CanvasTexture(image);
}
function shadow(root,tex,sx=2.65,sz=3.96){
 const m=new T.Mesh(new T.PlaneGeometry(sx,sz),new T.MeshBasicMaterial({color:0x1c0e24,map:tex,transparent:true,opacity:.86,depthWrite:false}));
 m.rotation.x=-PI/2;m.position.y=.028;root.add(m);return m;
}
function exhaust(kart,map){
 const holder=new T.Group(),fire=new T.Group(),haze=new T.Group();holder.add(fire,haze); kart.add(holder);
 const mesh=new T.ConeGeometry(.098,1,9).rotateX(PI/2);
 const outer=new T.MeshBasicMaterial({color:0xff8322,blending:T.AdditiveBlending,transparent:true,depthWrite:false});
 const flame=new T.MeshBasicMaterial({color:0xfff4ab});
 const glow=new T.SpriteMaterial({map,color:0xff8631,opacity:.78,blending:T.AdditiveBlending,transparent:true,depthWrite:false});
 const vapour=new T.SpriteMaterial({map,color:0xefe6dd,transparent:true,opacity:.33,depthWrite:false});
 const sparks=new T.MeshBasicMaterial({color:0x6ef7ff});
 for(const dir of [-1,1]){
  const p=new T.Group();p.position.set(dir*.365,.29,1.25);
  const halo=new T.Sprite(glow);halo.scale.set(.9,.9,1);halo.position.z=.18;
  const a=new T.Mesh(mesh,outer);a.position.z=.5;
  const b=new T.Mesh(mesh,flame);b.scale.set(.67,.67,.66);b.position.z=.30;p.add(a,b,halo);fire.add(p);
  const h=new T.Sprite(vapour);h.position.set(dir*.7,.18,1.36);h.scale.set(.79,.66,.62);haze.add(h);
  const spark=new T.Mesh(mesh,sparks);spark.position.set(dir*.7,.09,1.38);spark.scale.set(.47,.41,.89);spark.rotation.y=dir*.19;haze.add(spark);
 }
 return (p,t)=>{
  fire.visible=p.boost>0;haze.visible=p.drift||p.hit>0;
  if(fire.visible){
   const color=p.airborne?0x2cafff:p.doubleWindow>0?0xf539b5:0xff8322;
   glow.color.setHex(color);outer.color.setHex(color)
  }
  if(fire.visible)for(const [i,o] of fire.children.entries())o.scale.z=1.55+.34*sin(t*61+i*4);
  if(haze.visible){
    sparks.color.setHex(p.hit?0xff7755:p.charge>=.34?0xffde52:0x5cf6ff);
    for(const h of haze.children)if(h.isSprite){h.position.z=1.33+((t*3.9)%1)*.65;h.scale.setScalar(.68+(t*4%1)*.69)}
  }
 };
}
export function release(root){
 const seen=new Set();
 function dispose(el){if(!el||seen.has(el))return;seen.add(el);el.dispose?.()}
 root.traverse(obj=>{
  dispose(obj.geometry);
  for(const m of [obj.material].flat())if(m){
   for(const v of Object.values(m))if(v?.isTexture)dispose(v);
   if(m.uniforms)for(const u of Object.values(m.uniforms))if(u.value?.isTexture)dispose(u.value);
   dispose(m)
  }
  if(obj.isInstancedMesh)dispose(obj);
 });
 root.clear()
}
export function makeStage(renderer,track,race){
 const scene=new T.Scene();
 const camera=new T.PerspectiveCamera(54,1,.1,320);
 scene.fog=new T.Fog([0xffebd8,0xffebd8,0x3a4071,0xffc892,0x483775][track.id],26,129);
 light(scene,track.id);
 const road=makeRoad(track),district=makeDistrict(track),landmarks=makeLandmarks(track);
 scene.add(road,district,landmarks);
 const map=fadeTexture('#ffffff');
 const cars=race.cars.map(c=>{
   const k=makeKart(ids[c.id],c!==race.player,true);
   const fx=exhaust(k,map);
   const mark=shadow(scene,map);scene.add(k);return {c,k,fx,mark}
 });
 const items=race.items?makeItemEffects(scene,track,race,cars):null;
 const tracks=makeTrails(scene),own=cars.find(({c})=>c===race.player).k;
 let shake=0,old=0,fov=54,lateral=0,slide=0,hit=0,altitude=0;
 // Prepare immutable textures before the camera starts moving. Includes the
 // back side of the circuit so corners never trigger a new atlas upload.
 const maps=new Set();
 scene.traverse(o=>{
  const m=o.material;
  if(m?.map)maps.add(m.map);
  if(m?.uniforms)for(const u of Object.values(m.uniforms))if(u?.value?.isTexture)maps.add(u.value)
 });
 for(const tex of maps)renderer.initTexture(tex);
 const V=new T.Vector3(0,1,0);
 function reset(){
  shake=0;old=0;lateral=0;fov=54
 }
 function draw(t,count,aspect,still=false){
  const p=race.player, s=p.s;
  const dt=clamp(t-old,0,.1);old=t;
  const flight=count>0;
  for(const {c,k,fx,mark} of cars){
    const off=(c.s-s+track.length*6+21)%track.length-21;
    mark.visible=k.visible=off<110&&(flight||c===p||off>-3.1||abs(c.x-p.x)>1.42);
    if(!k.visible)continue;
    const steer=clamp(c.steer+.34*c.turn,-1,1);
    k.position.copy(track.point(c.s,c.x));k.position.y=.022+c.air;
    const y=track.yaw(c.s)-c.vx*.022-(c.drift?c.driftDir*.26:0)+(c.slid>0?.31*sin(c.slid*14):0);
    if(c!==p&&off<-2.15&&abs(c.x-p.x)<1.8){mark.visible=k.visible=false;continue}
    mark.position.copy(k.position);mark.position.y=.046+(!c.airborne?c.air:0);
    mark.rotation.set(c.airborne?-PI/2:c.pitch-PI/2,y,0,'YXZ');
    mark.material.opacity=.86-c.air*.22;
    k.rotation.set(c.pitch,y,steer*(c.drift?.042:.017),'YXZ');
    if(c.hit>0)k.position.y+=.05*(1+sin(t*61));
    k.userData.tick(t,{speed:c.speed,steer,drift:c.drift,boost:c.boost>0,mode:flight?'start':'drive'});
    fx(c,t);
  }
  if(items)items(t);
  const smooth=1-Math.exp(-dt*7.2);
  if(flight||!old||still||!race.time){lateral=p.x;slide=0}
  lateral+=(p.x-lateral)*smooth;
  slide+=((p.drift?p.driftDir:.28*p.steer)-slide)*smooth;
  const targetFov=(aspect<1.58?60:54)+(p.boost>0?7.8:0)+clamp(p.speed/42,0,1)*3;
  fov+=(targetFov-fov)*smooth;
  camera.aspect=aspect;camera.fov=fov;
  if(p.hit>hit)shake=1;hit=p.hit;
  shake*=Math.exp(-dt*10);
  const speed=clamp(p.speed/40,0,1);
  const z=6.35+.43*speed;
  camera.position.copy(track.point(s-z,lateral*.84+.3*slide));
  altitude+=(p.air-altitude)*(1-Math.exp(-dt*12));
  camera.position.y=3.22+.29*speed+(shake*.078*sin(t*108))+.78*altitude;
  const target=track.point(s+8,p.x*.59+.51*slide);
  target.y=.77+.15*speed+.39*altitude;
  if(flight){
   const u=ease(clamp((3.42-count)/2.1,0,1));
   const theta=(1-u)*2.81*-(p.x>0?1:-1);
   const dist=3+u*(z-3);
   const v=new T.Vector3(sin(theta)*dist,1.68+u*1.54+sin(u*PI)*.78,cos(theta)*dist).applyAxisAngle(V,track.yaw(s));
   camera.position.copy(track.point(s,p.x)).add(v);
   target.copy(track.point(s+pow(u,4)*8,p.x*(1-.41*u)));target.y=1.18-u*.41;
   camera.fov=40+(targetFov-40)*u;
  }
  camera.lookAt(target);camera.rotateZ(-slide*.029+sin(t*64)*.009*shake);camera.updateProjectionMatrix();
  tracks(own,p,t,camera);
  road.userData.tick(s,t,p,camera);district.userData.tick(s,t);landmarks.userData.tick(s,t);
  renderer.render(scene,camera);
 }
 return {draw,scene,camera,reset,dispose:()=>release(scene)};
}
export function makeShow(renderer,driver){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(33,1,.04,60);
 light(scene,0);const k=makeKart(ids[driver]);scene.add(k);const map=fadeTexture('#ffffff');shadow(k,map);
 const podium=new T.Mesh(new T.CylinderGeometry(2.14,2.18,.12,64),new T.MeshPhongMaterial({color:0x3c394a,shininess:42,specular:0xb39289}));
 podium.position.y=-.065;scene.add(podium);
 const ring=new T.Mesh(new T.TorusGeometry(2.1,.018,6,64),new T.MeshBasicMaterial({color:0xffc166}));
 ring.rotation.x=-PI/2;ring.position.y=.002;scene.add(ring);
 for(let i=0;i<24;i++){
  const bar=new T.Mesh(new T.BoxGeometry(.025,.01,i%3?.12:.23),ring.material);
  bar.position.set(1.92*sin(i*PI/12),.001,1.92*cos(i*PI/12));bar.rotation.y=i*PI/12;scene.add(bar)
 }
 return {draw(t,aspect,angle,face,mode='idle'){
   const d=face?max(1.93,1.55/aspect):max(5.85,5.63/aspect);
   k.rotation.y=PI+angle;
   k.userData.tick(t,{mode,steer:0,speed:0});
   cam.position.set(0,face?1.56:2.27,d);cam.aspect=aspect;cam.lookAt(0,face?1.48:.91,0);cam.updateProjectionMatrix();renderer.render(scene,cam)
 },dispose:()=>release(scene)}
}

import {makeDinner} from './dinner.js';
export function makeParty(renderer,order){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.04,60);
 light(scene,0);const group=makeDinner(order.map(id=>ids[id]));scene.add(group);
 const tex=fadeTexture('#ffffff');
 shadow(group,tex,6.2,5.8);
 return {draw(t,aspect){
   group.userData.tick(t);cam.aspect=aspect;cam.fov=max(27,2*Math.atan(.384/aspect)*180/Math.PI);
   cam.position.set(.43*Math.sin(.49*t),2.8,6);cam.lookAt(0,1.03,-.5);cam.updateProjectionMatrix();
   renderer.render(scene,cam)
 },dispose:()=>release(scene)}
}

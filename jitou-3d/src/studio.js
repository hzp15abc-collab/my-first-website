import * as T from 'three';
import {makeBody} from './body.js';
import {makeHead} from './heads.js';
import {animate} from './motion.js';
import {makeStreet} from './street.js';
import {makePlaza} from './plaza.js';
import {makeChase} from './chase.js';
import {makeFX} from './fx.js';
const clamp=T.MathUtils.clamp;
export function studio(canvas) {
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"high-performance"});
 renderer.setClearColor(0x10192d);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(31,1.77,.06,52),fx=makeFX();
 const sky=new T.HemisphereLight(0xfff4eb,0x9890b5,1.62);
 const key=new T.DirectionalLight(0xffecd6,2.04), rim=new T.DirectionalLight(0x72afff,2.96);
 key.position.set(-1.3,3.1,4.9);rim.position.set(2.3,1.8,-3.5);
 const edge=new T.DirectionalLight(0xff6632,1.5);edge.position.set(-4,1.3,-4.5);scene.add(edge);
 const flicker=new T.PointLight(0xffffff,0,2.9,1.6);
 scene.add(sky,key,rim,fx.root);fx.root.add(flicker);
 const chase=makeChase(),plazas=[],portraits=new Map();
 // Render the exact in-game mesh under studio lights; no flat image on the face.
 function bust(id){
    if(portraits.has(id))return portraits.get(id);
    const bg=new T.Scene(),a=actor(id,0);
    const light=new T.DirectionalLight(0xffe4cc,2.3),back=new T.DirectionalLight(0x7ebeff,6.5);
    light.position.set(3.5,2.3,4);back.position.set(-2,1.6,-2.4);
    const fill=new T.DirectionalLight(0xff9747,2.55);fill.position.set(2,1,-3);
    bg.add(new T.HemisphereLight(0xfffafa,0xffcdaa,1.54),light,back,fill,a.root);
    a.root.scale.x=1;a.root.position.set(0,0,0);a.root.rotation.y=0;
    a.body.pose({hip:[0,1,0],yaw:.71,lean:.015,headTilt:-.04,lookYaw:.5,headPitch:.019,
       frontHand:[.38,1.23,.32],backHand:[-.18,1.12,.26]});
    const lens=new T.PerspectiveCamera(32,1.25,.06,8);
    lens.position.set(0,1.84,1.31);lens.lookAt(0,1.75,0);
    renderer.setSize(720,576,false);renderer.setClearColor(0x0,0);
    renderer.render(bg,lens);
    const png=canvas.toDataURL('image/png');
    bg.remove(a.root);renderer.setClearColor(0x10192d,1);
    portraits.set(id,png);return png;
 }
 let actors=[],streets=[],current=null,isView=false,actorsCache=new Map(),stage=0;
 const disk=document.createElement('canvas');disk.width=disk.height=128;
 const pen=disk.getContext('2d'),grad=pen.createRadialGradient(64,64,0,64,64,64);
 grad.addColorStop(0,'rgba(0,0,10,.94)');grad.addColorStop(.41,'rgba(0,0,5,.66)');grad.addColorStop(1,'rgba(0,0,0,0)');pen.fillStyle=grad;pen.fillRect(0,0,128,128);
 const shadowTex=new T.CanvasTexture(disk);
 function actor(id,index) {
   const code=id+index;
   if(actorsCache.has(code))return actorsCache.get(code);
   const body=makeBody(id);
   body.headMount.add(makeHead(id));
   const base=new T.Mesh(new T.PlaneGeometry(1.84,.83),new T.MeshBasicMaterial({color:0x090811,map:shadowTex,transparent:true,depthWrite:false}));
   base.rotation.x=-Math.PI/2;
   const soles=['front_shoe','rear_shoe'].map(name=>{
     const sole=new T.Mesh(new T.PlaneGeometry(.61,.34),new T.MeshBasicMaterial({color:0x040818,map:shadowTex,transparent:true,depthWrite:false}));
     sole.rotation.x=-Math.PI/2;
     return {sole,shoe:body.root.getObjectByName(name),point:new T.Vector3()};
   });
   const link={body,base,root:body.root,soles};
   actorsCache.set(code,link);return link;
 }
 let camX=0,camY=1.34,camZ=7.7,bump=0,flash=0,ratio=1,hasDrawn=false,avg=16,samples=0;
 function setup(e,street,view=false){
   isView=view;stage=street;
   for(const a of actors)scene.remove(a.root,a.base,...a.soles.map(s=>s.sole));
   actors=e.fighters.slice(0,view?1:2).map((f,i)=>actor(f.id,i));
   actors.forEach(a=>scene.add(a.root,a.base,...a.soles.map(s=>s.sole)));
   if(current)scene.remove(current.root);
   current=e.arena&&!view?(plazas[street]??=makePlaza(street)):(streets[street]??=makeStreet(street));
   chase.reset();cam.fov=31;cam.updateProjectionMatrix();
   fx.root.rotation.y=0;fx.root.position.set(0,0,0);
   scene.add(current.root);
   rim.color.setHex([0x79b8ff,0xffe0a8,0xff8f52][street]);sky.intensity=street===1?1.8:1.27;
   key.intensity=street===1?2.45:2.28;fx.root.visible=!view;fx.event({type:'round'});flicker.intensity=0;
   rim.intensity=street===1?2.4:3.95;
   edge.intensity=street===1?.65:1.55;
   camX=0;camY=1.34;camZ=7.7;bump=0;flash=0;hasDrawn=false;
   resize();
 }
 function resize(){
   const w=canvas.clientWidth||960,h=canvas.clientHeight||540;
   cam.aspect=w/h;cam.updateProjectionMatrix();
   const px=Math.min(devicePixelRatio,Math.sqrt(1850000/(w*h)),2)*ratio;
   renderer.setSize(Math.round(w*px),Math.round(h*px),false)
 }
 function event(e){
   fx.event(e);
   if(['superfinisher','superrelease','hit','block','ko'].includes(e.type)){
     const fin=(e.type==='superfinisher'&&!e.blocked)||e.type==='ko';
     bump=Math.max(bump,fin?.107:e.type==='block'?.012:.037);
     flash=fin?1:.49;
     flicker.color.set(e.color||0xffce87);
     flicker.position.set((e.x-480)*.01,(442-e.y)*.01,.66);
   }
 }
 function draw(engine,dt,{angle=0,close=false,low=false}={}){
   if(!current)return;
   // A resize clears the drawing buffer. Always resize before drawing a frame.
   if(dt>0&&dt<.22){
     avg+=(dt*1000-avg)*.06;
     if(++samples>70){
       const old=ratio;
       if(avg>26&&ratio>.63)ratio=Math.max(.62,ratio-.13);
       if(avg<18&&ratio<1)ratio=Math.min(1,ratio+.065);
       samples=0;if(old!==ratio)resize();
     }
   }
   const t=engine.elapsed,ss=engine.superScene;
   const phaseTime=engine.phaseTime;
   const pre=ss?.phase==='prelude'&&!low;
   for(let i=0;i<actors.length;i++){
     const a=actors[i],f=engine.fighters[i],y=(442-f.y)*.01;
     if(engine.arena){
       const p=engine.arena.positions[i];
       a.root.position.set(p.x,y,p.z);a.root.scale.x=1;
       a.root.rotation.y=Math.PI/2-engine.arena.yaw+i*Math.PI;
     }else{
     a.root.position.set(isView?0:(f.x-480)*.01,y,i?-.034:.034);
     a.root.scale.x=isView?1:f.facing;
     a.root.rotation.y=isView?angle:0;
     }
     a.base.position.set(a.root.position.x,.001,a.root.position.z);a.base.rotation.z=a.root.rotation.y;
     a.base.material.opacity=Math.max(.14,.79-y*.43);
     animate(a.body,f,t,engine);
     a.root.updateMatrixWorld(true);
     for(const {sole,shoe,point} of a.soles){
       point.setFromMatrixPosition(shoe.matrixWorld);
       sole.position.set(point.x+f.facing*.045,.004,point.z);
       sole.material.opacity=.94*clamp((.45-point.y)/.35,0,1);
     }
   }
   if(isView) {
     const narrow=cam.aspect<1;
     const dist=close?(narrow?2.87:2.20):(narrow?6.24:5.81);
     cam.fov=31;cam.position.set(0,close?1.8:1.24,dist);cam.lookAt(0,close?1.61:.917,0);
   }else if(engine.arena){
     const s=engine.arena,[p,q]=s.positions;
     chase.update(cam,engine,dt,low);cam.updateMatrixWorld();
     fx.root.rotation.y=Math.PI/2-s.yaw;
     fx.root.position.set((p.x+q.x)*.5,0,(p.z+q.z)*.5);
     fx.update(t,engine,cam)
   }else{
     const [a,b]=actors.map(k=>k.root.position),span=Math.abs(a.x-b.x);
     const ease=hasDrawn?1-Math.exp(-dt*10):1;
     const wantH=Math.max(3.85,(span+2.32)/cam.aspect,Math.max(a.y,b.y)+3.05);
     const z=wantH/0.55465;
     const maxPan=Math.max(.01,5.75-.5*cam.aspect*wantH);
     const middle=clamp((a.x+b.x)*.5,-maxPan,maxPan);
     const k=pre?Math.sin(Math.PI*ss.phaseTime/ss.prelude):0;
     let targetX=middle, targetY=1.31+Math.max(a.y,b.y)*.29, targetZ=z;
     if(pre){
       targetX+=(actors[ss.owner].root.position.x-middle+.84)*k;
       targetY+=.025*k;targetZ+=(3.62-z)*k;
     }else if(!low && engine.phase==='intro'){
       const f=1-clamp(phaseTime/1.78,0,1);
       targetZ+=.65*f;
     }else if(!low&&engine.phase==='ko'){
       const v=clamp(phaseTime*1.35,0,1);
       targetZ+=(Math.max(5.3,(span+1.8)/cam.aspect/.555)-z)*v;
     }
     const factor=pre?1:ease;
     camX+=(targetX-camX)*factor;camY+=(targetY-camY)*factor;camZ+=(targetZ-camZ)*factor;
     const shake=low?0:bump;const arc=!low&&engine.phase==='intro'?Math.sin(phaseTime*2.3)*Math.max(0,1-phaseTime/2)*1.35:k*(ss?.owner?-1:1)*1.29;
     cam.fov=31;cam.position.set(camX+arc+shake*Math.sin(t*185),camY+.65-.66*k+shake*Math.cos(t*133),camZ);
     cam.lookAt(camX,camY,0);
     fx.update(t,engine,cam);
   }
   bump*=Math.exp(-dt*18);flash*=Math.exp(-dt*13);flicker.intensity=low?0:flash*3.8;
   current.update(t,engine,cam);renderer.render(scene,cam);hasDrawn=true;

 }
 return {bust,setup,resize,draw,event,renderer,scene,cam,diagnostics:()=>({draw:renderer.info.render.calls,triangles:renderer.info.render.triangles,avg,ratio})};
}

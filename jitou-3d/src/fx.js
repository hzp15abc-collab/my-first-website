// Animation is read-only: attack clocks, contact points and fire order come from the engine.
import * as T from 'three';
const {cos,sin,sqrt,min,max,PI}=Math, tau=2*PI;
const fract=n=>n-Math.floor(n), hash=n=>fract(23577.51*sin(n*74.27+0.72));
const sat=n=>min(1,max(0,n)), X=x=>(x-480)/100, Y=y=>(442-y)/100;
const palette={
 nansha:0xffbc28,liangguan:0xff9620,linghun:0x36acff,jiba:0xff4a12,
 chaoluoming:0xff51dd,kun:0x915dff,baolong:0xff8338,maoshen:0xff449d
};
const ice=0x72ecff, white=0xfff4d7, sun=0xffcf37, aqua=0x1189ff, hot=0xff3f09;

// Two main draw calls. Additive strips taper across their width and have a hot core.
// Untinted projectiles and small stage props share an instanced ellipsoid pass.
function particles(parent){
 const N=2048, geo=new T.BufferGeometry(), idx=new Uint16Array(N*6);
 const pos=new T.BufferAttribute(new Float32Array(N*12),3).setUsage(T.DynamicDrawUsage);
 const rgb=new T.BufferAttribute(new Float32Array(N*16),4).setUsage(T.DynamicDrawUsage);
 const tc=new T.BufferAttribute(new Float32Array(N*8),2).setUsage(T.DynamicDrawUsage);
 for(let i=0;i<N;i++){let v=i*4;idx.set([v,v+1,v+2,v+2,v+3,v],i*6)}
 geo.setIndex(new T.BufferAttribute(idx,1));geo.setAttribute('position',pos);
 geo.setAttribute('heat',rgb);geo.setAttribute('uv',tc);
 const mat=new T.ShaderMaterial({
  depthWrite:false, transparent:true, blending:T.AdditiveBlending,
  side:T.DoubleSide,toneMapped:false,
  vertexShader:`
   attribute vec4 heat;
   varying vec4 tint;
   varying vec2 st;
   void main(){
    tint=heat; st=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec4 tint;
   varying vec2 st;
   void main(){
    float r=max(0.0,1.0-length(st));
    float q=r*r;
    float s=q*(.60+1.4*q*q);
    gl_FragColor=vec4(tint.rgb,tint.a*s);
   }`
 });
 mat.forceSinglePass=true;
 const m=new T.Mesh(geo,mat); m.frustumCulled=false;m.renderOrder=30;parent.add(m);
 let n=0;
 function quad(x,y,z,u,v,w,dx,dy,ex,ey,c,a,b,flare){
  if(n>=N||a+b<.001)return;
  const i=n++*4;
  pos.setXYZ(i,x-dx,y-dy,z);pos.setXYZ(i+1,x+dx,y+dy,z);
  pos.setXYZ(i+2,u+ex,v+ey,w);pos.setXYZ(i+3,u-ex,v-ey,w);
  tc.setXY(i,-flare,-1);tc.setXY(i+1,-flare,1);
  tc.setXY(i+2,flare,1);tc.setXY(i+3,flare,-1);
  const r=(c>>16&255)/255,g=(c>>8&255)/255,l=(c&255)/255;
  rgb.setXYZW(i,r,g,l,a);rgb.setXYZW(i+1,r,g,l,a);
  rgb.setXYZW(i+2,r,g,l,b);rgb.setXYZW(i+3,r,g,l,b)
 }
 function beam(x,y,z,dx,dy,r,c,a,tip=.1,dz=0){
  const k=r/sqrt(dx*dx+dy*dy+.000001),u=-dy*k,v=dx*k;
  if(tip>=1){quad(x,y,z,x+dx,y+dy,z+dz,u,v,u*tip,v*tip,c,a,tip===1?a*.85:.015,0);return}
  quad(x+dx*.48,y+dy*.48,z+dz*.48,x+dx,y+dy,z+dz,u*.66,v*.66,u*tip,v*tip,c,a*.83,a*.14,0);
  quad(x,y,z,x+dx*.48,y+dy*.48,z+dz*.48,u,v,u*.66,v*.66,c,a,a*.83,0)
 }
 let planeX=1,planeZ=0;
 function orient(theta){planeX=cos(theta);planeZ=sin(theta)}
 function glow(x,y,z,r,c,a,h=r){
  quad(x-r*planeX,y,z-r*planeZ,x+r*planeX,y,z+r*planeZ,0,h,0,h,c,a,a,1)
 }
 function arc(x,y,z,rx,ry,rz,start,span,width,c,a,tilt=0,steps=22){
  let u=x+rx*cos(start),v=y+ry*sin(start)+tilt*(u-x),w=z+rz*sin(start),px=0,py=0,power=0;
  for(let i=1;i<=steps;i++){
   const l=i/steps,f=start+span*l,b=x+rx*cos(f),d=y+ry*sin(f)+tilt*(b-x),e=z+rz*sin(f);
   const weight=4*l*(1-l),h=width*weight,fx=ry*cos(f),fy=rx*sin(f);
   const j=h/sqrt(fx*fx+fy*fy+.0001),nx=fx*j,ny=fy*j+nx*tilt;
   quad(u,v,w,b,d,e,px,py,nx,ny,c,power,a*weight,0);
   u=b;v=d;w=e;px=nx;py=ny;power=a*weight
  }
 }
 function ring(x,y,z,rx,ry,rz,width,c,a){
  arc(x,y,z,rx,ry,rz,-.6,4.34,width,c,a);
  arc(x,y,z,rx,ry,rz,PI-.6,4.34,width,c,a);
 }
 function end(){
  geo.setDrawRange(0,n*6); m.visible=!!n;
  if(n)for(const b of [pos,rgb,tc]){
   b.clearUpdateRanges(); b.addUpdateRange(0,n*b.itemSize*4);b.needsUpdate=true
  }
  n=0
 }
 return {beam,glow,arc,ring,end,orient}
}
function props(parent){
 const o=new T.Object3D(), col=new T.Color(), mesh=new T.InstancedMesh(
  new T.SphereGeometry(1,12,9),new T.MeshStandardMaterial({roughness:.56}),320);
 mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0;parent.add(mesh);
 function egg(x,y,z,rx,ry,rz,c,rot=0,ax=0,ay=0){
  const i=mesh.count;if(i>=320)return;
  o.position.set(x,y,z);o.scale.set(rx,ry,rz);o.rotation.set(ax,ay,rot);o.updateMatrix();
  mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,col.setHex(c));mesh.count++
 }
 function ball(x,y,z,s,t){
  egg(x,y,z,s,s,s,0xeb621b);
  for(let j=0;j<2;j++){
   const a=t+j*PI/2;
   egg(x,y,z,s*.047,s*1.007,s*1.008,0x391829,a)
  }
  for(let d=-1;d<2;d+=2)egg(x+cos(t)*s*.68*d,y+sin(t)*s*.68*d,z,s*.05,s*.764,s*.76,0x3b1f19,t)
 }
 function beast(x,y,z,f,t,cat,k=1,kick=false){
  const body=cat?0xeee3d7:0x8e5637,trim=cat?0x694638:0x432523,muzzle=cat?0xfffaf3:0xedbe85;
  const p=(u,v,w,a,b,d,c,r=0)=>egg(x+f*u*k,y+v*k,z+w*k,a*k,b*k,d*k,c,f*r);
  p(-.09,0,0,.375,.17,.165,body,-.02);
  p(-.17,.105,.038,.2,.082,.106,trim);
  p(-.5,.092,0,.22,.032,.033,trim,-.35+.2*sin(t*17));
  if(!cat)p(.19,.14,0,.13,.22,.15,body,.1);
  const h=cat?.09:.33;
  for(let j=-1;j<2;j+=2){
   p(.29,h+(cat?.128:.215),.095*j,.045,cat?.085:.16,.036,trim,.32);
   const a=t*17+j*PI/2;
   for(let b=-1;b<=1;b+=2){
    const q=kick&&b<0?1:b*(cat?.99:.55+.52*sin(a));
    const px=b*.236-.073+sin(q)*.127,py=-.09-cos(q)*.127;
    p(px,py,j*.094,.054,.18,.051,body,q);
    p(px+.146*sin(q),py-.147*cos(q),j*.094,.066,.055,.055,cat?muzzle:trim,q)
   }
  }
  p(.335,h,0,.177,.157,.164,body);
  p(.432,h-.046,0,.122,.078,.133,muzzle);
  p(.54,h-.009,.003,.029,.021,.033,cat?0xc15b76:trim);
  p(.36,h+.04,.156,.027,.034,.022,0x1e1512);
  p(.371,h+.052,.176,.009,.009,.008,0xffffff);
  if(!cat){
   p(.248,h-.185,.103,.06,.063,.059,0xffb705);
   for(let i=0;i<6;i++)p(.247+.074*cos(i*PI/3),h-.185+.074*sin(i*PI/3),.116,.044,.044,.042,0xe62127)
  }
 }
 function end(){
  mesh.visible=!!mesh.count;
  if(mesh.count){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
 }
 return {egg,beast,ball,end,reset(){mesh.count=0}}
}

export function makeFX(){
 const root=new T.Group();root.name='击打与招式';
 const {beam,glow,arc,ring,end,orient}=particles(root), models=props(root),{egg,ball,beast}=models;
 const labels=new Map(), bursts=[];
 function word(s,x,y,z,c,r){
  if(!labels.has(s)){
   const cvs=document.createElement('canvas');cvs.width=256;cvs.height=128;
   const ctx=cvs.getContext('2d');ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.font='italic 900 74px sans-serif';ctx.lineWidth=14;ctx.lineJoin='round';ctx.strokeStyle='#180d39';
   ctx.strokeText(s,128,67,226);ctx.fillStyle='#fff9cb';ctx.fillText(s,128,67,226);
   const map=new T.CanvasTexture(cvs);map.colorSpace=T.SRGBColorSpace;
   labels.set(s,{material:new T.SpriteMaterial({map,depthWrite:false}),sprites:[],count:0})
  }
  const pool=labels.get(s);
  if(pool.count>=8)return;
  if(pool.sprites.length===pool.count){const obj=new T.Sprite(pool.material);obj.renderOrder=36;root.add(obj);pool.sprites.push(obj)}
  const obj=pool.sprites[pool.count++];obj.visible=true;
  obj.position.set(x,y,z);obj.scale.set(r*2,r,1);
  glow(x,y,z,r*1.43,c,.88,r*.72)
 }
 function event(e){
  if(!e)return;
  if(e.type==='round'||e.type==='fight'){bursts.length=0;return}
  if(!['hit','block','clash','superrelease','dodge'].includes(e.type)||!Number.isFinite(e.x+e.y))return;
  if(bursts.length>=18)bursts.shift();
  bursts.push({e,age:0,seed:e.x+e.y+e.type.length*80,
   life:e.finisher?.54:e.super?.31:e.type==='dodge'?.19:.28})
 }
 function burst(b){
  const {e,seed}=b,q=sat(b.age/b.life),p=1-(1-q)*(1-q),alpha=1-q;
  const x=X(e.x),y=Y(e.y),z=.26,shield=e.type==='block',d=e.facing||1,finish=e.finisher;
  const c=shield?ice:typeof e.color==='string'?parseInt(e.color.slice(1),16):(e.color??sun);
  if(e.type==='dodge'){
   for(let j=0;j<6;j++)beam(x-.6,y+j*.2-.4,-.13,1.1,.02,.036,c,alpha*.5);
   return
  }
  const s=finish?1.72:e.type==='superrelease'?1.43:e.super?1.05:shield?.84:1;
  const bright=shield?0x91f4ff:white;
  glow(x,y,z,.67*s,c,alpha*alpha*1.35);
  glow(x,y,z,.34*s,bright,alpha*alpha*1.64);
  const radius=s*(.09+p*.58);
  ring(x,y,z,radius*(shield?.44:1),radius,shield?.33:.02,.06*s*alpha,c,alpha*.85);
  if(finish||shield){
   glow(x,y,z,1.6*s,bright,alpha,.063*s);
   ring(x,y,z,radius*1.35,radius*.32,radius*.72,.031,c,alpha);
  }
  for(let j=0;j<(finish?32:shield?11:18);j++){
   const a=hash(j+seed)*tau,k=hash(71*j+seed),vx=cos(a)*s,vy=sin(a)*s;
   const r=(.1+p*(.24+k*.72)),dx=vx*r+(shield?-.05:.17)*p*d,dy=vy*r-.37*q*q;
   const l=(.10+k*.31)*alpha;
   beam(x+dx,y+dy,z+.31*sin(j)*q,-vx*l,-vy*l,.026+.018*k,j%3?c:bright,alpha*1.7)
  }
 }
 function projectile(p,t){
  const x=X(p.x),y=Y(p.y),z=(p.depth||0)+.09,d=p.facing,id=p.characterId,s=p.size/100,c=palette[id]||sun;
  const f=p.finisher?1.3:1;
  glow(x,y,z-.21,s*2.4,c,.91);
  for(let j=0;j<7;j++){
   const a=t*14+2.399*j,b=.52+.46*cos(a*.7),h=sin(a);
   beam(x-d*s*.15,y+s*h*.79,z+cos(a)*s,-d*(.32+b*.65)*f,h*.052,s*.225,j%3?c:white,.65)
  }
  if(p.prop==='words')word(p.words[p.sequence%p.words.length],x,y,z,c,.52);
  else if(id==='linghun'){
   glow(x,y,z,s*1.35,ice,1.38);
   glow(x,y,z,s*.76,white,1.5);
   for(let j=0;j<4;j++){
    const a=t*23+j*1.46;
    arc(x,y,z,s*.86,s*1.03,.2,a,PI*1.7,.052,j%2?ice:aqua,1.5,.35*sin(a));
   }
   for(let j=0;j<3;j++){
    let a=t*18+j*tau/3,u=x,v=y;
    for(let i=1;i<=11;i++){
     const dy=y+sin(a+i*.53)*s*1.1*(1-i/12),dx=x-d*f*i*.095;
     beam(u,v,z,dx-u,dy-v,.032,j%2?ice:aqua,(1-i/12)*.98,1);
     u=dx;v=dy;
    }
   }
  }else if(id==='kun')ball(x,y,z,s*.92,-t*12*d);
  else if(id==='nansha'){
   for(let j=-1;j<=1;j++){
    const a=j*.39+t*13,xx=x-j*j*s*.76*d,yy=y+j*s*.69;
    egg(xx,yy,z,s*.65,s*.25,s*.22,0x392619,a);
    egg(xx,yy,z+s*.186,s*.57,s*.082,s*.05,0xffdfa1,a)
   }
  }else if(id==='chaoluoming'){
   const u=s*.88;
   for(let j=-1;j<2;j+=2){
    egg(x+j*u*.43,y+j*.16*u-u*.39,z,u*.39,u*.29,u*.17,0xff7adb,.35);
    egg(x+j*u*.43+u*.282,y+j*.16*u+u*.14,z,.031,u*.63,.026,0xffb6f6)
   }
   egg(x+u*.282,y+u*.68,z,u*.59,.045,.031,0xff63ff,.32);
   for(let j=0;j<3;j++)arc(x,y,z,d*s*(1+j*.41),s*1.64,.03,-.86,1.72,.039,j%2?c:white,.85)
  }else if(p.skill==='food'){
   egg(x,y,z,.258,.14,.258,0x37aac7);egg(x,y+.088,z,.244,.052,.244,0xfff1c7);
   for(let j=0;j<11;j++)egg(x+sin(j*3.5)*.14,y+.13+.051*cos(j),z+.095*cos(j*3.5),.057,.044,.044,j%2?0x933620:0xd89536,t+j)
  }else if(p.skill==='shop'){
   egg(x,y,z,.146,.206,.146,0xdd9448);egg(x,y+.168,z,.156,.05,.156,0xffefce);
   egg(x+.032,y+.239,z,.016,.11,.016,0xf34182,-.28);
   for(let j=0;j<8;j++)egg(x+.108*sin(j*2),y-.069-.045*cos(j),z+.09,.027,.027,.027,0x34181b)
  }else if(id==='baolong'||id==='maoshen'){
   const cat=id==='maoshen';beast(x,y+.02*sin(t*16),z,d,t,cat,cat?.88:1.12)
  }
 }
 function charge(x,y,c,t,amp,id,f,pre){
  glow(x,y+.055,.015,1.01,c,.85*amp,.19);
  glow(x,y+.89,-.34,.92,c,.34*amp,1.43);
  for(let i=0;i<16;i++){
   const u=fract(t*1.54+hash(31*i)),sx=cos(i*2.37+t*3),sz=sin(i*2.37+t*3);
   beam(x+sx*(.68-u*.26),y+u*1.93,sz*.39,-sx*.068,.07+.29*hash(i),.025,i%6?c:white,(1-u)*amp);
  }
  for(let i=0;i<2;i++){
   const a=t*6+i*PI;
   arc(x,y+.14+sin(a)*.07,0,.7,.12,.59,a,4.18,.05,c,amp,.07,30)
  }
  if(!pre)return;
  const h=id==='kun'?1.15:1.55,xx=x+(id==='kun'||id==='maoshen'?.36:.5)*f;
  glow(xx,y+h,.10,.7*amp,c,.96);
  glow(xx,y+h,.14,.2*amp,white,1.28);
  for(let i=0;i<5;i++){
   const a=t*(i%2?4:-4)+i*2.1;
   arc(x,y+1,-.28,.85+i*.18,.85+i*.18,.12,a,1.76,.045,c,.84)
  }
  for(let i=0;i<14;i++){
   const u=fract(t*1.33+hash(i*11)),sx=cos(i*2.37),sz=sin(i*2.37);
   beam(xx+sx*u*1.32,y+h+sz*u*1.32,.06,-sx*.32,-sz*.32,.023,i%2?c:white,(1-u)*amp);
  }
 }
 function flame(x,y,d,t,a){
  for(let i=0;i<45;i++){
   const s=fract(i*.618+t*3.26),u=x+d*(.45+s*1.26),v=y+.155*s*s+sin(i*12.35+t*17)*s*.34;
   const k=.09+.27*s, strength=sat(1.18-s);
   glow(u,v,.13+sin(i)*.1,k*1.36,hot,.64*strength*a,k*.95);
   glow(u+d*.113,v+.034,.19,k*1.31,i%3?hot:sun,a*strength*.85,k*.48);
   beam(u,v,.19,(.25+s*.12)*d,s*.22*hash(i),.015,sun,a*.82*(1-s))
  }
  glow(x+d*.85,y,.18,.67,white,a,.215);
 }
 function fighter(f,t,engine){
  const x=X(f.x),y=Y(f.y),d=f.facing,id=f.id,c=palette[id]||sun,m=f.attack;
  const pre=engine.superScene?.phase==='prelude'&&engine.superScene.owner===f.index;
  if(f.state==='charge'||f.power>=100||pre)
   charge(x,y,c,t,pre?.8+.57*sat(engine.superScene.t):f.state==='charge'?.97:.33,id,d,pre);
  if(!m||pre)return;
  const superMove=m.key==='super',project=m.activeEnd<0;
  const start=project?.09:m.activeStart-.068,stop=project?m.projectileTimes.at(-1)+.15:m.activeEnd+.11;
  if(m.t<start||m.t>stop)return;
  const age=m.t-start,progress=sat(age/(stop-start)),a=sat(age*20)*sat((stop-m.t)*10);
  const h=y+m.height*.01;
  if(m.key==='kick'){
   arc(x+.39*d,h,.20,.88*d,.46,0,1.52-progress*1.58,-1.6,.051,white,a*.49);
   arc(x+.32*d,h,.19,.88*d,.46,0,1.52-progress*1.58,-1.6,.072,c,a*.51)
  }else if(m.key==='punch'){
   for(let i=-1;i<=1;i++)beam(x+.95*d,h+.093*i,.15,-d*.54,.032,.024,i?c:white,a*.65)
  }else if(m.kind==='flame'){
   flame(x,h,d,t,a)
  }else if(m.kind==='uppercut'){
   for(let i=0;i<4;i++)arc(x+d*.15,h,.09,d*(.68+i*.06),1.26,0,-2.42+progress*1.84,2.72,.069,i===1?white:c,a*1.02,.31*d)
  }else if(m.kind==='spin'){
   for(let i=0;i<5;i++){
    const rot=t*14+i*1.8,yr=y+.34+i*.23;
    arc(x,yr,.01,1.29-i*.06,.135,.69,rot,4.6,.087,i===3?white:c,a,.075,32);
    if(id==='liangguan'){
     for(let j=0;j<4;j++)glow(x+cos(rot+j*.61)*1.08,yr+.17*sin(t*22+j),sin(rot+j*.61)*.84,.053,white,a)
    }
   }
  }else if(project){
   const u=x+.7*d;
   glow(u,h,.1,.38,c,.78*a);
   for(let i=0;i<2;i++)arc(u,h,.11,.24*d,.32,.15,t*14+i*PI,3.4,.064,i?c:white,a)
  }else{
   const r=superMove?1.3:1;
   for(let i=0;i<9;i++){
    const q=fract(i*.227+t*4.5);
    beam(x+d*(.15+q)*r,h+.45*sin(i*11+t*12),.11*cos(i),-d*(.56+q),-.035,.048,i%3?c:white,a*.84*(1-q*.74))
   }
   if(id==='jiba')flame(x,h,d,t,a*.81);
   if(id==='maoshen')for(let j=0;j<3;j++)
    arc(x+d*(.35+j*.126),h,.24,.59*d,.72,.03,.94+.2*sin(t*29),-2.1,.068,j===1?white:c,a*1.04,-.29*d);
   if(id==='baolong'&&(m.skill==='hoof'||superMove)){
    const k=superMove?.74:.96;beast(x+.74*d,y+.39,.26,-d,t,false,k,true)
   }
   if(id==='liangguan')for(let i=0;i<21;i++){
    const u=fract(i*.618+2.2*t),z=sin(i)*.16;
    glow(x+d*(u+.42),h+cos(i*7)*.46+u*.22,z,.022+.07*u,i%2?sun:white,a)
   }
  }
 }
 // Low-opacity signature flourishes behind the fight plane. These never collide.
 function theme(scene,f,t){
  const id=f.id,c=palette[id],x=X(f.x),d=f.facing;
  const a=sat(scene.t*3)*.75;
  if(!a||!c)return;
  for(let j=0;j<3;j++){
   const r=.36+j*.29+.07*sin(t*8);
   ring(x,.075,0,r,.06,r,.025,c,a)
  }
  if(id==='linghun'){
   for(let i=0;i<7;i++){
    const angle=t*2+i*tau/7,u=x+1.75*cos(angle),v=1.34+1.17*sin(angle);
    glow(u,v,-.52,.29,ice,a);
    beam(u,v,-.52,sin(angle)*.51,-cos(angle)*.27,.063,aqua,a);
    glow(i*1.65-4.9,.1,-.57,1.23,aqua,a*.71,.57)
   }
  }else if(id==='jiba'){
   for(let i=0;i<46;i++){
    const u=i*.22-5,v=fract(hash(i*17)+t*(.3+.25*hash(i))),h=.74+.37*sin(12*t+i*2.37);
    glow(u,.09,-.38,.42,hot,a*.63,h);
    beam(u,.08,-.35,.09*sin(t*17+i),h,.18,hot,a*.86);
    beam(u+sin(t+i)*.14,.02+v*3.62,-.9,.025,.081,.028,i%2?sun:hot,a*(1-v))
   }
  }else if(id==='chaoluoming'){
   for(let i=0;i<3;i++)beam(i*3-3,4.62,-1.3,sin(1.8*t+i)*1.98,-4.62,.055,i%2?c:aqua,a*.4,14);
   for(let j=0;j<6;j++){
    const r=fract(t*.47+j/6);
    arc(x,1.2,-.49,5.8*d*r,4.2*r,.04,-1.46,2.92,.056,j%2?c:ice,a*(1-r))
   }
  }else if(id==='liangguan'){
   for(let i=0;i<16;i++){
    const u=i*.67-5+.23*sin(t*2+i),v=fract(t*.26+i*.618)*4.33,r=.051+.096*hash(i);
    arc(u,v,-.78,r,r,.03,.38,4.97,.026,white,a*.77,0,10);
    glow(u-.39*r,v+.54*r,-.72,r*.54,sun,a)
   }
  }else if(id==='nansha'){
   for(let i=0;i<27;i++){
    const u=(i*.39+t*.84)%10.46-5.23,v=4.6*fract(hash(i)-t*.46);
    beam(u,v,-.57,-.22,.41,.022,sun,a*.64);
    egg(u,v,-.54,.094,.026,.026,0xffd778,-1.03);
    egg(u,v,-.517,.067,.008,.008,0x55320c,-1.03)
   }
  }else if(id==='kun'){
   ring(0,.05,0,1.08,.04,1.08,.035,c,a);
   for(let i=-1;i<=1;i+=2)beam(-4.65,.065,i*1.53,9.3,0,.03,c,a,1);
   beam(0,.052,-1.49,.003,0,.023,c,a,1,2.98);
   for(let i=0;i<6;i++)glow(i*2-5,1+.84*sin(t*5+i),-1,.29,c,a*.77)
  }else if(id==='maoshen'){
   for(let i=0;i<9;i++){
    const u=i*1.21-4.9,v=1.57+sin(i+t*3.4);
    glow(u,v,-.84,.18,c,a,.13);
    for(let j=0;j<4;j++)glow(u+(j-1.5)*.088,v+.22-.043*(j-1.5)**2,-.84,.068,c,a,.087)
   }
  }else if(id==='baolong'){
   for(let i=0;i<26;i++)beam((fract(t*.41+hash(i))*10-5)*d,.1+i*.12,-.55,-d*1.34,-.074,.021,c,a)
  }
 }
 let lastTime=0;
 function parentAngle(dir){return root.rotation.y+Math.atan2(dir[2],dir[0])}
 function update(t,engine,camera){
  const dt=t-lastTime;lastTime=t;
  if(dt<0||dt>1)bursts.length=0;
  // Face the sprite core toward the chase camera without rotating trajectories.
  const dir=camera?.matrixWorld?.elements;
  orient(engine.arena&&dir?parentAngle(dir):0);
  models.reset();
  for(const pool of labels.values()){pool.count=0;for(const obj of pool.sprites)obj.visible=false}
  for(const f of engine.fighters||[])fighter(f,t,engine);
  for(const p of engine.projectiles||[])projectile(p,t);
  for(let i=bursts.length-1;i>=0;i--){
   const b=bursts[i];if(b.age>=b.life){bursts.splice(i,1);continue}
   burst(b);b.age+=min(.125,max(0,dt))
  }
  const scene=engine.superScene;
  if(scene&&engine.fighters?.[scene.owner]&&!engine.reducedMotion)theme(scene,engine.fighters[scene.owner],t);
  models.end();end()
 }
 return {root,event,update}
}

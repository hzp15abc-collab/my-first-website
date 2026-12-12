// Procedural portrait sculpts. The profile and facial landmarks are in 1/1000 scene units.
// The head has no dependency on photos, images, UV maps or drawing contexts.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const PI=Math.PI,TAU=2*PI,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const lerp=(a,b,x)=>a+(b-a)*x;
const gauss=(x,y,w,h)=>{
  const d=x*x/(w*w)+y*y/(h*h);
  return d<9?Math.exp(-d):0;
};
const {abs,sin,cos,sqrt,pow}=Math;
// head width, jaw breadth, cheek fullness, bridge height, nose width, eye
// distance, eye aperture, canthus slant, brow pitch, lip width, smile, opening
const cast={
 jiba: [[1,1.026,1,1.02,1.09,38,.81,1.4,2,30,-1,10.4],0xe88d69,0x1b1520,0x392332],
 linghun: [[1.08,1.17,1.43,.95,1.17,37,.55,.2,.9,34,2.1,5.2],0xf6a87e,0x201620,0x19131d],
 nansha: [[.967,.94,.91,.94,.97,37,.79,2,3,34,5.2,2.1],0xed9871,0x15121b,0x171421],
 liangguan: [[1,1.094,1.05,1.08,.93,37,.87,2.4,4.6,34,4.1,1.7],0xf9b08b,0x1a1218,0],
};
// Horizontal sections from chin to crown: elevation, half-width, half-depth, axial centre.
const profile=[
 [-155,0,0,87],[-151,24,19,81],[-142,44,38,70],[-128,64,58,52],
 [-109,79,84,25],[-90,88,102,6],[-68,94,110,1],[-46,101,115,-2],
 [-32,103,119,-5],[-14,104,120,-8],[3,105,124,-8],[24,106,123,-8],
 [48,105,120,-7],[70,100,114,-8],[91,90,104,-10],[110,74,88,-12],
 [125,50,62,-15],[135,25,34,-16],[139,0,0,-17]
];
function interpolate(y){
 let i=0;while(i<profile.length-2&&profile[i+1][0]<y)i++;
 const a=profile[i],b=profile[i+1],f=clamp((y-a[0])/(b[0]-a[0]));
 const l=profile[Math.max(0,i-1)],r=profile[Math.min(profile.length-1,i+2)],d=b[0]-a[0];
 const sample=k=>a[k]+(b[k]-a[k])*f*f*(3-2*f)
    +(b[k]-l[k])/(b[0]-l[0])*f*(1-f)*(1-f)*d
    -(r[k]-a[k])/(r[0]-a[0])*f*f*(1-f)*d;
 return [sample(1),sample(2),sample(3)];
}
function grid(n,m,sample){
 const positions=[],indices=[];
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   positions.push(...sample(i/n,j/m));
   if(i===n||j===m)continue;
   const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;
   indices.push(a,b,c,b,d,c);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();return g;
}
const headTemplates=new Map();
// Batch by finish. Colour is assigned per vertex, including occlusion in folds.
function builder(parent,low){
 const bins=[[],[],[],[]];
 let facialPart='';
 const flex=(part='')=>{facialPart=part};
 function add(g,tone,shine=false){
   const pts=g.attributes.position,paint=new Float32Array(pts.count*3);
   const c=typeof tone==='function'?null:new T.Color(tone);
   for(let i=0;i<pts.count;i++){
     const q=c||tone(pts.getX(i)*1000,pts.getY(i)*1000,pts.getZ(i)*1000);
     q.toArray(paint,i*3);
   }
   g.setAttribute('color',new T.BufferAttribute(paint,3));g.deleteAttribute('uv');
   if(facialPart && !low) {
     g.userData.part=facialPart;
     bins[2].push(g)
   } else bins[low?0:Number(shine)].push(g);
 }
 function ball(x,y,z,w,h,d,tone,rotation=[0,0,0],res=10,shine=0){
   if(low)res=6;
   const g=new T.SphereGeometry(1,res,Math.max(4,res*.66|0));g.scale(w,h,d);
   g.rotateX(rotation[0]);g.rotateY(rotation[1]);g.rotateZ(rotation[2]);g.translate(x,y,z);add(g,tone,shine)
 }
 function strand(nodes,r,tone,segments=8,shine=1){
   const line=new T.CatmullRomCurve3(nodes.map(b=>new T.Vector3(...b)));
   if(low) segments=Math.max(2,segments*.55|0);
   line.arcLengthDivisions=segments*2;
   add(new T.TubeGeometry(line,segments,r,low?3:5,false),tone,shine);
 }
 function flush(){
   bins.forEach((list,i)=>{
    if(!list.length)return;
    const m=new T.MeshStandardMaterial({vertexColors:true,roughness:[.76,.34,.62,.22][i],metalness:i===1?.26:0,side:T.DoubleSide});
    if(i===3) {m.transparent=true;m.depthWrite=false;m.opacity=.115;m.forceSinglePass=true;}
    const mesh=new T.Mesh(mergeGeometries(list),m);
    mesh.name=['sculpt','frames','expression','lenses'][i];
    if(i===2) mesh.userData.parts=list.map(g=>[g.userData.part,g.attributes.position.count]);
    parent.add(mesh);for(const g of list)g.dispose()
   })
 }
 function lock(points,r,tone){
    const line=new T.CatmullRomCurve3(points.map(b=>new T.Vector3(...b)));
    line.arcLengthDivisions=12;
    const segments=low?4:points.length>=5?8:5;
    const g=new T.TubeGeometry(line,segments,r,4,false);
    const pos=g.attributes.position,P=new T.Vector3();
    for(let j=0;j<=segments;j++){
      const t=j/segments,c=line.getPointAt(t);
      const taper=(.38+.60*sin(PI*t))*smooth(0,.16,t)*(1-smooth(.58,1,t));
      for(let i=j*5;i<j*5+5;i++){
        P.fromBufferAttribute(pos,i).sub(c).multiplyScalar(taper).add(c);
        pos.setXYZ(i,P.x,P.y,P.z);
      }
    }
    // Preserve continuous radial normals at the cut edge of the tube.
    add(g,tone);
 }
 return {add,ball,strand,lock,flush,low,flex};
}
const dark=(color,q=.47)=>new T.Color(color).multiplyScalar(q).getHex();
function face(id,draw,rand){
 const [shape,tone,hair,frame]=cast[id];
 const [width,jaw,cheek,bridge,nose,distance,aperture,tilt,pitch,mouth,smile,opening]=shape;
 const shadowTone=new T.Color(0x43303f),blushTone=new T.Color(0xd8544b);
 const beard=id==='nansha',tan=new T.Color(tone);
 const boneY=-17, lipY=id==='jiba'?-99:-96;
 const shadowed=id!=='liangguan';
 const roundness=y=>width*(lerp(jaw,1,smooth(-126,-50,y))+(jaw-1)*.16*gauss(0,y+104,1,16)
    +(cheek-1)*.14*gauss(0,y+69,1,22));
 function surface(x,y,back=false,ring=interpolate(y),scale=roundness(y)){
  const [w,d,c]=ring;
  // Collapse every longitude of the terminal rings to a single point.
  if(w<.001)return c;
  const s=clamp(x/(w*scale),-1,1),k=sqrt(Math.max(0,1-s*s)),r=abs(x)/width;
  if(back)return c-k*d*(1-.34*smooth(-56,-115,y));
  const g=(px,py,sx,sy)=>gauss(r-px,y-py,sx,sy);
  return c+k*d+k*(.29*d*s*s+7.2*cheek*g(55,-55,39,34)-8.2*g(distance,-16,23,14)+4.8*g(39,1,28,13)
    +(3.7+(jaw-1)*11)*g(72,-98,21,23)-1.4*g(63,-81,17,18)
    +3.1*g(59,-32,18,19)-3*g(68,-6,11,21)
    +bridge*(15*g(0,-38,13*nose,33)+20*g(0,-58,15*nose,16)+4*g(0,-67,5*nose,9))
    +13*g(15*nose,-64,8*nose,9)-3*g(23*nose,-64,6,9)
    +7*g(0,-98,37,21)+2.8*g(5,-81,3,10)-3*g(0,-115,20,6)
    +6*g(0,-133,30,16)+3*g(0,10,12,17)-.05*smile*g(40,-93,21,12));
 }
 function skin(x,y,z){
   const g=(px,py,sx,sy)=>gauss(abs(x)-px,y-py,sx,sy),front=smooth(0,82,z);
   let shade=.85+.18*front-.24*smooth(43,78,y)-.23*smooth(-103,-149,y);
   shade-=.22*smooth(76,110,abs(x)/width)*smooth(-90,-28,y);
   shade+=front*(.14*g(51,-42,22,18)+.12*g(0,-45,9,36)+.15*g(0,-134,28,12));
   shade-=front*(.33*g(distance,-14,27,15)+.26*g(17,-46,9,17)+.081*g(49,-75,20,20)
     +.48*g(0,-73,21,5)+.16*g(23,-64,6,9)+.22*g(0,-114,26,7)+.22*g(mouth,-96+smile,7,8)+.13*g(0,1,13,12));
   const blush=front*(.27*g(56,-48,25,22)+.25*g(0,-59,17,15)+.18*g(0,-98,39,19)+.15*g(39,-18,27,17));
   const col=tan.clone().lerp(blushTone,blush);
   shade*=.98+.026*sin(x*11.4+y*3.23+z*.13)+.08*g(0,29,54,20);
   if(shadowed) {
      const shadow=.098*smooth(-72,-95,y)*(1-g(0,-97,41,25))*front;
      col.lerp(shadowTone,shadow);
   }
   if(id==='jiba') shade*=1-.20*g(8,11,2,13);
   if(beard)col.lerp(new T.Color(0x41323a),.38*smooth(-116,-151,y)*front);
   if(frame)shade-=front*(.08*g(38,-45,32,3.5)+.07*g(27,-8,43,6));
   return col.multiplyScalar(shade);
 }
 // Distribute extra rings along the facial plane to resolve nose and cheek contour.
 let ring,scale;
 draw.add(grid(draw.low?36:86,draw.low?29:68,(u,v)=>{
   const p=(u-.5)*TAU,a=p-.48*sin(p),y=294*v-155;
   if(u===0){ring=interpolate(y);scale=roundness(y)}
   const x=ring[0]*sin(a)*scale;
   return [x*.001,y*.001,surface(x,y,cos(a)<0,ring,scale)*.001]
 }),skin);
 const pos=(x,y,z)=>[x*.001,y*.001,z*.001];
 const point=(x,y,dz=0)=>pos(x,y,surface(x,y)+dz);
 const path=(samples,fn,size,color,shine=0)=>{
   const nodes=Array.from({length:samples+1},(_,i)=>fn(i/samples));
   draw.strand(nodes,size*.001,color,samples,shine);
 };
 const eyeW=20.1;
 for(const sign of [-1,1]){
   const sq=sign*width;
   const inner=dark(tone,.55),lip=dark(tone,.73);
   draw.ball(.101*sq,-.039,-.004,.021,.037,.019,dark(tone,.82),[.21,-sign*.38,-sign*.18],13);
   draw.ball(.112*sq,-.037,.006,.009,.024,.011,inner,[.24,-sign*.25,-sign*.19]);
   draw.ball(.109*sq,-.055,.015,.009,.012,.006,dark(tone,.83));
   path(12,t=>{const a=-2+t*4.7;return pos(sq*(111+8*cos(a)),-37+29*sin(a),9+5*cos(a)-4*sin(a))},3.4,tone);
   path(8,t=>pos(sq*(110+4*sin(t*PI)),-51+28*t,18-4*t),2.4,lip);
   path(8,t=>pos(sq*(110+6*t),-42+17*t,18-6*t),1.8,lip);
   // Ellipsoidal tip blended into the axial form, with flared alae and apertures.
   draw.ball(.014*nose*sign,-.063,.116,.008*nose,.0068,.0096,skin,[0,.20*sign,0],13);
   draw.add(grid(draw.low?5:11,draw.low?2:4,(u,v)=>{
     const a=u*2-1,x=sign*nose*(12.4+a*5.65),y=-68.5+1.25*a+sqrt(1-a*a)*(v*2-1)*2.25;
     return point(x,y,.94);
   }),0x572921);
   path(8,t=>point(sign*nose*(19+3*sin(t*PI)),-58-11*t,.36),.39,dark(tone,.62));
   function eyelid(t){
     const q=1-t*t,x=sq*(distance+eyeW*t), y=boneY+t*tilt;
     return [x,y-q*6*aperture*(1+.21*t),y+q*8.2*aperture*(1-.11*t)]
   }
   function cornea(x,y){
     const a=(abs(x)/width-distance)/eyeW,b=(y-boneY)/21;
     return surface(x,y)+1.5+(1-a*a)*6.55-4*b*b;
   }
   const white=new T.Color(0xffecda),red=new T.Color(0xd87361);
   // The globe sits inside the socket. Its visible dome and iris terminate at the lids.
   draw.flex('eye');
   draw.add(grid(draw.low?8:20,draw.low?2:6,(u,v)=>{
     const [x,lo,hi]=eyelid((2*u-1)*sign),y=lerp(lo,hi,v);
     return pos(x,y,cornea(x,y));
   }),(x,y)=>white.clone().lerp(red,smooth(13,20,abs(abs(x)/width-distance))*.49).multiplyScalar(1-smooth(boneY,boneY+7,y)*.39),2);
   const ex=sq*(distance-1.35),ey=boneY+1.1;
   // Iris and pupil are separate domed, lid-clipped surfaces.
   function iris(size,depth,tone){
     draw.add(grid(draw.low?8:16,draw.low?2:6,(u,v)=>{
       const a=u*2-1,x=ex+size*a;
       const [,lo,hi]=eyelid((abs(x)/width-distance)/eyeW);
       const r=size*sqrt(Math.max(0,1-a*a));
       const y=lerp(clamp(ey-r,lo,hi),clamp(ey+r,lo,hi),v);
       return pos(x,y,cornea(x,y)+depth);
     }),tone,2);
   }
   iris(8.8,.38,0x160f13);if(!draw.low){iris(7.9,.61,(x,y)=>new T.Color(0x603525).multiplyScalar(.76-.44*(y-ey)/8));
   iris(5.7,.90,0x100d12);}
   if(aperture>.45)draw.ball((ex-2.7)*.001,(ey+1.27)*.001,(cornea(ex-2.7,ey+1.27)+1.28)*.001,.0018,.0014,.0014,0xfff9e3,[0,0,0],7,2);
   if(!draw.low && aperture>.7)draw.ball((ex+3.3)*.001,(ey-2.7)*.001,(cornea(ex+3.3,ey-2.7)+1)*.001,.0009,.0007,.0006,0xfff3cc,[0,0,0],5,2);
   for(const side of [1,-1]){
     draw.flex('lid');
     draw.add(grid(draw.low?8:20,draw.low?2:4,(u,v)=>{
       const t=(2*u-1)*sign,[x,lo,hi]=eyelid(t),y=side===1?hi:lo;
       const yf=y+v*side*(6+(1-t*t)*3);
       return pos(x,yf,lerp(cornea(x,y)+.33,surface(x,yf)-.45,v)+1.4*sin(v*PI))
     }),side===1?dark(tone,.74):dark(tone,.84));
     draw.flex('lash');
     path(16,u=>{const [x,lo,hi]=eyelid(2*u-1),y=side===1?hi:lo;return pos(x,y,cornea(x,y)+.76)},side===1?1.32:.67,side===1?0x311919:0x9a4f3c);
   }
   draw.flex('fold');
   path(12,u=>{
     const [x,,hi]=eyelid((2*u-1)*.9),y=hi+4.6;return pos(x,y,lerp(cornea(x,hi),surface(x,y),.4)+1.3);
   },.67,dark(tone,.46));
   draw.flex('brow');
   const brow=t=>[sq*(13+53*t),5.5+pitch*t*1.48+5.5*sin(PI*t*.94)+(id==='liangguan'?sign*1.7:0)];
   draw.add(grid(draw.low?8:21,draw.low?2:4,(u,v)=>{
     const t=sign>0?u:1-u,[x,yy]=brow(t);
     const h=(id==='liangguan'?5:id==='jiba'?4.16:4.6)*(.76+.37*sin(t*PI))*(1-smooth(.57,1.09,t));
     const y=yy+h*(v*2-1);
     return point(x,y,1.05+1.18*sin(v*PI))
   }),(x,y)=>new T.Color(id==='jiba'?0x674136:0x462b25).lerp(new T.Color(0x221319),smooth(12,22,abs(x))*(1-smooth(45,63,abs(x)))*.8));
   if(!draw.low)for(let i=0;i<17;i++){
     const left=rand()*.87, length=.085+rand()*.12, depth=rand()*3.8;
     draw.lock(Array.from({length:4},(_,i)=>{const u=i/3,t=left+u*length,[x,y]=brow(t);return point(x,y-3+depth+u*(4-depth*.6),2.59)}),.00077,i%4?0x342320:0x201317);
   }
   draw.flex();
 }
 // The lip margins, oral cavity, visible teeth and lip roll follow the same arc.
 function lips(t){
   const q=1-t*t,x=t*mouth, y=lipY+t*t*smile+(id==='liangguan'?1.57:beard?2:0)*t-.52*cos(t*PI*2);
   const r=opening*pow(Math.max(q,0),.78);
   return [x,y-r*.56,y+r*.44,q]
 }
 draw.flex('mouth');
 if(opening>0)draw.add(grid(draw.low?8:28,draw.low?2:5,(u,v)=>{const [x,lo,hi]=lips(u*2-1);return point(x,lerp(lo,hi,v),1.5)}),0x36171a);
 for(const side of [-1,1]){
   draw.add(grid(draw.low?8:28,draw.low?2:5,(u,v)=>{
     const t=2*u-1,[x,lo,hi,q]=lips(t);
     const h=(side>0?6.1+1.2*sin(abs(t)*PI*2.4):6.8)*pow(Math.max(q,0),.66);
     const y=(side>0?hi:lo)+v*h*side;
     return point(x,y,.8+q*(4.2*(1-v)+3.2*sin(PI*v)))
   }),side>0?0xb55e4d:0xd67562);
 }
 if(opening>4){
   draw.add(grid(draw.low?8:23,draw.low?2:3,(u,v)=>{
     const t=(2*u-1)*.86,[x,lo,hi,q]=lips(t);
     return point(x,hi-(hi-lo)*(.29)*v,2.4+q*.34);
   }),0xffe3c2);
 }
 draw.flex();
 if(beard&&!draw.low){
   // The seed and faint chin stubble follow Nansha's reference.
   for(let i=0;i<92;i++){
     let x=(rand()+rand()-1)*29,y=-146+rand()*17+.008*x*x;
     path(2,u=>point(x+.73*u,y+2.5*u,.62),.49,dark(tone,.24));
   }
   draw.flex('seed');
   draw.ball(.023,-.099,.118,.0042,.0101,.0031,0xffda79,[.52,-.56,-.7],11);
   draw.strand([[.017,-.105,.120],[.023,-.099,.123],[.030,-.092,.123]],.00049,0x854420,5,0);
   draw.flex();
 }
 if(frame){
   const large=id==='jiba', round=id==='linghun';
   const mainR=round?.0036:large?.00228:.00206;
   const h=large?.034:round?.032:.0232, middle=large?-.027:round?-.022:-.020;
   const bridgeY=large?-.01:-.008;
   const bronze=0xc09372;
   for(const sign of [-1,1]){
     const sq=sign*width;
     const lens=(a,k=1)=>{
       const box=q=>Math.sign(q)*pow(abs(q),round?.74:large?.58:.55),dy=box(sin(a)),dx=box(cos(a));
       const x=.045+(.0375+(round?.002:.0015)*dy)*dx*k;
       return [sq*x,middle+h*dy*k+.0027*dx*k,.137-x*x*2.37-.003*k*k+.002*dy*k];
     };
     if(!draw.low) {
       draw.add(grid(36,5,(u,v)=>lens(u*TAU,v)),(x,y,z)=>{
         const glint=smooth(5,0,abs(x*.5-y-7));
         return new T.Color(large?0x904824:0x376a8a).lerp(new T.Color(0xfbf5ed),glint+.23*smooth(-25,5,y));
       },3);
       const line=Array.from({length:4},(_,j)=>lens(PI*(.18+.19*j/3),.925));
       draw.lock(line,.00073,large?0xf8cea3:0xabcee3);
     }
     path(32,t=>lens(t*TAU),mainR*1000,large?(x,y)=>new T.Color(bronze).lerp(new T.Color(frame),smooth(-33,-15,y)):frame,1);
     const hingeY=large?-.008:round?-.001:-.005;
     draw.ball(.081*sq,hingeY,.119,mainR*1.46,mainR*1.33,mainR*1.23,frame,[0,0,0],7,1);
     draw.ball(.081*sq,hingeY,.123,.0016,.0013,.0011,large?0xfad393:0xb1b1b2,[0,0,0],6,1);
     draw.strand([[.081*sq,hingeY,.119],[.098*sq,-.007,.084],[.108*sq,-.004,.032],[.111*sq,-.01,-.01],[.108*sq,-.021,-.033]],mainR*.86,frame);
   }
   draw.strand([[-.010,bridgeY,.134],[0,bridgeY+.003,.138],[.010,bridgeY,.134]],round?.0036:.00249,frame);
 }
 hairVolume(id,draw,hair,width,rand)
}
// Every hairline has its own cut. Ring 0 sinks into the scalp, so the crowns
// remain closed when the tracking camera is close to the back of the kart.
function hairVolume(id,draw,base,width,rand){
 const curl=id==='linghun',flat=id==='jiba',sweep=id==='liangguan',crop=id==='nansha';
 const root=new T.Color(base),tint=root.clone().multiplyScalar(2.3).getHex();
 const low=draw.low;
 const edge=a=>{
    const c=cos(a);
    return (curl?.39:flat?.51:sweep?.46:.43)*smooth(.04,.78,c)
      - (curl?.64:flat?.46:crop?.53:.50)*smooth(.04,-.80,c)
      + .015*sin(a*13)+.01*sin(a*25)
      - .10*gauss(c-.27,0,.075,1)-.06*gauss(c-.66,0,.07,1)
      + (sweep?-.073*sin(a*3):0);
 };
 const h=curl?.169:sweep?.157:flat?.143:.143;
 function cap(a,p,bump=0){
    const s=sin(a),c=cos(a),u=cos(p),v=sin(p);
    const top=smooth(.04,.63,p),sky=smooth(.37,1.38,p);
    const d=1-.12*smooth(-.16,-.68,p);
    const fur=curl?.057*sin(a*16+p*7)*cos(p*21-a*4)+.025*sin(a*38+p*29):.007*sin(a*39+p*8);
    const widthMod=flat?.225:.10;
    const factor=d*(1+fur+widthMod*sin(2*p)*top);
    const ramp=flat?1+.58*(1-v)*top:1;
    const side=curl?.122:.109;
    const depth=c>0?.140:.133;
    const dx=(side*width*factor+bump)*u*s;
    const dy=(h*ramp+.003+bump)*v-.003+(curl?fur*.07*u:0)+(sweep?.011*sky*Math.max(0,c)*u:0);
    const dz=(depth*(factor*.65+.35)+bump)*c*u-.011;
    // Follow the actual skull before lifting at the crown. A small fade
    // transition keeps the undercut flush even in profile and rear views.
    const lo=edge(a), lift=smooth(lo-.035,lo+(curl?.19:sweep?.36:.58),p);
    const ty=lerp(139*v*.001,dy,lift);
    const y0=ty*1000, [w,d0,c0]=interpolate(y0);
    const gap=(low?.0048:.00285)+(bump<0?bump*.54:bump);
    const x0=(w*.001*width+gap)*s;
    const z0=c0*.001+((d0*.001*(c>0?1+.29*s*s:1-.34*smooth(-56,-115,y0)))+gap)*c;
    const x=lerp(x0,dx,lift),z=lerp(z0,dz,lift);
    if(y0>=139) return [x,ty,z];
    return [s>0?Math.max(x0,x):Math.min(x0,x),ty,c>0?Math.max(z0,z):Math.min(z0,z)];
 }
 const rows=low?11:25;
 draw.add(grid(low?34:89,rows,(u,v)=>{
   const a=TAU*(u-.5), lo=edge(a), t=clamp((v*rows-1)/(rows-1));
   const p=lerp(lo,PI*.5,t);
   const hair=cap(a,p,v===0?-.045:0);
   if(!v)hair[1]=cap(a,p)[1];
   return hair;
 }),(x,y,z)=>{
   const az=Math.atan2(x,z+11);
   const edgeY=139*sin(edge(az)),f=cos(az);
   const progressive=(1-smooth(.1,.81,f))*(1-smooth(edgeY-10,edgeY+(flat?116:84),y));
   const fade=(curl?0:progressive*(flat?.59:sweep?.29:.44));
   const flow=az+y*.0022*sin(az*4)+(sweep?.008:-.001)*y;
   const streak=.20*sin(flow*37+y*.021)+.37*sin(flow*12)+.20*cos(flow*23+y*.048)+.12*sin(az*154-y*6);
   return root.clone().multiplyScalar(1.2+streak).lerp(new T.Color(0x765446),fade);
 });
 if(curl) {
   // Alternating open S-curls avoid repeating a uniform loop on every tuft.
   const count=low?37:116;
   for(let k=0;k<count;k++){
     const a=k*2.39996+(rand()-.5)*.18;
     const p=Math.asin(lerp(sin(edge(a)),.993,(k+.5)/count));
     const c=cap(a,p),sx=rand(),sway=rand()*TAU;
     const u=[cos(a),0,-sin(a)],v=[-sin(a)*sin(p),cos(p),-cos(a)*sin(p)],w=[sin(a)*cos(p),sin(p),cos(a)*cos(p)];
     const lock=Array.from({length:6},(_,i)=>{
       const t=i/5,theta=t*PI*1.5+sway;
       const dx=(t-.5)*(.047+.018*sx)+.007*sin(theta*1.6);
       const dy=.013*cos(theta),dz=sin(PI*t)*(.010+sx*.008)-.003+.006*sin(theta);
       return c.map((z,j)=>z+u[j]*(dx*cos(sway)+dy*sin(sway))+v[j]*(dy*cos(sway)-dx*sin(sway))+w[j]*dz);
     });
     draw.lock(lock,.005+rand()*.005,rand()<.18?tint:rand()<.62?base:dark(base,.65));
     if(!low&&k%3===0)draw.lock(lock.map(q=>q.map((a,k)=>a+.005*w[k])),.0019,tint);
   }
 } else {
   // Short strokes break up the fade and grow toward the crown, including
   // the portion visible from behind the driver.
   const drawColor=i=>(x,y,z)=>{
     const az=Math.atan2(x,z+11),q=smooth(.86,-.04,cos(az));
     const edgeY=139*sin(edge(az));
     const fade=q*(1-smooth(edgeY-10,edgeY+(flat?116:84),y))*(flat?.59:sweep?.29:.44);
     return new T.Color(i%4===0?tint:base).lerp(new T.Color(0x765446),fade);
   };
   const count=low?11:76;
   for(let k=0;k<count;k++){
      const a=(k/count-.5)*TAU+(rand()-.5)*.08, lo=edge(a), r=rand(),side=cos(a)<.55;
      const r2=rand();
      if(!side&&sweep)continue;
      if(side&&low)continue;
      const baseA=sweep?-.4:crop?.16:-.09;
      const dir=baseA+(r2-.5)*.29;
      const level=side?r*.79:.0;
      const hi=side?lerp(lo+.33,1.45,level):.71+.47*r;
      const stop=side?lerp(lo+.17,1.07,level):lo-(crop?.095:.022)*(r2+.25);
      const nodes=Array.from({length:5},(_,i)=>{
        const t=i*.25,p=lerp(hi,stop,t);
        return cap(a+(1-t)*dir,p,(side?-.0004:.0012)*sin(t*PI));
      });
      draw.lock(nodes,side?.0018+r2*.0011:crop?.006+r2*.003:.003+r*.0019,side?drawColor(k):((k%3===0)?tint:base));
   }
   if(sweep) {
      const count=low?10:36;
      // Silk-like waves fan from the left part to the right temple.
      for(let k=0;k<count;k++){
        const t=k/(count-1),r=rand(),dy=.009*(r-.5);
        const wave=[
          [-.057,.073+.03*t,.094-.118*t],
          [-.064,.105+.020*t+dy,.077-.121*t],
          [-.041,.099+.053*t+dy,.097-.111*t],
          [.009,.070+.086*t+dy,.108-.116*t],
          [.062,.043+.078*t+dy,.091-.115*t],
          [.091,.022+.034*t,.045-.104*t]
        ];
        draw.lock(wave,.013+.005*r,(k%7===4)?tint:base);
        if(t<.3){
           const underside=wave.map(([x,y,z])=>[x,y-.010,z-.012]);
           draw.lock(underside,.017,base);
        }
        if(!low&&k%2===0) draw.lock(wave.map(([x,y,z],k)=>[x-.003*cos(k),y+.010,z+.009]),.0022,tint);
      }
   } else {
     const count=low?10:76;
     // Follow the cap rather than pushing short hairs through it. A second
     // clipped fan at the front gives the crew cut its square silhouette.
     for(let k=0;k<count;k++){
        const a=k*2.399+rand()*.21, p=lerp(.51+.08*rand(),1.57,k/count);
        const r=rand(),delta=(rand()-.5)*.19,href=flat?.0085:.006;
        const tuft=Array.from({length:4},(_,j)=>{
          const t=j/3;
          return cap(a+delta*t,p+(t-.5)*.23,(.69+r*.61)*href*sin(t*PI)-.002);
        });
        draw.lock(tuft,.0039+r*.0032,k%4===0?tint:base);
     }
   }
 }
}
// Only the mobile features use morph targets. Scalp, ears, glasses and the
// underlying skin remain shared, so each driver can blink without CPU re-skinning.
function setExpressions(mesh,id,center,dim,headWidth){
 const {geometry:g}=mesh, pos=g.attributes.position;
 const [width,,,,,distance,,tilt,,mouth,smile]=cast[id][0];
 const scaleY=.0007/dim.y,scaleX=headWidth*.001/dim.x,scaleZ=.000665/dim.z;
 const lipY=id==='jiba'?-99:-96;
 const blink=new T.BufferAttribute(new Float32Array(pos.count*3),3);
 const grin=new T.BufferAttribute(new Float32Array(pos.count*3),3);
 const alert=new T.BufferAttribute(new Float32Array(pos.count*3),3);
 let i=0;
 for(const [part,count] of mesh.userData.parts) {
   for(let k=0;k<count;k++,i++) {
     const x=pos.getX(i)/scaleX+1000*center.x;
     const y=pos.getY(i)/scaleY+1000*center.y;
     if(part==='mouth'||part==='seed') {
       const q=x/mouth, spread=q*q;
       const arc=lipY+spread*smile;
       if(part==='seed'){
          grin.setXYZ(i,1.6*scaleX,3.5*scaleY,0);
       }else {
          grin.setXYZ(i,3.5*q*scaleX,(6.5*spread+.24*(y-arc))*scaleY,-.35*spread*scaleZ);
          alert.setXYZ(i,0,.11*(y-arc)*scaleY,0);
       }
     }else if(part==='brow'){
       const b=clamp((abs(x)/width-14)/52);
       alert.setXYZ(i,0,(6-5*b+1.4*Math.sign(x))*scaleY,2.2*scaleZ);
       grin.setXYZ(i,0,2*sin(PI*b)*scaleY,.6*scaleZ);
     }else{
       const t=clamp((abs(x)/width-distance)/20.1,-1,1);
       const z=1-t*t,shut=-17+t*tilt-1.8*z;
       const weight=part==='lid'?1-Math.floor(k/21)/4:part==='fold'?.28:1;
       const push=part==='eye'?-3*z:part==='lash'?1.7*z:1.2*z;
       blink.setXYZ(i,0,weight*(shut-y)*scaleY,push*weight*scaleZ);
     }
   }
 }
 g.morphTargetsRelative=true;
 g.morphAttributes.position=[blink,grin,alert];
 mesh.updateMorphTargets();
 delete mesh.userData.parts;
}
// Shared immutable geometry for each driver. Each use has an independent pose.
export function makeHead(id,low=false){
 const key=id+(low?'-race':'-hero');
 let template=headTemplates.get(key);
 if(!template) {
   let seed=id.charCodeAt(0)*133+id.length;
   const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   const g=new T.Group(),draw=builder(g,low);face(id,draw,rand);draw.flush();
   const bounds=new T.Box3().setFromObject(g,true),dim=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
   const x={jiba:.541,linghun:.591,liangguan:.545,nansha:.521}[id];
   for(const mesh of g.children) {
     const {geometry}=mesh;
     geometry.translate(-center.x,-center.y,-center.z).scale(x/dim.x,.70/dim.y,.665/dim.z);
     if(mesh.userData.parts) setExpressions(mesh,id,center,dim,x);
   }
   headTemplates.set(key,template=g);
 }
 const head=template.clone();head.name='head-'+id;
 const mobile=head.getObjectByName('expression');
 if(mobile){
   const weights=mobile.morphTargetInfluences;
   const seed={nansha:1.3,jiba:.63,liangguan:1.89,linghun:1.02}[id];
   head.userData.pose=(t,expression='idle')=>{
     const period=2.6+seed*.32;
     const u=((t+seed)%period);
     const blink=smooth(.0,.075,u)*(1-smooth(.10,.20,u));
     const win=expression==='win',lose=expression==='lose',start=expression==='start';
     const idle=expression==='idle',driving=expression==='drive';
     const base=(win?.21:lose?.33:driving?.10:0)+(id==='linghun'&&idle?.36:0);
     weights[0]=lerp(base,1,blink);
     weights[1]=win?.88+.09*sin(5*t):lose?-.50:idle?.048*sin(t*2.6):-0.09;
     weights[2]=start?.74+.12*sin(t*8):lose?.39:driving?-.27:.13*sin(t*2.47+seed);
   };
 } else head.userData.pose=()=>{};

 return head;
}

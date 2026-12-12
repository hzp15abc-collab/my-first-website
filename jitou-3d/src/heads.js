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
 jiba: [[.996,1.062,1,1.06,1.04,38,.8,1.3,5,31,-2,5],0xe68c59,0x171524,0x372533],
 linghun: [[1.079,1.096,1.28,.88,1.15,38,.35,.1,1,34,1,4],0xe79265,0x18111c,0x160f21],
 nansha: [[.946,.91,.82,.95,.94,37,.85,2,3,31,3,15],0xe99162,0x101425,0x151829],
 liangguan: [[1,1.05,.87,1.12,.94,37,.81,2.6,6,32,3.2,1],0xf09e73,0x181523,0],
 kun: [[.95,.854,.90,1.12,.9,39,.91,1.9,4,31,4,13],0xffb48d,0x46333b,0],
 maoshen: [[.99,.935,1.11,.98,.96,40,.84,.7,1,29,-2,1.8],0xe99d6f,0x17131c,0xb18b67],
 chaoluoming: [[1.078,1.095,1.32,.91,1.21,38,.61,1,2,36,4,1],0xe28a58,0xed9d32,0],
 baolong: [[1.003,.986,1.23,1.02,1.09,37,.31,.3,1,42,12,19],0xe59968,0x21191b,0]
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
function builder(parent){
 const bins=[[],[],[]];
 function add(g,tone,shine=false){
   const pts=g.attributes.position,paint=new Float32Array(pts.count*3);
   const c=typeof tone==='function'?null:new T.Color(tone);
   for(let i=0;i<pts.count;i++){
     const q=c||tone(pts.getX(i)*1000,pts.getY(i)*1000,pts.getZ(i)*1000);
     q.toArray(paint,i*3);
   }
   g.setAttribute('color',new T.BufferAttribute(paint,3));g.deleteAttribute('uv');
   bins[Number(shine)].push(g);
 }
 function ball(x,y,z,w,h,d,tone,rotation=[0,0,0],res=10,shine=0){
   const g=new T.SphereGeometry(1,res,Math.max(6,res*.66|0));g.scale(w,h,d);
   g.rotateX(rotation[0]);g.rotateY(rotation[1]);g.rotateZ(rotation[2]);g.translate(x,y,z);add(g,tone,shine)
 }
 function strand(nodes,r,tone,segments=8,shine=1){
   const line=new T.CatmullRomCurve3(nodes.map(b=>new T.Vector3(...b)));
   line.arcLengthDivisions=segments*2;
   add(new T.TubeGeometry(line,segments,r,5,false),tone,shine);
 }
 function flush(){
   bins.forEach((list,i)=>{
    if(!list.length)return;
    const m=new T.MeshStandardMaterial({vertexColors:true,roughness:[.84,.36,.53][i],metalness:i===1?.20:0,side:T.DoubleSide});
    const mesh=new T.Mesh(mergeGeometries(list),m);
    mesh.name=['sculpt','frames','eyes'][i];parent.add(mesh);for(const g of list)g.dispose()
   })
 }
 function lock(points,r,tone){
    const line=new T.CatmullRomCurve3(points.map(b=>new T.Vector3(...b)));
    line.arcLengthDivisions=12;
    const segments=points.length>=5?10:6;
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
 return {add,ball,strand,lock,flush};
}
const dark=(color,q=.47)=>new T.Color(color).multiplyScalar(q).getHex();
function face(id,draw,rand){
 const [shape,tone,hair,frame]=cast[id];
 const [width,jaw,cheek,bridge,nose,distance,aperture,tilt,pitch,mouth,smile,opening]=shape;
 const shadowTone=new T.Color(0x43303f),blushTone=new T.Color(0xd8544b);
 const age=id==='chaoluoming', beard=id==='nansha', fun=id==='baolong',tan=new T.Color(tone);
 const boneY=-17, lipY=fun?-97:-96;
 const shadowed=!['maoshen','kun','liangguan'].includes(id);
 const roundness=y=>width*(lerp(jaw,1,smooth(-126,-50,y))+(jaw-1)*.16*gauss(0,y+104,1,16)
    +(cheek-1)*.14*gauss(0,y+69,1,22));
 function surface(x,y,back=false,ring=interpolate(y),scale=roundness(y)){
  const [w,d,c]=ring;
  // Collapse every longitude of the terminal rings to a single point.
  if(w<.001)return c;
  const s=clamp(x/(w*scale),-1,1),k=sqrt(Math.max(0,1-s*s)),r=abs(x)/width;
  if(back)return c-k*d*(1-.34*smooth(-56,-115,y));
  const g=(px,py,sx,sy)=>gauss(r-px,y-py,sx,sy);
  return c+k*d+k*(.29*d*s*s+11*cheek*g(56,-46,32,27)-10*g(distance,-16,23,14)+5.4*g(39,1,28,13)
    +(3.7+(jaw-1)*11)*g(72,-98,21,23)-3.2*g(63,-79,18,19)
    +3.1*g(59,-32,18,19)-3*g(68,-6,11,21)
    +bridge*(17*g(0,-38,12*nose,33)+22*g(0,-58,14*nose,14)+3.6*g(0,-68,5*nose,7))
    +13*g(15*nose,-64,8*nose,8)-3*g(23*nose,-64,6,9)
    +7*g(0,-98,37,21)+2.8*g(5,-81,3,10)-3*g(0,-115,20,6)
    +6*g(0,-133,30,16)+3*g(0,10,12,17)-.05*smile*g(40,-93,21,12));
 }
 function skin(x,y,z){
   const g=(px,py,sx,sy)=>gauss(abs(x)-px,y-py,sx,sy),front=smooth(0,82,z);
   let shade=.83+.18*front-.27*smooth(43,78,y)-.23*smooth(-103,-149,y);
   shade-=.22*smooth(76,110,abs(x)/width)*smooth(-90,-28,y);
   shade+=front*(.14*g(51,-41,19,14)+.19*g(0,-45,9,36)+.15*g(0,-134,28,12));
   shade-=front*(.44*g(distance,-14,27,15)+.28*g(17,-46,9,17)+.13*g(49,-75,20,20)
     +.48*g(0,-73,21,5)+.16*g(23,-64,6,9)+.22*g(0,-114,26,7)+.22*g(mouth,-96+smile,7,8)+.13*g(0,1,13,12));
   const blush=front*(.29*g(56,-48,25,22)+.21*g(0,-59,17,15)+.18*g(0,-98,39,19)+.15*g(39,-18,27,17));
   const col=tan.clone().lerp(blushTone,blush);
   shade*=.98+.026*sin(x*11.4+y*3.23+z*.13)+.08*g(0,29,54,20);
   if(shadowed) {
      const shadow=.13*smooth(-72,-95,y)*(1-g(0,-97,41,25))*front;
      col.lerp(shadowTone,shadow);
   }
   if(id==='jiba') shade*=1-.20*g(8,11,2,13);
   if(age)shade*=1-.12*g(25,-92,13,22);
   if(beard)col.lerp(new T.Color(0x41323a),.56*smooth(-116,-151,y)*front);
   return col.multiplyScalar(shade);
 }
 // Distribute extra rings along the facial plane to resolve nose and cheek contour.
 let ring,scale;
 draw.add(grid(100,72,(u,v)=>{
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
 const eyeW=age?22:21;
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
   draw.ball(.014*nose*sign,-.063,.116,.0079*nose,.0068,.0096,skin,[0,.20*sign,0],13);
   draw.ball(.012*nose*sign,-.0676,.128,.0056*nose,.00248,.0031,0x642f26,[-.4,.24*sign,.20*sign],11);
   path(8,t=>point(sign*nose*(19+3*sin(t*PI)),-58-11*t,.36),.39,dark(tone,.62));
   function eyelid(t){
     const q=1-t*t,x=sq*(distance+eyeW*t), y=boneY+t*tilt+q*(fun?3.1:0);
     return [x,y-q*6*aperture*(1+.21*t),y+q*8.2*aperture*(1-.11*t)]
   }
   function cornea(x,y){
     const a=(abs(x)/width-distance)/eyeW,b=(y-boneY)/21;
     return surface(x,y)+1.5+(1-a*a)*6.55-4*b*b;
   }
   const white=new T.Color(0xfce5ce),red=new T.Color(0xd87361);
   // The globe sits inside the socket. Its visible dome and iris terminate at the lids.
   draw.ball(.001*sq*distance,.001*boneY,.078,.019*width,.018,.019,0xe3bd9d,[0,0,0],12,2);
   draw.add(grid(20,6,(u,v)=>{
     const [x,lo,hi]=eyelid((2*u-1)*sign),y=lerp(lo,hi,v);
     return pos(x,y,cornea(x,y));
   }),(x,y)=>white.clone().lerp(red,smooth(13,20,abs(abs(x)/width-distance))*.49).multiplyScalar(1-smooth(boneY,boneY+7,y)*.39),2);
   const ex=sq*(distance-.94),ey=boneY+(fun?3:1.4);
   // Iris and pupil are separate domed, lid-clipped surfaces.
   function iris(size,depth,tone){
     draw.add(grid(16,6,(u,v)=>{
       const a=u*2-1,x=ex+size*a;
       const [,lo,hi]=eyelid((abs(x)/width-distance)/eyeW);
       const r=size*sqrt(Math.max(0,1-a*a));
       const y=lerp(clamp(ey-r,lo,hi),clamp(ey+r,lo,hi),v);
       return pos(x,y,cornea(x,y)+depth);
     }),tone,2);
   }
   iris(8.2,.38,0x160f13);iris(7.1,.61,(x,y)=>new T.Color(0x603525).multiplyScalar(.76-.44*(y-ey)/8));
   iris(5.2,.90,0x100d12);
   if(aperture>.45)draw.ball((ex-2.7)*.001,(ey+1.27)*.001,(cornea(ex-2.7,ey+1.27)+1.28)*.001,.0018,.0014,.0014,0xfff9e3,[0,0,0],7,2);
   for(const side of [1,-1]){
     draw.add(grid(20,4,(u,v)=>{
       const t=(2*u-1)*sign,[x,lo,hi]=eyelid(t),y=side===1?hi:lo;
       const yf=y+v*side*(6+(1-t*t)*3);
       return pos(x,yf,lerp(cornea(x,y)+.33,surface(x,yf)-.45,v)+1.4*sin(v*PI))
     }),side===1?dark(tone,.74):dark(tone,.84));
     path(16,u=>{const [x,lo,hi]=eyelid(2*u-1),y=side===1?hi:lo;return pos(x,y,cornea(x,y)+.76)},side===1?1.32:.67,side===1?0x311919:0x9a4f3c);
   }
   path(12,u=>{
     const [x,,hi]=eyelid((2*u-1)*.9),y=hi+4.6;return pos(x,y,lerp(cornea(x,hi),surface(x,y),.4)+1.3);
   },.67,dark(tone,.46));
   const brow=t=>[sq*(13+52*t),1.3+pitch*t*1.74+7.3*sin(PI*t*.93)+(age&&sign>0?9:0)+(id==='jiba'?-4:0)];
   draw.add(grid(21,4,(u,v)=>{
     const t=sign>0?u:1-u,[x,yy]=brow(t);
     const h=(id==='liangguan'?5.9:id==='maoshen'?3.6:5.1)*(.72+.38*sin(t*PI))*(1-smooth(.73,1.11,t));
     const y=yy+h*(v*2-1);
     return point(x,y,1.8+1.9*sin(v*PI))
   }),age?0x523831:id==='maoshen'?0x663728:0x291b20);
   for(let i=0;i<9;i++){
     path(3,u=>{const t=i*.097+u*.12,[x,y]=brow(t);return point(x,y-2+u*5,2.9)},.52,0x382123);
   }
   if(age||fun){
     path(9,u=>{const x=sq*(22+u*(mouth-11)+6*sin(PI*u)),y=-66-u*35;return point(x,y,.48)},.97,dark(tone,.59));
     path(8,u=>point(sq*(27+33*u),-25-6*sin(PI*u),.62),.81,dark(tone,.66));
   }
 }
 // The lip margins, oral cavity, visible teeth and lip roll follow the same arc.
 function lips(t){
   const q=1-t*t,x=t*mouth, y=lipY+t*t*smile+1.85*(id==='liangguan'?t:0)-.52*cos(t*PI*2);
   const r=opening*pow(Math.max(q,0),.78);
   return [x,y-r*.56,y+r*.44,q]
 }
 if(opening>0)draw.add(grid(28,5,(u,v)=>{const [x,lo,hi]=lips(u*2-1);return point(x,lerp(lo,hi,v),1.5)}),0x421d23);
 for(const side of [-1,1]){
   draw.add(grid(28,5,(u,v)=>{
     const t=2*u-1,[x,lo,hi,q]=lips(t);
     const h=(side>0?6.2+1.3*sin(abs(t)*PI*2.4):7.3)*pow(Math.max(q,0),.66);
     const y=(side>0?hi:lo)+v*h*side;
     return point(x,y,.8+q*(4.2*(1-v)+3.2*sin(PI*v)))
   }),side>0?0xa14a3e:0xc86552);
 }
 if(opening>4){
   draw.add(grid(23,3,(u,v)=>{
     const t=(2*u-1)*.86,[x,lo,hi,q]=lips(t);
     return point(x,hi-(hi-lo)*(fun?.53:.39)*v,2.4+q*.34);
   }),0xffe3c2);
 }
 if(id==='jiba'||id==='nansha')for(let side of [-1,1])path(5,t=>point(side*(6+t*3),6+9*t,.35),.55,dark(tone,.57));
 if(age)for(let i=0;i<3;i++)path(15,t=>point((t-.5)*(62+13*i),30+6*i+2.1*cos(2*PI*t),.55),.78,dark(tone,.63));
 if(beard)for(let i=0;i<65;i++){
   let x=rand()*56-28,y=-144+rand()*17+.008*x*x;
   path(2,u=>point(x+.73*u,y+2.35*u,.73),.58,0x493236);
 }
 if(frame){
   const r=id==='maoshen'?.0012:id==='linghun'?.0036:.00224;
   for(const sign of [-1,1]){
     const sq=sign*width;
     path(28,t=>{
       const a=t*TAU,box=q=>Math.sign(q)*pow(abs(q),id==='maoshen'?.84:id==='linghun'?.76:.58),x=.043+.036*box(cos(a));
       return [sq*x,(id==='jiba'?-.027:-.020)+(id==='jiba'?.032:id==='nansha'?.021:.026)*box(sin(a)),.133-x*x*2.6]
     },r*1000,frame,1);
     draw.ball(.078*sq,-.009,.117,r*1.23,r*1.25,r*1.29,frame,[0,0,0],7,1);
     draw.strand([[.078*sq,-.009,.117],[.096*sq,-.006,.087],[.11*sq,-.006,.032],[.111*sq,-.01,-.01],[.108*sq,-.021,-.033]],r,frame);
   }
   draw.strand([[-.010,-.011,.134],[0,-.008,.138],[.010,-.011,.134]],.0025,frame);
 }
 hairVolume(id,draw,hair,width,rand)
}
function hairVolume(id,draw,base,width,rand){
  const gold=id==='chaoluoming',curl=id==='linghun'||gold,fringe=id==='kun'||id==='baolong';
  const w=(curl?.121:fringe?.126:id==='maoshen'?.118:.111)*width,d=fringe?.148:id==='maoshen'?.143:.136;
  const h=id==='liangguan'?.158:id==='maoshen'?.156:fringe?.161:.149;
  const tint=new T.Color(base).multiplyScalar(gold?1.36:1.76).getHex();
  const mid=new T.Color(base);
  function edge(a){
    const c=cos(a),crest=fringe?.37:id==='maoshen'?.51:id==='jiba'?.463:id==='nansha'?.43:.39;
    return crest*smooth(.045,.82,c)-.68*smooth(.02,-.87,c)+.014*sin(a*12)+.015*sin(a*27)
       -.118*gauss(c-.24,0,.066,1)-.084*gauss(c-.68,0,.09,1);
  }
  function cap(a,p,r=1){
    const s=sin(a),c=cos(a),u=cos(p),v=sin(p);
    const crease=fringe?.011*sin(24*a-v*2):.008*sin(34*a+v*5);
    const b=u*(1+crease)*(1-.17*smooth(.13,-.7,p));
    const top=v>0&&(!curl&&!fringe&&id!=='maoshen')?1+.1*sin(2*p)*s*s:1;
    return [w*s*b*r*top,(h+.005)*v-.005,(d+.013)*c*b*r-.006];
  }
  draw.add(grid(98,23,(u,v)=>{
    const a=(u-.5)*TAU,lo=edge(a),p=lerp(lo,PI*.5,clamp((v*23-1)/22));
    return cap(a,p,v===0?.70:1)
  }),(x,y,z)=>{
    const az=Math.atan2(x,z+6),clip=smooth(48,-12,y);
    let depth=1+.19*sin(az*38+y*.053)+.21*sin(az*14-y*.038);
    if(!curl&&!fringe&&id!=='maoshen')depth+=.55*clip;
    return mid.clone().multiplyScalar(depth);
  });
  if(curl){
    const loops=gold?156:145;
    for(let k=0;k<loops;k++){
      const a=k*2.399+(rand()-.5)*.23,y=k/loops,lo=gold?edge(a):Math.max(edge(a),-.16);
      const p=Math.asin(lerp(sin(lo),.997,y)),r=(.011+rand()*.010)*(gold?1.12:1.05);
      const cen=cap(a,p,1.003);
      const fx=[cos(a),0,-sin(a)],fy=[-sin(a)*sin(p),cos(p),-cos(a)*sin(p)],fz=[sin(a)*cos(p),sin(p),cos(a)*cos(p)];
      const arc=[],tilt=.31+rand()*.52,roll=TAU*rand();
      for(let i=0;i<=7;i++){
        const a=i/7*PI*1.86+.38*k,R=r*(.85+.11*sin(k+a));
        const x=cos(a)*R+(i/7-.5)*r*1.32,y=sin(a)*R*tilt;
        arc.push(cen.map((v,k)=>v+fx[k]*(x*cos(roll)+y*sin(roll))+fy[k]*(y*cos(roll)-x*sin(roll))+fz[k]*r*(-.08+.89*sin(PI*i/7)+.31*cos(a))));
      }
      const color=rand()<.43?tint:rand()<.35?dark(base,.65):base;
      draw.lock(arc,r*(.37+.14*rand()),color);
      if(k<96){
        draw.lock(arc.map(b=>b.map((v,i)=>v+fz[i]*r*.34)),r*.104,rand()<.45?tint:base);
      }
    }
  }else if(fringe){
    const kun=id==='kun';
    // Long locks start at the crown and end at the nape.
    for(let side of [-1,1])for(let j=0;j<26;j++){
      const az=side*(1.06+2.10*j/25),extent=edge(az),gradient=rand();
      const nodes=Array.from({length:6},(_,i)=>{
        const p=lerp(1.56,extent-.02-.17*gradient,i/5);
        const a=az+side*(1-i/5)*.4;
        const pt=cap(a,p,1+.05*sin(i/5*PI));
        pt[1]+=(.001+gradient*.012)*(1-i/5);
        return pt;
      });
      draw.lock(nodes,.015+.009*gradient,rand()<.42?tint:base);
    }
    for(let sign of [-1,1])for(let i=0;i<25;i++){
      const j=i/24,dx=sign*w,r=rand(),wave=sin(PI*j);
      const end=kun&&sign<0?.008:.026;
      const controls=kun?[
        [.003*sign,.131,-.080+j*.181],
        [dx*(.28-.23*j),.152-j*.015+.029*r,-.062+j*.185],
        [dx*(.88-.64*j+.12*r),.143-.021*j+.018*r,-.022+j*.169+.019*wave],
        [dx*(1.28-j*.89+.12*r),.09+(r-.38)*.042,-.025+j*.169+.026*wave],
        [dx*(1.16-j*.8+.11*r),end+.024+.029*r,.02+j*.123+.035*wave],
        [dx*(1.32-j*1.13)+sign*.021*Math.sin(j*11),end-.015+.052*(r-.5)-(sign<0?.014:0)-.011*(1-j),-.01+j*.155+.032*wave]
      ]:[
        [.033,.136,-.089+j*.17],
        [dx*(.5-j*.41)+.024,.145-j*.016+.021*r,-.072+j*.182],
        [dx*(.96-j*.71)+.015*r,.095+.037*r,-.019+j*.165+.019*wave],
        [dx*(1.024-j*.72)+.01,.028+.041*r-.047*(1-j),-.017+j*.18+.046*wave],
        [dx*(1.087-j*.952)+.022*(r-.5),-.025+.065*r-.022*(1-j),-.023+j*.179+.042*wave]
      ];
      draw.lock(controls,.011+r*.009,r<.36?tint:base);
      if(i%2===0)draw.lock(controls.map(([x,y,z],k)=>[x+.004*sign,y+.01*sin(k*.89),z+.009]),.0026+r*.0022,tint);
      if(!kun&&j>.79){
        const moved=controls.map(([x,y,z])=>[x*(1-j*.69),y-.008*r,z+.01]);
        draw.lock(moved,.005+r*.003,r<.5?tint:base);
      }
    }
  }else if(id==='maoshen'){
    draw.ball(0,.033,-.145,.08,.084,.080,base,[0,0,0],18);
    for(let j=0;j<23;j++){
      let a=j/23*TAU;
      draw.strand(Array.from({length:11},(_,i)=>{
        const t=PI*(.05+.91*i/10),q=a+t*.55;
        return [.08*sin(t)*sin(q),.033+.084*cos(t),-.145+.08*sin(t)*cos(q)];
      }),.0029,j%2?tint:base,10,0);
    }
    draw.ball(0,.091,-.145,.067,.012,.065,0xe4c049);
    for(let j=0;j<17;j++){
      let a=(j-8)*.14;
      const plane=.154*Math.cos(a);
      draw.lock([[Math.sin(a)*w*.877,.076,.13*Math.cos(a)],[Math.sin(a)*w,.135*Math.cos(a),plane*.5],[Math.sin(a)*w,.154*Math.cos(a),-.008],[Math.sin(a)*.064,.093,-.124]],.0026,tint);
    }
  }else{
    const up=id==='liangguan',short=id==='nansha';
    for(let i=0;i<96;i++){
      const a=i*2.4+rand()*.40,p=.46+1.0*(i/96)+(rand()-.5)*.15,c=Math.cos(p),s=Math.sin(p);
      const x=w*Math.sin(a)*c,y=(h+.007)*s-.008,z=(d+.016)*Math.cos(a)*c-.006;
      const r=rand();
      const sweep=short?.008:.012;
      const tip=short?.007:.018;
      const dots=up?[
        [x-.017,y-.009,z+.001],[x-.009,y+.010,z+.008],[x+.005,y+.018*r,z+.004],[x+.022,y+.019*r,z-.017],[x+.033,y-.002,z-.036]
      ]:[
        [x*.94,y-.007,z*.92],[x,y,z],[x+sweep*.35,y+tip*.48,z*1.02],[x+sweep,y+tip*(r+.43),z*(short?1.06:1.08)]
      ];
      draw.lock(dots,(up?.012:.007)+r*.004,r<.32?tint:base);
      if((up||!short)&&i%2===0)draw.lock(dots.map(([x,y,z],j)=>[x-.004,y+.007,z-.004]),.0018+r*.0014,r<.3?base:tint);
    }
    for(let i=0;i<72;i++){
      let a=i/72*TAU,lo=edge(a),detail=rand();
      const nodes=Array.from({length:4},(_,k)=>cap(a+(1-k/3)*.18,lerp(.7+.25*detail,lo-.055*detail,k/3),1.004+.01*detail));
      draw.lock(nodes,.0016+detail*.0017,rand()<.38?tint:base);
    }
  }
}
export function makeHead(id){
 if(headTemplates.has(id))return headTemplates.get(id).clone();
 let seed=id.charCodeAt(0)*133+id.length;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const root=new T.Group();root.name='head-'+id;
 const draw=builder(root);face(id,draw,rand);draw.flush();
 root.scale.y={jiba:1.018,linghun:.963,liangguan:1.02,kun:1.022,chaoluoming:.953,baolong:.982}[id]||1;
 headTemplates.set(id,root);return root.clone()
}

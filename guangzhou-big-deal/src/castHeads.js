// 发围喇！ • revised anatomical portrait geometry. Authoring coordinates are local to each set
// of landmarks; the external rig uses metres and pivots at the eye line.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const complexion=[0xecba9e,0xc89375,0xe3ae94,0xd79b81,0xc18a73];

const {cos,sin,abs,PI,pow,sqrt,max,min}=Math, TAU=2*PI;
const clamp=(x,a=0,b=1)=>max(a,min(x,b)), mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const gauss=(x,y,w,h)=>{const q=(x/w)**2+(y/h)**2;return q>9?0:Math.exp(-q)};
const rgb=x=>new T.Color(x), scale=(x,k)=>rgb(x).multiplyScalar(k).getHex();
// Atlas centres, eye line, half pupil separation, nostril, lip seam and
// chin positions. Hairline & crown, millimetres per pixel, bridge, nasal
// width, change in facial midline, lip tilt and width, iris slope.
// Width samples were measured at the jaw, zygoma, temples and forehead
// independently. All dimensions affect the actual cross sections.
const study=[
 [1956,312,71.5,416,477,575,125,11,.450,.93,.96,3,-4,57,-2, [64,105,132,147,158,166,168,170,167,158]],
 [ 221,306,68.5,399,466,571,157,43,.447,1.03,1.01,4,1,55,-3, [54,91,120,136,147,154,159,157,157,140]],
 [ 647,313,68.5,403,455,552,148,12,.473,1.06,.96,4,1,54,-4, [63,111,138,153,164,168,169,168,165,155]],
 [1533,319,64,404,460,550,154,2,.484,.91,1.03,3,.7,51,-2, [75,122,153,173,180,180,178,174,171,154]],
 [1087,316,68.5,412,481,575,146,40,.455,1.08,1.02,1,2,55,-.2, [60,99,124,136,144,151,157,162,165,158]]
];
const atlas=[[2172,724,'./assets/faces.webp']];
const templates=new Map(), skins=[];
function albedo(team){
 if(typeof document==='undefined')return null;
 if(!skins[team]){
   const uri=atlas[team][2],loader=new T.TextureLoader()
   // A transient image error should not permanently black out the faces.
   let attempt=0
   const retry=()=>{
     if(++attempt>2){
       window.dispatchEvent(new Event('portrait-unavailable'))
       return
     }
     setTimeout(()=>loader.load(uri+'?retry='+attempt,loaded=>{
       tex.image=loaded.image;tex.needsUpdate=true
     },undefined,retry),attempt*1400)
   }
   const tex=loader.load(uri,undefined,undefined,retry);
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=1;skins[team]=tex;
 }
 return skins[team];
}
function surfaceMaterial(team){
 const mat=new T.MeshStandardMaterial({vertexColors:true,map:albedo(team),roughness:.84});
 if(!mat.map)return mat;
 // Feather albedo into vertex pigmentation along the temples. The atlas
 // adds detail to a closed volume. No face planes or camera constraints.
 mat.onBeforeCompile=shader=>{
   shader.vertexShader='attribute float weight; varying float vWeight;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vWeight = weight;');
   shader.fragmentShader='varying float vWeight;\n'+shader.fragmentShader.replace('#include <map_fragment>','').replace('#include <color_fragment>',`
    #include <color_fragment>
    vec4 pigment=texture2D(map,vMapUv);
    diffuseColor.rgb=mix(diffuseColor.rgb,pigment.rgb*vec3(1.026,1.01,1.004),vWeight*pigment.a);
   `).replace('#include <opaque_fragment>',`
    // Portrait albedo is already shaded. Retain the local hue on the front
    // while allowing side and rim lighting to respond to camera motion.
    float focus = smoothstep(.0,.94,vWeight)*smoothstep(.012,.22,pigment.g);
    vec3 tint = clamp(outgoingLight/max(diffuseColor.rgb,vec3(.05)),vec3(.29),vec3(1.5));
    outgoingLight = mix(outgoingLight,diffuseColor.rgb*(.648+.39*tint),focus*.88);
    #include <opaque_fragment>
   `);
 };
 return mat;
}
function section(rows){
 return y=>{
  let i=0;while(i<rows.length-2 && y>=rows[i+1][0]) i++;
  const l=rows[max(0,i-1)],a=rows[i],b=rows[i+1],r=rows[min(i+2,rows.length-1)],d=b[0]-a[0],t=clamp((y-a[0])/d);
  const f=k=>mix(a[k],b[k],t*t*(3-2*t)) + d*t*(1-t)*((1-t)*(b[k]-l[k])/(b[0]-l[0])-t*(r[k]-a[k])/(r[0]-a[0]));
  return [max(0,f(1)),max(0,f(2)),f(3)];
 };
}
function sheet(nx,ny,at){
 const p=[],ix=[];
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   p.push(...at(i/nx,j/ny,i,j));
   if(i===nx||j===ny)continue;
   const a=j*(nx+1)+i,b=a+1,c=a+nx+1;
   ix.push(a,b,c,b,c+1,c);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setIndex(ix);g.computeVertexNormals();return g;
}
function sculpt(id,hero){
 let seed=9397+3919*id;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const [cx,cy,eye,ny,my,cy2,fy,top,mm,bridge,nose,drift,curve,mouth,slope,w]=study[id];
 const unit=mm*.001,skin=complexion[id],team=0,[tw,th]=atlas[team];
 const yN=cy-ny,yM=cy-my,chin=cy2-cy,hairline=cy-fy,peak=cy-top;
 const curly=id===3,fade=id===1||id===4;
 const neat=id===0||id===2;
 const crown=peak-[37,22,44,50,30][id];
 // The two posterior neck slopes and the mandible have different tapers.
 const ring=section([
   [-chin,0,0,139],[-chin*.989,w[0]*.52,31,132],[-chin*.959,w[0],61,115],
   [-chin*.88,w[1],92,92],[-chin*.766,w[2],127,60],[-chin*.62,w[3],158,34],
   [-chin*.43,w[4],189,6],[-chin*.25,w[5],207,-9],[0,w[6],201,-9],
   [crown*.25,w[7],209,-13],[crown*.5,w[8],201,-17],
   [crown*.70,w[9],171,-20],[crown*.84,w[8]*.68,135,-18],
   [crown*.95,w[8]*.4,77,-23],[crown,0,0,-26]
 ]);
 const hue=rgb(skin),root=new T.Group();
 const bins=[[],[],[]];
 const add=(g,color,bin=0)=>{
   const p=g.attributes.position,C=new Float32Array(p.count*3),base=typeof color==='function'?null:rgb(color);
   for(let i=0;i<p.count;i++)(base||color(p.getX(i),p.getY(i),p.getZ(i))).toArray(C,i*3);
   g.setAttribute('color',new T.BufferAttribute(C,3));g.deleteAttribute('uv');bins[hero?bin:0].push(g);
 };
 const sphere=(x,y,z,a,b,c,color,rot=[0,0,0],n=14,bin=0)=>{
   if(!hero)n=6;
   const g=new T.SphereGeometry(1,n,max(4,n*.71|0));
   g.scale(a,b,c);g.rotateX(rot[0]);g.rotateY(rot[1]);g.rotateZ(rot[2]);g.translate(x,y,z);add(g,color,bin);
 };
 // Cross sections shrink at the tips of each lock.
 function stroke(nodes,size,shade,segments,bin=0,hair=false){
   const path=new T.CatmullRomCurve3(nodes.map(x=>new T.Vector3(...x)));
   path.arcLengthDivisions=segments*2+1;
   const sides=!hero||hair?3:6,g=new T.TubeGeometry(path,segments,size,sides,false);
   if(hair){
     const p=g.attributes.position,v=new T.Vector3();
     for(let j=0;j<=segments;j++){
       const t=j/segments,c=path.getPointAt(t),k=(.72+.28*sin(PI*t))*smooth(0,.15,t)*smooth(1,.60,t);
       for(let i=j*(sides+1);i<(j+1)*(sides+1);i++){
         v.fromBufferAttribute(p,i).sub(c).multiplyScalar(k).add(c);p.setXYZ(i,v.x,v.y,v.z);
       }
     }
   }
   add(g,shade,bin);
 }
 const trace=(n,fn,r,c,b=0,h=false)=>stroke(Array.from({length:n+1},(_,i)=>fn(i/n)),r,c,n,b,h);
 function features(x,y){
   const a=abs(x);
   const g=(u,v,r,s)=>gauss(a-u,y-v,r,s);
   // Orbital sockets, underlying globe, brow, zygoma, nasolabial folds
   // and separate alae and columella relief. Nose depth is in real space.
   const bridgeY=.52*yN;
   return [9.5,7.3,10.6,17.8,8.1][id]*g(90,-66,60,51)-12*g(eye,0,43,26)+8.7*g(eye,0,28,16)
     +6.2*g(62,33,43,20)-5.4*g(128,14,30,39)+3.7*g(100,-104,53,41)
     +4.4*g(0,23,18,32)+bridge*(26*g(0,bridgeY,20*nose,60)+32*g(0,yN+14,24*nose,22)+11*g(0,yN-1,9,11))
     +21*g(28*nose,yN+7,14*nose,18)-6*g(42*nose,yN,6,17)
     -7*g(23*nose,yN,10,6)-6*g(0,yN-15,27,7)
     +3*g(9,.5*(yM+yN),5,20)+8*g(0,yM+8,65,42)
     +5*g(0,yM+10,46,8)+7*g(0,yM-11,45,10)-2*g(0,yM,56,4)
     -3*g(mouth,yM+curve,8,10)-4*g(0,yM-32,34,9)+11*g(0,-chin*.84,46,25)
     -3.1*g(47-(y-yN)*.28,yN-26,8,35)+3*g(114,-chin*.64,34,49);
 }
 function profile(s,c,y,sec=ring(y)){
   const [w,d,b]=sec,x=w*s;
   return [x,y,b+c*d*(1+(c>0?.305*s*s:-.42*smooth(-50,-206,y)))+(c>.03?features(x,y)*smooth(.16,.83,c):0)];
 }
 const uvs=[],pigment=[],weights=[],blink=[],talk=[],smile=[],gaze=[];
 const seam=(x)=>curve*min(1,(x/mouth)**2)-1.6*cos(PI*x/mouth*2);
 const rows=[];
 const stack=(a,b,n)=>{for(let j=0;j<n;j++)rows.push([mix(a,b,j/n)])};
 stack(-chin,yM,hero?19:4);
 // Inset oral cavity. Extra portrait rows form the edge of the upper incisors.
 rows.push([yM,-1],[yM,-2]);
 if(hero)rows.push([yM,3],[yM,4]);
 rows.push([yM,2],[yM,1]);
 stack(yM+1,yN-22,hero?11:1);
 stack(yN-22,-30,hero?21:5);
 stack(-30,32,hero?23:4);
 stack(32,crown,hero?27:7);rows.push([crown]);
 let body=sheet(hero?132:32,rows.length-1,(u,v,i,j)=>{
   const [y0,layer=0]=rows[j],a=(u-.5)*TAU-.51*sin((u-.5)*TAU),s=sin(a),c=cos(a);
   const sec=ring(y0),x=sec[0]*s,ax=abs(x),lipQ=smooth(1.13,.78,ax/mouth),front=smooth(.05,.75,c);
   const y=y0+(c>0?seam(x)*gauss(x,y0-yM,1.65*mouth,25):0);
   const p=profile(s,c,y,sec);
   // Corneal dome plus independent eye tracking in the hero mesh.
   const orb=front*gauss(ax-eye,y,16,11);
   p[2]+=orb*2.42;
   gaze.push(orb*2.92*unit,orb*.78*unit,0);
   const inside=abs(layer)>=2;
   const line=clamp(1-(ax/mouth)**2);
   const morph=front*line**.66;
   const side=layer||Math.sign(y0-yM);
   if(inside) p[2]-=.16*morph;
   if(layer)p[1]+=(layer===2?.035:layer===1?.046:layer===3?.014:layer===4?.017:layer===-1?-.046:-.035)*morph;
   const lowerFace=smooth(-57,-190,y);
   const cover=smooth(.999-.083*lowerFace,.862-.134*lowerFace,abs(s))*smooth(.03,.28,c);
   const capWeight=smooth(hairline+(id===4?25:6),hairline-(id===4?6:26),y);
   const templeFade=smooth(.992,.794,abs(s))*smooth(.0,.26,c);
   const amount=mix(cover,templeFade,smooth(-50,16,y))*capWeight*smooth(-chin*1.038,-chin*.88,y);
   const xShift=drift*smooth(0,yN,y),yShift=slope*(x/max(1,eye))*gauss(x,y,181,88);
   // Invert the foreshortening of a neutral reference at the cheeks.
   const eyeWarp=gauss(ax-eye,y,38,31);
   const lower=smooth(-66,-chin*.84,y);
   const hu=x*(1+[.002,-.006,.008,-.070,.037][id]*lower)-[.08,.02,.08,.014,.026][id]*(ax-eye)*Math.sign(x)*eyeWarp;
   const hv=y*(1-[.195,.065,.13,-.025,.057][id]*eyeWarp)-(id===4?22*smooth(71,146,y):0);
   uvs.push((cx+hu+xShift)/tw,1-(cy-hv+yShift)/th);
   const tangent=smooth(0,.65,c);
   let brightness=.85+.19*tangent-.087*smooth(-chin*.69,-chin,y)-.105*smooth(hairline-48,hairline,y);
   if(id===1)brightness-=smooth(-chin*.74,-chin*.97,y)*.62*tangent;
   const color=hue.clone().multiplyScalar(brightness);
   if(inside){
     const enamel=hero&&(layer===4||layer===2)?smooth(.83,.48,ax/mouth):0;
     const shade=(layer===2?.42:.65)*(.90+.1*sin(PI*ax/8)**2);
     color.lerp(rgb(0x2d0f16).lerp(rgb(0xffe2c5).multiplyScalar(shade),enamel),lipQ*front);
   }
   weights.push(amount*(inside?1-lipQ*front:1));
   color.toArray(pigment,pigment.length);
   const ey=y-slope*(x/eye)*gauss(x,y,181,88),shut=clamp(1-((ax-eye)/45)**2),k=front*smooth(0,.43,shut)*smooth(34,14,abs(ey));
   blink.push(0,k*(-4+3*(1-shut)-ey)*.965*unit,-(.6*k+orb*2.42)*unit);
   const chinWeight=smooth(-chin*.86,-chin*.99,y);
   const jaw=mix(front,1,chinWeight)*smooth(yM+8,-chin*.97,y);
   const gape=inside?(layer===2?.26:layer===3?.02:layer===4?.035:-.665):side<0?-.70:.30;
   const straighten=inside&&layer>0?-seam(x)*.75:0;
   talk.push(0,((gape*20+straighten)*morph*gauss(0,y-yM,1,48)*(1-chinWeight)-jaw*7)*unit,-jaw*2*unit);
   smile.push(Math.sign(x)*front*gauss(ax-mouth,y-yM,32,38)*6*unit,front*(gauss(ax-mouth,y-yM,31,27)*13+gauss(ax-eye,y-40,54,26)*3)*unit,0);
   return p;
 });
 
 // Auricular relief is integrated with the portrait pigment at hero scale.
 if(hero){
   const refs=[
     [1750,293,425,2161,285,421],[28,314,432,425,304,417],
     [466,298,433,849,287,418],[1336,311,422,1718,309,417],
     [886,296,423,1290,292,422]
   ][id];
   const all=[body];
   for(const s of [-1,1]){
     const q=s===1?3:0,outer=refs[q],upper=refs[q+1],lower=refs[q+2];
     all.push(sheet(26,20,(u,v)=>{
       const theta=TAU*(u-.5)*s,phi=(v-.5)*PI,rad=cos(phi),b=sin(phi);
       const a=rad*sin(theta),f=cos(theta),r=Math.hypot(a,b);
       const raised=8*gauss(r-.8,0,.15,1)-9*gauss(a-.15,b+.05,.32,.55)
            +5*gauss(a+.13,b-.07,.11,.38)+4*gauss(a-.10,b+.58,.21,.24);
       const x=s*(w[6]+11+33*a+9*b),z=1-b*12+(21+(f>0?raised:0))*rad*f-8*a;
       const y=b*61-42+6*a;
       const photoX=outer-s*(9+clamp((1-a)*.5)*38-5*b);
       const photoY=upper+9+clamp((1-b)*.5)*(lower-upper-22);
       uvs.push(photoX/tw,1-photoY/th);
       weights.push(smooth(-.15,.56,f)*smooth(-.63,-.22,a)*smooth(.94,.71,r)*.9);
       hue.clone().multiplyScalar(.85-.11*a+.08*b).toArray(pigment,pigment.length);
       blink.push(0,0,0);talk.push(0,0,0);smile.push(0,0,0);gaze.push(0,0,0);
       return [x,y,z];
     }));
   }
   body=mergeGeometries(all);
   for(const g of all)g.dispose();
 }
 // Reduced pinnae at gameplay distances.
 if(!hero)for(const s of [-1,1])sphere(s*(w[6]+9),-41,-3,32,62,22,scale(skin,.87),[.2,-s*.4,-s*.16]);
 // Frames and temples are independent geometry with separate optical lenses.
 if(id<5 && id!==2){
   const fine=id===0,box=id===1,bold=id===3,large=id===4;
   const rad=fine?1.95:bold?5.43:box?3.02:3.64;
   const color=fine?0xb08a56:bold?0x1c1a21:box?0x29282c:0x463231;
   const ew=fine?60.7:box?60.2:large?70.5:69.5,eh=fine?54.8:box?40:large?58.5:60;
   const cy=large?-21:box?-7:bold?-6:-1;
   const dist=ew+(fine?12.1:large?8.1:bold?9:10),degree=fine?.935:bold?.805:box?.625:.719;
   const corners=x=>Math.sign(x)*pow(abs(x),degree);
   const depth=x=>224-.00180*x*x;
   const hy=cy+(fine?13:bold?35:large?27:18);
   for(const s of [-1,1]){
     const lens=(a,k=1)=>{
       const dy=corners(sin(a))*k,dx=corners(cos(a))*k,xx=dist+dx*(ew+(fine?.2:bold?7:4)*dy);
       return [xx*s,cy+eh*dy+dx*(box?5:large?8:2),depth(xx)+dy*5+(1-k*k)*3];
     };
     const hinge=dist+ew-1,hz=depth(hinge);
     if(hero){
       add(sheet(42,5,(u,v)=>lens(TAU*u,v)),(x,y,z)=>rgb(fine?0xffebce:0x669bb9).lerp(rgb(0xfffbf2),smooth(8,0,abs(x*.3+y-9))),2);
       sphere(s*(hinge+2),hy,hz+2,4,3,2,0xd8b882,[0,0,0],8,1);
       trace(6,t=>lens(1.2+t*.42,.94),.67,0x7f8e9c,1,true);
     }
     trace(hero?46:16,t=>lens(t*TAU),hero?rad:max(3.6,rad),large?(x,y)=>rgb(0xa1795e).lerp(rgb(color),smooth(-38,0,y)):color,1);
     stroke([[s*(hinge-7),hy,hz+4],[s*(hinge+7),hy,hz],[s*(w[6]+2),hy-7,87],[s*(w[6]+10),3,18],[s*(w[6]+4),-19,-17]],max(3,rad*.92),color,hero?15:5,1);
   }
   const bridgeY=fine?16:box?10:bold?14:6;
   stroke([[-(dist-ew+3),bridgeY,224],[0,bridgeY+5,228],[dist-ew+3,bridgeY,224]],hero?rad:4,color,hero?8:3,1);
 }
 // The cap follows the cranial arcs before rising to the volume of the cut.
 {
   const hairColor=[0x120f12,0x1a1719,0x111015,0x231b1e,0x161518][id];
   
   const fringe=id===1,spike=id===4;
   const edge=a=>{
     const c=cos(a),s=sin(a);
     const slope=neat?(id===2?-31*s-11+12*cos(3.1*a):12*s-7*cos(3.8*a)):fringe?11*s+5*sin(a*10)-9:spike?2+8*s*s:id===3?-13-18*sin(a*4):0;
     const irregular=(sin(11*a)*2.2+sin(23*a)*1.1+cos(48*a)*.85)*(fringe?2.5:curly?2:1);
     return (hairline+slope)*smooth(.15,spike?.758:.9,c)-135*smooth(.07,-.87,c)
         -25*gauss(c-.27,0,.081,1)-17*gauss(c-.64,0,.09,1)+irregular;
   };
   const cap=(a,t,gap=0)=>{
     const start=edge(a),lo=Math.asin(clamp(start/crown,-.995,.98));
     const p=mix(lo,PI*.5,t),s=sin(a),c=cos(a),v=sin(p),u=cos(p),yy=crown*v;
     const [xx,y,zz]=profile(s,c,yy);
     const lift=smooth(0,.51,t),front=smooth(.17,.86,c);
     const f=(curly?8.5*sin(16*a+p*10)*sin(p*24-a*5)+3.5*sin(38*a+p*19):.91*sin(50*a+p*8))*u;
     const sweep=neat?smooth(.24,.66,v)*smooth(.995,.68,v)*smooth(-.45,.9,c):0;
     const q=lift*((curly?47:neat?13:spike?18:fringe?8:7)+f);
     const width=sweep*(id===0?23:24)+(curly?lift*u*9:0);
     const tuft=(neat?sin(13*a+9*p)*1.8+cos(19*a-p*7)*2.8:0)*sweep;
     const reach=gap+q+(hero?4:12);
     const shape=neat?1+u*(id===0?.9:-.78)*s*front:1;
     return [xx+reach*s*u+width*s+(neat?(id===0?16:-15)*v*lift:0),
       y+(peak-crown+gap+f)*v*lift*shape+tuft+sweep*13+gap*v*.21+(spike?59:0)*u*u*smooth(.32,.85,v),
       zz+(reach+front*lift*(neat?37:curly?18:1))*c*u];
   };
   const hairTint=(x,y,z)=>{
     const a=Math.atan2(x,z+19),f=cos(a),taper=smooth(.69,-.1,f)*smooth(edge(a)+161,edge(a)-20,y);
     const ripple=a*21-y*(id===0?.051:id===2?-.055:.023);
     const streak=.25*sin(ripple)+.21*sin(3.2*ripple+.48*sin(a*4))+.15*cos(4.7*ripple);
     return rgb(hairColor).multiplyScalar(1.15+streak).lerp(hue,taper*(fringe?.35:fade?.25:neat?.085:.02));
   };
   const rings=hero?34:11;
   const hair=sheet(hero?100:30,rings,(u,v)=>{
     const a=(u-.5)*TAU,t=clamp((v*rings-1)/(rings-1)),p=cap(a,t,!v?-21:0);
     if(!v)p[1]=edge(a);
     return p;
   });
   const hp=hair.attributes.position;
   for(let i=0;i<hp.count;i++){
     const x=hp.getX(i),y=hp.getY(i),z=hp.getZ(i),q=abs(x);
     const margin=max(0,peak-y),mask=smooth(22,124,z)*smooth(0,46,margin)*smooth(179,124,q);
     const minY=hairline+(id===0?13:id===1?26:id===2?16:20);
     const uy=clamp(y,minY,peak-26);
     const ux=x*(id===1?.90:.93);
     const strength=id===3?.8:.994;
     uvs.push((cx+ux)/tw,1-(cy-uy)/th);
     weights.push(mask*strength*smooth(hairline*.38,hairline*.68,y));
     hairTint(x,y,z).toArray(pigment,pigment.length);
     blink.push(0,0,0);talk.push(0,0,0);smile.push(0,0,0);gaze.push(0,0,0);
   }
   const prev=body;
   body=mergeGeometries([prev,hair]);prev.dispose();hair.dispose();
   if(curly){
     // The curly cut breaks silhouette into wavy, frayed locks. Keep the
     // base surface visible to avoid a rolled, uniform corkscrew pattern.
     const total=hero?484:16;
     for(let i=0;i<total;i++){
       const a=i*2.39996+rand()*.17, t=pow((i+.5)/total,1.38)*.88;
       const r=1.55+.93*rand(),turn=.15+.27*rand(),frizz=.8+rand();
       trace(hero?8:4,u=>cap(a-.08+turn*u+.12*sin(7*u+a),t+u*(.074+frizz*.125)-.039,2+sin(PI*u)*(4+frizz*4.2)+6*cos(u*11)),hero?r:4.9,scale(hairColor,.77+rand()*.86),0,true);
     }
   }
   if(hero){
     // Baby hairs soften the front edge into the photographed forehead.
     for(let i=0;i<105;i++){
       const a=(i/104-.5)*2.52;
       const k=(neat?(id===2?-1:1):sin(a*14))*.068;
       const len=.014+rand()*(curly?.047:neat?.031:.045);
       trace(4,t=>cap(a+k*t,-len+t*(len+.063),.6+sin(t*PI)*2.8),.76+rand()*.68,
         hairTint,0,true);
     }
   }
   if(hero&&(fringe||spike)){
     for(let i=0;i<84;i++){
       const a=(i/83-.5)*(fringe?1.72:2.2);
       const reach=fringe?3+rand()*14:1+rand()*6;
       const d=rand()*.091-.025,r=.55+rand()*1.16;
       trace(5,t=>cap(a+d*t,t*.22-(1-t)*reach/158,1+5*sin(PI*t)),r,
        scale(hairColor,.88+rand()),0,true);
     }
   }
   if(hero&&!curly){
     for(let i=0;i<235;i++){
       const a=(i/235-.5)*TAU+rand()*.033,side=cos(a)<.6;
       const r=rand(),base=side?.09+rand()*.81:rand()*.42;
       const strandDir=side?-.12:neat?(id===0?.84:-.92):fringe?-.07+.20*rand():spike?-.05+.10*rand():.04+.15*rand();
       const s=side?1.23:neat?1.35:1.67;
       trace(7,t=>cap(a+strandDir*t,max(-.093,base-.04)+t*(.27+.12*r),9*sin(PI*t)-1),s+1.55*r,
        side?hairTint:scale(hairColor,.69+rand()*1.39),0,true);
     }
   }
 }
 body.scale(unit,unit,unit);
 body.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
 body.setAttribute('weight',new T.Float32BufferAttribute(weights,1));
 body.setAttribute('color',new T.Float32BufferAttribute(pigment,3));
 if(hero){body.morphTargetsRelative=true;body.morphAttributes.position=[blink,talk,smile,gaze].map(a=>new T.Float32BufferAttribute(a,3))}
 const face=new T.Mesh(body,surfaceMaterial(team));face.name='face';root.add(face);
 // Batch by material and share immutable geometry across cloned bodies.
 for(const [i,parts] of bins.entries()){
   if(!parts.length)continue;
   const g=mergeGeometries(parts);
   g.scale(unit,unit,unit);
   for(const part of parts)part.dispose();
   const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:[.91,.44,.13][i],metalness:i===1?.38:0});
   if(i===2){m.transparent=true;m.opacity=.035;m.depthWrite=false;m.forceSinglePass=true}
   const mesh=new T.Mesh(g,m);mesh.name=['pinna-hair','frames','optics'][i];root.add(mesh);
 }
 root.name='portrait-'+id;
 return root;
}
export function createHead(id,hero=false){
 const key=id+(hero?10:0);
 if(!templates.has(key))templates.set(key,sculpt(id,hero));
 const root=templates.get(key).clone(),morph=root.getObjectByName('face').morphTargetInfluences;
 return {root,update(t=0,talk=0,blink,smirk=.12){
   if(!morph)return;
   const u=(t+.8+id*1.22)%(3.21+.087*id);
   morph[0]=blink==null?smooth(0,.071,u)*smooth(.19,.096,u):clamp(blink);
   morph[1]=clamp(talk);
   morph[2]=clamp(smirk+.053*sin(t*2.2+id),-.62,1.2);
   morph[3]=(.42*sin(t*1.32+id)+.24*Math.tanh(3.4*sin(t*1.64+.42)))*(1-morph[0]);
 }};
}

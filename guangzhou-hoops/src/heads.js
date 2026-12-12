// GZ FIVE • portrait geometry. Authoring coordinates are local to each set
// of landmarks; the external rig uses metres and pivots at the eye line.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {roster} from './roster.js';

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
 [1956,312,71.5,416,477,575,121,17,.455,.94,1,4,-4,57,-2, [50,92,121,139,153,162,167,167,164,146]],
 [ 221,306,68.5,399,466,571,161,43,.448,1.03,.97,4,1,55,-3, [57,96,123,135,145,156,159,157,156,142]],
 [ 647,313,68.5,403,455,552,143,18,.469,1.14,.96,4,1,54,-4, [61,106,134,148,158,161,164,168,165,147]],
 [1533,319,64,404,460,550,149,21,.476,.91,1.03,3,.7,51,-2, [67,111,139,148,156,160,162,165,164,143]],
 [1087,316,68.5,412,481,575,151,44,.450,1.01,1.03,1,2,55,-.2, [57,105,130,147,154,158,161,165,161,141]],
 // Guest team
 [ 225,315,77.5,405,479,608,142,12,.424,1.03,1.12,3,-2,66,0,[72,110,135,147,154,161,170,178,178,155]],
 [ 655,298,80.5,396,473,600,129,31,.423,1.10,1.17,1,-1,67,0,[67,114,145,154,159,168,164,167,171,152]],
 [1091,295,85.5,387,468,608,112,14,.421,1.10,1.25,3,-2,77,0,[75,119,146,162,168,175,169,167,165,147]],
 [1528,300,79,391,462,606,171,14,.428,.97,1.19,1,-2,73,0,[74,114,149,159,164,171,167,166,166,148]],
 [1966,289,87,387,467,618, 51,44,.414,.99,1.21,1,-2,72,0,[75,118,149,159,169,177,174,182,175,148]]
];
const atlas=[[2172,724,'./assets/faces.webp'],[2172,724,'./assets/rivals.webp']];
const templates=new Map(), skins=[];
function albedo(team){
 if(typeof document==='undefined')return null;
 if(!skins[team]){
   const tex=new T.TextureLoader().load(atlas[team][2]);
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;skins[team]=tex;
 }
 return skins[team];
}
function surfaceMaterial(team){
 const mat=new T.MeshStandardMaterial({vertexColors:true,map:albedo(team),roughness:.76});
 if(!mat.map)return mat;
 // Feather albedo into vertex pigmentation along the temples. The atlas
 // adds detail to a closed volume. No face planes or camera constraints.
 mat.onBeforeCompile=shader=>{
   shader.vertexShader='attribute float weight; varying float vWeight;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vWeight = weight;');
   shader.fragmentShader='varying float vWeight;\n'+shader.fragmentShader.replace('#include <map_fragment>','').replace('#include <color_fragment>',`
    #include <color_fragment>
    vec4 pigment=texture2D(map,vMapUv);
    diffuseColor.rgb=mix(diffuseColor.rgb,pigment.rgb*vec3(1.076,1.016,.97),vWeight*pigment.a);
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
 const unit=mm*.001,skin=roster[id].skin,team=Number(id>=5),[tw,th]=atlas[team];
 const yN=cy-ny,yM=cy-my,chin=cy2-cy,hairline=cy-fy,peak=cy-top;
 const curly=id===3||id===7||id===8,fade=id===1||id===4||id===5||id===6;
 const neat=id===0||id===2,bald=id===9;
 const crown=peak-(bald?0:curly?47:neat?45:fade?21:22);
 // The two posterior neck slopes and the mandible have different tapers.
 const ring=section([
   [-chin,0,0,139],[-chin*.989,w[0]*.52,31,132],[-chin*.959,w[0],61,115],
   [-chin*.88,w[1],92,92],[-chin*.766,w[2],127,60],[-chin*.62,w[3],158,34],
   [-chin*.43,w[4],189,6],[-chin*.25,w[5],207,-9],[0,w[6],211,-16],
   [crown*.25,w[7],211,-17],[crown*.5,w[8],201,-17],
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
   return 10.2*g(90,-66,60,51)-16*g(eye,0,40,22)+9.2*g(eye,0,26,16)
     +8.4*g(62,33,43,20)-5.4*g(128,14,30,39)+3.7*g(100,-104,53,41)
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
   return [x,y,b+c*d*(1+(c>0?.273*s*s:-.42*smooth(-50,-206,y)))+(c>.03?features(x,y)*smooth(.16,.83,c):0)];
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
   const cover=smooth(.992,.76,abs(s))*smooth(0,.34,c);
   const capWeight=bald?smooth(crown*.95,crown*.65,y):smooth(hairline-4,hairline-29,y);
   const amount=cover*capWeight*smooth(-chin*1.025,-chin*.88,y);
   const xShift=drift*smooth(0,yN,y),yShift=slope*(x/max(1,eye))*gauss(x,y,181,88);
   uvs.push((cx+x+xShift)/tw,1-(cy-y+yShift)/th);
   const tangent=smooth(0,.65,c);
   let brightness=.83+.20*tangent-.11*smooth(-chin*.65,-chin,y)-.105*smooth(hairline-48,hairline,y);
   if (id===1||id===9)brightness-=smooth(-chin*.71,-chin*.96,y)*(id===1?.64:.78)*tangent;
   const color=hue.clone().multiplyScalar(brightness);
   if(inside){
     const enamel=hero&&(layer===4||layer===2)?smooth(.83,.48,ax/mouth):0;
     const shade=(layer===2?.42:.65)*(.90+.1*sin(PI*ax/8)**2);
     color.lerp(rgb(0x2d0f16).lerp(rgb(0xffe2c5).multiplyScalar(shade),enamel),lipQ*front);
   }
   weights.push(amount*(inside?1-lipQ*front:1));
   color.toArray(pigment,pigment.length);
   const ey=y-slope*(x/eye)*gauss(x,y,181,88),shut=clamp(1-((ax-eye)/45)**2),k=front*smooth(0,.43,shut)*smooth(31,13,abs(ey));
   blink.push(0,k*(-4+3*(1-shut)-ey)*.965*unit,-(.6*k+orb*2.42)*unit);
   const chinWeight=smooth(-chin*.86,-chin*.99,y);
   const jaw=mix(front,1,chinWeight)*smooth(yM+8,-chin*.97,y);
   const gape=inside?(layer===2?.26:layer===3?.02:layer===4?.035:-.665):side<0?-.70:.30;
   const straighten=inside&&layer>0?-seam(x)*.75:0;
   talk.push(0,((gape*20+straighten)*morph*gauss(0,y-yM,1,48)*(1-chinWeight)-jaw*7)*unit,-jaw*2*unit);
   smile.push(Math.sign(x)*front*gauss(ax-mouth,y-yM,32,38)*6*unit,front*(gauss(ax-mouth,y-yM,24,27)*8+gauss(ax-eye,y-40,54,26)*3)*unit,0);
   return p;
 });
 
 // Auricular relief is integrated with the portrait pigment at hero scale.
 if(hero){
   const refs=[
     [1750,293,425,2161,285,421],[28,314,432,425,304,417],
     [466,298,433,849,287,418],[1336,311,422,1718,309,417],
     [886,296,423,1290,292,422],[17,311,436,420,312,441],
     [449,292,419,857,290,416],[883,294,434,1289,292,437],
     [1321,305,437,1725,302,439],[1750,288,423,2167,287,424]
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
   const rad=fine?1.85:bold?5.7:box?3.55:3.32;
   const color=fine?0xb2835d:bold?0x1c1a21:box?0x302226:0x422c25;
   const ew=fine?57:box?61:large?69:65,eh=fine?54:box?40:large?60:57;
   const cy=large?-16:box?-3:bold?-8:-5;
   const dist=ew+(fine?15:12),degree=fine?.98:bold?.78:.59;
   const corners=x=>Math.sign(x)*pow(abs(x),degree);
   const depth=x=>224-.00193*x*x;
   const hy=cy+(fine?10:bold?24:large?26:21);
   for(const s of [-1,1]){
     const lens=(a,k=1)=>{
       const dy=corners(sin(a))*k,dx=corners(cos(a))*k,xx=dist+dx*(ew+(fine?.2:bold?7:4)*dy);
       return [xx*s,cy+eh*dy+dx*(box?5:2),depth(xx)+dy*5+(1-k*k)*3];
     };
     const hinge=dist+ew-1,hz=depth(hinge);
     if(hero){
       add(sheet(42,5,(u,v)=>lens(TAU*u,v)),(x,y,z)=>rgb(fine?0xffebce:0x669bb9).lerp(rgb(0xfffbf2),smooth(8,0,abs(x*.3+y-9))),2);
       sphere(s*(hinge+2),hy,hz+2,4,3,2,0xd8b882,[0,0,0],8,1);
       trace(6,t=>lens(1.2+t*.42,.94),.67,0x7f8e9c,1,true);
     }
     trace(hero?46:16,t=>lens(t*TAU),hero?rad:max(3.6,rad),large?(x,y)=>rgb(0xcfa482).lerp(rgb(color),smooth(-38,0,y)):color,1);
     stroke([[s*(hinge-7),hy,hz+4],[s*(hinge+7),hy,hz],[s*(w[6]+2),hy-7,87],[s*(w[6]+10),3,18],[s*(w[6]+4),-19,-17]],max(3,rad*.92),color,hero?15:5,1);
   }
   const bridgeY=fine?1:box?10:bold?7:3;
   stroke([[-(dist-ew+3),bridgeY,224],[0,bridgeY+5,228],[dist-ew+3,bridgeY,224]],hero?rad:4,color,hero?8:3,1);
 }
 // The cap follows the cranial arcs before rising to the volume of the cut.
 if(!bald){
   const hairColor=[0x161216,0x181619,0x151317,0x241d20,0x171417,0x211d20,0x12131a,0x17151a,0x1e191e][id];
   const coils=id===5||id===7||id===8;
   const fringe=id===1,spike=id===4;
   const edge=a=>{
     const c=cos(a),s=sin(a);
     const slope=neat?(id===2?-29*s-18+6*cos(3.1*a):15*s-5*cos(3.8*a)):fringe?12*s+6*sin(a*10)-6:spike?-8+7*s*s:id===3?-18:0;
     const irregular=(sin(11*a)*2.2+sin(23*a)*1.1+cos(48*a)*.85)*(fringe?2.5:1);
     return (hairline+slope)*smooth(.15,spike?.77:.9,c)-135*smooth(.07,-.87,c)
         -25*gauss(c-.27,0,.081,1)-17*gauss(c-.64,0,.09,1)+irregular;
   };
   const cap=(a,t,gap=0)=>{
     const start=edge(a),lo=Math.asin(clamp(start/crown,-.995,.98));
     const p=mix(lo,PI*.5,t),s=sin(a),c=cos(a),v=sin(p),u=cos(p),yy=crown*v;
     const [xx,y,zz]=profile(s,c,yy);
     const lift=smooth(0,.51,t),front=smooth(.17,.86,c);
     const f=(curly||coils?8.5*sin(16*a+p*10)*sin(p*24-a*5)+3.5*sin(38*a+p*19):.91*sin(50*a+p*8))*u;
     const q=lift*((curly?36:id===5?20:neat?10:spike?24:fringe?2:7)+f);
     const reach=gap+q+(hero?4:12);
     const shape=neat?1+u*.35*s*front:1;
     return [xx+reach*s*u + (neat?-15*v*lift:0),
       y+(peak-crown+gap+f)*v*lift*shape+gap*v*.21+(spike?64:0)*u*u*smooth(.32,.85,v),
       zz+(reach+front*lift*(neat?27:curly?9:1))*c*u];
   };
   const hairTint=(x,y,z)=>{
     const a=Math.atan2(x,z+19),f=cos(a),taper=smooth(.69,-.1,f)*smooth(edge(a)+161,edge(a)-20,y);
     const ripple=a*21-y*(id===0?.051:id===2?-.055:.023);
     const streak=.25*sin(ripple)+.21*sin(3.2*ripple+.48*sin(a*4))+.15*cos(4.7*ripple);
     return rgb(hairColor).multiplyScalar(1.15+streak).lerp(hue,taper*(fringe?.44:fade?.32:neat?.12:.035));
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
     const margin=max(0,peak-y),mask=smooth(22,124,z)*smooth(0,46,margin)*smooth(169,121,q);
     const minY=hairline+(id===0?11:id===1?32:id===2?14:29);
     const uy=clamp(y,minY,peak-26);
     const ux=x*(id===1?.90:.93);
     const strength=id===8?.26:id===3?.74:.88;
     uvs.push((cx+ux)/tw,1-(cy-uy)/th);
     weights.push(mask*strength*smooth(hairline*.38,hairline*.68,y));
     hairTint(x,y,z).toArray(pigment,pigment.length);
     blink.push(0,0,0);talk.push(0,0,0);smile.push(0,0,0);gaze.push(0,0,0);
   }
   const prev=body;
   body=mergeGeometries([prev,hair]);prev.dispose();hair.dispose();
   if(id===8){
     const stripe=(u,v)=>{
       const a=TAU*(u-.5),s=sin(a),c=cos(a),y=-10+127*smooth(-.02,.92,c)+66*v;
       const p=profile(s,c,y);
       const lift=10+10*sin(PI*v)+19*(1-smooth(.1,.84,c));
       return [p[0]+s*lift,p[1],p[2]+c*lift];
     };
     add(sheet(hero?60:28,hero?8:3,stripe),(x,y,z)=>rgb(0x273571).multiplyScalar(.91+.12*sin(3*y)));
   }
   if(curly||coils){
     const total=hero?298:id===7?20:12;
     for(let i=0;i<total;i++){
       const a=i*2.39996+rand()*.24, t=pow((i+.4)/total,1.18)*.996;
       if(id===8&&t<.43)continue;
       const p=cap(a,t),azi=a+rand()*TAU,q=mix(.18,1.57,t);
       const N=[sin(a)*cos(q),sin(q),cos(a)*cos(q)];
       const U=[cos(a),0,-sin(a)],V=[-sin(a)*sin(q),cos(q),-cos(a)*sin(q)];
       const width=coils?9+rand()*5:5+rand()*5,amp=coils?11:19;
       const tail=id===7?48+rand()*20:amp;
       trace(hero?8:4,t=>{
         const h=TAU*t+azi;
         const dx=(t-.5)*tail+amp*sin(h)*.59,dy=amp*cos(h)*.71;
         const dz=(sin(PI*t)-.2)*(id===7?27:11)+sin(2*h)*3;
         return p.map((val,j)=>val+U[j]*(dx*cos(azi)+dy*sin(azi))+V[j]*(dx*sin(azi)-dy*cos(azi))+N[j]*dz);
       },width,scale(hairColor,.76+rand()*.98),0,true);
     }
   }
   if(hero&&(fringe||spike)){
     for(let i=0;i<84;i++){
       const a=(i/83-.5)*(fringe?1.72:2.2);
       const reach=fringe?3+rand()*14:1+rand()*6;
       const d=rand()*.091-.025,r=.98+rand()*1.51;
       trace(5,t=>cap(a+d*t,t*.22-(1-t)*reach/158,1+5*sin(PI*t)),r,
        scale(hairColor,.88+rand()),0,true);
     }
   }
   if(hero&&!curly&&!coils){
     for(let i=0;i<235;i++){
       const a=(i/235-.5)*TAU+rand()*.033,side=cos(a)<.6;
       const r=rand(),base=side?.09+rand()*.81:rand()*.42;
       const strandDir=side?-.12:neat?(id===0?.72:-.66):fringe?-.07+.20*rand():spike?-.05+.10*rand():.04+.15*rand();
       const s=side?2.1:neat?1.4:2.3;
       trace(7,t=>cap(a+strandDir*t,max(-.093,base-.04)+t*(.27+.12*r),6*sin(PI*t)-2),s+.86*r,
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
   const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:[.77,.31,.13][i],metalness:i===1?.38:0});
   if(i===2){m.transparent=true;m.opacity=.052;m.depthWrite=false;m.forceSinglePass=true}
   const mesh=new T.Mesh(g,m);mesh.name=['pinna-hair','frames','optics'][i];root.add(mesh);
 }
 root.name='portrait-'+id;
 return root;
}
export function createHead(id,hero=false){
 const key=id+(hero?10:0);
 if(!templates.has(key))templates.set(key,sculpt(id,hero));
 const root=templates.get(key).clone(),morph=root.getObjectByName('face').morphTargetInfluences;
 return {root,update(t=0,talk=0,blink){
   if(!morph)return;
   const u=(t+1.31+id*1.61)%(3.21+.087*id);
   morph[0]=blink==null?smooth(0,.071,u)*smooth(.19,.096,u):clamp(blink);
   morph[1]=clamp(talk);
   morph[2]=.12+.11*sin(t*2.2+id);
   morph[3]=(.42*sin(t*1.32+id)+.26*Math.tanh(3.4*sin(t*1.64+.42)))*(1-morph[0]);
 }};
}

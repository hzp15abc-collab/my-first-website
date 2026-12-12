// Forbidden Night | articulated figures. Units in metres, local forward -Z.
// Each costume has one shared rest mesh with a separate dynamic vertex buffer per actor.
// The same indexed surface and joint transforms feed WebGL and the small software renderer.
import * as T from './three.module.js';
const {abs,sin,cos,atan2,hypot,max,min,pow,sqrt,exp,PI,sign,floor}=Math, TAU=PI*2;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const sat=x=>min(1,max(0,x)), mix=(a,b,m)=>a+(b-a)*m;
const unitY=V(0,1,0),down=V(0,-1,0),forward=V(0,0,-1);
const iron=0x242730,ink=0x14151c,hair=0x18151b,leather=0x492b24,walnut=0x7e4932,red=0xbc3121,vermilion=0xe44727,
 ochre=0x9d6532,gold=0xe1ab57,bright=0xffdf8d,old=0xb4874b,blue=0x38667a,cream=0xe1d5b4,silk=0x92b1b2;
const templates=new Map(),colorMap=new Map();
function rgb(n){
 if(!colorMap.has(n))colorMap.set(n,new T.Color(n));
 return colorMap.get(n)
}
function form(style,dead,H){
 const key=style+(dead?10:0)+(H?20:0);
 if(templates.has(key))return templates.get(key);
 const plate=style===2&&!dead,plain=style===1&&!dead,guard=!plain&&!plate&&!dead;
 const cloth=dead?[0x314f4b,0x44474f,0x45303d][style]:plain?0xa48d6e:plate?0x495059:0x263e5e;
 const deep=dead?0x172728:plain?0x51463b:plate?0x262830:0x18253b;
 const light=dead?0x929576:plain?0xcbbe9c:plate?0xd7a362:0x47778d;
 const edge=plain?0x665c4d:plate?0xc18e51:gold;
 const skin=dead?0x96aa99:[0xd29e80,0xc69072,0xb68062][style];
 const shade=dead?0x47554f:0x8d5945;
 const pts=[],colors=[],indices=[],uv=[],spans=[];
 let part='';
 function joint(j){
   part=j;spans.push({key:j,start:pts.length})
 }
 function vert(x,y,z,n,k=1,u=NaN,v=NaN){
   const i=pts.length/3,c=rgb(n);
   if(part.startsWith('upper')){x*=plate?.9:.813;z*=plate?.93:.82}
   else if(part.startsWith('fore')){
     const thin=.815+.153*sat((-y-.219)*15);
     x*=thin;z*=thin
   }
   pts.push(x,y,z);colors.push(c.r*k,c.g*k,c.b*k);
   uv.push(isNaN(u)?(x+.57*z)*9:u,isNaN(v)?(y+.37*z)*9:v);
   return i
 }
 function quad(a,b,c,d){indices.push(a,b,c,a,c,d)}
 function patch(n,list,k=1){
   const j=pts.length/3;for(const v of list)vert(v[0],v[1],v[2],n,v[3]??k);
   for(let q=2;q<list.length;q++)indices.push(j,j+q-1,j+q)
 }
 const spow=(a,p)=>sign(a)*pow(abs(a),p);
 function loft(n,rows,count,options={}){
   const {shape,rot,pivot,warp,closed=true,start=0,end=TAU}=options;
   let last=[],row=[],idx=0;const point=V();
   for(const [y,w,d,x=0,z=0,k=1] of rows){
     for(let i=0;i<=count-(closed?1:0);i++){
       const a=start+(end-start)*i/count,s=sin(a),c=cos(a);
       point.set(x+w*(shape?spow(s,shape):s),y,z-d*(shape?spow(c,shape):c));
       const f=warp?warp(point,a,idx,s,c):1;
       if(rot)point.applyQuaternion(rot);
       if(pivot)point.add(pivot);
       row.push(vert(point.x,point.y,point.z,n,k*(f??1)))
     }
     if(last.length)for(let i=0;i<count;i++){const j=(i+1)%row.length;quad(last[i],row[i],row[j],last[j])}
     last=row;row=[];idx++
   }
 }
 function tube(n,a,b,w,u=w,N=H?7:4){
   const A=V(...a),B=V(...b).sub(A),h=B.length();
   const rot=new T.Quaternion().setFromUnitVectors(unitY,B.normalize());
   loft(n,[[0,w,w],[h,u,u]],N,{rot,pivot:A})
 }
 function cord(n,w,points,N=H?5:3){
   for(let i=1;i<points.length;i++)tube(n,points[i-1],points[i],w,w,N)
 }
 function egg(n,x,y,z,w,h,d,N=H?9:5,m=H?6:3){
   const rows=[];
   for(let j=0;j<=m;j++){
     const a=PI*j/m;
     rows.push([y-h*cos(a),w*sin(a),d*sin(a),x,z,.76+.24*sin(a)])
   }
   loft(n,rows,N)
 }
 function band(n,y,h,w,d,x=0,z=0,N=H?20:7){
   loft(n,[[y,w,d,x,z,.9],[y+h,w,d,x,z]],N)
 }
 function trim(n,y,w,d,h=.006,z=0,N=H?24:8){band(n,y-h/2,h,w,d,0,z,N)}
 function pleat(u,a,j,f=1){
   const q=sin(11*a+f*u.y*3+.23)*.56+cos(6*a-u.y*f*4)*.52+cos(17*a-u.y*f*15)*.19;
   const fold=part.startsWith('upper')||part.startsWith('fore')?.2*sin(u.y*92+sin(a*3)*2):0;
   u.x+=sin(a)*(q*.006+.019*fold);u.z-=cos(a)*(q*.006+.019*fold);
   return 1+q*.32+fold
 }
 function tab(n,x0,x1,y0,y1,z,tilt=0,k=1){
   patch(n,[[x0,y0,z,k*.8],[x1,y0,z,k*.83],[x1+tilt,y1,z],[x0+tilt,y1,z]])
 }
 function slash(n,x,y,X,Y,w,z){
   const d=w*.5/max(.00001,hypot(X-x,Y-y)),s=d*(X-x),c=d*(Y-y);
   patch(n,[[x+c,y-s,z],[X+c,Y-s,z],[X-c,Y+s,z],[x-c,y+s,z]])
 }
 function dash(n,w,z,list){
   for(let i=2;i<list.length;i+=2)slash(n,list[i-2],list[i-1],list[i],list[i+1],w,z)
 }
 function stitch(n,x,y,z,r,t,S=28){
   for(let i=0;i<S;i++){
     const a=i*TAU/S,b=(i+1)*TAU/S;
     patch(n,[[x+cos(a)*r,y+sin(a)*r,z],[x+cos(b)*r,y+sin(b)*r,z],[x+cos(b)*(r-t),y+sin(b)*(r-t),z],[x+cos(a)*(r-t),y+sin(a)*(r-t),z]])
   }
 }
 // Silk court rank badge, edged in key fret and embroidered with a crane above waves.
 function badge(s){
   const z=s*.135;
   tab(ink,-.128,.128,.218,.465,z);
   tab(ochre,-.121,.121,.225,.458,z+s*.001);
   tab(deep,-.113,.113,.233,.450,z+s*.002);
   if(!H){tab(light,-.081,.081,.27,.42,z+s*.006);return}
   const col=s>0?gold:old;
   for(const side of [-1,1]){
     tab(bright,side*.122,side*.119,.226,.458,z+s*.003);
     for(let j=0;j<10;j++){
       const x=-.11+.022*j,Y=.235+.021*j;
       tab(gold,x,x+.014,.229,.233,z+s*.004);tab(gold,x,x+.014,.448,.452,z+s*.004);
       tab(gold,side*.114,side*.119,Y,Y+.013,z+s*.004)
     }
   }
   const Z=z+s*.006;
   for(let i=0;i<6;i++){
     const y=.24+.008*i;
     for(let j=0;j<10;j++){
       const x=-.108+j*.0216;
       dash(i%2?silk:blue,.0033,Z,[x,y,x+.008,y+.004,x+.0216,y])
     }
   }
   for(let j=0;j<5;j++){
     const d=j*.017,y=.284+j*.012;
     for(const side of [-1,1]){
       const x=side*(.097-d);
       dash(j%2?blue:old,.004,Z,[x,.279,x*.71,y,x*.38,.271])
     }
   }
   stitch(red,.074,.411,Z,.022,.021);
   for(let j=0;j<3;j++)stitch(col,-.077,.362+(.028*j),Z,.022-.004*j,.0036,15);
   // Two pinions drawn as separate tapered satin stitches.
   for(let i=0;i<10;i++){
     const a=i/10,x=-.109+.09*a,y=.431-.014*sin(PI*a);
     patch(i%2?cream:bright,[[.02,.337,Z],[-.018+.04*a,.352,Z],[x,y,Z],[x+.009,y-.031,Z]]);
     const u=-.103+.04*a,v=.281+.054*a;
     patch(i%2?old:cream,[[-.016,.355,Z+s*.002],[.015,.337,Z+s*.002],[u,v,Z+s*.002],[u+.01,v+.012,Z+s*.002]])
   }
   const Y=Z+s*.003;
   dash(cream,.013,Y,[-.028,.35,.013,.335,.045,.34,.046,.361,.03,.38,.042,.388,.058,.38]);
   slash(gold,.057,.382,.093,.374,.006,Y);
   tab(red,.042,.059,.386,.392,Y);
   tab(ink,.052,.056,.381,.385,Y+s*.002);
   for(const side of [-1,1]){
     const x=side*.009;
     dash(gold,.004,Y,[x,.34,x+.015,.312,x+.01,.277,x+.025,.272])
   }
 }
 joint('spine');
 loft(cloth,[
   [-.05,.181,.114,0,.008,.5],[.045,.18,.117,0,.007,.65],[.104,.161,.104,0,.006,.76],
   [.145,.163,.103,0,.003,.53],[.18,.18,.119,0,.002,.82],[.235,.184,.122],
   [.299,.2,.128],[.39,.222,.129,0,-.004],[.453,.228,.119,0,.001],
   [.497,.214,.103,0,.007],[.544,.118,.094,0,.008,.76],[.574,.079,.084,0,.004,.62]
 ].filter((_,i)=>H||[0,3,4,7,9,11].includes(i)),H?34:9,{shape:.83,warp:H?(p,a,j)=>pleat(p,a,j,j<5?3:1):null});
 if(guard||dead){
   badge(1);if(H)badge(-1);
   if(guard&&H){
     // Raised, gold-wrapped thread along the cape.
     for(const s of [-1,1]){
       for(const side of [-1,1]){
         const curve=(u,v)=>[side*u,v,s*(.112-(v-.49)*.4-.85*u*u)];
         const chain=[];
         for(let i=0;i<13;i++){
           const u=.008+i*.014;
           chain.push(curve(u,.502-.015*sin(i*PI/12)))
         }
         cord(old,.0023,chain,4);
         for(let i=0;i<3;i++){
           const x=.038+i*.043,y=.503+.004*cos(i*3);
           const verts=[];
           for(let j=0;j<13;j++){
             const a=j/12*TAU;
             verts.push(curve(x+.022*cos(a),y+.008*sin(a*2)))
           }
           cord(i===1?gold:0x927853,.0016,verts,3)
         }
       }
     }
   }
 }
 if(plain){
   for(const s of [-1,1]){
     const path=[[.039*s,.539,-.096],[.116*s,.46,-.115],[.12*s,.29,-.116],[.09*s,.146,-.112]];
     if(s>0)cord(deep,.012,path,5);
     if(H){
       for(const i of [.224,.285,.346,.407,.468]){
         const x=.109*s;
         if(s>0){tube(deep,[x-.034,i,-.124],[x+.024,i,-.116],.005,.005,5);egg(deep,x-.02,i,-.126,.008,.01,.009,6,4)}
       }
       cord(light,.003,[[.057*s,.44,.128],[.177*s,.38,.081],[.166*s,.279,.08],[.141*s,.158,.076]])
     }
   }
   if(H){
     // Mended linen and a cross-body strap.
     tab(0x887664,-.11,-.031,.278,.37,.13,.004);
     for(let i=0;i<6;i++)tab(light,-.11,-.1,.28+.015*i,.284+.015*i,.131);
     for(const s of [-1,1]){
       const zz=s*.126;cord(leather,.026,[[.138,.514,zz*.49],[.059,.409,zz],[0,.34,zz],[-.12,.214,zz*.81],[-.148,.118,zz*.57]],9);
     }
   }
 }
 // Bell-shaped lamellar faulds and gilded scales, with staggered light and shadow.
 function scales(x,y,z,w,h,count,rows,sgn=1){
   for(let j=0;j<rows;j++)for(let i=0;i<count;i++){
     const X=x+(i-(count-1)*.5)*w,Y=y+j*h,Z=z-abs(X-x)*.36*sgn;
     const a=w*.47,b=Z-Math.sign(X-x)*a*.36*sgn,d=Z+Math.sign(X-x)*a*.36*sgn;
     const c=[0x73757a,0x5e656b,0x8b8881,0x77746e,0xa39478][(i*11+j*3)%5];
     patch(c,[[X-a,Y+.005,d],[X,Y,Z+sgn*.002,1.25],[X+a,Y+.005,b],[X+a,Y+h,b,.49],[X-a,Y+h,d,.49]]);
     if(H)tab(gold,X-.0026,X+.0026,Y+h*.55,Y+h*.72,Z+sgn*.0035);
   }
 }
 if(plate){
   if(H){
     for(const s of [-1,1]){
       scales(0,.201,s*.164,.034,.044,11,6,s);
       tube(old,[-.178,.469,s*.093],[0,.449,s*.163],.007);
       tube(old,[.178,.469,s*.093],[0,.449,s*.163],.007);
       stitch(ochre,0,.36,s*.167,.084,.08);
       stitch(iron,0,.36,s*.168,.076,.075);
       stitch(gold,0,.36,s*.17,.069,.005);
       for(let i=0;i<12;i++){
         const a=i*TAU/12;
         slash(bright,cos(a)*.022,.36+sin(a)*.022,cos(a+.29)*.061,.36+sin(a+.29)*.061,.008,s*.172)
       }
       egg(gold,0,.36,s*.17,.025,.025,.014)
     }
   }else for(const s of [-1,1]){tab(old,-.081,.081,.25,.42,s*.137);tab(deep,-.07,.07,.26,.41,s*.139)}
 }
 // The high, fitted collar and the raised shoulder cape.
 loft(deep,[[.449,.243,.122,0,.003,.75],[.475,.254,.124],[.51,.221,.107],[.552,.128,.099],[.565,.096,.091]],H?24:8);
 trim(edge,.46,.252,.126,plain?.009:.012);
 if(H)trim(light,.474,.257,.128,.005);
 loft(plain?deep:cloth,[[.538,.098,.088],[.584,.093,.09],[.601,.077,.082]],H?22:7);
 trim(plain?light:edge,.583,.095,.093,H?.006:.011,0,H?22:7);
 if(H&&!plain){
   trim(0x891c1a,.565,.100,.094,.016,0,22);
   trim(old,.557,.113,.097,.004,0,22)
 }
 if(H)trim(cream,.595,.083,.086,.009);
 // Sash and belt ornaments.
 loft(plain?deep:leather,[[.078,.172,.115],[.096,.179,.121],[.142,.179,.122],[.155,.173,.112]],H?26:8);
 if(!plain){
   trim(edge,.093,.181,.126,.008);trim(edge,.147,.181,.126,.007);
   if(H)for(let i=0;i<14;i++){
     const t=i*TAU/14,x=sin(t)*.18,z=-cos(t)*.123;
     egg(old,x,.12,z,.017,.019,.015,7,4);
     egg(bright,x*1.03,.12,z*1.05,.009,.012,.01,6,4)
   }
 }
 if(H&&guard){
   const sash=0x8c2d20;
   band(sash,.055,.021,.183,.127,0,0,25);
   trim(ochre,.074,.184,.13,.005,0,25)
 }
 tab(edge,-.047,.047,.086,.153,-.134);
 if(H){
   tab(leather,-.039,.039,.095,.145,-.135);
   tab(plain?walnut:gold,-.034,.034,.1,.14,-.136);
   if(!plain)egg(0x67ab96,0,.12,-.14,.022,.019,.008);
   for(const s of [-1,1]){
     const x=s*.164,z=s*.067;
     cord(s<0?0x8c291e:leather,.012,[[x,.13,z],[x*1.14,.08,z],[x*1.18,-.048,z+.036]]);
     loft(s<0?plain?deep:0x236b65:leather,[[-.11,.022,.018],[-.09,.047,.036],[-.039,.051,.032],[-.01,.029,.023],[.004,.014,.019]],10,{pivot:V(x*1.21,0,z+.023)});
     band(old,-.022,.009,.035,.032,x*1.21,z+.023,10);
     egg(gold,x*1.21,-.056,z+.058,.011,.016,.009)
   }
 }

 joint('head');
 // Sculpted profile. The eye sockets, jaw, cheeks and brow are shaped in the loft.
 loft(skin,[[-.053,.065,.071,0,.01,.34],[.052,.068,.069,0,.009,.55],[.107,.063,.073,0,.007,.58]],H?21:7);
 const control=[
   [.041,.018,.018,0,-.061,.29],[.046,.029,.035,0,-.051,.48],[.052,.038,.049,0,-.043,.61],
   [.061,.051,.071,0,-.023,.71],[.078,.071,.082,0,-.012],[.104,.079,.096,0,-.004],
   [.121,.084,.098,0,.001],[.143,.091,.101,0,.005],[.163,.092,.101,0,.005],
   [.178,.09,.098,0,.006],[.187,.089,.102,0,.005],[.205,.09,.103,0,.004],
   [.24,.09,.098,0,.003,.78],[.269,.071,.081,0,.004,.61],[.297,0,0]
 ];
 const rings=[];
 for(let i=0;i<control.length;i++){
   const row=control[i],n=control[i+1];
   if(!H&&![0,3,6,8,11,14].includes(i))continue;
   rings.push(row);
   if(H&&n&&i<12){
     const last=control[max(0,i-1)],future=control[min(control.length-1,i+2)];
     rings.push(Array.from({length:6},(_,k)=>((row[k]??1)+(n[k]??1))*.5625-((last[k]??1)+(future[k]??1))*.0625))
   }
 }
 loft(skin,rings,H?54:9,{shape:.845,warp:(p,a,j,s,c)=>{
   if(plain)p.x*=.945;
   if(plate)p.x*=1.035;
   if(c<.21)return .77;
   const x=abs(p.x),y=p.y,node=(X,Y,w,h)=>exp(-((x-X)**2/(w*w)+(y-Y)**2/(h*h)));
   const socket=node(.037,.17,.022,.016),bridge=node(0,.149,.011,.042),cheek=node(.05,.141,.032,.021);
   const fold=node(.018+(.132-y)*.34,.116,.006,.028),brow=node(.032,.184,.036,.009),chin=node(0,.078,.023,.011);
   p.z+=socket*.009-bridge*.011-cheek*.005-.003*brow-.004*node(0,.058,.021,.015)+fold*.0026+.002*chin;
   const beard=sat((.114-y)*37+(.054<x?.73:0))*(y>.093&&x<.032?.5:1);
   const tone=.98-.53*socket+bridge*.15+cheek*.17-.22*node(.074,.11,.021,.029)+brow*.054-.12*fold-.08*chin;
   return tone*(1-.18*beard)+.026*sin(2083*x+sin(y*116)*21)
   
 }});
 if(H){
   loft(skin,[[.117,.007,.008,0,-.103,.4],[.124,.015,.014,0,-.106],[.134,.014,.017,0,-.112],[.141,.012,.015,0,-.111],[.164,.011,.012,0,-.101],[.189,.009,.009,0,-.095]],10);
   for(const s of [-1,1]){
     const x=s*.034;
     egg(shade,s*.012,.126,-.106,.009,.008,.01,8,5);
     egg(0x5f3328,s*.01,.126,-.117,.004,.003,.004,6,3);
     egg(0x855e49,x,.168,-.092,.02,.007,.006,10,5);
     egg(0xe3d6c6,x,.168,-.094,.017,.0047,.005,12,5);
     egg(0x26170f,x,.169,-.099,.005,.0047,.002,10,5);
     egg(cream,x+s*.002,.171,-.101,.0014,.0014,.001,5,3);
     cord(0x58392a,.0013,[[x-.018*s,.166,-.099],[x-.006*s,.172,-.099],[x+.006*s,.173,-.098],[x+.018*s,.172,-.092]],6);
     cord(shade,.0012,[[x-.014*s,.164,-.097],[x,.161,-.096],[x+.016*s,.163,-.092]],5);
     cord(0x34241c,.003,[[x-.021*s,.181,-.103],[x-.003*s,.185,-.1],[x+.01*s,.186,-.096],[x+.024*s,.185,-.087]],6);
     tube(hair,[x+.012*s,.186,-.096],[x+.035*s,.18,-.081],.003,.0006,6);
     for(let a=0;a<9;a++){
       const k=a/9,y=.18+.003*cos((k-.67)*3),z=-.103+.012*k*k;
       tube(0x422c1c,[s*(.012+k*.039),y,z],[s*(.018+k*.042),y+.006,z+.001],.0007,.0002,3)
     }
     egg(0x925949,s*.011,.099,-.1,.014,.0035,.0045,9,4);
     egg(skin,s*.089,.14,.005,.018,.035,.016,8,6);
     egg(shade,s*.099,.143,.001,.007,.023,.012,8,5);
     if(!guard){
       for(let i=0;i<11;i++){
         const k=i/10;
         tube(i%2?0x483125:hair,[s*(.003+.017*k),.112-.006*k,-.111+.003*k],[s*(.012+k*.023),.095-.018*k,-.108+.015*k],.0018,.0008,5)
       }
     }
   }
   egg(0xb77a66,0,.091,-.099,.019,.003,.005);
   egg(0x624238,0,.096,-.101,.022,.0012,.005);
   if(!guard){
     loft(0x302123,[[.005,.005,.004,0,-.091],[.05,.023,.013,0,-.082],[.072,.016,.008,0,-.088]],14);
     for(let i=0;i<18;i++){
       const k=i/9-1;
       tube(i%3?0x3c2e28:0x604941,[.018*k,.065,-.099+.006*k*k],[.022*k,.002+.031*abs(k)+.006*sin(i*23),-.099+.009*k*k],.0019,.0006,4)
     }
   }
 }else for(const s of [-1,1])tab(dead?0xffe6a2:ink,s*.013,s*.061,.154,.172,-.095,s*.005);
 if(dead){
   tab(hair,-.037,.037,.076,.105,-.098);
   for(const s of [-1,1]){
     tab(0x173732,s*.01,s*.065,.14,.19,-.096);
     tab(0xffe6bb,s*.023,s*.052,.155,.171,-.098);
     patch(cream,[[.024*s,.102,-.101],[.022*s,.061,-.101],[.012*s,.103,-.101]])
   }
 }
 if(plain){
   loft(deep,[[.195,.095,.106],[.203,.103,.112],[.24,.106,.117],[.27,.088,.098],[.297,.044,.05],[.3,0,0]],H?23:9);
   trim(light,.209,.111,.121,.012);trim(cloth,.241,.112,.123,.013);
   egg(ink,.055,.239,.09,.038,.024,.029,7,4);
   tab(deep,.025,.078,.083,.236,.118,.012)
 }else{
   const N=H?42:11;
   // Black turned brim and the long red silk fringe.
   loft(ink,[[.2,.085,.107,0,0,.59],[.201,.159,.154,0,0,.7],[.229,.186,.179],[.254,.181,.174],
     [.249,.158,.152],[.221,.12,.12],[.256,.106,.111],[.308,.072,.076],[.33,.018,.02]],N);
   trim(plate?gold:0x514753,.249,.184,.178,.009,0,N);
   if(H)trim(ochre,.213,.175,.168,.004,0,N);
   const fringe=plate?0x652c26:dead?0x882123:red;
   loft(fringe,[[.228,.145,.143],[.248,.153,.149],[.283,.125,.122],[.306,.082,.081],[.328,.039,.039],[.337,.018,.019]],H?66:13,{warp:(p,a,j)=>{
     const k=cos(31*a);
     p.y+=k*.004;return (.86+k*.32+sin(a*7)*.19)*(j?1:.46)
   }});
   if(H)for(let i=0;i<21;i++){
     const a=i*TAU/21,x=sin(a),z=cos(a);
     cord(i%3?0x9a1815:vermilion,.0027,[[x*.15,.24,z*.149],[x*.127,.283,z*.125],[x*.083,.306,z*.083],[x*.034,.33,z*.034]],4)
   }
   loft(old,[[.313,.033,.033],[.328,.039,.039],[.344,.019,.019],[.352,.019,.019]],H?16:6);
   egg(plate?vermilion:0x519496,0,.368,0,.021,.023,.021,H?12:6,H?8:4);
   if(H){trim(bright,.348,.021,.021,.006);egg(bright,0,.39,0,.009,.007,.009)}
   if(dead){
     tab(0xfad16b,-.022,.022,.017,.24,-.184,-.003);
     dash(0x951e13,.006,-.185,[-.016,.188,0,.205,.013,.182,-.01,.169,.008,.133,-.008,.096,.014,.064,-.01,.038]);
     tab(red,-.019,.015,.213,.222,-.186)
   }
   if(plate){
     for(const s of [-1,1]){
       loft(iron,[[-.021,.033,.065],[.042,.034,.078],[.181,.027,.078],[.218,.024,.063]],H?12:6,{pivot:V(s*.103,0,.025)});
       for(let i=0;i<(H?6:3);i++)band(old,.003+i*(H?.034:.067),.004,.035,.083,s*.103,.025,H?14:7)
     }
   }
 }
 // Crown taper and shaved temple edge.
 loft(0x241d20,[[.071,.073,.095,0,.007],[.128,.097,.112,0,.008],[.191,.098,.111,0,.007],[.211,.096,.108]],H?20:7,{closed:false,start:PI*.478,end:PI*1.522,warp:(p,a,j)=>{if(!j)p.y+=abs(sin(a))**3*.034;return .74+.21*sin(a*32)}});
 const plait=H?6:2;
 for(let j=0;j<plait;j++){
   joint('braid'+j);
   const d=.676/plait,w=.021-.010*j/plait;
   if(H){
     for(let i=0;i<3;i++){
       const pts=[];
       for(let k=0;k<=5;k++){
         const a=TAU*(k/5+i/3);
         pts.push([w*.55*cos(a),-k*d/5,w*.55*sin(a)])
       }
       cord([0x2d1c19,0x382827,0x1c161c][i],w*.6,pts,5)
     }
   }else tube(hair,[0,0,0],[0,-d,0],w,w*.82,5);
   if(j===plait-1){
     band(red,-d,.038,w*1.43,w*1.43,0,0,7);
     if(H)band(gold,-d+.011,.007,w*1.48,w*1.48,0,0,7);
     loft(hair,[[-d-.105,w*.28,w*.28],[-d-.032,w*1.49,w*1.49],[-d,w,w]],H?11:5)
   }
 }
 for(const s of [-1,1]){
   joint('thigh'+s);
   loft(deep,[[-.474,.047,.045],[-.413,.085,.094],[-.298,.103,.105],[-.09,.106,.114],[.071,.089,.098]],H?14:6,{warp:H?pleat:null});
   joint('shin'+s);
   loft(plain?cloth:deep,[[-.351,.048,.055],[-.292,.066,.081],[-.207,.087,.104,0,.014],[-.133,.101,.117,0,.018],[-.03,.087,.097],[.057,.074,.064]],H?18:6,{warp:H?pleat:null});
   loft(plain?deep:iron,[[-.418,.058,.07],[-.364,.066,.078],[-.28,.077,.092],[-.208,.094,.115,0,.009]],H?16:6);
   trim(plain?light:leather,-.225,.097,.119,.031,.009,H?16:6);
   if(H)for(let i=0;i<4;i++)trim(plate?old:plain?cloth:0x50413d,-.254-i*.029,.089-i*.005,.105-i*.004,.008,.004,16);
   joint('boot'+s);
   const N=H?20:7;
   loft(plain?deep:ink,[[-.109,.066,.144,0,-.058],[-.089,.071,.148,0,-.06],[-.065,.069,.148,0,-.061],[-.046,.065,.143,0,-.061],[-.029,.063,.109,0,-.034],[.008,.061,.082],[.059,.061,.075]],N,{shape:.69});
   loft(plain?light:0xb19e7e,[[-.12,.067,.147,0,-.06,.53],[-.109,.071,.151,0,-.06],[-.094,.071,.151,0,-.06]],N,{shape:.71});
   if(H)trim(walnut,-.068,.071,.15,.006,-.063,N);
   // Split coats swing independently over each thigh.
   joint('skirt'+s);
   const end=plain?-.299:plate?-.389:dead?-.591:-.504;
   const skirts=H?22:7;
   loft(plain?cloth:plate?0x3a383b:cloth,[[end,.137,.201,0,.039,.79],[end+.07,.142,.197,0,.03],
    [end*.6,.139,.179,0,.024,.95],[end*.28,.136,.16,0,.018,.84],[-.009,.114,.137],[.096,.094,.114,0,0,.61]].filter((_,i)=>H||[0,3,5].includes(i)),skirts,{warp:H?pleat:null});
   band(deep,end,.048,.15,.211,0,.032,skirts);
   band(edge,end+.039,.012,.15,.212,0,.032,skirts);
   if(H){
     band(light,end+.011,.006,.151,.214,0,.032,skirts);
     if(!plain)for(let i=0;i<11;i++){
       const t=s*TAU*(i+.23)/11,x=sin(t),z=cos(t);
       tube(old,[x*.143,end+.063,.036+z*.203],[x*.142,end+.079,.036+z*.201],.0045,.0045,4)
     }
     if(guard){
       // Dark-on-dark clouds on the hem, couched around each curved skirt.
       function swatch(a,d){
         return [.151*sin(a),end+d,.034+.211*cos(a)]
       }
       for(let i=0;i<7;i++){
         const t=TAU*(i+.16)/7;
         const path=[];
         for(let m=0;m<12;m++){
           const k=m/11,a=PI*2.3*k,r=.128*(1-k*.8);
           path.push(swatch(t+cos(a)*r,.085+sin(a)*r*.15))
         }
         // Outline in aged copper with a trailing blue silk line.
         cord(0x896d47,.0025,path,3);
         cord(0x759195,.002,[swatch(t-.26,.096),swatch(t-.08,.111),swatch(t+.07,.108),swatch(t+.19,.07),swatch(t+.31,.082)],3)
       }
     }
     if(plate)for(const sg of [-1,1])scales(0,end+.058,sg*.191+.023,.035,.046,7,6,sg);
   }
   joint('upper'+s);
   const U=H?18:7;
   loft(cloth,[[-.346,.062,.072],[-.304,.091,.099],[-.279,.098,.102],[-.216,.084,.094,0,.008],[-.135,.089,.097,0,.009],[-.057,.106,.114],[.017,.094,.106],[.049,.058,.074],[.061,.015,.019]].filter((_,i)=>H||[0,2,5,7,8].includes(i)),U,{warp:H?pleat:null});
   if(!plain){
     loft(plate?0x555861:deep,[[-.112,.117,.125],[-.077,.116,.124],[.015,.113,.119],[.057,.074,.095],[.072,.018,.044]],U);
     trim(edge,-.11,.119,.127,.012,0,U);
     if(H){
       trim(light,-.083,.122,.13,.01,0,U);
       trim(old,-.031,.122,.127,.004,0,U);
       for(let i=0;i<10;i++){
         const a=TAU*i/10;
         const chain=[];
         for(let k=0;k<=4;k++){
           const t=a+(k-2)*.106;
           chain.push([.121*sin(t),-.053-.02*cos(PI*k/2),.127*cos(t)])
         }
         cord(plate?bright:0x9d8653,.0028,chain,4)
       }
       for(let i=0;i<10;i++){
         const t=TAU*i/10;
         egg(gold,.116*sin(t),-.047,.125*cos(t),.006,.006,.006,5,3)
       }
     }
   }
   joint('fore'+s);
   loft(cloth,[[-.296,.051,.051],[-.251,.055,.064],[-.19,.078,.087],[-.124,.088,.099],[-.107,.1,.103],[-.067,.097,.099],[-.034,.085,.088],[.051,.066,.078]].filter((_,i)=>H||[0,3,5,7].includes(i)),U,{warp:H?pleat:null});
   loft(plate?iron:deep,[[-.273,.068,.073],[-.243,.069,.076],[-.173,.085,.092]],U);
   trim(edge,-.189,.085,.092,.013,0,U);
   if(H){trim(light,-.208,.082,.089,.006,0,U);trim(edge,-.261,.072,.079,.009,0,U)}
   if(dead){
     egg(skin,0,-.327,0,.032,.064,.054,7,4);
     for(let i=0;i<4;i++){
       const z=(i-1.5)*.023;
       tube(skin,[0,-.363,z],[.022*s,-.462+.018*(i%2),1.66*z],.014,.005,4)
     }
   }else{
     egg(skin,0,-.316,0,.042,.065,.052,H?11:6,H?7:4);
     if(H){
       for(let i=0;i<4;i++){
         const z=(i-1.5)*.023,y=-.348+.013*abs(i-1.5);
         cord(skin,.014,[[.021*s,y+.024,z],[.018*s,y-.014,z],[-.024*s,y-.017,z],[-.041*s,y+.007,z]],7)
       }
       cord(skin,.019,[[-.005*s,-.295,-.038],[-.038*s,-.31,-.044],[-.04*s,-.343,-.019]],7)
     }
   }
 }

 // Fantasy props are animated as a single rigid ornament per skill.
 if(!dead){
   joint('sword');
   tube(iron,[0,0,.189],[0,0,-.118],.017,.019,8);
   tube(gold,[0,0,.189],[0,0,.145],.027,.027,8);
   tube(old,[-.105,0,-.118],[.105,0,-.118],.017,.017,7);
   if(H){
     for(const s of [-1,1]){
       tube(old,[s*.051,0,-.12],[s*.112,0,-.15],.023,.013,7);
       egg(bright,s*.106,0,-.149,.016,.019,.019);
     }
     egg(0x67b8aa,0,0,-.12,.03,.03,.023);
     cord(red,.008,[[0,0,.192],[0,-.08,.21],[.01,-.14,.23],[.01,-.23,.23]]);
   }
   for(const s of [-1,1])for(const j of [-1,1]){
     patch(s===j?0xcfdce0:0x88a1af,[[0,j*.011,-.137],[s*.029,0,-.137],[s*.017,0,-1.007],[0,j*.006,-1.007]]);
     patch(0xe6ffff,[[0,j*.006,-1.007],[s*.017,0,-1.007],[0,0,-1.128]]);
     if(H)tube(0xe2ecf2,[s*.03,0,-.136],[s*.017,0,-1.005],.0019,.0016,4);
   }
   joint('firearm');
   const spin=new T.Quaternion().setFromAxisAngle(V(1,0,0),-PI*.5);
   loft(walnut,[[-.245,.039,.075,0,-.089],[-.209,.04,.076,0,-.088],[-.068,.036,.039],[.194,.046,.061,0,.015],[.247,.046,.059,0,.016],[.404,.034,.038,0,.024]],H?11:6,{rot:spin});
   tube(iron,[0,.064,.06],[0,.064,-.709],.047,.038,H?14:6);
   for(const z of [-.12,-.366,-.639])tube(old,[0,.064,z],[0,.064,z-.03],.052,.051,H?14:6);
   tube(0x7e5832,[0,.064,-.676],[0,.064,-.731],.047,.061,H?14:7);
   if(H)for(const s of [-1,1]){
     cord(gold,.005,[[s*.04,-.046,.202],[s*.04,.018,.057],[s*.044,.011,-.124],[s*.04,.023,-.248]]);
     egg(0x70cdbe,s*.048,.048,-.16,.009,.02,.02)
   }
 }
 const rest=new T.BufferGeometry();
 rest.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 rest.setIndex(indices);rest.computeVertexNormals();
 const result={positions:rest.attributes.position.array,normals:rest.attributes.normal.array,
   colors:new T.Float32BufferAttribute(colors,3),uv:new T.Float32BufferAttribute(uv,2),indices:rest.index,spans};
 for(let j=0;j<spans.length;j++)spans[j].end=spans[j+1]?.start??pts.length;
 templates.set(key,result);
 return result
}
let texture;
function woven(){
 if(texture)return texture;
 const side=96,data=new Uint8Array(side*side*4);
 let seed=431;
 for(let j=0;j<side;j++)for(let i=0;i<side;i++){
   seed=(1664525*seed+1013904223)>>>0;
   const x=i*TAU/side,y=j*TAU/side;
   const v=min(255,229+7*cos(y*4.0+sin(x*3))+9*sin(x*21+y*28)+7*cos(x*32-y*24)+24*(seed/4294967296-.5)),k=4*(j*side+i);
   data[k]=data[k+1]=data[k+2]=v;data[k+3]=255
 }
 texture=new T.DataTexture(data,side,side);
 texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;texture.generateMipmaps=true;
 texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.needsUpdate=true;return texture
}
function build(H,style,dead,lite,root){
 const template=form(style,dead,H),{positions,normals,colors,uv,indices,spans}=template;
 const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(positions.slice(),3),nor=new T.BufferAttribute(normals.slice(),3);
 pos.setUsage(T.DynamicDrawUsage);nor.setUsage(T.DynamicDrawUsage);
 geo.setAttribute('position',pos);geo.setAttribute('normal',nor);geo.setAttribute('color',colors);
 geo.setAttribute('uv',uv);geo.setIndex(indices);
 geo.boundingSphere=new T.Sphere(V(0,1,0),2.34);
 const material=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:style===2?33:16,specular:style===2?0x544333:0x292329,map:H&&!lite?woven():null});
 if(!lite)material.onBeforeCompile=s=>{
   // A grazing sheen catches on the weave and pulls the silhouette away from
   // the dark wall. Reduce the effect on surfaces facing the player.
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 eyeDir=normalize(vViewPosition);
     float rim=pow(max(0.,1.-abs(dot(eyeDir,normal))),3.);
     vec3 back=normalize(mat3(viewMatrix)*vec3(-.60,.46,-1.));
     float lit=smoothstep(-.21,.8,dot(back,normal));
     outgoingLight+=vec3(.16,.30,.39)*rim*(.14+.86*lit);
     #include <opaque_fragment>
   `);
 };
 const surface=new T.Mesh(geo,material);surface.name=dead?'Jiangshi':style===2?'Bannerman':style===1?'Townswain':'Imperial guard';
 root.add(surface);
 const joints={};
 for(const seg of spans)joints[seg.key]=new T.Object3D();
 const draw=spans.map(b=>({...b,node:joints[b.key]}));
 const skel=new T.Group();
 const add=(name,parent,x=0,y=0,z=0)=>{
   const n=joints[name];n.position.set(x,y,z);parent.add(n);return n
 };
 const spine=add('spine',skel),head=add('head',spine,0,.565,0);
 const braid=[];
 for(let j=0;j<(H?6:2);j++)braid.push(add('braid'+j,j?braid[j-1]:head,0,j?-.676/(H?6:2):.12,j?0:.092));
 for(const s of [-1,1]){
   add('thigh'+s,skel);add('shin'+s,skel);add('boot'+s,skel);
   add('skirt'+s,skel);add('upper'+s,skel);add('fore'+s,skel)
 }
 if(!dead){add('sword',skel);add('firearm',skel)}
 function bend(gun){
   skel.updateMatrixWorld(true);
   const p=pos.array,n=nor.array;
   for(const seg of draw){
     const m=seg.node.matrixWorld.elements;
     if(seg.key==='sword'&&gun||seg.key==='firearm'&&!gun){
       p.fill(0,seg.start,seg.end);continue
     }
     const m0=m[0],m1=m[1],m2=m[2],m4=m[4],m5=m[5],m6=m[6],m8=m[8],m9=m[9],m10=m[10],mx=m[12],my=m[13],mz=m[14];
     for(let k=seg.start;k<seg.end;k+=3){
       const x=positions[k],y=positions[k+1],z=positions[k+2];
       p[k]=m0*x+m4*y+m8*z+mx;
       p[k+1]=m1*x+m5*y+m9*z+my;
       p[k+2]=m2*x+m6*y+m10*z+mz;
       const u=normals[k],v=normals[k+1],w=normals[k+2];
       n[k]=m0*u+m4*v+m8*w;n[k+1]=m1*u+m5*v+m9*w;n[k+2]=m2*u+m6*v+m10*w;
     }
   }
   pos.needsUpdate=nor.needsUpdate=true
 }
 return {joints,spine,head,braid,material,surface,bend}
}
const vec=V(),dir=V(),el=V(),end=V(),tipDir=V();
function chain(first,last,to,A,B,nx,ny,nz){
 // Analytic two bone solution with a pole vector for joint preference.
 dir.subVectors(to,first.position);
 const d=dir.length();dir.multiplyScalar(1/max(.0001,d));
 const len=max(abs(A-B)+.001,min(A+B-.0002,d));
 const c=(A*A-B*B+len*len)/(2*len),b=sqrt(max(0,A*A-c*c));
 el.set(nx,ny,nz);el.addScaledVector(dir,-dir.dot(el)).normalize();
 last.position.copy(first.position).addScaledVector(dir,c).addScaledVector(el,b);
 to.copy(first.position).addScaledVector(dir,len);
 first.quaternion.setFromUnitVectors(down,vec.subVectors(last.position,first.position).normalize());
 last.quaternion.setFromUnitVectors(down,vec.subVectors(to,last.position).normalize())
}
const sweeps=[
  [[0,.352,.093,-.15,.62,-.056,-.77],[.19,.65,.55,-.124,.79,.56,.21],[.355,.161,.416,-.667,.063,-.17,-1],[.54,-.196,.278,-.34,-.926,-.332,-.18],[1,.352,.093,-.15,.62,-.056,-.77]],
  [[0,.352,.093,-.15,.62,-.056,-.77],[.18,-.223,.56,-.306,-.912,.27,-.312],[.36,.171,.436,-.683,-.06,.1,-1],[.59,.748,.285,-.14,.928,-.24,-.25],[1,.352,.093,-.15,.62,-.056,-.77]],
  [[0,.352,.093,-.15,.62,-.056,-.77],[.2,.233,.944,.044,.013,.79,.689],[.39,.087,.428,-.69,.027,-.104,-1],[.53,.056,.147,-.514,-.301,-.617,-.67],[1,.352,.093,-.15,.62,-.056,-.77]]
];
function strike(combo,phase,hand,blade){
 const keys=sweeps[combo-1]||sweeps[0];
 let j=1;while(j<keys.length-1&&keys[j][0]<phase)j++;
 const a=keys[j-1],b=keys[j],u=sat((phase-a[0])/(b[0]-a[0])),k=u*u*(3-2*u);
 hand.set(mix(a[1],b[1],k),mix(a[2],b[2],k),mix(a[3],b[3],k));
 blade.set(mix(a[4],b[4],k),mix(a[5],b[5],k),mix(a[6],b[6],k)).normalize()
}
export function figure(type,style=0,lite=false){
 const H=type==='hero',dead=type==='undead',root=new T.Group(),tip=new T.Object3D(),hilt=new T.Object3D();
 root.name='Palace '+type;
 root.add(tip,hilt);
 const {joints:j,spine,head,braid,material,surface,bend}=build(H,style,dead,lite,root);
 let step=0,walk=0,fall=0,leanX=0,leanZ=0;
 function update(a,t,dt=1/60){
   const speed=a.speed||0,gun=!!a.gun&&!dead,flash=sat(a.flash||0),action=sat(a.fire||0),phase=1-action;
   const air=a.ground===false,velocity=a.vy||0,show=a.showcase||a.win,wind=a.wind||0;
   const dash=sin(PI*(a.dash||0)),hit=sin(PI*phase),hurt=sin(PI*flash),still=show?1:0;
   const yaw=a.yaw||0,vx=a.vx||0,vz=a.vz||0,id=a.id||0;
   const follow=1-exp(-min(.13,dt)*18),targetWalk=show?0:sat(speed/5.55);
   if(!a.alive&&a.alive!==undefined)fall=min(1,fall+dt*2.46);else fall=0;
   const mag=max(.01,hypot(vx,vz));
   walk=mix(walk,targetWalk,follow);
   leanX=mix(leanX,mag>.01?(cos(yaw)*vx-sin(yaw)*vz)/mag:0,follow);
   leanZ=mix(leanZ,mag>.01?-(sin(yaw)*vx+cos(yaw)*vz)/mag:1,follow);
   step+=dt*TAU*(dead?min(2.6,speed*.52):min(2.9,speed/(1.67+targetWalk*1.36)));
   const wave=sin(step),swing=walk*wave,quiet=sin(t*2.8+id*.77);
   const hop=dead?sat(walk*1.65)*pow(abs(sin(step*.65)),1.5)*.186:0;
   const bow=gun?0:action>0?(a.combo===2?-.59:a.combo===3?.13:.59)*sin((phase-.355)*TAU)*sin(PI*phase):0;
   const height=.919+quiet*.004-walk*(.055-.021*cos(step*2))-.181*dash-.033*hit-.026*hurt-.59*fall+hop-.041*wind;
   // A shallow forward lean and shoulder counter-rotation preserve the silhouette.
   spine.position.set(.019*swing,height,0);
   spine.rotation.set((dead?-.106:-.034)-.19*walk*leanZ-.43*dash-.10*hit+.15*hurt+.29*wind-.48*fall,
     bow-.162*swing+(gun?.216:show?-.116:0),-.094*leanX*walk-.044*swing+(dead?.099:0)+1.4*fall,'YXZ');
   spine.updateMatrixWorld();
   head.rotation.set(-spine.rotation.x*.75-.024+quiet*.013-(dead?.13:0),-spine.rotation.y*.68+(show?.226*sin(t*.67):.03*quiet),-.012*quiet-.30*hurt+(dead?.075:0));
   for(let i=0;i<braid.length;i++){
     const beta=i/(braid.length-1);
     braid[i].rotation.set(i===0?-.65-.46*walk-.32*dash-.044*quiet:i===1?.51+.18*walk:.034+.059*cos(t*4-i),
       0,(i?1:.44)*(.026*sin(t*2-i*.56)+.076*sin(step-i*.41)*walk+bow*.088)+beta*.026)
   }
   
   for(let s=-1;s<=1;s+=2){
     const thigh=j['thigh'+s],shin=j['shin'+s],boot=j['boot'+s],skirt=j['skirt'+s];
     const upper=j['upper'+s],fore=j['fore'+s];
     const stride=dead?0:s*wave*walk,raise=dead?0:max(0,s*cos(step))*walk;
     thigh.position.set(s*.101,height,0);
     const lift=air?(s>0?.157:.278)+sat(velocity/6)*.062:.248*raise+.068*dash*(s===1?1:0);
     const lunge=dead?-.05+hit*.166:(air?.288*s:.331*stride+.272*dash*s);
     const across=leanX*lunge;
     const x=s*(dead?.11:.136+.024*still+.06*hit+.06*dash)+s*max(-.074,s*across);
     const z=-leanZ*lunge+(dead?0:s*(.033+.06*abs(leanX)))-(.098*hit+.086*still)*s;
     end.set(x,.12+lift+hop,z+.067*fall);
     chain(thigh,shin,end,.413,.403,.31*s,.02,-1);
     boot.position.copy(end);boot.rotation.set(-.45*raise-(air?.206:0),-s*.095,0);
     skirt.position.set(s*.101,height+.022,.005);
     skirt.rotation.set(thigh.rotation.x*.86-.042*walk-(dead?.046:0),0,
       s*(.026+.11*dash+.021*hit)+(thigh.rotation.z*.51),'ZXY');
     upper.position.set(s*.198,.454,.003).applyMatrix4(spine.matrixWorld);
     if(dead){
       end.set(.21*s,.445+.24*wind+.132*hit+.026*quiet,.069*wind-.692-hit*.07)
     }else if(gun){
       const recoil=action**4;
       if(s>0)end.set(.207,.418+.077*recoil-.066*still,-.359+.103*recoil);
       else end.set(.142,.382+.096*recoil-.086*still,-.487+.05*recoil);
       tipDir.set(-.162,-.046+.267*recoil-.174*still,-1).normalize()
     }else if(s<0){
       const waveL=walk*(.08+.14*wave),front=walk*(-.186-.28*wave);
       end.set(-.268-.047*walk-.105*dash-.16*hit,-.128+.112*walk+waveL+.185*hit-.011*quiet,-.083+front-.124*hit+.039*still);
     }else{
       strike(a.combo||1,phase,end,tipDir);
       const rest=1-min(1,hit*6);
       end.x-=rest*(.043-.016*walk);
       end.y+=rest*(-.089+.104*walk-.049*swing+.011*quiet-.04*still);
       end.z+=rest*(-.112+.128*swing-.056*still);
       tipDir.y+=rest*(.14*swing-.19*walk+.027*quiet-.35*still);
       tipDir.normalize()
     }
     end.y+=height;
     chain(upper,fore,end,.296,.32,.205*s,-.50,.92);
     if(s>0){
       hilt.position.copy(end);tip.position.copy(end);
       if(!dead){
         const item=gun?j.firearm:j.sword;
         item.position.copy(end);item.quaternion.setFromUnitVectors(forward,tipDir);
         tip.position.set(0,gun?.064:0,gun?-.735:-1.128).applyQuaternion(item.quaternion).add(end)
       }
     }
   }
   material.emissive.setRGB(flash*.45,flash*.126,flash*.059);
   bend(gun)
 }
 update({ground:true,alive:true},0,0);
 return {root,update,tip,hilt,surface}
}


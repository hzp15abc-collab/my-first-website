// Harbour Royale · Kowloon and Island arcades. Geometry and sign lettering are
// baked per block, including small details, so the CPU fallback can draw them too.
import * as T from './three.module.js';
import {blocks} from './city.js';
const {PI,sin,cos,abs,floor,min,max,hypot,round}=Math,tau=2*PI;
const tones=new Map();
function col(c){if(typeof c!=='number')return c;if(!tones.has(c))tones.set(c,new T.Color(c));return tones.get(c)}
function tint(c,f){return col(c).clone().multiplyScalar(f)}
function mix(a,b,k){return col(a).clone().lerp(col(b),k)}
const dark=0x202043,blue=0x28375b,black=0x11172c,lake=0x376f97,
      peach=0xffab79,cream=0xffdea4,white=0xfff3d7,red=0xf23e54,
      cyan=0x4cecff,green=0x53fec6,pink=0xff508a,gold=0xffc537;
const inks=[pink,cyan,gold,green,peach,0xb59dff];
const letters={
  海:'0112 0314 1609 4023 3191 4383 4337 3797 837969 2595 5364 5667',
  港:'0112 0314 1609 2191 4043 7073 2393 4326 7396 4585 8587 4787 45498998',
  星:'1114 1181 8184 1282 1484 2517 2686 5559 2878 0999',
  光:'5055 1233 8273 0595 35371909 65698997',
  冰:'0113 1609 23433719 505939 53567598 8355',
  室:'4051 03128293 2383 4326 2686 6576 5659 1787 0999',
  金:'045094 2373 1585 5359 2638 7668 0999',
  天:'1181 51563709 0494 5499',
  太:'0393 50543709 5499 4658',
  平:'1181 5159 0595 2234 8264',
  茶:'0191 3032 6062 055395 1696 5559 3719 7789',
  座:'4051 1292 121709 4436 4466 7466 7496 5559 3787 2999',
  酒:'0112 0415 1809 2191 3383 3339 8389 3989 515436 616585 3787',
  店:'4051 1292 121709 5356 5494 3686 3639 8689 3989',
  中:'1292 1216 9296 1696 5059',
  心:'1407 31388997 4153 8396',
  大:'0393 50543709 5499',
  華:'0191 3032 6062 1383 0595 2327 8387 1787 5359',
  南:'0191 5053 1383 1319 838977 3445 7465 3575 3777 5559',
  山:'1218 1888 8288 5058',
  角:'4003 317153 2383 838968 2585 2787 5359 232619',
  利:'0140 2129 0343 2308 2345 6267 909979',
  和:'0140 2129 0343 2308 2345 5292 5258 9298 5898',
  生:'3014 2282 5059 1585 0999',
  東:'0191 5059 1383 1316 8386 1484 1686 5609 5699',
  方:'4051 0292 323609 3474 746949',
  百:'0191 5143 2383 2329 8389 2686 2989',
  貨:'2003 1224 5074 8052 537493 1575 1518 7578 1676 1777 1878 2809 6899',
  車:'0191 1383 1316 8386 1484 1686 0898 5059',
  行:'2003 2306 2519 4181 3494 747949',
  香:'1080 5053 0393 5306 5396 2585 2529 8589 2787 2989',
  之:'4051 1383 834627 09265999',
  8:'1171781811 1474',1:'244149 1969',2:'117174141878',
  3:'11717818 1474',0:'1171781811',6:'711118787414',9:'7871111474',
  H:'1118 7178 1474',K:'1118 711478',X:'1178 7118'
};
const signs=['海港冰室','星光酒店','金星茶座','太平冰室','東方百貨','星光車行','中山茶座','大華酒店','金角冰室','香港茶座','天星酒店','海港中心','中南車行','利和百貨','東方酒店','大生冰室'];

export function streets(){
 const root=new T.Group(),fold=[];
 root.name='Victoria • downtown';
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 let geom=[],shades=[],seed=25067953;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pick=arr=>arr[floor(rand()*arr.length)];
 function v(a,c){const k=col(c);geom.push(...a);shades.push(k.r,k.g,k.b)}
 function tri(a,b,c,k){v(a,k);v(b,k);v(c,k)}
 function face(a,b,c,d,k,l=k){v(a,k);v(b,k);v(c,l);v(a,k);v(c,l);v(d,l)}
 function pane(x,y,z,w,h,c,t=c){
   const a=x-w/2,b=x+w/2;
   face([a,y,z],[b,y,z],[b,y+h,z],[a,y+h,z],c,t)
 }
 function side(x,y,z,d,h,c,t=c){
   const a=z-d/2,b=z+d/2;
   face([x,y,a],[x,y,b],[x,y+h,b],[x,y+h,a],c,t)
 }
 function flat(x,y,z,w,d,c,t=c){
   const a=x-w/2,b=x+w/2,e=z-d/2,f=z+d/2;
   face([a,y,e],[b,y,e],[b,y,f],[a,y,f],c,t)
 }
 function cast(x,y,z,w,h,d,c,l=1){
   const top=y+h,b=tint(c,.74),cold=mix(tint(c,.58),0x29346d,.16),sun=mix(c,peach,.118);
   pane(x,y,z+d/2,w,h,tint(sun,l),sun);
   pane(x,y,z-d/2,w,h,tint(b,l),b);
   side(x-w/2,y,z,d,h,tint(cold,l),cold);
   side(x+w/2,y,z,d,h,tint(c,l),c);
   flat(x,top,z,w,d,mix(c,peach,.23))
 }
 function emit(name,texture=false){
   if(!geom.length)return;
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(geom,3));
   g.setAttribute('color',new T.Float32BufferAttribute(shades,3));
   if(texture){
     const uv=[];
     for(let j=0;j<geom.length;j+=3)uv.push(geom[j]/5,geom[j+2]/5);
     g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   }
   const obj=new T.Mesh(g,texture?paving:mat);obj.name=name;
   g.computeBoundingSphere();geom=[];shades=[];root.add(obj);return obj
 }
 // Planar stroke signs double as the distant landmark lights.
 function stripe(x,y,z,X,Y,w,c){
   const a=X-x,b=Y-y,q=.5*w/(hypot(a,b)||1),r=b*q,h=-a*q;
   face([x+r,y+h,z],[X+r,Y+h,z],[X-r,Y-h,z],[x-r,y-h,z],c)
 }
 function caption(s,x,y,z,o,size,c,thick=.078){
   for(let i=0;i<s.length;i++){
     const cx=x+(i-(s.length-1)*.5)*size*1.19*o;
     for(const p of (letters[s[i]]||'').split(' ')){
       for(let j=2;j<p.length;j+=2){
         const X=k=>cx+o*(p[k]/9-.5)*size,Y=k=>y+(.5-p[k]/9)*size;
         stripe(X(j-2),Y(j-1),z,X(j),Y(j+1),size*thick,c)
       }
     }
   }
 }
 function circle(x,y,z,r,c,n=12){
   for(let i=0;i<n;i++){
     const a=i*tau/n,b=a+tau/n;
     tri([x,y,z],[x+sin(a)*r,y+cos(a)*r,z],[x+sin(b)*r,y+cos(b)*r,z],c)
   }
 }
 function drum(x,y,z,r,h,rr,c,N=7){
   for(let i=0;i<N;i++){
     const a=i*tau/N,b=a+tau/N,
       high=f=>[x+rr*cos(f),y+h,z+rr*sin(f)],low=f=>[x+r*cos(f),y,z+r*sin(f)];
     face(low(a),low(b),high(b),high(a),tint(c,.84+.34*cos(a-.61)));
     if(rr)tri(high(a),high(b),[x,y+h,z],tint(c,1.2))
   }
 }
 function stone(){
   const n=256,data=new Uint8Array(n*n*4);
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
     const v=(i%64===0||j%64===0?208:233)+rand()*22;
     const k=(j*n+i)*4;data[k]=data[k+1]=data[k+2]=v;data[k+3]=255
   }
   const t=new T.DataTexture(data,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;
   t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
   t.generateMipmaps=t.needsUpdate=true;return t
 }
 const paving=mat.clone();paving.map=stone();paving.addEventListener('dispose',()=>paving.map.dispose());
 function road(s,X){
   const edge=0x6f6785,stone=0x716d89;
   pane(X,-1.75,s*16,32,1.75,0x252338,0x59597a);
   pane(X,-1.75,s*76,32,1.75,0x252338,0x59597a);
   if(abs(X)===80)side(Math.sign(X)*96,-1.75,s*46,60,1.75,0x252338,0x59597a);
   for(const [a,b,c,d] of [[16,27.5,0xac8990,stone],[27.5,37.3,0x414360,0x333b55],[37.3,49.4,edge,0x565674],[49.4,58,0x40405a,0x323c5b],[58,76,edge,0x484d73]]){
     flat(X,0,s*(a+b)/2,32,b-a,s>0?c:d,s>0?d:c)
   }
   for(let i=0;i<8;i++){
     let x=X-14+i*4;
     for(let j=0;j<3;j++){
       const c=mix(0x837894,0xdfaa86,rand()*.45);
       flat(x,.005,s*(17.65+3.22*j),3.96,3.18,c,tint(c,.89))
     }
     flat(x,.02,16.36*s,3.87,.39,cream);
     flat(x,.023,s*16.82,3.98,.115,i%2?0x454972:gold);
     flat(x,.012,s*36.6,2,.11,peach);flat(x,.009,s*54,1.7,.095,white);
     pane(x,-.28,15.98*s,3.83,.095,i%2?cream:cyan);
   }
   for(const a of [27.4,37.4,49.4,58.2])flat(X,.014,a*s,32,.17,0xb4a2ab);
   for(const a of [28.04,28.23,50.03,50.26])flat(X,.016,a*s,32,.085,gold);
   if(s>0)for(const a of [31.15,32.45]){
     flat(X,.01,a,32,.24,black);flat(X,.024,a,32,.103,0xc7beaf)
   }
   for(let i=-1;i<2;i++)flat(X+i*10,.015,34.1*s,4.3,.15,0xfeeeca);
   if(X%64===16||X%64===-48||X===-16)for(const n of [32.4,53.8]){
     for(let j=-4;j<=4;j++)flat(X+4,.029,(n+j*.9)*s,3.8,.38,j%2?0xffdf88:0xffcc6b)
   }
 }
 // A short sunset shadow, opaque to keep depth sorting stable on mobile.
 function shadow(a){
   const {x,z,w,d,h}=a,dx=-min(2.1,h*.43),dz=-min(3.18,h*.65),
     X=x-w/2,Z=z-d/2,X2=X+w,Z2=Z+d,y=.033;
   const tone=abs(z)<26?0x59526e:0x282c49;
   face([X+dx,y,Z+dz],[X2+dx,y,Z+dz],[X2,y,Z],[X,y,Z],tone);
   face([X+dx,y,Z+dz],[X+dx,y,Z2+dz],[X,y,Z2],[X,y,Z],tone);
   flat(x,y+.001,z,w+.19,d+.19,0x282640);
 }
 function building(a,id){
   const {x,z,w,h,d,kind}=a,s=-Math.sign(z),front=z+d*s*.5,
     shop=kind==='shop',body=pick([0x9092b0,0xd9907a,0xc9978b,0x5b9d9e,0x7c7db1,0x9b7193,0xe9ab78]),
     lamp=inks[(id+1)%inks.length],base=tint(body,.32);
   cast(x,0,z,w,3.55,d,base,.62);cast(x,3.54,z,w,h-3.57,d,body,.56);
   cast(x,h-.32,z,w+.085,.32,d+.085,tint(body,.8));
   cast(x,h-.09,z,w-.55,.09,d-.47,0x747590);
   const rows=max(1,floor((h-3.5)/2.5)),dy=(h-3.72)/rows;
   const cols=max(3,floor(w/2.35)),dx=(w-.87)/cols;
   for(const o of [-1,1]){
     const f=z+o*(d/2+.018);
     for(let j=0;j<rows;j++){
       const b=3.56+j*dy;
       pane(x,b+dy*.25,f,w-.68,dy*.58,dark,blue);
       for(let i=0;i<cols;i++){
         const xx=x+(i-(cols-1)*.5)*dx;
         const warm=rand()<.24;
         const c=warm?pick([peach,cream,tint(peach,.55)]):pick([0x41678b,0x6d6898,0x4e547e]);
         pane(xx,b+dy*.31,f+o*.009,dx*.84,dy*.49,c,tint(c,.42));
         pane(xx,b+dy*.25,f+o*.018,.068,dy*.58,blue);
         if((i+2*j+id)%6===0&&dy>2){
           pane(xx-.26,b+dy*.11,f+o*.024,.69,.39,0xababb3);
           pane(xx-.19,b+dy*.16,f+o*.03,.37,.29,0x484869)
         }
       }
       pane(x,b+dy*.18,f+o*.012,w-.46,dy*.07,mix(body,white,.14));
       if(j%2===1)for(const v of [-1,1])pane(x+v*(w*.5-.49),b,f+o*.015,.19,dy,body)
     }
     side(x+o*(w*.5+.014),.53,z,d-.56,2.34,dark,0x495885);
     for(let j=0;j<rows;j++){
       const b=3.63+j*dy;
       side(x+o*(w*.5+.012),b+dy*.22,z,d*.76,dy*.54,dark,0x45678d);
       for(const k of [-1,0,1]){
        side(x+o*(w*.5+.024),b+dy*.21,z+k*d*.205,.28,dy*.61,tint(body,.7));
       }
     }
     for(let i=0;i<cols;i++){
       const xx=x+(i-(cols-1)*.5)*dx;
       pane(xx,.08,f,dx-.18,2.3,0x27314d,0x90576f);
       pane(xx,.78,f+o*.022,dx-.29,1.48,0x3b364e,i%4?0x72546a:0xbe735d);
       pane(xx,1.99,f+o*.032,dx-.38,.096,i%2?cream:lamp);
       pane(xx,.68,f+o*.035,dx-.18,.115,0x192143);
       if(i===0)for(let j=0;j<6;j++)pane(xx,.32+j*.28,f+o*.035,dx-.26,.09,0x414a69)
     }
     for(const v of [-1,1])pane(x+v*(w/2-.36),.14,f+o*.036,.078,2.21,lamp);
     if(o!==s||!shop){
       pane(x,2.56,f+.032*o,w-.6,.53,0x141e41);
       pane(x,2.85,f+.044*o,w-.76,.12,lamp)
     }
   }
   if(shop){
     const faceZ=front+s*.07;
     cast(x,2.39,front, w-.35,1.23,.115,0x271c41);
     pane(x,2.43,faceZ,w-.58,1.13,lamp);
     pane(x,2.505,faceZ+s*.012,w-.75,.98,0x2c1b42);
     const name=signs[id%signs.length];
     caption(name,x,3.01,faceZ+s*.026,s,.785,lamp,.084);
     for(const q of [-1,1]){
       for(let j=0;j<3;j++){
         const X=x+q*(2.41+j*.49),Z=faceZ+s*.028;
         stripe(X+q*.20,2.8,Z,X,3,.074,cream);stripe(X,3,Z,X+q*.2,3.2,.074,cream)
       }
     }
     // Lit cornices, fabric valances and corner piping
     const awning=id%3===0;
     if(awning){
       for(let j=0;j<16;j++){
         const X=x+(j-8)*(w-.4)/16,X2=X+(w-.4)/16;
         const c=j%2?0xf65f5c:0xffdfa7;
         face([X,2.36,faceZ],[X2,2.36,faceZ],[X2,2.27,faceZ+s*.25],[X,2.27,faceZ+s*.25],c)
       }
     }
   }
   if(h>=7){
     // Tall enamel signs wrap the street corners, still readable along the avenue.
     const dir=id%2?1:-1,len=h>=9.7?4:2,
       title=signs[(id+(shop?0:7))%signs.length],neon=inks[(id+3)%inks.length];
     const base=geom.length;
     pane(0,3.83,.07,1.42,len*1.3+.48,0x161935);
     pane(0,3.91,.085,1.3,len*1.3+.32,neon);
     pane(0,3.99,.10,1.16,len*1.3+.16,0x321d47);
     for(let i=0;i<len;i++)caption(title[i],0,4.72+1.3*(len-1-i),.115,1,.96,i%2?cream:neon,.09);
     const end=geom.length;
     for(let k=base;k<end;k+=3){
       const dx=geom[k],y=geom[k+1],dz=geom[k+2];
       geom[k]=x+dir*(w*.5-.73)+s*dx;geom[k+2]=front+s*dz;
       geom.push(x+dir*(w*.5+dz),y,front- s*.73-dir*dx);
       shades.push(shades[k],shades[k+1],shades[k+2])
     }
   }
 }

 function vehicle(a){
   const {x,z,w,d,h,kind}=a,van=kind==='van',taxi=kind==='taxi',tram=kind==='tram';
   const c=tram?0x049977:taxi?0xe93042:van?pick([0x7577a2,0xc27685,0xdd6e39]):0xeb6956;
   const height=taxi?.91:van?1.12:h;
   cast(x,.22,z,w,height-.22,d,c,.59);
   cast(x,.25,z,w+.018,.16,d+.045,0x25293a);
   if(taxi){
     cast(x-.09,.89,z,w*.63,.53,d*.89,0x263d65);
     cast(x-.09,1.4,z,w*.56,.072,d*.92,0xf8e6d3);
     cast(x-.13,1.47,z,.54,.11,.51,white);
   }else if(van){
     cast(x-1.09,1.1,z,w-2.18,h-1.1,d,0xded5c9);
     cast(x+w*.5-1.09,1.1,z,2.16,.94,d*.95,0x203354);
     cast(x+w*.5-1.06,2,z,2.17,.16,d,0xefe7b6)
   }else{
     cast(x,h-.19,z,w+.09,.19,d+.03,cream);
     if(tram){
       cast(x,h-.5,z,w,.12,d+.04,gold);
       stripe(x,h,z,x-2,h+1.57,.091,dark);
       stripe(x-.3,h,z,x-2,h+1.57,.09,dark)
     }
   }
   for(const o of [-1,1]){
     const f=z+o*(d*.5+.024),end=x+o*(w/2+.018);
     if(taxi){
       const g=z+o*(d*.445+.012);
       pane(x-.07,.95,g,.11,.46,cream);
       pane(x,.58,f,w-.31,.057,cream);
       for(const k of [-1,1]){
         pane(x+k*.71,.81,f,.19,.052,white);
         pane(x+k*.75,.42,f,.021,.47,dark)
       }
       caption('HK',x,.65,f+o*.012,o,.32,white,.131)
     }else if(van){
       pane(x-1.1,1.49,f,w-2.34,.84,c);
       caption('HK',x-1.1,1.92,f+o*.016,o,.6,white,.17);
     }else{
       pane(x,.86,f,w-.18,1.17,black);
       pane(x,2.74,f,w-.18,.9,black);
       pane(x,2.11,f,w-.21,.53,tram?0x005b50:0xffcf93);
       for(let j=0;j<7;j++){
         const L=w/7,X=x+(j-3)*L,shade=j%3?0x457db0:0xbf8569;
         pane(X,.93,f+o*.007,L-.125,1,0x262846,shade);
         pane(X,2.79,f+o*.007,L-.125,.79,0x262846,shade)
       }
       for(const Y of [.96,2.87])side(end,Y,z,d*.87,1,black,lake);
       for(const k of [-1,1])pane(x+k*(w*.5-.9),.36,f+o*.027,.94,1.66,0x17243b,0x3c5586);
       pane(x,2.13,f+o*.016,2.48,.48,dark);
       caption(tram?'120':'982',x,2.38,f+o*.027,o,.345,cream,.139)
     }
     side(end,.62,z,d*.54,.19,dark);
     for(const j of [-1,1]){
       side(end+.014*o,.54,z+j*d*.37,d*.19,.19,o>0?white:pink);
       const X=x+w*j*(taxi?.31:.329),r=taxi?.328:.424;
       circle(X,r,f+o*.05,r,black,10);circle(X,r,f+o*.063,r*.48,0x9a9eb2,7)
     }
   }
 }
 function tree(x,z){
   const ht=4.3+rand()*.81;
   drum(x,.63,z,.166,ht-.63,.093,0x7e5a68);
   for(let j=0;j<10;j++){
     const a=j*2.39,l=1.83+rand()*.75,b=j%2?.87:.38;
     const at=(r,h,k=0)=>[x+sin(a)*l*r+cos(a)*k,ht+h,z+cos(a)*l*r-sin(a)*k];
     const tone=pick([0x236967,0x318374,0x277069,0x4ea577]);
     tri(at(0,0),at(.47,b,.37),at(.54,b+.17),tone);
     tri(at(0,0),at(.47,b,-.37),at(.54,b+.17),tint(tone,.7));
     for(const k of [1,-1])tri(at(.47,b,k*.37),at(.54,b+.17),at(1,b-1.21),k===1?tone:tint(tone,1.28))
   }
 }
 function lamp(x,z){
   cast(x,.47,z,.124,3.67,.124,0x282841);
   cast(x,3.48,z,.32,.63,.32,0xffca64);
   cast(x,4.1,z,.5,.14,.5,0x373152);
   cast(x,.68,z,.31,.5,.31,dark)
 }
 function cover(a){
   const {x,z,w,h,d,kind}=a;
   if(kind==='booth'){
     cast(x,.018,z,w,h-.22,d,0x2a3559);
     cast(x,h-.28,z,w+.14,.28,d+.14,0xff7754);
     for(const o of [-1,1]){
       const f=z+o*(d*.5+.026);
       pane(x,.92,f,w-.35,1.35,0xc57357,0xffb962);
       for(const s of [-1,1]){
         pane(x+s*1.18,.87,f+o*.013,.081,1.51,dark);
         pane(x+s*2.22,.33,f+o*.013,.07,1.84,peach)
       }
       caption('天星',x,2.61,f+o*.017,o,.535,white);
       pane(x,.72,f,w-.1,.118,cyan);
       side(x+o*(w/2+.013),.97,z,d*.81,1.26,0xffcc7f)
     }
   }else if(kind==='planter'){
     cast(x,0,z,w,.72,d,0x76748f,.44);
     cast(x,.5,z,w+.07,.16,d+.07,0xffb369);
     cast(x,.72,z,w-.22,.24,d-.14,0x2b8179);
     for(let j=-2;j<=2;j++)cast(x+j*1.09,.87,z,.88,.095+rand()*.045,1.33,pick([0x337977,0x418a7c,0x5baa7a]));
   }else if(kind==='crate'){
     cast(x,0,z,w,h,d,0xbc764c,.74);
     for(const t of [-1,1]){
       const f=z+d*t*.5+t*.008;
       stripe(x-.6,.1,f,x+.6,h-.1,.115,cream);stripe(x+.6,.1,f,x-.6,h-.1,.115,cream);
       side(x+w*t*.5+t*.018,.37,z,d,.12,0x573754)
     }
   }else{
     cast(x,0,z,w,h,d,0x777891,.48);
     for(const t of [-1,1]){
       const f=z+d*t*.5+t*.019;
       pane(x,.46,f,w,.52,0x342039);
       for(let j=-3;j<=3;j++){
         const u=x+j*.67;
         stripe(u-.2,.5,f+t*.013,u+.18,.934,.24,gold)
       }
     }
   }
 }
 function clockTower(a){
   const {x,z}=a;
   const brick=0xb65345,ivory=0xfbd296;
   cast(x,0,z,4.6,1.3,4.6,0xbeb1a2,.53);
   cast(x,1.3,z,4.27,9.24,4.27,brick,.61);
   for(const i of [-1,1])for(const j of [-1,1]){
     const X=x+i*1.93,Z=z+j*1.93;
     cast(X,1.26,Z,.59,9.65,.59,ivory,.55);
     cast(X,10.8,Z,.64,.38,.64,cream);
     drum(X,11.16,Z,.34,.85,0,ivory,4)
   }
   for(const o of [-1,1]){
     const f=z+o*2.16;
     for(const j of [-1,0,1]){
       pane(x+j*.8,2.18,f,.39,4.3,dark);
       side(x+o*2.16,2.18,z+j*.8,.39,4.3,dark);
       pane(x+j*.8,2.3,f+o*.008,.15,3.93,peach)
     }
     for(const [D,r,c] of [[0,1.28,ivory],[.02,1.17,black],[.04,1.026,white]]){
       circle(x,8.89,f+o*D,r,c,20);
       for(let j=0;j<20;j++){
         const Y=q=>8.89+sin(q)*r,Z=q=>z+cos(q)*r,u=x+(2.16+D)*o,k=j*PI/10;
         tri([u,8.89,z],[u,Y(k),Z(k)],[u,Y(k+PI/10),Z(k+PI/10)],c)
       }
     }
     for(let j=0;j<12;j++){
       const q=j*tau/12,X=r=>x+sin(q)*r,Y=r=>8.89+cos(q)*r;
       stripe(X(.79),Y(.79),f+.046*o,X(.94),Y(.94),.06,dark)
     }
     stripe(x-.53,9.2,f+.05*o,x,8.89,.121,black);
     stripe(x,8.89,f+.06*o,x+.43,9.6,.085,black);
     side(x+o*2.22,8.8,z+.24,.64,.09,dark);side(x+o*2.22,8.85,z,.09,.73,dark)
   }
   for(const h of [1.39,6.68,7.14,10.43])cast(x,h,z,4.55,.27,4.55,ivory);
   drum(x,10.72,z,1.96,.4,1.52,0x377278,8);
   drum(x,11.08,z,1.26,.99,1.26,0xffad69,8);
   for(let j=0;j<8;j++)cast(x+1.32*cos(PI*j/4),10.92,z+1.32*sin(PI*j/4),.171,1.27,.171,ivory);
   drum(x,12.07,z,1.71,.72,.62,0x318685,8);
   drum(x,12.79,z,.54,.41,.12,0x1f5366,8);
   drum(x,13.17,z,.07,.83,.038,cream)
 }
 const W=blocks.find(a=>a.kind==='wheel');
 const wy=10.3,r=7.55,N=16;
 function wheel(){
   const {x,z,w,h,d}=W;
   cast(x,0,z,w,h,d,0x7b2956,.51);
   cast(x,h-.22,z,w+.08,.216,d+.07,0xff5a65);
   for(const s of [-1,1]){
     const f=z+s*2.13;
     pane(x,.66,f,w-.17,1.12,0x351b46);
     caption('海港之星',x,1.22,f+s*.012,s,.83,white);
     for(const j of [-1,1])pane(x+j*4.1,1.16,f+s*.018,2.15,.102,cyan)
   }
   emit('Central • wheel station');
   for(const s of [-1,1]){
     const f=z+.62*s;
     for(const j of [-1,1]){
       const base=x+j*4.54;
       stripe(base,2.15,f,x,wy,.69,0xc34460);stripe(base,2.15,f+s*.02,x,wy,.13,pink)
     }
     for(let i=0;i<N;i++){
       const a=tau*i/N,b=a+tau/N;
       const p=(q,r)=>[x+r*sin(q),wy+r*cos(q)];
       for(const [rr,width,c] of [[r,.23,0xd7425e],[r-.52,.124,pink],[r+.13,.085,0xffc598]]){
         const k=f+(rr-r)*.02;
         stripe(...p(a,rr),k,...p(b,rr),width,c)
       }
       stripe(...p(a,r),f,...p(b,r-.52),.094,peach);
       stripe(x,wy,f,...p(a,r),.065,0xf07586);
       stripe(x,wy,f,...p(a+.08,r-.44),.036,0xffd293)
     }
     circle(x,wy,f+.2*s,1,0xff3453,16);circle(x,wy,f+.24*s,.8,0xffc188,16);
     circle(x,wy,f+.26*s,.44,pink,12)
   }
   fold.push({obj:emit('Central • glowing spokes'),x,z,r:8.32,w:8.52});
   cast(0,-.62,0,1.24,1.14,1.62,0xbc234e);cast(0,-.29,0,1.31,.55,1.69,0x295177);
   cast(0,.25,0,1.36,.17,1.74,0xff7356);
   for(const s of [-1,1]){
     pane(0,-.24,s*.855,1.19,.41,0x377a9a,0x9adaff);
     pane(0,-.28,s*.867,.087,.52,0x5a2646);
     pane(0,-.5,s*.867,1,.091,cream)
   }
   const obj=emit('Central • ferris cabin');root.remove(obj);
   const pods=new T.InstancedMesh(obj.geometry,mat,N);pods.name='Central • moving cabins';
   pods.frustumCulled=false;root.add(pods);return pods
 }
 const pods=wheel(),m=new T.Matrix4();
 for(const s of [-1,1])for(let i=0;i<6;i++){
   const X=-80+32*i,test=a=>s*a.z>0&&a.x>=X-16&&a.x<X+16;
   road(s,X);emit('Promenade '+s+' '+i,true);
   for(const a of blocks.filter(test)){
     const id=blocks.filter(b=>b.kind==='shop').indexOf(a);
     shadow(a);
     if(a.kind==='shop'||a.kind==='tower')building(a,id<0?i:id);
     else if(['bus','tram','van','taxi'].includes(a.kind))vehicle(a);
     else if(a.kind==='clock')clockTower(a);
     else if(a.kind!=='wheel')cover(a)
   }
   emit((s===1?'Island':'Kowloon')+' • '+i)
 }
 for(const a of blocks.filter(a=>a.kind==='planter')){
   const {x,z}=a;tree(x-1.61,z);lamp(x+1.8,z);
   fold.push({x,z,r:3.92,obj:emit('Waterfront palms')})
 }
 function update(t,dt,camera,p){
   for(let j=0;j<N;j++){
     const f=tau*j/N+t*.073;
     pods.setMatrixAt(j,m.makeTranslation(W.x+r*sin(f),wy+r*cos(f),W.z))
   }
   pods.instanceMatrix.needsUpdate=true;
   if(!camera||!p)return;
   const {x,y,z}=camera.position||camera,dx=p.x-x,dz=p.z-z,dy=(p.y||0)+1.45-y;
   const invPlan=1/(dx*dx+dz*dz+.00001);
   // Test each decoration against the camera boom. Never remove solid cover.
   function nearPost(X,Z,trunk){
     const k=min(1,max(0,((X-x)*dx+(Z-z)*dz)*invPlan));
     if(y+k*dy<6.6&&(X-x-k*dx)**2+(Z-z-k*dz)**2<.255)return true;
     if(!trunk)return false;
     const a=(2.8-y)/(dy||.00001),b=(6.6-y)/(dy||.00001);
     const lo=max(0,min(a,b)),hi=min(1,max(a,b)),q=min(hi,max(lo,k));
     return hi>=lo&&(X-x-q*dx)**2+(Z-z-q*dz)**2<7.1;
   }
   for(const f of fold){
     let hide=false;
     if(f.w){
       const a=(f.z-1.16-z)/(dz||.00001),b=(f.z+1.16-z)/(dz||.00001);
       const lo=max(0,min(a,b)),hi=min(1,max(a,b));
       const q=min(hi,max(lo,((f.x-x)*dx+(wy-y)*dy)/(dx*dx+dy*dy+.00001)));
       hide=hi>=lo&&hypot(x+q*dx-f.x,y+q*dy-wy)<f.w;
       pods.visible=!hide
     }else if(abs(f.z-z)<=abs(dz)+2.7&&abs(f.x-x)<=abs(dx)+4.4){
       hide=nearPost(f.x-1.61,f.z,true)||nearPost(f.x+1.8,f.z,false)
     }
     f.obj.visible=!hide
   }
 }
 update(0);return {root,update}
}


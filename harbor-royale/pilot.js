// Harbour Royale | The flying courier. Local forward is -Z.
// Each rigid limb is packed into one geometry, shared across contestants.
import * as T from './three.module.js';
const {min,max,sin,cos,atan2,abs,hypot,PI,exp,acos}=Math,TAU=PI*2;
const sat=t=>min(1,max(0,t)),V=(x,y,z)=>new T.Vector3(x,y,z);
const ink=0x10162c,black=0x050820,navy=0x1e2b51,steel=0x405278,gray=0x7c91ad,
 ice=0xc1dbeb,pearl=0xfffbea,cyan=0x18f9fc,teal=0x00adcc,mist=0xbeffff,
 amber=0xffac11,orange=0xff5b11,hot=0xec3204,lemon=0xffe663;
const map=new Map(),geos=new Map();
function rgb(n){
 if(!map.has(n)){
   const a=new T.Color(n);
   if(n===cyan||n===mist||n===lemon)a.multiplyScalar(2.2);
   map.set(n,a.toArray())
 }
 return map.get(n);
}
function group(root,name,x=0,y=0,z=0){
 const obj=new T.Group();obj.name=name;obj.position.set(x,y,z);root.add(obj);return obj
}
function bake(name,draw){
 if(geos.has(name))return geos.get(name);
 const positions=[],cs=[];
 let sign=1;
 const point=(x,y,z)=>V(x*sign,y,z);
 function mirror(s){sign=s}
 function tri(a,b,c,col){
   if(sign<0){const t=b;b=c;c=t}
   positions.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);
   const f=rgb(col);cs.push(...f,...f,...f)
 }
 function q(a,b,c,d,col){tri(a,b,c,col);tri(c,d,a,col)}
 // Rings with independent elliptical profiles. Each row carries the colour of the next interval.
 function loft(x,y,z,rows,n=8,axis='y',squish=1,offset=0){
   let last;
   const pow=v=>Math.sign(v)*Math.pow(abs(v),squish);
   rows.forEach(([h,w,d,col,u=0,v=0],j)=>{
     const row=[];
     for(let i=0;i<n;i++){
       const a=(i+offset)*TAU/n,X=u+w*pow(sin(a)),Z=v-d*pow(cos(a));
       row.push(axis==='y'?point(x+X,y+h,z+Z):axis==='x'?point(x+h,y-X,z+Z):point(x+X,y-Z,z+h))
     }
     if(last)for(let i=0;i<n;i++){
       const t=(i+1)%n,c=rows[j-1][3];
       if(rows[j-1][1]!==0)tri(last[i],row[i],last[t],c);
       if(w!==0)tri(row[i],row[t],last[t],c)
     }
     last=row
   })
 }
 function drum(x,y,z,r,h,col,n=8,axis='y'){
   loft(x,y,z,[[-h*.5,0,0,col],[-h*.5,r,r,col],[h*.5,r,r,col],[h*.5,0,0]],n,axis)
 }
 function block(x,y,z,w,h,d,col,rz=0,rx=0,ry=0){
   const p=[],rot=new T.Euler(rx,ry,rz);
   for(let i=0;i<8;i++){
     const v=V(i&1?w/2:-w/2,i&2?h/2:-h/2,i&4?d/2:-d/2).applyEuler(rot);
     p.push(point(x+v.x,y+v.y,z+v.z))
   }
   [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3]].forEach(f=>q(...f.map(i=>p[i]),col))
 }
 function plate(loop,front,back,col,edge=col){
   const a=loop.map(([x,y])=>point(x,y,front)),b=loop.map(([x,y])=>point(x,y,back));
   let sum=0;
   for(let i=0,j=loop.length-1;i<loop.length;j=i++)sum+=loop[j][0]*loop[i][1]-loop[i][0]*loop[j][1];
   if(sum<0){a.reverse();b.reverse()}
   for(let i=1;i<a.length-1;i++){tri(a[0],a[i+1],a[i],col);tri(b[0],b[i],b[i+1],col)}
   for(let i=0;i<a.length;i++){const j=(i+1)%a.length;q(a[i],a[j],b[j],b[i],edge)}
 }
 function torus(x,y,z,r,t,c,n=16,m=5){
   let last;
   for(let i=0;i<=n;i++){
     const a=i*TAU/n,row=[];
     for(let j=0;j<m;j++){
       const u=j*TAU/m,R=r+t*cos(u);
       row.push(point(x+R*sin(a),y+R*cos(a),z+t*sin(u)))
     }
     if(last)for(let j=0;j<m;j++)q(last[j],last[(j+1)%m],row[(j+1)%m],row[j],c);
     last=row
   }
 }
 draw({loft,drum,block,plate,torus,mirror,point,q,tri});
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(cs,3));
 geo.computeVertexNormals();geo.computeBoundingSphere();
 geos.set(name,geo);return geo
}
function mesh(root,name,mat,draw,x=0,y=0,z=0){
 const o=new T.Mesh(bake(name,draw),mat);o.name=name;o.position.set(x,y,z);root.add(o);return o
}
function helmet({loft,block,plate,mirror,drum,point,q}){
 // Pearl shell with a full-width, bowed black-glass visor.
 loft(0,0,0,[[-.229,0,0,black],[-.215,.139,.153,navy],[-.178,.218,.211,gray],[-.135,.252,.245,pearl],
   [-.10,.271,.256,pearl],[.055,.272,.259,pearl],[.13,.253,.245,pearl],[.181,.218,.217,pearl],
   [.225,.155,.16,pearl],[.248,.08,.092,pearl],[.252,0,0]],24,'y',.82);
 // Patch parameters span the silhouette from one ear cup to the other.
 function glass(from,to,rows,n=20){
   let prev;
   rows.forEach(([y,k,c],j)=>{
     const row=[];
     for(let i=0;i<=n;i++){
       const a=from+(to-from)*i/n;
       row.push(point(.287*k*sin(a),y-.025*sin(a)**2,-.033-.279*k*cos(a)))
     }
     if(j)for(let i=0;i<n;i++)q(prev[i],row[i],row[i+1],prev[i+1],rows[j-1][2]);
     prev=row
   })
 }
 glass(-1.58,1.58,[[-.193,.61,ink],[-.171,.78,steel],[-.149,.88,black],[-.093,.983,black],
   [.008,1.008,0x091330],[.073,1,0x122856],[.115,.968,ink],[.129,.958,orange],[.149,.926,amber],[.172,.822,pearl],[.181,.765]],28);
 for(const s of [-1,1]){
   mirror(s);
   // Trace the cheek stripes and eyes along the actual azimuth of the glass.
   function stripe(lo,hi,height,thickness,c,k=1.028,n=10){
     const p=(f,up)=>{
       const a=lo+(hi-lo)*f,y=height(f)+up*thickness(f);
       const r=k-max(0,-y-.028)*.34-max(0,y-.022)*.22;
       return point(.287*r*sin(a),y-.025*sin(a)**2,-.033-.279*r*cos(a))
     };
     for(let i=0;i<n;i++)q(p(i/n,0),p(i/n,1),p((i+1)/n,1),p((i+1)/n,0),c)
   }
   const iris=f=>-.059+.026*f+.044*f*f;
   stripe(.147,.83,iris,f=>.051+.041*sin(f*PI)-.03*f,teal);
   stripe(.177,.783,f=>iris(f)+.009,f=>.042+.031*sin(f*PI)-.019*f,cyan,1.037);
   stripe(.16,.84,f=>-.025+.056*f,f=>.018+.018*sin(f*PI),mist,1.045);
   stripe(.566,.699,f=>-.01+.024*f,f=>.028,mist,1.053,4);
   stripe(.147,.964,f=>.043+.038*f,f=>.012+.012*sin(PI*f),0x294988,1.019);
   stripe(1.01,1.37,f=>.015+.049*f,f=>.066-.023*f,0x4167a3,1.017,5);
   stripe(1.16,1.27,f=>.024+.032*f,f=>.044,0x6791c4,1.026,3);
   for(let j=0;j<3;j++)stripe(.607+.14*j,.705+.14*j,f=>-.094+.018*f+ .01*j,f=>.014,j===0?lemon:orange,1.014,3);
   // Racing stripe over the crown.
   const cap=[[.168,-.199],[.188,-.211],[.228,-.154],[.252,-.086],[.257,0],[.251,.09],[.227,.16],[.185,.214],[.131,.245],[.065,.262]];
   for(let j=1;j<cap.length;j++){
     const pt=(i,w)=>point(w,cap[i][0],cap[i][1]);
     for(const [a,b,k] of [[0,.043,orange],[.043,.058,amber],[.076,.088,navy]])
       q(pt(j-1,a),pt(j,a),pt(j,b),pt(j-1,b),k)
   }
   // Triangular radio ear cowl, detailed from either side.
   plate([[.077,.174],[.222,.36],[.249,.353],[.263,.107],[.196,.076]],-.049,.081,black,steel);
   plate([[.087,.186],[.226,.356],[.25,.344],[.252,.112],[.19,.094]],-.058,.087,amber,orange);
   plate([[.111,.176],[.224,.324],[.237,.137],[.194,.121]],-.065,.093,ink);
   plate([[.139,.18],[.215,.283],[.216,.16]],-.069,.097,cyan,teal);
   block(.239,.326,.01,.032,.033,.147,pearl,.036);
   block(.247,.268,.013,.022,.014,.143,lemon,-.064);
   block(.247,.236,.013,.022,.014,.143,lemon,-.064);
   block(.248,.15,.021,.033,.042,.135,navy);
   drum(.274,.15,.016,.021,.012,amber,9,'x');
   for(let k=0;k<3;k++)block(.142,.152-.025*k,.221,.066,.013,.031,k===2?ink:orange,.2,0,.51);
   block(.148,-.03,.27,.056,.101,.026,orange,.01,0,.34);
   block(.154,-.034,.285,.016,.061,.013,lemon,0,0,.34);
   // Splayed headset disks around a glowing hub.
   loft(.266,-.031,.006,[[-.046,0,0,black],[-.043,.106,.106,ink],[.009,.118,.118,navy],
     [.02,.113,.113,orange],[.047,.103,.103,amber],[.055,.086,.086,black],[.06,.077,.077,steel],
     [.061,.063,.063,cyan],[.065,.049,.049,ink],[.073,.037,.037,pearl],[.076,0,0]],14,'x');
   block(.272,-.138,.047,.042,.061,.102,orange,0,-.13);
   block(.274,-.132,.103,.033,.025,.033,cyan);
   block(.269,.032,.129,.036,.053,.094,navy,0,.31);
   // Rear flanges and shell louvres.
   block(.19,-.058,.199,.061,.088,.048,gray,0,0,.72);
   for(let k=0;k<3;k++)block(.192,-.028-.023*k,.216,.053,.011,.02,ink,0,0,.72);
   block(.115,.102,.244,.031,.072,.019,navy,-.5,0,.4);
 }
 mirror(1);
 block(0,-.032,.252,.305,.124,.039,ink);
 block(0,-.031,.275,.27,.078,.017,steel);
 block(0,-.025,.288,.256,.057,.014,black);
 block(0,-.021,.297,.194,.021,.011,cyan);
 block(0,-.139,.222,.245,.053,.042,orange);
 block(0,.065,.267,.122,.043,.025,orange);
 block(0,.069,.285,.073,.02,.01,ink);
 block(0,-.086,.267,.166,.031,.021,steel);
 for(let i=-1;i<=1;i++)block(i*.047,-.09,.282,.024,.015,.012,ink);
 for(let i=-1;i<=1;i++)block(i*.071,-.138,.248,.033,.024,.014,lemon);
 
 block(0,-.176,-.224,.136,.047,.051,pearl);
 block(0,-.172,-.253,.097,.019,.015,navy);
 for(let s of [-1,1]){
   mirror(s);
   plate([[.057,-.185],[.163,-.185],[.234,-.09],[.199,-.141],[.146,-.161]],-.207,-.171,pearl,ice);
   block(.088,-.182,-.22,.048,.042,.031,orange,.34);
   block(.096,-.178,-.24,.029,.014,.019,lemon,.34)
 }
 mirror(1);
}

function jacket({loft,block,plate,drum,mirror,torus}){
 // Cropped puff jacket, waist apron and webbing.
 loft(0,0,0,[[-.123,0,0,ink],[-.108,.154,.115,navy],[-.066,.193,.124,navy],
   [.014,.183,.121,black],[.063,.186,.121,gray],[.081,.189,.129,ink],[.125,.204,.13,navy],[.163,.217,.139,orange],
   [.29,.216,.146,amber],[.393,.257,.15,amber],[.463,.247,.14,pearl],[.512,.177,.116,navy],[.53,0,0]],12,'y',.72);
 block(0,.295,-.132,.148,.389,.039,ink);
 block(0,.295,-.156,.022,.365,.015,ice);
 block(0,.214,-.178,.037,.037,.023,amber,PI/4);
 block(0,.035,-.142,.132,.067,.033,steel);
 block(0,.035,-.161,.096,.038,.015,lemon);
 // Carbon pack with a layered orange door.
 loft(0,.302,.171,[[-.212,0,0,black],[-.197,.16,.088,ink],[-.145,.187,.118,steel],[-.097,.18,.121,navy],
   [.121,.186,.123,navy],[.168,.164,.111,ink],[.184,0,0]],10,'y',.5);
 plate([[-.132,.205],[-.105,.152],[.105,.152],[.132,.205],[.132,.395],[.094,.436],[-.094,.436],[-.132,.395]],.268,.306,orange,hot);
 block(0,.297,.31,.175,.183,.034,ink,PI/4);
 block(0,.292,.332,.14,.14,.024,steel,PI/4);
 block(0,.295,.345,.115,.115,.013,black,PI/4);
 block(0,.292,.356,.076,.076,.015,cyan,PI/4);
 block(0,.292,.367,.041,.041,.008,mist,PI/4);
 block(0,.183,.317,.129,.023,.026,lemon);
 block(0,.454,.21,.195,.049,.079,black);
 block(0,.462,.21,.098,.048,.092,ice);
 for(const s of [-1,1]){
   mirror(s);
   block(.128,.354,-.14,.067,.326,.042,ink,-.18);
   block(.136,.379,-.169,.047,.089,.036,steel,-.18);
   block(.136,.38,-.189,.028,.049,.017,cyan,-.18);
   block(.138,.14,-.147,.078,.034,.028,pearl,.28);
   // Reflective straps and the split chevron on the chest.
   block(.064,.262,-.163,.128,.037,.027,amber,.43);
   block(.066,.232,-.16,.094,.015,.026,pearl,.49);
   block(.087,.328,-.159,.025,.044,.021,cyan);
   block(.189,.258,-.095,.026,.119,.028,navy,.1,.11);
   block(.079,.124,-.15,.084,.042,.041,orange,.09);
   block(.091,.122,-.173,.026,.028,.011,ink);
   block(.142,.15,.259,.062,.062,.069,ink,0,.13,.05);
   block(.139,.149,.296,.038,.017,.027,cyan);
   drum(.106,.403,.314,.016,.009,pearl,8,'z');
   drum(.106,.194,.314,.016,.009,navy,8,'z');
   block(.188,.021,-.024,.073,.147,.168,ink,-.098);
   block(.2,.013,-.113,.066,.11,.026,orange,-.098);
   block(.2,.033,-.131,.044,.027,.013,pearl,-.098);
   block(.174,.094,.101,.082,.118,.074,navy,.11);
   block(.128,.241,.282,.027,.116,.039,amber);
   // Twin boost pods with ceramic fairings.
   loft(.209,.288,.205,[[-.162,0,0,cyan],[-.162,.042,.042,black],[-.148,.054,.054,ink],
     [-.11,.061,.062,teal],[-.074,.064,.064,cyan],[-.052,.063,.066,ink],[-.037,.07,.072,pearl],
     [.081,.072,.073,amber],[.111,.068,.069,orange],[.156,.058,.059,black],[.173,0,0]],9);
   block(.21,.303,.274,.043,.079,.014,black);
   block(.21,.304,.284,.025,.058,.01,cyan);
   plate([[.232,.218],[.287,.249],[.322,.405],[.247,.359]],.179,.214,navy,ink);
   plate([[.259,.315],[.288,.341],[.319,.418],[.239,.373]],.176,.221,orange,amber);
   plate([[.266,.321],[.289,.345],[.31,.396],[.246,.365]],.173,.228,lemon);
   drum(.21,.185,.206,.069,.019,steel,12);
   drum(.21,.197,.206,.066,.013,ink,12);
 }
 mirror(1);
 // The silk collar is high on the outside to cradle the chin.
 loft(0,.494,-.016,[[-.081,0,0,navy],[-.056,.172,.164,teal],[-.019,.221,.181,0x0778bd],[.004,.224,.18,teal],
   [.043,.208,.165,cyan],[.051,.174,.152,navy],[.085,.103,.108,ink],[.091,0,0]],14);

}
function sleeve({loft,block}){
 loft(0,0,0,[[-.29,0,0,ink],[-.257,.076,.083,ink],[-.222,.088,.099,navy],[-.196,.109,.111,orange],
   [-.167,.115,.113,amber],[-.126,.116,.123,pearl],[-.071,.126,.131,orange],[-.018,.128,.128,amber],
   [.043,.104,.111,amber],[.081,.07,.072,pearl],[.084,0,0]],10);
 block(.108,-.047,-.008,.029,.089,.099,black,.093);
 block(.126,-.051,-.015,.013,.056,.059,cyan,.093);
 block(.134,-.048,-.005,.018,.044,.019,navy,-.23);
 for(const s of [-1,1]){
   block(.007,-.041,s*.123,.13,.068,.024,ink,-.02,s*.21);
   block(.013,-.041,s*.138,.082,.034,.022,orange,.16,s*.22);
   block(.024,-.041,s*.154,.018,.027,.012,lemon,-.24,s*.19)
 }
 block(.068,-.131,.086,.099,.027,.018,navy,.03,.045,.67);
}
function glove({loft,block}){
 loft(0,0,0,[[-.307,0,0,navy],[-.279,.062,.065,ink],[-.235,.079,.08,navy],[-.179,.062,.071,black],
   [-.153,.072,.076,cyan],[-.134,.077,.076,steel],[-.118,.092,.098,navy],[-.011,.104,.106,navy],
   [.033,.087,.098,ink],[.069,0,0]],9);
 block(.081,-.053,.001,.045,.126,.114,ice,-.087);
 block(.11,-.058,.001,.023,.083,.072,black,-.087);
 block(.125,-.054,.001,.012,.058,.046,orange,-.087);
 block(0,-.211,-.069,.096,.067,.052,navy,-.06);
}
function trousers({loft,block}){
 loft(0,0,0,[[-.306,0,0,ink],[-.28,.082,.089,navy],[-.251,.091,.102,ink],[-.221,.104,.11,navy],[-.172,.105,.111,steel],
   [-.147,.112,.118,navy],[-.071,.117,.112,navy],[-.021,.108,.109,ink],[.059,0,0]],9);
 block(.098,-.126,.008,.053,.127,.136,ink,.084);
 block(.13,-.103,.008,.024,.051,.122,orange,.084);
 block(.13,-.151,.008,.023,.027,.091,steel,.084);
}
function shin({loft,block}){
 loft(0,0,0,[[-.292,0,0,black],[-.259,.067,.073,navy],[-.216,.069,.073,pearl],[-.162,.074,.074,navy],
   [-.139,.089,.086,steel],[-.088,.094,.092,navy],[-.037,.093,.099,ink],[.036,.085,.086,navy],[.061,0,0]],9);
 block(0,-.027,-.079,.134,.116,.058,ink,.07);
 block(0,-.021,-.111,.101,.102,.032,orange,.07);
 block(.008,-.005,-.131,.066,.022,.014,amber,.07);
 block(0,-.08,.094,.062,.077,.017,ink);
 block(0,-.071,.108,.035,.04,.012,cyan);
}
function kicks({loft,block}){
 loft(0,0,0,[[-.113,0,0,black,0,-.041],[-.111,.101,.179,black,0,-.045],[-.084,.107,.187,cyan,0,-.045],
   [-.065,.108,.189,pearl,0,-.045],[-.032,.105,.178,ice,0,-.046],[.008,.102,.157,orange,0,-.03],
   [.029,.093,.124,amber,0,-.006],[.061,.09,.102,navy],[.068,0,0]],10,'y',.66);
 block(.084,-.002,-.022,.056,.036,.16,navy,0,-.26);
 block(0,.012,-.109,.151,.057,.092,navy,0,.23);
 for(let i=0;i<3;i++)block(0,.047-i*.011,-.087-i*.032,.085,.014,.014,pearl,0,.23);
 block(0,.022,.114,.083,.091,.031,ink);
 block(0,.035,.137,.037,.044,.023,cyan)
}
function orbiter({loft,drum,block,torus,mirror}){
 // Encased energy orb and gyroscopic outriggers.
 loft(0,.032,-.065,[[-.171,0,0,black],[-.168,.083,.083,teal],[-.13,.108,.104,cyan],[-.107,.122,.111,navy],
   [-.038,.129,.122,orange],[.046,.12,.111,amber],[.084,.087,.079,steel],[.106,0,0]],10,'z');
 loft(0,.034,-.371,[[-.108,0,0,mist],[-.081,.069,.069,mist],[-.026,.093,.093,cyan],[.035,.088,.088,teal],
   [.089,.064,.064,cyan],[.111,0,0]],10,'z');
 for(let s of [-1,1]){
   mirror(s);
   block(.127,.032,-.173,.067,.079,.285,black,0,0,-.12);
   block(.148,.033,-.15,.071,.139,.208,pearl,0,0,-.05);
   block(.189,.032,-.16,.023,.08,.146,orange,0,0,-.05);
   block(.204,.035,-.17,.011,.033,.095,lemon);
   block(.144,.034,-.319,.041,.055,.161,steel);
   block(.103,.034,-.064,.037,.13,.043,ink)
 }
 mirror(1);
 torus(0,.034,-.313,.148,.027,amber,12,5);
 torus(0,.034,-.438,.124,.016,cyan,12,5);
 block(0,.145,-.079,.07,.041,.14,black);
 block(0,.164,-.074,.047,.026,.108,cyan)
}
function rotor({block,torus,drum}){
 torus(0,0,0,.16,.014,navy,14,5);
 for(let j=0;j<3;j++){
   const a=j*TAU/3;
   block(.16*cos(a),.16*sin(a),0,.057,.088,.102,orange,a);
   block(.178*cos(a),.178*sin(a),-.016,.038,.056,.119,lemon,a);
   drum(.161*cos(a),.161*sin(a),.061,.031,.024,ink,10,'z');
   drum(.161*cos(a),.161*sin(a),.079,.018,.016,cyan,8,'z')
 }
}
function sail({loft,block,mirror},cheap){
 loft(0,0,0,[[-.78,0,0,teal,0,-.079],[-.656,.143,.028,cyan,0,-.036],[-.521,.194,.036,navy,0,-.011],[-.31,.214,.042,steel],
   [.224,.223,.046,navy],[.555,.205,.045,amber,0,-.023],[.731,.154,.038,orange,0,-.079],[.89,0,0,ink,0,-.184]],cheap?4:9,'z',.56,.5);
 for(const s of [-1,1]){
   mirror(s);
   block(.179,-.004,.025,.047,.04,.912,cyan);
   block(.11,-.023,.647,.108,.045,.354,ink,0,.32,.17);
   block(.109,-.02,.707,.043,.035,.345,cyan,0,.32,.17);
   if(!cheap){
     block(.157,.039,-.429,.042,.017,.215,amber,0,-.05);
     block(.039,.049,-.57,.034,.023,.197,cyan,0,-.12,-.4)
   }
 }
 mirror(1)
}

const suits=[[0xff5666,0xfb2265,0x6affff],[0x6585ff,0x6253eb,0xffd849],[0x3dffa6,0x05b7a4,0xffe357],
 [0xff9428,0xff3f24,0x77ffff],[0xef66ff,0xa536f3,0xffff7d],[0x5bf5ff,0x148dfd,0xff89bd]];
function rival({loft,drum,block,mirror,plate},[a,b,c]){
 loft(0,0,0,[[-.132,0,0,black],[-.072,.182,.118,navy],[.053,.191,.123,ink],[.097,.206,.145,b],[.316,.216,.153,a],
   [.432,.273,.146,b],[.51,.185,.14,ink],[.55,.151,.13,black],[.56,0,0]],8,'y',.77);
 block(0,.264,-.127,.063,.392,.059,ink);
 block(0,.34,-.158,.048,.11,.03,c);
 block(0,.282,.164,.325,.32,.201,navy);
 block(0,.306,.269,.177,.177,.017,a,PI/4);
 block(0,.306,.286,.092,.092,.021,c,PI/4);
 loft(0,.762,-.016,[[-.22,0,0,black],[-.159,.207,.212,b],[-.09,.259,.251,b],[.039,.267,.257,a],[.132,.25,.25,a],
   [.206,.187,.18,b],[.241,0,0]],10);
 block(0,.75,-.229,.446,.187,.117,black);
 block(0,.746,-.29,.365,.035,.014,c);
 block(0,.715,.226,.31,.085,.03,ink);
 block(0,.878,-.127,.324,.04,.236,b);
 block(0,.954,.001,.067,.046,.247,ink);
 block(0,.72,.25,.237,.031,.014,c);
 for(const s of [-1,1]){
   mirror(s);
   block(.174,.26,.158,.078,.231,.123,b);
   block(.171,.308,.228,.044,.078,.029,c);
   block(.125,.323,-.115,.036,.314,.067,ink,-.18);
   block(.14,.375,-.156,.041,.031,.022,c,-.18);
   block(.175,.104,0,.098,.123,.208,steel);
   block(.171,.144,-.113,.09,.064,.03,a);
   drum(.265,.743,-.003,.096,.074,ink,6,'x');
   drum(.31,.743,-.003,.067,.024,c,6,'x');
   plate([[.119,.914],[.217,1.098],[.253,.88]],-.065,.042,a,b);
   plate([[.152,.926],[.209,1.048],[.226,.918]],-.073,.056,ink)
 }
}
function simpleArm({loft,drum,block},[a,b,c],right){
 loft(0,0,0,[[-.516,0,0,ink,0,-.07],[-.477,.073,.077,ink,0,-.052],[-.357,.078,.08,c,0,-.014],
   [-.32,.082,.089,steel],[-.191,.107,.109,b],[-.125,.119,.118,a],[0,.128,.12,a],[.091,0,0]],6);
 if(right){
   drum(0,-.495,-.16,.108,.34,navy,8,'z');
   drum(0,-.495,-.198,.128,.056,pearl,8,'z');
   drum(0,-.495,-.302,.132,.078,a,8,'z');
   drum(0,-.495,-.374,.097,.092,c,8,'z')
 }
}
function simpleLeg({loft,block},[a,b,c]){
 loft(0,0,0,[[-.334,0,0,black],[-.274,.089,.093,ink],[-.215,.099,.117,b],[-.153,.114,.11,navy],
   [-.053,.12,.117,navy],[.079,0,0]],6);
 block(.075,-.132,0,.095,.094,.123,steel);
 block(.122,-.123,0,.029,.04,.128,a)
}
function simpleBoot({loft,block},[a,b,c]){
 loft(0,0,0,[[-.27,0,0,ink],[-.259,.079,.075,b],[-.201,.08,.081,ink],[-.061,.093,.094,navy],[.025,.087,.093,ink],[.074,0,0]],6);
 // A convex rocker sole keeps a single rigid lower leg above ground.
 loft(0,-.27,0,[[-.114,0,0,navy],[-.107,.059,.042,c],[-.08,.083,.081,navy],
   [-.044,.097,.102,a],[.021,.099,.11,b],[.073,.082,.095,steel],[.09,0,0]],8,'y',.87);
 block(0,-.154,-.074,.138,.091,.059,b,0,.51);
 block(0,-.156,-.1,.084,.032,.038,pearl,0,.51);
 block(0,-.051,-.082,.118,.106,.041,b);
 block(0,-.205,.086,.112,.062,.049,ink);
 block(0,-.201,.117,.071,.019,.012,c)
}
function scarf({loft},end){
 loft(0,0,0,[[-.025,.054,.013,teal],[.052,.051,.015,end?lemon:cyan],[.111,.045,.011,end?cyan:teal],[.128,end?0:.044,.011]],5,'z',.55)
}
export function pilot(id=0){
 const main=id===0,style=suits[(id+5)%suits.length],tag='other'+((id+5)%suits.length);
 const mat=new T.MeshLambertMaterial({vertexColors:true});
 const root=new T.Group();root.name=main?'Comet':'Rival'+id;
 const hips=group(root,'Hips'),body=group(hips,'Spine');
 const leg=[],arm=[],bands=[],jets=[];
 let head,orb,spin;
 if(main){
   head=mesh(body,'Helmet',mat,helmet,0,.757,-.023);
   mesh(body,'Jacket',mat,jacket);
 }else mesh(body,tag+' torso',mat,b=>rival(b,style));
 for(const s of [-1,1]){
   const thigh=group(hips,'Thigh',s*.112,0,0);
   thigh.scale.x=s;
   mesh(thigh,main?'Cargo':tag+' pants',mat,main?trousers:b=>simpleLeg(b,style));
   const knee=mesh(thigh,main?'Greaves':tag+' boot',mat,main?shin:b=>simpleBoot(b,style),0,-.289,0);
   const foot=main?mesh(knee,'Shoes',mat,kicks,0,-.27,0):null;
   leg.push({s,thigh,knee,foot});
   const shoulder=group(body,'Shoulder',s*.252,.41,0);
   shoulder.scale.x=s;
   mesh(shoulder,main?'Sleeve':tag+' arm'+s,mat,main?sleeve:b=>simpleArm(b,style,s>0));
   const elbow=main?mesh(shoulder,'Glove',mat,glove,0,-.246,0):null;
   arm.push({s,shoulder,elbow});
   if(main){
     if(s>0){
       orb=mesh(elbow,'Flux orb',mat,orbiter,0,-.263,-.014);
       spin=mesh(orb,'Magnetic rotor',mat,rotor,0,.034,-.388)
     }
     const chain=[];
     let parent=group(body,'Scarf knot',s*.114,.513,.154);
     for(let i=0;i<4;i++){
       parent=mesh(parent,i===3?'Tassel':'Ribbon',mat,b=>scarf(b,i===3),0,0,i?.095:0);
       chain.push(parent)
     }
     bands.push({chain,s});
     jets.push(mesh(body,'Boost aura',mat,({loft})=>{
       loft(0,0,0,[[-.272,0,0,teal],[-.142,.026,.033,cyan],[-.056,.042,.047,mist],[.002,.029,.029,cyan],[.013,0,0]],6)
     },s*.209,.136,.205))
   }
 }
 const board=mesh(root,main?'Skimboard':'Rival board',mat,b=>sail(b,!main));
 let phase=0,land=0,wasGround=true,thrust=0,aim=0,coil=0,turn=0;
 function update(p,t,dt=1/60){
   const speed=p.speed||0,f=sat(p.fire||0),dash=sat((p.dash||0)*2.6),air=!p.ground&&!p.drop&&!p.water?1:0;
   const show=p.showcase&&main?1:0;
   const sea=p.water&&!p.drop?1:0,glide=p.drop?1:0,win=p.win?1:0;
   const run=sat(speed/6)*(1-glide)*(1-sea)*(1-air)*(1-dash)*(1-win);
   const rate=min(22,7+speed*1.58);
   // Keep the right arm up through a burst and make the impulse a separate motion.
   if(f>.32)aim=1;
   else aim*=exp(-dt*(f?1.6:5.8));
   if(show||win||glide)aim=0;
   if(main){
     coil+=((p.gun?1:0)-coil)*(1-exp(-dt*16));
     turn=(turn+dt*(1.73+1.47*coil+.87*aim))%TAU
   }
   phase=(phase+min(.08,dt)*rate*run)%TAU;
   if(!wasGround&&p.ground&&!show&&!win)land=1;
   wasGround=!!p.ground&&!glide;land=max(0,land-dt*5.2);
   const stride=sin(phase)*run,bob=sin(3.16*t+id),jump=sat((p.vy||0)*.13);
   const yaw=p.yaw||0,side=sat(.5+((p.vx||0)*cos(yaw)-(p.vz||0)*sin(yaw))*.05)*2-1;

   const base=.652+.007*bob-.011*show-run*(.064+.034*abs(stride))-land*.12-dash*.157-sea*.042;
   const sway=sea*sin(t*2.5);
   hips.position.set(-.028*stride-.073*side*run,base+win*.08*max(0,sin(t*7)),.02*run);
   body.rotation.set(.019*show*sat(bob)-.145*run-.3*dash+.091*air+.115*glide-.112*sea+.036*aim+.042*f+.012*bob,
     -.158*stride*(1-.68*aim)+.081*sea+.155*aim+.034*f-.08-.1*win*sin(t*4)+show*(.03*cos(1.41*t)+.093),.077*show+.062*stride-.161*side-.082*sway+.028*win*sin(t*8),'YXZ');
   if(head)head.rotation.set(.086*run+.107*dash+.038*bob-.09*air+.1*glide,
       -.63*body.rotation.y+.135*sin(t*1.38)*(1-run)*(1-aim),-.68*body.rotation.z+.04*cos(t*1.27)-show*.041);
   for(const {s,thigh,knee,foot} of leg){
     const step=run*max(0,s*cos(phase));
     // Two-link leg pose. The sole stays level through the contact part of the stride.
     const forward=-s*(.063+.072*show+.197*stride+.16*sea+.185*dash)+air*(s===1?.102:-.116);
     const raised=.159*step+glide*(s===1?.08:.183)+air*(s===1?.17+jump*.11:.03+(1-jump)*.09)+sea*.012+dash*.02;
     const down=base-.116-raised;
     const d=min(.5589,hypot(down,forward));
     const a=atan2(forward,down)+acos(min(1,(.289*.289+d*d-.27*.27)/(.578*d)));
     const k=acos(min(1,(.289*.289+.27*.27-d*d)/(.578*.27)))-PI;
     thigh.rotation.set(a,.026*s+dash*.19*s,s*(.076+.07*glide-.037*sea),'YZX');
     knee.rotation.x=k;
     if(foot)foot.rotation.set(-a-k-.28*step-.32*glide-.21*air,-.17+sea*.43,-.042)
   }
   for(const {s,shoulder,elbow} of arm){
     const right=s>0,L=win*(.35*sin(t*9+id));
     const ready=right?.28:-.113;
     if(main){
       const bend=right?1.08+.047*aim+.07*f+.06*run+.21*show:.5+.35*run;
       const a=ready+.44*stride*s*(right?.62*(1-aim):1)+(.38*aim+.08*f)*(right?1:.62)-.51*dash-.16*air+.16*sea+show*(right?.24+.066*bob:.11);
       shoulder.rotation.set(glide?-.39:win?.21:a,s*(.137*(right?1:.5)-.21*aim),
         s*(.227+show*(right?.13:.46)+.08*run+sea*.66+glide*1.73+win*(1.93+.61*L)+dash*.121),'ZXY');
       elbow.rotation.set(glide?.18:win?.33:bend,right?.116:.046,right?0:-1.48*show);
       if(right){
         orb.rotation.set(-a-bend-.13*(1-aim)+.06*aim+.073*f+show*(.31+.098*cos(t*1.88)),-.26-.125*show,-.24,'XYZ');
         if(win||glide)orb.rotation.set(-PI/2,0,0);
         orb.position.y=-.265+f*.032;
         spin.rotation.z=turn+f*.27+show*.23*sin(2.7*t);
         spin.position.z=-.388-.047*coil+.048*f;
         orb.scale.set(1+.27*coil,1+.27*coil,1+.149*coil);
         spin.scale.set(1+.121*coil+.055*f,1+.121*coil+.055*f,1+.81*coil)
       }
     }else{
       shoulder.rotation.set(glide?.12:right?.86+.47*aim+.09*f+.3*stride:-.12-.65*stride+.52*aim,0,s*(.213+sea*.78+glide*1.82+win*(2.1+L)))
     }
   }
   const flush=sat(p.flash||0);
   mat.emissive.setRGB(flush*1.3,flush*.83,flush*.65);
   board.visible=!!sea;
   if(sea){
     board.position.y=-.026+.009*sin(t*5);board.rotation.set(.024+.014*cos(t*5),.519,.071*sway-.17*side)
   }
   if(main){
     thrust+=(max(.54*run,.61*sea,dash,air*.78,win*.65)-thrust)*(1-exp(-16*dt));
     for(const {chain,s} of bands){
       chain[0].rotation.set(.12+.35*(1-thrust)+.14*sin(t*6+s),s*.72+.09*cos(t*6+s),s*.53);
       for(let i=1;i<4;i++)chain[i].rotation.set(.25*sin(t*8-1.36*i+s),.24*cos(5*t-i+s)-.093*s,.09*sin(8*t+i))
     }
     for(const jet of jets){
       jet.visible=thrust>.09;jet.scale.y=thrust*(.84+.155*cos(t*48));jet.rotation.x=-.36-.39*thrust
     }
   }
 }
 return {root,update,tip:spin}
}


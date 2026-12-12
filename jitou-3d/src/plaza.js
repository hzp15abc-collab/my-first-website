// The free-roam plaza uses metres and a horizontal XZ floor. Gameplay and
// rendering share furniture footprints; callers receive a fresh array.
import * as T from 'three';
const pi=Math.PI, tau=2*pi, {sin,cos}=Math;
const pads=[
 [[-3.41,-1.65],[3.65,-2.57],[-4.17,2.66],[3.51,1.88]],
 [[-3.89,-2.52],[3.6,-2.48],[-3.62,2.26],[4.14,2.61]],
 [[-3.68,-2.5],[3.68,-2.5],[-3.68,2.5],[3.68,2.5]]
];
export function obstacles(index=0){
 return pads[index].map(([x,z],i)=>{
   const planter=index===1 && i%2===0;
   return {x,z,r:planter ? .86 : 1.12,kind:planter?'planter':'table'};
 });
}
const names=[
 ['蒲天光','西关糖水','珠江鲜啤','旺记烧腊','肠粉世家','荔湾茶档','中山冰室','深夜煲仔饭','招牌云吞','鲜味海鲜','胜记小炒','街口士多'],
 ['宝悦坊','粤韵轩','新江茶楼','粤式点心','西关书屋','邻里咖啡','花城百货','明记甜品','花市','美食街','岭南风物','顺记果园'],
 ['永利饭店','金华酒家','鲜活海产','老字号','岭南茶室','鲍记点心','满福楼','广府私房菜','双皮奶','德兴酒楼','鲜味坊','好彩酒家']
];
const signs=[
 ['#181425','#ff3854','#fff0af'],['#07273e','#00dafa','#b9fcff'],['#58221c','#ff9228','#fffac6'],
 ['#15142e','#ff398a','#fff4dd'],['#092d28','#53e2ba','#deffb6'],['#32204b','#898bff','#feeafb']
];
// Use a single texture atlas for the shop signs and menus.
function lettering(ix){
 const sheet=document.createElement('canvas');sheet.width=2048;sheet.height=1024;
 const g=sheet.getContext('2d'),uv=[];
 for(let k=0;k<16;k++){
   const x=k%4*512,y=Math.floor(k/4)*256;
   const special=k===0;
   let [bg,trim,ink]=signs[(k*5+ix)%signs.length];
   if(ix===2&&special)[bg,trim,ink]=['#d79144','#ffdb8b','#2d1a20'];
   if(ix===1)[bg,trim,ink]=k%2?['#9f2112','#e1a545','#fff1ae']:['#2f4653','#b08352','#ffd988'];
   const t=names[ix][k]||['營業中','冰鎮啤酒','招牌小炒','廣州老友'][k-12];
   const grad=g.createLinearGradient(0,y,0,y+180);
   grad.addColorStop(0,trim);grad.addColorStop(.1,bg);grad.addColorStop(.84,bg);grad.addColorStop(1,trim);
   g.fillStyle=grad;g.fillRect(x,y,512,182);
   g.strokeStyle=trim;g.lineWidth=3;g.strokeRect(x+7,y+6,498,167);
   for(let i=0;i<512;i+=6){g.fillStyle='rgba(255,255,255,.046)';g.fillRect(x+i,y,1,182)}
   g.save();g.textAlign='center';g.textBaseline='middle';g.shadowColor=trim;g.shadowBlur=ix===1?0:13;g.fillStyle=ink;
   g.font='900 '+(t.length>4?87:t.length===4?106:137)+'px "PingFang SC","Noto Sans CJK SC",sans-serif';
   g.fillText(t,x+256,y+83,476);g.restore();
   g.fillStyle=bg;g.fillRect(x,y+184,512,72);g.textAlign='center';g.textBaseline='middle';g.fillStyle=ink;
   g.font='bold 32px "Noto Sans CJK SC",sans-serif';
   const extra=['红烧乳鸽　豉油皇鸡','枝竹羊腩煲　葱油白切鸡','手工现做 · 每日新鲜','广州老友 · 今晚宵夜','粤菜　茶点　佳茗','岭南风味 · 顺德小炒','左邻右里 · 今日特价','浓情茶市 · 早茶夜宵'];
   g.fillText(k===0&&ix===2?'传统点心　即日鲜菜':extra[k%8],x+256,y+217,478);
   uv.push({x,y});
 }
 const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
 return {map,uv};
}
const floorVS=`
varying vec3 P;
void main(){
  P=(modelMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`;
const floorFS=`
varying vec3 P;
uniform float clock;
uniform vec2 desks[4];
float h(vec2 p){
 vec3 v=fract(vec3(p.xyx)*vec3(.1099,.1403,.1104));v+=dot(v,v.yzx+33.33);
 return fract((v.x+v.y)*v.z);
}
float n(vec2 p){
 vec2 i=floor(p),s=fract(p);s=s*s*(3.-2.*s);
 return mix(mix(h(i),h(i+vec2(1.,0.)),s.x),mix(h(i+vec2(0.,1.)),h(i+1.),s.x),s.y);
}
void main(){
 vec2 p=P.xz,q=abs(p);
 vec2 slab=p/vec2(.93,.51);slab.x+=.5*mod(floor(slab.y),2.);
 vec2 d=(.5-abs(fract(slab)-.5))*vec2(.93,.51);
 float ed=min(d.x,d.y);
 float grout=smoothstep(.001,.006+min(.025,fwidth(ed)),ed);
 float tint=h(floor(slab));
 float speckle=h(floor(p*178.));
 float dirt=n(p*2.)+.31*n(6.3*p);
 float side=max(q.x-7.,q.y-6.);
 vec3 col;
 #if DISTRICT==1
 col=mix(vec3(.29,.24,.2),vec3(.77,.66,.45),tint*.6+dirt*.24);
 vec2 wind=p+vec2(sin(clock*.8+p.x)*.05,cos(clock*.65+p.y)*.033);
 float leaf=n(wind*1.35)*.6+.28*n(wind*3.7)+.08*n(wind*15.2);
 col*=mix(vec3(1.),vec3(.28,.41,.57),smoothstep(.5,.66,leaf+.16*smoothstep(-5.,-.1,side)));
 #else
 vec3 eye=normalize(P-cameraPosition);
 vec2 ray=eye.xz;
 vec2 target=vec2(12.,11.)*sign(ray);
 vec2 hit=(target-p)/(ray+vec2(.00001));
 if(abs(ray.x)<.0001)hit.x=1e4;
 if(abs(ray.y)<.0001)hit.y=1e4;
 float z=min(hit.x,hit.y);
 vec2 hp=p+ray*z;
 float a=hit.x<hit.y?hp.y:hp.x;
 float y=clamp(-eye.y*z,0.,11.);
 float ripple=0.;
 #if DISTRICT==0
 vec2 grid=2.35*p;
 float age=fract(.61*clock+h(floor(grid)))*3.;
 ripple=(1.-smoothstep(.006,.026+.02*age,abs(length(fract(grid)-.5)-age*.47)))*max(0.,1.-age);
 #endif
 float wob=.37*(n(p*vec2(16.,49.))-.5)+.25*(speckle-.5);
 a+=wob+ripple*.34;
 y+=3.*wob+.8*n(p*7.)-.35;
 // Four-way analytic specular response to the windows, lamps and neon.
 float light=pow(.5+.5*cos(5.3*a),7.);
 float band=exp(-1.7*abs(y-3.73));
 vec3 hot=vec3(1.,.27,.035);
 #if DISTRICT==0
 vec3 neon=sin(1.74*a)>.37?vec3(.022,.36,1.):vec3(1.,.015,.071);
 col=mix(vec3(.012,.021,.058),vec3(.081,.113,.21),.28*tint+.22*dirt);
 #else
 vec3 neon=cos(1.75*a)>.56?vec3(.06,.38,.7):vec3(1.,.46,.09);
 col=mix(vec3(.048,.027,.041),vec3(.18,.122,.1),.49*tint+.26*dirt);
 #endif
 vec3 ref=hot*(.05+.34*light)*(1.-smoothstep(1.,4.,y))+neon*(.28+light)*(.14+band)+hot*vec3(1.,1.58,2.)*light*exp(-2.*abs(y-2.72));
 float wet=.25+.75*smoothstep(.16,1.,dirt);
 #if DISTRICT==2
 wet*=.52;
 #endif
 col+=ref*wet*(.26+.81*pow(1.+eye.y,2.))+.09*ripple;
 #endif
 col*=.88+.24*speckle;
 col*=.48+.52*grout;
 col+=.03*(1.-smoothstep(.002,.007+fwidth(ed),abs(d.y-.007)));
 float marking=1.-smoothstep(.021,.038+min(.05,fwidth(side)),abs(side+.11));
 col=mix(col,vec3(.83,.45,.045),marking*(.36+.39*dirt));
 if(side>0.)col*=1.-.52*smoothstep(.0,3.8,side);
 #if DISTRICT==0
 col+=vec3(.31,.015,.016)*exp(-abs(4.9-q.x)*2.3)*smoothstep(2.4,6.,q.y);
 #endif
 for(int i=0;i<4;i++){
   vec2 offset=p-desks[i];
   col*=.21+.79*smoothstep(.52,1.39,length(offset));
 }
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

// Batch each family of opaque or luminous solids. The builder is a transform
// stack, allowing an entire store, a table or a place setting to be rotated.
export function makePlaza(index=0){
 const root=new T.Group(),day=index===1,night=index===0;
 root.name='Guangzhou / '+names[index][0]+' / 3D';
 let seed=7345+index;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const props=obstacles(index),atlas=lettering(index);
 const floor=new T.ShaderMaterial({defines:{DISTRICT:index},uniforms:{clock:{value:0},desks:{value:props.map(o=>new T.Vector2(o.x,o.z))}},vertexShader:floorVS,fragmentShader:floorFS});
 function mesh(geometry,material,name){
   const m=new T.Mesh(geometry,material);m.name=name;root.add(m);return m;
 }
 const ground=mesh(new T.PlaneGeometry(45,45),floor,'stone pavement');
 ground.position.y=-.01;ground.rotation.x=-pi/2;
 const sky=mesh(new T.SphereGeometry(40,24,12),new T.ShaderMaterial({
   uniforms:{base:{value:new T.Color(day?0xd4efff:night?0x372950:0x795449)},top:{value:new T.Color(day?0x1978da:0x071129)}},
   side:T.BackSide,depthWrite:false,vertexShader:floorVS,fragmentShader:`
    varying vec3 P;
    uniform vec3 base,top;
    void main(){gl_FragColor=vec4(mix(base,top,smoothstep(.04,.74,normalize(P-cameraPosition).y)),1.);
      #include <colorspace_fragment>
    }`
 }),'sky');
 const unit=new T.BoxGeometry(),round=new T.CylinderGeometry(.5,.5,1,8),roundTop=new T.CylinderGeometry(.5,.5,1,28),cup=new T.CylinderGeometry(.5,.29,1,10),ball=new T.SphereGeometry(.5,10,7),crown=new T.DodecahedronGeometry(.5),quad=new T.PlaneGeometry();
 const transform=new T.Object3D(),matrix=new T.Matrix4(),world=new T.Matrix4();
 function at(x,y,z,rotation,fn){
   const save=world.clone();
   world.multiply(matrix.makeRotationY(rotation).setPosition(x,y,z)); fn();world.copy(save)
 }
 const batches=new Map(),letters=[];
 function stamp(g,c,x,y,z,w,h,d,lit=false,ry=0,rx=0,rz=0){
   transform.position.set(x,y,z);transform.rotation.set(rx,ry,rz,'YXZ');transform.scale.set(w,h,d);transform.updateMatrix();
   matrix.multiplyMatrices(world,transform.matrix);
   const kind=lit?'unlit':'solid';let b=batches.get(g);
   if(!b){b={unlit:[],solid:[]};batches.set(g,b)}
   b[kind].push([matrix.clone(),c]);
 }
 const box=(...args)=>stamp(unit,...args),orb=(...args)=>stamp(ball,...args);
 const cyl=(c,x,y,z,d,h,light=false)=>stamp(round,c,x,y,z,d,h,d,light);
 function board(k,x,y,z,w,h,small=false,rotation=0){
    transform.position.set(x,y,z);transform.rotation.set(0,rotation,0);transform.scale.set(w,h,1);transform.updateMatrix();
    const m=matrix.multiplyMatrices(world,transform.matrix);
    const uv=atlas.uv[k],g=quad.clone();g.applyMatrix4(m);
    const a=g.attributes.uv;
    for(let i=0;i<a.count;i++){
      const u=uv.x+2+508*a.getX(i),v=uv.y+(small?186:2)+(small?67:178)*(1-a.getY(i));
      a.setXY(i,u/2048,1-v/1024)
    }
    letters.push(g)
 }
 // Billboard effects are drawn together. The origins are real positions
 // in the scene and use the depth buffer for occlusion.
 const motes=[];
 function halo(x,y,z,size,color,steam=0){
   const p=new T.Vector3(x,y,z).applyMatrix4(world);
   motes.push([p,size,new T.Color(color),steam])
 }
 const gold=0xbe823b,black=0x181a2b,gas=0xffd48c,cream=0xffffd7;
 const arch=day?0xecdfc2:night?0x283252:0x482d29;
 function lamp(x,y,z,d=.39){
    box(black,x,y+.24,z,.026,.42,.026);
    if(night)orb(0xf82d12,x,y,z,d,d*1.13,d,true);
    else{
      cyl(gas,x,y,z,d*.76,d*1.24,true);
      for(let j=0;j<6;j++)box(0x5b3122,x+d*.38*cos(j*pi/3),y,z+d*.38*sin(j*pi/3),.022,d*1.25,.022);
      stamp(cup,0x842813,x,y+.25,z,.51,.16,.51,false,0,pi);
      cyl(gold,x,y-.23,z,.4,.044)
    }
    halo(x,y,z+.22,night?1.68:2.25,night?0xff3b13:0xff9223);
    for(const k of [-1,1])cyl(gold,x,y+k*d*.48,z,d*.56,.054);
    cyl(gas,x,y,z,d*1.015,.023,true);box(0xb11f0c,x,y-d*.72,z,.047,d*.34,.047,true)
 }
 function plant(x,z,size,tree=false){
   at(x,0,z,rand()*tau,()=>{
    const h=size*.51;
    cyl(day?0x8b6548:0x414252,0,h/2,0,size,h);
    cyl(day?0xe2c8a7:0x646478,0,h,0,size*1.09,.075);
    const y=tree?h+2.77:h+.13;
    if(tree)cyl(0x65402b,0,y/2,0,.22,y);
    for(let j=0;j<(tree?16:9);j++){
      const a=j*2.4,r=rand()*(tree?1.42:.39)*size,v=(tree?.86:.26)*size*(.72+rand()*.4);
      stamp(crown,[0x346e40,0x24904f,0x688f3a,0x3b6244][j%4],r*cos(a),y+rand()*(tree?.96:.2),r*sin(a),v*1.57,v*1.39,v*1.32,false,a)
    }
   })
 }
 function dining(x,z,ind){
  const stools=[0x27579f,0x196d9a,0xde3b31,0x106555],header=night?0x9b2d22:day?0xcc9462:0xb42824;
  at(x,0,z,ind*.92,()=>{
    cyl(black,0,.045,0,.51,.075);cyl(0x5e6473,0,.403,0,.14,.72);
    stamp(roundTop,header,0,.754,0,1.28,.095,1.28);stamp(roundTop,night?0xcb4932:day?0xe3b677:0xc45230,0,.807,0,1.26,.016,1.26);
    for(let s=1;s<=6;s++)halo(0,.927,0,.25,0xddd5cc,s);
    cyl(gold,0,.826,0,.48,.025);cyl(0xdce2f3,0,.849,0,.436,.031);cyl(0xda5728,0,.869,0,.384,.026);
    for(let j=0;j<9;j++){
      const a=2.399*j,r=.16*rand();
      stamp(crown,[0xf4b944,0x56a341,0xa12717][j%3],r*cos(a),.894+rand()*.031,r*sin(a),.1,.06,.075,false,a)
    }
    for(let j=0;j<4;j++)at(0,0,0,j*pi/2,()=>{
      const seat=night?stools[ind%3]:day?0x674130:0x72241b;
      cyl(seat,0,.44,.85,.387,.072);
      for(const s of [-1,1])for(const w of [-1,1])box(seat,s*.115,.212,.85+w*.112,.048,.423,.048,false,0,w*.14,-s*.14);
      cyl(0xc5d6e8,0,.83,.434,.205,.02);
      stamp(cup,0xffffff,0,.877,.434,.146,.091,.146);
      cyl(0x664329,0,.921,.434,.116,.011);cyl(0xfdedd2,-.16,.863,.397,.081,.099);
      for(const s of [-1,1])box(0x693024,.134+s*.012,.834,.451,.011,.014,.259);
      if(j===0||j===2){
        cyl(0x246446,.24,.925,.248,.085,.206);
        cyl(0xffdf98,.24,.929,.248,.088,.097);
        cyl(0x215933,.24,1.067,.248,.042,.104);
        cyl(gold,.24,1.119,.248,.049,.022)
      }
    })
  })
 }
 for(const [i,o] of props.entries())if(o.kind==='table')dining(o.x,o.z,i);else plant(o.x,o.z,1.54);
 function store(k,w){
  const hero=k===0,rise=hero?1.23:1,neon=day?0xd89547:night?[0xff364b,0x31d5ff,0xff8937,0xff2885][k%4]:0xffaf44;
  const facade=day?[0xe0c299,0xf3ecda,0xd5beaa][k%3]:[0x25283b,0x292b42,0x49353b][k%3];
  const floors=2+(k%2);
  box(facade,0,(4+floors*2.7)*.5,-1.28,w,4+floors*2.7,2.42);
  box(black,0,1.56,.016,w-.2,3.06,.28);
  box(day?0x6b7a7c:0x634432,0,1.51,.168,w-.45,2.87,.075);
  const panes=Math.round(w/1.09),stride=(w-.36)/panes;
  for(let j=0;j<panes;j++){
   const dx=(j+.5-panes*.5)*stride;
   box(day?0x90b2c2:[0xbd7642,0xe69a4a,0xfdbe71][j%3],dx,1.6,.214,stride-.04,2.32,.045,true);
   box(day?0x31516d:0x422531,dx,.62,.267,stride-.06,.81,.04);
   // A dim wall behind each counter, with hot-lit backbar shelves.
   box(day?0x49616c:k%3===0?0x502c26:k%3===1?0x532f26:0x0c4142,dx,1.54,.28,stride-.045,1.37,.036);
   if((j+k)%4===1){
      board(12+(k+Math.floor(j/4))%4,dx,1.65,.314,stride*.89,.41);
      box(gold,dx,1.65,.3,stride*.97,.49,.018)
   }else{
     for(let b=0;b<4;b++){
       const bx=dx+(.22*stride)*(b-1.5);
       const h=.19+rand()*.28;
       box([0x108552,0x38599a,0xad2711,0xe88646,0xf9b73b][(k+j+b)%5],bx,1.52+h*.5,.346,.1,h,.082,true);
       box(cream,bx,1.52+h*.47,.399,.094,.074,.022,true)
     }
   }
   box(0xb2714a,dx,1.47,.32,stride-.04,.052,.2);
   box(gas,dx,2.08,.34,stride-.04,.035,.145,true);
   box(gas,dx,2.46,.475,.39,.063,.26,true);
   box(0x604028,dx,2.7,.46,.027,.43,.027);
   if(j%2===0)box(black,dx,1.54,.799,.051,2.94,.054);
  }
  for(let j=0;j<Math.floor(w/2);j++){
    const sx=(j+.5-Math.floor(w/2)*.5)*1.94;
    if(k%3===0){
      box(0x8e271e,sx,.58,.66,1.89,.87,.62);
      box(0x431d22,sx,.535,.982,1.72,.68,.046);
      board((k+j)%8,sx,.532,1.02,1.61,.36,true);
      box(gas,sx,.9,1,.1+1.74,.037,.04,true)
    }
    box(0x6c3921,sx,.94,.692,1.82,.13,.69);
    box(black,sx,.5,.592,.096,.89,.096);
    box(0xebdbbc,sx,.98,.593,.9,.072,.34);
    cyl(day?0x85183f:0x1e5c35,sx-.22,1.13,.582,.095,.24)
  }
  for(const s of [-1,1]){
    box(arch,s*(w*.5-.18),1.52,.39,.36,3.04,1.09);
    box(neon,s*(w*.5-.18),1.68,.946,.036,2.62,.026,true);
  }
  for(const h of [.2,2.29,2.893])box(black,0,h,.81,w-.28,.054,.049);
  box(0x252131,0,3.08,.46,w+.02,.29,1.97);
  box(cream,0,2.95,1.295,w-.15,.058,.075,true);
  if(day||night&&k%3!==0){
     // Hinged canvas awning and the striped valance.
     const pieces=Math.floor(w/.39);
     for(let j=0;j<pieces;j++){
       const dx=w*((j+.5)/pieces-.5),shade=j%2?day?0xf6d59e:0xff843e:k%3===2?0x12574b:0x9a2731;
       box(shade,dx,2.91,1.279,w/pieces,.06,1.65,false,0,.23);
       box(shade,dx,2.647,2.064,w/pieces,.16,.054);
     }
  }
  if(!day){
    for(let j=-1;j<=1;j++)halo(j*w*.32,3.67,.74,2.98,neon);
    // Perpendicular projecting signs face pedestrians walking along each row.
    if(k%3!==0){
      const x=(k%3===2?-1:1)*(w*.5-.28);
      box(black,x,3.38,1.48,.28,.77,2.07);
      for(const s of [-1,1]){
        box(neon,x,3.38+s*.38,1.48,.32,.045,2.12,true);
        board(k,x+s*.15,3.38,1.48,2.06,.72,false,s*pi/2)
      }
      box(neon,x,3.38,2.53,.33,.72,.055,true)
    }
  }
  if(index===2){
    // Curved, tiled ridge and raised eaves of the banquet houses.
    const steps=11;
    for(let j=0;j<steps;j++){
      const u=(j+.5)/steps*2-1,h=.49*Math.pow(Math.abs(u),4),a=.21*Math.pow(u,3);
      box(0x154139,u*w/2,4.48+h,.973,w/steps+.089,.204,2.3,false,0,.18,a);
      box(0xbb6f25,u*w/2,4.273+h,2.123,w/steps+.06,.112,.096,false,0,0,a);
      box(0xff9632,u*w/2,4.21+h,2.122,w/steps+.06,.037,.04,true,0,0,a)
    }
    for(const s of [-1,1]){
      const x=s*(w*.5-.34);
      cyl(0xa6211a,x,1.56,1.53,.39,3.03);
      for(const y of [.15,.39,2.79,2.92])cyl(gold,x,y,1.53,.52,.126)
    }
  }
  box(0x181725,0,3.15+rise/2,.22,w-.12,rise,.62);
  const width=hero?w*.51:Math.min(w-.34,5.86);
  board(k,0,3.15+rise/2,.55,width,rise);
  if(hero)for(const s of [-1,1])board(s<0?0:1,s*.372*w,3.15+rise*.5,.55,w*.238,.62,true);
  for(const y of [3.17,3.14+rise])box(neon,0,y,.585,w-.2,.047,.063,true);
  for(let f=0;f<floors;f++){
    const y=5.5+f*2.7;
    box(arch,0,y-.96,.18,w+.025,.225,.68);
    for(let j=0;j<panes;j++){
     const dx=(j+.5-panes*.5)*stride;
     box(day?0x35526c:rand()<.4?0xe9a45b:0x151931,dx,y,.04,stride-.1,1.63,.18,true);
     if(f===0)box(black,dx,y+.1,.153,.04,1.6,.049);
    }
    box(gold,0,y-.55,.48,w,.048,.043);
    if(!day)box(neon,0,y-1.06,.515,w-.02,.024,.02,true);
  }
  if(night){
   const count=hero?6:3;
   for(let j=0;j<count;j++)lamp((j+.5-count/2)*(w-1.12)/count,2.467,1.41)
  }
 }
 for(let side=0;side<4;side++){
   const a=-side*pi/2,l=side%2===0?12:11;
   at(-sin(a)*(side%2===0?11.8:12.8),0,-cos(a)*(side%2===0?11.8:12.8),a,()=>{
     box(arch,0,.052,.63,l*2+.8,.126,2.61);
     const mid=side===0?11:side===1?7:side===2?8.4:9.6,third=l+.75-mid/2;
     at(0,0,0,0,()=>store(side*3,mid));
     for(const s of [-1,1]){
      at(s*(mid+third)*.5,0,0,0,()=>store(side*3+(s+3)/2,third));
      plant(s*(mid*.5+.05),2.04,1.02,day);
      if(!day&&s===1)plant(s*(l-1.89),2.09,1.04,true);
      if(night||day){
       const x=s*(mid*.5-.68);
       cyl(black,x,1.878,2.33,.1,3.75);cyl(black,x,.38,2.33,.227,.76);
       for(const y of [.17,.69,.84,3.03,3.57])cyl(gold,x,y,2.33,.19,.074);
       box(black,x,3.6,2.31,.096,.08,.673);
       box(black,x,3.57,2.33,.38,.14,.63);
       box(cream,x,3.45,2.33,.314,.093,.54,true);
       if(night)halo(x,3.39,2.37,2.19,0xffd69c)
      }
     }
     for(let j=-9;j<=9;j++){
       box(day?0xb29f82:0x323242,j*.986,.058,2.086,.972,.129,.309)
     }
     for(const s of [-1,1]){
       box(black,s*3,.001,2.59,.93,.02,.46);
       for(let j=-6;j<=6;j++)box(0x685652,s*3+j*.067,.022,2.59,.029,.023,.43)
     }
     if(index===2){
       const cable=x=>4.85-1.5*cos(x*.144);
       for(let j=-15;j<=15;j++){
         const x=j*.69,y=cable(x);
         box(black,x,y,2.31,.716,.03,.031,false,0,0,.216*sin(x*.144));
         if(j%5===0)lamp(x,y-.364,2.31,.38)
       }
     }
   })
 }
 for(const [geo,categories] of batches){
   for(const [mode,list] of Object.entries(categories)){
    if(!list.length)continue;
    const material=mode==='unlit'?new T.MeshBasicMaterial():new T.MeshLambertMaterial();
    const group=new T.InstancedMesh(geo,material,list.length);
    for(const [i,[m,c]] of list.entries()){
      group.setMatrixAt(i,m);group.setColorAt(i,new T.Color(c));
    }
    group.name='district '+mode;root.add(group);
   }
 }
 const p=[],u=[],ix=[];
 for(const g of letters){
   const first=p.length/3;
   p.push(...g.attributes.position.array);u.push(...g.attributes.uv.array);
   ix.push(...g.index.array.map(i=>i+first));g.dispose()
 }
 const glyphs=new T.BufferGeometry();
 glyphs.setAttribute('position',new T.Float32BufferAttribute(p,3));glyphs.setAttribute('uv',new T.Float32BufferAttribute(u,2));glyphs.setIndex(ix);
 mesh(glyphs,new T.MeshBasicMaterial({map:atlas.map}),'local lettering');
 // One transparent batch for lantern bloom, light spill and curling steam.
 const hazeGeo=new T.InstancedBufferGeometry();
 hazeGeo.index=quad.index;
 hazeGeo.setAttribute('position',quad.attributes.position);
 const centers=[],tints=[];
 for(const [p,d,c,plume] of motes){
   centers.push(p.x,p.y,p.z,d);tints.push(c.r,c.g,c.b,plume);
 }
 hazeGeo.setAttribute('center',new T.InstancedBufferAttribute(new Float32Array(centers),4));
 hazeGeo.setAttribute('tint',new T.InstancedBufferAttribute(new Float32Array(tints),4));
 hazeGeo.instanceCount=motes.length;
 const haze=mesh(hazeGeo,new T.ShaderMaterial({
   uniforms:floor.uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
     uniform float clock;
     attribute vec4 center,tint;
     varying vec2 xy;
     varying vec4 glow;
     void main(){
       xy=position.xy*2.;
       vec4 p=modelViewMatrix*vec4(center.xyz,1.);
       float w=center.w;
       float a=.49;
       if(tint.w>0.){
         float life=fract(clock*.65+tint.w/6.);
         w*=.36+life*.97;
         p.xy+=vec2(.052*sin(life*8.+clock+tint.w)+life*.086,life*.422);
         a=.21*sin(3.14159*life);
       }
       glow=vec4(tint.rgb,a*smoothstep(.63,2.,-p.z));
       p.xy+=w*position.xy;
       gl_Position=projectionMatrix*p;
     }`,
   fragmentShader:`
     varying vec2 xy;
     varying vec4 glow;
     void main(){
       float a=max(0.,1.-length(xy));
       gl_FragColor=vec4(glow.rgb,glow.a*a*a*a);
       #include <colorspace_fragment>
     }`
 }),'steam & light');
 haze.frustumCulled=false;
 let rain=null;
 if(night){
   const positions=new Float32Array(790*6);
   for(let i=0;i<positions.length;i+=6){
     positions[i]=rand()*19-9.5;positions[i+1]=rand()*8;positions[i+2]=rand()*17-8.5;
     positions[i+3]=positions[i]+.035;positions[i+4]=positions[i+1]+.19;positions[i+5]=positions[i+2]
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(positions,3));
   rain=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xb7c5ee,transparent:true,opacity:.16,depthWrite:false}));root.add(rain)
 }
 let previous=0;
 function update(t,engine,camera){
   floor.uniforms.clock.value=t;
   if(camera)sky.position.copy(camera.position);
   const dt=Math.min(.075,Math.max(0,t-previous));previous=t;
   if(rain){
     const attr=rain.geometry.attributes.position,b=attr.array;
     for(let i=0;i<b.length;i+=6){
       b[i+1]-=dt*(6.5+i%11*.31);b[i]-=dt*.85;
       if(b[i+1]<0){b[i+1]=8;b[i]=rand()*19-9.5}
       b[i+3]=b[i]+.035;b[i+4]=b[i+1]+.19;
     }
     attr.needsUpdate=true
   }
 }
 return {root,update}
}

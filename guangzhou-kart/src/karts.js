// Four Guangzhou racing conversions. All dimensions in metres. The nose points toward -Z.
import * as T from 'three';
import {makeHead} from './heads.js';

const V=(...a)=>new T.Vector3(...a), PI=Math.PI, TAU=PI*2, {sin,cos,abs,sqrt}=Math;
const ID=['nansha','liangguan','jiba','linghun'];
const looks=[
  // main paint, shadow, trim, shirt, cuff, skin, nose badge, business sign, licence
  [0x1667ff,0x081f7f,0x69f2ff,0x1c5be4,0x1044aa,0xe39768,'01','南沙闪送','粤A·NS01'],
  [0x00834b,0x00372d,0xffca51,0x222332,0xfcfbff,0xf5ac86,'02','两罐凉茶','粤A·LG02'],
  [0xed2532,0x8f0a1b,0xffbf42,0xb9bdc7,0x9297a1,0xd88861,'03','鸡霸牛杂','粤A·JB03'],
  [0x943dda,0x472082,0xff80b8,0x211d31,0x181621,0xe89d79,'04','灵魂荔枝','粤A·LH04']
];
const DARK=0x121626,BUMP=0x24283b,STEEL=0xd3d8df,GOLD=0xffc268,WHITE=0xfffaf6;
let sharedMaterial;
// One atlas shared by all four vehicles. Empty UVs sample the white border.
function decals(){
  if (typeof document==='undefined') return null;
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
  const c=canvas.getContext('2d'); c.fillStyle='white';c.fillRect(0,0,1024,1024);
  c.textBaseline='middle';c.textAlign='center';c.lineJoin='round';
  function label(x,y,w,h,bg,fg,label,sz,italic=false){
    c.fillStyle='#'+bg.toString(16).padStart(6,'0');c.fillRect(x,y,w,h);
    c.fillStyle=c.strokeStyle='#'+fg.toString(16).padStart(6,'0');c.lineWidth=4;c.strokeRect(x+6,y+6,w-12,h-12);
    c.font=(italic?'italic ':'')+'900 '+sz+'px "PingFang SC","Noto Sans CJK SC",sans-serif';
    c.fillText(label,x+w/2,y+h*.53,w*.91);
  }
  looks.forEach(([coat,shade,trim,a,b,s,n,name,plate],i)=>{
    const y=16+224*i;
    label(16,y,192,192,shade,WHITE,n,128,true);
    label(224,y,384,136,shade,WHITE,name,76);
    label(624,y,384,104,DARK,0xffdd86,plate,79);
  });
  const t=new T.CanvasTexture(canvas); t.colorSpace=T.SRGBColorSpace;t.anisotropy=1; // Stable for constant atlas coordinates on WebKit.
  return t;
}
function material(){
  if(sharedMaterial) return sharedMaterial;
  const m=new T.MeshPhongMaterial({vertexColors:true,specular:0xa0a3ae,shininess:48,map:decals()});
  // Paint, polished cookware and lamps share a material. Simulated reflected horizon
  // keeps the curved chrome legible without additional cube cameras on mobile.
  m.onBeforeCompile=s=>{
    s.vertexShader='attribute float finish; varying float kF;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nkF=finish;');
    s.fragmentShader='varying float kF;\n'+s.fragmentShader.replace('#include <envmap_fragment>',`
      float f=max(0.,kF);
      vec3 v=normalize(vViewPosition);
      vec3 ray=reflect(-v,normal);
      float rim=pow(1.-clamp(dot(v,normal),0.,1.),3.);
      float horizon=ray.y+0.086+0.06*ray.x;
      float sky=smoothstep(-.04,.08,horizon);
      vec3 panorama=mix(vec3(.11,.072,.092),vec3(.67,.81,1.),sky);
      panorama+=vec3(1.,.89,.75)*pow(max(0.,1.-abs(horizon-.15)),22.);
      panorama+=vec3(.6,.26,.09)*pow(max(0.,1.-abs(horizon+.25)),15.);
      vec3 base=reflectedLight.indirectDiffuse+reflectedLight.directDiffuse;
      base=base*(1.-.68*f*f)+panorama*diffuseColor.rgb*(.35*f+.55*f*f);
      outgoingLight=base+reflectedLight.directSpecular*(.025+.95*f)+vec3(.76,.9,1.)*rim*(.04+.36*f);
      if(kF<0.) outgoingLight=diffuseColor.rgb*(-kF);
    `);
  };
  return sharedMaterial=m;
}

const templates=new Map();
function geo(key,f){let g=templates.get(key);if(!g)templates.set(key,g=f());return g}
const color=new T.Color(),tmp=new T.Vector3(),rot=new T.Quaternion(),mat=new T.Matrix4(),nmat=new T.Matrix3();
// Build one indexed buffer per rigid part. No child mesh per bolt, fruit or finger.
class Batch{
  constructor(low,i){Object.assign(this,{low,i,p:[],n:[],c:[],f:[],uv:[],idx:[]})}
  point(x,y,z,nx,ny,nz,h,f,u=.5,v=.04){
    this.p.push(x,y,z);this.n.push(nx,ny,nz);color.setHex(h);
    this.c.push(color.r,color.g,color.b);this.f.push(f);this.uv.push(u,v);
  }
  add(g,p,scale,h,f=0,r){
    const q=r?.isQuaternion?r:rot.setFromEuler(new T.Euler(...(r||[])));
    mat.compose(V(...p),q,V(...scale));nmat.getNormalMatrix(mat);
    const base=this.p.length/3,{position:a,normal:b}=g.attributes;
    for(let k=0;k<a.count;k++){
      tmp.fromBufferAttribute(a,k).applyMatrix4(mat);
      const {x,y,z}=tmp;tmp.fromBufferAttribute(b,k).applyMatrix3(nmat).normalize();
      this.point(x,y,z,tmp.x,tmp.y,tmp.z,h,f);
    }
    if(g.index)for(const k of g.index.array)this.idx.push(base+k);
    else for(let k=0;k<a.count;k++)this.idx.push(base+k);
  }
  ball(p,xyz,h,f=0,r=null,n=this.low?7:12){
    this.add(geo('b'+n,()=>new T.SphereGeometry(1,n,Math.max(4,n>>1))),p,xyz,h,f,r)
  }
  box(p,xyz,h,f=0,r){ this.add(geo('cube',()=>new T.BoxGeometry()),p,xyz,h,f,r) }
  rod(a,b,rad,h,f=0,end=rad,n=this.low?6:10){
    if(this.low&&this.racer)n=Math.min(n,11);
    const dir=V(...b).sub(V(...a)),len=dir.length(),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize());
    const ratio=+(end/rad).toFixed(3);
    this.add(geo('r'+n+'-'+ratio,()=>new T.CylinderGeometry(ratio,1,1,n)),a.map((v,i)=>(v+b[i])*.5),[rad,len,rad],h,f,q)
  }
  ring(p,R,t,h,f=0,r,n=this.low?12:20,s=this.low?4:6){
    if(this.low&&this.racer)n=Math.min(n,12);
    const k=+(t/R).toFixed(3);
    this.add(geo('o'+n+'-'+s+'-'+k,()=>new T.TorusGeometry(1,k,s,n)),p,[R,R,R],h,f,r);
  }
  // Rounded, tapered section loft. A section is [longitudinal, halfWidth,
  // halfHeight, centreHeight, lateralOffset]. For a vertical loft, inverted Z is height.
  hull(sections,h,f=.48,pow=.42,vertical=false,n=this.low?8:16){
    const P=this.p,N=this.n,base=P.length/3;
    const signed=x=>Math.sign(x)*Math.pow(abs(x)<1e-6?0:abs(x),pow);
    for(const [z,w,r,y=0,x=0] of sections)for(let k=0;k<n;k++){
      const a=k*TAU/n,xx=x+w*signed(cos(a)),yy=y+r*signed(sin(a));
      this.point(xx,vertical?z:yy,vertical?-yy:z,0,0,0,h,f);
    }
    const at=(j,k)=>base+Math.max(0,Math.min(sections.length-1,j))*n+(k+n)%n;
    const span=(a,b)=>V().fromArray(P,3*a).sub(tmp.fromArray(P,3*b));
    for(let j=0;j<sections.length;j++)for(let k=0;k<n;k++){
      const i=at(j,k),t=span(at(j,k+1),at(j,k-1)).normalize(),l=span(at(j+1,k),at(j-1,k)).normalize();
      const v=t.cross(l).normalize();v.toArray(N,3*i);
      if(j>0){const a=at(j-1,k),b=at(j-1,k+1),c=at(j,k+1);this.idx.push(a,b,i,i,b,c)}
    }
    for(const j of [0,sections.length-1]){
      const a=this.p.length/3;
      for(let k=0;k<n;k++){
        const i=at(j,k)*3,d=j?1:-1;
        this.point(P[i],P[i+1],P[i+2],0,vertical?d:0,vertical?0:d,h,f)
      }
      for(let k=1;k<n-1;k++)this.idx.push(a,a+k+(j?0:1),a+k+(j?1:0));
    }
  }
  soft([x,y,z],[w,a,b],h,f=.45,d=.022){
    d=Math.min(d,a*.35,w*.35,b*.35);
    this.hull([[z-b/2,w/2-d,a/2-d,y,x],[z-b/2+d,w/2,a/2,y,x],[z+b/2-d,w/2,a/2,y,x],[z+b/2,w/2-d,a/2-d,y,x]],h,f,.39)
  }
  // Front face normal = right × up, dimensions are in world units.
  tag(k,p,r,u){
    if(!material().map)return;
    const uv=[[16,192,192],[224,384,136],[624,384,104]][k],N=V(...r).cross(V(...u)).normalize(),j=this.p.length/3;
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
      const point=V(...p).addScaledVector(V(...r),a-.5).addScaledVector(V(...u),b-.5);
      this.point(...point,...N,0xffffff,.19,(uv[0]+4+a*(uv[1]-8))/1024,1-(20+224*this.i+(1-b)*(uv[2]-8))/1024)
    }
    this.idx.push(j,j+1,j+2,j,j+2,j+3)
  }
  build(name){
    const g=new T.BufferGeometry();for(const [key,arr,n] of [['position',this.p,3],['normal',this.n,3],['color',this.c,3],['finish',this.f,1],['uv',this.uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(arr,n));
    g.setIndex(this.idx);g.computeBoundingSphere();const m=new T.Mesh(g,material());m.name=name;return m;
  }
}

function chassis(b){
  const [coat,shade,trim]=looks[b.i];
  // Full-length perimeter crash bar, tub, composite side fairings.
  b.hull([[-1.25,.39,.044,.181],[-1.2,.56,.061,.174],[-1.04,.60,.072,.174],[-.84,.45,.07,.169],[-.43,.48,.068,.177],[-.32,.698,.071,.173],[.33,.694,.072,.175],[.51,.534,.081,.185],[1,.538,.09,.2],[1.17,.469,.065,.19]],BUMP,.22);
  b.hull([[-1.195,.388,.061,.266],[-1.10,.515,.084,.279],[-.92,.49,.134,.309],[-.69,.4,.173,.364],[-.57,.397,.173,.37],[-.51,.392,.146,.351],[-.465,.375,.062,.28],[.28,.444,.055,.28],[.58,.529,.159,.347],[1.093,.546,.177,.375],[1.186,.484,.14,.364]],coat,.55);
  b.hull([[-1.2,.14,.038,.298],[-.93,.175,.105,.379],[-.69,.238,.149,.445],[-.57,.228,.111,.473],[-.52,.212,.083,.461]],shade,.5);
  b.tag(0,[0,.549,-.811],[-.194,0,0],[0,.10,.215]);
  b.soft([0,.422,1.173],[1.025,.197,.064],shade,.44);
  b.soft([0,.337,1.205],[.452,.142,.045],DARK,.4,.012);
  b.tag(2,[0,.337,1.23],[.413,0,0],[0,.108,0]);
  b.soft([0,.268,-1.194],[.53,.117,.054],DARK,.22,.014);
  b.tag(1,[0,.275,-1.223],[-.372,0,0],[0,.10,0]);
  b.soft([0,.544,.757],[1.084,.106,.799],coat,.5,.016);
  b.soft([0,.606,.801],[1.02,.035,.682],shade,.27,.009);
  b.soft([0,.454,.064],[.665,.218,.682],DARK,.05,.052);
  b.hull([[.32,.298,.105,-.196],[.507,.373,.116,-.233],[.921,.361,.094,-.325],[1.046,.278,.061,-.35],[1.069,.221,.036,-.35]],shade,.28,.61,true);
  for(const s of [-1,1]){
    b.hull([[-.442,.08,.061,.242,.445*s],[-.312,.148,.107,.297,.522*s],[.114,.148,.133,.331,.545*s],[.36,.154,.179,.38,.528*s],[.456,.104,.133,.34,.46*s]],coat,.6);
    b.box([.687*s,.304,-.011],[.022,.057,.652],trim,.36,[.12,0,0]);
    b.tag(1,[.696*s,.37,.043],[0,.039*s,-.373*s],[0,.104,.01]);
    b.rod([.352*s,.281,-.823],[.625*s,.24,-.78],.056,STEEL,.96);
    b.rod([.45*s,.267,.8],[.638*s,.273,.824],.066,STEEL,.96);
    b.soft([.401*s,.463,1.187],[.307,.14,.07],BUMP,.3,.025);
    b.soft([.401*s,.463,1.223],[.272,.102,.036],0xff2a13,-1.7,.016);
    b.soft([.401*s,.473,1.243],[.206,.036,.015],0xffb27a,-1.6,.006);
    b.rod([.365*s,.29,1.114],[.365*s,.29,1.241],.091,STEEL,.94,.093,16);
    b.ring([.365*s,.29,1.247],.079,.014,GOLD,1);
    b.rod([.365*s,.29,1.24],[.365*s,.29,1.249],.072,DARK,.15,.072,14);
    b.rod([.365*s,.29,1.247],[.365*s,.29,1.25],.044,0xff610d,-1.5);
    b.hull([[-1.18,.06,.043,.304,.393*s],[-1.027,.107,.088,.359,.405*s],[-.812,.086,.098,.41,.375*s],[-.741,.063,.058,.419,.366*s]],coat,.57);
    b.ball([.398*s,.385,-1.096],[.098,.033,.132],DARK,.46,[-.584,.13*s,0]);
    if(!b.low)b.ball([.398*s,.394,-1.1],[.092,.028,.115],b.i===1?GOLD:STEEL,.92,[-.584,.13*s,0]);
    b.ball([.398*s,.401,-1.104],[.077,.028,.097],0xfff3c9,-1.27,[-.584,.13*s,0]);
    b.rod([.198*s,.343,-1.167],[.271*s,.512,-.82],.013,trim,.42);
    b.soft([s*.313,.544,1.157],[.334,.043,.041],trim,.58,.012);
    b.rod([.417*s,.255,-1.185],[.418*s,.27,-1.207],.019,0xff981a,-1.47);
    if(!b.low){
      // Side cooling gills and rear deck satin strips.
      for(let n=0;n<3;n++)b.box([s*.666,.430+n*.016,.10+n*.048],[.031,.055,.019],shade,.3,[.39,.022,.37*s]);
      b.rod([.261*s,.271,1.204],[.268*s,.245,1.234],.014,STEEL,1);
    }
    b.rod([.474*s,.61,.499],[.472*s,.712,.499],.022,STEEL,.93);
    b.rod([.474*s,.61,1.094],[.472*s,.712,1.094],.022,STEEL,.93);
    b.rod([.472*s,.713,.48],[.472*s,.713,1.116],.023,STEEL,.93);
    // Cargo-specific rails, fairings and tie-downs differentiate the silhouettes.
    if(b.i===1){
      // Tea trolley, lacquered brass handles up either side of the kettles.
      b.rod([.466*s,.71,.566],[.51*s,.922,.702],.022,GOLD,.96);
      b.rod([.51*s,.922,.702],[.504*s,.924,.911],.027,GOLD,.96);
      b.rod([.504*s,.924,.911],[.466*s,.71,1.043],.022,GOLD,.96);
      b.rod([.478*s,.696,.551],[.48*s,.697,.996],.017,GOLD,.83);
      b.rod([.219*s,.264,-1.211],[.427*s,.286,-1.185],.016,GOLD,.96);
    }else if(b.i===2){
      // Hotpot cart, mirrored grip and enamel side guard.
      b.rod([.466*s,.687,.509],[.491*s,.912,.531],.027,STEEL,.95);
      b.rod([.491*s,.912,.531],[.49*s,.913,.741],.025,STEEL,.96);
      b.rod([.49*s,.913,.741],[.456*s,.693,.825],.023,STEEL,.94);
      b.box([.473*s,.736,.789],[.033,.087,.482],coat,.37);
      if(!b.low)for(let k=0;k<4;k++)b.box([.492*s,.74,.599+k*.119],[.009,.078,.053],WHITE,.33,[.244,0,0]);
    }else if(b.i===3){
      // Produce stand, purple grab bars and coral top trim.
      b.rod([.468*s,.705,.518],[.465*s,.816,.587],.026,coat,.58);
      b.rod([.465*s,.816,.587],[.47*s,.817,1.012],.026,coat,.58);
      b.rod([.47*s,.817,1.012],[.468*s,.705,1.092],.026,coat,.58);
      b.rod([.47*s,.771,.549],[.472*s,.772,1.041],.013,trim,.56);
    }else{
      // Reflectors, leg baffles and a small pair of scooter mirrors.
      b.rod([.338*s,.498,-.544],[.502*s,.761,-.553],.018,shade,.27);
      b.ball([.52*s,.784,-.547],[.092,.059,.039],coat,.58);
      if(!b.low)b.ball([.52*s,.784,-.524],[.08,.047,.019],STEEL,.96);
    }
    // Seated leg, dark trousers, branded shoe, contrasting sole.
    b.rod([.14*s,.482,.032],[.221*s,.648,-.306],.116,DARK,0,.103);
    b.ball([.22*s,.634,-.306],[.108,.1,.105],DARK);
    b.rod([.222*s,.629,-.315],[.211*s,.37,-.498],.106,BUMP,.01,.077);
    if(!b.low)b.ball([.22*s,.376,-.54],[.091,.089,.147],shade,.08,[-.68,0,0]);
    if(!b.low)b.ball([.22*s,.337,-.545],[.09,.043,.148],WHITE,.03,[-.68,0,0]);
  }
  b.rod([0,.395,-.675],[0,.914,-.479],.05,BUMP,.55);
  // Switch panel and a pair of analog gauges in the instrument cowl.
  b.soft([0,.683,-.533],[.397,.193,.146],shade,.38);
  if(b.low)return;
  b.soft([0,.712,-.463],[.359,.129,.032],DARK,.18,.014);
  for(const sign of [-1,1]){
    const x=.111*sign;
    b.ring([x,.715,-.437],.05,.006,STEEL,.9);
    b.rod([x,.715,-.451],[x,.715,-.436],.046,BUMP,.01);
    b.box([x+.007,.726,-.434],[.007,.04,.006],0xff7337,-1.3,[0,0,-.41]);
  }
  for(let j=-2;j<=2;j++)b.box([.026*j,.675,-.443],[.018,.011,.024],j<1?0x45cfeb:0xff8514,-1.22);
  for(let k=-3;k<=3;k++)b.box([k*.077,.156,1.109],[.018,.065,.128],BUMP,.31);
}

function wheels(b,rear,side){
  const w=rear?.3:.26,r=rear?.277:.249;
  for(const s of (rear?[-1,1]:[side])){
    const x=rear?.714*s:0,N=b.low?12:22;
    // Rounded low-profile racing slick, grooved tread, drilled rim and five spokes.
    const sect=(b.low?[
      [-.5,.64],[-.49,.84],[-.37,1],[.37,1],[.49,.84],[.5,.64]
    ]:[
      [-.49,.62],[-.5,.81],[-.48,.9],[-.43,.971],[-.34,.99],[-.26,.999],[-.235,.974],[-.21,.999],[.21,.999],[.235,.974],[.26,.999],[.34,.99],[.43,.971],[.48,.9],[.5,.81],[.49,.62]
    ]);
    const start=b.p.length/3;
    for(let a=0;a<sect.length;a++){
      const [dx,R]=sect[a];
      const angle=!b.low&&a>=4&&a<=11||b.low&&a>=2&&a<=3?0:Math.sign(dx)*Math.min(1.57,Math.max(0,(abs(dx)-.34)*8.75));
      for(let j=0;j<N;j++){
        const q=j*TAU/N;
        b.point(x+w*dx,r*R*cos(q),r*R*sin(q),sin(angle),cos(angle)*cos(q),cos(angle)*sin(q),a===6||a===9?0x10101b:0x282938,.108);
        if(a){const i=start+a*N+j,k=start+a*N+(j+1)%N;b.idx.push(i-N,k-N,i,k-N,k,i)}
      }
    }
    const face=x+s*w/2;
    b.rod([x-w*.433,0,0],[x+w*.433,0,0],r*.702,BUMP,.28,r*.702,N);
    if(!b.low)b.ring([face,0,0],r*.807,.004,0x6d6778,.15,[0,PI/2,0],N,4);
    b.ring([face,0,0],r*.628,.014,STEEL,.99,[0,PI/2,0],N);
    if(!b.low)b.ring([face-.012*s,0,0],r*.57,.012,looks[b.i][2],.64,[0,PI/2,0],N);
    for(let a=0;a<5;a++){
      const t=a*TAU/5;
      b.box([face-.009*s,.323*r*cos(t),.323*r*sin(t)],[.029,.61*r,.036],STEEL,.97,[t+.27,0,0]);
    }
    b.rod([face-.041*s,0,0],[face+.019*s,0,0],r*.248,looks[b.i][0],.63,.052,8);
    b.rod([face+.018*s,0,0],[face+.032*s,0,0],.034,GOLD,1,.029,6);
  }
}
function load(b){
  const i=b.i,[coat,shade,trim]=looks[i];
  if(i===0){
    b.soft([0,.832,.804],[.862,.434,.56],shade,.11,.055);
    b.soft([0,.839,.808],[.824,.416,.571],coat,.24,.038);
    b.soft([0,.994,.819],[.898,.157,.589],coat,.28,.042);
    b.soft([0,.985,1.113],[.831,.07,.023],0xf5eddb,.55,.011);
    for(const s of [-1,1]){
      b.box([s*.292,.788,1.1],[.065,.323,.024],DARK,.09);
      b.box([s*.292,.816,1.12],[.081,.066,.018],GOLD,.99);
      b.box([s*.292,.821,1.132],[.053,.033,.01],BUMP,.25);
      b.box([s*.292,1.072,.811],[.066,.018,.42],DARK,.13);
      b.box([s*.292,.685,1.114],[.053,.041,.022],0x606174,.39);
      b.soft([s*.362,.705,1.089],[.072,.039,.021],0xff3725,-1.1,.007);
      b.box([s*.448,.99,.814],[.018,.067,.431],WHITE,.37);
    }
    b.box([0,1.073,.818],[.24,.032,.044],DARK,.1);
    b.tag(1,[0,.821,1.107],[.473,0,0],[0,.168,0]);
  }else if(i===3){
    b.rod([0,.632,.785],[0,.864,.785],.322,0x96511e,.03,.394,18);
    if(!b.low)for(let q=0;q<24;q++){
      const a=q*TAU/24;
      b.rod([cos(a)*.338,.65,.785+sin(a)*.338],[cos(a)*.4,.851,.785+sin(a)*.4],.009,0xf7b44a,.04,.011,4);
    }
    for(let j=0;j<=4;j++)b.ring([0,.657+j*.05,.785],.339+j*.015,.017,j%2?0xf59331:0xffbe55,.02,[PI/2,0,0],18);
    const fruitCount=b.low?15:23;
    for(let j=0;j<fruitCount;j++){
      const f=j/fruitCount,r=.323*sqrt(f),a=j*2.4;
      b.ball([cos(a)*r,1.077-.184*f,.785+r*sin(a)],[.091,.098,.092],[0xea2440,0xbc1226,0xff472e][j%3],.18,null,b.low?6:9);
    }
    for(const s of [-1,1]){
      b.ball([s*.114,1.143,.803],[.15,.029,.056],0x65aa2b,.15,[0,.12,.4*s]);
      if(!b.low){
        b.rod([0,1.1,.789],[s*.192,1.182,.794],.007,0x56801f,.057,.003,5);
        b.ball([s*.19,1.029,.598],[.072,.015,.092],0xb7d13e,.095,[-.5,0,.18*s]);
      }
    }
    b.rod([0,1.089,.803],[.047,1.208,.8],.016,0x765216,.021,.01);
    b.tag(1,[0,.774,1.192],[.385,0,0],[0,.12,.03]);
  }else{
    const two=i===1,R=two?.198:.298;
    for(const sign of (two?[-1,1]:[0])){
      const x=sign*.222,y=two?1.033:.946,z=.802;
      b.rod([x,.627,z],[x,y,z],R*.90,two?0xd9ac70:STEEL,.96,R,18);
      for(const level of [.651,y-.031,y+.019])b.ring([x,level,z],level===.651?R*.92:R*1.026,.014,two?GOLD:WHITE,.94,[PI/2,0,0],20);
      b.ball([x,y,z],[R*1.046,R*.374,R*1.046],0xaab8cb,.95,null,b.low?10:18);
      b.ring([x,y+R*.374+.02,z],.037,.01,DARK,.35,[0,0,0],12);
      b.box([x,y+R*.334,z],[.094,.026,.054],GOLD,.96);
      b.ring([x,y+.018,z],R*.945,.006,DARK,.15,[PI/2,0,0],20,4);
      if(two)b.ring([x,.915,z],R*.986,.009,GOLD,.84,[PI/2,0,0],18,4);
      if(!two){
        for(const s of [-1,1]){
          b.ring([x+s*.302,.872,z],.079,.018,STEEL,1,[PI/2,0,0]);
          b.rod([s*.39,.622,1.019],[s*.39,.883,1.019],.049,s===1?0xfb4111:0xffb516,.14,.049);
          b.rod([s*.39,.883,1.019],[s*.39,.961,1.019],.036,WHITE,.22,.009);
        }
      }
    }
    b.soft([0,.708,1.09],[.793,.052,.066],STEEL,.96);
    b.soft([0,.744,1.119],[.437,.157,.029],shade,.29);
    b.tag(1,[0,.744,1.139],[.417,0,0],[0,.136,0]);
  }
}

function torso(b){
  const [paint,shade,trim,shirt,cuff,skin]=looks[b.i],suit=b.i===1;
  b.hull([[.415,.231,.175,.004],[.617,.256,.185,-.002],[.695,.26,.175,.003],[.76,.257,.194,.014],[.863,.292,.206,.019],[.968,.344,.219,.014],[1.021,.355,.209,0],[1.088,.333,.185,-.005],[1.143,.233,.159,-.005],[1.161,.147,.136,-.006]],shirt,.014,.86,true,18);
  b.rod([0,1.078,0],[0,1.358,0],.146,skin,.005,.143,14);
  b.rod([0,1.124,0],[0,1.162,0],.174,cuff,.005,.164,18);
  b.ring([0,1.164,0],.157,.014,suit?WHITE:shirt,.01,[PI/2,0,0]);
  if(suit){
    b.hull([[.844,.009,.012,.225],[.94,.063,.02,.217],[1.041,.105,.017,.192],[1.093,.109,.025,.175],[1.154,.087,.019,.134]],WHITE,.04,.68,true);
    for(const s of [-1,1]){
      b.box([.098*s,.972,-.216],[.051,.291,.028],0x39394a,.074,[.205,0,-s*.469]);
      b.box([.13*s,1.083,-.184],[.094,.093,.041],0x39394a,.06,[.195,0,s*.486]);
      b.box([.067*s,1.087,-.2],[.061,.082,.018],0xe7e7f0,.02,[.215,0,s*.409]);
      b.ball([0,.846,-.231],[.016,.016,.008],0x9f7845,.81,null,8);
    }
    b.rod([.166,1.002,-.199],[.234,1.013,-.177],.009,WHITE,.09,.01,5);
  }else{
    b.ring([0,1.139,0],.169,.009,shirt,.024,[PI/2,0,0]);
    b.box([.161,.997,-.184],[.086,.019,.015],cuff,.025,[0,-.26,0]);
    b.box([.16,1.007,-.191],[.068,.01,.012],0xf9f3da,.019,[0,-.26,0]);
  }
}

function steering(b){
  b.ring([0,0,0],.266,.032,DARK,.13,null,28);
  for(const a of [-.19,PI+.19,1.5*PI])b.box([.149*cos(a),.149*sin(a),0],[.211,.044,.026],STEEL,.71,[0,0,a]);
  b.box([0,.265,0],[.041,.062,.066],looks[b.i][2],.18);
  b.rod([0,0,-.115],[0,0,.037],.041,BUMP,.35,.077);
  b.rod([0,0,.035],[0,0,.045],.052,looks[b.i][0],.51,.049);
  if(!b.low){
    b.ring([0,0,.047],.038,.0065,STEEL,.95);
    for(const s of [-1,1])b.box([s*.127,-.023,.017],[.045,.018,.016],looks[b.i][2],.55,[0,0,-s*.17]);
  }
}
function arm(b,s,upper){
  const [paint,shade,trim,shirt,cuff,skin]=looks[b.i],suit=b.i===1;
  if(upper){
    b.hull([[-.109,.052,.057],[-.091,.089,.094],[-.045,.121,.129],[.027,.13,.129],[.146,.111,.108],[.168,.12,.108],[.194,.116,.117],[.213,.115,.114],[.225,.108,.104],[.227,.102,.099]],shirt,.015,1,true,12);
    b.rod([0,.11,0],[0,.319,0],.106,suit?shirt:skin,0,.083);
    if(!suit)b.rod([0,.193,0],[0,.219,0],.122,cuff,.01,.12);
    b.ball([0,.308,0],[.088,.088,.088],suit?shirt:skin);
  }else{
    b.hull([[0,.084,.084],[.055,.094,.088],[.131,.087,.084],[.237,.066,.066],[.281,.064,.062],[.317,.069,.057]],suit?shirt:skin,.012,1,true,10);
    if(suit)b.rod([0,.277,0],[0,.31,0],.069,WHITE,.014,.072);
  }
}
// Local palm faces inward. Finger joints curl round the steering wheel rim.
// Keep a separate wrist pivot as the hand can release the rim during a gesture.
function grip(b,s){
  const skin=looks[b.i][5],warm=new T.Color(skin).multiplyScalar(.835).getHex();
  b.ball([.027*s,0,.051],[.068,.084,.054],skin,.015);
  b.ball([.051*s,0,.007],[.052,.081,.061],skin,.018);
  if(!b.low){
    for(let k=0;k<4;k++){
      const depth=k===3?.82:1, y=.057-k*.038;
      b.ball([.029*s,y,-.037],[.067*depth,.023,.031],skin,.011,[0,-.099*s,0],9);
      b.ball([-.021*s,y,-.025],[.027,.021,.036],warm,.013,[0,-.64*s,0],9);
      b.ball([.063*s,y,-.017],[.031,.023,.038],skin,.023,[0,.16*s,0],8);
    }
  }else b.ball([.017*s,0,-.034],[.07,.081,.033],skin,.012);
  b.ball([-.026*s,.031,.045],[.031,.07,.032],skin,.018,[.358,0,.536*s]);
  b.ball([-.047*s,.05,.018],[.021,.035,.032],skin,.017,[1.14,0,.52*s]);
}

// A rigid vertex belongs to exactly one part. A small matrix palette animates
// all mechanical parts and driver limbs in a single draw, also on mobile WebGL2.
function rig(root,b){
  const parts=[],indices=[],poses=[];
  function add(name,draw,parent,...args){
    const anchor=new T.Group();anchor.name=name;parent.add(anchor);
    draw(b,...args);
    const n=b.p.length/3;while(indices.length<n)indices.push(parts.length);
    parts.push(anchor);poses.push(new T.Matrix4());return anchor;
  }
  function bake(){
    const mesh=b.build('kart shell and costume');
    const g=mesh.geometry;
    g.setAttribute('rigid',new T.Uint8BufferAttribute(indices,1));
    g.boundingBox=new T.Box3(V(-.91,0,-1.31),V(.91,1.79,1.32));
    g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere());
    const m=mesh.material=material().clone();
    m.customProgramCacheKey=()=>"rigid-body-"+poses.length;
    m.onBeforeCompile=s=>{
      material().onBeforeCompile(s);
      s.uniforms.poseTable={value:poses};
      s.vertexShader='attribute float rigid;uniform mat4 poseTable['+poses.length+'];\n'+s.vertexShader
        .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
          mat4 rigidPose=poseTable[int(rigid)];
          objectNormal.y/=max(.0001,dot(rigidPose[1].xyz,rigidPose[1].xyz));
          objectNormal=mat3(rigidPose)*objectNormal;`)
        .replace('#include <begin_vertex>',`#include <begin_vertex>
          transformed=(rigidPose*vec4(transformed,1.)).xyz;`);
    };
    root.add(mesh);
    return ()=>{
      for(let k=0;k<parts.length;k++){
        const a=parts[k];a.updateMatrix();
        if(a.parent===root)poses[k].copy(a.matrix);
        else poses[k].multiplyMatrices(a.parent.matrix,a.matrix);
      }
    }
  }
  return {add,bake};
}
export function makeKart(id,low=false,raceLOD=false){
  const i=ID.indexOf(id),kart=new T.Group(),R=new T.Group();kart.name='kart-'+id;kart.add(R);
  const batch=new Batch(low,i);batch.racer=true;
  const {add,bake}=rig(kart,batch);
  add('chassis',chassis,R);
  const cargo=add('cargo',load,R),body=add('driver',torso,R),wheel=add('steering wheel',steering,R);
  const hero=makeHead(id,low),racer=raceLOD&&!low?makeHead(id,true):hero;
  for(const h of new Set([hero,racer])){
    body.add(h);h.position.set(0,1.508,-.009);h.rotation.y=PI;h.scale.set(1.106,1.02,1);
  }
  const back=add('rear wheels',wheels,kart,true);back.position.set(0,.277,.811);
  const front=[],arms=[];
  for(const s of [-1,1]){
    const pivot=new T.Group();pivot.position.set(.695*s,.249,-.787);kart.add(pivot);
    front.push([pivot,add('front wheel',wheels,pivot,false,s)]);
    arms.push([s,add('sleeve',arm,R,s,true),add('forearm',arm,R,s,false),add('grip',grip,R,s)]);
  }
  const updateRig=bake(),axis=V(0,1,0),cross=V(0,0,1);
  wheel.position.set(0,.941,-.458);
  let last,spin=0;
  const A=V(),B=V(),elbow=V(),dir=V(),bend=V();
  function aim(m,a,b,l){
    m.position.copy(a);dir.subVectors(b,a);m.scale.y=dir.length()/l;m.quaternion.setFromUnitVectors(axis,dir.normalize());
  }
  function tick(t,{speed=0,steer=0,drift=false,boost=false,mode='idle'}={}){
    const idle=mode==='idle',win=mode==='win',lose=mode==='lose',drive=mode==='drive';
    const turn=steer*(drift?1.24:1),lean=turn*.142;
    spin+=(last==null?0:Math.max(0,Math.min(.08,t-last)))*speed;last=t;
    back.rotation.x=-spin/.277;
    for(const [p,m] of front){p.rotation.y=-turn*.345;p.updateMatrix();m.rotation.x=-spin/.249}
    R.rotation.z=lean*.23; R.position.y=.003*sin(t*(11+speed));R.updateMatrix();
    cargo.position.y=abs(sin(t*(8+speed*.3)))*(drive?.022:.005);
    cargo.rotation.z=lean*.335+sin(t*4)*.007;
    const clock=t*1.064+i*.42, pose=idle?Math.pow(Math.max(0,cos(clock-2.71)),3):0;
    body.rotation.z=-lean+(idle?.022*sin(t*1.67):0);
    body.rotation.x=lose?-.238:boost?-.153:idle?-.043+.015*cos(t*1.77):-.102;
    body.position.y=.007*sin(t*3)+(win?.033*abs(sin(t*5)):0);
    const glance=idle?.221*sin(t*1.43+i*.523):win?.22*sin(t*3.8):-turn*.293;
    const nod=(lose?-.267:idle?0:.05)+.027*sin(t*2.5)-(i===3?.091:0)*pose;
    const head=drive?racer:hero;kart.userData.head=head;
    hero.visible=hero===head;racer.visible=racer===head;
    head.rotation.set(nod,PI+glance,-.38*lean,'YXZ');
    head.userData.pose?.(t,mode);
    wheel.rotation.set(-.723,0,-turn*.997,'XYZ');wheel.updateMatrix();body.updateMatrix();
    for(const [s,up,fore,palm] of arms){
      A.set(s*.307,1.019,-.009).applyMatrix4(body.matrix);
      palm.position.set(s*.249,.094,0).applyMatrix4(wheel.matrix);
      palm.quaternion.copy(wheel.quaternion).multiply(rot.setFromAxisAngle(cross,.363*s));
      if(win&&(s===1||i===2)){
        // Two raised hands for the hotpot driver, salute and fist pumps for the others.
        palm.position.set(s*(.47+.088*cos(t*8)),1.594+.086*sin(t*8+i),-.181);
        palm.rotation.set(-.256,0,s*.294);
      }else if(pose&&s===1&&i!==3){
        // Nansha picks a seed, the tea vendor adjusts his cuff, Jiba fixes his glasses.
        const to=i===0?[.126,1.34,-.434]:i===1?[-.13,1.096,-.271]:[.269,1.5,-.287];
        palm.position.lerp(B.set(...to),pose);
        palm.quaternion.slerp(rot.setFromAxisAngle(cross,i===1?1.02:-.79),pose);
      }
      B.set(.024*s,.002,.079).applyQuaternion(palm.quaternion).add(palm.position);
      dir.subVectors(B,A);const d=dir.length();dir.normalize();
      bend.set(s*.438,-1,.085);bend.addScaledVector(dir,-bend.dot(dir)).normalize();
      elbow.copy(A).lerp(B,.49).addScaledVector(bend,sqrt(Math.max(.00001,.32**2-d*d*.25)));
      aim(up,A,elbow,.308);aim(fore,elbow,B,.31)
    }
    updateRig()
  }
  kart.userData.tick=tick;tick(0,{});return kart;
}

// Reuse the same clothing, palette and indexed geometry builder in the dining scene.
export {Batch,ID,looks,torso,arm,grip,rig};

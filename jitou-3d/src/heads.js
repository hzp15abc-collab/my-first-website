// Portrait landmark registration and sculpted heads for the Guangzhou cast.
// Each row records the left/right pupil, nose, lips and chin in the original
// 640x361 player portrait, followed by widths, skin, hair and spectacle color.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const cast={
  jiba:        [[410,127,467,109,451,150,463,178,472,207],1,0xe68c59,0x151225,0x372533],
  linghun:     [[453,115,498,106,480,132,479,155,480,182],1.09,0xe79265,0x18111c,0x160f21],
  nansha:      [[392,116,436,102,416,134,428,160,441,195],.97,0xe99162,0x101425,0x151829],
  liangguan:   [[395,114,435,101,419,135,431,152,438,180],.99,0xf09e73,0x181523,0],
  kun:         [[439,113,480,110,461,144,464,162,464,189],.94,0xffb48d,0x46333b,0],
  maoshen:     [[395,91,436,96,407,122,409,148,414,182],1.03,0xe99d6f,0x17131c,0xa2785b],
  chaoluoming: [[402,126,447,120,426,148,431,168,432,195],1.08,0xe28a58,0xed9d32,0],
  baolong:     [[413,106,449,100,435,125,437,146,433,175],1.02,0xe59968,0x21191b,0]
};
const PI=Math.PI,TAU=PI*2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const lerp=(a,b,t)=>a+(b-a)*t;
const gaussian=(x,y,w,h)=>Math.exp(-((x*x)/(w*w)+(y*y)/(h*h)));
// Chin, lower jaw, cheekbone, brow, cranium. Values in milliscene units.
const profile=[
 [-155,4,4,65],[-151,26,23,54],[-142,48,43,38],[-128,67,64,26],
 [-108,81,87,16],[-90,88,100,8],[-68,94,108,2],[-46,101,115,-2],
 [-32,103,119,-5],[-14,104,120,-8],[3,105,124,-8],[24,106,123,-8],
 [48,105,120,-7],[70,100,114,-8],[91,90,104,-10],[110,74,88,-12],
 [125,50,62,-15],[135,25,34,-16],[139,2,2,-17]
];
function interpolate(table,y) {
  let i=0;
  while(i<table.length-2 && table[i+1][0]<y)i++;
  let a=table[i],b=table[i+1],w=clamp((y-a[0])/(b[0]-a[0]));
  return a.map((n,j)=>lerp(n,b[j],w));
}
function headPoint(a,y,width){
  const [,w,d,c]=interpolate(profile,y),s=Math.sin(a),k=Math.cos(a),x=s*w;
  // A flatter facial plane than an ellipse, with prominent cheek bones, a
  // recessed eye orbit, brow ridges, a nose bridge/tip and defined lips.
  let z=c+k*d;
  if(k>0){
    const r=Math.abs(x),g=(px,py,sx,sy)=>gaussian(r-px,y-py,sx,sy);
    z+=k*(d*.23*s*s
      +9*g(55,-46,30,29)-7*g(37,-14,22,10)+5*g(39,2,26,11)
      +11*g(0,-34,11,33)+24*g(0,-61,12,15)+10*g(15,-64,8,7)
      +4*g(0,-94,32,20)+4*g(0,-95,23,5)+5*g(0,-105,21,5)
      +6*g(0,-129,31,12)+4*g(0,12,11,16));
  }
  return [x*width*.001,y*.001,z*.001];
}
function grid(n,m,sample){
  const positions=[],uvs=[],indices=[];
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const u=i/n,v=j/m;
    positions.push(...sample(u,v));
    uvs.push(u,v);
    if(i===n||j===m)continue;
    const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;
    indices.push(a,b,c,b,d,c);
  }
  let g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  g.setIndex(indices);g.computeVertexNormals();return g;
}
// Textures and merged geometry can be shared when both players pick the same fighter.
const headTemplates=new Map();
function skinMap(id,landmarks,tone){
  const W=384,H=192,bits=new Uint8Array(W*H*4);
  const rgb=[tone>>16,(tone>>8)&255,tone&255];
  for(let i=0;i<bits.length;i+=4){bits[i]=rgb[0];bits[i+1]=rgb[1];bits[i+2]=rgb[2];bits[i+3]=255}
  const tex=new T.DataTexture(bits,W,H,T.RGBAFormat);
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
  tex.generateMipmaps=true;tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;
  const img=new Image();
  img.onload=()=>{
    const aux=document.createElement('canvas');aux.width=640;aux.height=361;
    const ctx=aux.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,640,361);
    const data=ctx.getImageData(0,0,640,361).data;
    const [x0,y0,x1,y1,nx,ny,mx,my,cx,cy]=landmarks,dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy);
    const ex=(x0+x1)*.5,ey=(y0+y1)*.5;
    const scale=L/74; // front pupil spacing
    const line=[
      [-155,cx,cy,.8],[-100,mx,my,1],[-63,nx,ny,1],[-14,ex,ey,1],
      [99,ex+dy/L*113*scale,ey-dx/L*113*scale,1.08]
    ];
    const back=({jiba:-1,linghun:1,nansha:-1,liangguan:-1,kun:0,maoshen:-1,chaoluoming:0,baolong:1})[id];
    for(let j=0;j<H;j++){
      const y=(j+.5)/H*294-155;
      const [,w]=interpolate(profile,y),[,bx,by,fac]=interpolate(line,y);
      // Only the anterior part of the atlas has portrait data.
      if(y>78)continue;
      for(let i=Math.floor(W*.30);i<Math.ceil(W*.70);i++){
        const a=((i+.5)/W-.5)*TAU,x=w*Math.sin(a);
        // Reconstruct the thinner cheek on portraits shot at three-quarters from
        // the visible side. Smooth the transition within the central landmarks.
        let mirror=smooth(26,47,x*back);
        if(id==='nansha') mirror=Math.max(mirror,smooth(-59,-90,y)*smooth(-5,8,-x));
        if(id==='chaoluoming')mirror=smooth(35,64,-x);
        if(id==='kun') mirror=smooth(2,15,-x)*smooth(-50,-28,y);
        const toEdge=Math.abs(x)/w;
        const xFit=x*fac*(1-.14*smooth(.47,.99,toEdge))*(1-.17*smooth(-100,-142,y));
        const u=bx+xFit*dx/74,v=by+xFit*dy/74;
        const mu=bx-xFit*dx/74,mv=by-xFit*dy/74;
        const angle=Math.abs(a);
        let mix=(1-smooth(.64,1.22,angle))*smooth(-155,-126,y)*(1-smooth(30,78,y));
        mix*=1-.65*smooth(-95,-134,y)*smooth(.54,.91,angle);
        if(id==='baolong')mix*=1-.45*smooth(34,63,x);
        if(id==='kun')mix*=1-.5*smooth(.49,.98,angle)*smooth(-58,-113,y);
        if(id==='maoshen')mix*=1-.6*smooth(29,60,-x);
        if(!mix)continue;
        // Clean the rim printed into the portrait under the 3D frame.
        if(cast[id][4]){
          const rad=Math.abs(x);
          const rim=Math.max(smooth(-25,-39,y)*smooth(-61,-46,y)*smooth(4,18,rad),smooth(52,74,rad)*smooth(-48,-34,y)*smooth(5,-12,y));
          mix*=1-rim*.83;
        }
        const idx=(i+j*W)*4,sx=Math.floor(u),sy=Math.floor(v),f=(sx+sy*640)*4;
        for(let c=0;c<3;c++){
          const rh=(Math.round(mu)+Math.round(mv)*640)*4;
          const p=lerp(lerp(lerp(data[f+c],data[f+c+4],u-sx),lerp(data[f+c+2560],data[f+c+2564],u-sx),v-sy),data[rh+c],mirror);
          bits[idx+c]=clamp(Math.round(lerp(rgb[c],p,mix*.96)),0,255);
        }
      }
    }
    tex.needsUpdate=true;
  };
  img.src=window.KofAssets['portrait_'+id];return tex;
}
function builder(parent){
  const bins=new Map();
  function add(g,tone,shine=false){
    
    if(!bins.has(tone))bins.set(tone,{geos:[],shine});
    bins.get(tone).geos.push(g);
  }
  function ball(x,y,z,w,h,d,tone,rotation=[0,0,0],res=10){
    const g=new T.SphereGeometry(1,res,Math.max(6,res*.66|0));
    g.scale(w,h,d);
    g.rotateX(rotation[0]);g.rotateY(rotation[1]);g.rotateZ(rotation[2]);g.translate(x,y,z);
    add(g,tone);
  }
  function strand(nodes,r,tone,segments=8){
    const line=new T.CatmullRomCurve3(nodes.map(b=>new T.Vector3(...b)));
    add(new T.TubeGeometry(line,segments,r,5,false),tone,true);
  }
  function flush(){
    for(let [tone,{geos,shine}] of bins){
      const m=new T.MeshStandardMaterial({color:tone,roughness:shine?.35:.72,metalness:shine?.28:0});
      const o=new T.Mesh(mergeGeometries(geos),m);
      parent.add(o);
      for(const g of geos)g.dispose();
    }
  }
  function lock(points,r,tone){
    const line=new T.CatmullRomCurve3(points.map(b=>new T.Vector3(...b)));
    const g=new T.TubeGeometry(line,6,r,5,false);
    const pos=g.attributes.position,P=new T.Vector3();
    for(let i=0;i<pos.count;i++){
      const t=(i/6|0)/6;
      const c=line.getPointAt(t);
      P.fromBufferAttribute(pos,i).sub(c).multiplyScalar((.72+.3*Math.sin(PI*t))*(1-smooth(.45,1.05,t))).add(c);
      pos.setXYZ(i,P.x,P.y,P.z);
    }
    g.computeVertexNormals();add(g,tone);
  }
  return {add,ball,strand,lock,flush};
}
function hairVolume(id,draw,base,width,rand){
  const gold=id==='chaoluoming',curl=id==='linghun'||gold,fringe=id==='kun'||id==='baolong';
  const w=.116*width+(curl?.009:0),d=.14;
  const h=id==='liangguan'?.162:.152;
  const tint=new T.Color(base).multiplyScalar(gold?1.36:1.76).getHex();
  draw.add(grid(44,12,(u,v)=>{
    const a=(u-.5)*TAU,c=Math.cos(a),s=Math.sin(a);
    const crest=fringe?.37:id==='maoshen'?.51:id==='jiba'?.41:id==='nansha'?.43:.37;
    const edge=crest*smooth(.045,.8,c)-.48*smooth(.13,-.84,c)+.012*Math.sin(15*a);
    const p=lerp(edge,PI*.5,clamp((v*12-1)/11));
    const b=Math.cos(p)*(1+.008*Math.sin(25*a+2*v))*(v===0?.77:1);
    return [w*s*b*1.025,(h+.005)*Math.sin(p)-.005,(d+.013)*c*b-.006];
  }),base);
  if(curl){
    for(let k=0;k<108;k++){
      const a=k*2.399+(rand()-.5)*.3,y=k/108,edge=.5*smooth(-.2,.86,Math.cos(a))-.42*smooth(.5,-.88,Math.cos(a));
      const p=lerp(edge,PI*.5,y*.92),r=(.013+rand()*.008)*(gold?1.4:1.06);
      const cx=w*Math.sin(a)*Math.cos(p),cy=(h+.005)*Math.sin(p)-.005,cz=(d+.012)*Math.cos(a)*Math.cos(p)-.006;
      draw.ball(cx,cy,cz,r,r*.94,r,rand()<.4?tint:base,[0,0,0],7);
      if(k<84){
        let arc=[];
        for(let i=0;i<=7;i++){
          const a=i/7*PI*2.25,R=r*(1.02-.55*i/7);
          arc.push([cx+Math.cos(a)*R,cy+Math.sin(a)*R,cz+r*(.59+.4*i/7)]);
        }
        draw.strand(arc,r*.075,(rand()<.7?tint:base),7);
      }
    }
  }else if(fringe){
    const kun=id==='kun';
    for(let sign of [-1,1])for(let i=0;i<25;i++){
      const j=i/24,dx=sign*w,r=rand();
      const end=kun&&sign<0?.07:.046;
      const controls=kun?[
        [.005*sign,.137,-.089+j*.17],
        [dx*(.48-j*.34),.164-j*.023+.018*r,-.07+j*.195],
        [dx*(1.2-j*.95),.097+.026*r,-.027+j*.183],
        [dx*(1.27-j*1.04),end+.021*r-(sign<0?.03:0)-.046*(1-j),-.014+j*.161+.044*Math.sin(j*3.14)],
        [dx*(1.3-j*1.13)+sign*.014*Math.sin(j*10),end-.004+.04*(r-.5)-(sign<0?.04:0)-.033*(1-j),-.008+j*.163+.041*Math.sin(j*3.14)]
      ]:[
        [.033,.136,-.089+j*.17],
        [dx*(.49-j*.38)+.025,.153-j*.024+.008*r,-.072+j*.191],
        [dx*(1.04-j*.62),.08+.038*r,-.022+j*.163],
        [dx*(1.01-j*.46),.04+.015*r-.06*(1-j),-.013+j*.16+.028*Math.sin(j*3.14)],
        [dx*(1.06-j*.61)+.018*(r-.4),-.027+.063*r-.021*(1-j),-.023+j*.163+.026*Math.sin(j*3.14)]
      ];
      draw.lock(controls,.008+r*.005,r<.36?tint:base);
      if(!kun&&j>.79){
        const moved=controls.map(([x,y,z],a)=>[x*(1-j*.69),y-.008*r,z+.01]);
        draw.lock(moved,.005+r*.003,r<.5?tint:base);
      }
    }
  }else if(id==='maoshen'){
    draw.ball(0,.028,-.124,.086,.087,.076,base);
    draw.ball(0,.089,-.125,.066,.021,.053,0xe4c049);
    for(let j=0;j<17;j++){
      let a=(j-8)*.14;
      const plane=.154*Math.cos(a);
      draw.strand([[Math.sin(a)*w*.905,.076,.13*Math.cos(a)],[Math.sin(a)*w,.135*Math.cos(a),plane*.5],[Math.sin(a)*w,.154*Math.cos(a),-.008],[Math.sin(a)*.064,.093,-.124]],.002,tint);
    }
  }else{
    const up=id==='liangguan',short=id==='nansha';
    for(let i=0;i<115;i++){
      const a=i*2.4+rand()*.34,p=.416+1.15*(i/115)+(rand()-.5)*.075,c=Math.cos(p),s=Math.sin(p);
      const x=w*Math.sin(a)*c,y=(h+.007)*s-.008,z=(d+.016)*Math.cos(a)*c-.006;
      const r=rand();
      const sweep=short?.008:.012;
      const tip=short?.004:.018;
      const dots=up?[
        [x-.018,y-.004,z+.004],[x-.009,y+.011,z+.009],[x+.005,y+.013,z+.006],[x+.026,y+.013,z-.02],[x+.039,y-.002,z-.043]
      ]:[
        [x*.94,y-.007,z*.92],[x,y,z],[x+sweep*.35,y+tip*.48,z*1.02],[x+sweep,y+tip*(r+.43),z*(short?1.06:1.08)]
      ];
      draw.lock(dots,(up?.012:.006)+r*.004,r<.36?tint:base);
    }
  }
}
function features(id,draw,width,tone,frame){
  const inner=new T.Color(tone).multiplyScalar(.57).getHex();
  for(const sign of [-1,1]){
    const x=sign*width;
    draw.ball(.102*x,-.039,-.002,.02,.036,.019,tone,[.24,-sign*.34,-sign*.15]);
    draw.ball(.113*x,-.038,.007,.009,.023,.012,inner,[.25,0,-sign*.18]);
    draw.ball(.112*x,-.054,.018,.009,.012,.007,tone);
    if(frame){
      const r=id==='maoshen'?.0013:id==='linghun'?.0038:.0024;
      const loop=[];
      for(let i=0;i<=24;i++){
        const a=i*TAU/24;
        const sq=t=>Math.sign(t)*Math.pow(Math.abs(t),.69);
        const u=.042+.036*sq(Math.cos(a));
        loop.push([u*x,(id==="jiba"?-.028:-.019)+(id==="jiba"?.03:.026)*sq(Math.sin(a)),.128-u*u*2.8]);
      }
      draw.strand(loop,r,frame,24);
      draw.strand([[.075*x,-.006,.111],[.103*x,-.002,.078],[.11*x,-.005,-.004],[.108*x,-.02,-.028]],r,frame);
    }
  }
  if(frame)draw.strand([[-.009,-.009,.13],[0,-.006,.132],[.009,-.009,.13]],.0025,frame);
}
export function makeHead(id){
  if(headTemplates.has(id))return headTemplates.get(id).clone();
  const [points,width,tone,base,frame]=cast[id];
  const root=new T.Group();root.name='head-'+id;
  let seed=id.charCodeAt(0)*133+id.length;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const skin=new T.MeshStandardMaterial({map:skinMap(id,points,tone),roughness:.82});
  const jaw=({linghun:1.1,jiba:1.01,nansha:.93,kun:.94,liangguan:1.03,maoshen:.96,chaoluoming:1.05,baolong:1.04})[id];
  root.add(new T.Mesh(grid(64,46,(u,v)=>{
    const y=v*294-155;
    return headPoint((u-.5)*TAU,y,width*lerp(jaw,1,smooth(-126,-58,y)));
  }),skin));
  const draw=builder(root);
  features(id,draw,width,tone,frame);
  hairVolume(id,draw,base,width,rand);
  draw.flush();headTemplates.set(id,root);return root.clone();
}

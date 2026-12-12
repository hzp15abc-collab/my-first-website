// Food sculptures, the Haizhu waterfront and the two after-dark districts.
import * as T from 'three';

const {PI, sin, cos, sqrt, max, min, abs, pow} = Math, TAU = PI * 2;
const v = (x,y,z) => new T.Vector3(x,y,z);
const rng = seed => () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const A = t => t * TAU;

// Bake these props in two batches per location: shaded geometry and marquee lights.
function builder(group,paint,light,seed) {
  const rand=rng(seed), rgb=new T.Color();
  const solid={p:[],c:[],idx:[]},bulbs={p:[],c:[],idx:[]};
  function grid(n,m,lum,point) {
    const {p,c,idx}=lum?bulbs:solid, start=p.length/3;
    for(let j=0;j<=m;j++) for(let i=0;i<n;i++){
      const [x,y,z,h,k=1] = point(A(i/n),j/m,i,j);
      p.push(x,y,z); rgb.set(h); c.push(rgb.r*k,rgb.g*k,rgb.b*k);
      if(j<m) {
        const a=start+j*n+i, b=start+j*n+(i+1)%n;
        idx.push(a,b,b+n,a,b+n,a+n);
      }
    }
  }
  function orb(x,y,z,w,h,d,color,n=16,m=10,lum=false,warp=null) {
    grid(n,m,lum,(a,t,i,j)=>{
      const b=(t-.5)*PI, r=cos(b), p=[r*sin(a),sin(b),r*cos(a),color,.77+t*.32];
      if(warp)warp(p,a,t,i,j);
      return [x+p[0]*w, y+p[1]*h, z+p[2]*d, p[3],p[4]];
    });
  }
  function pot(x,y,z,sections,n=32,lum=false) {
    grid(n,sections.length-1,lum,(a,t,i,j)=>{
      const [r,h,col,k=1] = sections[j];
      return [x+sin(a)*r,y+h,z+cos(a)*r,col,k];
    });
  }
  function band(x,y,z,r,h,col,n=32,lum=false) {
    const e=min(r*.06,h*.24);
    pot(x,y,z,[[0,0,col,.65],[r-e,0,col,.72],[r,e,col,.91],[r,h-e,col],[r-e,h,col,1.16],[0,h,col]],n,lum);
  }
  function pipe(points,radius,col,n=10,m=14,lum=false,warp=null) {
    const path = new T.CatmullRomCurve3(points.map(p=>v(...p)));
    const basis=path.computeFrenetFrames(m,false);
    const centers=path.getSpacedPoints(m);
    grid(n,m,lum,(a,t,i,j)=>{
      const s = centers[j], N=basis.normals[j], B=basis.binormals[j];
      const r = typeof radius==='number'? radius:radius(t);
      const u=r*cos(a), b=r*sin(a);
      const p=[s.x+N.x*u+B.x*b, s.y+N.y*u+B.y*b,s.z+N.z*u+B.z*b,col,1];
      if(warp)warp(p,a,t,i,j);
      return p;
    });
  }
  function leaf(x,y,z,angle,r,col,tilt=.62) {
    const dy=sin(angle),dx=cos(angle);
    pipe([[x,y,z],[x+dx*r*.45,y+dy*r*.45+.3*r,z+.08],[x+dx*r,y+dy*r,z+.33]],t=>.236*r*sin(PI*t),col,8,7,false,(p,a,t)=>{
      p[2]=z+.33*t+(p[2]-z-.33*t)*.37+sin(t*PI)*tilt*.13;
      p[4]=sin(a)>0?1.2:.8;
    });
    pipe([[x,y,z+.08],[x+dx*r*.45,y+dy*r*.45+.3*r,z+.22],[x+dx*r*.9,y+dy*r*.9+.1*r,z+.36]],.014*r,0xbed145,4,3);
  }
  // Baked falloff lets the multitude of eave lights and neon strips share
  // one material. The first two points form the darker bottom edge.
  function face(a,b,c,d,color,lo=.68,hi=1){
    const batch=bulbs,start=batch.p.length/3;
    batch.p.push(...a,...b,...c,...d);rgb.set(color);
    for(const k of [lo,lo,hi,hi])batch.c.push(rgb.r*k,rgb.g*k,rgb.b*k);
    batch.idx.push(start,start+1,start+2,start,start+2,start+3);
  }
  function block(x,y,z,w,h,d,color,light=1){
    const l=x-w/2,r=x+w/2,u=y+h/2,f=y-h/2,e=z-d/2,g=z+d/2;
    const a=[l,f,e],b=[r,f,e],c=[r,f,g],p=[l,f,g],q=[l,u,e],t=[r,u,e],v=[r,u,g],s=[l,u,g];
    face(p,c,v,s,color,light*.69,light);
    face(c,b,t,v,color,light*.51,light*.77);
    face(a,p,s,q,color,light*.45,light*.60);
    face(b,a,q,t,color,light*.52,light*.65);
    face(q,s,v,t,color,light,light);
    face(c,p,a,b,color,.36*light,.36*light);
  }
  function finish() {
    for(const chunk of [solid,bulbs]){
      if(!chunk.idx.length)continue;
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(chunk.p,3));
      g.setAttribute('color',new T.Float32BufferAttribute(chunk.c,3));
      g.setIndex(chunk.idx);
      g.computeVertexNormals();
      group.add(new T.Mesh(g,chunk===solid?paint:light));
    }
  }
  return {orb,band,pot,pipe,leaf,rand,face,block,finish};
}
function placard(g,text,x,y,z,w,h,dark,ink,angle=0){
  if(typeof document==='undefined')return;
  const c=document.createElement('canvas'); c.width=512; c.height=Math.round(c.width*h/w);
  const ctx=c.getContext('2d'), H=c.height;
  if(!ctx)return;
  ctx.fillStyle=dark;ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(0,0,512,H,H*.19);else ctx.rect(0,0,512,H);
  ctx.fill();ctx.lineWidth=H*.047;ctx.strokeStyle=ink;
  ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(H*.06,H*.06,512-H*.12,H*.88,H*.16);else ctx.rect(H*.06,H*.06,512-H*.12,H*.88);
  ctx.stroke();ctx.fillStyle=ink;
  ctx.font='bold '+Math.min(H*.71,414/text.length)+'px "STKaiti", "KaiTi", "PingFang SC", sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,H*.53);
  const map=new T.CanvasTexture(c); map.colorSpace=T.SRGBColorSpace;
  const sign=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,alphaTest:.48}));
  sign.position.set(x,y,z);sign.rotation.y=angle;g.add(sign);
}
function pedestal(b,x,col=0xb82920){
  b.band(x,.01,0,1.94,.27,0x86492b);
  b.band(x,.21,0,1.75,1.48,col);
  b.band(x,1.45,0,1.88,.25,0xffbd36);
  for(let i=0;i<24;i++) b.orb(x+1.77*sin(A(i/24)),1.1,1.77*cos(A(i/24)),.073,.073,.073,0xfff7af,6,4,true);
}
function lychee(b,x,y,z,r,peeled=false){
  const peel=[0xc92523,0xe93532,0xff5335,0xfa2a3c,0xf52436,0xdf152f];
  b.orb(x,y,z,r,r*1.04,r,0xff3541,26,17,false,(p,a,t,i,j)=>{
    const bump = (i+j)%2 ? 1+.084*b.rand() : .953;
    if(peeled && t>.56){p[1]=.25+sin(8*a)*.065;p[0]=.93*sin(a);p[2]=.93*cos(a);}
    for(let k=0;k<3;k++)p[k]*=bump;
    p[3]=peel[Math.floor(b.rand()*peel.length)];
    p[4]=.48+.65*t+b.rand()*.32;
  });
  if(peeled)b.orb(x,y+.24*r,z,r*.94,r*.91,r*.94,0xfff4df,20,14,false,(p,a,t)=>{
    p[4]=.8+.45*t+.1*cos(a*7+t);
  });
}
function fruitPile(b,x,y,z,scale=1){
  const q=scale;
  for(let i=0;i<6;i++) {
    const a=A(i/6);
    b.leaf(x+.36*q*cos(a),y+.68*q+.5*q*sin(a),z-.46*q,a,2.15*q,i%2?0x689821:0x268044);
  }
  for(const [dx,dy,dz,r,peeled] of [[-.9,.36,-.54,.91],[.79,.36,-.46,.96],[.18,1.53,-.57,1],[-.68,.76,.56,.87],[.74,.85,.58,.87,true]])
    lychee(b,x+dx*q,y+dy*q,z+dz*q,r*q,peeled);
}
function melon(b,x,y,z,k=1) {
  // Striped melon behind a juicy cut wedge. The wedge is made from
  // concentric arcs to keep the cream pith visible even at racing speed.
  b.orb(x+.22*k,y+1.44*k,z-.65*k,1.64*k,1.63*k,1.54*k,0x519838,42,20,false,(p,a,t)=>{
    const r=sin(a*10+sin(t*21)*.32);
    p[3]=r>.04?0x9dd44e:0x046331;p[4]*=1.2-.12*r*r;
  });
  const R=1.71*k;
  for(const [r,col] of [[1,0x168153],[.923,0xffefad],[.856,0xf8274e]]){
    const sections=[];
    for(let i=0;i<=8;i++){
      const a=i*PI/8;
      sections.push([x-R*r*cos(a),y+1.66*k-R*r*sin(a),z+.84*k+(1-r)*k]);
    }
    b.pipe(sections,.114*k,col,8,22);
  }
  b.orb(x,y+1.66*k,z+.96*k,.862*R,.858*R,.24*k,0xff314d,24,12,false,(p,a,t)=>{
    p[1]=min(0,p[1]); p[4]=.85+.25*sin(a+t*4);
  });
  for(let j=0;j<7;j++){
    const a=PI*(j+.6)/7.2;
    b.orb(x-1.08*k*cos(a),y+1.64*k-1.08*k*sin(a),z+1.134*k,.065*k,.132*k,.057*k,0x411d21,6,4);
  }
}
function oranges(b,x,y,z,k=1){
  for(const [dx,dy,dz] of [[-.92,.68,-.22],[.74,.72,-.21],[0,1.93,-.13],[.09,.58,.9]]){
    const ox=x+dx*k,oy=y+dy*k,oz=z+dz*k;
    b.orb(ox,oy,oz,.91*k,.86*k,.94*k,0xff8a14,16,14,false,(p,a,t)=>{
      p[1]*=1-.065*cos(2*PI*t);
      p[4]*=1.04+.064*cos(7*a)+b.rand()*.11;
    });
    b.leaf(ox,oy+.74*k,oz,dx<0?2.97:.52,k*1.27,0x33872a);
    b.pipe([[ox,oy+.73*k,oz],[ox+.1,oy+.96*k,oz]],.054*k,0x6a4f1b,6,2);
  }
}
function hotDish(group,x,y,z){
  const emit=group.userData.steam ||= [];
  emit.push([x,y,z]);
}
function billow(group,clock) {
  const emit=group.userData.steam;
  if(!emit)return;
  const pos=[],uv=[],phases=[],idx=[];
  for(const [x,y,z] of emit)for(let i=0;i<9;i++){
    const origin=pos.length/3;
    for(let j=0;j<4;j++){
      pos.push(x+.68*sin(i*1.73),y,z+.4*cos(i*1.73));
      phases.push(i*.381966+(x>0?.4:0));
      uv.push(j<2?-1:1,j%2===0?1:-1);
    }
    idx.push(origin,origin+1,origin+2,origin+2,origin+1,origin+3);
  }
  const g=new T.BufferGeometry();g.setIndex(idx);
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('phase',new T.Float32BufferAttribute(phases,1));
  const mat=new T.ShaderMaterial({
    uniforms:{clock},transparent:true,depthWrite:false,
    vertexShader:`
      attribute float phase;
      uniform float clock;
      varying vec2 pt;
      varying float strength;
      void main(){
        float t=fract(clock*.46+phase);
        vec4 p=modelViewMatrix*vec4(position,1.);
        float dx=sin(phase*15.7+clock*1.5+2.6*t);
        p.x+=dx*.23*t;
        p.y+=t*2.04;
        p.xy+=uv*(.41+.62*t);
        pt=uv;
        strength=sin(t*3.14159)*.16*(1.-smoothstep(32.,67.,-p.z))*smoothstep(1.,4.,-p.z);
        gl_Position=projectionMatrix*p;
      }
    `,
    fragmentShader:`
      varying vec2 pt;
      varying float strength;
      void main(){
        float a=max(0.,1.-dot(pt,pt));
        gl_FragColor=vec4(1.,.96,.88,strength*a*a);
        #include <colorspace_fragment>
      }`
  });
  const mist=new T.Mesh(g,mat);mist.renderOrder=2;group.add(mist);
  delete group.userData.steam;
}

function riceRolls(b,g,x,z) {
  pedestal(b,x,0x154f50);
  for(const h of [1.78,2.11,2.44]){
    b.pot(x,h,z,[[0,0,0x4980b5],[1.41,0,0xaccfed],[2.33,.25,0xd8e5ff],[2.37,.32,0x357ca7],[2.22,.33,0xffffff],[0,.17,0xefe7dc]]);
  }
  b.band(x,2.68,z,1.97,.09,0xa24519);
  for(let i=-1;i<=1;i++){
    const axis=x+i*.93;
    b.pipe([[axis,3.03,z-1.46],[axis+.09,3.2,z],[axis,3.09,z+1.48]],.474,0xfffaec,16,17,false,(p,a,t)=>{
      p[1]+=.07*sin(18*t+9*a);p[4]=.95+.13*cos(3*a+t*6);
    });
    b.orb(axis,3.079,z+1.45,.478,.49,.107,0xffe5b7);
    b.orb(axis,3.079,z+1.52,.281,.32,.117,0xc94b12);
    for(let j=0;j<14;j++){
      const dz=b.rand()*2.47-1.22;
      b.orb(axis+.39*b.rand()-.21,3.64-dz*dz*.077,z+dz,.106,.076,.094,j%4?0x377c1b:0x9bbb2a,6,4);
    }
  }
  for(const d of [-1,1])b.pipe([[x+d*.86,2.9,z-.9],[x+d*.86,4.64,z-.9]],.052,0x81522e,7,2);
  placard(g,'鲜虾肠',x,4.58,z-.82,2.62,1.19,'#a43411','#fff4b2',-Math.sign(x)*.29);
  hotDish(g,x,3.5,z+.7);
}
function steamer(b,g,x,z,kind=0){
  const r=2.58, gold=0xf7b451, chestnut=0xbb6232, wall=0xe79242;
  b.band(x,.05,z,r,.2,chestnut);
  b.band(x,.2,z,r*.965,2.47,wall);
  for(let i=0;i<7;i++)b.band(x,.16+i*.375,z,r*.976,.044,i===3?chestnut:0xca7734);
  for(const h of [.19,1.32,2.42])b.band(x,h,z,r,.125,gold);
  for(let i=0;i<12;i++){
    const a=A(i/12);
    for(const h of [.85,1.95]){
      const dx=x+.973*r*sin(a), dz=z+.973*r*cos(a);
      b.pipe([[dx,h-.27,dz],[dx,h+.27,dz]],.044,0x644329,6,1);
    }
  }
  b.pot(x,2.6,z,[[r*.98,0,wall],[r,.13,gold],[r,.41,gold],[r-.21,.41,gold],[r-.24,.11,chestnut],[0,.11,0x865634]]);
  for(let i=0;i<6;i++){
    const a=A(i/6), dx=x+sin(a)*1.45,dz=z+cos(a)*1.45;
    if(kind===1){
      b.orb(dx,3.13,dz,.72,.79,.72,0xffb32c,22,8,false,(p,a,t)=>{
        p[0]*=1+.12*cos(8*a);p[2]*=1+.12*cos(8*a);p[4]=.84+.2*t+.14*cos(8*a);
      });
      for(let k=0;k<4;k++)b.orb(dx+.2*sin(A(k/4)),3.84,dz+.2*cos(A(k/4)),.2,.19,.2,0xff5d09,7,5);
    } else if(kind===2){
      const toes=[[.22,.42,.52],[0,.58,.61],[-.23,.4,.53]];
      b.pipe([[dx-.35,2.72,dz-.47],[dx,3.22,dz+.03],[dx+.13,3.43,dz+.15]],.2,0xb13914);
      for(const [cx,cy,cz] of toes)b.pipe([[dx,3.32,dz+.06],[dx+cx,3.36+cy,dz+cz],[dx+cx,3.24+cy,dz+cz+.17]],.13,0xea5e19,7,5);
      b.orb(dx,3.26,dz+.34,.1,.09,.09,0x4c8c27,7,4);
    } else {
      b.orb(dx,3.03,dz,.811,.826,.703,0xffefd5,30,12,false,(p,a,t)=>{
        const pleat=cos(10*a+t*3);
        p[0]*=1+.08*pleat;p[2]*=1+.08*pleat;
        p[4]=.67+.53*t+.15*pleat;
        if(t<.54)p[3]=0xffc6a5;
      });
    }
  }
  hotDish(g,x,3.61,z);
  placard(g,['虾饺','烧卖','凤爪'][kind],x-Math.sign(x)*1.27,1.57,z+2.23,2.1,1.29,'#9d1f1b','#ffde8c',-Math.sign(x)*.53);
}
function tea(b,g,d){
  const x=d*9.45;
  pedestal(b,x,0x13866f);
  const jade=0x40bca4,trim=0xffdc73;
  b.pot(x,1.62,0,[[.8,0,0x23564e],[1.1,.1,jade],[1.68,.65,jade],[1.74,1.3,jade],[1.42,1.98,jade],[.98,2.17,trim],[1,2.29,trim],[.83,2.31,jade],[.25,2.52,jade],[0,2.56,jade]]);
  b.orb(x,4.25,0,.32,.245,.32,trim);
  b.pipe([[x+.7*d,2.41,-.36],[x+2.17*d,2.42,-.45],[x+2.23*d,3.72,-.59],[x+.66*d,3.67,-.5]],.21,jade);
  b.pipe([[x-1.15*d,2.74,.26],[x-1.73*d,3.06,.53],[x-2.08*d,3.82,1.13]],t=>.62-.35*sin(t*2.56),jade,18,9);
  b.band(x-d*2.08,3.74,1.13,.42,.22,trim,18);
  hotDish(g,x-d*1.82,3.92,1.12);
  placard(g,'靓茶',x-.22*d,2.81,1.8,1.69,.89,'#0b705b','#ffeab3',-d*.35);
}
function fritters(b) {
  for(const d of [-1,1]) {
    for(const pair of [-1,1]) {
      const topX=.62*d;
      b.pipe([[9.15*d,.1,.66*pair],[8.85*d,4.51,.68*pair],[7.7*d,6.8,.64*pair],[3.26*d,10.26,.63*pair],[topX,11.76,.59*pair]],
        t=> .88 + sin(t*18)*.055,0xdb6f06,18,54,false,(p,a,t,i,j)=>{
          const noise = b.rand()-.5, dent=sin(a*2.3+t*41)*.05;
          p[0]+=.13*noise+dent;p[1]+=.18*noise+dent;p[2]+=.16*noise;
          p[3]= cos(a*3+2*t)>.33?0xffac2e:0xee8b0f;
          p[4]= .81+noise*.37+sin(t*45)*.1;
        });
      b.orb(topX,11.76,.59*pair,.91,.89,.9,0xf6a321);
    }
  }
}
function lantern(b,x,y,z,r,compact=false){
  b.orb(x,y,z,r,r*1.17,r,0xff3725,compact?12:24,compact?6:10,true,(p,a,t)=>{
    p[4]=.59+.43*pow(sin(PI*t),2)+cos(12*a)*.17;
    if(compact)p[4]=.48+.54*pow(sin(PI*t),2)+cos(6*a)*.15;
    if(t>.32 && t<.68)p[3]=0xff5430;
  });
  if(compact){
    b.block(x,y+r,z,.82*r,.19*r,.82*r,0xffce59);
    b.block(x,y-r,z,.82*r,.19*r,.82*r,0xffce59);
    b.block(x,y-1.54*r,z,.19*r,.92*r,.19*r,0xff9023);
    return;
  }
  for(const d of [-1,1])b.band(x,y+1.05*d*r-.08*r,z,.41*r,.19*r,0xffbd4c,10,true);
  b.pipe([[x,y-r,z],[x,y-1.83*r,z]],.043*r,0xffc136,5,2,true);
  b.band(x,y-r*1.85,z,.14*r,.48*r,0xeb401f,8,true);
}
function gate(b,g,name,style,i) {
  const night=style===2;
  const c=[0x068964,0xc7401a,0x9a1c2f][style];
  for(const d of [-1,1]){
    const x=d*8.23;
    b.band(x,-.015,0,.77,.73,0x65452c);
    b.band(x,.57,0,.54,7.43,c,16);
    for(const h of [1,1.5,5.8,6.33,7.66])b.band(x,h,0,.65,.19,0xffcd54,16,true);
    if(night)lantern(b,x,4.67,.8,.74);
  }
  const arc = [[-8.23,7.5,0],[-6.5,7.71,0],[0,8.26,0],[6.5,7.71,0],[8.23,7.5,0]];
  b.pipe(arc,.65,c,14,32);
  for(const d of [-1,1])b.pipe(arc.map(([x,y])=>[x,y+d*.54,.39]),.071,0xffc54e,7,22,true);
  for(let i=-17;i<=17;i++)b.orb(.47*i,8.25-.735*(i/17)**2,.625,.113,.113,.113,0xffffc2,7,5,true);
  if(style===0) {
    for(const d of [-1,1]) {
      const fruit=i===2?melon:i===4?oranges:fruitPile;
      fruit(b,d*6.27,8.13,0,1.18);
    }
  } else if(style===1) {
    for(const d of [-1,1])lantern(b,d*5.57,6.71,0,.56);
  } else {
    for(const d of [-1,1])for(let i=0;i<3;i++)lantern(b,d*(4.01+i*1.23),6.8-i*.13,.11,.46);
  }
  placard(g,name,0,8.16,.85,7.52,2.05,night?'#b41325':'#941c16','#ffe794');
}

// A swept hip roof. Each rib goes from an upturned eave to the central
// ridge. The tiled fields, lit soffits and brass caps are all real geometry.
function eaves(b,h,W,D,rise,curl,small=false){
  const ridge=W*.46,slate=0x21494d,amber=0xffac27;
  const corners=[[-1,1],[1,1],[1,-1],[-1,-1]];
  for(let side=0;side<4;side++){
    const [a,c]=corners[side],[u,v]=corners[(side+1)%4];
    const n=side%2?10:small?16:32;
    function point(i,t,dh=0){
      const f=i/n,x=a+(u-a)*f,z=c+(v-c)*f;
      return [x*(W-(W-ridge)*t),h+rise*t*(.32+.68*t)+curl*pow(2*f-1,4)*(1-t)+dh,D*z*(1-t)];
    }
    for(let j=0;j<n;j++){
      const A=point(j,0),B=point(j+1,0);
      b.face(point(j,0,-.32),point(j+1,0,-.32),B,A,0xae3b18,.46,1.15);
      b.face(point(j,0,-.14),point(j+1,0,-.14),point(j+1,0,.025),point(j,0,.025),0xffe176,1,1.25);
      b.face(point(j,0,-.31),point(j+1,0,-.31),point(j+1,.57,-.76),point(j,.57,-.76),0x942314,.85,.31);
      for(const [l,r] of [[0,.53],[.53,1]]){
        const base=j%2?0x2b6862:slate;
        b.face(point(j,l),point(j+1,l),point(j+1,r),point(j,r),base,.53,.87);
        b.face(point(j,l,.022),point(j+.16,l,.022),point(j+.16,r,.022),point(j,r,.022),amber,.93,.33);
      }
      if(j%2===0)b.orb(A[0],A[1]-.22,A[2],.068,.068,.068,0xffef9a,5,3,true);
    }
    const [x,y,z]=point(0,0);
    b.pipe([[x*1.035,y+.5,z*1.04],point(0,0,.05),point(0,.43,.05),point(0,1,.08)],.119,amber,5,7,true);
    b.orb(x*1.035,y+.53,z*1.04,.134,.156,.134,0xffe39d,6,4,true);
  }
  b.block(0,h+rise,0,ridge*2+.11,.31,.44,0xe78723);
  b.block(0,h+rise+.16,0,ridge*2+.15,.11,.48,0xffec85,1.18);
  for(const d of [-1,1]){
    const x=d*ridge,H=h+rise;
    b.pipe([[x-d*.65,H+.12,0],[x,H+.28,0],[x+d*.27,H+.86,0]],t=>.19-.12*t,0xffbb30,6,6,true);
  }
}
function temple(b,loc){
  const timber=0x68211f,red=0xd52e15,gold=0xffba42,charcoal=0x33202d;
  b.block(0,.36,0,28,.76,14,0x91665b);
  for(let i=0;i<5;i++)b.block(0,.11+i*.147,7.5-i*.27,12-i*.33,.18,.67,0xe5ad81);
  for(let j=0;j<3;j++){
    const width=12.6-2.44*j,depth=5.68-j*.87,h=.7+j*4.3,N=7-j*2;
    b.block(0,h+2.11,0,width*2,4.3,depth*2,timber);
    // Light escaping through the lattices across the front and side galleries.
    for(let side=0;side<3;side++){
      const extent=side===0?width:depth,splits=side===0?N:3;
      const make=(x,y,z,w,t,d,color,l=1)=> side===0?b.block(x,h+y,depth+z,w,t,d,color,l):b.block((side===1?1:-1)*(width+z),h+y,x,d,t,w,color,l);
      const step=extent*2/splits;
      make(0,.36,.29,extent*2+.4,.75,.73,timber);
      make(0,.76,.59,extent*2+.4,.11,.29,gold);
      make(0,3.67,.67,extent*2+.68,.75,.74,0x921c17);
      make(0,3.35,1.1,extent*2+.93,.10,.34,gold);
      make(0,3.82,1.02,extent*2+1.17,.18,.46,0xffdb68);
      for(let k=0;k<splits;k++){
        const q=-extent+(k+.5)*step;
        make(q,1.98,.04,step*.84,2.18,.1,0xfb8f24,1.1);
        for(let u=-2;u<=2;u++)make(q+step*u/6,1.96,.13,.079,2.2,.09,timber);
        make(q,2.52,.18,step*.91,.14,.10,charcoal);
        make(q,2.24,.18,step*.91,.063,.10,charcoal);
      }
      for(let k=0;k<=splits;k++){
        const q=(k/splits-.5)*extent*2;
        make(q,1.88,.66,.41,3.57,.43,red);
        make(q,.24,.66,.57,.51,.59,charcoal);
        make(q,.59,.67,.51,.16,.58,gold);
        make(q,3.07,.72,.69,.27,.57,0xffc843);
        make(q,3.27,.87,.95,.18,.84,0xb22217);
      }
      if(j) {
        make(0,.05,1,extent*2+2,.26,1.25,0xdca04e);
        make(0,.88,1.44,extent*2+1.5,.11,.14,gold);
        for(let p=0;p<=splits*3;p++)make((2*p/(splits*3)-1)*(extent+.57),.49,1.44,.14,.96,.14,0xc15a2e);
      }
    }
    eaves(b,h+4.04,width+3.4,depth+2.67,j===2?3.3:2.02,1.12);
    for(const d of [-1,1]){
      lantern(b,d*(width+1),h+3.04,depth+1.77,.47,true);
      lantern(b,d*3.84,h+2.76,depth+1.15,.41,true);
    }
  }
  placard(loc,'大佛寺',0,11.92,5.53,5.53,1.86,'#31111e','#ffda5e');
  // The carved ridge finial catches the same sunset as the lamps below.
  b.pot(0,16.68,0,[[.65,0,gold],[.47,.23,gold],[.59,.32,0xffea8f],[.23,.48,red],[.35,.77,gold],[0,1.49,0xffe793]],10,true);
}
function templeWall(b){
  // Tiled boundary wall wraps both ends of the temple forecourt. Coordinates
  // are relative to the gateway 48 metres down the start straight.
  b.block(26,-.105,9,27,.21,73,0xba8b75);
  b.block(33,1.98,8,1,4,66,0x9e3823);
  b.block(33,4.1,8,1.57,.26,67,0x24544c);
  for(let i=0;i<7;i++){
    const z=23+i*3.26,H=4.32+1.17*b.rand();
    b.block(26,H*.39,z,.49,H*.78,.53,0x66311e);
    for(let j=0;j<4;j++){
      const a=j*2.4;
      b.orb(26+sin(a)*1.57,H+j*.26,z+cos(a)*1.71,1.58,1.11,1.74,j%2?0x446325:0x879440,7,4,true,
        (p,u,t)=>{p[4]*=.38+.65*t+.86*b.rand();p[1]*=.79+b.rand()*.4});
    }
  }
  for (const [origin,length,posts] of [[-18.7,10.5,2],[28,30,6]]){
    const x=16.1;
    b.block(x,1.55,origin,.68,3.08,length,0xa62c13);
    b.block(x,.36,origin,.88,.79,length,0x795849);
    b.block(x,3.11,origin,1.54,.29,length+.35,0x343939);
    b.block(x,3.41,origin,.73,.42,length+.35,0x285151);
    b.block(x,3.68,origin,.26,.16,length+.48,0xffb342);
    b.block(x-.8,3.04,origin,.12,.12,length+.46,0xffd16b);
    for(let j=0;j<=posts;j++){
      const Z=origin+length*(j/posts-.5);
      b.block(x-.22,1.55,Z,.93,3.18,.54,0xce561b);
      b.block(x-.36,.53,Z,1.03,1,.77,0x925c43);
      b.block(x-.71,3.04,Z,1.79,.16,.12,0x7c2d1c);
      lantern(b,x-1.46,2.44,Z,.41,true);
      if(j<posts){
        const zj=Z+length/posts/2;
        b.block(x-.39,1.91,zj,.25,1.55,2.62,0x4d1c20);
        for(let k=-3;k<=3;k++)b.block(x-.54,1.91,zj+k*.35,.09,1.36,.065,0xffc45a);
        b.block(x-.55,2.35,zj,.1,.07,2.58,0xffc45a);
      }
    }
  }
}

function foodTerrace(b){
  // An open-front, striped canvas dining terrace joins the raised restaurant
  // to the smaller shops along the kerb.
  const dark=0x191435,blue=0x46e8ff,cream=0xffd87e,pink=0xfa3699;
  b.block(25,-.105,13,26,.21,46,0x32224c);
  b.block(23.5,2.29,21.5,.55,4.66,23,dark);
  b.block(23.5,4.64,21.5,.62,.12,23,pink);
  for(let j=0;j<8;j++){
    const z=19.1+j*1.82;
    b.block(23.11,2.17,z,.26,2.66,1.62,j%3?0xff8d4f:0xce4b91);
    b.block(22.93,2.17,z,.13,2.71,.09,dark);
    b.block(22.93,2.48,z,.13,.11,1.72,dark);
  }
  for(let i=0;i<16;i++){
    const z=18+i*.95,col=i%2?0xd52175:0x6e2369;
    b.face([13.86,3.4,z],[13.86,3.4,z+.95],[23.5,4.6,z+.95],[23.5,4.6,z],col,1,.35);
    b.block(13.86,3.26,z+.475,.11,.29,.94,col);
    if(i>=6)b.orb(13.84,3.06,z+.475,.12,.14,.12,cream,6,4,true);
    if(i%4===0)b.block(14.45,1.78,z,.14,3.56,.14,0xbd5795);
    if(i%4===1){
      const x=15.83;
      b.band(x,.81,z,.84,.12,0xffe6a2,10);
      b.block(x,.4,z,.18,.83,.18,0x752665);
      for(const sign of [-1,1])b.block(x,.25,z+sign*1.11,.44,.51,.45,pink);
      b.orb(x,1.04,z,.36,.19,.36,0xe25e29,8,4);
    }
  }
  b.block(13.75,3.4,25.6,.12,.09,15.3,blue);
  b.block(14.45,1.78,33.1,.14,3.56,.14,0xbd5795);
}
function stoneGate(b,loc,title,variant){
  const red=0xc32c1c, pitch=0x1f3e3b,gold=0xffc04e;
  for(const d of [-1,1]){
    const x=8.29*d;
    b.block(x,.36,0,1.24,.78,1.32,0x917062);
    b.band(x,.57,0,.48,7.53,red,10);
    for(const h of [.76,1.24,5.45,6.96])b.band(x,h,0,.55,.17,gold,10,true);
    b.block(x,5.86,0,1.56,.47,.97,0xad3413);b.block(x,6.14,0,2,.16,1.21,gold);
    b.block(x,6.55,0,2.45,.63,1.32,pitch);
    b.pipe([[x,4.84,0],[x*.89,6.01,0],[x*.61,6.87,0]],.23,red,7,6);
    for(let k=0;k<2;k++)lantern(b,d*(4.69+k*1.52),6.09+k*.25,.64,k===0?.61:.48,true);
  }
  b.block(0,7.12,0,19,1.14,1.1,pitch);
  for(let i=-16;i<=16;i++)b.block(.56*i,7.12,.59,.18,.91,.19,0xb54d21);
  for(const y of [6.65,7.61])b.block(0,y,.69,19,.15,.22,gold);
  eaves(b,7.84,10.19,1.68,1.46,.91,true);
  placard(loc,title,0,7.03,1.28,7.75,2.12,variant%2?'#52232a':'#8a161a','#ffe59a');
}

// A characterful crab waving its pincers above the night market.
function crab(b,x,y,z,k){
  function path(q,r,h){b.pipe(q.map(([X,Y,Z])=>[x+k*X,y+k*Y,z+k*Z]),k*r,h,7,7,true)}
  function bead(X,Y,Z,w,h,d,col,n=10,m=6){b.orb(x+k*X,y+k*Y,z+k*Z,w*k,h*k,d*k,col,n,m,true)}
  const red=0xff421d,orange=0xff782a,black=0x290d35;
  for(const s of [-1,1]){
    for(let i=0;i<3;i++) {
      const d=4.61-.28*i,H=.36-.50*i;
      path([[2.05*s,H-.31,.07],[s*d,H,.37],[s*(d+.5),H-.67,.3]],.16,orange);
      bead(d*s,H,.36,.26,.18,.23,red,7,4);
    }
    const H=s>0?1.9:2.35;
    path([[2.28*s,.59,.09],[3.72*s,1,.25],[s*4.27,H,.31]],.33,red);
    bead(s*4.46,H,.28,1.01,.88,.68,red,13,8);
    path([[s*4.08,H+.38,.29],[s*3.98,H+1.16,.32],[s*4.28,H+1.4,.31]],.277,orange);
    path([[s*4.85,H+.29,.24],[s*5.23,H+1.01,.25],[s*4.96,H+1.67,.21]],.443,red);
    bead(s*4.13,H+.24,.99,.3,.14,.043,0xffd167);
  }
  bead(0,0,0,3.12,1.87,1.57,red,25,13);
  bead(0,-.62,.68,2.41,1.23,1.04,orange,16,9);
  for(const s of [-1,1]){
    bead(s*1.1,1.34,.52,.29,.85,.29,red);
    bead(s*1.1,2.04,.61,.75,.81,.69,0xffeebb,14,8);
    bead(s*1.06,2,1.2,.43,.53,.27,black,12,8);
    bead(s*1.06-.093,2.21,1.45,.144,.153,.058,0xffffff);
    bead(s*1.51,.28,1.35,.41,.20,.11,0xffad49);
    bead(s*.79,.71,1.39,.12,.12,.11,0xffbd64);
  }
  path([[-.65,.064,1.67],[0,-.32,1.76],[.65,.064,1.67]],.087,black);
}
function rooftop(b,loc){
  const ink=0x241e4e,plum=0x492958,aqua=0x80fff2,rose=0xff48c1;
  b.block(0,3.7,0,21.2,7.49,9.6,ink);
  for(let j=0;j<2;j++){
    for(let side=0;side<3;side++){
      const W=side===0?10.6:4.8,n=side===0?11:5;
      const panel=(q,h,z,w,H,d,col)=>side===0?b.block(q,h+j*3.67,z+4.83,w,H,d,col):b.block((10.63+z)*(side===1?1:-1),h+j*3.67,q,d,H,w,col);
      panel(0,3.29,.27,2*W+.93,.74,.94,plum);
      panel(0,3.59,.77,2*W+1.5,.14,.26,j?rose:aqua);
      panel(0,3.02,.75,2*W+1.51,.08,.18,j?aqua:rose);
      for(let i=0;i<n;i++){
        const x=W*((i+.5)*2/n-1),U=W*2/n-.21;
        panel(x,1.53,.04,U,2.47,.18,(i+j)%4?0xffaf53:0x974da8);
        panel(x,1.98,.16,U,.12,.14,ink);
        panel(x,1.9,.16,.096,2.23,.12,ink);
        panel(x,1.19,.17,U,.59,.06,(i+j)%3?0xd65d48:0x72234e);
      }
    }
  }
  b.block(0,7.66,0,22.42,.45,10.7,ink);
  for(let a=0;a<20;a++)b.block(-10.55+1.11*a,8.25,5.35,.08,1,.11,0xb06ace);
  b.block(0,8.78,5.34,21.32,.105,.13,aqua);
  for(const d of [-1,1]){
    const x=10.73*d;
    b.block(x,3.56,4.93,.82,7.26,.82,0x75325e);
    b.block(x,3.56,5.39,.20,7.22,.14,rose);
    for(let j=0;j<3;j++){
      const X=d*(6.14+j*1.42);
      b.band(X,7.96,3.2,.061,2.29,0x9e82dc,5);
      b.face([X,8.57,3.26],[X+.69,8.8,3.22],[X+.69,10.23,3.22],[X,10.57,3.26],j%2?0xff8b36:rose,.9,1);
    }
  }
  b.block(0,8.21,0,11.88,1.22,4.01,plum);
  b.block(0,8.79,0,12.19,.17,4.3,rose);
  b.block(0,8.38,0,12.05,.11,4.24,aqua);
  crab(b,0,10.69,.55,1.07);
  placard(loc,'避风塘炒蟹',0,6.5,5.94,11.83,2.38,'#561748','#fff079');
  placard(loc,'今晚开餐',0,3.08,5.94,8.41,1.72,'#280c55','#7efaff');
  for(const s of [-1,1])placard(loc,'夜市',s*11.48,5.52,0,6.6,2.6,'#af164c','#fff498',s*PI/2);
}
function neonGate(b,loc,title,variant){
  const pink=variant%2?0xff8545:0xff3aaf,teal=0x54eeff,yellow=0xffed8c,ink=0x291a51;
  const line=(pts,r,col)=>b.pipe(pts,r,col,6,pts.length*2,true);
  for(const d of [-1,1]){
    const x=8.31*d;
    b.block(x,3.91,0,.95,7.85,.74,ink);
    b.block(x,.45,0,1.17,.9,1.14,0xc73680);
    for(const j of [-1,1])b.block(x+j*.3,3.86,.46,.13,6.02,.16,j===1?teal:pink);
    for(let j=0;j<3;j++)b.block(x,4.81+j*.42,0,1.22,.14,1,teal);
    for(let j=0;j<3;j++){
      const y=6.54+j*.52;
      b.block(d*(5.91+j*.48),y,0,4.71+j*.29,.41,.58,ink);
      b.block(d*(5.91+j*.48),y,.33,4.43+j*.29,.19,.09,j===1?pink:teal);
    }
    for(let j=0;j<5;j++)b.orb(d*(4.94+j*.58),8.61-j*.097,.09,.135,.135,.15,j%2?0xff7cec:yellow,7,4,true);
  }
  const top=[[-8.3,7.82,0],[-6.57,8.06,0],[-4.39,8.64,0],[0,9.39,0],[4.39,8.64,0],[6.57,8.06,0],[8.3,7.82,0]];
  line(top,.21,ink);
  line(top.map(([x,y,z])=>[x,y+.067,z+.17]),.094,pink);
  b.block(0,7.56,0,9.27,2.42,.77,ink);
  b.block(0,6.18,0,9.48,.15,.85,pink);
  for(const d of [-1,1]){
    const x=d*5.13;
    for(let i=0;i<2;i++){
      const q=x+d*i*.8;
      line([[q+.48*d,7.72,.76],[q,7.08,.76],[q+.48*d,6.44,.76]],.099,yellow);
    }
  }
  placard(loc,title,0,7.47,.69,8.71,2.44,variant%2?'#640f40':'#460c69',variant%2?'#ffef97':'#fff3ad');
  if(variant===4)crab(b,0,9.48,0,.58);
}
function garland(b,night){
  for(let level=0;level<3;level++){
    const z=level*3.4-3.4,p=[];
    for(let i=-7;i<=7;i++){
      const x=i*1.29,y=6.37+.037*i*i+.27*sin(level*3.97);
      p.push([x,y,z]);
      if(night){
        b.orb(x,y-.15,z,.14,.22,.14,[0x57edf7,0xffcf67,0xff4aaa][(i+7+level)%3],6,4,true);
      }else if(i%2===0 && level===1)lantern(b,x,y-.53,z,.41,true);
      else b.orb(x,y-.13,z,.111,.14,.11,0xffde69,6,4,true);
    }
    b.pipe(p,.034,night?0xb347e0:0xffac2d,4,17,true);
  }
}

// A single transparent batch per arch. Camera-facing halos use a soft
// falloff instead of postprocessing the whole phone screen for bloom.
function lights(loc,clock,night,i){
  const pos=[],uv=[],rgb=[],ids=[];
  function lamp(x,y,z,size,color,strength){
    const n=pos.length/3,c=new T.Color(color);
    for(let j=0;j<4;j++){
      pos.push(x,y,z);uv.push(j<2?-1:1,j%2?1:-1,size);
      rgb.push(c.r,c.g,c.b,strength);
    }
    ids.push(n,n+2,n+1,n+1,n+2,n+3);
  }
  if(i===1||!night&&i===3){
    for(let a=-6;a<=6;a+=2)lamp(a*1.29,6.03+.037*a*a,night?.16:.5,1.55,night?0x55bcff:0xff5c26,.66);
  } else for(const d of [-1,1]){
    if(night){
      lamp(8.31*d,5.36,.79,2.34,0x30e4ff,.54);
      lamp(5.54*d,7.12,.98,2.08,0xff4ecd,.48);
      lamp(2.63*d,9.23,.42,2.06,0xfe4de9,.29);
    }else{
      lamp(4.69*d,6.09,1.28,2.31,0xff5312,.74);
      lamp(6.21*d,6.34,1.21,2.39,0xff7524,.78);
      lamp(8.5*d,7.96,1.82,1.8,0xffa336,.41);
    }
  }
  if(i===0){
    if(night)for(let j=6;j<16;j++)lamp(13.66,3.03,18.52+j*.95,1.14,j%2?0xffad31:0xff4fcc,.59);
    else for(let j=0;j<=6;j++)lamp(14.22,2.47,13.3+j*5,1.92,0xff3916,.73);
  }
  const g=new T.BufferGeometry();g.setIndex(ids);
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('corner',new T.Float32BufferAttribute(uv,3));
  g.setAttribute('tint',new T.Float32BufferAttribute(rgb,4));
  const mat=new T.ShaderMaterial({
    uniforms:{clock},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`
      attribute vec3 corner;
      attribute vec4 tint;
      uniform float clock;
      varying vec2 local;
      varying vec4 light;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        p.xy+=corner.xy*corner.z;
        gl_Position=projectionMatrix*p;
        local=corner.xy;
        float pulse=.9+.1*cos(4.2*clock-1.7*position.x+.61*position.z);
        light=vec4(tint.rgb,tint.a*pulse*(1.-smoothstep(25.,110.,-p.z)));
      }`,
    fragmentShader:`
      varying vec2 local;
      varying vec4 light;
      void main(){
        float r=length(local);
        gl_FragColor=vec4(light.rgb,light.a*max(0.,1.-r)/(1.+18.*r*r));
        #include <colorspace_fragment>
      }`
  });
  loc.add(new T.Mesh(g,mat));
}

export function makeLandmarks(track){
  const g = new T.Group(), spots=[], id=track.id, clock={value:0};
  const paint = new T.MeshPhongMaterial({vertexColors:true,shininess:20,specular:0x3b2a1a,side:T.DoubleSide});
  const light = new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const signs=[['番禺趁墟','','啖啖鲜','','市桥食街','当造荔枝'],['饮茶先啦','一盅两件','西关早茶','即拉肠粉','饮啖茶先','老广茶楼'],['珠江夜市','趁热食喇','海珠宵夜','大排档','夜啲再倾','够晒镬气']];
  [48,.28,.38,.54,.75,.87].forEach((u,i)=>{
    const s=i===0?u:track.length*u,loc=new T.Group();
    g.add(loc);loc.position.copy(track.point(s));loc.rotation.y=track.yaw(s);
    const b=builder(loc,paint,light,id*17+i+19);
    if(id>=3){
      const night=id===4;
      if(i===0){
        const building=new T.Group();
        const mark=night?45:46.5;
        building.position.copy(track.point(mark,night?20.9:25.5));
        building.rotation.y=track.yaw(mark)-(night?.91:1.14);
        building.scale.y=night?.93:.88;
        building.name=night?'江南西 · 露台大排档':'千年古道 · 金瓦寺楼';
        const arch=builder(building,paint,light,id*331);
        (night?rooftop:temple)(arch,building);
        arch.finish();g.add(building);spots.push([mark,building]);
        if(night)foodTerrace(b);
        else templeWall(b);
      }
      if(i===1 || i===3&&!night)garland(b,night);
      else if(night)neonGate(b,loc,['江南西','','江南西','宝业路','宝业路','就到喇'][i],i);
      else stoneGate(b,loc,['北京路','','千年古道','','广府庙会','北京路'][i],i);
      lights(loc,clock,night,i);
    }
    else if(id===1 && (i===0 || i===4))fritters(b);
    else if(i%2===0 || i===5) gate(b,loc,signs[id][i],id,i);
    if(id===0 && (i===1 || i===3)) {
      for(const d of [-1,1]){
        pedestal(b,9.33*d,0x287147);
        (i===3?fruitPile:(d<0?oranges:melon))(b,9.33*d,1.79,0,1.12);
      }
    } else if(id===1) {
      if(i===3)riceRolls(b,loc,-9.86,0);
      else if(i===1 || i===4)tea(b,loc,-1);
      else steamer(b,loc,-9.96, i%2===0?9:0,i===2?2:0);
      if(i===5)tea(b,loc,1);
      else steamer(b,loc,9.96,i%2===0?9:0,i===3?2:1);
    } else if(id===2 && (i===1 || i===3)) {
      steamer(b,loc,-9.96,0,i===3?2:1);
      for(const side of [-1,1]) b.pipe([[8.18,0,side*6],[8.18,5.34,side*6]],.092,0xab2817,7,3);
      b.pipe([[8.18,5.17,-6],[8.18,4.93,0],[8.18,5.17,6]],.063,0xffb443,6,9,true);
      for(let j=-2;j<=2;j++)lantern(b,8.18,4.32+.06*j*j,j*2.74,.55);
    }
    b.finish();billow(loc,clock);spots.push([s,loc]);
  });
  const coast = id===2 ? waterfront(g,track,paint,light):null;
  g.userData.tick=(s,t=0)=>{
    clock.value=t%4096;
    for(const [mark,spot] of spots){
      const d=((mark-s)%track.length+track.length)%track.length;
      spot.visible=d<151||d>track.length-24;
    }
    if(coast)coast(s,t);
  };
  g.userData.tick(0);
  return g;
}

// The far bank has enough azimuthal resolution for a full lap. The lower
// half of the ring reuses the same windows with animated reflection UVs.
function panorama(){
  const canvas=document.createElement('canvas'),W=4096,H=384;
  canvas.width=W;canvas.height=H;
  const c=canvas.getContext('2d'),roll=rng(4481);
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function stroke(path,color,w){
    c.lineWidth=w;c.strokeStyle=color;
    c.beginPath();c.moveTo(...path[0]);for(let i=1;i<path.length;i++)c.lineTo(...path[i]);
    c.stroke();
  }
  function halo(x,y,r,color){
    const a=c.createRadialGradient(x,y,0,x,y,r);
    a.addColorStop(0,color+'a9');a.addColorStop(.36,color+'44');a.addColorStop(1,color+'00');
    rect(x-r,y-r,2*r,2*r,a);
  }
  const boundary=H-6, tx=Math.round(W*(.5+.543/TAU));
  for(let layer=0;layer<3;layer++){
    for(let x=0;x<W;){
      const w=12+Math.floor(roll()*(layer===2?34:25)), ybase=H-3;
      const scale=min(1,abs(x-tx)/141), i=roll();
      const h=Math.floor(18+roll()*(layer===2?88:71)*(.39+.68*scale)*(1+.27*cos(x*.019)));
      const roof=ybase-h;
      const accent=['#ffcfa3','#ffa7ba','#e5faff','#ff5d8b','#69e0ff','#ff795c'][Math.floor(roll()*6)];
      rect(x,roof,w,h,['#a15d85','#704879','#352955'][layer]);
      if(layer===2) {
        rect(x,roof,w*.64,h,'#454985');
        if(i>.64){
          rect(x+4,roof-5,w-8,6,'#303774');
          rect(x+5,roof-6,w-10,2,accent);
          stroke([[x+w*.45,roof-4],[x+w*.45,roof-10-h*.09]],'#f37d9c',1.1);
        }else{
          rect(x,roof,w,2,accent);rect(x,roof,1,h,accent);
        }
        for(let j=3;j<h-1;j+=5){
          if(i<.29){
            rect(x+1,roof+j,w-3,1.6,roll()>.42?'#7893c7':accent);
          }else{
            for(let k=2;k<w-2;k+=4)if(roll()>.42)rect(x+k,roof+j,2,2,roll()>.4?'#fff0b2':accent);
          }
        }
        if(i>.73)halo(x+w*.5,roof,17,accent);
      }
      x+= w+Math.round(roll()*4);
    }
  }
  function bridge(x,span){
    const deck=boundary-9;
    rect(x,deck,span,5,'#31214d');rect(x,deck,span,1.5,'#ffe09e');
    for(let j=0;j<3;j++){
      const pts=[],left=x+j*span/3;
      for(let k=0;k<=28;k++){
        const t=k/28,ax=left+t*span/3,ay=deck-sin(PI*t)*.095*span;
        pts.push([ax,ay]);
        if(k%2===0)stroke([[ax,ay],[ax,deck]],'#ffc5e5',.98);
      }
      stroke(pts,'#eb63be',4.4);stroke(pts,'#fff6ae',1.8);
      rect(left-3,deck,6,11,'#403d6e');
    }
  }
  bridge(tx-286,259);bridge(436,368);bridge(3212,358);
  // Canton Tower: straight lattice beams joining offset elliptical floors.
  const foot=boundary-2, height=211;
  const neon=['#ff7058','#ffc443','#4bffb2','#1fc8ff','#9168fc','#ff54d7','#ff7088'];
  const beam=c.createLinearGradient(tx,foot,tx,foot-height);
  neon.forEach((col,j)=>beam.addColorStop(j/(neon.length-1),col));
  for(let j=0;j<7;j++)halo(tx,foot-height*j/6,39,neon[j]);
  const silhouette=t=>sqrt(7*7+((t-.59)*40)**2);
  for(let j=0;j<=height;j++){
    const t=j/height,r=silhouette(t);
    rect(tx-r,foot-j,2*r,1.1,'#523473');
    if(j%5===0)rect(tx-r,foot-j,2*r,1.28,beam);
  }
  for(let i=-6;i<=6;i++){
    const a=i/6;
    const pts=[];
    for(let j=0;j<=48;j++){
      const t=j/48;
      pts.push([tx+sin(a*PI+t*2.5)*silhouette(t),foot-height*t]);
    }
    stroke(pts,beam,1.66);
  }
  const top=foot-height;
  for(let j=0;j<5;j++)rect(tx-16+j*.45,top-j*2,32-j,1.43,j%2?'#ff79da':'#ffe7ff');
  for(let j=0;j<69;j++){
    const r=(69-j)*.066+.47;
    rect(tx-r,top-9-j,2*r,1.09,j%9===0?'#ffe2ac':j<40?'#64d9ff':'#ff84ac');
  }
  halo(tx,top-77,10,'#ff4fa4');
  rect(tx-1.8,top-79,3.6,3.6,'#ffffff');
  // Pearl River promenade and static clusters of pontoon lamps.
  rect(0,boundary,W,6,'#1e2441');
  for(let x=0;x<W;x+=9){
    const col=roll()>.64?'#ff74cd':'#fee9a9';
    rect(x,boundary+1,4,2,col);
    if(roll()>.57)halo(x,boundary+1,9,col);
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  map.wrapS=T.RepeatWrapping;
  return map;
}

function riverside(group,track,paint,light){
  const stride=track.length/176,chunks=[];
  for(let block=0;block<11;block++){
    const part=new T.Group(), b=builder(part,paint,light,block+1);
    const low=block*16*stride,high=low+16*stride;
    for(let j=0;j<16;j++){
      const s=low+j*stride,p=track.point(s,8.45),q=track.point(s+stride,8.45);
      const {x,z}=p;
      b.pipe([[x,1.04,z],[q.x,1.04,q.z]],.055,0xffb474,6,1,true);
      b.pipe([[x,.83,z],[q.x,.83,q.z]],.056,0x986255,6,1);
      b.band(x,-.03,z,.19,1.24,0xa88069,5);
      b.band(x,1.2,z,.235,.1,0xffbb57,5,true);
      const marker=(j+block)%3;
      if(marker===0){
        b.band(x,1.29,z,.153,.29,0xffffd8,6,true);
        b.band(x,1.57,z,.21,.095,0xff9a4e,5,true);
      } else if(marker===1){
        b.band(x,.86,z,.32,.33,0xae4232,7);
        b.orb(x,1.27,z,.34,.22,.51,0x175237,8,5);
        for(let k=0;k<7;k++){
          const a=A(k/7),r=b.rand()*.082+.071;
          b.orb(x+.24*cos(a),1.44+b.rand()*.18,z+.31*sin(a),r,r,r,k%2?0xff7648:0xf73ca5,5,3,true);
        }
      }
    }
    b.finish();group.add(part);chunks.push([part,low,high]);
  }
  return s=>{
    for(const [part,lo,hi] of chunks){
      const d=((lo-s)%track.length+track.length)%track.length;
      part.visible=d<130||d>track.length-(hi-lo)-13;
    }
  };
}
function waterfront(group,track,paint,light) {
  if(typeof document==='undefined')return null;
  const uTime={value:0}, tickBank=riverside(group,track,paint,light);
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
    uniforms:{uMap:{value:panorama()},uTime},
    vertexShader:`
    varying vec2 vUv;
    void main(){
      vUv=uv;
      vec3 q = position + vec3(cameraPosition.x,0.,cameraPosition.z);
      gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
    }`,
    fragmentShader:`
    uniform sampler2D uMap;
    uniform float uTime;
    varying vec2 vUv;
    void main(){
      vec2 st=vUv;
      float y=st.y;
      if(y<0.0){
        float d=-y;
        float jitter=sin(d*194.+64.*st.x+uTime*2.)+0.4*sin(d*637.-uTime*2.3);
        float ripple=sin(d*416.+st.x*92.+uTime*3.1);
        st.x+=(0.00055+min(d,.65)*.003)*jitter;
        st.y=d*(.85+.15*ripple)+.0035*jitter;
        vec4 mirror=texture2D(uMap,st);
        vec3 base=mix(vec3(.027,.051,.127),vec3(.006,.028,.072),min(1.,d*1.6));
        vec3 lamp=mirror.rgb*mirror.a;
        vec3 water=base*(1.1+jitter*.18) + lamp*(.58+ripple*.27)*exp(-2.8*d);
        water+=vec3(.055,.099,.136)*smoothstep(.93,1.,ripple)*smoothstep(.33,1.0,jitter);
        gl_FragColor=vec4(water,1.);
      }else{
        gl_FragColor=texture2D(uMap,st);
        if(gl_FragColor.a < .0039) discard;
      }
      #include <colorspace_fragment>
    }`
  });
  const p=[],uv=[],idx=[],segments=128;
  for(let i=0;i<=segments;i++){
    const t=i/segments,angle=A(t-.5),x=188*sin(angle),z=-188*cos(angle);
    for(const h of [-173,0,73]){
      p.push(x,h,z);uv.push(t,h/73);
    }
    if(i>0)for(let j=0;j<2;j++){
      const k=(i-1)*3+j;idx.push(k,k+1,k+4,k,k+4,k+3);
    }
  }
  const strip=new T.BufferGeometry();
  strip.setAttribute('position',new T.Float32BufferAttribute(p,3));strip.setAttribute('uv',new T.Float32BufferAttribute(uv,2));strip.setIndex(idx);
  const ring=new T.Mesh(strip,material);
  ring.frustumCulled=false;ring.renderOrder=-8;group.add(ring);
  return (s,t)=>{uTime.value=t%4096;tickBank(s)};
}

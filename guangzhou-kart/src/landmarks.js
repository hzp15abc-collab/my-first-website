// Large, locally modelled food sculptures and the Haizhu waterfront.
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
  return {orb,band,pot,pipe,leaf,rand,finish};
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
function lantern(b,x,y,z,r){
  b.orb(x,y,z,r,r*1.17,r,0xff3725,24,10,true,(p,a,t)=>{
    p[4]=.59+.43*pow(sin(PI*t),2)+cos(12*a)*.17;
    if(t>.32 && t<.68)p[3]=0xff5430;
  });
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

export function makeLandmarks(track){
  const g = new T.Group(), spots=[], id=track.id, clock={value:0};
  const paint = new T.MeshPhongMaterial({vertexColors:true,shininess:20,specular:0x3b2a1a,side:T.DoubleSide});
  const light = new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const signs=[['番禺趁墟','','啖啖鲜','','市桥食街','当造荔枝'],['饮茶先啦','一盅两件','西关早茶','即拉肠粉','饮啖茶先','老广茶楼'],['珠江夜市','趁热食喇','海珠宵夜','大排档','夜啲再倾','够晒镬气']];
  [48,.28,.38,.54,.75,.87].forEach((u,i)=>{
    const s=i===0?u:track.length*u,loc=new T.Group();
    g.add(loc);loc.position.copy(track.point(s));loc.rotation.y=track.yaw(s);
    const b=builder(loc,paint,light,id*17+i+19);
    if(id===1 && (i===0 || i===4))fritters(b);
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

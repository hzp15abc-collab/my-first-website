// Tideblade • the nautilus knight. Each rigid bone is baked as one coloured mesh.
// Local forward is -Z, feet at Y=0. Cloth and sword wakes deform in rig space.
import * as T from './three.module.js';

const {sin,cos,PI,min,max,abs,pow}=Math,TAU=2*PI;
const V=(x,y,z)=>new T.Vector3(x,y,z), sat=n=>max(0,min(1,n));
const ease=n=>{n=sat(n);return n*n*(3-2*n)};
const mix=(a,b,x)=>a+(b-a)*x;
const palette=new Map();
function rgb(n){
  if(!palette.has(n))palette.set(n,new T.Color(n).toArray());
  return palette.get(n);
}
const midnight=0x081234,ink=0x081027,cloth=0x142456,azure=0x2652a0,blue=0x19357d,
      steel=0x5186c3,ice=0xd2f8ff,white=0xfff5d6,shell=0xfafaff,shade=0x92b5d3,
      amber=0xd37d22,gold=0xffbd44,light=0xffeb99,brass=0x935022,cyan=0x21ebff,
      flame=0xff3825,ruby=0xaf0f31,vermilion=0xef2614;
function joint(parent,name,x=0,y=0,z=0){
  const obj=new T.Group();obj.name=name;obj.position.set(x,y,z);parent.add(obj);return obj;
}
function builder(parent,mat){
  const positions=[],colors=[];
  function tri(a,b,c,k){
    positions.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);
    const f=rgb(k);colors.push(...f,...f,...f);
  }
  function q(a,b,c,d,k){tri(a,b,c,k);tri(c,d,a,k)}
  // Connect arbitrary rings including fluted, tilted and scalloped sections.
  function grid(count,segments,at,color){
    let last;
    for(let j=0;j<=count;j++){
      const row=[];
      for(let i=0;i<=segments;i++){
        row.push(at(i,j,i/segments*TAU));
        if(i&&j)q(last[i-1],last[i],row[i],row[i-1],color(i-1,j-1));
      }
      last=row;
    }
  }
  function turn(rows,n=10,bend=null){
    grid(rows.length-1,n,(i,j,t)=>{
      const [y,w,d,,z=0,x=0]=rows[j],p=V(x+w*sin(t),y,z-d*cos(t));
      return bend?bend(p,t,j):p;
    },(i,j)=>rows[j][3]);
  }
  function ball(x,y,z,w,h,d,k,n=10,m=6){
    const rows=[];
    for(let i=0;i<=m;i++){
      const a=PI*(i/m-.5);
      rows.push([y+h*sin(a),w*cos(a),d*cos(a),k,z,x]);
    }turn(rows,n)
  }
  function pipe(path,r,k,sides=6,normal=V(0,0,1)){
    const vecs=path.map((p,j)=>{
      const d=path[min(j+1,path.length-1)].clone().sub(path[max(0,j-1)]).normalize();
      const a=d.clone().cross(abs(d.dot(normal))>.996?V(1,0,0):normal).normalize();
      return [a,d.clone().cross(a).normalize()];
    });
    grid(path.length-1,sides,(i,j,t)=>{
      const [a,b]=vecs[j],w=typeof r==='number'?r:r[j];
      return path[j].clone().addScaledVector(a,w*cos(t)).addScaledVector(b,w*sin(t));
    },(i,j)=>typeof k==='number'?k:k[j]);
  }
  function plate(points,center,k){
    points.forEach((p,i)=>tri(p,points[(i+1)%points.length],center,typeof k==='number'?k:k[i%k.length]));
  }
  function finish(){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.computeVertexNormals();geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,mat);mesh.name=parent.name+' facets';parent.add(mesh);return mesh;
  }
  return {tri,q,grid,turn,ball,pipe,plate,finish};
}

function helmet(head,mat,lit){
  const a=builder(head,mat),e=builder(head,lit);
  // Black glass visor, chin guard and narrow luminous eye slits.
  a.turn([[-.283,0,0,ink],[-.25,.161,.18,midnight,-.039],[-.16,.265,.275,ink,-.048],[-.05,.308,.324,0x102049,-.036],[.089,.287,.30,ink,-.02],[.209,.22,.22,ink],[.25,0,0]],20);
  a.turn([[-.292,0,0,brass,-.09],[-.263,.131,.215,gold,-.087],[-.247,.137,.213,midnight,-.087]],16,(p,t)=>{p.y+=.043*(1-cos(t));return p});
  // A sculpted shell loft. Each meridian is raised at its crest, trimmed in gold.
  const rows=[
    [-.109,.346,.384,-.024,brass],[-.093,.361,.395,-.027,light],[-.078,.364,.4,-.026,gold],
    [-.039,.36,.388,-.021,white],[.055,.368,.37,-.004,shell],[.143,.327,.335,.018,shell],
    [.218,.269,.285,.035,white],[.282,.182,.212,.051,shell],[.315,.095,.135,.066,white],[.337,0,0,.1,white]
  ];
  function dome(t,j){
    const [y,w,d,z]=rows[j],f=cos(t),front=max(0,f),beak=pow(front,14),k=1-j/9;
    const ridge=1+.019*cos(10*t),brow=.257*pow(front,2)-.212*beak;
    return V(w*sin(t)*ridge,y+(brow-.11*max(0,-f))*k,z-d*f*ridge-.105*beak*k)
  }
  a.grid(9,40,(i,j,t)=>dome(t,j),(i,j)=>j>2&&((i+2)%4===0)?(i%8===2?shade:0xc5d6dd):rows[j][4]);
  for(const s of [-1,1]){
    const eye=[V(s*.036,-.082,-.364),V(s*.196,.029,-.285),V(s*.17,-.084,-.315),V(s*.097,-.127,-.35)];
    e.plate(eye,V(s*.116,-.069,-.361),[cyan,0x0abfff,ice,cyan]);
    a.plate([V(s*.28,.05,-.234),V(s*.276,-.11,-.194),V(s*.094,-.26,-.266),V(s*.2,-.115,-.292)],V(s*.258,-.112,-.265),[shade,white,white,gold]);
    // Curled shell ear pieces carry a raised spiral rather than a flat decal.
    const ear=(t,r,x)=>V(s*x,.006+sin(t)*r,.016+cos(t)*r);
    const rim=[[.192,.303,brass],[.188,.338,gold],[.161,.35,white],[.116,.381,white],[.107,.387,amber],[0,.389]];
    a.grid(5,20,(i,j,t)=>ear(t,rim[j][0],rim[j][1]),(i,j)=>j===2&&i%3===0?shade:rim[j][2]);
    const spiral=[],rw=[];
    for(let i=0;i<=28;i++){
      const u=i/28;spiral.push(ear(u*TAU*1.65,.01+.122*u,.39));rw.push(.008+.015*u)
    }
    a.pipe(spiral,rw,white,5,V(1,0,0));
    for(const f of [.59,1.25,2.42,PI]){
      if(f===PI&&s<0)continue;
      const line=rows.slice(2).map((_,j)=>dome(s*f,j+2));
      a.pipe(line,[.004,.009,.012,.011,.008,.007,.004,.001],f===PI?gold:amber,5,V(1,0,0))
    }
    // Three swept fin rays with convex ivory membrane.
    function ray(i,j){
      const u=i/7, tip=j===0?.72:j===1?.617:.52;
      const y=[.494,.274,.096][j];
      return V(s*(.232+u*(.349-j*.051)+sin(u*PI)*.043),.115-j*.065+(y-.115+j*.065)*u+sin(u*PI)*(.079-j*.013),.028+tip*u)
    }
    for(let j=0;j<3;j++){
      const p=Array.from({length:8},(_,i)=>ray(i,j));
      a.pipe(p,[.038,.034,.027,.022,.018,.014,.01,0],j===0?gold:amber,6,V(1,0,0));
      if(j<2)a.grid(7,6,(i,n)=>{
        const u=i/6, v=n/7, f=sin(u*PI);
        const p=ray(n,j).lerp(ray(n,j+1),u);
        p.x+=s*.03*f*v;p.z-=.093*f*v*v;p.y-=.024*f*v;
        return p;
      },(i)=>[light,white,shell,shell,0xb0d7e5,shade][i]);
    }
    for(let i=0;i<3;i++){
      const y=.186-i*.073;
      a.plate([V(s*.24,y,.152),V(s*.291,y-.065,.17),V(s*.302,y+.07,.431),V(s*.20,y+.04,.238)],V(s*.305,y,.286),[shade,white,ice,white]);
    }
  }
  // The rear emblem mirrors the jewel on the chest, framed by feathered gold inlays.
  for(const s of [-1,1]){
    a.pipe([V(0,-.104,.353),V(s*.107,-.039,.347),V(s*.203,.031,.306),V(s*.285,.141,.201)],[.021,.013,.008,.002],[gold,light,gold],6);
    a.plate([V(0,-.183,.327),V(s*.17,-.094,.329),V(s*.216,.041,.29),V(s*.019,-.076,.372)],V(s*.124,-.077,.357),[shade,white,white,light]);
    a.pipe([V(0,-.176,.345),V(s*.198,-.105,.323),V(s*.272,-.047,.286)],[.012,.008,.003],amber);
  }
  a.plate([V(0,.236,.334),V(.082,.058,.411),V(0,-.096,.379),V(-.082,.058,.411)],V(0,.065,.452),[light,gold,amber,gold]);
  e.plate([V(0,.174,.396),V(.044,.058,.437),V(0,-.035,.425),V(-.044,.058,.437)],V(0,.071,.46),[ice,0x138ecb,0x008bb9,cyan]);
  const crest=[[0,-.074,-.546],[0,.083,-.398],[0,.248,-.26],[0,.369,-.084],[0,.445,.169],[0,.359,.113],[0,.326,.237],[0,.214,.371],[0,.04,.421]];
  for(const s of [-1,1]){
    const meridian=crest.map(([x,y,z])=>V(x,y,z));
    const ridge=meridian.map((p,i)=>p.clone().add(V(s*[0,.034,.05,.064,.005,.056,.057,.065,.02][i],i<3?-.009:-.044,i<3?.06:-.057)));
    for(let i=1;i<meridian.length;i++)a.q(meridian[i-1],meridian[i],ridge[i],ridge[i-1],i===5?gold:white);
    a.pipe(ridge,.006,gold,5,V(1,0,0));
  }
  a.finish();e.finish();
}

function torso(body,mat,lit){
  const a=builder(body,mat),e=builder(body,lit);
  a.turn([[-.116,.13,.136,midnight],[.01,.164,.134,blue],[.145,.146,.118,cloth],[.28,.204,.15,azure],[.347,.226,.133,blue],[.395,.151,.131,midnight],[.45,.088,.086,ink],[.456,0,0]],12)
  // Overlapping split faulds.
  for(let i=0;i<9;i++){
    const t=(i+.5)*TAU/9, width=.38;
    const point=(angle,height,w)=>V(sin(angle)*w,height,-cos(angle)*w*.82);
    const drop=.18+.12*(1-cos(t))*.5;
    const edge=[point(t-width,.081,.184),point(t+width,.081,.184),point(t+width,-.107,.27),point(t-.052,-drop,.31),point(t-width,-.096,.267)];
    a.plate(edge,point(t,-.064,.288),[cloth,blue,midnight,blue,azure]);
    a.pipe(edge.slice(1),[.004,.006,.009,.006],gold,4,V(1,0,0));
  }
  a.turn([[.023,.181,.157,brass],[.034,.19,.156,gold],[.05,.191,.157,cloth],[.086,.184,.153,light],[.101,.173,.151,amber],[.106,.157,.14]],12);
  for(const s of [-1,1]){
    const z=v=>s*v;
    for(let i=0;i<3;i++){
      const h=.18+i*.058;
      for(const d of [-1,1])a.pipe([V(0,h-.08,z(.158)),V(d*.113,h-.036,z(.147)),V(d*.182,h,z(.059))],[.004,.011,.004],i===2?light:amber,5);
    }
    a.plate([V(0,.343,z(.176)),V(.076,.235,z(.158)),V(0,.135,z(.161)),V(-.076,.235,z(.158))],V(0,.224,z(.201)),[gold,brass,amber,light]);
    e.plate([V(0,.288,z(.193)),V(.035,.226,z(.19)),V(0,.176,z(.189)),V(-.035,.226,z(.19))],V(0,.229,z(.217)),[ice,cyan,0x06a9eb,cyan]);
  }
  // Collar winds around the shoulders in two overlapping folds.
  for(let i=0;i<2;i++){
    a.turn([[.30,.195,.151,ruby],[.34,.248,.188,vermilion],[.386,.257,.205,flame],[.416,.20,.162,0xff722d],[.423,.09,.09]],16,(p,t)=>{
      p.y+=i*.045+.051*sin(t+i*PI)-.036*cos(t);return p;
    });
  }
  a.ball(-.084,.38,.183,.113,.087,.094,ruby,9,4);
  a.finish();e.finish();
}

function boot(pivot,side,mat){
  const a=builder(pivot,mat);
  a.turn([[-.103,.097,.165,ink,-.052],[-.068,.105,.179,amber,-.052],[-.049,.103,.173,cloth,-.052],[.006,.094,.145,blue,-.034],[.042,.084,.091,midnight],[.075,.078,.079,ink],[.078,0,0]],10,(p,t,j)=>{
    if(j<5)p.y+=.048*pow(max(0,cos(t)),5);return p;
  });
  a.plate([V(0,-.015,-.25),V(-.077,-.031,-.172),V(0,.048,-.069),V(.077,-.031,-.172)],V(0,.018,-.158),[steel,blue,azure,steel]);
  a.pipe([V(-.075,-.033,-.166),V(0,-.015,-.252),V(.075,-.033,-.166)],[.007,.014,.007],gold,6);
  a.finish();
}
function leg(hip,s,mat){
  const thigh=joint(hip,'Hip',.103*s),knee=joint(thigh,'Knee',0,-.31),ankle=joint(knee,'Ankle',0,-.315);
  const a=builder(thigh,mat),b=builder(knee,mat);
  a.turn([[-.342,0,0,ink],[-.318,.069,.069,midnight],[-.22,.079,.085,blue],[-.176,.095,.098,amber],[-.158,.096,.102,cloth],[-.03,.112,.111,midnight],[.015,0,0]],10);a.finish();
  b.turn([[-.322,.08,.078,midnight],[-.259,.087,.082,light],[-.246,.088,.086,blue],[-.119,.113,.108,azure],[-.097,.119,.105,gold],[-.075,.108,.102,midnight],[.018,.082,.084,ink],[.038,0,0]],10)
  b.plate([V(0,.09,-.131),V(.11,-.049,-.055),V(0,-.194,-.129),V(-.108,-.048,-.054)],V(0,-.051,-.162),[azure,cloth,blue,steel]);
  b.pipe([V(-.109,-.048,-.056),V(0,.09,-.131),V(.112,-.049,-.055)],.008,gold,5);
  b.plate([V(-.085,-.075,.068),V(0,-.02,.128),V(.085,-.075,.068),V(0,-.25,.104)],V(0,-.096,.136),[blue,steel,cloth,azure]);
  b.finish();boot(ankle,s,mat);
  return {thigh,knee,ankle,s};
}
function arm(body,s,mat,lit){
  const arm=joint(body,'Shoulder',s*.225,.33),elbow=joint(arm,'Elbow',0,-.242),hand=joint(elbow,'Gauntlet',0,-.241);
  const a=builder(arm,mat),b=builder(elbow,mat),d=builder(hand,mat);
  a.turn([[-.269,0,0,midnight],[-.251,.068,.068,cloth],[-.15,.065,.072,blue],[-.127,.075,.073,amber],[-.112,.079,.077,midnight],[.006,.082,.083,ink],[.054,0,0]],10);
  a.turn([[-.118,.114,.113,gold],[-.092,.129,.127,azure],[-.005,.143,.142,blue],[.039,.124,.125,steel],[.066,.085,.084,gold],[.081,0,0]],10,(p,t)=>{p.y+=.046*sin(t)*s;return p});
  a.plate([V(.088*s,.03,0),V(.098*s,-.04,-.089),V(.21*s,.124,.039),V(.104*s,-.033,.105)],V(.157*s,.035,.017),[white,steel,blue,gold]);
  a.finish();
  b.turn([[-.24,.071,.072,amber],[-.21,.086,.08,gold],[-.185,.09,.09,azure],[-.084,.101,.096,cloth],[-.044,.107,.101,light],[-.025,.086,.084,midnight],[.002,.07,.072,ink]],10);
  b.pipe([V(s*.079,-.209,0),V(s*.098,-.102,.004),V(s*.147,.04,.069)],[.006,.032,.002],gold,6);
  b.finish();
  d.ball(0,-.025,0,.083,.092,.088,midnight);
  for(let i=-1;i<=1;i++)d.ball(s*.051,-.027+i*.034,-.026,.037,.021,.053,i?blue:steel,6,4);
  d.finish();
  return {arm,elbow,hand,s};
}
function aether(elbow,mat,lit){
  const sleeve=joint(elbow,'Tidal cannon',-.072,-.113);
  const a=builder(sleeve,mat),e=builder(sleeve,lit);
  a.turn([[-.357,.042,.042,amber],[-.36,.088,.088,gold],[-.349,.127,.127,light],[-.331,.13,.13,amber],[-.286,.127,.127,brass],[-.27,.121,.121,ink],[-.249,.106,.106,blue],[-.107,.11,.11,amber],[-.077,.148,.148,gold],[-.051,.147,.147,azure],[.058,.114,.114,cloth],[.107,.072,.072,gold],[.129,0,0]],10);
  e.turn([[-.369,0,0,ice],[-.365,.092,.092,cyan],[-.35,.1,.1]],10);
  e.turn([[-.281,.125,.125,cyan],[-.237,.115,.115]],10);
  for(let i=0;i<6;i++){
    const t=i*PI/3,v=(y,r)=>V(sin(t)*r,y,-cos(t)*r);
    a.pipe([v(.076,.102),v(-.064,.147),v(-.216,.112),v(-.325,.124)],[.004,.027,.019,.011],[light,gold,amber],6,V(0,0,1));
  }
  a.finish();e.finish();
  return sleeve;
}
function sabre(hip,mat,lit){
  const blade=joint(hip,'Prism saber'),a=builder(blade,mat),e=builder(blade,lit);
  const axis=(x)=>V(x,0,0);
  a.pipe([-.245,-.21,-.169,-.144,.128,.172,.263,.428,.566].map(axis),
        [0,.066,.036,.034,.038,.078,.078,.043,.004],[gold,amber,gold,midnight,gold,amber,light,gold],8);
  for(let i=0;i<6;i++)a.pipe([axis(-.124+i*.04),axis(-.113+i*.04)],.038,gold,8);
  for(const s of [-1,1]){
    const edge=[V(.149,0,0),V(.16,s*.116,0),V(.252,s*.176,0),V(.379,s*.182,0),V(.28,s*.13,0),V(.261,s*.079,0),V(.506,s*.046,0)];
    a.plate(edge,V(.212,.063*s,.035),[amber,gold,light,gold,amber]);
    a.plate(edge,V(.212,.063*s,-.035),[gold,light,amber]);
    a.pipe([V(.156,s*.059,0),V(.116,s*.161,0),V(.159,s*.255,0)],[.02,.024,.002],light);
    a.pipe([V(.193,s*.049,0),V(.286,s*.109,0),V(.436,s*.083,0),V(.666,s*.067,0)],[.024,.018,.012,.001],[light,gold,amber]);
    e.ball(.21,0,.069*s,.044,.047,.019,cyan,8,5);
  }
  const section=[[.25,.056],[.377,.086],[.535,.107],[.754,.086],[1.25,.056],[1.63,.036],[1.84,0]];
  for(const s of [-1,1])for(const f of [-1,1]){
    e.grid(section.length-1,4,(i,j)=>{
      const [x,w]=section[j],u=[0,.16,.65,.86,1][i];
      return V(x,w*u*s,w*.38*(1-u)*f)
    },(i,j)=>[0x087eaa,s*f>0?0x0df6ed:0x05c7db,0x7dfff7,0xf6ffff][i]);
    for(let i=0;i<4;i++){
      const x=.508+i*.249,w=.08-i*.008;
      e.tri(V(x,s*w,0),V(x+.087,.006*s,.037*f),V(x+.05,s*w*.56,.018*f),ice);
    }
  }
  a.finish();e.finish();return blade;
}
// Indexed ribbons avoid per-frame object creation for semi-transparent blade trails
// and the red silken streamers. All three can be reconstructed after context loss.
function strip(parent,material,n,colors){
  const g=new T.BufferGeometry(),w=colors.length,indices=[],cl=[];
  const pos=new T.BufferAttribute(new Float32Array((n+1)*w*3),3);
  pos.setUsage(T.DynamicDrawUsage);
  for(let i=0;i<=n;i++)for(let j=0;j<w;j++){
    cl.push(...rgb(colors[j]));let k=i*w+j;
    if(i<n&&j<w-1)indices.push(k,k+w,k+1,k+1,k+w,k+w+1)
  }
  g.setAttribute('position',pos);g.setAttribute('color',new T.Float32BufferAttribute(cl,3));g.setIndex(indices);
  const m=new T.Mesh(g,material);m.frustumCulled=false;parent.add(m);m.name='Wake';return {m,pos,n,w};
}
function streamers(body){
  const silk=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const tails=[strip(body,silk,19,[0xffb04f,flame,0xf62910,vermilion,ruby,0x8d1025]),strip(body,silk,15,[0xff6d30,flame,0xc50026,ruby,0x800e2c])];
  return (t,speed,air)=>{
    for(let k=0;k<tails.length;k++){
      const {pos,n,w}=tails[k];
      for(let i=0;i<=n;i++){
        const u=i/n,v=t*(4+speed*4)-u*7.6+1.7*k,
          x=-.062-(.973-.49*k)*u+.128*u*sin(v*.85)+.089*u*cos(v*1.3),
          y=.389-(.238+.242*k)*u+.164*sin(v)*u+(.436*speed+.16*air)*u,
          z=.165+(.59+speed*.51-.11*k)*u+.107*sin(v*.91)*u,
          a=.41*sin(v*1.25+2*k)+.27*k-.15,
          width=(.091-.029*k)*(.94+.27*sin(u*6.8))*(1-.4*u)*(1-.72*ease((u-.81)*5));
        for(let j=0;j<w;j++){
          const f=j/(w-1)*2-1,r=width*f;
          pos.setXYZ(i*w+j,x+r*sin(a),y+r*cos(a),z+r*sin(a)-f*f*.016);
        }
      }
      pos.needsUpdate=true;
    }
  }
}
function wake(hip){
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.77,blending:T.AdditiveBlending,depthWrite:false});
  const {m,pos,n,w}=strip(hip,mat,33,[0x001829,0x167bb2,0x33fffb,0xfaffff,0x437eff,0x003648]);
  m.renderOrder=3;mat.forceSinglePass=true;
  return (phase,combo,start,turn,slope)=>{
    m.visible=phase>.06&&phase<.87;
    if(!m.visible)return;
    const f=ease((phase-.043)/.407),end=ease((phase-.235)/.636);
    mat.color.setHex(combo===3?0xffc55a:0xffffff);
    mat.opacity=(1-end)*.99;
    for(let i=0;i<=n;i++){
      const u=i/n,a=start+turn*mix(end,f,u),
      dx=cos(a)*cos(slope),dy=cos(a)*sin(slope),dz=-sin(a);
      for(let j=0;j<w;j++){
        const r=2.157-(1-u)*.133+(j===5?.064:j===4?.031:j===3?0:j===2?-.068:j===1?-.221:-.832)*u;
        pos.setXYZ(i*w+j,dx*r,.327+dy*r,dz*r);
      }
    }
    pos.needsUpdate=true;
  }
}
export function hero(){
  const root=new T.Group();root.name='Nautilus knight';
  const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:26,specular:0x252c3e});
  const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const hip=joint(root,'Balance',0,.726),body=joint(hip,'Cuirass'),head=joint(body,'Nacre helm',0,.677,-.028);
  helmet(head,mat,lit);torso(body,mat,lit);
  const legs=[leg(hip,-1,mat),leg(hip,1,mat)],arms=[arm(body,-1,mat,lit),arm(body,1,mat,lit)];
  const gun=aether(arms[0].elbow,mat,lit),blade=sabre(hip,mat,lit),scarf=streamers(body),arc=wake(hip);
  // The sword hand is a two-link chain. Solve its arc in chest coordinates so the
  // wrist stays on the hilt throughout cuts, aerial attacks and the spin recovery.
  const axis=V(0,-1,0),goal=V(),reach=V(),pole=V(),offset=V(),face=V();
  const inv=new T.Quaternion(),upper=new T.Quaternion(),lower=new T.Quaternion();
  function swingArm(arm,elbow,theta,slope,weight){
    const x=cos(theta);
    goal.set(.568*x*cos(slope),.327+.568*x*sin(slope),-.568*sin(theta));
    inv.copy(body.quaternion).invert();
    reach.copy(goal).sub(body.position).applyQuaternion(inv).sub(arm.position);
    const d=min(.481,max(.035,reach.length()));
    reach.normalize();
    pole.set(.69,-1,.31);pole.addScaledVector(reach,-pole.dot(reach)).normalize();
    const m=(.242*.242-.241*.241+d*d)/(2*d);
    offset.copy(reach).multiplyScalar(m).addScaledVector(pole,Math.sqrt(max(0,.242*.242-m*m)));
    face.copy(reach).multiplyScalar(d).sub(offset).normalize();
    upper.setFromUnitVectors(axis,offset.normalize());
    lower.setFromUnitVectors(axis,face).premultiply(inv.copy(upper).invert());
    arm.quaternion.slerp(upper,weight);elbow.quaternion.slerp(lower,weight);
  }
  let stride=0;
  function update(p,t,dt){
    const run=sat((p.speed||0)/7),air=p.ground===false,q=sat(p.phase||0),flash=sat(p.flash||0),
      leap=air?sat((p.vy||0)/8):0,comb=p.combo||1,
      slash=p.action==='sword',dash=p.action==='dash',fire=p.action==='cannon',
      pulse=sin(PI*q),swing=slash?ease((q-.043)/.407):0,
      engage=slash?ease(q/(comb===2?.156:.087))*(1-ease((q-.556)/.444)):0,
      brace=fire?(1-ease((q-.737)/.263)):0,
      recoil=fire?sin(PI*sat(q*2.4)):0,
      start=comb===2?3.413:comb===3?-1.106:-.306,
      turn=comb===2?-3.683:comb===3?TAU:3.459,
      roll=comb===2?-.366:comb===3?.078:.298,theta=start+turn*swing;
    stride+=(dt||0)*(5+run*10.3);const step=sin(stride),bob=cos(stride*2);
    mat.emissive.setRGB(flash*1.9,flash*.9,flash*.55);
    hip.position.y=.721+run*(-.039-.052*bob)+(air?.059:0)-(dash?.145*pulse:0)-.061*engage;
    body.rotation.set(-run*.242+(dash?-.72*pulse:0)+recoil*.13-.12*engage,
      run*.183*step*(1-engage)+engage*(comb===3?theta-.286:theta*.686-.204)+
      (comb===3&&slash&&q>.55?TAU*(1-engage):0)+.186*brace,.08*run*step-.17*engage*cos(theta),'YXZ');
    head.rotation.set(.16*run+.035*sin(t*3)+leap*.16,
      comb===3&&slash?-.144*engage:-.43*body.rotation.y,.06*sin(t*2.3));
    body.position.y=.009*sin(t*3.66);
    for(const {s,thigh,knee,ankle} of legs){
      // A planted ankle follows a horizontal stance phase and a raised return
      // arc. The law of cosines keeps each pair of leg bones joined at the knee.
      const f=step*s,returnArc=max(0,cos(stride)*s),glide=dash?pulse:0;
      const spread=s*(.132+.151*engage+.094*run);
      const forward=air?(s>0?.278:-.215):mix(.049*s+run*.298*f+.057*s*engage,s*.30,glide);
      const lift=air?(s>0?.32:.127):run*(1-glide)*(.214*returnArc*returnArc+.063*pow(abs(f),8));
      const height=(hip.position.y-.106-lift)/cos(spread);
      const reach=min(.62495,Math.hypot(height,forward));
      const bend=-Math.acos(max(-1,min(1,(reach*reach-.31*.31-.315*.315)/(2*.31*.315))));
      const swing=Math.atan2(forward,height)-Math.atan2(.315*sin(bend),.31+.315*cos(bend));
      thigh.rotation.set(swing,0,spread,'ZXY');knee.rotation.x=bend;
      ankle.rotation.set(-swing-bend-.47*lift-.061*run*returnArc,-s*.12,-spread,'XZY');
    }
    for(const {s,arm,elbow} of arms){
      const left=s<0,aim=left?brace:0,melee=left?0:engage;
      const pitch=-run*.634*s*step-.171-.52*engage-(dash?.837*pulse:0);
      arm.rotation.set(mix(pitch,1.37+(p.aimPitch||0)+.103*recoil,aim),
        aim*.056-melee*.538*cos(theta),s*(.244+.109*run+.27*Number(air)+.37*engage)*(1-aim),'YXZ');
      elbow.rotation.x=mix(.484+run*.47+.744*melee,.21+.136*recoil,aim);
      if(!left){
        if(melee>0)swingArm(arm,elbow,theta,roll,melee);
        blade.position.copy(arms[1].hand.position).applyQuaternion(elbow.quaternion).add(elbow.position)
          .applyQuaternion(arm.quaternion).add(arm.position).applyQuaternion(body.quaternion).add(body.position);
      }
    }
    const ready=.187-run*.86-(air?.37:0)-(dash?.96*pulse:0);
    blade.rotation.set(.033*sin(t*4),mix(ready+(comb===3&&slash&&q>.55?TAU:0),theta,engage),mix(-.228+run*.189+.044*sin(t*3),roll,engage),'ZYX');
    gun.scale.setScalar(.62+brace*.38);
    gun.position.y=-.087-brace*.092+recoil*.051;
    scarf(t,run+.15*engage,leap);arc(slash?q:0,comb,start,turn,roll);
  }
  update({ground:true},0,0);
  return {root,update};
}

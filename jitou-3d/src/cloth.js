// Parametric garment patterns. Each rigid section is baked to one coloured mesh;
// rings are cut along y and graded in the front/back direction independently.
import * as T from 'three';
const {sin,cos,PI}=Math;
const palette={
  jiba:[0xe68c59,0xd7d6e0,0x34323d,1.045],
  linghun:[0xe79265,0x222032,0x312e3c,1.01],
  nansha:[0xe99162,0x114bd4,0x343440,.98],
  liangguan:[0xf09e73,0x242636,0x252632,1.055],
  kun:[0xffb48d,0x181725,0xb19899,.945],
  maoshen:[0xe99d6f,0x222031,0x2c283a,.93],
  chaoluoming:[0xe28a58,0xcc2017,0x312b35,1.08],
  baolong:[0xe59968,0x24202a,0x28252d,1.01],
};
const c=(hex,scale=1)=>new T.Color(hex).multiplyScalar(scale);
const vect=(x,y,z)=>new T.Vector3(x,y,z);
function sculpt(mat){
  let positions=[],index=[],colors=[];
  function point(x,y,z,color){
    positions.push(x,y,z);
    colors.push(color.r,color.g,color.b);
  }
  // Profile [y, lateral radius, sagittal radius, depth shift, local brightness, x shift].
  function form(tone,rings,n=16,bend=0,weave=0){
    if(bend){
      const dense=[];
      for(let i=0;i<rings.length-1;i++){
        const a=rings[i], b=rings[i+1];
        dense.push(a);
        if(Math.abs(a[0]-b[0])>.043)dense.push([0,1,2,3,4].map(k=>{
          const def=k===4?1:0;
          return ((a[k]??def)+(b[k]??def))*.5;
        }));
      }
      dense.push(rings.at(-1));rings=dense;
    }
    const initial=positions.length/3,ascending=rings.at(-1)[0]>rings[0][0];
    rings.forEach(([h,w,d=w,offset=0,shade=1,shift=0],j)=>{
      for(let i=0;i<n;i++){
        const a=i*2*PI/n,s=sin(a),z=cos(a);
        const phi=a*5+8*h+1.5*z;
        const ripple=(.48*sin(73*h+1.9*sin(a*3+2*h))+.26*cos(phi)+.26*sin(phi*2.01+1))*bend;
        const r=1+ripple;
        let k=shade*(1+ripple*3.4);
        // Dyed seams and cloth shading.
        if(bend && (i===n*.25||i===n*.75))k*=.76;
        if(weave && (j*17+i*7)%13===1)k*=1.6;
        const tint=c(tone,k);
        point(shift+w*r*s,h+bend*.16*z*sin(2*a+26*h),offset+d*r*z,tint);
      }
    });
    function tri(a,b,d){if(ascending)index.push(a,b,d);else index.push(a,d,b)}
    for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){
      const a=initial+j*n+i,b=initial+j*n+(i+1)%n;
      tri(a,b,a+n);tri(b,b+n,a+n);
    }
    // Raised micro-sequins. Their centers ride the triangulated surface, not the
    // unwrinkled profile. Both formal jackets use this; shirt lining is matte.
    if(weave){
      const sample=i=>vect().fromArray(positions,3*i);
      for(let j=1;j<rings.length-2;j++)for(let i=0;i<n;i++){
        if((j*29+i*19)%7<3)continue;
        const a=initial+j*n+i,b=initial+j*n+(i+1)%n;
        const center=sample(a).lerp(sample(b+n),.5);
        const theta=2*PI*(i+.5)/n;
        const radius=.0025+((j*7+i*9)%5)*.0012;
        const u=vect(cos(theta)*radius,0,-sin(theta)*radius),v=vect(0,radius*1.6,0);
        center.x+=.003*sin(theta);center.z+=.003*cos(theta);
        const ix=positions.length/3;
        const tint=c(weave,.44+((i*31+j*7)%13)*.105);
        for(const tangent of [u,v,u,v]){
          // First two corners must have the opposite winding to the latter pair.
          const sign=positions.length/3-ix<2?1:-1;
          point(center.x+tangent.x*sign,center.y+tangent.y*sign,center.z+tangent.z*sign,tint);
        }
        index.push(ix,ix+1,ix+2,ix+2,ix+3,ix);
      }
    }
    const end=initial+n*(rings.length-1);
    for(let j=1;j<n-1;j++){tri(initial,initial+j+1,initial+j);tri(end,end+j,end+j+1);}
  }
  function detail(shape,x,y,z,tone,rx=0,ry=0,rz=0){
    shape.rotateX(rx);shape.rotateY(ry);shape.rotateZ(rz);
    const i0=positions.length/3,att=shape.attributes.position;
    for(let i=0;i<att.count;i++)point(x+att.getX(i),y+att.getY(i),z+att.getZ(i),c(tone));
    if(shape.index)for(const i of shape.index.array)index.push(i0+i);
    else for(let i=0;i<att.count;i++)index.push(i0+i);
    shape.dispose();
  }
  function oval(tone,x,y,z,rx,ry,rz,angle=0,n=10){
    detail(new T.SphereGeometry(1,n,7).scale(rx,ry,rz),x,y,z,tone,0,0,angle);
  }
  function pipe(tone,points,r=.005) {
    const curve=new T.CatmullRomCurve3(points.map(p=>vect(...p)));
    detail(new T.TubeGeometry(curve,points.length*2,r,5,false),0,0,0,tone);
  }
  function panel(tone,points){
    const off=positions.length/3;
    for(const p of points)point(...p,c(tone));
    for(let i=0;i<points.length-2;i++)index.push(off,off+i+1,off+i+2);
  }
  function bake(g){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setIndex(index);geo.computeVertexNormals();geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,mat);
    mesh.name='cut_'+g.name;mesh.castShadow=true;mesh.receiveShadow=true;
    g.add(mesh);positions=[];index=[];colors=[];
  }
  return {form,oval,pipe,panel,detail,bake};
}
export function garments(id,trunk,pelvis,links){
  const [skin,top,pants,width]=palette[id]||palette.jiba;
  const suit=id==='baolong'||id==='liangguan',kun=id==='kun',cat=id==='maoshen',singer=id==='chaoluoming';
  const formal=suit||singer;
  const weave=singer?0xf9a71f:id==='baolong'?0xc79b4e:0;
  const light=0xefedf1,black=0x15151f,gold=0xf6b648;
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.025,side:T.DoubleSide});
  const {form,oval,pipe,panel,detail,bake}=sculpt(mat);
  const dark=(tone,n=.63)=>c(tone,n).getHex();
  const chest=[
    [suit?-.088:-.003,.236,.177,0,.81],[.014,.243,.176,0,.8],
    [.025,.234,.172,0,.54],[.048,.234,.165],[.079,.228,.157,-.001,.76],
    [.11,.212,.142,0,.84],[.134,.221,.146],[.158,.207,.135,.005,.72],
    [.208,.208,.141,.004,.87],[.255,.214,.144,.009,.83],
    [.303,.22,.143,.007,.96],[.328,.219,.14,.006,.72],[.36,.226,.149],
    [.397,.23,.15],[.439,.247,.153,.003,.94],[.486,.259,.163,.004,1.04],
    [.548,.263,.158,.003,1.04],[.601,.266,.137,-.004],[.633,.249,.108,-.005],
    [.651,.198,.098,-.003],[.688,.095,.09,-.005,.85]];
  form(top,chest,32,.066,weave);
  // Neck and fitted rib neckline.
  form(skin,[[.606,.105,.096,.002,.50],[.655,.091,.089,.003,.70],[.735,.078,.08,.006,.69],[.806,.087,.083,.005,.49]]);
  if(!formal)form(top,[[.632,.13,.129,.001,.58],[.652,.117,.117],[.674,.113,.11,.003,1.18],[kun?.74:.692,.103,.094,.006,.61]],24);
  trunk.scale.x=width;
  if(suit){
    // Open jacket across a pressed undershirt.
    form(light,[[.025,.051,.03,.167,.67],[.132,.073,.033,.152,.9],[.3,.098,.036,.151],[.50,.117,.05,.148],[.593,.118,.056,.12],[.649,.093,.037,.102,.81]]);
    for(const s of [-1,1]){
      panel(light,[[s*.008,.58,.192],[s*.104,.54,.195],[s*.093,.666,.131],[s*.052,.687,.109]]);
      panel(dark(top,1.62),[[s*.058,.30,.186],[s*.16,.53,.163],[s*.112,.557,.183],[s*.181,.605,.144],[s*.092,.666,.111]]);
      pipe(dark(top,.55),[[s*.09,.65,.137],[s*.107,.54,.188],[s*.061,.30,.183],[s*.043,.03,.187]],.006);
      oval(black,s*.122,.205,.113,.061,.01,.013,.16*s);
    }
    panel(dark(skin,.8),[[-.059,.668,.149],[0,.578,.20],[.06,.667,.149]]);
    if(id==='baolong'){
      pipe(gold,[[-.066,.652,.143],[0,.468,.209],[.073,.644,.149]],.005);
      detail(new T.BoxGeometry(.022,.047,.01),0,.446,.21,gold);
    }
  }
  if(singer){
    for(const s of [-1,1])panel(dark(top,.69),[[s*.018,.607,.163],[s*.142,.536,.151],[s*.11,.651,.115],[s*.071,.68,.102]]);
    for(let j=0;j<5;j++)oval(gold,0,.14+j*.093,.168,.008,.008,.004);
  }
  if(kun){
    for(const s of [-1,1]) {
      const shoulder=[[.103,.082,.146],[.124,.28,.132],[.153,.51,.148],[.154,.623,.113],[.155,.666,0],[.158,.612,-.116],[.127,.284,-.133],[.096,.08,-.143]];
      for(let j=0;j<shoulder.length-1;j++){
        const [x,y,z]=shoulder[j],[x2,y2,z2]=shoulder[j+1];
        panel(0xd8c6c5,[[s*(x-.022),y,z],[s*(x+.022),y,z],[s*(x2+.022),y2,z2],[s*(x2-.022),y2,z2]]);
      }
      detail(new T.BoxGeometry(.052,.022,.012),s*.104,.139,.157,0x938183);
    }
    pipe(0xcabdb9,[[-.15,.632,.117],[0,.565,.18],[.17,.636,.112]],.0035);
    form(pants,[[-.009,.26,.193],[.098,.245,.174],[.113,.244,.172,0,.7],[.12,.241,.172],[.131,.236,.169,0,.82]]);
  }
  if(cat){
    oval(light,0,.488,.178,.056,.035,.009);
    for(const s of [-1,1]){
      panel(light,[[s*.015,.51,.189],[s*.042,.543,.189],[s*.047,.488,.189]]);
      oval(black,s*.018,.491,.191,.006,.007,.003);
    }
    oval(0xed7db5,0,.481,.191,.007,.004,.003);
  }
  bake(trunk);
  form(pants,[[-.177,.04,.046,0,.63],[-.155,.135,.112,0,.87],[-.12,.191,.152,0,.88],[-.078,.217,.164,-.003,1.1],[-.043,.223,.162,0,1.1],[-.012,.223,.15,0,.94],[.006,.211,.135,-.01,.82],[.043,.191,.115,-.01,.62]],24,.03);
  
  
  bake(pelvis);
  for(const l of links) {
    const s=l.side;
    form(pants,[[.034,.048,.059,.0,.88],[-.012,.105,.123],[-.053,.124,.141],[-.13,.122,.148,.002,.94],[-.195,.116,.129],[-.26,.113,.128,.004,.87],[-.32,.104,.118],[-.39,.105,.112,.004,.83],[-.417,.113,.124],[-.456,.097,.111,.003,.69],[-.483,.105,.118],[-.517,.091,.102],[-.557,.052,.065,0,.65]],20,.061);
    if(cat)for(const z of [-.02,.016])pipe(0xea5c95,[[s*.12,0,z],[s*.12,-.2,z],[s*.107,-.42,z],[s*.094,-.52,z]],.011);
    bake(l.thigh);
    form(pants,[[.081,.073,.072,0,.6],[.028,.098,.108],[-.038,.099,.106,.002,.76],[-.072,.108,.114,-.001],[-.135,.112,.114,-.014,.89],[-.21,.102,.115,-.015],[-.272,.096,.106,-.01],[-.31,.087,.098,.002,.86],[-.36,.087,.096,0,.93],[-.397,.088,.105,.006],[-.415,.08,.093,0,.7],[-.442,.092,.109,.01],[-.475,.081,.096,.012,.72]],20,.068);
    if(cat)for(const z of [-.02,.016])pipe(0xea5c95,[[s*.097,0,z],[s*.11,-.13,z],[s*.091,-.34,z],[s*.087,-.464,z]],.011);
    bake(l.calf);
    form(light,[[-.1,.068,.159,.079,.54],[-.093,.079,.172,.074,.86],[-.08,.085,.179,.074,1.05],[-.073,.085,.181,.074,.84],[-.064,.085,.182,.074,1.1],[-.057,.08,.171,.074,.98]],20);
    form(kun||suit||cat?black:0xc7c7d0,[[-.062,.083,.18,.075],[-.041,.085,.178,.073],[-.019,.084,.162,.059],[.007,.079,.129,.034],[.039,.078,.105,.01],[.055,.08,.087,-.005],[.062,.068,.079,-.005,.79]],20);
    for(let j=0;j<4;j++)pipe(kun||suit||cat?light:0x474653,[[-.043,.04-j*.014,.094+j*.025],[.003,.059-j*.016,.101+j*.025],[.043,.04-j*.014,.094+j*.025]],.004);
    for(const sign of [-1,1])pipe(cat?0xf96eab:kun||suit?light:0x3a3c47,[[sign*.064,.004,-.032],[sign*.086,-.03,.074],[sign*.077,-.026,.145]],.009);
    bake(l.shoe);
    const long=suit||kun;
    if(!long)form(skin,[[-.135,.074,.079],[-.20,.08,.081,0,.57],[-.239,.08,.082,0,.68],[-.272,.079,.079],[-.308,.067,.067],[-.36,.065,.064],[-.395,.044,.049,0,.90]]);
    oval(long?top:skin,0,-.359,0,long?.084:.069,long?.083:.065,long?.086:.067);
    const end=long?-.369:singer?-.287:-.228;
    form(top,[[.085,.036,.048],[.058,.074,.088],[.028,.097,.102],[-.021,.105,.109],[-.065,.105,.113],[-.099,.098,.114],[-.135,.094,.104],[-.163,.1,.109],[end+.034,.093,.099,0,.74],[end+.014,.102,.105],[end,.099,.103,0,.75]],20,.073,weave);
    bake(l.arm);
    form(skin,[[.034,.046,.045],[.008,.066,.066],[-.041,.075,.072],[-.093,.075,.076],[-.162,.067,.068],[-.224,.058,.06],[-.294,.049,.05],[-.336,.046,.046,0,.88],[-.36,.048,.046],[-.402,.045,.046]],16);
    if(long){
      form(top,[[.016,.083,.084],[-.07,.093,.094],[-.115,.089,.094],[-.187,.084,.086],[-.218,.083,.083,0,.74],[-.235,.085,.086],[-.284,.079,.079],[-.318,.076,.076,0,.69],[-.344,.077,.077]],16,.079,weave);
      form(kun?top:light,[[-.338,.064,.066],[-.366,.061,.063]]);
    }
    if(cat||id==='linghun')form(cat?0xe94590:0x18162c,[[-.286,.058,.058],[-.327,.058,.058]]);
    bake(l.forearm);
    oval(skin,0,.015,0,.069,.068,.048);
    for(let j=0;j<4;j++){
      const x=(j-1.5)*.031;
      oval(skin,x,-.024+Math.abs(x)*.18,.003,.019,.045,.043);
      oval(dark(skin,.80),x,-.031+Math.abs(x)*.18,.038,.018,.027,.022);
    }
    oval(skin,s*.037,.012,.046,.026,.053,.025,-s*.68);
    bake(l.fist);
  }
  return {width};
}

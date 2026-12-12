// Parametric garment patterns. Each rigid section is baked to one coloured mesh;
// rings are cut along y and graded in the front/back direction independently.
import * as T from 'three';
import {textile} from './tailoring.js';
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
function sculpt(mat,atlas){
  let uvs=[],seam=[],joints=[];
  let positions=[],index=[],colors=[];
  function point(x,y,z,color,uv){
    if(uvs)uvs.push(...(uv||[.5,.048]));
    positions.push(x,y,z);
    colors.push(color.r,color.g,color.b);
  }
  // Profile [y, lateral radius, sagittal radius, depth shift, local brightness, x shift].
  function form(tone,rings,n=16,bend=0,weave=0,shirt=false,hem=tone){
    if(bend){
      const dense=[];
      for(let i=0;i<rings.length-1;i++){
        const a=rings[i], b=rings[i+1];
        dense.push(a);
        if(Math.abs(a[0]-b[0])>.051)dense.push([0,1,2,3,4,5].map(k=>{
          const def=k===4?1:0;
          return ((a[k]??def)+(b[k]??def))*.5;
        }));
      }
      dense.push(rings.at(-1));rings=dense;
    }
    const initial=positions.length/3,ascending=rings.at(-1)[0]>rings[0][0];
    const stride=shirt?n+1:n;
    const next=(j,i)=>initial+j*stride+(shirt?i:i%n);
    rings.forEach(([h,w,d=w,offset=0,shade=1,shift=0],j)=>{
      for(let i=0;i<stride;i++){
        const a=(i/n-(shirt?.25:0))*2*PI,s=sin(a),z=cos(a);
        // Bias folds toward the side seam and the point of compression.
        const phi=a*5+7*h+1.7*z;
        const fold=sin(h*76+2.3*sin(a*2+2*h)+cos(3*a-7*h));
        const weight=shirt?.45+.40*s*s+.28*cos(11*h-.5):1;
        const fade=Math.min(1,j*.6,(rings.length-1-j)*.6);
        const ripple=weight*fade*(.53*fold+.27*cos(phi)+.2*sin(phi*2+1))*bend;
        const r=1+ripple;
        let k=shade*(1+ripple*3.6);
        if(bend&&!shirt&&(i===n*.25||i===n*.75))k*=.77;
        if(weave && (j*17+i*7)%13===1)k*=1.3;
        const tint=c(shirt&&atlas?0xffffff:tone,k);
        const y=h+fade*bend*.12*z*sin(2*a+19*h);
        point(shift+w*r*s,y,offset+d*r*z,tint,shirt?[i/n,(64+320*h)/288]:null);
      }
      if(shirt)seam.push([next(j,0),next(j,n)]);
    });
    function tri(a,b,d){if(ascending)index.push(a,b,d);else index.push(a,d,b)}
    for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){
      const a=next(j,i),b=next(j,i+1);
      tri(a,b,a+stride);tri(b,b+stride,a+stride);
    }
    // Raised micro-sequins. Their centers ride the triangulated surface, not the
    // unwrinkled profile. Both formal jackets use this; shirt lining is matte.
    if(weave){
      const sample=i=>vect().fromArray(positions,3*i);
      for(let j=1;j<rings.length-2;j++)for(let i=0;i<n;i++){
        if((j*29+i*19)%7<3)continue;
        const a=next(j,i),b=next(j,i+1);
        const center=sample(b).lerp(sample(a+stride),.5);
        const theta=2*PI*((i+.5)/n-(shirt?.25:0));
        const radius=.002+((j*7+i*9)%5)*.001;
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
    // Discrete end caps keep the rim normals independent of the cap plane.
    for(const j of [0,rings.length-1]){
      const start=positions.length/3;
      for(let i=0;i<n;i++){
        const p=3*next(j,i);
        point(positions[p],positions[p+1],positions[p+2],c(j?tone:hem,j?.84:.87));
      }
      for(let i=1;i<n-1;i++)if(j)tri(start,start+i,start+i+1);else tri(start,start+i+1,start+i);
    }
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
    detail(new T.SphereGeometry(1,n,n<10?5:7).scale(rx,ry,rz),x,y,z,tone,0,0,angle);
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
  // Round the overlapping parts of each joint toward the same sphere.
  // Their normals remain in agreement as the limb bends without a per-frame
  // mesh update. The trim and seam geometry added afterwards stays crisp.
  function joint(centre,blend,lateral=0,vertical=1){
    joints.push({stop:positions.length/3,centre,blend,lateral,vertical});
  }
  function bake(g){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setIndex(index);geo.computeVertexNormals();geo.computeBoundingSphere();
    for(const {stop,centre,blend,lateral,vertical} of joints){
      const {normal,position}=geo.attributes;
      const direction=vect(),original=vect();
      for(let i=0;i<stop;i++){
        direction.fromBufferAttribute(position,i);
        direction.y-=centre;
        const weight=T.MathUtils.clamp(1+direction.y/blend,0,1);
        if(weight>0){
          direction.x+=lateral;direction.y*=vertical;
          original.fromBufferAttribute(normal,i).lerp(direction.normalize(),weight).normalize();
          normal.setXYZ(i,original.x,original.y,original.z);
        }
      }
    }
    joints=[];
    let surface=mat;
    if(uvs){
      if(atlas){
        geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
        surface=mat.clone();surface.map=atlas;
      }
      const norm=geo.attributes.normal;
      for(const [left,right] of seam){
        const n=vect().fromBufferAttribute(norm,left).add(vect().fromBufferAttribute(norm,right)).normalize();
        for(const pos of [left,right])norm.setXYZ(pos,n.x,n.y,n.z);
      }
      uvs=null;seam=null;
    }
    const mesh=new T.Mesh(geo,surface);
    mesh.name='cut_'+g.name;mesh.castShadow=true;mesh.receiveShadow=true;
    g.add(mesh);positions=[];index=[];colors=[];
  }
  return {form,oval,pipe,panel,detail,bake,joint};
}
export function garments(id,trunk,pelvis,links){
  const [skin,top,pants,width]=palette[id]||palette.jiba;
  const suit=id==='baolong'||id==='liangguan',kun=id==='kun',cat=id==='maoshen',singer=id==='chaoluoming';
  const formal=suit||singer;
  const weave=singer?0xf9a71f:id==='baolong'?0xc79b4e:0;
  const light=0xefedf1,black=0x15151f,gold=0xf6b648;
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.025,side:T.DoubleSide});
  const {form,oval,pipe,panel,detail,bake,joint}=sculpt(mat,textile(id,top));
  const dark=(tone,n=.63)=>c(tone,n).getHex();
  const chest=[
    [suit?-.032:.003,.245,.184,-.004,.8],[suit?-.023:.011,.245,.183,-.003,.98],
    [.027,.238,.175,-.003,.83],[.045,.232,.168,-.002],[.077,.223,.157,-.002,.87],
    [.104,.212,.148,-.001,.79],[.123,.214,.148],[.16,.205,.14,.002,.82],
    [.204,.2,.137,.002,.95],[.261,.209,.145,.003,.94],
    [.31,.221,.149,.004],[.367,.232,.153,.004],
    [.414,.244,.157,.006],[.469,.252,.159,.006,1.04],
    [.513,.257,.158,.004,1.04],[.548,.256,.153,-.002],[.591,.254,.14,-.007],
    [.614,.24,.128,-.007],[.633,.217,.117,-.008],
    [.661,.148,.097,-.006],[.683,.098,.088,-.004,.83]];
  form(top,chest,32,formal?.031:.053,weave,true,kun?pants:top);
  // Neck and fitted rib neckline.
  form(skin,[[.606,.105,.096,.002,.50],[.655,.091,.089,.003,.70],[.735,.078,.08,.006,.69],[.806,.087,.083,.005,.49]]);
  const trim=id==='nansha'?0xfcb839:cat?0xf477b0:id==='linghun'?0x508ce3:id==='jiba'?0x61677f:singer?gold:0x484457;
  if(!formal){
    form(top,[[.637,.139,.109,-.004,.85],[.653,.13,.114,-.005,.7],[.659,.128,.114,-.005,1.08],[.67,.119,.109,-.003,1.03],[kun?.738:.694,.098,.092,.005,.76]],24);
  }else{
    form(top,[[.648,.139,.126,-.006,.73],[.669,.118,.115,-.004,1.3],[.704,.101,.096,.003,1.14]],24);
    if(suit)form(light,[[.697,.103,.096],[.715,.098,.091]],20);
  }
  trunk.scale.x=width;
  if(suit){
    // Bound lapels overlap a shaped placket. Two separate notches keep
    // the outer silhouette clean even when looking along the shoulder.
    form(light,[[.023,.059,.027,.166,.77],[.132,.066,.033,.152,.88],[.3,.079,.034,.148],[.5,.103,.038,.151],[.593,.105,.046,.126],[.649,.087,.037,.105,.88]]);
    pipe(0xc6bdc6,[[0,.026,.196],[0,.224,.182],[0,.43,.191],[0,.56,.183]],.0035);
    for(let j=0;j<5;j++){
      const y=.12+j*.094;
      oval(0xada3a6,.003,y,y>.38?.193:.186,.007,.007,.004,0,8);
    }
    for(const s of [-1,1]){
      const line=arr=>arr.map(([x,y,z])=>[s*x,y,z]);
      panel(dark(top,1.55),line([[.051,.296,.173],[.137,.449,.158],[.179,.543,.145],[.095,.584,.161]]));
      panel(dark(top,2.03),line([[.1,.566,.166],[.188,.606,.118],[.097,.66,.113],[.064,.632,.146]]));
      panel(dark(top,1.28),line([[.043,.035,.186],[.11,.251,.141],[.137,.449,.158],[.051,.296,.173]]));
      pipe(dark(top,.63),line([[.081,.624,.16],[.082,.522,.171],[.055,.322,.178],[.043,.156,.18],[.039,.025,.19]]),.005);
      pipe(dark(top,2.55),line([[.106,.582,.166],[.178,.543,.146],[.137,.449,.16],[.065,.298,.174]]),.0025);
      pipe(black,line([[.094,.201,.131],[.14,.208,.108],[.18,.222,.078]]),.008);
      panel(light,line([[.009,.586,.182],[.078,.549,.18],[.087,.639,.136],[.052,.678,.114]]));
    }
    panel(dark(skin,.84),[[-.051,.671,.124],[0,.57,.187],[.051,.671,.124]]);
    pipe(0xc4bfc7,[[-.107,.448,.16],[-.139,.452,.145],[-.171,.459,.122]],.004);
    if(id==='baolong'){
      pipe(gold,[[-.066,.652,.143],[0,.468,.209],[.073,.644,.149]],.005);
      detail(new T.BoxGeometry(.022,.047,.01),0,.446,.21,gold);
    }
  }
  if(singer){
    for(const s of [-1,1]){
      panel(dark(top,.69),[[s*.018,.607,.163],[s*.142,.536,.151],[s*.11,.651,.115],[s*.071,.68,.102]]);
      pipe(0xed8826,[[s*.018,.607,.165],[s*.142,.536,.153],[s*.11,.651,.117]],.0035);
    }
    pipe(dark(top,.58),[[0,.014,.181],[0,.176,.147],[0,.482,.168],[0,.603,.16]],.004);
    for(let j=0;j<5;j++)oval(gold,0,.14+j*.093,j>2?.17:.156,.008,.008,.004,0,8);
  }
  if(kun){
    pipe(0xcabdb9,[[-.147,.619,.11],[0,.556,.17],[.144,.619,.11]],.0035);
    for(const s of [-1,1]){
      detail(new T.BoxGeometry(.044,.018,.012),s*.094,.12,.142,0xc5a779,0,s*.34);
    }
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
  form(pants,[[-.18,.06,.064,-.004,.82],[-.154,.153,.125,-.008,.96],[-.111,.213,.159,-.007,.98],[-.077,.23,.17,-.006],[-.046,.226,.172,-.004],[-.014,.218,.164,0,.96],[.022,.206,.149,0,.96],[.065,.179,.119,-.007,.9]],24,.02);
  joint(-.096,-.085,0,.85);
  // Back yoke, welt pockets and centre rise follow the rotated pelvis.
  for(const s of [-1,1]){
    pipe(dark(pants,.44),[[s*.044,-.064,-.175],[s*.107,-.059,-.158],[s*.163,-.046,-.125]],.005);
    pipe(dark(pants,1.25),[[s*.044,-.07,-.175],[s*.107,-.066,-.159],[s*.163,-.053,-.126]],.003);
  }
  pipe(dark(pants,.67),[[0,-.004,-.162],[0,-.066,-.178],[0,-.124,-.159],[0,-.17,-.1]],.003);
  bake(pelvis);
  for(const l of links) {
    const s=l.side;
    form(pants,[[.038,.04,.048,.0,.79],[-.009,.089,.101,0,.96],[-.058,.117,.129,.0,.97],[-.13,.123,.143,.002,.96],[-.195,.115,.129],[-.26,.11,.125,.004,.92],[-.32,.104,.118],[-.39,.101,.109,.004,.88],[-.42,.108,.114],[-.451,.101,.11,.003,.84],[-.488,.107,.11,.002,.95],[-.526,.101,.103,.001,.95],[-.561,.079,.081,0,.95],[-.586,.046,.047,0,.95]],20,.03);
    joint(-.039,.138,s*.055,.6);
    joint(-.489,-.077);
    if(cat)for(const z of [-.02,.016])pipe(0xea5c95,[[s*.109,-.044,z],[s*.12,-.142,z],[s*.11,-.26,z],[s*.105,-.42,z],[s*.099,-.494,z]],.009);
    bake(l.thigh);
    form(pants,[[.098,.046,.047,0,.95],[.067,.085,.086,0,.95],[.028,.104,.106,0,.95],[.006,.106,.109,0,.95],[-.038,.102,.105,.002,.95],[-.072,.108,.114,-.001],[-.135,.112,.114,-.014,.89],[-.21,.102,.115,-.015],[-.272,.096,.106,-.01],[-.31,.087,.098,.002,.86],[-.36,.087,.096,0,.93],[-.397,.088,.105,.006],[-.415,.08,.093,0,.7],[-.442,.092,.109,.01],[-.457,.086,.101,.012,.84],[-.468,.088,.105,.012,.97],[-.479,.085,.102,.01,.79]],20,.041);
    joint(0,.077);
    if(cat)for(const z of [-.02,.016])pipe(0xea5c95,[[s*.097,-.004,z],[s*.11,-.13,z],[s*.09,-.34,z],[s*.087,-.464,z]],.009);
    bake(l.calf);
    const leather=kun||suit||cat;
    const sole=suit?0x24212a:light,upper=leather?0x211f2c:0xc9c8d2;
    form(sole,[[-.099,.073,.164,.075,.67],[-.092,.081,.175,.075,.83],[-.082,.084,.18,.075,1.08],[-.073,.086,.182,.075,.92],[-.057,.084,.18,.075,1.03]],20);
    form(upper,[[-.058,.083,.18,.075],[-.041,.085,.178,.073],[-.024,.083,.166,.065],[.003,.08,.125,.031],[.026,.072,.099,.012],[.041,.063,.08,-.004],[.054,.059,.068,-.005,.77]],20);
    // Segmented heel, toe cap, and lacing.
    form(suit?0x13131c:dark(trim,.63),[[-.059,.064,.062,-.049],[-.045,.065,.065,-.049],[-.002,.05,.055,-.05]],14);
    form(dark(upper,.81),[[-.059,.074,.094,.163],[-.046,.075,.095,.163],[-.027,.07,.087,.162],[-.019,.059,.068,.156]],16);
    for(let j=0;j<4;j++)pipe(suit?0x60565a:leather?light:0x644f53,[[-.041,.036-j*.015,.092+j*.021],[.003,.049-j*.016,.102+j*.021],[.041,.036-j*.015,.107+j*.021]],.004);
    for(const sign of [-1,1]){
      pipe(suit?0x685950:trim,[[sign*.059,.003,-.048],[sign*.082,-.026,.059],[sign*.077,-.021,.13]],.007);
      if(!suit)pipe(leather?light:0x383a55,[[sign*.077,-.006,.027],[sign*.086,-.039,.06],[sign*.083,-.038,.117]],.005);
    }
    bake(l.shoe);
    const long=suit||kun;
    if(!long)form(skin,[[-.146,.073,.077],[-.202,.08,.081,-.002,.64],[-.237,.08,.082,0,.79],[-.266,.079,.081],[-.31,.071,.072],[-.355,.068,.066],[-.383,.059,.054,0,.96],[-.404,.041,.042]],16);
    oval(long?top:skin,0,-.354,0,long?.089:.067,long?.092:.07,long?.089:.068,0,12);
    const end=long?-.364:singer?-.268:-.224;
    form(top,[[.085,.028,.036],[.069,.061,.071],[.045,.086,.091],[.011,.102,.105],[-.033,.108,.114],[-.075,.103,.112],[-.112,.097,.107],[-.135,.094,.103],[-.156,.097,.106],[end+.035,.091,.095,0,.92],[end+.021,long?.088:.095,long?.091:.1],[end,long?.083:.094,long?.087:.098,0,.89]],20,.043,weave);
    if(!long){
      form(dark(top,.9),[[end+.022,.097,.102],[end+.009,.098,.102,0,1.25],[end-.005,.095,.10,0,.96],[end-.01,.089,.095,0,.77]],20);
      form(trim,[[end+.01,.099,.103],[end+.005,.098,.103]],20);
    }
    joint(-.363,-.059);
    bake(l.arm);
    form(skin,[[.039,.043,.043],[.02,.059,.06],[-.02,.07,.07],[-.067,.076,.076],[-.111,.074,.072],[-.154,.065,.067],[-.224,.055,.057],[-.286,.046,.05],[-.324,.044,.045,0,.91],[-.354,.044,.047],[-.383,.046,.047]],16);
    if(long){
      form(top,[[.044,.074,.071],[.009,.087,.088],[-.068,.093,.095],[-.115,.089,.094],[-.18,.082,.085],[-.211,.076,.08,0,.86],[-.231,.08,.083],[-.278,.074,.075],[-.324,.072,.074,0,.89],[-.341,.073,.074]],16,.045,weave);
      form(kun?top:light,[[-.336,.064,.066],[-.358,.062,.063],[-.37,.056,.061,0,.84]]);
      if(suit)for(let j=0;j<3;j++)oval(id==='baolong'?gold:0xafa191,s*.072,-.313+j*.021,.002,.006,.007,.007);
    }else if(cat||id==='linghun'){
      form(dark(trim,.58),[[-.272,.056,.056],[-.277,.058,.058],[-.327,.055,.055],[-.335,.05,.051]]);
      form(trim,[[-.285,.058,.058],[-.312,.057,.057]]);
    }else if(s===-1){
      form(black,[[-.278,.055,.057],[-.303,.055,.057],[-.316,.051,.054]]);
      oval(0xc8ab6f,0,-.295,-.053,.025,.025,.009);
      oval(black,0,-.295,-.061,.021,.021,.005);
    }
    joint(0,.056);
    bake(l.forearm);
    // Taper from wrist to knuckles and flex the curled phalanges onto the palm.
    form(skin,[[.069,.043,.045],[.047,.054,.045],[.018,.067,.046],[-.014,.069,.045,-.004],[-.041,.06,.038,-.007,1.06],[-.054,.046,.028,-.007,.91]],16);
    for(let j=0;j<4;j++){
      const x=s*(j-1.5)*.031,drop=[.011,.003,0,.003][j],r=j===0?.016:.0185;
      oval(skin,x,-.035+drop,.001,r,.032,.041,x*.94,9);
      oval(dark(skin,.85),x,-.036+drop,.033,r*.98,.026,.02,-x*.97,8);
      oval(dark(skin,.93),x,-.015+drop,.041,r*.88,.018,.014,-x*.81,8);
    }
    oval(skin,s*.047,.015,.036,.027,.046,.024,-s*.39);
    oval(skin,s*.032,-.008,.053,.021,.035,.018,-s*.93);
    oval(dark(skin,1.16),s*.014,-.019,.069,.012,.014,.004,-s*.93,8);
    bake(l.fist);
  }
  return {width};
}

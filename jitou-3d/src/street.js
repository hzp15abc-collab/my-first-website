import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// World-space paving. Reflect the view ray in the wet slabs, intersecting the
// same back wall used for the 3D storefront, with progressively softer detail.
const paving = `
uniform sampler2D street;
uniform vec4 wall;
uniform float clock;
varying vec3 point;
float hash(vec2 p) {
 vec3 q = fract(vec3(p.xyx) * vec3(.1031,.1030,.0973));
 q += dot(q,q.yzx+33.33);
 return fract((q.x + q.y)*q.z);
}
float noise(vec2 p) {
 vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
void main(){
 vec2 p=point.xz;
 vec2 tile=p/vec2(.89,.515);
 tile.x+=.5*mod(floor(tile.y),2.);
 float tint=hash(floor(tile));
 vec2 d = (.5-abs(fract(tile)-.5))*vec2(.89,.515);
 float edge = min(d.x,d.y);
 float antialias = min(.03, fwidth(edge)+.001);
 float seam=smoothstep(.002,.007+antialias,edge);
 float sand=hash(floor(p*225.));
 float polish=noise(p*2.3)+.37*noise(8.*p);
 vec3 col;
 #if STAGE == 1
   col=mix(vec3(.34,.285,.245),vec3(.70,.56,.38),tint*.63+polish*.2);
   vec2 wind=p+vec2(.035*sin(clock*1.7+p.y),.023*cos(clock*1.3+p.x));
   float leaf=noise(wind*4.)*.4+noise(wind*.95)*.7+noise(wind*12.)*.14;
   float shade=smoothstep(.65,.78,leaf+.25*smoothstep(1.1,5.,abs(p.x)));
   col=mix(col,col*vec3(.32,.41,.59),.92*shade);
 #else
   vec3 ray=normalize(point-cameraPosition);
   vec3 hit=point+vec3(ray.x,-ray.y,ray.z)*((wall.z-point.z)/min(-.02,ray.z));
   vec2 coord=vec2(.5+hit.x/wall.x,1.-wall.y+hit.y/wall.w);
   float fuzz=(noise(p*vec2(9.,47.))-.5)*.045 + (sand-.5)*.022 + (tint-.5)*.019;
   coord.x+=fuzz*.45;coord.y+=fuzz;
   #if STAGE == 0
     vec2 cell=floor(p*2.1);
     float age=fract(clock*.46+hash(cell))*3.;
     float r=length(fract(p*2.1)-.5);
     float ripple=(1.-smoothstep(.003,.029+antialias*3.,abs(r-age*.43)))*max(0.,1.-age);
     coord.y+=ripple*.043;
   #endif
   float radius=.005+.018*smoothstep(0.,4.,hit.y);
   vec3 reflection=(texture2D(street,coord,-.6).rgb*2.+texture2D(street,coord+vec2(.002,radius),-.75).rgb+texture2D(street,coord-vec2(.002,radius),-.75).rgb)*.25;
   #if STAGE == 0
     col=mix(vec3(.018,.023,.053),vec3(.08,.104,.17),.27*tint+.2*polish);
     col+=reflection*(.23+.67*smoothstep(.35,.94,polish))*(.48+.6*pow(1.+ray.y,3.));
     col+=vec3(.08,.14,.22)*ripple;
     float neon=exp(-abs(abs(p.x)-4.55)*2.1);
     col+=neon*vec3(.23,.014,.008);
     float lamp=exp(-4.*abs(abs(hit.x)+fuzz*4.-4.77))*exp(-1.6*abs(hit.y-3.1));
     col+=lamp*vec3(.62,.11,.02);
   #else
     col=mix(vec3(.07,.041,.053),vec3(.2,.116,.075),.45*tint+.25*polish);
     col+=reflection*(.075+.18*polish);
   #endif
 #endif
 vec2 side=vec2(abs(p.x),p.y);
 #if STAGE==0
   col*=.33+.67*smoothstep(.05,.91,length((side-vec2(5.,-1.12))*vec2(.72,1.6)));
 #else
   col*=.26+.74*smoothstep(.05,.86,length((side-vec2(4.84,-1.51))*vec2(.85,1.33)));
   col*=.35+.65*smoothstep(.09,.3,length((side-vec2(3.76,-1.0))*vec2(.9,1.28)));
   col*=.35+.65*smoothstep(.09,.3,length((side-vec2(4.23,-2.2))*vec2(.9,1.28)));
 #endif
 col*=.52+.48*smoothstep(0.,.84,length(side-vec2(5.13,-2.62)));
 col*=.92+.18*sand;
 col*=.46+.54*seam;
 col+=vec3(.045,.042,.049)*(1.-smoothstep(0.,.008+antialias,abs(d.y-.009)))*seam;
 col*=1.-.42*smoothstep(1.,3.8,p.y);
 col*=.6+.4*smoothstep(wall.z,wall.z+1.0,p.y);
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

export function makeStreet(index=0) {
  const root=new T.Group(), D=index===1, R=index===0, Z=-4.8, W=14.95, bottom=[252,294,302][index], scale=W/640,up=scale*(D?1:R?.838:.87);
  const texture=new T.TextureLoader().load(window.KofAssets[['putianguang','baoyuefang','yongli'][index]]);
  texture.colorSpace=T.SRGBColorSpace;
  texture.wrapS=T.MirroredRepeatWrapping;
  texture.anisotropy=2;
  const unlit=(color,map)=>new T.MeshBasicMaterial({color,map:map||null});
  function mesh(g,m,x,y,z,parent=root){
    const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;
  }
  const floor=new T.ShaderMaterial({defines:{STAGE:index},uniforms:{
    street:{value:texture},wall:{value:new T.Vector4(W,bottom/360,Z,up*360)},clock:{value:0}
  },vertexShader:`
    varying vec3 point;
    void main(){point=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);}
  `,fragmentShader:paving});
  mesh(new T.PlaneGeometry(50,24),floor,0,-.009,0).rotation.x=-Math.PI/2;
  const built=[],glowing=[],boxG=new T.BoxGeometry(),cylG=new T.CylinderGeometry(.5,.5,1,12);
  const transform=new T.Object3D();
  function add(g,c,x,y,z,w,h,d,lit=false,rx=0,ry=0,rz=0){
    const geo=g.index?g.toNonIndexed():g.clone();
    transform.position.set(x,y,z);transform.scale.set(w,h,d);transform.rotation.set(rx,ry,rz);transform.updateMatrix();
    geo.applyMatrix4(transform.matrix);geo.deleteAttribute('uv');
    const rgb=new T.Color(c),values=new Float32Array(geo.attributes.position.count*3);
    for(let i=0;i<values.length;i+=3)rgb.toArray(values,i);
    geo.setAttribute('color',new T.BufferAttribute(values,3));
    (lit?glowing:built).push(geo);
  }
  const box=(...args)=>add(boxG,...args);
  const cyl=(c,x,y,z,w,h,lit=false)=>add(cylG,c,x,y,z,w,h,w,lit);
  const dark=0x191c31, brass=0xb28445, bulbs=0xffe6a8;
  let seed=224+index;
  function rng(){return ((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);}
  const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=96;
  const g=glowCanvas.getContext('2d'),gradient=g.createRadialGradient(48,48,0,48,48,48);
  for(const [i,a] of [[0,1],[.11,.61],[.4,.17],[1,0]])gradient.addColorStop(i,'rgba(255,255,255,'+a+')');
  g.fillStyle=gradient;g.fillRect(0,0,96,96);
  const glowMap=new T.CanvasTexture(glowCanvas);
  function bloom(x,y,z,size,color=0xff9146,opacity=.5,parent=root){
    const spr=new T.Sprite(new T.SpriteMaterial({map:glowMap,color,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
    spr.position.set(x,y,z);spr.scale.set(size,size,1);parent.add(spr);return spr;
  }
  // Recess the dining rooms behind the illuminated marquee. UVs come from
  // the exact source panels so that the Guangzhou signage stays legible.
  function panel(left,top,right,end,depth,light){
    const g=new T.PlaneGeometry((right-left)*scale,(end-top)*up),uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(left+uv.getX(i)*(right-left))/640,1.-(end+uv.getY(i)*(top-end))/360);
    mesh(g,unlit(light,texture),((left+right)*.5-320)*scale,(bottom-(top+end)*.5)*up,Z+depth);
  }
  panel(-550,-280,1190,bottom+3,0,D?0xd5d7d6:0xa49bbb);
  if(!D){
    const top=R?89:129,low=R?134:210;
    const ceiling=(bottom-top)*up,ledge=(bottom-low)*up;
    const lights=R?0xff2347:0xffc269;
    box(dark,0,(ceiling+ledge)/2,Z+.23,W,ceiling-ledge,.45);
    panel(0,top,640,low,.465,R?0xded0da:0xe0d8d4);
    for(const y of [ceiling,ledge]){
      box(brass,0,y,Z+.3,22,.056,.48);
      box(lights,0,y,Z+.551,22,.025,.012,true);
    }
    for(let i=-5;i<=5;i++){
      const x=i*1.19;
      cyl(dark,x,ledge-.07,Z+.41,.135,.1);
      cyl(bulbs,x,ledge-.123,Z+.41,.104,.019,true);
      bloom(x,ledge-.16,Z+.48,.66,0xff9543,.55);
    }
    for(const pix of R?[16,217,369,620]:[53,203,338,452,568]){
      const x=(pix-320)*scale;
      box(dark,x,ledge/2,Z+.1,.072,ledge,.18);
      box(brass,x+.042,ledge/2,Z+.18,.011,ledge,.03);
    }
  }
  // Swivel-mounted lanterns with luminous paper, ribs, brass rims and silk fringe.
  const hanging=[];
  function lantern(x,y,z,k){
    const hanger=new T.Group(); root.add(hanger);hanger.position.set(x,y+.59*k,z);
    hanger.scale.setScalar(k);hanging.push(hanger);
    if(!R){
      // Brass-framed lanterns and flared lacquered roofs at 永利饭店.
      const finials=[];
      finials.push(new T.CylinderGeometry(.042,.34,.16,6).translate(0,-.26,0));
      finials.push(new T.CylinderGeometry(.34,.28,.051,6).translate(0,-.348,0));
      finials.push(new T.CylinderGeometry(.22,.12,.089,6).translate(0,-.903,0));
      finials.push(new T.CylinderGeometry(.015,.015,.27,8).translate(0,-.13,0));
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3;
        finials.push(new T.CylinderGeometry(.016,.016,.57,6).translate(.237*Math.sin(a),-.609,.237*Math.cos(a)));
      }
      mesh(mergeGeometries(finials),new T.MeshLambertMaterial({color:0x492b14}),0,0,0,hanger);finials.forEach(g=>g.dispose());
      mesh(new T.CylinderGeometry(.222,.222,.526,6),unlit(0xffdf94),0,-.611,0,hanger);
      mesh(new T.CylinderGeometry(.026,.062,.236,14),unlit(0xb2261e),0,-1.045,0,hanger);
      bloom(0,-.6,.253,1.92,0xff9635,.62,hanger);
      return;
    }
    const paper=new T.SphereGeometry(1,24,36),verts=paper.attributes.position,colors=[];
    const c=new T.Color();
    for(let j=0;j<verts.count;j++){
      const px=verts.getX(j),py=verts.getY(j),pz=verts.getZ(j);
      const a=Math.atan2(px,pz);
      const radius=.288*(1+.02*Math.sin(53*py));
      verts.setXYZ(j,px*radius,py*.36,pz*radius);
      const rib=(.74+.26*Math.cos(py*53.))*(.9+.1*Math.cos(a*12));
      c.setRGB((.42+.76*(1-py*py))*rib,(.014+.19*Math.exp(-py*py*4.5))*rib,.016);
      colors.push(c.r,c.g,c.b);
    }
    paper.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    mesh(paper,new T.MeshBasicMaterial({vertexColors:true}),0,-.59,0,hanger);
    const loops=[];
    for(const yy of [-.272,-.908])loops.push(new T.CylinderGeometry(.147,.147,.066,16).translate(0,yy,0));
    loops.push(new T.CylinderGeometry(.012,.012,.27,6).translate(0,-.14,0));
    loops.push(new T.CylinderGeometry(.022,.022,.11,6).translate(0,-.975,0));
    const ringGeo=mergeGeometries(loops);loops.forEach(g=>g.dispose());
    mesh(ringGeo,unlit(0xffb252),0,0,0,hanger);
    mesh(new T.CylinderGeometry(.025,.047,.19,12),unlit(0xc9211c),0,-1.11,0,hanger);
    bloom(0,-.58,.295,1.75,0xff551a,.48,hanger);
  }
  // Layered sprays of leaves over the branches and the planter beds.
  const leaves=[],branches=new T.Group();root.add(branches);
  if(!R){
    const c=document.createElement('canvas');c.width=256;c.height=256;
    const ctx=c.getContext('2d');
    for(let j=0;j<720;j++){
      const a=rng()*Math.PI*2,r=Math.sqrt(rng());
      const x=128+114*Math.cos(a)*r,y=128+108*Math.sin(a)*r;
      ctx.fillStyle='hsl('+(77+rng()*52)+',46%,'+(13+rng()*28+(123-y)*.053)+'%)';
      ctx.beginPath();ctx.ellipse(x,y,7+rng()*11,3+rng()*3,a+rng()*.73,0,Math.PI*2);ctx.fill();
    }
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
    function spray(x,y,z,w,h,a){
      const gg=new T.PlaneGeometry(w,h);gg.rotateZ(a);gg.translate(x,y,z);leaves.push(gg);
    }
    for(const s of [-1,1]){
      for(let n=0;n<8;n++)spray(s*(4.41+n*.109),D?.608:.54,-1.28+rng()*.22,.41,.36+rng()*.23,rng()*2);
      if(D)for(let n=0;n<20;n++)spray(s*(3.16+3.3*rng()),3.96+rng()*.76,-1.44-rng()*2.34,1.6,1.25+rng()*.62,rng()*1.47);
    }
    mesh(mergeGeometries(leaves),new T.MeshBasicMaterial({map,color:D?0xe3efcb:0xc3ac8e,alphaTest:.42}),0,0,0,branches);
    leaves.forEach(g=>g.dispose());
  }
  // Raised kerb, brass drainage covers and patterned stone setts.
  for(let i=-8;i<=8;i++){
    const x=i*1.03;
    box(D?0xaaa59a:0x3b3341,x,.043,-3.63,1.017,.087,.39);
    box(D?0x837363:0x252437,x,.007,-3.4,1.019,.024,.085);
  }
  for(let s of [-1,1]){
    let x=4.82*s;
    // End bays, rainwater pipes and tramline street lamps sit at real depths.
    const post=5.13*s;
    cyl(dark,post,2.31,-2.62,.087,4.62);
    cyl(dark,post,.38,-2.62,.172,.76);
    for(const yy of [.07,.7,.82,2.7,3.28,3.36,4.32])cyl(brass,post,yy,-2.62,.146,.049);
    for(let i=0;i<4;i++){
      const wx=(8.19+i*1.44)*s;
      box(D?0x727766:0x182134,wx,3.5,-4.37,1.445,7,.34);
      for(let j=0;j<9;j++)box(D?0x7dabc6:rng()>.55?0x8f5d44:0x2a3547,wx,1.27+j*.67,-4.19,1.18,.53,.05,true);
      box(D?0x484c57:0x2a2533,wx,.5,-4.15,1.41,1,.34);
      box(dark,wx,2.52,-3.94,1.45,.2,.95);
      box(D?0xe7ce94:0xffad62,wx,2.39,-3.60,1.38,.031,.015,true);
      box(dark,wx,.95,-3.70,.049,2.86,.062);
      for(let wy=1.12;wy<4.9;wy+=.67)box(0x171c24,wx+.4,wy,-4.13,.03,.68,.074);
      if(i===0){
        box(dark,wx-s*.63,1.03,-2.88,.38,2.32,.38);
        for(let j=0;j<5;j++) box(brass,wx-s*.63,.61+j*.33,-2.88,.42,.038,.41);
        box(0xffd59e,wx-s*.63,1.31,-2.677,.055,1.45,.035,true);
      }
    }
    box(D?0x666352:0x24192b,s*7.45,3.5,-4.28,.3,7,.68);
    box(D?0xffeba8:0xff8131,s*7.45,2.4,-3.93,.031,4.8,.035,true);
    if(index===2){
      const golden=0xd49a44;
      const orb=new T.SphereGeometry(1,10,10);
      for(const X of [2.15,3.34,4.52]){
        cyl(golden,s*X,.42,-3.31,.046,.84);
        cyl(golden,s*X,.077,-3.31,.218,.104);
        cyl(golden,s*X,.754,-3.31,.099,.057);
        add(orb,golden,s*X,.85,-3.31,.09,.09,.09);
        if(X<4.5){
          const path=new T.CatmullRomCurve3([new T.Vector3(s*X,.76,-3.31),new T.Vector3(s*(X+.58),.56,-3.31),new T.Vector3(s*(X+1.18),.76,-3.31)]);
          const rope=new T.TubeGeometry(path,14,.036,7,false);
          add(rope,0xbb253b,0,0,0,1,1,1);rope.dispose();
        }
      }
      orb.dispose();
    }
    if(D){
      // Street flags keep the place name sharp even at portrait resolution.
      const flag=document.createElement('canvas');flag.width=208;flag.height=492;
      const brush=flag.getContext('2d'),dye=brush.createLinearGradient(0,0,flag.width,0);
      dye.addColorStop(0,'#a41242');dye.addColorStop(.3,'#de3550');dye.addColorStop(.66,'#990c3e');dye.addColorStop(1,'#e33651');
      brush.fillStyle=dye;brush.fillRect(0,0,208,492);
      brush.strokeStyle='#f9cb88';brush.lineWidth=3;brush.strokeRect(10,10,188,472);
      brush.textAlign='center';brush.fillStyle='#fff7cb';
      brush.font='600 20px sans-serif';brush.fillText('G U A N G',104,54);brush.fillText('Z H O U',104,87);
      brush.font='700 91px "Noto Sans CJK SC", "PingFang SC",sans-serif';
      Array.from('宝悦坊').forEach((c,k)=>brush.fillText(c,104,205+k*110));
      const flagMap=new T.CanvasTexture(flag);flagMap.colorSpace=T.SRGBColorSpace;
      box(brass,4.56*s,3.32,-2.62,1.366,.04,.04);
      box(brass,4.56*s,1.70,-2.62,1.366,.04,.04);
      const banner=new T.PlaneGeometry(.684,1.605,8,8),uv=banner.attributes.uv;
      for(let j=0;j<uv.count;j++){
        const u=uv.getX(j),v=uv.getY(j);
        banner.attributes.position.setZ(j,.04*Math.sin(u*6.3)*Math.sin(Math.PI*v));

      }
      mesh(banner,unlit(0xffffff,flagMap),4.25*s,2.51,-2.61);
      const crown=new T.IcosahedronGeometry(1,0);
      for(let n=0;n<25;n++){
        add(crown,[0x62832a,0x477732,0x245238,0x254726][n%4],s*(4.6+3*rng()),4.85+rng()*1.3,-2-rng()*3,.6+rng()*.6,.47+rng()*.33,.59,false,rng(),rng(),rng());
      }
      crown.dispose();
    }else{
      box(dark,4.645*s,3.38,-2.62,1.26,.056,.067); 
      box(brass,4.645*s,3.435,-2.62,1.28,.017,.069);
      add(boxG,dark,4.84*s,3.11,-2.62,.81,.033,.033,false,0,0,s<0?.78:-.78);
      lantern(s*4.21,2.79,-2.62,.94);
      lantern(s*5.65,2.19,-4.08,.65);
      bloom(post,2.6,-2.49,2.9,0xff3a1e,.16);
      // Gold trim on the two side frames.
      box(brass,s*4.02,3.38,-2.62,.083,.09,.08);
    }
    if(R){
      for(let k=0;k<20;k++)box(0x141524,x*.66+(k-9.5)*.036,.002,-1.07,.021,.012,.32);
      for(const z of [-1.24,-.90])box(0x515164,x*.66,.002,z,.78,.013,.024);
      // Bottle crates stacked behind the limits of the fight line.
      for(let j=0;j<4;j++){
        const X=x+s*(j%2)*.63,Y=Math.floor(j/2)*.383,Z0=-1.09;
        const paint=(j+s+1)%3?0x9b2631:0x146452;
        box(paint,X,Y+.175,Z0,.61,.35,.47);
        for(const h of [.04,.26,.345])box(paint,X,Y+h,Z0,.639,.032,.497);
        for(let i=-2;i<=2;i++)box(0x282334,X+i*.099,Y+.2,Z0+.238,.062,.072,.009);
        if(j>1)for(let i=-2;i<=2;i++){
          cyl(0x203a28,X+i*.107,Y+.4,Z0,.074,.124);
          cyl(brass,X+i*.107,Y+.46,Z0,.083,.027);
        }
      }
    } else {
      const plantG=new T.IcosahedronGeometry(1);
      const y=D?.43:.36;
      box(D?0x9c8e77:0x623039,x,y/2,-1.56,1.02,y,.79);
      box(D?0xc4b39f:0x975445,x,y,-1.56,1.08,.06,.87);
      for(let i=0;i<26;i++)add(plantG,rng()>.5?0x27552d:0x4b752e,x+rng()-.5,y+rng()*.2,-1.56+rng()*.58-.29,.16,.19,.15,false,rng(),rng());
      plantG.dispose();
      for(const dist of [1,2.2]){
        const X=s*(3.37+dist*.39),Z0=-dist;
        cyl(dark,X,.31,Z0,.149,.62);cyl(brass,X,.064,Z0,.214,.126);cyl(brass,X,.615,Z0,.182,.046);
        cyl(bulbs,X,.724,Z0,.138,.184,true);cyl(dark,X,.85,Z0,.187,.058);
        if(!D)bloom(X,.722,Z0+.09,.94,0xffb54f,.58);
      }
    }
  }
  for(const [list,lit] of [[built,false],[glowing,true]]){
    if(!list.length)continue;
    const merged=mergeGeometries(list,false);
    mesh(merged,lit?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshLambertMaterial({vertexColors:true}),0,0,0);
    for(let g of list)g.dispose();
  }
  boxG.dispose();cylG.dispose();
  let rain;
  if(R){
    const pos=new Float32Array(240*6);
    for(let i=0;i<pos.length;i+=6){
      pos[i]=rng()*14-7;pos[i+1]=rng()*6;pos[i+2]=rng()*6-4;
      pos[i+3]=pos[i]+.029;pos[i+4]=pos[i+1]+.18;pos[i+5]=pos[i+2];}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));
    rain=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xb3d6ff,transparent:true,opacity:.23,depthWrite:false}));
    root.add(rain);
  }
  let last=0;
  function update(t,engine,camera){
    floor.uniforms.clock.value=t;
    branches.position.x=.012*Math.sin(t*2.1);
    for(let i=0;i<hanging.length;i++)hanging[i].rotation.z=.064*Math.sin(t*1.86+i*.9)+.023*Math.sin(t*3.25+i*.46);
    const dt=Math.max(0,Math.min(.08,t-last));last=t;
    if(rain){
      const att=rain.geometry.attributes.position,p=att.array;
      for(let i=0;i<p.length;i+=6){
        p[i+1]-=dt*(6+(i%19)*.13);p[i]-=dt*1.21;
        if(p[i+1]<0){p[i+1]=5.6;p[i]=rng()*14-7;}
        p[i+3]=p[i]+.03;p[i+4]=p[i+1]+.18;
      }
      att.needsUpdate=true;
    }
  }
  return {root,update};
}

import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const {PI,abs,min,max,sin,cos,round}=Math;
const seed=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
function paint(w,h,fn){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const ctx=c.getContext('2d',{willReadFrequently:true});fn(ctx,w,h);
 const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m
}
function rect(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
function gradient(g,c,x,y,w,h,start=0){
 const s=g.createRadialGradient(x,y,start,x,y,Math.max(1,w));
 s.addColorStop(0,c);s.addColorStop(1,c.slice(0,7)+'00');
 g.save();g.translate(x,y);g.scale(1,h/w);g.translate(-x,-y);
 rect(g,s,x-w,y-w,w*2,w*2);g.restore();
}
function asphalt(night,id){
 const rand=seed(id+2),neon=id===4,sunset=id===3;
 const map=paint(768,1536,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,w,0);
    const colors=neon?['#200d36','#342048','#362e58','#282646','#292b55','#191a47','#071738']:
     sunset?['#412737','#72524e','#956952','#916c5c','#946f5c','#72514e','#492737']:
     night?['#272037','#3d3652','#514c64','#584f66','#434260','#262a50','#18203e']:['#363441','#655f67','#807a79','#79777d','#837f7e','#736d74','#413e50'];
    colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));rect(g,grad,0,0,w,h);
    // Wear, skid lines and fine aggregate. Travel along the Y axis of this texture.
    for(let i=0;i<380;i++){
     const x=rand()*w;
     rect(g,i%3?'#1c1b2706':'#fffad907',x,0,rand()*12+1,h)
    }
    for(const x of [130,287,470,620]){
      gradient(g,'#16112440',x,h*.5,40,h*1.3);
    }
    if(night||sunset){
      g.globalCompositeOperation='lighter';
      for(let i=0;i<56;i++){
       const x=rand()*w,y=rand()*h,r=rand()*21+5,d=rand()*350+40;
       const color=neon?(x<400?['#851656','#441794','#620b41','#812135']:['#113b8c','#36137d','#0d3168','#035270'])[i%4]:
        sunset?['#4f2b0a','#300e0a','#300d07','#341c06'][i%4]:
        x<410?['#883914','#57210c','#5d1021','#503614'][i%4]:['#172661','#152060','#371341','#05294a'][i%4];
       gradient(g,color+'b0',x,y,r,d);gradient(g,color+'54',x+1,y,r*3,d*.93);
       for(let j=0;j<45;j++)rect(g,color+'38',x+(rand()-.7)*r,y+(rand()*2-1)*d,rand()*r,rand()*4)
      }g.globalCompositeOperation='source-over';
    } else {
      // Dappled cast shadows have soft edges so the luminous centerline stays legible.
      for(let k=0;k<15;k++){
       const x=rand()*180+(k%2?w-190:0),y=rand()*h;
       gradient(g,'#17213957',x,y,215,182);
       for(let j=0;j<165;j++){const a=rand()*6.283,r=rand()*196;gradient(g,'#1d203f65',x+cos(a)*r,y+sin(a)*r,rand()*22+3,rand()*23+6)}
      }
      for(let j=0;j<50;j++)gradient(g,'#fff5c42e',rand()*w,rand()*h,rand()*20+13,45);
    }
    for(const x of [24,w-30]){
      rect(g,neon?(x<100?'#fc72c8':'#71f9ff'):night?'#fba45c':'#ffd666',x,0,7,h);rect(g,'#fff7daae',x<100?x+11:x-6,0,3,h);
      if(neon)for(let j=0;j<18;j++)rect(g,x<100?'#fc72c870':'#71f9ff70',x<100?x+19:x-40,j*h/18,29,13);
    }
    for(let i=0;i<5;i++){
      for(const x of [257,507])rect(g,night?'#fce0b6af':'#fff9e7cd',x,i*h/5+8,7,h/11)
    }
    const data=g.getImageData(0,0,w,h),pix=data.data;
    for(let i=0;i<pix.length;i+=4){
      const n=(rand()+rand()-.98)*(night?17:30);
      pix[i]+=n;pix[i+1]+=n;pix[i+2]+=n;
    }
    // Blend texture ends to avoid a transverse line through the reflections.
    for(let j=0;j<88;j++){
     const a=(1-j/88)**2*.5;
     for(let x=0;x<w*4;x++){
       const l=j*w*4+x,r=(h-1-j)*w*4+x,delta=(pix[r]-pix[l])*a;
       pix[l]+=delta;pix[r]-=delta
     }
    }
    g.putImageData(data,0,0);
 });
 map.wrapT=T.RepeatWrapping;return map;
}
function checker(g,x,y,w,h,rows=3){
 const r=h/rows;
 for(let i=0;i<rows;i++)for(let j=0;j<Math.floor(w/r);j++)rect(g,(i+j)%2?'#21192a':'#fff5e1',x+j*r,y+i*r,r+.5,r+.5);
}
function mkSky(id){
 const night=id===2||id===4,rand=seed(38);
 const map=paint(2048,768,(g,w,h)=>{
  const grad=g.createLinearGradient(0,h*.28,0,h*.55);
  const colors=id===3?['#534680','#af6493','#ed8474','#ffaa65','#ffe699','#ffc165']:
   id===4?['#05092d','#101d54','#243888','#574bc3','#c35aa9','#fa798f']:
   night?['#131431','#303272','#4c5599','#975f92','#ed8290','#faad8a']:['#2580df','#42abfa','#76caff','#aee6ff','#fff1c8','#ffdfb8'];
  colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));rect(g,grad,0,0,w,h);
  for(let j=0;j<30;j++){
   const x=rand()*w,y=h*(.31+rand()*.19);
   for(let i=0;i<18;i++){
    gradient(g,night?'#c5aaff13':'#fffbf067',x+rand()*170,y+rand()*12,16+rand()*53,14+rand()*22)
   }
  }
  if(night)for(let i=0;i<460;i++)rect(g,'#ffefcbaf',rand()*w,rand()*h*.42,1.3,1.3);
  gradient(g,night?'#ffdfc864':'#fffcf5ec',w*.228,h*.397,night?57:173,night?45:134);
  g.fillStyle='#fff7d9';g.beginPath();g.ellipse(w*.228,h*.397,12,9,0,0,Math.PI*2);g.fill();
 });
  map.minFilter=T.LinearFilter;map.anisotropy=1;const sky=new T.Mesh(new T.SphereGeometry(246,48,18),new T.MeshBasicMaterial({map,side:T.BackSide,fog:false,depthWrite:false}));sky.renderOrder=-100;return sky;
}
function checkerGate(track){
 const root=new T.Group();
 const map=paint(1536,192,(g,w,h)=>{
  rect(g,'#781a22',0,0,w,h);rect(g,'#e73320',0,9,w,h-18);
  const grad=g.createLinearGradient(0,0,w,0);['#86182d','#bc2220','#ff6033','#bc2220','#86182d'].forEach((c,i)=>grad.addColorStop(i/4,c));
  rect(g,grad,0,14,w,164);rect(g,'#ffda68',0,9,w,7);rect(g,'#ffda68',0,179,w,7);
  checker(g,18,26,234,140);checker(g,w-251,26,234,140);
  g.font='italic 149px Ink, sans-serif';g.fillStyle='#6f1420';g.textAlign='center';g.textBaseline='middle';
  g.fillText('就到喇！',w/2+10,h/2+9);g.fillStyle='#fff0a8';g.fillText('就到喇！',w/2+6,h/2);
  for(let i=0;i<5;i++)for(const x of [291+i*32,w-290-i*32]){
    g.fillStyle='#ffde7c';g.beginPath();g.arc(x,98,9,0,6.29);g.fill()
  }
 });
 const arch=new T.Mesh(new T.PlaneGeometry(16.2,2.04),new T.MeshBasicMaterial({map}));arch.position.y=6.38;root.add(arch);
 const finish=paint(1280,128,(g,w,h)=>checker(g,0,0,w,h,4));
 const line=new T.Mesh(new T.PlaneGeometry(14.35,1.43),new T.MeshBasicMaterial({map:finish}));line.rotation.x=-PI/2;line.position.y=.013;root.add(line);
 const red=new T.MeshPhongMaterial({color:0xb2241e}),gold=new T.MeshBasicMaterial({color:0xffb93b});
 function add(m,w,h,d,x,y,z){const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);root.add(b)}
 add(red,16,2,.68,0,6.36,-.36);
 for(const x of [-7.79,7.79]){
  add(red,.53,7.32,.64,x,3.66,-.35);add(gold,.61,.38,.68,x,4.99,-.36);
 }
 root.position.copy(track.point(0));root.rotation.y=track.yaw(0);
 return root;
}
function chevrons(track){
 const groups=[],n=track.length;
 for(const side of [-1,1]){
  const map=paint(512,128,(g,w,h)=>{
   rect(g,'#1a1826',0,0,w,h);rect(g,'#fff5cc',0,0,w,6);rect(g,'#fff5cc',0,122,w,6);
   if(side<0){g.translate(w,0);g.scale(-1,1)}
   for(let i=0;i<5;i++){
    const x=i*101+4;
    g.fillStyle='#ffd536';g.beginPath();g.moveTo(x,14);g.lineTo(x+47,14);g.lineTo(x+94,64);g.lineTo(x+47,114);g.lineTo(x,114);g.lineTo(x+45,64);g.closePath();g.fill();
   }
  });
  const geos=[];
  for(let s=28;s<n-18;s+=14){
    if(track.curve(s)*side<.009)continue;
    // Keep both corners outside the wall even on the tightest hairpins.
    const v=track.point(s,-side*8.12);v.y=1.38;
    geos.push(new T.PlaneGeometry(4.8,1.26).rotateY(track.yaw(s)+side*1.25).translate(v.x,v.y,v.z))
  }
  if(geos.length)groups.push(new T.Mesh(mergeGeometries(geos),new T.MeshBasicMaterial({map})));
  geos.forEach(g=>g.dispose());
 }
 return groups;
}
function makePickup(i){
 // Small bamboo baskets with dim sum, modelled to remain legible when spinning.
 const root=new T.Group(),bits=[];
 function part(g,c,x,y,z){
  g=g.index?g.toNonIndexed():g;
  const col=new T.Color(c),count=g.attributes.position.count,a=new Float32Array(3*count);
  for(let i=0;i<count;i++)col.toArray(a,i*3);
  g.setAttribute('color',new T.BufferAttribute(a,3));bits.push(g.translate(x,y,z))
 }
 part(new T.CylinderGeometry(.64,.59,.33,30),0xd87c12,0,0,0);
 for(let j=0;j<3;j++)part(new T.TorusGeometry(.62,.032,6,32).rotateX(PI/2),0xffd068,0,-.136+j*.148,0);
 for(let j=0;j<3;j++){
   const angle=j*2.094;
   const x=.274*cos(angle),z=.274*sin(angle);
   if(i===0){
    part(new T.SphereGeometry(.215,12,8).scale(1,1.2,1),0xfff1c9,x,.25,z);
    for(let k=-2;k<=2;k++)part(new T.SphereGeometry(.075,6,5).scale(.65,1.15,1.2),0xfffafa,x+k*.048,.429-abs(k)*.022,z);
   }else{
    const foot=new T.CapsuleGeometry(.109,.25,3,6).rotateX(1.2).rotateY(-.44);
    part(foot,0xce4715,x,.31,z);
    for(let k=-1;k<=1;k++)part(new T.CapsuleGeometry(.052,.18,3,6).rotateX(1.23).rotateY(k*.65-.46),0xfd8534,x-.132+.092*k,.42,z+.228)
   }
 }
 const mesh=new T.Mesh(mergeGeometries(bits),new T.MeshPhongMaterial({vertexColors:true,emissive:0x773100}));root.add(mesh);bits.forEach(g=>g.dispose());
 const ring=new T.Mesh(new T.TorusGeometry(.905,.036,6,40),new T.MeshBasicMaterial({color:0xffef91}));root.add(ring);ring.position.y=.14;
 const halo=new T.Sprite(new T.SpriteMaterial({map:paint(128,128,g=>gradient(g,'#ff9c13f5',64,64,63,63)),blending:T.AdditiveBlending,depthWrite:false}));
 halo.scale.setScalar(4.7);root.add(halo);halo.position.y=.1;
 root.userData.spin=mesh;
 return root;
}
// Build each type of road furniture as a single batch. The half-metre samples
// use the physics spline, so a pad remains in its lane even in a curved street.
function strips(track,map,build){
 const pos=[],uv=[],idx=[];
 function strip(s,n,at){
   const count=max(1,Math.ceil(n*2));
   for(let i=0;i<=count;i++){
     const t=i/count,q=pos.length/3;
     for(let side=0;side<2;side++){
       const [x,y,u,v]=at(t,side),p=track.point(s+t*n,x);
       pos.push(p.x,y,p.z);uv.push(u,v);
     }
     if(i<count)idx.push(q,q+1,q+2,q+1,q+3,q+2);
   }
 }
 build(strip);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);
 return new T.Mesh(geo,new T.MeshBasicMaterial({map,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
}
function jumps(track){
 const map=paint(384,1280,(g,w,h)=>{
   const grad=g.createLinearGradient(0,0,0,h);
   ['#74fcfa','#038ce5','#0854b6','#103868','#172644','#22243c'].forEach((c,i)=>grad.addColorStop(i/5,c));
   rect(g,grad,0,0,w,h);
   for(let i=0;i<h;i+=28)rect(g,'#0c2a4b55',0,i,w,4);
   for(const side of [-1,1]){
     const x=w/2+side*(w/2-12);
     rect(g,'#051a2a',x-11,0,22,h);
     rect(g,'#20cadf',x-6,0,12,h);
     for(let j=10;j<h;j+=78)rect(g,'#ecffed',x-6,j,12,42);
     rect(g,'#7dfff8',x-2-side*18,0,4,h);
   }
   for(let i=0;i<5;i++){
     const y=68+i*245;
     g.fillStyle=i<3?'#fff7d5':'#72faff';
     g.shadowColor='#18ffff';g.shadowBlur=26;
     g.beginPath();g.moveTo(43,y+132);g.lineTo(192,y);g.lineTo(341,y+132);
     g.lineTo(341,y+215);g.lineTo(192,y+83);g.lineTo(43,y+215);g.closePath();g.fill();
   }
   g.shadowBlur=0;
   rect(g,'#fffadf',0,0,w,19);rect(g,'#76fff3',0,h-9,w,9);
 });
 const pads=strips(track,map,strip=>{
   for(const {s,side} of track.ramps){
     const x=side*3.45;
     // 8m of chevrons followed by 7m of incline. The lip is 58cm high.
     strip(s-15,15,(t,j)=>[x+4.4*(j-.5),.01+.57*max(0,(15*t-8)/7),j,t]);
     for(const edge of [-1,1]){
       strip(s-7,7,(t,j)=>[x+edge*2.2,j*(.01+.57*t),.012+j*.063,t]);
     }
     strip(s,0,(t,j)=>[x+4.4*(j-.5),.58*t,.01+t*.068,j]);
   }
 });
 const sign=paint(384,128,(g,w,h)=>{
   g.fillStyle='#0f244d';g.beginPath();g.roundRect(6,6,w-12,h-12,28);g.fill();g.lineWidth=10;g.strokeStyle='#59faff';g.stroke();
   g.fillStyle='#ecffff';g.textAlign='center';g.textBaseline='middle';g.font='900 79px sans-serif';g.fillText('飞跃',192,68);
   for(const x of [64,320])for(const y of [33,64]){
     g.beginPath();g.moveTo(x-26,y+18);g.lineTo(x,y-4);g.lineTo(x+26,y+18);g.lineTo(x+26,y+36);g.lineTo(x,y+14);g.lineTo(x-26,y+36);g.fill();
   }
 });
 const face=new T.PlaneGeometry(2.94,.98),plate=new T.MeshBasicMaterial({map:sign,alphaTest:.48});
 const signs=track.ramps.map(({s,side})=>{
   const p=track.point(s-4,side*3.45);
   const label=new T.Mesh(face,plate);
   label.position.copy(p);label.rotation.y=track.yaw(s-4);
   return label;
 });
 // Lift the approach sign clear of the chase camera before takeoff.
 pads.userData.tick=s=>{
   for(let i=0;i<signs.length;i++){
     const d=(track.ramps[i].s-s+5*track.length)%track.length,label=signs[i];
     label.visible=d>8&&d<138;
     if(!label.visible)continue;
     const k=min(1,(d-8)/11);
     label.scale.setScalar(k*(2-k));label.position.y=4.29+1.9*(1-k);
   }
 };
 pads.add(...signs);
 return pads;
}
// Show both choices before lane lock. The amber arrow leads to the basket,
// the ivory one follows the shorter line through the turn.
function forks(track){
 const map=paint(256,512,(g,w,h)=>{
   for(let i=0;i<2;i++){
     const x=64+128*i;
     g.fillStyle=i?'#ffd443':'#fff3d1';
     g.beginPath();g.moveTo(x,5);g.lineTo(x+59,188);g.lineTo(x+16,141);
     g.lineTo(x+16,449);g.lineTo(x-16,449);g.lineTo(x-16,141);g.lineTo(x-59,188);
     g.closePath();g.fill();rect(g,g.fillStyle,x-16,470,32,39);
   }
 });
 const paintwork=strips(track,map,strip=>{
   for(const {s,side} of track.gates)for(const d of [-1,1]){
     const food=d===side;
     strip(s-40,14,(t,j)=>{
       const x=d*(.98+(food?3.32:2.27)*(1-(1-t)**2));
       return [x+(j-.5)*2.2,.008,(Number(food)+j)*.5,t]
     });
   }
 });
 paintwork.material.alphaTest=.48;
 return paintwork
}
// Beijing Road's glass windows display a warm-lit brick pavement below the
// surface. Bake the glass, brass edging and soft shadows together for mobile.
function relics(track){
 const rand=seed(632);
 const map=paint(384,1024,(g,w,h)=>{
   rect(g,'#3b231f',0,0,w,h);
   for(let row=0;row<27;row++){
     for(let col=0;col<4;col++){
       const x=(col-(row%2)*.5)*129+rand()*5,y=39*row+rand()*4;
       const c=['#bb8254','#986143','#986044','#b6724b','#845646'][Math.floor(rand()*5)];
       rect(g,c,x,y,121,35);rect(g,'#ffbd7299',x,y,121,3);
       for(let i=0;i<35;i++)rect(g,i%2?'#36202d38':'#ffdaa224',x+rand()*110,y+rand()*29,2+rand()*10,rand()*5);
     }
   }
   const shade=g.createLinearGradient(0,0,w,0);
   ['#250e04','#ffad464d','#6b261621','#6b261621','#ffad464d','#250e04'].forEach((c,i)=>shade.addColorStop(i/5,c));
   rect(g,shade,0,0,w,h);
   for(const x of [26,w-32]){
     rect(g,'#ffb024',x-4,0,15,h);rect(g,'#ffeeaa',x,0,6,h);
   }
   rect(g,'#376e9944',0,0,w,h);
   g.save();g.rotate(.539);
   for(let i=-1;i<6;i++){
     rect(g,'#cefaff60',0,242*i,932,69);
     rect(g,'#efffff83',0,242*i+80,932,12);
   }g.restore();
   for(const x of [0,184,w-16]){
     rect(g,'#282937',x,0,16,h);rect(g,'#d5b18e',x+2,0,6,h);rect(g,'#91624b',x+8,0,4,h);
   }
   for(let y=0;y<h;y+=256){
     rect(g,'#20182a',0,y,w,18);rect(g,'#a66c4c',0,y+1,w,11);rect(g,'#ffe8a5',0,y+1,w,4);
     for(const x of [8,192,w-8])rect(g,'#412c2a',x-4,y+4,8,8);
   }
 });
 map.wrapT=T.RepeatWrapping;
 return strips(track,map,strip=>{
   for(const [s,n] of [[9,60],[280,72],[660,84],[890,72]]){
     strip(s,n,(t,j)=>[(j-.5)*4.25,.009,j,n*t/12]);
   }
 });
}
export function makeRoad(track){
 const {id,gates,length,half}=track,night=id===2||id===4;
 const root=new T.Group(),sky=mkSky(id);root.add(sky,checkerGate(track),...chevrons(track));
 const pads=track.ramps?.length?jumps(track):null;
 if(pads)root.add(pads);
 if(gates.length)root.add(forks(track));
 if(id===3)root.add(relics(track));
 const surface=asphalt(night,id);
 function ribbon(a,b,y,h,s0,s1,n,m,repeat=1,shade){
  const pos=[],uv=[],indices=[],colors=[];
  for(let i=0;i<=n;i++){
   const s=s0+(s1-s0)*i/n;
   for(let j=0;j<2;j++){
    const v=track.point(s,j?b:a);pos.push(v.x,j?h:y,v.z);uv.push(j,repeat*i/n);
    if(shade){const color=shade(i,j);colors.push(color.r,color.g,color.b)}
   }
   let q=2*i;if(i<n)indices.push(q,q+1,q+2,q+1,q+3,q+2);
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(indices);
  if(shade)geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  m.side=T.DoubleSide; const mesh=new T.Mesh(geom,m);root.add(mesh);return mesh;
 }
 const asphaltMaterial=new T.MeshBasicMaterial({map:surface});
 ribbon(-half-.05,half+.05,0,0,0,length,length,asphaltMaterial,round(length/29));
 const walk=new T.MeshBasicMaterial({color:night?0x3f3348:0xc9b5a1});
 const wallTex=paint(128,512,(g,w,h)=>{
  for(let i=0;i<2;i++){
   const grad=g.createLinearGradient(0,0,w,0);
   const ramp=id===4?(i?['#1e133c','#411e75','#ec36c5','#fdabed']:['#081136','#113178','#1471dc','#6cfcff']):
     id===3?(i?['#693933','#d39959','#ffcd72','#fff4c7']:['#440c19','#942128','#c9241b','#ff5a30']):
     i?['#867775','#d4c9bd','#fff4e3','#fff7f5']:['#85162a','#d33327','#f95430','#ff8051'];
   ramp.forEach((c,i)=>grad.addColorStop(i/3,c));
   rect(g,grad,0,256*i,w,256);rect(g,'#2a111e66',0,256*i,w,6);
   rect(g,'#57818c55',0,239+256*i,w,5);
   for(let j=0;j<2;j++)rect(g,'#522c1e88',64,256*i+23+j*181,4,12);
  }
 });wallTex.wrapT=T.RepeatWrapping;
 const wall=new T.MeshBasicMaterial({map:wallTex,color:night?0xd1c5df:0xffffff});
 const top=new T.MeshBasicMaterial({color:id===4?0xa6f3ff:night?0xf7d4b6:0xffecd1});
 for(let side of [-1,1]){
   const w=side*half;
   ribbon(w,side*(side===1&&id===2?8.85:28),-.015,-.015,0,length,length,walk);
   ribbon(w,w+side*.11,-.03,.74,0,length,length,wall,round(length/4.2));
   ribbon(w+side*.11,w+side*.48,.74,.74,0,length,length,top);
   ribbon(w+side*.48,w+side*.48,.74,0,0,length,length,wall,round(length/4.2));
 }
 const food=[],arrows=[],islands=[];
 const cap=new T.MeshBasicMaterial({map:paint(192,128,(g,w,h)=>{
   rect(g,'#21172a',0,0,w,h);
   for(let i=-1;i<4;i++){
     const x=66*i;
     g.fillStyle='#ffce30';g.beginPath();g.moveTo(x,7);g.lineTo(x+32,7);
     g.lineTo(x+87,121);g.lineTo(x+55,121);g.closePath();g.fill();
   }
 })});
 gates.forEach(({s,side},i)=>{
   const island=[];
   for(let dir of [-1,1]){
    island.push(ribbon(dir*.51,dir*.44,.012,.57,s-10,s+10,22,wall,6));
    island.push(ribbon(0,dir*.44,.57,.57,s-10,s+10,22,top));
   }
   const post=new T.Mesh(new T.BoxGeometry(.99,.61,.33),cap);post.position.copy(track.point(s-10));post.rotation.y=track.yaw(s-10);post.position.y=.3;root.add(post);
   island.push(post);islands.push(island);
   const icon=paint(384,124,(g,w,h)=>{
    g.fillStyle='#1d1930';g.beginPath();g.roundRect(0,0,w,h,20);g.fill();g.strokeStyle='#ffdc6f';g.lineWidth=9;g.stroke();
    g.fillStyle='#ffdd6d';g.textAlign='center';g.textBaseline='middle';g.font='900 76px sans-serif';g.fillText((side>0?'':'‹ ')+(i%2?'凤爪':'虾饺')+(side>0?' ›':''),w/2,h/2+4)
   });
   const sign=new T.Mesh(new T.PlaneGeometry(3.3,1.05),new T.MeshBasicMaterial({map:icon,transparent:true}));
   sign.position.copy(track.point(s-14,side*4.3));sign.position.y=4.23;sign.rotation.y=track.yaw(s-14);root.add(sign);arrows.push(sign);
   const dumpling=makePickup(i%2);dumpling.position.copy(track.point(s,side*4.3));dumpling.rotation.y=track.yaw(s);root.add(dumpling);food.push(dumpling)
 });
 root.userData.tick=(s,t,player,camera)=>{
  sky.position.copy(camera.position);
  pads?.userData.tick(s);
  gates.forEach((g,i)=>{
    const d=(g.s-s+5*length)%length;
    for(const piece of islands[i])piece.visible=d<145||d>length-24;
    food[i].visible=d<125&&!(player.collected&(1<<i));
    arrows[i].visible=d>16&&d<140;
    if(food[i].visible){food[i].position.y=1.05+.14*sin(t*3.5);food[i].userData.spin.rotation.y=t*2}
  })
 };
 return root;
}

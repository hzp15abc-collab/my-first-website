// 廣州 · Four home grounds. Geometry uses metres, with both rims 3.05 m above the paint.
import * as T from 'three';
const {PI,sin,cos,sqrt,hypot,abs,min,max}=Math, tau=PI*2;
const font='"PingFang SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif';
const cream='#fffbdf';
const palettes=[
 // run-off, playing area, inside arc, paint, border, line, hot detail
 ['#22434b','#237c85','#318d94','#d47548','#123c4b',cream,'#ffd566'],
 ['#101836','#323974','#484885','#763d78','#101a42','#e4f7ff','#66e8ff'],
 ['#0d3531','#147069','#247b70','#bd4934','#112b31','#ffe8c8','#ffb943'],
 ['#0c3945','#d29862','#e0ab71','#096774','#0c3945',cream,'#ff9251']
];
const venues=['市桥榕树头','珠江夜场','宝业路街场','广州冠军体育馆'];
const venuesEn=['SHIQIAO  •  511400','PEARL RIVER','BAOYE ROAD','GZ FIVE  •  ARENA'];
function brush(w,h){const el=document.createElement('canvas');el.width=w;el.height=h;return el.getContext('2d',{willReadFrequently:true})}
function tex(c){const t=new T.CanvasTexture(c.canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function letters(c,s,x,y,size,tint,width,bold=900){
  c.fillStyle=tint;c.font=bold+' '+size+'px '+font;c.textAlign='center';c.textBaseline='middle';
  c.fillText(s,x,y,width);
}
function glow(c,x,y,w,h,color,strength=.5){
  c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha*=strength;
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,color);g.addColorStop(.23,color+'90');g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function round(c,x,y,r,fill){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=fill;c.fill()}
function floorMap(id,R){
  const c=brush(1152,2048), [out,ground,rim,key,border,line,hot]=palettes[id], arena=id===3;
  c.translate(576,1024);c.scale(64,64);
  const rect=(x,z,w,h,col)=>{c.fillStyle=col;c.fillRect(x,z,w,h)};
  rect(-9,-16,18,32,out);rect(-7.5,-14,15,28,ground);
  const cut=6.60, radius=6.75, theta=Math.acos(cut/radius), corner=-12.42+radius*sin(theta);
  function arcArea(){
    c.beginPath();c.moveTo(-cut,-14);c.lineTo(-cut,corner);c.arc(0,-12.42,radius,PI-theta,theta,true);c.lineTo(cut,-14)
  }
  for(let d=0;d<2;d++){
    c.rotate(PI);arcArea();c.fillStyle=rim;c.fill();
    rect(-2.45,-14,4.90,5.8,key);
    if(!arena){
      round(c,0,-8.2,1.8,key);
      const grad=c.createLinearGradient(0,-14,0,0);grad.addColorStop(0,'#0e173329');grad.addColorStop(1,'#15151e00');
      c.fillStyle=grad;c.fillRect(-7.5,-14,15,14);
    }
    // Diagonal hash marks at both corners of each baseline.
    for(const s of [-1,1]){
      c.save();c.scale(s,1);c.transform(1,0,-.42,1,0,0);
      for(let j=0;j<6;j++)rect(.25+.23*j,-15.21,.117,.60,j<2?hot:line);
      c.restore()
    }
  }
  if(arena){
    // Individual maple staves with translucent grain, end joints and edge bevel.
    for(let z=-14;z<14;z+=.17)for(let x=-7.5;x<7.5;){
      const w=min(7.5-x,R()*1.2+1.6);
      rect(x,z,w,.17,R()>.5?'rgba(253,222,174,'+(R()*.22)+')':'rgba(57,20,11,'+(R()*.16)+')');
      rect(x,z,w,.011,'#37180844');rect(x,z,.012,.17,'#4c200f41');
      c.save();c.translate(x,z);c.beginPath();c.rect(0,0,w,.166);c.clip();
      for(let k=0;k<7;k++){
        const f=R()*.16,b=(R()-.5)*.03;c.beginPath();c.moveTo(0,f);c.bezierCurveTo(w*.2,f+b,w*.5,f-b,w,f+b);
        c.lineWidth=.006+R()*.012;c.strokeStyle=k%2?'#3f130c19':'#ffffdc27';c.stroke()
      }
      c.restore();x+=w
    }
  }else{
    // A faded oversize number in the asphalt, kept low contrast under the markings.
    c.save();c.transform(1,0,-.24,1,0,0);c.globalAlpha=.052;letters(c,'05',0,-.05,12.6,line,14);c.restore()
  }
  c.lineWidth=.061;c.strokeStyle=line;
  for(let d=0;d<2;d++){
    c.rotate(PI);arcArea();c.stroke();c.strokeRect(-2.45,-14,4.90,5.8);
    for(const side of [-1,1]){
      for(const z of [-12.25,-11.35,-10.93,-10.04,-9.13])rect(2.45*side,z,.2*side,.061,line);
      rect(7.5*side,-5.675,.2*side,.062,line);
    }
    c.beginPath();c.arc(0,-8.2,1.8,0,PI);c.stroke();
    c.setLineDash([.31,.25]);c.beginPath();c.arc(0,-8.2,1.8,PI,tau);c.stroke();c.setLineDash([]);
    c.beginPath();c.moveTo(-1.25,-12.85);c.arc(0,-12.42,1.25,PI,0,true);c.lineTo(1.25,-12.85);c.stroke();
    // Baseline branding leaves a gap for the stanchion.
    c.save();
    letters(c,'G Z   F I V E',-3.74,-14.91,.56,line,4.45);
    letters(c,venues[id].split('').join(' '),3.74,-14.92,.50,line,4.2);c.restore();
    c.save();c.rotate(PI/2);
    letters(c,venuesEn[id],-8.2,-8.08,.34,line,6);
    letters(c,'G U A N G Z H O U     •     开 波 喇',3.70,-8.09,.32,line,6.85);c.restore();
    c.save();c.rotate(-PI/2);
    letters(c,'///   够 脚 就 开 波',3.23,-6.91,.23,line,3.6);c.restore()
  }
  c.lineWidth=.074;c.strokeRect(-7.5,-14,15,28);c.beginPath();c.moveTo(-7.5,0);c.lineTo(7.5,0);c.stroke();
  round(c,0,0,1.8,border);c.beginPath();c.arc(0,0,1.8,0,tau);c.stroke();
  c.lineWidth=.028;c.strokeStyle=hot;c.beginPath();c.arc(0,0,1.63,0,tau);c.stroke();
  // Winged roundel and five-pointed star.
  c.save();c.rotate(-.14);
  for(let d=0;d<2;d++){
    c.rotate(PI);c.fillStyle=hot;
    for(let z=0;z<3;z++){
      c.beginPath();c.moveTo(1.47,-.41+z*.29);c.lineTo(2.67-z*.25,-.41+z*.29);
      c.lineTo(2.40-z*.25,-.21+z*.29);c.lineTo(1.47,-.21+z*.29);c.fill()
    }
  }
  c.transform(1,0,-.13,1,0,0);
  letters(c,'GZ',-.06,-.16,1.86,hot,2.22);letters(c,'GZ',-.08,-.23,1.86,line,2.22);
  letters(c,'★  F I V E  ★',0,.87,.33,hot,2.27);c.restore();
  // Set colour and roughness breakup in one bake, avoiding a fragment shader on mobile.
  c.resetTransform();
  const pixels=c.getImageData(0,0,1152,2048), p=pixels.data, grit=arena?8:20;
  for(let i=0;i<p.length;i+=4){const v=(R()-.50)*grit;p[i]+=v;p[i+1]+=v;p[i+2]+=v}
  c.putImageData(pixels,0,0);
  for(let k=0;k<(arena?550:1650);k++){
    const x=R()*1152,y=R()*2048;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+(R()-.5)*18,y+(R()-.5)*12);c.lineWidth=R()*2.2;
    c.strokeStyle=R()>.3?'#ffebb620':'#15132e20';c.stroke()
  }
  const v=c.createLinearGradient(0,0,0,2048);
  for(const f of [0,.055,.19,.81,.945,1]) v.addColorStop(f,f===0||f===1?'#041026c5':f<.1||f>.9?'#06162421':'#0a112600');
  c.fillStyle=v;c.fillRect(0,0,1152,2048);
  for(let i=0;i<2;i++){
    c.translate(1152,2048);c.rotate(PI);
    if(!id){
      for(let j=0;j<7;j++){
        const oy=R()*2048;
        for(let k=0;k<70;k++){
          c.save();c.translate(-80+R()*300,oy+R()*200);c.rotate(R()*PI);c.scale(1.8,.68);
          round(c,0,0,R()*24+3,'#132f4912');c.restore()
        }
      }
    }else{
      c.globalCompositeOperation='screen';
      for(let j=0;j<4;j++){
        const y=(j+.5)*512;
        glow(c,160,y,280,380,arena?'#ffedad':id===1?'#eb41b1':'#ff7539',arena?.19:.32);
        for(let l=-2;l<=2;l++){
          glow(c,190,y+l*22,285,14,'#fff5e0',arena?.30:.19);
          glow(c,145,y+l*22,180,7,'#fff5ee',.20)
        }
      }
      c.globalCompositeOperation='source-over';
    }
    glow(c,576,43,86,98,'#031021',.88);glow(c,577,188,44,21,'#031126',.19);
    const g=c.createLinearGradient(0,0,190,0);g.addColorStop(0,'#021432a0');g.addColorStop(1,'#02143200');rect(0,0,190,2048,g)
  }
  return tex(c)
}
// A shared atlas keeps score ribbons, terrace seating, adverts and shop fronts in one draw per side.
function placards(id,R){
  const c=brush(2048,1024), [out,ground,rim,key,border,line,hot]=palettes[id];
  c.fillStyle='#ffffff';c.fillRect(0,0,2048,1024);
  const areas={white:[.991,.012,.995,.022]};
  const area=(key,x,y,w,h,paint)=>{
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();paint(w,h);c.restore();
    areas[key]=[(x+2)/2048,1-(y+h-2)/1024,(x+w-2)/2048,1-(y+2)/1024]
  };
  const sign=(key,x,y,w,h,bg,fg,title,sub)=>{
    area(key,x,y,w,h,()=>{
      c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle=fg;c.lineWidth=2;c.strokeRect(4,4,w-8,h-8);
      if(id===1||id===2){c.shadowColor=fg;c.shadowBlur=9}
      letters(c,title,w/2,sub?h*.40:h*.52,sub?h*.65:h*.75,fg,w-28);
      if(sub)letters(c,sub,w/2,h*.82,h*.177,fg,w*.86,600)
    })
  };
  const stalls=[
    ['#b11e24','#ffdb77','阿强记牛杂','萝卜牛杂  ·  祖传老卤'],
    ['#005451','#ffedab','榕记冰室','港式奶茶  •  西多士  •  冻柠茶'],
    ['#731629','#ffc174','宝 业 大 排 档','生 猛 海 鲜    ·    啫 啫 煲'],
    ['#41275a','#f7c8f5','靓 仔 烧 烤','人 间 烟 火    •    宵 夜'],
    ['#285176','#dddfee','街坊理髮','剪  •  烫  •  染'],
    ['#a33829','#ffeea4','市 桥 士 多','烟 茶 糖 水  ·  冰 镇 汽 水'],
    ['#3e2722','#ffeec9','广味茶楼','一 盅 两 件    •    虾 饺 烧 卖'],
    ['#f2ce77','#a70612','粤 记 粥 粉 面','艇 仔 粥    •    鲜 虾 云 吞']
  ];
  stalls.forEach((s,i)=>sign(i,i%4*512,Math.floor(i/4)*128,512,128,...s));
  sign(8,0,256,512,108,border,cream,'G Z   F I V E');
  sign(9,512,256,512,108,id===1?'#ec4292':'#ed5928','#ffffff','够 脚 就 开 波');
  sign(10,1024,256,512,108,'#f2e5c5',border,venues[id],venuesEn[id]);
  sign(11,1536,256,512,108,'#172739',hot,'打 波 先 啦');
  area('windows',0,364,512,638,(w,h)=>{
    c.fillStyle=id===0?'#b7aba0':'#24314c';c.fillRect(0,0,w,h);
    for(let j=0;j<7;j++)for(let i=0;i<4;i++){
      const x=i*128,y=j*91;
      c.fillStyle=id===0?'#777975':'#191f31';c.fillRect(x+2,y+2,123,84);
      c.fillStyle=id===0?'#4c5c69':'#101628';c.fillRect(x+23,y+12,80,56);
      for(let k=0;k<3;k++){
        c.fillStyle=id===0?['#5c747f','#384959','#859398','#928f84'][Math.floor(R()*4)]:R()<.68?'#38405a':R()<.53?'#ffcf80':'#77c5cc';
        c.fillRect(x+25+k*26,y+14,24,48);
      }
      c.fillStyle='#07122477';c.fillRect(x,y+2,128,20);c.fillRect(x+7,y+58,115,24);
      c.fillStyle=id===0?'#bfaaa1':'#4a4758';c.fillRect(x+7,y+49,112,3);c.fillRect(x,y+68,126,7);
      for(let k=0;k<10;k++)c.fillRect(x+9+k*12,y+51,2,17);
      if(R()>.55){c.fillStyle=id===0?'#dad1b8':'#565464';c.fillRect(x+3,y+54,30,16);round(c,x+13,y+62,6,id===0?'#63696e':'#25263e')}
    }
  });
  area('crowd',512,364,1536,500,(w,h)=>{
    c.fillStyle='#0d1e34';c.fillRect(0,0,w,h);
    for(let r=0;r<9;r++){
      const y=r*58;
      c.fillStyle='#040e1d';c.fillRect(0,y+45,w,8);
      for(let j=0;j<46;j++){
        const x=j*34+(r%2)*16,k=y+R()*8-4;
        const skin=['#ba8568','#895646','#edc6a3','#b2765e','#e2a275'][Math.floor(R()*5)];
        const shirt=['#f05443','#d4c2b9','#2f506a','#104559','#efc159','#339eb5','#914854'][Math.floor(R()*7)];
        round(c,x,k+34,15,shirt);c.fillStyle=shirt;c.fillRect(x-14,k+34,28,14);
        if(R()>.7){
          c.strokeStyle=skin;c.lineWidth=4;c.beginPath();c.moveTo(x-12,k+27);c.lineTo(x-17,k+10);c.moveTo(x+13,k+30);c.lineTo(x+17,k+9);c.stroke()
        }
        round(c,x,k+13,11,'#12111b');round(c,x,k+16,8,skin);
        if(R()>.97)glow(c,x,k+12,43,43,'#c4edff',.95)
      }
    }
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#061332db');g.addColorStop(1,'#0f203458');
    c.fillStyle=g;c.fillRect(0,0,w,h)
  });
  area('led',512,864,1460,120,(w,h)=>{
    c.fillStyle=border;c.fillRect(0,0,w,h);
    for(let i=0;i<90;i++){
      c.fillStyle=i%2?out:key;c.beginPath();c.moveTo(i*18,0);c.lineTo(i*18+9,0);c.lineTo(i*18-21,h);c.lineTo(i*18-30,h);c.fill()
    }
    c.fillStyle='#00000077';c.fillRect(0,0,w,h);
    letters(c,'G Z    F I V E     / / /     广  州  够  脚  队     / / /     G U A N G Z H O U',730,60,72,cream,1400)
  });
  // Avoid WebKit sampling a zero-area UV at maximum anisotropy.
  const map=tex(c);map.anisotropy=1;return {areas,map}
}
// Static quadrilaterals are prelit per face and folded into indexed buffers.
function batch(group,atlas,material,lightMat){
  const glints=[],fans=[],indices=[],verts=[],colors=[],uv=[],color=new T.Color();
  function quad(a,b,d,e,tint,shade=1,area='white'){
    const n=verts.length/3;verts.push(...a,...b,...d,...e);indices.push(n,n+1,n+2,n+2,n+3,n);
    const [u,v,U,V]=atlas.areas[area];uv.push(u,v,U,v,U,V,u,V);
    color.set(tint).multiplyScalar(shade);
    for(let i=0;i<4;i++)colors.push(color.r,color.g,color.b)
  }
  function panel(x,y,z,w,h,c=0xffffff,area='white'){quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c,1,area)}
  function box(x,y,z,w,h,l,c,back=false){
    const i=x-w/2,j=x+w/2,a=y-h/2,b=y+h/2,g=z-l/2,k=z+l/2;
    quad([i,a,k],[j,a,k],[j,b,k],[i,b,k],c,.88);
    quad([i,b,k],[j,b,k],[j,b,g],[i,b,g],c,1.26);
    quad([i,a,g],[i,a,k],[i,b,k],[i,b,g],c,.76);
    quad([j,a,k],[j,a,g],[j,b,g],[j,b,k],c,.55);
    if(back){
      quad([i,a,g],[j,a,g],[j,b,g],[i,b,g],c,.73);
      quad([i,a,g],[j,a,g],[j,a,k],[i,a,k],c,.52)
    }
  }
  function rod(x,y,z,X,Y,Z,r,c,n=5,top=r){
    const dx=X-x,dy=Y-y,dz=Z-z,len=hypot(dx,dy,dz)||1;
    const u=hypot(dx,dz)||1,ux=dz===0&&dx===0?1:dz/u,uz=-dx/u;
    const vx=dy*uz/len,vy=(dz*ux-dx*uz)/len,vz=-dy*ux/len;
    let a,b;
    for(let j=0;j<=n;j++){
      const f=cos(j*tau/n),g=sin(j*tau/n),s=ux*f+vx*g,t=vy*g,v=uz*f+vz*g;
      const m=[x+s*r,y+t*r,z+v*r],p=[X+s*top,Y+t*top,Z+v*top];
      if(j)quad(a,m,p,b,c,.83+t*.25-s*.17+v*.2);
      a=m;b=p
    }
  }
  function orb(x,y,z,w,h,d,c,n=7,m=4){
    let last;
    for(let j=0;j<=m;j++){
      const e=j*PI/m-PI/2,l=sin(e),r=cos(e),row=[];
      for(let k=0;k<=n;k++){
        const p=(k+(j%2)*.34)*tau/n,f=cos(p),g=sin(p);
        row.push([x+f*w*r,y+h*l,z+d*g*r]);
        if(j&&k) quad(last[k-1],last[k],row[k],row[k-1],c,.69+l*.42-f*.12+g*.1)
      }
      last=row
    }
  }
  function fan(cb){
    const first=verts.length/3;
    cb();fans.push([first,verts.length/3,1.0+fans.length*2.41])
  }
  function shine(x,y,z,w,h,c){if(lightMat)glints.push([x,y,z,w,h,c])}
  function finish(){
    if(glints.length){
      const flares=batch(group,{areas:{white:[0,0,1,1]}},lightMat);
      for(const spark of glints)flares.panel(...spark);
      flares.finish()
    }
    const g=new T.BufferGeometry();g.setIndex(indices);
    if(material.userData.fanMotion){
      const phases=new Float32Array(verts.length/3);
      for(const [a,z,phase] of fans)phases.fill(phase,a,z);
      g.setAttribute('fanPhase',new T.BufferAttribute(phases,1))
    }
    for(const [k,a,size] of [['position',verts,3],['color',colors,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,size));
    const mesh=new T.Mesh(g,material);group.add(mesh);return mesh
  }
  return {quad,box,panel,rod,orb,shine,finish,fan}
}
function basket(root,atlas,mat,scoreMat,id){
  const {panel,box,rod,finish}=batch(root,atlas,mat), dark='#132338', edge=palettes[id][6], z=-12.42, board=z-.38;
  box(0,.22,-15.42,1.02,.44,1.61,dark,true);
  box(0,1.14,-15.12,.71,2.21,.82,'#182e42',true);
  box(0,1.26,-14.68,.75,2.41,.17,'#224761',true);
  panel(0,1.14,-14.583,.69,.17,0xffffff,8);
  for(let i=0;i<3;i++)box(0,.21+i*.085,-14.586,.73,.036,.014,edge);
  for(const s of [-1,1]){
    rod(.23*s,.71,-15.5,.23*s,3.25,-13.3,.095,'#566574',6);
    rod(.29*s,3.24,-13.38,.66*s,3.77,board-.04,.043,'#a0b6ba',6);
    rod(.29*s,3.24,-13.38,.68*s,3.12,board-.04,.047,'#8799ac',6);
    box(.9*s,3.475,board,.047,1.09,.067,cream,true);
    box(.296*s,3.292,board+.026,.044,.462,.023,cream,true)
  }
  box(0,3.25,-13.27,.65,.21,.89,'#435973',true);
  box(0,4.014,board,1.82,.048,.068,cream,true);
  box(0,2.931,board,1.86,.106,.15,'#f06923',true);
  box(0,3.51,board+.024,.627,.043,.024,cream,true);box(0,3.08,board+.024,.607,.044,.024,cream,true);
  box(0,3.01,board+.083,.28,.105,.16,'#eb4517',true);
  const hoop=batch(root,atlas,mat);
  for(let k=0;k<34;k++){
    const a=k*tau/34,b=(k+1)*tau/34;
    hoop.rod(.233*cos(a),3.05,z+.233*sin(a),.233*cos(b),3.05,z+.233*sin(b),.016,'#ff541b',6);
  }
  // Aluminium brace supporting an actual live courtside clock.
  box(0,4.12,board-.11,.071,.49,.08,dark,true);box(0,4.4,board-.105,1.24,.54,.137,dark,true);
  hoop.finish();
  const stand=finish();
  const ghost=new T.Mesh(stand.geometry,new T.MeshBasicMaterial({map:atlas.map,vertexColors:true,transparent:true,opacity:.116,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}));
  ghost.visible=false;root.add(ghost);
  const score=new T.Mesh(new T.PlaneGeometry(1.18,.5),scoreMat);score.position.set(0,4.4,board-.03);root.add(score);
  const glass=new T.Mesh(new T.PlaneGeometry(1.8,1.07),new T.MeshBasicMaterial({color:'#c0efff',opacity:.29,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}));
  glass.position.set(0,3.475,board);root.add(glass);
  const net=new T.Group();root.add(net);net.position.set(0,3.045,z);
  const lace=batch(net,atlas,mat),r=[.229,.192,.145,.136,.150,.145],dy=.084;
  for(let row=0;row<5;row++)for(let i=0;i<12;i++){
    const a=(i+.5*(row%2))*tau/12;
    for(const d of [-1,1]){
      const b=a+d*PI/12;
      lace.rod(r[row]*cos(a),-row*dy,r[row]*sin(a),r[row+1]*cos(b),-(row+1)*dy,r[row+1]*sin(b),.0062,'#fffce7',3)
    }
  }
  lace.finish();let last=-2;
  // Directly behind a basket, fade only the brace and keep a visible target.
  return {view(x,camZ){
    const rear=camZ<board && abs(x)<3.2+(board-camZ)*.33;
    stand.visible=!rear;score.visible=!rear;ghost.visible=rear;
    glass.material.opacity=rear?.05:.29
  },update(time,ball,side){
    if(time<last)last=-2;
    if(ball&&hypot(ball.x,ball.z*side-z)<.195&&ball.y>2.53&&ball.y<3.05)last=time;
    const d=time-last,e=d<0||d>1.2?0:Math.exp(-d*5);
    net.scale.y=1+e*(.27+.15*sin(d*33));net.rotation.x=e*(.21+.38*sin(d*22));net.rotation.z=e*.18*cos(d*19);
    net.scale.x=net.scale.z=1+e*.095*sin(d*31)
  }}
}
function spectator(b,x,z,level,k,R,dim=false){
  const {rod,orb,box}=b;
  const skin=['#d6996c','#fcc29c','#ab7258','#ebbb97','#805342'][k%5];
  const shirt=['#f56348','#f2cf7f','#265a78','#39afab','#e9d2ba','#446388','#7f4764','#fc9451'][Math.floor(R()*8)];
  const pants=['#3e3547','#283f5d','#564654'][k%3];
  const y=level+(R()-.5)*.13,f=R(),seated=f<.44;
  const h=seated?.60:.88,neck=h+.53;
  rod(x,y+h,z,x,y+neck,z,.171,shirt,6,.224);
  orb(x,y+neck+.15,z+.04,.121,.163,.13,skin,6,3);
  orb(x,y+neck+.24,z+.015,.138,.11,.14,'#201e29',6,3);
  for(const d of [-1,1]){
    const X=x+d*.12,K=seated?.34:.07;
    rod(x+d*.096,y+h,z,X,y+.475,z+K,.104,pants,4,.082);
    rod(X,y+.475,z+K,X+d*.025,level+.12,z+K-.035,.074,k%2?skin:pants,4,.047);
    box(X+d*.025,level+.082,z+K+.01,.137,.10,.245,k%3?'#e6e0cd':'#242334');
    const up=f>.73,elbow=y+neck+(up?.16:-.282),palm=elbow+(up?.22:(f>.52?.084:-.139)),dx=x+d*(up?.335:.235);
    rod(x+d*.173,y+neck-.07,z,dx,elbow,z+.14,.078,shirt,4,.053);
    rod(dx,elbow,z+.14,x+d*(up?.247:.167),palm,z+.31,.05,skin,4,.043)
  }
  for(const d of [-1,1])b.panel(x+d*.046,y+neck+.163,z+.165,.023,.017,'#472e31');
  b.panel(x,y+neck+.095,z+.163,.045,.013,'#833c2f');
  if(k%3===0)b.panel(x,y+neck-.268,z+.235,.10,.108,'#ffeff7');
  if(k%4===0)box(x,y+neck+.25,z+.117,.24,.037,.19,shirt);
  if(seated)box(x,level+.23,z,.4,.45,.31,dim?'#364663':'#c34935')
}
function banyan(b,x,z,R){
  const {rod,orb}=b;
  rod(x,0,z,x+.16,3.39,z,.5,'#675143',8,.29);
  for(let i=0;i<7;i++){
    const theta=i*tau/7,dx=cos(theta),dz=sin(theta),y=4+R()*2.5;
    rod(x,.69,z,x+dx*.92,0,z+dz*.9,.23,'#675549',5,.10);
    rod(x,1.76,z,x+1.75*dx,y,z+1.75*dz,.25,'#624f41',5,.092);
    for(let j=0;j<4;j++){
      const a=x+dx*2.07+(R()-.5)*3.0,f=z+dz*2.07+(R()-.5)*2;
      rod(a,y,f,a+.02,y-2*R(),f,.024,'#61493c',3,.012);
      orb(a,y+R(),f,1.1+R(),.96+R()*.94,1.4,['#679840','#46723f','#325c3f','#7fa03e'][j],7,4)
    }
  }
  for(let i=0;i<86;i++){
    const dx=(R()-.5)*6.8,dz=(R()-.5)*6.8;
    orb(x+dx,5.4+R()*2.5,z+dz,.22+R()*.46,.24+R()*.33,.35+R()*.36,i%3?'#73a046':'#b6c356',4,2)
  }
  orb(x,6.38,z,3.4,2.1,3,'#679855',8,5)
}
function lantern(b,x,y,z){
  b.rod(x,y,z,x,y-.39,z,.011,'#45394b',3);
  b.rod(x,y-.79,z,x,y-.99,z,.024,'#ffad56',4);
  b.rod(x,y-.28,z,x,y-.794,z,.092,'#ffd16e',6);
  b.orb(x,y-.54,z,.23,.241,.24,'#ff4926',8,4);
  b.orb(x,y-.532,z+.118,.173,.164,.172,'#ff9660',7,3)
}
function oldStreet(b,length,R,night,side){
  const {box,panel,rod,orb,quad}=b,N=Math.ceil(length/6)+2, W=6.19;
  for(let i=0;i<N;i++){
    const mid=(i+.5-N*.5)*W, sign=night?(i+side)%4:4+(i+side)%4;
    const z=-6.07-R()*.72,y=10+R()*6;
    const tint=night?['#443547','#685366','#424966','#674755'][sign]:['#b19f8a','#c7bfb9','#d1bbb6','#989789'][sign-4];
    box(mid,y/2,z-1.92,W-.045,y,3.84,tint);
    box(mid,y,z-1.7,W+.03,.35,4.72,tint);
    box(mid,y+1,z-1.7,1.88,1.8,2.07,tint);
    box(mid,y+.36,z-.94,.1,2.36,.1,'#665358');
    panel(mid,4.46+(y-4.75)/2,z+.04,W-.46,y-4.75,night?'#ffe2e5':'#fff4df','windows');
    for(let j=0;j<2;j++){
      const a=mid-.96+j*2.1;
      box(a,.99,z+.219,1.968,1.98,.586,'#171f2e');
      panel(a,1.62,z+.526,1.87,1.52,night?'#ffc268':'#ab8871');
      box(a,1.44,z+.552,.052,1.72,.043,tint);
      box(a,.469,z+.671,1.97,.938,.345,tint);
      box(a,.958,z+.676,2.048,.11,.465,'#dcc0a2');
      for(let k=-3;k<4;k++)box(a+k*.245,1.145,z+.728,.149,.144+R()*.303,.196,['#b2533e','#555446','#dd8832'][k%3+1]||tint)
    }
    for(const d of [-1,1]){
      box(mid+d*2.69,1.79,z+.241,.53,3.59,.71,tint);
      box(mid+d*2.705,3.37,z+.65,.55,.075,.084,night?'#ffc652':'#cbb889')
    }
    const awning=night?['#b64646','#367467','#813041','#ad4075'][sign]:['#518474','#b64e36','#34726c','#bf753a'][sign-4];
    box(mid,3.571,z+.412,W-.174,1.18,.42,'#302b2f');panel(mid,3.571,z+.635,W-.268,1.1,'#ffffff',sign);
    for(let k=0;k<12;k++){
      const x=mid-2.78+k*.463,col=k%2?awning:night?'#ffb861':'#edd2a3';
      quad([x,2.405,z+2.024],[x+.469,2.405,z+2.024],[x+.469,2.97,z+.403],[x,2.97,z+.403],col);
      box(x+.233,2.309,z+2.024,.469,.19,.06,col)
    }
    if(night){
      for(const d of [-1,1])b.shine(mid+d*2.05,1.83,z+2.42,2.1,1.95,'#ff5f1a');
      b.shine(mid,1.29,z+1.79,8.64,3.76,'#a14518');
      for(const d of [-1,1])lantern(b,mid+2.06*d,2.39,z+2.106);
      if(abs(mid)<length/2-.8){
        const v=z+4.239;
        rod(mid,.051,v,mid,.72,v,.078,'#917679',5);
        orb(mid,.76,v,.64,.075,.62,'#bc6342',9,4);
        for(let j=0;j<3;j++){
          const x=mid+cos(j*tau/3),p=v+sin(j*tau/3)*.78;
          box(x,.397,p,.355,.076,.328,'#d23d35');
          for(const d of [-1,1])box(x+.158*d,.183,p,.052,.36,.232,'#cb362c');
          orb(mid+.38*cos(j*tau/3),.854,v+.35*sin(j*tau/3),.13,.071,.128,'#ffddb2',5,3)
        }
      }
    }
  }
  for(let i=0;i<2;i++){
    let Y=5.55+i*1.6;
    for(let k=0;k<20;k++){
      const x=(k/20-.5)*length,y=5.55+i*1.6-sin((k+1)*PI/20)*1.93;
      rod(x,Y,-4+i,x+length/20,y,-4+i,.018,'#393544',3);
      if(night){
        if(k%3===1){lantern(b,x,Y,-4+i);b.shine(x,Y-.51,-3.6+i,2.14,2.03,'#ff6427')}
        else orb(x,Y-.047,-4+i,.056,.092,.056,k%2?'#fff8cf':'#ffbc62',5,3)
      }
      Y=y
    }
  }
  if(!night){
    for(const d of [-1,1])banyan(b,d*(length/2-4.28),-3.54,R)
  }
}
function pearl(b,L,R,side){
  const {box,rod,orb,panel,quad}=b;
  // Pearl River, reflections and promenade.
  quad([-L/2,-.24,0],[L/2,-.24,0],[L/2+36,-.24,-36],[-L/2-36,-.24,-36],'#192f56');
  box(0,.08,-2.615,L,.28,.245,'#4a6096');
  box(0,.3,-2.815,L,.062,.08,'#94f1fc');
  box(0,.01,-17.25,L+34.5,.29,1.55,'#0d122a');
  box(0,.16,-16.48,L+34.5,.12,.077,'#febc83');
  box(0,.58,-17,L+34,.083,.083,'#89d7fc');
  for(let j=-8;j<=8;j++){
    const x=j*4,z=-22-R()*9,h=6+R()*18;
    box(x,h/2,z,3.82,h,3,'#26324d');
    box(x,1.95,z+2,4.16,4,1.1,'#142344');
    panel(x,1.96,z+2.56,3.96,3.9,'#f8cb9f','windows');
    panel(x,h*.5,z+1.53,3.48,h-.58,'#b1b8dd','windows');
    const tone=['#ff75cc','#ffb975','#8ceef5','#9d83ff'][Math.floor(R()*4)];
    box(x,h,z,3.89,.271,3.01,tone);
    panel(x+1.83,h*.51,z+1.537,.091,h*.96,tone);
    for(let k=0;k<51;k++){
      const a=x+(R()-.5)*2.67,f=-3-R()*13,d=R()*1.3+.5;
      if(abs(a)>L/2-f)continue;
      quad([a,-.213,f],[a+d,-.213,f],[a+d,-.213,f-.12],[a,-.213,f-.103],tone,.17+R()*.31)
    }
  }
  for(let i=0;i<=L;i+=1.5)box(i-L*.5,.585,-2.49,.062,1.17,.061,'#527698');
  for(let i=0;i<3;i++)box(0,.52+i*.331,-2.49,L,.06,.062,i===2?'#81faff':'#4d82a8');
  box(0,.088,-2.63,L,.162,.582,'#b150c5');
  if(side===0){
    // Scaled silhouette of the Canton Tower. Cross lattice follows the hyperboloid profile.
    const x=-8.52,z=-12.1;
    rod(x,-.3,z,x,.38,z,2.71,'#eb72b3',12,2.17);
    b.shine(x,2,z+2.1,11,8,'#3775a8');b.shine(x,9.02,z+1.6,8,10,'#792469');
    const hues=['#7be8ff','#78d2ff','#8387ff','#fd5ae9','#ff5da8','#ff904a','#ffcf82','#f85bbd','#a684ff','#7cc3fa'];
    const w=j=>.45+Math.pow((j-5)/5,2)*.976;
    for(let j=0;j<10;j++){
      const y=j*1.03;
      rod(x,y,z,x,y+1.03,z,w(j)*.77,hues[j],12,w(j+1)*.77);
      for(let k=0;k<14;k++){
        const a=k*tau/14;
        for(let d of [-1,1]){
          const f=a+d*.35;
          rod(x+w(j)*cos(a),y,z+w(j)*sin(a),x+w(j+1)*cos(f),y+1.03,z+w(j+1)*sin(f),.025,d===1?'#f5ccfe':hues[j],3)
        }
      }
    }
    for(let j=0;j<4;j++)rod(x,10.01+j*.19,z,x,10.1+j*.19,z,1.41,j%2?'#ffe6de':'#7457c6',14);
    rod(x,10.71,z,x,13.21,z,.22,'#d1a6ff',6,.035);orb(x,13.24,z,.12,.15,.12,'#ff4d4f')
  }
}
function stadium(b,L,R){
  const {box,panel,quad,rod}=b;
  const n=Math.round(L/9);
  const edge=L/2;
  for(let j=0;j<2;j++){
    const h=1.29+j*5.5,z=-1.02-j*4;
    for(let i=0;i<n;i++){
      const x=i*L/n-L/2,y=x+L/n;
      quad([x,h,z],[y,h,z],[y,h+4.96,z-5.5],[x,h+4.96,z-5.5],'#ffffff',1,'crowd');
      for(let k=0;k<12;k++){
        box(x+.091,h+.39*k,z-.438*k,.34,.41,.45,'#40516c')
      }
    }

    // Fill each corner with a raked section and a continuous digital fascia.
    quad([edge,h,z],[edge-z,h,0],[edge-z+5.5,h+4.96,0],[edge,h+4.96,z-5.5],'#ffffff',1,'crowd');
    quad([edge,h-1.11,z+.15],[edge-z-.15,h-1.11,0],[edge-z-.15,h,0],[edge,h,z+.15],'#192b4b');
    quad([edge,h-.827,z+.2],[edge-z-.2,h-.827,0],[edge-z-.2,h-.116,0],[edge,h-.116,z+.2],'#ffffff',1,j?'led':8);
    box(0,h-.503,z-.21,L,1.068,.62,'#213449');
    for(let i=0;i<n;i++)panel((i+.5)*L/n-L*.5,h-.493,z+.123,L/n-.14,.76,0xffffff,'led');
    for(const k of [-1,1])box(0,h-.506+k*.476,z+.143,L,.042,.075,k===1?'#ffb251':'#64ddff')
  }
  quad([edge,11.6,-9.42],[edge+9.42,11.6,0],[edge+9.42,14.52,0],[edge,14.52,-9.42],'#162940');
  box(0,13.08,-9.62,L,3.88,1.56,'#172b45');
  for(let i=0;i<Math.ceil(L/4);i++){
    const x=(i+.5)*L/Math.ceil(L/4)-L/2;
    box(x,11.82,-7.926,2.91,.662,.401,'#21324b');
    b.shine(x,11.8,-7.45,7.4,5.6,'#ebf6ff');
    for(let j=0;j<6;j++)box(x+(j-2.5)*.47,11.8,-7.713,.364,.444,.12,'#edf8ff')
  }
}
function surround(id,axis,b,R){
  const L=axis%2?32:18, {box,rod,panel,orb,quad}=b;


  if(id===3)stadium(b,L,R);else if(id===1)pearl(b,L,R,axis);
  else oldStreet(b,L,R,id===2,axis);
  // Rails, ribbon boards and a front row of courtside regulars.
  const n=axis%2?7:5;
  for(let j=0;j<n;j++){
    const x=((j+.5)/n-.5)*L,w=L/n-.15;
    if(id!==0||j%2===0){
      box(x,.338,-.124,w+.048,.703,.26,'#152139');
      panel(x,.345,.013,w,.565,0xffffff,8+(axis+j)%4)
    }else{
      box(x,.48,-.124,w+.048,.091,.10,'#314249');
      for(let k=0;k<3;k++)box(x+(k-1)*w/2,.24,-.124,.07,.47,.08,'#314249')
    }
  }
  for(let j=0;j<L-2;j++){
    const x=j-L*.5+1.57+(R()-.5)*.33;
    if((abs(x)<1.27&&axis%2===0)||R()<(id===3?.12:.32))continue;
    b.fan(()=>spectator(b,x,-.69-R()*.21,0,j,R,id===3))
  }
  if(id!==3){
    for(const d of [-1,1]){
      const x=d*(L*.5-1.99),z=-1.95;
      rod(x,0,z,x,5.34,z,.09,'#21313c',6,.064);
      box(x,5.42,z,1.575,.54,.17,'#202938');
      b.shine(x,5.42,z+.224,5.1,3.04,id===1?'#b0ccff':'#ffe0a3');
      for(let j=0;j<5;j++)box(x+(j-2)*.30,5.42,z+.11,.23,.36,.085,id===0?'#dddccc':'#fff9dc')
    }
  }
}
// A single baked apron supplies environmental contact shadows, bounced light and paving.
// It stays visible below the camera even when the nearby stand is hidden.
function apron(id,R){
  const water=id===1;
  const c=brush(768,1024);
  c.translate(384,512);c.scale(24,24);
  c.fillStyle=['#82796c','#14213d','#362934','#152034'][id];
  c.fillRect(-16,-22,32,44);
  for(let j=-21;j<22;j++)for(let i=-11;i<12;i++){
    const x=(i+(j%2)*.5)*1.5;
    c.fillStyle='rgba(255,250,224,'+R()*.075+')';c.fillRect(x,j,1.47,.969)
  }
  for(let i=0;i<4;i++){
    const L=i%2?32:18,z=i%2?-9:-16;
    c.save();c.rotate(-i*PI/2);c.translate(0,z);
    if(id===0){
      for(let f=0;f<L;f++){
        glow(c,f-L/2,-3.7,3.4,1.83,'#201c25',.21);
        for(let k=0;k<14;k++)glow(c,f-L/2+R(),-R()*4.2,.58,.36,'#102139',.25)
      }
      for(const d of [-1,1]){
        const x=d*(L/2-4.28);
        glow(c,x,-3.54,2.84,2.69,'#111d21',.75);
        glow(c,x,-3.54,.92,.95,'#0f1e29',.82)
      }
    }else{
      for(let f=0;f<L;f+=6){
        if(id===2)glow(c,f-L/2+3.47,-3.36,4.18,2.71,'#fc8638',.95);
        glow(c,f-L/2+2.16,-1.77,4.24,2.12,water?'#217edd':'#a0745a',.47);
      }
    }
    for(let f=0;f<L;f++){
      glow(c,f-L/2,-.63,1.87,1.14,'#111323',.43);
      glow(c,f-L/2+.58,-.64,.49,.33,'#080d11',.75)
    }
    c.restore()
  }
  const m=new T.Mesh(new T.PlaneGeometry(32,1024/24),new T.MeshBasicMaterial({map:tex(c)}));
  m.rotation.x=-PI/2;m.position.y=-.026;
  if(water)m.scale.set(23.1/32,37.1*24/1024,1);
  return m
}
function haloTexture(){
  const c=brush(128,128);
  glow(c,64,64,64,64,'#ffffff',.24);
  glow(c,64,64,33,33,'#ffffff',.5);
  glow(c,64,64,18,18,'#ffffff',.84);
  return new T.MeshBasicMaterial({map:tex(c),vertexColors:true,side:T.DoubleSide,forceSinglePass:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
}

function dome(root,id,colors){
  const geo=new T.SphereGeometry(74,28,28),map=geo.attributes.position,tints=new T.BufferAttribute(new Float32Array(map.count*3),3);
  const bottom=new T.Color(colors[0]),top=new T.Color(colors[1]),col=new T.Color();
  for(let k=0;k<map.count;k++){
    const x=map.getX(k),y=map.getY(k),f=(max(0,y)/74)**.64;
    col.copy(bottom).lerp(top,min(1,f*1.91));
    if(id===0&&y>0)col.lerp(new T.Color(0xffecb5),.26*max(0,-x/74));
    tints.setXYZ(k,col.r,col.g,col.b)
  }
  geo.setAttribute('color',tints);const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.BackSide,depthWrite:false}));mesh.renderOrder=-10;root.add(mesh)
}
function clockFace(c,a,b,s){
  c.fillStyle='#070e17';c.fillRect(0,0,256,108);
  c.fillStyle='#254455';c.fillRect(4,51,248,1);
  letters(c,'G Z',35,22,25,'#95f7ff',52);
  letters(c,'客',221,22,25,'#f99166',52);
  letters(c,Math.floor(s/60)+':'+String(s%60).padStart(2,'0'),128,24,41,'#ff5732',94);
  for(let t=0;t<2;t++)letters(c,String(t?b:a).padStart(2,'0'),60+t*136,79,53,t?'#ff985b':'#98eeff',76);
  letters(c,'•',128,79,32,'#ffba63',27)
}
export function createCourt(index=0){
  const id=index|0,root=new T.Group(),skins=[
    [0xffdcc1,0x71b5dc,0xffe3cd],[0xe071a0,0x132052,0x735789],
    [0x974359,0x121932,0x654254],[0x121b31,0x090e21,0x18203a]
  ],[sky,zenith,fog]=skins[id];
  let seed=3710+id*393;
  const R=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
  const floor=new T.Mesh(new T.PlaneGeometry(18,32),new T.MeshBasicMaterial({map:floorMap(id,R)}));
  floor.rotation.x=-PI/2;root.add(floor);
  const atlas=placards(id,R),mat=new T.MeshBasicMaterial({map:atlas.map,vertexColors:true,side:T.DoubleSide});
  // Spectators share geometry with stands. One small per-vertex phase attribute
  // lets them sway independently and respond to a basket without extra draws.
  const time={value:0},cheer={value:0};
  mat.userData.fanMotion=true;
  mat.onBeforeCompile=shader=>{
    shader.uniforms.fanTime=time;shader.uniforms.fanCheer=cheer;
    shader.vertexShader='attribute float fanPhase; uniform float fanTime,fanCheer;\n'+shader.vertexShader.replace('#include <begin_vertex>',[
      '#include <begin_vertex>',
      'if(fanPhase>0.){',
      '  float standing=smoothstep(.32,1.46,position.y);',
      '  float bounce=sin(fanTime*12.5+fanPhase);',
      '  transformed.x+=standing*(.038+.04*fanCheer)*sin(fanTime*2.7+fanPhase);',
      '  transformed.y+=standing*(.019*sin(fanTime*3.12+fanPhase)+fanCheer*(.054+.052*bounce));',
      '  transformed.y+=smoothstep(.01,.09,position.y)*fanCheer*.124*max(0.,bounce);',
      '}'
    ].join('\n'))
  };
  const c=brush(256,108);clockFace(c,0,0,0);
  const led=tex(c);led.generateMipmaps=false;led.minFilter=T.LinearFilter;
  const scoreboard=new T.MeshBasicMaterial({map:led});
  dome(root,id,[sky,zenith]);
  root.add(apron(id,R));
  const blocks=[],baskets=[],lights=id?haloTexture():null;
  for(let i=0;i<4;i++){
    const side=new T.Group();root.add(side);blocks.push(side);
    side.rotation.y=i*PI/2;side.translateZ(i%2?-9:-16);
    const b=batch(side,atlas,mat,lights);surround(id,i,b,R);b.finish();
    if(i%2===0){
      const backstop=new T.Group();root.add(backstop);
      backstop.rotation.y=i*PI/2;baskets.push(basket(backstop,atlas,mat,scoreboard,id))
    }
  }
  let lastA=-1,lastB=-1,lastSec=-1,lastBasket=-5;
  return {root,sky,fog,
    view(camera){
      const {x,z}=camera.position;
      // When an endline camera crosses the upright its frame must not cover the player.
      baskets[0].view(x,z);baskets[1].view(x,-z);
      blocks[0].visible=z>-16;blocks[1].visible=x>-9;
      blocks[2].visible=z<16;blocks[3].visible=x<9
    },
    update(t,ball,score=[0,0],clock=0){
      baskets[0].update(t,ball,1);baskets[1].update(t,ball,-1);
      if(t<time.value)lastBasket=-5;
      if(lastA!==-1&&(score[0]>lastA||score[1]>lastB))lastBasket=t;
      time.value=t;cheer.value=t>=lastBasket?Math.max(0,1-(t-lastBasket)/1.65):0;
      const s=Number.isFinite(clock)?Math.min(5999,Math.max(0,Math.ceil(clock))):0;
      if(score[0]!==lastA||score[1]!==lastB||s!==lastSec){
        lastA=score[0];lastB=score[1];lastSec=s;
        clockFace(c,lastA,lastB,s);led.needsUpdate=true
      }
    }
  }
}

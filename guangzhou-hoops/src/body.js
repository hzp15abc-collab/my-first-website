// GZ Five • Tailored mesh uniform, 14-bone skin and analytic limb rig.
// Distances in the pattern are millimetres for a 1.90m athlete.
import * as T from 'three';
import {createHead} from './heads.js';
import {roster} from './roster.js';

const {PI,sin,cos,abs,max,min,sqrt}=Math, tau=2*PI;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const clamp=x=>min(1,max(0,x));
const lerp=(x,y,t)=>x+(y-x)*t;
const smooth=x=>{let a=clamp(x);return a*a*(3-2*a)};

const kits=[
 {base:0xf2e9cf,ink:0x073f45,pop:0xf25922,hi:0xf6bb5f,side:0x128783,white:0xfff5dc},
 {base:0x101637,ink:0xffb341,pop:0xe23940,hi:0xffe2aa,side:0x462966,white:0xffecd1}
];
const css=n=>'#'+n.toString(16).padStart(6,'0');
// No downloaded fonts. Measured strokes keep lettering centered even as the
// browser swaps its local font or the roster includes longer surnames.
function uniform(info,away,hero,skin) {
  if(typeof document==='undefined') return null;
  const {base,ink,pop,hi,side,white}=kits[away];
  const canvas=document.createElement('canvas'),res=hero?1:.5;
  canvas.width=1024*res;canvas.height=512*res;
  const c=canvas.getContext('2d');c.scale(res,res);
  function rect(color,x,y,w,h){c.fillStyle=css(color);c.fillRect(x,y,w,h)}
  function stroke(color,w,pts,close=false){
    c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    if(close)c.closePath();
    c.lineJoin='round';c.lineCap='round';c.lineWidth=w;c.strokeStyle=css(color);c.stroke();
  }
  function letter(str,x,y,h,w,main,edge,outline,slant=0) {
    c.save(); c.translate(x,y); c.rotate(slant);
    c.font='1000 128px "Arial Black","Arial",sans-serif';
    const m=c.measureText(str);c.scale(w/m.width,h/92);
    c.textAlign='center';c.lineJoin='round';c.textBaseline='alphabetic';
    for(const [color,weight,d] of [[outline,19,5],[edge,13,0],[main,5,0]]){
      c.lineWidth=weight;c.strokeStyle=css(color);c.strokeText(str,0,46+d);
    }
    c.fillStyle=css(main);c.fillText(str,0,46);c.restore();
  }
  rect(base,0,0,1024,512);
  c.globalAlpha=away?.19:.095;
  for(let i=0;i<1024;i+=16)rect(ink,i,0,1,512);
  c.globalAlpha=1;
  // Contrasting diamond gussets, double piping and the stitched side darts.
  for(const x of [0,512,1024]){
    for(const s of [-1,1]){
      for(const [color,d] of [[pop,42],[white,37],[ink,33],[side,23]]){
        stroke(color,d,[x+s*(d*.4),135,x+s*8,285,x+s*(d*.5),518]);
      }
      for(let j=0;j<4;j++)stroke(hi,3,[x,303+j*15,x+s*11,312+j*15]);
    }
  }
  const front=away?'METRO':'GZ FIVE';
  let gap=away?44:35;
  for(let i=0;i<front.length;i++){
    const t=i-(front.length-1)/2;
    if(front[i]!==' ')letter(front[i],256+gap*t,182+t*t*(away?2.2:1.55),50,away?37:30,ink,base,pop,t*.071);
  }
  const tag=info.tag||info.name;
  for(let i=0;i<tag.length;i++){
    const t=i-(tag.length-1)/2;
    letter(tag[i],768+31*t,124+t*t*1.4,32,24,ink,base,side,.052*t);
  }
  // Block numerals with inset corner cuts, like the old double-twill patches.
  const numbers=[
    '19 0 81 0 100 14 100 136 81 150 19 150 0 136 0 14|31 24 31 126 69 126 69 24',
    '9 17 32 0 67 0 67 126 93 126 93 150 8 150 8 126 35 126 35 27 9 40',
    '0 14 19 0 81 0 100 14 100 66 32 117 32 126 70 126 70 109 100 109 100 150 0 150 0 107 69 55 69 24 31 24 31 43 0 43',
    '0 14 17 0 82 0 100 14 100 62 84 74 100 88 100 136 81 150 19 150 0 136 0 104 31 104 31 126 69 126 69 87 39 87 39 63 69 63 69 24 31 24 31 43 0 43',
    '40 0 81 0 81 92 99 92 99 115 81 115 81 150 50 150 50 115 0 115 0 91|50 33 25 92 50 92',
    '0 0 98 0 98 26 32 26 32 60 44 53 83 53 100 67 100 136 81 150 19 150 0 136 0 104 31 104 31 126 69 126 69 77 33 77 27 83 0 83',
    '0 14 19 0 82 0 100 14 100 44 69 44 69 24 31 24 31 63 42 55 82 55 100 69 100 136 81 150 19 150 0 136|31 79 31 126 69 126 69 79',
    '0 0 100 0 100 24 51 125 51 150 19 150 19 116 66 26 30 26 30 47 0 47',
    '19 0 81 0 100 14 100 62 86 74 100 88 100 136 81 150 19 150 0 136 0 88 14 74 0 62 0 14|31 24 31 63 69 63 69 24|31 87 31 126 69 126 69 87',
    '0 14 19 0 81 0 100 14 100 136 82 150 18 150 0 136 0 106 31 106 31 126 69 126 69 88 58 95 18 95 0 81|31 24 31 71 69 71 69 24'
  ];
  function numeral(n,x,y,w,h){
    c.save();c.translate(x-w/2,y-h/2);c.scale(w/100,h/150);
    c.beginPath();
    for(const part of numbers[n].split('|')){
      const xy=part.split(' ').map(Number); c.moveTo(xy[0],xy[1]);
      for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
      c.closePath();
    }
    c.lineJoin='miter';c.lineWidth=14;c.strokeStyle=css(pop);c.stroke();
    c.lineWidth=7;c.strokeStyle=css(white);c.stroke();c.fillStyle=css(ink);c.fill('evenodd');
    c.lineWidth=1.25;c.strokeStyle=css(base);c.setLineDash([1.4,1.8]);c.stroke();
    c.restore();
  }
  for(let i=0;i<2;i++){
    numeral(info.no[i],256+(i-.5)*90,309,75,148);
    numeral(info.no[i],768+(i-.5)*105,278,89,204);
  }
  for(const x of [256,768]){
    rect(ink,x+68,430,49,25); rect(hi,x+70,434,45,2);rect(pop,x+103,439,11,12);
    c.font='bold 10px sans-serif';c.fillStyle=css(base);c.textAlign='center';c.fillText('GZ  •  XL',x+86,449);
  }
  // Five-petal kapok and woven angular piping on opposite sides of the chest.
  c.save();c.translate(328,113);for(let i=0;i<5;i++){
    c.rotate(tau/5);c.beginPath();c.ellipse(0,-8,5,8,.33,0,tau);c.fillStyle=css(pop);c.fill();
  }rect(hi,-2,-2,4,4);c.restore();
  for(let j=0;j<3;j++)stroke(j===2?pop:ink,4,[169+j*9,119,175+j*9,110,181+j*9,119]);
  rect(pop,760,65,9,24);rect(ink,769,65,9,24);rect(white,766,70,6,10);
  // Mesh perforations recede in mipmaps, preserving numeral contrast at distance.
  if(hero) {
    c.fillStyle=away?'rgba(1,6,19,.24)':'rgba(19,8,0,.14)';
    for(let y=0;y<512;y+=3)for(let x=(y%2)*1.5;x<1024;x+=3)c.fillRect(x,y,1.1,1.6);
  }
  // V neck, armhole & collar binding sampled in the same cylindrical UVs as
  // the rest of the jersey. Every edge remains smooth at both mesh budgets.
  const line=[];
  for(let i=-2;i<=1026;i++){
    const a=(i/1024-.25)*tau,x=abs(sin(a)),z=cos(a);
    const drop=(z>0?157:86)*Math.exp(-x*(z>0?3.4:3))+201*x**11;
    line.push(i,8+drop*.8);
  }
  stroke(ink,23,line);stroke(base,17,line);stroke(pop,13,line);stroke(ink,8,line);
  c.beginPath();
  c.moveTo(-2,-4);
  for(let i=0;i<line.length;i+=2)c.lineTo(line[i],line[i+1]-6);
  c.lineTo(1026,-4);c.closePath();c.fillStyle=css(skin);c.fill();
  // Untextured skin, socks, seams and shoes share the same atlas draw call.
  rect(0xffffff,0,0,12,8);
  rect(ink,0,487,1024,25);rect(pop,0,493,1024,5);rect(base,0,503,1024,2);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=1; // WebKit can sample black specks on constant-UV skin at high anisotropy.
  return map;
}

function tailor(info,away,hero,rig) {
  const id=info.id, k=kits[away], pigment=new T.Color(info.skin);
  const skin=pigment.lerp(new T.Color().setScalar(pigment.g),[1,3,4,5,8].includes(id)?.155:.10).getHex();
  const {base,ink,pop,side,hi}=k, sock=away?0x292342:0xf3efe7;
  const contrast=[0xe45138,0x007aca,0x112835,0x04594f,0xe45022,0xe04c41,0x9474e8,0xe79330,0x19638a,0xedcf72][id];
  const width=[.97,.925,1,1.07,1.035,.985,.97,1.015,1.055,1.095][id];
  const positions=[],indices=[],colors=[],uv=[],joints=[],weights=[],seams=[];
  const bind=[],bones=[];
  function joint(b,x,y,z=0){
    b.position.set(.001*x,.001*y,.001*z);
    b.userData.index=bones.length;bones.push(b);bind.push([x,y,z]);
    rig.bones.add(b);
  }
  joint(rig.spine,0,1010);joint(rig.pelvis,0,1010);
  for(const l of rig.sides){
    joint(l.thigh,104*l.s*width,990);joint(l.shin,104*l.s*width,524);joint(l.foot,104*l.s*width,92);
    joint(l.upper,213*l.s*width,1565);joint(l.lower,213*l.s*width,1220);joint(l.hand,213*l.s*width,935);
  }
  const tex=uniform(info,away,hero,skin);
  const dark=new T.Color(),normal=V();
  // Profile rows [y, radius x, radius z, offset z, occlusion, offset x].
  // Each bone is bound in a neutral pose, allowing overlaps to blend at joints.
  function form(b,color,rows,detail,opt={}) {
    const {shirt=false,cloth=0,width:w=1,stripe=0,blend,closed=true,muscle=0}=opt;
    const n=hero?detail:max(5,Math.round(detail*.49)),start=positions.length/3;
    const i0=b.userData.index,[bx,by,bz]=bind[i0],stride=shirt?n+1:n;
    let ascending=rows[rows.length-1][0]>rows[0][0];
    const at=(j,i)=>start+j*stride+(shirt?i:i%n);
    function tri(a,b,c){if(ascending)indices.push(a,b,c);else indices.push(a,c,b)}
    for(let j=0;j<rows.length;j++){
      const [h,rx,rz=rx,dz=0,light=1,dx=0]=rows[j],bl=blend?blend(h):null;
      for(let i=0;i<stride;i++){
        let a=(i/n-(shirt?.25:0))*tau;
        if(stripe){
          // Cluster thigh vertices around the side seams for a crisp insert.
          const axis=stripe*PI*.5,d=Math.atan2(sin(a-axis),cos(a-axis));
          a=axis+d-.54*sin(d);
        }
        const x=sin(a),z=cos(a);
        const fold=cloth*(.46*sin(7*a+2.2*sin(h*.024))+.29*sin(12*a-.012*h)+.38*sin(3*a+.049*h))*
          (shirt?.14+.49*x*x+.76*clamp((225-h)/160):1);
        const contour=muscle*(.6*cos(3*a-.009*h)+.25*sin(a*5+.015*h)+.18*cos(4*a));
        const r=1+fold+contour;
        let colorHere=typeof color==='function'?color(h):color,y=h,shade=light*(1+fold*3.3+contour*1.5),s=.006,t=.992;
        if(shirt){
          colorHere=0xffffff;s=i/n;t=h/640;
        }else if(stripe&&x*stripe>.72) {
          colorHere=abs(z)<.15?side:abs(z)<.38?ink:abs(z)<.58?pop:base;
        }
        const rr=shirt?(1+.024*sin(a*3)*clamp((h-240)/120)*clamp((550-h)/80)*z):1;
        let yy=y+cloth*min(1,abs(rx)/80)*85*sin(2*a+h*.012);
        let px=bx+(dx+rx*x*r)*w,pz=bz+dz+rz*z*r*rr;
        if(shirt&&z>.4&&h>460){
          const bone=551-abs(x)*21;
          const raised=Math.exp(-((h-bone)**2)/370)*sin(PI*abs(x));
          pz+=raised*4.6;
          shade*=1+raised*.085-.14*clamp((h-520)/105)*(1-abs(x));
        }
        if(stripe) {
          // Sew the two curved thigh panels together just below the seat;
          // at the waist their front/back tangents exactly meet at centre.
          const joined=smooth((h+178)/121), sw=1+.022*sin(7*a+2.1*cos(h*.038));
          const radX=(203-.23*h)*width,radZ=138-.088*h;
          const xSide=x*stripe;
          px=lerp(px,stripe*(max(-.046,xSide)*radX*sw-2),joined);
          pz=lerp(pz,-4+z*radZ*(1+abs(x)*.016*sin(5*a+h*.024)),joined);
          yy=lerp(yy,h+1.6*sin(h*.041+2*a)*abs(x),joined);
        }
        positions.push(.001*px,.001*(by+yy),.001*pz);
        dark.setHex(colorHere).multiplyScalar(shade); colors.push(dark.r,dark.g,dark.b);
        uv.push(s,t); const amount=bl?bl[1]:0;
        joints.push(i0,bl?bl[0].userData.index:0,0,0);weights.push(1-amount,amount,0,0);
      }
      if(shirt)seams.push([at(j,0),at(j,n)]);
    }
    for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){
      let a=at(j,i),b=at(j,i+1);
      tri(a,b,a+stride);tri(b,b+stride,a+stride);
    }
    if(closed)for(let i=1;i<n-1;i++){
      tri(at(0,0),at(0,i+1),at(0,i));
      tri(at(rows.length-1,0),at(rows.length-1,i),at(rows.length-1,i+1));
    }
  }
  const trunk=[
    [8,181,130,-3,.73],[16,190,137,-3,.98],[37,196,136,-3],[66,179,128,-3,.95],
    [83,178,127,-2,.86],[97,181,129,-2,1.05],[117,173,123,0,.92],[150,166,118],
    [188,171,119],[247,177,123,0,1.01],[302,189,128,0,1.02],[341,200,132,0],
    [376,209,136,-2],[399,213,138,-2],[416,217,139,-1],[438,220,140,-1,1.045],
    [462,224,138,-3],[482,225,135,-5],[507,229,128,-5],[533,231,119,-8],
    [554,225,111,-8],[579,213,100,-8],[598,185,91,-8],[611,146,80,-6],[624,95,73,-4,.86],
    [634,72,64,0,.81]
  ];
  form(rig.spine,base,trunk,56,{width,shirt:true,cloth:.028,blend:h=>[rig.pelvis,.61*clamp(1-h/120)]});
  form(rig.spine,skin,[[565,111,75,-3,.79],[590,99,72,0,.82],[618,73,67,2,.84],[642,62,62,6,.82],[681,54,55,8,.71],[718,57,55,5,.58]],26,{muscle:.035});
  form(rig.pelvis,base,[[-120,55,53,-6,.87],[-60,85,63,-6,.95],[5,135,76,-4]],28,{width,cloth:.02});
  form(rig.pelvis,ink,[[-11,204,145,-4],[-5,205,145,-4],[17,195,141,-3],[20,188,135,-3]],30,{width});
  form(rig.pelvis,pop,[[-2,206,147,-4],[4,206,147,-4]],30,{width,closed:false});
  for(const l of rig.sides){
    const s=l.s, sockColor=((id===4||id===7)&&s<0)?ink:sock;
    const sleeve=([1,2,6,8].includes(id)&&s===-1)||(id===4&&s===1);
    const skin2=sleeve?(id===1?0x1467b9:ink):skin;
    const limbWidth=width*.65+.35;
    form(l.thigh,skin,[[-244,85,100,0,.68],[-302,83,90,0,.77],[-331,77,88,2,.93],[-380,72,77,4],[-409,64,69,7],[-449,61,62,7],[-463,60,64,6],[-491,59,58,-2],[-528,62,61,-11],[-570,65,67,-17],[-610,61,65,-18],[-648,54,56,-14],[-681,45,47,-8],[-722,39,41,-7],[-744,32,33],[-813,29,32,2]],18,{width:limbWidth,muscle:.037,blend:h=>[l.shin,smooth((-h-391)/151)]});
    form(l.thigh,base,[[32,85,109,-3,.89,-s*20],[5,111,137,-3,.98,-s*15],[-21,114,139,-3,.99,-s*14],[-58,119,143,-5,1,-s*13],[-93,118,139,-6,1,-s*9],[-120,117,132,-4,.94,-s*6],[-149,110,127,-3,.97,-s*2],[-175,109,130,-2],[-219,111,126],[-257,114,130,3,.97],[-286,113,125,3,.95],[-302,114,124,4]],36,{width:limbWidth,cloth:.025,stripe:s,blend:h=>[rig.pelvis,smooth((h+233)/146)]});
    form(l.thigh,ink,[[-289,119,132,3],[-299,119,132,3],[-319,118,130,3],[-324,112,125,3,.81]],24,{width:limbWidth});
    form(l.thigh,pop,[[-301,120,133,3],[-311,120,133,3]],24,{width:limbWidth,closed:false});
    const sockTop=[-282,-272,-245,-216,-244,-253,-193,-227,-263,-205][id];
    form(l.shin,sockColor,[[sockTop,54,57,-7],[sockTop-8,54,58,-7],[sockTop-44,51,56,-7],[-332,48,51,-4],[-389,45,46],[-442,42,42]],16);
    form(l.shin,pop,[[sockTop-9,55,59,-7],[sockTop-18,55,59,-7]],16,{closed:false});
    form(l.shin,ink,[[sockTop-22,55,59,-7],[sockTop-29,55,59,-7]],16,{closed:false});
    const shoe=l.foot;
    form(shoe,contrast,[[-92,54,128,59,.81],[-87,62,147,61],[-79,64,150,61],[-68,65,151,61]],20);
    form(shoe,0xf5efe3,[[-77,65,149,61],[-66,67,152,61],[-52,65,147,59]],20);
    form(shoe,away?ink:0xfdf8e8,[[-54,64,147,59],[-43,64,146,59],[-35,62,140,54],[-22,61,120,37],[-1,56,88,3],[19,54,77,1],[36,53,67,-8],[45,44,59,-10,.73]],20);
    form(shoe,ink,[[-60,59,64,-24],[-42,63,60,-28],[-12,56,50,-31],[7,53,42,-33]],16);
    for(let j=0;j<(hero?5:3);j++){
      const h=23-j*14;
      form(shoe,contrast,[[h,38,9,61+j*19],[h+6,35,8,61+j*19]],9);
    }
    // Shoulder, biceps, triceps, elbow and forearm. The arm sleeve is fitted
    // below the deltoid, leaving the shoulder cap bare.
    const armColor=h=>sleeve&&h<=-145?(h>=-157?pop:skin2):skin;
    form(l.upper,armColor,[[40,14,21,-4,.98,-s*44],[36,41,53,-4,1,-s*29],[30,57,63,-4,1,-s*18],[19,67,75,-3,1,-s*13],[2,73,81,-3,1,-s*7],[-21,74,81,-4,1,-s*2],[-47,74,81,-2],[-80,70,78,1],[-107,64,71,1,.95],[-125,60,68,2],...(sleeve?[[-144,60,69,2],[-145,63,72,2],[-157,63,73,2,1.01]]:[]),[-158,61,71,2,1.04],[-190,60,71,3],[-218,56,64,3],[-252,51,55],[-289,45,48,-4],[-319,44,45,-6],[-345,46,48,-5],[-361,46,48,-1],[-386,51,55],[-420,52,56],[-460,48,52],[-511,42,44],[-556,36,37],[-599,33,33],[-625,34,29],[-638,31,25]],20,{muscle:.045,width:limbWidth,blend:h=>h>0?[rig.spine,.33*clamp(h/49)]:[l.lower,smooth((-h-282)/126)]});
    if(s===1||sleeve){
      form(l.lower,contrast,[[-214,39,40],[-220,40,39],[-254,37,36],[-257,36,34]],16);
      form(l.lower,k.white,[[-224,41,40],[-232,41,40]],16,{closed:false});
    }
    // Palms, individual curved fingers, thumb and the thenar eminence.
    form(l.hand,skin,[[17,29,25],[0,34,25],[-34,44,24],[-63,47,22,2],[-87,45,18,3],[-99,34,14,5]],14);
    for(let i=0;i<4;i++){
      const x=(i-1.5)*21*s,len=[68,85,97,89][i],w=i===0?9.8:11.4;
      form(l.hand,skin,[[-81,w,16,4,1,x],[-95,w,12,5,1,x*1.1],[-94-len*.38,w,11,12,1,x*1.3],[-94-len*.71,w*.87,10,24,1,x*1.43],[-93-len*.91,w*.75,8,37,1,x*1.46],[-94-len,w*.44,5,43,1,x*1.47]],hero?9:7);
    }
    form(l.hand,skin,[[-13,18,13,4,1,s*24],[-31,20,17,12,1,s*36],[-52,17,15,25,1,s*50],[-74,13,13,39,1,s*60],[-94,11,11,58,1,s*63],[-104,6,6,62,1,s*61]],12);
  }
  const geo=new T.BufferGeometry();
  geo.setIndex(indices);
  for(const [key,data,size] of [['position',positions,3],['color',colors,3],['uv',uv,2],['skinWeight',weights,4]])geo.setAttribute(key,new T.Float32BufferAttribute(data,size));
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));
  geo.computeVertexNormals();
  const normals=geo.attributes.normal;
  for(const [a,b] of seams){
    normal.fromBufferAttribute(normals,a).add(V().fromBufferAttribute(normals,b)).normalize();
    for(const i of [a,b])normals.setXYZ(i,normal.x,normal.y,normal.z);
  }
  const mat=new T.MeshStandardMaterial({vertexColors:true,map:tex,roughness:.78});
  const body=new T.SkinnedMesh(geo,mat);
  body.name='GZ • '+info.tag;body.frustumCulled=false;
  body.add(rig.bones);body.updateMatrixWorld(true);
  body.bind(new T.Skeleton(bones));
  return {body,width};
}

// Analytical two-bone solver. The elbow/knee pole is projected onto the
// target plane to keep visual continuity at full extension.
const axis=V(),middle=V(),pole=V(),dir=V(),dx=V(),dy=V(),dz=V(),basis=new T.Matrix4();
function orient(b,start,end,length,tangent) {
  b.position.copy(start);dir.subVectors(end,start);
  b.scale.y=dir.length()/length;
  dy.copy(dir).normalize().negate();dz.crossVectors(tangent,dy).normalize();dx.crossVectors(dy,dz);
  b.quaternion.setFromRotationMatrix(basis.makeBasis(dx,dy,dz));
}
function ik(b1,b2,start,end,a,b,px,py,pz) {
  axis.subVectors(end,start);
  const d=max(axis.length(),.001);
  axis.multiplyScalar(1/d);
  pole.set(px,py,pz);pole.addScaledVector(axis,-axis.dot(pole));
  if(pole.lengthSq()<1e-6)pole.set(axis.y,-axis.x,.002);
  const along=(d*d+a*a-b*b)/(2*d);
  const bend=sqrt(max(.00010,a*a-along*along));
  middle.copy(start).addScaledVector(axis,along).addScaledVector(pole.normalize(),bend);
  // Share a bend plane across both sections. This keeps the continuous
  // elbow and kneecap surfaces from twisting inside out above the head.
  const tangent=axis.cross(pole).normalize();
  if(a>.4)tangent.negate();
  orient(b1,start,middle,a,tangent);orient(b2,middle,end,b,tangent);
}
function palm(b,fx,fy,fz,nx,ny,nz) {
  dy.set(-fx,-fy,-fz).normalize();dz.set(nx,ny,nz);
  dx.crossVectors(dy,dz).normalize();dz.crossVectors(dx,dy);
  b.quaternion.setFromRotationMatrix(basis.makeBasis(dx,dy,dz));
}
export function createAthlete(id,team=0,hero=false) {
  const info=roster[id],root=new T.Group(), player=new T.Group();
  root.name=info.tag;root.add(player);
  const factor=(info.height-.132)/1.768;
  player.scale.setScalar(factor);
  const bone=()=>new T.Bone();
  const rig={spine:bone(),pelvis:bone(),bones:new T.Group(),
    sides:[-1,1].map(s=>({s,thigh:bone(),shin:bone(),foot:bone(),upper:bone(),lower:bone(),hand:bone()}))};
  rig.spine.name='spine';rig.pelvis.name='pelvis';
  for(const l of rig.sides)for(const key of ['thigh','shin','foot','upper','lower','hand'])
    l[key].name=(l.s<0?'right':'left')+'_'+key;
  const {body,width}=tailor(info,team,hero,rig);
  const face=createHead(id,hero),head=face.root;
  player.add(body,head);
  // Keep absolute head sizes close across guards and centres.
  head.scale.multiplyScalar((1+.22*(width-1))/factor);
  if(id===3)head.scale.x*=1.06;
  const {spine,pelvis}=rig,hip=V(),ankle=V(),shoulder=V(),wrist=V(),localBall=V(),tmp=V();
  let prior=0,gait=.31*id;
  function pose(p,t,ball) {
    const act=p.action||'idle',phase=p.phase||0, yaw=p.yaw||0;
    const jump=(p.jump||0)/factor, x=p.x||0,z=p.z||0;
    const vx=p.vx||0,vz=p.vz||0, speed=Math.hypot(vx,vz);
    const run=clamp(speed/3.25),sideways=(vx*cos(yaw)-vz*sin(yaw))/max(speed,.01);
    const forward=(vz*cos(yaw)+vx*sin(yaw))/max(speed,.01);
    const has=p.hasBall&&ball;
    const hand=p.hand===-1?1:-1;
    const def=act==='defend'||act==='steal',fence=act==='screen',cross=act==='cross';
    const hold=act==='gather'||act==='fake'||act==='pass';
    const shot=act==='shoot'||act==='layup'||act==='dunk';
    const high=act==='block'||act==='rebound'||act==='celebrate';
    const intensity=sin(PI*phase),air=clamp(jump/.24);
    const scoop=has&&(shot||hold)?smooth((1.24+jump-ball.y/factor)/.45):0;
    const crouch=hero?0:.145*scoop+(def?.145:fence?.065:act==='gather'?.13+phase*.027:
      act==='fake'?.12-.09*intensity:cross?.155:shot?.087:has?.103:.032)*(1-air);
    const dt=t-prior,cadence=.68*run+speed*.203;
    prior=t;
    if(dt<0||dt>.36)gait=(.31*id+t*cadence)%1;
    else gait=(gait+dt*cadence)%1;
    const stride=run*(1-air),ank=sin(gait*tau),sway=ank*stride;
    const breath=sin(t*2.38+id*2.7),breathe=breath*(hero?.004:.0025);
    const hipH=1.004+breathe-crouch+(.048*abs(ank)-.084)*stride+jump;
    const lean=hero?.018:(.04+.22*run+crouch*1.12)*(1-air);
    const twist=-sway*.13+(has&&!hold&&!shot?hand*(cross?.25:.12):0);
    const tilt=(cross?.13*cos(phase*PI):-.055*sideways*run)-.016*sway;
    root.position.set(x,0,z);root.rotation.y=yaw;
    pelvis.position.set(-.022*sway,hipH,hero?0:-crouch*.43);
    pelvis.rotation.set(lean*.46,sway*.11,tilt*.45,'YXZ');
    spine.position.copy(pelvis.position);spine.rotation.set(lean,twist,tilt,'YXZ');
    head.position.set(0,.764,.031).applyQuaternion(spine.quaternion).add(spine.position);
    const look=hero?(p.lookYaw??.047*sin(t*.73+id*1.37)):(has?-.035:twist*.37);
    const gaze=hero?.022*sin(t*.92)+.014:shot?-.32:high?-.28:hold?-.13:lean*.19;
    head.rotation.set(gaze,look,hero?.018*sin(t*.87+.88*id):-tilt*.53,'YXZ');
    const blinkTime=(t+1.38*id+.6)%3.74;
    const talk=p.talk??(act==='celebrate'?intensity*.8:hero?.035+.034*sin(t*1.7):.09*run);
    face.update(t,talk,clamp(1-abs(blinkTime-1.74)*15));
    if(has) {
      const bx=ball.x-x,bz=ball.z-z;
      localBall.set(cos(yaw)*bx-sin(yaw)*bz,ball.y,cos(yaw)*bz+sin(yaw)*bx).multiplyScalar(1/factor);
    }
    for(const l of rig.sides) {
      const s=l.s,active=s===hand;
      // A planted shoe travels backwards in local space while the runner
      // advances. Swing is eased; the toe lifts, then rolls onto the next step.
      const cyc=(gait+(s===-1?.5:0))%1;
      const ground=lerp(.49,.27,clamp(speed/5));
      const a=cyc<=ground?cyc/ground:(cyc-ground)/(1-ground);
      const swing=cyc>ground?sin(a*PI):0;
      const amplitude=min(.477,ground*speed*.5/(factor*max(.35,cadence)));
      const travel=(cyc<=ground?1-2*a:-cos(PI*a))*amplitude*(1-air);
      const layout=(hero?.163:.164+(def||fence?.13:0)+.027*(has?1:0))*(1-.28*stride);
      const takeoff=air*(shot&&act!=='shoot'?active?.21:-.32:-.09);
      // Keep a centre channel between sneakers in defensive shuffles.
      // In a straight run the planted shoe travels at world speed, including
      // each player's different local-to-court scale.
      const lateral=s*max(.075,layout+s*sideways*travel*(.76+.24*s*sideways));
      ankle.set(lateral,
        .092+jump+swing*stride*.31+air*(shot&&act!=='shoot'?.23:.12),
        s*(hero?.066:.058)*(1-stride)+travel*forward+takeoff);
      hip.set(s*.104*width,-.02,0).applyQuaternion(pelvis.quaternion).add(pelvis.position);
      ik(l.thigh,l.shin,hip,ankle,.466,.432,s*(.12+crouch*1.2),.08,1);
      l.foot.position.copy(ankle);
      l.foot.rotation.set(swing*stride*.73+air*.51,s*(.15+crouch)+sideways*run*.45,0,'YXZ');
      shoulder.set(.213*s*width,.555,.002).applyQuaternion(spine.quaternion).add(spine.position);
      // Swing the arm opposite the planted foot. Even at sprint speed,
      // preserve shoulder separation so the hands cannot cross the torso.
      const swingArm=-travel*forward, idle=hero?.046:.13;
      wrist.set(s*(.306+.016*width)-.01*sway,hipH+.007+idle+.198*run+.345*swingArm,.095+idle+.89*swingArm);
      let ex=s*(.58-.25*stride),ey=-.97,ez=-1;
      palm(l.hand,-.15*s,-1+run*.71+swingArm*.44,.22+run*.75,-s,0,0);
      if(hero){
        wrist.set(s*.313,hipH+.006, .136+s*.044);
        palm(l.hand,-s*.05,-1,.19,-s,0,0);
      } else if(def) {
        const reach=act==='steal'?sin(PI*min(1,phase*1.35)):0;
        wrist.set(s*(.699-.3*reach),hipH+.39+sin(t*3+s)*.098,.44+.335*reach);
        palm(l.hand,s,.51,.22,-s*.22,.03,1);
      } else if(fence) {
        wrist.set(s*.089,hipH+.232,.29);palm(l.hand,-s,-.54,0,0,0,-1);
      } else if(cross||has&&!hold&&!shot&&!high) {
        wrist.set(s*.526,hipH+.256,.44);palm(l.hand,s*.36,-.25,.86,-s,-.1,0);
      } else if(shot||high) {
        const rise=shot?smooth((1-phase)*2.7):intensity;
        const up=(shot&&act!=='shoot'&&!active?.16:1)*rise;
        wrist.set(s*(.358-.224*up),hipH+.29+.855*up,.32-.148*up);
        ex=s*.48;ey=-.63;ez=.12;
        if(shot&&active&&phase>.46)palm(l.hand,.06*s,-.49,1,0,-1,0);
        else palm(l.hand,s*.1,1,.13,-s*.5,.1,1);
      }else if(act==='pass') {
        const push=smooth((1-phase)*2.2);
        wrist.set(s*.188,hipH+.35,.32+.31*push);palm(l.hand,s*.18,0,1,-s,.2,.2);
      }
      if(has) {
        const b=localBall;
        if(((hold||shot)&&scoop<.55)||act==='rebound'||(!cross&&b.z<.263&&b.y>1.03&&scoop<.55)) {
          const up=shot&&active?smooth((phase-.21)*4):0;
          const oneHand=shot&&act!=='shoot'&&!active?smooth((phase-.18)*4):0;
          ex=s*(.68-.37*up);ey=-1;ez=-.55+.88*up;
          if(oneHand<.6) {
            palm(l.hand,-s*(.08+.13*up),1-.62*up,.42+.55*up,-s*(1-up),up,-.17);
            // Tangent grip: fingers and thumb wrap the moving sphere. The
            // ball has one regulation radius regardless of the athlete's size.
            tmp.copy(b).addScaledVector(dy,.085).addScaledVector(dz,-(.12/factor+.044));
            wrist.lerp(tmp,oneHand<.3?1:1-smooth((oneHand-.3)/.3));
          }
        }else if(abs(b.x)<.04||s*b.x>0) {
          palm(l.hand,-.16*s,-.045,1,0,-1,-.045);
          wrist.copy(b).addScaledVector(dy,.085).addScaledVector(dz,-(.12/factor+.044));
          wrist.y=max(.817+jump-.176*scoop,wrist.y);
        }
      }
      // A small amount of scapular movement lets the hand reach out for a
      // pass without allowing the shoulder to pull off the jersey.
      // Clamp outlier targets at the exact instant a loose ball changes
      // ownership. The hand may reach, but does not stretch across a lane.
      wrist.x=s*max(-.078,wrist.x*s);
      const d=wrist.distanceTo(shoulder);
      if(d>.64)shoulder.lerp(wrist,min(.055,(d-.64)*.4)/d);
      const after=shoulder.distanceTo(wrist);
      if(after>.683)wrist.lerp(shoulder,1-.683/after);
      if(after<.084){
        if(after<.005)wrist.copy(shoulder).add(tmp.set(.026*s,-.055,.061));
        else wrist.lerp(shoulder,1-.084/after);
      }
      ik(l.upper,l.lower,shoulder,wrist,.345,.285,ex,ey,ez);
      l.hand.position.copy(wrist);
    }
  }
  pose({x:0,z:0,action:'idle'},0);
  function dispose(){
    // The portrait atlas and head templates are shared separately across
    // instances. Release only the resources owned by this kit.
    root.removeFromParent();
    body.skeleton.dispose();body.geometry.dispose();
    body.material.map?.dispose();body.material.dispose();
  }
  return {root,pose,head,dispose};
}

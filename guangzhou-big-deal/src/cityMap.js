// Hand-drawn street markings and contact shadows share a planar map.
// Units and signs here match the street grid in data.js.
import { Batch, Frame, surface, TAU } from './cityGeometry.js';

const edge=15.5, bank=2.25, water=-.61;
export const road={x:7.95, north:-8.25, south:6.33, radius:1.54};
const rect=(g,x,z,w,d,color,r=0)=>{
  g.fillStyle=color;g.beginPath();
  if(r)g.roundRect(x-w/2,z-d/2,w,d,r);
  else g.rect(x-w/2,z-d/2,w,d);
  g.fill();
};
function streetMap(g,random) {
  const S=g.canvas.width/(edge*2);
  g.setTransform(S,0,0,S,edge*S,edge*S);
  rect(g,0,0,31,31,'#e7c8a5');
  // Hutong paving, arcade-side granite and brass studs outside the board.
  for(let j=-16;j<16;j++)for(let i=-16;i<16;i++) {
    rect(g,i+(j%2)*.5,j,.981,.981,random()<.6?'#ffe2ba':'#ffdfb6');
  }
  for(const [extent,width,color] of [[11.25,2.73,'#bd8873'],[11.25,2.64,'#eeb992'],[11.25,2.45,'#986656']]){
    g.beginPath();g.roundRect(-extent,-extent,extent*2,extent*2,1.04);g.strokeStyle=color;g.lineWidth=width;g.stroke();
  }
  for(let k=0;k<4;k++) {
    g.save();g.rotate(Math.PI*.5*k);
    if(k===0) {
      rect(g,0,13.8,23,1.45,'#e7b895',.33);
      rect(g,0,13.8,22.8,1.27,'#ffdaa8',.3);
      for (let i=-10;i<=10;i++) rect(g,i,13.8,.034,1.27,'#e4b184');
    }
    for(let i=-9;i<=9;i++){
      rect(g,i,12.664,.57,.054,'#fff9d5');
      rect(g,i,9.834,.57,.054,'#fff9d5');
    }
    g.restore();
  }
  // Two-way avenue and a riverside promenade.
  const {x,north,south,radius}=road;
  const cy=(north+south)/2;
  rect(g,0,cy,x*2, south-north, '#acd777',radius);
  rect(g,0,-5.3,13.85,5.1,'#c5d9aa',.8);
  rect(g,0,-5.3,13.53,4.8,'#f6ddbe',.6);
  for (let k=-2;k<=2;k++)rect(g,k*2.66,-5.3,.045,4.63,'#d1b1a5');
  for(const sign of [-1,1]){
    rect(g,0,sign*2.76,19.75,1.11,'#fff1cd');
    for(let u=-10;u<10;u+=.4)rect(g,u,sign*2.76,.018,.98,'#c79a82');
    rect(g,0,sign*3.27,19.75,.13,'#ffb568');
    rect(g,0,sign*2.38,31,.12,'#d1a28d');
  }
  for(const [w,c] of [[1.97,'#c8987c'],[1.92,'#fff9d7'],[1.43,'#96877a'],[1.35,'#434f66'],[1.15,'#f8f6df'],[1.07,'#526177']]) {
    g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.roundRect(-x,north,x*2,south-north,radius);g.stroke();
  }
  g.strokeStyle='#ffe38b';g.lineWidth=.052;g.setLineDash([.36,.26]);g.stroke();g.setLineDash([]);
  for (const s of [-1,1]) {
    for(const z of [north,south]) {
      for(let k=-2;k<=2;k++)rect(g,s*4.5+k*.141,z,.077,1.12,'#ffeec9');
      rect(g,s*4.5-.46,z-.3,.065,.48,'#ffeec9');
      rect(g,s*4.5+.46,z+.3,.065,.48,'#ffeec9');
    }
    for(const other of [-1,1]){
      for(let k=-2;k<=2;k++)rect(g,s*x,other*3.16+k*.14,1.12,.084,'#ffeec9');
    }
  }
  // A circular plaza beneath the tower with inlaid paving.
  for(const [r,c] of [[2.1,'#72b768'],[1.93,'#ffe298'],[1.81,'#cc8859'],[1.72,'#fff1ca'],[1.48,'#d6ab76'],[1.42,'#ffe4ac']]) {
    g.fillStyle=c;g.beginPath();g.ellipse(0,3.92,r*1.36,r*.747,0,0,TAU);g.fill();
  }
  for(let s of [-1,1]) {
    rect(g,4.8*s,4.43,3.42,1.65,'#f9dfa4',.72);
    rect(g,4.8*s,4.43,3.22,1.45,'#8ccb6a',.63);
    rect(g,s*9.2,5.14,.52,3.78,'#93ca6f',.25);
    rect(g,s*9.2,-5.14,.52,3.78,'#93ca6f',.25);
  }
  for (let k=-7;k<8;k++) {
    const x=k*1.47;
    rect(g,x,14.9,1.33,.68,'#bd8762',.2);
    rect(g,x,14.9,1.27,.61,'#8dc86a',.19);
  }
}

function riverMap(g,random) {
  const {width:w,height:h}=g.canvas;
  const grad=g.createLinearGradient(0,0,0,h);
  for(const [at,color] of [[0,'#137684'],[.07,'#179599'],[.23,'#1ab8bc'],[.68,'#39d1c9'],[.93,'#68e4cd'],[1,'#159f9b']])grad.addColorStop(at,color);
  g.fillStyle=grad;g.fillRect(0,0,w,h);
  for(let j=0;j<540;j++){
    const u=random()*w,v=random()*h, r=2+random()*44;
    g.fillStyle=['#99fff554','#008e9d25','#f3fff645','#00a7b232'][j%4];
    g.beginPath();g.moveTo(u-r*.8,v);g.lineTo(u-r*.3,v-2.2);g.lineTo(u+r,v-2);
    g.lineTo(u+r*.16,v+1.6);g.closePath();g.fill();
  }
  // Broken reflections, strongest at the two quays.
  for(const [x,width,c] of [[-5.1,1.5,'#2f7d9f'],[-2.3,2.7,'#0666a4'],[3.2,2.2,'#1689af'],[0,1.2,'#ee7094']]){
    for(let i=0;i<65;i++){
      g.globalAlpha=(1-i/65)*.55;
      rect(g,(x*.032258+.5)*w+random()*33-15,x===0?h-i*2:i*1.77,width*random()*w/26,1+random()*3,c);
    }
  }
  g.globalAlpha=1;
  for(const x of [-11.25,-road.x,road.x,11.25]){
    const u=(x/31+.5)*w, dx=(Math.abs(x)>10?1.5:1.15)*w/31;
    const shade=g.createLinearGradient(u-dx,0,u+dx*1.26,0);
    for(const [stop,c] of [[0,'#00365100'],[.14,'#00365185'],[.75,'#00365185'],[1,'#00365100']])shade.addColorStop(stop,c);
    rect(g,u+.13*dx,h/2,2.26*dx,h,shade);
  }
}

export function createMap(root,f,random) {
  const street=surface(1536), river=surface(1536,256);
  streetMap(street.ctx,random);
  riverMap(river.ctx,random);
  const paving=new Batch(street.texture), channel=new Batch(river.texture);
  const contour=(size,h,r)=>Array.from({length:4},(_,i)=>Array.from({length:9},(_,j)=>{
    const angle=(i+j/8)*TAU/4;
    return [(i<2?1:-1)*(size-r)+Math.sin(angle)*r,h,((i===0||i===3)?1:-1)*(size-r)+Math.cos(angle)*r];
  })).flat();
  let base=contour(edge-.36,-1.25,2.88);
  for(const [size,h,c] of [[edge-.14,-1.1,'#914c50'],[edge+.03,-.98,'#ffac47'],[edge+.03,-.89,'#ffe189'],[edge-.025,-.87,'#cab0a1'],[edge-.025,water-.02,'#46868d']]){
    const top=contour(size,h,2.88);f.loft(base,top,c,false);base=top;
  }
  // The two land masses do not overlap the water. Bridges use the same UVs as the road.
  const mapUV=p=>[.5+p[0]/(edge*2),.5-p[2]/(edge*2)];
  const deck=(points)=>paving.face(points,'#ffffff',points.map(mapUV));
  for(const sign of [-1,1]){
    const bankRing=(h,size)=>{
      const side=contour(size,h,2.88);
      const arc=[...side.slice(-9),...side.slice(0,9)];
      return [[-size,h,bank],...arc,[size,h,bank]].map(([x,y,z])=>[x*sign,y,z*sign]);
    };
    let low=bankRing(water-.035,edge-.025);
    for(const [h,size,col] of [[-.29,edge-.025,'#ba795b'],[-.25,edge,'#dd9771'],[-.115,edge,'#c37f65'],[-.075,edge+.025,'#ffe39d'],[0,edge,'#df9d68']]){
      const top=bankRing(h,size);f.loft(low,top,col,false);low=top;
    }
    for(let j=0;j<low.length;j++)deck([[0,0,sign*6],low[j],low[(j+1)%low.length]]);
    for(let x=-15;x<=15;x+=.6)f.box(x,-.088,sign*(bank-.035),.59,.18,.098,'#ffe5a8');
    for(let x=-15;x<15;x+=.97)f.box(x,-.435,sign*(bank-.014),.942,.205,.046,'#9d7057');
    for(const [x,w] of [[road.x,1.92],[11.25,2.66]]){
      const X=sign*x;
      deck([[X-w/2,0,bank],[X+w/2,0,bank],[X+w/2,0,-bank],[X-w/2,0,-bank]]);
      f.box(X,-.137,0,w-.01,.27,bank*2,'#d98658');
    }
  }
  channel.face([[-edge,water,bank],[edge,water,bank],[edge,water,-bank],[-edge,water,-bank]],'#ffffff');
  channel.mount(root,'珠江 · 碧水',{unlit:true});
  paving.mount(root,'花城大道 · 铺地');
  const ctx=street.ctx;
  // Stepped overprinting is inexpensive on mobile WebKit and avoids per-object transparent draws.
  function shade(x,z,rx,rz,alpha=.27,yaw=0,square=false){
    ctx.save(); ctx.translate(x,z);ctx.rotate(-yaw);
    ctx.fillStyle='#593d49';ctx.globalAlpha=1-Math.pow(1-alpha,.25);
    for(const s of [1.23,1.07,.93,.81]){
      ctx.beginPath();
      if(square)ctx.roundRect(-rx*s,-rz*s,rx*s*2,rz*s*2,.1);
      else ctx.ellipse(0,0,rx*s,rz*s,0,0,TAU);
      ctx.fill();
    }
    ctx.restore();
  }
  return shade;
}

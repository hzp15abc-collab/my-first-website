// Guangzhou shopfronts. One hand-painted canvas atlas and a small number
// of static, vertex-lit meshes. A local +Z points out of each shop.
import * as T from 'three';
const {sin,cos,PI,sqrt,round,floor,abs,max,min}=Math, tau=2*PI;
function random(seed) {return () => (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296}
const shops=[
 ['市桥墟市','榕树头牛杂','南沙鲜果','亚姐肠粉','番禺糖水','新造河鲜','荔枝大王','陈记烧腊','钟村云吞','鲜榨蔗汁','广式凉茶','沙湾姜埋奶','靓记大排档','牛腩竹升面','时兴士多','顺德鱼蛋'],
 ['西关茶楼','一盅两件','虾饺皇','德兴酒家','油炸鬼','银记肠粉','艇仔粥','广府点心','荔湾茶居','豉汁凤爪','双皮奶','竹升面家','西关糖水','老友冰室','老街牛杂','蟹籽烧卖'],
 ['大排档','海珠夜市','劲酒','珠江生滚粥','镬气小炒','啫啫煲','避风塘炒蟹','炭烧生蚝','炒牛河','冰镇啤酒','炭炉鸡煲','宵夜档','豉椒炒蚬','椒盐濑尿虾','煲仔饭','烧味皇'],
 ['北京路书局','荔香糖水','骑楼饼家','广绣坊','古道凉茶','惠福小食','榄仁鸡仔饼','岭南金铺','花城照相馆','古道牛杂','庙前素斋','广府手信','竹升面家','木棉花铺','粤韵茶居','现烘蛋挞'],
 ['江南西冰室','紫山巷咖啡','阿芬糖水','江南唱片','现烤菠萝油','缤纷花店','巷仔牛杂','老友士多','宝业大排档','啫啫黄鳝','炭烧生蚝','宝业小龙虾','镬气炒河','砂锅粥','蒲头宵夜','生啤冻饮']
];
const blades=[
 ['牛杂','市桥','鲜果','大排档','肠粉','凉茶','猪脚姜','糖水','鱼蛋','荔枝','趁墟','生果'],
 ['早茶','肠粉','烧卖','油炸鬼','虾饺','凤爪','点心','双皮奶','饮茶','茶居','粥粉面','茶楼'],
 ['大排档','劲酒','宵夜','炒蟹','生蚝','靓汤','牛杂','糖水','啤酒','鸡煲','炒粉','烧腊'],
 ['书局','糖水','饼家','广绣','凉茶','小食','金铺','影楼','牛杂','素斋','手信','茶居'],
 ['冰室','咖啡','糖水','唱片','百货','牛杂','大排档','啫啫煲','生蚝','龙虾','炒粉','宵夜']
];
const menus=['每日鲜果  ·  即摘即卖','虾饺  烧卖  豉汁凤爪','大排档   生猛海鲜','广府风味','通宵营业'];
const streets=[
 ['北京路','惠福东路','文明路'],
 ['江南西路','青葵大街','宝业路']
];
function paint(id) {
 const night=id===2||id===4, r=random(1884+id), N=2048, uv=Object.create(null);
 const sheet=document.createElement('canvas'); sheet.width=sheet.height=N;
 const c=sheet.getContext('2d'), font='"STKaiti","Kaiti SC","Noto Serif CJK SC","PingFang SC",serif';
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const dot=(x,y,a,b,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fill()};
 function fill(x,y,w,h,...colors) {
  const g=c.createLinearGradient(x,y,x,y+h);
  colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f)); rect(x,y,w,h,g);
 }
 function words(str,x,y,size,col,w=500) {
  c.font='900 '+size+'px '+font;c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'; c.fillText(str,x,y,w);
 }
 function slot(name,x,y,w,h,draw) {
  uv[name]=[(x+2)/N,1-(y+h-2)/N,(x+w-2)/N,1-(y+2)/N];
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();draw(w,h);c.restore();
 }
 const ink=id===4?[
  ['#171842','#1ac6eb','#c5feff'],['#331033','#ff2693','#ffe1f4'],['#491022','#ff482d','#ffeca1'],
  ['#150f31','#a366ff','#fed8ff'],['#0a293d','#1cd88d','#c4ffdc'],['#401e22','#ff9323','#fff1c9']
 ]:id===3?[
  ['#861b18','#ffad36','#fff5c2'],['#183b38','#b6bb68','#fff2b9'],['#4b1914','#e38422','#ffdd79'],
  ['#ffd397','#ffe4bc','#8f2013'],['#ae1911','#f1883d','#ffe1a1']
 ]:night?[
  ['#ffec6c','#fff9bf','#b7090c'],['#ce0d32','#ff6e29','#ffffbd'],['#e51f14','#f94122','#fff7bf'],['#0a3655','#00c4bb','#ffe283'],['#451235','#fb4477','#ffdcb2']
 ]:[
  ['#922312','#f19b42','#fff1ac'],['#064b4c','#1d9894','#ffeabc'],['#ffddb3','#fff8d9','#a11d12'],['#611b0f','#8f4220','#ffe2a0'],['#8e1030','#f03312','#fff4cf']
 ];
 function plaque(txt,w,h,idx,vert){
  const [bg,bd,fg]=ink[idx%ink.length];
  if(id===4) {
   fill(0,0,w,h,bg,'#121125',bg);
   c.lineJoin='round';
   c.lineWidth=8;c.strokeStyle=bd;c.shadowColor=bd;c.shadowBlur=15;
   c.strokeRect(9,9,w-18,h-18);
   c.lineWidth=2;c.strokeStyle='#fffbda';c.strokeRect(9,9,w-18,h-18);
   c.shadowBlur=18;
   if(vert){
    const d=txt.length>2?130:149;
    [...txt].forEach((s,i)=>words(s,w/2,h/2+(i-(txt.length-1)/2)*d,99,fg,92));
    for(const y of [27,h-27])dot(w/2,y,7,7,fg);
   }else{
    words(txt,w/2,60,87,fg,432);
    for(const x of [29,w-29])for(const y of [48,64,80])dot(x,y,4,4,fg);
   }
   return;
  }
  fill(0,0,w,h,bg,bd,bg);
  rect(6,6,w-12,h-12,bg);c.lineWidth=3;c.strokeStyle=fg;c.strokeRect(10,10,w-20,h-20);
  const px=vert?w/2:26,py=vert?26:h/2;
  for(const j of [1,-1]){
   c.save();c.translate(w/2+j*(w/2-px),h/2+j*(h/2-py));c.rotate(PI/4);rect(-6,-6,12,12,fg);c.restore();
  }
  c.shadowColor=night&&idx%5!==0?bd:'#32151e';c.shadowOffsetY=3;c.shadowBlur=night?15:3;
  if(vert){const d=txt.length>2?135:153;[...txt].forEach((s,j)=>words(s,64,250+(j-(txt.length-1)/2)*d,104,fg,99))}
  else words(txt,w/2,59,91,fg,433);
  c.shadowBlur=c.shadowOffsetY=0;
  if(id===3){
   c.strokeStyle=bd;c.lineWidth=3;
   for(const x of [1,-1])for(const y of [1,-1]){
    c.save();c.translate(x>0?0:w,y>0?0:h);c.scale(x,y);
    c.strokeRect(9,9,18,18);c.strokeRect(15,15,7,7);
    c.restore();
   }
  }
  rect(0,0,w,h*.19,'#fffdea12');
 }
 shops[id].forEach((txt,i)=>slot('s'+i,(i%4)*512,(i>>2)*128,512,128,(w,h)=>plaque(txt,w,h,i,false)));
 blades[id].forEach((txt,i)=>slot('b'+i,i*128,512,128,512,(w,h)=>plaque(txt,w,h,i+2,true)));
 for(let i=0;i<4;i++) slot('a'+i,1536,512+128*i,512,128,()=>{
  const color=(id===4?['#164d8b','#c42567','#008e82','#d04030']:id===3?['#ac2513','#9f3023','#194a45','#c07c32']:['#017667','#dc4437','#2a548d','#e48113'])[i];
  rect(0,0,512,128,color);
  for(let x=0;x<16;x++){
   const left=x*32;
   if(x%2)rect(left,0,32,128,id<3?'#fff6d4':id===3?'#ffca8a44':'#ffffff19');
   rect(left,0,1,128,'#43130b38');
   rect(left+1,0,2,128,'#ffffff41');
  }
  fill(0,0,512,128,'#1d0a247e','#ffffff12','#ffffff33','#fffbe107','#1e0b2835');
 });
 // Each shop has a different interior behind the shaded arcade.
 for(let j=0;j<4;j++)slot('door'+j,j*512,1024,512,512,()=>{
  if(id>=3&&j===3){
   // Books and record sleeves catch the display lights behind glass.
   const paper=['#7a2321','#c57634','#f2bb7d','#274047','#a72c30','#175a5f','#dfbe8b'];
   fill(0,0,512,512,'#491f26','#39192b','#0d1021');
   for(let i=0;i<3;i++){
    const y=157+i*115;
    if(id===3){
     for(let x=9;x<490;){
      const w=10+floor(r()*10),h=49+floor(r()*37);
      rect(x,y-h,w,h,paper[floor(r()*7)]);
      rect(x+2,y-h+9,w-4,4,'#ffdd8b');
      rect(x+2,y-12,w-4,3,'#190f1e99');
      x+=w+2;
     }
    }else for(let k=0;k<5;k++){
     const x=16+k*98;
     rect(x,y-84,84,84,['#df6c54','#9353af','#a67149','#b43872','#2d81a8'][(k+i)%5]);
     dot(x+42,y-42,34,34,'#190f2a');
     dot(x+42,y-42,13,13,'#ffbe49');
     dot(x+42,y-42,4,4,'#320e1c');
    }
    fill(0,y,512,15,'#b0622e','#722e17','#371326');
   }
   for(let x=0;x<512;x+=125)rect(x,0,12,512,'#351e25');
   rect(0,0,512,29,id===3?'#fbc578':'#48ccff');
   fill(0,28,512,130,id===3?'#ffa446cc':'#9432e6aa','#ff9f2200');
   fill(0,402,512,110,'#914c33','#39192c','#1e1017');
   for(let x=0;x<512;x+=72)rect(x,0,29,402,'#ffffff0a');
   return;
  }
  const windowPaint=['#6b2d19','#0f4840','#292a33','#772423'][j];
  if(id===4&&j%2)fill(0,0,512,512,'#201635','#362674','#2a1853','#951448');
  else fill(0,0,512,512,'#271421','#8a421f','#382029','#552c28');
  for(let i=0;i<6;i++){
   const x=14+i*85;
   fill(x,10,67,90,'#301728','#cca246','#f6cb65');
   for(let k=0;k<3;k++)rect(x+4,18+k*24,59,19,['#ffd269','#7fade5','#fdb756','#bb6046'][(k+j+i)%4]);
  }
  for(let x=0;x<=512;x+=28) rect(x,0,5,112,windowPaint);
  rect(0,98,512,16,windowPaint);
  // Steel counters, steaming baskets and rows of bottles in recess.
  fill(0,221,512,160,'#211727','#755445','#281616');
  for(let x=0;x<512;x+=24){
   let h=20+r()*17,col=['#57926c','#cd8532','#435d51','#a73721'][floor(r()*4)];
   rect(x+5,250-h,11,h,col);rect(x+7,244-h,6,10,col);rect(x+5,237,11,7,'#ffda98');
  }
  rect(0,249,512,6,'#281a12');
  for(let i=0;i<6;i++){
   const x=29+80*i;
   if((i+j)%2){
    for(let k=0;k<3;k++){
     const y=350-k*25;
     fill(x-30,y,74,24,'#a55f2c','#d99147','#8b431c');
     dot(x+6,y,37,8,'#f5c475');
     dot(x+6,y,30,5,'#77451d');
    }
   }else{
    const g=c.createLinearGradient(x-30,0,x+37,0);
    ['#422f26','#ffdda5','#2b2428','#94816e','#dac497'].forEach((v,k)=>g.addColorStop(k/4,v));
    rect(x-30,294,66,78,g);
    dot(x+3,294,33,11,'#f4edcd');dot(x+3,293,29,9,'#893221');
    rect(x-15,318,37,26,'#881022');
    words(['茶','盅','汤','饭'][j],x+3,330,17,'#ffd278',23);
   }
  }
  for(let i=0;i<3;i++){
   const x=34+i*153;
   rect(x,125,123,85,'#e38138');rect(x+3,130,117,75,'#8f1214');
   if(i!==1){
    dot(x+61,166,49,30,'#ffe0aa');
    for(let k=0;k<30;k++)dot(x+35+r()*52,156+r()*19,9,6,['#c33411','#fd9b15','#4a922a'][k%3]);
   }else words(menus[id].slice(0,4),x+61,166,24,'#fff2b5',105);
  }
  for(let i=0;i<4;i++){
   rect(5+i*159,0,14,512,windowPaint);rect(7+i*159,0,3,512,'#ffed9469');
  }
  for(let i=0;i<3;i++) {
   const x=72+i*173,y=118+r()*50;
   const g=c.createRadialGradient(x,y,0,x,y,125);
   g.addColorStop(0,'#fff3a8');g.addColorStop(.2,'#ffd059a8');g.addColorStop(1,'#ff793200'); rect(x-125,y-125,250,250,g);
   rect(x-1,0,3,y,'#351a13');dot(x,y,15,11,'#fffea4');
  }
  fill(0,378,512,134,'#e28c47','#3c2024','#140e21');
  for(let x=0;x<512;x+=23)rect(x,390,7,122,'#341c1f7f');
 });
 for(let j=0;j<4;j++)slot('win'+j,j*256,1536,256,512,()=>{
  if(id===3){
   // Arched transom, stained glass and ochre teak lattice in one recess.
   const warm=j===0||j===3, frame='#441e1c';
   fill(0,0,256,512,'#823f23','#f0b66a','#c58b59');
   c.beginPath();c.arc(128,128,119,PI,tau);c.lineTo(247,510);c.lineTo(9,510);c.closePath();
   c.strokeStyle=frame;c.lineWidth=10;c.stroke();c.clip();
   const colors=warm?['#ffa240','#ffc583','#ffe38e','#f58829']:['#722a22','#196771','#bd692b','#3da891'];
   for(let k=0;k<10;k++){
    c.beginPath();c.moveTo(128,128);c.arc(128,128,119,PI+k*PI/10,PI+(k+1)*PI/10);c.closePath();
    c.fillStyle=colors[(k+j)%4];c.fill();c.strokeStyle=frame;c.lineWidth=4;c.stroke();
   }
   dot(128,128,49,49,frame);dot(128,128,41,41,warm?'#fff0af':'#fba84c');
   if(warm)fill(0,128,256,384,'#d87729','#ffc269','#ffc579','#643829');
   else fill(0,128,256,384,'#2a2831','#365455','#444552','#372e33');
   for(let i=0;i<3;i++){
    const x=11+i*79;
    rect(x,127,8,385,frame);
    c.strokeStyle=frame;c.lineWidth=4;
    for(const y of [148,410]){c.strokeRect(x+14,y,58,63);c.strokeRect(x+26,y+12,34,39)}
    rect(x+41,210,4,200,frame);
   }
   for(const y of [125,220,398,492])rect(0,y,256,12,frame);
   fill(0,0,256,512,'#3d13275e','#140a2b00','#00000000','#110a278c');
   return;
  }
  if(id===4){
   const frame='#141631';
   rect(0,0,256,512,frame);
   for(let i=0;i<4;i++){
    const x=6+123*(i%2),y=6+250*(i>>1);
    const shade=[['#654863','#ffdc95','#9e4e45'],['#402359','#e2559e','#48376e'],['#193056','#5087cc','#284877'],['#1f193e','#354260','#181931']][(i+j*2+j%2)%4];
    fill(x,y,117,244,...shade);
    if(i===j||j===1)for(let k=0;k<175;k+=12)rect(x,y+k,117,5,'#11123282');
    else if(i%2){
     rect(x+18,y+32,82,5,'#ffffdebf');rect(x+7,y,31,244,'#130d2479');
     rect(x,y+157,117,5,frame);rect(x+56,y+157,5,87,frame);
    }
    rect(x,y,117,5,'#8296d459');
   }
   c.fillStyle='#ffd8f626';c.beginPath();c.moveTo(0,341);c.lineTo(256,175);c.lineTo(256,211);c.lineTo(0,398);c.fill();
   return;
  }
  const shutter=['#123832','#1f4643','#423230','#1d3031'][j];
  fill(0,0,256,512,'#201e28','#353442','#5a5a53');
  for(let i=0;i<2;i++) {
   let x=10+i*120;
   let lit=(night&&(j===0||j===2));
   if(j===2 || j===1&&i===1) {
    rect(x,11,111,488,shutter);
    for(let y=17;y<495;y+=20){
     rect(x+6,y,98,6,'#baccbb33');rect(x+6,y+6,98,4,'#100e1d59');
    }
   }else{
    if(lit)fill(x,13,109,484,'#cc7347','#ffd78f','#c26131','#98441e');
    else fill(x,13,109,484,'#223346','#325469','#172733','#18252e');
    for(let k=0;k<4;k++){
     rect(x,k*123+10,110,9,shutter);rect(x,k*123+19,110,2,'#ffffff42');
    }
    rect(x+51,10,8,488,shutter);
    c.beginPath();c.moveTo(x,166);c.lineTo(x+105,70);c.lineTo(x+105,210);c.lineTo(x,315);c.fillStyle='#fffde417';c.fill();
   }
  }
  fill(0,0,256,512,'#100c1c7e','#09091600','#09091600','#100c1c48');
 });
 // Botanical alpha cutouts layer over solid trunks and low-poly crowns.
 slot('leaves',1024,1536,512,512,()=>{
  for(let i=0;i<95;i++){
   const t=i*2.4,d=sqrt(r())*192,x=256+cos(t)*d,y=256+sin(t)*d;
   const light=round(95+r()*95+(250-y)*.23);
   for(let k=0;k<85;k++){
    const a=k*2.41,b=sqrt(r())*61;
    const v=max(42,min(255,round(light+55*r()-sin(a)*24)));
    c.fillStyle='rgb('+v+','+v+','+v+')';c.beginPath();
    c.ellipse(x+cos(a)*b,y+sin(a)*b,6+r()*9,3+r()*6,a,0,tau);
    c.fill();
   }
  }
 });
 // A transparent margin prevents neighbour texels bleeding into leaf cutouts.
 uv.leaves=[1038/N,14/N,1522/N,498/N];
 if(id<3)slot('white',1536,1536,256,256,()=>rect(0,0,256,256,'white'));
 else{
  // Constant-colour faces need only one texel. Reuse the rest for street plates.
  rect(1536,1536,16,256,'white');
  uv.white=[1544/N,384/N,1544/N,384/N];
  streets[id-3].forEach((txt,i)=>slot('road'+i,1552+i*80,1536,80,256,()=>{
   fill(0,0,80,256,'#277cd4','#1053a0','#123f87');
   c.lineWidth=4;c.strokeStyle='#fffeeb';c.strokeRect(5,5,70,246);
   const d=txt.length===4?53:64;
   [...txt].forEach((s,k)=>words(s,40,129+(k-(txt.length-1)/2)*d,d-4,'#ffffff',56));
  }));
 }
 slot('bulb',1792,1536,256,256,()=>{
  const g=c.createRadialGradient(128,128,1,128,128,125);
  g.addColorStop(0,'#fffffff9');g.addColorStop(.08,'#ffffffa0');g.addColorStop(.29,'#ffffff37');g.addColorStop(.55,'#ffffff16');g.addColorStop(1,'#ffffff00');
  rect(0,0,256,256,g);
 });
 uv.bulb=[1807/N,272/N,2033/N,497/N];
 slot('steel',1536,1792,256,256,()=>{
  const g=c.createLinearGradient(0,0,256,0);
  ['#626573','#d6e1dd','#ffffed','#9aa6ac','#757681','#332734','#896f5c','#ece4c3','#8c8375'].forEach((v,i)=>g.addColorStop(i/8,v));
  rect(0,0,256,256,g); for(let y=2;y<256;y+=4)rect(0,y,256,1,'#27152716');
 });
 slot('cane',1792,1792,256,256,()=>{
  fill(0,0,256,256,'#774527','#f4b965','#e29b53','#f3c078','#73331a');
  for(let y=0;y<256;y+=6) rect(0,y,256,2,'#83331522');
  for(let x=0;x<256;x+=127){rect(x,0,6,256,'#ffc872');rect(x+4,0,3,256,'#823c20')}
 });
 const map=new T.CanvasTexture(sheet);
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=1;
 return {map,uv};
}
const colors={};
function batch(atlas,mat){
 const xyz=[],rgb=[],tex=[],main=[],detail=[];
 let ix=main;
 function fine(yes){ix=yes?detail:main}
 let a=1,b=0,x=0,z=0,k=1;
 function place(pos,yaw,side,width=1){
  a=side*sin(yaw); b=side*cos(yaw); x=pos.x;z=pos.z;k=width;
 }
 // Positions are stored in world space so a district never needs a draw per prop.
 function vertex(p,col,l,u,v){
  const A=p[0]*k,B=p[2];
  xyz.push(x+a*A-b*B,p[1],z+b*A+a*B);
  const f=colors[col]||(colors[col]=new T.Color(col));
  rgb.push(min(255,round(255*f.r*l)),min(255,round(255*f.g*l)),min(255,round(255*f.b*l)));
  tex.push(u,v);
 }
 function q(A,B,C,D,color=0xffffff,key='white',lum=1,hi=lum){
  const i=xyz.length/3, t=atlas[key];
  vertex(A,color,lum,t[0],t[1]); vertex(B,color,lum,t[2],t[1]);
  vertex(C,color,hi,t[2],t[3]); vertex(D,color,hi,t[0],t[3]);
  ix.push(i,i+1,i+2,i,i+2,i+3);
 }
 function rect(X,Y,Z,w,h,col,key='white',lum=1,top=lum){
  let l=X-w*.5,r=X+w*.5,d=Y-h*.5,u=Y+h*.5;
  q([l,d,Z],[r,d,Z],[r,u,Z],[l,u,Z],col,key,lum,top);
 }
 function box(X,Y,Z,w,h,d,col,l=1,key='white',back=false){
  let A=X-w*.5,B=X+w*.5,C=Y-h*.5,D=Y+h*.5,E=Z-d*.5,F=Z+d*.5;
  q([A,C,F],[B,C,F],[B,D,F],[A,D,F],col,key,l*.78,l);
  q([A,C,E],[A,C,F],[A,D,F],[A,D,E],col,'white',l*.57,l*.76);
  q([B,C,E],[B,C,F],[B,D,F],[B,D,E],col,'white',l*.44,l*.58);
  q([A,D,E],[A,D,F],[B,D,F],[B,D,E],col,'white',l*1.16);
  if(back)q([A,C,E],[B,C,E],[B,D,E],[A,D,E],col,'white',l*.49);
 }
 function tube(A,B,r,s,col,n=6,lum=1,key='white'){
  const base=xyz.length/3,[x0,y0,z0]=A,[x1,y1,z1]=B;
  const dx=x1-x0,dy=y1-y0,dz=z1-z0;
  const py=Math.hypot(dx,dz),length=Math.hypot(py,dy)||1;
  const ux=py?dz/py:1,uz=py?-dx/py:0, vx=dy*uz/length,vy=py/length,vz=-dy*ux/length;
  const t=atlas[key];
  for(let i=0;i<=n;i++){
   const ca=cos(tau*i/n),sa=sin(tau*i/n);
   const X=ux*ca+vx*sa,Y=vy*sa,Z=uz*ca+vz*sa;
   const light=lum*(.77+.16*X+.18*Y+.1*Z),u=t[0]+i/n*(t[2]-t[0]);
   vertex([x0+r*X,y0+r*Y,z0+r*Z],col,light*.74,u,t[1]);
   vertex([x1+s*X,y1+s*Y,z1+s*Z],col,light*1.25,u,t[3]);
   if(i){const j=base+i*2;ix.push(j-2,j,j+1,j-2,j+1,j-1)}
  }
 }
 function pot(X,Y,Z,r,h,col,n=8,lum=1,key='white',top=col) {
  tube([X,Y-h/2,Z],[X,Y+h/2,Z],r,r,col,n,lum,key);
  const t=atlas.white,base=xyz.length/3;
  for(let i=0;i<n;i++){
   const a=tau*i/n;
   vertex([X+r*cos(a),Y+h/2,Z-r*sin(a)],top,lum,t[0],t[1]);
   if(i>=2)ix.push(base,base+i-1,base+i);
  }
 }
 function ball(X,Y,Z,w,h,d,col,l=1,n=6) {
  // Rounded forms with baked lower occlusion and sunlit caps.
  const t=atlas.white,base=xyz.length/3;
  vertex([X,Y-h,Z],col,.27*l,t[0],t[1]);
  vertex([X,Y+h,Z],col,l*1.36,t[0],t[1]);
  for(let i=0;i<n;i++){
   let a=tau*i/n,c=cos(a),s=sin(a),light=l*(.97+.23*c+.10*s);
   vertex([X+w*c,Y-.27*h,Z+d*s],col,light*.63,t[0],t[1]);
   vertex([X+.87*w*c,Y+.48*h,Z+.87*d*s],col,light,t[0],t[1]);
   const j=base+2+i*2,L=base+2+((i+1)%n)*2;
   ix.push(base,j,L, j,L,j+1, L,j+1,L+1, j+1,L+1,base+1);
  }
 }
 function mesh(){
  if(!main.length)return;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true));
  g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
  g.setIndex(detail.length?main.concat(detail):main);g.userData.farCount=main.length;g.computeBoundingSphere();
  return new T.Mesh(g,mat);
 }
 return {place,q,rect,box,tube,pot,ball,mesh,fine};
}
const gold=0xffb53d,iron=0x35313d,ivory=0xffefc5,white=0xffffff,wood=0x74402d,brick=0xc32c17;
function facade(p,fx,id,r,j,side,empty){
 const {q,rect,box,pot,tube,ball}=p,night=id===2,west=id===1;
 const tint=[0xffe8bf,0xf5ce94,0x9dc9b8,0xffc194,0xf4d9bf,0xffdc9b,0xe8bf8c,0xf7f1cb][floor(r()*8)];
 const height=4.8,step=3.55,levels=night?1+floor(r()*3):west?2+floor(r()*2):1+floor(r()*3);
 const H=height+levels*step, l=night?.165:.94;
 const center=floor(r()*4), doors=floor(r()*4);
 const n=(j*7+(side>0?3:0))%16, fabric=night?0:(j+(side>0?2:0))%4;
 box(0,H/2,-3.6,10.2,H,6.9,tint,l);
 for(let i=0;i<2;i++){
  rect((i-.5)*4.87,2.11,-.105,4.82,4.22,white,'door'+((doors+i)%4),night?1.32:.90);
 }
 box(0,4.42,.65,10.35,.67,1.88,ivory,l);
 box(0,4.77,.82,10.55,.12,1.84,ivory,l*1.24);
 for(let a=0;a<levels;a++) {
  const y=height+a*step;
  box(0,y+step-.17,.06,10.25,.29,.61,ivory,l);
  for(let i=0;i<4;i++){
   const X=(i-1.5)*2.4;
   box(X,y+1.66,.05,1.73,2.56,.34,ivory,l*.92);
   rect(X,y+1.67,.233,1.44,2.32,white,'win'+((center+i+(a>>1))%4),night?.78:1,night?.53:.72);
   box(X,y+.42,.15,1.89,.19,.67,ivory,l*1.08);
   if(west||a===0){
    box(X,y+3,.03,1.91,.24,.63,ivory,l);
    box(X,y+3.1,.15,.45,.36,.49,tint,l*1.16);
   }
  }
  if(west||j%3===0){
   box(0,y+.17,.58,8.59,.21,1.66,ivory,l);
   box(0,y+1.12,1.34,8.56,.16,.18,ivory,l);
   for(let i=-9;i<=9;i++)rect(.46*i,y+.69,1.345,.125,.87,ivory,'white',.68*l,l);
   if((a+j)%2===0)for(let i=0;i<6;i++){
    const X=-3.52+i*1.26;
    rect(X,y+.94,1.53,1.86,.97,0x347331,'leaves',l);
    rect(X+.24,y+1.16,1.56,1.17,.59,0xfc4292,'leaves',l*1.49);
   }
  }
 }
 box(0,H+.04,.03,10.47,.27,.91,ivory,l*1.08);
 box(0,H+.26,-.13,10.2,.29,.70,ivory,l*.9);
 if(west) for(let i=-1;i<2;i++){
  const x=i*4.53;
  box(x,2.08,1.20,.38,4.18,.46,ivory,l*.85);
  box(x,.41,1.20,.54,.82,.61,tint,l*.68);
  box(x,3.52,1.20,.62,.27,.65,ivory,l*.96);
  box(x,3.90,1.20,.97,.54,.79,ivory,l);
 }
 const reach=empty?1.55:night?4.09:west?2.45:3.31;
 q([-4.81,3.23,reach],[4.81,3.23,reach],[4.81,4.21,.44],[-4.81,4.21,.44],white,'a'+fabric,night?.35:1,night?.16:.58);
 rect(0,3.08,reach,9.64,.30,white,'a'+fabric,night?.61:.76,night?.38:.57);
 for(let i=0;i<3;i++){
  const X=(i-1)*4.63;
  tube([X,3.19,reach],[X,4.20,.43],.038,.038,ivory,4,l);
 }
 box(0,4.36,1.63,6.66,1.48,.30,0x723419,l);
 rect(0,4.36,1.81,6.47,1.31,white,'s'+n,1.06,night?1.3:1);
 if(!empty){
  const u=side*3.63;
  if(west||night||j%3){
   box(u,5.61,2.24,.29,3.74,.95,0x4a2020,.93);
   let d=side*.17;
   q([u+d,3.82,2.24+side*.46],[u+d,3.82,2.24-side*.46],
     [u+d,7.4,2.24-side*.46],[u+d,7.4,2.24+side*.46],white,'b'+(n%12),night?1.41:1);
   for(const Y of [4.18,6.97]) box(u,Y,1.01,.10,.11,2.00,iron,l);
   if(night)fx.rect(u,5.61,2.58,3.2,6.2,0xff953b,'bulb',.47);
  }
  for(let k=-1;k<=1;k+=2){
   const X=k*3.09,Z=reach-.15;
   tube([X,2.72,Z],[X,3.30,Z],.018,.017,iron,4);
   ball(X,2.60,Z,.29,.36,.29,0xff3319,1.68,8);
   pot(X,2.29,Z,.146,.081,gold,6,1.6);
   tube([X,2.01,Z],[X,2.3,Z],.04,.04,gold,4);
   if(night)fx.rect(X,2.62,Z+.31,2.47,2.47,0xff5018,'bulb',1.1);
  }
  if(night){
   for(let k=0;k<7;k++){
    let X=(k-3)*1.35;
    ball(X,2.97,reach,.087,.13,.087,0xfffbb8,2,4);
    fx.rect(X,2.94,reach+.13,1.7,1.7,0xffb244,'bulb',1.83);
   }
  }
 }
}
// Beijing Lu has bright arcades under an ochre cornice. Across the river
// the older flats sit above a cool neon shopping strip and a warm supper run.
function highStreet(p,fx,id,r,j,side,empty,part){
 const {q,rect,box,tube,ball,pot}=p, old=id===3;
 const style=(j+(side>0?3:0))%5;
 const index=j+(side>0?9:0), n=old?(index*7+13)%16:part===2?8+(index*5+2)%8:(index*3+5)%8;
 const blade=(old?[0,1,2,3,4,5,2,6,7,8,9,10,5,10,11,2]:[0,1,2,3,1,4,5,4,6,7,8,9,10,11,11,11])[n];
 const neon=[0x28dafa,0xff278f,0xff4a1f,0xa26bff,0x10edc4,0xffab4c];
 const accent=old?0xffaf54:neon[n%6], glow=old?0xff832a:neon[(blade+2)%6];
 const wall=(old?[0xe6b17c,0xeab586,0xc77c51,0x99664e,0xf4dc9e]:[0x323268,0x52324e,0x243755,0x544579,0x32305b])[style];
 const trim=old?0xffcf83:0x66659a,frame=old?0x86311a:0x201832;
 const levels=old?(style>1?2:1):1+floor(r()*3.14), step=old?3.46:3.14;
 const top=5.1+levels*step, light=old?(side<0?.75:.53):.71;
 function sideWindow(x,y,z,w,h,key,col=white,l=.78) {
  const a=side*x,b=z+side*w*.5,d=z-side*w*.5;
  q([a,y-h*.5,b],[a,y-h*.5,d],[a,y+h*.5,d],[a,y+h*.5,b],col,key,l);
 }
 box(0,top*.5,-3.55,10.38,top,6.93,wall,light);
 // Fluted cornices stand out in silhouette at the first switchback.
 box(0,top+.02,.28,10.5,.29,1.07,trim,light);
 box(0,top+.24,-.08,10.36,.23,.89,frame);
 if(old){
  const profile=style%2?[[8.3,.41],[6.2,.74],[4.9,.94],[2.5,1.13]]:[[4.6,.43],[3.1,.69]];
  for(const [w,h] of profile)box(0,top+h,-.01,w,.32,.61,trim,light);
  for(const X of [-4.6,4.6]){
   box(X,top+.51,.07,.6,.68,.66,wall,light);
   ball(X,top+.94,.04,.28,.3,.28,trim,light,6);
  }
  rect(0,top+.08,.839,10.36,.082,0xffbc42);
  if(j===7&&side>0){
   sideWindow(5.228,3.94,-3.51,5.06,1.33,'s0');
   for(let k=0;k<3;k++){
    sideWindow(5.22,1.56,-1.31-2.16*k,1.88,2.94,'door3');
    for(let a=0;a<levels;a++)sideWindow(5.22,6.78+a*step,-1.33-2.16*k,1.66,2.76,'win'+k);
   }
  }
 }else{
  // A few taller housing blocks and lit roof edges peek out behind the shops.
  if(style===3||style===0){
   const h=7+r()*9;
   box(0,top+h/2,-3.67,9.88,h,4.1,0x1e2444,.72);
   rect(0,top+h-.12,-1.6,9.9,.12,accent);
   sideWindow(4.956,top+h-.12,-3.67,4.1,.12,'white',accent);
   for(let y=top+1;y<top+h-.64;y+=1.65){
    for(let i=-3;i<=3;i++){
     const shade=r()>.74?0xffbb7e:r()>.5?0x7067a1:0x323359;
     rect(i*1.31,y,-1.58,.73,.92,shade,'white',.76);
     if(abs(i)<2)sideWindow(4.956,y,-3.67+i*1.31,.73,.92,'white',shade,.43);
    }
   }
  }
  if(style%2){
   rect(0,top+.028,.842,10.44,.135,glow);
   fx.rect(0,top+.03,.92,16,2.3,glow,'bulb',.32);
  }
 }
 for(let a=0;a<levels;a++){
  const y=5.1+a*step;
  if(a>0)box(0,y,.01,10.28,.19,.69,trim,light);
  if(old){
   for(let i=-1;i<=1;i++){
    const X=i*3.12;
    box(X,y+1.58,.054,2.37,2.88,.32,trim,light);
    rect(X,y+1.58,.24,2.13,2.7,white,'win'+((a+index+i+1)%4),.69,1.13);
    box(X,y+.27,.14,2.52,.2,.69,trim,light);
   }
   if(a===0&&style%2===1){
    box(0,y+.16,.82,8.73,.18,1.79,trim,light);
    box(0,y+1.12,1.57,8.74,.18,.22,frame);
    rect(0,y+1.18,1.69,8.75,.074,0xffbf54);
    for(let x=-4;x<=4;x+=.5)rect(x,y+.68,1.61,.12,.91,trim,'white',light*.7,light);
   }
  }else{
   box(0,y+1.53,.01,9.28,2.5,.3,0x171426);
   for(let i=0;i<4;i++)rect((i-1.5)*2.22,y+1.54,.179,2.2,2.32,white,'win'+((index*3+i+a)%4),.76,.63);
   if(j%2){
    box(0,y+.23,.49,9.26,.26,1.25,trim,.59);
    for(const Y of [y+.74,y+1.26])rect(0,Y,1.08,9.2,.089,frame);
    for(let i=-5;i<=5;i++)rect(i*.91,y+.8,1.1,.083,.96,frame);
    // Bougainvillea trailing from the balcony rail.
    const x=(j+a)%2?2.76:-2.76;
    rect(x,y+.98,1.14,3.97,1.11,0x308254,'leaves',.75);
    rect(x+.76,y+1.28,1.22,2.43,.83,0xf1379d,'leaves',.91);
   }else{
    rect(0,y+.29,.34,9.45,.085,glow,'white',.62);
    const X=side*3.3;
    box(X,y+.82,.49,1.34,.78,.65,0xafa5a1,.58);
    for(let k=-2;k<=2;k++)rect(X,y+.82+k*.105,.82,1.12,.053,0x3e3d64);
   }
  }
 }
 // The two bays are recessed behind a projecting illuminated sign.
 const retail=old?[0,3,7,8,11].includes(n):n===3||n===7;
 for(let i=0;i<2;i++){
  rect((i-.5)*4.84,2.04,-.044,4.77,4.1,white,'door'+(retail?3:(index+i)%3),old?1.06:1.37);
 }
 for(const k of [-1,0,1]){
  const X=k*4.77;
  box(X,2.22,.65,.36,4.45,1.24,old?frame:trim,light);
  if(old){
   box(X,.45,.67,.55,.9,1.43,wall,light);
   box(X,3.79,.67,.68,.27,1.48,trim,light);
   box(X,4.05,.67,1.16,.29,1.57,trim,light);
  }
 }
 const reach=empty?1.7:old?2.93:part===2?3.93:2.46;
 box(0,4.57,.87,10.4,1.14,2.07,frame);
 box(0,4.56,1.83,7.46,1.63,.37,old?0x5e301c:0x120f27);
 rect(0,4.56,2.045,7.28,1.51,white,'s'+n,1,1);
 if(old){
  box(0,5.3,.85,10.45,.15,2.6,0x78391f);
  rect(0,5.28,2.178,10.44,.08,0xffac31);
  for(const k of [-1,1]){
   box(k*4.25,4.55,1.99,.75,.72,.22,0xff9830);
   rect(k*4.25,4.55,2.112,.58,.56,frame);
   rect(k*4.25,4.55,2.124,.4,.39,0xffc874);
  }
 }else{
  rect(0,5.205,1.935,10.36,.087,accent);
  fx.rect(0,4.6,2.12,11.3,4.82,accent,'bulb',.24);
 }
 q([-4.85,3.17,reach],[4.85,3.17,reach],[4.85,3.94,.21],[-4.85,3.94,.21],white,'a'+(index%4),old?.72:.59,.43);
 rect(0,3.11,reach,9.74,.23,white,'a'+(index%4),.75);
 rect(0,3,reach+.018,9.57,.081,accent);
 if(empty)return;
 // Directional flags face the incoming camera, including their light bloom.
 const X=side*3.98,d=side*.17,mid=style%2?5.74:6.17;
 function bladeFace(h,w,z,key,color=white,layer=p,l=1){
  const x=X+d+(layer===fx?side*.05:0),q0=z+side*w/2,q1=z-side*w/2;
  layer.q([x,mid-h/2,q0],[x,mid-h/2,q1],[x,mid+h/2,q1],[x,mid+h/2,q0],color,key,l);
 }
 if(style!==2){
  box(X,mid,2.52,.3,4.26,1.31,frame);
  bladeFace(4.16,1.26,2.52,'b'+blade);
  bladeFace(6.98,3.74,2.52,'bulb',glow,fx,old?.22:.46);
  for(const Y of [mid-1.69,mid+1.68])box(X,Y,.96,.12,.11,2.09,frame);
 }
 for(let k=-1;k<=1;k+=2){
  const x=k*3.05;
  if(old){
   tube([x,2.71,reach],[x,3.2,reach],.021,.021,frame,4);
   ball(x,2.61,reach,.36,.41,.36,0xff3511,1.71,8);
   for(const y of [2.27,2.96])pot(x,y,reach,.157,.089,gold,6,1.2);
   tube([x,2.02,reach],[x,2.26,reach],.043,.039,gold,4);
   fx.rect(x,2.6,reach+.38,2.87,2.88,0xff681b,'bulb',1.22);
  }else{
   fx.rect(x,3.04,reach+.14,7.72,3.64,accent,'bulb',.78);
   if(part===2)for(let i=-1;i<=1;i++)ball(x+i*.89,2.93,reach,.116,.164,.116,ivory,1.32,4);
  }
 }
}
function banyan(p,r,x,z,night,side){
 const {q,rect,tube,ball}=p,l=night?.24:1;
 const dir=x<0?1:-1;
 const wood=0x633e2d, foliage=night?[0x529d63,0x3ca05a,0x95b641,0x497747]:[0x56a33c,0x8cbc3b,0x96bd34,0x33844d];
 const high=6.10+r()*2.04;
 const bend=sin(high*19.71+side)*.81;
 const base=[x,0,z],fork=[x+.26*dir+bend*.55,2.74,z+.25*bend],shoulder=[x-.05+bend,high-1.18,z+.37];
 tube(base,fork,.43,.307,wood,9,l);tube(fork,shoulder,.319,.18,wood,7,l);
 for(let i=-1;i<=1;i+=2) {
  tube([x+.343*i,.03,z+.293],[fork[0]+.18*i,2.77,fork[2]+.19],.124,.068,0x92603b,5,l);
  tube([fork[0]+.18*i,2.73,fork[2]+.19],[shoulder[0]+.28*i,shoulder[1],shoulder[2]+.024],.066,.032,0x724b37,4,l);
 }
 for(let i=0;i<4;i++){
  const a=i*tau/4;
  tube([x+cos(a)*.76,0,z+sin(a)*.73],[x+.17*dir,1.39,z-.08],.20,.12,wood,5,l);
 }
 for(let i=0;i<5;i++){
  const a=i*2.86, dx=sin(a)*2.2,dz=i===4?3.47:1.44+cos(a)*2.56;
  const A=[x+dx*.64,high-1.31+r()*.94,z+dz*.56],B=[x+dx,high+r()*.66,z+dz];
  tube(i%2?fork:shoulder,A,.21,.14,wood,5,l);tube(A,B,.147,.078,wood,5,l);
  const [X,Y,Z]=B,w=2.22+r()*1.69,h=1.43+r()*.92,c=foliage[i%4];
  ball(X,Y+.36,Z,w*.49,h*.54,w*.47,c,l*.57,6);
  // Small overlapping tufts rather than big intersecting sheets.
  for(let j=0;j<12;j++){
   const t=j*2.399+a,u=cos(t),v=sin(t),alt=sin(j*3.71)*.4;
   const px=X+u*w*.53,pz=Z+v*w*.53,py=Y+alt*h;
   const R=.58*w,H=.83*h;
   const slant=sin(j*3.8)*.32;
   const A=px+v*R,B=px-v*R,C=pz-u*R,D=pz+u*R;
   q([A+.44*u,py-H+slant,C+.44*v],[B+.44*u,py-H-slant,D+.44*v],
     [B-.31*u,py+H,D-.31*v],[A-.31*u,py+H,C-.31*v],c,'leaves',l*.83,l*1.93);
  }
  q([X-w*.68,Y-h*.63,Z-w*.69],[X+w*.61,Y-h*.72,Z-w*.65],
   [X+w*.66,Y-h*.41,Z+w*.61],[X-w*.66,Y-h*.32,Z+w*.65],c,'leaves',l*.63,l*.8);
  if(i===0)for(let k=0;k<2;k++){
   const dx=.31*k;
   tube([X+dx+.28,Y-1.83+r()*.48,Z-.2],[X+dx,Y+.14,Z-.3],.016,.033,wood,3,l);
  }
 }
}
function parasol(p,x,z,cloth,l){
 const {q,tube,ball}=p;
 tube([x,.48,z],[x,2.97,z],.038,.026,iron,5,l);
 const v=(phi,y,d)=>[x+d*sin(phi),y,z+d*cos(phi)];
 for(let i=0;i<12;i++){
  const a=i*PI/6,b=a+PI/6,color=i%2?ivory:cloth;
  q(v(a,2.43,1.76),v(b,2.43,1.76),v(b,2.95,.09),v(a,2.95,.09),color,'white',l*.90,l*1.27);
  q(v(a,2.21,1.76),v(b,2.21,1.76),v(b,2.43,1.76),v(a,2.43,1.76),color,'white',l*.7,l*.90);
 }
 ball(x,2.96,z,.1,.11,.1,cloth,l,5);
}
const skin=0xffb887, charcoal=0x201929;
const blues=[0x237bd3,0xb82920,0x35555a,0xe3ae43,0x006353,0x913537];
function neighbour(p,r,X,Y,Z,l,cap=false){
 const {ball,tube,box}=p,C=cap?0xffffff:blues[floor(r()*blues.length)];
 // A simplified seated or standing silhouette, with arms reaching for tea.
 tube([X,Y,Z],[X,Y+.47,Z+.045],.195,.236,C,6,l);
 ball(X,Y+.68,Z+.054,.166,.206,.174,skin,l,6);
 ball(X,Y+.79,Z+.015,.178,.13,.18,cap?0xf5efe9:charcoal,l,6);
 for(let s=-1;s<=1;s+=2){
  if(!cap&&Y<.67)tube([X+s*.118,.02,Z+.204],[X+s*.118,.514,Z+.157],.066,.088,0x302735,5,l);
  const elbow=[X+s*.231,Y+.144,Z+.228];
  tube([X+s*.154,Y+.419,Z],elbow,.104,.063,C,4,l);
  tube(elbow,[X+s*.155,Y+.26,Z+.44],.058,.062,skin,4,l);
  box(X+s*.068,Y+.68,Z+.212,.033,.025,.021,charcoal,l);
 }
}
function table(p,r,x,z,l){
 const {pot,box,tube}=p;
 pot(x,.38,z,.111,.73,iron,6,l);
 pot(x,.81,z,.798,.10,ivory,12,l);
 pot(x,.916,z,.29,.115,wood,8,l,'cane',0xf99c32);
 for(let i=0;i<4;i++){
  const angle=i*PI*.5,a=cos(angle),b=sin(angle),X=x+a*1.02,Z=z+b*1.01;
  box(X,.42,Z,.42,.086,.42,0xeb2014,l,'white',true);
  for(let k=-1;k<=1;k+=2)tube([X+k*.175,.008,Z],[X+k*.13,.38,Z],.082,.067,0xff1e15,4,l);
  pot(x+.619*a,.94,z+.618*b,.085,.158,ivory,5,l);
 }
 neighbour(p,r,x,.52,z-.986,l*1.16);
}
function cart(p,fx,r,x,z,l,sort,n,side){
 const {box,pot,tube,ball,rect,q}=p;
 const cloth=[0xf53124,0x009572,0x276dc8,0xec6723][n%4];
 // Fruits on a three-wheeler, dim sum baskets or a hot-pot pushcart.
 const fruit=sort===0,bamboo=sort===1;
 const base=fruit?0x177edc:wood;
 for(let i=0;i<2;i++){
  const u=x+(i?1:-1)*.86;
  tube([u,.36,z+.59],[u,.36,z+.75],.35,.35,iron,9,l);
  ball(u,.36,z+.69,.29,.29,.08,0xb1c0c5,l,8);
  ball(u,.36,z+.77,.103,.103,.04,iron,l,6);
 }
 box(x,.78,z,2.85,.68,1.36,fruit?base:white,l,fruit?'white':'steel',true);
 rect(x,.82,z+.692,1.74,.46,white,'s'+n,1);
 box(x,1.146,z,2.98,.086,1.46,fruit?wood:iron,l);
 for(let i=0;i<2;i++){
  const X=x+(i?1:-1)*1.34;
  tube([X,.58,z-.5],[X,2.72,z-.5],.042,.043,base,5,l);
 }
 if(fruit){
  for(let j=-1;j<=1;j++){
   const X=x+j*.92,color=[0xed2e3a,0xfaa61c,0x9ed020][j+1];
   box(X,1.27,z,.86,.22,1.18,white,l,'cane');
   for(let i=0;i<4;i++)for(let k=0;k<3;k++){
    const h=i===1&&k===1?.233:0;
    ball(X+(i-1.5)*.21,1.42+h+r()*.05,z+k*.26-.1,.137,.144,.13,color,l*1.11,4);
   }
   rect(X,1.56,z,.56,.29,0x71a126,'leaves',l*1.10);
  }
 }else{
  for(let j=-1;j<=1;j++){
   const X=x+j*.906,H=1.33+(j===0?.18:0);
   if(bamboo){
    const count=1+(j===1?2:j===-1?1:0);
    for(let m=0;m<count;m++)pot(X,1.306+m*.232,z,.41,.223,white,9,l,'cane',0xeab778);
    for(let i=0;i<5;i++){
     const a=tau*i/5;
     ball(X+sin(a)*.213,1.432+(count-1)*.232,z+cos(a)*.21,.121,.109,.121,j===1?0xffba3b:ivory,l*1.15,5);
    }
   }else{
    pot(X,H,z,.407,(H-1.177)*2,white,10,l,'steel',0x912b0f);
    pot(X,H*2-1.169,z,.448,.054,white,9,l,'steel',0xc34310);
    if(j===1){
     for(let a=0;a<4;a++)tube([X+a*.09-.135,1.62,z],[X+a*.175-.27,1.995,z+.04],.024,.036,wood,4,l);
    }
    if(j===-1){
     for(let m=0;m<6;m++){
      const u=m*1.047;
      tube([X+.241*cos(u),1.40,z+.22*sin(u)],[X+.315*cos(u),1.82+r()*.34,z+.28*sin(u)],.109,.004,m%2?0xff9411:0xffea42,5,1.68);
     }
     fx.rect(X,1.67,z+.17,1.7,1.52,0xff9224,'bulb',1.21);
    }
   }
  }
 }
 // An enamel board suspended from the awning, perpendicular to the road.
 let u=x+side*1.39;
 box(u,2.34,z-.14,.096,.53,1.48,wood,l);
 const Z=z-.14;
 q([u+side*.05,2.12,Z+side*.71],[u+side*.05,2.12,Z-side*.71],[u+side*.05,2.58,Z-side*.71],[u+side*.05,2.58,Z+side*.71],white,'s'+n,1.25);
 box(x,2.69,z-.14,3.02,.102,1.52,cloth,l);
 rect(x,2.615,z+.635,3.03,.194,white,'a'+(n%4),l);
 neighbour(p,r,x-.38,.87,z-1.014,l*1.1,!fruit);
}
function scooter(p,x,z,l,color){
 const {ball,box,tube,rect}=p;
 for(let k=-1;k<=1;k+=2){
  tube([x+.763*k,.324,z-.115],[x+.763*k,.324,z+.119],.29,.29,iron,8,l);
  ball(x+.763*k,.324,z,.25,.25,.13,0xabbdc3,l,8);
 }
 box(x,.54,z,1.68,.17,.556,color,l);
 ball(x-.34,.688,z,.54,.227,.34,color,l,7);
 box(x-.341,.886,z,.813,.137,.588,charcoal,l);
 tube([x+.65,.472,z],[x+.541,1.316,z],.252,.123,color,6,l);
 tube([x+.54,1.302,z-.446],[x+.54,1.302,z+.446],.046,.046,iron,5,l);
 ball(x+.695,1.263,z,.143,.12,.21,ivory,l,6);
 box(x-.73,1.28,z,.682,.634,.603,0xffb81e,l,'white',true);
 box(x-.73,1.58,z,.746,.109,.648,0x222532,l,'white',true);
 rect(x-.73,1.31,z+.313,.562,.163,white,'s2',l);
}
function fangroup(p,shade,j,side,night,free) {
 // Low-poly neighbourhood spectators share the street batch. Near the food
 // arches they stay against the facade, keeping the sight line clear.
 const r=random(380749+j*196783+side*3475),l=night?.92:1;
 const {q,box,rect,tube,ball}=p;
 const count=free?4:2+j%2;
 const shirts=[0xff603a,0x53a9dc,0x168c88,0xffce3e,0xe43d67,0xf7fcfc,0x224397,0x70884c];
 for(let i=0;i<count;i++){
  const X=free?(i-1.5)*1.18-.18+r()*.27:i===0?-.08:side*(i===1?3.31:-3.28);
  const Z=free?1.72+r()*.36:i===0?4.68+r()*.35:1.28+r()*.36;
  const Y=.89+r()*.147-(i===2&&j%4===1?.192:0),shirt=shirts[floor(r()*8)];
  const hat=r()>.59, sleeve=r()>.44, hair=r()>.5?0x281c24:0x512e28;
  shade.q([X-.86,.035,Z-.82],[X+.86,.035,Z-.82],[X+.86,.035,Z+.82],[X-.86,.035,Z+.82],0x16081b,'bulb');
  for(const k of [-1,1]) {
   const dx=X+.126*k;
   tube([X+.153*k,.074,Z],[X+.09*k,Y+.06,Z],.077,.112,0x28344d,4,l);
   box(dx,.066,Z+.055,.163,.116,.281,ivory,l);
   const up=k===-side||sleeve,hand=[X+(up?.417:.354)*k,Y+(up?.886:.055),Z+(up?.142:.197)];
   const elbow=[X+(up?.372:.329)*k,Y+(up?.592:.249),Z+.136];
   tube([X+.19*k,Y+.408,Z],elbow,.103,.081,shirt,4,l);
   tube(elbow,hand,.066,.067,skin,4,l);
   if(i===0&&up&&k===-side&&j%3!==0){
    const [x,y,z]=hand,top=y+.674;
    tube([x,y-.116,z],[x,top,z],.016,.016,ivory,3,l);
    const tint=shirts[(j+6)%8],u=x+.52*k;
    q([x,top-.34,z],[u,top-.38,z+.13],[u,top-.037,z+.13],[x,top,z],tint,'white',.91,1.29);
    q([x,top-.23,z+.01],[u,top-.27,z+.141],[u,top-.185,z+.141],[x,top-.15,z+.01],ivory);
   }
  }
  tube([X,Y,Z],[X,Y+.467,Z],.203,.243,shirt,5,l);
  ball(X,Y+.691,Z,.167,.214,.172,skin,l,5);
  ball(X,Y+.786,Z-.042,.178,.153,.194,hair,l,5);
  if(hat)box(X,Y+.826,Z+.072,.346,.116,.332,shirt,l);
  else if(j%2===0)ball(X,Y+.889,Z-.102,.106,.135,.132,hair,l,5);
  rect(X-.061,Y+.704,Z+.146,.031,.041,charcoal);
  rect(X+.061,Y+.704,Z+.146,.031,.041,charcoal);
  rect(X,Y+.604,Z+.141,.079,.036,0x89291f);
 }
}

function trough(p,x,z,night){
 const l=night?.62:.84;
 p.box(x,.41,z,2.61,.82,.88,night?0x442a5a:0x783735,l,'white',true);
 p.box(x,.78,z,2.72,.11,.97,night?0x508bbc:0xc29964,l);
 for(let j=-1;j<=1;j++){
  p.rect(x+j*.79,1.02,z,1.48,.82,0x45915c,'leaves',l);
  p.rect(x+j*.8,1.14,z+.13,1.16,.72,j===0?0xffc64e:0xff5984,'leaves',1.18);
 }
}
function corner(p,fx,shade,r,idx,side,old,part,empty,plaza,width){
 const l=old?.91:.81,marker=idx%8===(side>0?5:1);
 const j=idx+(side>0?7:0),z=3.79;
 if(plaza){
  if(!empty||idx===0)trough(p,side*2.38,4.07,!old);
  if(idx%2)trough(p,-side*2.77,3.82,!old);
  if(idx%2===0){
   const tint=old?0xff9d48:0x35ccff;
   p.box(0,.44,4.06,.31,.89,.31,old?wood:iron,l,'white',true);
   p.box(0,1.06,4.06,.38,.38,.38,old?0xffdb7c:0xa1faff,1,'white',true);
   p.box(0,1.3,4.06,.48,.1,.48,old?0x823d1d:0x39316d,l,'white',true);
   fx.rect(0,1.09,4.3,2.71,2.56,tint,'bulb',.9);
   fx.q([-2,.009,3],[2,.009,3],[2,.009,5.5],[-2,.009,5.5],tint,'bulb',.61);
  }
  shade.q([-5.1,.023,2.16],[5.1,.023,2.16],[5.1,.023,5.85],[-5.1,.023,5.85],0x36152d,'bulb');
  return;
 }
 if(empty)return;
 if(marker){
  const x=-side*2.73,h=3.42,d=4.53;
  p.tube([x,.01,d],[x,h+.27,d],.079,.067,iron,5,l);
  p.box(x,h,d,.126,2.55,.84,0x202650,l);
  const u=x+side*.087;
  p.q([u,h-1.24,d+side*.409],[u,h-1.24,d-side*.409],[u,h+1.24,d-side*.409],[u,h+1.24,d+side*.409],white,'road'+part);
  p.box(x,h+1.34,d,.17,.085,.94,white);
  fx.rect(x,h+1.34,d+.44,1.18,.91,0x97cdff,'bulb',.49);
 }else if(idx>6&&j%(old?5:4)===1&&width>.83){
  banyan(p,r,-3.56,3.9,!old,side);
 }else if(j%2)trough(p,-2.36,z,!old);
 p.fine(true);
 const x=2.47*width;
 shade.q([x-3.36,.024,z-2.54],
  [x+3.36,.024,z-2.54],[x+3.36,.024,z+2.54],[x-3.36,.024,z+2.54],0x16081b,'bulb');
 if(old){
  if(j%4===0)cart(p,fx,r,x,z,l,1,[2,6,10,15][(j>>2)%4],side);
  else if(j%4===2)cart(p,fx,r,x,z,l,2,[5,9,12,14][(j>>2)%4],side);
  else if(j%3===1)trough(p,x,z,false);
  else table(p,r,x,z,l);
 }else if(part===2){
  if(j%3===0)table(p,r,x,z,l);
  else cart(p,fx,r,x,z,l,2,[8,9,10,11,12,13,14][j%7],side);
 }else if(j%3===1){
  scooter(p,x,z,l,j%2?0xff4f54:0x43a7f6);
 }else if(j%3===2){
  cart(p,fx,r,x,z,l,2,j%2?2:6,side);
 }else{
  table(p,r,x,z,l);
  parasol(p,x,z,0x4544c1,l);
 }
 // Baked pools of colour on the pavement extend the light out from the sign.
 const H=old?0xff9132:part===2?0xff3567:j%2?0x453ae2:0x1e94fc;
 fx.q([-4.82,.009,-2],[4.82,.009,-2],[4.82,.009,5.66],[-4.82,.009,5.66],H,'bulb',.45);
 p.fine(false);
}
function props(p,fx,shade,id,r,j,side,allowTree) {
 const night=id===2, west=id===1, l=night?.84:1;
 const tree=allowTree&&j%(west?2:3)===0;
 const roadward=3.81+r()*.22, x=tree?-1.60:-2.19,far=tree?1.83:2.19;
 if(tree)banyan(p,r,-3.64,4.15,night,side);
 p.fine(true);
 function shadow(X,Z,w,d) {
  shade.q([X-w,.023,Z-d],[X+w,.023,Z-d],[X+w,.023,Z+d],[X-w,.023,Z+d],0x0f0b1a,'bulb');
 }
 shadow(x,roadward,4.6,2.77);shadow(x,roadward,3.8,1.87);
 shadow(far,roadward,4.2,2.65);shadow(far,roadward,2.46,1.94);
 if(tree){shadow(-3.65,4.18,3,2.63);shadow(-3.57,4.40,5.91,5.16)}

 if(west) {
  if(j%3===0)cart(p,fx,r,x+.05,roadward,l,1,[2,9,5,15][j%4],side);
  else table(p,r,x,roadward,l);
  if(j%3===1)cart(p,fx,r,far,roadward,l,1,[9,5,2,15][j%4],side);
  else if(j%5===1)scooter(p,far,roadward,l,0xe83018);
  else table(p,r,far,roadward,l);
 }else if(night) {
  if(j%3!==0)cart(p,fx,r,x,roadward,l,2,[0,4,5,7][j%4],side);
  else table(p,r,x,roadward,l);
  if(j%7===3)scooter(p,far,roadward,l,0x2784cb);
  else table(p,r,far,roadward,l);
 }else{
  const hot=j%3===1;
  cart(p,fx,r,x-.025,roadward,l,hot?2:0,hot?1:[2,6,9,0][j%4],side);
  if(j%3===0){
   table(p,r,far,roadward,l);
   parasol(p,far,roadward,0xe54135,l);
  }else{
   scooter(p,far,roadward,l,blues[j%6]);
   if(j%2)parasol(p,far+.67,roadward-.76,0x3973d1,l);
  }
 }
}

export function makeDistrict(track){
 const {id,length}=track, night=id===2||id===4, group=new T.Group(), chunks=[];
 const {map,uv}=paint(id);
 const mat=new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.39,toneMapped:false});
 const glow=new T.MeshBasicMaterial({map,vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false});
 const shadeMat=new T.MeshBasicMaterial({map,vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 // Each flat decal is a single surface, so never pay for a second pass.
 glow.forceSinglePass=shadeMat.forceSinglePass=true;
 const r=random(9480021+id*638), sectors=round(length/41),stride=length/sectors;
 const clear=[0,48,...[.28,.38,.54,.75,.87].map(f=>length*f)];
 const wrap=s=>s-length*round(s/length);
 group.name='骑楼 · '+track.name;
 for(let k=0;k<sectors;k++){
  const p=batch(uv,mat),fx=batch(uv,glow),shade=batch(uv,shadeMat);
  for(let side=-1;side<=1;side+=2){
   if(side===1&&id===2)continue;
   for(let t=0;t<4;t++){
    const idx=k*4+t, w=stride/4,s=(idx+.5)*w;
    const empty=(s>30&&s<56)||clear.some(c=>abs(wrap(c-s))<7.1);
    const pos=track.point(s,side*13.49);
    const width=track.point(s-w*.5,side*13.49).distanceTo(track.point(s+w*.5,side*13.49))/10;
    if(width<.26)continue;
    const angle=track.yaw(s);
    p.place(pos,angle,side,width);fx.place(pos,angle,side,width);
    const plaza=side===1&&(id===3&&s<71||id===4&&s>15&&s<60);
    const part=id===3?(s<length*.32||s>length*.84?0:s<length*.61?1:2):
      s>length*.5&&s<length*.9?2:s>length*.16&&s<length*.36?1:0;
    if(id<3)facade(p,fx,id,r,idx,side,empty);
    else if(!plaza)highStreet(p,fx,id,r,idx,side,empty,part);
    p.place(pos,angle,side);fx.place(pos,angle,side);
    shade.place(pos,angle,side);
    const j=idx+(side===1?7:0);
    if(id>=3)corner(p,fx,shade,r,idx,side,id===3,part,empty,plaza,width);
    else if(!empty)props(p,fx,shade,id,r,j,side,s>56||s<15);
    p.fine(true);
    if(width>.72)fangroup(p,shade,j,side,night,empty||plaza);
    p.fine(false);
   }
  }
  const mesh=p.mesh(),lights=fx.mesh(),ao=shade.mesh();
  if(mesh)group.add(mesh);
  if(lights)group.add(lights);
  if(ao)group.add(ao);
  chunks.push({s:(k+.5)*stride,mesh,lights,ao});
 }
 group.userData.tick=(s)=>{
  for(const c of chunks){
   const delta=abs(wrap(c.s-s)),show=delta<155,near=delta<102;
   if(c.mesh){
    c.mesh.visible=show;
    const g=c.mesh.geometry;
    g.setDrawRange(0,near?g.index.count:g.userData.farCount);
   }
   if(c.lights)c.lights.visible=show&&delta<122;
   if(c.ao)c.ao.visible=near;
  }
 };
 group.userData.tick(0);
 return group;
}

const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<760
const weak=(navigator.deviceMemory||8)<=3||(navigator.hardwareConcurrency||8)<=4
let tier=mobile?(weak?0:1):2,autoQuality=true
const widths=[640,960,1280]

// bank.js
// A fixed view across the Gan River. Only architectural primitives and light sources.
// 1280 × 720 logical camera, 2× raster. The first river row is 588.
// Set festival=true for the rose LED facade lighting in the opening shots.
function makeBank(festival=false) {
  const view=document.createElement('canvas')
  const factor=mobile||tier===0?1:2;view.width=1280*factor
  view.height=720*factor
  const g=view.getContext('2d')
  g.scale(factor,factor)
  g.beginPath()
  g.rect(0,0,1280,588)
  g.clip()
  let seed=910036
  function rnd() {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  }
  const between=(a,b)=>a+(b-a)*rnd()
  const choose=a=>a[Math.floor(rnd()*a.length)]
  const gold='#ffd18d',ivory='#fff2ce',blue='#cbebff'
  const lamps=[gold,'#f1a059','#e9834b',ivory,'#fff2e4','#fff8ee',blue]
  function fill(color,x,y,w,h,alpha=1) {
    g.globalAlpha=alpha
    g.fillStyle=color
    g.fillRect(x,y,w,h)
  }
  function poly(color,coords,alpha=1){
    g.beginPath()
    g.moveTo(coords[0],coords[1])
    for(let i=2;i<coords.length;i+=2)g.lineTo(coords[i],coords[i+1])
    g.closePath()
    g.globalAlpha=alpha
    g.fillStyle=color
    g.fill()
  }
  function grad(x,y,X,Y,lo,hi){
    let f=g.createLinearGradient(x,y,X,Y)
    f.addColorStop(0,lo)
    f.addColorStop(1,hi)
    return f
  }
  function glow(x,y,r,c,a) {
    let v=g.createRadialGradient(x,y,0,x,y,r)
    v.addColorStop(0,c)
    v.addColorStop(.24,c+'78')
    v.addColorStop(.6,c+'22')
    v.addColorStop(1,c+'00')
    g.globalCompositeOperation='lighter'
    fill(v,x-r,y-r,2*r,2*r,a)
    g.globalCompositeOperation='source-over'
  }
  function bulb(x,y,c,size=.85,k=1) {
    glow(x,y,size*3.3,c,.21*k)
    fill(c,x-size*.56,y-size*.5,size*1.12,size,k)
  }
  function strip(x,y,w,h,c,k) {
    fill(c,x-.5,y-.7,w+1,h+1.4,k*.2)
    fill(c,x,y,w,h,k)
  }

  // The farther residential blocks are barely visible through the purple haze.
  for(let x=-10;x<1280;) {
    let w=between(5,18)
    const center=Math.exp(-((x-470)**2)/125000)
    const h=between(5,21)+center*between(1,18)
    let top=576-h
    let body=choose(['#19171d','#18161c','#1d1b23','#211e24','#191821'])
    fill(body,x,top,w,h+1,.79)
    if(rnd()<.48)fill(body,x+1,top-2,w*.5,4,.79)
    for(let j=top+1;j<574;j+=2.1)
      for(let i=x+1;i<x+w;i+=2.4)
        if(rnd()<.071)fill(choose(lamps),i,j,.88,.68,between(.12,.48))
    if(rnd()<.26)bulb(x+w*.6,top-.8,choose(['#ff7450','#ec6854',blue]),.86,.55)
    x+=w-.7
  }

  // Vertical lines converge slightly toward the centre of the wide lens.
  // Local tower coordinates start at the foot of the facade.
  function tower(x,w,h,design='office',lit=.1,brightness=.6,led=false){
    g.save()
    g.translate(x,575)
    g.transform(1,0,(x-600)*.00029,1,0,0)
    const top=-h, side=w*between(.17,.31), a=-w/2, b=w/2-side
    const front=w-side, roof=top+3
    const glass=design==='glass', palace=design==='crown', ribs=design==='ribs'
    const body=glass?'#484149':ribs?'#38353d':choose(['#252129','#211e25','#18181d','#27262a'])
    fill(grad(a,top,b,top,body,'#16151b'),a,top,front,h)
    fill('#100f15',b,top+1,side,h-1)
    fill('#101015',a+1,top-1,w*.62,3)
    fill('#121116',a,top,w,2)
    if(h>28)fill('#17161c',a+w*.35,top-2.3,w*.19,2)
    const spacing=glass?1.54:1.9
    for(let i=a+.7;i<b;i+=spacing)
      fill('#8a7981',i,roof,.36,-roof,between(.05,.24))
    for(let row=roof+.75;row<-2;row+=1.69){
      fill('#15131a',a,row,front,.45,.43)
      for(let j=a+.45;j<b-.65;j+=spacing) {
        const chance=rnd()
        if(chance<lit)fill(choose(lamps),j,row,spacing*.52,between(.35,.91),between(.09,brightness))
        else if(chance>.72) fill('#080810',j,row,spacing*.61,.86,.54)
      }
      if(rnd()<lit*.47)fill(choose(lamps),b+.71,row,1,.68,between(.25,brightness))
    }
    if(design==='cap') {
      strip(a+.6,top-.2,front,.96,'#fffed2',.96)
      strip(b+.3,top+.75,side-.5,.8,'#fffbd9',.85)
      fill('#111116',a+.4,top+1,front,4)
      fill('#ddd897',a+front*.55,top+1.5,.9,1.3,.52)
    }
    if(palace) {
      let ridge=top-1.6
      for(let u of [.16,.72]) {
        fill('#2c2327',a+front*u,top-2.5,front*.16,3)
        strip(a+front*u,ridge-.95,front*.16,.54,gold,.61)
      }
      strip(a+.35,top,front,.55,gold,x>1000?.43:.69)
      strip(b,top+.5,side,.4,gold,.53)
      for(let j of [a+.24,b-.5]){
        fill(gold,j,top,.46,h-4,x>1000?.072:.34)
        for(let i=top+1;i<-5;i+=2.3)
          fill(ivory,j-.21,i,.88,.71,rnd()*(x>1000?.18:.52))
      }
    }
    if(ribs) {
      for(let j=a+.72;j<b;j+=2.77) {
        fill('#ebdfd9',j,roof,.74,h-7,between(.18,.49))
        strip(j,roof,.7,1.6,ivory,.49)
      }
    }
    if(led && festival){
      fill('#ad284e',a,roof,front,h-8,.22)
      for(let j=a+.34;j<b;j+=1.18) {
        const q=(j-a)/front
        for(let i=roof;i<-7;i+=1.42) {
          const f=Math.sin(x*.021+q*7+i*.105)+.4*Math.cos(i*.83)
          if(f>-.59)fill(f>1?'#ffc9f0':'#ed4682',j,i,.81,1.2,.29+.39*rnd())
        }
      }
    }
    g.restore()
  }

  // Western high rise and sloped-front office tower.
  tower(7,19,88,'cap',.062,.53,true)
  tower(25,16,84,'cap',.071,.46,true)
  tower(88,22,39,'glass',.149,.49,true)
  tower(103,14,44,'office',.089,.53,true)
  poly('#17141b',[87,537,90,526,95,524,105,528,108,536])
  strip(95,530,19,1.6,'#efb87d',.87)
  strip(102,534,13,1.9,'#ffecdb',.87)
  glow(108,532,11,gold,.17)
  poly('#d5faff',[108,540,110,540,106,559,103.7,559],.95)
  poly('#fda96f',[115,544,116,543,113,566,112,566],.65)
  bulb(89,527,ivory,1.3,.69)
  tower(140,20,25,'office',.12,.69)
  tower(210,14,20,'office',.07,.42)
  strip(204,553,9,1,'#ff6c62',.44)
  tower(272,14,24,'office',.13,.53)
  tower(307,21,30,'office',.09,.36)
  tower(312,6,36,'office',.13,.41)
  tower(441,18,37,'glass',.105,.62,true)
  for(let i=0;i<3;i++)strip(437+i*6.28,537.3,4,.88,ivory,.82)
  tower(486,8,39,'office',.04,.32)
  tower(501,16,29,'glass',.06,.47,true)
  strip(499,545,14,.62,gold,.78)
  tower(581,20,36,'office',.052,.33)
  tower(600,15,56,'office',.12,.7)
  tower(617,15,40,'crown',.34,.92)
  fill('#0d1017',592,517,16,7)
  glow(602,520,27,'#597bff',.31)
  strip(593,519.5,3.8,2.7,'#ff2263',1)
  strip(596.8,518.8,9.3,3.4,'#dbfff9',1)
  glow(601,520,9,'#7aeaff',.51)
  bulb(603,530,blue,1.17,.77)

  // Closely spaced apartment blocks with a gold parapet and vertical facade lights.
  for(const [x,w,h] of [[661,12,27],[670,9,28],[679,9,36],[686,9,29],[695,9,40],[705,10,42],[716,12,37],[724,6,31],[746,12,34],[756,11,38],[770,11,40],[782,12,45],[792,9,44],[806,10,44],[817,12,45],[828,10,44],[845,12,33],[856,11,33],[864,8,32]]){
    tower(x,w,h,'crown',.28,.68,true)
    if(x>=689&&x<=724)
      for(let j=580-h;j<567;j+=3.8)
        strip(x-w*.5-1.6,j,w*.48,.6,'#ffb36b',between(.21,.57))
  }
  tower(891,17,45,'ribs',.11,.48,true)
  poly('#34282a',[874,532,879,524,884,522,890,525,894,532])
  strip(876,524,15,1.44,'#ffd181',.9)
  strip(879,530,15,1,'#ffe7b5',.87)
  fill(gold,882.4,515,.7,8,.78)
  bulb(883,518,ivory,.93,.97)
  glow(884,524,15,gold,.23)
  tower(920,18,39,'office',.048,.48)
  tower(946,18,75,'glass',.14,.67,true)
  tower(974,15,65,'ribs',.083,.72,true)
  tower(1004,16,64,'ribs',.082,.77,true)
  strip(963,509,6,.64,gold,.62)
  strip(992,510,8,.62,gold,.57)
  bulb(930,503,'#ff4224',2.24,1)
  bulb(930,502.9,gold,.92,.9)
  for(const [x,w,h] of [[1019,10,30],[1033,12,23],[1043,14,36],[1061,10,24],[1075,11,22],[1089,15,27],[1109,12,21],[1122,19,25],[1144,10,21],[1168,17,40],[1192,12,25],[1199,9,23]])tower(x,w,h,'crown',.085,.46)
  for(let i=0;i<8;i++){
    let x=1012+3.1*i
    fill('#ffb45e',x,542+i*3.25,.84,3.1,.69)
    bulb(x,542+i*3.25,gold,.64,.91)
  }
  tower(1278,19,39,'ribs',.14,.64)
  for(let i=0;i<4;i++)poly('#ecd2bc',[1260+4*i,538,1261+4*i,538,1267+4*i,574,1266+4*i,574],.73)

  // Riverfront trees, pavilions and low buildings.
  for(let x=-2;x<1280;x+=between(1,3)){
    let h=between(1.7,6.8)+2*Math.sin(x*.13)
    fill(choose(['#111014','#100f13','#181519']),x,575-h,between(2,7),h+4)
    if(rnd()<.24)bulb(x,575-h,choose(lamps),between(.4,1.21),between(.39,.91))
  }
  function pavilion(x,base,span,n,roof) {
    const eave=5.61
    for(let i=0;i<n;i++){
      const y=base-i*eave,w=span*(1-i*.17)
      fill('#683326',x-w*.36,y-eave,w*.72,eave,.98)
      for(let j=0;j<7;j++){
        fill(choose([gold,'#ff7b32','#f35b25']),x-w*.32+j*w*.1,y-4,w*.054,3,between(.41,.89))
      }
      strip(x-w*.39,y-1,w*.78,1,'#ffbe64',.84)
      poly(roof,[x-w*.5,y-6,x-w*.36,y-5.3,x-w*.23,y-7,x,y-9.2,x+w*.23,y-7,x+w*.36,y-5.3,x+w*.5,y-6,x+w*.42,y-4.3,x-w*.42,y-4.3])
      strip(x-w*.41,y-5.4,w*.82,.75,'#feef9d',.86)
      if(n===4){strip(x-w*.31,y-2,w*.62,1.3,'#db3a2a',.6);glow(x,y-6,9,'#94e999',.29)}
      bulb(x-w*.46,y-5.4,gold,1,.89)
      bulb(x+w*.46,y-5.4,gold,1,.89)
      glow(x,y-5,w*.54,'#ff9249',.16)
    }
    glow(x,base-n*eave,span*.33,'#87ffd4',.29)
  }
  pavilion(31,575,30,2,'#795626')
  pavilion(50,575,15,1,'#32745e')
  pavilion(96,576,16,1,'#42654a')
  pavilion(139,577,14,1,'#475345')
  pavilion(172,576,15,1,'#408867')
  pavilion(233,575,29,4,'#377651')
  pavilion(269,576,11,1,'#3e6343')
  pavilion(400,575,19,1,'#755435')
  pavilion(437,576,14,1,'#416852')
  pavilion(528,574,22,2,'#578564')
  for(const [x,w,y] of [[303,29,565],[331,38,561],[532,33,564],[555,29,567],[598,18,570]]){
    fill('#302c30',x,y,w,576-y)
    strip(x,y,w,1.1,x>500?'#b9ec93':ivory,.87)
    for(let i=0;i<w;i+=1.65)fill(choose(lamps),x+i,y+2,.85,573-y,between(.17,.65))
    glow(x+w/2,y+2,11,x>500?'#bbff93':gold,.21)
  }
  for(const x of [348,352,359,368,454,457,464,515,534,633]){
    bulb(x,between(569,575),blue,between(1.2,2.9),.98)
    glow(x,573,7,'#5097ff',.43)
  }
  for(const x of [107,192,201,308,541,685,773,921,1078,1155])bulb(x,between(568,576),'#72eebe',1.31,.91)

  fill('#121015',0,575,1280,13)
  for(const [start,end,y] of [[0,51,576],[82,132,577],[133,178,579],[192,319,579.3],[343,366,576],[515,588,577],[628,718,577],[796,866,577.3],[874,988,578]]){
    strip(start,y,end-start,.72,gold,.63)
    for(let i=start;i<end;i+=between(.85,2.55)) {
      let col=i<320?choose([gold,'#ffac72',ivory]):choose([blue,ivory,gold])
      bulb(i,y+between(-.76,.74),col,between(.51,1.45),between(.52,.98))
    }
  }
  for(let i=0;i<550;i++){
    let x=rnd()*1280,y=between(571.5,577.8)
    bulb(x,y,choose(lamps),between(.31,1.3),between(.28,.92))
  }
  // Mooring barges in front of the brighter quay.
  for(const [x,w,y] of [[23,89,587],[221,92,587.8],[437,84,587.8],[607,80,586.9],[764,75,586.9],[909,69,586.9],[1049,64,586],[1177,61,586],[1300,63,585]]){
    let l=x-w*.5,r=x+w*.5
    poly('#08070a',[l-1,y-5.5,l+4,y-4.6,r-4,y-4.5,r+1,y-5.4,r-1.4,y-1,l+3,y])
    fill('#0b090f',l+3,y-5,w-6,1)
    for(let j=0;j<19;j++) {
      let at=l+3+rnd()*(w-6)
      fill('#0c0a0e',at,y-5.8,between(.4,2.8),1.1)
    }
    for(let i=0;i<2;i++){
      let m=i?l+6:r-6
      fill('#09090c',m,y-7,.63,2.8)
      if(rnd()<.56)bulb(m,y-7,choose([gold,ivory,'#ee7351']),.67,.66)
    }
  }
  return view
}



;

// physics.js
"use strict";
// Coordinates are screen-space units in a 1280 × 720 virtual camera.
// Only initial conditions are created here. The GPU solves motion at scene time.
const PI=Math.PI, TAU=2*PI, sat=(x,a,b)=>Math.max(a,Math.min(b,x));
function randomStream(s){
 let state=s|0;
 return function(){state=(state+0x6d2b79f5)|0;let a=Math.imul(state^(state>>>15),1|state);
 a^=a+Math.imul(a^(a>>>7),61|a);return ((a^(a>>>14))>>>0)/4294967296}
}
const model={gravity:18,wind:2.5,drag:1,seed:20261001,smoke:1};
const groundTypes=new Set(['fan','arc','cross','silver','mine','comet','fountain','trunk']);
const names={cloud:'彩云',peony:'牡丹',chrys:'菊花',willow:'垂柳',brocade:'锦冠',palm:'棕榈',ring:'光环',double:'双层芯',strobe:'闪星',cluster:'千轮',tree:'幸福树',star:'蓝芯金棕榈',crossette:'十字分裂',bouquet:'花束',fan:'扇面',cross:'交叉扇',arc:'彩拱',mine:'地雷花',comet:'彗星',silver:'银柱',fountain:'喷泉',trunk:'树干',salix:'双芯金柳',drone:'无人机',glitter:'银闪'};
const colors=new Map();
function tint(hex){
 if(!colors.has(hex)){
  const h=parseInt(hex.slice(1),16);
  colors.set(hex,[h>>16,(h>>8)&255,h&255].map(n=>Math.pow(n/255,2.1)))
 }
 return colors.get(hex)
}
const dim=(c,s)=>c.map(x=>x*s);
const mixColor=(a,b,u)=>a.map((x,i)=>x+(b[i]-x)*u);
const GOLD=tint('#ffb377'),WHITE=tint('#fff6ef'),ICE=tint('#ceefff');
function travel(k,t){return -Math.expm1(-k*t)/k}
function makeParticles(e,settings){
 const {t,x,y,r,kind:k,seed}=e, {wind,gravity,drag}=settings;
 const a=[],rand=randomStream(seed^settings.seed),pm=s=>(2*rand()-1)*s;
 const C=tint(e.color),D=tint(e.inner||e.color),bright=e.power||1;
 // origin.xy, birth, lifetime | velocity.xyz, drag | colors, light history and combustion
 function emit(X,Y,dt,life,vx,vy,vz,d,c,tip,tail,w,intens,mode=0,gravityScale=1){
  a.push(X,Y,t+dt,life,vx,vy,vz,d,c[0],c[1],c[2],mode,tail,w,gravityScale,rand(),tip[0],tip[1],tip[2],intens*bright)
 }
 // Inverse ballistic launch in moving air. The fuse terminates exactly at the scored centre.
 if(e.flight){
  const L=e.flight,mu=.255*drag,u=travel(mu,L),X=e.pad,Y=578;
  const vx=(x-X-wind*(L-u))/u,vy=(y-Y-gravity/mu*(L-u))/u;
  const lum=e.lift??(rand()<.4?.64:.23);
  if(lum>0)emit(X,Y,-L,L,vx,vy,0,mu,e.liftColor?tint(e.liftColor):WHITE,GOLD,.63,1.05,lum,1)
 }
 const spin=rand()*TAU;
 // Each spherical layer has independent velocity scatter, ignition, colour and lifetime.
 function sphere({n,rad=r,d=1.5,L=2.65,trail=.08,col=C,tip=col,w=1,p=1,mode=0,scatter=.042,gravityFactor=1,up=-9,band=0,stagger=.045}){
  const tuned=e.fill!==undefined;
  if(tuned){
   n=Math.round(n*(.69+.67*e.fill));
   trail*=.91+e.fill*.73;
   scatter+=.026+.059*(1-e.fill);
   stagger+=.054*(1-e.fill);
   d*=.92+e.fill*.22;
   w*=1.08;
  }
  for(let j=0;j<n;j++){
   const z=band?pm(band):2*(j+.5)/n-1;
   let theta=spin+2.39996323*j+pm(.076);
   const q=d*(1+pm(.075))*drag,speed=rad*(1+pm(scatter))/travel(d,Math.min(mode===8?4.91:3.9,L*.9));
   const u=speed*Math.sqrt(1-z*z)*(tuned?1+.047*Math.sin(theta*4+spin)+.038*Math.cos(theta*7-spin):1);
   const life=L*(1+pm(mode===5?.15:tuned?.185:.12));
   const shade=e.t>137.72&&e.t<140.5&&j%6===0?D:rand()<.16?mixColor(col,tip,.45):col;
   emit(x,y,rand()*stagger,life,u*Math.cos(theta),u*Math.sin(theta)+up,speed*z,q,shade,tip,trail*(1+pm(tuned?.46:.23)),w*(1+pm(.19)),p*(1+pm(.39)),mode,gravityFactor)
  }
 }
 const L=e.life||sat(1.45+r*.013,1.55,3.8);
 const count=Math.round(32+1.85*r),big=k==='salix';
 const ctx={e,t,x,y,r,k,settings,rand,pm,C,D,emit,sphere,L,count,spin};
 if(e.crown){
  const n=Math.round(31+.51*r);
  for(let i=0;i<n;i++){
   const z=pm(.89),angle=spin+2.39996323*i+pm(.11),v=r*(1+pm(.093))/travel(.86,2.77),m=v*Math.sqrt(1-z*z);
   const vx=m*Math.cos(angle),vy=m*Math.sin(angle)-13;
   emit(x,y,rand()*.035,L+pm(.54),vx,vy,v*z,.86*drag,C,GOLD,.86+pm(.28),1,1.8,5,1.09);
   if(i%3===0)emit(x,y,rand()*.05,L*.87,vx+pm(2.4),vy+pm(2.4),v*z,.91*drag,WHITE,C,.72,.69,1.3,5,1.23)
  }
  sphere({n:163,d:1.55,rad:.57*r,L:2.52,trail:.106,col:D,p:2.45,w:1.25,up:-9,mode:6});
  return new Float32Array(a)
 }
 if(e.floret){
  // The secondary breaks originate on the parent flight, even when gravity and wind change.
  const n=14+Math.floor(rand()*7);
  for(let i=0;i<n;i++){
   const angle=spin+i*2.39996,u=r*Math.sqrt(rand()),mu=1.23*drag,at=.48+pm(.19),dt=travel(mu,at);
   const vx=Math.cos(angle)*u/travel(1.23,.57),vy=Math.sin(angle)*u/travel(1.23,.57)-15;
   emit(x,y,0,at,vx,vy,0,mu,C,D,.28,1.17,1.8);
   const xx=x+vx*dt+wind*(at-dt),yy=y+vy*dt+gravity/mu*(at-dt),phi=spin+i;
   const mult=.14*Math.exp(-mu*at);
   for(let j=0;j<20;j++){
    const theta=phi+TAU*j/20+pm(.09),speed=17+pm(9);
    emit(xx,yy,at+rand()*.082,1.15+pm(.37),vx*mult+speed*Math.cos(theta),vy*mult+speed*Math.sin(theta)-7,pm(11),1.2*drag,j%3?C:D,WHITE,.146,1.2,2.21,2)
   }
  }
  return new Float32Array(a)
 }
 const handled=t<292.18 ? typeof openingParticles==='function'&&openingParticles(ctx)
             : t<732.54 ? typeof middleParticles==='function'&&middleParticles(ctx)
             : typeof endingParticles==='function'&&endingParticles(ctx);
 if(handled)return new Float32Array(a);
 if(e.ground){
  const arc=k==='arc',cross=k==='cross',trunk=k==='trunk',jet=k==='fountain',silver=k==='silver',mine=k==='mine',comet=k==='comet';
  const nominal=arc?25:cross?14:mine?128:silver?9:jet?110:trunk?38:comet?5:19;
  const n=e.jet?Math.max(4,Math.round(nominal*(.81+.29*e.jet))):nominal;
  const life=trunk?1.88:mine?1.19:jet?.98:arc?1.69:1.76;
  for(let i=0;i<n;i++){
   const f=i/(n-1),angle=arc?(f-.5)*2.65:cross?(i%2?-1:1)*(.28+.52*f):jet?pm(.24):trunk?pm(.47):silver?(f-.5)*.49:comet?(f-.5)*.86:mine?pm(1.05):(f-.5)*1.85;
   const theta=angle+(e.lean||0)+pm(.014);
   const v=r*(mine||jet?(.34+.68*rand()):1+pm(.085)),mu=(jet?1.28:.97)*drag;
   const L=life*(1+pm(.12))*(e.jet?.86+.071*e.jet:1),s=travel(mu,L*.9);
   const lag=(jet?rand()*1.34:trunk?rand()*.83:(arc?.31:cross?.19:.06)*f)+rand()*.038;
   const vx=(v*Math.sin(theta)-wind*(.9*L-s))/s,vy=(-v*Math.cos(theta)-gravity/mu*(.9*L-s))/s;
   const h=x+pm(trunk?11:silver?18:e.jet?3.5:7);
   const col=rand()<.12?mixColor(C,WHITE,.38):C;
   emit(h,577+pm(2),lag,L,vx,vy,pm(7),mu,col,arc?C:mixColor(C,GOLD,.18),arc?.18:mine?.24:jet?.31:silver?.88:1.15,
     (mine?.77:jet?.8:trunk?1.12:1.36)*(e.jet?1.19:1),jet||mine?.86:1.8,arc?9:4);
   if(e.jet&&e.jet>1.22&&i%2===0){
    const tail=mixColor(WHITE,C,.62);
    emit(h,578,lag+.02,.47+rand()*.21,vx*.83,vy*.92,0,mu,tail,C,.51,1.56,2.4,4);
   }
   if(!jet&&!mine&&!arc)for(let j=0;j<(trunk?3:2);j++)
    emit(h,578,lag+rand()*.077,L*(.66+.3*rand()),vx+pm(5),vy+pm(8),0,mu,col,GOLD,.82,.67,.8,0);
  }
  return new Float32Array(a)
 }
 if(k==='cloud'){
  // Lifted fragments curl away in a narrow cone, then the individual stars separate.
  for(let b=0;b<3;b++){
   const angle=spin+2.36*b+pm(.51),delay=b*.225,launch=r*(2.08+rand()*1.28);
   const X=x+pm(r*.68),Y=y+pm(r*.87);
   for(let j=0;j<68;j++){
    const th=angle+pm(e.t>735?.39:.77),m=launch*(1+pm(.44))*(t>735?1.36:1);
    emit(X,Y,delay+rand()*.062,1.28+pm(.38),Math.cos(th)*m,Math.sin(th)*m-17,pm(20),1.48*drag,
    j%11===0?WHITE:C,D,.205,.78,e.t>735?2.26:1.73,7,e.t>735?3.1:1.83)
   }
  }
 }else if(big||k==='willow'||k==='brocade'){
  const long=k!=='brocade';
  sphere({n:Math.round(count*(big?.89:.96)),d:big?.475:long?.87:1.13,L:big?9.12:long?4.95:e.t>=119.6&&e.t<122.94?2.54:3.72,trail:big?3.39:long?1.74:1.16,
   w:big?.91:1.03,p:big?1.33:1.24,col:C,tip:mixColor(C,GOLD,big?.24:.42),up:big?-23:-11,mode:big?8:5,gravityFactor:big?.647:1,scatter:big?.03:.096});
  if(big||e.inner)sphere({n:Math.round(count*(big?.86:.40)),rad:r*(big?.477:.43),col:D,d:1.11,L:big?4.43:2.4,w:big?1.22:1.04,trail:.135,p:big?3.27:1.69,up:-28,mode:big?6:0})
 }else if(k==='chrys'&&t>=996.65){
  // Pink pistils and unevenly grouped gold streaks in the last two rows.
  const blades=61;
  for(let i=0;i<blades;i++){
   const v=r*(1+pm(.22))/travel(.90,L*.85),phi=i*TAU/blades+spin+pm(.11);
   for(let b=0;b<3;b++){
    const theta=phi+pm(.025),m=v*(1+pm(.059));
    emit(x,y,rand()*.07,L+pm(.4),m*Math.cos(theta),m*Math.sin(theta)-14,pm(.25*v),.90*drag,C,GOLD,1.29,b?.75:1.03,b?1.14:1.97,5,1.71)
   }
  }
  sphere({n:94,rad:r*.43,d:1.56,L:L*.84,trail:.23,col:D,w:1.41,p:3.6,mode:2,scatter:.25});
 }else if(k==='peony'||k==='double'||k==='chrys'||k==='strobe'||k==='glitter'){
  const chrys=k==='chrys',flash=k==='glitter'||k==='strobe',dual=k==='double';
  sphere({n:Math.round(count*(flash?1.45:dual?1.1:1.25)),d:chrys?.95:1.41,L,trail:chrys?1.02:flash?.16:dual?.22:.14,
   w:flash?1.22:chrys?1.04:1.25,p:chrys?1.64:flash?2.45:2.35,mode:t>901&&t<901.4?10:flash?2:0,
   tip:t>=705&&t<717?tint('#62ffb0'):t>901&&t<902?GOLD:chrys?mixColor(C,GOLD,.22):C,scatter:flash?.21:chrys?.075:.044,up:-.5*gravity*L/2});
  if(dual&&t>=122.95&&t<133.37){
   for(let j=0;j<20;j++){
    const u=j*TAU/20+spin+pm(.067),vel=r*(1+pm(.08))/travel(1.05,1.79);
    for(let b=0;b<3;b++)
     emit(x,y,rand()*.035,2.25+pm(.35),vel*Math.cos(u)+pm(4),vel*Math.sin(u)+pm(4)-11,pm(11),1.05*drag,D,WHITE,1.36,1.02,2.32)
   }
  }else if(dual||e.inner&&chrys)sphere({n:Math.round(count*.47),rad:r*(dual?.58:.40),d:1.55,L:L*.96,trail:chrys?.28:.06,col:D,w:1.13,p:1.82,mode:flash?2:0})
 }else if(k==='star'){
  sphere({n:98,rad:r*.58,d:1.27,L:2.63,trail:.096,col:C,w:1.23,p:2.1,mode:2,up:-10,scatter:.133});
  const petals=8+Math.round(rand()*2);
  for(let i=0;i<petals;i++){
   const phi=spin+i*TAU/petals+pm(.13),m=r*(1+pm(.17))/travel(.92,L);
   for(let j=0;j<12;j++){
    const v=m*(1+pm(.084)),theta=phi+pm(.052);
    emit(x,y,rand()*.11,L+pm(.57),v*Math.cos(theta),v*Math.sin(theta)-15,pm(.21*v),.92*drag,D,GOLD,1.04,j?.78:1.35,j?.91:1.97,5)
   }
  }
 }else if(k==='ring'&&t>=798.68&&t<801.4){
   const count=21+Math.floor(rand()*7);
   for(let j=0;j<count;j++){
    const a=TAU*j/count+spin+pm(.13),m=r*(1+pm(.16))/travel(1.48,1);
    emit(x,y,rand()*.04,L+pm(.18),m*Math.cos(a),m*Math.sin(a)-10,pm(11),1.48*drag,j%3?C:ICE,GOLD,.15,1.77,3.54,2);
   }
   sphere({n:24,rad:r*.56,d:1.4,L:1.4,col:D,trail:.17,w:1.44,p:2.35});
 }else if(k==='ring'){
  const angle=spin,tilt=e.t<98?.145+.4*rand():.21+.75*rand();
  const N=Math.floor(count*.53);
  for(let j=0;j<N;j++){
   const f=j/N,dx=Math.cos(f*TAU),dy=Math.sin(f*TAU)*tilt;
   const m=r*(1+pm(.059))/travel(1.42,L*.83);
   emit(x,y,rand()*.03,L+pm(.2),m*(dx*Math.cos(angle)-dy*Math.sin(angle)),m*(dy*Math.cos(angle)+dx*Math.sin(angle))-13,
    0,1.42*drag,C,C,.42,1.17,2.18)
  }
  if(e.inner){
   if(t>314.7&&t<324.4)sphere({n:63,rad:r*.5,col:D,d:1.4,L:1.78,p:2.47,mode:2});
   const b=13+Math.floor(rand()*7);
   for(let i=0;i<b;i++){
    const th=TAU*i/b+spin, v=r*(.55+rand()*.54)*1.48;
    emit(x,y,rand()*.03,L*.84,Math.sin(th)*v,Math.cos(th)*v*tilt-13,pm(.4*v),1.41*drag,D,C,.76,1.32,2.32)
   }
  }
 }else if(k==='palm'||k==='bouquet'){
  let n=k==='palm'?9:15;
  for(let b=0;b<n;b++){
   let phi=k==='palm'?b*TAU/n+spin+pm(.09):-PI/2+((b+.5)/n-.5)*2.6;
   let speed=r*(1+pm(.11))/travel(1.08,L);
   for(let j=0;j<10;j++){
    const m=speed*(1+pm(.064)),theta=phi+pm(.038);
    emit(x,y,rand()*.105,L+pm(.29),m*Math.cos(theta),m*Math.sin(theta)-13,pm(.1*m),1.08*drag,C,D,1.07,j?.84:1.5,j?.8:2.5,5)
   }
  }
  sphere({n:56,rad:r*.31,col:D,d:1.4,L:1.71,p:1.65,mode:2});
 }else{
  // Burstlets: a parent moves first. Children inherit its split position and part of its velocity.
  const cross=k==='crossette',tree=k==='tree',n=cross?35:tree?31:Math.round(9+r*.079);
  for(let i=0;i<n;i++){
   const theta=spin+i*2.39996, f=Math.sqrt((i+.5)/n),mu=1.12*drag;
   const at=cross?.73+pm(.11):tree?.69+pm(.46):.72+pm(.23);
   const m=r*(cross?.72:tree?.98:.82)*f/travel(1.12,at),vx=m*Math.cos(theta),vy=m*Math.sin(theta)*(tree?.76:1)-10;
   const u=travel(mu,at),X=x+vx*u+wind*(at-u),Y=y+vy*u+gravity/mu*(at-u);
   const col=rand()<(tree?.15:.32)?D:C;
   emit(x,y,0,at,vx,vy,0,mu,col,col,cross?.36:.2,.97,cross?2:.39);
   const n2=cross?4:tree?64:39, phase=rand()*TAU;
   for(let j=0;j<n2;j++){
    const phi=phase+j*(cross?PI/2:2.4),h=r*(.25+pm(.07))*(cross?1:Math.sqrt(rand()));
    const V=h/travel(1.48,1.23),mom=(cross?.42:.13)*Math.exp(-mu*at);
    emit(X,Y,at+rand()*.038,cross?1.35:tree?1.98+pm(.7):1.57+pm(.46),
     vx*mom+Math.cos(phi)*V,vy*mom+Math.sin(phi)*V-5,pm(.2*V),1.48*drag,col,col,cross?.55:.14,cross?1.19:.94,cross?2.1:tree&&col===D?3.5:1.45,cross?0:2)
   }
  }
 }
 return new Float32Array(a)
}


;

// glsl.js
"use strict";
const common=`#version 300 es
precision highp float;
precision highp int;
uniform float time;
uniform vec2 air;
const vec2 res=vec2(1280,720);
vec2 clip(vec2 p){return (p/res-.5)*vec2(2,-2);}
float hash(float n){return fract(sin(mod(n,941.77)*78.233)*43758.5453);}
`;
const starVS=common+`
layout(location=0) in vec4 origin;
layout(location=1) in vec4 velocity;
layout(location=2) in vec4 rgb;
layout(location=3) in vec4 shape;
layout(location=4) in vec4 tip;
uniform int pass, samples;
uniform float scale;
out vec3 flux;
out float across;
out float seed;
// dv/dt = g - k(v - wind), positive y is down. Project each shell about its own axis.
vec2 path(float t){
 float k=velocity.w, f=(1.-exp(-k*t))/k;
 vec2 drift=vec2(air.x,air.y*shape.z/k);
 vec2 p=velocity.xy*f+drift*(t-f);
 p*=1050./(1050.-velocity.z*f);
 float phase=shape.w*251.;
 if(rgb.a==1.)p.x+=sin(phase+t*10.)*sin(t*3.14159/origin.w)*1.25;
 else p+=vec2(sin(t*4.2+phase),cos(t*3.36+phase))*min(1.,t)*.48+
   vec2(sin(phase),.24*cos(phase))*t*t*.20;
 return origin.xy+p;
}
void main(){
 float age=time-origin.z,life=origin.w,len=shape.x,w=shape.y,mode=rgb.w;
 gl_Position=vec4(-4.,-4.,0.,1.);gl_PointSize=1.;flux=vec3(0);across=0.;seed=shape.w;
 if(age<0. || age>life+len+.45)return;
 int i=gl_VertexID;
 float at=min(life,age);
 if(pass==0){
   if(age>life+len)return;
   across=float(i%2)*2.-1.;
   at=mix(at,max(0.,age-len),float(i/2)/float(samples-1));
 }else if(i>0){
   if(len<.15)return;
   float gap=(len+.4)/float(samples-1);
   float birth=floor(age/gap+shape.w)-float(i-1);
   at=(birth-shape.w)*gap;
   if(at<0.||at>life)return;
   seed=hash(birth+149.6*shape.w);
 }else if(age>life)return;
 float lag=age-at,f=at/life;
 vec2 p=path(at);
 vec3 c=mix(rgb.rgb,tip.rgb,mode==10.?smoothstep(.17,.48,f):smoothstep(.35,.76,f));
 float burn=1.-smoothstep(.66,1.,f);
 float pulse=.80+.20*sin(at*24.+shape.w*310.);
 if(mode==2.) pulse=.054+3.46*pow(max(0.,cos(at*19.+seed*129.+1.9*sin(at*7.+seed*41.))),4.);
 if(mode==6.) pulse=.38+1.6*pow(max(0.,cos(at*13.+seed*126.)),2.);
 if(mode==8.)pulse*=.62+.23*smoothstep(.35,.68,f);
 if(mode==7.)pulse=.45+1.25*pow(max(0.,cos(at*21.+seed*33.)),2.);
 if(mode==9.)pulse=1.86;
 if(mode==1.)burn=1.-smoothstep(.7,1.,f);
 if(mode==5.) burn*=1.-.4*smoothstep(.14,.66,f);
 float energy=burn*tip.w*pulse;
 if(pass==0){
  vec2 v=path(at+.008)-p;
  vec2 right=vec2(-v.y,v.x)/max(.0001,length(v));
  float width=max(.94/scale,w*1.1);
  p+=right*across*width;
  float q=max(0.,1.-lag/len);
  energy*=pow(q,mode==5.?1.48:mode==8.?1.32:1.04)*(mode==1.?1.:mode==5.?.64:mode==8.?.86:.58)*min(1.,w*scale);
  energy*=mix(.12,1.,smoothstep(0.,10.,length(v)*len/.008));
  c*=exp(-vec3(.39,.8,1.36)*lag*(mode==8.?.19:.87));
 }else{
  if(i==0){
   w*=mode==1.?1.54:mode==4.?1.62:1.03;
   energy*=mode==5.?1.11:mode==8.?1.28:mode==4.?4.7:mode==9.?3.7:2.08;
   if(mode==1.||mode==4.)c=mix(c,vec3(1.,.82,.64),.25);
  }else{
   // Embers become separate, less massive particles at their emission time.
   float u=(1.-exp(-3.2*lag))/3.2;
   vec2 dv=(path(at+.008)-p)*25.;
   p+=(dv+vec2(seed-.5,hash(21.*seed)-.5)*12.)*u+
      vec2(air.x,air.y/3.2)*(lag-u);
   float q=max(0.,1.-lag/(len+.4));
   w*=.41+.53*seed;
   energy*=q*q*(.21+1.8*seed*seed+1.7*pow(max(0.,sin(age*27.+seed*151.)),6.));
   c*=exp(-vec3(.34,.85,1.64)*lag);
  }
  gl_PointSize=clamp(w*scale*3.5,2.4,18.);
  energy*=min(1.,w*scale*1.24);
 }
 gl_Position=vec4(clip(p),0.,1.);
 flux=c*energy*(1.-smoothstep(571.,585.,p.y));
}`;
const starFS=common+`
in vec3 flux;in float across,seed;
uniform int pass;
out vec4 outColor;
void main(){
 float val;
 if(pass==0){
  float dust=fract(52.982*fract(dot(floor(gl_FragCoord.xy)+seed*31.,vec2(.06711056,.00583715))));
  val=exp2(-5.3*across*across)*(.34+1.35*dust);
 }else{
  vec2 p=gl_PointCoord*2.-1.;
  float r=dot(p,p);val=exp2(-9.8*r)+.11*exp2(-3.3*r);
 }
 outColor=vec4(flux*val,1.);
}`;
const mistVS=common+`
layout(location=0) in vec4 pos;
layout(location=1) in vec4 light;
out vec2 q;
out vec4 energy;
out float phase;
void main(){
 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;
 gl_Position=vec4(clip(pos.xy+q*pos.z),0.,1.);
 phase=pos.w;energy=light;
}`;
const mistFS=common+`
in vec2 q;in vec4 energy;in float phase;
uniform sampler2D noiseMap;
out vec4 outColor;
void main(){
 float d=dot(q,q);
 if(d>=1.)discard;
 if(energy.a<0.){
  outColor=vec4(energy.rgb*(exp(-d*378.)*2.88+exp(-d*35.)*.32+exp(-d*6.)*.047),0.);
 }else{
  vec3 n=texture(noiseMap,q*.156+vec2(phase,phase*.411)).rgb-.5;
  float w=smoothstep(-.31,.45,dot(n,vec3(2.2,1.3,.51)));
  float a=pow(1.-d,2.4);
  outColor=vec4(energy.rgb*a*(.35+w),energy.a*a*(.12+w));
 }
}`;
const fullscreenVS=common+`
out vec2 uv;
void main(){
 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(uv*2.-1.,0.,1.);
}`;
const blurFS=common+`
in vec2 uv;
uniform sampler2D image;
out vec4 outColor;
void main(){
 vec2 d=1./vec2(textureSize(image,0));
 vec3 c=texture(image,uv).rgb*.25;
 c+=.125*(texture(image,uv+vec2(d.x,0)).rgb+texture(image,uv-vec2(d.x,0)).rgb
 +texture(image,uv+vec2(0,d.y)).rgb+texture(image,uv-vec2(0,d.y)).rgb);
 c+=.0625*(texture(image,uv+d).rgb+texture(image,uv-d).rgb+
 texture(image,uv+vec2(d.x,-d.y)).rgb+texture(image,uv+vec2(-d.x,d.y)).rgb);
 outColor=vec4(c,1.);
}`;
const finalFS=common+`
in vec2 uv;
uniform sampler2D core,b1,b2,b3,b4,b5,b6,fog,bank,noiseMap;
uniform int layer;
uniform float mist;
uniform vec3 skyglow,reflection[64];
out vec4 outColor;
const float edge=132./720.;
float grain(vec2 q){
 return fract(52.982*fract(dot(q,vec2(.06711056,.00583715))));
}
vec3 sky(vec2 p){
 vec3 micro=texture(core,p).rgb;
 vec3 hot=micro*1.38+texture(b1,p).rgb*.46+texture(b2,p).rgb*.32+texture(b3,p).rgb*.19;
 vec3 halo=texture(b4,p).rgb*.27+texture(b5,p).rgb*.35+texture(b6,p).rgb*.42;
 vec4 f=texture(fog,p);
 float mask=1.-exp(-f.a*.87*mist);
 vec3 n=texture(noiseMap,p*vec2(.79,.71)-vec2(time*.00125,0)).rgb;
 vec3 eddies=texture(noiseMap,vec2(p.x*1.78,p.y)*.86-vec2(time*air.x*.00088,time*.0035)).rgb;
 float billow=clamp(dot(eddies-.5,vec3(2.14,1.3,.61))+.61,.03,1.49);
 vec3 atmosphere=vec3(.037,.029,.035)+vec3(.052,.048,.052)*exp(-4.*dot(p-vec2(.4,.61),p-vec2(.4,.61)));
 atmosphere+=vec3(.020,.022,.024)*(n.r-.43)*2.;
 vec3 smoke=f.rgb*(.56+.61*billow)+mask*(vec3(.009,.010,.013)+halo*3.)*billow;
 if(layer==1)return hot;
 if(layer==2){hot=vec3(0);halo*=.31;}
 vec4 city=textureLod(bank,vec2(p.x,1.-p.y),.32);
 vec3 color=mix(atmosphere,city.rgb*city.rgb*.82+city.rgb*.56,city.a);
 color*=1.-mask*.22;
 color+=hot*(1.-mask*.21)+halo*.65+smoke*mist*.72*(1.-city.a*.35)+skyglow*mist*(1.45-1.17*p.y+.14*billow)*(1.-city.a*.69);
 return color;
}
vec3 river(vec2 p){
 float z=1.-p.y/edge;
 float persp=1./(.82+z);
 vec2 q=vec2(p.x*2.08,persp*1.99);
 vec3 a=texture(noiseMap,q+vec2(-.008,.043)*time).rgb-.5;
 vec3 b=texture(noiseMap,q*vec2(.537,.84)+vec2(.016,-.071)*time).rgb-.5;
 float w=a.x*.56+a.y*.7+a.z*.56+b.y*.86+b.z*.42+b.x*.32;
 float dx=(a.x*.012+b.y*.044+a.z*.029)*(.52+z*2.1);
 float u=p.x+dx;
 vec3 color=vec3(0);
 // Sample the illuminated smoke column and broad highlights along a perturbed reflection ray.
 for(int i=0;i<5;i++){
  float h=(float(i)+.35)/5.;
  vec2 re=vec2(u+(.012+.036*z)*sin(h*42.+b.z*5.),edge+.62*h+w*.054);
  color+=(texture(b5,re).rgb*.078+texture(b6,re).rgb*.085+texture(b4,re).rgb*.044+texture(fog,re).rgb*.23*mist)*(1.26-h);
 }
 vec3 lamp=textureLod(bank,vec2(p.x+dx*.44,1.-edge-abs(.056*w+.05*z)),2.2+z*1.5).rgb;
 float cut=clamp(.78+w*1.87+b.z,.02,2.);
 color+=lamp*lamp*.47*exp(-z*5.);
 float j=clamp(64.*(u+dx*.84+.012*w*z)-.5,0.,62.999);
 vec3 beam=mix(reflection[int(j)],reflection[int(j)+1],fract(j));
 color+=beam*(.25+.94*cut)*(.97+.71*z);
 color+=skyglow*mist*.29+vec3(.012,.010,.015)+vec3(.009,.007,.01)*cut;
 return color*mix(.19,1.17,cut)*exp(-z*1.02);
}
void main(){
 vec3 x=uv.y<edge?(layer==1?vec3(0.):river(uv)):sky(uv);
 x=max(vec3(0.),x*(1.-.59*dot(uv-.5,uv-.5)));
 vec3 c=x/(x+.79);
 float hot=max(x.r,max(x.g,x.b));
 c=mix(c,vec3(1.),smoothstep(2.6,14.,hot)*.57);
 c=pow(c,vec3(.745));
 float peak=max(c.r,max(c.g,c.b));
 float lift=.39*smoothstep(.055,.30,peak)*(1.-smoothstep(.32,.96,peak));
 c*=1.+lift;
 outColor=vec4(c+(grain(gl_FragCoord.xy)-.5)*.006,1.);
}`;


;

// drones.js
"use strict";
// A partial view of three blossom formations drifting out of the upper frame.
const droneVS=common+`
uniform float scale;
out vec3 rgb;
void main(){
 float id=float(gl_VertexID);
 float cluster=floor(id/550.);
 float n=mod(id,550.);
 float v=hash(id*.14),w=hash(id*.21);
 float phase=n*2.399963;
 float r=mod(n,96.)/96.;
 float a=phase+.2*cluster;
 float petal=cos(a*5.+cluster);
 float radius=(12.+floor(n/96.)*12.)*(1.+.133*petal);
 vec2 p=vec2(585.+cluster*229.,48.-59.*mod(cluster,2.))+radius*vec2(cos(a),sin(a));
 if(n>=448.) p=vec2(612.+cluster*218.+54.*cos(a)*r,128.+w*89.-32.*cluster);
 float delta=time-961.;
 p.x+=sin(id+delta)*.95+20.*smoothstep(18.,36.,delta);
 p.y+=cos(phase+delta)*1.25;
 float s=smoothstep(38.+cluster*1.,43.+cluster*1.,delta);
 p+=s*vec2((v-.22)*111.+cluster*14.,-79.+(w-.5)*53.);
 p.y-=smoothstep(43.,68.,delta)*172.;
 p.x+=s*s*delta*1.22;
 vec3 c=mix(vec3(.24,.17,1.),vec3(.76,.04,.65),w*w);
 if(n<15.)c=vec3(.28,1.,.61);
 rgb=mix(c,vec3(.23,.36,1.),s)*(1.37+v*1.94)*smoothstep(0.,2.,delta)*(1.-smoothstep(52.,65.,delta));
 gl_Position=vec4(clip(p),0.,1.);gl_PointSize=3.64*scale;
}`;
const droneFS=common+`
in vec3 rgb;out vec4 outColor;
void main(){vec2 p=gl_PointCoord*2.-1.;outColor=vec4(rgb*exp(-5.*dot(p,p)),1.);}
`;


;

// engine.js
"use strict";
class RiverSim{
 constructor(canvas){
  const g=this.gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true,depth:false,stencil:false,powerPreference:'default'});
  if(!g)throw Error('需要启用 WebGL 2');
  const program=(v,f)=>{
   const id=g.createProgram();
   for(const [type,source] of [[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){
    const sh=g.createShader(type);
    g.shaderSource(sh,source);g.compileShader(sh);
    if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh));
    g.attachShader(id,sh);g.deleteShader(sh)
   }
   g.linkProgram(id);
   if(!g.getProgramParameter(id,g.LINK_STATUS))throw Error(g.getProgramInfoLog(id));
   const u={id};
   for(let i=0;i<g.getProgramParameter(id,g.ACTIVE_UNIFORMS);i++){
    let n=g.getActiveUniform(id,i).name;u[n]=g.getUniformLocation(id,n)
   }
   return u
  };
  this.star=program(starVS,starFS);this.fog=program(mistVS,mistFS);
  this.blur=program(fullscreenVS,blurFS);this.final=program(fullscreenVS,finalFS);
  this.drone=program(droneVS,droneFS);
  this.empty=g.createVertexArray();
  this.fast=mobile;
  const hdr=!!g.getExtension('EXT_color_buffer_float');
  const texture=(wrap=false)=>{
   const tex=g.createTexture();g.bindTexture(g.TEXTURE_2D,tex);
   g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);
   g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);
   for(const dir of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,dir,wrap?g.REPEAT:g.CLAMP_TO_EDGE);
   return tex
  };
  this.noise=texture(true);
  g.texImage2D(g.TEXTURE_2D,0,g.RGBA,mobile?256:512,mobile?256:512,0,g.RGBA,g.UNSIGNED_BYTE,turbulence(mobile?256:512));
  g.generateMipmap(g.TEXTURE_2D);
  this.city=[false,true].map(festival=>{
    const bank=makeBank(festival),tex=texture();g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,bank);bank.width=bank.height=1;
    g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);return tex
  });
  this.resize=()=>{
  if(this.buffers)for(const b of this.buffers){g.deleteTexture(b.tex);g.deleteFramebuffer(b.fbo)}
  canvas.width=widths[tier];canvas.height=widths[tier]*9/16;
  const w=canvas.width,h=canvas.height;
  this.screen={w,h,fbo:null};this.scale=w/1280;
  this.buffers=[1,2,4,8,16,32,64,3].map(d=>{
   const tex=texture(),fbo=g.createFramebuffer(),W=Math.ceil(w/d),H=Math.ceil(h/d);
   g.texImage2D(g.TEXTURE_2D,0,hdr?g.RGBA16F:g.RGBA8,W,H,0,g.RGBA,hdr?g.HALF_FLOAT:g.UNSIGNED_BYTE,null);
   g.bindFramebuffer(g.FRAMEBUFFER,fbo);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,tex,0);
   if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('不能创建光照缓冲');
   return {tex,fbo,w:W,h:H}
  });
  };this.resize();
  function instances(n){
   const vao=g.createVertexArray(),vbo=g.createBuffer();
   g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,vbo);
   for(let i=0;i<n;i++){
    g.enableVertexAttribArray(i);g.vertexAttribPointer(i,4,g.FLOAT,false,n*16,i*16);g.vertexAttribDivisor(i,1)
   }
   return {vao,vbo}
  }
  this.plumes=instances(2);
  this.sparks=instances(5);this.store=new Map();
  this.mistData=new Float32Array(8192*8);
  g.bindVertexArray(this.empty);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);
  g.clearColor(0,0,0,0)
 }
 invalidate(){this.store.clear();this.window=null}
 // Keep initial conditions only around the current time. No simulation frames are cached.
 prepare(t,score){
  const slot=Math.floor(t*2)/2;
  if(this.window===slot&&this.score===score)return;
  this.score=score;this.window=slot;
  this.near=score.filter(e=>e.t>=slot-18&&e.t<=slot+5.5);
  const active=score.filter(e=>e.t<=slot+.5+e.flight&&e.t+e.duration>=slot);
  const blocks=new Map();let total=0;
  for(const e of active){
   const stars=this.store.get(e)||makeParticles(e,model);blocks.set(e,stars);total+=stars.length;
  }
  this.store=blocks;
  if(!this.staging||this.staging.length<total)this.staging=new Float32Array(Math.max(20000,Math.floor(total*1.52)));
  let start=0;
  for(const data of blocks.values()){this.staging.set(data,start);start+=data.length}
  this.count=total/20;
  const g=this.gl;
  if(total){g.bindBuffer(g.ARRAY_BUFFER,this.sparks.vbo);g.bufferData(g.ARRAY_BUFFER,this.staging.subarray(0,total),g.DYNAMIC_DRAW)}
 }
 smoke(t,score){
  let j=0;const data=this.mistData;const surround=[0,0,0];
  const reflected=this.reflected||(this.reflected=new Float32Array(64*3));
  reflected.fill(0);
  function add(x,y,r,phase,c,p,d){
   if(j+8>data.length)return;
   data[j++]=x;data[j++]=y;data[j++]=r;data[j++]=phase;
   data[j++]=c[0]*p;data[j++]=c[1]*p;data[j++]=c[2]*p;data[j++]=d
  }
  for(const e of score){
   const age=t-e.t;if(age>18)continue;if(age < -5)break;
   const key=(e.seed%1513)*.001,r=e.r,x=e.x,y=e.ground?565:e.y;
   const l=age+e.flight;
   if(e.flight&&l>0&&l<6){
    add(e.pad+model.wind*l,575-l*4,24+l*8,key,GOLD,.025*Math.exp(-l*1.3),.28*Math.exp(-l*.49));
   }
   if(age<0)continue;
   const c=tint(e.color),g=e.ground,tree=e.kind==='tree',arc=e.kind==='arc',cloud=e.kind==='cloud';
   const power=(e.power||1)*(arc?1.25:g?.45:tree?1.51:e.kind==='salix'?.51:e.kind==='glitter'?1.25:1);
   const flash=Math.exp(-age*(g?7:13));
   if(age<.75)add(x,y,(1+age*2.7)*r,0,mixColor(c,WHITE,.35),flash*3.48*power,-1);
   const range=r*(.62+1.48*(1-Math.exp(-age*1.46)))+age*9;
   const k=1-Math.exp(-age*4.1);
   const smoke=.42*Math.exp(-age*.145)*sat((18-age)*.33,0,1)*(g?.61:1);
   const light=power*(.35*flash+(cloud?.041:arc?.45:g?.25:tree?.31:.21)*k*Math.exp(-age*(tree?.68:.91)));
   const amp=power*k*Math.exp(-age*.81);
   // Radiant energy integrated over the lower cloud deck, for broad skyglow.
   const lamp=e.wash?tint(e.wash):cloud?(e.t>731?tint('#125aff'):e.t<34?tint('#ffd1c2'):ICE):e.kind==='salix'?ICE:c;
   const purity=1-Math.min(...lamp)/Math.max(.001,...lamp);
   const area=e.haze??(cloud?(e.t>731?.0047:.006):arc?.0068:g?.0023:tree?.0061:e.kind==='salix'?.011:.0043*r/100);
   const intensity=area*power*(.45*flash+Math.exp(-(cloud?1.13:.77)*age))*(t>=920&&t<950?.72:1)*(1+purity*1.38);
   for(let a=0;a<3;a++)surround[a]+=intensity*lamp[a];
   // Integrate fresh light arriving at the river across the virtual camera.
   if(age<7){
     const glow=g?.25:cloud?.118:tree?.81:e.kind==='salix'?.42:e.t>=996.65?.73:.134;
     const span=g?20+r*.25:cloud?68:27+r*.63;
     const brightness=glow*power*(t>917&&t<947?.40:t>54&&t<70?1.47:t>735&&t<751?1.8:1)*(.52*flash+k*Math.exp(-age*(g?1.32:cloud?1.9:e.kind==='salix'?.46:.81)));
     const center=x+age*model.wind;
     const reflection=e.inner&&e.kind==='salix'?mixColor(c,tint(e.inner),.69):e.inner&&e.t>=996.65?mixColor(c,tint(e.inner),.8):lamp;
     for(let i=Math.max(0,Math.floor((center-span*2)/20));i<Math.min(64,(center+span*2)/20);i++){
       const dx=(10+i*20-center)/span;
       const energy=brightness*Math.exp(-1.6*dx*dx);
       for(let ch=0;ch<3;ch++)reflected[i*3+ch]+=energy*reflection[ch];
     }
   }
   if(arc)add(x,575,r*1.38,key+age*.04,c,amp*1.46,.22);
   if(e.kind==='salix')add(x,y,r*3.4,key,ICE,amp*.26,.08);
   if(cloud&&e.t>731)add(x,y,155,key,tint('#0563ff'),amp*.061,.08);
   if(cloud&&e.t<75)add(x,y,222,key,e.t<34?tint('#ffcec7'):ICE,amp*.064,.19);
   if((!g||arc||e.kind==='silver')&&age<6){
     const shade=cloud?(e.t>731?tint('#155fff'):e.t<34?tint('#ffccbe'):ICE):c;
     const strength=(cloud?.009:arc?.043:g?.032:e.kind==='salix'?.02:r>100?.036:.014);
     add(x,y-75,cloud?345:g?512:385,key+.12,shade,amp*strength,.019)
   }
   const X=x+age*model.wind*1.66,Y=y-age*3.35-(g?Math.min(r*.5,age*35):0);
   add(X,Y,range,key+age*.003,c,light,smoke);
   if(!g){
    add(X+Math.cos(key*31)*r*.58,Y+Math.sin(key*39)*r*.48,range*.62,key+.36+age*.006,c,light*.51,smoke*.56);
    if(r>75)add(X,Y,range*2.5,key+age*.001,c,light*.24,smoke*.16)
   }
  }
  this.skyglow=surround.map(x=>Math.min(.22,x));
  return j/8
 }
 draw(t,score,mode=0,drones=true){
  this.prepare(t,score);
  const g=this.gl,buf=this.buffers;
  const target=p=>{g.bindFramebuffer(g.FRAMEBUFFER,p.fbo);g.viewport(0,0,p.w,p.h)};
  const use=p=>{
    g.useProgram(p.id);if(p.time)g.uniform1f(p.time,t);if(p.air)g.uniform2f(p.air,model.wind,model.gravity);
    if(p.scale)g.uniform1f(p.scale,this.scale)
  };
  const bind=(loc,texture,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,texture);g.uniform1i(loc,i)};
  target(buf[0]);g.clear(g.COLOR_BUFFER_BIT);g.enable(g.BLEND);
  if(this.count){
   const p=this.star;use(p);g.bindVertexArray(this.sparks.vao);
   const segments=tier===0?5:this.fast?9:15,sparks=tier===0?6:this.fast?11:21;
   g.uniform1i(p.pass,0);g.uniform1i(p.samples,segments);
   g.drawArraysInstanced(g.TRIANGLE_STRIP,0,segments*2,this.count);
   g.uniform1i(p.pass,1);g.uniform1i(p.samples,sparks);
   g.drawArraysInstanced(g.POINTS,0,sparks,this.count)
  }
  if(drones&&t>=960&&t<1027){
    use(this.drone);g.bindVertexArray(this.empty);g.drawArrays(g.POINTS,0,1650)
  }
  target(buf[7]);g.clear(g.COLOR_BUFFER_BIT);
  const n=this.smoke(t,this.near);
  if(n){
   const p=this.fog;use(p);bind(p.noiseMap,this.noise,0);
   g.bindVertexArray(this.plumes.vao);g.bindBuffer(g.ARRAY_BUFFER,this.plumes.vbo);
   g.bufferData(g.ARRAY_BUFFER,this.mistData.subarray(0,n*8),g.DYNAMIC_DRAW);
   g.drawArraysInstanced(g.TRIANGLES,0,3,n)
  }
  g.disable(g.BLEND);g.bindVertexArray(this.empty);use(this.blur);
  for(let i=1;i<=6;i++){
   target(buf[i]);bind(this.blur.image,buf[i-1].tex,0);g.drawArrays(g.TRIANGLES,0,3)
  }
  const p=this.final;target(this.screen);use(p);
  ['core','b1','b2','b3','b4','b5','b6','fog'].forEach((name,i)=>bind(p[name],buf[i].tex,i));
  bind(p.bank,this.city[t<37?1:0],8);bind(p.noiseMap,this.noise,9);
  g.uniform3fv(p['reflection[0]'],this.reflected);g.uniform3fv(p.skyglow,this.skyglow);g.uniform1i(p.layer,mode);g.uniform1f(p.mist,model.smoke);
  g.drawArrays(g.TRIANGLES,0,3)
 }
}
function turbulence(N) {
    const rng=randomStream(3471);
    const rgb=new Uint8Array(N*N*4);
    for(let c=0;c<3;c++){
      const layer=new Float32Array(N*N);
      let strength=.575;
      for(let n=(c===0?8:c===1?32:128);n<=N;n*=2){
        const nodes=Float32Array.from({length:n*n},()=>rng()-.5);
        for(let y=0;y<N;y++){
          const v=y*n/N, a=Math.floor(v)*n, b=(a+n)%(n*n), f=v%1, g=f*f*(3-2*f);
          for(let x=0;x<N;x++){
            const u=x*n/N, i=Math.floor(u), j=(i+1)%n, p=u%1, q=p*p*(3-2*p);
            layer[y*N+x]+=strength*((1-g)*(nodes[a+i]*(1-q)+nodes[a+j]*q)+g*(nodes[b+i]*(1-q)+nodes[b+j]*q));
          }
        }
        strength*=.606;
      }
      for(let i=0;i<layer.length;i++) rgb[i*4+c]=Math.max(0,Math.min(255,(layer[i]+.5)*255));
    }
    return rgb;
  };
  


;

// acts.js
// 1280 × 720 reference projection. Onsets in seconds. Counts describe a row, not shell totals.
// [start, upper family, columns, centre y, mature radius, outer, inner, lower family, lower colour, observation]
// A change to off suspends new ignitions without killing live particles.
const ACTS = [
[0,'off',0,300,0,'#000000','#000000','off','#000000','远岸红色楼灯，江面留黑'],
[5.265,'chrys',1,246,116,'#e1c0b9','#74f6c1','off','#000000','紫色曳光先到，白闪后绿芯与淡金外层打开'],
[6.1,'off',0,280,0,'#000000','#000000','off','#000000','绿点慢慢熄灭'],
[19.55,'cluster',13,444,26,'#ffb085','#ffdac2','off','#000000','贴近江面的小金点先从两侧出现'],
[23,'bouquet',16,408,52,'#e6f4ff','#ffbf78','off','#000000','白色花簇上扬，下层弯曲的金色短尾'],
[26.45,'strobe',15,397,63,'#b3eaff','#fcfeff','off','#000000','两翼碎闪，正中留空'],
[31.3,'off',0,395,0,'#000000','#000000','off','#000000','蓝白余光和黑色浮烟'],
[48.5,'off',1,450,0,'#000000','#000000','comet','#ffbdff','中间一组粉紫彗星'],
[51.7,'off',1,466,0,'#000000','#000000','fan','#ffdcac','中央一把暖白小扇'],
[56.05,'bouquet',11,428,39,'#ffcca1','#fffdf2','fan','#fff0bc','两翼小花接上，中央扇保留'],
[59.1,'cluster',17,398,51,'#f1faff','#ffce8f','arc','#ff417c','银白彩云下面一座红拱'],
[62.2,'strobe',16,387,61,'#def7ff','#febbf4','arc','#ff5580','白色闪光压低，细碎彩点填缝'],
[64.15,'double',10,345,82,'#a2f1ff','#ffbde6','comet','#ffeadd','青色外壳叠粉芯，细线斜升'],
[68.06,'peony',9,332,105,'#c2fff5','#ff8eb6','comet','#ffe2d1','沿江反复升高的青白大球'],
[71.75,'strobe',8,318,131,'#ddfbff','#fbc1ec','mine','#fffbee','密集闪星弥散，中央近地强闪'],
[75.73,'off',0,310,0,'#000000','#000000','off','#000000','银白天幕退去，黑烟漂移'],
// 序篇
[82.6,'off',8,414,0,'#000000','#000000','silver','#efb5ff','紫白短柱按岸线起伏'],
[84.12,'peony',5,310,48,'#ecffff','#fd2954','fan','#ffe5ac','银白与红色小花间隔出现'],
[87.30,'salix',5,277,154,'#ffcf99','#bff7ff','fan','#ffe4ba','五团金边银芯大柳，左高右低，第四团红芯'],
[92.10,'cluster',4,383,42,'#ffe7b0','#fffaf0','arc','#ff3267','金丝下垂，柳幕间小花二次开裂，岸边红拱'],
[95.79,'ring',4,290,103,'#ffb342','#ffd3e6','off','#000000','四道斜环斜率各异'],
[98.72,'cluster',5,311,97,'#ff56a6','#9fabff','off','#000000','金色小花夹着粉蓝彩斑'],
[100.63,'ring',5,285,73,'#ff9b9e','#ff1556','off','#000000','粉色斜圆环翻过来变成短线'],
[104.86,'crossette',8,337,84,'#ff1747','#ff94c7','off','#000000','中空两列红花交错，夹银白分叉'],
[108,'peony',6,313,107,'#ff1b58','#ffc0b0','off','#000000','亮红团缓慢散成圆壳'],
[110.9,'palm',8,333,85,'#ff2467','#ffe5d4','off','#000000','放射状白芯，红色碎星填满间隙'],
[113.9,'peony',8,336,84,'#ff1644','#ffcbaf','off','#000000','红光横贯中层后骤暗'],
[116.12,'chrys',8,329,113,'#ffdaae','#fffbe7','comet','#fff6ec','银金菊花先后绽开，短时连成一排'],
[119.66,'willow',7,334,131,'#ffc794','#fff7db','off','#000000','暖金短垂柳叠在上一排下缘'],
[122.95,'double',9,323,81,'#b6f7ff','#fff4cc','off','#000000','低一排蓝白花芯'],
[125.85,'double',9,340,86,'#38dfff','#94ffff','off','#000000','青色点状圆花映出蓝色水光'],
[128.85,'double',9,331,74,'#cde9ff','#ffce8d','mine','#ff35b0','白菊金芯下方一枚粉色低花'],
[131.85,'double',9,315,102,'#85dbff','#f9fbff','off','#000000','蓝白外壳从中间向两侧过渡'],
[133.59,'double',5,285,125,'#ff0756','#597bff','off','#000000','玫红大球与蓝紫色内层'],
[137.82,'peony',4,267,149,'#ff0361','#7899ff','silver','#fff6fd','四颗洋红大球，下面三组白线'],
[140.63,'tree',3,399,113,'#53ff84','#b9ff9d','fountain','#fff3cd','左中右三棵绿冠同时长出银白树干'],
[145.35,'tree',3,390,125,'#68ff8d','#ff3748','fountain','#fff8dc','树冠反复开花，红色小果穿插其间'],
[153.7,'off',0,390,0,'#000000','#000000','off','#000000','树干先灭，绿冠短暂停留'],
[155.55,'bouquet',10,461,65,'#86b4ff','#ffffff','cross','#afddff','红光散尽后近岸蓝白扇形交叉'],
[160.91,'off',8,425,0,'#000000','#000000','fan','#ffe3bd','一排金扇向内合拢后再次打开'],
[164.86,'ring',8,327,68,'#ffca90','#ff5146','fan','#ffdda4','暖白辐条构成空心环'],
[166.84,'peony',8,331,84,'#ff2348','#ffe6f4','off','#000000','红色主花短促爆亮'],
[168.68,'double',4,269,118,'#80a5ff','#7dff85','off','#000000','四团蓝壳绿芯，芯部亮过外层'],
[170.96,'peony',4,262,129,'#ff114d','#ff506c','off','#000000','红色高层大球下叠小型金色花瓣'],
[172.7,'double',5,268,114,'#a9b5ff','#9afa82','off','#000000','高层绿芯低层红花交替'],
[175.78,'strobe',6,295,129,'#ff4a60','#ccffde','off','#000000','粉白星雨重叠成带'],
[177.82,'cluster',9,311,89,'#daffff','#ffa5bf','off','#000000','高空银团与粉色烟幕'],
[181.49,'strobe',8,303,87,'#a8fff8','#fff8fa','off','#000000','银白闪星分批亮灭'],
[185.32,'peony',8,303,89,'#ffa64c','#ffda7c','off','#000000','琥珀色主球取代银幕'],
[188.27,'chrys',9,304,94,'#ffad50','#fff5da','off','#000000','银菊和金色圆花交替占位'],
[194.29,'peony',8,307,93,'#ffaf56','#fffbea','comet','#fff6dc','金色颗粒短暂收束，白色小柱上升'],
[197.86,'cluster',8,489,48,'#ffe4b9','#ffffff','mine','#ffd09d','空中留暗，低空成排银花'],
[201,'peony',7,367,74,'#ff1f4a','#fff2bc','mine','#ffe5c7','低花保留，红色圆壳从左向右降低'],
[204.1,'peony',7,285,89,'#466bff','#a3e2ff','comet','#f5efff','第一排蓝星向上抬升'],
[209.4,'double',7,306,119,'#4279ff','#fff4db','mine','#fff7ec','蓝色外圈在银白碎光上扩大'],
[213.4,'double',8,297,100,'#395fff','#ff1858','off','#000000','蔚蓝大球内反复点亮品红色小芯'],
[216.23,'double',6,304,142,'#3968ff','#ffc68d','off','#000000','连续蓝星中短暂出现暖金内芯'],
[218.97,'double',8,314,111,'#7272ff','#ff095a','comet','#faf9ff','蓝壳残留，玫红第二层齐亮'],
[222.07,'strobe',6,289,133,'#ffdfb1','#ffe5e6','silver','#fffaff','悬浮的银点与成组白线'],
[224.48,'double',8,326,92,'#ff1f65','#87ffb4','comet','#cefffa','粉红主花与下层浅绿点同场'],
[227.64,'peony',9,350,95,'#22ff93','#cafda1','fan','#86ffca','青绿中花连成横带，岸边小扇呼应'],
[231.15,'chrys',5,244,126,'#ffcf92','#fff6c2','off','#000000','绿色余光上方升起疏金菊'],
[232.5,'peony',8,367,89,'#11ff75','#bcffa4','off','#000000','中低空翡翠色爆点再亮一轮'],
[235.4,'chrys',5,236,133,'#ffd9a8','#ffedcf','comet','#82f499','五团疏金大花斜贯天空，绿色小柱上升'],
[240.12,'cluster',8,330,78,'#ff4959','#c7ffef','comet','#b7fff0','分裂出多簇红白珍珠星'],
[246.16,'strobe',8,323,81,'#fff8ed','#ff5e76','off','#000000','银色小闪连续两次叠亮后散去'],
[248.42,'off',0,315,0,'#000000','#000000','off','#000000','短暗场'],
[250.45,'ring',8,347,74,'#ffe6c5','#6cffba','cross','#c5dcff','倾斜小环与近岸交错白线'],
[253.5,'ring',9,327,71,'#71ffac','#fff4de','fan','#ff4964','白绿圆环之间穿插红扇'],
[256.81,'ring',8,328,72,'#ffeac9','#ff5866','off','#000000','离散的金色辐条绕红芯，有的侧向展开'],
[260.16,'ring',8,322,76,'#ffe2ac','#ff987e','off','#000000','圆环左右错列，正面与侧面交替'],
[264.96,'palm',9,334,67,'#ffc992','#fff1e0','mine','#e8a4ff','金色小棕榈上方留白，紫色低花铺底'],
[268.04,'chrys',8,296,88,'#ffd1a4','#fff4e6','fan','#faacff','暖金碎菊和粉紫江面扇同步'],
[271.65,'brocade',7,319,121,'#ffc486','#fff4de','fan','#ffceaf','大花高低错落，中央偏右近岸闪亮'],
[274.21,'willow',8,341,106,'#ffce99','#fffdde','silver','#fff1e4','低垂金丝与细白升线形成上下两层'],
[277.51,'double',8,294,112,'#ff1542','#ffd35d','cross','#ffc0a6','红金双层花反复齐放'],
[281.05,'peony',9,314,116,'#ffbf57','#fc0957','mine','#ffb57d','左右金色裹住中间红紫花团'],
[283.38,'double',8,306,106,'#ff095b','#ffbd70','off','#000000','全排转红，右端留金'],
[285.62,'peony',8,304,117,'#ffb43e','#ffe391','comet','#ffdaac','金色回扫，红色残光压低'],
[287.63,'double',8,310,121,'#ff0954','#ffb85a','fan','#fff7cf','红金交错收尾'],
[290.88,'off',0,300,0,'#000000','#000000','off','#000000','暗场换章'],
// 第一篇
[292.18,'off',8,400,0,'#000000','#000000','comet','#deefff','左右轮换斜射，交叉扇由左推至右'],
[297.46,'cluster',9,325,40,'#ff1d49','#ffd092','cross','#fffaed','小型红点碎裂成金色瓣'],
[301.19,'palm',3,281,113,'#ffd092','#fffaed','fan','#ffd092','三组稀疏的大金黄辐条和下层弧线'],
[305.1,'off',0,300,0,'#000000','#000000','off','#fffaed','岸边白弧逐级熄灭'],
[306.53,'peony',8,348,86,'#ff86da','#c290ff','off','#000000','粉紫点球分三轮补齐'],
[312.34,'peony',8,341,91,'#ff86da','#c290ff','comet','#fffaed','银白细线托起最后一轮紫球'],
[314.78,'ring',8,347,55,'#ff1d49','#ffd092','comet','#fffaed','一排红色小环接银尾'],
[318.04,'cluster',8,341,53,'#ffd092','#fffaed','silver','#fffaed','白色密团与绯红小芯轮换'],
[320.76,'double',8,338,78,'#ff1d49','#fffaed','silver','#fffaed','红芯在碎金雾中发亮'],
[324.04,'cluster',8,333,52,'#fffaed','#ffd092','cross','#fffaed','紧密白色卷花照亮下方白线'],
[326.58,'brocade',8,338,115,'#ffd092','#fffaed','fan','#ff86da','紫黄粉蓝四组低扇与银金垂丝'],
[330.44,'willow',8,338,115,'#ffd092','#fffaed','fan','#ecff91','大柳连续落下，花下亮起不同颜色的短扇'],
[334.53,'willow',7,337,119,'#ffd092','#fffaed','off','#000000','宽幅金柳逐步压低'],
[338.76,'double',7,291,102,'#4eff8a','#95ffff','off','#000000','柳幕尚存时翡翠花芯开始发亮'],
[342.01,'peony',8,300,107,'#4eff8a','#fffaed','off','#000000','翠绿外壳叠白色小芯'],
[346.12,'double',8,286,100,'#4eff8a','#ffd092','off','#000000','绿色大球间夹五团金色小花'],
[351.33,'chrys',5,242,103,'#ffd092','#fffaed','off','#000000','仅留五朵稀疏暖白高花'],
[354.22,'off',0,300,0,'#000000','#000000','off','#000000','暗场'],
[356.62,'willow',8,330,88,'#ff984a','#ffd092','fountain','#95ffff','暗金雨花从左至右铺开，冰白低喷逐级点亮'],
[361.72,'brocade',8,339,104,'#ffd092','#ff984a','fountain','#95ffff','低处白喷变亮，金雨压向江面'],
[364.7,'willow',8,346,95,'#ff984a','#ffd092','off','#000000','低喷短暂停顿，金丝续落'],
[367.64,'chrys',8,314,85,'#ffd092','#fffaed','fountain','#95ffff','银金球与整排白喷再起'],
[369.75,'strobe',9,322,98,'#fffaed','#95cfff','fountain','#95ffff','银星碎裂，低处逐渐转暗'],
[371.06,'double',8,321,79,'#fffaed','#ffd092','off','#000000','暖白色小球套在银色闪点之内'],
[374.02,'strobe',9,329,86,'#fffaed','#ffd092','off','#000000','烟层内金闪迅速转白'],
[379.47,'double',8,337,80,'#537fff','#95cfff','comet','#fffaed','银色曳光托起小型蓝芯'],
[382.02,'peony',7,292,122,'#ff1d49','#4eff8a','comet','#fffaed','红绿双色大花与蓝花交替'],
[385.17,'double',8,313,98,'#537fff','#c290ff','comet','#fffaed','蓝紫色内芯夹暖金点'],
[387.25,'peony',7,292,120,'#ff1d49','#4eff8a','comet','#fffaed','高层红绿互穿'],
[389.94,'double',8,325,83,'#537fff','#c290ff','comet','#fffaed','低层蓝紫内芯间隔开花'],
[391.55,'peony',7,305,114,'#4eff8a','#ff1d49','comet','#fffaed','高层红绿再亮'],
[393.73,'double',8,317,89,'#537fff','#c290ff','comet','#fffaed','蓝紫小花最后一轮'],
[395.37,'peony',7,297,122,'#ff1d49','#4eff8a','off','#000000','红绿外壳向两侧散开'],
[397.98,'palm',8,349,83,'#ffd092','#537fff','off','#000000','金色粗瓣棕榈以蓝绿小花为芯'],
[403.51,'palm',8,343,88,'#ffd092','#c290ff','fan','#ff1d49','金瓣之间紫色小花，红黄低扇对答'],
[408.47,'peony',1,270,117,'#ff1d49','#ff1c7d','off','#000000','中央偏右一枚红色大花跃出'],
[411.51,'double',5,253,147,'#ff1d49','#4eff8a','off','#000000','上方五团大红球，绿白内芯交替'],
[414.34,'off',0,280,0,'#000000','#000000','off','#000000','红球只留暗淡外环'],
[415.61,'strobe',8,316,115,'#95ffff','#fffaed','off','#000000','银青碎星由中空向两边泼开'],
[420.01,'strobe',8,316,125,'#fffaed','#95ffff','comet','#fffaed','细密冷白星雨，银线从下方钻出'],
[424.65,'crossette',8,325,117,'#fffaed','#ff1d49','silver','#fffaed','白色分叉中露出粉红爆点'],
[427.91,'double',7,291,128,'#95ffff','#4eff8a','comet','#fffaed','青蓝星球在银屑之中展开'],
[431.6,'cluster',7,334,65,'#ff1d49','#4eff8a','off','#000000','低一层红绿密团'],
[432.57,'peony',7,289,128,'#95ffff','#4eff8a','comet','#fffaed','青蓝高球再起'],
[435.83,'cluster',7,337,61,'#ff1d49','#4eff8a','off','#000000','红芯接绿色内层'],
[437.46,'peony',7,289,130,'#95ffff','#4eff8a','comet','#fffaed','第三轮青色大球'],
[439.69,'cluster',8,346,64,'#ff1d49','#4eff8a','comet','#fffaed','一排红绿短闪'],
[441.28,'double',9,337,84,'#95ffff','#fffaed','comet','#fffaed','冷白双芯分三轮横排'],
[449.56,'peony',8,328,91,'#ff1d49','#fffaed','off','#000000','银芯转红色外球'],
[452.62,'peony',8,329,83,'#537fff','#ff86da','arc','#c290ff','上层靛蓝、下层紫色拱门'],
[456.91,'double',8,333,85,'#537fff','#c290ff','arc','#ff86da','近岸粉色小花串接成拱'],
[459.71,'peony',8,326,83,'#537fff','#ff86da','arc','#c290ff','粉紫爆点散成蓝色圆壳'],
[462.61,'peony',8,326,86,'#537fff','#c290ff','arc','#c290ff','紫色半圆齐抬后消退'],
[465.56,'peony',8,331,76,'#ff86da','#ff1c7d','off','#000000','亮紫点球齐放后迅速暗下'],
[468.67,'double',8,340,90,'#ff1d49','#ffd092','off','#000000','大红外壳包裹暖白碎芯'],
[471.11,'peony',8,328,76,'#ff86da','#ff1c7d','off','#000000','一排艳紫小球'],
[473.44,'off',0,310,0,'#000000','#000000','off','#000000','短暗场'],
[474.81,'double',8,335,91,'#ff1d49','#4eff8a','off','#000000','红绿混色外壳再放'],
[477.68,'peony',6,288,125,'#537fff','#ff1d49','mine','#ffd092','高空红蓝大球由左向右变色'],
[482.13,'double',7,293,121,'#ff1c7d','#537fff','fan','#ffd092','红色外层和蓝色小点交替，金扇齐开'],
[486.73,'peony',6,293,127,'#537fff','#ff1d49','fan','#ff1d49','蓝点扩展，红扇从下方升起'],
[489.85,'strobe',8,306,113,'#ff1d49','#4eff8a','fan','#ffd092','红色密雨裹住低处白闪'],
[496.15,'strobe',8,311,111,'#4eff8a','#ff1d49','mine','#4eff8a','绿色密团与红光交叉穿插'],
[499.96,'cluster',9,321,111,'#fffaed','#ff1d49','mine','#fffaed','白光穿透低处烟层，红点聚集'],
[504.19,'strobe',7,329,115,'#ff1c7d','#ff1d49','off','#000000','粉色闪星逐渐稀疏'],
[506.35,'off',0,330,0,'#000000','#000000','off','#000000','红光余烬悬留，散烟后换章'],
// 第二篇
[519.15,'off',8,450,0,'#000000','#000000','fan','#ff1d49','近岸小扇点出红绿花蕊'],
[522.21,'cluster',8,377,45,'#fffaed','#95cfff','fan','#ff1c7d','一排银白亮簇与贴水彩扇'],
[527.69,'strobe',9,365,57,'#fffaed','#95ffff','fan','#ff86da','银色碎星上升，红绿低花反复'],
[531.11,'crossette',9,346,66,'#ff1d49','#ff1c7d','cross','#ff86da','银光转红，粉色烟带沿岸展开'],
[537.24,'ring',7,284,92,'#ff1c7d','#fffaed','silver','#fffaed','粉色花篮状弧线套白色辐条'],
[542.08,'double',6,298,117,'#ff1c7d','#537fff','cross','#fffaed','粉蓝花盘之间穿出白色斜线'],
[545.43,'ring',8,322,82,'#ff1c7d','#fffaed','arc','#4eff8a','白色花瓣与玫红环交替翻转'],
[548.65,'double',6,300,119,'#537fff','#ff1c7d','silver','#fffaed','蓝紫外环中插粉白线束'],
[552.21,'double',4,284,131,'#ff1c7d','#ffd092','off','#000000','四团大红球内亮起金色花芯'],
[557.15,'double',5,272,126,'#4eff8a','#ffd092','off','#000000','绿壳转蓝，金色花芯拖成柳丝'],
[561.02,'willow',5,285,86,'#ff984a','#ffd092','fountain','#4eff8a','金色小柳落向岸边绿喷'],
[565.24,'bouquet',11,362,63,'#4eff8a','#ffd092','mine','#4eff8a','江上两层绿光中夹金色短瓣'],
[569.20,'star',9,347,74,'#537fff','#ffd092','fountain','#4eff8a','蓝色星点聚成花芯，金色粗瓣向外展开'],
[573.44,'palm',10,313,71,'#ffd092','#4eff8a','fountain','#4eff8a','绿柱上金色棕榈逐步消失'],
[575.39,'strobe',8,275,86,'#ff86da','#fffaed','mine','#4eff8a','粉色闪星与银色星雨重叠'],
[579.57,'strobe',8,286,95,'#fffaed','#ff86da','off','#000000','淡粉碎星稀释成银色横带'],
[584.02,'peony',8,302,85,'#fffaed','#c290ff','off','#000000','银色细点由左至右逐轮变淡'],
[587.11,'off',0,320,0,'#000000','#000000','off','#000000','暗下的天空只留短暂余星'],
[588.07,'double',8,292,96,'#537fff','#ffd092','comet','#fffaed','稀疏蓝壳金芯'],
[591.04,'double',8,292,96,'#537fff','#fffaed','comet','#fffaed','第二轮蓝色外壳带白芯'],
[594.05,'double',8,302,91,'#537fff','#fffaed','comet','#fffaed','第三轮银色内芯骤亮'],
[597.63,'double',8,306,105,'#ff1d49','#537fff','comet','#fffaed','亮红外壳内嵌蓝环'],
[601.63,'double',8,306,107,'#ff1d49','#537fff','fan','#ffd092','红色齐放下方升起短促金扇'],
[605.42,'double',8,302,107,'#ff1d49','#537fff','fan','#ffd092','红蓝花盘继续，粒子由密转疏'],
[609.6,'double',8,313,102,'#ff1d49','#537fff','mine','#ffd092','最后一排红壳蓝芯'],
[613.08,'peony',8,305,87,'#ecff91','#4eff8a','off','#000000','黄绿圆球整排亮起，映绿江面'],
[616.22,'peony',6,299,92,'#ecff91','#4eff8a','off','#000000','交错位置再放一轮黄绿色'],
[619.27,'peony',8,297,90,'#ecff91','#4eff8a','off','#000000','黄绿色花点最后齐亮'],
[622.2,'peony',5,263,104,'#4eff8a','#ff1d49','comet','#fffaed','五团翠绿疏点，右端红光'],
[625.12,'double',8,329,87,'#ff1d49','#ff984a','fan','#c290ff','红金双层花和紫色低扇'],
[627.87,'double',8,325,91,'#ff984a','#ff1d49','fan','#ff86da','金色外壳包裹红芯'],
[631,'double',8,325,89,'#ff1d49','#ff984a','fan','#c290ff','红色回返，低处银线在扇间升起'],
[633.83,'double',8,321,88,'#ff984a','#ff1d49','fan','#ff86da','金色外壳再现'],
[637.4,'double',7,285,127,'#ff984a','#537fff','comet','#ffd092','高升的金色薄壳包裹蓝色密芯'],
[640.41,'double',7,281,131,'#ff984a','#537fff','comet','#fffaed','大球左右交错，金丝与蓝星同时散开'],
[643.43,'double',7,281,130,'#ff984a','#537fff','comet','#ffd092','蓝芯再放，外圈金丝下垂'],
[646.24,'double',7,278,129,'#ff984a','#537fff','off','#000000','金蓝球最后一排，中间上方多一团碎白花'],
[649.03,'strobe',8,321,101,'#95ffff','#fffaed','arc','#537fff','银色闪点如雾，蓝色小拱门伏在下面'],
[652.07,'double',8,321,101,'#fffaed','#95ffff','arc','#537fff','中层银团逐批爆亮'],
[655.04,'strobe',8,319,109,'#95ffff','#fffaed','arc','#537fff','冰蓝闪星反复照亮整排白烟'],
[656.82,'willow',1,251,145,'#ffd092','#ff1d49','arc','#537fff','中央偏右一枚金丝红芯大柳冲出银幕'],
[659.96,'strobe',8,333,97,'#95ffff','#fffaed','arc','#537fff','大柳下方补齐最后一排白光'],
[662.63,'off',0,322,0,'#000000','#000000','off','#000000','上层金柳缓慢落下，散烟'],
[665.06,'ring',8,340,48,'#ff984a','#ffd092','comet','#ffd092','暗金小花斜向交错'],
[669.75,'double',2,299,137,'#95ffff','#fffaed','off','#000000','左右各一朵冰蓝大花'],
[673.32,'peony',8,332,99,'#95ffff','#537fff','off','#000000','中空白青与蓝色间隔，放后迅速落黑'],
[677.42,'peony',8,328,100,'#95ffff','#537fff','silver','#c290ff','银白大球与蓝球交替，下方短线竖起'],
[681.25,'peony',8,324,102,'#95ffff','#537fff','silver','#ff86da','中央强闪，两端蓝球错开'],
[685.43,'peony',8,323,99,'#95ffff','#537fff','silver','#c290ff','冷色球壳与紫色细柱重复一轮'],
[688.12,'double',8,308,111,'#95ffff','#95cfff','comet','#fffaed','青色中空球芯外套浅蓝薄壳'],
[690.95,'peony',9,340,104,'#7bf9cb','#95ffff','comet','#fffaed','青色星点填满画面中段'],
[693.52,'peony',8,316,98,'#4eff8a','#95ffff','comet','#fffaed','碧青实心圆花换位'],
[695.33,'double',8,313,121,'#95cfff','#95ffff','comet','#fffaed','蓝色稀疏星球在外部展开'],
[697.89,'peony',8,316,97,'#4eff8a','#95ffff','comet','#fffaed','绿色圆花回返'],
[699.41,'double',8,316,120,'#95cfff','#95ffff','comet','#fffaed','冰蓝双重圆花'],
[702.03,'peony',6,311,111,'#4eff8a','#ff984a','off','#000000','绿花中点亮零星橙色小芯'],
[705.12,'chrys',8,331,86,'#ffd092','#fffaed','comet','#fffaed','暖白菊花横排齐放'],
[707.91,'peony',8,335,92,'#4eff8a','#ffd092','arc','#ff1d49','下层红拱，中空绿球散开'],
[710.72,'chrys',8,330,91,'#fffaed','#ffd092','fan','#ff86da','白色菊瓣下是粉色近岸花簇'],
[713.22,'peony',8,331,95,'#4eff8a','#ffd092','cross','#c290ff','绿星再亮，紫白低扇向外翻'],
[714.03,'chrys',8,321,88,'#fffaed','#ffd092','cross','#fffaed','暖白大花接白色斜线'],
[717.11,'off',8,377,0,'#000000','#000000','cross','#fffaed','天空收空，江面一排银色斜柱'],
[719.04,'cluster',10,361,76,'#ffd092','#fffaed','silver','#fffaed','白色小花在银柱之上密集分裂'],
[723.17,'cluster',9,341,79,'#fffaed','#ffd092','fan','#fffaed','暖白碎星和近岸银扇接续'],
[725.59,'strobe',10,349,81,'#fffaed','#ffd092','mine','#fffaed','贴水银光接连爆亮，整片烟雾泛白'],
[728.06,'cluster',7,327,84,'#ffd092','#ff1d49','fan','#fffaed','红白小花分散后短暂收幕'],
[729.86,'off',0,318,0,'#000000','#000000','off','#000000','留黑换章'],
// 第三篇
[733.12,'off',9,420,0,'#000000','#000000','silver','#fffaed','岸边银白短柱两头向中央汇聚'],
[735.0,'off',9,420,0,'#000000','#000000','mine','#ff1c7d','近岸整排亮品红'],
[736.62,'bouquet',17,414,47,'#537fff','#95ffff','fan','#fffaed','碎蓝云团在离江不高的位置连成一线'],
[740.34,'crossette',19,406,49,'#95cfff','#537fff','arc','#ffd092','蓝色分裂小花一层一层向两端铺开'],
[744.15,'bouquet',18,406,51,'#537fff','#95ffff','fan','#fffaed','蓝色云带压低，间隔小金扇'],
[747.6,'strobe',18,398,45,'#537fff','#95cfff','fan','#ffd092','蓝闪逐渐熄减，烟团留下冷光'],
[750.94,'peony',2,290,80,'#537fff','#ff1c7d','fan','#ffd092','少数蓝色圆花从烟中升出'],
[753.22,'double',8,328,101,'#ff1c7d','#537fff','arc','#ffd092','品红色替换蓝云，粉蓝两层交替'],
[757.89,'strobe',8,318,114,'#ff1c7d','#ffd092','comet','#ff1c7d','粉色烟带上面铺散琥珀色碎光'],
[759.13,'double',8,322,98,'#ff1c7d','#537fff','silver','#ff1c7d','蓝壳内亮起红色花芯'],
[761.64,'strobe',8,318,117,'#ff1c7d','#ffd092','comet','#ff1c7d','品红色烟带上再铺琥珀色碎光'],
[763.85,'double',8,323,99,'#ff1c7d','#537fff','off','#000000','红蓝圆花互相交织'],
[766.46,'strobe',8,326,113,'#ff1c7d','#ffd092','off','#000000','稀疏暖闪穿过玫红烟雾'],
[768.52,'double',8,327,94,'#ff1c7d','#537fff','off','#000000','蓝紫球与红球最后同亮'],
[769.62,'strobe',8,338,97,'#ffd092','#fffaed','off','#000000','宽幅暖白星雨'],
[771.71,'cluster',8,335,67,'#ffd092','#fffaed','comet','#fffaed','疏疏金色小花落在中层'],
[772.89,'double',4,282,109,'#537fff','#fffaed','off','#000000','四团大蓝球内层银白'],
[774.31,'double',4,283,108,'#ff1d49','#ff1c7d','off','#000000','红球罩住上一轮蓝芯'],
[776.85,'double',4,284,106,'#537fff','#fffaed','off','#000000','蓝白花芯回返'],
[778.28,'cluster',8,339,53,'#ffd092','#fffaed','comet','#fffaed','金色短闪退去'],
[780.51,'peony',8,333,89,'#ff1c7d','#ff1d49','arc','#c290ff','全排玫红球，紫色拱门由中央扩散'],
[783.75,'double',8,326,100,'#ff1d49','#ff1c7d','arc','#ff86da','近岸粉色小花串接成拱'],
[786.3,'peony',8,333,99,'#ff1c7d','#ff1d49','cross','#ffd092','红色天幕下面向外打开金色交叉扇'],
[789.65,'double',8,330,102,'#ff1d49','#ff1c7d','cross','#ffd092','金扇交替，红色芯部再次爆亮'],
[792.45,'peony',8,333,96,'#ff1d49','#ffd092','silver','#fffaed','红色散点间短暂出现金色芯'],
[794.58,'chrys',8,331,74,'#ffd092','#fffaed','comet','#fffaed','白色亮团在烟幕内突然开花'],
[796.41,'peony',8,344,49,'#ff984a','#ff1d49','silver','#95cfff','小颗橙色花球与蓝白色低柱'],
[798.68,'ring',8,321,52,'#ff1d49','#ff984a','comet','#fffaed','小红环接橙色点球，银色曳光向上'],
[800.30,'ring',9,411,41,'#ff836d','#ffecb3','mine','#536eff','第二排暖白小花降低，近岸蓝点向两边飞散'],
[802.74,'ring',8,325,53,'#ff1d49','#ff984a','comet','#fffaed','红橙小环轻闪'],
[806.22,'cluster',8,343,48,'#ffd092','#fffaed','cross','#fffaed','暖白碎花在交叉银线之上'],
[808.64,'double',8,304,123,'#ffd092','#fffaed','cross','#fffaed','一排金壳白芯，角度相异的扁圆形'],
[811.64,'ring',7,311,101,'#ff1d49','#ffd092','off','#000000','粉红色短环与金色内芯交替'],
[813.46,'off',0,307,0,'#000000','#000000','off','#000000','一拍留黑'],
[814.61,'double',8,304,122,'#ffd092','#fffaed','off','#000000','金色外壳中重新形成白环'],
[817.19,'ring',8,311,106,'#ff1d49','#ffd092','off','#000000','金色倾斜小环与粉红色云雾'],
[819.37,'off',0,304,0,'#000000','#000000','off','#000000','沿江烟气留暗'],
[820.21,'cluster',9,330,96,'#ff86da','#fffaed','comet','#fffaed','粉紫和白色碎点向中间涌入'],
[824.05,'cluster',9,322,99,'#ffd092','#ff86da','comet','#fffaed','淡金星团和粉色碎光搅在一起'],
[828.32,'strobe',9,323,97,'#fffaed','#ff86da','comet','#fffaed','密集白闪从粉烟中透出'],
[831.41,'double',8,290,103,'#537fff','#ff1c7d','comet','#fffaed','蓝紫色高球在红色亮斑上方展开'],
[834.63,'double',8,293,105,'#ff1c7d','#537fff','comet','#fffaed','玫红外壳包裹薄蓝内层'],
[837.61,'peony',7,295,114,'#fffaed','#ff1c7d','comet','#fffaed','银白大球与玫红圆球相邻'],
[840.53,'double',8,296,107,'#ff1c7d','#537fff','comet','#fffaed','紫红色圆壳叠蓝色花芯'],
[843.52,'peony',7,293,115,'#fffaed','#ff1c7d','comet','#fffaed','红壳转为银色外点，低处蓄势'],
[845.03,'cluster',8,350,57,'#ff1d49','#ffd092','fan','#ffd092','空中小红花对齐江边整排大金扇'],
[847.67,'strobe',8,341,69,'#ff1d49','#fffaed','cross','#ffd092','短红闪和白色斜柱交叠'],
[849.34,'cluster',8,349,55,'#fffaed','#ffd092','fan','#ffd092','暖白色小花接金扇'],
[850.75,'peony',8,345,68,'#ff1d49','#ff1c7d','fan','#ffd092','红光再度推过整条岸线'],
[853.67,'crossette',8,343,67,'#ff1d49','#ffd092','cross','#ffd092','红点分裂，金扇收拢再展开'],
[855.38,'cluster',8,344,57,'#ffd092','#fffaed','fan','#ffd092','金色小花逐渐变暗'],
[857.13,'peony',8,343,58,'#ff984a','#ffd092','fan','#fffaed','近岸扇形转白，中层暗橙微光'],
[859.57,'cluster',8,345,49,'#ff1d49','#fffaed','mine','#ff86da','红白小亮点和粉色低花'],
[862.33,'peony',8,353,53,'#ff984a','#ffd092','comet','#fffaed','暗橙色小球，单细曳光依次钻出'],
[865.52,'peony',8,341,57,'#ff984a','#ffd092','comet','#fffaed','橙色小球再起一轮，天幕留暗'],
[868.57,'palm',8,341,79,'#ffd092','#4eff8a','arc','#ffd092','金色拱桥沿江延伸，绿金色粗瓣棕榈'],
[871.36,'strobe',8,332,77,'#ffd092','#4eff8a','arc','#ffd092','连续亮金拱门在碎金雾下推进'],
[873.64,'double',4,264,113,'#ff1d49','#ff1c7d','arc','#ffd092','四枚红色大花从金雾中升起'],
[875.49,'chrys',8,318,95,'#fffaed','#ffd092','fan','#fffaed','近岸转为白色齐射，银金交织'],
[877.44,'double',4,261,117,'#ffd092','#fffaed','fan','#ff1d49','高空金色大花和下层红白银扇'],
[880.32,'peony',8,315,110,'#ff1d49','#fffaed','off','#000000','红色外圈包住连续银白点花'],
[883.23,'strobe',8,330,119,'#fffaed','#95ffff','off','#000000','冰白宽幅闪星分批推进'],
[886.21,'double',8,313,108,'#fffaed','#ff1d49','off','#000000','银芯红边圆花'],
[888.61,'strobe',8,317,115,'#fffaed','#95ffff','off','#000000','白闪再次照亮江面'],
[891.48,'double',8,320,107,'#fffaed','#ff1d49','off','#000000','暗红外壳与白芯逐步熄减'],
[893.25,'peony',7,309,110,'#537fff','#95cfff','off','#000000','低明度蓝色星雨'],
[895.57,'double',8,315,101,'#537fff','#ff1c7d','comet','#fffaed','蓝色外圈加玫红芯'],
[898.55,'double',8,316,102,'#537fff','#ffd092','comet','#fffaed','蓝色外圈加金芯'],
[901.03,'double',8,316,95,'#537fff','#ff1c7d','comet','#4eff8a','蓝红行列上方左右各起一枚绿色大球'],
[901.44,'chrys',2,308,144,'#ffd092','#4eff8a','comet','#4eff8a','两枚高空巨菊，一左一右跳出蓝幕'],
[904.13,'brocade',7,290,137,'#537fff','#c290ff','silver','#ffd092','蓝紫色大花与金丝交织'],
[907.07,'double',8,309,109,'#ff86da','#ff1c7d','comet','#fffaed','粉紫亮雾中浮现暖白圆芯'],
[910.28,'brocade',7,291,134,'#537fff','#c290ff','silver','#ffd092','高处蓝紫金丝反复展开'],
[913.34,'double',8,303,113,'#ff86da','#ff1c7d','comet','#fffaed','粉红亮团内白芯成排'],
[916.31,'off',0,305,0,'#000000','#000000','off','#000000','亮雾短暂停歇'],
[917.25,'palm',8,321,98,'#ffd092','#ff984a','comet','#ffd092','八朵粗瓣暗金花排成一条线'],
[919.56,'willow',8,322,109,'#ffd092','#ff984a','mine','#ff1d49','短垂柳沿左高右低的阵列落下'],
[921.82,'willow',8,317,125,'#ffd092','#fffaed','mine','#4eff8a','白金柳幕开始加密'],
[924.74,'brocade',9,323,125,'#ffd092','#ff984a','silver','#fffaed','菊形长尾上下错层叠放'],
[926.76,'willow',9,321,132,'#ffd092','#fffaed','cross','#fffaed','低层银白向两侧斜射，空中柳幕不停'],
[929.61,'brocade',10,324,128,'#fffaed','#ffd092','mine','#fffaed','贴水强白闪与上层柳丝连续交错'],
[932.53,'chrys',10,323,99,'#ffd092','#fffaed','silver','#fffaed','十处白金花头分批叠加'],
[935.52,'willow',5,242,151,'#ffd092','#ff86da','fan','#fffaed','上方稀疏大柳覆盖下层密集星雨'],
[937.42,'brocade',10,321,120,'#fffaed','#ffd092','fan','#fffaed','亮白团压在粗金柳之间'],
[939.46,'willow',5,225,158,'#ffd092','#ff86da','mine','#4eff8a','浅粉小芯镶在高空金瀑中'],
[941.36,'brocade',10,326,121,'#fffaed','#ffd092','fan','#95ffff','近岸银青扇与白色小花高度交错'],
[943.33,'willow',5,216,163,'#ffd092','#ff984a','mine','#fffaed','终段大柳从高处坠落，下方白光收尾'],
[946.29,'off',0,311,0,'#000000','#000000','off','#000000','整幕金色余烬落尽，长暗场'],
// 第四篇
[961.036,'off',8,388,0,'#000000','#000000','fan','#c290ff','蓝紫无人机灯阵只露出下沿，江面紫扇'],
[963.37,'off',8,392,0,'#000000','#000000','arc','#c290ff','紫色小拱门间歇点亮'],
[965.13,'cluster',8,377,39,'#ffd092','#fffaed','arc','#c290ff','低矮的暖白小簇横向排开'],
[967.44,'peony',8,385,56,'#ff984a','#ffd092','fan','#c290ff','暗金小花接紫色短扇'],
[968.72,'strobe',7,361,76,'#ffd092','#fffaed','arc','#c290ff','金色疏点在中低空长留'],
[971.62,'cluster',8,380,42,'#ffd092','#fffaed','fan','#c290ff','银金小花与岸边紫扇应答'],
[973.21,'peony',8,380,54,'#ff984a','#ffd092','arc','#c290ff','橙金小圆花成排'],
[974.69,'strobe',7,366,74,'#ffd092','#fffaed','fan','#c290ff','稀疏金点展开'],
[977.52,'cluster',8,384,40,'#fffaed','#ffd092','arc','#c290ff','一排白色碎花接紫色近岸花拱'],
[979.26,'peony',8,378,54,'#ff984a','#ffd092','fan','#c290ff','橙色小圆花'],
[980.63,'strobe',7,371,74,'#ffd092','#fffaed','arc','#c290ff','金色稀疏闪点渐灭'],
[983.33,'ring',8,381,46,'#ffd092','#fffaed','arc','#c290ff','一排倾斜的金色小环'],
[985.34,'ring',8,378,48,'#ff1d49','#ff1c7d','off','#000000','红色细环如短线翻转'],
[987.74,'willow',1,373,75,'#ffd092','#fffaed','off','#000000','中央偏左单枚金柳'],
[989.57,'cluster',8,381,41,'#ffd092','#fffaed','off','#000000','低空小金花再次横排'],
[991.66,'ring',8,382,49,'#ff1d49','#ff1c7d','off','#000000','红环中叠加金色短瓣'],
[994.38,'ring',8,377,48,'#ff1d49','#ffd092','off','#000000','金红短环重现'],
[996.65,'chrys',8,381,63,'#ffd092','#ff86da','fan','#fffaed','最后一排金菊与银色近地扇'],
[998.67,'willow',8,380,78,'#ffd092','#ff86da','fan','#fffaed','粉紫花芯转金丝，白扇再次张开'],
[1000.67,'willow',8,380,81,'#ffd092','#fffaed','fan','#fffaed','最后一轮金柳向江面垂落'],
[1002.08,'off',0,370,0,'#000000','#000000','off','#000000','尾焰淡去，无人机蓝光移向右上方后离场'],
];



;

// events.js
// Break or fan time (s), screen x/y, radius or height, motif, primary and accent.
const EVENTS=[
[5.29,746,240,94,"chrys","#ffbb79","#39fc99"],
[19.56,1244,468,35,"palm","#ffbb79",null],
[20.69,516,396,26,"palm","#ffbb79",null],
[20.86,892,420,28,"palm","#ffbb79",null],
[20.89,68,388,26,"glitter","#ddf7ff",null],
[20.89,124,372,32,"glitter","#ddf7ff",null],
[20.89,292,396,32,"palm","#ffbb79",null],
[20.89,356,404,28,"palm","#ffbb79",null],
[20.89,412,388,26,"glitter","#ddf7ff",null],
[20.89,964,420,32,"palm","#ffbb79",null],
[20.89,1044,428,26,"palm","#ffbb79",null],
[20.89,1116,436,32,"palm","#ffbb79",null],
[20.99,1212,420,35,"palm","#ffbb79",null],
[21.56,4,380,32,"glitter","#ddf7ff",null],
[21.69,660,396,30,"palm","#ffbb79",null],
[21.72,148,396,32,"palm","#ffbb79",null],
[21.76,228,412,30,"palm","#ffbb79",null],
[21.76,340,452,32,"palm","#ffbb79",null],
[21.79,556,404,26,"palm","#ffbb79",null],
[21.89,484,428,35,"palm","#ffbb79",null],
[21.99,916,412,35,"palm","#ffbb79",null],
[22.09,1132,428,26,"palm","#ffbb79",null],
[22.16,844,420,32,"palm","#ffbb79",null],
[22.32,1276,412,26,"palm","#ffbb79",null],
[22.42,372,364,26,"glitter","#ddf7ff",null],
[22.55,1212,412,35,"palm","#ffbb79",null],
[22.72,164,348,30,"glitter","#ddf7ff",null],
[22.72,460,404,28,"palm","#ffbb79",null],
[22.72,516,412,28,"palm","#ffbb79",null],
[22.76,244,404,30,"palm","#ffbb79",null],
[22.79,108,428,32,"palm","#ffbb79",null],
[22.85,868,268,26,"glitter","#ddf7ff",null],
[22.89,20,404,35,"palm","#ffbb79",null],
[22.92,76,316,26,"glitter","#ddf7ff",null],
[22.92,980,436,32,"palm","#ffbb79",null],
[22.92,1052,404,26,"palm","#ffbb79",null],
[23.15,1252,468,26,"palm","#ffbb79",null],
[23.36,1156,412,32,"palm","#ffbb79",null],
[23.55,484,412,26,"palm","#ffbb79",null],
[23.55,540,412,26,"palm","#ffbb79",null],
[23.59,140,396,28,"palm","#ffbb79",null],
[23.65,196,332,28,"glitter","#ddf7ff",null],
[23.65,308,348,26,"glitter","#ddf7ff",null],
[23.95,1156,404,28,"palm","#ffbb79",null],
[24.02,204,444,32,"palm","#ffbb79",null],
[24.09,316,476,35,"palm","#ffbb79",null],
[24.15,4,364,28,"glitter","#ddf7ff",null],
[24.35,612,356,26,"glitter","#ddf7ff",null],
[24.62,684,396,30,"palm","#ffbb79",null],
[24.99,988,452,30,"palm","#ffbb79",null],
[25.05,4,372,35,"glitter","#ddf7ff",null],
[25.15,220,356,30,"glitter","#ddf7ff",null],
[25.29,428,396,26,"palm","#ffbb79",null],
[25.45,700,404,26,"palm","#ffbb79",null],
[25.75,116,340,26,"glitter","#ddf7ff",null],
[25.89,404,332,26,"glitter","#ddf7ff",null],
[25.95,228,364,32,"glitter","#ddf7ff",null],
[25.95,332,372,28,"glitter","#ddf7ff",null],
[26.25,500,364,26,"glitter","#ddf7ff",null],
[26.35,716,412,30,"palm","#ffbb79",null],
[26.85,100,356,30,"glitter","#ddf7ff",null],
[26.95,236,380,32,"glitter","#ddf7ff",null],
[27.05,4,396,26,"palm","#ffbb79",null],
[27.75,324,412,28,"palm","#ffbb79",null],
[27.85,628,388,28,"glitter","#ddf7ff",null],
[28.05,244,404,30,"palm","#ffbb79",null],
[28.09,476,420,30,"palm","#ffbb79",null],
[28.09,724,452,32,"palm","#ffbb79",null],
[28.19,404,428,35,"palm","#ffbb79",null],
[28.35,4,420,28,"palm","#ffbb79",null],
[28.35,116,388,35,"glitter","#ddf7ff",null],
[28.75,748,444,26,"palm","#ffbb79",null],
[28.85,348,428,28,"palm","#ffbb79",null],
[29.05,644,396,30,"palm","#ffbb79",null],
[29.35,252,428,28,"palm","#ffbb79",null],
[29.45,132,404,35,"palm","#ffbb79",null],
[29.55,12,444,26,"palm","#ffbb79",null],
[29.82,348,452,28,"palm","#ffbb79",null],
[29.85,644,420,32,"palm","#ffbb79",null],
[29.85,748,476,28,"palm","#ffbb79",null],
[30.25,132,428,28,"palm","#ffbb79",null],
[30.35,268,452,26,"palm","#ffbb79",null],
[30.75,20,468,26,"palm","#ffbb79",null],
[30.75,644,436,26,"palm","#ffbb79",null],
[32.15,1084,476,28,"palm","#ffbb79",null],
[48.445,604,578,96,"fan","#ffe0f9",null],
[50.845,604,578,92,"mine","#ffe9d5",null],
[52.545,604,578,48,"fan","#ffe7d2",null],
[54.245,604,578,48,"fan","#ffe4cd",null],
[55.945,604,578,92,"mine","#ffd7c4",null],
[55.99,756,428,26,"palm","#ffbb79",null],
[56.09,860,412,26,"palm","#ffbb79",null],
[56.09,980,428,26,"palm","#ffbb79",null],
[56.09,1180,428,35,"palm","#ffbb79",null],
[56.12,1252,452,30,"palm","#ffbb79",null],
[56.16,1116,428,26,"palm","#ffbb79",null],
[56.75,612,396,28,"palm","#ffbb79",null],
[56.79,516,452,26,"palm","#ffbb79",null],
[56.79,676,396,26,"palm","#ffbb79",null],
[56.85,924,412,26,"palm","#ffbb79",null],
[56.99,1180,468,35,"palm","#ffbb79",null],
[57.06,668,476,26,"palm","#ffbb79",null],
[57.645,604,578,48,"fan","#ffdac0",null],
[57.89,884,404,26,"palm","#ffbb79",null],
[57.945,776,578,92,"mine","#ffb5c1",null],
[57.95,1044,436,26,"palm","#ffbb79",null],
[57.96,108,428,32,"palm","#ffbb79",null],
[57.96,740,412,26,"palm","#ffbb79",null],
[57.99,28,412,26,"palm","#ffbb79",null],
[57.99,1156,420,28,"palm","#ffbb79",null],
[58.09,820,460,35,"palm","#ffbb79",null],
[58.09,1276,452,28,"palm","#ffbb79",null],
[58.16,364,388,28,"glitter","#ddf7ff",null],
[58.29,196,396,26,"palm","#ffbb79",null],
[58.72,636,388,28,"glitter","#ddf7ff",null],
[58.82,252,412,32,"palm","#ffbb79",null],
[58.85,892,388,35,"glitter","#ddf7ff",null],
[58.89,660,452,28,"palm","#ffbb79",null],
[58.89,1084,388,26,"glitter","#ddf7ff",null],
[58.92,396,372,26,"glitter","#ddf7ff",null],
[58.92,556,404,32,"palm","#ffbb79",null],
[58.945,776,578,92,"mine","#ffdbf1",null],
[58.95,980,420,32,"palm","#ffbb79",null],
[58.99,780,356,26,"glitter","#ddf7ff",null],
[59.02,4,372,26,"glitter","#ddf7ff",null],
[59.12,100,348,26,"glitter","#ddf7ff",null],
[59.12,188,348,30,"glitter","#ddf7ff",null],
[59.12,324,460,26,"palm","#ffbb79",null],
[59.12,1156,388,28,"glitter","#ddf7ff",null],
[59.12,1212,404,28,"palm","#ffbb79",null],
[59.12,1276,428,35,"palm","#ffbb79",null],
[59.19,252,476,32,"palm","#ffbb79",null],
[59.25,308,316,26,"glitter","#ddf7ff",null],
[59.345,604,578,92,"mine","#ff629f",null],
[59.65,780,340,28,"glitter","#ddf7ff",null],
[59.75,1076,372,26,"glitter","#ddf7ff",null],
[59.92,500,420,26,"palm","#ffbb79",null],
[59.99,724,412,35,"palm","#ffbb79",null],
[60.05,1012,412,28,"palm","#ffbb79",null],
[60.09,1148,404,26,"palm","#ffbb79",null],
[60.19,220,396,35,"palm","#ffbb79",null],
[60.19,604,420,30,"palm","#ffbb79",null],
[60.29,308,372,26,"glitter","#ddf7ff",null],
[60.39,52,396,26,"palm","#ffbb79",null],
[60.39,156,396,28,"palm","#ffbb79",null],
[60.39,380,412,35,"palm","#ffbb79",null],
[60.42,1236,460,28,"palm","#ffbb79",null],
[60.72,540,476,26,"palm","#ffbb79",null],
[60.75,732,404,26,"palm","#ffbb79",null],
[61.045,604,578,92,"mine","#ff70a8",null],
[61.29,548,372,28,"glitter","#ddf7ff",null],
[61.42,396,332,26,"glitter","#ddf7ff",null],
[61.82,972,412,36,"palm","#cd70ff","#ffbb79"],
[61.99,180,412,38,"palm","#cd70ff","#ffbb79"],
[62.05,476,412,40,"palm","#cd70ff","#ffbb79"],
[62.05,1100,388,44,"palm","#cd70ff","#ffbb79"],
[62.09,676,436,40,"palm","#cd70ff","#ffbb79"],
[62.15,52,332,63,"glitter","#86fcff","#ddf7ff"],
[62.15,260,324,69,"glitter","#86fcff","#ddf7ff"],
[62.19,372,396,36,"palm","#cd70ff","#ffbb79"],
[62.32,1268,460,44,"palm","#cd70ff","#ffbb79"],
[62.65,852,396,34,"palm","#cd70ff","#ffbb79"],
[62.745,604,578,92,"mine","#ff77a9",null],
[62.85,1012,412,34,"palm","#cd70ff","#ffbb79"],
[63.55,212,348,65,"glitter","#86fcff","#ddf7ff"],
[63.85,940,428,42,"palm","#cd70ff","#ffbb79"],
[63.99,300,396,38,"palm","#cd70ff","#ffbb79"],
[64.02,532,444,47,"palm","#cd70ff","#ffbb79"],
[64.05,468,364,65,"glitter","#86fcff","#ddf7ff"],
[64.12,116,316,73,"glitter","#86fcff","#ddf7ff"],
[64.12,620,372,40,"palm","#cd70ff","#ffbb79"],
[64.12,1020,372,38,"palm","#cd70ff","#ffbb79"],
[64.22,1076,444,40,"palm","#cd70ff","#ffbb79"],
[64.32,60,412,36,"palm","#cd70ff","#ffbb79"],
[64.345,604,578,92,"mine","#ff93bf",null],
[64.49,404,444,38,"palm","#cd70ff","#ffbb79"],
[65.72,900,364,63,"glitter","#86fcff","#ddf7ff"],
[65.85,300,348,75,"glitter","#86fcff","#ddf7ff"],
[65.95,476,364,61,"glitter","#86fcff","#ddf7ff"],
[65.95,1164,372,44,"palm","#cd70ff","#ffbb79"],
[66.02,92,324,63,"glitter","#86fcff","#ddf7ff"],
[66.05,772,372,38,"palm","#cd70ff","#ffbb79"],
[66.19,636,364,67,"glitter","#86fcff","#ddf7ff"],
[66.32,1036,380,40,"palm","#cd70ff","#ffbb79"],
[67.15,148,428,47,"palm","#cd70ff","#ffbb79"],
[67.75,628,380,44,"palm","#cd70ff","#ffbb79"],
[67.82,1156,388,40,"palm","#cd70ff","#ffbb79"],
[67.92,124,276,65,"glitter","#86fcff","#ddf7ff"],
[67.95,924,396,40,"palm","#cd70ff","#ffbb79"],
[67.99,788,372,40,"palm","#cd70ff","#ffbb79"],
[68.02,1276,380,44,"palm","#cd70ff","#ffbb79"],
[68.12,316,332,65,"glitter","#86fcff","#ddf7ff"],
[68.15,476,372,42,"palm","#cd70ff","#ffbb79"],
[68.32,1028,348,61,"glitter","#86fcff","#ddf7ff"],
[69.06,636,404,34,"palm","#cd70ff","#ffbb79"],
[69.82,1172,404,47,"palm","#cd70ff","#ffbb79"],
[69.95,100,388,47,"palm","#cd70ff","#ffbb79"],
[69.95,332,372,44,"palm","#cd70ff","#ffbb79"],
[69.95,476,364,73,"glitter","#86fcff","#ddf7ff"],
[70.12,612,372,40,"palm","#cd70ff","#ffbb79"],
[70.12,780,396,47,"palm","#cd70ff","#ffbb79"],
[70.12,1276,396,38,"palm","#cd70ff","#ffbb79"],
[70.32,1028,412,47,"palm","#cd70ff","#ffbb79"],
[70.45,948,396,38,"palm","#cd70ff","#ffbb79"],
[70.69,868,340,75,"glitter","#86fcff","#ddf7ff"],
[70.92,692,420,38,"palm","#cd70ff","#ffbb79"],
[71.32,772,308,71,"glitter","#86fcff","#ddf7ff"],
[71.65,460,412,38,"palm","#cd70ff","#ffbb79"],
[71.75,84,364,67,"glitter","#86fcff","#ddf7ff"],
[71.75,908,372,42,"palm","#cd70ff","#ffbb79"],
[71.79,468,340,67,"glitter","#86fcff","#ddf7ff"],
[72.02,1164,412,44,"palm","#cd70ff","#ffbb79"],
[72.12,292,300,61,"glitter","#86fcff","#ddf7ff"],
[72.12,596,356,73,"glitter","#86fcff","#ddf7ff"],
[72.12,1044,404,38,"palm","#cd70ff","#ffbb79"],
[72.82,724,324,65,"glitter","#86fcff","#ddf7ff"],
[73.55,900,356,69,"glitter","#86fcff","#ddf7ff"],
[73.86,1172,468,42,"palm","#cd70ff","#ffbb79"],
[73.89,116,292,61,"glitter","#86fcff","#ddf7ff"],
[74.045,776,578,92,"mine","#ffcdc1",null],
[74.045,914,578,92,"mine","#ffe0e0",null],
[74.06,612,476,40,"palm","#cd70ff","#ffbb79"],
[74.145,604,578,92,"mine","#ffd7e1",null],
[74.15,484,428,47,"palm","#cd70ff","#ffbb79"],
[74.19,284,412,47,"palm","#cd70ff","#ffbb79"],
[74.26,100,420,34,"palm","#cd70ff","#ffbb79"],
[75.22,84,436,40,"palm","#cd70ff","#ffbb79"],
[75.22,204,444,38,"palm","#cd70ff","#ffbb79"],
[75.89,1060,468,40,"palm","#cd70ff","#ffbb79"],
[82.545,776,578,123,"mine","#fff1d3",null],
[82.645,914,578,123,"mine","#fff1d3",null],
[82.845,438,578,123,"mine","#fff1d3",null],
[82.845,1050,578,123,"mine","#fff1d3",null],
[82.945,235,578,123,"mine","#fff1d3",null],
[83.145,1169,578,123,"mine","#fff1d3",null],
[83.245,32,578,123,"mine","#fff1d3",null],
[84.145,776,578,123,"mine","#fff1d3",null],
[84.345,914,578,123,"mine","#fff1d3",null],
[84.445,438,578,123,"mine","#fff1d3",null],
[84.49,68,364,41,"peony","#86fcff",null],
[84.49,1244,428,39,"peony","#86fcff",null],
[84.72,444,364,37,"peony","#ff2865",null],
[84.72,740,388,37,"peony","#86fcff",null],
[84.745,1050,578,123,"mine","#fff1d3",null],
[84.845,235,578,123,"mine","#fff1d3",null],
[85.145,32,578,53,"fan","#fff1d3",null],
[85.59,100,292,43,"peony","#86fcff",null],
[85.645,1169,578,53,"fan","#fff1d3",null],
[85.845,776,578,53,"fan","#fff1d3",null],
[86.045,914,578,53,"fan","#fff1d3",null],
[86.145,438,578,53,"fan","#fff1d3",null],
[86.445,1050,578,53,"fan","#fff1d3",null],
[86.545,235,578,53,"fan","#fff1d3",null],
[86.62,468,276,35,"peony","#ff2865",null],
[86.845,32,578,53,"fan","#fff1d3",null],
[87.345,1169,578,53,"fan","#fff1d3",null],
[87.52,144,211,162,"willow","#ffbb79","#86fcff"],
[87.53,741,286,123,"willow","#ffbb79","#86fcff"],
[87.545,776,578,53,"fan","#fff1d3",null],
[87.58,998,303,124,"willow","#ffbb79","#ff2145"],
[87.59,474,237,137,"willow","#ffbb79","#86fcff"],
[87.745,914,578,53,"fan","#fff1d3",null],
[87.845,438,578,53,"fan","#fff1d3",null],
[87.91,1220,305,112,"willow","#ffbb79","#86fcff"],
[88.145,1050,578,53,"fan","#fff1d3",null],
[88.245,235,578,53,"fan","#fff1d3",null],
[88.545,32,578,53,"fan","#fff1d3",null],
[89.045,1169,578,53,"fan","#fff1d3",null],
[89.245,776,578,53,"fan","#fff1d3",null],
[89.445,914,578,53,"fan","#fff1d3",null],
[89.545,438,578,53,"fan","#fff1d3",null],
[89.845,1050,578,53,"fan","#fff1d3",null],
[89.945,235,578,53,"fan","#fff1d3",null],
[90.245,32,578,53,"fan","#fff1d3",null],
[90.745,1169,578,53,"fan","#fff1d3",null],
[90.945,776,578,53,"fan","#fff1d3",null],
[91.145,914,578,53,"fan","#fff1d3",null],
[91.245,438,578,53,"fan","#fff1d3",null],
[91.645,235,578,53,"fan","#fff1d3",null],
[91.945,32,578,56,"fan","#ff568a",null],
[92.12,244,428,19,"glitter","#fff1d3","#ffbb79"],
[92.25,580,428,19,"glitter","#fff1d3","#ffbb79"],
[92.645,776,578,56,"fan","#ff2865",null],
[92.645,914,578,48,"fan","#ff2865",null],
[92.82,876,420,21,"glitter","#fff1d3","#ffbb79"],
[92.945,438,578,64,"fan","#ff2865",null],
[92.945,1050,578,48,"fan","#ff2865",null],
[93.145,1169,578,48,"fan","#ff2865",null],
[93.345,235,578,56,"fan","#ff2865",null],
[93.52,1156,404,17,"glitter","#fff1d3","#ffbb79"],
[93.645,32,578,56,"fan","#ff2865",null],
[93.92,260,364,21,"glitter","#fff1d3","#ffbb79"],
[93.92,604,364,17,"glitter","#fff1d3","#ffbb79"],
[94.345,776,578,64,"fan","#ff2865",null],
[94.345,914,578,56,"fan","#ff2865",null],
[94.645,438,578,64,"fan","#ff2865",null],
[94.645,1050,578,48,"fan","#ff2865",null],
[94.845,1169,578,48,"fan","#ff2865",null],
[95.045,235,578,56,"fan","#ff2865",null],
[95.46,284,268,71,"ring","#ffbb79","#ff2865"],
[95.645,32,578,56,"fan","#ff2865",null],
[95.66,876,316,61,"ring","#ffbb79","#ff2865"],
[95.66,1052,316,20,"glitter","#fff1d3",null],
[95.66,1140,284,61,"ring","#ffbb79","#ff2865"],
[95.75,612,276,59,"ring","#ffbb79","#ff2865"],
[96.045,776,578,64,"fan","#ff2865",null],
[96.045,914,578,64,"fan","#ff2865",null],
[96.345,438,578,64,"fan","#ff2865",null],
[96.345,1050,578,48,"fan","#ff2865",null],
[96.545,1169,578,48,"fan","#ff2865",null],
[96.745,235,578,56,"fan","#ff2865",null],
[97.345,32,578,56,"fan","#ff2865",null],
[97.745,776,578,64,"fan","#ff2865",null],
[97.745,914,578,64,"fan","#ff2865",null],
[97.82,68,372,24,"glitter","#fff1d3",null],
[97.82,748,420,22,"glitter","#fff1d3",null],
[97.92,460,356,26,"glitter","#fff1d3",null],
[98.045,438,578,80,"fan","#ff2865",null],
[98.045,1050,578,92,"mine","#ff2865",null],
[98.19,1036,428,22,"glitter","#fff1d3",null],
[98.245,1169,578,48,"fan","#ff2865",null],
[98.32,1268,436,22,"glitter","#fff1d3",null],
[98.445,235,578,56,"fan","#ff2865",null],
[98.86,1100,324,26,"glitter","#fff1d3",null],
[98.89,380,316,20,"glitter","#fff1d3",null],
[98.92,636,268,26,"glitter","#fff1d3",null],
[98.92,1196,276,20,"glitter","#fff1d3",null],
[98.96,348,212,24,"glitter","#fff1d3",null],
[98.99,940,276,20,"glitter","#fff1d3",null],
[99.06,828,308,20,"glitter","#fff1d3",null],
[99.42,260,228,24,"glitter","#fff1d3",null],
[99.42,1268,372,20,"glitter","#fff1d3",null],
[100.36,116,260,59,"ring","#ffbb79","#ff2865"],
[100.56,1012,300,59,"ring","#ffbb79","#ff2865"],
[100.59,492,244,59,"ring","#ffbb79","#ff2865"],
[100.66,1244,316,59,"ring","#ffbb79","#ff2865"],
[101.12,292,228,20,"glitter","#fff1d3",null],
[101.16,724,260,59,"ring","#ffbb79","#ff2865"],
[101.22,916,316,20,"glitter","#fff1d3",null],
[103.95,252,260,117,"peony","#ff2865","#ddf7ff"],
[103.99,1196,300,93,"peony","#ff2865","#ddf7ff"],
[104.06,540,244,104,"peony","#ff2865","#ddf7ff"],
[104.52,988,332,84,"peony","#ff2865","#ddf7ff"],
[104.65,740,332,78,"peony","#ff2865","#ddf7ff"],
[104.745,604,578,92,"mine","#ff1b39",null],
[104.745,776,578,92,"mine","#ff1b21",null],
[104.79,628,388,53,"peony","#ff2865","#ddf7ff"],
[104.89,452,348,73,"peony","#ff2865","#ddf7ff"],
[104.92,108,340,70,"peony","#ff2865","#ddf7ff"],
[104.92,292,372,60,"peony","#ff2865","#ddf7ff"],
[104.92,772,420,46,"peony","#ff2865","#ddf7ff"],
[104.92,1156,396,47,"peony","#ff2865","#ddf7ff"],
[105.09,100,252,96,"peony","#ff2865","#ddf7ff"],
[105.19,1276,348,81,"peony","#ff2865","#ddf7ff"],
[106.22,188,220,125,"peony","#ff2865","#ddf7ff"],
[107.55,1148,396,47,"peony","#ff2865","#ddf7ff"],
[107.82,484,324,73,"peony","#ff2865","#ddf7ff"],
[107.85,92,324,71,"peony","#ff2865","#ddf7ff"],
[108.02,300,388,59,"peony","#ff2865","#ddf7ff"],
[108.12,892,364,66,"peony","#ff2865","#ddf7ff"],
[108.12,1044,372,62,"peony","#ff2865","#ddf7ff"],
[108.22,780,372,62,"peony","#ff2865","#ddf7ff"],
[108.52,628,404,51,"peony","#ff2865","#ddf7ff"],
[108.545,604,578,92,"mine","#ff1b36",null],
[110.35,740,276,93,"peony","#ff2865","#ddf7ff"],
[110.545,604,578,48,"fan","#ff1b1d",null],
[110.545,776,578,92,"mine","#ff1b1b",null],
[110.75,1156,396,49,"peony","#ff2865","#ddf7ff"],
[110.82,108,348,68,"peony","#ff2865","#ddf7ff"],
[110.82,476,364,63,"peony","#ff2865","#ddf7ff"],
[110.82,892,396,55,"peony","#ff2865","#ddf7ff"],
[110.92,1060,380,58,"peony","#ff2865","#ddf7ff"],
[110.96,1276,420,42,"peony","#ff2865","#ddf7ff"],
[111.12,308,356,71,"peony","#ff2865","#ddf7ff"],
[111.29,628,372,60,"peony","#ff2865","#ddf7ff"],
[113.65,1180,388,50,"peony","#ff2865","#ddf7ff"],
[113.85,324,340,66,"peony","#ff2865","#ddf7ff"],
[113.85,492,364,61,"peony","#ff2865","#ddf7ff"],
[113.85,780,372,53,"peony","#ff2865","#ddf7ff"],
[113.85,908,396,55,"peony","#ff2865","#ddf7ff"],
[113.92,1276,412,52,"peony","#ff2865","#ddf7ff"],
[113.945,604,578,92,"mine","#ff1b2f",null],
[113.99,1044,396,53,"peony","#ff2865","#ddf7ff"],
[114.05,628,356,67,"peony","#ff2865","#ddf7ff"],
[114.12,84,372,53,"peony","#ff2865","#ddf7ff"],
[115.55,1268,356,63,"peony","#ff2865","#ddf7ff"],
[115.85,116,316,87,"chrys","#fff1d3","#ffbe93"],
[115.95,476,324,95,"chrys","#fff1d3","#ffbcb0"],
[115.95,732,340,93,"chrys","#fff1d3","#ffd3ad"],
[116.045,604,578,72,"fan","#ffd093",null],
[116.05,908,404,97,"chrys","#fff1d3","#ffac8c"],
[116.15,252,332,101,"chrys","#fff1d3","#ff8867"],
[116.15,588,316,87,"chrys","#fff1d3","#ffa571"],
[116.22,1132,380,95,"chrys","#fff1d3","#ff784b"],
[116.25,988,356,97,"chrys","#fff1d3","#ffbfb1"],
[117.52,76,292,91,"chrys","#fff1d3","#ffbe92"],
[117.75,1268,372,87,"chrys","#fff1d3","#ffc289"],
[117.89,372,364,93,"chrys","#fff1d3","#ffb6ae"],
[117.92,900,332,91,"chrys","#fff1d3","#ffb484"],
[117.95,268,332,106,"chrys","#fff1d3","#ff9269"],
[118.02,620,380,101,"chrys","#fff1d3","#ffb28c"],
[118.045,604,578,48,"fan","#ffa96d",null],
[118.09,780,348,101,"chrys","#fff1d3","#ffcda9"],
[118.19,460,308,95,"chrys","#fff1d3","#ffd3d0"],
[119.76,884,420,116,"chrys","#fff1d3","#ffc4bf"],
[119.76,1156,420,91,"chrys","#fff1d3","#ffccc2"],
[119.76,1276,420,112,"chrys","#fff1d3","#ffbea8"],
[119.85,92,356,89,"chrys","#fff1d3","#ffa9a1"],
[119.85,468,412,89,"chrys","#fff1d3","#ffc3bb"],
[119.85,644,388,116,"chrys","#fff1d3","#ffa2a4"],
[119.85,748,364,97,"chrys","#fff1d3","#ffa7ab"],
[120.045,604,578,92,"mine","#ffcebd",null],
[120.15,284,380,103,"chrys","#fff1d3","#ffc3c5"],
[120.15,1020,404,112,"chrys","#fff1d3","#ffada7"],
[122.95,300,372,72,"peony","#86fcff","#467fff"],
[122.95,636,396,72,"peony","#86fcff","#467fff"],
[122.95,780,396,70,"peony","#86fcff","#467fff"],
[122.95,916,364,70,"peony","#86fcff","#467fff"],
[123.05,1156,412,64,"peony","#86fcff","#467fff"],
[123.15,116,340,68,"peony","#86fcff","#467fff"],
[123.15,1244,380,64,"peony","#86fcff","#467fff"],
[123.22,1044,412,62,"peony","#86fcff","#467fff"],
[123.25,460,372,66,"peony","#86fcff","#467fff"],
[125.85,108,332,70,"peony","#86fcff","#467fff"],
[125.85,268,348,81,"peony","#86fcff","#467fff"],
[125.85,764,388,62,"peony","#86fcff","#467fff"],
[125.95,644,364,68,"peony","#86fcff","#467fff"],
[126.05,1276,428,70,"peony","#86fcff","#467fff"],
[126.15,916,372,72,"peony","#86fcff","#467fff"],
[126.15,1052,388,70,"peony","#86fcff","#467fff"],
[126.15,1148,396,66,"peony","#86fcff","#467fff"],
[126.25,444,380,68,"peony","#86fcff","#467fff"],
[128.85,92,340,79,"chrys","#ddf7ff","#fffce7"],
[128.85,628,356,71,"chrys","#ddf7ff","#ffd9df"],
[128.85,804,364,73,"chrys","#ddf7ff","#ffdde3"],
[128.85,1260,404,69,"chrys","#ddf7ff","#fffaea"],
[128.95,1044,396,69,"chrys","#ddf7ff","#fafffe"],
[129.05,284,348,75,"chrys","#ddf7ff","#e9feff"],
[129.05,460,404,71,"chrys","#ddf7ff","#fff6f5"],
[129.05,916,388,73,"chrys","#ddf7ff","#fff0eb"],
[129.15,1180,396,69,"chrys","#ddf7ff","#f1fffb"],
[129.32,372,348,69,"chrys","#ddf7ff","#cbf2ff"],
[129.345,438,578,92,"mine","#ffccc4",null],
[129.345,776,578,92,"mine","#ff1d9a",null],
[130.65,748,428,71,"chrys","#ddf7ff","#ff59b8"],
[131.045,776,578,92,"mine","#ff1b78",null],
[131.85,316,340,68,"peony","#ff2865","#467fff"],
[131.95,620,372,68,"peony","#ff2865","#467fff"],
[131.95,916,364,68,"peony","#ff2865","#467fff"],
[132.05,1164,420,73,"peony","#ff2865","#467fff"],
[132.15,108,364,77,"peony","#ff2865","#467fff"],
[132.15,1036,412,73,"peony","#ff2865","#467fff"],
[132.22,804,380,81,"peony","#ff2865","#467fff"],
[132.29,396,348,68,"peony","#ff2865","#467fff"],
[132.32,1276,420,79,"peony","#ff2865","#467fff"],
[132.45,476,372,70,"peony","#ff2865","#467fff"],
[133.59,1244,332,77,"peony","#ff2865","#467fff"],
[133.845,776,578,92,"mine","#ff1b37",null],
[133.85,1012,324,96,"peony","#ff2865","#467fff"],
[133.86,452,308,118,"peony","#ff2865","#467fff"],
[133.92,700,292,124,"peony","#ff2865","#467fff"],
[134.49,108,212,134,"peony","#ff2865","#467fff"],
[135.15,372,372,73,"peony","#ff2865","#467fff"],
[137.82,876,320,115,"peony","#ff2865","#467fff"],
[137.99,274,231,141,"peony","#ff2865","#467fff"],
[138.02,596,240,136,"peony","#ff2865","#467fff"],
[138.43,1153,303,95,"peony","#ff2865","#467fff"],
[138.545,776,578,92,"mine","#ff1b65",null],
[140.68,237,578,204,"tree","#39fc99","#fff1d3"],
[140.82,1167,578,179,"tree","#39fc99","#fff1d3"],
[140.86,766,578,179,"tree","#39fc99","#fff1d3"],
[142.41,237,578,204,"tree","#39fc99","#fff1d3"],
[142.55,1167,578,179,"tree","#39fc99","#fff1d3"],
[142.59,766,578,179,"tree","#39fc99","#fff1d3"],
[144.14,237,578,204,"tree","#39fc99","#fff1d3"],
[144.28,1167,578,179,"tree","#39fc99","#fff1d3"],
[144.32,766,578,179,"tree","#39fc99","#fff1d3"],
[145.87,237,578,204,"tree","#39fc99","#fff1d3"],
[146.01,1167,578,179,"tree","#39fc99","#fff1d3"],
[146.05,766,578,179,"tree","#39fc99","#fff1d3"],
[147.6,237,578,204,"tree","#39fc99","#fff1d3"],
[147.74,1167,578,179,"tree","#39fc99","#fff1d3"],
[147.78,766,578,179,"tree","#39fc99","#fff1d3"],
[149.33,237,578,204,"tree","#39fc99","#fff1d3"],
[149.47,1167,578,179,"tree","#39fc99","#fff1d3"],
[149.51,766,578,179,"tree","#39fc99","#fff1d3"],
[151.06,237,578,204,"tree","#39fc99","#fff1d3"],
[151.2,1167,578,179,"tree","#39fc99","#fff1d3"],
[151.24,766,578,179,"tree","#39fc99","#fff1d3"],
[154.645,438,578,92,"mine","#fed6ff",null],
[154.745,776,578,92,"mine","#d1cdff",null],
[154.845,1050,578,92,"mine","#a1baff",null],
[154.945,32,578,80,"fan","#c8c6ff",null],
[155.345,1274,578,92,"mine","#a4c9ff",null],
[155.645,604,578,104,"fan","#bfc9ff",null],
[155.745,914,578,92,"mine","#d6cdff",null],
[156.145,235,578,92,"mine","#dccdff",null],
[156.245,1169,578,92,"mine","#bec8ff",null],
[156.345,438,578,92,"mine","#ffd7f2",null],
[156.89,100,348,48,"glitter","#ddf7ff","#467fff"],
[156.89,636,356,40,"glitter","#ddf7ff","#467fff"],
[156.89,1172,420,44,"glitter","#ddf7ff","#467fff"],
[156.95,300,428,46,"glitter","#ddf7ff","#467fff"],
[156.99,788,412,42,"glitter","#ddf7ff","#467fff"],
[156.99,1028,388,40,"glitter","#ddf7ff","#467fff"],
[157.06,900,396,40,"glitter","#ddf7ff","#467fff"],
[157.145,776,578,92,"mine","#dacbff",null],
[157.345,604,578,92,"mine","#c0c7ff",null],
[157.445,914,578,92,"mine","#d6cdff",null],
[157.745,1050,578,80,"fan","#a2bfff",null],
[157.845,32,578,88,"fan","#f0ddff",null],
[157.845,235,578,92,"mine","#dbceff",null],
[157.945,1169,578,92,"mine","#b9c9ff",null],
[158.045,438,578,92,"mine","#e3cfff",null],
[158.56,772,404,46,"glitter","#ddf7ff","#467fff"],
[158.66,284,412,40,"glitter","#ddf7ff","#467fff"],
[158.66,1148,412,55,"glitter","#ddf7ff","#467fff"],
[158.76,60,364,44,"glitter","#ddf7ff","#467fff"],
[158.76,908,396,40,"glitter","#ddf7ff","#467fff"],
[158.79,468,372,42,"glitter","#ddf7ff","#467fff"],
[158.845,776,578,92,"mine","#ceceff",null],
[158.86,636,388,48,"glitter","#ddf7ff","#467fff"],
[158.86,1276,428,53,"glitter","#ddf7ff","#467fff"],
[158.96,1020,412,42,"glitter","#ddf7ff","#467fff"],
[159.045,604,578,92,"mine","#9dc3ff",null],
[159.045,1274,578,88,"fan","#b3d1ff",null],
[159.745,438,578,92,"mine","#eee1ff",null],
[160.345,914,578,92,"mine","#9ab7ff",null],
[160.66,636,412,42,"glitter","#ddf7ff","#467fff"],
[160.745,604,578,92,"mine","#84b2ff",null],
[160.76,100,340,44,"glitter","#ddf7ff","#467fff"],
[160.76,772,396,42,"glitter","#ddf7ff","#467fff"],
[160.76,908,412,48,"glitter","#ddf7ff","#467fff"],
[160.89,1012,388,42,"glitter","#ddf7ff","#467fff"],
[160.92,1172,388,51,"glitter","#ddf7ff","#467fff"],
[160.945,1050,578,48,"fan","#ffd0b7",null],
[160.99,1276,428,44,"glitter","#ddf7ff","#467fff"],
[161.045,32,578,56,"fan","#ffd2b2",null],
[161.05,460,428,44,"glitter","#ddf7ff","#467fff"],
[161.145,776,578,92,"mine","#ffd0be",null],
[161.16,308,388,40,"glitter","#ddf7ff","#467fff"],
[161.445,438,578,92,"mine","#ffc9b2",null],
[161.745,1274,578,92,"mine","#ffc09c",null],
[162.045,914,578,92,"mine","#ffd3bd",null],
[162.245,235,578,56,"fan","#ffcdb5",null],
[162.345,1169,578,92,"mine","#ffccae",null],
[162.445,604,578,92,"mine","#ffc7ab",null],
[162.45,124,340,51,"glitter","#ddf7ff","#467fff"],
[162.56,1276,428,42,"glitter","#ddf7ff","#467fff"],
[162.645,1050,578,92,"mine","#ffcdaf",null],
[162.66,468,388,40,"glitter","#ddf7ff","#467fff"],
[162.72,652,396,40,"glitter","#ddf7ff","#467fff"],
[162.72,1028,404,44,"glitter","#ddf7ff","#467fff"],
[162.745,32,578,56,"fan","#ffcda7",null],
[162.79,916,420,40,"glitter","#ddf7ff","#467fff"],
[162.82,308,380,44,"glitter","#ddf7ff","#467fff"],
[162.845,776,578,92,"mine","#ffcdb9",null],
[162.96,724,412,51,"glitter","#ddf7ff","#467fff"],
[162.96,1164,436,53,"glitter","#ddf7ff","#467fff"],
[163.745,914,578,48,"fan","#ff8f8d",null],
[163.945,235,578,56,"fan","#ffc1ab",null],
[163.945,1050,578,92,"mine","#ff838d",null],
[164.045,1169,578,92,"mine","#ff9c91",null],
[164.145,32,578,56,"fan","#ffba97",null],
[164.145,438,578,92,"mine","#ff8686",null],
[164.145,604,578,92,"mine","#ff9d89",null],
[164.545,776,578,92,"mine","#ff9b99",null],
[164.62,124,372,68,"peony","#ff2145","#fff1d3"],
[164.82,1156,388,55,"peony","#ff2145","#fff1d3"],
[164.89,460,364,55,"peony","#ff2145","#fff1d3"],
[164.92,316,332,53,"peony","#ff2145","#fff1d3"],
[165.445,914,578,92,"mine","#ff546d",null],
[165.645,235,578,48,"fan","#ffad8f",null],
[165.645,1050,578,92,"mine","#ff9687",null],
[165.745,1169,578,48,"fan","#ffb090",null],
[165.845,604,578,56,"fan","#ff8d74",null],
[166.05,796,420,64,"peony","#ff2145","#fff1d3"],
[166.22,236,372,53,"peony","#ff2145","#fff1d3"],
[166.245,776,578,92,"mine","#ffc19b",null],
[166.82,1100,388,53,"peony","#ff2145","#fff1d3"],
[166.92,724,356,53,"peony","#ff2145","#fff1d3"],
[166.99,540,412,66,"peony","#ff2145","#fff1d3"],
[167.145,914,578,92,"mine","#ff1b1b",null],
[167.545,604,578,92,"mine","#ff1b1b",null],
[167.75,924,404,84,"ring","#ffbb79","#39fc99"],
[167.82,140,340,80,"ring","#ffbb79","#39fc99"],
[167.92,468,364,97,"ring","#ffbb79","#39fc99"],
[167.92,1036,420,82,"ring","#ffbb79","#39fc99"],
[167.99,292,380,93,"ring","#ffbb79","#39fc99"],
[168.75,252,284,72,"ring","#ffbb79","#39fc99"],
[168.75,588,316,74,"ring","#ffbb79","#39fc99"],
[168.99,1116,340,80,"ring","#ffbb79","#39fc99"],
[169.02,892,348,82,"ring","#ffbb79","#39fc99"],
[170.92,628,372,78,"ring","#ffbb79","#39fc99"],
[170.92,900,396,88,"ring","#ffbb79","#39fc99"],
[170.945,604,578,92,"mine","#ff1b1b",null],
[170.95,1172,396,90,"ring","#ffbb79","#39fc99"],
[170.99,284,396,72,"ring","#ffbb79","#39fc99"],
[170.99,460,364,76,"ring","#ffbb79","#39fc99"],
[171.02,116,356,95,"ring","#ffbb79","#39fc99"],
[171.02,1036,380,78,"ring","#ffbb79","#39fc99"],
[172.62,436,316,78,"ring","#ffbb79","#39fc99"],
[172.62,436,460,88,"ring","#ffbb79","#39fc99"],
[172.645,604,578,92,"mine","#42ff7c",null],
[172.65,308,300,80,"ring","#ffbb79","#39fc99"],
[172.65,1244,356,80,"ring","#ffbb79","#39fc99"],
[172.72,108,316,72,"ring","#ffbb79","#39fc99"],
[172.72,284,476,80,"ring","#ffbb79","#39fc99"],
[172.72,756,316,72,"ring","#ffbb79","#39fc99"],
[172.845,776,578,92,"mine","#7bff9f",null],
[173.29,1028,340,97,"ring","#ffbb79","#39fc99"],
[173.89,92,388,76,"ring","#ffbb79","#39fc99"],
[173.92,892,388,88,"ring","#ffbb79","#39fc99"],
[173.95,284,372,76,"ring","#ffbb79","#39fc99"],
[173.95,444,420,82,"ring","#ffbb79","#39fc99"],
[174.02,1148,404,82,"ring","#ffbb79","#39fc99"],
[175.32,356,284,88,"ring","#ffbb79","#39fc99"],
[175.32,1172,340,72,"ring","#ffbb79","#39fc99"],
[175.42,156,452,97,"ring","#ffbb79","#39fc99"],
[175.42,260,388,90,"ring","#ffbb79","#39fc99"],
[175.445,604,578,92,"mine","#ffb1a1",null],
[175.52,140,316,82,"ring","#ffbb79","#39fc99"],
[175.545,438,578,92,"mine","#ff3a51",null],
[175.545,776,578,92,"mine","#ffb199",null],
[175.545,914,578,92,"mine","#ffa28f",null],
[176.35,460,364,74,"ring","#ffbb79","#39fc99"],
[176.35,588,356,72,"ring","#ffbb79","#39fc99"],
[176.45,236,300,72,"ring","#ffbb79","#39fc99"],
[176.45,1012,380,80,"ring","#ffbb79","#39fc99"],
[176.75,884,332,80,"glitter","#ddf7ff","#ff2865"],
[176.95,60,316,80,"glitter","#ddf7ff","#ff2865"],
[178.12,1196,380,84,"glitter","#ddf7ff","#ff2865"],
[179.35,28,356,82,"glitter","#ddf7ff","#ff2865"],
[179.45,1044,436,86,"glitter","#ddf7ff","#ff2865"],
[179.45,1252,380,99,"glitter","#ddf7ff","#ff2865"],
[179.545,776,578,92,"mine","#ffa0b4",null],
[179.55,444,324,80,"glitter","#ddf7ff","#ff2865"],
[179.62,260,340,80,"glitter","#ddf7ff","#ff2865"],
[179.62,500,468,105,"glitter","#ddf7ff","#ff2865"],
[179.645,914,578,92,"mine","#ffb8ca",null],
[179.82,604,324,78,"glitter","#ddf7ff","#ff2865"],
[179.845,604,578,92,"mine","#ffa7aa",null],
[181.25,756,348,78,"glitter","#ddf7ff","#ff2865"],
[182.15,876,332,88,"glitter","#ddf7ff","#ff2865"],
[182.245,776,578,92,"mine","#ffaeb1",null],
[182.345,604,578,92,"mine","#ffa7ab",null],
[182.42,628,348,82,"glitter","#ddf7ff","#ff2865"],
[182.45,60,308,84,"glitter","#ddf7ff","#ff2865"],
[182.52,1276,412,86,"glitter","#ddf7ff","#ff2865"],
[182.65,292,388,82,"glitter","#ddf7ff","#ff2865"],
[183.15,468,340,78,"glitter","#ddf7ff","#ff2865"],
[183.15,764,348,84,"glitter","#ddf7ff","#ff2865"],
[183.85,356,316,90,"glitter","#ddf7ff","#ff2865"],
[185.22,116,380,80,"glitter","#ddf7ff","#ff2865"],
[185.29,420,468,101,"glitter","#ddf7ff","#ff2865"],
[185.29,1148,428,80,"glitter","#ddf7ff","#ff2865"],
[185.36,244,332,82,"glitter","#ddf7ff","#ff2865"],
[185.42,636,396,92,"glitter","#ddf7ff","#ff2865"],
[185.42,924,380,84,"glitter","#ddf7ff","#ff2865"],
[185.645,776,578,72,"fan","#ff8556",null],
[186.25,132,324,80,"glitter","#ddf7ff","#ff2865"],
[186.32,428,404,99,"glitter","#ddf7ff","#ff2865"],
[186.35,300,340,92,"glitter","#ddf7ff","#ff2865"],
[186.35,748,396,78,"glitter","#ddf7ff","#ff2865"],
[186.42,228,340,78,"glitter","#ddf7ff","#ff2865"],
[186.42,1012,324,78,"glitter","#ddf7ff","#ff2865"],
[186.42,1132,428,103,"glitter","#ddf7ff","#ff2865"],
[186.49,1276,428,101,"glitter","#ddf7ff","#ff2865"],
[186.52,908,340,86,"glitter","#ddf7ff","#ff2865"],
[186.92,508,308,78,"glitter","#ddf7ff","#ff2865"],
[188.12,108,372,86,"glitter","#ddf7ff","#ff2865"],
[188.16,284,308,78,"glitter","#ddf7ff","#ff2865"],
[188.16,1004,372,82,"glitter","#ddf7ff","#ff2865"],
[188.22,84,300,86,"glitter","#ddf7ff","#ff2865"],
[188.22,1276,428,82,"glitter","#ddf7ff","#ff2865"],
[188.245,776,578,92,"mine","#ff8041",null],
[188.25,1156,404,82,"glitter","#ddf7ff","#ff2865"],
[188.29,484,396,78,"glitter","#ddf7ff","#ff2865"],
[188.36,620,356,80,"glitter","#ddf7ff","#ff2865"],
[188.42,292,420,99,"glitter","#ddf7ff","#ff2865"],
[188.46,748,332,80,"glitter","#ddf7ff","#ff2865"],
[189.15,1228,356,61,"chrys","#ffbb79","#fff1d3"],
[189.32,316,276,83,"chrys","#ffbb79","#fff1d3"],
[189.35,172,316,96,"chrys","#ffbb79","#fff1d3"],
[189.35,452,404,55,"chrys","#ffbb79","#fff1d3"],
[189.52,876,436,39,"chrys","#ffbb79","#fff1d3"],
[189.52,932,364,72,"chrys","#ffbb79","#fff1d3"],
[189.52,1148,428,36,"chrys","#ffbb79","#fff1d3"],
[189.62,364,428,36,"chrys","#ffbb79","#fff1d3"],
[190.845,776,578,92,"mine","#ff8243",null],
[191.22,276,372,60,"chrys","#ffbb79","#fff1d3"],
[191.29,60,348,79,"chrys","#ffbb79","#fff1d3"],
[191.32,1276,396,61,"chrys","#ffbb79","#fff1d3"],
[191.35,1036,444,40,"chrys","#ffbb79","#fff1d3"],
[191.42,1156,404,49,"chrys","#ffbb79","#fff1d3"],
[192.05,588,316,77,"chrys","#ffbb79","#fff1d3"],
[192.32,140,316,73,"chrys","#ffbb79","#fff1d3"],
[192.35,284,316,73,"chrys","#ffbb79","#fff1d3"],
[192.35,468,396,47,"chrys","#ffbb79","#fff1d3"],
[192.35,748,404,60,"chrys","#ffbb79","#fff1d3"],
[192.42,884,404,49,"chrys","#ffbb79","#fff1d3"],
[194.15,292,356,61,"chrys","#ffbb79","#fff1d3"],
[194.245,776,578,92,"mine","#ff581b",null],
[194.29,108,348,64,"chrys","#ffbb79","#fff1d3"],
[194.35,628,476,28,"chrys","#ffbb79","#fff1d3"],
[194.42,772,388,63,"chrys","#ffbb79","#fff1d3"],
[194.45,932,404,49,"chrys","#ffbb79","#fff1d3"],
[195.32,132,356,71,"chrys","#ffbb79","#fff1d3"],
[195.35,540,364,63,"chrys","#ffbb79","#fff1d3"],
[195.35,652,356,59,"chrys","#ffbb79","#fff1d3"],
[195.45,780,340,64,"chrys","#ffbb79","#fff1d3"],
[195.45,868,332,72,"chrys","#ffbb79","#fff1d3"],
[195.745,604,578,92,"mine","#ff7761",null],
[195.745,776,578,92,"mine","#ff756e",null],
[196.145,438,578,64,"fan","#ff8587",null],
[196.345,914,578,80,"fan","#ff837d",null],
[196.56,1276,380,62,"chrys","#ffbb79","#fff1d3"],
[196.645,1169,578,92,"mine","#ff9582",null],
[196.745,235,578,64,"fan","#ffafa1",null],
[196.745,1050,578,92,"mine","#ff9a94",null],
[196.945,32,578,64,"fan","#ffb17c",null],
[197.445,604,578,88,"fan","#ffa69b",null],
[197.445,776,578,92,"mine","#ffc1ac",null],
[197.845,438,578,92,"mine","#ffc6ad",null],
[197.85,812,436,41,"chrys","#ffbb79","#fff1d3"],
[197.86,1052,372,72,"chrys","#ffbb79","#fff1d3"],
[197.89,900,380,58,"chrys","#ffbb79","#fff1d3"],
[198.045,32,578,64,"fan","#ffb575",null],
[198.045,914,578,92,"mine","#dcffae",null],
[198.345,1169,578,92,"mine","#ffedab",null],
[198.445,235,578,72,"fan","#ffbba7",null],
[198.445,1050,578,92,"mine","#fff2b9",null],
[198.72,356,372,64,"chrys","#ffbb79","#fff1d3"],
[198.72,612,284,87,"chrys","#ffbb79","#fff1d3"],
[198.79,228,364,68,"chrys","#ffbb79","#fff1d3"],
[198.79,468,300,99,"chrys","#ffbb79","#fff1d3"],
[198.82,1108,324,90,"chrys","#ffbb79","#fff1d3"],
[198.89,4,356,59,"chrys","#ffbb79","#fff1d3"],
[198.92,148,348,75,"chrys","#ffbb79","#fff1d3"],
[199.145,604,578,64,"fan","#ffa995",null],
[199.145,776,578,92,"mine","#ffa993",null],
[199.445,32,578,72,"fan","#ffba83",null],
[199.545,438,578,64,"fan","#ffaea3",null],
[199.745,914,578,56,"fan","#ff9872",null],
[200.045,1169,578,92,"mine","#ff827e",null],
[200.06,780,404,47,"chrys","#ffbb79","#fff1d3"],
[200.09,1164,436,47,"chrys","#ffbb79","#fff1d3"],
[200.145,235,578,64,"fan","#ffc1ad",null],
[200.145,1050,578,92,"mine","#ff9d97",null],
[200.22,620,412,52,"chrys","#ffbb79","#fff1d3"],
[200.26,1044,444,40,"chrys","#ffbb79","#fff1d3"],
[200.845,604,578,92,"mine","#ff847d",null],
[200.845,776,578,92,"mine","#ffdcb0",null],
[200.89,444,372,68,"peony","#467fff","#ff2865"],
[201.02,876,372,80,"peony","#467fff","#ff2865"],
[201.245,438,578,92,"mine","#ffafa6",null],
[201.445,914,578,92,"mine","#ffeaad",null],
[201.52,268,388,59,"peony","#467fff","#ff2865"],
[201.52,340,396,68,"peony","#467fff","#ff2865"],
[201.62,148,356,62,"peony","#467fff","#ff2865"],
[201.745,1169,578,92,"mine","#ff6c7b",null],
[201.845,235,578,72,"fan","#ffc1b0",null],
[201.845,1050,578,92,"mine","#ffd1b6",null],
[201.945,32,578,72,"fan","#ffbb86",null],
[202.06,780,404,64,"peony","#467fff","#ff2865"],
[202.545,604,578,92,"mine","#ffbdb7",null],
[202.545,776,578,92,"mine","#ffc9af",null],
[202.72,1132,388,68,"peony","#467fff","#ff2865"],
[202.92,492,364,72,"peony","#467fff","#ff2865"],
[202.92,620,300,72,"peony","#467fff","#ff2865"],
[202.945,438,578,92,"mine","#ffbbac",null],
[203.09,276,348,64,"peony","#467fff","#ff2865"],
[203.145,914,578,92,"mine","#ffd8a0",null],
[203.19,44,420,76,"peony","#467fff","#ff2865"],
[203.19,124,372,72,"peony","#467fff","#ff2865"],
[203.22,1268,396,62,"peony","#467fff","#ff2865"],
[203.345,32,578,72,"fan","#ffc399",null],
[203.445,1169,578,48,"fan","#ffc4a9",null],
[203.545,235,578,56,"fan","#ffc1af",null],
[203.545,1050,578,56,"fan","#ffc4b4",null],
[204.19,252,316,68,"peony","#467fff","#ff2865"],
[204.245,604,578,104,"fan","#ff9b90",null],
[204.245,776,578,56,"fan","#ffb7a9",null],
[204.26,908,324,64,"peony","#467fff","#ff2865"],
[204.39,444,308,72,"peony","#467fff","#ff2865"],
[204.46,140,300,62,"peony","#467fff","#ff2865"],
[204.46,1132,364,68,"peony","#467fff","#ff2865"],
[204.49,996,356,68,"peony","#467fff","#ff2865"],
[204.49,1276,348,62,"peony","#467fff","#ff2865"],
[204.645,438,578,80,"fan","#ffb2a6",null],
[204.845,914,578,72,"fan","#ff8b76",null],
[205.02,676,364,59,"peony","#467fff","#ff2865"],
[205.045,32,578,64,"fan","#ffc08e",null],
[205.145,1169,578,48,"fan","#ffbba6",null],
[205.245,235,578,64,"fan","#ffbba9",null],
[205.245,1050,578,48,"fan","#ffbfb8",null],
[205.945,604,578,80,"fan","#ff9f97",null],
[205.945,776,578,64,"fan","#ffbaaa",null],
[206.26,148,300,59,"peony","#467fff","#ff2865"],
[206.29,1236,340,74,"peony","#467fff","#ff2865"],
[206.345,438,578,80,"fan","#ffbcb1",null],
[206.39,628,348,72,"peony","#467fff","#ff2865"],
[206.39,756,332,70,"peony","#467fff","#ff2865"],
[206.46,468,316,68,"peony","#467fff","#ff2865"],
[206.49,260,276,80,"peony","#467fff","#ff2865"],
[206.49,1164,348,59,"peony","#467fff","#ff2865"],
[206.545,914,578,72,"fan","#ff9685",null],
[206.745,32,578,64,"fan","#ffbe89",null],
[206.845,1169,578,48,"fan","#ffc7bd",null],
[206.945,235,578,64,"fan","#ffc4b0",null],
[206.945,1050,578,56,"fan","#ffbeb7",null],
[207.645,604,578,92,"mine","#ffa59b",null],
[207.645,776,578,92,"mine","#ffc6ca",null],
[208.058,438,578,80,"fan","#ffc0ba",null],
[208.258,914,578,92,"mine","#ffaba6",null],
[208.263,764,404,62,"peony","#467fff","#ff2865"],
[208.263,1052,420,70,"peony","#467fff","#ff2865"],
[208.263,1276,428,78,"peony","#467fff","#ff2865"],
[208.333,100,396,68,"peony","#467fff","#ff2865"],
[208.333,620,372,64,"peony","#467fff","#ff2865"],
[208.333,1172,388,80,"peony","#467fff","#ff2865"],
[208.363,300,380,70,"peony","#467fff","#ff2865"],
[208.433,484,388,74,"peony","#467fff","#ff2865"],
[208.458,32,578,64,"fan","#ffc69e",null],
[208.558,1169,578,48,"fan","#ffc5b4",null],
[208.573,900,412,68,"peony","#467fff","#ff2865"],
[208.658,235,578,64,"fan","#ffc5b1",null],
[208.658,1050,578,92,"mine","#ffc9c7",null],
[209.358,604,578,92,"mine","#ffa89f",null],
[209.358,776,578,92,"mine","#ff7098",null],
[209.433,1092,396,66,"peony","#467fff","#ff2865"],
[209.563,324,380,76,"peony","#467fff","#ff2865"],
[209.958,914,578,92,"mine","#ff4d90",null],
[210.003,868,356,64,"peony","#467fff","#ff2865"],
[210.003,1020,356,59,"peony","#467fff","#ff2865"],
[210.003,1252,356,59,"peony","#467fff","#ff2865"],
[210.058,1274,578,92,"mine","#ffa5be",null],
[210.158,32,578,72,"fan","#ffb687",null],
[210.163,732,332,64,"peony","#467fff","#ff2865"],
[210.358,1050,578,92,"mine","#ff7ca2",null],
[210.363,452,372,62,"peony","#467fff","#ff2865"],
[210.403,92,292,66,"peony","#467fff","#ff2865"],
[210.403,252,292,70,"peony","#467fff","#ff2865"],
[210.933,588,292,62,"peony","#467fff","#ff2865"],
[212.163,1220,420,76,"peony","#467fff","#ff2865"],
[212.303,500,388,70,"peony","#467fff","#ff2865"],
[212.503,316,300,66,"peony","#467fff","#ff2865"],
[212.933,1004,380,70,"peony","#467fff","#ff2865"],
[213.303,84,300,76,"peony","#467fff","#ff2865"],
[213.303,852,340,78,"peony","#467fff","#ff2865"],
[213.463,748,348,74,"peony","#467fff","#ff2865"],
[213.463,1228,364,76,"peony","#467fff","#ff2865"],
[213.503,444,340,62,"peony","#467fff","#ff2865"],
[213.558,604,578,92,"mine","#ff1b3d",null],
[213.558,776,578,92,"mine","#ff1b36",null],
[213.603,292,308,59,"peony","#467fff","#ff2865"],
[213.603,612,348,62,"peony","#467fff","#ff2865"],
[215.403,148,292,122,"peony","#ff2865","#467fff"],
[216.133,292,332,117,"peony","#ff2865","#467fff"],
[216.258,604,578,92,"mine","#ff1b76",null],
[216.263,460,316,130,"peony","#ff2865","#467fff"],
[216.303,876,372,136,"peony","#ff2865","#467fff"],
[216.358,776,578,92,"mine","#ff1b5c",null],
[216.358,914,578,92,"mine","#ff1b48",null],
[216.363,780,364,136,"peony","#ff2865","#467fff"],
[216.363,1164,372,136,"peony","#ff2865","#467fff"],
[216.503,1268,372,122,"peony","#ff2865","#467fff"],
[216.603,68,316,103,"peony","#ff2865","#467fff"],
[216.673,604,356,134,"peony","#ff2865","#467fff"],
[216.903,1012,332,113,"peony","#ff2865","#467fff"],
[218.033,348,348,134,"peony","#ff2865","#467fff"],
[218.973,1164,428,136,"peony","#ff2865","#467fff"],
[219.073,276,396,117,"peony","#ff2865","#467fff"],
[219.158,604,578,92,"mine","#ff4daa",null],
[219.158,776,578,92,"mine","#ff1b7a",null],
[219.203,892,420,105,"peony","#ff2865","#467fff"],
[219.303,732,348,124,"peony","#ff2865","#467fff"],
[219.358,914,578,92,"mine","#ff1b72",null],
[219.363,1012,356,130,"peony","#ff2865","#467fff"],
[219.403,52,364,103,"peony","#ff2865","#467fff"],
[219.403,604,292,126,"peony","#ff2865","#467fff"],
[219.433,260,300,138,"peony","#ff2865","#467fff"],
[219.603,1268,364,119,"peony","#ff2865","#467fff"],
[219.633,876,348,124,"peony","#ff2865","#467fff"],
[220.433,1164,372,109,"peony","#ff2865","#467fff"],
[220.503,228,412,103,"peony","#ff2865","#467fff"],
[220.663,564,404,113,"peony","#ff2865","#467fff"],
[220.863,1260,428,115,"peony","#ff2865","#467fff"],
[221.258,604,578,92,"mine","#dfd1ff",null],
[221.503,4,372,128,"peony","#ff2865","#467fff"],
[221.658,438,578,92,"mine","#eed3ff",null],
[221.858,776,578,92,"mine","#c5c6ff",null],
[222.073,892,444,132,"peony","#ff2865","#467fff"],
[222.173,100,388,132,"peony","#ff2865","#467fff"],
[222.173,612,428,117,"peony","#ff2865","#467fff"],
[222.173,772,404,132,"peony","#ff2865","#467fff"],
[222.173,1148,420,136,"peony","#ff2865","#467fff"],
[222.273,268,396,107,"peony","#ff2865","#467fff"],
[222.273,1044,420,132,"peony","#ff2865","#467fff"],
[222.373,484,396,136,"peony","#ff2865","#467fff"],
[223.258,776,578,92,"mine","#ff97ab",null],
[223.533,188,396,111,"peony","#ff2865","#467fff"],
[223.533,1188,364,126,"peony","#ff2865","#467fff"],
[223.563,564,372,134,"peony","#ff2865","#467fff"],
[223.633,812,332,115,"peony","#ff2865","#467fff"],
[223.933,460,412,42,"glitter","#39fc99","#ddf7ff"],
[224.163,92,364,59,"glitter","#39fc99","#ddf7ff"],
[224.258,604,578,92,"mine","#a8ffaa",null],
[224.358,914,578,92,"mine","#68ff7f",null],
[224.458,235,578,92,"mine","#fdffe0",null],
[224.458,438,578,92,"mine","#e5ffd9",null],
[224.458,1050,578,92,"mine","#88ff89",null],
[224.458,1169,578,92,"mine","#6bff89",null],
[224.633,252,420,44,"glitter","#39fc99","#ddf7ff"],
[224.858,32,578,92,"mine","#ffde85",null],
[224.958,776,578,92,"mine","#77ff8e",null],
[225.063,460,444,33,"glitter","#39fc99","#ddf7ff"],
[225.163,92,436,39,"glitter","#39fc99","#ddf7ff"],
[225.203,452,308,87,"glitter","#39fc99","#ddf7ff"],
[225.333,620,308,78,"glitter","#39fc99","#ddf7ff"],
[225.473,52,292,77,"glitter","#39fc99","#ddf7ff"],
[225.503,268,292,92,"glitter","#39fc99","#ddf7ff"],
[225.533,756,364,63,"glitter","#39fc99","#ddf7ff"],
[225.733,1068,372,62,"glitter","#39fc99","#ddf7ff"],
[225.833,908,292,81,"glitter","#39fc99","#ddf7ff"],
[225.833,1268,444,44,"glitter","#39fc99","#ddf7ff"],
[225.958,604,578,48,"fan","#ff7197",null],
[226.058,914,578,92,"mine","#ff8b99",null],
[226.533,212,300,95,"glitter","#39fc99","#ddf7ff"],
[226.563,172,404,51,"glitter","#39fc99","#ddf7ff"],
[226.658,776,578,92,"mine","#77ff98",null],
[227.033,372,444,33,"glitter","#39fc99","#ddf7ff"],
[227.063,484,380,58,"glitter","#39fc99","#ddf7ff"],
[227.133,380,300,78,"glitter","#39fc99","#ddf7ff"],
[227.158,235,578,48,"fan","#acffce",null],
[227.163,908,372,55,"glitter","#39fc99","#ddf7ff"],
[227.358,1169,578,92,"mine","#77ff96",null],
[227.458,914,578,92,"mine","#50ff84",null],
[227.558,1050,578,92,"mine","#6cff88",null],
[227.633,1172,476,28,"glitter","#39fc99","#ddf7ff"],
[227.658,438,578,92,"mine","#73ffab",null],
[227.833,620,436,37,"glitter","#39fc99","#ddf7ff"],
[227.958,604,578,92,"mine","#51ff91",null],
[228.033,124,372,55,"glitter","#39fc99","#ddf7ff"],
[228.158,32,578,72,"fan","#ffed92",null],
[228.163,276,428,51,"glitter","#39fc99","#ddf7ff"],
[228.233,476,420,42,"glitter","#39fc99","#ddf7ff"],
[228.358,776,578,92,"mine","#70ff8c",null],
[228.958,604,578,92,"mine","#a7ffb2",null],
[229.063,612,452,30,"glitter","#39fc99","#ddf7ff"],
[229.363,860,388,61,"glitter","#39fc99","#ddf7ff"],
[229.558,1050,578,92,"mine","#75ff90",null],
[229.763,1244,412,48,"glitter","#39fc99","#ddf7ff"],
[229.858,914,578,92,"mine","#58ff76",null],
[229.873,604,300,101,"glitter","#39fc99","#ddf7ff"],
[229.973,1132,316,83,"glitter","#39fc99","#ddf7ff"],
[230.058,776,578,92,"mine","#51ff82",null],
[230.063,276,388,53,"glitter","#39fc99","#ddf7ff"],
[230.103,180,396,59,"glitter","#39fc99","#ddf7ff"],
[230.258,235,578,92,"mine","#98ffc1",null],
[230.258,1169,578,92,"mine","#62ff7d",null],
[230.263,92,388,55,"glitter","#39fc99","#ddf7ff"],
[230.358,438,578,92,"mine","#b0ffc8",null],
[230.363,476,420,46,"glitter","#39fc99","#ddf7ff"],
[230.373,212,276,110,"glitter","#39fc99","#ddf7ff"],
[230.673,868,300,91,"glitter","#39fc99","#ddf7ff"],
[230.858,604,578,92,"mine","#3eff8a",null],
[231.558,914,578,92,"mine","#faffeb",null],
[231.963,932,356,65,"glitter","#39fc99","#ddf7ff"],
[232.058,32,578,72,"fan","#ffc96d",null],
[232.233,788,300,74,"glitter","#39fc99","#ddf7ff"],
[232.263,92,324,67,"glitter","#39fc99","#ddf7ff"],
[232.303,364,284,81,"glitter","#39fc99","#ddf7ff"],
[232.458,776,578,92,"mine","#35ff74",null],
[232.558,604,578,92,"mine","#89ffa3",null],
[232.663,596,428,47,"glitter","#39fc99","#ddf7ff"],
[232.873,1036,284,79,"glitter","#39fc99","#ddf7ff"],
[233.058,438,578,92,"mine","#b7ffc9",null],
[233.058,1169,578,92,"mine","#6aff6c",null],
[233.158,1050,578,92,"mine","#80ff8e",null],
[233.258,914,578,92,"mine","#58ff7e",null],
[233.463,276,420,44,"glitter","#39fc99","#ddf7ff"],
[233.603,28,300,91,"glitter","#39fc99","#ddf7ff"],
[234.063,484,444,38,"glitter","#39fc99","#ddf7ff"],
[234.158,776,578,92,"mine","#24ff70",null],
[234.258,604,578,92,"mine","#cfffd9",null],
[235.058,32,578,48,"fan","#ffdd9c",null],
[235.458,604,578,48,"fan","#ffecce",null],
[235.503,444,284,106,"glitter","#39fc99","#ddf7ff"],
[235.973,132,252,115,"chrys","#fff1d3",null],
[236.173,996,340,111,"chrys","#fff1d3",null],
[236.373,724,300,140,"chrys","#fff1d3",null],
[236.573,1252,324,127,"chrys","#fff1d3",null],
[236.773,364,244,104,"chrys","#fff1d3",null],
[237.073,468,380,106,"chrys","#fff1d3",null],
[237.403,548,340,127,"chrys","#fff1d3",null],
[237.403,1076,332,115,"chrys","#fff1d3",null],
[237.473,940,356,127,"chrys","#fff1d3",null],
[237.703,644,292,104,"chrys","#fff1d3",null],
[237.903,732,388,125,"chrys","#fff1d3",null],
[238.003,284,300,113,"chrys","#fff1d3",null],
[238.263,1068,420,125,"chrys","#fff1d3",null],
[238.273,1276,396,132,"chrys","#fff1d3",null],
[238.558,604,578,92,"mine","#ffe0d6",null],
[238.573,372,412,132,"chrys","#fff1d3",null],
[238.703,924,308,121,"chrys","#fff1d3",null],
[238.773,60,172,136,"chrys","#fff1d3",null],
[238.773,252,388,127,"chrys","#fff1d3",null],
[238.873,1116,292,130,"chrys","#fff1d3",null],
[238.903,644,380,125,"chrys","#fff1d3",null],
[239.963,316,356,106,"chrys","#fff1d3",null],
[239.963,604,364,109,"chrys","#fff1d3",null],
[240.033,484,356,113,"chrys","#fff1d3",null],
[240.163,76,348,104,"chrys","#fff1d3",null],
[240.163,748,388,142,"chrys","#fff1d3",null],
[240.263,1188,412,132,"chrys","#fff1d3",null],
[240.463,1044,396,115,"chrys","#fff1d3",null],
[240.573,900,380,130,"chrys","#fff1d3",null],
[241.863,44,324,104,"chrys","#fff1d3",null],
[241.933,68,420,134,"chrys","#fff1d3",null],
[242.063,1228,348,106,"chrys","#fff1d3",null],
[242.163,1012,340,109,"chrys","#fff1d3",null],
[242.263,580,332,104,"chrys","#fff1d3",null],
[242.373,748,324,125,"chrys","#fff1d3",null],
[242.558,776,578,92,"mine","#ff9196",null],
[242.558,914,578,92,"mine","#ff8d90",null],
[242.563,468,340,104,"chrys","#fff1d3",null],
[242.758,604,578,92,"mine","#ff948a",null],
[242.763,268,300,67,"glitter","#ffc2c9","#39fc99"],
[243.763,1164,420,67,"glitter","#ffaea0","#39fc99"],
[243.863,116,356,60,"glitter","#ffcfc1","#39fc99"],
[243.963,1276,396,65,"glitter","#ffa393","#39fc99"],
[244.163,476,372,58,"glitter","#ffa8b5","#39fc99"],
[244.333,756,420,67,"glitter","#ffa8a8","#39fc99"],
[244.463,316,340,69,"glitter","#ffc6cf","#39fc99"],
[244.463,1076,388,67,"glitter","#ffa898","#39fc99"],
[244.563,628,340,62,"glitter","#ffc1c9","#39fc99"],
[244.763,932,396,71,"glitter","#ffccd3","#39fc99"],
[246.163,228,300,67,"glitter","#ffd1d3","#39fc99"],
[246.233,900,340,60,"glitter","#ffaeb5","#39fc99"],
[246.263,124,292,65,"glitter","#ffcbbc","#39fc99"],
[246.263,988,332,65,"glitter","#ffb2b5","#39fc99"],
[246.358,776,578,92,"mine","#ff818b",null],
[246.358,914,578,92,"mine","#ff9598",null],
[246.363,1164,388,67,"glitter","#ffb2ae","#39fc99"],
[246.363,1276,356,58,"glitter","#ffc3be","#39fc99"],
[246.563,452,308,60,"glitter","#ffb0ba","#39fc99"],
[246.563,724,316,60,"glitter","#ffb2b6","#39fc99"],
[250.158,776,578,92,"mine","#ff2860",null],
[250.163,1060,428,58,"glitter","#fff7b5","#39fc99"],
[250.258,914,578,92,"mine","#ff1b22",null],
[250.333,908,404,60,"glitter","#fffdd6","#39fc99"],
[250.358,1050,578,92,"mine","#ff484a",null],
[250.363,780,396,69,"glitter","#fffdd1","#39fc99"],
[250.373,636,380,58,"glitter","#f5ffd0","#39fc99"],
[250.403,1148,436,69,"glitter","#ffefac","#39fc99"],
[250.403,1276,412,60,"glitter","#ffd475","#39fc99"],
[250.433,452,420,73,"glitter","#e2ffcc","#39fc99"],
[250.458,438,578,92,"mine","#ff3f6e",null],
[250.458,1169,578,92,"mine","#ff372a",null],
[250.633,92,404,69,"glitter","#fff3be","#39fc99"],
[250.633,300,388,58,"glitter","#f8ffde","#39fc99"],
[250.858,235,578,48,"fan","#ff686a",null],
[251.058,1274,578,72,"fan","#ff1b1b",null],
[251.258,32,578,72,"fan","#ff8446",null],
[252.158,438,578,48,"fan","#ff2e74",null],
[252.158,776,578,92,"mine","#ff1b44",null],
[252.158,914,578,92,"mine","#ff1b2c",null],
[252.258,235,578,48,"fan","#ff4166",null],
[252.258,1050,578,92,"mine","#ff1b39",null],
[252.358,1169,578,92,"mine","#ff1b31",null],
[252.363,348,428,68,"ring","#fff1d3","#ff2145"],
[252.558,32,578,48,"fan","#ff6354",null],
[253.433,476,372,59,"ring","#fff1d3","#ff2145"],
[253.433,1148,404,51,"ring","#fff1d3","#ff2145"],
[253.463,652,364,51,"ring","#fff1d3","#ff2145"],
[253.533,100,372,55,"ring","#fff1d3","#ff2145"],
[253.663,940,412,57,"ring","#fff1d3","#ff2145"],
[253.663,1012,444,51,"ring","#fff1d3","#ff2145"],
[253.733,292,412,57,"ring","#fff1d3","#ff2145"],
[253.733,788,420,57,"ring","#fff1d3","#ff2145"],
[253.858,776,578,92,"mine","#ff1f56",null],
[253.858,914,578,92,"mine","#ff1b32",null],
[253.958,1050,578,92,"mine","#ff1b23",null],
[254.258,604,578,92,"mine","#ffb124",null],
[254.458,438,578,48,"fan","#ff467a",null],
[254.658,1169,578,92,"mine","#ff1b35",null],
[254.958,235,578,48,"fan","#ff2d5b",null],
[255.158,32,578,48,"fan","#ff4b40",null],
[255.158,1274,578,72,"fan","#ff1b1b",null],
[255.858,776,578,92,"mine","#ffbcab",null],
[255.958,914,578,92,"mine","#f7e5ff",null],
[256.073,1156,412,51,"ring","#fff1d3","#ff2145"],
[256.258,1274,578,48,"fan","#ff561b",null],
[256.358,235,578,48,"fan","#ffa52a",null],
[256.463,1068,396,68,"ring","#fff1d3","#ff2145"],
[256.533,52,340,49,"ring","#fff1d3","#ff2145"],
[256.558,438,578,92,"mine","#ffa83e",null],
[256.633,308,348,53,"ring","#fff1d3","#ff2145"],
[256.633,628,372,49,"ring","#fff1d3","#ff2145"],
[256.658,604,578,92,"mine","#ffb11b",null],
[256.663,884,420,53,"ring","#fff1d3","#ff2145"],
[257.158,1050,578,92,"mine","#ff781b",null],
[257.258,1169,578,92,"mine","#ff851b",null],
[257.358,1274,578,104,"fan","#ff621b",null],
[257.558,776,578,92,"mine","#ffac1b",null],
[258.158,32,578,48,"fan","#ff971b",null],
[258.258,235,578,56,"fan","#ffa61b",null],
[258.358,438,578,92,"mine","#ffa222",null],
[258.358,604,578,92,"mine","#ffaa1b",null],
[258.558,914,578,92,"mine","#ff8e1b",null],
[258.858,1050,578,92,"mine","#ff5f1b",null],
[258.958,1169,578,92,"mine","#ff721b",null],
[259.058,1274,578,92,"mine","#ff431b",null],
[259.258,776,578,92,"mine","#ffaa1b",null],
[260.033,868,404,68,"ring","#fff1d3","#ff2145"],
[260.058,235,578,56,"fan","#ff9f1b",null],
[260.058,604,578,92,"mine","#ff1b3e",null],
[260.058,914,578,92,"mine","#ff861b",null],
[260.133,108,380,49,"ring","#fff1d3","#ff2145"],
[260.133,316,324,55,"ring","#fff1d3","#ff2145"],
[260.358,438,578,92,"mine","#ff9622",null],
[260.358,1169,578,92,"mine","#ff651b",null],
[260.458,32,578,48,"fan","#ff931b",null],
[260.458,1050,578,92,"mine","#ff681b",null],
[262.263,932,292,51,"ring","#fff1d3","#ff2145"],
[262.263,1020,372,68,"ring","#fff1d3","#ff2145"],
[262.303,1116,348,49,"ring","#fff1d3","#ff2145"],
[262.333,636,332,53,"ring","#fff1d3","#ff2145"],
[262.358,604,578,92,"mine","#ff7e71",null],
[262.358,776,578,92,"mine","#ff3528",null],
[262.358,914,578,92,"mine","#ff3522",null],
[262.358,1050,578,92,"mine","#ff401f",null],
[262.363,1276,364,49,"ring","#fff1d3","#ff2145"],
[262.433,284,260,59,"ring","#fff1d3","#ff2145"],
[262.433,444,324,49,"ring","#fff1d3","#ff2145"],
[262.933,92,308,53,"ring","#fff1d3","#ff2145"],
[265.258,604,578,48,"fan","#ff97c5",null],
[265.358,235,578,72,"fan","#ffc6ad",null],
[265.358,438,578,48,"fan","#ffaccd",null],
[265.358,776,578,48,"fan","#ff7ec3",null],
[265.358,914,578,48,"fan","#ff82c5",null],
[265.373,876,356,53,"ring","#fff1d3","#ff2145"],
[265.463,276,396,49,"ring","#fff1d3","#ff2145"],
[265.473,460,420,53,"ring","#fff1d3","#ff2145"],
[265.473,1164,436,59,"ring","#fff1d3","#ff2145"],
[265.658,32,578,72,"fan","#ffcc8a",null],
[265.773,612,388,49,"ring","#fff1d3","#ff2145"],
[266.073,732,260,64,"ring","#fff1d3","#ff2145"],
[266.503,140,396,62,"ring","#fff1d3","#ff2145"],
[266.558,1169,578,92,"mine","#ff7e7b",null],
[266.733,1116,404,51,"ring","#fff1d3","#ff2145"],
[266.873,1196,380,59,"ring","#fff1d3","#ff2145"],
[266.958,604,578,48,"fan","#ffafc7",null],
[266.973,852,364,74,"palm","#ffbb79","#fff1d3"],
[267.058,235,578,72,"fan","#ffd1cb",null],
[267.058,438,578,72,"fan","#ffbddd",null],
[267.058,776,578,48,"fan","#ffa5cc",null],
[267.058,914,578,48,"fan","#ff9ec4",null],
[267.058,1050,578,72,"fan","#ff625a",null],
[267.173,1276,444,89,"palm","#ffbb79","#fff1d3"],
[267.273,444,420,74,"palm","#ffbb79","#fff1d3"],
[267.373,1028,420,77,"palm","#ffbb79","#fff1d3"],
[267.563,68,356,77,"palm","#ffbb79","#fff1d3"],
[267.773,284,388,74,"palm","#ffbb79","#fff1d3"],
[267.873,580,380,89,"palm","#ffbb79","#fff1d3"],
[268.033,892,348,74,"palm","#ffbb79","#fff1d3"],
[268.173,660,356,74,"palm","#ffbb79","#fff1d3"],
[268.173,1116,348,79,"palm","#ffbb79","#fff1d3"],
[268.273,236,268,85,"palm","#ffbb79","#fff1d3"],
[268.758,235,578,48,"fan","#ffd7cf",null],
[268.758,438,578,48,"fan","#ffc8e1",null],
[268.758,776,578,48,"fan","#ff99d2",null],
[268.758,914,578,48,"fan","#ffadcc",null],
[269.003,764,260,77,"palm","#ffbb79","#fff1d3"],
[269.158,32,578,48,"fan","#ffcf9e",null],
[269.273,596,372,83,"palm","#ffbb79","#fff1d3"],
[269.303,444,412,74,"palm","#ffbb79","#fff1d3"],
[269.458,604,578,48,"fan","#ffa2c9",null],
[269.473,692,348,77,"palm","#ffbb79","#fff1d3"],
[269.473,868,380,81,"palm","#ffbb79","#fff1d3"],
[269.573,276,380,74,"palm","#ffbb79","#fff1d3"],
[269.663,60,348,79,"palm","#ffbb79","#fff1d3"],
[269.858,1050,578,72,"fan","#ffa278",null],
[270.373,1220,460,95,"palm","#ffbb79","#fff1d3"],
[270.458,235,578,48,"fan","#ffdecc",null],
[270.458,438,578,48,"fan","#ffc2d7",null],
[270.458,776,578,92,"mine","#ffb9d3",null],
[270.458,914,578,48,"fan","#ffa9d9",null],
[270.458,1169,578,72,"fan","#ff7769",null],
[270.858,32,578,72,"fan","#ffcd89",null],
[270.973,1124,364,81,"palm","#ffbb79","#fff1d3"],
[271.158,604,578,92,"mine","#ffb7ce",null],
[271.173,724,316,81,"palm","#ffbb79","#fff1d3"],
[271.173,1092,436,74,"palm","#ffbb79","#fff1d3"],
[271.203,524,428,74,"palm","#ffbb79","#fff1d3"],
[271.258,1050,578,48,"fan","#ff7a22",null],
[271.373,356,316,74,"palm","#ffbb79","#fff1d3"],
[271.373,972,420,102,"palm","#ffbb79","#fff1d3"],
[271.463,268,292,81,"palm","#ffbb79","#fff1d3"],
[271.563,12,364,74,"palm","#ffbb79","#fff1d3"],
[271.563,140,396,79,"palm","#ffbb79","#fff1d3"],
[271.673,236,380,74,"palm","#ffbb79","#fff1d3"],
[271.703,828,268,74,"palm","#ffbb79","#fff1d3"],
[271.703,884,356,77,"palm","#ffbb79","#fff1d3"],
[271.958,32,578,72,"fan","#ffc189",null],
[272.073,340,428,74,"palm","#ffbb79","#fff1d3"],
[272.158,776,578,92,"mine","#ffa11b",null],
[272.158,914,578,92,"mine","#ffe084",null],
[272.158,1169,578,92,"mine","#ff6327",null],
[272.173,1108,284,79,"palm","#ffbb79","#fff1d3"],
[272.858,604,578,92,"mine","#ff8965",null],
[272.958,1050,578,92,"mine","#ff701b",null],
[273.258,235,578,48,"fan","#ffd8e3",null],
[273.273,220,228,74,"palm","#ffbb79","#fff1d3"],
[273.473,20,340,74,"palm","#ffbb79","#fff1d3"],
[273.658,32,578,72,"fan","#ffc095",null],
[273.673,100,364,85,"palm","#ffbb79","#fff1d3"],
[273.858,776,578,92,"mine","#ff8c65",null],
[273.858,914,578,92,"mine","#ff851b",null],
[274.033,1108,444,87,"palm","#ffbb79","#fff1d3"],
[274.073,1124,348,83,"palm","#ffbb79","#fff1d3"],
[274.158,438,578,80,"fan","#ffbdd4",null],
[274.173,204,436,89,"palm","#ffbb79","#fff1d3"],
[274.173,508,428,83,"palm","#ffbb79","#fff1d3"],
[274.303,1220,420,74,"palm","#ffbb79","#fff1d3"],
[274.363,252,276,83,"palm","#ffbb79","#fff1d3"],
[274.403,332,380,77,"palm","#ffbb79","#fff1d3"],
[274.403,628,356,74,"palm","#ffbb79","#fff1d3"],
[274.473,692,428,83,"palm","#ffbb79","#fff1d3"],
[274.473,756,348,89,"palm","#ffbb79","#fff1d3"],
[274.558,604,578,92,"mine","#ffacc8",null],
[274.658,1050,578,92,"mine","#ffa998",null],
[274.733,988,420,83,"palm","#ffbb79","#fff1d3"],
[274.773,148,364,93,"palm","#ffbb79","#fff1d3"],
[274.958,235,578,48,"fan","#ffd7d4",null],
[274.963,28,364,74,"palm","#ffbb79","#fff1d3"],
[275.003,796,420,95,"palm","#ffbb79","#fff1d3"],
[275.163,1132,388,102,"palm","#ffbb79","#fff1d3"],
[275.173,412,340,87,"palm","#ffbb79","#fff1d3"],
[275.333,540,396,79,"palm","#ffbb79","#fff1d3"],
[275.358,1169,578,92,"mine","#ff876b",null],
[275.558,776,578,92,"mine","#ff9ab5",null],
[275.558,914,578,92,"mine","#ff4e4e",null],
[275.733,212,348,77,"palm","#ffbb79","#fff1d3"],
[275.858,438,578,80,"fan","#ffabb4",null],
[275.873,404,428,100,"palm","#ffbb79","#fff1d3"],
[275.958,32,578,72,"fan","#ffbf8f",null],
[275.973,316,396,85,"palm","#ffbb79","#fff1d3"],
[275.973,1276,420,89,"palm","#ffbb79","#fff1d3"],
[276.258,235,578,48,"fan","#ffa7ad",null],
[276.258,604,578,92,"mine","#ff8d81",null],
[276.273,156,420,98,"palm","#ffbb79","#fff1d3"],
[276.358,1050,578,92,"mine","#ff4025",null],
[276.563,620,316,100,"palm","#ffbb79","#fff1d3"],
[276.633,732,444,77,"palm","#ffbb79","#fff1d3"],
[276.773,260,204,74,"palm","#ffbb79","#fff1d3"],
[277.003,76,404,100,"palm","#ffbb79","#fff1d3"],
[277.033,1148,284,87,"palm","#ffbb79","#fff1d3"],
[277.058,1169,578,92,"mine","#ff451b",null],
[277.058,1274,578,92,"mine","#ff241b",null],
[277.063,1004,316,87,"palm","#ffbb79","#fff1d3"],
[277.203,100,244,95,"palm","#ffbb79","#fff1d3"],
[277.258,776,578,92,"mine","#ff6b6a",null],
[277.258,914,578,92,"mine","#ff6550",null],
[277.303,468,316,102,"palm","#ffbb79","#fff1d3"],
[277.363,292,364,77,"palm","#ffbb79","#fff1d3"],
[277.603,724,308,83,"palm","#ffbb79","#fff1d3"],
[277.758,438,578,72,"fan","#ff2830",null],
[277.903,852,300,97,"peony","#ff391b","#ff2865"],
[277.958,604,578,92,"mine","#ff1b1b",null],
[278.058,1050,578,92,"mine","#ff2a1b",null],
[278.958,776,578,92,"mine","#ff4e6b",null],
[278.958,914,578,92,"mine","#ff5f69",null],
[279.373,404,396,70,"peony","#ff8835","#ffbb79"],
[279.403,1276,372,64,"peony","#ff8257","#ff2865"],
[279.433,276,388,70,"peony","#ffae4c","#ffbb79"],
[279.433,1140,404,58,"peony","#ffab62","#ff2865"],
[279.458,1169,578,92,"mine","#ff7d38",null],
[279.463,772,356,68,"peony","#ff2260","#ff2865"],
[279.533,1044,420,53,"peony","#ff8942","#ff2865"],
[279.558,438,578,72,"fan","#ff8789",null],
[279.633,100,324,80,"peony","#ff5f1f","#ffbb79"],
[279.633,476,380,69,"peony","#ff8b1c","#ffbb79"],
[279.658,604,578,92,"mine","#ff5641",null],
[279.758,1050,578,92,"mine","#ff694f",null],
[280.203,900,340,75,"peony","#ff423f","#ff2865"],
[280.263,452,276,114,"peony","#ff791b","#ffbb79"],
[280.333,988,316,86,"peony","#ff6b46","#ff2865"],
[280.658,776,578,92,"mine","#ff344c",null],
[280.658,914,578,92,"mine","#ff4a40",null],
[280.833,252,292,113,"peony","#ff9d3d","#ffbb79"],
[280.973,620,372,77,"peony","#ff1b3d","#ffbb79"],
[281.033,756,276,98,"peony","#ff1b4a","#ff2865"],
[281.033,764,388,55,"peony","#ff1b36","#ff2865"],
[281.063,1180,396,62,"peony","#ffa05f","#ff2865"],
[281.103,1276,340,81,"peony","#ff1b36","#ff2865"],
[281.133,84,292,96,"peony","#ff2f40","#ffbb79"],
[281.158,1169,578,92,"mine","#ff7637",null],
[281.258,438,578,92,"mine","#ff8472",null],
[281.358,604,578,92,"mine","#ff3850",null],
[281.458,1050,578,92,"mine","#ff5946",null],
[281.563,460,404,62,"peony","#ff7633","#ffbb79"],
[281.733,276,404,54,"peony","#ff8c7e","#ffbb79"],
[282.058,235,578,72,"fan","#ff908a",null],
[282.358,776,578,92,"mine","#ff1b1b",null],
[282.803,628,388,74,"peony","#ff1b4c","#ffbb79"],
[282.833,92,276,106,"peony","#ff1b1e","#ffbb79"],
[282.958,438,578,48,"fan","#ff284d",null],
[283.063,68,436,56,"peony","#ff1b51","#ffbb79"],
[283.158,1050,578,92,"mine","#ff1b1d",null],
[283.163,1116,428,45,"peony","#ff7151","#ff2865"],
[283.203,252,316,77,"peony","#ff8780","#ffbb79"],
[283.258,1169,578,92,"mine","#ff321f",null],
[283.333,868,308,98,"peony","#ff1b1b","#ff2865"],
[283.458,914,578,92,"mine","#ff1b1b",null],
[283.473,1132,308,83,"peony","#ff1b1b","#ff2865"],
[283.473,1276,372,68,"peony","#ff5f23","#ff2865"],
[283.503,1020,316,83,"peony","#ff1b1b","#ff2865"],
[283.533,492,372,81,"peony","#ff4e46","#ffbb79"],
[283.533,620,300,83,"peony","#ff3950","#ffbb79"],
[283.733,484,260,105,"peony","#ff1b3d","#ffbb79"],
[284.463,1148,420,53,"peony","#ff8f31","#ff2865"],
[284.503,900,396,72,"peony","#ff2426","#ff2865"],
[284.563,276,364,62,"peony","#ffc37e","#ffbb79"],
[284.658,1169,578,92,"mine","#ff6321",null],
[284.733,68,284,115,"peony","#ff7c40","#ffbb79"],
[284.858,1050,578,92,"mine","#ff4c1b",null],
[284.873,1244,372,70,"peony","#ff852a","#ff2865"],
[284.973,252,276,117,"peony","#ffab5a","#ffbb79"],
[285.103,604,308,100,"peony","#ff4c2b","#ffbb79"],
[285.158,438,578,92,"mine","#ff744f",null],
[285.158,776,578,92,"mine","#ff1b36",null],
[285.158,914,578,92,"mine","#ff1b23",null],
[285.163,876,292,103,"peony","#ff2d1d","#ff2865"],
[285.358,604,578,72,"fan","#ff1b1b",null],
[285.403,444,316,98,"peony","#ff821c","#ffbb79"],
[285.503,748,308,106,"peony","#ff1b1b","#ff2865"],
[285.558,235,578,72,"fan","#ffb0af",null],
[285.603,460,428,49,"peony","#ff811b","#ffbb79"],
[285.633,1028,348,88,"peony","#ff6c1b","#ff2865"],
[285.663,788,396,53,"peony","#ff1b2e","#ff2865"],
[285.763,1140,388,55,"peony","#ff9230","#ff2865"],
[286.058,1274,578,92,"mine","#ff541b",null],
[286.303,644,388,59,"peony","#ff1b54","#ff2865"],
[286.358,1169,578,92,"mine","#ff6824",null],
[286.558,1050,578,92,"mine","#ff8e7a",null],
[286.633,260,396,58,"peony","#ffe095","#ffbb79"],
[286.858,438,578,48,"fan","#ff8f68",null],
[286.858,776,578,92,"mine","#ff1b4f",null],
[286.858,914,578,48,"fan","#ff1b5b",null],
[287.033,892,388,70,"peony","#ffc2c0","#ff2865"],
[287.258,235,578,48,"fan","#ffc8cb",null],
[287.263,636,388,61,"peony","#ff7fa4","#ff2865"],
[287.458,32,578,48,"fan","#ffbbf4",null],
[287.733,252,372,66,"peony","#ffe3a8","#ffbb79"],
[287.933,100,260,94,"peony","#ffaf9f","#ffbb79"],
[287.963,772,404,56,"peony","#ffc2bf","#ff2865"],
[288.058,1169,578,92,"mine","#ffb591",null],
[288.133,1236,348,88,"peony","#ffaf98","#ff2865"],
[288.203,420,276,102,"peony","#ffac85","#ffbb79"],
[288.258,1050,578,92,"mine","#ffbda3",null],
[288.333,1028,316,104,"peony","#ff9288","#ff2865"],
[288.433,724,284,115,"peony","#ff4457","#ff2865"],
[288.458,604,578,92,"mine","#ff778f",null],
[288.458,1274,578,92,"mine","#ffab7d",null],
[288.558,438,578,92,"mine","#ff9071",null],
[288.558,776,578,92,"mine","#ff99a7",null],
[288.558,914,578,92,"mine","#ff9d9f",null],
[288.673,84,452,36,"peony","#ffc2b9","#ffbb79"],
[289.233,252,452,38,"peony","#ffc4ae","#ffbb79"],
[289.503,764,436,41,"peony","#ff1b1b","#ff2865"],
[289.803,84,476,35,"peony","#ff9aad","#ffbb79"],
[289.873,1188,444,48,"peony","#ffdcc9","#ff2865"],
[289.903,612,428,51,"peony","#ff1b55","#ffbb79"],
[290.433,900,348,92,"peony","#ff1bc0","#ff2865"],
[292.558,32,578,91,"mine","#feffcc",null],
[292.558,235,578,91,"mine","#efffe3",null],
[292.658,438,578,91,"mine","#f9ffed",null],
[293.058,604,578,91,"mine","#fcffe2",null],
[293.458,776,578,91,"mine","#e5ffe6",null],
[293.658,914,578,91,"mine","#fff9f6",null],
[294.358,1169,578,91,"mine","#ffedc7",null],
[295.958,1050,578,91,"mine","#ffe9c1",null],
[296.058,1169,578,91,"mine","#ffe3b5",null],
[296.233,1028,372,32,"palm","#ffbb79",null],
[296.258,914,578,91,"mine","#ffe8dd",null],
[296.363,628,436,36,"palm","#ffbb79",null],
[296.373,116,356,41,"palm","#ffbb79",null],
[296.373,300,372,39,"palm","#ffbb79",null],
[296.458,776,578,91,"mine","#fff6e1",null],
[296.463,764,412,41,"palm","#ffbb79",null],
[296.463,1156,420,34,"palm","#ffbb79",null],
[296.558,604,578,91,"mine","#fffbde",null],
[296.758,438,578,91,"mine","#f3fff6",null],
[296.833,468,396,34,"palm","#ffbb79",null],
[297.158,235,578,91,"mine","#f4ffda",null],
[297.363,1132,340,39,"palm","#ffbb79",null],
[297.473,1044,332,32,"palm","#ffbb79",null],
[297.533,468,292,32,"palm","#ffbb79",null],
[297.533,636,308,36,"palm","#ffbb79",null],
[297.558,32,578,91,"mine","#fcffc1",null],
[297.633,124,260,36,"palm","#ffbb79",null],
[297.633,260,324,36,"palm","#ffbb79",null],
[297.633,1228,340,43,"palm","#ffbb79",null],
[297.703,724,308,34,"palm","#ffbb79",null],
[297.773,884,324,34,"palm","#ffbb79",null],
[297.958,914,578,91,"mine","#ffe7e6",null],
[298.258,604,578,91,"mine","#fff7d5",null],
[298.458,438,578,91,"mine","#fffee7",null],
[298.558,1169,578,91,"mine","#ffdfa9",null],
[298.758,1050,578,91,"mine","#fffcd5",null],
[298.858,235,578,91,"mine","#f0ffdb",null],
[298.858,1274,578,91,"mine","#ffc491",null],
[299.158,776,578,91,"mine","#f2ffe3",null],
[299.258,32,578,91,"mine","#ffffbd",null],
[299.273,1052,388,32,"palm","#ffbb79",null],
[299.333,100,372,39,"palm","#ffbb79",null],
[299.333,260,388,39,"palm","#ffbb79",null],
[299.433,620,420,41,"palm","#ffbb79",null],
[299.533,916,404,43,"palm","#ffbb79",null],
[299.533,1164,388,43,"palm","#ffbb79",null],
[299.533,1268,396,32,"palm","#ffbb79",null],
[299.573,460,348,32,"palm","#ffbb79",null],
[299.658,914,578,91,"mine","#feffee",null],
[299.958,604,578,91,"mine","#faffe1",null],
[300.158,438,578,91,"mine","#faffed",null],
[300.233,772,404,41,"palm","#ffbb79",null],
[300.258,1169,578,91,"mine","#fff1c2",null],
[300.458,32,578,91,"mine","#f9ffbe",null],
[300.458,1050,578,91,"mine","#fff7d1",null],
[300.558,235,578,91,"mine","#f8ffdd",null],
[300.858,776,578,91,"mine","#fffae0",null],
[301.233,620,300,39,"palm","#ffbb79",null],
[301.358,914,578,91,"mine","#ffd8cd",null],
[301.658,604,578,91,"mine","#ffdcc7",null],
[301.663,284,276,32,"palm","#ffbb79",null],
[301.663,1116,332,41,"palm","#ffbb79",null],
[301.758,1050,578,91,"mine","#ffd6bc",null],
[301.858,438,578,91,"mine","#ffe7dc",null],
[301.958,1169,578,91,"mine","#ffd9af",null],
[302.158,32,578,91,"mine","#ffe9b0",null],
[302.258,235,578,91,"mine","#ffe3c4",null],
[302.558,776,578,91,"mine","#ffddce",null],
[303.358,604,578,72,"fan","#fff2db",null],
[303.558,438,578,56,"fan","#fff2e7",null],
[303.758,914,578,48,"fan","#ffe0dc",null],
[303.858,32,578,48,"fan","#ffdc9f",null],
[303.858,1050,578,48,"fan","#ffddcf",null],
[303.958,235,578,56,"fan","#ffe9cc",null],
[303.958,1169,578,48,"fan","#ffd4ac",null],
[304.258,776,578,48,"fan","#ffebd9",null],
[306.363,620,380,83,"peony","#cd70ff","#ff2865"],
[306.363,772,412,91,"peony","#cd70ff","#ff2865"],
[306.363,908,404,89,"peony","#cd70ff","#ff2865"],
[306.363,1164,444,85,"peony","#cd70ff","#ff2865"],
[306.403,92,396,102,"peony","#cd70ff","#ff2865"],
[306.403,276,396,98,"peony","#cd70ff","#ff2865"],
[306.433,484,364,91,"peony","#cd70ff","#ff2865"],
[306.433,1044,412,85,"peony","#cd70ff","#ff2865"],
[306.533,1260,420,98,"peony","#cd70ff","#ff2865"],
[308.463,92,348,85,"peony","#cd70ff","#ff2865"],
[308.463,756,436,74,"peony","#cd70ff","#ff2865"],
[308.463,908,420,83,"peony","#cd70ff","#ff2865"],
[308.463,1036,412,85,"peony","#cd70ff","#ff2865"],
[308.463,1164,420,89,"peony","#cd70ff","#ff2865"],
[308.603,628,388,77,"peony","#cd70ff","#ff2865"],
[308.633,452,372,77,"peony","#cd70ff","#ff2865"],
[308.633,1276,428,74,"peony","#cd70ff","#ff2865"],
[308.703,268,380,74,"peony","#cd70ff","#ff2865"],
[310.063,1276,428,89,"peony","#cd70ff","#ff2865"],
[310.363,476,396,102,"peony","#cd70ff","#ff2865"],
[310.363,908,412,77,"peony","#cd70ff","#ff2865"],
[310.363,1036,428,74,"peony","#cd70ff","#ff2865"],
[310.463,284,396,89,"peony","#cd70ff","#ff2865"],
[310.463,772,396,74,"peony","#cd70ff","#ff2865"],
[310.533,84,380,87,"peony","#cd70ff","#ff2865"],
[310.673,628,404,83,"peony","#cd70ff","#ff2865"],
[310.763,1164,428,74,"peony","#cd70ff","#ff2865"],
[312.287,756,380,87,"peony","#cd70ff","#ff2865"],
[312.287,1044,380,89,"peony","#cd70ff","#ff2865"],
[312.357,908,404,83,"peony","#cd70ff","#ff2865"],
[312.387,100,404,91,"peony","#cd70ff","#ff2865"],
[312.487,460,380,77,"peony","#cd70ff","#ff2865"],
[312.487,1164,420,87,"peony","#cd70ff","#ff2865"],
[312.557,268,380,81,"peony","#cd70ff","#ff2865"],
[312.627,620,396,83,"peony","#cd70ff","#ff2865"],
[312.687,1276,436,85,"peony","#cd70ff","#ff2865"],
[314.787,84,308,39,"glitter","#ff2865","#fff1d3"],
[314.887,260,316,41,"glitter","#ff2865","#fff1d3"],
[314.887,604,316,39,"glitter","#ff2865","#fff1d3"],
[314.887,740,332,39,"glitter","#ff2865","#fff1d3"],
[314.887,1004,380,41,"glitter","#ff2865","#fff1d3"],
[315.087,452,332,39,"glitter","#ff2865","#fff1d3"],
[315.187,1124,380,39,"glitter","#ff2865","#fff1d3"],
[315.287,916,372,41,"glitter","#ff2865","#fff1d3"],
[315.487,1276,380,41,"glitter","#ff2865","#fff1d3"],
[316.357,132,308,51,"glitter","#ff2865","#fff1d3"],
[316.387,628,340,41,"glitter","#ff2865","#fff1d3"],
[316.387,1036,396,39,"glitter","#ff2865","#fff1d3"],
[316.457,308,316,39,"glitter","#ff2865","#fff1d3"],
[316.557,500,348,41,"glitter","#ff2865","#fff1d3"],
[316.757,908,380,49,"glitter","#ff2865","#fff1d3"],
[316.757,1132,404,43,"glitter","#ff2865","#fff1d3"],
[316.957,1276,380,43,"glitter","#ff2865","#fff1d3"],
[317.687,612,308,41,"glitter","#ff2865","#fff1d3"],
[317.857,44,444,39,"glitter","#ff2865","#fff1d3"],
[317.887,452,324,41,"glitter","#ff2865","#fff1d3"],
[317.887,1020,356,39,"glitter","#ff2865","#fff1d3"],
[317.957,84,236,43,"glitter","#ff2865","#fff1d3"],
[317.987,900,340,39,"glitter","#ff2865","#fff1d3"],
[317.987,1132,340,39,"glitter","#ff2865","#fff1d3"],
[317.987,1276,372,41,"glitter","#ff2865","#fff1d3"],
[318.057,60,324,45,"glitter","#ff2865","#fff1d3"],
[318.057,156,396,51,"glitter","#ff2865","#fff1d3"],
[318.057,276,340,41,"glitter","#ff2865","#fff1d3"],
[319.187,772,388,39,"glitter","#ff2865","#fff1d3"],
[319.257,660,324,43,"glitter","#ff2865","#fff1d3"],
[319.457,460,356,41,"glitter","#ff2865","#fff1d3"],
[319.457,908,356,39,"glitter","#ff2865","#fff1d3"],
[319.457,1052,356,39,"glitter","#ff2865","#fff1d3"],
[319.557,52,340,43,"glitter","#ff2865","#fff1d3"],
[319.557,220,388,39,"glitter","#ff2865","#fff1d3"],
[319.557,300,364,39,"glitter","#ff2865","#fff1d3"],
[319.557,1164,340,39,"glitter","#ff2865","#fff1d3"],
[319.557,1276,404,41,"glitter","#ff2865","#fff1d3"],
[320.687,884,372,41,"glitter","#ff2865","#fff1d3"],
[320.787,1252,396,47,"glitter","#ff2865","#fff1d3"],
[320.857,596,452,39,"glitter","#ff2865","#fff1d3"],
[320.957,444,324,41,"glitter","#ff2865","#fff1d3"],
[320.957,604,316,39,"glitter","#ff2865","#fff1d3"],
[320.957,1004,356,39,"glitter","#ff2865","#fff1d3"],
[320.957,1180,292,43,"glitter","#ff2865","#fff1d3"],
[320.987,428,436,39,"glitter","#ff2865","#fff1d3"],
[321.197,1132,372,45,"glitter","#ff2865","#fff1d3"],
[321.287,228,332,41,"glitter","#ff2865","#fff1d3"],
[321.957,132,324,39,"glitter","#ff2865","#fff1d3"],
[322.187,780,364,39,"glitter","#ff2865","#fff1d3"],
[322.257,908,404,43,"glitter","#ff2865","#fff1d3"],
[322.287,1276,420,45,"glitter","#ff2865","#fff1d3"],
[322.457,476,348,41,"glitter","#ff2865","#fff1d3"],
[322.457,636,348,43,"glitter","#ff2865","#fff1d3"],
[322.457,1020,372,47,"glitter","#ff2865","#fff1d3"],
[322.857,260,356,39,"glitter","#ff2865","#fff1d3"],
[322.857,1156,372,45,"glitter","#ff2865","#fff1d3"],
[323.857,876,356,43,"glitter","#ff2865","#fff1d3"],
[323.887,84,324,39,"glitter","#ff2865","#fff1d3"],
[323.887,1236,396,39,"glitter","#ff2865","#fff1d3"],
[323.987,452,316,39,"glitter","#ff2865","#fff1d3"],
[323.987,628,340,41,"glitter","#ff2865","#fff1d3"],
[323.987,1036,356,41,"glitter","#ff2865","#fff1d3"],
[324.057,1124,348,43,"glitter","#ff2865","#fff1d3"],
[324.127,748,340,41,"glitter","#ff2865","#fff1d3"],
[324.157,276,324,45,"glitter","#ff2865","#fff1d3"],
[325.357,908,364,41,"glitter","#ff2865","#fff1d3"],
[325.357,1276,380,39,"glitter","#ff2865","#fff1d3"],
[325.387,1204,396,41,"glitter","#ff2865","#fff1d3"],
[325.457,108,300,41,"glitter","#ff2865","#fff1d3"],
[325.487,1028,388,41,"glitter","#ff2865","#fff1d3"],
[326.282,438,578,92,"mine","#ffedb5",null],
[326.282,776,578,92,"mine","#ff7b6f",null],
[326.382,32,578,72,"fan","#ffa1c5",null],
[326.382,1050,578,92,"mine","#c8d9ff",null],
[326.487,468,396,47,"glitter","#ff2865","#fff1d3"],
[326.487,708,380,41,"glitter","#ff2865","#fff1d3"],
[326.487,836,380,47,"glitter","#ff2865","#fff1d3"],
[326.487,1268,428,47,"glitter","#ff2865","#fff1d3"],
[326.557,148,388,43,"glitter","#ff2865","#fff1d3"],
[326.557,372,380,39,"glitter","#ff2865","#fff1d3"],
[326.582,1274,578,92,"mine","#f69aff",null],
[326.597,956,428,39,"glitter","#ff2865","#fff1d3"],
[326.627,4,372,43,"glitter","#ff2865","#fff1d3"],
[326.627,1100,420,47,"glitter","#ff2865","#fff1d3"],
[326.657,180,292,39,"glitter","#ff2865","#fff1d3"],
[326.657,1028,412,41,"glitter","#ff2865","#fff1d3"],
[328.187,852,372,87,"willow","#ffbb79","#ff9d8d"],
[328.457,1092,380,85,"willow","#ffbb79","#ffe2e4"],
[328.487,380,380,91,"willow","#ffbb79","#ffcbb2"],
[328.527,964,428,98,"willow","#ffbb79","#ffe5eb"],
[328.557,100,324,85,"willow","#ffbb79","#ffafb5"],
[328.582,438,578,92,"mine","#ffcab7",null],
[328.587,460,364,93,"willow","#ffbb79","#ffcab0"],
[328.587,540,364,87,"willow","#ffbb79","#ffc9af"],
[328.757,1276,404,89,"willow","#ffbb79","#ff9bc1"],
[329.457,4,348,98,"willow","#ffbb79","#ffaebd"],
[329.457,188,388,95,"willow","#ffbb79","#ffb4b8"],
[330.187,668,428,87,"willow","#ffbb79","#ff9986"],
[330.187,716,340,85,"willow","#ffbb79","#ff9b87"],
[330.287,380,380,85,"willow","#ffbb79","#ffd2b6"],
[330.487,1036,356,87,"willow","#ffbb79","#ffd3d1"],
[330.487,1276,412,89,"willow","#ffbb79","#ffa4bd"],
[330.557,68,396,85,"willow","#ffbb79","#ffb8b8"],
[330.557,540,372,95,"willow","#ffbb79","#ffc4ae"],
[330.557,844,356,89,"willow","#ffbb79","#ffa291"],
[330.687,468,348,89,"willow","#ffbb79","#ffc7b0"],
[330.757,148,372,95,"willow","#ffbb79","#ffb6b6"],
[330.897,1108,420,91,"willow","#ffbb79","#ffcece"],
[331.282,32,578,104,"fan","#ffb0c9",null],
[331.282,438,578,92,"mine","#ffe9b1",null],
[331.282,776,578,92,"mine","#ff877c",null],
[331.382,1050,578,92,"mine","#ece2ff",null],
[331.382,1274,578,92,"mine","#feaeff",null],
[331.457,972,436,91,"willow","#ffbb79","#ffc1c6"],
[332.357,828,396,98,"willow","#ffbb79","#ff9482"],
[332.387,468,356,93,"willow","#ffbb79","#ffd2b0"],
[332.487,108,316,93,"willow","#ffbb79","#ffaeb4"],
[332.557,940,420,91,"willow","#ffbb79","#ffd7de"],
[332.587,396,372,87,"willow","#ffbb79","#ffbda2"],
[332.587,540,396,89,"willow","#ffbb79","#ffbca1"],
[332.627,1244,412,87,"willow","#ffbb79","#ffa0c3"],
[333.387,1100,428,98,"willow","#ffbb79","#ffd5d7"],
[334.187,732,372,89,"willow","#ffbb79","#ff9a87"],
[334.457,964,428,98,"willow","#ffbb79","#ffdfe1"],
[334.487,468,348,85,"willow","#ffbb79","#ffc6aa"],
[334.557,380,356,98,"willow","#ffbb79","#ffc3a7"],
[334.557,1180,436,91,"willow","#ffbb79","#ffbdc0"],
[334.587,1276,412,85,"willow","#ffbb79","#ffa8b6"],
[334.627,164,388,87,"willow","#ffbb79","#ffaabe"],
[334.657,852,348,87,"willow","#ffbb79","#ffa28f"],
[334.757,4,348,102,"willow","#ffbb79","#ffabb3"],
[334.757,76,364,106,"willow","#ffbb79","#ffaeb3"],
[334.797,1108,428,95,"willow","#ffbb79","#ffd0c8"],
[336.387,388,380,87,"willow","#ffbb79","#ffcdad"],
[336.387,532,396,93,"willow","#ffbb79","#ffcba9"],
[336.427,844,396,87,"willow","#ffbb79","#ff977e"],
[336.457,772,380,95,"willow","#ffbb79","#ff927a"],
[336.487,132,380,98,"willow","#ffbb79","#ffa8b6"],
[336.557,4,372,95,"willow","#ffbb79","#ffa1ba"],
[336.557,700,420,85,"willow","#ffbb79","#ff937e"],
[336.587,460,356,89,"willow","#ffbb79","#ffc3a7"],
[336.797,1012,388,89,"willow","#ffbb79","#ffe6df"],
[336.797,1276,420,89,"willow","#ffbb79","#ffbeb9"],
[338.787,772,308,93,"peony","#39fc99","#fff1d3"],
[338.787,1116,348,91,"peony","#39fc99","#fff1d3"],
[338.857,100,324,87,"peony","#39fc99","#fff1d3"],
[338.887,572,332,101,"peony","#39fc99","#fff1d3"],
[338.957,468,348,114,"peony","#39fc99","#fff1d3"],
[338.957,900,388,95,"peony","#39fc99","#fff1d3"],
[339.057,276,292,110,"peony","#39fc99","#fff1d3"],
[339.057,1028,412,108,"peony","#39fc99","#fff1d3"],
[340.087,596,420,93,"peony","#39fc99","#fff1d3"],
[340.087,1084,340,97,"peony","#39fc99","#fff1d3"],
[340.127,44,340,99,"peony","#39fc99","#fff1d3"],
[340.157,460,444,87,"peony","#39fc99","#fff1d3"],
[340.157,844,428,114,"peony","#39fc99","#fff1d3"],
[340.187,228,364,112,"peony","#39fc99","#fff1d3"],
[340.187,356,348,101,"peony","#39fc99","#fff1d3"],
[341.587,284,332,103,"peony","#39fc99","#fff1d3"],
[341.787,884,340,103,"peony","#39fc99","#fff1d3"],
[341.797,1004,364,103,"peony","#39fc99","#fff1d3"],
[341.957,52,292,89,"peony","#39fc99","#fff1d3"],
[341.957,1260,372,99,"peony","#39fc99","#fff1d3"],
[341.987,628,332,108,"peony","#39fc99","#fff1d3"],
[342.057,444,340,103,"peony","#39fc99","#fff1d3"],
[342.187,772,308,99,"peony","#39fc99","#fff1d3"],
[343.187,68,356,97,"peony","#39fc99","#fff1d3"],
[343.187,140,356,89,"peony","#39fc99","#fff1d3"],
[343.257,484,444,91,"peony","#39fc99","#fff1d3"],
[343.257,668,388,112,"peony","#39fc99","#fff1d3"],
[343.287,796,316,103,"peony","#39fc99","#fff1d3"],
[344.687,484,300,101,"peony","#39fc99","#fff1d3"],
[344.887,1268,372,87,"peony","#39fc99","#fff1d3"],
[344.987,628,380,110,"peony","#39fc99","#fff1d3"],
[344.987,892,364,103,"peony","#39fc99","#fff1d3"],
[345.087,260,332,110,"peony","#39fc99","#fff1d3"],
[345.087,732,316,108,"peony","#39fc99","#fff1d3"],
[345.087,1012,364,99,"peony","#39fc99","#fff1d3"],
[345.182,604,578,92,"mine","#a2ffb3",null],
[345.187,68,292,93,"peony","#39fc99","#fff1d3"],
[346.157,588,444,89,"peony","#39fc99","#fff1d3"],
[346.157,1204,428,97,"peony","#39fc99","#fff1d3"],
[346.187,844,308,93,"peony","#39fc99","#fff1d3"],
[346.187,1084,388,95,"peony","#39fc99","#fff1d3"],
[346.257,340,388,93,"peony","#39fc99","#fff1d3"],
[346.257,364,316,106,"peony","#39fc99","#fff1d3"],
[346.287,172,356,93,"peony","#39fc99","#fff1d3"],
[346.357,196,268,87,"peony","#39fc99","#fff1d3"],
[347.587,428,340,89,"peony","#39fc99","#fff1d3"],
[347.687,1116,388,101,"peony","#39fc99","#fff1d3"],
[347.757,1020,380,99,"peony","#39fc99","#fff1d3"],
[347.787,252,332,106,"peony","#39fc99","#fff1d3"],
[347.857,1252,388,99,"peony","#39fc99","#fff1d3"],
[347.887,764,308,99,"peony","#39fc99","#fff1d3"],
[347.957,892,380,99,"peony","#39fc99","#fff1d3"],
[347.982,604,578,92,"mine","#adffae",null],
[348.057,68,308,108,"peony","#39fc99","#fff1d3"],
[348.087,676,340,101,"peony","#39fc99","#fff1d3"],
[348.957,356,372,89,"peony","#39fc99","#fff1d3"],
[348.987,1068,444,116,"peony","#39fc99","#fff1d3"],
[349.187,156,356,95,"peony","#39fc99","#fff1d3"],
[349.187,724,396,87,"peony","#39fc99","#fff1d3"],
[349.287,108,220,87,"peony","#39fc99","#fff1d3"],
[351.327,452,308,93,"peony","#39fc99","#fff1d3"],
[351.487,140,244,93,"peony","#39fc99","#fff1d3"],
[351.487,1228,332,93,"peony","#39fc99","#fff1d3"],
[351.527,340,396,108,"peony","#39fc99","#fff1d3"],
[351.587,708,292,89,"peony","#39fc99","#fff1d3"],
[351.587,1004,348,89,"peony","#39fc99","#fff1d3"],
[352.382,604,578,48,"fan","#ff7078",null],
[355.387,84,380,57,"willow","#ffbb79",null],
[355.582,32,578,48,"fan","#fff7c3",null],
[355.782,235,578,48,"fan","#e3ffdd",null],
[355.797,284,388,59,"willow","#ffbb79",null],
[355.982,438,578,48,"fan","#daffdb",null],
[356.082,604,578,56,"fan","#e2ffcf",null],
[356.197,772,420,57,"willow","#ffbb79",null],
[356.382,776,578,88,"fan","#dbffd6",null],
[356.397,908,420,55,"willow","#ffbb79",null],
[356.497,604,380,57,"willow","#ffbb79",null],
[356.582,914,578,64,"fan","#ceffd4",null],
[356.697,1036,412,57,"willow","#ffbb79",null],
[356.782,1050,578,92,"mine","#dfffd3",null],
[356.997,1164,428,57,"willow","#ffbb79",null],
[357.082,1169,578,48,"fan","#e6ffdb",null],
[357.297,1276,428,59,"willow","#ffbb79",null],
[357.382,1274,578,72,"fan","#e2ffc1",null],
[358.582,32,578,48,"fan","#fff4c4",null],
[358.882,235,578,48,"fan","#f0ffdf",null],
[358.897,76,388,55,"willow","#ffbb79",null],
[358.897,276,388,57,"willow","#ffbb79",null],
[358.982,438,578,48,"fan","#d7ffda",null],
[359.082,604,578,80,"fan","#e7ffd1",null],
[359.227,628,412,61,"willow","#ffbb79",null],
[359.282,776,578,92,"mine","#dbffd5",null],
[359.397,476,388,55,"willow","#ffbb79",null],
[359.397,900,396,63,"willow","#ffbb79",null],
[359.427,772,420,61,"willow","#ffbb79",null],
[359.482,914,578,72,"fan","#d8ffd7",null],
[359.657,1044,420,72,"willow","#ffbb79",null],
[359.882,1050,578,72,"fan","#e9ffd5",null],
[360.082,1169,578,92,"mine","#f9ffd9",null],
[360.157,1156,436,57,"willow","#ffbb79",null],
[360.327,1276,444,55,"willow","#ffbb79",null],
[360.382,1274,578,72,"fan","#f4ffc0",null],
[361.482,438,578,48,"fan","#d8ffdf",null],
[361.482,604,578,92,"mine","#ebffd4",null],
[361.482,776,578,92,"mine","#e2ffd8",null],
[361.497,92,388,63,"willow","#ffbb79",null],
[361.527,1044,428,63,"willow","#ffbb79",null],
[361.582,32,578,48,"fan","#fff5ca",null],
[361.582,235,578,48,"fan","#f3ffe1",null],
[361.582,914,578,92,"mine","#dfffdb",null],
[361.582,1050,578,92,"mine","#f5ffd8",null],
[361.597,468,396,59,"willow","#ffbb79",null],
[361.697,628,412,63,"willow","#ffbb79",null],
[361.757,364,364,68,"willow","#ffbb79",null],
[361.782,1169,578,92,"mine","#feffd8",null],
[361.827,1164,428,55,"willow","#ffbb79",null],
[361.897,292,404,55,"willow","#ffbb79",null],
[361.897,1276,436,55,"willow","#ffbb79",null],
[361.982,1274,578,48,"fan","#ffedb5",null],
[364.382,604,578,80,"fan","#eaffd4",null],
[364.382,776,578,92,"mine","#e7ffd6",null],
[364.397,276,372,63,"willow","#ffbb79",null],
[364.397,1004,420,57,"willow","#ffbb79",null],
[364.397,1164,436,70,"willow","#ffbb79",null],
[364.397,1276,428,59,"willow","#ffbb79",null],
[364.427,68,380,57,"willow","#ffbb79",null],
[364.482,438,578,92,"mine","#d8ffda",null],
[364.497,468,396,68,"willow","#ffbb79",null],
[364.527,780,412,59,"willow","#ffbb79",null],
[364.582,32,578,48,"fan","#fff7cf",null],
[364.582,235,578,48,"fan","#f4ffe6",null],
[364.582,914,578,92,"mine","#edffdf",null],
[364.582,1050,578,92,"mine","#faffd7",null],
[364.627,636,396,61,"willow","#ffbb79",null],
[364.682,1169,578,92,"mine","#fff7d0",null],
[364.787,396,364,72,"willow","#ffbb79",null],
[366.457,252,380,59,"willow","#ffbb79",null],
[367.282,776,578,92,"mine","#fffed0",null],
[367.357,68,372,74,"willow","#ffbb79",null],
[367.382,438,578,92,"mine","#f3ffd9",null],
[367.382,604,578,88,"fan","#fffed2",null],
[367.387,892,316,63,"willow","#ffbb79",null],
[367.482,235,578,92,"mine","#fff8da",null],
[367.582,32,578,48,"fan","#ffe9c4",null],
[367.582,914,578,92,"mine","#ffeec3",null],
[367.582,1050,578,92,"mine","#ffdcb0",null],
[367.582,1169,578,92,"mine","#ffcfa1",null],
[367.627,588,340,57,"willow","#ffbb79",null],
[367.657,1276,404,57,"willow","#ffbb79",null],
[367.727,260,340,63,"willow","#ffbb79",null],
[367.727,1044,364,63,"willow","#ffbb79",null],
[367.827,1124,348,66,"willow","#ffbb79",null],
[367.957,764,380,61,"willow","#ffbb79",null],
[368.982,776,578,92,"mine","#e8ffd1",null],
[369.082,438,578,56,"fan","#e2ffdc",null],
[369.082,604,578,64,"fan","#e2ffd3",null],
[369.287,76,364,57,"willow","#ffbb79",null],
[369.582,32,578,48,"fan","#fff6cc",null],
[369.582,235,578,48,"fan","#f2ffe2",null],
[369.582,914,578,92,"mine","#e8ffdc",null],
[369.582,1050,578,92,"mine","#f7ffd9",null],
[369.657,244,412,61,"willow","#ffbb79",null],
[369.682,1169,578,92,"mine","#f8ffd8",null],
[370.027,868,364,53,"glitter","#ddf7ff","#ffbb79"],
[370.487,1028,396,51,"glitter","#ddf7ff","#ffbb79"],
[370.682,776,578,92,"mine","#efffce",null],
[370.687,100,316,55,"glitter","#ddf7ff","#ffbb79"],
[370.687,740,348,49,"glitter","#ddf7ff","#ffbb79"],
[370.782,438,578,92,"mine","#feffdc",null],
[370.782,604,578,48,"fan","#fffccc",null],
[370.787,1260,380,57,"glitter","#ddf7ff","#ffbb79"],
[370.957,460,388,64,"glitter","#ddf7ff","#ffbb79"],
[371.027,1148,380,57,"glitter","#ddf7ff","#ffbb79"],
[371.087,260,388,66,"glitter","#ddf7ff","#ffbb79"],
[371.557,620,388,55,"glitter","#ddf7ff","#ffbb79"],
[373.287,588,324,49,"glitter","#ddf7ff","#ffbb79"],
[373.482,776,578,92,"mine","#ff9d67",null],
[373.487,1020,380,51,"glitter","#ddf7ff","#ffbb79"],
[373.557,436,316,57,"glitter","#ddf7ff","#ffbb79"],
[373.582,604,578,72,"fan","#ffc295",null],
[373.627,748,332,57,"glitter","#ddf7ff","#ffbb79"],
[373.757,1276,396,57,"glitter","#ddf7ff","#ffbb79"],
[373.857,244,332,57,"glitter","#ddf7ff","#ffbb79"],
[373.927,884,348,49,"glitter","#ddf7ff","#ffbb79"],
[374.087,44,332,59,"glitter","#ddf7ff","#ffbb79"],
[374.787,244,412,53,"glitter","#ddf7ff","#ffbb79"],
[375.387,452,364,51,"glitter","#ddf7ff","#ffbb79"],
[376.557,1252,356,57,"glitter","#ddf7ff","#ffbb79"],
[376.587,596,348,62,"glitter","#ddf7ff","#ffbb79"],
[376.727,1028,372,55,"glitter","#ddf7ff","#ffbb79"],
[376.757,60,292,68,"glitter","#ddf7ff","#ffbb79"],
[376.782,604,578,72,"fan","#ffb07f",null],
[376.787,852,332,55,"glitter","#ddf7ff","#ffbb79"],
[376.882,776,578,92,"mine","#ff854e",null],
[376.927,244,340,53,"glitter","#ddf7ff","#ffbb79"],
[376.927,748,340,57,"glitter","#ddf7ff","#ffbb79"],
[377.027,1132,356,59,"glitter","#ddf7ff","#ffbb79"],
[377.757,1276,300,53,"glitter","#ddf7ff","#ffbb79"],
[378.282,604,578,64,"fan","#fff8f9",null],
[378.482,1050,578,80,"fan","#c9c3ff",null],
[379.427,92,348,77,"peony","#d7fff4","#467fff"],
[379.587,1036,380,60,"peony","#ffe7e4","#467fff"],
[379.597,900,412,50,"peony","#ffc3d2","#467fff"],
[379.697,764,388,55,"peony","#ffadbb","#467fff"],
[379.727,612,388,57,"peony","#ffdbd4","#467fff"],
[379.757,276,340,83,"peony","#ffaedc","#467fff"],
[379.857,444,292,77,"peony","#ff7281","#467fff"],
[380.182,776,578,92,"mine","#ffb7dd",null],
[380.282,914,578,92,"mine","#f3d6ff",null],
[380.287,1116,444,38,"peony","#ff9174","#467fff"],
[380.327,1268,468,30,"peony","#ff4156","#467fff"],
[380.382,604,578,92,"mine","#ffcdc2",null],
[380.857,1172,364,57,"peony","#98d6ff","#467fff"],
[380.957,180,340,85,"peony","#2b9fff","#467fff"],
[380.957,348,340,64,"peony","#94ffde","#467fff"],
[380.987,92,284,83,"peony","#429eff","#467fff"],
[380.987,724,364,59,"peony","#f0daff","#467fff"],
[380.987,884,348,64,"peony","#70b5ff","#467fff"],
[381.027,1276,364,72,"peony","#86fcff","#467fff"],
[381.087,580,420,44,"peony","#69cdff","#467fff"],
[382.027,1140,364,74,"peony","#ffd6d6","#467fff"],
[382.097,452,356,59,"peony","#ffc4b8","#467fff"],
[382.227,1020,372,62,"peony","#ffd4e5","#467fff"],
[382.257,612,348,73,"peony","#ffc2d4","#467fff"],
[382.357,100,324,86,"peony","#edfcff","#467fff"],
[382.697,732,348,73,"peony","#ffbabc","#467fff"],
[382.757,1212,348,62,"peony","#ffddf1","#467fff"],
[382.787,1036,468,26,"peony","#ff90af","#467fff"],
[383.097,900,364,72,"peony","#ffb2c3","#467fff"],
[383.182,914,578,72,"fan","#ffb8d6",null],
[383.197,252,364,74,"peony","#feedff","#467fff"],
[383.382,776,578,56,"fan","#ffa4c4",null],
[383.482,604,578,92,"mine","#ffb0ba",null],
[383.597,1276,420,51,"peony","#ffd7aa","#467fff"],
[384.357,148,324,92,"peony","#98c3ff","#467fff"],
[384.357,772,260,92,"peony","#ff68ba","#467fff"],
[384.357,812,420,48,"peony","#ff6482","#467fff"],
[384.357,1204,396,47,"peony","#ffbae5","#467fff"],
[384.387,628,404,58,"peony","#ff7682","#467fff"],
[384.457,276,332,84,"peony","#ff9082","#467fff"],
[384.457,364,372,64,"peony","#ff939c","#467fff"],
[384.457,484,308,95,"peony","#ffc2b6","#467fff"],
[384.657,1044,420,42,"peony","#d3cfff","#467fff"],
[384.757,988,300,80,"peony","#70ceff","#467fff"],
[384.787,1124,436,35,"peony","#74ffe5","#467fff"],
[385.827,636,300,91,"peony","#ff94af","#467fff"],
[385.827,1276,396,61,"peony","#ffefe2","#467fff"],
[385.857,1148,356,67,"peony","#ecffe6","#467fff"],
[386.157,60,340,64,"peony","#ffd6f7","#467fff"],
[386.157,116,244,91,"peony","#ffbaca","#467fff"],
[386.257,500,372,60,"peony","#ff6c79","#467fff"],
[386.427,836,316,91,"peony","#ff909c","#467fff"],
[386.657,1004,380,52,"peony","#ffb0b3","#467fff"],
[386.682,776,578,92,"mine","#ff4862",null],
[386.987,516,236,111,"peony","#ffc5be","#467fff"],
[387.057,204,260,88,"peony","#ffbfc5","#467fff"],
[387.082,914,578,92,"mine","#ff4f73",null],
[387.187,396,412,46,"peony","#ff5599","#467fff"],
[387.187,972,308,72,"peony","#ffcfc3","#467fff"],
[387.357,244,404,49,"peony","#ff94b9","#467fff"],
[387.382,604,578,56,"fan","#ffc4d9",null],
[387.887,1276,404,47,"peony","#fff5d2","#467fff"],
[387.957,100,292,77,"peony","#ff8573","#467fff"],
[388.257,244,316,81,"peony","#ff9d9a","#467fff"],
[388.257,580,396,47,"peony","#ff509c","#467fff"],
[388.357,868,436,39,"peony","#ff537d","#467fff"],
[388.457,764,372,55,"peony","#ff4e89","#467fff"],
[388.482,776,578,92,"mine","#ff416d",null],
[388.482,914,578,92,"mine","#ff6193",null],
[388.557,452,292,75,"peony","#ff6878","#467fff"],
[388.587,1196,380,60,"peony","#a8c7ff","#467fff"],
[388.657,1100,372,60,"peony","#a8beff","#467fff"],
[388.687,988,308,95,"peony","#3ba2ff","#467fff"],
[389.787,644,300,86,"peony","#ffd1c5","#467fff"],
[389.857,76,316,91,"peony","#d5fffe","#467fff"],
[389.857,1268,348,77,"peony","#f7ffe6","#467fff"],
[389.957,1164,356,74,"peony","#ecffe8","#467fff"],
[389.997,252,372,72,"peony","#e2feff","#467fff"],
[390.157,1028,364,74,"peony","#edf1ff","#467fff"],
[390.282,1050,578,92,"mine","#9fd1ff",null],
[390.457,716,380,68,"peony","#ff838e","#467fff"],
[390.527,812,324,69,"peony","#ff849e","#467fff"],
[390.582,604,578,92,"mine","#ffcece",null],
[390.657,508,348,60,"peony","#ff89a1","#467fff"],
[390.682,776,578,92,"mine","#ff5688",null],
[390.757,404,276,87,"peony","#ff83bb","#467fff"],
[390.782,914,578,56,"fan","#ff99ce",null],
[391.187,132,252,110,"peony","#ffb6af","#467fff"],
[391.357,68,372,60,"peony","#ffd8d5","#467fff"],
[391.557,372,404,53,"peony","#ffa4a9","#467fff"],
[391.697,1044,428,43,"peony","#ffb1b3","#467fff"],
[391.727,908,396,61,"peony","#ff7f8b","#467fff"],
[392.157,252,372,58,"peony","#ff6d6d","#467fff"],
[392.287,668,396,49,"peony","#ff7eb9","#467fff"],
[392.357,764,364,57,"peony","#ff6088","#467fff"],
[392.357,772,436,39,"peony","#ff607f","#467fff"],
[392.357,1172,444,44,"peony","#ffa88c","#467fff"],
[392.457,460,348,79,"peony","#ff7574","#467fff"],
[392.587,532,300,93,"peony","#98efff","#467fff"],
[392.627,132,388,50,"peony","#ffbfb6","#467fff"],
[392.682,776,578,92,"mine","#ff6477",null],
[392.857,356,332,70,"peony","#8bfff1","#467fff"],
[392.857,964,292,75,"peony","#6ddeff","#467fff"],
[392.882,914,578,92,"mine","#ff868b",null],
[392.887,1244,428,47,"peony","#bdffb3","#467fff"],
[393.727,1252,356,80,"peony","#fdffdd","#467fff"],
[393.787,620,340,85,"peony","#f6ffe1","#467fff"],
[393.957,1020,340,72,"peony","#f1faff","#467fff"],
[393.957,1164,316,83,"peony","#e3ffdd","#467fff"],
[394.227,92,348,79,"peony","#8dffbb","#467fff"],
[394.357,372,348,79,"peony","#ffd8b4","#467fff"],
[394.357,500,276,108,"peony","#ff496c","#467fff"],
[394.427,284,324,69,"peony","#f8ffda","#467fff"],
[394.457,700,404,45,"peony","#ff786d","#467fff"],
[394.457,716,292,75,"peony","#ff7a74","#467fff"],
[394.582,604,578,92,"mine","#ff827c",null],
[394.582,776,578,92,"mine","#ff4c65",null],
[394.857,20,356,80,"peony","#ff5871","#467fff"],
[395.257,1092,300,99,"peony","#ff7d6e","#467fff"],
[395.457,876,324,71,"peony","#ff4154","#467fff"],
[395.657,212,396,51,"peony","#ff2879","#467fff"],
[395.757,60,260,102,"peony","#ff9399","#467fff"],
[397.827,556,380,52,"peony","#c5ffb4","#467fff"],
[397.887,948,372,53,"peony","#ff8238","#467fff"],
[397.897,212,332,66,"peony","#928aff","#467fff"],
[397.957,676,364,57,"peony","#ff449d","#467fff"],
[397.957,836,396,51,"peony","#ff9752","#467fff"],
[397.957,1084,404,45,"peony","#ff51d6","#467fff"],
[398.027,332,388,48,"peony","#cdb6ff","#467fff"],
[398.057,1204,412,44,"peony","#ff7cba","#467fff"],
[400.197,204,388,48,"palm","#ffbb79","#d8bbff"],
[400.557,844,404,55,"palm","#ffbb79","#ff9849"],
[400.557,948,388,50,"palm","#ffbb79","#ff915a"],
[400.657,540,340,68,"palm","#ffbb79","#acff94"],
[400.657,1084,380,52,"palm","#ffbb79","#ff57eb"],
[400.682,776,578,92,"mine","#ffa972",null],
[400.682,914,578,92,"mine","#ff8878",null],
[401.197,348,348,60,"palm","#ffbb79","#edc3ff"],
[403.227,196,356,59,"palm","#ffbb79","#f8beff"],
[403.282,604,578,92,"mine","#ff2c63",null],
[403.282,914,578,92,"mine","#ff5177",null],
[403.382,235,578,104,"fan","#ffb987",null],
[403.382,776,578,92,"mine","#ff244b",null],
[403.382,1169,578,92,"mine","#ffe9a7",null],
[403.387,932,372,55,"palm","#ffbb79","#ff9169"],
[403.457,852,396,47,"palm","#ffbb79","#ff9267"],
[403.497,348,348,68,"palm","#ffbb79","#ffc4f3"],
[403.582,1050,578,92,"mine","#ffa17f",null],
[403.627,1100,396,47,"palm","#ffbb79","#ff8edc"],
[404.057,636,388,57,"palm","#ffbb79","#c4ffb6"],
[404.587,556,388,48,"palm","#ffbb79","#ffffb7"],
[406.282,604,578,56,"fan","#ff2865",null],
[406.282,914,578,92,"mine","#ff466f",null],
[406.382,235,578,96,"fan","#ffb485",null],
[406.382,1169,578,92,"mine","#ffe3a8",null],
[406.557,948,388,50,"palm","#ffbb79","#ff856a"],
[406.582,776,578,92,"mine","#ff1b4f",null],
[406.682,1050,578,92,"mine","#ffb789",null],
[406.727,1116,372,53,"palm","#ffbb79","#ff83c5"],
[406.797,364,372,55,"palm","#ffbb79","#ffc1f5"],
[406.897,228,356,59,"palm","#ffbb79","#f2baff"],
[406.997,748,284,79,"palm","#ffbb79","#ffc26b"],
[411.457,1252,348,79,"palm","#ffbb79","#ff521b"],
[411.557,988,292,104,"palm","#ffbb79","#ff761f"],
[412.057,108,228,130,"palm","#ffbb79","#ff751b"],
[412.227,260,340,74,"palm","#ffbb79","#ff1b39"],
[415.487,620,380,80,"glitter","#ddf7ff","#86fcff"],
[415.487,788,364,85,"glitter","#ddf7ff","#86fcff"],
[415.557,452,372,63,"glitter","#ddf7ff","#86fcff"],
[415.557,1124,380,65,"glitter","#ddf7ff","#86fcff"],
[415.587,1028,396,71,"glitter","#ddf7ff","#86fcff"],
[415.627,108,340,94,"glitter","#ddf7ff","#86fcff"],
[415.627,1236,412,51,"glitter","#ddf7ff","#86fcff"],
[415.657,892,420,64,"glitter","#ddf7ff","#86fcff"],
[415.682,914,578,92,"mine","#abe7ff",null],
[415.687,284,348,80,"glitter","#ddf7ff","#86fcff"],
[416.857,700,340,79,"glitter","#ddf7ff","#86fcff"],
[416.857,780,292,84,"glitter","#ddf7ff","#86fcff"],
[416.887,548,436,42,"glitter","#ddf7ff","#86fcff"],
[416.987,372,356,74,"glitter","#ddf7ff","#86fcff"],
[416.987,972,404,65,"glitter","#ddf7ff","#86fcff"],
[417.382,914,578,48,"fan","#caf8ff",null],
[418.357,116,332,96,"glitter","#ddf7ff","#86fcff"],
[418.387,1164,372,79,"glitter","#ddf7ff","#86fcff"],
[418.457,620,364,87,"glitter","#ddf7ff","#86fcff"],
[418.482,1050,578,92,"mine","#bbf8ff",null],
[418.527,916,388,72,"glitter","#ddf7ff","#86fcff"],
[418.587,1076,404,71,"glitter","#ddf7ff","#86fcff"],
[418.757,292,348,69,"glitter","#ddf7ff","#86fcff"],
[419.857,1100,340,88,"glitter","#ddf7ff","#86fcff"],
[419.887,988,428,48,"glitter","#ddf7ff","#86fcff"],
[419.957,540,292,95,"glitter","#ddf7ff","#86fcff"],
[419.987,564,436,50,"glitter","#ddf7ff","#86fcff"],
[420.187,396,308,107,"glitter","#ddf7ff","#86fcff"],
[421.457,620,348,92,"glitter","#ddf7ff","#86fcff"],
[421.457,788,396,64,"glitter","#ddf7ff","#86fcff"],
[421.482,1050,578,92,"mine","#abf4ff",null],
[421.487,476,364,87,"glitter","#ddf7ff","#86fcff"],
[421.557,100,372,61,"glitter","#ddf7ff","#86fcff"],
[421.582,776,578,92,"mine","#c1efff",null],
[421.587,916,420,58,"glitter","#ddf7ff","#86fcff"],
[421.587,1044,388,75,"glitter","#ddf7ff","#86fcff"],
[421.587,1148,388,72,"glitter","#ddf7ff","#86fcff"],
[421.657,1244,388,62,"glitter","#ddf7ff","#86fcff"],
[421.727,292,340,71,"glitter","#ddf7ff","#86fcff"],
[422.787,420,308,109,"glitter","#ddf7ff","#86fcff"],
[422.887,700,396,60,"glitter","#ddf7ff","#86fcff"],
[422.957,196,372,75,"glitter","#ddf7ff","#86fcff"],
[422.957,628,436,44,"glitter","#ddf7ff","#86fcff"],
[422.957,756,292,99,"glitter","#ddf7ff","#86fcff"],
[423.057,1204,332,90,"glitter","#ddf7ff","#86fcff"],
[423.087,1116,340,71,"glitter","#ddf7ff","#86fcff"],
[423.182,1050,578,48,"fan","#e8eeff",null],
[423.482,776,578,48,"fan","#f2eaff",null],
[423.557,900,404,58,"glitter","#ddf7ff","#86fcff"],
[424.082,1169,578,92,"mine","#d5f7ff",null],
[424.457,92,356,87,"glitter","#ddf7ff","#86fcff"],
[424.557,1244,396,71,"glitter","#ddf7ff","#86fcff"],
[424.587,300,332,98,"glitter","#ddf7ff","#86fcff"],
[424.587,484,364,87,"glitter","#ddf7ff","#86fcff"],
[424.597,1052,412,62,"glitter","#ddf7ff","#86fcff"],
[424.657,636,380,80,"glitter","#ddf7ff","#86fcff"],
[424.782,914,578,92,"mine","#c9e6ff",null],
[424.882,1050,578,92,"mine","#ceefff",null],
[425.182,776,578,92,"mine","#caecff",null],
[425.957,220,388,60,"glitter","#ddf7ff","#86fcff"],
[425.987,388,396,60,"glitter","#ddf7ff","#86fcff"],
[426.087,564,436,56,"glitter","#ddf7ff","#86fcff"],
[426.087,572,356,83,"glitter","#ddf7ff","#86fcff"],
[426.087,708,436,54,"glitter","#ddf7ff","#86fcff"],
[427.597,236,316,80,"glitter","#ddf7ff","#86fcff"],
[427.782,776,578,92,"mine","#ffdfee",null],
[427.857,876,268,110,"glitter","#ddf7ff","#86fcff"],
[427.957,508,292,101,"glitter","#ddf7ff","#86fcff"],
[427.957,900,396,73,"glitter","#ddf7ff","#86fcff"],
[427.982,235,578,72,"fan","#ffe1d3",null],
[427.982,604,578,92,"mine","#ffeff0",null],
[427.982,1050,578,92,"mine","#ffe6e9",null],
[427.997,636,308,107,"glitter","#ddf7ff","#86fcff"],
[427.997,1124,388,60,"glitter","#ddf7ff","#86fcff"],
[428.057,100,380,74,"glitter","#ddf7ff","#86fcff"],
[428.082,438,578,72,"fan","#ffe1eb",null],
[428.082,1169,578,92,"mine","#fdfffd",null],
[428.227,4,372,77,"glitter","#ddf7ff","#86fcff"],
[428.487,1244,404,69,"glitter","#ddf7ff","#86fcff"],
[428.987,364,332,75,"glitter","#ddf7ff","#86fcff"],
[429.057,132,260,103,"glitter","#ddf7ff","#86fcff"],
[429.057,228,372,65,"glitter","#ddf7ff","#86fcff"],
[429.087,1044,396,58,"glitter","#ddf7ff","#86fcff"],
[429.157,668,420,47,"glitter","#ddf7ff","#86fcff"],
[431.357,1132,388,75,"glitter","#ddf7ff","#86fcff"],
[431.587,748,412,53,"glitter","#ddf7ff","#86fcff"],
[431.727,620,372,75,"glitter","#ddf7ff","#86fcff"],
[431.757,44,316,97,"glitter","#ddf7ff","#86fcff"],
[431.827,1244,388,77,"glitter","#ddf7ff","#86fcff"],
[431.882,1169,578,64,"fan","#ffbdec",null],
[431.957,324,348,80,"glitter","#ddf7ff","#86fcff"],
[431.987,252,380,65,"glitter","#ddf7ff","#86fcff"],
[432.027,444,332,94,"glitter","#ddf7ff","#86fcff"],
[432.097,900,316,97,"glitter","#ddf7ff","#86fcff"],
[432.182,438,578,72,"fan","#ffcacf",null],
[432.382,776,578,92,"mine","#ffc5cc",null],
[432.457,444,260,97,"glitter","#ddf7ff","#86fcff"],
[432.487,1028,404,54,"glitter","#ddf7ff","#86fcff"],
[432.582,1050,578,48,"fan","#ff9fca",null],
[432.857,172,268,93,"glitter","#ddf7ff","#86fcff"],
[432.887,132,420,56,"glitter","#ddf7ff","#86fcff"],
[433.187,388,380,65,"glitter","#ddf7ff","#86fcff"],
[433.187,532,404,58,"glitter","#ddf7ff","#86fcff"],
[433.357,556,308,86,"glitter","#ddf7ff","#86fcff"],
[433.427,972,292,99,"glitter","#ddf7ff","#86fcff"],
[433.457,828,372,69,"glitter","#ddf7ff","#86fcff"],
[433.527,1100,412,59,"glitter","#ddf7ff","#86fcff"],
[435.327,60,332,85,"glitter","#ddf7ff","#86fcff"],
[435.497,740,380,80,"glitter","#ddf7ff","#86fcff"],
[435.597,284,332,96,"glitter","#ddf7ff","#86fcff"],
[435.697,1252,372,79,"glitter","#ddf7ff","#86fcff"],
[435.757,140,324,95,"glitter","#ddf7ff","#86fcff"],
[435.897,884,348,88,"glitter","#ddf7ff","#86fcff"],
[435.957,628,316,103,"glitter","#ddf7ff","#86fcff"],
[435.982,1050,578,92,"mine","#ecffeb",null],
[435.997,460,364,87,"glitter","#ddf7ff","#86fcff"],
[436.057,1132,420,54,"glitter","#ddf7ff","#86fcff"],
[436.082,776,578,92,"mine","#ffbcbe",null],
[436.082,1169,578,92,"mine","#fffaf3",null],
[436.687,1004,324,74,"glitter","#ddf7ff","#86fcff"],
[437.257,372,404,53,"chrys","#cfebff","#fff1d3"],
[437.387,420,284,87,"chrys","#a3e5ff","#fff1d3"],
[437.387,908,260,104,"chrys","#b1ffff","#fff1d3"],
[437.457,628,228,96,"chrys","#c6e8ff","#fff1d3"],
[437.657,980,420,44,"chrys","#73f2ff","#fff1d3"],
[437.657,1116,308,72,"chrys","#8cefff","#fff1d3"],
[439.697,1028,348,79,"chrys","#ff8571","#fff1d3"],
[439.757,732,324,73,"chrys","#ff91a1","#fff1d3"],
[439.757,764,412,52,"chrys","#ff89a1","#fff1d3"],
[439.857,100,292,81,"chrys","#ffb0c3","#fff1d3"],
[439.927,4,332,70,"chrys","#ffd9e9","#fff1d3"],
[440.057,492,308,72,"chrys","#ff9cb8","#fff1d3"],
[440.087,924,396,57,"chrys","#ff9095","#fff1d3"],
[440.097,252,324,67,"chrys","#deffed","#fff1d3"],
[440.227,1276,364,55,"chrys","#ffd8ec","#fff1d3"],
[441.287,1276,420,46,"chrys","#f9faff","#fff1d3"],
[441.357,1156,428,43,"chrys","#f2f8ff","#fff1d3"],
[441.382,776,578,92,"mine","#ff8498",null],
[441.382,1169,578,92,"mine","#ffa0c7",null],
[441.427,292,364,59,"chrys","#ebf7ff","#fff1d3"],
[441.457,188,244,97,"chrys","#bce5ff","#fff1d3"],
[441.482,1050,578,92,"mine","#ffa7ce",null],
[441.557,84,348,68,"chrys","#fdffff","#fff1d3"],
[441.557,468,380,56,"chrys","#fbf9ff","#fff1d3"],
[444.387,76,332,72,"chrys","#fafff4","#fff1d3"],
[444.387,604,396,47,"chrys","#fff8f7","#fff1d3"],
[444.387,1252,436,37,"chrys","#fafcff","#fff1d3"],
[444.482,776,578,92,"mine","#bdffe7",null],
[444.487,276,356,67,"chrys","#f4fcff","#fff1d3"],
[444.582,1169,578,92,"mine","#e3e8ff",null],
[444.587,460,348,62,"chrys","#fff8fd","#fff1d3"],
[444.587,900,396,51,"chrys","#f8fbff","#fff1d3"],
[444.657,1148,380,52,"chrys","#fefeff","#fff1d3"],
[446.287,772,428,40,"chrys","#faeeff","#fff1d3"],
[447.357,60,364,55,"chrys","#fff7f4","#fff1d3"],
[447.387,1060,420,42,"chrys","#fdf9ff","#fff1d3"],
[447.457,764,388,59,"chrys","#fff4fc","#fff1d3"],
[447.457,892,436,41,"chrys","#fff6ff","#fff1d3"],
[447.457,1244,396,49,"chrys","#ff97a2","#fff1d3"],
[447.482,1169,578,92,"mine","#b7cfff",null],
[447.557,284,332,66,"chrys","#ffe1ea","#fff1d3"],
[447.657,460,372,62,"chrys","#ff9bb5","#fff1d3"],
[450.387,84,372,73,"peony","#ff6f88","#467fff"],
[450.387,764,364,74,"peony","#ff5987","#467fff"],
[450.387,892,396,58,"peony","#ff4a76","#467fff"],
[450.387,1028,436,52,"peony","#ff406a","#467fff"],
[450.457,236,372,85,"peony","#ff346c","#467fff"],
[450.487,460,396,62,"peony","#ff8bab","#467fff"],
[450.487,1276,428,56,"peony","#ff3b83","#467fff"],
[450.557,1140,420,57,"peony","#ff3e75","#467fff"],
[453.582,235,578,68,"fan","#cd70ff",null],
[453.582,438,578,68,"fan","#cd70ff",null],
[453.582,604,578,68,"fan","#cd70ff",null],
[453.582,1169,578,68,"fan","#cd70ff",null],
[453.627,244,340,85,"peony","#6f5aff","#467fff"],
[453.627,1252,396,64,"peony","#b664ff","#467fff"],
[453.682,32,578,68,"fan","#cd70ff",null],
[453.682,776,578,68,"fan","#cd70ff",null],
[453.697,476,348,75,"peony","#9e52ff","#467fff"],
[453.697,764,356,74,"peony","#d348ff","#467fff"],
[453.697,900,324,80,"peony","#a84eff","#467fff"],
[453.697,1116,388,66,"peony","#9d54ff","#467fff"],
[453.757,620,348,86,"peony","#9956ff","#467fff"],
[453.782,914,578,68,"fan","#cd70ff",null],
[453.782,1050,578,68,"fan","#cd70ff",null],
[453.787,1028,404,54,"peony","#313eff","#467fff"],
[453.882,1274,578,68,"fan","#cd70ff",null],
[454.097,84,356,85,"peony","#615bff","#467fff"],
[456.397,1012,404,62,"peony","#a341ff","#467fff"],
[456.482,438,578,68,"fan","#cd70ff",null],
[456.482,604,578,68,"fan","#cd70ff",null],
[456.582,32,578,68,"fan","#cd70ff",null],
[456.582,235,578,68,"fan","#cd70ff",null],
[456.582,776,578,68,"fan","#cd70ff",null],
[456.627,1116,364,70,"peony","#7047ff","#467fff"],
[456.682,914,578,68,"fan","#cd70ff",null],
[456.682,1169,578,68,"fan","#cd70ff",null],
[456.697,268,372,73,"peony","#8959ff","#467fff"],
[456.697,876,388,59,"peony","#974cff","#467fff"],
[456.782,1050,578,68,"fan","#cd70ff",null],
[456.797,1260,420,51,"peony","#7b2bff","#467fff"],
[456.827,756,364,70,"peony","#be43ff","#467fff"],
[456.882,1274,578,68,"fan","#cd70ff",null],
[456.997,460,364,70,"peony","#8d4eff","#467fff"],
[456.997,596,364,68,"peony","#8f55ff","#467fff"],
[457.327,52,356,80,"peony","#7177ff","#467fff"],
[459.482,235,578,68,"fan","#cd70ff",null],
[459.482,438,578,68,"fan","#cd70ff",null],
[459.482,604,578,68,"fan","#cd70ff",null],
[459.582,32,578,68,"fan","#cd70ff",null],
[459.682,776,578,68,"fan","#cd70ff",null],
[459.727,268,332,85,"peony","#8358ff","#467fff"],
[459.727,756,332,74,"peony","#e339ff","#467fff"],
[459.727,1156,364,70,"peony","#8f3dff","#467fff"],
[459.782,914,578,68,"fan","#cd70ff",null],
[459.782,1050,578,68,"fan","#cd70ff",null],
[459.782,1169,578,68,"fan","#cd70ff",null],
[459.797,468,316,84,"peony","#a457ff","#467fff"],
[459.827,900,348,71,"peony","#8850ff","#467fff"],
[459.897,116,332,79,"peony","#7c5bff","#467fff"],
[459.897,604,380,61,"peony","#805cff","#467fff"],
[459.897,1036,396,56,"peony","#8747ff","#467fff"],
[459.897,1252,372,66,"peony","#8d38ff","#467fff"],
[459.982,1274,578,68,"fan","#cd70ff",null],
[462.482,235,578,68,"fan","#cd70ff",null],
[462.482,438,578,68,"fan","#cd70ff",null],
[462.482,604,578,68,"fan","#cd70ff",null],
[462.582,32,578,68,"fan","#cd70ff",null],
[462.582,776,578,68,"fan","#cd70ff",null],
[462.597,876,388,59,"peony","#b94eff","#467fff"],
[462.627,772,340,83,"peony","#e143ff","#467fff"],
[462.682,914,578,68,"fan","#cd70ff",null],
[462.697,1020,380,63,"peony","#a044ff","#467fff"],
[462.782,1050,578,68,"fan","#cd70ff",null],
[462.782,1169,578,68,"fan","#cd70ff",null],
[462.797,252,316,84,"peony","#8b5fff","#467fff"],
[462.797,1132,412,53,"peony","#8f3cff","#467fff"],
[462.882,1274,578,68,"fan","#cd70ff",null],
[462.927,76,340,79,"peony","#7762ff","#467fff"],
[462.997,452,340,73,"peony","#8856ff","#467fff"],
[462.997,620,324,78,"peony","#b44aff","#467fff"],
[463.127,1268,396,56,"peony","#5e35ff","#467fff"],
[465.557,284,316,88,"peony","#ff9aad","#467fff"],
[465.557,580,388,62,"peony","#ff67a7","#467fff"],
[465.587,780,388,70,"peony","#ff1b68","#467fff"],
[465.657,484,348,73,"peony","#ff6ca4","#467fff"],
[465.657,908,380,63,"peony","#ff437d","#467fff"],
[465.687,1268,412,61,"peony","#ff4062","#467fff"],
[465.757,124,364,66,"peony","#ff7e9b","#467fff"],
[465.957,1052,396,56,"peony","#ff5679","#467fff"],
[466.657,52,372,75,"peony","#ffb4b8","#467fff"],
[468.027,556,396,77,"peony","#ff86c3","#467fff"],
[468.627,116,340,75,"peony","#ffa0be","#467fff"],
[468.657,300,340,73,"peony","#ff679e","#467fff"],
[468.657,900,364,72,"peony","#ff4289","#467fff"],
[468.657,1052,388,59,"peony","#ff6b8a","#467fff"],
[468.657,1156,396,56,"peony","#ff5f8c","#467fff"],
[468.687,628,380,73,"peony","#ff809d","#467fff"],
[468.687,1252,404,73,"peony","#ff6486","#467fff"],
[468.757,476,348,71,"peony","#ff7380","#467fff"],
[468.827,780,388,78,"peony","#ff2a74","#467fff"],
[471.397,916,356,80,"peony","#ff8cd1","#ff2865"],
[471.587,1180,396,58,"peony","#ff6480","#ff2865"],
[471.657,140,332,93,"peony","#ff7d94","#ff2865"],
[471.657,1068,396,56,"peony","#ff4f7f","#ff2865"],
[471.687,644,396,77,"peony","#ff507d","#ff2865"],
[471.687,1260,396,56,"peony","#ff6879","#ff2865"],
[471.757,292,340,83,"peony","#ff4b85","#ff2865"],
[471.827,780,388,78,"peony","#ff7399","#ff2865"],
[474.527,796,372,64,"peony","#ff65a3","#ff2865"],
[474.657,116,380,65,"peony","#ff9dbe","#ff2865"],
[474.657,1172,404,60,"peony","#ff5a7b","#ff2865"],
[474.657,1276,396,56,"peony","#ff4a68","#ff2865"],
[474.687,924,372,79,"peony","#ff4a70","#ff2865"],
[474.757,500,348,82,"peony","#ff448a","#ff2865"],
[474.757,1044,396,75,"peony","#ff7396","#ff2865"],
[474.827,276,348,79,"peony","#ff92c2","#ff2865"],
[474.927,628,372,64,"peony","#ff4982","#ff2865"],
[475.487,812,292,97,"peony","#ff6b79","#ff2865"],
[475.627,188,404,56,"peony","#ff6984","#ff2865"],
[477.597,428,340,90,"peony","#1b6dff","#ff2865"],
[477.727,92,284,111,"peony","#5196ff","#ff2865"],
[477.757,1220,380,69,"peony","#1b80ff","#ff2865"],
[477.827,1028,388,80,"peony","#1b6bff","#ff2865"],
[477.927,612,324,101,"peony","#1b81ff","#ff2865"],
[477.997,1100,388,59,"peony","#693fff","#ff2865"],
[478.027,772,332,83,"peony","#1b8aff","#ff2865"],
[478.297,260,348,92,"peony","#1b7bff","#ff2865"],
[478.387,876,308,92,"peony","#4e5fff","#ff2865"],
[480.482,604,578,92,"mine","#ff1b48",null],
[480.687,180,412,65,"peony","#b540ff","#467fff"],
[480.797,900,308,87,"peony","#eb1bff","#467fff"],
[480.827,260,308,90,"peony","#4474ff","#467fff"],
[480.827,596,324,99,"peony","#1b7cff","#467fff"],
[480.827,1244,372,77,"peony","#3067ff","#467fff"],
[480.927,756,332,95,"peony","#446eff","#467fff"],
[480.997,1004,372,75,"peony","#1b65ff","#467fff"],
[481.027,108,268,95,"peony","#1f89ff","#467fff"],
[481.357,484,300,85,"peony","#5d68ff","#467fff"],
[481.682,604,578,56,"fan","#ffb1ac",null],
[481.782,235,578,48,"fan","#ffba9c",null],
[481.782,438,578,64,"fan","#ffc2bb",null],
[481.782,776,578,72,"fan","#ffa3aa",null],
[481.787,316,356,89,"peony","#3e61ff","#467fff"],
[481.882,32,578,56,"fan","#ffc089",null],
[481.982,914,578,92,"mine","#ff678c",null],
[482.082,1050,578,92,"mine","#ff5d79",null],
[482.082,1169,578,48,"fan","#ff987b",null],
[483.382,604,578,72,"fan","#ff8386",null],
[483.482,438,578,80,"fan","#ff7e86",null],
[483.482,776,578,88,"fan","#ff4262",null],
[483.657,116,284,100,"peony","#8183ff","#467fff"],
[483.682,914,578,92,"mine","#ff8ba1",null],
[483.727,260,332,98,"peony","#deefff","#467fff"],
[483.727,1012,388,78,"peony","#b78cff","#467fff"],
[483.727,1140,372,73,"peony","#b6b6ff","#467fff"],
[483.827,468,332,83,"peony","#a85aff","#467fff"],
[483.897,756,356,87,"peony","#5059ff","#467fff"],
[483.927,580,332,91,"peony","#a049ff","#467fff"],
[484.127,1276,380,69,"peony","#3f6fff","#467fff"],
[484.587,908,292,88,"peony","#ff1b88","#467fff"],
[484.682,235,578,92,"mine","#ff9394",null],
[484.682,776,578,64,"fan","#ff808f",null],
[484.982,1050,578,92,"mine","#ff2b7d",null],
[485.082,32,578,48,"fan","#ffa076",null],
[485.082,438,578,56,"fan","#ff979c",null],
[485.082,1169,578,92,"mine","#ff8ba0",null],
[485.382,914,578,92,"mine","#ff2266",null],
[485.482,604,578,92,"mine","#ff8781",null],
[486.382,235,578,72,"fan","#ff4160",null],
[486.382,776,578,88,"fan","#ff9cab",null],
[486.697,244,348,96,"peony","#ff1bc6","#467fff"],
[486.727,444,348,96,"peony","#ff8bf1","#467fff"],
[486.782,438,578,92,"mine","#ff5c69",null],
[486.897,748,340,94,"peony","#c9c9ff","#467fff"],
[486.927,1132,348,96,"peony","#ff1b78","#467fff"],
[487.027,1236,348,86,"peony","#ff1b82","#467fff"],
[487.182,604,578,92,"mine","#ff807e",null],
[487.182,914,578,92,"mine","#ff80a5",null],
[487.227,84,268,112,"peony","#3f6dff","#467fff"],
[487.287,628,308,104,"peony","#cbddff","#467fff"],
[487.587,852,388,80,"peony","#ffb2fc","#467fff"],
[487.982,438,578,56,"fan","#ff9498",null],
[488.082,776,578,96,"fan","#ffa0c1",null],
[488.282,32,578,56,"fan","#ff9b6b",null],
[488.282,1050,578,92,"mine","#ff1b51",null],
[488.582,1169,578,92,"mine","#ff3c49",null],
[489.082,235,578,48,"fan","#ff8f82",null],
[489.382,604,578,92,"mine","#ff7973",null],
[489.782,776,578,92,"mine","#ff1b1b",null],
[489.857,900,380,54,"glitter","#ff8072","#ff2865"],
[489.887,68,300,97,"glitter","#ff3c45","#ff2865"],
[489.987,76,388,50,"glitter","#ffa789","#ff2865"],
[490.087,444,340,72,"glitter","#ff5c6f","#ff2865"],
[490.087,620,348,60,"glitter","#ff8d81","#ff2865"],
[490.097,740,340,83,"glitter","#ff8584","#ff2865"],
[490.187,1132,380,68,"glitter","#ff726a","#ff2865"],
[490.287,260,324,77,"glitter","#ff8888","#ff2865"],
[490.297,1244,372,62,"glitter","#ff9f89","#ff2865"],
[491.082,604,578,92,"mine","#ff7568",null],
[491.087,716,276,87,"glitter","#ff3c54","#ff2865"],
[491.482,776,578,92,"mine","#ff3f4a",null],
[491.497,92,308,72,"glitter","#ff6162","#ff2865"],
[491.587,460,412,42,"glitter","#ff4960","#ff2865"],
[491.787,212,364,74,"glitter","#ff6773","#ff2865"],
[491.887,364,292,104,"glitter","#ff4b5c","#ff2865"],
[491.957,84,404,51,"glitter","#ffad8f","#ff2865"],
[493.587,436,404,53,"glitter","#ff8d82","#ff2865"],
[494.087,132,356,65,"glitter","#ffdeab","#ff2865"],
[495.587,652,308,78,"glitter","#ff9e84","#ff2865"],
[495.587,1028,436,35,"glitter","#ff806c","#ff2865"],
[495.857,588,380,68,"glitter","#ff8578","#ff2865"],
[496.182,776,578,92,"mine","#ff766a",null],
[496.257,92,284,79,"glitter","#ebffa9","#ff2865"],
[496.282,914,578,92,"mine","#ff796f",null],
[496.357,36,444,40,"glitter","#e4ffb0","#ff2865"],
[497.687,460,356,61,"glitter","#ffb8a1","#ff2865"],
[497.687,1276,420,55,"glitter","#ffbd90","#ff2865"],
[497.697,596,284,96,"glitter","#ffa18a","#ff2865"],
[497.757,660,404,45,"glitter","#ffc0a7","#ff2865"],
[497.827,52,340,85,"glitter","#ecffb9","#ff2865"],
[497.897,268,388,55,"glitter","#ffeec4","#ff2865"],
[497.997,868,252,106,"glitter","#ff8c79","#ff2865"],
[498.097,1132,292,77,"glitter","#ffad74","#ff2865"],
[498.157,188,412,56,"glitter","#fffcba","#ff2865"],
[498.182,604,578,92,"mine","#ffab82",null],
[498.197,268,236,124,"glitter","#ffa682","#ff2865"],
[498.282,438,578,92,"mine","#ffd299",null],
[498.282,776,578,92,"mine","#ffc38f",null],
[498.282,1169,578,92,"mine","#ffe6b9",null],
[498.382,914,578,92,"mine","#ffd59e",null],
[498.727,172,292,75,"glitter","#fff4be","#ff2865"],
[498.782,32,578,72,"fan","#ffe8ba",null],
[498.957,36,252,91,"glitter","#ffb1af","#ff2865"],
[499.882,604,578,92,"mine","#ffc9b4",null],
[499.882,1050,578,92,"mine","#ffdeb7",null],
[499.927,252,300,76,"glitter","#ff9b92","#ff2865"],
[499.957,36,332,86,"glitter","#ff867d","#ff2865"],
[499.982,438,578,92,"mine","#ffd8ba",null],
[499.982,776,578,92,"mine","#ffc2ab",null],
[500.027,796,468,26,"glitter","#ffb49c","#ff2865"],
[500.087,300,444,35,"glitter","#ffeace","#ff2865"],
[500.297,116,444,44,"glitter","#ff8275","#ff2865"],
[500.587,852,212,99,"glitter","#ff3f26","#ff2865"],
[500.757,1164,268,103,"glitter","#ff6d52","#ff2865"],
[500.797,508,428,51,"glitter","#ffa78f","#ff2865"],
[500.827,1276,452,34,"glitter","#ffb582","#ff2865"],
[500.897,956,428,43,"glitter","#ffd9b5","#ff2865"],
[501.027,228,316,73,"glitter","#f9ffbe","#ff2865"],
[501.027,308,196,117,"glitter","#ff1b2d","#ff2865"],
[501.157,68,316,79,"glitter","#ccffa3","#ff2865"],
[501.187,1260,372,70,"glitter","#e7ff9d","#ff2865"],
[501.257,356,436,39,"glitter","#eaffac","#ff2865"],
[501.987,196,388,57,"glitter","#c7ffa3","#ff2865"],
[501.987,500,396,47,"glitter","#f2ffb9","#ff2865"],
[502.127,908,476,32,"glitter","#ffe49e","#ff2865"],
[502.387,332,292,86,"glitter","#d2ffa6","#ff2865"],
[503.887,652,428,43,"glitter","#ff5862","#ff2865"],
[503.987,156,396,59,"glitter","#ff9a7f","#ff2865"],
[504.157,1180,292,90,"glitter","#ff1b1b","#ff2865"],
[504.227,60,220,117,"glitter","#ff1b1b","#ff2865"],
[504.227,572,212,137,"glitter","#ff1b1b","#ff2865"],
[504.557,956,236,92,"glitter","#ff1b1b","#ff2865"],
[505.657,604,420,53,"glitter","#ff1b32","#ff2865"],
[505.687,756,404,51,"glitter","#ff1b29","#ff2865"],
[505.697,380,436,43,"glitter","#ff1b3c","#ff2865"],
[505.757,180,396,47,"glitter","#ff1b4b","#ff2865"],
[505.827,268,332,74,"glitter","#ff1b4a","#ff2865"],
[505.957,1116,332,82,"glitter","#ff1b32","#ff2865"],
[506.097,572,324,67,"glitter","#ff1b2b","#ff2865"],
[506.127,364,300,101,"glitter","#ff1b38","#ff2865"],
[506.757,732,316,75,"glitter","#ff1b33","#ff2865"],
[506.927,772,412,44,"glitter","#ff1b2c","#ff2865"],
[507.157,604,436,37,"glitter","#ff1b2f","#ff2865"],
[507.397,892,300,101,"glitter","#ff1b34","#ff2865"],
[507.427,420,428,38,"glitter","#ff1b46","#ff2865"],
[508.497,892,316,68,"glitter","#ff347e","#ff2865"],
[508.497,964,428,36,"glitter","#ff226f","#ff2865"],
[508.597,588,364,55,"glitter","#ff1b3e","#ff2865"],
[508.827,684,348,75,"glitter","#ff1b33","#ff2865"],
[509.797,364,324,73,"glitter","#ff1b68","#ff2865"],
[510.097,308,428,51,"glitter","#ff4684","#ff2865"],
[510.397,812,388,53,"glitter","#ff1b51","#ff2865"],
[520.301,235,578,72,"fan","#ff92ae",null],
[520.501,604,578,72,"fan","#ffabc0",null],
[520.601,438,578,72,"fan","#ffb2c8",null],
[520.601,776,578,64,"fan","#ff7aa4",null],
[521.101,32,578,56,"fan","#ffb791",null],
[521.301,914,578,64,"fan","#ffb4e2",null],
[521.801,1050,578,92,"mine","#ffb3d2",null],
[521.906,1164,428,42,"palm","#ddf7ff","#ff2865"],
[522.001,235,578,92,"mine","#ffa2c4",null],
[522.106,76,364,50,"palm","#ddf7ff","#ff2865"],
[522.106,308,348,42,"palm","#ddf7ff","#ff2865"],
[522.106,620,404,44,"palm","#ddf7ff","#ff2865"],
[522.201,604,578,92,"mine","#ffa5bf",null],
[522.206,788,404,42,"palm","#ddf7ff","#ff2865"],
[522.276,892,404,52,"palm","#ddf7ff","#ff2865"],
[522.276,1276,428,52,"palm","#ddf7ff","#ff2865"],
[522.301,438,578,92,"mine","#ffb4cd",null],
[522.301,776,578,92,"mine","#ffb5d3",null],
[522.346,1052,420,42,"palm","#ddf7ff","#ff2865"],
[522.706,476,420,42,"palm","#ddf7ff","#ff2865"],
[522.801,32,578,92,"mine","#ffbc9e",null],
[523.001,914,578,92,"mine","#ffc2e9",null],
[523.406,84,404,54,"palm","#ddf7ff","#ff2865"],
[523.501,1050,578,92,"mine","#ffb6d4",null],
[523.676,764,428,42,"palm","#ddf7ff","#ff2865"],
[523.806,932,404,46,"palm","#ddf7ff","#ff2865"],
[523.846,1140,444,42,"palm","#ddf7ff","#ff2865"],
[523.901,604,578,92,"mine","#ffcae2",null],
[523.906,284,372,42,"palm","#ddf7ff","#ff2865"],
[523.906,1076,372,59,"palm","#ddf7ff","#ff2865"],
[523.946,1260,404,50,"palm","#ddf7ff","#ff2865"],
[524.001,438,578,92,"mine","#ffd1e7",null],
[524.001,776,578,92,"mine","#ffc4e4",null],
[524.106,500,388,56,"palm","#ddf7ff","#ff2865"],
[524.506,108,412,44,"palm","#ddf7ff","#ff2865"],
[524.701,914,578,92,"mine","#ffb0e1",null],
[524.801,235,578,72,"fan","#ffaccc",null],
[525.201,1050,578,92,"mine","#ff9bc0",null],
[525.601,604,578,92,"mine","#ffc3dd",null],
[525.701,438,578,92,"mine","#ffcbe3",null],
[525.701,776,578,92,"mine","#ffbddf",null],
[525.746,148,388,42,"palm","#ddf7ff","#ff2865"],
[525.906,292,404,50,"palm","#ddf7ff","#ff2865"],
[525.976,900,436,52,"palm","#ddf7ff","#ff2865"],
[526.006,468,396,59,"palm","#ddf7ff","#ff2865"],
[526.206,1276,444,42,"palm","#ddf7ff","#ff2865"],
[526.401,914,578,92,"mine","#ffb5df",null],
[526.446,796,396,42,"palm","#ddf7ff","#ff2865"],
[526.501,235,578,72,"fan","#ffb7d0",null],
[526.601,32,578,72,"fan","#ffb993",null],
[526.706,172,388,44,"palm","#ddf7ff","#ff2865"],
[526.901,1050,578,92,"mine","#ffbbda",null],
[527.301,604,578,92,"mine","#ffc9e6",null],
[527.401,776,578,92,"mine","#ffb8dc",null],
[527.406,100,380,42,"palm","#ddf7ff","#ff2865"],
[527.646,612,364,50,"palm","#ddf7ff","#ff2865"],
[527.706,1052,436,54,"palm","#ddf7ff","#ff2865"],
[527.746,1212,396,52,"palm","#ddf7ff","#ff2865"],
[527.776,772,436,50,"palm","#ddf7ff","#ff2865"],
[528.006,900,412,48,"palm","#ddf7ff","#ff2865"],
[528.101,914,578,92,"mine","#ffc0ed",null],
[528.201,235,578,64,"fan","#ffafc4",null],
[528.276,284,340,46,"palm","#ddf7ff","#ff2865"],
[528.301,32,578,80,"fan","#ffbb96",null],
[528.306,324,428,42,"palm","#ddf7ff","#ff2865"],
[528.376,196,412,44,"palm","#ddf7ff","#ff2865"],
[528.401,438,578,80,"fan","#ffc8e2",null],
[528.406,508,380,50,"palm","#ddf7ff","#ff2865"],
[528.601,1050,578,92,"mine","#ffb0d1",null],
[529.001,604,578,80,"fan","#ffc6e4",null],
[529.101,776,578,92,"mine","#ffbbd9",null],
[529.301,438,578,80,"fan","#ffb1c2",null],
[529.801,914,578,92,"mine","#f5dcff",null],
[529.901,235,578,64,"fan","#ff91b1",null],
[530.076,620,396,46,"palm","#ddf7ff","#ff2865"],
[530.106,484,404,42,"palm","#ddf7ff","#ff2865"],
[530.106,900,412,50,"palm","#ddf7ff","#ff2865"],
[530.176,148,348,52,"palm","#ddf7ff","#ff2865"],
[530.176,284,420,50,"palm","#ddf7ff","#ff2865"],
[530.206,1260,420,48,"palm","#ddf7ff","#ff2865"],
[530.276,1060,420,46,"palm","#ddf7ff","#ff2865"],
[530.276,1180,412,46,"palm","#ddf7ff","#ff2865"],
[530.301,1050,578,92,"mine","#ff97b3",null],
[530.701,32,578,72,"fan","#ffb590",null],
[530.701,604,578,80,"fan","#ffb2cd",null],
[530.801,776,578,92,"mine","#ffc6e1",null],
[531.001,438,578,88,"fan","#ffc0ce",null],
[531.106,660,412,48,"palm","#ddf7ff","#ff2865"],
[531.501,914,578,92,"mine","#ffcdf8",null],
[531.601,235,578,72,"fan","#ff7998",null],
[532.001,1050,578,92,"mine","#ff7da7",null],
[532.106,100,372,46,"palm","#ddf7ff","#ff2865"],
[532.106,284,404,52,"palm","#ddf7ff","#ff2865"],
[532.106,1052,428,42,"palm","#ddf7ff","#ff2865"],
[532.116,468,396,46,"palm","#ddf7ff","#ff2865"],
[532.176,1276,444,42,"palm","#ddf7ff","#ff2865"],
[532.206,1164,428,52,"palm","#ddf7ff","#ff2865"],
[532.276,620,420,48,"palm","#ddf7ff","#ff2865"],
[532.276,748,388,44,"palm","#ddf7ff","#ff2865"],
[532.276,884,420,44,"palm","#ddf7ff","#ff2865"],
[532.401,604,578,92,"mine","#ff9bba",null],
[532.501,32,578,88,"fan","#ffb693",null],
[532.501,776,578,92,"mine","#ffc4df",null],
[532.701,438,578,88,"fan","#ffa1ba",null],
[533.201,914,578,92,"mine","#ffbae7",null],
[533.301,235,578,72,"fan","#ff89a4",null],
[534.076,92,404,42,"palm","#ddf7ff","#ff2865"],
[534.101,604,578,96,"fan","#ff88a7",null],
[534.106,900,420,52,"palm","#ddf7ff","#ff2865"],
[534.106,1172,436,42,"palm","#ddf7ff","#ff2865"],
[534.176,636,380,48,"palm","#ddf7ff","#ff2865"],
[534.176,1052,428,42,"palm","#ddf7ff","#ff2865"],
[534.201,776,578,80,"fan","#ff99bf",null],
[534.206,484,396,42,"palm","#ddf7ff","#ff2865"],
[534.206,788,404,44,"palm","#ddf7ff","#ff2865"],
[534.276,1276,436,42,"palm","#ddf7ff","#ff2865"],
[534.306,284,396,44,"palm","#ddf7ff","#ff2865"],
[534.401,438,578,96,"fan","#ffa0b1",null],
[534.901,914,578,56,"fan","#ff8ab5",null],
[534.901,1050,578,56,"fan","#ff8fa9",null],
[535.001,235,578,88,"fan","#ff98b6",null],
[535.376,356,396,51,"palm","#ff2865","#fff1d3"],
[535.801,604,578,92,"mine","#ffa1bc",null],
[535.901,776,578,72,"fan","#ff9dbf",null],
[536.076,100,380,56,"palm","#ff2865","#fff1d3"],
[536.101,438,578,92,"mine","#ff9fb4",null],
[536.106,628,412,54,"palm","#ff2865","#fff1d3"],
[536.106,900,428,36,"palm","#ff2865","#fff1d3"],
[536.106,1188,436,41,"palm","#ff2865","#fff1d3"],
[536.206,1044,420,44,"palm","#ff2865","#fff1d3"],
[536.216,484,396,55,"palm","#ff2865","#fff1d3"],
[536.276,276,380,54,"palm","#ff2865","#fff1d3"],
[536.276,780,412,42,"palm","#ff2865","#fff1d3"],
[536.601,914,578,64,"fan","#ffa5c4",null],
[536.601,1050,578,64,"fan","#ff9bba",null],
[536.701,235,578,72,"fan","#ff9cb2",null],
[537.176,164,372,53,"palm","#ff2865","#fff1d3"],
[537.346,532,388,67,"palm","#ff2865","#fff1d3"],
[537.346,1260,412,42,"palm","#ff2865","#fff1d3"],
[537.376,348,396,59,"palm","#ff2865","#fff1d3"],
[537.376,460,420,40,"palm","#ff2865","#fff1d3"],
[537.501,604,578,92,"mine","#ff95b6",null],
[537.601,776,578,72,"fan","#ff98be",null],
[537.801,438,578,80,"fan","#ffa6b7",null],
[538.301,914,578,64,"fan","#ff9bc8",null],
[538.301,1050,578,56,"fan","#ff94b0",null],
[538.401,235,578,72,"fan","#ff83a4",null],
[538.501,32,578,72,"fan","#ffb998",null],
[539.201,604,578,92,"mine","#ff8db5",null],
[539.216,612,356,74,"palm","#ff2865","#fff1d3"],
[539.316,444,340,85,"ring","#ff2865","#fff1d3"],
[539.376,916,404,45,"palm","#ff2865","#fff1d3"],
[539.406,1124,428,45,"palm","#ff2865","#fff1d3"],
[539.446,900,316,94,"ring","#ff2865","#fff1d3"],
[539.506,100,364,59,"palm","#ff2865","#fff1d3"],
[539.546,300,292,96,"ring","#ff2865","#fff1d3"],
[539.576,788,404,51,"palm","#ff2865","#fff1d3"],
[539.576,1276,396,53,"palm","#ff2865","#fff1d3"],
[539.646,1020,348,60,"palm","#ff2865","#fff1d3"],
[539.746,284,420,48,"palm","#ff2865","#fff1d3"],
[540.001,1050,578,92,"mine","#ff7faa",null],
[540.806,724,388,55,"palm","#ff2865","#fff1d3"],
[540.901,604,578,80,"fan","#ffa9b3",null],
[541.076,1164,428,36,"palm","#ff2865","#fff1d3"],
[541.106,916,420,42,"palm","#ff2865","#fff1d3"],
[541.201,235,578,64,"fan","#ffc0c6",null],
[541.201,1050,578,64,"fan","#ff68a4",null],
[541.401,32,578,72,"fan","#ffdb89",null],
[541.401,438,578,96,"fan","#ffd7e9",null],
[541.901,914,578,56,"fan","#ffbfde",null],
[542.001,776,578,72,"fan","#ffa1cd",null],
[542.216,596,340,85,"ring","#ff2865","#fff1d3"],
[542.246,1036,332,82,"ring","#ff2865","#fff1d3"],
[542.316,764,380,52,"palm","#ff2865","#fff1d3"],
[542.416,436,348,79,"palm","#ff2865","#fff1d3"],
[542.546,1140,380,54,"palm","#ff2865","#fff1d3"],
[542.601,604,578,88,"fan","#ffadc4",null],
[542.616,100,324,86,"ring","#ff2865","#fff1d3"],
[542.616,268,308,91,"ring","#ff2865","#fff1d3"],
[542.646,884,348,70,"palm","#ff2865","#fff1d3"],
[542.646,1252,356,69,"palm","#ff2865","#fff1d3"],
[542.876,92,412,52,"palm","#ff2865","#fff1d3"],
[543.101,438,578,92,"mine","#ffc9d9",null],
[543.301,32,578,72,"fan","#ffd49f",null],
[543.401,235,578,72,"fan","#ffd2cb",null],
[543.906,564,412,50,"palm","#ff2865","#fff1d3"],
[544.076,1148,284,106,"ring","#ff2865","#fff1d3"],
[544.276,196,396,57,"palm","#ff2865","#fff1d3"],
[544.301,604,578,104,"fan","#ffc5d8",null],
[544.376,148,220,133,"ring","#ff2865","#fff1d3"],
[544.701,776,578,88,"fan","#ffbdd9",null],
[545.101,235,578,64,"fan","#ffdbe1",null],
[545.101,1050,578,92,"mine","#ffabcb",null],
[545.201,438,578,92,"mine","#ffacc8",null],
[545.201,914,578,92,"mine","#ffabd2",null],
[545.301,32,578,72,"fan","#ffd0ad",null],
[545.316,1140,396,49,"palm","#ff2865","#fff1d3"],
[545.346,284,340,62,"ring","#ff2865","#fff1d3"],
[545.376,772,388,50,"palm","#ff2865","#fff1d3"],
[545.406,1036,380,60,"palm","#ff2865","#fff1d3"],
[545.476,124,340,72,"ring","#ff2865","#fff1d3"],
[545.476,1276,380,60,"palm","#ff2865","#fff1d3"],
[545.516,468,332,78,"ring","#ff2865","#fff1d3"],
[545.606,644,364,57,"palm","#ff2865","#fff1d3"],
[545.606,932,396,47,"palm","#ff2865","#fff1d3"],
[546.001,604,578,96,"fan","#ffa8c1",null],
[546.576,132,396,59,"palm","#ff2865","#fff1d3"],
[546.801,235,578,72,"fan","#ffcdcc",null],
[546.976,996,436,45,"palm","#ff2865","#fff1d3"],
[547.101,438,578,72,"fan","#ffaecd",null],
[547.101,776,578,72,"fan","#ffc8de",null],
[547.106,396,412,42,"palm","#ff2865","#fff1d3"],
[547.201,914,578,72,"fan","#ffb4d7",null],
[547.301,32,578,72,"fan","#ffbea3",null],
[547.701,604,578,92,"mine","#ffbdc7",null],
[548.216,1116,380,62,"palm","#ff2865","#fff1d3"],
[548.501,235,578,88,"fan","#ffa9bd",null],
[548.506,116,348,60,"palm","#ff2865","#fff1d3"],
[548.506,756,396,59,"palm","#ff2865","#fff1d3"],
[548.546,476,364,66,"palm","#ff2865","#fff1d3"],
[548.576,908,388,61,"palm","#ff2865","#fff1d3"],
[548.576,1012,364,70,"palm","#ff2865","#fff1d3"],
[548.576,1276,412,50,"palm","#ff2865","#fff1d3"],
[548.601,914,578,92,"mine","#ff98c3",null],
[548.616,588,316,75,"ring","#ff2865","#fff1d3"],
[548.706,244,372,70,"palm","#ff2865","#fff1d3"],
[548.706,892,308,85,"ring","#ff2865","#fff1d3"],
[548.801,438,578,48,"fan","#ff93bd",null],
[548.801,776,578,92,"mine","#ff88af",null],
[549.676,164,396,47,"palm","#ff2865","#fff1d3"],
[549.676,788,436,41,"palm","#ff2865","#fff1d3"],
[549.976,1220,316,96,"ring","#ff2865","#fff1d3"],
[550.076,1204,436,37,"palm","#ff2865","#fff1d3"],
[550.176,204,244,101,"ring","#ff2865","#fff1d3"],
[550.376,1028,276,104,"ring","#ff2865","#fff1d3"],
[550.576,396,372,64,"palm","#ff2865","#fff1d3"],
[552.376,268,300,105,"peony","#ffbb79","#467fff"],
[552.376,596,308,105,"peony","#ffbb79","#467fff"],
[552.376,900,372,109,"peony","#ffbb79","#467fff"],
[552.516,1140,388,98,"peony","#ffbb79","#467fff"],
[553.776,156,292,109,"peony","#ffbb79","#467fff"],
[553.776,948,292,92,"peony","#ffbb79","#467fff"],
[553.901,776,578,92,"mine","#ff1b5c",null],
[553.976,1228,428,92,"peony","#ffbb79","#467fff"],
[554.006,1092,444,126,"peony","#ffbb79","#467fff"],
[555.176,548,388,122,"peony","#ffbb79","#467fff"],
[555.276,684,404,96,"peony","#ffbb79","#467fff"],
[555.276,804,380,115,"peony","#ffbb79","#467fff"],
[555.476,1220,380,94,"peony","#ffbb79","#467fff"],
[557.276,1276,364,113,"peony","#ffbb79","#467fff"],
[557.376,1020,372,111,"peony","#ffbb79","#467fff"],
[557.406,436,340,126,"peony","#ffbb79","#467fff"],
[557.546,220,348,98,"peony","#ffbb79","#467fff"],
[557.601,776,578,92,"mine","#ff7b75",null],
[557.616,108,340,107,"peony","#ffbb79","#467fff"],
[558.706,1212,444,122,"peony","#ffbb79","#467fff"],
[558.806,476,236,103,"peony","#ffbb79","#467fff"],
[559.001,776,578,92,"mine","#ff3a64",null],
[559.076,100,236,115,"peony","#ffbb79","#467fff"],
[560.376,940,340,122,"peony","#ffbb79","#467fff"],
[560.401,32,578,64,"fan","#fff48b",null],
[561.201,438,578,64,"fan","#faffcf",null],
[561.601,604,578,72,"fan","#fffdc7",null],
[561.801,776,578,64,"fan","#fbffbf",null],
[562.101,32,578,72,"fan","#fcffa7",null],
[562.901,438,578,56,"fan","#f0ffcd",null],
[563.301,604,578,72,"fan","#ebffc8",null],
[563.501,776,578,56,"fan","#fdffc1",null],
[563.801,32,578,64,"fan","#feff9e",null],
[564.001,235,578,72,"fan","#f4ffc5",null],
[564.006,948,428,119,"peony","#ffbb79","#467fff"],
[565.001,604,578,72,"fan","#e8ffc4",null],
[565.006,756,396,94,"peony","#ffbb79","#467fff"],
[565.201,438,578,92,"mine","#ecffcb",null],
[565.201,776,578,92,"mine","#d2ffac",null],
[565.246,540,388,111,"peony","#ffbb79","#467fff"],
[565.276,380,388,119,"peony","#ffbb79","#467fff"],
[565.301,1050,578,92,"mine","#d5ffb5",null],
[565.346,164,420,117,"peony","#ffbb79","#467fff"],
[565.346,260,332,94,"peony","#ffbb79","#467fff"],
[565.346,1268,412,94,"peony","#ffbb79","#467fff"],
[565.376,1028,412,126,"peony","#ffbb79","#467fff"],
[565.406,924,348,96,"peony","#ffbb79","#467fff"],
[565.501,32,578,80,"fan","#f1ffa9",null],
[565.576,60,308,96,"peony","#ffbb79","#467fff"],
[565.601,914,578,92,"mine","#dcffcc",null],
[565.701,235,578,88,"fan","#e8ffbd",null],
[565.876,620,348,66,"glitter","#f7ffbf","#fff1d3"],
[566.406,700,436,47,"glitter","#ffeeb9","#39fc99"],
[566.701,604,578,92,"mine","#f0ffcb",null],
[566.806,212,380,54,"glitter","#fff1ad","#fff1d3"],
[566.806,484,444,35,"glitter","#ffdfae","#39fc99"],
[566.901,438,578,92,"mine","#faffcd",null],
[566.901,776,578,92,"mine","#e1ffb3",null],
[566.906,412,396,59,"glitter","#ffeab0","#39fc99"],
[567.201,32,578,72,"fan","#f6ffa0",null],
[567.401,235,578,72,"fan","#fdffc5",null],
[567.506,68,396,55,"glitter","#fff19b","#39fc99"],
[568.401,604,578,92,"mine","#ebffbb",null],
[568.601,438,578,92,"mine","#ffedbb",null],
[568.601,776,578,92,"mine","#efffaf",null],
[568.901,32,578,72,"fan","#fffb9e",null],
[569.001,1050,578,92,"mine","#fcffbd",null],
[569.101,235,578,92,"mine","#f9ffc6",null],
[569.246,292,364,63,"glitter","#fffac9","#fff1d3"],
[569.316,156,388,65,"glitter","#edffa6","#fff1d3"],
[569.446,84,300,74,"glitter","#ffe5cd","#fff1d3"],
[569.446,620,364,57,"glitter","#ffebd1","#fff1d3"],
[569.446,780,340,70,"glitter","#ffe8d1","#fff1d3"],
[569.476,1020,372,68,"glitter","#e7ffb6","#fff1d3"],
[569.806,452,348,70,"glitter","#fdffd7","#fff1d3"],
[570.101,604,578,92,"mine","#eaffc1",null],
[570.106,1260,404,45,"glitter","#f7ffb0","#39fc99"],
[570.206,892,364,55,"glitter","#ffe0b4","#fff1d3"],
[570.301,776,578,92,"mine","#e2ffaf",null],
[570.306,1148,364,55,"glitter","#ffe798","#fff1d3"],
[570.401,438,578,92,"mine","#ffe5b7",null],
[570.601,32,578,92,"mine","#f4ffb3",null],
[571.001,235,578,92,"mine","#fff7c0",null],
[571.501,1050,578,92,"mine","#fff1b5",null],
[572.001,776,578,92,"mine","#f8ffb8",null],
[572.106,204,396,55,"glitter","#fffea6","#39fc99"],
[573.346,76,308,87,"glitter","#ffbcaa","#fff1d3"],
[573.416,268,300,80,"glitter","#ff93b7","#fff1d3"],
[573.516,892,340,70,"glitter","#ff9795","#fff1d3"],
[573.606,1020,348,62,"glitter","#ff5893","#fff1d3"],
[573.606,1132,372,53,"glitter","#ff618d","#fff1d3"],
[573.616,628,340,66,"glitter","#ffd3b8","#fff1d3"],
[573.676,764,324,67,"glitter","#ffbbc5","#fff1d3"],
[573.746,468,332,68,"glitter","#ffd8c7","#fff1d3"],
[574.616,1276,428,47,"glitter","#ffe597","#39fc99"],
[574.676,316,292,75,"glitter","#ff94c0","#fff1d3"],
[574.816,1276,356,59,"glitter","#ff5587","#fff1d3"],
[574.916,428,348,64,"glitter","#ffd4c4","#fff1d3"],
[575.016,4,332,86,"glitter","#ffc4d6","#fff1d3"],
[575.046,780,348,73,"glitter","#ffa093","#fff1d3"],
[575.176,220,252,104,"glitter","#ff84bc","#fff1d3"],
[575.216,76,276,95,"glitter","#ffbdc1","#fff1d3"],
[575.276,684,300,74,"glitter","#ffd4d9","#fff1d3"],
[575.616,868,292,77,"glitter","#ff9e88","#fff1d3"],
[576.216,1252,380,52,"glitter","#ff7c80","#fff1d3"],
[576.316,108,324,83,"glitter","#ff9fbf","#fff1d3"],
[576.476,468,340,64,"glitter","#ffa7bc","#fff1d3"],
[576.516,644,348,62,"glitter","#ffccc9","#fff1d3"],
[576.606,268,316,68,"glitter","#ff93cf","#fff1d3"],
[576.716,876,340,72,"glitter","#ffced6","#fff1d3"],
[576.716,1028,364,63,"glitter","#ffcac0","#fff1d3"],
[577.406,1148,364,63,"glitter","#ffd9d7","#fff1d3"],
[577.646,636,372,60,"glitter","#ffcecc","#fff1d3"],
[577.916,804,316,68,"glitter","#ffccd5","#fff1d3"],
[578.416,1236,420,55,"glitter","#ffcec5","#39fc99"],
[578.516,44,276,81,"glitter","#ffabc2","#fff1d3"],
[578.646,1132,324,75,"glitter","#ffcfc9","#fff1d3"],
[578.776,1148,404,58,"glitter","#ffc3b6","#39fc99"],
[578.816,932,388,61,"glitter","#ffcbc6","#fff1d3"],
[578.916,1012,308,72,"glitter","#ffcbc8","#fff1d3"],
[579.316,804,364,61,"glitter","#ffd7e1","#fff1d3"],
[579.346,468,332,66,"glitter","#ffc0cd","#fff1d3"],
[579.616,116,308,78,"glitter","#ffdfeb","#fff1d3"],
[579.706,612,340,62,"glitter","#ffa0c6","#fff1d3"],
[580.446,748,292,88,"glitter","#ff93b0","#fff1d3"],
[580.516,876,388,55,"glitter","#ffd9ea","#fff1d3"],
[580.516,1044,348,62,"glitter","#ffdee2","#fff1d3"],
[580.716,340,300,86,"glitter","#ffd3da","#fff1d3"],
[580.716,1236,364,66,"glitter","#ffc6b9","#fff1d3"],
[581.006,1156,364,74,"glitter","#ffc5c0","#fff1d3"],
[581.116,532,292,75,"glitter","#ff5e91","#fff1d3"],
[581.316,52,260,117,"glitter","#ffc1cc","#fff1d3"],
[581.316,204,268,88,"glitter","#ffced6","#fff1d3"],
[581.316,868,308,81,"glitter","#ffad99","#fff1d3"],
[581.346,444,380,52,"glitter","#ff99b0","#fff1d3"],
[581.516,156,372,55,"glitter","#ffcfdf","#fff1d3"],
[581.616,68,356,61,"glitter","#ffcacf","#fff1d3"],
[581.916,292,356,67,"glitter","#ffced9","#fff1d3"],
[582.416,868,356,71,"glitter","#ffd0d7","#fff1d3"],
[582.416,1028,348,68,"glitter","#ffcdd0","#fff1d3"],
[582.576,100,292,79,"glitter","#ffe2e7","#fff1d3"],
[582.576,740,372,55,"glitter","#ffc5bf","#fff1d3"],
[582.616,1164,388,48,"glitter","#ffc9c1","#fff1d3"],
[582.646,452,348,70,"glitter","#ffd4db","#fff1d3"],
[582.716,1244,356,74,"glitter","#ffcbc0","#fff1d3"],
[583.116,564,380,62,"glitter","#ffdce6","#fff1d3"],
[583.546,332,252,87,"glitter","#ffdee7","#fff1d3"],
[583.716,844,412,54,"glitter","#ffc2c6","#39fc99"],
[583.716,1236,436,39,"glitter","#ffddd4","#39fc99"],
[583.816,812,324,69,"glitter","#ffd8d6","#fff1d3"],
[584.016,1196,364,55,"glitter","#ffc3ae","#fff1d3"],
[584.116,1124,404,51,"glitter","#ffcbc3","#39fc99"],
[584.216,588,348,64,"glitter","#ffdee9","#fff1d3"],
[584.216,716,316,83,"glitter","#ffd9d9","#fff1d3"],
[584.276,1004,292,86,"glitter","#ffdbee","#fff1d3"],
[584.346,980,364,66,"glitter","#ffe1fb","#fff1d3"],
[584.416,60,284,79,"glitter","#ffe0ec","#fff1d3"],
[584.616,172,308,87,"glitter","#efe0ff","#fff1d3"],
[584.916,820,428,36,"glitter","#ffe8f8","#39fc99"],
[585.016,1276,420,51,"glitter","#ffedfe","#39fc99"],
[585.076,276,356,74,"glitter","#d2ceff","#fff1d3"],
[585.116,484,364,70,"glitter","#fde9ff","#fff1d3"],
[585.146,92,396,61,"glitter","#e8dfff","#39fc99"],
[585.146,660,404,49,"glitter","#ffe1f2","#39fc99"],
[585.206,588,324,88,"glitter","#ffddf8","#fff1d3"],
[585.206,1060,396,57,"glitter","#f0d6ff","#39fc99"],
[585.206,1156,380,64,"glitter","#ffe4fe","#fff1d3"],
[585.316,900,380,54,"glitter","#efe2ff","#fff1d3"],
[586.076,164,404,58,"glitter","#f6d9ff","#39fc99"],
[586.076,484,412,56,"glitter","#ffc5f8","#39fc99"],
[586.076,1276,380,66,"glitter","#fed2ff","#fff1d3"],
[586.176,292,396,51,"glitter","#f6d1ff","#39fc99"],
[586.276,900,412,42,"glitter","#ff957a","#39fc99"],
[588.006,1252,412,46,"glitter","#f9e4ff","#39fc99"],
[588.016,900,404,51,"glitter","#ded5ff","#39fc99"],
[588.046,476,388,57,"glitter","#ece3ff","#fff1d3"],
[588.046,1044,388,55,"glitter","#e8dbff","#fff1d3"],
[588.116,292,340,74,"glitter","#d1d5ff","#fff1d3"],
[588.116,1172,412,54,"glitter","#f4e7ff","#39fc99"],
[588.146,636,388,59,"glitter","#ffd8ef","#fff1d3"],
[588.146,780,388,57,"glitter","#eed7ff","#fff1d3"],
[588.216,100,372,66,"glitter","#e9dfff","#fff1d3"],
[589.076,492,436,37,"glitter","#f8beff","#39fc99"],
[589.076,1012,356,80,"glitter","#cea6ff","#fff1d3"],
[589.106,356,308,74,"glitter","#e7beff","#fff1d3"],
[589.176,60,412,42,"glitter","#ffe8eb","#39fc99"],
[589.176,148,404,47,"glitter","#ffd9e9","#39fc99"],
[591.016,284,324,81,"peony","#467fff","#fff1d3"],
[591.016,916,396,79,"peony","#467fff","#fff1d3"],
[591.016,1172,404,83,"peony","#467fff","#fff1d3"],
[591.046,92,372,81,"peony","#467fff","#fff1d3"],
[591.116,620,388,79,"peony","#467fff","#fff1d3"],
[591.116,780,388,77,"peony","#467fff","#fff1d3"],
[591.116,1276,436,77,"peony","#467fff","#fff1d3"],
[591.146,484,348,79,"peony","#467fff","#fff1d3"],
[591.176,1068,412,79,"peony","#467fff","#fff1d3"],
[591.976,884,356,87,"peony","#467fff","#fff1d3"],
[592.076,164,372,90,"peony","#467fff","#fff1d3"],
[592.076,236,340,92,"peony","#467fff","#fff1d3"],
[592.076,1244,396,96,"peony","#467fff","#fff1d3"],
[592.106,596,340,77,"peony","#467fff","#fff1d3"],
[592.106,764,340,81,"peony","#467fff","#fff1d3"],
[593.816,1052,388,77,"peony","#467fff","#fff1d3"],
[594.116,460,380,75,"peony","#467fff","#fff1d3"],
[594.116,780,412,79,"peony","#467fff","#fff1d3"],
[594.116,900,396,83,"peony","#467fff","#fff1d3"],
[594.216,284,364,81,"peony","#467fff","#fff1d3"],
[594.216,628,380,79,"peony","#467fff","#fff1d3"],
[594.316,92,356,83,"peony","#467fff","#fff1d3"],
[594.316,1172,420,81,"peony","#467fff","#fff1d3"],
[594.776,252,444,77,"peony","#467fff","#fff1d3"],
[594.776,1012,364,90,"peony","#467fff","#fff1d3"],
[595.076,732,396,96,"peony","#467fff","#fff1d3"],
[595.176,636,332,79,"peony","#467fff","#fff1d3"],
[595.276,36,372,87,"peony","#467fff","#fff1d3"],
[595.276,156,380,92,"peony","#467fff","#fff1d3"],
[595.276,236,372,75,"peony","#467fff","#fff1d3"],
[595.376,1156,372,79,"peony","#467fff","#fff1d3"],
[597.606,636,356,92,"peony","#467fff","#fff1d3"],
[597.606,876,396,81,"peony","#467fff","#fff1d3"],
[597.676,284,324,90,"peony","#467fff","#fff1d3"],
[597.676,468,316,98,"peony","#467fff","#fff1d3"],
[597.676,756,380,90,"peony","#467fff","#fff1d3"],
[597.701,235,578,64,"fan","#ff769a",null],
[597.701,604,578,92,"mine","#ff1b4a",null],
[597.701,914,578,92,"mine","#ff1b21",null],
[597.716,1148,388,92,"peony","#467fff","#fff1d3"],
[597.746,1044,372,85,"peony","#467fff","#fff1d3"],
[597.776,1260,380,81,"peony","#467fff","#fff1d3"],
[597.946,124,308,79,"peony","#467fff","#fff1d3"],
[599.146,684,308,92,"peony","#467fff","#fff1d3"],
[599.176,60,420,85,"peony","#467fff","#fff1d3"],
[599.176,412,396,77,"peony","#467fff","#fff1d3"],
[599.346,1188,460,90,"peony","#467fff","#fff1d3"],
[599.346,1276,340,85,"peony","#467fff","#fff1d3"],
[599.546,204,372,94,"peony","#467fff","#fff1d3"],
[601.501,235,578,92,"mine","#ff959e",null],
[601.576,588,364,93,"peony","#ff2865","#fff1d3"],
[601.601,438,578,92,"mine","#ff6988",null],
[601.601,604,578,92,"mine","#ff365a",null],
[601.601,776,578,92,"mine","#ff475f",null],
[601.601,914,578,92,"mine","#ff2345",null],
[601.606,124,340,99,"peony","#ff2865","#fff1d3"],
[601.676,252,364,93,"peony","#ff2865","#fff1d3"],
[601.676,460,356,93,"peony","#ff2865","#fff1d3"],
[601.676,892,388,86,"peony","#ff2865","#fff1d3"],
[601.776,756,404,88,"peony","#ff2865","#fff1d3"],
[601.776,1012,396,90,"peony","#ff2865","#fff1d3"],
[601.776,1252,396,93,"peony","#ff2865","#fff1d3"],
[602.001,1050,578,92,"mine","#ff3859",null],
[602.306,1100,388,82,"peony","#ff2865","#fff1d3"],
[603.176,196,300,86,"peony","#ff2865","#fff1d3"],
[603.176,380,364,88,"peony","#ff2865","#fff1d3"],
[603.201,914,578,92,"mine","#ff748c",null],
[603.246,188,396,93,"peony","#ff2865","#fff1d3"],
[603.276,980,340,109,"peony","#ff2865","#fff1d3"],
[603.276,980,452,109,"peony","#ff2865","#fff1d3"],
[603.301,604,578,92,"mine","#ffbcaf",null],
[603.301,776,578,92,"mine","#ff9ea3",null],
[603.301,1050,578,92,"mine","#ff6d7f",null],
[603.346,1140,468,103,"peony","#ff2865","#fff1d3"],
[603.346,1236,460,105,"peony","#ff2865","#fff1d3"],
[605.276,236,356,95,"peony","#ff2865","#fff1d3"],
[605.301,438,578,92,"mine","#ff949b",null],
[605.401,235,578,92,"mine","#ff7d93",null],
[605.401,604,578,92,"mine","#ff6778",null],
[605.401,914,578,92,"mine","#ff1b37",null],
[605.446,476,356,95,"peony","#ff2865","#fff1d3"],
[605.501,776,578,92,"mine","#ff3254",null],
[605.501,1050,578,92,"mine","#ff1b2e",null],
[605.576,612,356,101,"peony","#ff2865","#fff1d3"],
[605.576,764,388,90,"peony","#ff2865","#fff1d3"],
[605.576,900,372,93,"peony","#ff2865","#fff1d3"],
[605.576,1244,380,82,"peony","#ff2865","#fff1d3"],
[605.646,116,340,93,"peony","#ff2865","#fff1d3"],
[605.716,1156,412,97,"peony","#ff2865","#fff1d3"],
[605.746,1020,380,99,"peony","#ff2865","#fff1d3"],
[607.076,404,332,93,"peony","#ff2865","#fff1d3"],
[607.076,572,284,84,"peony","#ff2865","#fff1d3"],
[607.076,724,436,109,"peony","#ff2865","#fff1d3"],
[607.176,68,404,101,"peony","#ff2865","#fff1d3"],
[607.176,196,284,82,"peony","#ff2865","#fff1d3"],
[607.176,1228,340,82,"peony","#ff2865","#fff1d3"],
[607.201,776,578,92,"mine","#ff8a97",null],
[607.201,914,578,92,"mine","#ff8c95",null],
[607.276,940,348,84,"peony","#ff2865","#fff1d3"],
[607.301,604,578,92,"mine","#ffa9aa",null],
[609.501,914,578,92,"mine","#ff1b2e",null],
[609.576,116,300,99,"peony","#ff2865","#fff1d3"],
[609.576,1228,372,86,"peony","#ff2865","#fff1d3"],
[609.601,776,578,92,"mine","#ff1b36",null],
[609.606,764,340,97,"peony","#ff2865","#fff1d3"],
[609.606,1012,372,93,"peony","#ff2865","#fff1d3"],
[609.701,604,578,92,"mine","#ff3b58",null],
[609.701,1050,578,92,"mine","#ff263b",null],
[609.716,620,348,101,"peony","#ff2865","#fff1d3"],
[609.806,892,364,95,"peony","#ff2865","#fff1d3"],
[609.846,476,348,97,"peony","#ff2865","#fff1d3"],
[610.116,268,364,99,"peony","#ff2865","#fff1d3"],
[610.806,276,292,82,"peony","#ff2865","#fff1d3"],
[611.146,1196,324,97,"peony","#ff2865","#fff1d3"],
[611.276,652,292,109,"peony","#ff2865","#fff1d3"],
[611.276,676,420,107,"peony","#ff2865","#fff1d3"],
[611.276,1036,308,101,"peony","#ff2865","#fff1d3"],
[611.376,436,332,80,"peony","#ff2865","#fff1d3"],
[611.401,604,578,92,"mine","#ffaa9c",null],
[611.476,876,436,109,"peony","#ff2865","#fff1d3"],
[611.501,914,578,92,"mine","#ffa69e",null],
[611.746,348,412,88,"peony","#ff2865","#fff1d3"],
[613.106,1156,388,80,"peony","#ff2865","#fff1d3"],
[613.176,916,412,90,"peony","#ff2865","#fff1d3"],
[613.206,268,324,107,"peony","#ff2865","#fff1d3"],
[613.246,1044,396,82,"peony","#ff2865","#fff1d3"],
[613.301,914,578,92,"mine","#d5ff66",null],
[613.376,68,412,95,"peony","#ff2865","#fff1d3"],
[613.376,508,372,80,"peony","#ff2865","#fff1d3"],
[616.106,84,364,79,"peony","#ddff77","#fff1d3"],
[616.276,1044,372,87,"peony","#ddff77","#fff1d3"],
[616.301,604,578,92,"mine","#ffd99b",null],
[616.376,1156,404,108,"peony","#ddff77","#fff1d3"],
[616.806,300,388,102,"peony","#ddff77","#fff1d3"],
[619.106,1276,372,81,"peony","#ddff77","#fff1d3"],
[619.176,1156,412,79,"peony","#ddff77","#fff1d3"],
[619.206,284,348,85,"peony","#ddff77","#fff1d3"],
[619.216,1044,412,83,"peony","#ddff77","#fff1d3"],
[619.246,420,468,108,"peony","#ddff77","#fff1d3"],
[619.276,108,348,89,"peony","#ddff77","#fff1d3"],
[619.276,924,380,87,"peony","#ddff77","#fff1d3"],
[622.006,932,420,96,"peony","#ddff77","#fff1d3"],
[622.006,1252,388,83,"peony","#ddff77","#fff1d3"],
[622.201,604,578,92,"mine","#e6ffaa",null],
[622.201,1050,578,92,"mine","#c4ff5e",null],
[622.206,1020,340,108,"peony","#ddff77","#fff1d3"],
[622.276,284,364,79,"peony","#ddff77","#fff1d3"],
[622.316,484,388,89,"peony","#ddff77","#fff1d3"],
[622.376,76,372,96,"peony","#ddff77","#fff1d3"],
[625.016,780,388,93,"peony","#ffbb79","#ff2865"],
[625.101,604,578,92,"mine","#ff8296",null],
[625.116,620,388,93,"peony","#ffbb79","#ff2865"],
[625.146,468,380,87,"peony","#ffbb79","#ff2865"],
[625.201,438,578,92,"mine","#ff64a6",null],
[625.201,776,578,92,"mine","#ff5598",null],
[625.201,1050,578,92,"mine","#ff1b91",null],
[625.206,108,372,91,"peony","#ffbb79","#ff2865"],
[625.246,292,380,93,"peony","#ffbb79","#ff2865"],
[625.246,900,404,95,"peony","#ffbb79","#ff2865"],
[625.246,1276,436,89,"peony","#ffbb79","#ff2865"],
[625.301,235,578,72,"fan","#ff8eaa",null],
[625.346,1052,404,87,"peony","#ffbb79","#ff2865"],
[625.376,1164,428,87,"peony","#ffbb79","#ff2865"],
[627.301,438,578,80,"fan","#ff4b93",null],
[627.301,604,578,92,"mine","#ff6a82",null],
[627.301,1050,578,92,"mine","#ff1b5a",null],
[627.901,776,578,92,"mine","#ff2466",null],
[628.006,292,372,91,"peony","#ffbb79","#ff2865"],
[628.006,780,388,87,"peony","#ffbb79","#ff2865"],
[628.076,612,404,89,"peony","#ffbb79","#ff2865"],
[628.106,476,356,87,"peony","#ffbb79","#ff2865"],
[628.106,1060,388,87,"peony","#ffbb79","#ff2865"],
[628.106,1172,420,91,"peony","#ffbb79","#ff2865"],
[628.146,908,428,87,"peony","#ffbb79","#ff2865"],
[628.216,92,372,91,"peony","#ffbb79","#ff2865"],
[629.201,438,578,48,"fan","#ff83d2",null],
[629.276,284,436,101,"peony","#ffbb79","#ff2865"],
[629.401,235,578,72,"fan","#ff9dca",null],
[629.401,776,578,92,"mine","#ff79ab",null],
[631.101,438,578,92,"mine","#ff5cad",null],
[631.101,604,578,92,"mine","#ff8193",null],
[631.101,776,578,92,"mine","#ff6896",null],
[631.106,284,380,87,"peony","#ffbb79","#ff2865"],
[631.106,484,388,89,"peony","#ffbb79","#ff2865"],
[631.106,1060,420,87,"peony","#ffbb79","#ff2865"],
[631.176,628,388,87,"peony","#ffbb79","#ff2865"],
[631.176,908,404,91,"peony","#ffbb79","#ff2865"],
[631.206,84,388,91,"peony","#ffbb79","#ff2865"],
[631.401,235,578,72,"fan","#ff5f97",null],
[631.401,1050,578,92,"mine","#ff1b31",null],
[631.416,1276,428,87,"peony","#ffbb79","#ff2865"],
[631.446,1172,428,87,"peony","#ffbb79","#ff2865"],
[633.601,438,578,92,"mine","#ff5a66",null],
[633.901,776,578,92,"mine","#ff1b38",null],
[633.916,1276,444,114,"peony","#ffbb79","#ff2865"],
[633.976,628,388,87,"peony","#ffbb79","#ff2865"],
[634.001,1050,578,92,"mine","#ff1b1b",null],
[634.006,284,372,95,"peony","#ffbb79","#ff2865"],
[634.006,1148,396,87,"peony","#ffbb79","#ff2865"],
[634.076,484,388,87,"peony","#ffbb79","#ff2865"],
[634.076,1044,412,87,"peony","#ffbb79","#ff2865"],
[634.146,908,428,89,"peony","#ffbb79","#ff2865"],
[634.346,92,372,93,"peony","#ffbb79","#ff2865"],
[635.401,438,578,72,"fan","#ff9ba4",null],
[635.401,776,578,72,"fan","#ff77ab",null],
[637.316,452,348,116,"peony","#ffbb79","#ff2865"],
[637.416,116,324,103,"peony","#ffbb79","#ff2865"],
[637.416,636,356,106,"peony","#ffbb79","#ff2865"],
[637.516,276,356,95,"peony","#ffbb79","#ff2865"],
[637.516,1276,412,106,"peony","#ffbb79","#ff2865"],
[637.546,1020,372,108,"peony","#ffbb79","#ff2865"],
[637.616,764,356,91,"peony","#ffbb79","#ff2865"],
[637.616,884,356,108,"peony","#ffbb79","#ff2865"],
[638.116,1164,380,95,"peony","#ffbb79","#ff2865"],
[638.306,556,364,95,"peony","#ffbb79","#ff2865"],
[640.446,636,324,108,"peony","#ffbb79","#467fff"],
[640.516,732,388,106,"peony","#ffbb79","#467fff"],
[640.516,908,356,108,"peony","#ffbb79","#467fff"],
[640.546,244,356,91,"peony","#ffbb79","#467fff"],
[640.616,460,340,112,"peony","#ffbb79","#467fff"],
[640.616,1036,404,101,"peony","#ffbb79","#467fff"],
[640.646,1268,396,103,"peony","#ffbb79","#467fff"],
[640.716,1172,396,103,"peony","#ffbb79","#467fff"],
[640.846,92,356,93,"peony","#ffbb79","#467fff"],
[641.346,612,412,87,"peony","#ffbb79","#467fff"],
[641.476,52,428,93,"peony","#ffbb79","#467fff"],
[641.476,884,428,91,"peony","#ffbb79","#467fff"],
[641.676,372,364,91,"peony","#ffbb79","#467fff"],
[642.006,756,380,110,"peony","#ffbb79","#467fff"],
[643.316,1044,380,91,"peony","#ffbb79","#467fff"],
[643.416,260,364,116,"peony","#ffbb79","#467fff"],
[643.416,884,388,114,"peony","#ffbb79","#467fff"],
[643.516,1276,420,101,"peony","#ffbb79","#467fff"],
[643.616,84,380,87,"peony","#ffbb79","#467fff"],
[643.616,636,340,103,"peony","#ffbb79","#467fff"],
[643.616,740,348,101,"peony","#ffbb79","#467fff"],
[643.716,468,332,116,"peony","#ffbb79","#467fff"],
[643.916,1156,380,87,"peony","#ffbb79","#467fff"],
[644.176,252,444,93,"peony","#ffbb79","#467fff"],
[644.376,612,412,93,"peony","#ffbb79","#467fff"],
[644.406,1036,436,87,"peony","#ffbb79","#467fff"],
[645.316,756,228,91,"peony","#ffbb79","#467fff"],
[646.316,460,340,114,"peony","#ffbb79","#467fff"],
[646.316,740,356,112,"peony","#ffbb79","#467fff"],
[646.546,68,292,91,"peony","#ffbb79","#467fff"],
[646.546,1260,372,103,"peony","#ffbb79","#467fff"],
[646.716,268,364,87,"peony","#ffbb79","#467fff"],
[646.716,1028,364,103,"peony","#ffbb79","#467fff"],
[646.746,908,348,114,"peony","#ffbb79","#467fff"],
[646.846,628,348,89,"peony","#ffbb79","#467fff"],
[646.916,1164,372,103,"peony","#ffbb79","#467fff"],
[647.206,764,420,93,"peony","#ffbb79","#467fff"],
[647.576,700,236,97,"peony","#ffbb79","#467fff"],
[647.676,804,252,95,"peony","#ffbb79","#467fff"],
[647.676,996,316,87,"peony","#ffbb79","#467fff"],
[648.976,1012,420,55,"chrys","#fff1d3","#86fcff"],
[649.076,500,372,66,"chrys","#fff1d3","#86fcff"],
[649.076,628,396,51,"chrys","#fff1d3","#86fcff"],
[649.076,916,404,49,"chrys","#fff1d3","#86fcff"],
[649.076,1276,428,38,"chrys","#fff1d3","#86fcff"],
[649.106,268,364,55,"chrys","#fff1d3","#86fcff"],
[649.146,116,364,55,"chrys","#fff1d3","#86fcff"],
[649.146,1164,412,42,"chrys","#fff1d3","#86fcff"],
[649.176,764,396,57,"chrys","#fff1d3","#86fcff"],
[649.201,438,578,92,"mine","#57a7ff",null],
[649.301,914,578,92,"mine","#8fabff",null],
[649.401,235,578,72,"fan","#b8c7ff",null],
[649.401,604,578,92,"mine","#8cc0ff",null],
[649.501,776,578,92,"mine","#85b6ff",null],
[650.901,438,578,48,"fan","#87beff",null],
[650.976,460,356,74,"chrys","#fff1d3","#86fcff"],
[651.201,604,578,92,"mine","#6ec0ff",null],
[651.301,235,578,72,"fan","#b9ceff",null],
[651.301,914,578,92,"mine","#7db6ff",null],
[651.701,776,578,92,"mine","#6ec0ff",null],
[651.976,1140,428,38,"chrys","#fff1d3","#86fcff"],
[652.046,916,420,44,"chrys","#fff1d3","#86fcff"],
[652.046,1276,396,63,"chrys","#fff1d3","#86fcff"],
[652.076,492,388,48,"chrys","#fff1d3","#86fcff"],
[652.076,628,396,49,"chrys","#fff1d3","#86fcff"],
[652.116,1068,388,67,"chrys","#fff1d3","#86fcff"],
[652.146,92,396,49,"chrys","#fff1d3","#86fcff"],
[652.176,300,380,68,"chrys","#fff1d3","#86fcff"],
[652.376,788,412,46,"chrys","#fff1d3","#86fcff"],
[653.301,438,578,48,"fan","#88beff",null],
[653.401,914,578,92,"mine","#78b0ff",null],
[653.501,604,578,92,"mine","#6cb8ff",null],
[653.701,235,578,72,"fan","#d8e4ff",null],
[653.801,776,578,92,"mine","#72bbff",null],
[653.976,468,348,68,"chrys","#fff1d3","#86fcff"],
[654.076,1060,324,67,"chrys","#fff1d3","#86fcff"],
[654.176,52,364,59,"chrys","#fff1d3","#86fcff"],
[654.176,188,364,68,"chrys","#fff1d3","#86fcff"],
[654.776,1276,428,43,"chrys","#fff1d3","#86fcff"],
[655.001,438,578,48,"fan","#68b7ff",null],
[655.006,620,404,53,"chrys","#fff1d3","#86fcff"],
[655.076,908,420,40,"chrys","#fff1d3","#86fcff"],
[655.106,332,324,67,"chrys","#fff1d3","#86fcff"],
[655.106,492,404,47,"chrys","#fff1d3","#86fcff"],
[655.146,772,428,40,"chrys","#fff1d3","#86fcff"],
[655.146,1052,412,46,"chrys","#fff1d3","#86fcff"],
[655.176,740,324,79,"chrys","#fff1d3","#86fcff"],
[655.201,235,578,48,"fan","#96baff",null],
[655.246,300,412,42,"chrys","#fff1d3","#86fcff"],
[655.301,604,578,104,"fan","#67b1ff",null],
[655.301,914,578,92,"mine","#73abff",null],
[655.306,1164,412,46,"chrys","#fff1d3","#86fcff"],
[656.701,438,578,92,"mine","#a5c4ff",null],
[656.846,724,260,85,"chrys","#fff1d3","#86fcff"],
[656.976,204,348,68,"chrys","#fff1d3","#86fcff"],
[656.976,956,372,64,"chrys","#fff1d3","#86fcff"],
[657.001,604,578,104,"fan","#9cc0ff",null],
[657.006,348,380,68,"chrys","#fff1d3","#86fcff"],
[657.201,235,578,56,"fan","#cfb8ff",null],
[657.901,776,578,92,"mine","#a8ceff",null],
[657.906,788,228,98,"chrys","#fff1d3","#86fcff"],
[658.076,452,364,55,"chrys","#fff1d3","#86fcff"],
[658.106,308,388,53,"chrys","#fff1d3","#86fcff"],
[658.106,796,420,55,"chrys","#fff1d3","#86fcff"],
[658.176,636,380,68,"chrys","#fff1d3","#86fcff"],
[658.176,924,404,45,"chrys","#fff1d3","#86fcff"],
[658.176,1028,428,38,"chrys","#fff1d3","#86fcff"],
[658.176,1156,404,60,"chrys","#fff1d3","#86fcff"],
[658.176,1276,436,37,"chrys","#fff1d3","#86fcff"],
[658.376,92,372,53,"chrys","#fff1d3","#86fcff"],
[659.401,914,578,92,"mine","#7fb2ff",null],
[659.501,604,578,88,"fan","#68b0ff",null],
[659.601,438,578,92,"mine","#95c1ff",null],
[659.701,235,578,72,"fan","#b1d5ff",null],
[659.901,776,578,92,"mine","#89bbff",null],
[660.006,972,372,68,"chrys","#fff1d3","#86fcff"],
[660.076,452,420,42,"chrys","#fff1d3","#86fcff"],
[660.276,60,340,68,"chrys","#fff1d3","#86fcff"],
[660.276,180,372,55,"chrys","#fff1d3","#86fcff"],
[661.116,1172,436,35,"chrys","#fff1d3","#86fcff"],
[661.216,1276,428,38,"chrys","#fff1d3","#86fcff"],
[661.316,780,428,51,"chrys","#fff1d3","#86fcff"],
[661.316,916,404,49,"chrys","#fff1d3","#86fcff"],
[661.616,316,364,59,"chrys","#fff1d3","#86fcff"],
[661.616,524,340,62,"chrys","#fff1d3","#86fcff"],
[661.616,620,388,61,"chrys","#fff1d3","#86fcff"],
[661.716,100,364,55,"chrys","#fff1d3","#86fcff"],
[661.816,1060,396,47,"chrys","#fff1d3","#86fcff"],
[662.976,932,372,62,"chrys","#fff1d3","#86fcff"],
[664.116,788,420,42,"chrys","#fff1d3","#86fcff"],
[664.476,124,356,67,"chrys","#fff1d3","#86fcff"],
[664.516,500,364,55,"chrys","#fff1d3","#86fcff"],
[664.616,308,388,48,"chrys","#fff1d3","#86fcff"],
[664.616,1052,388,67,"chrys","#fff1d3","#86fcff"],
[664.816,636,396,47,"chrys","#fff1d3","#86fcff"],
[665.046,1172,420,40,"chrys","#fff1d3","#86fcff"],
[667.116,796,420,101,"glitter","#86fcff","#ddf7ff"],
[667.516,916,420,124,"glitter","#86fcff","#ddf7ff"],
[667.616,524,380,99,"glitter","#86fcff","#ddf7ff"],
[667.616,636,356,99,"glitter","#86fcff","#ddf7ff"],
[667.616,1052,404,130,"glitter","#86fcff","#ddf7ff"],
[667.616,1164,404,130,"glitter","#86fcff","#ddf7ff"],
[667.706,132,380,107,"glitter","#86fcff","#ddf7ff"],
[667.716,308,364,107,"glitter","#86fcff","#ddf7ff"],
[668.676,964,396,134,"glitter","#86fcff","#ddf7ff"],
[669.176,1092,396,109,"glitter","#86fcff","#ddf7ff"],
[669.906,436,340,128,"glitter","#86fcff","#ddf7ff"],
[669.906,996,324,116,"glitter","#86fcff","#ddf7ff"],
[670.046,788,412,128,"glitter","#86fcff","#ddf7ff"],
[670.216,1276,412,101,"glitter","#86fcff","#ddf7ff"],
[670.316,1164,412,107,"glitter","#86fcff","#ddf7ff"],
[670.346,188,380,124,"glitter","#86fcff","#ddf7ff"],
[670.416,84,372,132,"glitter","#86fcff","#ddf7ff"],
[670.516,300,380,107,"glitter","#86fcff","#ddf7ff"],
[670.616,644,372,103,"glitter","#86fcff","#ddf7ff"],
[670.946,1068,412,105,"glitter","#86fcff","#ddf7ff"],
[671.046,892,396,99,"glitter","#86fcff","#ddf7ff"],
[673.416,900,364,132,"glitter","#86fcff","#ddf7ff"],
[673.446,260,348,132,"glitter","#86fcff","#ddf7ff"],
[673.446,1060,324,99,"glitter","#86fcff","#ddf7ff"],
[673.516,476,348,134,"glitter","#86fcff","#ddf7ff"],
[673.616,1276,404,99,"glitter","#86fcff","#ddf7ff"],
[673.716,620,340,122,"glitter","#86fcff","#ddf7ff"],
[674.046,44,268,134,"glitter","#86fcff","#ddf7ff"],
[674.076,716,388,128,"glitter","#86fcff","#ddf7ff"],
[674.506,236,436,128,"glitter","#86fcff","#ddf7ff"],
[674.576,340,388,124,"glitter","#86fcff","#ddf7ff"],
[674.676,1012,404,132,"glitter","#86fcff","#ddf7ff"],
[674.706,820,332,111,"glitter","#86fcff","#ddf7ff"],
[674.746,844,428,122,"glitter","#86fcff","#ddf7ff"],
[674.876,1228,340,99,"glitter","#86fcff","#ddf7ff"],
[675.501,776,578,72,"fan","#ffc7f2",null],
[676.101,604,578,72,"fan","#f4d8ff",null],
[677.346,116,324,103,"glitter","#86fcff","#ddf7ff"],
[677.446,628,324,128,"glitter","#86fcff","#ddf7ff"],
[677.446,900,380,124,"glitter","#86fcff","#ddf7ff"],
[677.501,438,578,92,"mine","#f7d6ff",null],
[677.516,756,348,103,"glitter","#86fcff","#ddf7ff"],
[677.546,436,324,118,"glitter","#86fcff","#ddf7ff"],
[677.546,1276,396,103,"glitter","#86fcff","#ddf7ff"],
[677.646,1004,348,120,"glitter","#86fcff","#ddf7ff"],
[677.816,1132,372,134,"glitter","#86fcff","#ddf7ff"],
[678.001,235,578,92,"mine","#f9daff",null],
[678.046,268,364,118,"glitter","#86fcff","#ddf7ff"],
[678.676,372,388,126,"glitter","#86fcff","#ddf7ff"],
[678.676,516,276,103,"glitter","#86fcff","#ddf7ff"],
[678.676,516,380,113,"glitter","#86fcff","#ddf7ff"],
[678.676,612,428,116,"glitter","#86fcff","#ddf7ff"],
[678.676,660,332,111,"glitter","#86fcff","#ddf7ff"],
[678.806,924,372,111,"glitter","#86fcff","#ddf7ff"],
[678.806,956,276,109,"glitter","#86fcff","#ddf7ff"],
[678.876,1084,420,116,"glitter","#86fcff","#ddf7ff"],
[679.501,776,578,72,"fan","#fec3ff",null],
[681.316,756,348,122,"glitter","#86fcff","#ddf7ff"],
[681.316,868,348,130,"glitter","#86fcff","#ddf7ff"],
[681.401,438,578,48,"fan","#dccbff",null],
[681.416,292,348,126,"glitter","#86fcff","#ddf7ff"],
[681.416,644,332,113,"glitter","#86fcff","#ddf7ff"],
[681.416,1028,356,99,"glitter","#86fcff","#ddf7ff"],
[681.516,68,308,124,"glitter","#86fcff","#ddf7ff"],
[681.616,484,324,128,"glitter","#86fcff","#ddf7ff"],
[681.901,235,578,92,"mine","#eccfff",null],
[682.016,1116,372,99,"glitter","#86fcff","#ddf7ff"],
[682.046,308,420,101,"glitter","#86fcff","#ddf7ff"],
[682.106,1252,348,132,"glitter","#86fcff","#ddf7ff"],
[682.246,1212,444,99,"glitter","#86fcff","#ddf7ff"],
[682.476,732,276,109,"glitter","#86fcff","#ddf7ff"],
[682.576,188,356,132,"glitter","#86fcff","#ddf7ff"],
[682.946,420,396,111,"glitter","#86fcff","#ddf7ff"],
[682.946,588,340,132,"glitter","#86fcff","#ddf7ff"],
[683.246,1100,292,107,"glitter","#86fcff","#ddf7ff"],
[683.246,1116,444,126,"glitter","#86fcff","#ddf7ff"],
[683.501,32,578,72,"fan","#ffd0c1",null],
[684.101,235,578,72,"fan","#f3d1ff",null],
[684.401,438,578,48,"fan","#f0d7ff",null],
[684.901,604,578,56,"fan","#e9d5ff",null],
[685.101,776,578,92,"mine","#ffd8f3",null],
[685.101,914,578,92,"mine","#f3f5ff",null],
[685.301,32,578,48,"fan","#ffcbb4",null],
[685.416,1004,380,105,"glitter","#86fcff","#ddf7ff"],
[685.501,1050,578,92,"mine","#e8cdff",null],
[685.516,764,332,107,"glitter","#86fcff","#ddf7ff"],
[685.546,1156,372,107,"glitter","#86fcff","#ddf7ff"],
[685.616,892,348,99,"glitter","#86fcff","#ddf7ff"],
[685.616,1252,364,116,"glitter","#86fcff","#ddf7ff"],
[685.746,620,348,111,"glitter","#86fcff","#ddf7ff"],
[685.946,228,404,101,"peony","#86fcff","#467fff"],
[685.976,340,396,99,"peony","#86fcff","#467fff"],
[686.046,196,316,120,"peony","#86fcff","#467fff"],
[686.046,300,284,90,"peony","#86fcff","#467fff"],
[686.746,1084,308,99,"peony","#86fcff","#467fff"],
[687.146,476,364,99,"peony","#86fcff","#467fff"],
[687.206,636,380,90,"peony","#86fcff","#467fff"],
[687.206,1164,396,90,"peony","#86fcff","#467fff"],
[687.276,900,364,95,"peony","#86fcff","#467fff"],
[687.276,1036,380,90,"peony","#86fcff","#467fff"],
[687.406,300,356,107,"peony","#86fcff","#467fff"],
[687.476,788,372,93,"peony","#86fcff","#467fff"],
[687.546,76,380,95,"peony","#86fcff","#467fff"],
[687.601,776,578,96,"fan","#ffeafc",null],
[687.606,1268,372,90,"peony","#86fcff","#467fff"],
[687.646,92,252,95,"peony","#86fcff","#467fff"],
[689.616,1036,396,122,"peony","#86fcff","#467fff"],
[689.646,1276,380,118,"peony","#86fcff","#467fff"],
[689.716,308,316,101,"peony","#86fcff","#467fff"],
[689.776,548,364,116,"peony","#86fcff","#467fff"],
[689.801,776,578,92,"mine","#9fe7ff",null],
[689.816,84,340,116,"peony","#86fcff","#467fff"],
[689.876,708,388,101,"peony","#86fcff","#467fff"],
[689.976,820,356,103,"peony","#86fcff","#467fff"],
[689.976,956,388,90,"peony","#86fcff","#467fff"],
[690.001,1050,578,92,"mine","#96e9ff",null],
[690.016,636,364,116,"peony","#86fcff","#467fff"],
[690.201,604,578,92,"mine","#ccf2ff",null],
[690.216,1140,372,93,"peony","#86fcff","#467fff"],
[691.106,1276,412,90,"peony","#86fcff","#467fff"],
[691.206,316,364,103,"peony","#86fcff","#467fff"],
[691.306,1180,412,97,"peony","#86fcff","#467fff"],
[691.376,116,340,111,"peony","#86fcff","#467fff"],
[691.376,628,372,93,"peony","#86fcff","#467fff"],
[691.376,900,396,90,"peony","#86fcff","#467fff"],
[691.406,1044,388,90,"peony","#86fcff","#467fff"],
[691.546,468,372,95,"peony","#86fcff","#467fff"],
[691.601,776,578,96,"fan","#89dfff",null],
[691.676,796,364,90,"peony","#86fcff","#467fff"],
[693.801,776,578,56,"fan","#b2e7ff",null],
[693.846,724,388,109,"peony","#86fcff","#467fff"],
[693.946,316,364,90,"peony","#86fcff","#467fff"],
[693.946,540,332,118,"peony","#86fcff","#467fff"],
[694.001,604,578,72,"fan","#eafff7",null],
[694.246,156,332,97,"peony","#86fcff","#467fff"],
[695.306,1156,396,101,"peony","#86fcff","#467fff"],
[695.376,492,364,90,"peony","#86fcff","#467fff"],
[695.376,788,388,95,"peony","#86fcff","#467fff"],
[695.406,916,364,93,"peony","#86fcff","#467fff"],
[695.406,1276,388,107,"peony","#86fcff","#467fff"],
[695.476,1060,364,101,"peony","#86fcff","#467fff"],
[695.546,300,340,97,"peony","#86fcff","#467fff"],
[695.546,644,372,97,"peony","#86fcff","#467fff"],
[695.576,108,372,93,"peony","#86fcff","#467fff"],
[695.601,776,578,92,"mine","#96e4ff",null],
[697.416,1276,396,103,"peony","#86fcff","#467fff"],
[697.616,452,308,97,"peony","#86fcff","#467fff"],
[697.646,108,324,103,"peony","#86fcff","#467fff"],
[697.776,628,332,122,"peony","#86fcff","#467fff"],
[697.776,884,364,120,"peony","#86fcff","#467fff"],
[697.806,972,372,116,"peony","#86fcff","#467fff"],
[697.876,772,404,111,"peony","#86fcff","#467fff"],
[697.901,914,578,92,"mine","#a1ebff",null],
[697.976,196,332,122,"peony","#86fcff","#467fff"],
[698.001,438,578,92,"mine","#e0e5ff",null],
[698.001,776,578,92,"mine","#98deff",null],
[698.016,308,332,120,"peony","#86fcff","#467fff"],
[698.101,604,578,92,"mine","#d6e9ff",null],
[699.276,100,372,109,"peony","#86fcff","#467fff"],
[699.306,1036,436,95,"peony","#86fcff","#467fff"],
[699.376,924,396,95,"peony","#86fcff","#467fff"],
[699.376,1156,412,93,"peony","#86fcff","#467fff"],
[699.376,1276,420,97,"peony","#86fcff","#467fff"],
[699.406,484,356,97,"peony","#86fcff","#467fff"],
[699.446,300,356,95,"peony","#86fcff","#467fff"],
[699.476,628,380,90,"peony","#86fcff","#467fff"],
[699.476,780,396,90,"peony","#86fcff","#467fff"],
[699.501,776,578,92,"mine","#9cdbff",null],
[701.616,268,332,97,"peony","#86fcff","#467fff"],
[701.616,1268,388,118,"peony","#86fcff","#467fff"],
[701.716,892,364,107,"peony","#86fcff","#467fff"],
[701.816,108,308,105,"peony","#86fcff","#467fff"],
[701.876,348,348,107,"peony","#86fcff","#467fff"],
[701.916,748,348,122,"peony","#86fcff","#467fff"],
[701.976,180,332,103,"peony","#86fcff","#467fff"],
[702.006,972,380,111,"peony","#86fcff","#467fff"],
[702.076,460,412,101,"peony","#86fcff","#467fff"],
[702.176,580,356,103,"peony","#86fcff","#467fff"],
[705.146,772,380,90,"peony","#86fcff","#467fff"],
[705.206,892,388,95,"peony","#86fcff","#467fff"],
[705.246,1156,396,97,"peony","#86fcff","#467fff"],
[705.316,492,364,90,"peony","#86fcff","#467fff"],
[705.346,1044,396,90,"peony","#86fcff","#467fff"],
[705.376,628,388,99,"peony","#86fcff","#467fff"],
[705.576,308,372,90,"peony","#86fcff","#467fff"],
[705.676,124,364,93,"peony","#86fcff","#467fff"],
[705.776,476,436,90,"peony","#86fcff","#467fff"],
[707.101,604,578,92,"mine","#ff97a1",null],
[707.201,438,578,48,"fan","#ff5182",null],
[707.201,776,578,92,"mine","#ff1b47",null],
[707.201,914,578,92,"mine","#ff1b58",null],
[707.201,1050,578,48,"fan","#ff1b50",null],
[707.301,32,578,48,"fan","#ff9781",null],
[707.301,235,578,48,"fan","#fff8cc",null],
[708.106,628,388,68,"chrys","#ffd3b5","#fff1d3"],
[708.106,780,372,85,"chrys","#ffceaf","#fff1d3"],
[708.106,900,404,66,"chrys","#ffd0b0","#fff1d3"],
[708.176,468,340,100,"chrys","#ffd2b3","#fff1d3"],
[708.206,284,372,81,"chrys","#ffd2ac","#fff1d3"],
[708.346,1060,412,59,"chrys","#ffcc9f","#fff1d3"],
[708.406,1164,420,55,"chrys","#ffc587","#fff1d3"],
[708.406,1260,412,59,"chrys","#ffb972","#fff1d3"],
[708.476,108,364,83,"chrys","#ffce98","#fff1d3"],
[708.801,604,578,92,"mine","#c2ffbd",null],
[708.901,438,578,48,"fan","#d5ffc9",null],
[708.901,776,578,92,"mine","#c0ffbf",null],
[708.901,914,578,92,"mine","#c2ffbb",null],
[708.901,1050,578,92,"mine","#b6ffb0",null],
[709.001,32,578,48,"fan","#f9ffae",null],
[709.001,235,578,48,"fan","#cfffbe",null],
[709.306,204,380,61,"chrys","#fffbcf","#fff1d3"],
[710.401,235,578,64,"fan","#ffb9a3",null],
[710.501,604,578,56,"fan","#ffc297",null],
[710.601,438,578,92,"mine","#ffc3bb",null],
[710.601,776,578,92,"mine","#ffc2b1",null],
[710.601,914,578,92,"mine","#ffb8a5",null],
[710.601,1050,578,92,"mine","#ffb4a4",null],
[710.701,32,578,64,"fan","#ffbb8c",null],
[710.906,900,396,77,"chrys","#ffc4a8","#fff1d3"],
[711.106,780,380,79,"chrys","#ffc9b1","#fff1d3"],
[711.176,108,372,77,"chrys","#ffc797","#fff1d3"],
[711.176,276,380,65,"chrys","#ffcead","#fff1d3"],
[711.176,1060,412,63,"chrys","#ffc9a0","#fff1d3"],
[711.206,1172,412,65,"chrys","#ffbe8e","#fff1d3"],
[711.306,628,372,85,"chrys","#ffc6a0","#fff1d3"],
[711.376,1276,404,58,"chrys","#ffb881","#fff1d3"],
[711.406,492,388,76,"chrys","#ffd0b1","#fff1d3"],
[712.101,235,578,64,"fan","#ffd3dc",null],
[712.201,604,578,92,"mine","#ffd0e3",null],
[712.301,438,578,48,"fan","#ffdbf1",null],
[712.301,776,578,92,"mine","#ffd1e5",null],
[712.301,1050,578,92,"mine","#ffc0cf",null],
[712.501,32,578,64,"fan","#ffccce",null],
[713.201,914,578,56,"fan","#ffd2fa",null],
[713.801,235,578,88,"fan","#ffcce6",null],
[713.901,604,578,92,"mine","#ffb1e6",null],
[714.001,438,578,88,"fan","#ffc4f3",null],
[714.001,776,578,92,"mine","#ffcaf5",null],
[714.001,1050,578,92,"mine","#ffcbe4",null],
[714.076,1068,412,65,"chrys","#ffc59f","#fff1d3"],
[714.106,132,340,90,"chrys","#ffc69a","#fff1d3"],
[714.176,492,380,77,"chrys","#ffd1ba","#fff1d3"],
[714.176,908,404,69,"chrys","#ffcfb9","#fff1d3"],
[714.201,32,578,88,"fan","#ffcfd4",null],
[714.206,252,372,83,"chrys","#ffc8a7","#fff1d3"],
[714.206,772,380,71,"chrys","#ffc8ac","#fff1d3"],
[714.246,1172,420,59,"chrys","#ffc295","#fff1d3"],
[714.306,620,364,79,"chrys","#ffb595","#fff1d3"],
[714.901,914,578,92,"mine","#ffd9f5",null],
[715.601,604,578,80,"fan","#ffcfda",null],
[715.701,776,578,92,"mine","#ffd9f3",null],
[715.701,1050,578,92,"mine","#ffdeef",null],
[715.801,1169,578,92,"mine","#ede3ff",null],
[716.601,914,578,92,"mine","#ffd3f5",null],
[716.801,438,578,80,"fan","#ffbfe7",null],
[717.146,628,396,56,"chrys","#ffbae3","#fff1d3"],
[717.146,1116,412,61,"chrys","#cfc0ff","#fff1d3"],
[717.216,4,436,60,"chrys","#eee0ff","#fff1d3"],
[717.216,220,396,56,"chrys","#d0d0ff","#fff1d3"],
[717.216,292,388,76,"chrys","#d2d1ff","#fff1d3"],
[717.216,556,444,59,"chrys","#fccbff","#fff1d3"],
[717.246,388,396,66,"chrys","#f7d2ff","#fff1d3"],
[717.246,820,420,49,"chrys","#f3d6ff","#fff1d3"],
[717.301,604,578,92,"mine","#ffd9ff",null],
[717.316,100,388,76,"chrys","#e7e0ff","#fff1d3"],
[717.316,1020,428,56,"chrys","#e5caff","#fff1d3"],
[717.316,1276,436,58,"chrys","#ff979a","#fff1d3"],
[717.401,776,578,92,"mine","#ffe1f3",null],
[717.401,1050,578,88,"fan","#ffc3f1",null],
[717.446,1188,420,68,"chrys","#ff998c","#fff1d3"],
[718.001,235,578,96,"fan","#ffdffc",null],
[718.001,1169,578,92,"mine","#dac9ff",null],
[718.301,438,578,92,"mine","#ffa2cd",null],
[718.301,914,578,92,"mine","#ffa7c1",null],
[718.516,604,380,71,"chrys","#ff9797","#fff1d3"],
[718.976,1204,420,52,"palm","#fff1d3","#ff9e82"],
[719.001,604,578,92,"mine","#ffc2de",null],
[719.016,276,348,55,"palm","#fff1d3","#ffa5a0"],
[719.076,676,444,50,"palm","#fff1d3","#ffa8a4"],
[719.101,776,578,92,"mine","#ff92af",null],
[719.101,1050,578,92,"mine","#ffacb8",null],
[719.176,4,340,61,"palm","#fff1d3","#ffaa92"],
[719.176,172,364,61,"palm","#fff1d3","#ffafa7"],
[719.176,188,476,50,"palm","#fff1d3","#f0dbff"],
[719.246,4,420,63,"palm","#fff1d3","#ffdee2"],
[720.076,460,348,50,"palm","#fff1d3","#ffaca1"],
[720.106,324,316,46,"palm","#fff1d3","#ffb29a"],
[720.401,438,578,92,"mine","#ffb5cc",null],
[720.416,620,340,48,"palm","#fff1d3","#ffb8b1"],
[720.501,1169,578,92,"mine","#ffacbb",null],
[720.701,604,578,92,"mine","#ff9eab",null],
[720.801,776,578,92,"mine","#ffaec2",null],
[721.046,236,340,48,"palm","#fff1d3","#ffae91"],
[721.076,140,268,55,"palm","#fff1d3","#ffa18a"],
[721.176,140,356,48,"palm","#fff1d3","#ffa98c"],
[721.201,1050,578,92,"mine","#ff9d9f",null],
[721.216,20,364,48,"palm","#fff1d3","#ffa992"],
[721.276,4,452,57,"palm","#fff1d3","#ffdbde"],
[721.446,540,324,57,"palm","#fff1d3","#ff837e"],
[721.706,1204,340,63,"palm","#fff1d3","#ffa08a"],
[722.801,776,578,92,"mine","#ff9f99",null],
[723.016,676,420,50,"palm","#fff1d3","#ff9e90"],
[723.076,924,380,52,"palm","#fff1d3","#ffa89c"],
[723.101,438,578,92,"mine","#ffa7a1",null],
[723.101,604,578,92,"mine","#ff918a",null],
[723.176,116,356,48,"palm","#fff1d3","#ffc0a8"],
[723.176,276,380,52,"palm","#fff1d3","#ffa390"],
[723.246,4,396,50,"palm","#fff1d3","#ffbeac"],
[723.246,772,260,57,"palm","#fff1d3","#ff8975"],
[723.276,492,276,46,"palm","#fff1d3","#ff7d7b"],
[723.276,948,300,50,"palm","#fff1d3","#ffb9b3"],
[723.401,914,578,92,"mine","#ff8083",null],
[723.401,1050,578,92,"mine","#ff8b84",null],
[723.401,1169,578,92,"mine","#ff8d87",null],
[724.001,32,578,80,"fan","#ffe5e6",null],
[724.076,1276,356,52,"palm","#fff1d3","#ffb593"],
[724.106,636,348,50,"palm","#fff1d3","#ffa397"],
[724.106,652,420,57,"palm","#fff1d3","#ffa79d"],
[724.401,235,578,72,"fan","#ffd2d0",null],
[724.501,776,578,92,"mine","#ffd0c4",null],
[724.801,438,578,92,"mine","#ffcdcc",null],
[724.801,604,578,92,"mine","#ffc5bd",null],
[724.801,914,578,92,"mine","#ffc2b6",null],
[724.801,1274,578,92,"mine","#ffe2d0",null],
[724.916,732,316,50,"palm","#fff1d3","#ffa192"],
[724.976,404,404,50,"palm","#fff1d3","#ffbdae"],
[725.076,540,412,46,"palm","#fff1d3","#ffc0af"],
[725.101,1050,578,92,"mine","#ffd0bc",null],
[725.101,1169,578,92,"mine","#ffd1b8",null],
[725.416,316,292,48,"palm","#fff1d3","#ffac94"],
[725.876,108,452,46,"palm","#fff1d3","#ffc8a8"],
[726.106,468,428,63,"palm","#fff1d3","#ffa99f"],
[726.201,776,578,92,"mine","#ffc0ad",null],
[726.501,438,578,92,"mine","#ffbeaf",null],
[726.501,1274,578,92,"mine","#ffdaba",null],
[726.646,1164,444,46,"palm","#fff1d3","#ffbd97"],
[726.676,332,428,50,"palm","#fff1d3","#ff8b77"],
[726.676,796,356,46,"palm","#fff1d3","#ff8a75"],
[726.801,1050,578,92,"mine","#ffc9a2",null],
[726.801,1169,578,92,"mine","#ffddbc",null],
[727.001,32,578,92,"mine","#ffcfb8",null],
[727.076,68,428,59,"palm","#fff1d3","#ffb9a6"],
[727.101,604,578,92,"mine","#ffb3b3",null],
[727.301,914,578,92,"mine","#ffb2af",null],
[727.306,716,276,48,"palm","#fff1d3","#ff8f88"],
[727.376,500,436,59,"palm","#fff1d3","#ff7d7e"],
[727.576,252,364,61,"palm","#fff1d3","#ff8d82"],
[727.576,268,268,63,"palm","#fff1d3","#ff9196"],
[727.576,364,356,52,"palm","#fff1d3","#ff8a81"],
[728.106,364,244,50,"palm","#fff1d3","#ffd0cd"],
[728.106,1252,364,55,"palm","#fff1d3","#ff6162"],
[728.176,1156,468,50,"palm","#fff1d3","#ff8384"],
[728.306,84,356,57,"palm","#fff1d3","#ffb7b5"],
[728.306,604,332,61,"palm","#fff1d3","#ffd0d5"],
[728.306,764,436,63,"palm","#fff1d3","#ffc2c7"],
[733.301,235,578,49,"fan","#fff1d3",null],
[733.301,438,578,49,"fan","#fff1d3",null],
[733.301,604,578,49,"fan","#fff1d3",null],
[733.301,776,578,49,"fan","#fff1d3",null],
[733.301,914,578,49,"fan","#fff1d3",null],
[733.601,32,578,49,"fan","#fff1d3",null],
[733.601,1169,578,49,"fan","#fff1d3",null],
[734.001,1050,578,49,"fan","#fff1d3",null],
[735.001,235,578,49,"fan","#ff2865",null],
[735.001,438,578,49,"fan","#ff2865",null],
[735.001,604,578,49,"fan","#ff2865",null],
[735.001,776,578,49,"fan","#ff2865",null],
[735.001,914,578,49,"fan","#ff2865",null],
[735.301,32,578,49,"fan","#ff2865",null],
[735.301,1169,578,49,"fan","#ff2865",null],
[735.701,1050,578,49,"fan","#ff2865",null],
[736.646,52,404,23,"glitter","#00caff","#467fff"],
[736.676,116,396,19,"glitter","#00caff","#467fff"],
[736.676,668,452,17,"glitter","#00caff","#467fff"],
[736.701,235,578,56,"fan","#fff1d3",null],
[736.701,438,578,56,"fan","#fff1d3",null],
[736.701,604,578,56,"fan","#fff1d3",null],
[736.701,776,578,49,"fan","#fff1d3",null],
[736.701,914,578,49,"fan","#fff1d3",null],
[736.816,764,396,19,"glitter","#00caff","#467fff"],
[736.846,428,412,17,"glitter","#00caff","#467fff"],
[736.876,852,404,19,"glitter","#00caff","#467fff"],
[736.976,356,420,17,"glitter","#00caff","#467fff"],
[736.976,532,380,23,"glitter","#00caff","#467fff"],
[737.001,32,578,56,"fan","#fff1d3",null],
[737.001,1169,578,49,"fan","#fff1d3",null],
[737.046,1252,420,19,"glitter","#00caff","#467fff"],
[737.076,1108,412,19,"glitter","#00caff","#467fff"],
[737.116,212,380,17,"glitter","#00caff","#467fff"],
[737.146,1004,444,17,"glitter","#00caff","#467fff"],
[737.401,1050,578,49,"fan","#fff1d3",null],
[737.616,722,434,15,"glitter","#00caff","#467fff"],
[737.616,726,398,16,"glitter","#00caff","#467fff"],
[737.616,814,354,14,"glitter","#00caff","#467fff"],
[737.616,1250,414,14,"glitter","#00caff","#467fff"],
[737.716,554,410,17,"glitter","#00caff","#467fff"],
[737.716,830,438,15,"glitter","#00caff","#467fff"],
[737.716,854,398,17,"glitter","#00caff","#467fff"],
[737.716,998,446,16,"glitter","#00caff","#467fff"],
[737.816,130,394,15,"glitter","#00caff","#467fff"],
[737.816,214,382,17,"glitter","#00caff","#467fff"],
[737.816,678,382,16,"glitter","#00caff","#467fff"],
[737.916,26,354,15,"glitter","#00caff","#467fff"],
[737.916,198,410,20,"glitter","#00caff","#467fff"],
[737.916,426,410,15,"glitter","#00caff","#467fff"],
[738.016,494,366,15,"glitter","#00caff","#467fff"],
[738.016,566,438,18,"glitter","#00caff","#467fff"],
[738.016,682,450,14,"glitter","#00caff","#467fff"],
[738.016,978,418,16,"glitter","#00caff","#467fff"],
[738.116,246,474,14,"glitter","#00caff","#467fff"],
[738.116,338,394,14,"glitter","#00caff","#467fff"],
[738.116,366,426,15,"glitter","#00caff","#467fff"],
[738.216,1138,394,15,"glitter","#00caff","#467fff"],
[738.401,776,578,49,"fan","#fff1d3",null],
[738.516,546,366,17,"glitter","#00caff","#467fff"],
[739.116,2,406,19,"glitter","#00caff","#467fff"],
[739.116,66,406,17,"glitter","#00caff","#467fff"],
[739.116,1254,450,17,"glitter","#00caff","#467fff"],
[739.216,418,366,20,"glitter","#00caff","#467fff"],
[739.216,502,430,14,"glitter","#00caff","#467fff"],
[739.216,742,350,18,"glitter","#00caff","#467fff"],
[739.216,778,390,16,"glitter","#00caff","#467fff"],
[739.216,830,354,16,"glitter","#00caff","#467fff"],
[739.216,1134,446,18,"glitter","#00caff","#467fff"],
[739.316,154,398,17,"glitter","#00caff","#467fff"],
[739.316,438,406,19,"glitter","#00caff","#467fff"],
[739.316,502,366,17,"glitter","#00caff","#467fff"],
[739.316,982,458,17,"glitter","#00caff","#467fff"],
[739.316,1022,378,17,"glitter","#00caff","#467fff"],
[739.316,1278,414,18,"glitter","#00caff","#467fff"],
[739.416,166,426,17,"glitter","#00caff","#467fff"],
[739.416,370,398,20,"glitter","#00caff","#467fff"],
[739.416,542,402,18,"glitter","#00caff","#467fff"],
[739.416,642,330,20,"glitter","#00caff","#467fff"],
[739.416,882,438,16,"glitter","#00caff","#467fff"],
[739.416,934,438,15,"glitter","#00caff","#467fff"],
[739.516,42,374,19,"glitter","#00caff","#467fff"],
[739.516,206,398,21,"glitter","#00caff","#467fff"],
[739.516,694,418,16,"glitter","#00caff","#467fff"],
[739.516,842,434,18,"glitter","#00caff","#467fff"],
[739.516,862,394,19,"glitter","#00caff","#467fff"],
[739.516,1026,410,18,"glitter","#00caff","#467fff"],
[739.616,294,354,15,"glitter","#00caff","#467fff"],
[739.616,334,378,16,"glitter","#00caff","#467fff"],
[739.616,362,314,19,"glitter","#00caff","#467fff"],
[739.616,730,434,19,"glitter","#00caff","#467fff"],
[739.816,650,398,18,"glitter","#00caff","#467fff"],
[739.816,730,402,19,"glitter","#00caff","#467fff"],
[739.816,1122,406,20,"glitter","#00caff","#467fff"],
[739.816,1226,422,17,"glitter","#00caff","#467fff"],
[739.916,1078,402,14,"glitter","#00caff","#467fff"],
[740.016,234,318,21,"glitter","#00caff","#467fff"],
[740.016,558,366,20,"glitter","#00caff","#467fff"],
[740.016,982,406,20,"glitter","#00caff","#467fff"],
[740.116,590,442,18,"glitter","#00caff","#467fff"],
[740.201,776,578,49,"fan","#fff1d3",null],
[740.216,74,330,19,"glitter","#00caff","#467fff"],
[740.301,32,578,56,"fan","#fff1d3",null],
[740.301,235,578,56,"fan","#fff1d3",null],
[740.301,438,578,56,"fan","#fff1d3",null],
[740.301,604,578,56,"fan","#fff1d3",null],
[740.301,914,578,49,"fan","#fff1d3",null],
[740.501,1050,578,49,"fan","#fff1d3",null],
[740.501,1169,578,49,"fan","#fff1d3",null],
[740.716,994,458,16,"glitter","#00caff","#467fff"],
[740.816,138,422,17,"glitter","#00caff","#467fff"],
[740.916,354,302,17,"glitter","#00caff","#467fff"],
[741.016,214,414,19,"glitter","#00caff","#467fff"],
[741.016,246,382,14,"glitter","#00caff","#467fff"],
[741.016,422,362,20,"glitter","#00caff","#467fff"],
[741.016,474,406,19,"glitter","#00caff","#467fff"],
[741.216,854,442,17,"glitter","#00caff","#467fff"],
[741.316,718,446,17,"glitter","#00caff","#467fff"],
[741.316,818,426,17,"glitter","#00caff","#467fff"],
[741.316,1162,398,15,"glitter","#00caff","#467fff"],
[741.416,314,354,16,"glitter","#00caff","#467fff"],
[741.416,390,402,18,"glitter","#00caff","#467fff"],
[741.416,714,390,18,"glitter","#00caff","#467fff"],
[741.416,798,390,15,"glitter","#00caff","#467fff"],
[741.416,854,354,14,"glitter","#00caff","#467fff"],
[741.416,858,402,18,"glitter","#00caff","#467fff"],
[741.416,1090,406,15,"glitter","#00caff","#467fff"],
[741.416,1114,438,20,"glitter","#00caff","#467fff"],
[741.516,670,398,21,"glitter","#00caff","#467fff"],
[741.516,746,358,18,"glitter","#00caff","#467fff"],
[741.516,1242,418,17,"glitter","#00caff","#467fff"],
[741.516,1278,414,17,"glitter","#00caff","#467fff"],
[741.616,306,390,18,"glitter","#00caff","#467fff"],
[741.616,566,422,21,"glitter","#00caff","#467fff"],
[741.616,570,390,23,"glitter","#00caff","#467fff"],
[741.616,622,430,18,"glitter","#00caff","#467fff"],
[741.616,1034,374,15,"glitter","#00caff","#467fff"],
[741.816,354,374,18,"glitter","#00caff","#467fff"],
[741.816,526,366,15,"glitter","#00caff","#467fff"],
[741.916,930,414,17,"glitter","#00caff","#467fff"],
[741.916,974,410,20,"glitter","#00caff","#467fff"],
[741.916,1118,466,16,"glitter","#00caff","#467fff"],
[742.116,122,386,16,"glitter","#00caff","#467fff"],
[742.116,978,474,14,"glitter","#00caff","#467fff"],
[742.216,662,342,17,"glitter","#00caff","#467fff"],
[742.516,2,322,15,"glitter","#00caff","#467fff"],
[742.516,118,338,17,"glitter","#00caff","#467fff"],
[742.616,406,366,16,"glitter","#00caff","#467fff"],
[742.616,710,450,18,"glitter","#00caff","#467fff"],
[743.116,354,426,16,"glitter","#00caff","#467fff"],
[743.116,494,330,15,"glitter","#00caff","#467fff"],
[743.116,1266,458,16,"glitter","#00caff","#467fff"],
[743.216,374,394,20,"glitter","#00caff","#467fff"],
[743.216,630,422,17,"glitter","#00caff","#467fff"],
[743.301,235,578,56,"fan","#fff1d3",null],
[743.301,438,578,56,"fan","#fff1d3",null],
[743.301,604,578,56,"fan","#fff1d3",null],
[743.316,158,422,17,"glitter","#00caff","#467fff"],
[743.316,222,406,19,"glitter","#00caff","#467fff"],
[743.316,318,394,18,"glitter","#00caff","#467fff"],
[743.316,474,402,19,"glitter","#00caff","#467fff"],
[743.316,870,366,16,"glitter","#00caff","#467fff"],
[743.316,1014,454,16,"glitter","#00caff","#467fff"],
[743.401,32,578,56,"fan","#fff1d3",null],
[743.401,776,578,49,"fan","#fff1d3",null],
[743.416,30,394,15,"glitter","#00caff","#467fff"],
[743.416,190,322,17,"glitter","#00caff","#467fff"],
[743.416,250,322,25,"glitter","#00caff","#467fff"],
[743.416,330,354,14,"glitter","#00caff","#467fff"],
[743.416,390,310,16,"glitter","#00caff","#467fff"],
[743.416,470,374,17,"glitter","#00caff","#467fff"],
[743.416,538,366,18,"glitter","#00caff","#467fff"],
[743.416,542,414,21,"glitter","#00caff","#467fff"],
[743.416,578,422,20,"glitter","#00caff","#467fff"],
[743.416,602,370,22,"glitter","#00caff","#467fff"],
[743.416,766,430,16,"glitter","#00caff","#467fff"],
[743.416,818,366,15,"glitter","#00caff","#467fff"],
[743.416,894,406,20,"glitter","#00caff","#467fff"],
[743.416,1006,422,20,"glitter","#00caff","#467fff"],
[743.416,1058,422,18,"glitter","#00caff","#467fff"],
[743.416,1142,406,21,"glitter","#00caff","#467fff"],
[743.416,1186,442,19,"glitter","#00caff","#467fff"],
[743.416,1258,414,19,"glitter","#00caff","#467fff"],
[743.501,914,578,49,"fan","#fff1d3",null],
[743.501,1169,578,49,"fan","#fff1d3",null],
[743.516,86,382,20,"glitter","#00caff","#467fff"],
[743.516,214,442,17,"glitter","#00caff","#467fff"],
[743.516,970,426,20,"glitter","#00caff","#467fff"],
[743.516,1042,394,16,"glitter","#00caff","#467fff"],
[743.601,1050,578,49,"fan","#fff1d3",null],
[743.616,198,378,20,"glitter","#00caff","#467fff"],
[743.616,690,402,21,"glitter","#00caff","#467fff"],
[743.616,854,422,20,"glitter","#00caff","#467fff"],
[743.616,1106,414,19,"glitter","#00caff","#467fff"],
[743.616,1130,442,18,"glitter","#00caff","#467fff"],
[743.716,730,398,20,"glitter","#00caff","#467fff"],
[743.716,762,358,17,"glitter","#00caff","#467fff"],
[743.716,822,450,17,"glitter","#00caff","#467fff"],
[744.016,30,338,16,"glitter","#00caff","#467fff"],
[744.016,822,394,17,"glitter","#00caff","#467fff"],
[744.116,1130,474,17,"glitter","#00caff","#467fff"],
[744.416,514,338,14,"glitter","#00caff","#467fff"],
[745.116,26,406,16,"glitter","#00caff","#467fff"],
[745.216,62,398,18,"glitter","#00caff","#467fff"],
[745.216,166,334,17,"glitter","#00caff","#467fff"],
[745.216,382,326,16,"glitter","#00caff","#467fff"],
[745.216,394,402,21,"glitter","#00caff","#467fff"],
[745.216,530,466,17,"glitter","#00caff","#467fff"],
[745.216,590,430,20,"glitter","#00caff","#467fff"],
[745.216,710,418,20,"glitter","#00caff","#467fff"],
[745.316,102,378,18,"glitter","#00caff","#467fff"],
[745.316,626,430,19,"glitter","#00caff","#467fff"],
[745.316,770,422,17,"glitter","#00caff","#467fff"],
[745.416,42,342,20,"glitter","#00caff","#467fff"],
[745.416,146,414,17,"glitter","#00caff","#467fff"],
[745.416,274,346,20,"glitter","#00caff","#467fff"],
[745.416,346,382,19,"glitter","#00caff","#467fff"],
[745.416,458,418,17,"glitter","#00caff","#467fff"],
[745.416,674,398,19,"glitter","#00caff","#467fff"],
[745.416,982,430,19,"glitter","#00caff","#467fff"],
[745.416,1114,414,19,"glitter","#00caff","#467fff"],
[745.516,610,358,21,"glitter","#00caff","#467fff"],
[745.516,1026,422,18,"glitter","#00caff","#467fff"],
[745.516,1198,446,17,"glitter","#00caff","#467fff"],
[745.616,210,366,20,"glitter","#00caff","#467fff"],
[745.616,218,326,15,"glitter","#00caff","#467fff"],
[745.616,550,394,21,"glitter","#00caff","#467fff"],
[745.616,838,446,20,"glitter","#00caff","#467fff"],
[745.616,1062,430,19,"glitter","#00caff","#467fff"],
[745.616,1198,418,18,"glitter","#00caff","#467fff"],
[745.716,294,390,18,"glitter","#00caff","#467fff"],
[745.716,782,354,16,"glitter","#00caff","#467fff"],
[745.816,890,410,20,"glitter","#00caff","#467fff"],
[745.816,1102,446,17,"glitter","#00caff","#467fff"],
[745.816,1150,402,17,"glitter","#00caff","#467fff"],
[745.816,1250,426,16,"glitter","#00caff","#467fff"],
[745.916,210,402,18,"glitter","#00caff","#467fff"],
[746.216,530,342,16,"glitter","#00caff","#467fff"],
[746.216,1222,474,14,"glitter","#00caff","#467fff"],
[746.301,604,578,56,"fan","#fff1d3",null],
[746.401,32,578,56,"fan","#fff1d3",null],
[746.401,235,578,56,"fan","#fff1d3",null],
[746.401,438,578,56,"fan","#fff1d3",null],
[746.401,776,578,49,"fan","#fff1d3",null],
[746.416,22,426,14,"glitter","#00caff","#467fff"],
[746.501,914,578,49,"fan","#fff1d3",null],
[746.501,1050,578,49,"fan","#fff1d3",null],
[746.516,150,334,18,"glitter","#00caff","#467fff"],
[746.601,1169,578,49,"fan","#fff1d3",null],
[746.616,890,454,15,"glitter","#00caff","#467fff"],
[747.016,462,358,22,"glitter","#00caff","#467fff"],
[747.016,470,406,17,"glitter","#00caff","#467fff"],
[747.016,534,410,21,"glitter","#00caff","#467fff"],
[747.116,630,422,19,"glitter","#00caff","#467fff"],
[747.116,1150,458,16,"glitter","#00caff","#467fff"],
[747.216,754,474,14,"glitter","#00caff","#467fff"],
[747.316,74,394,14,"glitter","#00caff","#467fff"],
[747.316,274,410,15,"glitter","#00caff","#467fff"],
[747.316,302,322,20,"glitter","#00caff","#467fff"],
[747.316,310,398,19,"glitter","#00caff","#467fff"],
[747.316,350,406,20,"glitter","#00caff","#467fff"],
[747.316,594,438,17,"glitter","#00caff","#467fff"],
[747.316,638,358,18,"glitter","#00caff","#467fff"],
[747.316,654,326,14,"glitter","#00caff","#467fff"],
[747.316,790,362,17,"glitter","#00caff","#467fff"],
[747.316,830,358,14,"glitter","#00caff","#467fff"],
[747.316,894,418,20,"glitter","#00caff","#467fff"],
[747.316,906,378,22,"glitter","#00caff","#467fff"],
[747.316,1102,414,20,"glitter","#00caff","#467fff"],
[747.316,1110,450,19,"glitter","#00caff","#467fff"],
[747.316,1198,418,19,"glitter","#00caff","#467fff"],
[747.416,46,330,18,"glitter","#00caff","#467fff"],
[747.416,506,382,19,"glitter","#00caff","#467fff"],
[747.416,602,394,20,"glitter","#00caff","#467fff"],
[747.416,718,430,21,"glitter","#00caff","#467fff"],
[747.416,726,354,20,"glitter","#00caff","#467fff"],
[747.416,798,426,20,"glitter","#00caff","#467fff"],
[747.416,846,442,21,"glitter","#00caff","#467fff"],
[747.416,950,422,19,"glitter","#00caff","#467fff"],
[747.516,226,330,18,"glitter","#00caff","#467fff"],
[747.516,402,386,21,"glitter","#00caff","#467fff"],
[747.516,558,374,21,"glitter","#00caff","#467fff"],
[747.516,674,418,19,"glitter","#00caff","#467fff"],
[747.516,1038,422,19,"glitter","#00caff","#467fff"],
[747.516,1278,422,16,"glitter","#00caff","#467fff"],
[747.616,230,370,20,"glitter","#00caff","#467fff"],
[747.716,166,386,20,"glitter","#00caff","#467fff"],
[747.716,1002,410,19,"glitter","#00caff","#467fff"],
[747.816,222,410,17,"glitter","#00caff","#467fff"],
[747.816,1002,438,19,"glitter","#00caff","#467fff"],
[747.916,182,422,16,"glitter","#00caff","#467fff"],
[748.016,1222,446,18,"glitter","#00caff","#467fff"],
[748.416,446,390,18,"glitter","#00caff","#467fff"],
[748.516,166,322,19,"glitter","#00caff","#467fff"],
[748.616,310,366,14,"glitter","#00caff","#467fff"],
[748.616,374,358,19,"glitter","#00caff","#467fff"],
[749.116,30,398,15,"glitter","#00caff","#467fff"],
[749.116,478,354,21,"glitter","#00caff","#467fff"],
[749.116,742,358,16,"glitter","#00caff","#467fff"],
[749.116,806,418,17,"glitter","#00caff","#467fff"],
[749.116,1242,474,14,"glitter","#00caff","#467fff"],
[749.216,22,350,16,"glitter","#00caff","#467fff"],
[749.216,222,342,17,"glitter","#00caff","#467fff"],
[749.216,714,406,19,"glitter","#00caff","#467fff"],
[749.316,186,386,18,"glitter","#00caff","#467fff"],
[749.316,1130,422,17,"glitter","#00caff","#467fff"],
[749.401,32,578,56,"fan","#fff1d3",null],
[749.401,235,578,56,"fan","#fff1d3",null],
[749.401,438,578,56,"fan","#fff1d3",null],
[749.401,604,578,56,"fan","#fff1d3",null],
[749.401,776,578,49,"fan","#fff1d3",null],
[749.401,1169,578,49,"fan","#fff1d3",null],
[749.416,306,322,18,"glitter","#00caff","#467fff"],
[749.501,914,578,49,"fan","#fff1d3",null],
[749.501,1050,578,49,"fan","#fff1d3",null],
[749.616,1266,394,14,"glitter","#00caff","#467fff"],
[749.816,1010,350,15,"glitter","#00caff","#467fff"],
[750.116,390,350,18,"glitter","#00caff","#467fff"],
[750.216,670,326,17,"glitter","#00caff","#467fff"],
[750.416,506,354,20,"glitter","#00caff","#467fff"],
[750.416,670,354,15,"glitter","#00caff","#467fff"],
[750.416,754,362,15,"glitter","#00caff","#467fff"],
[750.946,1012,396,72,"peony","#1b9dff","#467fff"],
[750.976,748,348,76,"peony","#27aeff","#467fff"],
[751.006,260,340,72,"peony","#40b5ff","#467fff"],
[751.006,460,308,83,"peony","#41abff","#467fff"],
[751.046,636,372,85,"peony","#22bcff","#467fff"],
[751.046,1140,396,72,"peony","#1b9bff","#467fff"],
[751.306,1276,396,78,"peony","#1ba0ff","#467fff"],
[752.106,484,380,76,"peony","#8775ff","#467fff"],
[752.276,780,396,76,"peony","#a771ff","#467fff"],
[752.301,32,578,48,"fan","#ffc7ce",null],
[752.301,235,578,48,"fan","#e6c7ff",null],
[752.301,438,578,48,"fan","#edd4ff",null],
[752.301,604,578,92,"mine","#d7c7ff",null],
[752.301,776,578,92,"mine","#d1b8ff",null],
[752.301,914,578,92,"mine","#aba2ff",null],
[752.316,612,412,89,"peony","#ab82ff","#467fff"],
[752.316,900,412,78,"peony","#8576ff","#467fff"],
[752.346,1164,436,78,"peony","#5178ff","#467fff"],
[752.401,1050,578,92,"mine","#b9a4ff",null],
[752.401,1169,578,92,"mine","#938cff",null],
[752.416,108,364,74,"peony","#9773ff","#467fff"],
[752.446,1044,396,85,"peony","#7967ff","#467fff"],
[753.276,652,444,76,"peony","#d988ff","#467fff"],
[753.276,868,436,93,"peony","#f38aff","#467fff"],
[753.306,196,380,74,"peony","#7488ff","#467fff"],
[753.376,84,388,81,"peony","#ba84ff","#467fff"],
[753.376,460,324,74,"peony","#e29aff","#467fff"],
[754.446,900,380,97,"peony","#f747ff","#467fff"],
[754.516,1020,364,76,"peony","#ff38fa","#467fff"],
[754.546,628,356,76,"peony","#ff1bcd","#467fff"],
[754.546,1140,388,81,"peony","#c756ff","#467fff"],
[754.576,452,348,95,"peony","#ff5cf2","#467fff"],
[754.716,260,428,81,"peony","#b86fff","#467fff"],
[754.746,76,316,74,"peony","#da72ff","#467fff"],
[754.906,1012,444,72,"peony","#ff27c5","#467fff"],
[754.946,1268,404,91,"peony","#bc63ff","#467fff"],
[755.006,700,332,87,"peony","#ff1bba","#467fff"],
[755.346,164,292,91,"peony","#ff1bce","#467fff"],
[755.776,1108,332,74,"peony","#ff1b91","#467fff"],
[755.806,548,332,76,"peony","#ff1b5d","#467fff"],
[755.806,788,444,74,"peony","#ff1b7c","#467fff"],
[755.976,1172,412,83,"peony","#ff1b6d","#467fff"],
[756.146,244,428,89,"peony","#ff1bae","#467fff"],
[756.216,100,364,72,"peony","#ff3bda","#467fff"],
[756.316,476,396,89,"peony","#ff1b5e","#467fff"],
[756.316,908,388,93,"peony","#ff1b76","#467fff"],
[756.616,1052,412,76,"peony","#ff1b8d","#467fff"],
[757.006,724,428,78,"peony","#ff377b","#ff2865"],
[757.006,812,348,85,"peony","#ff5995","#ff2865"],
[757.276,108,428,83,"peony","#ff5a93","#ff2865"],
[757.276,348,356,83,"peony","#ff7589","#ff2865"],
[757.276,908,348,78,"peony","#ff329d","#ff2865"],
[757.376,980,380,87,"peony","#ff4161","#ff2865"],
[757.876,260,316,72,"peony","#ff3be1","#ff2865"],
[758.416,1276,412,72,"peony","#ff2cc2","#ff2865"],
[758.446,1124,372,72,"peony","#ff1b83","#ff2865"],
[758.646,100,308,81,"peony","#ff54fd","#ff2865"],
[758.646,452,324,72,"peony","#ff1b9c","#ff2865"],
[758.646,748,380,81,"peony","#ff1b93","#ff2865"],
[758.646,1012,348,72,"peony","#ff1b9c","#ff2865"],
[758.746,884,380,97,"peony","#ff1bb2","#ff2865"],
[758.976,1196,388,78,"peony","#ff4687","#ff2865"],
[759.146,604,356,72,"peony","#ff1bb2","#ff2865"],
[759.276,324,420,95,"peony","#ff1b3b","#ff2865"],
[759.976,892,300,76,"peony","#ff236f","#ff2865"],
[760.216,1156,428,81,"peony","#ff1b4c","#ff2865"],
[760.216,1276,420,78,"peony","#ff1b4a","#ff2865"],
[760.246,484,380,87,"peony","#ff1b57","#ff2865"],
[760.306,612,268,72,"peony","#ff1b51","#ff2865"],
[760.316,908,412,83,"peony","#ff1b80","#ff2865"],
[760.376,108,372,78,"peony","#ff40ad","#ff2865"],
[760.516,1044,420,91,"peony","#ff1b6f","#ff2865"],
[760.776,4,396,72,"peony","#ff3472","#ff2865"],
[761.116,284,372,83,"peony","#ff2bce","#ff2865"],
[761.276,740,444,72,"peony","#ff1b68","#ff2865"],
[761.476,180,332,83,"peony","#ff93f9","#ff2865"],
[761.746,884,380,72,"peony","#ff1b7f","#ff2865"],
[762.346,276,292,76,"peony","#ff1b9d","#ff2865"],
[762.346,1036,348,74,"peony","#ff1bb8","#ff2865"],
[762.446,1268,420,93,"peony","#ff1bc1","#ff2865"],
[762.646,84,372,74,"peony","#d687ff","#ff2865"],
[762.646,1140,412,72,"peony","#ff1ba1","#ff2865"],
[762.706,236,428,87,"peony","#ff1b82","#ff2865"],
[762.716,756,364,74,"peony","#ff1b95","#ff2865"],
[762.776,468,316,78,"peony","#ff1b9b","#ff2865"],
[762.946,620,332,72,"peony","#ff76a9","#ff2865"],
[763.176,4,404,85,"peony","#ff5fc2","#ff2865"],
[763.976,820,300,74,"peony","#ff1b63","#ff2865"],
[764.116,476,388,74,"peony","#ff1b67","#ff2865"],
[764.116,900,404,83,"peony","#ff1b6c","#ff2865"],
[764.146,1020,404,81,"peony","#ff1b6a","#ff2865"],
[764.216,1276,420,78,"peony","#ff1b71","#ff2865"],
[764.316,268,364,74,"peony","#ff5de0","#ff2865"],
[764.346,100,364,87,"peony","#ff358f","#ff2865"],
[764.346,772,404,83,"peony","#ff1b64","#ff2865"],
[765.176,436,348,72,"peony","#ff1b6a","#ff2865"],
[765.206,1020,404,97,"peony","#ff2b85","#ff2865"],
[765.306,756,356,95,"peony","#ff2789","#ff2865"],
[765.746,52,404,74,"peony","#ff63e5","#ff2865"],
[766.446,236,324,76,"peony","#ff1b92","#ff2865"],
[766.446,612,340,72,"peony","#ff1baa","#ff2865"],
[766.516,1052,332,76,"peony","#ff1b7d","#ff2865"],
[766.546,764,356,76,"peony","#ff1b96","#ff2865"],
[766.646,76,332,81,"peony","#ff1ba9","#ff2865"],
[766.646,1276,356,78,"peony","#ff1dbc","#ff2865"],
[766.746,1156,364,72,"peony","#ff1b84","#ff2865"],
[766.846,884,364,74,"peony","#ff21bf","#ff2865"],
[767.276,412,428,81,"peony","#ff1b42","#ff2865"],
[767.676,604,428,95,"peony","#ff1b43","#ff2865"],
[767.876,1124,292,72,"peony","#ff1b4e","#ff2865"],
[768.201,235,578,92,"mine","#ff4772",null],
[768.416,892,404,72,"peony","#ff4970","#ff2865"],
[768.506,60,308,72,"peony","#ff9b8b","#ff2865"],
[768.516,1028,372,78,"peony","#ff6973","#ff2865"],
[768.616,284,372,87,"peony","#ff8a82","#ff2865"],
[768.616,1148,420,85,"peony","#ff8c83","#ff2865"],
[768.706,500,388,89,"peony","#ff8684","#ff2865"],
[768.816,780,396,72,"peony","#ff6464","#ff2865"],
[769.776,244,428,99,"glitter","#ffc5cb","#fff1d3"],
[769.776,588,420,129,"glitter","#ffaeb1","#fff1d3"],
[769.776,932,372,99,"glitter","#ffb9bf","#fff1d3"],
[770.906,588,348,99,"glitter","#ffadb6","#fff1d3"],
[771.416,476,364,104,"glitter","#ff398d","#fff1d3"],
[771.616,84,380,137,"glitter","#ff86a0","#fff1d3"],
[771.646,284,348,116,"glitter","#ff2d9e","#fff1d3"],
[771.716,916,404,133,"glitter","#ff5caa","#fff1d3"],
[771.816,660,388,118,"glitter","#ff6787","#fff1d3"],
[771.816,1060,420,137,"glitter","#ff2961","#fff1d3"],
[772.016,1156,396,125,"glitter","#ff3bae","#fff1d3"],
[772.816,580,292,104,"glitter","#ff90ad","#fff1d3"],
[772.976,268,308,99,"glitter","#ffc1e3","#fff1d3"],
[772.976,740,468,110,"glitter","#ff91a1","#fff1d3"],
[772.976,1132,340,137,"glitter","#ff9aaf","#fff1d3"],
[773.076,868,324,116,"glitter","#ffa6c0","#fff1d3"],
[773.146,420,468,122,"glitter","#ff1b58","#fff1d3"],
[774.006,436,396,104,"glitter","#ff4d6f","#fff1d3"],
[774.006,740,404,137,"glitter","#ff7584","#fff1d3"],
[774.276,212,356,112,"glitter","#ff90a7","#fff1d3"],
[774.276,1196,380,104,"glitter","#ff9099","#fff1d3"],
[774.376,1028,404,137,"glitter","#ffa7bb","#fff1d3"],
[774.716,100,380,133,"glitter","#ffc9c1","#fff1d3"],
[775.306,636,348,122,"glitter","#ff1b75","#fff1d3"],
[775.406,452,340,131,"glitter","#ff1b99","#fff1d3"],
[775.576,1012,380,99,"glitter","#ff1b91","#fff1d3"],
[775.606,732,340,110,"glitter","#ff8b97","#fff1d3"],
[776.906,460,284,101,"glitter","#ff8cbd","#fff1d3"],
[776.906,1276,340,101,"glitter","#ff7097","#fff1d3"],
[776.976,76,260,118,"glitter","#ffe8fe","#fff1d3"],
[776.976,1004,340,104,"glitter","#ffb2cb","#fff1d3"],
[777.616,100,380,127,"glitter","#ffa4b8","#fff1d3"],
[777.616,484,372,129,"glitter","#ff77a1","#fff1d3"],
[777.616,620,404,127,"glitter","#ff5a77","#fff1d3"],
[777.716,284,388,133,"glitter","#ff588a","#fff1d3"],
[777.716,1148,428,133,"glitter","#ff496b","#fff1d3"],
[777.916,892,404,131,"glitter","#ff6972","#fff1d3"],
[778.006,796,356,99,"glitter","#ff576b","#fff1d3"],
[778.346,148,284,101,"glitter","#ff93b1","#fff1d3"],
[778.376,52,300,112,"glitter","#ffcfd9","#fff1d3"],
[780.301,776,578,68,"fan","#cd70ff",null],
[780.376,1276,436,70,"peony","#ff2865","#fff1d3"],
[780.401,604,578,68,"fan","#cd70ff",null],
[780.406,1156,428,66,"peony","#ff2865","#fff1d3"],
[780.476,652,396,72,"peony","#ff2865","#fff1d3"],
[780.476,900,404,74,"peony","#ff2865","#fff1d3"],
[780.516,332,380,72,"peony","#ff2865","#fff1d3"],
[780.546,476,396,72,"peony","#ff2865","#fff1d3"],
[780.601,914,578,68,"fan","#cd70ff",null],
[780.606,740,316,74,"peony","#ff2865","#fff1d3"],
[780.676,108,316,84,"peony","#ff2865","#fff1d3"],
[780.746,1004,356,66,"peony","#ff2865","#fff1d3"],
[780.876,1268,356,72,"peony","#ff2865","#fff1d3"],
[781.201,438,578,68,"fan","#cd70ff",null],
[781.306,1124,340,76,"peony","#ff2865","#fff1d3"],
[781.601,1050,578,68,"fan","#cd70ff",null],
[781.801,235,578,68,"fan","#cd70ff",null],
[782.101,1169,578,68,"fan","#cd70ff",null],
[782.276,620,364,70,"peony","#ff2865","#fff1d3"],
[782.406,1188,396,70,"peony","#ff2865","#fff1d3"],
[782.416,1036,428,66,"peony","#ff2865","#fff1d3"],
[782.476,108,332,70,"peony","#ff2865","#fff1d3"],
[782.501,32,578,68,"fan","#cd70ff",null],
[782.516,772,420,74,"peony","#ff2865","#fff1d3"],
[782.616,300,380,78,"peony","#ff2865","#fff1d3"],
[782.646,476,364,66,"peony","#ff2865","#fff1d3"],
[782.801,1274,578,68,"fan","#cd70ff",null],
[783.201,776,578,68,"fan","#cd70ff",null],
[783.301,604,578,68,"fan","#cd70ff",null],
[783.501,235,578,68,"fan","#cd70ff",null],
[783.501,914,578,68,"fan","#cd70ff",null],
[783.676,876,348,78,"peony","#ff2865","#fff1d3"],
[783.706,620,308,78,"peony","#ff2865","#fff1d3"],
[783.706,748,324,72,"peony","#ff2865","#fff1d3"],
[783.801,438,578,68,"fan","#cd70ff",null],
[783.801,1050,578,68,"fan","#cd70ff",null],
[783.876,244,356,76,"peony","#ff2865","#fff1d3"],
[783.946,44,324,66,"peony","#ff2865","#fff1d3"],
[784.101,1169,578,68,"fan","#cd70ff",null],
[784.116,1148,372,74,"peony","#ff2865","#fff1d3"],
[784.301,32,578,68,"fan","#cd70ff",null],
[784.576,1156,444,66,"peony","#ff2865","#fff1d3"],
[785.206,84,332,70,"peony","#ff2865","#fff1d3"],
[786.376,884,420,68,"peony","#ff2865","#fff1d3"],
[786.376,1060,364,70,"peony","#ff2865","#fff1d3"],
[786.416,492,364,66,"peony","#ff2865","#fff1d3"],
[786.506,1132,332,74,"peony","#ff2865","#fff1d3"],
[786.676,100,292,82,"peony","#ff2865","#fff1d3"],
[786.801,604,578,68,"fan","#cd70ff",null],
[786.806,908,348,72,"peony","#ff2865","#fff1d3"],
[786.846,268,324,82,"peony","#ff2865","#fff1d3"],
[786.846,604,348,66,"peony","#ff2865","#fff1d3"],
[786.876,740,316,70,"peony","#ff2865","#fff1d3"],
[786.976,1228,348,72,"peony","#ff2865","#fff1d3"],
[788.276,924,300,66,"peony","#ff2865","#fff1d3"],
[788.401,604,578,68,"fan","#cd70ff",null],
[788.476,636,380,72,"peony","#ff2865","#fff1d3"],
[788.476,916,428,70,"peony","#ff2865","#fff1d3"],
[788.506,108,364,78,"peony","#ff2865","#fff1d3"],
[788.516,1044,420,68,"peony","#ff2865","#fff1d3"],
[788.516,1148,372,78,"peony","#ff2865","#fff1d3"],
[788.546,476,420,76,"peony","#ff2865","#fff1d3"],
[788.676,772,388,86,"peony","#ff2865","#fff1d3"],
[788.706,300,308,66,"peony","#ff2865","#fff1d3"],
[789.601,776,578,68,"fan","#cd70ff",null],
[789.606,1260,356,70,"peony","#ff2865","#fff1d3"],
[789.676,612,308,84,"peony","#ff2865","#fff1d3"],
[789.776,748,324,86,"peony","#ff2865","#fff1d3"],
[789.806,460,308,68,"peony","#ff2865","#fff1d3"],
[789.806,1028,380,80,"peony","#ff2865","#fff1d3"],
[790.076,1108,364,72,"peony","#ff2865","#fff1d3"],
[790.106,100,348,66,"peony","#ff2865","#fff1d3"],
[790.546,292,300,84,"peony","#ff2865","#fff1d3"],
[790.676,468,396,74,"peony","#ff2865","#fff1d3"],
[790.946,932,428,66,"peony","#ff2865","#fff1d3"],
[792.301,604,578,68,"fan","#cd70ff",null],
[792.306,620,396,86,"peony","#ff2865","#fff1d3"],
[792.306,780,404,80,"peony","#ff2865","#fff1d3"],
[792.306,916,412,70,"peony","#ff2865","#fff1d3"],
[792.306,1052,444,78,"peony","#ff2865","#fff1d3"],
[792.401,438,578,68,"fan","#cd70ff",null],
[792.401,776,578,68,"fan","#cd70ff",null],
[792.406,476,396,76,"peony","#ff2865","#fff1d3"],
[792.501,235,578,68,"fan","#cd70ff",null],
[792.506,1172,420,72,"peony","#ff2865","#fff1d3"],
[792.576,92,388,68,"peony","#ff2865","#fff1d3"],
[793.006,284,404,66,"peony","#ff2865","#fff1d3"],
[794.601,776,578,92,"mine","#ff6a88",null],
[794.606,1028,332,106,"peony","#ff3b34","#fff1d3"],
[794.676,84,308,98,"peony","#ff6145","#fff1d3"],
[794.676,1156,348,87,"peony","#ff4d3d","#fff1d3"],
[794.706,892,324,88,"peony","#ff5a4a","#fff1d3"],
[794.776,284,332,85,"peony","#ff8987","#fff1d3"],
[794.801,438,578,92,"mine","#ffa0ed",null],
[794.801,604,578,92,"mine","#ff90a6",null],
[795.401,235,578,72,"fan","#d7abff",null],
[796.306,1052,420,53,"chrys","#ff4e42","#fff1d3"],
[796.476,292,396,68,"chrys","#ff8c7f","#fff1d3"],
[796.501,438,578,92,"mine","#ffa4e7",null],
[796.501,604,578,92,"mine","#ff808b",null],
[796.606,772,420,53,"chrys","#ff4645","#fff1d3"],
[796.701,776,578,92,"mine","#ff4d6a",null],
[796.906,108,372,83,"peony","#ff7c5a","#fff1d3"],
[798.401,235,578,48,"fan","#ffc0fa",null],
[798.401,438,578,92,"mine","#ffb7e7",null],
[798.401,604,578,92,"mine","#ffa1c1",null],
[798.501,32,578,48,"fan","#ffcbb9",null],
[798.501,776,578,92,"mine","#ffc4f3",null],
[798.676,1132,364,82,"peony","#ff947a","#fff1d3"],
[798.946,100,292,90,"peony","#ff7c6d","#fff1d3"],
[800.301,604,578,92,"mine","#ff8896",null],
[800.306,276,380,66,"peony","#ff6044","#fff1d3"],
[800.306,468,420,59,"chrys","#ff8180","#fff1d3"],
[800.306,1068,420,57,"chrys","#ff7266","#fff1d3"],
[800.376,92,396,59,"chrys","#ff9568","#fff1d3"],
[800.376,780,412,54,"chrys","#ff615e","#fff1d3"],
[800.401,438,578,92,"mine","#ff91a8",null],
[800.401,776,578,92,"mine","#ff6772",null],
[800.506,1180,428,49,"chrys","#ff775e","#fff1d3"],
[801.401,438,578,48,"fan","#8da4ff",null],
[801.401,604,578,48,"fan","#9aafff",null],
[801.501,235,578,48,"fan","#a1adff",null],
[801.501,776,578,48,"fan","#9cb3ff",null],
[801.601,32,578,72,"fan","#ffcea9",null],
[802.506,1004,308,89,"peony","#ff5137","#fff1d3"],
[802.576,76,284,94,"peony","#ff8a66","#fff1d3"],
[802.746,268,356,82,"peony","#ff8984","#fff1d3"],
[802.776,1148,364,78,"peony","#ff8679","#fff1d3"],
[804.301,776,578,92,"mine","#ff8c83",null],
[804.376,260,396,62,"chrys","#ff9589","#fff1d3"],
[804.376,1052,428,55,"chrys","#ff6f55","#fff1d3"],
[804.401,438,578,92,"mine","#ffcfc3",null],
[804.401,604,578,92,"mine","#ffc5c3",null],
[804.406,108,332,106,"peony","#ff764b","#fff1d3"],
[804.406,1164,436,54,"chrys","#ff644e","#fff1d3"],
[804.701,235,578,48,"fan","#ffcac2",null],
[804.806,1276,428,51,"chrys","#ff5f31","#fff1d3"],
[805.101,32,578,48,"fan","#ffca9c",null],
[805.401,914,578,92,"mine","#ffafa9",null],
[805.401,1050,578,92,"mine","#ffb2aa",null],
[805.576,964,372,87,"peony","#ffb9a0","#fff1d3"],
[805.676,764,444,59,"chrys","#ff8a75","#fff1d3"],
[806.001,776,578,92,"mine","#ff9690",null],
[806.101,438,578,92,"mine","#ffc0bd",null],
[806.101,604,578,92,"mine","#ff9fa4",null],
[806.346,756,340,74,"peony","#ff9685","#fff1d3"],
[806.546,268,292,88,"peony","#ff9880","#fff1d3"],
[806.776,436,404,56,"chrys","#ffaa95","#fff1d3"],
[806.876,84,300,101,"peony","#ff9d72","#fff1d3"],
[807.176,1260,388,72,"chrys","#ff8e69","#fff1d3"],
[807.701,604,578,92,"mine","#ffbdb2",null],
[807.801,438,578,92,"mine","#ffbcaf",null],
[807.901,776,578,92,"mine","#ffae97",null],
[808.001,235,578,56,"fan","#ffbdb5",null],
[808.101,32,578,56,"fan","#ffc49a",null],
[808.301,914,578,92,"mine","#ff8884",null],
[808.301,1050,578,92,"mine","#ff877c",null],
[808.376,444,316,102,"peony","#ffa589","#fff1d3"],
[808.401,1169,578,92,"mine","#ff7e70",null],
[808.506,1276,340,83,"peony","#ff835f","#fff1d3"],
[808.546,52,340,77,"peony","#ffb388","#fff1d3"],
[808.616,276,356,97,"peony","#ff916c","#fff1d3"],
[809.506,468,332,95,"peony","#ffa793","#fff1d3"],
[809.606,44,332,95,"peony","#ff9272","#fff1d3"],
[809.606,756,388,63,"chrys","#ff8e6c","#fff1d3"],
[809.606,1276,364,85,"peony","#ff9181","#fff1d3"],
[809.706,1164,388,80,"chrys","#ff7e6b","#fff1d3"],
[809.776,260,356,88,"peony","#ffadb3","#fff1d3"],
[809.976,1060,396,70,"chrys","#ffd0ac","#fff1d3"],
[810.076,612,364,76,"peony","#ff8970","#fff1d3"],
[810.176,924,364,76,"peony","#ff9669","#fff1d3"],
[811.501,776,578,92,"mine","#ff5845",null],
[811.576,1276,444,46,"chrys","#ff8b67","#fff1d3"],
[811.646,460,396,74,"chrys","#ff907b","#fff1d3"],
[811.646,596,404,77,"chrys","#ff8b71","#fff1d3"],
[811.701,604,578,92,"mine","#ff4a41",null],
[811.846,84,348,92,"peony","#ffbba3","#fff1d3"],
[811.901,438,578,92,"mine","#ff615b",null],
[812.406,1148,420,72,"chrys","#ff6955","#fff1d3"],
[812.506,764,364,76,"peony","#ff9e82","#fff1d3"],
[812.676,1012,388,82,"chrys","#ff4958","#fff1d3"],
[812.876,84,364,80,"peony","#ff9594","#fff1d3"],
[812.876,452,420,57,"chrys","#ff7969","#fff1d3"],
[812.976,596,412,75,"chrys","#ff665d","#fff1d3"],
[813.176,868,340,100,"peony","#ff7b63","#fff1d3"],
[813.376,276,372,77,"peony","#ffaa99","#fff1d3"],
[814.406,292,348,96,"peony","#ffb289","#fff1d3"],
[814.406,1156,396,74,"chrys","#ff9071","#fff1d3"],
[814.546,604,340,100,"peony","#ff5d51","#fff1d3"],
[814.546,1012,396,74,"chrys","#ff8b6a","#fff1d3"],
[814.576,84,324,107,"peony","#ffb38b","#fff1d3"],
[814.576,468,396,59,"chrys","#ff7d68","#fff1d3"],
[814.601,438,578,92,"mine","#ff6a5a",null],
[814.601,604,578,92,"mine","#ff403c",null],
[814.646,748,380,87,"peony","#ff7968","#fff1d3"],
[814.746,1260,404,68,"chrys","#ff9475","#fff1d3"],
[814.801,776,578,92,"mine","#ff4f39",null],
[815.506,1012,396,70,"chrys","#ffb096","#fff1d3"],
[815.576,292,364,91,"peony","#ffa9aa","#fff1d3"],
[815.606,476,396,80,"chrys","#ff9377","#fff1d3"],
[815.676,620,332,97,"peony","#ff5260","#fff1d3"],
[815.876,748,372,66,"peony","#ff4d47","#fff1d3"],
[815.906,1276,396,74,"chrys","#ff7d70","#fff1d3"],
[815.976,892,396,64,"chrys","#ffaf8f","#fff1d3"],
[817.106,1028,388,84,"chrys","#ff9474","#fff1d3"],
[817.246,884,388,80,"chrys","#ff957e","#fff1d3"],
[817.301,776,578,92,"mine","#ff7161",null],
[817.301,914,578,92,"mine","#ff5c54",null],
[817.776,84,348,77,"peony","#ffbe9c","#fff1d3"],
[817.776,428,372,79,"peony","#ffa88c","#fff1d3"],
[817.801,438,578,92,"mine","#ff7b76",null],
[817.801,604,578,92,"mine","#ff6958",null],
[817.876,292,364,89,"peony","#ffb999","#fff1d3"],
[817.906,1156,420,59,"chrys","#ff8360","#fff1d3"],
[818.406,612,324,102,"peony","#ffafa3","#fff1d3"],
[818.406,900,388,65,"chrys","#ff6f76","#fff1d3"],
[818.806,100,332,78,"peony","#ffa0ad","#fff1d3"],
[818.806,436,356,72,"peony","#ff929b","#fff1d3"],
[818.976,764,412,75,"chrys","#ff849f","#fff1d3"],
[819.076,292,396,80,"chrys","#ff70a3","#fff1d3"],
[819.576,612,332,80,"peony","#ff788b","#fff1d3"],
[820.306,284,316,87,"peony","#ff8fb1","#fff1d3"],
[820.406,764,356,84,"peony","#ff839a","#fff1d3"],
[820.406,932,348,83,"peony","#ff9391","#fff1d3"],
[820.406,1020,348,79,"peony","#ff8e95","#fff1d3"],
[820.406,1276,356,72,"peony","#ff857e","#fff1d3"],
[820.616,300,388,61,"chrys","#ff89a7","#fff1d3"],
[820.616,1028,428,53,"chrys","#ff6674","#fff1d3"],
[820.706,508,356,88,"peony","#ffa1a1","#fff1d3"],
[820.706,628,348,73,"peony","#ff8791","#fff1d3"],
[820.716,1156,412,61,"chrys","#ffa08b","#fff1d3"],
[820.876,124,348,73,"peony","#ff87a6","#fff1d3"],
[820.946,748,436,49,"chrys","#ff7382","#fff1d3"],
[821.916,260,396,68,"chrys","#ff89a0","#fff1d3"],
[822.216,308,284,92,"peony","#ff91a4","#fff1d3"],
[822.576,1140,444,50,"chrys","#ff977c","#fff1d3"],
[823.001,604,578,80,"fan","#ff96b0",null],
[823.316,780,340,77,"peony","#ff9585","#fff1d3"],
[823.406,76,300,87,"peony","#ffbabe","#fff1d3"],
[823.501,776,578,92,"mine","#ff474d",null],
[823.506,276,316,85,"peony","#ff9ba7","#fff1d3"],
[823.606,892,340,81,"peony","#ff7889","#fff1d3"],
[823.906,1044,412,57,"chrys","#ff9384","#fff1d3"],
[824.506,1268,444,46,"chrys","#ff7871","#fff1d3"],
[824.806,348,316,90,"peony","#ff90a2","#fff1d3"],
[824.906,892,436,56,"chrys","#ff697b","#fff1d3"],
[825.176,1004,308,104,"peony","#ff9092","#fff1d3"],
[825.501,604,578,72,"fan","#ff305c",null],
[825.806,780,340,74,"peony","#ff9e9c","#fff1d3"],
[825.876,476,284,94,"peony","#ff9490","#fff1d3"],
[826.106,1132,292,102,"peony","#ff9a89","#fff1d3"],
[826.106,1276,372,72,"peony","#ff8674","#fff1d3"],
[826.116,116,324,79,"peony","#ffb8bf","#fff1d3"],
[826.716,316,380,64,"peony","#ffa59e","#fff1d3"],
[826.906,460,340,74,"peony","#ff8b9c","#fff1d3"],
[827.006,1068,444,46,"chrys","#ff6e70","#fff1d3"],
[827.106,916,412,57,"chrys","#ff9893","#fff1d3"],
[827.176,140,348,75,"peony","#ff94b9","#fff1d3"],
[828.176,620,348,100,"peony","#ff8c88","#fff1d3"],
[828.206,1044,324,79,"peony","#ff9397","#fff1d3"],
[828.276,180,364,80,"peony","#ff98af","#fff1d3"],
[828.501,604,578,80,"fan","#ff97ae",null],
[828.516,196,260,123,"peony","#ffa0b2","#fff1d3"],
[828.776,340,428,51,"chrys","#ffa29b","#fff1d3"],
[829.116,292,316,87,"peony","#ffb0a5","#fff1d3"],
[829.506,796,332,80,"peony","#ff9694","#fff1d3"],
[829.606,1132,372,68,"peony","#ff9881","#fff1d3"],
[829.806,116,356,74,"peony","#ffb4a6","#fff1d3"],
[831.006,252,300,91,"peony","#ff9f93","#fff1d3"],
[831.106,828,284,106,"peony","#ff6d9d","#fff1d3"],
[831.176,180,372,68,"peony","#ffac9e","#fff1d3"],
[831.346,1276,412,67,"chrys","#ff3b51","#fff1d3"],
[831.401,604,578,92,"mine","#ff6189",null],
[831.506,1180,340,85,"peony","#ff6067","#fff1d3"],
[831.606,988,324,79,"peony","#ff4978","#fff1d3"],
[831.834,604,412,69,"chrys","#ff697d","#fff1d3"],
[832.229,776,578,92,"mine","#ff2e5a",null],
[832.374,940,428,55,"chrys","#ff2872","#fff1d3"],
[832.434,780,324,86,"peony","#ff1b54","#fff1d3"],
[832.734,588,332,85,"peony","#ff1b69","#fff1d3"],
[832.774,1116,324,86,"peony","#ff1b36","#fff1d3"],
[832.874,476,316,87,"peony","#ff1b61","#fff1d3"],
[833.004,76,340,93,"peony","#ff1b87","#fff1d3"],
[833.044,292,316,104,"peony","#ff1b56","#fff1d3"],
[833.734,724,308,89,"peony","#ff5981","#fff1d3"],
[834.229,604,578,48,"fan","#ff1b61",null],
[834.304,188,308,89,"peony","#ff1ba1","#fff1d3"],
[834.304,308,388,80,"chrys","#ff1b6b","#fff1d3"],
[835.629,604,578,92,"mine","#ff1b56",null],
[835.634,732,316,83,"peony","#ff1b53","#fff1d3"],
[835.734,284,292,105,"peony","#ff1b5f","#fff1d3"],
[835.734,852,348,77,"peony","#ff1b59","#fff1d3"],
[835.734,1140,396,72,"chrys","#ff1b4b","#fff1d3"],
[835.804,1028,340,81,"peony","#ff1b51","#fff1d3"],
[835.829,438,578,72,"fan","#ff468d",null],
[835.829,776,578,92,"mine","#ff1b1b",null],
[835.844,460,348,87,"peony","#ff1b5b","#fff1d3"],
[835.874,84,300,116,"peony","#ff1b57","#fff1d3"],
[836.434,604,364,91,"peony","#ff1b73","#fff1d3"],
[836.904,284,388,78,"peony","#ff2865","#ff2145"],
[836.974,180,260,100,"peony","#ff2865","#467fff"],
[837.174,484,292,117,"peony","#ff2865","#467fff"],
[837.304,1212,324,81,"peony","#ff2865","#ff2145"],
[837.329,604,578,48,"fan","#ff93bc",null],
[837.804,396,316,81,"peony","#ff2865","#467fff"],
[838.604,620,364,80,"peony","#ff2865","#ff2145"],
[838.674,764,356,90,"peony","#ff2865","#ff2145"],
[838.734,876,356,82,"peony","#ff2865","#ff2145"],
[838.774,84,292,98,"peony","#ff2865","#467fff"],
[838.829,776,578,92,"mine","#ff1b2d",null],
[839.234,444,332,87,"peony","#ff2865","#ff2145"],
[839.804,1132,300,87,"peony","#ff2865","#467fff"],
[839.829,604,578,92,"mine","#ff1b2e",null],
[839.904,116,220,148,"peony","#ff2865","#467fff"],
[839.974,4,252,104,"peony","#ff2865","#467fff"],
[840.404,532,316,100,"peony","#ff2865","#467fff"],
[840.704,188,332,78,"peony","#ff2865","#ff2145"],
[841.504,116,340,98,"peony","#ff2865","#ff2145"],
[841.529,776,578,92,"mine","#ff2f8c",null],
[841.629,604,578,92,"mine","#ff1b44",null],
[841.634,468,332,95,"peony","#ff2865","#ff2145"],
[841.634,628,356,84,"peony","#ff2865","#ff2145"],
[841.634,756,332,78,"peony","#ff2865","#ff2145"],
[841.634,756,476,39,"peony","#ff2865","#ff2145"],
[841.634,996,372,85,"peony","#ff2865","#ff2145"],
[841.674,276,276,118,"peony","#ff2865","#467fff"],
[841.674,1252,372,81,"peony","#ff2865","#ff2145"],
[842.504,828,276,102,"peony","#ff2865","#467fff"],
[842.634,1084,300,101,"peony","#ff2865","#467fff"],
[842.704,124,268,99,"peony","#ff2865","#467fff"],
[843.129,604,578,72,"fan","#ff1b1b",null],
[844.329,604,578,92,"mine","#ff999a",null],
[844.329,776,578,48,"fan","#ff908c",null],
[844.429,235,578,48,"fan","#ffabad",null],
[844.429,438,578,48,"fan","#ff9ea5",null],
[844.429,914,578,92,"mine","#ff9ba0",null],
[844.529,32,578,48,"fan","#ffb087",null],
[844.634,108,332,82,"peony","#ff2865","#ff2145"],
[844.729,1050,578,92,"mine","#ff638b",null],
[844.734,1004,356,86,"peony","#ff2865","#ff2145"],
[844.834,636,348,77,"peony","#ff2865","#ff2145"],
[844.834,1132,340,81,"peony","#ff2865","#ff2145"],
[844.904,596,428,49,"peony","#ff2865","#ff2145"],
[844.904,1276,468,39,"peony","#ff2865","#ff2145"],
[844.929,1169,578,48,"fan","#ff8e8f",null],
[844.934,476,316,83,"peony","#ff2865","#467fff"],
[845.034,252,332,78,"peony","#ff2865","#ff2145"],
[845.034,1252,372,68,"peony","#ff2865","#ff2145"],
[845.104,740,364,72,"peony","#ff2865","#ff2145"],
[845.104,908,340,77,"peony","#ff2865","#ff2145"],
[846.029,604,578,92,"mine","#ff9085",null],
[846.029,776,578,56,"fan","#ff9084",null],
[846.129,914,578,92,"mine","#ff8e87",null],
[846.134,1020,348,75,"peony","#ff2865","#ff2145"],
[846.204,100,340,77,"peony","#ff2865","#ff2145"],
[846.234,668,348,83,"peony","#ff2865","#ff2145"],
[846.234,1124,332,106,"peony","#ff2865","#ff2145"],
[846.434,516,324,88,"peony","#ff2865","#ff2145"],
[846.504,1276,404,66,"peony","#ff2865","#ff2145"],
[846.534,276,324,94,"peony","#ff2865","#ff2145"],
[846.534,764,388,61,"peony","#ff2865","#ff2145"],
[847.329,914,578,92,"mine","#ff8a93",null],
[847.429,32,578,48,"fan","#ffbb99",null],
[847.429,235,578,48,"fan","#ffb3b0",null],
[847.429,438,578,48,"fan","#ffa2a8",null],
[847.629,1050,578,92,"mine","#ff849c",null],
[847.674,596,332,80,"peony","#ff2865","#ff2145"],
[847.729,604,578,92,"mine","#ff9da1",null],
[847.729,776,578,92,"mine","#ff8284",null],
[847.744,1124,348,73,"peony","#ff2865","#ff2145"],
[847.774,732,396,62,"peony","#ff2865","#ff2145"],
[847.829,1169,578,92,"mine","#ff8d92",null],
[847.834,132,316,81,"peony","#ff2865","#467fff"],
[847.944,460,308,85,"peony","#ff2865","#467fff"],
[847.974,1228,372,77,"peony","#ff2865","#ff2145"],
[848.034,1276,460,41,"peony","#ff2865","#ff2145"],
[848.104,276,300,91,"peony","#ff2865","#467fff"],
[849.029,914,578,92,"mine","#ff9b90",null],
[849.234,620,348,85,"peony","#ff2865","#ff2145"],
[849.334,756,404,60,"peony","#ff2865","#ff2145"],
[849.404,140,348,83,"peony","#ff2865","#ff2145"],
[849.429,604,578,92,"mine","#ff9d8e",null],
[849.429,776,578,92,"mine","#ff2056",null],
[849.434,460,324,92,"peony","#ff2865","#ff2145"],
[849.434,1236,404,66,"peony","#ff2865","#ff2145"],
[849.534,324,308,93,"peony","#ff2865","#467fff"],
[850.429,235,578,80,"fan","#ff93a2",null],
[850.429,438,578,92,"mine","#ffacb1",null],
[850.504,596,460,53,"peony","#ff2865","#ff2145"],
[850.504,1036,476,51,"peony","#ff2865","#ff2145"],
[850.529,32,578,48,"fan","#ffb391",null],
[850.729,914,578,92,"mine","#ffa9a9",null],
[850.729,1050,578,92,"mine","#ff788a",null],
[850.744,452,308,95,"peony","#ff2865","#467fff"],
[850.744,740,324,79,"peony","#ff2865","#ff2145"],
[850.744,1132,364,74,"peony","#ff2865","#ff2145"],
[850.829,1169,578,92,"mine","#ff8e93",null],
[850.834,84,268,94,"peony","#ff2865","#467fff"],
[850.834,260,308,85,"peony","#ff2865","#467fff"],
[850.844,1260,364,82,"peony","#ff2865","#ff2145"],
[851.004,52,436,60,"peony","#ff2865","#ff2145"],
[851.004,1276,460,47,"peony","#ff2865","#ff2145"],
[851.104,876,332,82,"peony","#ff2865","#ff2145"],
[851.129,604,578,92,"mine","#ffa3a2",null],
[851.129,776,578,104,"fan","#ff918f",null],
[851.334,620,332,78,"peony","#ff2865","#ff2145"],
[852.334,772,316,81,"peony","#ff2865","#467fff"],
[852.404,124,284,98,"peony","#ff2865","#467fff"],
[852.429,914,578,92,"mine","#ff9081",null],
[852.434,1276,388,67,"peony","#ff2865","#ff2145"],
[852.734,644,332,80,"peony","#ff2865","#ff2145"],
[852.829,776,578,64,"fan","#ff4564",null],
[853.329,604,578,64,"fan","#ff9596",null],
[853.429,32,578,48,"fan","#ffa98c",null],
[853.429,235,578,48,"fan","#ffada7",null],
[853.429,438,578,48,"fan","#ffa2a8",null],
[853.644,468,380,71,"peony","#ff2865","#ff2145"],
[853.729,1050,578,92,"mine","#ff3153",null],
[853.744,860,388,84,"peony","#ff2865","#ff2145"],
[853.744,1140,396,59,"peony","#ff2865","#ff2145"],
[853.804,1004,340,77,"peony","#ff2865","#ff2145"],
[853.829,1169,578,92,"mine","#ff4d60",null],
[853.904,756,372,74,"peony","#ff2865","#ff2145"],
[853.934,612,308,91,"peony","#ff2865","#467fff"],
[854.034,108,324,79,"peony","#ff2865","#ff2145"],
[854.129,914,578,92,"mine","#ff9293",null],
[854.174,260,292,88,"peony","#ff2865","#467fff"],
[854.529,776,578,92,"mine","#ff9188",null],
[855.029,604,578,64,"fan","#ff9288",null],
[855.334,620,292,88,"peony","#ff2865","#467fff"],
[855.604,108,348,75,"peony","#ff2865","#ff2145"],
[855.634,300,284,94,"peony","#ff2865","#467fff"],
[855.634,748,364,68,"peony","#ff2865","#ff2145"],
[855.829,914,578,92,"mine","#ff4f70",null],
[856.229,776,578,72,"fan","#ffaa94",null],
[856.329,604,578,72,"fan","#ffcbb9",null],
[856.404,916,412,57,"peony","#ff2865","#ff2145"],
[856.429,32,578,48,"fan","#ffc097",null],
[856.429,235,578,48,"fan","#ff9197",null],
[856.429,438,578,48,"fan","#ffc6bc",null],
[856.504,1060,380,71,"peony","#ff2865","#ff2145"],
[856.504,1180,412,69,"peony","#ff2865","#ff2145"],
[856.534,628,364,72,"peony","#ff2865","#ff2145"],
[856.544,484,332,78,"peony","#ff2865","#ff2145"],
[856.729,1050,578,48,"fan","#ffbba7",null],
[856.744,292,396,62,"peony","#ff2865","#ff2145"],
[856.929,1169,578,48,"fan","#ffbb9e",null],
[857.274,788,396,59,"peony","#ff2865","#ff2145"],
[857.529,914,578,56,"fan","#ffcbbb",null],
[857.804,612,404,70,"peony","#ff2865","#ff2145"],
[857.929,776,578,64,"fan","#ffb48e",null],
[858.029,604,578,56,"fan","#ffc2a8",null],
[859.244,332,340,74,"peony","#ff2865","#ff2145"],
[859.244,500,380,69,"peony","#ff2865","#ff2145"],
[859.244,780,364,72,"peony","#ff2865","#ff2145"],
[859.329,438,578,72,"fan","#ffcbc1",null],
[859.329,914,578,92,"mine","#ffc4b8",null],
[859.344,604,356,82,"peony","#ff2865","#ff2145"],
[859.429,32,578,48,"fan","#ffc899",null],
[859.429,235,578,48,"fan","#ffa9a8",null],
[859.474,1036,372,68,"peony","#ff2865","#ff2145"],
[859.544,932,380,64,"peony","#ff2865","#ff2145"],
[859.544,1140,388,72,"peony","#ff2865","#ff2145"],
[859.629,776,578,72,"fan","#ffbda5",null],
[859.644,132,340,74,"peony","#ff2865","#ff2145"],
[859.729,604,578,56,"fan","#ffd1bd",null],
[859.729,1050,578,48,"fan","#ffc8b5",null],
[859.829,1169,578,80,"fan","#ffc8ac",null],
[860.604,908,388,48,"chrys","#ff8f8f","#ffbb79"],
[860.774,620,412,44,"chrys","#ff715b","#ffbb79"],
[860.934,492,404,45,"chrys","#ffaba2","#ffbb79"],
[861.029,438,578,48,"fan","#ffcbb9",null],
[861.029,914,578,56,"fan","#ffc0aa",null],
[861.329,776,578,64,"fan","#ffb28b",null],
[862.304,108,324,71,"chrys","#ffaea7","#ffbb79"],
[862.344,316,380,56,"chrys","#ffdef5","#ffbb79"],
[862.344,780,364,70,"chrys","#ff888e","#ffbb79"],
[862.344,1028,404,45,"chrys","#ff948e","#ffbb79"],
[862.344,1180,388,63,"chrys","#ff9994","#ffbb79"],
[862.344,1276,436,35,"chrys","#ff958d","#ffbb79"],
[862.444,620,348,75,"chrys","#ff8d92","#ffbb79"],
[862.574,932,396,49,"chrys","#ff8b98","#ffbb79"],
[862.644,492,364,59,"chrys","#ff8789","#ffbb79"],
[865.144,900,388,48,"chrys","#ff8475","#ffbb79"],
[865.344,476,364,57,"chrys","#ff797a","#ffbb79"],
[865.344,628,372,53,"chrys","#ff777d","#ffbb79"],
[865.444,100,340,76,"chrys","#ffa890","#ffbb79"],
[865.444,764,380,58,"chrys","#ff8e98","#ffbb79"],
[865.444,1044,404,45,"chrys","#ffb4c3","#ffbb79"],
[865.644,300,364,59,"chrys","#ff8f93","#ffbb79"],
[865.744,1156,412,44,"chrys","#ff989d","#ffbb79"],
[866.234,932,412,42,"chrys","#ffbec9","#ffbb79"],
[868.329,776,578,92,"mine","#ffd5a0",null],
[868.429,604,578,92,"mine","#ffd6a2",null],
[868.434,116,372,58,"chrys","#ffce8e","#ffbb79"],
[868.434,484,380,54,"chrys","#ffba88","#ffbb79"],
[868.434,916,404,51,"chrys","#ffbc82","#ffbb79"],
[868.434,1044,396,47,"chrys","#ffc488","#ffbb79"],
[868.434,1156,428,43,"chrys","#ffa555","#ffbb79"],
[868.504,620,396,51,"chrys","#ffb782","#ffbb79"],
[868.529,914,578,92,"mine","#ffd49c",null],
[868.544,772,380,52,"chrys","#ffbc8d","#ffbb79"],
[868.544,1276,428,47,"chrys","#ffa558","#ffbb79"],
[868.734,292,388,50,"chrys","#ffcca5","#ffbb79"],
[868.829,438,578,88,"fan","#ffd099",null],
[868.829,1050,578,92,"mine","#ffc577",null],
[869.329,235,578,80,"fan","#ffc382",null],
[869.329,1169,578,92,"mine","#ffb465",null],
[869.829,32,578,88,"fan","#ffbc71",null],
[870.334,300,380,54,"chrys","#ffc197","#ffbb79"],
[870.334,908,404,45,"chrys","#ffac74","#ffbb79"],
[870.334,1164,396,51,"chrys","#ff9c53","#ffbb79"],
[870.434,1052,372,53,"chrys","#ffa86b","#ffbb79"],
[870.529,1050,578,92,"mine","#ffba6c",null],
[870.534,484,380,52,"chrys","#ffab78","#ffbb79"],
[870.629,1274,578,92,"mine","#ff9b3c",null],
[870.634,628,404,47,"chrys","#ffad79","#ffbb79"],
[870.634,788,420,44,"chrys","#ffa470","#ffbb79"],
[870.734,92,364,74,"chrys","#ffb578","#ffbb79"],
[870.929,776,578,92,"mine","#ffbe7e",null],
[871.029,914,578,92,"mine","#ffc582",null],
[871.129,604,578,72,"fan","#ffc688",null],
[871.229,438,578,72,"fan","#ffc68c",null],
[871.529,235,578,80,"fan","#ffbc7f",null],
[872.229,1050,578,92,"mine","#ffba6b",null],
[872.434,780,364,63,"chrys","#ff2f43","#ffbb79"],
[872.434,1052,396,49,"chrys","#ff6659","#ffbb79"],
[872.444,868,324,75,"chrys","#ff2647","#ffbb79"],
[872.529,1274,578,92,"mine","#ff9131",null],
[872.534,100,340,64,"chrys","#ff9269","#ffbb79"],
[872.534,916,420,46,"chrys","#ff1b33","#ffbb79"],
[872.604,484,372,55,"chrys","#ff685d","#ffbb79"],
[872.629,776,578,92,"mine","#ffb972",null],
[872.729,914,578,92,"mine","#ffb264",null],
[872.744,612,292,79,"chrys","#ff2849","#ffbb79"],
[872.844,1148,332,66,"chrys","#ff2032","#ffbb79"],
[872.904,236,300,99,"chrys","#ff1b52","#ffbb79"],
[874.429,32,578,72,"fan","#ffc6ce",null],
[874.434,620,388,50,"chrys","#ffa590","#ffbb79"],
[874.444,316,380,58,"chrys","#ffa39b","#ffbb79"],
[874.504,84,364,55,"chrys","#ffa685","#ffbb79"],
[874.534,1276,420,40,"chrys","#ff987b","#ffbb79"],
[874.629,235,578,72,"fan","#ffcedb",null],
[874.629,1169,578,92,"mine","#ffccd7",null],
[874.629,1274,578,92,"mine","#ffbdc0",null],
[874.634,484,364,66,"chrys","#ffa593","#ffbb79"],
[874.634,772,412,42,"chrys","#ff9a87","#ffbb79"],
[874.634,1060,388,48,"chrys","#ff9f84","#ffbb79"],
[874.729,1050,578,92,"mine","#ffd5e0",null],
[874.734,908,404,45,"chrys","#ff9c87","#ffbb79"],
[875.029,438,578,96,"fan","#ffdfeb",null],
[875.329,914,578,92,"mine","#ffd4e2",null],
[875.429,604,578,80,"fan","#ffd2e0",null],
[875.729,776,578,92,"mine","#ffd6e4",null],
[876.304,764,404,45,"chrys","#ffa893","#ffbb79"],
[876.344,1172,404,45,"chrys","#ff9f78","#ffbb79"],
[876.344,1276,420,40,"chrys","#ffa083","#ffbb79"],
[876.429,1050,578,92,"mine","#ffdadd",null],
[876.434,108,356,63,"chrys","#ffa882","#ffbb79"],
[876.434,276,356,61,"chrys","#ffb89d","#ffbb79"],
[876.534,900,388,50,"chrys","#ffb79e","#ffbb79"],
[876.634,492,364,68,"chrys","#ffbea3","#ffbb79"],
[876.729,438,578,104,"fan","#ffc1d2",null],
[876.734,620,388,50,"chrys","#ffb7a4","#ffbb79"],
[876.734,1060,412,42,"chrys","#ffb9a3","#ffbb79"],
[877.029,914,578,92,"mine","#ffdce8",null],
[877.129,604,578,104,"fan","#ffd6e1",null],
[877.329,32,578,80,"fan","#ffc5ce",null],
[877.329,235,578,72,"fan","#ffd1dd",null],
[877.329,1169,578,92,"mine","#ffccd3",null],
[877.444,988,316,96,"chrys","#ffcbbd","#ffbb79"],
[878.129,1050,578,92,"mine","#ffe3e6",null],
[878.234,292,396,51,"chrys","#ffc6ac","#ffbb79"],
[878.234,404,372,60,"chrys","#ffc7b2","#ffbb79"],
[878.234,1172,380,52,"chrys","#ffb491","#ffbb79"],
[878.329,1274,578,92,"mine","#ffd4d4",null],
[878.334,636,388,57,"chrys","#ffad94","#ffbb79"],
[878.404,996,324,88,"chrys","#ffc6cc","#ffbb79"],
[878.434,916,436,37,"chrys","#ffc2af","#ffbb79"],
[878.434,1052,412,44,"chrys","#ffc5b5","#ffbb79"],
[878.444,772,412,42,"chrys","#ffa784","#ffbb79"],
[878.474,476,388,53,"chrys","#ffc1ab","#ffbb79"],
[878.634,108,364,70,"chrys","#ffb984","#ffbb79"],
[878.729,914,578,92,"mine","#ffe6e5",null],
[878.734,1276,420,40,"chrys","#ff875d","#ffbb79"],
[880.274,604,396,49,"chrys","#ffe0dc","#ffbb79"],
[880.544,460,372,66,"chrys","#ffe7e0","#ffbb79"],
[880.629,914,578,92,"mine","#ff958f",null],
[880.674,268,380,66,"chrys","#ffeff6","#ffbb79"],
[880.674,1140,372,60,"chrys","#ffe8d8","#ffbb79"],
[880.729,776,578,92,"mine","#ff9599",null],
[880.774,900,404,53,"chrys","#ffe5d8","#ffbb79"],
[880.804,92,324,69,"chrys","#fff0e7","#ffbb79"],
[880.804,1036,404,45,"chrys","#ffeae4","#ffbb79"],
[880.874,764,324,71,"chrys","#ffd8c5","#ffbb79"],
[883.029,604,578,92,"mine","#ceefff",null],
[883.129,914,578,92,"mine","#cefdff",null],
[883.229,776,578,92,"mine","#c0f6ff",null],
[883.274,900,388,48,"chrys","#f9fff8","#ffbb79"],
[883.329,1050,578,92,"mine","#c9fcff",null],
[883.474,468,348,70,"chrys","#f5fffc","#ffbb79"],
[883.574,76,308,72,"chrys","#f3fff5","#ffbb79"],
[883.604,260,340,72,"chrys","#e7fffd","#ffbb79"],
[883.674,1148,420,48,"chrys","#eefff1","#ffbb79"],
[883.804,620,372,60,"chrys","#fff9ef","#ffbb79"],
[883.804,756,356,80,"chrys","#fffef1","#ffbb79"],
[883.974,1004,348,60,"chrys","#fefffb","#ffbb79"],
[884.104,1260,364,59,"chrys","#fbffee","#ffbb79"],
[886.204,452,356,96,"glitter","#ddf7ff","#467fff"],
[886.229,604,578,92,"mine","#c9ecff",null],
[886.429,914,578,92,"mine","#c6ffff",null],
[886.529,776,578,92,"mine","#c2f5ff",null],
[886.529,1169,578,92,"mine","#defff6",null],
[886.644,892,364,100,"glitter","#ddf7ff","#467fff"],
[886.704,268,356,88,"glitter","#ddf7ff","#467fff"],
[886.704,620,412,88,"glitter","#ddf7ff","#467fff"],
[886.744,1004,364,88,"glitter","#ddf7ff","#467fff"],
[886.804,1148,412,88,"glitter","#ddf7ff","#467fff"],
[886.904,732,356,96,"glitter","#ddf7ff","#467fff"],
[887.234,116,308,88,"glitter","#ddf7ff","#467fff"],
[889.129,604,578,92,"mine","#ccf0ff",null],
[889.604,476,332,100,"glitter","#ddf7ff","#467fff"],
[889.644,1276,380,90,"glitter","#ddf7ff","#467fff"],
[889.674,292,308,90,"glitter","#ddf7ff","#467fff"],
[889.774,628,364,98,"glitter","#ddf7ff","#467fff"],
[889.804,892,372,90,"glitter","#ddf7ff","#467fff"],
[889.829,776,578,92,"mine","#d5f4ff",null],
[889.874,1028,412,88,"glitter","#ddf7ff","#467fff"],
[889.974,1140,388,90,"glitter","#ddf7ff","#467fff"],
[890.104,756,364,100,"glitter","#ddf7ff","#467fff"],
[890.134,100,348,88,"glitter","#ddf7ff","#467fff"],
[892.104,396,308,111,"glitter","#ddf7ff","#467fff"],
[892.229,604,578,92,"mine","#ffd8e5",null],
[892.229,776,578,92,"mine","#ffc1d9",null],
[892.374,284,380,105,"glitter","#ddf7ff","#467fff"],
[892.374,476,388,102,"glitter","#ddf7ff","#467fff"],
[892.374,612,388,94,"glitter","#ddf7ff","#467fff"],
[892.404,1044,412,90,"glitter","#ddf7ff","#467fff"],
[892.429,914,578,92,"mine","#ffc0e6",null],
[892.429,1050,578,92,"mine","#ffc5e9",null],
[892.574,108,364,107,"glitter","#ddf7ff","#467fff"],
[892.844,1276,388,88,"glitter","#ddf7ff","#467fff"],
[894.104,292,372,107,"glitter","#ddf7ff","#467fff"],
[894.104,500,380,90,"glitter","#ddf7ff","#467fff"],
[894.104,620,380,92,"glitter","#ddf7ff","#467fff"],
[894.104,772,396,88,"glitter","#ddf7ff","#467fff"],
[894.174,1180,404,111,"glitter","#ddf7ff","#467fff"],
[894.304,1052,412,121,"glitter","#ddf7ff","#467fff"],
[895.344,636,380,96,"glitter","#ddf7ff","#467fff"],
[895.374,92,380,107,"glitter","#ddf7ff","#467fff"],
[895.374,484,396,92,"glitter","#ddf7ff","#467fff"],
[895.374,1164,420,94,"glitter","#ddf7ff","#467fff"],
[895.474,756,396,98,"glitter","#ddf7ff","#467fff"],
[895.474,1276,420,92,"glitter","#ddf7ff","#467fff"],
[895.529,604,578,92,"mine","#ffb2b5",null],
[895.529,776,578,92,"mine","#ff1b76",null],
[895.574,892,388,92,"glitter","#ddf7ff","#467fff"],
[895.644,292,380,100,"glitter","#ddf7ff","#467fff"],
[895.674,1020,420,92,"glitter","#ddf7ff","#467fff"],
[896.729,438,578,72,"fan","#e1cdff",null],
[897.074,508,396,98,"glitter","#ddf7ff","#467fff"],
[897.104,92,380,88,"glitter","#ddf7ff","#467fff"],
[897.104,636,388,88,"glitter","#ddf7ff","#467fff"],
[897.104,1164,428,119,"glitter","#ddf7ff","#467fff"],
[897.204,764,404,111,"glitter","#ddf7ff","#467fff"],
[897.404,300,380,94,"glitter","#ddf7ff","#467fff"],
[897.404,916,396,88,"glitter","#ddf7ff","#467fff"],
[897.404,1044,428,90,"glitter","#ddf7ff","#467fff"],
[898.374,468,396,92,"glitter","#ddf7ff","#467fff"],
[898.474,100,372,107,"glitter","#ddf7ff","#467fff"],
[898.504,276,356,96,"glitter","#ddf7ff","#467fff"],
[898.574,636,404,92,"glitter","#ddf7ff","#467fff"],
[898.574,908,412,88,"glitter","#ddf7ff","#467fff"],
[898.574,1052,404,90,"glitter","#ddf7ff","#467fff"],
[898.574,1276,428,117,"glitter","#ddf7ff","#467fff"],
[898.644,756,372,90,"glitter","#ddf7ff","#467fff"],
[898.674,1164,412,94,"glitter","#ddf7ff","#467fff"],
[898.729,776,578,92,"mine","#ff1ba5",null],
[900.004,484,388,54,"peony","#fcffec","#467fff"],
[900.204,132,372,61,"peony","#ff1bb2","#467fff"],
[900.234,908,428,44,"peony","#ff82b0","#467fff"],
[900.929,776,578,92,"mine","#ff678d",null],
[900.934,1012,324,93,"peony","#fbffd9","#467fff"],
[901.029,438,578,92,"mine","#ffcfc5",null],
[901.029,604,578,92,"mine","#ffa2a6",null],
[901.029,1050,578,92,"mine","#ffbba9",null],
[901.034,308,364,84,"peony","#d192ff","#467fff"],
[901.034,452,300,98,"peony","#c6ffd5","#467fff"],
[901.244,644,396,65,"peony","#e963ff","#467fff"],
[901.374,1276,420,60,"peony","#ff1bc6","#467fff"],
[901.444,764,388,71,"peony","#6778ff","#467fff"],
[901.444,1164,404,63,"peony","#e165ff","#467fff"],
[901.644,100,380,59,"peony","#9798ff","#467fff"],
[902.304,284,436,40,"peony","#ffad99","#467fff"],
[902.304,452,444,47,"peony","#ffcedd","#467fff"],
[902.334,892,444,45,"peony","#ffc5d4","#467fff"],
[902.504,1236,396,56,"peony","#ff9be7","#467fff"],
[902.604,1036,316,101,"peony","#ffc4bd","#467fff"],
[902.634,468,308,92,"peony","#ffc0c8","#467fff"],
[902.974,308,364,67,"peony","#ffaae7","#467fff"],
[903.004,660,396,65,"peony","#ffdae1","#467fff"],
[903.204,1060,404,67,"peony","#ff889b","#467fff"],
[903.404,116,380,76,"peony","#ffa9e5","#467fff"],
[903.929,438,578,92,"mine","#ff8da2",null],
[903.929,776,578,92,"mine","#ff6695",null],
[904.074,308,380,61,"peony","#ff83c6","#467fff"],
[904.144,764,404,48,"peony","#ffa5c7","#467fff"],
[904.174,916,396,65,"peony","#ff7ea4","#467fff"],
[904.244,636,404,57,"peony","#ff79b0","#467fff"],
[904.344,492,388,69,"peony","#ff93be","#467fff"],
[904.344,1172,428,50,"peony","#ff86a6","#467fff"],
[904.374,1068,420,58,"peony","#ff728e","#467fff"],
[904.604,276,284,112,"peony","#ff7bbb","#467fff"],
[904.604,276,476,42,"peony","#ff47b4","#467fff"],
[904.674,100,324,74,"peony","#ff87b7","#467fff"],
[904.734,1260,420,52,"peony","#ff80a8","#467fff"],
[905.904,276,396,56,"peony","#9ca0ff","#467fff"],
[905.934,396,292,95,"peony","#ff9fb9","#467fff"],
[906.204,356,396,61,"peony","#ffa0c4","#467fff"],
[906.204,604,436,51,"peony","#ffbdd3","#467fff"],
[906.929,438,578,92,"mine","#ffced0",null],
[906.944,1140,444,51,"peony","#ff6b9e","#467fff"],
[907.034,1116,372,74,"peony","#ff7ba7","#467fff"],
[907.129,776,578,92,"mine","#ff90ba",null],
[907.144,908,420,54,"peony","#ff83b3","#467fff"],
[907.204,100,372,74,"peony","#ff86cc","#467fff"],
[907.234,1268,396,67,"peony","#ff4581","#467fff"],
[907.374,484,372,74,"peony","#ff5ca2","#467fff"],
[907.429,1050,578,92,"mine","#ff91b8",null],
[907.629,914,578,92,"mine","#ff79b2",null],
[907.734,596,444,39,"peony","#ff6fb9","#467fff"],
[907.804,316,316,99,"peony","#ff60af","#467fff"],
[909.204,1276,420,46,"peony","#ffafb6","#467fff"],
[909.304,580,380,57,"peony","#ffa0b6","#467fff"],
[909.334,268,364,65,"peony","#ff9cb9","#467fff"],
[909.929,776,578,92,"mine","#ffcede",null],
[910.144,892,372,71,"peony","#ff90bf","#467fff"],
[910.234,436,308,90,"peony","#ff559c","#467fff"],
[910.344,1172,428,54,"peony","#ff6896","#467fff"],
[910.374,1052,420,52,"peony","#ff5c97","#467fff"],
[910.534,636,348,68,"peony","#ff2f93","#467fff"],
[910.704,1244,372,76,"peony","#ff1b85","#467fff"],
[910.804,132,308,99,"peony","#ff7aba","#467fff"],
[910.904,772,332,71,"peony","#ff6ab0","#467fff"],
[910.904,1156,348,66,"peony","#ff5897","#467fff"],
[912.234,532,308,84,"peony","#ff9fb8","#467fff"],
[912.234,604,380,72,"peony","#ffc2d1","#467fff"],
[912.434,884,404,48,"peony","#ff84b5","#467fff"],
[913.244,1156,420,50,"peony","#ff749c","#467fff"],
[913.274,772,380,63,"peony","#ff99c3","#467fff"],
[913.334,1276,388,71,"peony","#ff349a","#467fff"],
[913.374,60,308,97,"peony","#ff72be","#467fff"],
[913.374,468,388,73,"peony","#ff57a3","#467fff"],
[913.474,252,332,71,"peony","#ff63b2","#467fff"],
[913.529,914,578,92,"mine","#ff1b6d",null],
[913.544,1004,324,81,"peony","#ff327d","#467fff"],
[913.629,776,578,92,"mine","#ff1b6b",null],
[913.629,1050,578,92,"mine","#ff1b72",null],
[913.634,1108,340,69,"peony","#ff2882","#467fff"],
[913.704,476,276,105,"peony","#ff3698","#467fff"],
[916.344,100,356,87,"willow","#ffbb79",null],
[916.444,460,340,87,"willow","#ffbb79",null],
[916.444,620,340,87,"willow","#ffbb79",null],
[916.444,1268,388,112,"willow","#ffbb79",null],
[916.604,284,364,87,"willow","#ffbb79",null],
[916.644,916,404,89,"willow","#ffbb79",null],
[916.804,772,404,93,"willow","#ffbb79",null],
[916.844,1036,396,87,"willow","#ffbb79",null],
[916.844,1156,428,116,"willow","#ffbb79",null],
[916.874,636,412,112,"willow","#ffbb79",null],
[917.604,940,396,89,"willow","#ffbb79",null],
[919.244,1164,412,89,"willow","#ffbb79",null],
[919.444,100,340,87,"willow","#ffbb79",null],
[919.444,1044,396,87,"willow","#ffbb79",null],
[919.529,776,578,68,"fan","#ff2865",null],
[919.544,300,348,87,"willow","#ffbb79",null],
[919.544,476,356,101,"willow","#ffbb79",null],
[919.544,900,380,91,"willow","#ffbb79",null],
[919.644,1276,396,91,"willow","#ffbb79",null],
[919.704,628,428,95,"willow","#ffbb79",null],
[919.774,788,452,93,"willow","#ffbb79",null],
[920.234,756,364,99,"willow","#ffbb79",null],
[920.404,140,340,87,"willow","#ffbb79",null],
[920.634,260,348,87,"willow","#ffbb79",null],
[920.704,404,364,89,"willow","#ffbb79",null],
[921.229,776,578,68,"fan","#ff2865",null],
[921.874,876,460,110,"willow","#ffbb79",null],
[922.344,300,348,93,"willow","#ffbb79",null],
[922.404,92,364,89,"willow","#ffbb79",null],
[922.444,1036,380,95,"willow","#ffbb79",null],
[922.544,756,460,110,"willow","#ffbb79",null],
[922.544,884,348,87,"willow","#ffbb79",null],
[922.544,1164,372,118,"willow","#ffbb79",null],
[922.674,476,404,93,"willow","#ffbb79",null],
[922.904,644,404,89,"willow","#ffbb79",null],
[925.444,316,364,87,"willow","#ffbb79",null],
[925.544,620,372,89,"willow","#ffbb79",null],
[925.544,940,396,118,"willow","#ffbb79",null],
[925.544,1180,380,87,"willow","#ffbb79",null],
[925.574,772,396,89,"willow","#ffbb79",null],
[925.604,76,356,87,"willow","#ffbb79",null],
[925.644,476,364,87,"willow","#ffbb79",null],
[925.874,1036,436,101,"willow","#ffbb79",null],
[926.029,235,578,68,"fan","#fff1d3",null],
[926.429,1169,578,68,"fan","#fff1d3",null],
[926.529,776,578,68,"fan","#fff1d3",null],
[926.929,604,578,68,"fan","#fff1d3",null],
[926.934,996,356,95,"willow","#ffbb79",null],
[927.029,914,578,68,"fan","#fff1d3",null],
[927.129,438,578,68,"fan","#fff1d3",null],
[927.329,1050,578,68,"fan","#fff1d3",null],
[927.729,235,578,68,"fan","#fff1d3",null],
[928.129,1169,578,68,"fan","#fff1d3",null],
[928.229,776,578,68,"fan","#fff1d3",null],
[928.629,604,578,68,"fan","#fff1d3",null],
[928.729,914,578,68,"fan","#fff1d3",null],
[928.774,340,436,89,"willow","#ffbb79",null],
[928.829,438,578,68,"fan","#fff1d3",null],
[928.874,20,428,89,"willow","#ffbb79",null],
[928.904,212,412,101,"willow","#ffbb79",null],
[929.229,1050,578,68,"fan","#fff1d3",null],
[929.429,235,578,68,"fan","#fff1d3",null],
[929.829,1169,578,68,"fan","#fff1d3",null],
[929.929,776,578,68,"fan","#fff1d3",null],
[930.229,32,578,68,"fan","#fff1d3",null],
[930.234,164,428,101,"willow","#ffbb79",null],
[930.329,604,578,68,"fan","#fff1d3",null],
[930.429,914,578,68,"fan","#fff1d3",null],
[930.434,780,380,87,"willow","#ffbb79",null],
[930.474,484,372,108,"willow","#ffbb79",null],
[930.504,916,396,110,"willow","#ffbb79",null],
[930.529,438,578,68,"fan","#fff1d3",null],
[930.574,300,388,91,"willow","#ffbb79",null],
[930.874,92,364,101,"willow","#ffbb79",null],
[930.929,1050,578,68,"fan","#fff1d3",null],
[930.934,4,420,85,"willow","#ffbb79","#fff1d3"],
[931.129,235,578,68,"fan","#fff1d3",null],
[931.244,628,364,113,"willow","#ffbb79","#fff1d3"],
[931.474,1148,396,96,"willow","#ffbb79","#fff1d3"],
[931.529,1169,578,68,"fan","#fff1d3",null],
[931.544,1276,404,104,"willow","#ffbb79","#fff1d3"],
[931.629,776,578,68,"fan","#fff1d3",null],
[931.634,348,372,110,"willow","#ffbb79","#fff1d3"],
[931.704,268,396,113,"willow","#ffbb79","#fff1d3"],
[932.029,604,578,110,"fan","#ffd0cf",null],
[932.129,914,578,110,"fan","#ffcac3",null],
[932.229,438,578,110,"fan","#ffc8cb",null],
[932.344,1004,396,102,"willow","#ffbb79","#fff1d3"],
[932.404,468,340,106,"willow","#ffbb79",null],
[932.544,156,332,81,"willow","#ffbb79",null],
[932.674,52,388,110,"willow","#ffbb79","#fff1d3"],
[932.729,32,578,110,"fan","#ffd6c1",null],
[932.774,1172,428,104,"willow","#ffbb79","#fff1d3"],
[932.829,235,578,110,"fan","#ffd8ce",null],
[933.229,1169,578,110,"fan","#ffd6cc",null],
[933.329,776,578,110,"fan","#ffcbc1",null],
[933.329,1050,578,110,"fan","#ffd1c7",null],
[933.404,788,428,102,"willow","#ffbb79","#fff1d3"],
[933.474,324,332,90,"willow","#ffbb79",null],
[933.574,84,308,138,"willow","#ffbb79",null],
[933.574,460,340,83,"willow","#ffbb79",null],
[933.574,620,412,96,"willow","#ffbb79","#fff1d3"],
[933.574,1060,396,81,"willow","#ffbb79","#fff1d3"],
[933.604,548,324,100,"willow","#ffbb79",null],
[933.644,180,372,104,"willow","#ffbb79","#fff1d3"],
[933.729,604,578,110,"fan","#ffd0c5",null],
[933.829,914,578,110,"fan","#ffc9bf",null],
[933.929,438,578,110,"fan","#ffd8c9",null],
[934.429,32,578,104,"fan","#ffc8ab",null],
[934.474,948,436,106,"willow","#ffbb79","#fff1d3"],
[934.529,235,578,110,"fan","#ffc7b7",null],
[934.534,1148,332,102,"willow","#ffbb79",null],
[934.544,756,308,136,"willow","#ffbb79",null],
[934.604,364,380,108,"willow","#ffbb79","#fff1d3"],
[934.644,1228,444,104,"willow","#ffbb79","#fff1d3"],
[934.674,268,324,85,"willow","#ffbb79",null],
[934.929,1169,578,110,"fan","#ffcbbb",null],
[935.029,776,578,110,"fan","#ffc3b2",null],
[935.029,1050,578,110,"fan","#ffc3b4",null],
[935.234,108,252,136,"willow","#ffbb79",null],
[935.429,604,578,110,"fan","#ffc7b9",null],
[935.504,1060,356,96,"willow","#ffbb79","#fff1d3"],
[935.529,914,578,110,"fan","#ffb8a3",null],
[935.534,676,364,110,"willow","#ffbb79","#fff1d3"],
[935.574,1244,356,83,"willow","#ffbb79","#fff1d3"],
[935.604,1172,428,90,"willow","#ffbb79","#fff1d3"],
[935.629,438,578,110,"fan","#ffd3c5",null],
[935.704,460,316,104,"willow","#ffbb79",null],
[935.704,772,292,136,"willow","#ffbb79",null],
[935.704,1172,324,113,"willow","#ffbb79",null],
[936.074,268,316,98,"willow","#ffbb79",null],
[936.129,32,578,110,"fan","#ffcbb7",null],
[936.229,235,578,110,"fan","#ffccc0",null],
[936.304,964,420,110,"willow","#ffbb79","#fff1d3"],
[936.629,1169,578,110,"fan","#ffcdba",null],
[936.644,196,364,90,"willow","#ffbb79","#fff1d3"],
[936.729,776,578,110,"fan","#ffd5c9",null],
[936.729,1050,578,110,"fan","#ffc9bb",null],
[937.129,604,578,110,"fan","#ffd4c8",null],
[937.229,914,578,110,"fan","#ffd3ba",null],
[937.329,438,578,110,"fan","#ffc8b1",null],
[937.344,1140,324,96,"willow","#ffbb79",null],
[937.474,1252,388,83,"willow","#ffbb79","#fff1d3"],
[937.544,28,348,98,"willow","#ffbb79",null],
[937.544,124,460,81,"willow","#ffbb79","#fff1d3"],
[937.544,948,364,90,"willow","#ffbb79","#fff1d3"],
[937.574,788,444,96,"willow","#ffbb79","#fff1d3"],
[937.604,532,404,90,"willow","#ffbb79","#fff1d3"],
[937.704,252,284,138,"willow","#ffbb79",null],
[937.744,468,260,147,"willow","#ffbb79",null],
[937.744,1108,428,110,"willow","#ffbb79","#fff1d3"],
[937.774,748,292,149,"willow","#ffbb79",null],
[937.829,32,578,110,"fan","#ffecd6",null],
[937.834,668,412,92,"willow","#ffbb79","#fff1d3"],
[937.904,108,292,134,"willow","#ffbb79",null],
[937.929,235,578,110,"fan","#fff1df",null],
[938.329,1169,578,110,"fan","#ffcdb9",null],
[938.344,164,380,98,"willow","#ffbb79","#fff1d3"],
[938.344,964,444,104,"willow","#ffbb79","#fff1d3"],
[938.429,776,578,110,"fan","#ffd2c4",null],
[938.429,1050,578,110,"fan","#ffcdb5",null],
[938.474,588,316,87,"willow","#ffbb79",null],
[938.504,1196,428,106,"willow","#ffbb79","#fff1d3"],
[938.644,356,388,113,"willow","#ffbb79","#fff1d3"],
[938.829,604,578,110,"fan","#ffd5c2",null],
[938.929,914,578,110,"fan","#ffe6bd",null],
[939.029,438,578,110,"fan","#ffebd1",null],
[939.234,484,292,132,"willow","#ffbb79",null],
[939.434,1044,412,110,"willow","#ffbb79","#fff1d3"],
[939.529,32,578,88,"fan","#fffccd",null],
[939.534,1172,420,108,"willow","#ffbb79","#fff1d3"],
[939.629,235,578,110,"fan","#ffeee6",null],
[940.029,1169,578,110,"fan","#ffd0b3",null],
[940.129,776,578,110,"fan","#ffe5c5",null],
[940.129,1050,578,110,"fan","#ffdab5",null],
[940.134,300,252,130,"willow","#ffbb79",null],
[940.244,1116,292,138,"willow","#ffbb79",null],
[940.474,628,412,102,"willow","#ffbb79","#fff1d3"],
[940.474,764,260,145,"willow","#ffbb79",null],
[940.529,604,578,110,"fan","#ffecd0",null],
[940.544,164,396,102,"willow","#ffbb79","#fff1d3"],
[940.629,914,578,110,"fan","#ffdeb8",null],
[940.644,116,284,140,"willow","#ffbb79",null],
[940.674,1276,372,98,"willow","#ffbb79","#fff1d3"],
[940.729,438,578,110,"fan","#ffead1",null],
[940.774,1084,396,113,"willow","#ffbb79","#fff1d3"],
[940.944,908,300,136,"willow","#ffbb79",null],
[941.229,32,578,110,"fan","#fffbcf",null],
[941.329,235,578,110,"fan","#ffe9de",null],
[941.544,964,412,113,"willow","#ffbb79","#fff1d3"],
[941.574,780,420,110,"willow","#ffbb79","#fff1d3"],
[941.644,1228,460,83,"willow","#ffbb79","#fff1d3"],
[941.704,292,356,113,"willow","#ffbb79","#fff1d3"],
[941.729,1169,578,110,"fan","#ffbfa6",null],
[941.774,116,428,85,"willow","#ffbb79","#fff1d3"],
[941.829,776,578,110,"fan","#ffd3bb",null],
[941.829,1050,578,110,"fan","#ffd6c4",null],
[941.874,308,196,147,"willow","#ffbb79",null],
[941.974,300,452,113,"willow","#ffbb79","#fff1d3"],
[942.229,604,578,110,"fan","#ffd1c1",null],
[942.329,914,578,110,"fan","#ffc4ab",null],
[942.429,438,578,110,"fan","#ffd3c3",null],
[943.234,268,444,96,"willow","#ffbb79","#fff1d3"],
[943.374,172,380,85,"willow","#ffbb79","#fff1d3"],
[943.529,776,578,110,"fan","#ffaf9e",null],
[943.529,1050,578,110,"fan","#ffb9a8",null],
[943.544,76,356,81,"willow","#ffbb79","#fff1d3"],
[943.544,788,452,87,"willow","#ffbb79","#fff1d3"],
[943.744,1164,420,104,"willow","#ffbb79","#fff1d3"],
[943.844,660,420,100,"willow","#ffbb79","#fff1d3"],
[943.874,1276,388,108,"willow","#ffbb79","#fff1d3"],
[944.244,28,428,85,"willow","#ffbb79","#fff1d3"],
[944.544,1068,380,96,"willow","#ffbb79","#fff1d3"],
[944.629,604,578,110,"fan","#ff9977",null],
[944.729,1169,578,110,"fan","#ffc5c6",null],
[944.729,1274,578,110,"fan","#ffa99a",null],
[961.429,32,578,62,"fan","#cd70ff",null],
[961.429,235,578,62,"fan","#cd70ff",null],
[961.429,438,578,62,"fan","#cd70ff",null],
[961.429,604,578,62,"fan","#cd70ff",null],
[961.429,776,578,53,"fan","#cd70ff",null],
[961.529,914,578,53,"fan","#cd70ff",null],
[961.629,1050,578,53,"fan","#cd70ff",null],
[961.629,1169,578,53,"fan","#cd70ff",null],
[963.129,235,578,62,"fan","#cd70ff",null],
[963.129,438,578,62,"fan","#cd70ff",null],
[963.529,776,578,53,"fan","#cd70ff",null],
[963.529,1274,578,53,"fan","#cd70ff",null],
[963.629,1169,578,53,"fan","#cd70ff",null],
[964.029,32,578,62,"fan","#cd70ff",null],
[964.129,1050,578,53,"fan","#cd70ff",null],
[964.429,914,578,53,"fan","#cd70ff",null],
[964.529,604,578,62,"fan","#cd70ff",null],
[964.604,780,404,41,"glitter","#ffbb79","#fff1d3"],
[964.704,100,372,43,"glitter","#ffbb79","#fff1d3"],
[964.704,476,388,43,"glitter","#ffbb79","#fff1d3"],
[964.804,1140,404,41,"glitter","#ffbb79","#fff1d3"],
[964.844,908,404,41,"glitter","#ffbb79","#fff1d3"],
[964.944,300,436,41,"glitter","#ffbb79","#fff1d3"],
[964.944,1036,412,41,"glitter","#ffbb79","#fff1d3"],
[965.204,620,396,41,"chrys","#ffbb79","#fff1d3"],
[965.704,796,404,47,"chrys","#ffbb79","#fff1d3"],
[965.804,108,364,54,"chrys","#ffbb79","#fff1d3"],
[965.929,235,578,62,"fan","#cd70ff",null],
[965.929,438,578,62,"fan","#cd70ff",null],
[965.974,484,388,54,"glitter","#ffbb79","#fff1d3"],
[966.229,604,578,62,"fan","#cd70ff",null],
[966.229,776,578,53,"fan","#cd70ff",null],
[966.274,916,404,56,"glitter","#ffbb79","#fff1d3"],
[966.329,32,578,62,"fan","#cd70ff",null],
[966.374,308,420,56,"glitter","#ffbb79","#fff1d3"],
[966.374,1044,412,41,"glitter","#ffbb79","#fff1d3"],
[966.474,628,404,54,"chrys","#ffbb79","#fff1d3"],
[966.729,1169,578,53,"fan","#cd70ff",null],
[966.829,914,578,53,"fan","#cd70ff",null],
[967.029,1050,578,53,"fan","#cd70ff",null],
[967.404,1060,412,47,"glitter","#ffbb79","#fff1d3"],
[967.444,116,372,41,"chrys","#ffbb79","#fff1d3"],
[967.504,932,412,41,"glitter","#ffbb79","#fff1d3"],
[967.504,1148,420,45,"glitter","#ffbb79","#fff1d3"],
[967.574,300,380,41,"glitter","#ffbb79","#fff1d3"],
[967.604,476,412,41,"glitter","#ffbb79","#fff1d3"],
[967.629,438,578,62,"fan","#cd70ff",null],
[967.674,780,412,45,"glitter","#ffbb79","#fff1d3"],
[968.329,604,578,62,"fan","#cd70ff",null],
[968.529,235,578,62,"fan","#cd70ff",null],
[968.529,776,578,53,"fan","#cd70ff",null],
[968.604,1076,412,43,"chrys","#ffbb79","#fff1d3"],
[968.734,788,412,50,"chrys","#ffbb79","#fff1d3"],
[968.774,1148,420,43,"chrys","#ffbb79","#fff1d3"],
[968.829,1169,578,53,"fan","#cd70ff",null],
[968.874,140,372,43,"chrys","#ffbb79","#fff1d3"],
[968.874,324,380,41,"chrys","#ffbb79","#fff1d3"],
[968.904,644,388,47,"glitter","#ffbb79","#fff1d3"],
[969.029,32,578,62,"fan","#cd70ff",null],
[969.229,914,578,53,"fan","#cd70ff",null],
[969.329,438,578,62,"fan","#cd70ff",null],
[969.429,1050,578,53,"fan","#cd70ff",null],
[970.274,108,380,41,"chrys","#ffbb79","#fff1d3"],
[970.304,916,396,50,"chrys","#ffbb79","#fff1d3"],
[970.374,1276,404,41,"chrys","#ffbb79","#fff1d3"],
[970.404,476,380,41,"glitter","#ffbb79","#fff1d3"],
[970.474,300,380,41,"glitter","#ffbb79","#fff1d3"],
[970.474,788,380,43,"glitter","#ffbb79","#fff1d3"],
[970.504,628,388,47,"glitter","#ffbb79","#fff1d3"],
[970.504,1052,436,41,"glitter","#ffbb79","#fff1d3"],
[970.504,1164,412,43,"glitter","#ffbb79","#fff1d3"],
[970.929,914,578,53,"fan","#cd70ff",null],
[971.129,32,578,62,"fan","#cd70ff",null],
[971.329,776,578,53,"fan","#cd70ff",null],
[971.404,1276,404,54,"chrys","#ffbb79","#fff1d3"],
[971.529,604,578,62,"fan","#cd70ff",null],
[971.529,1050,578,53,"fan","#cd70ff",null],
[971.574,140,372,41,"chrys","#ffbb79","#fff1d3"],
[971.574,932,396,47,"chrys","#ffbb79","#fff1d3"],
[971.604,1172,412,54,"chrys","#ffbb79","#fff1d3"],
[971.629,235,578,62,"fan","#cd70ff",null],
[971.629,1169,578,53,"fan","#cd70ff",null],
[971.674,492,388,47,"chrys","#ffbb79","#fff1d3"],
[971.774,644,380,56,"chrys","#ffbb79","#fff1d3"],
[971.774,796,388,43,"chrys","#ffbb79","#fff1d3"],
[971.804,324,372,56,"chrys","#ffbb79","#fff1d3"],
[971.874,1052,444,54,"chrys","#ffbb79","#fff1d3"],
[973.029,776,578,53,"fan","#cd70ff",null],
[973.229,1050,578,53,"fan","#cd70ff",null],
[973.244,492,396,41,"chrys","#ffbb79","#fff1d3"],
[973.334,1156,420,47,"glitter","#ffbb79","#fff1d3"],
[973.404,284,388,41,"glitter","#ffbb79","#fff1d3"],
[973.429,914,578,53,"fan","#cd70ff",null],
[973.474,100,364,43,"glitter","#ffbb79","#fff1d3"],
[973.474,900,380,41,"glitter","#ffbb79","#fff1d3"],
[973.504,780,412,43,"glitter","#ffbb79","#fff1d3"],
[973.574,636,380,41,"glitter","#ffbb79","#fff1d3"],
[973.729,604,578,62,"fan","#cd70ff",null],
[973.774,1052,396,47,"glitter","#ffbb79","#fff1d3"],
[973.829,32,578,62,"fan","#cd70ff",null],
[974.504,908,372,52,"chrys","#ffbb79","#fff1d3"],
[974.504,1156,412,43,"chrys","#ffbb79","#fff1d3"],
[974.529,235,578,62,"fan","#cd70ff",null],
[974.604,508,396,56,"chrys","#ffbb79","#fff1d3"],
[974.704,116,356,54,"chrys","#ffbb79","#fff1d3"],
[974.704,308,388,41,"chrys","#ffbb79","#fff1d3"],
[974.729,776,578,53,"fan","#cd70ff",null],
[974.774,796,412,54,"chrys","#ffbb79","#fff1d3"],
[974.804,652,380,56,"chrys","#ffbb79","#fff1d3"],
[974.829,1169,578,53,"fan","#cd70ff",null],
[975.004,1060,388,41,"glitter","#ffbb79","#fff1d3"],
[975.229,914,578,53,"fan","#cd70ff",null],
[975.929,32,578,62,"fan","#cd70ff",null],
[976.129,1050,578,53,"fan","#cd70ff",null],
[976.244,292,388,41,"chrys","#ffbb79","#fff1d3"],
[976.244,908,404,41,"chrys","#ffbb79","#fff1d3"],
[976.274,116,372,41,"chrys","#ffbb79","#fff1d3"],
[976.404,788,404,41,"glitter","#ffbb79","#fff1d3"],
[976.429,776,578,53,"fan","#cd70ff",null],
[976.434,1156,412,47,"glitter","#ffbb79","#fff1d3"],
[976.504,468,388,41,"glitter","#ffbb79","#fff1d3"],
[976.504,628,388,47,"glitter","#ffbb79","#fff1d3"],
[976.674,1036,380,56,"glitter","#ffbb79","#fff1d3"],
[977.029,235,578,62,"fan","#cd70ff",null],
[977.129,604,578,62,"fan","#cd70ff",null],
[977.229,1169,578,53,"fan","#cd70ff",null],
[977.429,914,578,53,"fan","#cd70ff",null],
[977.574,124,372,45,"chrys","#ffbb79","#fff1d3"],
[977.604,916,404,56,"chrys","#ffbb79","#fff1d3"],
[977.674,316,388,56,"chrys","#ffbb79","#fff1d3"],
[977.674,804,412,56,"chrys","#ffbb79","#fff1d3"],
[977.804,476,388,41,"chrys","#ffbb79","#fff1d3"],
[977.804,644,396,54,"chrys","#ffbb79","#fff1d3"],
[977.874,1036,380,50,"chrys","#ffbb79","#fff1d3"],
[978.129,1050,578,53,"fan","#cd70ff",null],
[979.229,604,578,62,"fan","#cd70ff",null],
[979.329,235,578,62,"fan","#cd70ff",null],
[979.344,1156,420,52,"chrys","#ffbb79","#fff1d3"],
[979.374,108,380,43,"chrys","#ffbb79","#fff1d3"],
[979.404,476,396,41,"glitter","#ffbb79","#fff1d3"],
[979.504,636,388,43,"glitter","#ffbb79","#fff1d3"],
[979.544,908,420,43,"glitter","#ffbb79","#fff1d3"],
[979.674,780,420,41,"glitter","#ffbb79","#fff1d3"],
[979.704,308,388,41,"glitter","#ffbb79","#fff1d3"],
[979.729,32,578,62,"fan","#cd70ff",null],
[979.829,914,578,53,"fan","#cd70ff",null],
[979.874,1036,412,41,"glitter","#ffbb79","#fff1d3"],
[980.229,1169,578,53,"fan","#cd70ff",null],
[980.674,132,388,52,"chrys","#ffbb79","#fff1d3"],
[980.674,1156,420,47,"chrys","#ffbb79","#fff1d3"],
[980.704,492,396,56,"chrys","#ffbb79","#fff1d3"],
[980.774,652,380,50,"chrys","#ffbb79","#fff1d3"],
[980.774,1276,428,47,"chrys","#ffbb79","#fff1d3"],
[980.904,916,420,45,"glitter","#ffbb79","#fff1d3"],
[980.929,1050,578,53,"fan","#cd70ff",null],
[980.974,332,380,54,"glitter","#ffbb79","#fff1d3"],
[981.004,788,412,43,"glitter","#ffbb79","#fff1d3"],
[981.174,1028,404,43,"glitter","#ffbb79","#fff1d3"],
[982.344,756,420,41,"chrys","#ffbb79","#fff1d3"],
[982.444,652,396,41,"chrys","#ffbb79","#fff1d3"],
[982.504,500,372,41,"glitter","#ffbb79","#fff1d3"],
[982.529,235,578,62,"fan","#cd70ff",null],
[982.644,1148,428,41,"glitter","#ffbb79","#fff1d3"],
[982.729,604,578,62,"fan","#cd70ff",null],
[982.874,1276,436,47,"glitter","#ffbb79","#fff1d3"],
[982.904,940,388,41,"ring","#ffbb79","#ff2865"],
[983.004,324,412,41,"ring","#ffbb79","#ff2865"],
[983.004,1060,388,41,"ring","#ffbb79","#ff2865"],
[983.229,1050,578,48,"fan","#cd70ff",null],
[983.634,660,396,49,"ring","#ffbb79","#ff2865"],
[983.904,108,364,49,"ring","#ffbb79","#ff2865"],
[983.904,1156,436,41,"ring","#ffbb79","#ff2865"],
[984.429,604,578,56,"fan","#cd70ff",null],
[985.344,1052,412,41,"ring","#ffbb79","#ff2865"],
[985.444,1156,428,43,"ring","#ffbb79","#ff2865"],
[985.734,476,380,55,"willow","#ffbb79","#ff2865"],
[985.804,332,404,41,"ring","#ffbb79","#ff2865"],
[985.804,644,404,41,"ring","#ffbb79","#ff2865"],
[985.904,132,380,41,"ring","#ffbb79","#ff2865"],
[985.904,772,412,45,"ring","#ffbb79","#ff2865"],
[985.904,1276,444,41,"ring","#ffbb79","#ff2865"],
[986.004,940,420,43,"ring","#ffbb79","#ff2865"],
[986.604,1060,404,43,"ring","#ffbb79","#ff2865"],
[986.704,1164,428,41,"ring","#ffbb79","#ff2865"],
[988.444,124,404,41,"ring","#ffbb79","#ff2865"],
[988.444,1036,412,41,"ring","#ffbb79","#ff2865"],
[988.544,916,428,41,"ring","#ffbb79","#ff2865"],
[988.804,612,404,41,"ring","#ffbb79","#ff2865"],
[989.004,460,396,57,"willow","#ffbb79","#ff2865"],
[989.004,804,428,41,"ring","#ffbb79","#ff2865"],
[989.004,1172,428,45,"ring","#ffbb79","#ff2865"],
[989.004,1260,412,41,"ring","#ffbb79","#ff2865"],
[989.104,340,388,41,"ring","#ffbb79","#ff2865"],
[989.704,124,412,51,"ring","#ffbb79","#ff2865"],
[989.804,924,428,41,"ring","#ffbb79","#ff2865"],
[991.634,476,396,55,"willow","#ffbb79","#ff2865"],
[991.804,804,404,41,"ring","#ffbb79","#ff2865"],
[991.904,308,396,47,"ring","#ffbb79","#ff2865"],
[991.904,652,404,41,"ring","#ffbb79","#ff2865"],
[991.904,924,436,41,"ring","#ffbb79","#ff2865"],
[991.904,1124,412,41,"ring","#ffbb79","#ff2865"],
[991.904,1276,420,43,"ring","#ffbb79","#ff2865"],
[992.004,116,412,47,"ring","#ffbb79","#ff2865"],
[992.004,1020,420,41,"ring","#ffbb79","#ff2865"],
[993.644,1052,420,45,"ring","#ffbb79","#ff2865"],
[993.734,468,412,55,"willow","#ffbb79","#ff2865"],
[993.804,620,380,47,"ring","#ffbb79","#ff2865"],
[993.904,92,380,45,"ring","#ffbb79","#ff2865"],
[993.904,340,380,41,"ring","#ffbb79","#ff2865"],
[993.904,756,412,47,"ring","#ffbb79","#ff2865"],
[993.904,1132,412,43,"ring","#ffbb79","#ff2865"],
[994.004,932,420,47,"ring","#ffbb79","#ff2865"],
[994.904,1060,428,41,"ring","#ffbb79","#ff2865"],
[995.704,332,388,43,"ring","#ffbb79","#ff2865"],
[995.734,460,372,55,"willow","#ffbb79","#ff2865"],
[995.904,644,412,41,"ring","#ffbb79","#ff2865"],
[996.004,116,396,41,"ring","#ffbb79","#ff2865"],
[996.004,804,396,41,"ring","#ffbb79","#ff2865"],
[996.004,1140,420,41,"ring","#ffbb79","#ff2865"],
[996.104,876,436,49,"ring","#ffbb79","#ff2865"],
[996.529,604,578,68,"fan","#ffd3b8",null],
[996.629,32,578,68,"fan","#ffc17d",null],
[996.629,438,578,68,"fan","#ffc5c0",null],
[996.629,776,578,59,"fan","#ffbfab",null],
[996.729,914,578,59,"fan","#ffbeba",null],
[996.729,1050,578,59,"fan","#ffb8a6",null],
[996.804,1052,420,62,"willow","#fff1d3","#cd70ff"],
[996.904,452,412,68,"willow","#fff1d3","#cd70ff"],
[996.904,1276,420,62,"willow","#fff1d3","#cd70ff"],
[996.929,235,578,68,"fan","#ffcbb6",null],
[996.929,1169,578,59,"fan","#ffba9b",null],
[997.634,900,428,62,"willow","#fff1d3","#cd70ff"],
[997.704,132,380,62,"willow","#fff1d3","#cd70ff"],
[997.704,620,412,62,"willow","#fff1d3","#cd70ff"],
[997.734,308,420,62,"willow","#fff1d3","#cd70ff"],
[997.734,1156,388,78,"willow","#fff1d3","#cd70ff"],
[997.874,772,420,68,"willow","#fff1d3","#cd70ff"],
[997.904,1060,396,62,"willow","#fff1d3","#cd70ff"],
[998.229,604,578,68,"fan","#ffc8ac",null],
[998.329,32,578,68,"fan","#ffb976",null],
[998.329,438,578,68,"fan","#ffc1b0",null],
[998.329,776,578,59,"fan","#ffbaa5",null],
[998.429,914,578,59,"fan","#ffbcaf",null],
[998.429,1050,578,59,"fan","#ffbca8",null],
[998.629,235,578,68,"fan","#ffccb4",null],
[998.629,1169,578,59,"fan","#ffbb9e",null],
[998.804,604,396,74,"willow","#fff1d3","#cd70ff"],
[998.834,788,388,62,"willow","#fff1d3","#cd70ff"],
[998.834,908,396,62,"willow","#fff1d3","#cd70ff"],
[998.904,524,372,83,"willow","#fff1d3","#cd70ff"],
[999.604,332,380,62,"willow","#fff1d3","#cd70ff"],
[999.634,1260,420,62,"willow","#fff1d3","#cd70ff"],
[999.904,1044,428,62,"willow","#fff1d3","#cd70ff"],
[999.929,604,578,68,"fan","#ffc4a9",null],
[999.934,468,396,64,"willow","#fff1d3","#cd70ff"],
[1000.029,32,578,68,"fan","#ffb66e",null],
[1000.029,438,578,68,"fan","#ffbfaf",null],
[1000.029,776,578,59,"fan","#ffb09e",null],
[1000.129,914,578,59,"fan","#ffb0b8",null],
[1000.129,1050,578,59,"fan","#ffb0a7",null],
[1000.329,235,578,68,"fan","#ffccb5",null],
[1000.329,1169,578,59,"fan","#ffaeae",null],
[1000.634,276,396,64,"willow","#fff1d3","#cd70ff"],
[1000.634,364,380,62,"willow","#fff1d3","#cd70ff"],
[1000.634,932,444,64,"willow","#fff1d3","#cd70ff"],
[1000.834,1156,436,62,"willow","#fff1d3","#cd70ff"],
[1000.834,1276,444,68,"willow","#fff1d3","#cd70ff"],
[1001.304,436,444,68,"willow","#fff1d3","#cd70ff"]
];


;

// opening.js
"use strict";
// Opening movement, through the first intermission. Positions are in the virtual camera.
function adjustOpening(list,cue){
 const mark=(e,s)=>Object.assign(e,s,{fixed:true});
 const add=(t,x,y,r,k,c,d,s)=>cue(t,x,y,r,k,c,d,{fixed:true,embedded:true,...s});
 const discard=fn=>{for(let i=list.length-1;i>=0;i--)if(fn(list[i]))list.splice(i,1)};
 const white='#eaffff',red='#ff1243',amber='#ffba76',aqua='#8edfff';
 discard(e=>e.t<10||e.t>135&&e.t<135.4&&e.x===372||(!e.ground&&e.t>=83&&e.t<87.21)||(!e.ground&&e.t>95.9&&e.t<104.75)
    ||e.t>154.7&&e.t<164.6&&!e.ground||e.t>290.1&&e.t<292.18);
 add(5.265,746,246,116,'chrys','#f5d6bd','#65ffc7',{flight:3.235,embedded:false,pad:740,lift:0,duration:7.7,opening:'solo'});
 const pi=[85,280,451,621,778,910,1044,1169,1272];
 for(const e of list){
  const {t,x,y,r,kind:k,ground:g}=e;
  if(t>292.17||t<10)continue;
  if(t<76&&!g){
   if(k==='cloud'||k==='glitter'&&r<50||t>73&&k==='palm'){
    let bright=k==='glitter'||e.power===.96;
    if(t<34&&x>718&&x<885||t<34&&y<290){mark(e,{opening:'dots',power:.056,lift:0});continue}
    mark(e,{opening:'sprig',lift:.005,color:bright?'#def6ff':(t<54?'#ffc68a':['#ffc391','#9ee6ff','#ffa1b4'][x%3]),power:bright?.87:.92})
   }else if(t>61)mark(e,{color:white,inner:null,opening:'foil',life:t<70?3.05:4.15,r:r*(t<70?1.09:1.28),power:1.05})
  }
  if(t>=82&&t<84&&g)mark(e,{kind:'silver',r:116,opening:'column',color:'#f9beff'});
  if(t>=84&&t<91.5&&g)mark(e,{t:t<87?t-.11:t-.45,r:54,power:1.79,color:'#fff6ef',opening:'lowFan'});
  if(k==='salix'){
   const i=[141,474,740,998,1215].indexOf(x);
   mark(e,{opening:'salix',t:[87.3,87.433,87.533,87.467,87.7][i],r:[170,145,128,134,119][i],
     bend:[14,21,9,6,7][i],life:[9.35,10.61,11.99,7.88,10.80][i],color:'#ffebe8',inner:i===3?'#ff1746':'#b9f4ff',lift:.26})
  }
  if(t>92&&t<95.8&&!g)mark(e,{opening:'crackle',power:.48,t:t-.28,y:y+(x%21)-8,r:r*1.14});
  if(t>=104.75&&t<115.5&&!g&&r<100)mark(e,{opening:'spokes',color:red,inner:'#ffe4b9',power:1.07,r:r*.98,life:2.55});
  if(t>=115.5&&t<117&&!g)mark(e,{kind:'chrys',color:'#ffddac',inner:x%3?'#fff5cd':'#acf4ff',power:.91});
  if(t>122.93&&t<133.4&&!g)mark(e,{opening:'spokes',color:'#52cfff',inner:'#ffd2a5',r:Math.round(77-.021*x),power:1.4,life:2.95});
  if(t>133.4&&t<140.6&&!g)mark(e,{opening:'shift',color:'#ff005b',inner:'#5686ff',life:5.54,r:r*1.04,power:t<137?1.64:1.5});
  if(e.family&&e.family.startsWith('tree')){
   if(g)mark(e,{t:t-.37,opening:'trunk',color:'#fff8fa'});
   else if(k==='tree')mark(e,{t:t-.49,x:x+(x<400?38:x<950?0:-7),r:x>540&&x<980?164:117,opening:'canopy',power:1.07,color:'#40ff86',inner:'#ff2434'});
   else mark(e,{y:y-16,r:94,power:.61})
  }
  if(t>164.6&&t<166.85&&!g)mark(e,{opening:'wheel',color:'#ffdaad',inner:red,life:2.38});
  if(t>168.6&&t<176&&!g&&(k==='double'||y<345))mark(e,{opening:'spokes',color:'#396bff',inner:'#59ff79',r:r*1.09,life:3.34});
  if(t>176&&t<185.4&&!g)mark(e,{y:y>400?340+(x%47):y,r:r*.77,kind:'strobe',color:'#c6fdff',inner:'#ff627d',opening:'pearls',life:2.48,power:1.47});
  if(t>185.4&&t<197.6&&!g)mark(e,{kind:x%7<2?'chrys':'peony',color:x%7<2?'#fff0ef':'#ffaf4e',inner:null,power:1.09});
  if(t>204&&t<222&&!g)mark(e,{color:t>212.1&&t<214||t>219.05?'#ff0062':'#476cff',inner:t>212.1&&t<214||t>219.05?'#fff5ec':'#ffce9d',r:r*1.23,life:4.14,opening:'night'});
  if(t>222&&t<224.5&&!g)mark(e,{opening:'wheel',r:r*.56,color:'#ffd4a4',inner:'#65f6bd',life:2.28});
  if(t>229.8&&t<236.9&&!g&&y<350)mark(e,{r:r*.91,kind:'chrys',inner:null,power:.55,color:'#ff9865',opening:'sparse'});
  if(t>=235&&t<238.5&&g)mark(e,{power:.1,r:r*.52});
  if(t>240&&t<246&&k==='cluster')mark(e,{opening:'crackle',color:'#ff3357',inner:'#a2ffee',power:1.07});
  if(t>250&&t<265&&!g)mark(e,{opening:'wheel',color:'#ffe5c0',inner:t<256?'#48fb96':red,life:t>261?3.81:2.62});
  if(t>288.8&&t<290.1&&!g)mark(e,{life:1.75,power:.76});
  else if(t>277.48&&t<288.8&&!g){
   const warm=(x<545||x>960)!==(t>282.6&&t<284.6);
   mark(e,{color:warm?'#ffb648':'#ff0756',inner:warm?'#ffecd3':'#834eff',life:2.91})
  }
 }
 const lower=randomStream(784);
 for(const [j,x] of pi.entries()){
  for(const time of [62.68,64.63,66.63,68.62,70.5,72.3,74.66]){
   add(time+lower()*.25,x-12,381+j*8,44,'cloud',['#fba6ac','#9bcaff','#f8c17a'][j%3],null,{opening:'curves',power:1.15});
  }
  for(const time of [235.2,236.84,238.7]){
   add(time+lower()*.54,x+29,524+j*2,36,'bouquet',j>4?'#ff8b67':'#e0e5ff',null,{opening:'sprig',power:.78});
  }
  if(j===0||j===3||j===5||j===7){
   add(154.96+.06*j,x,487+j*4,41,'bouquet','#86baff',null,{opening:'sprig',power:1.44});
  }
 }
 for(const x of [236,765,1164]){
  for(let j=0;j<4;j++)add(153.83+.24*j,x+179*lower()-56,408+lower()*49,34,'glitter','#ff2337',null,{opening:'sprig',power:1.06});
 }
 for(let j=0;j<20;j++){
  const x=34+62*j+lower()*63;
  if(x>682&&x<878)continue;
  for(const t of [22.94,29.52])add(t+lower()*.38,x,327+x*.058+lower()*42,30,'glitter','#c6efff',null,{opening:'shortSilver',power:t<29?.65:.76});
 }
 const rnd=randomStream(3249);
 for(const [start,stop] of [[22.94,29.24],[56.28,71.64]]){
  for(let t=start;t<stop;t+=1.38){
   for(let j=0;j<16;j++){
    const x=22+80*j+rnd()*40;
    if(start<30&&x>706&&x<871||t<58&&t>55&&x<616)continue;
    add(t+rnd()*.47,x,319+x*.056+rnd()*38,25,'glitter','#ebfaff',null,{opening:'sprig',power:t<30?1.25:1.18});
    add(t+rnd()*.65,x+27,379+x*.043+rnd()*47,27,'cloud',[amber,'#9bdaff','#ffc399','#e8a9ff'][j%4],null,{opening:'sprig',power:.99})
   }
  }
 }
 for(const [m,t] of [71.46,73.07,74.18,75.16].entries()){
  for(const [j,x] of pi.entries()){
   const gold=m===0&&j%3===0;
   add(t+rnd()*.39,x+32*rnd()-13,274+10*j+73*rnd(),(151-5*j)*(m===3?.79:1),'strobe',gold?'#ffd3b3':white,null,
    {opening:'foil',power:[.58,.65,.79,.89][m],life:7.78-m*1.53+(m>1?.25:0),foilGold:gold,duration:9.2})
  }
 }
 for(const m of [0,1,2])for(const [j,x] of [65,445,741,1026,1247].entries()){
  add(83.99+.98*m+.049*((j*3)%7),x+m*14,391+10*j-m*43+(j%2?-13:3),j%2?34:49-j*1.5,'peony',j%2?red:white,null,{life:2.46,power:.9,opening:'seed'})
 }
 // Paired wheels split a second time along the edge, with independent inclinations.
 for(const [row,t] of [95.79,100.63,103.8].entries()){
  const data=row===0?[[288,258,-.63,.65],[612,277,.52,.56],[877,312,.61,.16],[1144,280,.56,.27]]:
   row===1?[[132,259,.3,.44],[513,220,-1.05,.82],[722,257,.12,.19],[1006,279,-.87,.67],[1230,306,-.38,.68]]:
   [[252,260,.67,.57],[542,244,-.7,.52],[742,332,-.5,.51],[987,332,.26,.38],[1198,300,.56,.48]];
  for(const [j,[x,y,angle,tilt]] of data.entries()){
   add(t+j*.043+(row===1&&j===2?.76:0),x,y,69-j*3,'ring','#ff355d','#ff195f',{opening:'wheel',tilt,angle,life:2.85,divide:row<2,power:1.46,duration:5.72});
  }
 }
 for(const [j,x] of [75,454,748,1033,1267].entries()){
  add(97.73+.095*j,x,379+j*11,31,'glitter','#ffd1b6',null,{opening:'crackle',power:.32});
  add(98.44+.095*j,x+13,305+j*15,21,'glitter','#ffcead',null,{opening:'crackle',power:.32})
 }
 for(const x of [238,766,1169]){
  add(139.97,x,578,158,'comet','#f5faff',null,{power:2.55});
  add(153.18,x+18,395,124,'tree','#63ff92','#ff253d',{power:.67,opening:'canopy',family:'tree6'});
 }
 for(const [j,x] of pi.entries()){
  add(164.06+j*.022,x,343+j*7,17,'glitter','#ff1548',null,{opening:'dots',power:1.33});
  add(154.96+.071*(j%3),piers[j],578,114-j*2,'cross','#c5ccff',null,{power:1.7});
  for(let n=0;n<4;n++)add(155.9+1.79*n+rnd()*.21,x,373+j*5+rnd()*32,56,'strobe','#b9dfff',null,{opening:'sprig',power:.89})
  if(j===0||j===2||j===5||j===7)add(165+rnd()*.25,x,333+j*8,67,'ring','#ffd198',red,{opening:'wheel',life:2.52});
 }
}
function openingParticles(ctx){
 const {e,t,x,y,r,k,settings,rand,pm,C,D,emit,sphere,L,count,spin}=ctx;
 const {wind,gravity,drag}=settings;
 const a=e.opening;
 if(!a)return false;
 const rays=(n,rad,life,tail,col,d,p,up,mode=0,bands=1)=>{
  for(let i=0;i<n;i++){
   const h=spin+TAU*i/n+pm(.038);
   for(let j=0;j<bands;j++){
    const v=rad*(1+pm(.095))/travel(d,life*.83);
    emit(x,y,rand()*.054,life*(1+pm(.106)),v*Math.cos(h)+pm(2),v*Math.sin(h)+up+pm(2),pm(v*.4),d*drag,col,col,tail,.9+pm(.16),p,mode);
   }
  }
 };
 if(a==='solo'){
  // Two visible portions of the rising tracer and a brief violet flare at the fuse.
  for(const [u,v,X,Y,W,H,shade] of [[2.03,3.54,740,406,745,339,'#ffe9d0'],[3.54,t,745,339,x,y,'#b36fff']]){
   const gap=v-u,mu=.14*drag,s=travel(mu,gap),vy=(H-Y-gravity/mu*(gap-s))/s;
   const vx=(W-X-wind*(gap-s))/s;
   emit(X,Y,u-t,gap,vx,vy,0,mu,tint(shade),tint('#ff80ff'),.13,2.1,4.2,1);
   for(let j=0;j<8;j++){
    const b=j*.18,w=travel(mu,b);
    emit(X+w*vx+wind*(b-w)+pm(2),Y+w*vy+gravity/mu*(b-w),u-t+b,.38,pm(3),pm(12),0,.87,WHITE,GOLD,.16,1.46,2.4,1)
   }
  }
  emit(744,266,-.34,.38,5,-45,0,.62,tint('#db6dff'),tint('#f541ff'),.09,2.38,7.8,1);
  sphere({n:65,rad:19,d:2,L:.35,trail:.17,col:tint('#ffbc9b'),p:3.1});
  for(let i=0;i<237;i++){
   const h=spin+i*2.39996,s=.74*drag,v=r*(1+pm(.078))*Math.sqrt(1-pm(1)**2)/travel(.74,4.9);
   emit(x,y,rand()*.067,4.84+pm(1.11),v*Math.cos(h)+14,v*Math.sin(h)-9,pm(25),s,C,dim(C,.3),1.87,.78,1.11,8,.45)
  }
  sphere({n:232,rad:67,d:.76,L:4.01,trail:.12,col:D,tip:tint('#7cffdd'),p:2.37,up:-15,w:1.41,mode:6,gravityFactor:.31});
  for(let i=0;i<196;i++){
   const h=i*2.39996,u=62*Math.sqrt(rand());
   emit(x,y,.7+rand()*.46,5.91+pm(.85),u*Math.sin(h)+12,u*Math.cos(h)-19,pm(38),.86*drag,D,D,.085,1.23,1.96,2,.29)
  }
 }else if(a==='salix'){
  const ruby=x===998;
  const n=Math.round(1.89*r),d=.51;
  for(let i=0;i<n;i++){
   const h=spin+i*2.399963, z=(2*i+1)/n-1,w=Math.sqrt(1-z*z),v=r*(1+pm(.047))/travel(d,5.47),q=d*(1+pm(.056))*drag;
   const life=L*(1+pm(.103)),vx=v*w*Math.cos(h)+e.bend,vy=v*w*Math.sin(h)-6;
   const c=ruby&&i%3===0?D:C;
   emit(x,y,rand()*.04,life,vx,vy,v*z,q,c,mixColor(c,GOLD,.14),3.12+pm(.36),.88+pm(.16),1.87+pm(.54),8,.438);
   if(i%2===0)emit(x,y,rand()*.08,life*.88,vx+pm(1.7),vy+pm(1.7),v*z,q,c,C,1.51,.71,1.14,6,.45);
   // Light beads detach from the descending strands, carrying their parent momentum.
   if(i%3!==0){
    const delay=3.65+rand()*1.97,u=travel(q,delay),persp=1050/(1050-v*z*u);
    const X=x+(vx*u+wind*(delay-u))*persp,Y=y+(vy*u+gravity*.446/q*(delay-u))*persp;
    const loss=Math.exp(-q*delay);
    emit(X,Y,delay,Math.max(1,life-delay-.66),vx*loss+pm(2),vy*loss+gravity*.446/q*(1-loss),0,.87*drag,c,C,1.72,.75,1.32,6,.57)
   }
  }
  sphere({n:Math.round((ruby?1.32:2.08)*r),rad:r*.411,d:.958,L:ruby?5.17:4.34,trail:.13,col:D,w:1.2,p:ruby?2.36:3.46,mode:6,up:-16,gravityFactor:.53,scatter:.103});
  sphere({n:37,rad:22,L:.48,col:ruby?D:tint('#ffc9ad'),p:2.13,d:1.4});
 }else if(a==='shortSilver'){
  sphere({n:43,rad:r,d:1.44,L:t<27?1.44:2.28,trail:.17,col:C,w:1.11,p:2.81,mode:6,up:-10,scatter:.27});
 }else if(a==='lowFan'){
  for(let i=0;i<34;i++){
   const h=(i/33-.5)*1.92+pm(.047),v=(r+pm(7))/travel(1.3,1.19);
   emit(x+pm(6),578,rand()*.51,1.66+pm(.32),v*Math.sin(h),-v*Math.cos(h)-12,0,1.3*drag,C,GOLD,1.08,1.21,.95,4)
  }
 }else if(a==='curves'){
  for(let i=0;i<8;i++){
   const h=pm(1.61),speed=51+pm(17),lag=rand()*.72,offset=pm(56);
   for(let j=0;j<7;j++){
    emit(x+offset+pm(3),y+pm(13),lag+pm(.05),2.29+pm(.39),speed*Math.sin(h)+pm(4),-speed*Math.cos(h)+pm(4),
      pm(6),1.34*drag,C,GOLD,.86,1.06,1.67,5,4.52)
   }
  }
 }else if(a==='sprig'){
  const white=e.color==='#def6ff'||e.color==='#ddf7ff';
  const slant=pm(1.66),N=white?32:27;
  for(let i=0;i<N;i++){
   const h=slant+pm(white?1:.45),v=r*(.44+rand())/travel(1.35,1.18);
   emit(x,y,rand()*.19,(white?2.42:1.92)+pm(.51),Math.sin(h)*v,-Math.cos(h)*v,pm(13),1.35*drag,C,white?ICE:GOLD,white?.22:.78,white?1.08:1.04,white?1.74:2.31,white?6:5,white?1.98:3.78)
  }
 }else if(a==='foil'){
  sphere({n:Math.round((t<71?2.15:1.4)*r),d:.92,L,trail:e.foilGold?1.45:.086,col:C,p:2.35,w:1.14,mode:e.foilGold?5:2,up:-11,gravityFactor:.85,scatter:.073})
 }else if(a==='column'){
  for(let i=-3;i<=3;i++)emit(x+6*i,578,.02*i,2.69,5*i,-142+pm(8),0,.87*drag,C,WHITE,.89,1.73,2.9,4)
 }else if(a==='seed'){
  sphere({n:65,rad:r,d:1.32,L,p:1.93,w:1.16,up:-18});
 }else if(a==='trunk'){
  for(let i=0;i<48;i++){
   const a=pm(.444),speed=(r+pm(32))/travel(.85,1.4);
   emit(x-24*a+pm(7),578,rand()*1.34,1.49+pm(.33),speed*Math.sin(a),-speed*Math.cos(a)-18,0,.85*drag,C,WHITE,.99,1.16,2.16,4)
  }
 }else if(a==='canopy'||a==='crackle'){
  const tree=a==='canopy',wide=t>239,N=tree?19:wide?14:7;
  for(let i=0;i<N;i++){
   const h=i*2.4+spin,F=Math.sqrt(rand()),dx=Math.cos(h)*F*r,dy=Math.sin(h)*F*r*(tree?.51:.8);
   const delay=rand()*(tree?1.54:.49),col=tree?dy>14&&i%5===0?D:C:wide?i%2?D:C:C;
   const X=x+dx,Y=y+dy,rad=tree?32+rand()*22:wide?18:9+rand()*8;
   if(tree)emit(X,Y,delay,.24,0,-12,0,1.3,col,WHITE,.08,4.8,14,0);
   for(let j=0;j<(tree?52:32);j++){
    const h=j*2.3999+spin,v=rad*Math.sqrt(rand())/travel(1.48,1.7);
    emit(X,Y,delay+rand()*.07,tree?1.91+pm(.49):1.57+pm(.37),v*Math.cos(h),v*Math.sin(h)-12,pm(22),1.48*drag,col,tree&&col===C?ICE:col,tree?.41:.18,tree?1.16:.94,tree?2.1:1.74,2)
   }
  }
 }else if(a==='dots'){
  sphere({n:6,rad:r,d:1.85,L:1.04,trail:.18,col:C,w:1.45,p:2.86,mode:2});
 }else if(a==='sparse'){
  rays(65,r,3.34,.91,C,.85,1.29,-7,5)
 }else if(a==='pearls'){
  sphere({n:145,rad:r*.86,d:1.24,L,trail:.12,col:C,w:1.39,p:2.82,mode:6});
  const slope=pm(1.25);
  for(let i=0;i<39;i++){
   const h=i*TAU/39,v=r*2.08;
   emit(x,y,0,2.28,v*(Math.cos(h)*Math.cos(slope)-.58*Math.sin(h)*Math.sin(slope)),v*(Math.cos(h)*Math.sin(slope)+.58*Math.sin(h)*Math.cos(slope))-13,0,1.39*drag,D,D,.19,1.14,2.75,6)
  }
 }else if(a==='wheel'){
  const tilt=e.tilt??(.23+rand()*.72),A=e.angle??spin;
  const d=1.04*drag,n=t>250?19:24+Math.floor(rand()*7);
  for(let i=0;i<n;i++){
   const h=i*TAU/n+pm(.017),v=r*(1+pm(.046))/travel(1.04,2.14);
   const vx=v*(Math.cos(h)*Math.cos(A)-tilt*Math.sin(h)*Math.sin(A));
   const vy=v*(Math.cos(h)*Math.sin(A)+tilt*Math.sin(h)*Math.cos(A))-16;
   for(let j=0;j<3;j++)emit(x,y,rand()*.05,L+pm(.17),vx+pm(2.3),vy+pm(2.4),pm(v*.47),d,e.divide&&j===0?WHITE:C,e.divide?mixColor(C,GOLD,.42):C,t>250?.81:1.43,1.08,t>260?3.7:2.62);
   if(e.divide){
    const delay=L+pm(.28),s=travel(d,delay),factor=.24+rand()*1.06;
    const ax=vx*factor,ay=(vy+16)*factor-16+pm(32)/s;
    const X=x+ax*s+wind*(delay-s),Y=y+ay*s+gravity/d*(delay-s);
    emit(x,y,0,delay,ax,ay,0,d,D,D,.15,.57,.37);
    for(let j=0;j<17;j++){
     const a=j*TAU/17,V=23+pm(6);
     emit(X,Y,delay,1.66+pm(.43),ax*.49+V*Math.cos(a)+pm(7),ay*.56+V*Math.sin(a)-10+pm(6),0,1.44*drag,j%4? tint('#529aff'):tint('#5effd4'),ICE,.07,1.13,2.13,6)
    }
   }
  }
  sphere({n:e.divide?79:57,rad:r*.29,col:D,L:1.68,d:1.54,p:e.divide?3.32:2.21,trail:.11});
 }else if(a==='spokes'){
  const blue=t>122&&t<133.5,green=t>166;
  sphere({n:blue?121:148,d:1.18,L,trail:.096,col:C,w:1.24,p:blue?3.52:3.05,up:-17});
  rays(blue?17:15,r*(blue?.84:.74),L*.73,blue?1.67:.72,green?GOLD:blue?D:C,1.13,blue?2.66:1.98,-13,0,blue?5:3);
  if(!blue&&!green)rays(14,r*.73,L*.67,.83,WHITE,1.14,2.38,-17,0,2);
  if(green)sphere({n:148,rad:r*.54,d:1.24,L:2.42,col:D,p:2.67})
 }else if(a==='shift'){
  sphere({n:Math.round(1.7*r),rad:r,d:1.03,L:3.76,col:C,tip:mixColor(C,D,.2),p:3.84,w:t<137?1.47:1.29,up:-21,mode:0,gravityFactor:.79});
  sphere({n:Math.round(1.01*r),rad:r,d:1.03,L:t>137?5.72:4.89,col:D,tip:t>137?tint('#5dffa8'):D,p:2.07,up:-21,gravityFactor:.79});
 }else if(a==='night'){
  const rosy=e.color==='#ff0062';
  sphere({n:Math.round(1.91*r),rad:r,d:1.31,L,col:rosy?C:tint('#749dff'),tip:tint('#4365ff'),p:rosy?3.69:2.15,w:1.26,up:-23,gravityFactor:.76});
  if(rosy)sphere({n:135,rad:r*.52,L:1.47,col:C,p:4.46,w:1.44,mode:6});
  if(rosy)sphere({n:44,rad:r*.24,L:.66,col:D,p:3.91,w:1.4});
  else if(t>209.5)sphere({n:59,rad:r*.56,L:2.39,col:D,p:2.07,mode:6});
 }else return false;
 return true
}



;

// middle.js
"use strict";
// Middle movements. Each pass schedules ignitions, never samples from the player.
function adjustMiddle(list,cue){
 const lane=[89,289,458,620,778,910,1044,1167,1272],bank=piers.slice(0,8),rnd=randomStream(8742351),pm=s=>(2*rnd()-1)*s;
 const jade='#67ff93',gold='#ffc18c',ice='#deefff',rose='#ff316c',blue='#4485ff',lilac='#aa69ff';
 function clear(a,b,match=()=>true){
  for(let i=list.length-1;i>=0;i--)if(list[i].t>=a&&list[i].t<b&&match(list[i]))list.splice(i,1)
 }
 function add(t,x,y,r,k,c,d=null,s={}){
  cue(t,x,y,r,k,c,d,{lift:.12,fixed:true,...s})
 }
 function bankRow(t,k,r,col,delay=0,s={}){
  bank.forEach((x,j)=>add(t+(delay>=0?j:7-j)*Math.abs(delay)+rnd()*.069,x,578,r*(1-.037*j),k,col,null,s))
 }
 function row(t,y,r,k,c,d,s={},xs=lane){
  xs.forEach((x,j)=>add(t+rnd()*.24,x+pm(11),y+8*j+pm(16),r*(1-.034*j)+pm(4),k,Array.isArray(c)?c[j%c.length]:c,d,s))
 }
 // Travelling silver diagonals, inverting direction on the far barge.
 clear(292.18,313.31);
 for(const [t,step] of [[292.184,.235],[295.16,-.22],[297.76,.21],[299.85,-.16],[300.94,.13]]){
  bankRow(t,'comet',127,ice,step,{middle:'diagonal',sign:Math.sign(step)});
  bankRow(t+.18,'mine',49,'#7affd8',step,{middle:'foam'});
 }
 for(const t of [302.47,304.02,305.08])bankRow(t,'fan',77,ice,.034,{middle:'rays',short:t===305.08});
 row(296.13,305,40,'palm',gold,gold,{middle:'palm',life:2.6});
 row(297.56,299,38,'ring',rose,gold,{middle:'disk',life:2.2,lift:.88});
 row(299.1,322,45,'palm',gold,gold,{middle:'palm',life:2.44});
 row(300.08,320,85,'peony',lilac,'#ea59ff',{life:2.18});
 [275,625,1145].forEach((x,j)=>add(301.25+.41*j,x,236+22*j,114-j*8,'chrys',gold,gold,{life:2.71}));
 for(const t of [306.31,308.36,310.34,312.34])row(t,348,91,'peony',['#ffb7ee','#ffa4ed','#d76aff'],lilac,{lift:t>312?3.16:.38,life:2.19,middle:'pearl',purple:true});
 for(const e of list)if(e.t>=313.31&&e.t<325.5&&e.kind==='ring')Object.assign(e,{middle:'disk',lift:1.75,blaze:true,color:'#ff1058',flight:2.01,fixed:true});
 for(const e of list)if(e.t>=316.35&&e.t<325.5&&e.kind==='cluster')Object.assign(e,{lift:3,flight:1.91,fixed:true});
 clear(348.46,368.68);
 for(let j=0;j<13;j++)add(348.59+.079*j+pm(.12),50+102*j,302+j*7+pm(48),123-j*3.1,'peony','#75ffd2','#adffb7',{life:2.83,middle:'pearl'});
 for(const [j,x] of [144,453,744,1001,1226].entries()){
  add(351.44+.077*j,x,232+j*19,136-9*j,'chrys','#ffcaa9','#ff3982',{life:2.68,lift:.64,middle:'corona'});
  add(351.49+.075*j,x,232+j*19,124-8*j,'peony',gold,gold,{middle:'remnant',life:5.72,lift:0});
 }
 for(const t of [355.68,358.73,361.45,364.43,367.44,369.35])bankRow(t,'fountain',64,'#b1ffd8',t<361?.217:.082,{middle:'plume'});
 for(const t of [355.65,357.26,358.94,360.78,362.33,363.99,365.69]){
  lane.forEach((x,j)=>add(t+(t<356?j*.166:rnd()*.51),x+pm(16),359+7*j+pm(23),87-j*2.7,'willow','#ffcca6',gold,{middle:'rain',life:4.43,lift:.08,slow:t<356}));
 }
 row(367.54,328,86,'glitter',ice,gold,{life:2.42,middle:'pearl',flash:true});
 // Mixed coloured breaks above four groups of palm salvos.
 clear(393.76,411.35);
 for(const t of [394.12,395.34])row(t,343,127,'peony',[rose,'#e1ffb6',rose,'#ffd9b4'],ice,{life:2.69,middle:'pearl',mix:true},t<395?lane:[179,371,552,707,847,985,1102,1214]);
 for(const t of [397.95,400.72,403.47,407.01]){
  row(t,361,85,'palm',[blue,blue,jade,jade,rose,rose,rose,rose],'#ffd4b1',{middle:'palm',life:4.62,core:2.08,lift:.46},[234,369,554,635,824,968,1138,1211]);
 }
 for(const t of [403.52,405.53,407.42])[235,604,914,1169].forEach((x,j)=>add(t+.08*j,x,578,j===1?116:174,'fan',[gold,ice,rose,'#fff5b4'][j],null,{middle:'rays'}));
 add(408.12,762,280,86,'chrys','#ffcda5','#ff1042',{hero:true,life:3.47,lift:.83,middle:'corona'});
 add(408.73,637,352,33,'glitter',jade,'#d9ffd2',{lift:.04,life:1.25});
 add(409.42,770,273,62,'glitter','#ff1042',ice,{lift:0,life:1.63});
 add(409.65,742,304,34,'glitter','#ff1948','#ffe6f4',{lift:0,life:1.43});
 clear(441.28,449.55);
 row(440.06,308,127,'chrys','#ff617e',rose,{life:2.38,middle:'corona',rim:true,lift:.75});
 for(const [m,t] of [441.4,444.38,447.4].entries()){
  for(const [j,x] of [84,276,474,618,770,913,1047,1169,1265].entries()){
   const c=m===1&&j===4?jade:m===2&&(j===2||j===8)?rose:'#b6faff';
   add(t+.033*((j*5+m)%8),x+pm(6),[306,331,316,358,371,345,330,354,394][j]+(m===1?15:38)+pm(8),[84,84,82,74,69,64,59,58,55][j],'double',m===2?'#fcf8ff':ice,c,{lift:3.47,flight:2.05,middle:'pearl',frost:true,life:2.18+pm(.14)});
  }
 }
 for(const [j,x] of [116,303,450,862,1170].entries())add(447.26+j*.04,x,329+j*17,76,'double',ice,ice,{lift:.41,middle:'corona',life:2.34});
 for(const e of list)if(e.t>453.5&&e.t<454.2){
  if(e.ground)Object.assign(e,{r:Math.round(e.r*1.32),middle:'arc',fixed:true});
  else Object.assign(e,{middle:'pearl',r:e.r*.92,fixed:true})
 }
 clear(471.39,474.15,e=>!e.ground);
 row(471.59,339,99,'peony',['#dbffec','#de89ff','#fff3db','#ff56a2','#ccffb9','#9affc2','#afffc6','#ffe9c3'],rose,{lift:.92,life:2.47,middle:'pearl',mix:true},[145,282,628,777,912,1050,1160,1260]);
 add(471.87,469,393,58,'peony','#ff795f',gold,{middle:'remnant',life:1.63});
 for(const e of list)if(e.t>490.5&&e.t<490.85&&e.kind==='strobe')Object.assign(e,{y:e.y-31+pm(21),r:52+pm(15),middle:'pearl',flash:true,fixed:true});
 bank.slice(0,4).forEach((x,j)=>add(490.39+j*.15,x,578,76,'fan',rose,null,{middle:'rays'}));
 // Baskets of silver spokes and tilted red disks.
 clear(537.17,551.5);
 for(const t of [539.21,542.17,545.35,548.35]){
  for(const delay of [-1.17,.23])bankRow(t+delay,'mine',93,t<540?rose:ice,.041,{middle:'lowcluster'});
  bankRow(t-.91,'silver',184,ice,.026,{middle:'thread'});
  bankRow(t+.14,'silver',197,ice,.032,{middle:'thread'});
  row(t,315,113,'ring',['#ff6297','#ffabce','#ff91d9',blue,'#ffb1e6',rose],ice,{middle:'disk',basket:true,lift:.94,life:2.53},[81,321,467,637,899,1056]);
  row(t+.32,389,93,'peony',['#ff9bb2','#4966ff'],'#fc72d5',{life:2.46,middle:'pearl',basket:true},[199,401,557,787,968,1146,1265]);
 }
 // Blue pistils burn independently of the trailing branches.
 clear(565.31,576.08);
 row(565.89,326,83,'palm',ice,'#ffc399',{life:4.81,middle:'palm',lift:.04});
 for(const [j,x] of [85,291,455,620,783,889,1017,1149,1267].entries()){
  const t=[569.389,569.189,569.689,569.556,569.489,570.089,569.623,570.189,570.023][j];
  const y=[296,351,345,351,330,363,370,363,401][j];
  add(t,x,y,88-4*j,'star','#299aff','#ffcca5',{middle:'palm',lift:.045,life:4.48,core:[2.42,1.94,1.72,1.89,1.74,1.75,1.85,1.61,1.62][j]});
 }
 for(const t of [565.54,566.92,568.31,569.62,571.08,572.51,573.95,575.33]){
  for(let j=0;j<14;j++){
   const x=45+90*j+pm(24),y=378+.045*x+pm(34);
   for(const s of [-1,1])add(t+rnd()*.57+.19*s,x+24*s,y+12*s,44+pm(10),s<0?'willow':'cluster',s<0?'#ffc2a2':'#76ff7c',null,{middle:'spray',life:2.38,lift:0,sign:s});
  }
  bankRow(t,'mine',36,'#aaffd8',.051);
  if(t<574.1)bank.forEach((x,j)=>add(t-.14+.043*j,x+pm(34),501+pm(14),43,'strobe','#ddffc4',null,{lift:0,life:1.51,middle:'flecks',flash:true}));
 }
 for(const [j,x] of [1012,1146,1246,900].entries())add([573.4,573.66,574.1,575.1][j],x,360+pm(16),74,'peony',rose,ice);
 for(const [j,x] of [1007,1098,1194].entries())add(575.43+.093*j,x,348+pm(20),92,'peony','#ff489a',ice,{lift:0,life:1.82});
 for(const t of [573.44,574.99])row(t,297,92,'glitter',['#ffefdf','#ffbcff',ice,'#ffcde3'],rose,{life:2.35,middle:'pearl',flash:true},[78,255,460,629,778,933]);
 clear(593.78,613);
 row(593.9,305,96,'double',blue,ice,{life:2.54,lift:1.55,middle:'pearl'});
 for(const t of [597.63,601.6,605.58,609.58]){
  lane.forEach((x,j)=>add(t+rnd()*.16,x+pm(16),306+9*j+pm(19),97-j*2,'double',blue,[rose,'#99ffc1','#c4ffac',rose,'#c7ffb6','#a8ffcb',rose,'#ffb3c3','#ffe8d9'][j],{middle:'transition',life:2.77,lift:3.48,flight:3.27+pm(.31)}));
  if(t>600)bankRow(t-1.11,'arc',62,gold,.026,{middle:'arc'});
 }
 for(const e of list){
  if(e.t>637.15&&e.t<638.45&&!e.ground)Object.assign(e,{middle:'corona',rim:true,color:'#ffce9d',inner:'#658dfb',life:3.22,r:e.r*1.11,fixed:true});
  if(e.t===656.9&&e.x===732)Object.assign(e,{x:733,y:247,r:111,hero:true,middle:'corona',fixed:true});
  if(e.t>662.56&&e.t<664.19&&!e.ground)Object.assign(e,{life:1.81,fixed:true});
 }
 row(657.12,384,92,'peony',ice,ice,{middle:'pearl',flash:true,life:2.37});
 clear(663.99,673.48,e=>!e.ground);
 row(664.83,364,42,'ring','#ff9d67',gold,{middle:'disk',life:1.72,lift:1.6,spokes:true},[132,306,507,635,804,1054,1171,1277]);
 row(667.06,349,52,'ring',[gold,blue],gold,{middle:'disk',life:2.1,spokes:true});
 for(const x of [450,1009])add(669.79+(x===450?0:.045),x,x===450?330:319,131,'chrys','#8cffff','#259df3',{life:3.3,lift:1.28,middle:'corona'});
 for(const t of [669.64,670.95,672.63])row(t,366,52,'ring',[gold,'#82e1dd'],gold,{middle:'disk',life:1.68,spokes:true,lift:1.4},[144,300,593,787,899,1165,1275]);
 [89,245,453].forEach((x,j)=>add(673.23+.065*j,x,367+pm(31),39,'peony','#ffc999',gold,{middle:'pearl',flash:true,life:1.17}));
 clear(691,694.13,e=>!e.ground);
 row(690.95,332,105,'peony','#7bf9cb',gold,{middle:'pearl',life:2.44});
 row(692.96,342,89,'double','#92ffd7',gold,{middle:'pearl',life:2.45,lift:2.71},[280,458,620,778,910,1044,1167,1272]);
 bankRow(713.12,'fan',85,'#d6baff',.043,{middle:'rays'});
 row(711.88,326,105,'peony','#b1ffac',ice,{middle:'remnant',life:2.65});
}

function middleParticles(ctx){
 const {e,x,y,r,k,settings,rand,pm,C,D,emit,sphere,L,spin}=ctx;
 if(!e.middle)return false;
 const drag=settings.drag;
 if(e.middle==='diagonal'){
  for(let i=0;i<6;i++){
   const h=r*(1+pm(.072)),tilt=e.sign*(.44+.038*i+pm(.023)),v=h/travel(.44,2.19);
   emit(x+(i-2.5)*7.3+pm(1.3),578,rand()*.05,2.47+pm(.17),Math.sin(tilt)*v,-Math.cos(tilt)*v-22,pm(3),.44*drag,C,GOLD,1.59,1.68,4.52,0)
  }
 }else if(e.middle==='foam'){
  for(let i=0;i<68;i++){
   const h=r*(.54+.43*rand());
   emit(x+pm(15),577,.06+.18*rand(),1.77+pm(.13),h*.43+pm(25),-h*1.67,pm(8),1.24*drag,C,ICE,.21,1.05,1.84,2)
  }
 }else if(e.middle==='arc'){
  for(let i=0;i<15;i++){
   const h=r*(1+pm(.045)),a=(i/14-.5)*2.52,v=h/travel(1.02,1.31);
   emit(x+pm(6),577,.14*rand(),1.77+pm(.13),v*Math.sin(a),-v*Math.cos(a)-15,pm(16),1.02*drag,C,C,.09,1.28,1.58,9)
  }
 }else if(e.middle==='remnant'){
  sphere({n:132,rad:r,d:1.04,L,trail:.106,col:C,w:.94,p:.77,mode:0,band:.91});
 }else if(e.middle==='lowcluster'){
  for(let j=0;j<5;j++){
   const h=r*(.66+.22*rand()),tx=pm(50),delay=rand()*.41,lift=.58,mu=.58*drag,span=travel(mu,lift);
   const v=tx/span,u=(-h-settings.gravity/mu*(lift-span))/span;
   const c=[tint('#ff5389'),tint('#a6ffe4'),tint('#f89cdc'),GOLD,C][j];
   emit(x+pm(3),577,delay,lift,v,u,0,mu,c,c,.23,1.1,1.16,4);
   for(let z=0;z<33;z++)
    emit(x+tx,577-h,delay+lift,.9+pm(.24),pm(46),pm(40)-15,pm(21),1.46*drag,c,c,.18,1.03,1.92,2)
  }
 }else if(e.middle==='thread'){
  const speed=r/travel(.69,1.58);
  emit(x,577,rand()*.05,1.62+pm(.12),pm(28),-speed-23,0,.69*drag,C,C,.76,1.48,4.58,1);
 }else if(e.middle==='plume'){
  const group=k==='mine';
  for(let i=0;i<164;i++){
   const h=r*(.54+.53*rand()),angle=pm(group?.91:.78);
   const c=rand()<.26?ICE:C;
   emit(x+pm(6),577,rand()*(group?.9:.73),1.13+pm(.22),h*1.52*Math.sin(angle),-h*1.73*Math.cos(angle),pm(14),1.14*drag,c,c,group?.11:.28,group?.98:1.25,group?1.5:2.68,2)
  }
 }else if(e.middle==='rays'){
  const bank=k==='fan',n=bank?10:3;
  for(let i=0;i<n;i++){
   const h=r*(1+pm(.08)),angle=(i/(n-1)-.5)*(bank?1.26:.51),v=h/travel(.91,1.62);
   emit(x+pm(6),577,.17*rand(),(e.short?1.39:1.91)+pm(.19),v*Math.sin(angle),-v*Math.cos(angle)-17,pm(11),.91*drag,C,C,bank?.59:1.04,1.31,bank?2.36:3.64,4)
  }
 }else if(e.middle==='pearl'){
  const n=Math.round(23+1.32*r);
  sphere({n,rad:r,d:e.jade?2.41:1.34,L,trail:e.purple?.26:e.frost?.37:.11,col:C,tip:e.basket?D:C,w:1.28,p:e.frost?2.36:2.05,mode:e.flash?2:0,scatter:e.flash?.27:.077,band:e.basket?.56:e.frost?.83:0});
  if(e.basket)sphere({n:26,rad:r*.61,L:L*.86,trail:.82,col:ICE,tip:WHITE,p:1.64,mode:2});
  if(e.mix)sphere({n:Math.round(n*.39),rad:r*.94,d:1.38,L:L*.98,trail:.113,col:ICE,w:1.24,p:1.79,mode:2,scatter:.14});
  if(k==='double')sphere({n:e.frost?91:65,rad:r*.45,L:e.frost?L*1.34:L*.84,trail:.12,col:D,p:e.frost?2.1:2.54,mode:e.frost?2:0});
 }else if(e.middle==='corona'){
  const n=Math.round((55+r*1.45)*(e.rim?.53:1)),late=e.t>669&&e.t<671;
  sphere({n,rad:r,d:late?.96:1.1,L,trail:e.rim?.85:1.08,col:C,tip:late||e.hero?D:C,w:e.rim?.87:1.04,p:e.rim?1.38:e.hero?1.21:2.21,up:-13,scatter:.068,band:e.hero||late?.43:0});
  sphere({n:Math.round(n*.51),rad:r*(late?.8:.53),L:L*.83,trail:.21,col:late?ICE:D,p:e.hero?2.65:1.67,mode:2});
 }else if(e.middle==='palm'){
  if(e.core)sphere({n:k==='star'?87:88,rad:.453*r,d:1.75,L:e.core,trail:.062,col:C,w:1.39,p:2.98});
  const branches=r<55?7:9+Math.floor(rand()*3);
  for(let j=0;j<branches;j++){
   const angle=spin+TAU*j/branches+pm(.22),v=r*(1+pm(.17))/travel(.86,2.38);
   for(let i=0;i<14;i++){
    const a=angle+pm(.049),q=v*(i?.76+.32*rand():1.04);
    emit(x,y,rand()*.082,L*(.8+.26*rand()),Math.cos(a)*q,Math.sin(a)*q-r*.205,pm(13),(.86+pm(.046))*drag,D,D,i?1.49:1.68,i?.91:1.27,i?1.27:2.03,5,1.14+pm(.14))
   }
  }
  // A second grain burns along the branch after the fast leading stars pass.
  if(r>54)for(let j=0;j<branches;j++){
   const a=spin+TAU*j/branches,mu=.82*drag;
   for(let i=0;i<6;i++){
    const v=r*(.51+.46*rand())/travel(.82,2.72),delay=.49+rand()*.38,b=a+pm(.11);
    const vx=v*Math.cos(b),vy=v*Math.sin(b)-r*.11,f=travel(mu,delay);
    const dx=vx*f+settings.wind*(delay-f),dy=vy*f+settings.gravity/mu*(delay-f);
    const retain=Math.exp(-mu*delay);
    emit(x+dx,y+dy,delay,L*(.56+.21*rand()),vx*retain,vy*retain-11,pm(7),mu,D,D,1.14,.91,.95,5,1.03)
   }
  }
 }else if(e.middle==='rain'){
  for(let j=0;j<(e.slow?63:121);j++){
   const a=spin+j*2.39996,q=r*(.3+.81*rand());
   emit(x,y,.41*rand(),L*(.75+.32*rand()),Math.cos(a)*q,Math.sin(a)*q-21,pm(20),(e.slow?.76:1.06)*drag,C,GOLD,.39,e.slow?.75:1.05,e.slow?.54:1.67,6,1.55)
  }
 }else if(e.middle==='flecks'){
  sphere({n:201,rad:r*.81,d:1.46,L,trail:.075,col:C,tip:ICE,w:.9,p:1.86,mode:2,scatter:.38});
 }else if(e.middle==='spray'){
  const green=k==='cluster';
  for(let i=0;i<(green?106:63);i++){
   const d=1.13+pm(.24);
   emit(x+pm(2),y+pm(2),.21*rand(),L*(.75+.32*rand()),e.sign*r*.89+pm((green?.55:.72)*r),-r*1.03+pm((green?.59:.77)*r),pm(24),d*drag,C,C,green?.094:.72,green?.93:1.02,green?2.05:1.73,green?0:5,green?2.59:4.56+pm(.51))
  }
 }else if(e.middle==='disk'){
  const alpha=pm(.89),n=e.spokes?21:e.basket?81:44,b=e.spokes?.08+.89*rand():e.basket?.56+rand()*.37:.31+rand()*.59;
  for(let i=0;i<n;i++){
   const a=spin+i*TAU/n+pm(.021),v=r*(1+pm(.037))/travel(1.37,L*.88),u=Math.cos(a)*v,w=Math.sin(a)*b*v;
   const vx=Math.cos(alpha)*u-Math.sin(alpha)*w,vy=Math.sin(alpha)*u+Math.cos(alpha)*w;
   emit(x,y,.04*rand(),L*(1+pm(.09)),vx,vy-12,pm(12),1.37*drag,C,C,e.spokes?.83:.098,e.spokes?.98:e.basket?1.56:1.39,e.spokes?.84:e.basket?3.11:2.29);
   if(!e.spokes&&i%3===0)emit(x,y,.09,L*.83,vx*.96,vy*.96-8,pm(12),1.37*drag,D,e.basket?ICE:GOLD,.91,1.09,e.basket?2.77:1.18,5)
  }
  if(e.blaze)sphere({n:61,rad:r*.61,L:L*.82,col:ICE,tip:C,trail:.22,w:1.39,p:2.9,mode:2});
  if(e.basket)for(let j=0;j<7;j++){
   const a=spin+pm(.67),v=(.62+.78*rand())*r;
   emit(x,y,.53+rand()*.19,L*.85,v*Math.sin(a),v*Math.cos(a)-18,pm(10),1.13*drag,ICE,WHITE,1.18,1.63,4.87,4)
  }
 }else if(e.middle==='transition'){
  sphere({n:181,rad:r,L,d:1.56,trail:.075,col:C,tip:D,w:1.41,p:2.41});
  sphere({n:66,rad:r*.97,L,d:1.51,trail:.135,col:C,tip:D,w:1.53,p:3.45,mode:2});
  sphere({n:68,rad:r*.56,L:1.96,d:1.52,col:tint('#ff3355'),tip:C,trail:.14});
 }else return false;
 return true
}



;

// ending.js
"use strict";
// The finale is scored in volleys. All offsets are physical breaks or subdivision delays.
function adjustEnding(list,cue){
 const W='#fff3e0',A='#ffd7b1',R='#ff1255',B='#557fff',M='#ff45a5',V='#d690ff';
 const pads=[25,238,440,607,779,909,1058,1177];
 const air=[104,294,463,632,784,924,1044,1169,1274];
 function each(at,spacing,fn,row=air){row.forEach((x,j)=>fn(at+spacing*((j*5+2)%9)/8,x,j))}
 function remove(a,b,select=()=>true){
  for(let i=list.length-1;i>=0;i--){let e=list[i];if(e.t>=a&&e.t<b&&select(e))list.splice(i,1)}
 }
 const ground=e=>e.ground;
 // Blue comets open into tiny fans and roll down into the smoke band.
 for(const e of list){
  if(e.t>=736.45&&e.t<751.1&&e.kind==='cloud'){
   e.fx='wave';e.color='#22a6ff';e.inner='#1f61ff';e.power=e.t<742?0.94:1.12
  }
  if(e.t>=735.01&&e.t<735.95&&e.ground){e.power=.7;if(e.x<277||e.x>1130)e.color='#ff3188'}
  if(e.t>=736&&e.t<752&&e.ground){e.r=Math.min(e.r,44);e.power=.78}
  if(e.t>=783.12&&e.t<784.2&&!e.ground){e.inner=A;e.color='#ff1460';e.power=1.36;e.fx='hot'}
  if(e.t>=753&&e.t<770&&!e.ground){
   if(e.kind==='double'){e.color=B;e.inner='#ff3681'}
   if(e.kind==='strobe'){e.color=A;e.inner=null;e.power=.8}
  }
 }
 remove(750.45,755.35,e=>!e.ground&&e.kind!=='cloud');
 each(750.87,.26,(t,x,j)=>cue(t,x,334+9*j,30,'peony','#2cadff',null,{lift:.41,power:1.04,life:2.7}));
 cue(750.95,761,236,65,'peony','#6392ff',null,{power:.64,life:3.85});
 for(let t of [752.44,754.42]){
  each(t,.26,(u,x,j)=>{
   cue(u,x-12+Math.sin(j*106)*39,308+j*10+Math.cos(j*16)*21,79-j*1.9,'double',t<753?M:B,'#31b8ff',{lift:1.11,life:2.89,power:.74,fx:'cyan'})
   if(t>753)cue(u-.39,x+31+44*Math.cos(j*3),370+8*j,102-j*2,'peony','#ffdbb6',null,{fx:'pearls',life:2.46,lift:.24,power:.67})
  })
 }
 each(754.67,.33,(t,x,j)=>cue(t,x+Math.sin(j)*46,348+j*7,45,'peony',j%3===0?'#29a0ff':'#fe0f62',j%3===0?'#8bdcff':'#ff1871',{fx:'cyan',power:.93,lift:1.12,life:1.84}));
 each(782.81,.38,(t,x,j)=>cue(t,x,578,74-j*2,'arc',M,null,{fx:'bridge',power:.74}),pads);
 // A compact lower tier of red-tipped crackling crowns, bracketed by pairs of cobalt mines.
 remove(798.24,803.5,ground);
 for(let e of list)if(e.t>=798.58&&e.t<803.2&&!e.ground){
  e.fx='corona';e.color='#ff361f';e.inner='#ffad8b';e.life=1.93;e.lift=2.27;e.power=1.035
 }
 for(let at of [798.63,800.16,801.74]){
  each(at,.35,(t,x,j)=>cue(t,x,578,51-j,'mine','#4285ff',null,{fx:'twins',power:.54}),pads)
 }
 // White scintillation over warm multicolour secondary breaks.
 cue(802.29,1068,336,39,'strobe','#ff9255',null,{life:.98,fx:'burstlet',power:1.31,lift:.82});
 for(let e of list)if(e.t>821.1&&e.t<831.6&&!e.ground){e.power=.80;e.color=e.x%3?'#ffe5ee':'#ffc49a';e.fx='confetti'}
 for(let at of [822.3,824.36,826.36,828.28,830.19]){
  each(at,.52,(t,x,j)=>cue(t,x,334+(j%3)*15,65,'strobe',[V,'#ffb8db',A,W][j%4],null,{power:.99,lift:1.04,fx:'confetti'}))
 }
 // Arches form at the centre first. Gold spokes with green / red points overlap above.
 remove(867.91,874.83);
 for(let at of [868.38,870.46,872.48]){
  pads.forEach((x,j)=>{
   const r=[55,58,79,91,92,76,58,52][j],lag=Math.abs(j-3.5)*.177;
   cue(at+lag,x,578,r,'arc','#ffd18a',null,{fx:'bridge',power:.94});
   cue(at+lag+.52,x,578,23,'mine',W,null,{power:.9});
  });
  each(at+.1,.33,(t,x,j)=>cue(t,x+7,[369,383,377,400,382,404,390,418,416][j],70-j*1.7,'palm',A,'#63ff88',{fx:'spokes',lift:1.77,power:1.37}))
 }
 each(872.42,.69,(t,x,j)=>cue(t,x,260+j*8,112-j*6,'chrys',R,M,{power:1.15,lift:.19,life:3.68}),[219,589,865,1140]);
 // Split pistils: green opening, a long streaming outer shell and a separate middle row.
 remove(899.92,904.14);
 for(let [t,x,y,r] of [[901.08,472,299,157],[901.22,1024,322,148]]){
  cue(t,x,y,r,'chrys','#27ff71','#ffddbf',{fx:'green',life:3.72,lift:.85,power:1.43})
 }
 each(901.19,.33,(t,x,j)=>{
  cue(t,x+8,[381,375,392,398,390,395,406,402,417][j],98-j*2.7,'peony','#ff0181',B,{fx:'sapphire',power:1.72,lift:.24,life:3.85});
  cue(t+.046,x+8,383+j*3,27,'peony','#ff0879',W,{power:2.9,embedded:true,life:1.05})
 });
 each(901.08,.22,(t,x,j)=>cue(t,x,578,233-j*4,'comet','#90ffbf',null,{fx:'paired'}),pads);
 // A sparse row becomes a woven curtain; high hanging crowns join only at the end.
 remove(916.28,960.95);
 const rng=randomStream(4170),q=s=>s*(rng()*2-1);
 const amber='#ffb995',silk='#ffcdc2';
 for(const [row,at] of [917.09,919.16,921.02,923.06,925.09,927.06,929.06,931.06,932.88,934.68,936.38,938.17,940.13,942.27,943.72].entries()){
  each(at,row<5?.45:.92,(t,x,j)=>{
   let r=(row<2?104:110)+q(11)-j*2, y=321+j*7+q(29);
   cue(t,x+q(row<3?15:31),y,r,row<2?'palm':'willow',row%2?amber:silk,null,{fx:row<2?'plume':row<6?'tassel':'silk',life:row<2?3.58:row>11?4.59:4.17,lift:.89,power:row<2?.61:row<5?.9:row<11?.57:.47,duration:7.3})
   if(row>=6&&row<=11&&j%2===0)cue(t+.24,x+q(55),y+q(31),r*.62,'chrys',j%3?silk:W,null,{life:2.5,lift:.27,power:.47})
  });
 }
 for(let at of [920.68,923.96,925.31,930.54,932.14,933.49,934.93,936.48,938.03,939.74,941.77])
  each(at,.62,(t,x,j)=>cue(t,x+q(54),323+j*5+q(34),64,'strobe','#ffdbd3',null,{fx:'burstlet',life:1.28,power:.86,lift:.08}))
 cue(941.48,303,206,82,'peony',R,W,{power:1.27,life:2.47,lift:.29});
 cue(919.66,777,514,42,'peony',R,null,{lift:.22,power:1.25});
 for(let at of [934.98,937.2,939.47,941.29]){
  each(at,.56,(t,x,j)=>cue(t,x,247+q(26),154-j*4,'willow',silk,j%2?'#ff88bc':null,{fx:'silk',life:5.42,lift:.36,duration:9,power:.59}),[110,367,599,838,1133])
 }
 for(const [t,x,y,r,l] of [[942.78,106,310,146,6.21],[943.15,329,197,193,7.49],[943.28,565,312,149,6.02],[943.44,838,265,155,6.68],[943.57,1082,312,147,6.12],[943.65,1201,311,145,6.38]]){
  cue(t,x,y,r,'willow',silk,x===329?R:null,{fx:'silk',life:l-.19,lift:.31,power:x===329?1.21:.6,duration:11.2})
 }
 for(let at of [926.43,928.28,930.11,931.67,933,934.32,935.56,936.85,938.16,939.37,940.65,941.99,943.12,944.08]){
  each(at,.44,(t,x,j)=>{
   if(at<943){
    cue(t,x,578,at<937?125-j*3:103,at<937?'silver':'cross',W,null,{power:1.35,fx:at<937?'whiteJet':'ivoryFan'})
    if(at>936)cue(t+.06,x,578,39,'mine','#68ffae',null,{power:1.07})
   }
   cue(t+.58,x+q(25),at<943?453:508,at<943?27:16,'strobe',W,null,{embedded:true,life:1.18,power:at<943?1.51:1.12,fx:'burstlet'})
  },pads)
 }
 // Farewell. The last volleys substitute a slanted red wheel in the 3rd position.
 for(let e of list)if(e.t>=961&&e.t<990){
  if(e.ground){e.r=Math.min(e.r,59);e.color='#be63ff';e.power=1.31}
  else if(e.kind==='cluster'||e.kind==='strobe'){e.fx='pearls';e.r=96;e.color=A;e.life=2.43;e.power=.4}
 }
 remove(990.93,1008);
 for(let at of [991.33,993.67,995.64]){
  each(at,.25,(t,x,j)=>{
   if(j===2)cue(t,x+9,351,69,'chrys',silk,V,{lift:.34,life:3.31,power:.91,fx:'flare'});
   else cue(t-.1,x+q(15),351+j*5+q(11),51-j*1.3,'ring',R,A,{lift:1.65,fx:'wheel',life:1.57,tilt:[.14,.28,1,.97,.4,.92,.17,.97,.57][j],axis:[.34,-.51,0,.1,-.82,.73,-.37,.13,.42][j]})
  })
 }
 for(const [j,x] of [121,306,455,630,789,932,1058,1179,1291].entries()){
  const y=[384,348,357,395,398,421,411,395,409][j];
  const lag=[0,.03,.14,.08,.09,.13,.14,.18,.23][j];
  if(j===2){
   cue(997.16,476,347,70,'willow',silk,null,{power:.68,fx:'silk',life:3.67});
   for(let at of [997.02,998.49,1000.46])cue(at,x+q(14),y+q(28),56,'ring',R,A,{life:1.82,lift:1.2,fx:'wheel',tilt:at<1000?.21:.87,axis:.39})
   continue
  }
  for(const [n,at] of [996.84,997.88,998.91,999.94,1000.85].entries()){
   const final=n===4;
   cue(at+lag,x+q(18),final?[380,378,350,411,398,436,416,420,411][j]:y+q(22),final?82-j*.94:67-j*.91,final?'willow':'chrys',silk,final?null:V,{fx:final?'silk':'flare',life:final?4.72:2.72,lift:1.13,power:final?1.02:.93,duration:final?7.46:4.85})
  }
 }
 for(let j=0;j<8;j++){
  const n=j===1?6:4,delay=[0,.02,.14,.08,.23,.33,.31,.43][j];
  for(let i=0;i<n;i++)cue(996.61+delay+i*.82,pads[j],578,j===1?59:45-j*1.2,'fan',W,null,{fx:'shore',power:.86})
 }
 for(let e of list)if(e.t>=732.54&&(e.fx||e.t>=916.28))e.fixed=true;
}
function endingParticles({e,t,x,y,r,k,settings,rand,pm,C,D,emit,sphere,L,count,spin}){
 const {drag,gravity}=settings,fx=e.fx;
 if(!fx)return false;
 const rays=(n,fn)=>{for(let j=0;j<n;j++)fn(spin+TAU*j/n,j)}
 if(fx==='whiteJet'||fx==='ivoryFan'){
  const jet=fx==='whiteJet',n=jet?14:24,h=jet?1.12:.94,k=.92*drag,u=travel(k,h);
  for(let i=0;i<n;i++){
   const s=(i%2?1:-1),a=s*(jet?.06+rand()*.28:.31+rand()*.93);
   const v=r*(.83+.28*rand())/u,lag=.24*rand();
   emit(x+pm(18),577,lag,1.14+pm(.18),v*Math.sin(a),-v*Math.cos(a)-11,pm(4),k,C,WHITE,jet?1.36:1.04,1.3,2.54,4)
  }
 }else if(fx==='bridge'||fx==='shore'){
  const arch=fx==='bridge',h=arch?1.44:.76,mu=.97*drag,u=travel(mu,h),n=arch?18:35;
  for(let i=0;i<n;i++){
   let f=i/(n-1),th=(f-.5)*(arch?2.73:1.75)+pm(.014),R=r*(1+pm(arch?.017:.078));
   let vx=R*Math.sin(th)/u,vy=(-R*Math.cos(th)-gravity/mu*(h-u))/u;
   emit(x+pm(arch?2.5:9),577,rand()*.1,h*1.52,vx,vy,pm(3),mu,C,arch?C:WHITE,arch?.44:1.26,arch?2.25:1.12,arch?3.19:1.78,arch?9:4)
  }
 }else if(fx==='twins'||fx==='paired'){
  for(let s of [-1,1]){
   const pair=fx==='paired',mu=.72*drag,u=travel(mu,pair?2:.96),X=x+s*10;
   emit(X,578,0,pair?2.35:.98,(s*(pair?7:26)+pm(4))/u,-r/u,0,mu,WHITE,C,.72,1.34,2.77,1)
   if(!pair)for(let i=0;i<36;i++)emit(X,578,rand()*.09,1.62+pm(.34),(s*25+pm(10))/u,(-r+pm(9))/u,pm(5),mu,C,C,.09,1.17,1.56,2)
  }
 }else if(fx==='shard'){
  const alpha=-1.52+pm(1.33);
  for(let i=0;i<27;i++){
   const h=alpha+pm(.53),v=62+pm(29);
   emit(x,y,rand()*.094,1.41+pm(.28),v*Math.cos(h),v*Math.sin(h)-31,pm(11),1.26*drag,C,D,.36,1.11,3.06,7,5.12)
  }
 }else if(fx==='wave'){
  for(let j=0;j<3;j++){
   const h=-1.52+pm(1.21),X=x+pm(33),Y=y+pm(19)
   for(let i=0;i<42;i++){
    let th=h+pm(.36),v=r*(5.32+pm(1.72));
    emit(X,Y,j*.19+rand()*.07,1.42+pm(.27),v*Math.cos(th),v*Math.sin(th)-27,pm(17),1.7*drag,i%21?C:ICE,D,.164,1.08,3.44,7,5.9)
   }
  }
 }else if(fx==='hot'){
  sphere({n:82,d:1.12,L:2.87,col:C,w:1.26,p:2.61,trail:.104});
  sphere({n:91,d:1.59,rad:r*.31,L:1.87,col:D,w:1.6,p:3.74,trail:.09})
 }else if(fx==='cyan'){
  sphere({n:91,d:1.44,L,scatter:.141,col:C,w:1.23,p:2.61,trail:.075});
  sphere({n:81,rad:r*.42,d:1.36,L:L*.87,col:D,w:1.31,p:3,trail:.1})
 }else if(fx==='confetti'){
  sphere({n:147,rad:r*1.1,d:1.41,L:2.61,col:C,tip:WHITE,p:3.3,w:1.39,mode:2,scatter:.32,trail:.1})
 }else if(fx==='burstlet'){
  sphere({n:33,rad:r,d:1.43,L,col:C,tip:WHITE,p:3.45,w:1.38,mode:2,trail:.13});
  sphere({n:26,rad:r*.19,d:1.51,L:L*.74,col:WHITE,p:3.51,w:1.51,mode:6,trail:.12})
 }else if(fx==='pearls'){
  sphere({n:58,d:1.18,L,trail:.062,w:t>961?1.32:1.72,p:2.54,mode:6,scatter:.087})
 }else if(fx==='corona'||fx==='wheel'){
  const wheel=fx==='wheel',tilt=e.tilt??(.79+pm(.16)),axis=e.axis??spin;
  rays(wheel?20:16,(th,j)=>{
   const v=r*(1+pm(wheel?.094:.32))/travel(1.63,1.35),dx=Math.cos(th),dy=Math.sin(th)*tilt;
   const vx=v*(dx*Math.cos(axis)-dy*Math.sin(axis)),vy=v*(dy*Math.cos(axis)+dx*Math.sin(axis))-9;
   emit(x,y,0,L+pm(.14),vx,vy,pm(11),1.63*drag,wheel?C:D,C,wheel?.55:.21,1.26,wheel?3.14:2.83,0)
   for(let i=0;i<(wheel?3:6);i++)emit(x,y,rand()*.075,L+pm(.31),vx+pm(8),vy+pm(7),0,1.63*drag,i%5?C:wheel?D:WHITE,C,.08,wheel?1.24:1.69,wheel?2.38:3.24,2)
  })
  if(!wheel)sphere({n:54,rad:r*.58,d:1.48,L:1.63,col:D,trail:.45,w:1.11,p:2.39})
 }else if(fx==='spokes'||fx==='plume'){
  const palm=fx==='plume';
  rays(palm?23:27,(th,j)=>{
   const v=r*(1+pm(.14))/travel(.91,L*.84);
   for(let i=0;i<4;i++){
    let a=th+pm(.028),m=v*(1+pm(.086));
    emit(x,y,rand()*.05,L+pm(.34),Math.cos(a)*m,Math.sin(a)*m-11,pm(16),.91*drag,C,GOLD,1.28,i?.94:1.08,i?.84:2.32,5,palm?1.31:1)
   }
   if(!palm){
    const c=j%2?D:tint('#ff2747');
    emit(x,y,0,L+pm(.17),Math.cos(th)*v*1.15,Math.sin(th)*v*1.15-10,0,.91*drag,c,c,.09,1.74,2.85,6)
   }
  })
 }else if(fx==='green'){
  sphere({n:149,d:.81,L:3.87,col:C,tip:D,w:1.04,p:2.38,mode:10,trail:2.21,up:-20,scatter:.034})
  sphere({n:137,rad:r*.47,d:1.31,L:2.88,col:C,tip:WHITE,w:1.47,p:2.94,mode:10,trail:.08})
 }else if(fx==='sapphire'){
  sphere({n:146,d:.91,L,scatter:.034,col:D,trail:.089,p:1.46,w:1.13,up:-24})
  sphere({n:48,rad:r*.26,d:1.29,L:3.04,col:C,tip:AColor(),w:1.61,p:2.86,mode:10,trail:.11,up:-11})
 }else if(fx==='tassel'){
  rays(39,(theta,j)=>{
   const v=r*(1+pm(.13))/travel(.72,2.9);
   for(let i=0;i<3;i++){
    let th=theta+pm(.028),m=v*(1+pm(.067))
    emit(x,y,rand()*.043,L+pm(.4),m*Math.cos(th),m*Math.sin(th)-15,pm(22),.72*drag,C,WHITE,1.52,i?.77:1.17,i?.94:2.93,8,1.02)
   }
  })
 }else if(fx==='silk'||fx==='flare'){
  const flare=fx==='flare',long=L>6;
  if(flare){rays(37,(a,j)=>{
   let v=r*(1+pm(.18))/travel(.83,2.65);
   for(let b=0;b<2;b++){
    let th=a+pm(.025),m=v*(1+pm(.05));
    emit(x,y,rand()*.04,L+pm(.16),m*Math.cos(th),m*Math.sin(th)-16,pm(11),.83*drag,C,WHITE,1.51,b?.72:.98,b?1.19:3.12,0,1.1)
   }
  });sphere({n:48,rad:r*.31,d:1.27,L:1.17,col:tint('#ed64ff'),trail:.1,w:1.51,p:3.99,mode:2});return true}
  sphere({n:Math.round((long?1.63:t>996?1.74:1.35)*r),d:long?.60:t>995?.93:.86,L,trail:long?1.09:t>995?1.27:1.14,w:long?.96:.92,p:long?1.57:t>995?2.19:1.69,col:C,tip:C,mode:8,gravityFactor:long?.84:t>995?.91:1.16,up:long?-14:t>995?-20:-13,scatter:.075});
  if(e.inner)sphere({n:62,rad:r*.43,d:1.33,L:flare?1.69:2.57,col:D,w:1.43,p:2.87,mode:2,trail:.12})
 }else return false;
 return true
 function AColor(){return tint('#ffc19a')}
}



;

// fitted.js
// Scalar burst settings keyed by event seed. All distances are in projection pixels.
const AERIAL=[
[1884911332,-6,0,0,122,"#ff4d79",232,69,19],
[2131561298,19,0,-4,94,"#ff225b",310,118,55],
[2534074888,-28,0,4,85,"#ffc8a6",312,130,99],
[2510519578,19,-4,0,90,"#ffcba4",310,107,54],
[2564701814,-8,0,0,99,"#ffcdb1",313,131,92],
[2569505432,-28,-4,-4,85,"#ffcfae",312,136,92],
[2564454162,19,4,0,122,"#ffc9a9",318,137,100],
[2579837500,38,4,0,105,"#ffcdad",316,133,100],
[2555390102,-74,0,0,117,"#ffcfad",284,129,97],
[2577807802,-8,0,0,104,"#ffceb2",314,133,100],
[2672421488,-54,-4,4,90,"#ffbb9d",317,117,69],
[2630423744,-54,0,0,117,"#ffc39f",317,113,61],
[2628976312,-54,0,0,117,"#ffbf99",317,86,29],
[2668891998,19,0,0,85,"#ffbc99",286,105,57],
[2682530030,-110,0,0,109,"#ffbfa0",311,125,79],
[2651360230,19,0,4,117,"#ffbda0",317,124,94],
[2656981702,19,0,0,112,"#ffbea0",311,122,98],
[2697249338,19,0,0,107,"#ffbfa1",311,110,67],
[2711818450,19,0,0,117,"#ffbfa2",311,105,69],
[1124550424,-28,4,-4,73,"#ff4b6b",233,80,25],
[1115022082,-8,0,0,75,"#ff5470",242,77,19],
[1149307490,19,0,-4,80,"#ff798c",296,100,41],
[1160657052,-28,-9,0,73,"#ff8699",294,100,37],
[1159149336,38,-4,-9,85,"#eba99a",302,84,21],
[1143295784,38,4,0,79,"#dfa998",295,107,42],
[1183552034,-74,0,-4,95,"#c3a9a8",300,105,45],
[1359386664,-28,9,9,78,"#ff7776",187,113,55],
[1367470176,38,0,-9,92,"#ff6967",251,108,53],
[1382731698,19,0,-9,84,"#ff786a",262,122,63],
[1357447186,-8,9,4,66,"#ffb99a",239,106,42],
[1353837986,-8,0,-4,92,"#ff5e7a",163,96,31],
[1353761844,-28,-9,0,102,"#eaa29c",321,90,15],
[1365825044,-28,9,9,65,"#ff957c",217,129,79],
[1457118332,38,0,4,85,"#ffb4a4",259,82,21],
[1415803550,19,4,-4,87,"#ff577d",280,104,36],
[1458216832,-28,0,0,83,"#ff919b",218,72,9],
[1515723094,58,-4,4,69,"#ff9382",248,102,46],
[1529928904,38,-9,-9,89,"#ff897d",251,95,42],
[1512661114,19,0,0,77,"#ff9087",248,107,42],
[1517906986,19,-9,0,86,"#ff8880",249,93,31],
[1492328228,38,-9,0,76,"#ff8e7d",249,102,45],
[1602824972,38,0,0,96,"#ffcca4",162,71,11],
[1606074516,38,0,0,88,"#ffddbe",159,88,30],
[2885775214,19,-4,9,47,"#ffc194",258,97,47],
[2893026372,-6,0,0,69,"#b9f4a6",212,67,19],
[2889014134,-6,0,0,61,"#c6f4b5",179,80,35],
[2966801568,38,-4,4,49,"#a4f4a7",118,81,10],
[2975716520,38,0,-4,57,"#e7eab5",153,71,4],
[2966688802,-8,0,4,59,"#a5f4a9",119,81,9],
[2959312914,-8,4,-4,74,"#e9eab6",124,71,3],
[3000930716,-28,0,0,67,"#a5f499",122,86,14],
[2971086342,-8,0,0,62,"#efeabd",118,67,0],
[2976512736,-28,0,0,60,"#d6f4bd",120,82,8],
[3025590572,78,0,-4,53,"#ffc9a7",263,95,54],
[3072100686,-8,0,0,54,"#ffb79f",301,106,51],
[3029361156,38,0,0,58,"#ffa19a",266,92,33],
[3023850180,12,4,0,51,"#ffa999",207,98,41],
[3100674590,-8,0,0,68,"#b773ad",276,97,30],
[3119008428,-28,-4,9,79,"#ff4a66",279,89,20],
[3125480072,-28,0,0,68,"#ff7582",245,112,60],
[3130332088,-28,0,0,61,"#ff6b7a",246,101,45],
[3133960716,-28,0,0,72,"#ff7679",245,91,23],
[3177497628,-54,0,0,65,"#ff9286",184,79,27],
[3158867928,38,4,-4,78,"#ff6c50",123,83,9],
[3219180648,38,0,-4,84,"#ff6267",124,81,15],
[3190616360,-28,0,0,77,"#f67fb8",247,91,31],
[3206791382,-8,-4,0,76,"#ff89b4",235,76,9],
[3219806450,-8,-4,-4,79,"#ff4b69",124,67,2],
[3217264658,-8,4,0,74,"#ff3c5e",124,75,1],
[3259486692,-28,4,0,66,"#ff446e",122,72,1],
[171392671,-28,-4,0,57,"#fd7d9d",282,101,38],
[186548841,19,-4,0,33,"#b2d8bb",251,102,52],
[204738109,19,0,0,45,"#8afebf",196,112,45],
[216617021,-8,0,0,80,"#ff4a84",282,104,62],
[227898611,38,-9,-9,90,"#ff3476",281,98,50],
[221588943,-54,0,0,92,"#ff6190",281,121,61],
[221562537,58,0,0,86,"#ff669b",303,103,43],
[201650619,-28,0,0,71,"#ff578c",245,110,71],
[267291235,104,4,0,75,"#ff6d8f",245,91,46],
[264353119,38,4,-4,75,"#ff6b92",312,78,23],
[205268607,-28,0,0,47,"#81fe9f",260,75,16],
[280874659,-6,0,0,99,"#d37d8c",284,90,50],
[278980517,-6,0,0,76,"#c97d89",277,89,51],
[306005295,-6,0,0,34,"#50fea1",173,71,23],
[307271601,-6,0,0,66,"#d07d85",288,81,39],
[308233459,-6,0,0,79,"#ca7d86",189,65,13],
[312931421,-6,0,0,62,"#c87d7f",286,76,34],
[377936583,-28,0,0,31,"#53fe8e",141,89,26],
[343667967,38,-4,0,54,"#60ffa1",121,91,33],
[372516855,38,-4,0,71,"#52ffa2",242,82,30],
[369523685,19,-4,0,74,"#53ffaa",240,91,43],
[375027055,38,0,0,63,"#66ffa4",233,79,33],
[414896601,19,0,0,53,"#66ffa5",276,94,33],
[456730293,-6,0,0,74,"#5aff9b",291,63,17],
[507832829,-6,0,0,82,"#58ff8f",284,68,23],
[496220865,19,0,0,64,"#51ffa2",287,107,68],
[493456209,-8,0,0,89,"#54ffa2",290,95,57],
[501773169,19,0,0,65,"#57ff9e",288,111,60],
[519776189,19,0,-4,63,"#60ffa2",283,96,53],
[572469317,-6,0,0,61,"#8afead",306,72,32],
[654978897,-6,0,0,79,"#51ff92",276,74,34],
[677069721,19,0,-9,64,"#44ff8f",183,88,43],
[705780265,19,4,-4,59,"#61ff96",151,75,25],
[898083271,-54,0,0,138,"#ffd1b2",327,78,24],
[931468501,-8,0,0,144,"#ffd3b3",337,82,33],
[930904669,-8,4,0,125,"#ffd8b6",262,91,42],
[930770807,-54,-4,0,141,"#ffd7b6",295,80,25],
[918356633,-6,0,0,121,"#ffd2b2",326,87,45],
[962734761,-8,4,0,113,"#ffd2b1",325,72,17],
[941430717,-8,0,0,107,"#ffd7ba",330,75,24],
[948083425,-6,0,0,128,"#ffd7b2",202,64,15],
[1004128655,-54,0,0,153,"#ffd2a6",234,60,0],
[976892571,-54,0,0,153,"#ffd8bc",338,67,8],
[984771545,-6,0,0,112,"#ffd4b5",232,63,14],
[996057531,-54,0,-4,150,"#ffdab2",234,59,1],
[993130099,-54,0,0,113,"#ffd7be",337,67,9],
[966138143,-6,0,0,127,"#ffd8af",202,56,1],
[981623377,-8,0,0,108,"#ffd0b2",325,74,25],
[1072986205,-110,0,4,103,"#ffc9ae",327,99,38],
[1048339989,19,0,4,117,"#ffcbb0",329,69,8],
[1061619711,-94,0,0,112,"#ffcbaf",330,91,29],
[1421157541,19,0,0,66,"#ffd7d3",309,134,91],
[1420869463,104,0,0,59,"#ffcdca",307,91,51],
[1427109105,19,-4,4,68,"#ffd8cb",278,136,87],
[1424460313,19,0,4,61,"#ffccc7",308,117,73],
[1471039629,19,-4,0,64,"#ffcabd",278,108,58],
[1473676061,19,-4,0,68,"#ffd1c8",307,91,27],
[1452698701,-110,-4,0,61,"#ffccca",307,118,73],
[1461116149,-110,-4,4,59,"#ffd0ca",283,101,56],
[2532686955,-54,0,0,55,"#ffc5ae",275,106,63],
[2537403089,-47,0,4,52,"#ffc7af",273,91,46],
[2535063031,-54,0,0,57,"#ffb59f",275,102,51],
[2514842951,-54,0,0,69,"#ffb290",277,94,33],
[2582280979,12,0,0,49,"#ffad9a",273,110,74],
[2558761663,-54,0,0,65,"#ffc992",121,70,0],
[2601524889,-8,0,0,66,"#ffc299",278,101,54],
[2653466715,38,0,0,61,"#ffae86",274,75,26],
[2662262103,-54,0,-4,59,"#ffb189",277,66,11],
[2640758651,12,4,9,76,"#ffb99c",284,98,57],
[2683737083,-54,0,0,102,"#ffb57c",261,71,0],
[2664743375,-54,0,0,69,"#ffbaa4",284,86,42],
[2679693331,-54,0,0,60,"#ffb191",285,83,22],
[2669775349,19,-4,4,64,"#ffc499",285,90,38],
[2671679003,-54,0,0,59,"#ffc7b2",284,86,34],
[2701166983,-54,0,-4,85,"#ffb499",291,94,46],
[2701496575,-6,0,0,69,"#ffb297",284,119,97],
[2687183331,-54,0,-4,75,"#ffbfa2",293,110,70],
[2735866195,-54,0,0,73,"#ffbf9c",295,123,63],
[2702553039,-54,0,0,80,"#ffcba9",298,120,67],
[2727735949,-6,-4,4,85,"#ffc7a5",294,67,2],
[2784341799,-54,0,0,81,"#ffbfa3",297,98,56],
[2782681097,-8,0,0,62,"#ffb59c",287,106,71],
[2766496279,-54,4,0,89,"#ffc3a7",294,92,48],
[2755518247,-54,0,4,76,"#ffbea1",296,113,82],
[2776595251,-54,0,0,68,"#ffc9ae",293,105,59],
[2790727585,19,0,0,70,"#ffcba7",295,103,57],
[2860888211,-54,0,0,100,"#ffb389",306,89,33],
[2831392811,-54,4,-4,97,"#ffbf98",296,113,71],
[2865947891,-54,-4,-9,80,"#ffc19f",296,125,73],
[2843972683,-54,0,0,75,"#ffa879",287,108,60],
[2876052509,-8,0,0,63,"#ffa683",287,132,95],
[2896088907,-54,0,0,68,"#ffc0a3",293,100,61],
[2918910523,-54,0,0,106,"#ffa772",312,92,39],
[2901994417,19,-4,4,82,"#ffc3a4",296,131,96],
[2899863157,-47,4,4,71,"#ffc8a5",293,97,47],
[2895643157,-110,0,4,72,"#ffc6a4",295,107,67],
[2908013015,-54,0,0,86,"#ffbb91",307,104,67],
[2900251929,58,0,0,89,"#ffaf7f",307,119,83],
[2901989017,-6,0,0,90,"#ffaf76",309,87,46],
[2919666447,-54,-4,0,70,"#ffae8e",287,92,48],
[2901618747,-54,0,0,94,"#ffb380",310,79,33],
[2997845311,-6,0,0,87,"#ffba90",307,82,38],
[3010914623,-54,0,4,86,"#ffbf96",307,97,53],
[3019984639,-6,0,0,98,"#ffbd90",313,98,62],
[3076743015,-6,0,0,88,"#ffb28d",299,102,70],
[3078702559,-54,0,0,85,"#ffb98b",312,119,82],
[3045978843,-54,0,0,93,"#ffb997",300,101,65],
[3036826291,-54,0,0,83,"#ffb699",295,116,84],
[3026710849,-8,0,0,75,"#ffbe96",301,102,67],
[3068500653,19,0,0,82,"#ffc39f",305,134,100],
[3056451245,-8,0,4,103,"#ffc1a1",302,125,94],
[3080629709,-6,0,0,81,"#ffc09c",262,104,76],
[3081835535,-6,0,0,82,"#ffbe9d",267,120,98],
[3079959903,-54,4,0,92,"#ffc09d",307,124,89],
[3054490571,-6,0,0,85,"#ffc09f",222,120,96],
[3082517299,-54,0,0,115,"#ffc39e",309,114,80],
[3098221341,19,0,0,82,"#ffc49d",301,114,77],
[3116039901,-6,0,0,101,"#ffbd97",310,117,93],
[3141882413,-6,0,0,115,"#ffbd96",280,96,65],
[3114390611,-54,0,0,82,"#ffbd99",306,112,73],
[3105302059,-6,0,0,106,"#ffbe92",303,96,62],
[3140948067,-6,0,0,99,"#ffb492",302,120,97],
[3145122535,-6,0,0,110,"#ffab8c",313,109,80],
[3165949643,-54,0,0,86,"#ffb793",306,116,83],
[3195780803,-54,0,-4,102,"#ffa180",307,71,19],
[3177346295,-6,0,0,95,"#ffad8e",312,92,53],
[3205966109,19,0,-4,98,"#ffa27b",313,127,83],
[3207841863,-6,0,0,80,"#ff725e",290,116,96],
[3197352659,-54,0,0,67,"#ff6250",287,91,51],
[3213923725,-8,0,0,101,"#ff9e89",279,82,29],
[3184469975,-28,4,-4,90,"#ff936c",315,131,78],
[3191262569,-47,9,-9,88,"#ff8e6f",306,126,83],
[3225756605,-8,0,0,116,"#ff8c79",275,117,57],
[3223236801,-8,0,-9,105,"#ff8d70",280,99,58],
[3229370245,19,0,0,92,"#ffac85",263,136,99],
[1810894833,19,0,0,57,"#ffdac9",209,140,99],
[1784870833,19,0,0,50,"#ffc8ba",205,132,87],
[1789291313,19,0,0,57,"#ffc6ba",265,140,96],
[1769659953,19,-4,0,57,"#ffd1d1",265,124,57],
[1797721651,-28,0,0,54,"#ffd1ce",263,140,99],
[1808629483,-28,0,0,52,"#ffdcca",204,138,92],
[1783477803,-54,0,0,64,"#ffcdaa",289,140,96],
[1806111373,-8,0,0,90,"#ffc7a5",291,110,49],
[1772499253,-8,0,0,76,"#ffd6b5",292,140,96],
[1810382863,-28,0,0,66,"#ffc6a6",244,75,26],
[1784580167,-94,-9,4,64,"#ffd7b7",290,130,93],
[1889363493,19,0,0,85,"#ffc39c",311,134,100],
[1945847215,38,4,0,84,"#ffcfac",310,122,86],
[1923200729,19,9,0,90,"#ffcba1",279,121,88],
[1945746553,-8,0,0,108,"#ffcca7",315,130,99],
[1920506259,-28,0,0,94,"#ffc7a1",310,126,77],
[1924511605,-47,0,4,120,"#ffcaa0",314,125,94],
[1922202405,-47,0,4,91,"#ffc79e",311,130,98],
[1901606339,-28,0,0,95,"#ffc1a0",312,100,50],
[1970356375,-28,0,0,92,"#ffc8a4",315,97,51],
[1966047799,-6,0,0,92,"#ffc9a5",314,119,99],
[1992644133,-6,0,0,115,"#ffc199",311,109,82],
[1990774285,19,0,0,84,"#ffc097",310,128,91],
[2028222289,19,4,0,84,"#ffcba1",310,132,96],
[2028890497,19,0,0,85,"#ffcdaa",311,127,91],
[2069534921,19,-4,0,97,"#ffc5a2",312,100,51],
[2036767339,38,0,0,111,"#ffc7a4",310,138,100],
[2042604683,-28,0,0,101,"#ffc69d",314,130,100],
[2026838571,-94,-4,0,90,"#ffbe98",312,126,96],
[2036947305,-110,0,0,86,"#ffc89e",312,119,92],
[2041709723,-28,0,0,121,"#ffc6a4",314,129,99],
[2021603935,-54,0,-4,114,"#ffc9aa",313,130,100],
[2108653127,38,0,0,97,"#ffc8a8",313,127,96],
[2130550923,38,0,0,123,"#ffbe98",315,124,99],
[2135359149,19,0,0,100,"#ffc99c",280,126,98],
[2143491177,19,0,0,97,"#ffc6a0",314,126,88],
[2173658651,38,4,0,87,"#ffc8a5",313,124,98],
[2163365261,19,0,0,97,"#ffca9d",276,121,92],
[2159121765,19,0,0,110,"#ffc79a",312,124,98],
[2183261325,-74,-9,4,89,"#ffc4a4",311,115,83],
[2165512437,19,0,0,121,"#ffcba9",315,131,100],
[2223777949,19,0,0,93,"#ffc098",312,125,98],
[2265340623,38,0,0,107,"#ffcba6",283,126,96],
[2252285825,19,0,0,94,"#ffca9f",275,123,99],
[2276336955,-28,0,4,117,"#ffcaa0",317,118,90],
[2234984491,-6,0,0,104,"#ffc9a3",314,118,99],
[2238125061,19,0,0,101,"#ffc49c",312,95,50],
[2266361213,58,4,0,119,"#ffc6a2",313,131,96],
[2263265559,38,4,0,87,"#ffc097",313,128,97],
[2278405667,-28,0,0,118,"#ffc6a1",319,105,51],
[2280647035,-28,4,0,115,"#ffc5a2",321,126,96],
[2247946443,78,4,0,114,"#ffc9a1",316,126,100],
[2378604357,19,0,0,89,"#ffca9f",313,126,98],
[2374678917,19,0,0,105,"#ffc79d",315,127,100],
[2350085813,58,4,0,119,"#ffc39a",313,130,100],
[2363212719,38,4,0,116,"#ffc097",316,127,98],
[2381579873,19,0,0,111,"#ffc69f",317,130,100],
[2383312611,-28,0,0,124,"#ffc69f",316,101,50],
[2403491947,38,-4,4,93,"#ffc097",312,129,92],
[2399003101,-6,0,0,87,"#ffc89e",280,121,100],
[2402865811,-54,9,0,100,"#ffcba3",280,126,97],
[2361354939,-54,0,0,94,"#ffcb9f",314,95,43],
[2494133965,19,-4,0,92,"#70ff9c",307,140,92],
[2546678493,19,0,4,84,"#75ff9c",306,137,96],
[2519214615,38,4,4,99,"#7dff9e",305,125,85],
[2534575209,-110,4,0,95,"#70ff9e",311,137,98],
[2525122459,-28,0,0,117,"#72ffa0",317,126,98],
[2549213011,38,0,0,92,"#6eff9c",308,124,92],
[2520030207,-28,0,0,108,"#68ff9f",315,140,97],
[2538922711,38,0,0,124,"#75feaa",317,128,96],
[2606398681,19,0,0,80,"#7afeb4",266,117,75],
[2612743713,-6,0,0,83,"#71ffa1",274,99,69],
[2591928345,-8,0,0,95,"#82ffa6",275,84,39],
[2589517875,-28,-4,0,88,"#78feb4",258,109,70],
[2601486979,-28,0,4,132,"#80feb5",293,107,68],
[2596816941,19,0,-4,117,"#71ffa5",316,116,78],
[2584459517,19,4,-4,98,"#73ffa6",311,122,87],
[2684115581,19,0,4,109,"#60ff9c",317,129,94],
[2710160837,19,0,0,110,"#64ff9c",313,130,90],
[2716736923,-54,0,0,100,"#62ff99",313,118,81],
[2698665995,38,-4,4,110,"#6fff9b",306,118,65],
[2727396643,-28,0,0,90,"#68ff96",310,105,49],
[2717349381,19,0,0,106,"#62ff9c",314,126,93],
[2714279487,38,-4,-4,111,"#69ffa4",314,128,94],
[2699220485,19,0,0,99,"#63ffa5",313,132,96],
[2770809581,19,0,-4,95,"#7cffaa",312,74,21],
[2772778469,19,-9,4,107,"#75ffaa",272,90,39],
[2778873407,-28,0,0,76,"#6cfeb1",302,78,23],
[2759691263,-28,0,0,125,"#72ffae",319,95,57],
[2754163849,-6,0,0,109,"#77ffaf",314,103,76],
[2865766073,19,0,0,94,"#70ffa5",314,128,87],
[2831015241,19,-4,0,101,"#6fff97",307,99,48],
[2859271117,19,0,0,107,"#67ffa3",318,124,90],
[2867304373,19,0,0,101,"#65ff9f",314,123,84],
[2883791241,19,0,0,119,"#68ffa0",318,132,89],
[2864772545,19,0,0,121,"#65ffa2",317,129,95],
[2856600985,19,0,0,101,"#63ff9f",313,127,89],
[2882653437,19,0,0,111,"#81ffa1",310,115,61],
[2925399043,-28,4,0,76,"#63feaf",300,95,48],
[2910056139,-28,0,0,112,"#6ffea8",271,97,48],
[2934218093,19,0,0,98,"#6affa2",270,105,63],
[2928815565,19,0,-4,104,"#6cff9e",307,101,54],
[2936239423,-28,0,0,83,"#70ffa3",306,92,44],
[2937022143,-28,0,-4,99,"#75ffa5",313,95,50],
[2945486937,19,0,0,92,"#67ff9f",306,98,50],
[2959007395,-28,0,0,78,"#69ff9f",304,107,62],
[3028999845,19,0,0,102,"#63ff9b",305,139,98],
[3063340737,19,0,0,99,"#61ff95",311,122,89],
[3040849779,-6,0,0,94,"#5fff97",309,109,79],
[3028394917,19,4,0,119,"#5eff98",313,128,91],
[3078214159,38,0,0,93,"#5eff92",309,108,59],
[3022414329,19,0,0,101,"#61ff9c",309,130,94],
[3022694283,-94,4,4,97,"#5bff97",309,106,65],
[3049719351,38,-9,0,112,"#67ff98",314,124,74],
[3032633017,19,0,4,97,"#5bff9a",311,118,86],
[4283579961,-6,0,0,76,"#ffcd9a",284,75,29],
[13443183,-6,0,0,75,"#ffcea2",286,85,45],
[60344637,-8,0,0,73,"#fff1eb",288,113,70],
[41675265,19,-4,0,77,"#fff7f1",287,94,47],
[73900409,19,-4,0,87,"#fff8f4",248,122,65],
[85270361,19,4,0,77,"#fff8f6",286,122,79],
[116554317,19,9,0,73,"#fdfdf6",290,108,45],
[98987355,-94,0,0,82,"#fff9f4",293,88,31],
[123763021,-74,0,0,70,"#fbfdf6",279,112,67],
[97527409,19,0,-4,81,"#f6f5f5",246,122,75],
[107942419,38,4,-4,74,"#fff7f0",232,116,74],
[207151121,19,0,0,63,"#fff8f1",275,120,77],
[203094289,-47,-9,4,58,"#fffbf5",279,113,62],
[250859459,-28,0,0,64,"#fcfbf5",276,116,65],
[253297189,-8,0,0,66,"#f9f7f5",276,120,74],
[212895507,38,-9,0,59,"#fefcf2",282,98,35],
[255276903,-94,0,0,72,"#f2f6f5",233,124,76],
[237461361,-8,0,-4,74,"#f7f8f5",244,115,77],
[268754041,19,0,0,69,"#fff4e8",239,113,56],
[318191573,-6,0,0,65,"#f0f9f8",235,69,20],
[339879885,-6,0,0,79,"#fff1e3",282,57,4],
[451845491,38,-4,0,70,"#fae8f8",284,121,62],
[430314365,19,0,-4,82,"#fefbf8",287,124,73],
[417309465,-8,0,-4,63,"#fdf6f8",283,122,68],
[424474579,-28,-4,0,78,"#fff5e8",248,122,63],
[419424629,19,4,0,61,"#f9f6f8",283,127,78],
[429526849,-8,0,0,80,"#f4f5f8",283,125,75],
[411581337,-8,0,-4,69,"#f7f5f8",284,119,75],
[408331573,58,4,-4,64,"#fff3f1",285,114,70],
[512999891,-28,0,0,64,"#ffcdd7",215,65,11],
[582693917,-8,0,0,82,"#fff6f6",293,93,25],
[583849165,19,-4,0,66,"#9b99ed",236,98,36],
[579214283,-54,0,-4,71,"#9b9ff4",244,104,46],
[586144567,-54,0,0,65,"#9b97ea",245,104,51],
[582563345,-8,0,4,67,"#9b92e2",233,103,44],
[590968979,38,0,4,82,"#9ba9fb",249,98,33],
[616809463,38,4,-4,74,"#9b8fde",246,77,18],
[663013697,19,0,4,38,"#ffa182",205,71,8],
[669102745,-8,-4,0,33,"#ff5b5f",172,77,7],
[631411487,-28,0,0,72,"#67a6ff",282,70,19],
[666350371,38,0,0,96,"#5e9cff",127,64,8],
[658967883,-28,0,0,64,"#719cfd",154,59,3],
[668196901,-6,0,0,69,"#5c9eff",294,69,20],
[648914301,19,4,-4,69,"#6697ff",235,69,17],
[643396045,-6,0,0,71,"#7b98f6",154,54,1],
[709313517,-6,0,0,87,"#679cfb",289,56,2],
[692159457,-6,0,0,62,"#72a0ff",226,59,9],
[697054093,-8,0,0,102,"#ff90b6",308,94,21],
[721589903,12,0,0,104,"#ff84a4",262,90,13],
[765800229,-8,0,0,87,"#ff8aac",302,108,42],
[759344887,-28,0,0,89,"#ff7c9c",307,96,24],
[748085579,-28,0,0,103,"#fb8fb8",314,117,50],
[749864503,-54,4,-4,104,"#ff7d9b",307,96,28],
[740487579,-28,0,0,81,"#fe93b8",302,83,20],
[786547791,-54,-4,0,95,"#ff7593",316,116,69],
[802601683,-54,0,0,113,"#ff8ba8",285,119,70],
[861426923,-54,-4,0,59,"#ffd2b7",271,90,17],
[871247275,-6,0,0,113,"#e7a1b8",316,76,29],
[851848827,-6,0,0,109,"#ff7aa8",316,65,14],
[852732339,38,0,0,49,"#ff7c8e",178,89,43],
[831842083,-28,-4,-4,48,"#ffcbf0",206,89,44],
[854525373,-6,0,0,49,"#ff8a94",181,58,11],
[880868655,-28,0,0,119,"#ff7f92",194,73,23],
[883496943,38,4,-4,98,"#ff8ca8",265,74,24],
[887490791,38,4,4,116,"#ff93b1",285,75,19],
[895104927,38,0,0,47,"#eeafcf",207,80,34],
[886710107,38,0,0,99,"#e098b8",311,71,21],
[926145085,19,0,0,35,"#bad9f5",143,63,7],
[971986541,58,0,0,99,"#9b93eb",315,96,37],
[983449037,-8,0,0,84,"#9ba1eb",291,93,21],
[985976839,38,0,0,75,"#9ba1ee",294,106,45],
[972748987,38,-9,-9,69,"#94aaff",293,89,29],
[970020627,-28,9,4,86,"#9ba4fa",315,84,27],
[986859087,-28,-4,4,74,"#9b99f5",248,76,10],
[995968733,-8,4,4,97,"#9b90ed",305,100,39],
[981295407,38,0,4,71,"#9ba4f4",288,91,50],
[1010050909,-6,0,0,121,"#9ba8fc",164,58,8],
[1029816583,-28,0,0,101,"#9ba3f7",253,83,38],
[1036521533,19,0,0,71,"#9b82e1",277,68,10],
[1019153205,-6,0,0,89,"#9b9beb",250,78,33],
[1048191779,38,4,0,53,"#ffaacd",265,104,49],
[1035829017,19,0,0,49,"#ffcab8",239,86,28],
[1074635147,-28,-4,0,102,"#ff727c",308,80,16],
[1096544247,-28,0,0,105,"#ff749d",162,74,21],
[1077827479,38,-4,0,43,"#ff628c",177,70,17],
[1075397739,-28,0,0,45,"#ff6d8d",175,86,42],
[1085692191,38,0,0,78,"#ff749c",258,82,36],
[1122236083,38,0,0,85,"#ff7aa3",271,81,27],
[1080087685,19,0,-4,91,"#d192b8",261,87,28],
[1082841367,-28,0,-4,100,"#c894b8",261,78,29],
[1131949497,19,0,0,104,"#c594b8",284,65,10],
[1196137613,19,0,0,87,"#ff778f",313,78,15],
[1184251663,38,0,0,96,"#ff86ac",314,112,43],
[1155765271,38,0,0,84,"#ff829b",308,91,21],
[1160365171,38,0,0,74,"#9b9eed",291,110,51],
[1195894107,12,0,0,89,"#98a5ff",290,104,36],
[1176924187,38,0,0,75,"#9ba2f6",291,114,56],
[1235158839,38,4,4,76,"#9b9dee",288,80,21],
[1215617033,-8,-4,-4,81,"#9b92e7",289,94,44],
[1234189183,38,0,4,65,"#9b8bea",284,78,24],
[1231600475,-28,4,0,77,"#9b8cea",297,93,43],
[1265541109,19,0,0,95,"#9ba3e9",192,63,9],
[1271580947,-28,0,0,75,"#9baff5",215,101,50],
[1278297307,38,0,4,70,"#bacba7",253,69,15],
[1291779831,-54,0,0,50,"#ffc9cb",207,109,70],
[1285146673,-6,-9,-9,84,"#bacca3",251,102,59],
[1323022283,38,-4,0,71,"#bace99",189,69,12],
[1310551281,19,0,0,77,"#a2dcd1",250,63,6],
[1309368203,-28,-4,4,80,"#bac4a8",255,85,34],
[1309203243,-28,0,0,36,"#ff6f85",175,71,21],
[1296949779,-28,0,0,51,"#ffa18d",146,78,17],
[1331843975,38,0,0,84,"#baf6c5",270,68,16],
[1356073901,-6,0,0,115,"#83edd1",313,58,9],
[1349910509,-8,0,0,75,"#55b3d1",126,64,9],
[1370494255,-6,0,0,106,"#79dcd1",129,63,13],
[1356831559,-28,0,0,105,"#6fe2d1",305,68,11],
[1400478777,19,0,0,45,"#e5e7bd",147,72,17],
[1448341857,-8,0,0,89,"#baeec5",285,78,21],
[2478862951,38,0,0,74,"#ff9756",249,102,18],
[2419391299,38,0,-4,112,"#ff4067",293,97,21],
[2475716911,38,-4,4,152,"#ff557d",266,93,14],
[2488196493,-74,-4,9,111,"#ff2d67",258,65,7],
[2661517553,19,0,0,93,"#ecfbff",292,88,16],
[2666736313,19,0,4,98,"#e4f9ff",255,81,5],
[2669144459,-28,4,0,53,"#e4fbff",227,97,29],
[2648163395,-28,4,4,71,"#e4fcfd",244,104,37],
[2654641397,19,4,0,77,"#e2fbff",284,92,20],
[2681092781,-8,4,0,108,"#c9fffd",280,84,11],
[2646375869,-8,4,4,95,"#cbfffa",294,101,37],
[2713229295,38,0,0,72,"#e4f9ff",278,95,30],
[2695967225,19,0,0,94,"#c5feff",307,92,17],
[2768995951,-6,0,0,112,"#abfffe",162,55,3],
[2771484303,-6,0,0,83,"#acfffd",131,53,0],
[2774202009,-6,0,0,43,"#e2fbff",259,65,16],
[2753164373,-6,0,0,103,"#c2fffe",305,58,8],
[2776310909,-6,0,0,99,"#c0ffff",301,59,8],
[2839646035,-28,0,0,113,"#c6fdff",282,90,19],
[2880035797,19,0,4,94,"#c7fffd",307,82,32],
[2833922247,38,4,0,106,"#ccfeff",311,80,20],
[2881472017,-8,0,4,99,"#cbfffe",304,76,16],
[2881428933,19,0,4,100,"#c6fffe",304,88,38],
[2858281187,38,0,-4,97,"#bffbff",303,80,27],
[2896415895,-6,0,0,110,"#c6fffd",311,58,7],
[2937532737,-6,0,0,45,"#e4fcfb",147,67,21],
[2919377907,-6,0,0,89,"#a9ffff",314,58,5],
[2920607341,-6,0,0,58,"#def9ff",210,57,6],
[2943515037,-6,0,0,134,"#e7fbf8",324,57,7],
[3038076127,38,0,0,102,"#f6fdf8",317,83,26],
[3041234455,-28,0,0,97,"#f2fcf8",305,77,22],
[3031413313,19,0,4,98,"#f5fdf8",315,81,18],
[3030791675,38,0,4,100,"#f4fdf8",222,88,18],
[3037823293,19,0,-4,62,"#ecf7ff",273,91,37],
[3041748445,-110,4,9,86,"#f3fdf7",310,80,22],
[3065797685,-47,0,4,90,"#f5fdf5",308,91,35],
[3064771967,-28,4,0,91,"#f7fdf4",304,90,24],
[3047929617,-8,-4,0,106,"#eefaf8",271,84,21],
[3087590093,-6,0,0,118,"#f9fbf1",325,54,3],
[3093877385,-6,0,0,97,"#fdfaf1",303,56,5],
[3107703075,-6,0,0,103,"#e9f9f8",310,68,17],
[3091752979,-6,0,0,51,"#e8f8ff",260,62,12],
[3087223523,-6,0,0,103,"#fff7ee",291,56,4],
[3146168055,-6,0,0,108,"#f3fdf3",316,60,11],
[3151327673,-6,0,0,95,"#f3fdf4",307,63,14],
[3134482539,-28,0,4,77,"#fff9f6",129,78,23],
[3200221871,-28,0,-4,108,"#f1fbf8",283,83,10],
[3164655939,-28,0,0,95,"#f5fdf2",285,83,20],
[3213130869,19,-4,9,104,"#e7f9f8",320,99,38],
[3220042205,-110,-4,9,110,"#f2fbf8",315,80,22],
[3202858539,-54,0,0,96,"#f5fdf7",304,95,42],
[3194007215,-94,0,0,97,"#f3fcf8",308,85,28],
[3282727267,-6,0,0,86,"#ffe6f1",259,64,14],
[3277274517,-6,0,0,74,"#ffedee",259,57,7],
[3308408057,-6,0,0,62,"#e6f9ff",218,65,16],
[3308327169,-6,0,0,97,"#fff7ed",310,56,4],
[3312863945,-6,0,0,62,"#f2dde9",215,61,12],
[3373542595,-54,0,0,107,"#ffd8d3",316,99,36],
[3418463215,-94,0,0,113,"#ffb4ba",320,63,9],
[3395003283,-28,0,4,105,"#c2d4db",290,100,47],
[3407582243,104,-4,0,84,"#f2bfca",308,86,33],
[3421871243,-54,0,0,114,"#c2d3db",322,120,71],
[3368833603,-54,0,0,105,"#c2d7da",304,105,52],
[3409641535,-94,-9,-9,90,"#c2d8de",286,83,14],
[3416585645,-8,4,0,117,"#ade9ec",225,68,1],
[3468880785,19,4,0,58,"#f2c6cb",283,87,28],
[3470874981,19,0,0,108,"#a9f9ff",224,78,21],
[3468402463,-28,0,0,103,"#a8ffff",198,62,1],
[3471789295,38,0,0,111,"#b1fbff",223,65,11],
[3477691001,19,4,-4,62,"#e2fcfc",211,86,41],
[3487621315,-28,4,0,45,"#d0fcfe",208,87,35],
[3563939883,-28,9,-4,110,"#c2cfd1",311,96,28],
[3593364333,19,0,0,59,"#f2b3c0",268,110,50],
[3605031593,-74,0,0,81,"#ff647c",307,113,53],
[3623255363,-94,9,9,86,"#ff6e81",249,88,17],
[3662739285,-8,0,0,75,"#ff5b76",277,91,28],
[3624433331,38,0,0,80,"#ff5b7b",308,109,53],
[3638508973,19,0,-4,69,"#ff7593",275,96,34],
[3624093269,-8,0,-4,93,"#ff5f7a",280,106,50],
[3634680455,-54,4,0,89,"#ff667f",280,93,32],
[3667782127,-28,0,4,74,"#ff5f7f",249,102,53],
[3683141417,19,4,-4,63,"#ff789c",273,93,29],
[3689058727,38,0,0,92,"#d0feff",227,72,12],
[3690342537,19,0,0,57,"#def9ff",180,62,3],
[3697612645,-47,0,0,90,"#bef7ff",192,71,21],
[3693699005,-47,4,0,55,"#d0f7ff",181,81,33],
[3697920811,-6,0,0,113,"#b5f3ff",195,67,18],
[3697460581,-8,4,0,115,"#affcff",197,70,8],
[3695218599,-28,0,-4,105,"#9ffcff",193,64,5],
[3691025081,-6,0,0,59,"#dff9ff",181,56,0],
[3831472049,-8,0,4,120,"#d6dfd5",318,85,10],
[3851307951,-54,0,0,113,"#d6b0b9",314,114,48],
[3853133795,-54,0,0,122,"#d6c3cc",320,117,54],
[3888419839,-54,0,0,97,"#d6c2bd",317,102,24],
[3858547259,-94,-9,4,116,"#d6c1cb",289,92,28],
[3885709935,-54,0,0,87,"#ff5973",278,116,47],
[3879998019,38,-4,0,91,"#ff5874",280,117,64],
[3863494883,-54,0,4,86,"#ff617c",278,117,55],
[3839203503,-28,4,4,66,"#ff5871",304,109,46],
[3911975961,19,0,4,77,"#ff6c84",307,94,42],
[3931883159,38,0,0,59,"#e299b8",180,73,24],
[3953528973,-6,0,0,68,"#d398b8",185,65,14],
[3939318653,-6,0,0,83,"#cba0b8",188,61,7],
[3935008575,38,4,0,88,"#e299b8",187,69,13],
[3986175575,38,0,4,49,"#7df2ff",176,67,12],
[3999222895,38,0,0,90,"#97fbff",193,58,1],
[4068657655,-54,0,0,67,"#ff516d",285,97,19],
[4072904011,-28,0,4,63,"#ff5673",307,117,61],
[4076183987,-28,-4,0,67,"#ff5570",220,107,47],
[4091425935,-28,0,4,65,"#ff758f",286,90,21],
[4096940929,-74,9,0,62,"#ff4a6e",281,74,4],
[4098394623,-94,-9,9,74,"#ff5178",307,100,38],
[4111338553,19,-9,-9,63,"#ff5e84",275,108,53],
[4105404231,-54,0,0,64,"#ff7392",306,106,47],
[4150523565,-74,-9,0,62,"#ff90ac",119,83,8],
[407499597,19,0,0,90,"#ff4267",219,129,70],
[419884541,19,4,0,88,"#ff3666",219,118,62],
[432834205,19,0,4,70,"#ff3664",278,125,67],
[428621917,19,0,0,54,"#ff6383",268,130,72],
[415716959,-28,0,0,89,"#ff3b6b",220,128,72],
[404453641,19,0,0,67,"#ff6083",155,100,42],
[446212825,19,0,0,78,"#ff5182",286,86,29],
[454700691,-94,-4,0,77,"#ff4d79",287,103,46],
[748279443,-54,0,0,68,"#756fff",277,101,44],
[738265405,-8,0,0,65,"#6570ff",289,105,35],
[775367455,-54,0,0,73,"#6e7bff",291,117,51],
[802419311,-54,-4,0,65,"#6d75ff",284,112,47],
[754300523,-54,0,0,60,"#626bff",245,92,12],
[802858077,-8,0,-4,64,"#7375ff",289,103,37],
[797878651,-54,0,-4,74,"#6d79ff",290,103,44],
[776918435,12,0,0,64,"#6d79ff",289,106,52],
[811752257,-8,0,0,79,"#5d81ff",252,80,5],
[951371793,-8,0,-4,75,"#6b7bff",296,108,40],
[967748585,-8,0,0,75,"#7973ff",291,96,32],
[988516729,-8,0,0,67,"#6c70ff",289,107,42],
[970478019,-54,0,0,75,"#7a7dff",296,108,46],
[948508149,-8,0,0,64,"#6d75ff",290,117,58],
[961921375,-54,0,0,71,"#6f80ff",250,92,15],
[947487079,-54,0,0,61,"#6c7aff",285,114,58],
[948812903,-54,0,-4,62,"#6270ff",283,116,48],
[992768503,-54,0,0,62,"#6572ff",287,97,17],
[1126363315,-54,0,0,69,"#7875ff",284,127,69],
[1136271725,-8,0,0,79,"#7974ff",296,99,32],
[1123127863,-54,0,0,62,"#6e6dff",287,119,60],
[1125720275,-54,0,0,80,"#757dff",297,104,37],
[1098810275,-54,4,0,62,"#6a6eff",276,109,39],
[1136673481,-74,0,0,74,"#7a88ff",252,99,28],
[1154018203,-54,-4,-4,68,"#757bff",291,113,55],
[1161415939,-54,0,0,69,"#7c79ff",294,99,37],
[1187236817,-8,-4,0,64,"#636fff",237,88,13],
[1283054667,38,-4,4,87,"#bc9ae8",189,106,41],
[1307132011,38,-9,4,74,"#bc70cc",241,97,30],
[1281579557,19,4,-4,73,"#ff85b2",286,84,7],
[1303551295,38,-4,-4,72,"#ff84c9",185,97,32],
[1291710135,38,0,-9,69,"#ff7dc3",235,95,24],
[1329398177,19,-4,0,71,"#ff8cb7",153,86,6],
[1301773523,-28,-4,0,81,"#ffa6d9",185,109,42],
[1336660683,-28,-4,4,70,"#ff9ec9",231,108,47],
[1356276895,-6,0,0,73,"#ff97d6",288,56,1],
[1418279781,-8,-4,0,87,"#ff7dc5",125,75,16],
[1470823117,58,9,0,79,"#ffa2d3",186,109,50],
[1463028247,38,0,-4,70,"#ffa0d9",185,107,39],
[1443956999,38,0,-9,70,"#ff7ebe",241,94,23],
[1447987863,38,4,-4,70,"#ff9ad8",183,108,50],
[1436530919,38,0,0,58,"#ff9ccc",231,109,38],
[1459140601,19,0,-4,74,"#ff476a",293,87,7],
[1436517409,19,-4,4,87,"#ff516e",293,92,12],
[1492247211,38,0,0,81,"#ff4a69",292,108,47],
[1495591949,-8,-4,0,71,"#ff3358",296,79,4],
[1835311433,-8,-4,-4,74,"#ff60a9",275,93,29],
[1823552567,38,0,-4,75,"#ffc6de",183,115,53],
[1856959967,-28,-4,-4,63,"#ff8da2",274,102,42],
[1860010799,38,0,0,65,"#ff779e",218,90,9],
[1831425833,19,0,0,76,"#ff778a",279,81,6],
[1815291891,38,-4,-4,79,"#ff6aa7",252,92,17],
[1832153187,-28,9,-4,75,"#ff909f",242,102,37],
[1838899197,58,4,0,80,"#ff5e82",281,103,33],
[1817767473,-8,0,0,69,"#ff4768",290,87,14],
[1847090761,-6,0,0,94,"#ff4363",191,52,0],
[1874645213,-8,-4,9,74,"#ff4a6a",185,60,1],
[1987718907,-54,4,-4,95,"#b14895",262,84,15],
[1997451393,-8,4,0,109,"#558bff",298,88,13],
[1970965051,38,0,0,80,"#4e7eff",306,108,33],
[1990125501,-8,0,0,91,"#7e6fff",312,105,36],
[1996204409,-8,-4,0,107,"#4a85ff",321,84,11],
[2048208059,-54,0,-4,89,"#7870ff",302,120,66],
[2036271389,-74,0,-4,94,"#5484ff",314,105,35],
[2035900607,-54,0,0,99,"#5481ff",317,104,36],
[2028927637,-6,-4,9,100,"#8372ff",317,86,24],
[2167972601,19,0,0,66,"#c644f4",152,64,4],
[2153927475,12,0,4,89,"#6b7aff",315,82,29],
[2174593397,-8,0,0,101,"#5b84ff",316,101,53],
[2164158581,-6,0,-9,102,"#5389ff",321,75,25],
[2209127085,-8,4,-4,87,"#5d7aff",311,101,34],
[2203745689,-6,0,0,99,"#6480ff",288,76,31],
[2208378819,-54,0,4,95,"#876fff",310,72,21],
[2191910013,-8,0,0,92,"#568bff",319,107,56],
[2203925691,38,0,4,95,"#767dff",314,88,36],
[2241934269,-6,0,0,109,"#a888ff",316,60,11],
[2340922815,38,0,0,102,"#d250b4",319,117,62],
[2341057817,-8,-4,0,108,"#cc55b4",318,116,61],
[2317949889,-6,0,0,97,"#ed47b4",309,62,16],
[2313771153,58,0,0,81,"#d94cb4",307,114,71],
[2358663061,-74,-9,-4,85,"#c446b4",312,96,54],
[2380292695,-6,0,0,96,"#c043b4",314,64,15],
[2377363105,-6,0,0,97,"#c445b4",315,73,30],
[2399994561,-8,-4,0,85,"#c549b4",305,95,31],
[2403661053,-6,0,0,91,"#ff2292",287,60,13],
[2521454175,-54,0,0,112,"#d141b4",196,73,21],
[2525461657,-6,0,0,109,"#d048b4",285,80,36],
[2542705943,-6,0,0,102,"#7d8cff",319,66,15],
[2501073025,-6,0,0,106,"#bc54d4",320,79,38],
[2501623525,-74,0,0,90,"#bc4ec3",287,90,46],
[2553655197,-8,-4,0,109,"#847dff",300,78,12],
[2574070729,19,0,-9,104,"#9a71ff",323,79,26],
[2563126989,19,-4,-4,108,"#bc5bea",287,91,38],
[2692828135,-6,0,0,74,"#ff5667",295,62,16],
[2708156809,19,0,4,96,"#ff5f6c",314,93,36],
[2709981493,-110,0,4,69,"#ff7579",293,90,38],
[2703997521,-6,0,0,82,"#ff496a",303,85,47],
[2698941545,-6,0,0,99,"#ff4b68",298,68,23],
[2740760543,-6,0,0,92,"#ff4263",308,63,17],
[2688581093,19,0,0,87,"#ff5a6a",301,95,47],
[2731749265,-110,4,0,88,"#ff5671",306,116,73],
[2700806031,78,0,-4,79,"#ff5e6d",299,90,39],
[2753789577,-6,0,0,88,"#ff4b66",275,74,36],
[2801024831,78,0,0,102,"#ff5467",303,113,74],
[2817958189,-6,0,0,47,"#ff6e7b",259,116,96],
[2814027693,-6,0,0,85,"#ff5f73",304,116,98],
[2828978585,-6,0,0,107,"#ff536b",319,86,53],
[2824334827,-6,0,0,77,"#ff757a",293,106,76],
[2932888013,-6,0,0,87,"#ff8f89",252,83,47],
[2951268953,-6,0,0,84,"#ff8985",300,108,84],
[3023516805,-6,0,0,95,"#ff7a7b",161,55,8],
[3034995149,19,0,4,34,"#ffa184",190,81,31],
[3035018239,-6,0,0,93,"#ff757a",262,78,33],
[3077676255,38,0,0,109,"#a8ffa3",306,92,34],
[3081169699,-28,0,0,46,"#f4d4a6",197,72,10],
[3163858273,-6,0,0,99,"#baeda7",257,90,53],
[3188746705,-6,0,0,64,"#ffe0a7",216,77,37],
[3175971959,-54,-4,0,103,"#bad79c",194,69,9],
[3183458627,-6,0,0,69,"#baeba7",245,76,29],
[3167835549,-8,0,0,99,"#a7ffa8",308,88,45],
[3178378751,-54,0,0,71,"#bafaaf",252,109,76],
[3170520907,-54,0,0,108,"#77f391",134,69,0],
[3215766599,-54,0,0,94,"#77fb92",130,65,3],
[3182689427,38,0,0,75,"#baf8ad",295,83,39],
[3194921771,-54,0,-4,102,"#badca1",326,77,12],
[3216676113,-8,0,0,96,"#baeaa9",304,100,53],
[3232167499,-28,0,0,117,"#badda7",311,76,19],
[3294941561,58,0,-9,85,"#bad79d",304,114,69],
[3292061379,38,0,4,93,"#bad79b",308,104,45],
[3289897849,-110,-9,0,34,"#fdf7d0",253,116,78],
[3312140511,-54,0,0,41,"#ffab92",260,91,35],
[3351905013,-6,9,9,115,"#ff4b34",131,61,4],
[3302398795,-28,0,0,98,"#ffd2b5",165,69,7],
[3355438067,-54,4,9,58,"#ffdcac",267,107,68],
[3312574077,-6,0,0,35,"#e8e296",252,84,44],
[3333075407,-54,0,0,42,"#ffe4b1",260,100,64],
[3347609093,58,0,-4,83,"#f8fdd3",303,118,75],
[3346254765,58,0,-4,120,"#ffa08a",137,77,12],
[3363273539,38,0,0,92,"#f0fdcd",306,99,47],
[3393169861,-6,4,-9,104,"#e1fdbf",301,81,32],
[3355447719,38,0,0,43,"#d8ffb0",196,91,45],
[3412889117,-6,0,0,90,"#e2fdc7",295,102,75],
[3420198341,-6,0,0,78,"#fdfdd3",291,97,69],
[3390696513,-8,0,9,32,"#f6f4ae",250,90,29],
[3423163205,-6,0,0,105,"#f8fdd0",285,79,43],
[3506322161,-6,0,0,44,"#ff737a",207,71,29],
[3530525469,-6,0,0,87,"#ffb9b4",281,68,21],
[3499543771,38,0,0,99,"#ff6c83",132,81,14],
[3538483517,-8,-4,4,114,"#ff2438",168,88,18],
[3556422101,-8,0,-4,149,"#ff1735",143,78,14],
[3587862147,-28,-4,0,96,"#ff165e",133,75,14],
[3606193855,-6,0,0,76,"#ff207a",250,52,0],
[3647295881,-6,0,0,74,"#ff2078",188,55,0],
[3636005463,-54,0,4,46,"#ff2a60",201,67,12],
[3625139707,-6,0,0,67,"#ff267e",310,60,4],
[3640590717,-6,0,0,89,"#ff247d",222,59,3],
[3673686027,-6,0,0,113,"#ff1f78",131,51,0],
[3632069367,-6,0,0,93,"#ff1e77",129,54,0],
[3643065617,-6,0,0,109,"#ff1f79",165,57,2],
[3672114939,-6,0,0,75,"#ff1b33",124,52,0],
[3711546761,-8,-9,9,44,"#ff1b2c",115,60,0],
[3691250979,-6,0,0,40,"#ff213d",205,58,4],
[3696537643,-54,-4,0,101,"#ff1b34",132,64,0],
[3738172149,-8,4,9,36,"#ff2f65",267,65,9],
[3764666607,-54,0,0,68,"#ff347e",122,63,0],
[3758208871,-54,0,0,36,"#ff226f",112,59,0],
[3809251659,78,0,4,55,"#ff1b3e",118,59,0],
[3819420725,-6,0,4,75,"#ff1b33",124,68,0],
[3874201171,-54,0,0,73,"#ff1b68",124,63,0],
[3889735063,-54,0,0,44,"#ff4684",148,59,0],
[3911982891,-6,0,0,50,"#ff1b51",118,55,0],
[303473470,19,0,0,35,"#ddf4ff",259,80,4],
[281586422,19,4,0,50,"#dcf7ff",266,76,1],
[276460510,19,0,0,38,"#daf3ff",259,87,17],
[298340846,19,0,0,37,"#d9f3ff",260,78,5],
[272026034,-47,0,0,42,"#ddf7ff",114,75,0],
[282996804,38,0,0,49,"#fffaed",116,75,2],
[320978044,-94,0,4,49,"#fffaed",116,75,1],
[273246622,58,0,0,43,"#fffaed",115,67,3],
[303567910,19,0,0,43,"#edf6f8",115,74,8],
[357188386,19,0,0,43,"#e9f7f8",266,86,26],
[389350468,104,-4,0,43,"#eff7f8",115,67,12],
[394254722,-6,0,0,47,"#ebf2f8",262,70,20],
[351363458,-6,0,0,43,"#f2f6f8",260,67,17],
[396412294,-110,0,4,43,"#e2f1f8",207,67,12],
[383591726,85,0,-4,52,"#eef3f8",268,66,10],
[354301886,-8,0,-4,56,"#f2f4f8",264,82,31],
[389985014,-6,0,0,59,"#f1f5f8",267,64,17],
[420464998,-6,0,0,38,"#ebf8f8",260,108,85],
[499437678,-74,-4,0,45,"#ebf6f8",260,103,52],
[513708302,19,0,0,56,"#e4f3f8",207,68,13],
[536697320,-6,0,0,57,"#e8eef8",265,73,26],
[515053122,19,4,0,44,"#eff6f8",268,71,15],
[490982450,-6,0,0,37,"#edf2f8",207,75,33],
[511833746,-8,0,0,43,"#edf5f8",115,68,16],
[546157590,-6,0,0,40,"#e4f3f8",260,101,73],
[594453754,19,4,0,36,"#e5f6f8",260,91,36],
[624516282,58,0,-4,48,"#ebf3f8",264,79,23],
[633054238,19,0,0,55,"#e5edf8",270,80,19],
[642453406,-8,0,0,61,"#edf4f8",269,91,36],
[635792352,38,-4,0,53,"#ebf3f8",268,74,23],
[620042514,-6,0,0,52,"#ecf1f8",268,64,20],
[650941972,38,0,-4,43,"#e2f0f8",267,75,7],
[654286902,-6,0,0,45,"#e8edf8",265,88,51],
[653867392,-6,0,0,43,"#ebf1f8",210,81,42],
[643280218,-6,0,0,53,"#f6f4f8",268,62,14],
[765802228,38,0,0,54,"#ffedf7",211,95,54],
[742419174,-6,0,0,41,"#f5f3f8",209,75,31],
[755822638,-6,0,0,55,"#f0eef8",268,71,27],
[748174488,-28,-4,0,62,"#f9f1f8",179,73,14],
[744241064,38,0,0,61,"#e4e8f8",268,78,16],
[783173338,19,0,0,50,"#ffeff6",302,81,24],
[751244876,104,4,-4,55,"#faebf8",267,80,28],
[790522572,-28,0,0,46,"#ffeef2",302,77,17],
[824496678,-6,0,0,48,"#ffcfd6",268,72,28],
[866313846,19,4,4,52,"#ff90a8",271,78,7],
[856451822,19,0,0,60,"#e495b8",274,99,44],
[846864470,19,0,0,46,"#ff80a1",269,84,19],
[860870212,-54,0,0,49,"#ff7fa3",271,77,21],
[831707232,-28,0,4,48,"#ff456b",269,62,1],
[835137698,-110,0,4,61,"#ff4168",274,77,4],
[889463700,38,0,0,52,"#ff7493",272,91,37],
[893504628,-6,0,4,58,"#ff7b9d",270,75,12],
[897696588,38,4,0,46,"#ff7993",270,85,26],
[978210364,38,0,0,51,"#ff466e",149,76,1],
[1003530678,19,0,0,63,"#ff708f",274,87,22],
[944891350,-110,0,0,46,"#ff8395",215,83,15],
[999426288,38,-4,-4,53,"#ff7997",272,90,34],
[994978592,-28,-4,0,53,"#ff7ea0",269,73,7],
[976550202,19,0,0,48,"#ff7c9d",269,80,22],
[1000543890,19,0,0,50,"#ff7596",216,82,19],
[961291588,-28,0,0,46,"#ff4c6f",179,71,2],
[1001348126,-110,0,0,46,"#ff87b0",303,102,48],
[1045317672,-6,0,0,58,"#ff6f8e",119,64,12],
[1097102076,38,0,0,62,"#ff4a71",182,79,4],
[1078324750,19,0,0,59,"#ff83a5",223,93,35],
[1086700398,19,0,0,52,"#ff85a7",267,88,23],
[1130206358,19,0,0,51,"#ff93a6",210,77,8],
[1076498098,19,0,0,57,"#ff84a9",216,78,9],
[1093387504,-54,0,0,53,"#ff80a3",212,88,26],
[1116136212,38,0,0,52,"#ff90b2",181,79,13],
[1131734892,38,0,0,48,"#ff80a0",269,88,23],
[2041914264,38,4,0,117,"#ff70b0",326,134,75],
[2027063192,38,-9,-4,110,"#ff5f9e",326,120,60],
[2019800456,-94,-9,0,105,"#ff539f",328,116,48],
[2019213788,-54,0,0,91,"#ffb8a7",308,129,67],
[2129196152,38,0,-4,128,"#ff5e8b",230,83,14],
[2132726736,38,4,0,106,"#ff5788",320,92,28],
[2098499736,38,9,-9,89,"#ffb585",314,91,30],
[2104069410,-47,9,4,141,"#ffb285",324,82,20],
[2189074216,38,0,0,116,"#ffab88",231,69,12],
[2190608956,-28,0,0,89,"#ffab89",223,74,14],
[2192253628,-28,0,4,142,"#ff5282",231,72,9],
[2260592068,-6,0,0,111,"#ff2875",197,64,12],
[2291867076,38,0,4,113,"#98efa5",327,115,38],
[2331584760,-94,-4,-4,105,"#98d8a0",326,116,43],
[2348522514,-47,-9,-9,126,"#98daa8",333,118,52],
[2346088486,-8,-4,0,117,"#98efa9",321,91,31],
[2344708184,-54,0,0,117,"#98f5b6",324,134,76],
[2374920766,19,0,4,109,"#ff9e78",231,83,8],
[2431491530,19,4,0,120,"#98d98f",293,86,19],
[2429718692,-28,-9,4,120,"#98e390",261,81,21],
[2486711616,-28,0,0,143,"#77eb8c",200,69,5],
[2745751890,-6,0,0,118,"#f8cb8a",137,54,0],
[2766825306,19,0,0,79,"#fde4a7",305,109,44],
[2795853354,-8,4,4,85,"#b2ffac",299,100,37],
[2798481868,38,0,4,87,"#acffa7",303,97,30],
[3458891616,-54,0,0,50,"#ff8b8b",268,65,1],
[3431698492,-54,0,0,79,"#ff9cd2",296,92,37],
[3449244244,38,0,0,69,"#ffa3d1",288,112,71],
[3428333876,-54,0,0,72,"#ffb4d8",287,78,23],
[3452350946,19,-4,0,64,"#ff90d3",290,103,54],
[3481454204,-54,0,0,72,"#ffb4db",291,117,68],
[3489284140,-6,0,0,65,"#ffbedb",287,95,66],
[3533630402,-47,0,-4,68,"#ffb9d8",287,98,46],
[3497656778,-8,0,0,70,"#ffadd1",247,80,31],
[3544044172,-54,0,0,77,"#ffb3da",290,114,75],
[3594762800,-54,0,0,57,"#ffcec4",270,83,16],
[3561968612,-54,0,0,77,"#ff97da",295,63,4],
[3604585394,-8,0,-4,83,"#ffb7d5",292,99,53],
[3612983280,-6,9,0,53,"#ffcdc3",273,90,39],
[3570445168,-54,0,0,71,"#ffd0ce",224,112,61],
[3563249260,-54,0,0,69,"#ffb8de",291,85,28],
[3597048180,-54,0,0,73,"#ffb4dd",286,85,39],
[3622236582,-8,0,0,80,"#ffafdc",289,103,60],
[3625746640,-54,0,0,86,"#ffedef",298,78,8],
[3646658790,19,0,0,65,"#ffbed3",291,95,31],
[3664458010,-74,9,9,83,"#ffcfd4",302,90,33],
[3672042084,-54,0,-4,70,"#ffdde3",288,102,55],
[3668452996,-54,4,0,84,"#ffe3e0",291,105,64],
[3680181020,-54,4,-4,87,"#ffe4e7",301,96,49],
[3652992348,-54,0,0,74,"#ffeee2",292,65,3],
[3738939914,-6,0,0,86,"#ffe2dd",296,69,28],
[3718465700,-54,0,0,71,"#ffc4d1",255,87,41],
[3726021276,-54,0,0,110,"#fff1e7",315,65,5],
[3731769420,-54,0,0,104,"#ffe2e3",302,82,21],
[3751161308,-6,0,0,93,"#ffddde",299,93,56],
[3740466670,-8,0,0,71,"#ffd4d8",286,78,29],
[3740558252,-6,0,0,71,"#fff4ec",288,58,3],
[3744807008,-54,0,0,65,"#fff1e7",291,67,4],
[3769310708,-54,0,0,71,"#ffe2e3",293,86,42],
[3762687200,-54,0,-4,75,"#ffe5e8",295,112,66],
[3761930872,78,4,-4,76,"#ffe9e8",293,87,38],
[3796257792,38,0,0,79,"#ffefef",299,96,32],
[3811888816,-6,0,0,75,"#fff1e8",124,59,5],
[3769417072,-54,-4,-4,67,"#ffe1d8",284,76,16],
[3799947938,-8,0,0,72,"#ffebec",294,91,40],
[3769525036,-54,0,0,77,"#fff2e6",296,68,5],
[3846665324,-54,0,9,83,"#ffdedc",291,75,21],
[3847796038,-6,-9,4,76,"#ffe9ea",283,111,71],
[3889661276,-54,0,0,54,"#ffcfd7",269,79,20],
[3827193932,-54,0,-4,44,"#ffdcd8",256,75,10],
[3888779392,-54,4,-4,95,"#ffe8e7",294,79,14],
[3847285440,-54,-4,-4,65,"#ffe6e6",309,89,38],
[3856041740,-54,0,0,63,"#ffedf2",307,88,30],
[3910063592,-54,0,0,75,"#ffebf1",309,93,38],
[3913965768,-54,0,0,81,"#ffeaec",296,82,32],
[3918846580,-94,-4,4,89,"#ffedf3",281,80,31],
[3913365262,-8,0,0,75,"#ffecf8",309,96,54],
[3906287696,-54,0,0,84,"#ffeef2",280,76,23],
[3911826544,-54,0,0,95,"#f8ebf8",281,106,55],
[3942799492,-54,0,0,34,"#fbe3fc",266,84,33],
[3900746176,-54,0,0,55,"#ffeafa",209,91,16],
[3952231148,-28,0,0,80,"#e9e0f8",249,112,55],
[3956334300,-54,0,9,81,"#fdebf8",217,102,58],
[3950938694,-8,0,0,80,"#f3ebf8",216,110,43],
[3932292822,-8,4,0,59,"#ffebf8",245,92,40],
[3935434290,-110,-9,9,86,"#feebf8",251,81,33],
[3933687218,-110,0,0,71,"#f1e4f8",215,101,46],
[3919753218,-47,0,0,81,"#fdedf8",216,83,31],
[3930352052,12,0,0,70,"#f5e8f8",215,106,56],
[4005789988,38,4,-4,72,"#fef5f1",154,70,3],
[3999967756,-28,0,0,55,"#fecafc",149,72,15],
[3973378420,-28,-4,0,65,"#fff4ed",155,66,0],
[4000219544,-28,4,4,63,"#ffeaf7",153,71,9],
[4002459348,-28,0,4,49,"#fcb5cb",145,66,9],
[4151437842,-110,4,0,44,"#eeddff",239,101,36],
[4109364912,-54,0,0,59,"#e3d6ff",209,117,50],
[4122645722,-8,0,0,60,"#f5e4ff",211,125,67],
[4105630546,-8,0,0,58,"#e6d8ff",211,121,56],
[4111885164,-54,0,0,76,"#8da4ff",250,112,44],
[4155588276,-54,0,0,62,"#f6e6ff",210,115,46],
[4104040134,-8,0,0,76,"#9aa6ff",248,92,15],
[4106395894,-8,0,0,79,"#94a5ff",217,121,62],
[4124575656,-54,0,0,85,"#94abff",218,99,28],
[4160977092,-28,0,0,35,"#fccafd",144,70,6],
[4180797228,-28,9,-4,85,"#7691ff",159,66,0],
[4188106062,19,0,4,85,"#8ea1ff",158,76,8],
[4182800632,-28,0,0,39,"#ffe8eb",114,63,1],
[4178169144,-28,0,0,48,"#ffdbe9",116,70,2],
[4281162320,-54,0,0,81,"#8aa2ff",220,113,46],
[4263274992,-54,0,0,76,"#acb8ff",218,120,51],
[4253363944,-54,0,0,80,"#b1beff",250,112,38],
[4293545666,-8,0,0,75,"#8fa9ff",220,108,42],
[18900044,-54,0,0,82,"#92a2ff",220,103,28],
[24444140,-54,0,0,74,"#98a8ff",220,114,48],
[39722956,-54,0,-4,71,"#b7c1fb",217,97,16],
[16533982,-74,0,0,84,"#98a7ff",220,107,41],
[30041688,-28,0,4,73,"#a3b2ff",249,115,67],
[56178072,38,4,-4,91,"#9ba4fd",160,72,8],
[52098644,-28,0,-4,105,"#7b97fd",160,69,0],
[54045948,-28,0,4,91,"#7291ff",161,67,1],
[18572756,38,4,0,89,"#7196ff",161,68,0],
[41286022,19,9,-4,94,"#8896ff",158,72,10],
[33818414,19,0,0,74,"#9ba1f4",159,74,11],
[1310031806,19,0,0,84,"#f1ff93",188,110,34],
[1306198032,38,0,0,88,"#f3ab89",190,112,41],
[1291085842,19,9,0,81,"#e4ffa1",192,103,30],
[1296432842,-74,0,0,86,"#eaff9a",188,104,33],
[1292113288,-28,0,0,93,"#ffa196",268,90,13],
[1305235512,-94,-4,-4,96,"#eaffa2",188,92,26],
[1454473854,19,0,0,90,"#eeffa7",188,103,29],
[1455663036,-28,-4,0,83,"#e2ff96",190,105,29],
[1436605032,-28,4,0,90,"#e2ff8b",196,101,32],
[1502291650,19,-9,-9,97,"#dfffae",192,94,33],
[1654864518,19,0,0,72,"#deff8d",189,97,16],
[1662874640,-28,0,4,89,"#dfff8c",187,111,43],
[1641472970,19,0,4,74,"#ddffa6",190,104,34],
[1622447848,-54,4,0,74,"#d9ff8f",188,107,28],
[1639284850,58,4,0,99,"#dcff84",196,67,3],
[1637884628,38,-4,0,84,"#e4ffa3",190,105,32],
[1612799492,38,-9,-4,88,"#e0ff9a",190,102,29],
[1790261178,19,-4,4,95,"#d7ff91",192,108,36],
[1766694042,19,4,4,85,"#f8f395",281,113,39],
[1784283386,-110,9,9,109,"#a8ff96",195,97,23],
[1802751356,-28,4,4,101,"#9dffa2",191,106,33],
[1828319204,-54,-4,-4,82,"#d9ff9c",190,113,50],
[1819210128,-28,4,0,97,"#e3ff9d",192,102,30],
[1946182992,78,4,-4,79,"#ff997a",304,132,73],
[1961733148,-54,-4,-4,86,"#ff997a",304,129,67],
[1967079326,-8,0,-4,74,"#ff465d",299,131,81],
[1982724610,19,-4,0,83,"#ff4c59",300,138,82],
[1993192074,-8,-4,0,82,"#ff4d63",301,140,92],
[2012020002,-8,9,0,80,"#ff4964",302,117,67],
[1948157434,58,0,0,75,"#ff8e6a",252,97,24],
[2003693222,-8,0,0,76,"#ff445a",299,140,94],
[1955736176,-28,-4,4,73,"#ff4251",299,135,79],
[2136621594,19,0,0,78,"#ff9161",302,140,98],
[2124708962,19,0,0,81,"#ff9263",282,120,64],
[2167026132,38,0,9,79,"#ff9561",283,110,56],
[2160745662,19,0,0,79,"#ff9261",300,133,94],
[2178508262,19,0,0,75,"#ff9061",300,134,85],
[2181308022,19,0,4,77,"#ff8c5e",283,125,70],
[2179246398,-8,0,0,84,"#ff967c",251,131,82],
[2158110416,-54,0,0,86,"#ff935f",302,129,75],
[2226414332,-6,0,0,116,"#ff9589",276,68,19],
[2316302574,19,0,0,74,"#ff4e67",299,133,81],
[2322441454,19,4,0,79,"#ff475d",300,140,100],
[2340283470,19,0,0,74,"#ff455e",299,139,92],
[2346736856,-94,-9,0,83,"#ff485d",251,121,71],
[2338651408,-28,0,0,81,"#ff475a",301,140,92],
[2328177658,19,0,0,79,"#ff4c5e",252,127,68],
[2315134824,-54,0,0,73,"#ff916a",299,105,38],
[2308332098,-8,9,4,73,"#ff8e69",299,121,75],
[2517937620,78,0,4,109,"#ff8b70",322,89,17],
[2505298216,38,-9,4,74,"#ff8858",299,124,77],
[2485122258,19,0,0,83,"#ff9161",283,132,84],
[2525220746,19,-9,-9,82,"#ff8352",313,126,73],
[2486724820,-28,0,0,78,"#ff8f5d",299,138,98],
[2502985788,-28,0,0,73,"#ff8754",282,138,96],
[2495510702,-74,0,0,80,"#ff9374",252,132,81],
[2515483118,-8,0,0,81,"#ff9258",302,130,84],
[2881838090,-8,0,0,120,"#ffa28b",327,129,83],
[2859830324,12,0,-4,110,"#ffb0b4",315,126,80],
[2860992836,-54,0,0,115,"#ff987b",327,112,63],
[2872189438,-8,0,0,127,"#ffa791",320,119,61],
[2874826480,-54,0,0,117,"#ff9d7b",329,132,86],
[2859304048,-54,0,-4,107,"#ffa6aa",311,122,71],
[2848578898,-8,0,0,107,"#f3abcb",313,90,24],
[2851402972,-54,0,0,113,"#ffabb9",313,115,59],
[2892264634,-74,-4,0,113,"#ffa888",321,98,32],
[2938953270,-8,0,0,86,"#ffaaa4",299,87,39],
[2926018964,38,0,0,88,"#ffc08d",304,61,3],
[2950578388,38,0,0,79,"#ffa093",302,76,26],
[2944499164,-6,0,0,104,"#ffa78f",320,75,28],
[2972795858,-6,0,0,136,"#ff9d7e",328,75,36],
[3040042548,-54,4,0,103,"#ff9a80",320,127,79],
[3041727728,-54,0,-4,124,"#ffa07c",330,125,78],
[3029411592,-54,9,-4,113,"#ffa8aa",322,113,60],
[3084048780,-54,0,0,103,"#ffa6b4",311,92,22],
[3049658456,-54,0,0,123,"#ffa57e",317,111,49],
[3033151480,-54,0,0,107,"#ff9e84",324,135,91],
[3032171592,-54,0,0,120,"#ff9d81",323,130,91],
[3068198932,-54,0,0,128,"#ff9c7a",330,127,80],
[3033163292,-54,0,0,109,"#ff997f",317,128,79],
[3080989408,38,0,0,96,"#ffb5af",304,79,30],
[3114486400,-28,0,4,82,"#ffa7a0",304,100,60],
[3109013474,-47,0,0,82,"#ffa19d",258,77,29],
[3132092412,-54,0,0,118,"#fba596",319,92,25],
[3214603516,-54,0,0,122,"#ff9c79",292,126,82],
[3189698436,-54,0,0,124,"#ff9f7b",292,119,77],
[3224336318,-8,0,0,95,"#ffac8c",289,93,27],
[3260892966,-8,0,0,103,"#ff9d92",321,94,29],
[3235798548,-54,0,0,116,"#ff9d76",317,137,88],
[3242564188,-54,0,0,115,"#ff997e",290,126,75],
[3239234566,-8,0,0,119,"#ff9b7b",261,119,65],
[3225242522,-8,0,0,108,"#ff9b78",227,133,91],
[3279035700,12,0,0,110,"#ff9981",324,114,60],
[3275296178,19,0,0,94,"#ffa99c",191,87,44],
[3268741256,-28,0,-4,120,"#ffa07b",166,97,36],
[3264186956,-28,0,-4,107,"#ffa079",166,98,37],
[3257138380,38,0,0,109,"#ff9f81",226,87,46],
[3383655984,38,0,-4,105,"#ffc296",302,80,13],
[3359610556,38,0,0,85,"#d6eaf1",295,96,30],
[3388744644,38,0,-4,77,"#d3f6ff",289,93,31],
[3378795004,38,0,4,78,"#ccf9ff",124,77,7],
[3398345132,38,0,-4,44,"#fef4d8",113,78,4],
[3365298206,19,0,0,83,"#d6e8ec",291,126,83],
[3376129806,-8,-4,4,81,"#d6e5e3",291,119,62],
[3408892774,-8,0,4,82,"#d6fefb",284,98,37],
[3359999592,-94,0,4,91,"#cbf8ff",291,81,9],
[3485430808,38,0,-4,98,"#e6f6ff",299,72,21],
[3502384144,38,4,0,33,"#effafd",255,89,44],
[3534664114,58,0,0,83,"#e3f7ff",285,67,16],
[3510944274,-8,0,0,88,"#e9f9fd",311,60,4],
[3554223340,38,0,0,69,"#f1f4ff",287,99,58],
[3524856732,-6,0,0,73,"#e8f4ff",287,74,28],
[3534009044,78,-9,9,86,"#ecfaff",296,64,7],
[3546023950,-8,0,0,84,"#f4f2f4",287,111,55],
[3540286384,38,0,0,84,"#eff2ff",296,94,48],
[3578317552,38,0,0,84,"#e5f2ff",286,65,11],
[3642041008,-28,0,0,97,"#e7f7ff",296,71,21],
[3688119668,-6,0,0,97,"#eff9fe",188,57,5],
[3663770120,38,0,0,79,"#e4f7ff",218,77,31],
[3659563328,-28,0,4,82,"#e1f7ff",296,89,42],
[3738095528,38,-4,4,43,"#e9f9fe",115,63,4],
[3699178122,19,0,0,79,"#eef3ff",290,93,50],
[3694314724,38,4,4,83,"#edf5ff",287,77,26],
[3710613830,19,0,0,87,"#f8ecf5",299,109,63],
[3713573974,19,4,0,65,"#f6f0ff",290,106,69],
[3702574318,-8,0,0,46,"#e7f3ff",257,81,26],
[3693920998,58,0,0,70,"#effbff",290,78,21],
[3702319432,-6,0,0,85,"#f8e0ed",305,72,24],
[3736671538,-8,0,0,66,"#edeeff",288,115,75],
[3695642710,-6,0,0,78,"#f2fcfd",290,79,35],
[3830233776,38,0,-4,84,"#e6f3ff",298,74,21],
[3857710664,-28,0,0,97,"#f1fbff",257,69,15],
[3840523266,19,0,0,97,"#e4f2ff",298,76,28],
[3878176956,38,4,4,99,"#f8e8f0",298,79,28],
[3901541766,-110,-4,-4,80,"#f8e5ef",298,100,56],
[3916051022,19,0,0,84,"#f8edfa",298,78,29],
[3917450896,-28,-4,0,87,"#f8d9e2",298,97,56],
[3924285560,38,0,0,75,"#f8f9fd",298,68,13],
[3921047960,38,0,0,92,"#f6fcff",298,79,23],
[3933357216,38,0,0,93,"#f2fcfc",298,86,35],
[3926480248,38,0,0,85,"#ebfcfc",298,69,8],
[3911294944,38,-4,4,72,"#f8f3f7",298,116,58],
[4016566130,-6,0,0,99,"#f1fbff",298,83,41],
[3997038948,-28,0,4,93,"#e2f5ff",220,93,52],
[4018261460,-28,0,0,72,"#f0fcfe",220,76,29],
[4022943292,-28,0,4,92,"#eaf9ff",251,83,29],
[4037717460,-54,0,0,95,"#eafbff",312,65,7],
[4035001664,-54,0,0,75,"#ecf7ff",153,61,0],
[4065070636,-54,0,0,67,"#f8daeb",287,101,53],
[4069298892,-54,4,0,63,"#f8dadf",308,98,57],
[4107563504,-54,0,0,65,"#ecf7ff",291,75,15],
[4105585080,-54,-4,0,66,"#f8e2e8",248,73,20],
[4116854120,-54,0,0,71,"#f8cbd4",291,83,36],
[4105674772,-54,0,-4,72,"#ecf7ff",309,66,4],
[4110711952,-54,0,0,67,"#ecf7ff",185,59,0],
[496918596,-54,0,0,122,"#affaff",260,90,18],
[529012328,-54,0,0,101,"#a3fff9",255,87,4],
[520732932,12,0,0,114,"#bbfffd",258,87,22],
[524654706,-8,9,-4,122,"#a5faff",198,75,0],
[507233340,38,0,4,129,"#bbfeff",228,78,9],
[545308222,-6,-4,-9,118,"#9bfbff",171,75,0],
[562901936,-6,-4,-9,113,"#a6fbff",166,73,0],
[542878812,-6,-9,-9,132,"#a5fffe",198,76,3],
[538737030,-6,0,0,103,"#a7feff",164,57,1],
[541762934,-8,0,0,103,"#adfcff",166,58,0],
[544454764,-6,9,4,92,"#95ffff",162,62,0],
[720886622,-8,0,0,117,"#b4fffc",255,94,18],
[707797882,-8,4,0,129,"#befffe",259,80,10],
[716696178,-8,0,0,125,"#b6feff",258,97,29],
[708734476,-54,0,0,116,"#b8ffff",255,95,20],
[733837142,-8,0,0,108,"#b5fffd",258,96,26],
[690861110,-8,-4,0,100,"#b4fff8",255,86,9],
[706136114,-8,0,0,111,"#b2feff",258,98,32],
[779546336,-54,0,-4,123,"#b0fffd",260,91,20],
[760360146,-8,-4,0,96,"#b8faff",227,81,11],
[804630284,-6,4,-9,116,"#acfbff",166,65,0],
[800027788,-6,-9,9,94,"#a6fbff",163,69,1],
[799643588,-6,-9,-9,111,"#abfbff",165,67,3],
[779773716,-6,0,-9,107,"#a8fdff",165,66,3],
[778702916,-28,-4,4,123,"#a8fcff",195,61,1],
[778472018,-6,0,0,110,"#a7faff",164,55,0],
[772859474,-6,0,0,112,"#a5fbff",164,56,0],
[838122796,38,4,0,100,"#a7fdff",165,59,2],
[971293924,-54,0,0,111,"#bafff8",258,100,26],
[957979636,-54,0,-4,119,"#b7fffa",260,93,16],
[945168848,-54,4,4,124,"#adfffd",259,97,21],
[972014144,-54,0,0,124,"#b5fcff",288,100,34],
[960153352,-54,0,-4,112,"#b1fdff",255,96,26],
[957764180,-54,0,0,130,"#a0fcff",197,83,3],
[963297024,-54,0,0,121,"#b4f6ff",259,90,17],
[956125880,-54,0,0,105,"#b6fff0",255,93,16],
[1000214178,-8,0,0,99,"#a4faff",224,74,0],
[957149326,19,-4,0,99,"#b5ffef",260,73,6],
[965010890,-74,0,0,91,"#a9f7ff",224,75,8],
[1037240172,-6,9,4,92,"#a4fcff",164,75,4],
[1018846008,-6,4,-4,135,"#a9f9ff",168,72,0],
[1055600134,-6,0,0,106,"#acfbff",165,54,0],
[1061119798,-6,0,0,111,"#95ffff",168,54,0],
[1027026954,-6,-4,9,110,"#95ffff",164,63,0],
[1027147202,-6,9,-9,106,"#86fcff",170,67,0],
[1197865624,-54,0,0,109,"#b4fbff",314,101,24],
[1182523508,-54,0,0,105,"#bafeff",313,97,26],
[1158230006,-8,0,0,117,"#b7fff2",313,93,17],
[1188024352,-54,0,0,104,"#b4fffd",309,116,50],
[1160092968,-54,0,0,100,"#b2fff8",317,100,18],
[1190911758,-74,0,4,117,"#b7fffe",314,91,33],
[1222761766,-8,0,4,103,"#a5f2ff",310,85,17],
[1208776064,38,4,-9,100,"#aaf6ff",309,89,21],
[1220085610,-8,-4,4,109,"#a0f1ff",319,91,22],
[1214805986,-8,-4,-4,97,"#9ff5ff",305,89,21],
[1252999358,-8,0,-4,96,"#94f2ff",309,74,17],
[1280693174,-8,0,0,87,"#9fedff",309,96,45],
[1304662122,19,0,0,83,"#9aebff",222,99,51],
[1321925898,19,4,4,79,"#91f1ff",222,103,39],
[1283648588,-28,4,0,92,"#93edff",271,100,49],
[1287965876,-28,0,0,82,"#8eebff",267,105,43],
[1293111082,19,0,0,103,"#9ceeff",279,97,37],
[1286288540,38,-4,0,98,"#97edff",306,90,45],
[1312733958,-8,-9,0,87,"#affaff",307,89,24],
[1276898074,19,-4,0,79,"#90f6ff",305,82,17],
[1314398770,-8,4,0,92,"#aaf6ff",271,81,8],
[1420326208,-54,0,0,131,"#92fcff",325,104,38],
[1459727330,-74,0,-4,129,"#96ffff",323,70,12],
[1427111252,-54,-4,0,104,"#95f7ff",315,108,49],
[1423074472,-28,-4,4,115,"#9cf7ff",322,85,26],
[1439870680,-54,0,0,103,"#9dfaff",322,93,25],
[1466039356,-28,4,0,119,"#96f7ff",315,103,45],
[1459899784,-28,9,4,113,"#92f6ff",316,102,46],
[1464072288,-28,9,0,102,"#91f7ff",310,106,54],
[1468518656,-54,0,0,132,"#95f4ff",322,103,41],
[1430302376,-54,0,4,118,"#95f8ff",312,104,50],
[1694888282,-8,-4,4,95,"#84f5d1",307,95,38],
[1792642350,19,0,0,101,"#77f3d1",310,96,43],
[1775353088,38,-4,0,93,"#95d5ff",314,96,50],
[1749927216,38,-4,0,92,"#97d7ff",285,101,57],
[1759983802,19,0,0,90,"#93d7ff",316,94,42],
[1795869594,19,0,0,110,"#94dcff",322,84,15],
[1751469236,-28,0,0,94,"#93daff",289,90,40],
[1767824878,-8,0,-4,103,"#95d5ff",287,101,48],
[1759714278,58,9,-4,106,"#95d6ff",287,84,39],
[1775926592,-28,0,0,98,"#99d9ff",316,101,46],
[1913986552,-54,0,-4,122,"#96e2ff",321,88,17],
[1881853872,-54,0,0,126,"#92deff",318,105,45],
[1898380042,-8,0,0,126,"#9fdfff",321,95,31],
[1889614872,38,9,4,122,"#95dbff",329,91,25],
[1881697464,-28,0,4,121,"#95dbff",328,105,48],
[1886145626,19,-4,4,136,"#91dbff",326,100,42],
[1888176908,-94,-4,-9,134,"#95daff",324,101,38],
[1919099440,-28,-4,0,116,"#7ff4d1",319,102,50],
[1926056808,-54,0,0,117,"#74efd1",318,126,71],
[1989279572,-28,4,0,99,"#89f0d1",279,84,17],
[2000317246,19,0,0,89,"#82eeff",268,99,51],
[1990586480,38,4,0,87,"#6eedd1",270,102,59],
[1966094552,38,0,4,94,"#73f3d1",268,98,47],
[1967899800,-28,0,0,105,"#92f5ff",271,76,12],
[2010630722,-110,-4,9,98,"#74ebd1",271,100,55],
[2011015602,-8,0,0,109,"#94d5ff",316,95,44],
[1984098356,38,0,0,89,"#95d5ff",314,90,38],
[1981455772,-28,0,0,104,"#8fd4ff",282,97,50],
[2124785760,-54,0,0,100,"#99ddff",288,98,34],
[2089423600,-54,-4,0,127,"#8fe1ff",291,92,18],
[2123868300,-54,0,0,127,"#8eddff",290,107,40],
[2143009504,-54,0,0,102,"#a6dfff",258,91,19],
[2132328348,38,0,0,116,"#96d9ff",290,84,23],
[2122324228,-54,0,0,131,"#95dcff",292,105,40],
[2151712480,-28,-4,-4,123,"#9fdbff",258,90,25],
[2180794442,19,9,-4,108,"#8ad8ff",290,89,24],
[2158880900,-28,-4,-4,108,"#7bedd1",257,77,12],
[2178634320,38,9,9,119,"#7ef0d1",257,93,33],
[2323377614,-8,0,-4,86,"#ffd7a7",299,123,64],
[2330589378,19,0,0,88,"#ffd5a6",302,123,71],
[2303314618,-8,0,0,89,"#ffd49e",303,123,58],
[2336358060,-54,0,0,83,"#ffcd9f",299,128,70],
[2318147190,-8,-4,0,84,"#ffd6a2",299,124,62],
[2331230336,-94,0,-4,81,"#ffd1a4",304,118,57],
[2348968424,-28,0,0,96,"#ffdbac",299,132,80],
[2362492308,-28,0,0,93,"#ffd8a4",301,126,73],
[2376482952,-6,0,-9,78,"#d0e5d8",301,102,54],
[2490933942,19,0,-4,74,"#baefad",292,100,54],
[2485600030,19,-4,4,87,"#bae8a8",299,113,70],
[2499311670,19,0,0,78,"#bae9a8",291,122,80],
[2504804608,-28,4,0,102,"#baeead",284,125,86],
[2502445162,19,0,0,89,"#baeead",298,120,72],
[2547631118,-8,9,4,83,"#baf1a7",288,129,82],
[2491286162,19,-4,-4,73,"#baee9e",286,116,63],
[2483659274,19,0,0,73,"#bae794",288,95,26],
[2527855476,-94,-9,-4,95,"#baeea5",258,121,65],
[2568559238,-6,0,0,74,"#baffc1",244,73,29],
[2661581342,19,0,0,85,"#f8e4d6",305,116,72],
[2664295934,19,-4,0,83,"#f8e1d4",305,107,66],
[2680610640,-28,0,0,92,"#f8e7cf",305,125,73],
[2675017472,-28,-9,4,98,"#f8e8d8",305,119,69],
[2651313360,-28,4,4,84,"#f8edd4",305,107,63],
[2722059106,19,-9,-9,89,"#f8e9ce",305,113,62],
[2705367782,19,0,0,89,"#f8e8d8",305,99,50],
[2734115304,-28,0,4,94,"#f8e2c7",305,95,32],
[2687482506,-110,-4,4,82,"#f8edde",305,120,77],
[2885174532,-28,0,0,76,"#ffeddb",289,117,69],
[2854440134,19,0,0,89,"#ffe8d3",300,128,79],
[2863720384,38,-4,0,77,"#ffedde",294,117,69],
[2884912552,38,0,-4,80,"#ffeedf",291,130,86],
[2852281658,19,0,0,88,"#ffecda",312,116,63],
[2870947050,19,0,0,91,"#ffeedc",291,117,72],
[2830627642,-8,0,0,71,"#ffefdc",286,124,68],
[2885110510,-110,0,0,76,"#ffe8d7",295,96,42],
[3045767758,-8,-4,4,54,"#ffbed7",271,71,9],
[3064744854,-8,0,0,71,"#dac0f0",276,68,4],
[3034596064,-54,0,0,69,"#f5e4fe",275,77,19],
[3028741696,-54,0,0,57,"#e4cbe6",272,75,10],
[3026778512,-54,0,4,85,"#e5ceee",289,79,13],
[3051864288,-54,0,0,58,"#fdcbf0",274,80,22],
[3024924826,-8,0,0,70,"#fad1f2",280,73,11],
[3044592930,-8,0,4,49,"#f8d3ed",301,75,11],
[3038161036,-54,0,0,70,"#f1d6e8",289,76,13],
[3034098012,-54,0,0,61,"#f0c9e9",271,81,18],
[3076737604,-54,0,0,63,"#ff9c9a",119,69,2],
[3078993610,-8,4,0,74,"#ffa99e",282,72,7],
[3095339004,-54,0,0,82,"#ffa5a6",237,91,26],
[3099733248,38,0,-9,57,"#ffcab4",148,98,33],
[3147856064,-54,0,0,57,"#ffd2c9",118,87,13],
[3127731092,-28,0,0,69,"#ffbfaa",151,94,32],
[3148690264,-28,4,-4,77,"#ffc8a2",122,74,7],
[3153962568,-28,4,9,67,"#ffc3a7",122,91,24],
[3153255176,-28,0,-4,51,"#ffe4eb",117,76,7],
[3152548898,-8,0,-4,80,"#ffd9c7",307,80,11],
[3189190388,-28,4,0,55,"#ffc0a3",244,97,58],
[3195264094,-6,0,0,51,"#ffc49e",212,72,26],
[3202108776,-54,0,0,62,"#ffbda1",213,91,22],
[3259417026,-8,0,0,62,"#ffc09b",151,96,28],
[3255070204,-28,-4,4,63,"#ffc09c",121,85,21],
[3269230608,-28,0,-4,67,"#ffc09b",151,97,36],
[3268036232,-54,0,0,62,"#ffbb9b",305,82,17],
[3270720660,-28,9,-4,64,"#ffcd9c",152,65,1],
[3278982322,-8,0,0,69,"#ffc0a7",121,65,11],
[3326644966,-6,9,-4,58,"#ffc5a2",122,75,14],
[3385210664,-54,0,0,58,"#ffbea1",275,114,55],
[3364008972,-28,-4,4,68,"#ffc6ac",152,107,43],
[3384684824,-28,4,4,56,"#ffd9c9",275,106,42],
[3373098208,38,0,4,69,"#ffd1c4",152,98,32],
[3385625738,-8,4,0,69,"#ffd2c2",121,87,12],
[3366451746,-8,0,0,66,"#ffbbb7",122,80,8],
[3372834236,-28,-9,4,72,"#ffb9b3",120,88,25],
[3361692060,38,0,0,68,"#ffdcd6",152,89,28],
[3471894812,-28,0,0,66,"#ffd1bd",183,76,10],
[3454769638,19,0,-4,64,"#ffd6cd",182,69,16],
[3455298734,19,0,0,57,"#ffd2cb",245,77,29],
[3469241020,-54,0,0,57,"#ffae99",278,86,15],
[3481099040,38,4,4,61,"#ffdace",152,83,23],
[3504009596,38,-4,0,62,"#ffcabf",120,81,18],
[3520607376,-54,0,0,63,"#ffd7c8",121,75,10],
[3537097204,-6,9,-4,47,"#ffddc6",205,88,28],
[3546906638,19,9,9,77,"#ffd2c5",246,77,12],
[3618715530,-110,-4,9,63,"#ffebda",121,78,4],
[3576931388,-6,4,4,68,"#ffcabf",183,71,17],
[3571417796,-28,0,-4,55,"#ffbdb1",244,115,63],
[3609910340,-6,-9,9,81,"#ffd5c7",246,88,29],
[3599325374,-6,9,-9,69,"#ffc4bd",121,90,33],
[3639657856,-6,-4,9,72,"#ffe6dd",153,76,1],
[3636256328,38,0,0,69,"#ffc7bc",123,87,17],
[3635777944,-28,0,0,83,"#ffd5d2",216,92,26],
[3630290224,-28,-9,4,63,"#ffccc1",214,94,25],
[3661016286,19,0,0,62,"#ffd9bb",153,87,28],
[3637708174,-6,4,9,65,"#ffb391",122,87,8],
[3640215792,-28,0,9,50,"#fff1d3",117,69,0],
[3681886670,19,0,0,70,"#ffc9af",123,88,14],
[3662666446,19,0,-4,72,"#ffd5a4",123,72,0],
[3661448790,19,0,0,71,"#ffe7d1",121,73,2],
[947207656,38,0,0,81,"#9c6bda",299,79,32],
[999909914,19,0,-4,81,"#9c65d2",299,76,26],
[1005523898,19,4,4,65,"#ff2a89",287,92,46],
[956446240,-6,0,0,88,"#9c67d2",303,114,86],
[1001544262,-6,0,0,93,"#9c71e8",306,71,22],
[1009724912,-54,-4,0,86,"#9c78df",298,103,51],
[1018699844,-6,0,0,97,"#9c6bd2",268,101,72],
[1039411388,-54,0,0,96,"#9c67cd",271,113,68],
[1016215400,78,0,0,80,"#9c6dcf",299,103,64],
[1066531738,-6,0,0,81,"#9c74d1",261,74,30],
[1069303154,-6,0,0,95,"#9c78d8",304,84,45],
[1065766868,-28,0,0,91,"#9c87df",303,72,15],
[1058516876,-28,0,0,88,"#9c88f6",303,92,46],
[1042235108,-6,0,0,90,"#9c7ee7",300,86,45],
[1103255480,38,0,0,87,"#9c78ea",305,93,53],
[1102942180,38,4,-4,72,"#9c74f1",298,105,60],
[1107130304,-54,0,0,78,"#ff77a9",304,86,23],
[1101824082,-8,4,0,78,"#ff7ab3",266,122,74],
[1145256522,-8,0,0,85,"#fc9fe1",271,103,41],
[1153003002,-8,-4,0,78,"#ff80b9",266,119,67],
[1158303594,-8,0,0,99,"#ff7db8",307,94,25],
[1169245394,-8,-4,0,82,"#ff7ab4",304,114,69],
[1164093982,-8,-4,-4,109,"#ff7dc1",314,135,86],
[1201882360,-28,0,0,88,"#ff7dbd",306,90,35],
[1194618398,-8,0,0,97,"#9c66e5",297,101,42],
[1174569060,38,4,-4,98,"#7c73e5",161,64,3],
[1219283128,-28,0,0,84,"#9c68d6",299,76,23],
[1274734576,-54,0,0,77,"#ff3067",293,96,47],
[1266802784,-54,0,0,77,"#9c62c4",299,90,24],
[1226443106,-6,0,0,88,"#9c65cb",303,79,42],
[1259184182,-6,0,0,80,"#9c69d2",297,64,15],
[1267773508,-54,0,0,88,"#9c67d3",301,110,78],
[1247588448,38,0,0,86,"#9c74d2",259,103,46],
[1258387356,-54,0,-4,105,"#9c69cd",305,102,56],
[1272293248,38,0,0,82,"#7c85ee",297,59,2],
[1283187388,-54,4,0,92,"#9c79f7",301,91,33],
[1288838796,-28,0,0,70,"#ff3d80",285,79,28],
[1315577908,-28,-4,0,100,"#8f86ff",301,80,31],
[1317638742,-8,0,0,86,"#ff7cac",267,123,80],
[1371647190,-74,0,0,84,"#ff8ec1",270,113,63],
[1353337974,-8,-4,0,80,"#ff81bd",268,117,73],
[1405829202,-8,0,0,100,"#ff8ad0",314,96,35],
[1383026138,-8,-4,4,80,"#f5a1e1",306,120,61],
[1347771954,-8,0,-4,79,"#ff86bf",305,116,64],
[1391180862,19,0,0,90,"#ff44a4",258,68,13],
[1408115212,-54,0,0,92,"#ff70ab",306,89,33],
[1382141968,38,0,0,86,"#ff81bd",307,84,28],
[1383204174,-8,4,0,99,"#ff74ac",267,95,40],
[1411683448,38,0,0,107,"#f2b5e1",276,74,9],
[1466340944,-6,0,0,78,"#9c64cf",298,66,17],
[1468429668,-54,9,9,80,"#9c63cc",298,95,54],
[1456367820,-54,0,0,95,"#9c61c9",302,116,64],
[1452846838,-8,0,0,85,"#9c65cf",262,90,39],
[1441117632,-54,0,0,80,"#9c64c3",299,89,35],
[1483285428,78,4,0,72,"#9c6bce",298,98,59],
[1476530078,-8,0,0,92,"#9c72d0",266,110,55],
[1497818054,58,0,4,80,"#9c60c6",302,83,36],
[1539400688,38,0,-4,91,"#9c75e1",297,82,31],
[1523348626,19,0,0,98,"#9c77e9",308,76,23],
[1524987430,19,0,0,105,"#9c78df",307,80,31],
[1561610174,-8,0,0,99,"#9c85fb",257,70,19],
[1595501002,58,0,0,78,"#9c67e6",220,113,71],
[1582707506,-8,4,-4,94,"#9c65e2",297,87,33],
[1581292460,-54,0,0,109,"#ff72ae",267,120,63],
[1587888518,-8,0,-4,104,"#ff7fb8",267,93,43],
[1611053018,-8,0,0,83,"#ff84ba",271,104,38],
[1652510178,-74,-9,0,80,"#ff85c8",268,89,17],
[1650318302,-8,0,-4,80,"#ff71a8",265,125,68],
[1635424138,-8,-4,-4,78,"#ff77af",266,115,62],
[1653821268,-6,9,-4,81,"#ff709d",192,73,10],
[1654777092,-28,4,0,88,"#ffb6a7",287,62,2],
[1719159788,38,0,0,95,"#ff8d99",252,72,23],
[1743357496,-54,-4,4,96,"#ff999c",314,79,27],
[1720158750,19,0,0,77,"#ffc1b5",252,91,33],
[1732759548,-6,0,0,98,"#ffaea5",253,73,28],
[1719651840,12,0,0,96,"#9c90db",221,77,22],
[1692645136,12,4,0,82,"#9c8bd6",252,82,21],
[1738659582,19,0,0,97,"#9c8fda",252,85,33],
[1725927072,12,4,4,96,"#7c80e6",295,62,5],
[1787346232,-28,0,4,82,"#ffd5b9",131,68,4],
[1810820200,-94,0,0,127,"#ffcdb0",166,60,4],
[1800080560,-6,0,0,89,"#ffd3b7",162,54,2],
[1879009990,-6,0,0,98,"#ffc898",131,56,0],
[1884213224,-54,-4,0,101,"#ff91a7",311,80,11],
[1904036952,-54,0,0,98,"#ffd092",325,74,3],
[1912356850,-8,0,0,107,"#ffd092",316,74,8],
[1879283596,-54,0,0,85,"#ffc1a4",311,74,3],
[1931736728,-54,0,-4,93,"#ffcaa5",130,73,2],
[1944077064,-54,0,-4,119,"#ffb0b5",313,79,10],
[1894010088,-54,4,0,89,"#ffa8ba",307,85,27],
[1955956224,78,0,-4,84,"#ffa9a9",281,139,93],
[1986589656,38,0,-4,87,"#9b90f2",256,119,69],
[2001561936,38,0,0,110,"#ff91a1",135,67,0],
[1946208024,38,0,0,124,"#9b8ae1",262,94,26],
[2012685724,38,-9,-4,121,"#9b84de",290,95,35],
[1987003910,-8,0,0,136,"#ff3a6f",138,66,0],
[2037326882,19,0,4,97,"#ff627f",194,66,5],
[2030029034,19,0,4,137,"#ff7f8d",204,66,2],
[2062655196,-94,0,0,114,"#9b94e2",166,76,27],
[2024195836,38,0,0,92,"#9b91e0",195,74,19],
[2064638136,38,4,0,151,"#ffa2b2",343,72,12],
[2084020684,-54,-4,0,117,"#ff4b6e",329,68,3],
[2131251686,19,0,0,115,"#ff3964",323,58,1],
[2119598034,-6,0,0,107,"#ff4a78",328,58,7],
[2127487664,-6,0,0,89,"#ff3273",313,62,11],
[2120992978,-6,0,0,118,"#ff315d",134,54,2],
[2204681110,19,-4,0,90,"#9b83de",317,130,81],
[2179667278,19,-4,0,92,"#9b83da",287,113,45],
[2211455592,38,0,-4,112,"#9b92e8",258,140,98],
[2183878136,38,-4,-4,88,"#9b80dc",287,130,76],
[2248380216,12,0,0,129,"#9b95e7",229,86,25],
[2261724048,-6,0,0,136,"#9b8cdf",326,70,26],
[2265470136,-54,4,4,147,"#ff6888",232,66,8],
[2248371076,-54,0,0,148,"#ff6190",339,74,5],
[2224563116,12,0,-4,148,"#ff7b90",234,76,12],
[2257815388,12,9,-4,152,"#ff7880",202,66,4],
[2264307746,19,0,4,107,"#9b95e2",278,67,12],
[2297884910,-8,0,0,80,"#ffd1c0",156,68,12],
[2295400080,-28,9,4,92,"#ffd1be",157,65,8],
[2380682576,38,0,0,58,"#ff6773",276,115,45],
[2381734130,19,-4,-4,64,"#ff626a",275,129,71],
[2435228660,-28,9,4,61,"#ff6b78",277,104,52],
[2445139876,-28,-4,9,64,"#ff6475",278,88,15],
[2427222204,-54,9,0,71,"#ff2170",292,121,60],
[2427183678,-8,-9,9,83,"#ff2573",292,101,39],
[2447021738,-47,9,-4,70,"#ff1b69",293,92,37],
[2431852668,-28,0,0,86,"#ff2164",298,116,50],
[2430266638,-74,0,0,79,"#ff1c69",290,105,42],
[2468430452,-28,0,0,67,"#ff266f",292,94,30],
[2430646886,-6,-9,-9,69,"#ff2674",294,83,36],
[2540343628,-6,0,0,77,"#ff1c6d",291,108,83],
[2499138882,19,0,0,75,"#ff2272",291,124,92],
[2535954784,-54,0,0,77,"#ff1d6f",290,109,74],
[2530101924,38,4,4,74,"#ff2870",291,140,96],
[2521474812,-54,0,0,69,"#ff1d6d",293,89,34],
[2549278376,-54,0,0,77,"#ff2073",295,114,84],
[2541048810,-74,0,0,70,"#ff1c6a",290,110,76],
[2623594344,-6,0,0,63,"#ff2361",280,103,73],
[2689642498,-6,0,0,87,"#ff2252",297,111,86],
[2770823160,-6,0,0,70,"#ff145f",295,102,74],
[2775962240,38,0,-4,70,"#ff145c",296,115,78],
[2756602528,-54,0,0,86,"#ff1a65",294,102,67],
[2799726790,19,0,0,91,"#ff165e",298,104,57],
[2778743068,-28,0,4,87,"#ff2165",301,107,54],
[2756751018,-6,0,0,74,"#ff1865",297,86,45],
[2791229018,-8,-4,-4,85,"#ff1a63",301,110,64],
[2805830994,-6,0,0,79,"#ff1760",294,111,82],
[2808347660,-6,0,0,70,"#ff1460",296,89,50],
[2765518816,-6,0,0,71,"#ff1d62",297,88,47],
[2862649932,-6,0,0,72,"#ff1865",294,69,22],
[2866856020,-94,0,0,76,"#ff1a64",297,114,85],
[2860257356,-6,0,0,91,"#ff145f",296,90,58],
[2882705590,19,-9,0,89,"#ff2268",299,131,93],
[2852441340,-54,4,4,76,"#ff1860",295,104,65],
[2851238308,-54,0,0,102,"#ff175f",299,94,55],
[2900610230,-8,4,9,78,"#ff216d",299,85,34],
[2903639916,-6,0,0,106,"#ff155f",303,95,64],
[2887400982,19,-4,0,69,"#ff1560",294,117,86],
[2917280034,19,-4,-4,72,"#ff1962",296,84,31],
[2933059508,38,4,-4,84,"#ff184b",304,111,69],
[2972425928,38,0,0,87,"#ff1a4e",305,91,51],
[2965299514,19,9,-9,73,"#ff1b4f",297,94,51],
[2978338906,-6,0,0,97,"#ff1849",302,106,75],
[3009209868,-6,0,0,76,"#ff1a4b",299,100,65],
[2973903214,19,-9,-4,96,"#ff1e4e",296,128,93],
[2994603510,58,9,-9,89,"#ff1e52",304,113,73],
[3014714436,-6,0,0,77,"#ff1d51",259,102,74],
[3051670406,-6,0,0,80,"#ff2153",296,86,47],
[3089989630,19,0,-4,85,"#ff194b",222,110,77],
[3094972742,-6,0,0,103,"#ff184d",221,106,75],
[3099192950,-6,0,0,82,"#ff194d",220,103,70],
[3103378014,19,0,0,77,"#ff1c55",217,123,89],
[3112316714,-6,0,0,84,"#ff1d4d",221,109,85],
[3146935942,19,0,4,84,"#ff1848",219,111,76],
[3117556616,38,0,0,73,"#ff315f",219,101,42],
[3153627594,19,-4,4,71,"#ff3466",218,113,67],
[3236110986,19,4,-9,90,"#ffb181",252,78,4],
[3244757852,-28,0,0,72,"#ffb38d",281,102,33],
[3277976580,-28,0,0,68,"#ffa984",249,81,6],
[3237542374,-47,9,-9,74,"#ffbb89",188,62,2],
[3239652680,38,0,0,68,"#ffbc98",310,80,23],
[3340590374,19,0,4,67,"#ffb493",213,93,15],
[3339545436,38,0,-4,49,"#ffb090",212,101,36],
[3332103762,19,9,9,57,"#ff9c7d",209,71,8],
[3368870558,19,0,4,55,"#ffaf92",183,94,25],
[3802260304,38,-4,4,52,"#ff757d",181,92,20],
[3811273512,38,0,0,52,"#ff6471",179,96,15],
[3804793274,19,0,0,67,"#ff8e92",187,98,21],
[3772263522,19,0,0,50,"#ff6c80",210,93,14],
[3858894074,19,0,-4,50,"#ff1d49",302,68,5],
[3871560248,38,0,0,70,"#ff3856",123,58,0],
[3859575748,-28,0,0,59,"#ff1d49",118,59,0],
[3906334470,-8,4,-9,56,"#ffaa8d",224,98,34],
[3927542838,-8,0,0,59,"#ffb191",282,102,44],
[3959002072,-6,9,-9,58,"#ffac8c",179,97,46],
[3953939372,38,0,-4,70,"#ffbe9f",288,114,55],
[4005838080,-28,0,4,59,"#ffb58e",275,96,20],
[4033467608,38,-4,-4,81,"#ffad8e",217,95,21],
[4084695550,19,0,4,65,"#ffae8a",275,87,16],
[4048214702,-8,0,0,73,"#ffc19a",182,120,57],
[4044459256,-54,-4,0,76,"#ffb692",216,95,27],
[4101639254,-6,0,0,121,"#ffc996",287,53,5],
[4108933002,19,-4,0,100,"#ffc697",165,69,6],
[4120828282,-6,0,0,106,"#ffc19a",265,53,6],
[4138181370,-6,0,0,113,"#ffc893",194,54,2],
[4151807342,-6,0,0,113,"#ffca95",163,53,1],
[4125988192,-28,-4,0,112,"#ffcd9d",164,58,0],
[4155905360,-6,0,0,110,"#ffc694",161,55,0],
[4156423964,-6,0,0,103,"#ffc795",162,53,1],
[4148192448,-6,0,0,101,"#ffcb96",162,51,0],
[4186935064,-28,-9,-4,46,"#ff9875",208,96,13],
[4241647314,-74,-4,0,101,"#ff747d",251,117,53],
[4245845010,-8,-4,0,96,"#ff6e76",252,113,48],
[4242865346,-8,0,0,102,"#ff757d",223,120,59],
[4238868706,-6,0,0,97,"#ff3955",189,52,4],
[4267771622,-6,0,0,102,"#ff7a7f",190,55,9],
[4269314588,-6,0,0,105,"#ff3860",160,55,0],
[7746300,38,-4,9,93,"#ff8ba0",159,68,8],
[8605764,38,0,4,88,"#ff7d93",291,63,7],
[28709448,-6,0,0,102,"#ff6f79",299,59,8],
[13016008,-6,0,0,101,"#ff3e5b",162,54,4],
[42752400,38,0,-4,86,"#ff7987",313,92,45],
[85268082,19,-9,0,98,"#ffb095",223,117,54],
[129693346,19,4,4,86,"#ff957e",247,102,21],
[117774774,-74,0,0,109,"#ff7e75",255,110,46],
[130162886,-8,-4,0,82,"#ff9178",241,102,26],
[101880080,-28,-9,0,110,"#ffae93",226,118,51],
[116298232,-28,0,0,59,"#ff8776",243,121,64],
[118578602,-8,0,0,111,"#ffbc91",256,97,22],
[77305678,-74,0,4,99,"#ffbb90",253,89,17],
[146184198,-6,0,0,101,"#ffc795",161,54,5],
[153550992,38,0,-9,116,"#ffca98",164,60,0],
[153305162,-6,0,0,116,"#ffbd9a",194,57,11],
[186828052,-6,0,0,120,"#ffc597",165,57,5],
[198551956,-6,0,0,108,"#ffc494",160,52,2],
[143622462,-6,0,0,92,"#ffc796",162,50,0],
[179229528,-6,0,0,88,"#ffc492",303,55,4],
[253450846,19,9,0,113,"#ffb88f",256,92,12],
[248712354,-74,0,0,104,"#ff6871",284,96,23],
[292053832,-28,0,0,105,"#ff787f",221,115,50],
[293965048,38,-4,0,105,"#ff7985",283,113,49],
[288300372,-28,-9,4,112,"#ff8089",223,111,49],
[328861662,19,0,0,74,"#ff6b6b",249,74,12],
[307810954,19,-9,-4,102,"#ff7583",314,101,57],
[316129258,-6,0,0,92,"#ff395a",189,52,4],
[351449906,19,0,0,100,"#ff4265",129,61,4],
[336598442,-6,0,0,80,"#ff7a8d",159,53,8],
[337124688,-6,0,0,94,"#ff4363",190,54,5],
[356544356,38,4,0,101,"#ff3f68",266,65,5],
[380343760,-6,0,0,68,"#ff8c9f",292,79,35],
[445974334,-6,4,-9,86,"#ff9ccd",302,79,20],
[453132770,19,4,-4,77,"#ff95bf",301,74,6],
[467494466,-110,0,0,75,"#ff9dc6",300,85,6],
[462098650,19,4,-4,76,"#ff9ac2",299,82,8],
[405848034,19,0,0,70,"#ff8aca",158,71,2],
[464179904,-54,0,0,68,"#ff9bca",291,92,26],
[448970336,78,-4,0,62,"#ff7caa",287,81,8],
[463421046,19,0,-9,93,"#ff90d4",303,70,4],
[442036870,19,0,0,92,"#ff95c0",296,85,26],
[425314076,12,-4,-9,78,"#ff8ccd",125,78,0],
[473118660,38,-4,4,73,"#ff98c6",296,88,28],
[489533350,-8,0,4,48,"#ff7d89",116,69,5],
[1088940706,-6,0,0,76,"#9b7ed7",302,86,53],
[1125664150,-6,0,0,79,"#9b76d5",298,70,29],
[1113524954,-6,0,0,90,"#9b6cd1",310,74,32],
[1164320630,-6,0,0,79,"#9b65cf",305,101,68],
[1141468274,-6,0,0,91,"#9b64cf",284,102,71],
[1196379026,58,0,0,79,"#9b65cc",284,78,31],
[1165511942,-8,0,0,85,"#9b6cda",306,107,66],
[1177464764,38,0,0,92,"#9b70dd",308,92,29],
[1186517476,-6,0,0,106,"#9b67d7",314,88,47],
[1237379914,19,4,-9,105,"#9b79d4",306,86,33],
[1255407928,38,-4,-9,99,"#9b78e4",306,100,50],
[1243264608,-28,4,0,78,"#9b79e1",263,78,17],
[1316058590,-47,9,4,101,"#ff268a",305,111,46],
[1325483490,19,-9,-4,97,"#ff2e8f",314,93,27],
[1310048274,19,9,9,101,"#ff248a",302,117,59],
[1301958850,19,-4,4,81,"#ff2683",299,93,12],
[1311016068,-28,4,0,82,"#ff2a88",304,114,47],
[1329546812,-54,4,0,93,"#ff298b",306,111,54],
[1344595126,-8,4,0,122,"#ff368f",320,91,15],
[1357896846,19,-4,0,92,"#ff348e",308,89,45],
[1393570704,38,-4,0,87,"#ff4797",302,78,13],
[1401299986,-8,0,-4,97,"#ff57a1",278,78,17],
[1415977722,-8,-9,0,117,"#ff418d",320,76,27],
[1456183456,-28,0,0,84,"#ff3c8c",160,71,13],
[1443481844,-6,0,0,96,"#ff8dc0",307,65,21],
[1481809348,38,0,0,93,"#ff7eb0",307,82,29],
[1490584134,-8,0,0,105,"#ff82b6",312,93,27],
[1484221130,-47,4,9,97,"#ff82b9",308,109,43],
[1512580170,-8,0,0,105,"#ffa2cf",315,102,25],
[1534496414,-6,4,4,109,"#ff89b8",310,88,41],
[1602961844,38,-4,-4,88,"#ffb8ca",310,78,11],
[1573012760,38,0,-4,151,"#ffb8d6",202,75,13],
[1580704338,58,0,-4,114,"#ffe1e6",196,70,4],
[1598690772,-6,0,0,114,"#ff99c2",316,76,30],
[1625775680,-6,0,0,91,"#ff2e93",303,78,38],
[1672780720,38,4,-4,106,"#ff278b",312,103,34],
[1663707606,19,0,-4,93,"#ff1f7f",286,98,43],
[1658778366,19,-9,-9,93,"#ff1e80",284,120,66],
[1653745078,19,4,-4,106,"#ff1d7e",303,105,41],
[1653915590,19,0,4,43,"#ff3f83",237,80,15],
[1646304926,19,-9,0,94,"#ff1c81",306,101,38],
[1687714022,-8,9,-4,111,"#ff268b",320,114,55],
[1716796726,-74,0,-4,83,"#ff1f83",305,113,50],
[1736229728,38,0,0,87,"#ff207e",280,94,55],
[1720760502,-6,0,0,118,"#ff217a",280,71,25],
[1737623024,-28,4,0,108,"#ff419a",279,75,11],
[1852528342,19,-4,0,82,"#ffaab9",272,91,17],
[1869148154,19,9,4,105,"#ffa0b1",275,73,18],
[1847853070,19,0,-4,88,"#ff95a9",306,87,30],
[1830715254,19,4,0,113,"#ffd0cf",162,64,0],
[1851019472,38,-4,0,41,"#ff4d79",147,66,11],
[1830208000,38,0,0,44,"#ff2865",175,69,5],
[1871177706,19,0,0,83,"#ff9aa9",309,81,10],
[1875484470,19,0,0,62,"#ff466f",282,84,21],
[1844451414,19,-4,4,53,"#ff4361",151,101,43],
[1856260648,-94,4,4,58,"#ff3a61",152,70,8],
[1851129720,38,-9,0,59,"#ff5174",281,82,33],
[1919857754,-6,0,0,64,"#ff4366",280,60,15],
[1944466820,38,-4,4,65,"#ff5572",281,67,12],
[1927139542,-6,0,0,76,"#ff4669",277,69,30],
[1911827422,-6,0,0,82,"#ff284f",126,51,0],
[1952859118,-6,0,0,72,"#ff466b",278,59,16],
[1988803584,-6,0,0,60,"#ff546f",151,57,6],
[1953394010,-6,0,0,78,"#ff3e66",278,70,29],
[1971573362,-6,0,0,49,"#ff3863",274,64,22],
[2046338638,-74,0,-4,64,"#ff3664",288,93,26],
[2066852008,78,4,-9,59,"#ff1d49",123,71,0],
[2019988578,-8,4,0,58,"#ff456e",279,68,14],
[2035119470,19,-4,0,63,"#ff3960",242,102,40],
[2030797488,12,-4,-4,64,"#ff3a61",156,73,11],
[2074922418,58,9,4,61,"#ff4566",154,80,11],
[2021592446,19,0,0,37,"#ff2865",176,70,7],
[2061412624,-28,-4,0,67,"#ff3e62",156,84,20],
[2137850030,-6,0,0,82,"#ff4b6f",310,74,35],
[2143450426,-6,0,0,63,"#ff4369",275,70,32],
[2124510084,38,0,0,73,"#ff96a6",215,64,11],
[2116103006,-6,0,0,83,"#ff90a3",287,57,14],
[2092457078,-6,0,0,71,"#ffd7d1",120,55,5],
[2144309922,-6,0,0,68,"#ff95aa",287,59,13],
[2209165456,-28,0,4,52,"#ff6188",214,76,17],
[2203884408,-28,0,4,54,"#ff2865",148,73,4],
[2203284488,12,0,-4,69,"#ff8fa4",155,81,22],
[2195407928,-54,0,0,57,"#ff849e",281,99,43],
[2173754232,-54,0,0,58,"#ffd2d0",152,77,4],
[2213562726,19,-4,4,68,"#ff4666",250,110,48],
[2209137806,19,0,-9,64,"#ff2d5b",156,92,30],
[2173647508,78,9,9,63,"#ff2650",155,78,12],
[2222448244,-28,0,4,70,"#ff4a6d",228,62,4],
[2251639172,38,-4,0,40,"#ff5986",177,70,8],
[2237310704,-28,0,-4,65,"#ff4e77",288,83,25],
[2226621514,19,-9,-9,62,"#ff4669",286,69,15],
[2288554074,-6,0,0,63,"#ff3f64",278,81,44],
[2306618684,38,0,4,72,"#ff5879",295,64,8],
[2336108198,-6,0,0,70,"#ff2149",122,56,1],
[2337925658,-6,0,0,72,"#ff3a64",287,65,26],
[2370402828,-54,0,0,59,"#ff456e",283,81,11],
[2356930200,-54,4,0,64,"#ff355e",155,80,15],
[2415141400,-54,0,0,57,"#ff1f4a",151,77,5],
[2412068764,-94,0,0,60,"#ff2f59",154,87,22],
[2401188608,38,-4,0,59,"#ff3b61",237,74,23],
[2410746002,19,0,-4,66,"#ff3b63",156,100,42],
[2396709814,19,0,0,62,"#ff4e6f",240,119,62],
[2401122482,58,0,-4,67,"#ff4f76",291,94,36],
[2454439202,-6,0,0,76,"#ff6579",248,71,31],
[2490020460,38,0,4,65,"#ffa785",231,74,16],
[2499287854,-6,0,0,79,"#ffa790",289,86,52],
[2501145214,-6,0,0,71,"#ff9c8d",213,63,23],
[2526379956,-6,4,-9,56,"#ffaa95",272,86,27],
[2525643712,-94,-9,-4,64,"#ffc293",278,75,2],
[2505265624,38,4,9,63,"#ffc997",121,74,2],
[2529123682,-110,-9,0,69,"#ffc897",121,73,4],
[2541378424,-54,0,0,59,"#ffb29b",282,91,25],
[2562909184,-54,0,0,60,"#ffcda0",275,71,0],
[2605900622,-8,4,0,59,"#ffa164",274,62,5],
[2598342004,-6,0,0,64,"#ff856e",228,59,8],
[2691134524,-54,0,0,55,"#ffbba9",280,88,19],
[2685434124,-54,0,0,57,"#ffa186",278,116,69],
[2710290372,-54,0,0,60,"#ff9f63",279,77,3],
[2689593624,-54,-4,0,70,"#ff9d61",236,69,1],
[2687408454,-74,0,0,54,"#ffae90",277,83,19],
[2746312032,-54,0,0,57,"#ffaa93",224,90,22],
[2686223304,-54,-4,4,72,"#ff984a",279,74,0],
[2724649252,-54,0,0,63,"#ff4968",276,72,0],
[2751867356,-28,0,0,43,"#ff839d",207,66,13],
[2808459354,-6,0,0,40,"#ff6471",262,60,8],
[2789166098,-6,0,0,45,"#ff717c",263,76,34],
[2879648024,38,0,0,50,"#ff1d49",275,68,0],
[2871315624,-54,0,0,48,"#ffad74",270,74,0],
[2865112680,-54,0,0,63,"#ffa669",276,71,2],
[2857689816,-54,0,0,45,"#ff984a",265,75,3],
[2845628848,-54,0,0,61,"#ff984a",220,79,0],
[2850752384,-54,-4,0,44,"#ff984a",115,75,0],
[2905193652,-54,0,0,64,"#ffa265",182,68,0],
[2905750826,-6,-9,-9,51,"#ff975e",267,66,1],
[2888542268,-54,0,0,53,"#ffa389",271,93,42],
[3032846488,-54,0,0,50,"#ffa76b",271,78,2],
[3069810688,-54,0,0,53,"#ff9a82",270,91,32],
[3073458480,-54,4,0,61,"#ff975d",272,69,3],
[3059684956,12,0,-4,54,"#ff984a",214,66,0],
[3072276108,-54,-4,4,60,"#ffa586",272,87,22],
[3080390444,12,0,-4,45,"#ffaa73",270,64,4],
[3081412516,78,0,-4,49,"#ff984a",273,76,8],
[3042462968,-54,0,0,58,"#ff984a",210,66,0],
[3095637966,-6,-9,0,41,"#ff984a",209,68,4],
[3716101160,-6,0,0,70,"#ffe0d7",283,56,8],
[3726258040,-54,0,0,59,"#ffdccb",283,71,12],
[3731430336,-54,0,4,60,"#ffd3c6",232,73,12],
[3702930134,-110,-4,4,85,"#ffdccc",187,106,48],
[3691415726,19,0,0,69,"#ffddd3",291,112,63],
[3715317242,-110,0,4,60,"#ffe0d3",285,86,39],
[3721647862,19,-4,0,78,"#ffe1d4",293,94,54],
[3702632154,-6,0,0,67,"#ffded2",308,82,41],
[3697356682,19,0,0,57,"#ffe1d3",282,104,69],
[3789022348,-54,0,0,106,"#ffceaa",287,136,88],
[3796794078,19,0,0,70,"#ffcfa7",253,110,59],
[3799965142,19,0,0,80,"#ffcca4",299,122,90],
[3773743358,19,4,0,77,"#ffc39a",254,92,46],
[3795083146,19,0,0,79,"#ffc097",189,90,49],
[3801023372,-6,0,0,115,"#ffccac",225,85,46],
[3804247342,-110,0,0,43,"#ffc0ac",174,105,67],
[3800041262,19,0,0,51,"#ffc4b5",207,109,77],
[3793081628,-54,0,0,45,"#ffab8d",176,93,50],
[3816618526,-8,4,0,76,"#ffcca5",254,122,85],
[3826730822,19,-4,4,78,"#ffcca1",266,103,45],
[3860934106,19,0,0,41,"#ff8f6b",206,77,29],
[3905803054,-8,0,4,57,"#ffd8d5",265,115,71],
[3927881000,-54,4,-4,81,"#ff8396",299,109,76],
[3947701342,-8,0,0,87,"#ff94ab",299,109,52],
[3912133390,58,0,0,72,"#ff96a3",297,101,51],
[3929858426,-8,4,4,79,"#ff92a0",293,83,31],
[3951238996,38,0,0,75,"#ff8e9d",300,120,64],
[3930479092,-28,4,0,67,"#ff8f9e",290,112,68],
[3934440222,-8,9,-4,75,"#ff8899",301,81,26],
[4120196294,-74,0,0,78,"#fafdf6",295,87,30],
[4097079382,-8,4,0,79,"#fff6f4",253,110,69],
[4116936418,-8,0,-4,84,"#fffdf6",306,108,52],
[4113000140,38,0,4,82,"#f8fbf8",306,102,65],
[4152696014,-8,0,0,70,"#f9fdf0",281,97,50],
[4146629196,38,-4,0,98,"#ffeee9",300,98,56],
[4150850404,38,0,4,112,"#fff3ec",309,75,22],
[4152159930,58,0,0,89,"#fff8f1",300,115,77],
[4115192392,38,0,0,90,"#fffdee",299,90,25],
[4273347572,-28,4,4,109,"#f8f9f8",316,95,39],
[4265622380,12,0,-4,102,"#fffaf2",314,80,26],
[6377128,-28,4,0,84,"#fdfaf5",308,103,56],
[20760304,-28,0,4,99,"#fff7f2",308,113,74],
[31812120,12,4,0,97,"#fffbf2",308,92,48],
[40710172,38,0,-4,89,"#fefcef",308,86,27],
[26682784,104,0,0,118,"#fff8f0",312,65,12],
[29856110,19,-4,0,82,"#fff2ea",308,116,56],
[181081948,38,4,0,102,"#ffe4e4",316,96,50],
[135654020,-54,0,4,104,"#fdfdee",312,73,10],
[183280566,-8,0,-4,93,"#f9f9f8",312,110,59],
[194339290,-74,0,0,103,"#ffebe8",315,96,50],
[192897612,-94,0,9,104,"#fff8f2",312,73,20],
[183929926,-8,0,0,87,"#fff8ee",311,87,38],
[158225610,58,4,-4,97,"#fffcf1",312,79,29],
[176465632,38,0,0,122,"#fff3ee",316,78,30],
[198357602,19,0,0,85,"#ffede9",311,119,66],
[308814704,-28,0,0,114,"#e0d9f5",288,91,49],
[323158458,-8,0,0,99,"#c5d2f5",283,124,80],
[321229954,-8,-4,0,96,"#ccd8f5",314,111,74],
[317047098,-74,4,4,90,"#d1ddf5",310,120,81],
[305340820,38,-4,0,84,"#cad7f5",285,108,64],
[339966578,-8,0,4,102,"#cdd7f5",284,97,38],
[390045948,78,0,0,88,"#c8d5f5",271,77,17],
[422920648,-6,0,0,110,"#bc80e4",317,64,16],
[425163696,-6,0,0,101,"#a281ff",310,70,24],
[413127144,-6,0,0,115,"#9d76ff",311,67,21],
[416759504,-6,0,0,106,"#bc6bfc",309,62,12],
[466934138,-6,0,0,108,"#b074ff",320,68,20],
[461644592,38,0,0,139,"#dfa3ff",138,65,12],
[522393088,78,-4,-4,97,"#6e81ff",279,121,63],
[504013858,-8,0,0,111,"#8198ff",257,90,12],
[516267850,58,4,-9,93,"#7989ff",276,113,52],
[470081002,58,-4,-4,81,"#9fa3ff",284,119,53],
[522082214,-8,9,-4,90,"#697eff",314,118,57],
[471903398,-74,0,-4,78,"#96a5ff",252,92,14],
[527830882,-8,-4,0,92,"#5d7cff",306,105,42],
[530093100,12,0,-4,90,"#6182ff",275,97,35],
[516558958,-8,-4,-4,89,"#96abff",265,103,45],
[618813998,-8,0,0,105,"#9184ff",309,74,20],
[604715456,-28,0,0,96,"#6a80ff",305,79,27],
[621566424,-6,0,0,96,"#9b75ff",305,65,16],
[637906400,-6,0,0,130,"#f295ea",327,60,7],
[621806420,-28,0,0,108,"#9b74fa",315,69,17],
[631755908,38,-4,0,109,"#7884ff",307,77,25],
[614076012,-6,0,0,96,"#7381ff",305,69,20],
[616963404,-6,0,0,89,"#b7a6ff",301,67,21],
[676487666,-8,0,-4,82,"#6985ff",254,126,71],
[684698774,-8,0,0,99,"#6b89ff",256,91,11],
[679246232,38,0,-4,97,"#6282ff",272,107,42],
[672431498,-8,0,0,91,"#6280ff",271,119,61],
[680844626,58,0,-9,80,"#5f7cff",253,122,61],
[684252458,58,9,-4,80,"#5d7bff",223,117,53],
[727899826,-8,0,0,105,"#99aaff",260,94,11],
[673001628,-54,0,0,82,"#5c7fff",270,123,62],
[733336622,-8,0,0,82,"#5d7cff",272,109,33],
[1038390504,12,0,0,56,"#ff96c9",264,130,81],
[1024895194,-8,0,0,72,"#ff88b6",279,111,57],
[1036614228,-54,0,0,66,"#ff7bbf",273,139,96],
[1037411216,-54,0,-4,91,"#9b7eea",312,132,96],
[1058281056,-54,0,0,58,"#ff88b4",240,126,72],
[1017657330,-8,0,0,58,"#ff87ae",273,112,61],
[1050747004,-28,0,4,130,"#9b89f3",331,116,62],
[1051147964,38,0,0,45,"#ff5fb8",114,68,4],
[1047672270,-74,-9,4,114,"#9b93f7",314,125,75],
[1019551706,19,0,0,59,"#ff8cbc",240,112,57],
[1109859832,-6,0,0,51,"#d5b6ff",271,83,40],
[1107686442,-47,0,0,113,"#9b9bf2",198,81,35],
[1124551804,-6,0,0,59,"#ffa1ca",151,79,35],
[1119013884,-6,0,0,57,"#ffb8d7",267,84,45],
[1143295192,-54,0,4,56,"#ff74ae",267,81,31],
[1149666270,-110,9,4,100,"#9b7ee5",314,100,58],
[1195763520,-54,-9,4,59,"#ff82c1",269,122,87],
[1192148508,38,0,0,86,"#ff8cd9",302,132,87],
[1164944054,-6,-9,-9,86,"#ff7ecf",282,85,26],
[1197389970,-8,4,4,98,"#ff86da",302,115,81],
[1239769970,-110,0,0,44,"#ff87c6",256,118,77],
[1235276084,38,-9,-4,120,"#ff91e7",280,126,88],
[1280209444,-6,0,0,46,"#ff98ab",115,61,8],
[1333583008,-6,0,0,84,"#ff87d1",126,85,45],
[1325319386,-6,0,0,91,"#ff8ad8",299,84,47],
[1358233208,-54,0,0,88,"#ff88db",301,102,56],
[1366261494,-6,4,-9,92,"#ff87d3",309,100,59],
[1345234672,-54,0,0,62,"#ff76a7",269,101,40],
[1407907218,-74,0,0,59,"#ff5ca1",271,91,30],
[1401191018,-47,-9,-9,94,"#9b85f2",310,129,91],
[1359611208,38,-4,0,87,"#9b82e5",314,99,40],
[1403418604,38,0,0,113,"#9b92fe",324,120,75],
[1385940528,-28,0,0,101,"#9b8ef8",312,113,72],
[1372991040,38,0,0,100,"#9b89ea",309,113,65],
[1484234918,-6,0,0,115,"#9b96f1",318,72,31],
[1503053382,-6,0,0,107,"#9b96f2",312,88,54],
[1491350526,-6,0,0,54,"#ff73b1",116,83,43],
[1579833236,-54,0,0,58,"#ff6aa5",266,93,33],
[1564625102,-8,4,0,89,"#9b7aef",308,101,63],
[1577128514,19,0,4,95,"#9b74e0",312,84,19],
[1553854906,-8,0,0,107,"#ff89d9",314,100,36],
[1549411010,-74,0,4,83,"#ff7fd6",304,118,73],
[1554964830,-8,-4,0,106,"#ff84d8",303,132,97],
[1556294592,-54,0,0,81,"#ff7ed5",307,108,52],
[1600203534,-47,-9,0,86,"#ff81d0",302,110,61],
[1564858848,38,0,0,100,"#ff86da",318,119,74]
];
const BANKS=[
[2797804757,15,109,"#fbecfb",148],
[2972969845,15,111,"#ffd0f6",126],
[3071776905,-68,44,"#ffe2c2",131],
[3135981613,-68,44,"#ffe1c0",131],
[3234822209,-68,86,"#ffe1c0",132],
[3332581861,-68,46,"#ffebc7",138],
[3430996345,-172,83,"#ff5c94",120],
[3529803421,-172,82,"#ff5591",97],
[3631789617,-68,82,"#ff6695",97],
[3692065550,-68,40,"#ff4696",87],
[3757413489,15,107,"#ffc1cf",87],
[3826781258,-68,41,"#ff3b8e",60],
[3959784302,-68,46,"#ea6fb2",75],
[31618785,15,111,"#ffeadb",197],
[19091947,-40,111,"#fff0e5",197],
[33131049,-95,99,"#fff6eb",108],
[1028246714,-68,60,"#ff4580",130],
[1035129126,-68,58,"#ff377a",118],
[1049660867,-68,56,"#ff387a",129],
[1049173842,-68,24,"#ff7f9a",128],
[1067455582,-68,57,"#ff2c70",117],
[1064666638,-150,23,"#ff7194",118],
[1055279225,-68,51,"#ff2d73",93],
[1062459563,-68,22,"#ff7294",127],
[1043950140,66,54,"#ff3174",90],
[1096866118,-68,22,"#ff6689",117],
[1115583588,-68,51,"#ff3376",88],
[1093109601,66,22,"#ff678c",94],
[1090116052,66,22,"#ff6b8e",91],
[1134625612,-68,22,"#ff6d8f",89],
[1132292484,66,55,"#ff3978",134],
[1132540864,-68,58,"#ff3477",128],
[1152135905,-68,54,"#ff3a7e",138],
[1153219772,-40,23,"#ff7392",134],
[1167357756,-68,56,"#ff3378",124],
[1161945384,-95,23,"#ff6e91",128],
[1154739551,-68,52,"#ff2e75",114],
[1164934601,-95,23,"#ff7498",138],
[1207275298,-68,55,"#ff3175",101],
[1196622884,-68,22,"#ff6d92",124],
[1152243334,-68,52,"#ff3075",111],
[1192450119,-68,22,"#ff688e",114],
[1186232890,-68,22,"#ff6b8f",101],
[1173185646,-68,22,"#ff658b",119],
[1228784704,-68,55,"#ff3b7a",141],
[1238292764,-68,58,"#ff3679",135],
[1257014693,-68,54,"#ff3e81",145],
[1249711992,-68,23,"#ff7594",141],
[1272188016,-68,56,"#ff347a",129],
[1250004580,-68,23,"#ff7093",135],
[1251103635,-68,52,"#ff2b74",131],
[1269813389,-40,23,"#ff789a",145],
[1245016806,-68,55,"#ff3276",109],
[1251266968,-68,22,"#ff6e94",129],
[1315597370,-68,52,"#ff3176",119],
[1305710267,-172,22,"#ff658e",131],
[1291067902,-68,22,"#ff6c90",109],
[1336752930,-68,22,"#ff6b90",119],
[1292113355,-68,58,"#ff4a87",145],
[1277525127,-68,41,"#ff3d7d",109],
[1281336252,-68,41,"#ff3c7c",119],
[1320043078,-68,55,"#ff3b7a",141],
[1331583746,-68,58,"#ff3679",135],
[1330085422,-68,51,"#ff4180",135],
[1333595047,-68,54,"#ff3c80",150],
[1340970366,-68,23,"#ff7997",146],
[1363512946,-68,56,"#ff3175",129],
[1343293546,-68,23,"#ff7294",135],
[1359140253,-68,52,"#ff3277",121],
[1346131599,-68,23,"#ff7699",150],
[1355216096,-68,55,"#ff3478",114],
[1363861333,-68,52,"#ff437e",148],
[1342460826,-68,22,"#ff6a8e",130],
[1402662456,-68,52,"#ff3375",99],
[1346502789,66,22,"#ff6c90",121],
[1401267192,15,22,"#ff6e91",114],
[1406061901,-40,57,"#ff3c7b",130],
[1393551943,-40,56,"#ff3e7e",122],
[1356709152,-40,22,"#ff6d8f",99],
[1400384047,-150,74,"#ff4886",151],
[1381581667,-150,81,"#ff3f7e",114],
[1447285720,-172,41,"#ff3e7b",99],
[1434144458,-68,51,"#ff4381",135],
[2581629685,-68,104,"#ffefe0",54],
[3236614195,-95,85,"#ff61a5",74],
[3242869437,15,87,"#ff33a5",157],
[3345904153,-68,87,"#ff33a5",157],
[3776076400,-68,105,"#ffdfdb",75],
[3759558350,-95,102,"#ffb9d0",72],
[3814130010,-68,97,"#ffdcef",57],
[442222485,66,122,"#b9d6ff",197],
[439414999,15,101,"#b4d3ff",183],
[479506838,-95,104,"#bbd2ff",179],
[527751592,-40,109,"#b3d2ff",197],
[493174315,-68,104,"#c6d9ff",197],
[555425221,-68,108,"#bcd3ff",197],
[541062953,-68,108,"#b6d4ff",197],
[550772787,-68,101,"#b0d1ff",173],
[594413935,15,93,"#b1d2ff",197],
[585697825,-40,96,"#c1d6ff",193],
[579403314,-68,108,"#bbd2ff",197],
[555289028,-68,108,"#b7cfff",197],
[593055375,-68,105,"#c0d3ff",197],
[658459937,-68,105,"#bdd2ff",197],
[638822221,-68,109,"#bbd5ff",197],
[626515803,-68,106,"#b3dcff",197],
[700292851,-68,91,"#cedbfa",172],
[706790991,-68,85,"#abcdff",76],
[771183841,-68,93,"#b1d3ff",95],
[745819631,66,45,"#ffe0c2",154],
[771706529,66,67,"#ffdfbe",197],
[791106149,66,97,"#ffdfc1",191],
[798076759,-172,106,"#ffdcbf",197],
[842797423,-68,87,"#ffdab8",92],
[818165163,66,94,"#ffe1c6",185],
[846598146,66,65,"#ffdcbf",197],
[810974004,66,90,"#ffdfc0",168],
[868942853,-95,109,"#ffddbe",197],
[845683787,-68,91,"#ffe0c2",162],
[869498701,-68,68,"#ffdfbe",197],
[895124417,-68,104,"#ffdfc1",197],
[922248471,-68,50,"#ffe0c3",191],
[946495662,-68,65,"#ffdcbf",197],
[971711895,66,81,"#ffcbb7",149],
[981117776,-68,90,"#ffdec0",166],
[951923013,66,65,"#ffd8b8",197],
[947710243,66,97,"#ffd1b8",169],
[967783833,-68,109,"#ffddbe",197],
[998159165,-150,98,"#ffd1b9",194],
[1016878451,-68,93,"#ffcca9",182],
[1032761674,-68,55,"#ffd4ac",197],
[1007678579,-68,86,"#ffc2a4",149],
[1008655052,-68,46,"#ffc8a4",145],
[1066198333,-68,65,"#ffc29c",197],
[1049814169,-68,98,"#ffd1a8",142],
[2805244201,15,145,"#ffeade",197],
[2806509341,66,126,"#ffdfd2",174],
[2807740963,66,143,"#ffe9df",197],
[2850743279,66,136,"#ffe2d5",151],
[2875992440,-40,123,"#ffe2d0",110],
[2848866958,-172,139,"#ffddc7",140],
[2823751607,15,121,"#ffe3d8",102],
[2858341157,-68,138,"#ffdebb",128],
[2903003469,-40,145,"#ffebdf",197],
[2910527353,-172,145,"#ffe5d7",197],
[2914962055,-172,145,"#fff6e1",197],
[2922299049,-68,77,"#ffcca2",166],
[2945373003,-172,111,"#f5e2a8",197],
[2903529620,-68,94,"#ffcba9",110],
[2950861610,-68,86,"#ffc9a6",160],
[2925778451,-68,101,"#ffceae",131],
[2968264417,-68,76,"#ffcca7",197],
[2963230933,-68,109,"#ffd7ab",197],
[3003674785,-68,82,"#ffcb9a",126],
[3012631275,-68,77,"#ffcba8",197],
[3047293623,-172,68,"#f4e2a7",197],
[3073673264,-68,105,"#ffe1b0",145],
[3037127606,-68,76,"#ffcda8",167],
[3028788879,-150,104,"#ffe1b4",148],
[3066154501,-40,111,"#fde2b0",197],
[3065151537,-68,110,"#fae2af",197],
[3119852367,-68,111,"#ffe1c7",197],
[3091624467,-68,111,"#f3efc0",197],
[3101214636,-68,103,"#ffdec7",119],
[3141087314,-68,86,"#ffdcce",197],
[3132650859,-68,105,"#ffdecf",140],
[3148060205,-68,87,"#ffdebf",185],
[3164995481,-172,111,"#ffded1",197],
[3168186797,-68,110,"#ffe0c9",197],
[3219749811,-68,111,"#ffe1c8",197],
[3195773567,-68,111,"#ffecc0",197],
[3230492709,-68,87,"#ffdebf",185],
[3271358408,-68,54,"#ffe0c5",129],
[3244097790,-68,65,"#ffdac1",158],
[3235661255,-68,64,"#ffdfc9",152],
[3266948925,-68,145,"#f9e1ee",197],
[3268075785,-68,140,"#f9dcdf",158],
[3318581271,-68,145,"#f9e4f2",197],
[3290403291,-40,138,"#f9d6d8",157],
[3328252097,-68,142,"#f9e3dd",155],
[3303090020,-68,128,"#f9e0ea",122],
[3346092186,-68,144,"#f9ebfb",178],
[3337622947,-68,135,"#f9e6f3",145],
[3365756753,-68,145,"#f9dae6",197],
[3371045221,-68,142,"#f9e1e9",186],
[3391215739,-68,145,"#f9e1ee",197],
[3392389447,-68,138,"#f9d8db",188],
[3426929005,-68,144,"#f9dfd8",168],
[3464844928,-68,135,"#f9e4ec",131],
[3432358182,-68,145,"#f9e7f4",188],
[3440698399,-68,136,"#f9e5f0",160],
[3463515381,-68,145,"#f9ebf9",197],
[3456254657,-68,144,"#f9e6f2",197],
[3490734362,-68,145,"#f9e0e5",197],
[3491801318,-95,141,"#f9d9db",171],
[3526517196,-68,145,"#f9e2df",197],
[3501588065,-68,138,"#f9e7f4",171],
[3531897223,-68,143,"#f9e3e8",159],
[3540335806,-68,136,"#f9e8f4",152],
[3561137236,-68,145,"#f9e9f5",197],
[3560041056,-68,139,"#f9d5e2",163],
[3603208258,-172,86,"#ffc3cd",72],
[3583589190,-95,82,"#ffded6",70],
[3625326184,-68,87,"#ffe4cc",197],
[3644392218,-68,97,"#ffdbd9",121],
[4132870668,-68,114,"#fcb8df",70],
[4129674296,-68,107,"#fce1fe",57],
[4132853626,-68,105,"#fcafdc",54],
[4287591184,66,140,"#fce7f9",146],
[4282377274,-68,116,"#f3ecff",70],
[29364748,-68,109,"#fce9f6",58],
[82467060,66,169,"#e6fce8",197],
[165817176,66,158,"#dffcec",179],
[150508418,66,164,"#d7fcda",197],
[163757151,-68,125,"#fefcf2",82],
[157454378,-40,123,"#ecfce8",89],
[138672486,66,169,"#d9fccd",197],
[193693061,-40,131,"#d1fcdc",147],
[184840412,-68,107,"#e1ecd0",82],
[168659024,-172,145,"#c9ffe5",197],
[264755452,-68,123,"#e1e4ed",80],
[245154798,15,111,"#e1e3ea",86],
[270645708,66,145,"#b5ffda",197],
[325943683,-172,111,"#d5fff0",81],
[295132049,66,118,"#afffd8",146],
[363204070,66,133,"#b3ffdc",141],
[360809418,15,145,"#b2ffd2",197],
[336090282,-68,85,"#98ffc6",76],
[349306796,-68,83,"#aeffcd",70],
[376768312,-172,64,"#b5f6b4",75],
[373680424,-68,111,"#89ffbc",197],
[408613060,-95,80,"#a9ffc9",74],
[448555034,66,111,"#99ffc4",197],
[499735110,66,111,"#82ffba",197],
[477698692,66,111,"#91ffbf",197],
[497682471,-68,87,"#a9ffce",92],
[534983165,66,111,"#81ffb6",197],
[517183094,-95,94,"#affedf",93],
[516801936,-150,95,"#95ffcc",106],
[1000293700,-95,119,"#b3f2bd",79],
[1225277712,-68,105,"#d3e1d0",54],
[1237935642,-68,102,"#d3e7e2",48],
[1208652636,-68,104,"#d3e3da",54],
[1668795578,15,82,"#dcacd0",102],
[1637800213,66,78,"#dc9fb8",96],
[1699293503,-40,46,"#dcaec8",75],
[1737229630,-68,61,"#dc8ca8",48],
[1720550844,-150,71,"#dcacc1",73],
[1768561950,15,45,"#dca1cc",94],
[1758105488,15,86,"#dc9fc8",134],
[1745594522,66,83,"#dc98c0",150],
[1771266871,-68,47,"#dca7cc",88],
[1746019854,66,90,"#dc93b9",153],
[1752542409,66,91,"#dc93b8",116],
[1795984840,-68,48,"#dca8c1",82],
[1861140236,66,86,"#ff516f",137],
[1848612870,66,86,"#ff4263",152],
[1849095914,-172,85,"#ff3b58",121],
[1911731880,15,81,"#ff7768",179],
[1901200986,-68,44,"#ff4d70",91],
[1886238477,66,87,"#ff3d5b",117],
[1933485435,-95,46,"#ff4568",85],
[1947139376,-95,46,"#ff6756",85],
[1985511930,66,61,"#ff5646",68],
[1998379740,66,99,"#ff775d",197],
[2003046386,66,105,"#ff6f4f",197],
[1971856462,15,41,"#ff5646",68],
[2019090291,15,45,"#ff7664",134],
[2015981390,15,83,"#ff7164",153],
[2015430088,15,80,"#ff7765",189],
[2518598960,15,41,"#f19bf6",71],
[2536925147,-40,64,"#f1c5ec",75],
[2543209390,-40,41,"#f1a1f7",71],
[2520176928,66,41,"#f1b0e2",101],
[2532834858,15,41,"#f1b9ec",90],
[2556530300,-150,72,"#f1b5de",86],
[2577859825,-68,80,"#f19dd6",61],
[2649945428,-68,46,"#f1a2f4",85],
[2636821607,-68,67,"#f1b5f6",82],
[2643105810,-68,68,"#f1aaf8",80],
[2620000924,-68,47,"#f1b0e2",106],
[2632658326,-68,44,"#f1baec",93],
[2628514142,-68,61,"#f193c9",53],
[2739831811,-68,47,"#fcc5f0",81],
[2750326902,-68,46,"#fcb5f8",83],
[2723035896,-68,48,"#fca9f5",97],
[2727288306,-68,42,"#fcabf1",117],
[2759866720,-150,49,"#fcbee0",98],
[2760381384,-68,44,"#fcbceb",78],
[2803658062,-68,61,"#fcb1d1",53],
[2841826479,-68,45,"#fcc6f1",82],
[2848127194,-68,48,"#fcb4f6",85],
[2825022036,-68,89,"#fcb2f4",138],
[2829274462,-68,44,"#fcb0f0",135],
[2871782773,-68,62,"#fc95c8",54],
[2858805516,-68,74,"#fcbee0",98],
[2859320172,-68,85,"#fcb4e4",111],
[2854625462,66,42,"#fca5c3",174],
[2922755216,-68,68,"#ffd0a3",82],
[2944768944,-68,111,"#ffbd8c",197],
[2940517562,66,111,"#ffd5b0",197],
[2899057809,-68,78,"#ffa890",50],
[2957111424,-68,86,"#ffc9b4",112],
[2958751506,-68,81,"#ffb992",174],
[3000322239,-95,48,"#ffd4c6",102],
[3022611772,-68,71,"#ffd2a7",83],
[3048852268,-68,89,"#ffb58c",145],
[3044600870,-68,111,"#ffbe84",197],
[3037930510,-68,88,"#ffccc6",108],
[3055919140,-68,139,"#ffe3db",104],
[3061761934,-40,125,"#ffe0ce",70],
[3100219739,-68,87,"#ffeae2",105],
[3089487889,-68,121,"#ffc4b9",54],
[3151887496,-68,145,"#ffd6dd",153],
[3139230594,-68,135,"#ffe9df",130],
[3145167986,-68,137,"#ffe5e1",143],
[3155263216,-68,109,"#ffe5cb",86],
[3175784823,-68,82,"#ffe4d6",77],
[3157873080,-68,145,"#ffd4db",128],
[3163723370,66,133,"#ffcab5",127],
[3183875981,-40,121,"#ffbda8",186],
[3182995086,-40,119,"#ffbaab",163],
[3253808356,-68,133,"#ffd3c7",157],
[3241151470,-68,121,"#ffc8bb",104],
[3265011998,-68,72,"#ffb4a2",74],
[3256680924,-68,85,"#ffa28b",71],
[3266799302,-68,80,"#ff9b84",59],
[3340065856,-68,82,"#ff9992",67],
[3352591178,-68,80,"#ffaa98",56],
[3390661677,-68,78,"#ffaf8f",50],
[3361317798,-68,66,"#ffb7a8",68],
[3388027248,-68,85,"#ffa591",66],
[3366663842,-68,80,"#ffb095",56],
[3439889852,-172,83,"#ff9f94",110],
[3452545718,-68,83,"#ffb0a0",65],
[3426587721,-68,78,"#ffa675",50],
[3468554250,-68,85,"#ffac84",74],
[3486973588,-68,83,"#ff9980",68],
[3469673758,-68,81,"#ff9a7f",57],
[3511840095,-68,66,"#ffc099",66],
[3542924568,-68,82,"#ff886e",62],
[3566207086,-68,45,"#ff937c",74],
[3571701242,66,81,"#ff9175",104],
[3611491189,66,78,"#ff926e",70],
[3712564838,-68,102,"#ffac8a",48],
[3791746201,66,102,"#ffbf97",68],
[3778573362,66,119,"#ffc09a",187],
[3776244714,-68,102,"#ffc5a0",98],
[3769923940,-68,102,"#ff9c96",83],
[3765788270,-68,102,"#ff9ca7",55],
[3814067215,-68,102,"#ffd9bf",88],
[3824747684,-68,109,"#ffd4c3",98],
[3827672117,66,111,"#ffecca",197],
[3881583790,-68,111,"#ffefd1",197],
[3866890896,66,104,"#ffe2ca",197],
[3845679750,66,111,"#ffe3bf",197],
[3883350094,15,111,"#ffeacc",197],
[3872893632,15,111,"#ffdfc8",197],
[3860237770,15,111,"#ffeacd",197],
[1790697962,15,111,"#fff5da",197],
[1796961124,15,106,"#ffd0c5",164],
[1791133800,-40,76,"#ffdbe8",96],
[1797404994,-40,104,"#f4eff4",124],
[1763862778,-40,89,"#fd94e8",75],
[1923345190,-68,82,"#ff96c1",62],
[2077031572,15,118,"#f3e5b4",140],
[2064458994,15,111,"#f3f9a1",197],
[2058204796,15,111,"#f3d690",197],
[2113404506,-40,107,"#e7f3bc",144],
[2118202298,15,106,"#efe1bc",122],
[4278962552,-68,111,"#b6ffef",197],
[4269050394,-68,62,"#b3fff3",196],
[4289156768,-68,74,"#b3fff1",197],
[8311976,15,46,"#bafff3",157],
[2039995,15,44,"#b6fff4",140],
[31373642,15,104,"#b7fff2",180],
[27157890,15,105,"#b8fff0",197],
[49376093,15,83,"#b9fff1",145],
[87030484,-68,111,"#b5ffee",197],
[73980542,-68,94,"#b2fff3",180],
[96143044,-68,54,"#b2fff0",197],
[609876280,-40,116,"#ecf6f4",73],
[606298206,-68,114,"#ebfcef",72],
[620354372,-68,109,"#fbfaf4",63],
[775882346,-40,116,"#ffe3e6",75],
[825212600,66,123,"#ffedef",85],
[834355936,-68,107,"#fff3ed",60],
[987680852,-68,102,"#ffced1",50],
[1018179310,-68,104,"#ffd5d3",66],
[1060683116,-68,111,"#faeef4",66],
[1083920364,-68,102,"#ffeddf",48],
[1079666918,-68,105,"#fff1ed",62],
[1237726886,-68,112,"#e0e3f4",64],
[1210250988,-68,111,"#f8f1f4",64],
[1224345332,-68,102,"#f7fce0",50],
[1212314394,-68,111,"#ffe8f3",66],
[1374167492,-68,102,"#ffddc7",48],
[1352178198,-68,105,"#fbf6f4",52],
[3047289478,66,118,"#e7fcf3",118],
[3049871200,15,105,"#f0fcf4",74],
[3150299490,66,116,"#f8f3f4",73],
[3126731796,15,118,"#f9f8f4",78],
[3211493085,66,130,"#f2f9f4",100],
[3189652458,-68,129,"#eef5f4",64],
[3254358494,-172,139,"#edf9f4",139],
[3228718192,-172,149,"#f3f8f4",117],
[3413394472,66,149,"#ffe7e7",102],
[3399835291,-150,111,"#ffefdf",71],
[3419844180,-172,114,"#fff6f2",75],
[3408141218,66,119,"#ffefe9",106],
[3421420818,-68,109,"#fdf9f4",60],
[3372722365,-40,124,"#fff8f4",88],
[3679719466,-68,111,"#fff4f1",64],
[759385346,66,60,"#d795ff",109],
[747671992,66,61,"#da94fc",125],
[770533184,-40,62,"#daa0fc",93],
[764187475,15,61,"#d498ff",102],
[747384232,15,60,"#da94fb",92],
[798252238,15,60,"#d690ff",84],
[740097253,15,59,"#d08fff",94],
[796668450,-68,59,"#d692ff",66],
[749805886,-68,58,"#d68eff",50],
[932755791,15,61,"#f792e8",110],
[926455098,66,60,"#fc8de8",119],
[921389440,15,63,"#ff90e8",134],
[943726392,-40,62,"#ff98e8",85],
[969515788,15,60,"#ff8ae6",89],
[961795618,-40,59,"#d68fff",81],
[957549290,-68,59,"#d692ff",66],
[987461129,-68,59,"#d38fff",64],
[1005894466,-68,58,"#da8cfa",48],
[1111331079,66,61,"#d59cff",112],
[1117633906,15,60,"#d895ff",107],
[1129210312,15,63,"#da96fe",136],
[1118255088,-40,62,"#da9cf9",80],
[1137081624,15,60,"#da8dfc",79],
[1118825534,15,59,"#d88fff",86],
[1119281810,-68,59,"#d791ff",66],
[1098817137,-68,59,"#d38fff",66],
[1105682094,-68,58,"#da89f6",50],
[2175364728,-68,80,"#ffc1a2",64],
[2244052168,66,65,"#ffcba2",197],
[2237376227,66,55,"#ffcc9c",172],
[2247854742,66,77,"#ffd0a5",197],
[2220562456,66,87,"#ffd0ab",193],
[2240097500,-40,66,"#ffce99",160],
[2219676506,-40,95,"#ffd0ab",98],
[2278881358,-95,102,"#ffc59b",104],
[2216461485,-95,46,"#ffcc9a",93],
[2342892652,-68,85,"#ffc79e",197],
[2346703610,-68,97,"#ffcca0",197],
[2323597428,-68,106,"#ffc79e",176],
[2321662662,-68,95,"#ffc2a0",91],
[2404863199,66,101,"#ffc99d",138],
[2388128292,66,74,"#ffc5a2",141],
[2443191898,-95,98,"#ffbc9c",100],
[2427150684,15,55,"#ffc592",138],
[2422913338,66,65,"#ffc39b",166],
[2458102933,-95,91,"#ffc59b",89],
[2416259618,-68,91,"#ffc39e",89],
[2468228464,66,93,"#ffb992",140],
[2504760699,-68,81,"#ffc69a",136],
[2487952256,-68,102,"#ffc4a1",142],
[2521745822,-68,108,"#ff566e",168],
[2532563604,-68,102,"#ff4c65",144],
[2520888234,-40,89,"#ff5b79",88],
[2590414670,66,66,"#ff5b74",153],
[2590987260,-68,111,"#ff5f7b",168],
[2612110812,-40,65,"#ff5764",136],
[2589005046,-95,98,"#ff4464",94],
[2665700745,-95,86,"#ff4b5c",79],
[2652298927,15,54,"#ff5a6b",113],
[2660435452,66,89,"#ff4f65",118],
[2709685080,-68,83,"#ff1957",60],
[2759275792,-68,99,"#ffbc91",123],
[2812720308,-68,78,"#ff9276",48],
[3061779544,-68,78,"#93ca82",48],
[3067706750,-68,78,"#4eff8a",48],
[3206441244,-95,80,"#7bff9a",69],
[3197560778,-68,78,"#87ff9c",63],
[3208017220,-68,78,"#7eff97",55],
[3162501733,-150,89,"#8cffab",80],
[3206538346,-95,82,"#85ffaa",70],
[3222320664,-68,74,"#93f79d",95],
[3270645424,66,109,"#93ec9e",191],
[3254821702,-40,111,"#93e79a",197],
[3297326126,15,111,"#ffe4d9",197],
[3307841184,15,111,"#ffeada",197],
[181370090,-68,79,"#ff5979",96],
[172101725,-68,78,"#ff4f78",98],
[192495371,-68,82,"#ff5a7c",104],
[182037893,-68,67,"#ff4f74",81],
[224688601,-68,64,"#ff5b6a",123],
[263714691,-68,72,"#ff5885",111],
[238267895,-68,94,"#ff567b",85],
[283331958,-68,104,"#ff5076",114],
[271041009,-68,105,"#ff597e",137],
[291327855,-68,107,"#ff5fa2",132],
[285072865,-68,105,"#ff61a7",114],
[324546117,-68,105,"#ff5d8d",124],
[363538415,-68,106,"#ff60ab",125],
[341081171,-68,104,"#ff62a1",108],
[373027093,-68,108,"#ff66ab",155],
[397516755,-68,106,"#ff66ab",127],
[370216285,-68,109,"#ff61a6",157],
[407836491,-68,104,"#ff5fa8",111],
[441958534,-68,80,"#ff589a",106],
[440945871,-68,95,"#ff5ba5",86],
[471842473,-68,111,"#ff63a8",162],
[496348215,-68,109,"#ff61a3",143],
[473251513,-68,105,"#ff5da3",119],
[509822647,-68,97,"#ff59a0",89],
[541724962,-68,82,"#ff68a6",116],
[544388893,-68,83,"#ff5a87",125],
[543956139,-68,95,"#ff5c9f",88],
[603156173,-68,105,"#ff5ea4",117],
[573140501,-68,108,"#ff5fa4",140],
[604288531,-68,105,"#ff96d8",113],
[644768206,-68,72,"#ff9ed6",111],
[643196857,-68,92,"#ff9bbe",124],
[644935171,-68,93,"#ffa2db",123],
[645980935,-68,97,"#ffa0dd",86],
[701963873,-68,93,"#ffa4e4",128],
[676109937,-68,106,"#ff94d4",134],
[689875271,-68,94,"#ff9cd5",132],
[708372095,-68,104,"#feade8",106],
[729984618,-68,68,"#ff96cc",97],
[748991459,-68,95,"#ff91d0",83],
[782682969,-68,82,"#ff98ba",112],
[800378757,-68,93,"#ff9edc",139],
[778096621,-68,111,"#ff92d4",193],
[796064171,-68,104,"#ff9eda",145],
[819779035,-68,105,"#ff9bdc",129],
[833027830,-68,77,"#ff96cb",102],
[853049951,-68,102,"#ff8dce",99],
[898170649,-68,111,"#ff9ad8",175],
[887469473,-68,102,"#ff98bf",131],
[897908553,-68,111,"#ff98d7",197],
[894766607,-68,104,"#ff97d2",142],
[921699655,-68,105,"#ff9bdc",120],
[937086610,-68,81,"#ff90ca",108],
[996977853,-68,116,"#ff90d0",177],
[1001926821,-68,97,"#ff96d3",197],
[994664051,-68,114,"#ff98d4",151],
[1016362147,-68,63,"#ff94d2",99],
[1020569707,-68,58,"#ff96d2",83],
[1039998782,-68,95,"#ff9cd2",100],
[1094737105,-68,111,"#ff95d4",184],
[1104961537,-68,86,"#ff94d0",161],
[1101885143,-68,111,"#ff98d2",162],
[1116316687,-68,75,"#ff98d3",136],
[1120499911,-68,72,"#ff91ce",97],
[1125216218,-68,81,"#ff91ca",111],
[2559772707,-172,73,"#8cffa9",125],
[2560990217,-68,73,"#8dffa8",85],
[2602069621,-68,73,"#8effa1",109],
[2608009985,-68,83,"#93fe9a",125],
[2667010183,-68,64,"#8effa6",120],
[2662944173,-68,69,"#85ffa7",83],
[2705039313,-68,62,"#8cffaa",104],
[2706686893,-68,73,"#93fe9a",123],
[2724698214,-68,67,"#88ffa3",79],
[2761784769,-68,76,"#8affa6",106],
[2801753539,-68,109,"#87ffa5",147],
[2808074061,-68,109,"#8dffa0",157],
[2809783979,-68,104,"#82ffa0",108],
[1789429073,15,136,"#fafce0",127],
[1784295591,15,137,"#f0fcd1",197],
[1956965189,-40,114,"#ffd0d9",87],
[1993369123,-68,81,"#da8ff1",64],
[2003891373,-68,81,"#da82df",62],
[2012286831,-68,78,"#da68d8",63],
[1981414450,-68,63,"#da91eb",67],
[2107100951,-68,73,"#da92f4",65],
[2084836269,-95,94,"#da80d0",85],
[2092344923,-68,80,"#da6fcd",64],
[2115711329,-68,80,"#ff78be",59],
[2201795523,-68,42,"#ff8be1",64],
[2228058238,-68,62,"#ed8ee8",59],
[2244855429,-68,80,"#ff8ddd",59],
[2319541359,15,83,"#da78e2",70],
[2341648597,-172,85,"#da7ed8",71],
[2346841825,-68,82,"#da70cf",65],
[2348506798,-150,63,"#da91f2",69],
[2323258263,-68,78,"#da76ca",55],
[2482636275,-150,87,"#da90d3",75],
[2505343697,-68,82,"#ff71b6",62],
[2507942863,-68,78,"#ff63a8",55],
[2577892475,-68,63,"#ff94d1",62],
[2550601461,-68,61,"#ff8ddd",58],
[3388450787,66,80,"#6897ff",76],
[3359548291,15,82,"#7296ff",72],
[3382209630,-68,62,"#94acff",66],
[3370884241,-68,81,"#7ea2ff",67],
[3407945921,-68,80,"#76a0ff",61],
[3488347207,-68,48,"#79a0ff",91],
[3509984777,-150,81,"#769eff",72],
[3505201314,-40,62,"#96b0ff",69],
[3509369171,-40,82,"#7096ff",70],
[3498104809,-68,80,"#7da1ff",59],
[3619367847,66,48,"#84a6ff",87],
[3596951631,-40,85,"#6d94ff",74],
[3644726101,15,82,"#709aff",77],
[3636350018,15,62,"#96affe",71],
[3628548309,-68,80,"#7ca1ff",61],
[3718215691,-68,48,"#78a1ff",86],
[3730847782,-40,51,"#7098ff",86],
[3749354189,-150,84,"#719cff",70],
[3754488819,-68,85,"#6c96ff",68],
[3824388207,-68,81,"#7ca0ff",92],
[3848161889,-95,97,"#799bff",103],
[3835567958,-40,56,"#8397ff",102],
[3859530897,-68,82,"#8aa6ff",65],
[3980361663,66,91,"#6d94ff",99],
[3992316133,15,79,"#6d98ff",77],
[3985598083,66,81,"#7ba0ff",74],
[3989372114,-68,63,"#87a8ff",67],
[4013547105,-68,81,"#89a5ff",67],
[730006959,-40,143,"#c9b9ff",108],
[762290198,-150,129,"#ceb2ff",84],
[860992241,-68,104,"#c8a2ff",67],
[940043563,-172,84,"#e6a4e8",76],
[987937706,-95,135,"#eda6e8",88],
[1075618425,-68,106,"#feaae8",78],
[1111556738,-172,101,"#f3a4e8",76],
[1140536675,-150,85,"#f19fe8",84],
[1173643437,-40,97,"#f5a9e8",119],
[1154009809,66,169,"#fab0e8",197],
[1141501403,66,169,"#f7b1e8",197],
[1180380353,-150,84,"#ffade5",83],
[1189804451,66,169,"#d1b9ff",197],
[1327655789,-68,143,"#ceafff",68],
[1417749109,-95,121,"#f0f0f4",90],
[1467171855,-95,136,"#f5f1f4",101],
[1448547633,-68,111,"#fff8f1",64],
[1565368589,-68,111,"#dcecf4",64],
[1655527445,-40,119,"#eff3f4",82],
[1701689945,-68,112,"#f6f7f4",69],
[1802098605,-68,105,"#eff3f4",57],
[1884355547,15,141,"#e9f5f4",140],
[1922742403,-68,114,"#faf4f4",70],
[1933191693,-68,107,"#f0f5f4",65],
[1940928029,-40,136,"#eff4f4",112],
[1995226641,-68,107,"#eaeef4",55],
[2428682229,15,105,"#ffddd8",107],
[2465901939,15,107,"#ffefe5",95],
[2472165373,15,104,"#ffede0",81],
[2476415223,-40,105,"#ffabb8",94],
[2480653375,15,104,"#ffe8db",76],
[2458109937,66,118,"#ebfcda",156],
[2464297954,-40,104,"#e0fcdd",114],
[2527489801,-68,85,"#de7578",146],
[2564750807,-68,58,"#dd7577",144],
[2575200089,-68,95,"#e07577",153],
[2579449939,-150,104,"#e17577",197],
[2583663771,-40,103,"#dd7573",197],
[2556950429,-68,62,"#e97573",169],
[2550530958,-68,51,"#de7577",124],
[2636168582,15,72,"#ff6379",141],
[2629442733,-68,63,"#ff647c",143],
[2637247035,-68,110,"#ff5d72",197],
[2626789557,-68,107,"#ff596e",188],
[2622523327,-68,106,"#ff6480",171],
[2618317687,-40,108,"#ff6480",197],
[2656805945,-172,73,"#ff626b",152],
[2739178018,-68,77,"#f3e7e8",141],
[2728381633,-68,76,"#f3ecf4",134],
[2736079519,-68,77,"#f3eaee",159],
[2729824273,-68,77,"#f3e9ea",129],
[2721328083,-68,82,"#f3e9f4",180],
[2760255105,-172,76,"#f3eeed",122],
[2807212135,-172,77,"#f3ebfc",134],
[2843269838,-68,81,"#f3ecfb",178],
[2826173541,-68,79,"#f3dafc",164],
[2835976963,-150,104,"#d7a2ff",197],
[2829648269,-68,111,"#daa8ff",197],
[2821257807,-95,111,"#daa8f4",197],
[2860242733,-68,105,"#ffe6e1",178],
[2910250947,-68,106,"#ffe4f4",145],
[2924981753,-68,95,"#ffeced",152],
[2932683241,-68,111,"#ffecee",182],
[2924268075,-68,111,"#fff3f1",197],
[2917136420,-40,99,"#f6f0f4",88],
[3010123567,-68,109,"#ffeff0",173],
[3015450355,-68,93,"#ffe5ea",129],
[3022740765,-68,111,"#ffeeed",190],
[3034669381,-68,111,"#ffeeea",182],
[3026229895,-68,106,"#ffeef4",197],
[3086321878,-68,109,"#ffe4e5",106],
[3049042188,-95,99,"#f3ebf4",85],
[3094328079,-95,110,"#ffe2e6",157],
[3104704139,-68,107,"#ffdbdc",130],
[3121547953,-68,108,"#ffedf1",140],
[3120861857,-68,168,"#ffe7ec",159],
[3129305443,-68,162,"#ffdad4",149],
[3206879235,-95,147,"#ffd6d0",86],
[3261554568,15,163,"#ffe5e7",142],
[3252894421,-68,149,"#fff1f0",87],
[3224945181,-68,159,"#fdf2f4",112],
[3277455471,-68,131,"#ffd9d2",99],
[3377913325,66,127,"#ffd5cb",118],
[3380630991,15,151,"#fff0ec",128],
[3360917877,-68,135,"#ffeee5",80],
[3422262719,-95,87,"#ffeee7",75],
[3418048887,-95,90,"#ffd2c6",103],
[3362993556,-95,89,"#fdeff4",90],
[3429879157,-40,93,"#ffeee5",173],
[3449881046,66,87,"#ffeee3",197],
[3477736777,-40,98,"#ffe4d8",197],
[3487853107,-68,109,"#ffe9e0",197],
[3459757705,66,111,"#ffe6db",197],
[3464880055,66,111,"#ffefe1",197],
[3446918815,66,111,"#ffecd8",197],
[3521059283,-95,111,"#ffeedc",197],
[3524748592,-95,111,"#fff2e1",197],
[3580772005,-68,111,"#ffeddf",197],
[3587750551,-68,95,"#ffecde",148],
[3612286523,-172,111,"#ffe9d2",197],
[3623086159,-68,111,"#ffefe0",197],
[3560674476,-68,111,"#ffe8d1",197],
[3603096877,-68,104,"#ffe7d9",120],
[3594499029,-68,91,"#ffe6db",84],
[3598499379,-68,91,"#ffe2d4",94],
[3975631954,15,73,"#ffd3de",100],
[3965155367,15,73,"#ffabc2",170],
[3984893085,15,74,"#ffaac2",194],
[3992447657,-40,74,"#ffa5bc",101],
[3979791779,-40,73,"#ffb6cc",106],
[3986726645,66,73,"#fef9f4",128],
[4018688828,-95,73,"#ffc5d2",73],
[4008048239,-68,74,"#ffb5c8",84],
[4075529470,-68,40,"#ffb7dd",128],
[4075529470,-68,31,"#ff368e",128],
[4065036427,-68,40,"#ffb4db",188],
[4065036427,-68,31,"#ff328c",188],
[4086846513,-68,41,"#ffb3dc",194],
[4086846513,-68,32,"#ff328c",194],
[4092271109,-150,41,"#ffafd5",144],
[4092271109,-150,32,"#ff2e86",144],
[4079631631,-68,41,"#ffb7dd",184],
[4079631631,-68,32,"#ff368e",184],
[4085534353,-68,40,"#ff7fb6",125],
[4085534353,-68,31,"#ff7fb6",125],
[4054614872,-68,40,"#ff3589",90],
[4054614872,-68,31,"#ff3589",90],
[4112107211,-68,40,"#ffa7cf",108],
[4112107211,-68,31,"#ff267f",108],
[4161795226,-68,37,"#eeebf4",110],
[4172273903,-68,39,"#e7e6f4",107],
[4185654357,-68,38,"#e2e5f4",101],
[4178528865,-68,37,"#dfe2f4",90],
[4191055211,-68,39,"#f6f6f4",102],
[4185423677,-68,47,"#fdfaf4",140],
[4216369908,-68,38,"#e6e7f4",81],
[4215117479,-68,38,"#faf8f4",79],
[4280515549,-68,40,"#e2e3f4",93],
[99613013,66,39,"#e4e1f4",77],
[82382233,15,44,"#ede5f4",104],
[76085642,15,41,"#f3eaf4",99],
[69785087,15,41,"#eae5f4",94],
[100337989,15,39,"#efe9f4",85],
[88694907,15,39,"#e4e1f4",77],
[74981131,-40,37,"#f8d4bd",70],
[129000424,-40,37,"#f9d4bd",68],
[254660162,15,41,"#f5d3bd",87],
[260956727,15,42,"#f2d1bd",88],
[241057421,15,41,"#f2d2bd",84],
[261420093,-40,45,"#fdd5bd",98],
[250986197,-40,39,"#f7d5bd",75],
[241118203,-40,38,"#efd0bd",71],
[232229840,-40,37,"#fbd5bd",68],
[296133103,-95,37,"#f6d4bd",70],
[414373589,15,41,"#f1eaf4",84],
[436972789,-40,45,"#ffeff4",100],
[443177190,-40,42,"#fbeff4",95],
[449475731,-40,41,"#f3eaf4",84],
[459990557,15,40,"#f7ecf4",75],
[468849459,-40,37,"#ede6f4",68],
[464703483,-40,37,"#fbeff4",68],
[412222836,-68,37,"#f0e8f4",66],
[611206317,-40,47,"#ffd3b4",107],
[605008062,-40,43,"#ffd7ba",96],
[615488715,-40,44,"#fcd8bd",92],
[628899953,-40,41,"#fedabd",84],
[621743685,15,39,"#ffd9ba",77],
[642156900,15,37,"#f3d0bd",68],
[627669867,-40,37,"#fdd6bd",70],
[623486883,-40,38,"#ffd5b5",71],
[779788985,15,50,"#ffd6b9",116],
[773543594,15,47,"#f6d1bd",103],
[784038623,15,48,"#fcd7bd",94],
[795387493,15,87,"#edd0bd",95],
[790358097,15,83,"#fdd9bd",83],
[802869083,66,78,"#f6d3bd",76],
[791006287,-40,80,"#fad5bd",74],
[753774764,15,78,"#f1d1bd",76],
[2384355505,66,140,"#ffdeec",197],
[2396381401,66,118,"#ffd4e6",148],
[2435411247,15,61,"#da96f6",77],
[2455539075,66,70,"#da9bfa",158],
[2451481439,-40,62,"#da97f8",88],
[2495629870,66,71,"#d9a4ff",174],
[2543016296,-40,63,"#da97f8",101],
[2535218481,15,67,"#daa1f9",133],
[2587899759,-68,60,"#da8ff3",59],
[2565487325,66,66,"#da92f1",180],
[2562836173,66,74,"#da99f4",193],
[2598673098,-68,69,"#daa2fd",162],
[2602894139,15,62,"#da93f4",118],
[2606669099,15,67,"#ff8bdd",143],
[2592076903,15,61,"#ff8fdf",97],
[2659286584,15,62,"#ff91df",100],
[2639847353,-40,65,"#ff9ae3",132],
[2766174681,-68,61,"#ffab81",57],
[2862438169,-68,64,"#ffa587",67],
[2932261853,-68,63,"#ff8c7d",66],
[3088207781,66,61,"#ffcbb6",92],
[3114982723,15,59,"#ffcbbb",94],
[3087683533,-68,61,"#ffcbb2",57],
[3117556498,-40,94,"#ece7f4",73],
[3228108501,-68,107,"#ffcfcd",67],
[3246010531,66,105,"#f4edf4",104],
[3232361497,-40,131,"#fdedf4",103],
[3283077390,15,105,"#eae7f4",77],
[3344843015,-68,125,"#beb8e6",90],
[3331169725,-68,137,"#beb9de",106],
[3374346177,-68,125,"#beb5df",60],
[3824460145,15,144,"#ffd5ca",197],
[3795673635,66,135,"#ffeee2",162],
[3824074393,66,126,"#ffeee5",121],
[3818349818,66,121,"#ffeee2",92],
[3849017721,-172,123,"#ffedd8",95],
[3888503311,-172,131,"#ffe2db",101],
[3884254919,-172,118,"#ffece2",76],
[3924349677,-68,137,"#ffdbd2",139],
[3893473927,-68,141,"#ffeee3",181],
[3921833533,-68,137,"#ffdbd7",156],
[4018097277,66,106,"#ffe9df",197],
[4000695019,66,107,"#ffe6db",197],
[4001210241,66,109,"#ffdfd5",190],
[4010169158,15,59,"#ffe4db",116],
[4023284017,-95,62,"#ffe8d5",116],
[4057067547,-172,90,"#ffe4dd",86],
[4052823251,-172,90,"#ffe2da",88],
[4075856492,-172,86,"#ffe1d4",77],
[4209417361,-68,81,"#ffd2c3",59],
[578681073,66,123,"#ffdcdd",80],
[608844913,-68,102,"#fffaed",50],
[755702133,66,124,"#ffe8e8",83],
[930074301,66,135,"#ffdada",100],
[1100616865,66,112,"#ffd4d5",74],
[1110963481,-68,102,"#ffb3b8",48],
[1263951581,-68,116,"#fef5f4",68],
[1312561381,-68,116,"#fef5f4",68],
[1326473383,-68,107,"#f4eff4",55],
[1320219177,-68,102,"#ffa5b6",50],
[1410451577,-68,112,"#ffe3e9",67],
[1532303953,-68,102,"#ffa0b4",50],
[1554999037,-68,111,"#fef1f4",64],
[1659918373,-68,109,"#ffa6b9",65],
[1659627637,66,107,"#ffa4b8",92],
[1748530257,-68,105,"#ffa5b6",62],
[1817225761,66,131,"#ffdbd7",153],
[1814291477,66,135,"#ffdad4",165],
[1842121930,66,131,"#ffe9e2",118],
[1835835583,66,131,"#ffe3de",116],
[1812796731,15,126,"#ffddd8",124],
[1844824709,15,136,"#ffe9da",137],
[1866983015,-95,119,"#ffe1db",82],
[1836990172,-172,123,"#ffe4da",93],
[1916033605,-68,104,"#ffbe99",144],
[1917260913,-68,64,"#ffbb95",152],
[1914782887,-68,103,"#ffc19c",122],
[1981360983,15,101,"#ffc4a2",153],
[2013270161,15,55,"#ffd2a6",150],
[2019681410,-40,54,"#ffd3ad",130],
[2025965815,15,52,"#ffcea8",123],
[2035485811,-150,91,"#ffc9a5",89],
[2013793241,-172,106,"#ffc6a5",197],
[2021344749,-172,105,"#ffbd9b",178],
[2068452392,-172,90,"#ffcea5",88],
[2084379315,-68,106,"#ffc29a",140],
[2146188157,-68,106,"#ff9c88",153],
[2141156681,-68,105,"#ff9a86",166],
[2181381466,-40,89,"#ffcea7",126],
[2191855919,-40,97,"#ffcda8",119],
[2194643765,15,55,"#ffd1a6",150],
[2194754079,-172,105,"#ffc6a3",174],
[2190579415,-68,89,"#ffc7a3",88],
[2180070416,-172,87,"#ffcea4",90],
[2244077713,-68,107,"#ffcba6",197],
[2243077797,-68,119,"#ffcba6",197],
[2297608827,-68,105,"#ffc298",134],
[2346112513,-68,71,"#ffbb97",166],
[2371949561,15,73,"#ffc6a1",184],
[2363220225,15,55,"#ffcca1",148],
[2361005330,15,54,"#ffcda7",127],
[2350528871,15,52,"#ffcba6",125],
[2352311967,-150,93,"#ffc09c",92],
[2350146648,-172,85,"#ffcba0",81],
[2392254951,-68,98,"#ffc09e",157],
[2445936253,-68,107,"#ffbe9a",189],
[2470888221,-68,73,"#ffc19b",157],
[2492127555,-68,98,"#ff927e",142],
[2548971481,66,82,"#ffd3a9",197],
[2546322369,15,81,"#ffd6ad",186],
[2537462265,66,55,"#ffd1a2",149],
[2539613674,15,54,"#ffd2ab",124],
[2550088095,15,52,"#ffd4ab",135],
[2577941831,-150,48,"#ffcfa6",87],
[2597510652,-172,46,"#ffcfa1",85],
[2595096751,-68,64,"#ffede3",172],
[2634180405,-68,76,"#ffe8d7",197],
[2648308581,-68,64,"#ffebdd",188],
[2710257587,15,76,"#fff0e4",141],
[2699725367,15,102,"#ffefe5",176],
[2710942129,15,54,"#ffefde",141],
[2717140386,15,53,"#fff0e2",118],
[2737150097,-150,87,"#ffa6d6",197],
[2747115769,-172,64,"#ffa9da",192],
[2739870991,-68,46,"#ffa6d6",82],
[2698949576,-68,81,"#ffa4d0",90],
[2817477655,-68,54,"#ffa7d6",137],
[2794387859,-68,64,"#ffa4d3",175],
[2841233421,-68,77,"#ff9ec7",197],
[3613395911,15,114,"#ffd0af",197],
[3642467255,15,111,"#ffd3ae",197],
[3624967405,-40,96,"#ffceac",197],
[3682450509,-95,111,"#ffefe9",197],
[3714786547,-68,111,"#ffe9e8",197],
[3712243755,-68,126,"#ffe6e2",197],
[3745485587,-68,111,"#ffefe8",197],
[3757329409,-68,126,"#ffebe7",197],
[3752449381,15,97,"#ffe6e1",197],
[3754434934,15,87,"#ffe8e3",197],
[3716225196,15,111,"#ffe7e7",197],
[3817859951,-68,111,"#ff6686",197],
[3779631815,-68,106,"#ff6d89",151],
[3855860607,-68,111,"#ff6984",197],
[572474443,-40,111,"#eeecf4",71],
[682488213,-68,102,"#ffa6bb",50],
[1189505699,-40,157,"#ffe0b1",94],
[1203213413,15,121,"#ffefec",92],
[1174635547,-68,116,"#ffd8dc",68],
[1228028955,-68,111,"#ffe3e6",64],
[1375412309,15,137,"#fbfceb",120],
[1554332271,-40,112,"#ffe3e4",84],
[1544383617,66,118,"#ffeae5",143],
[1552717635,-68,104,"#ffdadd",49]
];
const ADDED=[
[167.775,604,578,53,"mine","#ff225e",1.09],
[172.575,604,578,53,"mine","#acffb4",0.82],
[176.075,604,578,52,"mine","#ffbeb4",1.19],
[182.175,776,578,61,"fan","#ffb6c1",0.87],
[198.015,68,340,72,"peony","#97ffb9",0.59],
[200.215,460,412,48,"peony","#ffa5a5",0.64],
[200.315,908,388,56,"peony","#ff9996",0.63],
[200.815,300,396,53,"peony","#ffbbbd",0.72],
[200.915,92,380,59,"peony","#fff1d0",0.78],
[201.615,60,364,64,"peony","#ff6b75",0.74],
[202.415,1276,428,42,"peony","#fff1a5",0.54],
[204.315,732,340,72,"peony","#dcb3ff",0.59],
[205.215,1148,340,72,"peony","#a8a2ff",0.62],
[205.775,1274,578,54,"mine","#ffe1df",0.82],
[216.288,776,578,54,"mine","#ff287d",0.9],
[219.028,476,388,56,"peony","#ff81cc",0.6],
[219.128,1116,364,64,"peony","#ff2f92",0.78],
[223.028,52,388,56,"peony","#ffd8bc",0.6],
[226.128,76,252,95,"chrys","#ffb8ae",0.68],
[227.228,76,412,48,"peony","#79ffb0",0.48],
[227.228,276,404,51,"peony","#6fffb8",0.52],
[230.088,32,578,74,"fan","#ffe19a",0.9],
[231.588,32,578,52,"mine","#ffda97",0.9],
[231.988,914,578,107,"silver","#fff6f3",1.38],
[232.588,604,578,55,"mine","#9effc5",1.19],
[232.788,438,578,61,"fan","#edfeff",0.95],
[232.988,776,578,75,"fan","#d9ffc4",1.48],
[232.988,1169,578,54,"mine","#77ff7c",0.92],
[233.128,292,348,70,"peony","#6dffaf",0.49],
[233.128,628,348,70,"peony","#77ff9f",0.55],
[233.288,1050,578,124,"silver","#6aff8b",1.48],
[233.888,604,578,67,"fan","#f5fbff",0.92],
[234.588,32,578,53,"mine","#ffebb6",0.9],
[234.788,235,578,74,"fan","#ffe7fa",0.98],
[235.788,914,578,74,"fan","#ffd6dd",0.95],
[236.588,604,578,76,"fan","#f6e6ff",1.03],
[250.028,92,356,67,"peony","#eaffcb",0.67],
[250.188,776,578,60,"fan","#ff82a4",1.48],
[250.288,914,578,52,"mine","#ff596e",1.48],
[250.388,1050,578,52,"mine","#ff5e67",1.48],
[256.388,32,578,54,"mine","#ffb053",1.33],
[257.088,914,578,76,"fan","#ffb12c",1.48],
[257.188,1050,578,54,"mine","#ff9519",1.48],
[257.188,1169,578,58,"fan","#ff9b28",1.48],
[258.188,32,578,52,"mine","#ffb04e",1.36],
[258.288,235,578,52,"mine","#ffbc65",1.44],
[258.388,438,578,52,"mine","#ffb160",1.46],
[258.388,604,578,53,"mine","#ffbf61",1.48],
[258.588,776,578,63,"fan","#ffc35c",1.48],
[258.588,914,578,58,"fan","#ffaa2b",1.48],
[258.688,1050,578,52,"mine","#ff890f",1.48],
[258.788,1169,578,52,"mine","#ff9012",1.48],
[258.888,1274,578,52,"mine","#ff6f0f",1.48],
[260.088,235,578,52,"mine","#ffbf61",1.38],
[260.088,438,578,52,"mine","#ffad5b",1.41],
[260.088,604,578,53,"mine","#ff647a",1.44],
[260.088,776,578,53,"mine","#ffba44",1.48],
[260.088,914,578,52,"mine","#ffa626",1.48],
[260.088,1050,578,52,"mine","#ff860f",1.48],
[260.088,1169,578,52,"mine","#ff9115",1.48],
[260.088,1274,578,52,"mine","#ff720f",1.48],
[260.188,32,578,52,"mine","#ffb14a",1.44],
[262.028,300,348,70,"peony","#ffaaa0",0.58],
[269.628,1156,420,45,"peony","#ffa488",0.55],
[269.728,1276,404,51,"peony","#ffb297",0.51],
[285.288,32,578,52,"mine","#ffbcc5",0.82],
[285.288,438,578,52,"mine","#ff9281",1.06],
[285.288,776,578,52,"mine","#ff3b5d",1.06],
[285.288,1050,578,53,"mine","#ff6d4a",0.92],
[290.088,1050,578,124,"silver","#ffc1a7",1.48],
[290.188,1169,578,124,"silver","#ffd4bb",1.48],
[290.288,1274,578,124,"silver","#ffc9a7",1.48],
[290.428,900,348,70,"peony","#ff33cf",0.61],
[334.512,32,578,58,"fan","#ffce90",0.82],
[338.152,1108,404,51,"peony","#fdffdb",0.62],
[338.352,1268,380,59,"peony","#eaffbf",0.69],
[342.252,1164,356,67,"peony","#b5ffae",0.52],
[345.012,604,578,53,"mine","#92ffb1",0.82],
[378.112,604,578,61,"fan","#e1e0ff",0.82],
[378.412,1050,578,74,"fan","#d0cdff",0.95],
[379.252,444,340,72,"peony","#b2b8ff",0.62],
[379.652,1156,420,45,"peony","#e4e0ff",0.58],
[380.152,124,380,59,"peony","#ffb6c5",0.61],
[380.452,244,300,86,"peony","#ffbdcb",0.53],
[383.052,68,364,64,"peony","#ffddff",0.69],
[385.552,92,300,86,"peony","#aae6ff",0.76],
[385.852,780,324,78,"peony","#c2d9ff",0.78],
[386.552,1140,316,81,"peony","#ff9db5",0.55],
[386.752,260,348,70,"peony","#b6ceff",0.69],
[416.812,914,578,62,"fan","#d6f7ff",0.84],
[418.512,1050,578,55,"mine","#bbfbff",0.87],
[418.552,468,372,62,"peony","#e2feff",0.5],
[427.752,1028,356,67,"peony","#ffc4bd",0.59],
[431.812,1169,578,61,"fan","#e0ddff",0.82],
[499.812,914,578,93,"silver","#ffcdbf",1.48],
[499.812,1169,578,124,"silver","#ffc5b3",1.48],
[501.152,220,212,95,"chrys","#ff284b",0.69],
[501.812,1169,578,77,"fan","#ffd8a7",0.84],
[504.452,108,276,94,"chrys","#ff1840",0.66],
[523.931,32,578,78,"fan","#ffc29f",1.14],
[533.731,32,578,78,"fan","#ffb595",1.06],
[535.131,32,578,73,"fan","#ffbd94",1.03],
[535.531,1274,578,60,"fan","#ff96b7",0.82],
[561.231,1050,578,67,"fan","#fffcd9",0.9],
[561.331,235,578,62,"fan","#f9ffd3",0.87],
[562.731,1050,578,70,"fan","#f0ffc5",0.98],
[577.331,1274,578,75,"fan","#c8ff98",0.95],
[577.971,1268,348,70,"peony","#ffbdab",0.51],
[578.071,1068,332,75,"peony","#ffdbe1",0.53],
[579.071,1276,396,53,"peony","#ffcdbc",0.69],
[579.571,884,356,67,"peony","#ffd1db",0.61],
[579.571,1020,380,59,"peony","#ffd9dd",0.57],
[582.171,1268,420,45,"peony","#ffa08e",0.52],
[584.571,860,308,83,"peony","#ffd6e3",0.57],
[584.671,116,228,95,"chrys","#ffe2e9",0.48],
[613.231,604,578,58,"fan","#faffc1",1.01],
[613.231,914,578,70,"fan","#e1ffa9",1.3],
[613.231,1050,578,61,"fan","#e4ffad",0.87],
[616.131,604,578,73,"fan","#dcffb3",1.25],
[619.131,604,578,55,"mine","#f9ffb6",0.84],
[619.231,1050,578,83,"silver","#e1ff9f",1.36],
[622.131,914,578,53,"mine","#d7ffaa",0.82],
[631.031,32,578,58,"fan","#ffa28b",0.84],
[657.731,438,578,55,"mine","#c6d9ff",1.06],
[677.231,914,578,69,"fan","#d3ffed",0.9],
[677.471,292,308,83,"peony","#9bd9ff",0.78],
[677.931,604,578,65,"fan","#daffec",1.17],
[677.931,776,578,102,"silver","#d1ffe6",1.28],
[681.131,604,578,58,"fan","#ddfff1",0.84],
[681.131,914,578,87,"silver","#d7ffec",1.03],
[681.831,776,578,124,"silver","#cbffe1",1.48],
[685.131,235,578,69,"fan","#e7d3ff",0.98],
[685.471,276,348,70,"peony","#b6deff",0.78],
[685.871,476,316,81,"peony","#d9fcff",0.71],
[687.071,100,324,78,"peony","#b0f9ff",0.78],
[689.371,476,356,67,"peony","#b4fff4",0.67],
[689.931,914,578,68,"fan","#d9e8ff",0.82],
[693.931,1050,578,71,"fan","#d0eaff",0.9],
[697.371,1164,380,59,"peony","#90fff1",0.59],
[701.671,1156,404,51,"peony","#8afff0",0.7],
[705.371,1276,404,51,"peony","#ffd098",0.72],
[714.671,76,380,59,"peony","#ffcda4",0.78],
[715.831,235,578,87,"silver","#ffccea",1.06],
[717.131,32,578,70,"fan","#ffcdae",0.92],
[719.071,124,300,86,"strobe","#ffb9a0",0.73],
[719.631,235,578,67,"fan","#ffeffb",0.87],
[722.871,1260,380,59,"peony","#ffa58e",0.78],
[724.471,764,396,53,"peony","#ffada1",0.65],
[725.071,492,308,83,"peony","#ffb6ab",0.64],
[725.171,60,364,64,"peony","#ffbdae",0.76],
[726.331,235,578,61,"fan","#ffd2c1",0.82],
[727.371,516,340,72,"peony","#ff9c99",0.78],
[727.571,492,244,95,"peony","#ffb3b2",0.65],
[728.371,268,196,95,"chrys","#ffbdcb",0.64],
[728.471,340,332,75,"peony","#ffaca2",0.57],
[759.071,1084,324,78,"peony","#ff2da4",0.53],
[762.971,1084,292,89,"peony","#ff3aba",0.55],
[812.171,268,380,59,"peony","#ffb39f",0.74],
[815.671,52,324,78,"peony","#ffb89a",0.58],
[820.271,100,308,83,"peony","#ffc0d3",0.71],
[826.531,604,578,67,"fan","#ffc6d8",0.87],
[856.599,116,300,86,"peony","#ff9188",0.61],
[856.599,124,380,59,"peony","#ffadae",0.59],
[875.059,1050,578,124,"silver","#ffdee9",1.48],
[880.659,914,578,124,"silver","#fffffe",1.48],
[883.159,776,578,55,"mine","#e3f6ff",0.92],
[883.159,914,578,124,"silver","#dff9ff",1.48],
[886.159,914,578,74,"fan","#dcfeff",1.19],
[886.559,604,578,62,"fan","#cef3ff",1.01],
[886.559,776,578,104,"silver","#dcfcff",1.25],
[886.759,1169,578,68,"fan","#d2fbff",0.9],
[889.159,604,578,61,"fan","#dbf4ff",1.11],
[889.559,776,578,53,"mine","#f6faff",0.82],
[892.159,776,578,83,"silver","#ff98b7",1.22],
[892.359,914,578,63,"fan","#ffb7cb",0.98],
[907.159,1169,578,69,"fan","#ffe7de",0.82],
[910.199,84,372,62,"peony","#ff9be1",0.59],
[913.399,92,388,56,"peony","#ff96f8",0.78]
];
// Independently phased volleys in sections with overlapping breaks.
function refineRows(list,cue){
 const ice='#cdeaff',rose='#ff174d',mint='#99ffaf',gold='#ffd2aa',blue='#4b77ff';
 const stream=randomStream(10262026),pm=x=>(stream()*2-1)*x;
 const lanes=[104,285,454,624,776,911,1046,1166,1273];
 const clear=(a,b,g=false)=>{for(let j=list.length-1;j>=0;j--)if(list[j].ground===g&&list[j].t>=a&&list[j].t<b)list.splice(j,1)};
 const row=(t,xs,y,r,k,c,d,props={},dt=.14)=>xs.forEach((x,j)=>{
   const val=v=>Array.isArray(v)?v[j%v.length]:v;
   const h=(Array.isArray(y)?val(y):y+.052*x)+pm(9);
   cue(t+stream()*dt,x+pm(6),h,val(r)*(1-x*.000145)+pm(4),k,val(c),val(d),{lift:.35,...props})
 });
 // Sparse starbursts should leave a dark gap before the next fan.
 for(const e of list){
  const {t,x,y,r}=e;
  if(e.ground){
   if(t>230&&t<235)e.power=.24;
   if(t>736.51&&t<741.45)e.power=.14;
   if(t>741.45&&t<747.82){e.r*=1.39;e.color='#ffc18c';e.power=.83}
   if(t>944.15&&t<945.12&&x>620&&x<875)e.power=(e.power||1)*1.58;
   if(t>488&&t<503)e.power=.45;
   if(t>522&&t<528){e.r*=.76;e.color=x%2?rose:ice}
   if(t>718.7&&t<728)e.power=(e.power||1)*1.3;
   continue
  }
  if(t>61&&t<69&&e.opening==='foil')e.power*=.74;
  if(e.kind==='salix')e.power=.92;
  if(t>104.5&&t<115.5){e.power=(e.power||1)*1.37;e.color='#ff1245'}
  if(t>133.5&&t<140.2){e.power=(e.power||1)*1.21;e.r*=.91}
  if(t>168.6&&t<176&&e.opening==='spokes'){e.life=1.76;e.power=1.42;e.r*=.87}
  if(t>230&&t<235){e.power=(e.power||1)*(y>325?1.39:1.75);if(y<325){e.kind='chrys';e.color=gold;e.inner=null}}
  if(t>259&&t<265&&e.opening==='wheel'){e.color=x<390?'#ffd9b5':rose;e.inner=gold;e.power=1.48}
  if(t>296&&t<301)e.power=(e.power||1)*.65;
  if(t>327.3&&t<339.25){
   e.color='#ffd6bc';e.inner=['#ff88e1','#bbffdf','#ffd2cd','#9bdaff'][Math.floor(x/310)%4];
   e.kind='brocade';e.life=3.12;e.power=.71;e.r=r*1.14;e.fill=.16
  }
  if(t>=339.25&&t<348.45){
   e.color=t>344.68?'#fff3df':'#8bffb1';e.power=.89;e.fill=.23;e.life=2.24;
   if(t>344.68){e.kind='chrys';e.inner='#fff1b7'}
  }
  if(t>468.3&&t<469){e.life=x>412&&x<570||x>696&&x<854?2.16:1.28;e.power=(e.power||1)*.86}
  if(t>471.4&&t<472.8){e.power=1.4;e.life=2.18;e.y+=x<560?-12:16}
  if(t>481&&t<487.8&&r>80){e.life=3.6;e.power=(e.power||1)*1.14;if(t>486.4){e.color=blue;e.inner=blue}}
  if(t>522.1&&t<532.6){e.r*=.75;e.power=t<527.42?1.45:1.03;e.color='#ddf7ff';e.inner='#edfaff'}
  if(t>538.9&&t<551.4&&e.basket){e.life=3.36;e.power=1.19}
  if(t>597.4&&t<598.1){e.inner=x<230?blue:x>470&&x<860?'#ff808c':'#d7ffb5';e.power=1.38}
  if(t>711&&t<713.96){e.life=e.middle==='remnant'?2.91:2.26;e.power=.89}
  if(t>736.5&&t<750.6&&e.fx==='wave'){e.power*=t<743?1.12:1.04;e.color='#0f9eff';e.inner='#1c55ff';e.r*=1.04}
  if(t>781&&t<783.12){e.r*=1.14;e.power=(e.power||1)*1.09}
  if(t>783.12&&t<784.2){e.power=1.72;e.inner='#fff7bd';e.r*=1.13}
  if(t>835.73&&t<839.44){e.color='#ffe2d7';e.inner='#ffe5cf';e.power=.47;e.life=2.14}
  if(t>995.3&&t<997&&e.kind==='ring'){e.r*=.84;e.color=rose}
 }
 // Interleaved colour changes and differential burn across the low and high rows.
 for(const e of list){
  const {t,x,y,r}=e;
  if(e.ground){
   if(t>91.2&&t<98){e.power=(e.power||1)*(e.kind==='mine'?.31:.81);e.color='#ff1953'}
   if(t>599.9&&t<601.1)e.t+=.42;
   if(t>717&&t<728&&e.kind==='silver')e.r*=1.31;
   continue
  }
  if(t>350.9&&t<366.6)e.power=(e.power||1)*(e.middle==='rain'?.68:.92);
  if(t>408&&t<408.5&&e.hero){e.power=1.41;e.color='#ff6787';e.inner='#ff0d3a'}
  if(t>408.65&&t<409.2&&x>600&&x<650)e.color='#ffcc82';
  if(t>470&&t<474&&e.middle==='pearl'){e.power=1.56;e.fill=.52}
  if(t>565.3&&t<576&&e.middle==='spray'&&e.y<388)e.y+=31;
  if(e.kind==='star'){e.core-=[0,.07,.11,.08,.14,.025,.095,.15,.07][[85,291,455,620,783,889,1017,1149,1267].indexOf(x)]||0;e.color='#347aff'}
  if(t>705&&t<710.7&&!e.fixed){e.power=(e.power||1)*.82;e.life=Math.min(2.27,e.life||2.27)}
  if(t>185&&t<197.55){
   const white=x>200&&x<505||x>655&&x<814;
   e.color=white?'#f5f0ff':'#ffb15e';e.kind=white?'chrys':'peony';e.fill=white?.26:.18;
   e.life=white?2.93:2.54;e.power=1.13
  }
  if(t>204&&t<209.9){e.opening=null;e.kind='peony';e.r*=.72;e.life=2.46;e.color=t<205.44?'#ff9357':'#9daaff';e.fill=.12;e.power=.72;e.lift=1.18}
  if(t>242&&t<248&&e.opening==='crackle'){e.power=.87;e.r*=.86}
  if(t>719&&t<726.6&&e.kind==='cluster'&&!e.floret)e.power=(e.power||1)*.86;
  if(t>874&&t<877&&!e.fixed)e.power=(e.power||1)*.83;
  if(t>578&&t<587){
    e.r*=.86;e.life=2.13;e.fill=.11;e.power=.89;
    if(x>350&&x<700&&t<581.1)e.color='#ff487e'
  }
  if(t>=681.18&&t<684.24){e.r*=.91;e.color=x>400&&x<610?'#d2afff':'#396aff';e.life=2.12;e.fill=.21;e.power=.91}
  if(t>687.1&&t<691){e.fill=.16;e.power=.77;e.life=2.34}
  if(t>692.87&&t<693.78&&e.middle==='pearl'){e.t=693.531+.049*Math.sin(x*3);e.y-=21;e.power=1.52;e.color='#8affde';e.inner='#e5ffbd';e.life=2.19;e.r*=1.15;e.jade=true}
  if(t>695.28&&t<701.3){e.fill=.2;e.life=2.26;e.power=.77;e.color=t>699?'#629dff':'#6be1f7'}
  if(t>=895.27&&t<898.34){e.life=1.95;e.power=.72;e.fill=.11;e.r*=.91;if(t>896.6){e.color='#487eff';e.inner=gold}}
  if(t>=942.69&&t<944.84&&e.fx==='silk'){e.life-=.27;e.power*=x<470?.96:.83}
 }
 for(const t of [204.04,205.86,207.97])row(t,piers,495,39,'cluster',gold,ice,{floret:true,power:.82,lift:0},.49);
 // Individual breaks visible between the regularly spaced cues.
 for(const [t,x,y,r] of [[105.11,741,269,129],[105.28,994,303,113],[106.34,490,332,115],[106.56,757,312,123],[106.82,1017,302,119]]){
   cue(t,x,y,r,'peony',rose,ice,{fill:.25,power:1.38,life:2.61,lift:.39})
 }
 row(106.49,[67,183,495,775,854,1058],266,29,'crossette','#fff4ec',rose,{power:.69,embedded:true},.95);
 row(170.62,lanes,310,55,'ring',[gold,gold,rose,rose,rose],rose,{opening:'wheel',life:2.36,power:1.42,lift:1.16});
 row(170.94,[284,488,729,954,1153],265,124,'peony',rose,null,{power:1.2,life:2.28,fill:.18});
 for(const t of [229.99,232.58,233.06])row(t,t<232?lanes.slice(2):lanes.slice(t<233?1:0),t<233?372:340,t<233?85:63,'strobe',mint,null,{life:1.96,power:1.27,lift:.71},.48);
 row(261.78,[113,312,453,635,777,922,1092,1253],327,54,'palm',[gold,rose,ice],gold,{life:2.21,power:1.65,lift:1.47},.62);
 for(const x of [234,607,1050])cue(262.23,x,578,93,'cross',ice,null,{power:1.6});
 clear(411.22,414.34);
 for(const [j,x] of [86,429,728,1018,1244].entries()){
   cue(411.55+j*.082,x,[213,253,278,313,297][j],[178,157,150,142,136][j],'peony',j%2?rose:'#9ba3ff',null,{fill:.11,power:1.12,life:2.98,lift:.64});
 }
 cue(411.24,739,253,137,'willow','#ffded9',null,{power:.72});
 cue(412.31,725,307,70,'chrys','#ffc651',gold,{life:1.13});
 for(const x of [68,719])cue(413.69,x,278,163,'peony',rose,null,{fill:.21,power:1.26,life:1.21});
 // Deep pink pistils, then alternating green and red glitter across the nine barges.
 clear(489.82,505.1);
 for(const [m,t] of [489.76,491.22,492.82,494.49,495.95,497.57,499.15,500.64,502.36,503.91].entries()){
  const c=m<3?rose:m===3||m===6||m===8?'#58ff79':m===9?'#fe2056':'#ff8278';
  row(t,lanes,320+pm(19),m<2?117:97,'strobe',c,null,{power:m<3?1.08:.81,life:m===9?2.34:2.46,lift:.73,fill:.26},.46);
  if(m!==9)row(t+.28,lanes,343+pm(15),76,'glitter',[mint,'#81ff91',m<3?'#ff8b89':mint,m<3?'#ffc3a0':rose,'#b4ffcc'],null,{power:1.09,life:1.98,fill:.39,lift:.29},.55);
 }
 for(const x of [206,799,1221])for(let i=0;i<6;i++)cue(501.05+pm(.43),x+pm(98),220+pm(64),32+pm(11),'peony',rose,null,{fill:.06,embedded:true,life:3.48,power:.47});
 for(const t of [522.25,523.51,524.94,526.31]){
  row(t,lanes,337,25,'strobe',ice,null,{life:1.42,fill:.65,power:2.75,lift:.08},.44);
  lanes.forEach((x,j)=>cue(t+.23+pm(.25),x-30,506+pm(12),32,'palm',j%2?rose:ice,gold,{life:1.04,embedded:true,power:.97}))
 }
 for(const t of [539.67,542.68,545.8,548.78])row(t,lanes,301,71,'palm','#fff6f1','#ffeaf3',{life:2.71,embedded:true,power:1.08},.78);
 clear(613,619.55);
 for(const [j,t] of [613.08,616.27,618.96].entries()){
   row(t,lanes,317,103,'peony',j===1?'#afffaa':'#fcffae',null,{fill:.36,life:1.57,lift:1.86,power:1.26},.19);
 }
 cue(616.97,298,361,96,'peony','#99ffb4',null,{life:2,power:1.31});
 // Sparse gold spokes on a distinctly smaller blue sphere. Short independent inner combustion.
 for(const e of list)if(e.t>=636.95&&e.t<649.01&&!e.ground){
  if(e.y<256||e.r<65){e.power=.79;continue}
  e.middle=null;e.r=Math.min(145,e.r)*.88;e.kind='chrys';e.color='#ffc18e';e.inner='#3e6eff';e.life=3.58;e.crown=true;e.power=.92
 }
 clear(718.89,727.94);
 for(const t of [719.15,720.27,721.06,723.32,724.59,725.11,725.92,726.84]){
  row(t,lanes,[316,296,331,341,359,379,341,363,395],82,'cluster',['#fff7dd','#ffba9a','#ff9079'],'#ffe8cd',{power:t>725.42?.79:1.67,lift:1.39,floret:true},.61);
  if(t>720&&t<725.45)row(t+.27,[176,332,523,697,832,951,1131,1244],323,65,'cluster','#ffb9a2',gold,{power:1.11,embedded:true,floret:true},.48)
 }
 for(const t of [738.19,739.58,740.88,742.24,743.54,745.02,746.47,747.86]){
  row(t,[75,251,409,562,706,814,952,1072,1210],323,21,'bouquet','#1fbfff','#087bff',{lift:0,embedded:true,fx:'shard',life:1.47,power:1.38},.58);
 }
 clear(803.3,809.11);
 for(const t of [803.83,806.34,808.57])row(t,lanes,[262,308,367,344,268,343,374,311,346],72,'cluster',[gold,'#ffb791','#ffb8a1'],'#ffc6aa',{power:1.35,lift:1.66,floret:true},.77)
}

function fitShow(list,cue){
 const idx=new Map(list.map(e=>[e.seed,e]));
 for(const [seed,dt,dx,dy,r,color,burn,energy,density] of AERIAL){
  const e=idx.get(seed);if(!e||e.fixed)continue;
  Object.assign(e,{t:e.t+dt*.001,x:e.x+dx,y:e.y+dy,r,color,life:burn/100,power:(e.power||1)*energy/100,fill:density/100});
 }
 for(const [seed,dt,r,color,energy] of BANKS){
  const e=idx.get(seed);if(!e||e.fixed)continue;
  Object.assign(e,{t:e.t+dt*.001,r,color,power:(e.power||1)*energy/100,jet:energy/100});
 }
 for(const [t,x,y,r,k,c,power] of ADDED)cue(t,x,y,r,k,c,null,y<550?{power,fill:.18,life:1.88,lift:.22}:{jet:power,power});
 refineRows(list,cue);
 for(const e of list){
  // Include sparks that keep falling after the carrier has burnt out.
  e.duration=Math.max(e.duration,e.kind==='salix'?18.8:e.opening==='solo'?8.55:e.ground?4.7:e.kind==='cloud'?5.15:e.kind==='willow'?10.85:e.kind==='tree'?5.4:e.kind==='strobe'&&e.opening?12:Math.max(e.kind==='chrys'?8.6:7.45,(e.life||0)*1.23+2.25));
 }
}


;

// score.js
"use strict";
const piers=[32,235,438,604,776,914,1050,1169,1274];
function pier(x){return piers.reduce((a,b)=>Math.abs(x-a)<Math.abs(x-b)?a:b)}
function actAt(t){
 let i=ACTS.length-1;
 while(i>0&&ACTS[i][0]>t)i--;
 return ACTS[i]
}
function buildShow(){
 const list=[];
 function cue(t,x,y,r,kind,color,inner=null,spec={}){
  const ground=groundTypes.has(kind),seed=(Math.imul(Math.round(t*1000),58127)^Math.imul(x|0,30937)^Math.imul(y|0,701))>>>0;
  const rand=randomStream(seed);
  const flight=ground||spec.embedded?0:Math.min(t,.52+Math.sqrt(579-y)*.157+rand()*.22);
  const pad=ground?x:pier(x)+rand()*12-6;
  const duration=kind==='salix'?14.8:ground?4.7:kind==='cloud'?2.9:kind==='willow'?8.5:kind==='brocade'?6.5:kind==='tree'?4.7:kind==='cluster'?3.9:5.9;
  list.push({t,x,y,r,kind,color,inner,ground,seed,flight,pad,duration,...spec})
 }
 for(const row of EVENTS){
  let [t,x,y,r,k,c,d]=row;
  const g=y>=550;
  if(t<18||t>996.56||t>36&&t<48||t>=140.58&&t<155.4)continue;
  if(!g&&t>87.19&&t<97.2||g&&t>87.32&&t<96.25)continue;
  if(!g&&t>798.6&&t<801.4)continue;
  if(!g&&t>=441.28&&t<449.55)continue;
  if(!g&&t>=569.20&&t<573.44)continue;
  if(!g&&t>655.6&&t<661.2&&x>610&&x<900&&y<290)continue;
  if(t>407.9&&t<410.5&&y<336&&x>600&&x<920)continue;
  if(t>900.4&&t<902.7&&y<325&&(Math.abs(x-452)<90||Math.abs(x-1012)<80))continue;
  if(t<62&&g&&Math.abs(x-610)>75)continue;
  const act=actAt(t),[start,motif,n,Y,R,col,accent,foot,footColor]=act;
  if(g){
   if(foot==='off'&&t>100)continue;
   if(foot&&foot!=='off'){k=foot;c=footColor||c}
   if(k==='arc')r=sat(r,55,94);
   if(k==='comet')r=Math.max(r,120);
   if(k==='silver')r=sat(r*1.52,86,165);
   if(t>82&&t<85)r=100;
   if(t>735&&t<736){cue(t,x,578,47,'fan','#fff0ff',null,{power:2,haze:.018,wash:'#ff358a'});r=37}
   if(t>798.3&&t<802){k='mine';c='#536eff';r=53}
   if(t>711.94&&t<714){c='#ebf5ff';r=68}
   if(t>138&&t<141)continue;
   cue(t,x,578,r,k,c,null,{lean:k==='cross'?Math.sin(t*2.35)*.27:0});
   continue
  }
  let power=1,lift;
  if(t>19&&t<34||t>=54&&t<64)lift=.03;
  if(t>=736.45&&t<751.1){k='cloud';lift=.015;power=1.08;c='#18bbff';d='#096bff';r=sat(r,13,26)}
  if(t>917&&t<947){c='#ffd7ac';lift=.43}
  if(t>962&&t<1003)lift=.06;
  if(t>95&&t<101)lift=0;
  if(k==='glitter'&&r<50)power*=1.24;
  if(motif&&motif!=='off'&&motif!=='tree'&&t>100&&!(t>734&&t<752)){
   if(n>1&&(Math.abs(y-Y)<103||k==='chrys'&&r>50)){
    k=motif;
    if(col)c=col;
    d=accent;
    r=Math.round(r*.51+R*.49)
   }
  }
  if(t>656.6&&t<661.2){k='strobe';c='#e6f4ff';d=null;r=86}
  if(t>916&&t<946){
   d=null;
   if(y>281){k=y>383?'chrys':(x%5===1?'brocade':'willow');r=sat(r,65,112);c=x%3===0?'#ffe9c9':'#ffd2b3';power=.79}
   else{c='#ffd4aa';power=.92;k='willow'}
  }
  if(t>=97&&t<101&&r<50){c=x%3?'#ffc9a3':'#fff6ff';power=.68}
  if(t>19&&t<34&&k==='palm'){k='cloud';c='#ffcb97';d='#ffad66';r=18;power=.56}
  if(t>54&&t<73&&k==='palm'){k='cloud';c=x%3?'#ffa789':'#eaabff';d='#ffb750';r=21;power=.68}
  if(t>650&&t<662&&y>300)c='#ecf7ff';
  if(t>=119.6&&t<122.94){k='brocade';power=.64;r=Math.min(101,r)}
  if(t>899&&t<901.03&&y>345){k='peony';c='#3544ff';d=null;r=87;power=.79}
  if(t>=122.95&&t<133.37){
   if(x===372||x===396)continue;
   k='double';r=sat(r,57,73);c='#5bd6ff';d='#ffdfb8';lift=.67;power=.89
  }
  if(t>310&&t<325)lift=.92;
  if(t>314.7&&t<324.4){
   const red=(t-314.7)%3<1.4;
   k=red?'ring':'cluster';r=sat(r*.7,31,51);c=red?'#ff1939':'#ffe6c0';d=red?'#fff5cd':'#fffbef';lift=1.36
  }
  if(t>489.84&&t<490.35){k='peony';c='#ff1041';d=null}
  if(t>710.8&&t<711.6){k='peony';r=94;c='#edffff';d=null;power=1.52}
  if(t>666&&t<669.75&&k==='ring'){r=30;power=.37;d=null}
  if(t>=669.75&&t<673.3){
   if(t===669.906){k='chrys';c='#aaf6ff';d='#74e9ff';r=x<640?125:114}
   else{k='ring';c='#ffab53';d=null;r=24+x%9;power=.34;lift=.04}
  }
  if(t>=901.03&&t<904.13&&y>350){
    k=t>902.2?'strobe':'peony';c=t>902.2?'#ffcb9c':'#334aff';d=null;r=t>902.2?31:91;lift=.22;power=.89
  }
  if(t>453.5&&t<460&&k==='double'){k='peony';c='#527bff'}
  if(t>137.72&&t<140.5){k='peony';c='#ff0756';r=Math.max(101,r);power=1.49}
  cue(t,x,y,r,k,c,d,{lift,power,haze:t>137.72&&t<140.5?.046:t>=917&&t<946?.0035:undefined,wash:t>=917&&t<946?'#ffaf97':undefined})
 }
 cue(5.28,748,219,94,'chrys','#bdfde6','#60ffb5',{lift:1.04,liftColor:'#a787ff',life:4.7,duration:7.7,power:.57});
 cue(5.59,747,225,56,'peony','#67ffba',null,{embedded:true,life:5.1,duration:7.7,power:.79});
 // The short silver cloud effects below the first three volleys obscure many individual flashes.
 for(const [a,b] of [[22.86,29.3],[58.95,69.4]]){
  const rnd=randomStream(146);
  for(let m=0;m<Math.round((b-a)*7.5);m++){
   const x=rnd()*1280|0;if(b<30&&x>650&&x<852)continue;
   cue(a+m*.13,x,333+Math.floor(x*.041+65*rnd()),18+Math.floor(10*rnd()),'cloud','#f2fbff','#a1ceff',{lift:0,power:.96})
  }
 }
 for(const t of [63.8,66.1,68.44])cue(t,604,578,45,'arc','#ff2080',null,{power:2,haze:.006});
 for(const t of [63.56,66.11,68.42,71.24]){
  for(let j=0;j<9;j++){
   const x=89+147*j;
   if(list.some(e=>Math.abs(e.x-x)<74&&e.r>58&&Math.abs(e.t-t)<1))continue;
   cue(t+.095*((j*7)%4),x,293+9*j,t>68?102:77,t>70?'strobe':'peony','#d9ffff',null,{lift:.12,power:.86})
  }
 }
 for(const x of [236,770,1174])cue(138.97,x,578,109,'comet','#fffaff');
 for(const t of [177.98,179.75,181.58]){
  for(let j=0;j<8;j++){
   const x=84+154*j;
   if(!list.some(e=>Math.abs(e.x-x)<75&&e.r>62&&Math.abs(e.t-t)<.76))
    cue(t+.055*(j%3),x,288+6*j,79,'strobe',j%3===0?'#ffbcc9':'#f3ffff',null,{power:1.18});
  }
 }
 for(const t of [537.41,539.1,541.05,543.22]){
  for(const x of piers.slice(0,8)){
    cue(t+.045*(x%9),x,578,84,'mine','#ff4590');
    cue(t+.54,x,477,37,'strobe','#ffe9fa',null,{lift:0});
  }
 }
 for(const x of piers.slice(0,8))cue(868.56+(x%5)*.035,x,578,80,'arc','#ffbf71',null,{power:.9});
 cue(408.47,754,254,119,'peony','#ff1042',null,{power:1.42});
 for(const x of [452,1012])cue(901.03+(x-452)*.00023,x,x===452?299:324,145,'chrys','#5fff76','#ffd092',{life:4.96,duration:7.8});
 for(const [j,x] of [86,280,451,625,783,928,1064,1192].entries()){
   const y=[359,341,353,372,360,387,364,369][j];
   cue(996.7+j*.07,x,y,69,'chrys','#ffd0a6','#ec7aff',{lift:.04});
   cue(998.51+j*.068,x,y,83-j%3*4,'chrys','#ffdfbd',j===2?'#ff3656':'#ff9fff',{lift:.04,life:3.12,wash:'#ff45a0',haze:.017});
   cue(1000.76+j*.075,x,y,78,'willow','#ffdaad',null,{lift:.01,power:.75});
   for(const t of [997.6,999.38])cue(t+j*.04,piers[j],578,56,'fan','#fff0e2',null,{power:1.56})
 }
 for(const x of [88,266,452,606,764,907,1052,1165,1262]){
  cue(490.54+(x%13)*.02,x,403+x%33,61,'strobe','#bcffba','#ffe1b9',{lift:.04,power:1.55,haze:.014,wash:'#ff9c79'});
 }
 for(const x of piers.slice(0,8))cue(713.26+x%11*.03,x,503,24,'strobe','#adccff',null,{lift:.12,power:1.43});
 // The two small red rows descend in pitch. A warm flash then fades into sparse orange stars.
 for(const [j,x] of [100,298,474,610,780,903,1059,1146,1266].entries()){
   const offset=.041*((5*j+1)%7);
   cue(798.68+offset,x,[292,323,352,327,317,367,358,364,412][j],51-j*1.35,'ring','#ff756c','#fff0bc',{power:1.75,lift:.82,haze:.019,wash:'#ff785a',life:1.82});
   cue(800.31+offset*.63,x-9,392+j*5,41,'ring','#ff836d','#ffecb3',{lift:.84,power:2.17,wash:'#ff9176',haze:.024,life:1.78});
 }
 // The far end of each row is fainter. Restore the missing cool-white breaks in the three salvos.
 for(const [row,t] of [441.4,444.38,447.4].entries()){
   for(const [j,x] of [85,280,460,620,778,910,1046,1166,1260].entries()){
    const color=row===1&&j===4?'#5eff84':row===2&&j===2?'#ff3359':'#dcf8ff';
    cue(t+.033*((j*5+row)%8),x,340+j*9,85-j*3,'double','#e2f9ff',color,{lift:.91,power:.85});
   }
 }
 // Blue stars and gold palms share an ignition. A separate tier of bending green tails hangs below.
 for(const [j,x] of [85,291,455,620,783,889,1017,1149,1267].entries()){
   const t=[569.446,569.246,569.806,569.446,569.446,570.206,569.476,570.306,570.106][j];
   const y=[296,351,345,351,330,363,370,363,401][j];
   cue(t,x,y,83-4*j,'star','#428bff','#ffbf8f',{lift:.04,power:1.26,haze:.0018,wash:'#ffc28d',life:2.9});
 }
 for(const t of [565.7,567.65,569.66,571.51,573.26]){
   const rand=randomStream(754+Math.round(t));
   for(let j=0;j<14;j++){
    const x=29+92*j+Math.round(rand()*54),y=Math.round(380+.046*x+rand()*39);
    cue(t+rand()*.63,x,y,33+Math.round(11*rand()),'cluster','#6fff81','#ffdaa8',{lift:0,power:1.23,haze:.0014});
    cue(t-.32+rand()*.63,x-31,y-15,44+Math.round(18*rand()),'willow','#ffbe95',null,{lift:0,power:.62,haze:.0011});
    if(j%2===0)cue(t+rand()*.45,x,508+Math.round(30*rand()),32,'strobe','#fff5d5',null,{power:.47,lift:0})
   }
 }
 // The white mines and crossing comets are easy to miss behind the main gold curtain.
 for(const t of [928.62,930.29,931.98,933.34,935.2,937.51,939.56,941.1,942.42,944.08]){
  for(const [j,x] of piers.slice(0,8).entries()){
   const time=t+.033*((j*5)%9);
   if(t<939)cue(time,x,578,111+(j%3)*15,'silver','#fff5f5',null,{power:1.16,wash:'#ffb49a',haze:.0032});
   else cue(time,x,578,94+(j%3)*8,'cross','#ffedcf',null,{power:1.6});
   cue(time+.78,x+10,461-j%3*13,36,'bouquet','#fff3ef','#ffe1c1',{lift:0,power:1.75,haze:.0061,wash:'#ffbfbb'});
  }
 }
 // Opening five: one red pistil among four silver-blue cores. Their long fall overlaps a second row.
 const large=[[87.33,141,222,166],[87.43,474,247,143],[87.53,740,295,127],[87.47,998,313,129],[87.73,1215,315,120]];
 large.forEach(([t,x,y,r],j)=>cue(t,x,y,r,'salix','#ffe4d8',j===3?'#ff5362':'#bcf4ff',{lift:.57}));
 for(const [j,x] of [30,239,441,777,905,1057,1170].entries()){
  for(const t of [87.68,90.01])cue(t+.037*Math.abs(3-j),x,578,54-(j%2)*6,'fan','#ffe9d7',null,{power:1.75,lean:j===4?.12:-.04});
  for(const t of [91.57,93.36,95.02,96.59]){
    cue(t+j*.147,x,578,60+j%2*4,'arc','#ff165b',null,{power:1.3,haze:.016});
    cue(t+j*.147+.36,x,578,25,'mine','#ff7585',null,{power:1.44})
  }
 }
 for(const [j,x] of [238,591,894,1143].entries()){
   cue(92.28+j*.36,x,426-j*6,27,'strobe','#ffdaad',null,{embedded:true});
   cue(93.99+j*.36,x+16,351-j*5,32,'strobe','#ffeac6',null,{embedded:true});
   cue(96.45+j*.045,x+35,282+j*7,65,'ring','#ff3864','#ffe2d5',{embedded:true,power:1.43});
   cue(98.72+j*.087,x+42,284+j*6,110,'cluster','#ff4497','#8492ff',{embedded:true,power:.74})
 }
 // Three multi-layer tree crowns fed by separate silver mines from the barges.
 for(const [j,x] of [238,766,1169].entries()){
  for(let m=0;m<7;m++){
   const t=140.63+j*.09+m*1.73;
   cue(t,x,578,194-j*7,'trunk','#fffbd4',null,{power:1.42,family:'tree'+m});
   cue(t+1.04,x+Math.sin(m)*9,381+j*8,111-j*6,'tree','#56ff8c','#ff2342',{embedded:true,power:1.68,haze:.014,family:'tree'+m});
   cue(t+1.4,x-26+m*7,385,68,'strobe','#9bff99',null,{embedded:true,family:'tree'+m})
  }
 }
 cue(656.90,732,251,144,'chrys','#ffd4b7','#ff3964',{life:4.86,lift:.88,duration:7.8});
 if(typeof adjustOpening==='function')adjustOpening(list,cue);
 if(typeof adjustMiddle==='function')adjustMiddle(list,cue);
 if(typeof adjustEnding==='function')adjustEnding(list,cue);
 if(typeof fitShow==='function')fitShow(list,cue);
 return list.sort((a,b)=>a.t-b.t)
}
const show=buildShow();


;

// player.js
"use strict";
const $=s=>document.getElementById(s),body=document.body,live=$('soundtrack'),end=1032.61767
const chapters=[
 [0,'江上初响','一枚高空礼花先在画面中间偏右展开。约 20 秒后，白光和金色短尾沿江面向两边铺开。'],
 [36.894,'试放','短暂留黑后，低处先有一点紫光。约 01:05，银白圆花和粉青色碎光在同一片烟里叠起来。'],
 [81.948,'序篇 · 八一破晓，山河昭明','01:28 起，五团高空花由左向右逐渐降低，右侧一团被画框截断。下方白扇转红，金丝下垂时，空隙里又亮起小花。02:25 左右，三束绿冠从江边升起。'],
 [292.183,'第一篇 · 庆盛世，共欢歌','低空斜射交叉成扇，中空接一排紫色圆花。06:00 附近转为金雨，07:35 上层是蓝色圆花，下层是紫色拱门。末段红花散去，江岸重新露出。'],
 [515.995,'第二篇 · 守初心，传根脉','先看江面一排银色喷花，再看上方粉色花盘。09:29 蓝色小星点外叠金棕榈，底下是两层金绿碎花。10:40 前后，金边与蓝芯在同一高度连续交替。11:00 一枚大花突然越过整排白光。'],
 [732.541,'第三篇 · 聚四海，齐奋进','12:20 的蓝光从半空铺到水上，接着转成玫红。14:30 左右，金色拱门贴着江岸亮起。15:20 起连续的金色垂柳逐渐填满画面，约 15:50 落尽。'],
 [961.036,'第四篇 · 启新篇，向未来','画面上沿只收进一部分蓝紫色无人机灯阵。江岸先亮起紫色弧线，接着金色小花横向展开，16:40 前后上下两层一起放亮。'],
 [1008,'散场','最后一排金丝隐去。画面上沿还留有蓝色光点，烟雾在江面上逐渐飘散。']
]
function chapterAt(t){let i=chapters.length-1;while(i&&t<chapters[i][0])--i;return i}
const clock=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>('0'+n).slice(-2)).join(':')
let painter,sound=true,cover=true,playing=false,drawer=false,wasPlaying=false,rate=1,mode=0,now=0,last=-1,previous=0,hideTimer,messageTimer,seekTimer
const modes=['完整画面','仅粒子','烟雾与倒影']
function say(msg,delay=1600){
 $('notice').classList.remove('rescue');clearTimeout(messageTimer);$('notice').textContent=msg
 if(delay)messageTimer=setTimeout(()=>$('notice').textContent='',delay)
}
function wake(){
 body.classList.remove('hide');clearTimeout(hideTimer)
 if(playing&&!drawer)hideTimer=setTimeout(()=>body.classList.add('hide'),2400)
}
function icon(id,s){$(id).querySelector('use').setAttribute('href','#'+s)}
function updateBar(){
 $('clock').textContent=clock(now);$('seek').value=now
 $('fill').style.width=now/end*100+'%'
 $('chapter').textContent=chapters[chapterAt(now)][1].split(' · ')[0]+' ›'
}

const defaults={...model}
let current=show,scope=null,looping=false
let fallback=false
live.preservesPitch=true
let waitingTimer,seekTarget=0,attempt=0
function silentPreview(msg){
 attempt++;clearBuffer()
 fallback=true;sound=false;live.muted=true;live.pause()
 if(live.hasAttribute('src')){live.removeAttribute('src');live.load()}
 previous=performance.now();icon('sound','mute')
 say(msg||'静音预览 · 点扬声器接回原声',3000)
}
function buffering(){
 if(!playing||fallback||waitingTimer)return
 waitingTimer=setTimeout(()=>{
  waitingTimer=0
  if(playing&&!fallback&&(live.readyState<3||live.seeking||live.paused)){
   say('原声缓冲中 · 点此静音继续',0)
   $('notice').classList.add('rescue');wake()
  }
 },420)
}
function clearBuffer(){
 clearTimeout(waitingTimer);waitingTimer=0
 if($('notice').classList.contains('rescue'))say('')
}
$('notice').onclick=()=>{if($('notice').classList.contains('rescue'))silentPreview()}
$('preview').onclick=()=>{silentPreview();play()}
live.onwaiting=live.onstalled=buffering
live.onerror=()=>{if(playing&&!fallback&&live.hasAttribute('src'))silentPreview('原声中断 · 已静音继续，点扬声器重试')}
live.onplaying=clearBuffer
live.onloadedmetadata=()=>{if(!fallback&&seekTarget>0)live.currentTime=seekTarget}
function soundOn(){
 if(fallback||!sound)return
 const id=++attempt
 live.muted=false;live.playbackRate=rate;seekTarget=now
 if(!live.hasAttribute('src')||live.error){live.src='live.m4a';live.load()}
 if(live.readyState&&Math.abs(live.currentTime-now)>.035)live.currentTime=now
 buffering()
 live.play().catch(e=>{
  if(id!==attempt||e.name==='AbortError'||!playing)return
  silentPreview('原声未能播放 · 已静音继续，点扬声器重试')
 })
}
function render(){
 if(!painter)return
 const t=cover?94.29:now
 painter.draw(t,current,mode,current===show)
 if(!cover)updateBar()
 if(!$('lab').hidden){
  const seg=actAt(t)
  const active=current.filter(e=>e.t<=t&&t<e.t+Math.min(e.duration-.6,e.ground?1.55:e.kind==='salix'?9:3))
  const kinds=[...new Set(active.map(e=>names[e.kind]))]
  $('live').textContent=kinds.length?kinds.slice(0,4).join(' · ')+(kinds.length>4?' …':''):'升空与余韵'
  $('act').textContent=clock(t)+'　'+(scope&&current!==show?names[scope.kind]+' · 单组模拟':seg[9])
 }
}
let due=0,slow=0
// WebGL unavailable: integrate the same emitted particles on CPU at reduced density.
function cpuMode(){
 const old=$('sky'),canvas=old.cloneNode(false)
 canvas.onclick=old.onclick;old.replaceWith(canvas)
 canvas.width=640;canvas.height=360
 const g=canvas.getContext('2d'),banks=[makeBank(false),makeBank(true)]
 g.scale(.5,.5)
 $('quality').textContent='轻量绘制 · 2D';$('quality').disabled=true
 painter={cpu:true,store:new Map(),invalidate(){this.store.clear()},draw(t,score,layer,drones){
  g.globalCompositeOperation='source-over';g.globalAlpha=1
  g.fillStyle=layer===1?'#000':'#231c25';g.fillRect(0,0,1280,720)
  if(layer!==1){
   g.drawImage(banks[+(t<37)],0,0,1280,720)
   g.fillStyle='#16131d';g.fillRect(0,588,1280,132)
   g.save();g.translate(0,1176);g.scale(1,-1);g.globalAlpha=.23;g.drawImage(banks[+(t<37)],0,0,1280,720);g.restore()
  }
  g.globalCompositeOperation='lighter'
  const active=new Map()
  for(const e of score){
   if(e.t>t+6)break
   if(t<e.t-e.flight||t>e.t+e.duration)continue
   const a=this.store.get(e)||makeParticles(e,model);active.set(e,a)
   const age=t-e.t
   if(layer!==1&&age>0){
    const x=e.x+age*model.wind,y=e.y-age*4,r=Math.max(2,e.r*1.13+age*9)
    const glow=g.createRadialGradient(x,y,0,x,y,r)
    glow.addColorStop(0,e.color);glow.addColorStop(1,'rgba(0,0,0,0)')
    g.fillStyle=glow;g.globalAlpha=.15*model.smoke*Math.exp(-age/3)
    g.fillRect(x-r,y-r,2*r,2*r)
    g.fillStyle=e.color
    for(let j=0;j<32;j++){
     const wave=Math.sin(j*17+e.x*.1+t*3)
     g.globalAlpha=.13*Math.exp(-age/2)*(1-j/38)*(.6+.4*wave)
     const w=(.18+.08*wave)*e.r
     g.fillRect(e.x-w+Math.sin(j*15+t*3)*(12+j*.65),589+j*4+wave*2,w*2,1.8+wave)
    }
   }
   if(layer===2)continue
   g.lineWidth=1.75
   for(let i=0;i<a.length;i+=a.length>4000?60:20){
    const age=t-a[i+2],life=a[i+3]
    if(age<0||age>life)continue
    const k=a[i+7],col=i+(age>life*.65?16:8)
    g.globalAlpha=Math.min(1,Math.max(.12,a[i+19])*1.4)*Math.min(1,4*(1-age/life))
    g.strokeStyle='rgb('+[0,1,2].map(j=>Math.round(255*Math.sqrt(a[col+j]))).join(',')+')'
    g.beginPath()
    for(let n=0;n<=2;n++){
     const u=Math.max(0,age-a[i+12]*(1-n*.5)),f=travel(k,u),z=1050/(1050-a[i+6]*f)
     const x=a[i]+z*(a[i+4]*f+model.wind*(u-f)),y=a[i+1]+z*(a[i+5]*f+model.gravity*a[i+14]*(u-f)/k)
     if(!n)g.moveTo(x,y);else g.lineTo(x,y+n*.55)
    }
    g.stroke()
   }
  }
  this.store=active
  if(drones&&layer!==2&&t>961&&t<1026){
   g.globalAlpha=.66*Math.min(1,(t-961)/2,(1026-t)/12);g.fillStyle='#855aff'
   for(let j=0;j<3;j++)for(let n=0;n<448;n+=2){
    const a=n*2.399963+.2*j,r=(12+Math.floor(n/96)*12)*(1+.133*Math.cos(a*5+j))
    g.fillRect(585+j*229+r*Math.cos(a)+Math.max(0,t-980),48-59*(j%2)+r*Math.sin(a)-Math.max(0,t-1000)*6,2,2)
   }
  }
 }}
}

function tick(t){
 if(!playing)return
 const gap=t-previous
 const interval=1000/(painter.cpu?20:mobile||tier<2?30:60)
 if(t+1<due){anim=requestAnimationFrame(tick);return}
 due=Math.max(t,due)+interval-Math.min(6,Math.max(0,t-due))
 if(autoQuality&&tier>0&&!painter.cpu&&(fallback||(!live.paused&&live.readyState>=3))){
  slow=gap>58?slow+1:Math.max(0,slow-.4)
  if(slow>=10){tier--;painter.resize();slow=0}
 }
 if(!fallback&&!live.ended&&(live.seeking||live.readyState<2||live.currentTime===now)){
  if(live.readyState<3||live.seeking)buffering();previous=t;anim=requestAnimationFrame(tick);return
 }
 const dt=Math.max(0,(t-previous)*.001)
 previous=t
 now=fallback?Math.min(end,now+dt*rate):live.ended?end:Math.min(end,live.currentTime)
 if(looping&&scope&&now>scope.stop){now=scope.start;soundOn()}
 render()

 if(now>=end){pause();say('演出结束　点击播放可重温');return}
 anim=requestAnimationFrame(tick)
}
let anim=0
function play(){
 if(playing||!painter)return
 due=slow=0
 if(now>=end)now=0
 cover=false;body.classList.remove('cover')
 playing=true;icon('play','pause');previous=performance.now()
 soundOn();render();wake()
 anim=requestAnimationFrame(tick)
}
function pause(){
 playing=false;cancelAnimationFrame(anim);attempt++;live.pause();clearBuffer();icon('play','go');wake()
}
function toggle(){playing?pause():play()}
function jump(t){
 now=Math.max(0,Math.min(end,t))
 cover=false;body.classList.remove('cover')
 previous=performance.now();updateBar()
 render();if(playing)soundOn()
 wake()
}
function choose(t){closeBook(false);allEvents();jump(t);play()}
function openBook(){
 if(!$('lab').hidden)toggleLab()
 wasPlaying=playing;pause();drawer=true;body.classList.add('open')
 document.querySelector('aside').inert=false
 for(const elem of document.querySelectorAll('header,footer,#poster'))elem.inert=true
 document.querySelectorAll('.entry').forEach((el,i)=>el.classList.toggle('active',!cover&&i===chapterAt(now)))
 $('close').focus({preventScroll:true})
}
function closeBook(resume=true){
 drawer=false;body.classList.remove('open')
 document.querySelector('aside').inert=true
 for(const elem of document.querySelectorAll('header,footer,#poster'))elem.inert=false
 if(resume&&wasPlaying)play()
}
function changeMode(){
 mode=(mode+1)%3;$('mode').textContent=modes[mode];render(true);wake()
}
function toggleSound(){
 if(sound){silentPreview();return}
 sound=true;fallback=false;live.muted=false;icon('sound','volume')
 say('现场原声已开启')
 if(playing)soundOn()
}
async function full(){
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{say('此浏览器未开放全屏，可横屏观看')}
}
function activity(t0,t1,width){
 const a=Array.from({length:width},()=>[0,0,0,0,0,0])
 for(const e of show){
  const i=Math.floor(width*(e.t-t0)/(t1-t0))
  if(i<0||i>=width)continue
  const c=tint(e.color),band=e.ground?5:e.y<305?3:4
  const span=Math.max(1,Math.ceil(width*(e.ground?1.35:2.7)/(t1-t0)))
  for(let j=i;j<Math.min(i+span,width);j++){
   const weight=e.r*.62*(1-(j-i)/span)
   for(let z=0;z<3;z++)a[j][z]+=Math.pow(c[z],.48)*weight
   a[j][band]+=weight
  }
 }
 return a.map(([r,g,b,...bands])=>{const sum=bands.reduce((a,b)=>a+b,0)||1;return [255*r/sum,255*g/sum,255*b/sum,...bands]})
}
function setup(){
 for(let i=0;i<24;i++){
  const h=i%2?13:18
  $('crest').innerHTML+='<g transform="rotate('+i*15+')"><path d="M0 5V'+h+'"/><circle cy="'+(h+3.5)+'" r=".65" fill="currentColor"/></g>'
 }
 chapters.forEach(([t,name,copy],i)=>{
  let el=document.createElement('button');el.className='entry'
  el.innerHTML='<time>'+clock(t)+'</time><strong>'+name+'</strong><small>'+copy+'</small>'
  el.onclick=()=>choose(t);$('menu').append(el)
  const map=document.createElement('canvas'),len=(chapters[i+1]?.[0]??end)-t
  map.width=480;map.height=36;map.className='lanes'
  const brush=map.getContext('2d')
  activity(t,t+len,240).forEach(([r,g,b,...bands],j)=>bands.forEach((v,z)=>{
   const f=Math.min(1.5,.075+Math.pow(v/192,.58))
   brush.fillStyle='rgb('+[r,g,b].map(x=>Math.min(255,Math.round(x*f))).join(',')+')'
   brush.fillRect(j*2,z*12,2,10)
  }))
  const pos=e=>t+len*Math.min(.99999,Math.max(0,e.offsetX/map.clientWidth))
  map.onpointermove=e=>map.title=clock(pos(e))
  map.onclick=e=>choose(pos(e))
  $('menu').append(map)
  if(i)$('dots').innerHTML+='<span style="left:'+t/end*100+'%"></span>'
 })
 const ctx=$('graph').getContext('2d')
 activity(0,end,517).map(([r,g,b,...bands])=>[bands.reduce((s,n)=>s+n,0),r,g,b]).forEach(([n,r,g,b],i)=>{
  ctx.fillStyle='rgb('+[r,g,b].map(x=>Math.min(255,Math.max(58,x*1.35))).join(',')+')'
  ctx.fillRect(i*4,72,2,-Math.min(72,3+Math.sqrt(n)*1.76))
 })
 $('start').onclick=play;$('skip').onclick=()=>choose(chapters[2][0])
 $('sky').onclick=()=>{if(!cover&&!drawer){
  if(window.matchMedia('(pointer:coarse)').matches&&playing){wake();return}
  toggle()
 }}
 $('book').onclick=$('chapter').onclick=openBook
 $('veil').onclick=$('close').onclick=()=>closeBook()
 $('play').onclick=toggle;$('full').onclick=full;$('sound').onclick=toggleSound
 $('mode').onclick=changeMode
 $('speed').onclick=()=>{
  const rates=[1,1.5,2,.25,.5];rate=rates[(rates.indexOf(rate)+1)%rates.length]
  live.playbackRate=rate;$('speed').textContent=rate+'×';wake()
 }
 let resumeAfterScrub=false
 $('seek').onpointerdown=()=>{allEvents();resumeAfterScrub=playing;pause()}
 $('seek').onpointerup=$('seek').onpointercancel=e=>{
  clearTimeout(seekTimer);jump(+e.target.value)
  if(resumeAfterScrub)play()
  resumeAfterScrub=false
 }
 $('seek').oninput=e=>{
  clearTimeout(seekTimer)
  let t=+e.target.value
  $('clock').textContent=clock(t);$('fill').style.width=t/end*100+'%'
  seekTimer=setTimeout(()=>jump(t),55)
 }
 $('seek').onchange=e=>{clearTimeout(seekTimer);jump(+e.target.value)}
 $('strip').onpointermove=e=>{
  const box=$('strip').getBoundingClientRect(),x=Math.max(0,Math.min(1,(e.clientX-box.left)/box.width))
  $('hover').textContent=clock(end*x)+' · '+chapters[chapterAt(x*end)][1].split(' · ')[0]
  $('hover').style.left=Math.min(box.width-66,Math.max(66,x*box.width))+'px'
 }
 document.addEventListener('pointermove',wake);document.addEventListener('pointerdown',wake)
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause()})
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return
  if(e.key==='Escape'&&!$('lab').hidden){toggleLab();return}
  if(e.target.matches('select,input[type=checkbox],#knobs input')&&![' ','p','m','l'].includes(e.key))return
  if(drawer){if(e.key==='Escape')closeBook();return}
  switch(e.key.toLowerCase()){
   case ' ':toggle();break
   case 'arrowright':case 'arrowleft':allEvents();jump(now+(e.key==='ArrowRight'?1:-1)*(e.shiftKey?15:5));break
   case 'f':full();break
   case 'm':toggleSound();break
   case 'l':if(!cover)changeMode();break
   case 'c':openBook();break
   case 'p':toggleLab();break
   case ',':case '.':pause();jump(now+(e.key==='.'?1:-1)/60);say(now.toFixed(3)+' s');break
   default:return
  }
  e.preventDefault();wake()
 })
 const sky=$('sky')
 let lossTimer
 sky.addEventListener('webglcontextlost',e=>{
  e.preventDefault();pause();say('正在恢复舞台',0)
  lossTimer=setTimeout(()=>{if(!painter.cpu){cpuMode();render();say('已切换轻量绘制，点击播放继续')}},3500)
 })
 sky.addEventListener('webglcontextrestored',()=>{
  clearTimeout(lossTimer);if(!sky.isConnected)return
  tier=0;try{painter=new RiverSim(sky)}catch{cpuMode()}render();say('已恢复，点击播放继续')
 })
 try{painter=new RiverSim(sky)}catch(e){cpuMode()}
 initLab()
 $('quality').onclick=()=>{
  if(painter.cpu)return
  if(autoQuality){autoQuality=false;tier=0}
  else if(tier<2)tier++
  else{autoQuality=true;tier=mobile?(weak?0:1):2}
  $('quality').textContent='画质 · '+(autoQuality?'自动':['流畅','均衡','高清'][tier])
  painter.resize();render()
 }
 $('art').textContent='实时绘制 · 7,780 组烟花 · 可调风力与重力'
 $('start').querySelector('b').textContent='播放全程'
 $('start').disabled=$('skip').disabled=$('preview').disabled=false
 window.readyShow=true
 if(!navigator.connection?.saveData)setTimeout(()=>{if(cover)body.classList.add('withFont')},mobile?4500:0)
}
function toggleLab(){
 const wasHidden=$('lab').hidden
 $('lab').hidden=!wasHidden
 $('settings').setAttribute('aria-expanded',String(wasHidden))
 if(wasHidden&&cover)jump(94.29)
 render();wake()
}
function allEvents(clear=true){
 if(clear)scope=null
 $('leave').hidden=true
 $('solo').checked=false;looping=false
 if(current!==show){current=show;painter.invalidate()}
}
function isolate(){
 if(!$('solo').checked){allEvents(false);render();return}
 if(!scope||now<scope.start||now>scope.stop){findType();return}
 $('leave').hidden=false;current=scope.group;painter.invalidate()
 looping=true
 if(now<scope.start||now>scope.stop)jump(scope.start)
 else render()
}
function findType(){
 const kind=$('types').value
 const matches=show.filter(e=>e.kind===kind)
 const offset=scope&&scope.kind===kind?Math.max(scope.center+.95,now+.05):now
 const hit=matches.find(e=>e.t>offset)||matches[0]
 const group=kind==='tree'?show.filter(e=>e.family===hit.family):kind==='star'?matches:matches.filter(e=>Math.abs(e.t-hit.t)<.79)
 const start=Math.max(0,Math.min(...group.map(e=>e.t-e.flight))-.12)
 const stop=Math.min(end,Math.max(...group.map(e=>e.t+e.duration))-.85)
 scope={kind,center:hit.t,start,stop,group}
 now=hit.t;isolate()
 jump(kind==='tree'?start:Math.max(start,hit.t-(hit.ground?.15:.49)));play()
}
function exportScore(){
 const rows=[['开花或起喷秒','升空秒','起点X','开花X','开花Y','半径或高度','类型','主色','辅色','事件种子','编排说明','效果代码','图层','基础强度','全局种子']]
 for(const e of show){
  rows.push([e.t.toFixed(3),e.flight?(e.t-e.flight).toFixed(3):'',e.flight?e.pad.toFixed(1):'',+e.x.toFixed(2),+e.y.toFixed(2),+e.r.toFixed(2),names[e.kind],e.color,e.inner||'',e.seed,e.family?actAt(Math.max(e.t,141.65))[9]:actAt(e.t)[9],e.kind,e.ground?'近岸':e.embedded?'复合花层':'空中',e.power??1,model.seed])
 }
 const blob=new Blob(['\ufeff'+rows.map(row=>row.map(v=>'"'+v+'"').join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'})
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='南昌焰火-视觉编排.csv'
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function initLab(){
 const labels=[['wind','横风',-26,26,.5],['gravity','重力',0,45,.5],['drag','空气阻力',.45,1.75,.05],['smoke','烟雾',0,1.8,.05]]
 function refresh(){
  for(const [key] of labels){
   $(key).value=model[key]
   $(key+'Value').textContent=key==='wind'?model[key].toFixed(1):(model[key]/defaults[key]).toFixed(2)+'×'
  }
  painter.invalidate();render();wake()
 }
 for(const [key,title,lo,hi,step] of labels){
  const row=document.createElement('label')
  row.innerHTML='<span>'+title+'</span><input id="'+key+'" type="range" min="'+lo+'" max="'+hi+'" step="'+step+'" value="'+model[key]+'"><output id="'+key+'Value"></output>'
  $('knobs').append(row)
  $(key).oninput=()=>{model[key]=+$(key).value;refresh()}
 }
 for(const kind of ['salix','tree','star','cloud','ring','crossette','double','willow','brocade','peony','chrys','palm','cluster','strobe','glitter','bouquet','fan','cross','arc','mine','silver','fountain','comet','trunk']){
  if(show.some(e=>e.kind===kind))$('types').add(new Option(names[kind],kind))
 }
 $('types').onchange=()=>{scope=null;findType()}
 $('find').onclick=findType
 $('solo').onchange=isolate
 $('leave').onclick=()=>{allEvents();render();wake()}
 $('seed').onclick=()=>{model.seed=(model.seed+1)>>>0;refresh()}
 $('original').onclick=()=>{Object.assign(model,defaults);refresh()}
 $('settings').onclick=$('dismiss').onclick=toggleLab
 document.querySelectorAll('.save').forEach(el=>el.onclick=exportScore)
 refresh()
}
setup()
const deepLink=Number(new URLSearchParams(location.hash.slice(1)).get('t'));
if(painter&&deepLink>0&&deepLink<=end)jump(deepLink)



import { tiles,areas } from './data.js';
import { TAU } from './cityGeometry.js';

const cream='#ffedc4',gold='#ffb338',teal='#176061',red='#e34732',wood='#853e31',glass='#27526a';
const palettes=[
  ['#efad5e','#aa3a2c',cream,'#e8572d'],['#f6ce86','#126055','#fff4bd','#e6442e'],
  ['#9abcae','#197481',cream,'#309c91'],['#c15d45','#883340','#fff1b3','#c84431'],
  ['#8bc6d0','#234a73','#ffda64','#3391b9'],['#edc283','#754270',cream,'#a34e82'],
  ['#91b5ad','#136958',cream,'#18916a'],['#ea7c43','#b62829','#ffe959','#e84931'],
  ['#83c3dc','#164968',cream,'#1e9abb']
];
const signs=['','鲜','糖水','醒狮','手工','','茗茶','广彩','有房','','','清茶','租','画展','','冰室','花城','银行','云顶','酒家','龙舟','茶座','商场','行情','制衣','布行','工坊','','','夜宵','生蚝','宵夜','银行','水果','乐园','码头'];
const windowTypes=[0,1,6,2,3,1,3,4,6];
const hue=['#e84648','#ffb23f','#17a696','#f48f8e','#9874dd','#71bfed','#ffe2c8'];
const roofer=['#ac482d','#187377','#486875','#97442e','#21709c','#51796f','#567387','#a83d27','#33879b'];

export function furniture(f,shade,random) {
  function tree(x,z,s=1,pink=false) {
    const g=f.child(x,0,z,random()*TAU);
    shade(x+s*.12,z-s*.082,s*.53,s*.4,.23);
    g.drum(0,.276*s,0,.055*s,.55*s,.055*s,'#89523b',6,.7);
    g.rod([0,.28*s,0],[.19*s,.54*s,.015],.029*s,'#775236');
    const p=pink?['#d3415e','#ff846e','#ffb37e','#ef575c']:['#228353','#68b646','#9cce43','#4eaa5b'];
    g.blob(0,.555*s,0,.446*s,.345*s,.38*s,p[0]);
    g.blob(-.122*s,.704*s,.093*s,.32*s,.343*s,.34*s,p[1]);
    g.blob(.137*s,.843*s,-.043*s,.294*s,.322*s,.313*s,p[2]);
    g.blob(.243*s,.58*s,.15*s,.279*s,.246*s,.265*s,p[3]);
    if(pink)for(let j=0;j<5;j++){
      const a=j*TAU/5;
      g.blob(Math.sin(a)*.29*s,.83*s,Math.cos(a)*.262*s,.095*s,.077*s,.1*s,j%2?'#ff5b74':'#ffdaa1');
    }
  }
  function flowers(x,z,s=.36,color='#ff5d62') {
    shade(x,z,.86*s,.68*s,.22);
    f.blob(x,s*.31,z,s,s*.43,s*.7,'#459958');
    for(let j=0;j<5;j++){
      const a=j*TAU/5;
      f.blob(x+Math.sin(a)*s*.57,.605*s,z+Math.cos(a)*s*.36,.23*s,.245*s,.225*s,j%3?color:'#ffdc5e');
    }
  }
  function lamp(x,z,yaw=0) {
    const g=f.child(x,0,z,yaw);
    shade(x+.065,z,.114,.085);
    g.drum(0,.087,0,.053,.17,.053,teal,6,.65);
    g.drum(0,.401,0,.021,.66,.021,teal,6,.8);
    g.rod([0,.71,0],[.17,.817,0],.022,teal);
    g.box(.182,.801,0,.181,.074,.101,'#fce895',.86,teal);
    g.box(0,.603,.031,.134,.185,.021,red,1);
    g.box(0,.571,.045,.134,.018,.014,gold);
  }
  function person(x,z,s=1) {
    const g=f.child(x,.004,z,random()*TAU);
    shade(x+.04,z,.086*s,.065*s,.27);
    const skin=random()>.7?'#ef9c66':'#ffcc91';
    const cloth=hue[Math.floor(random()*hue.length)];
    g.box(0,.081*s,0,.075*s,.157*s,.056*s,'#32405a');
    g.box(0,.188*s,0,.125*s,.144*s,.077*s,cloth);
    g.box(0,.295*s,0,.105*s,.107*s,.109*s,skin);
    g.box(0,.345*s,-.012*s,.119*s,.058*s,.119*s,random()>.8?'#ff9d32':'#402b2c');
    g.box(-.075*s,.17*s,.033,.034*s,.083*s,.05*s,skin);
    if(random()>.66)g.box(-.09*s,.106*s,.045,.072*s,.085*s,.052*s,gold);
  }
  function umbrella(x,z,s,colors) {
    shade(x+.08,z,.394*s,.37*s,.31);
    const g=f.child(x,0,z);
    g.drum(0,.32*s,0,.021*s,.64*s,.021*s,wood,5);
    g.drum(0,.217*s,0,.152*s,.043*s,.152*s,cream,8);
    const ring=g.ring(0,.578*s,0,.377*s,.377*s,10);
    for(let i=0;i<10;i++){
      const j=(i+1)%10;
      g.b.face([ring[i],ring[j],g.at(0,.735*s,0)],colors[i%2]);
      g.b.face([ring[j],ring[i],g.at(0,.721*s,0)],colors[i%2]);
    }
    g.blob(0,.732*s,0,.035,.041,.035,wood);
  }
  return {tree,flowers,lamp,person,umbrella};
}

function lantern(g,x,y,z,s) {
  g.drum(x,y,z,.053*s,.247*s,.053*s,wood,6);
  g.blob(x,y,z,.121*s,.143*s,.121*s,red);
  g.drum(x,y,z,.106*s,.034*s,.106*s,gold,8);
  g.drum(x,y-.155*s,z,.017*s,.073*s,.017*s,gold,5);
}
function roof(g,w,d,y,shade,ornate) {
  const ring=(W,D,H)=>[g.at(-W,H,D),g.at(W,H,D),g.at(W,H,-D),g.at(-W,H,-D)];
  g.loft(ring(w/2,d/2,y),ring(w*.372,.04,y+.301),shade,true,.65);
  g.box(0,y+.308,0,w*.86,.073,.094,shade,1,cream);
  if(ornate) {
    for (const sign of [-1,1]){
      for(const side of [-1,1])g.rod([sign*w*.34,y+.3,side*.014],[sign*w*.5,y+.06,side*d*.5],.038,cream);
      g.rod([sign*w*.4,y+.314,0],[sign*w*.49,y+.391,0],.033,cream);
    }
    for(let i=-5;i<=5;i++)g.rod([i*w*.067,y+.3,.041],[i*w*.087,y+.008,d/2],.022,shade);
  }
}
function kiosk(f,shop,paint,shade,people) {
  const {id,bx,bz,angle,name}=shop;
  const g=f.child(bx,0,bz,angle);
  shade(bx,bz,.83,.553,.34,angle,true);
  const c=id===35?'#2f80a6':id===26?'#008c7d':'#dc503c';
  g.box(0,.063,0,1.95,.124,1.24,'#cba27d',1,cream);
  g.box(0,.376,-.05,1.52,.5,.912,c,.69,gold);
  g.box(0,.62,.075,1.71,.075,1.146,cream);
  for(const k of [-1,1])g.box(.69*k,.836,-.1,.062,1.21,.076,wood);
  g.box(0,1.24,0,1.92,.125,1.25,c);
  roof(g,1.95,1.35,1.298,c,false);
  g.box(0,1.173,.621,1.5,.353,.073,wood);
  g.panel(paint.signs,0,1.173,.664,1.476,.341,paint.banner(name,c));
  const rear=g.child(0,0,0,Math.PI);
  rear.box(0,1.142,.603,1.52,.393,.098,wood);
  rear.panel(paint.signs,0,1.148,.662,1.49,.372,paint.banner(name,c));
  for(let j=0;j<8;j++)g.blob(-.612+j*.178,.724,.415,.086,.087,.093,hue[(id+j)%7]);
  for(const k of [-1,1])lantern(g,k*.7,.946,.49,.69);
  const [x,,z]=g.at(-.715,0,.883); people.person(x,z);
}
function smallPlaza(f,shop,painter,shade,people) {
  const g=f.child(shop.bx,0,shop.bz,shop.angle);
  shade(shop.bx,shop.bz,1,.78,.25);
  g.drum(0,.047,0,.98,.094,.822,'#d8894c',14);
  g.drum(0,.098,0,.912,.064,.765,'#90ba54',14);
  if(shop.id===0) {
    people.tree(shop.bx,shop.bz,1.8,false);
    for(let i=0;i<7;i++){
      const a=i*TAU/7;
      lantern(g,Math.sin(a)*.544,.901+.094*Math.sin(a*2),Math.cos(a)*.54,.74);
    }
  } else {
    const [x,,z]=g.at(-.216,0,-.14);
    people.tree(x,z,1.14,true);
    const [u,,v]=g.at(.44,0,.152);people.umbrella(u,v,.86,[cream,red]);
  }
  for(const x of [-.5,.5])g.box(x,.216,.63,.046,.43,.047,wood);
  g.box(0,.439,.663,1.51,.413,.103,wood);
  g.panel(painter.signs,0,.44,.722,1.49,.385,painter.banner(shop.name,red),cream,.088);
}

function shopHouse(f,shop,paint,shade,people) {
  const {id,bx,bz,angle,area,name}=shop;
  const g=f.child(bx,0,bz,angle);
  const modern=(area===4||id===32||id===22),bank=shop.type==='bank';
  const ornate=area===1||id===3||id===11||id===20||id===21;
  const brick=area===3||id===15;
  const port=id===33;
  const low=id>=29&&id<=31;
  const [wall,bg,fg,awning]=palettes[area];
  const sign=id%3===2&&!modern?'#be3838':bg;
  const upper=modern?(id===18?1.12:id===17?.838:.751):port?.45:low?.381:([.568,.788,.693,1.04,.647][id%5]);
  const width=port?2:1.831+id%3*.061, depth=1.446;
  const cornice=1.068+upper;
  shade(bx+.13,bz-.118,1.032,.859,.35,angle,true);
  shade(bx,bz,1,.73,.52,angle,true);
  g.box(0,.045,0,2.066,.09,1.84,'#c39879',1,cream);
  g.box(0,.477,-.18,width-.076,.836,1.178,wood,.6);
  g.panel(paint.walls,0,.437,.417,width-.13,.697,paint.door(modern?3:shop.sector===0?2:area===6?1:0));
  g.box(0,.826,-.038,width,.29,1.443,wall,.71);
  g.box(0,1.034,-.025,width+.102,.112,1.569,ornate?cream:wall);
  g.box(0,1.075+upper/2,-.034,width-.065,upper+.03,depth-.04,wall,.6);
  for(let k=0;k<4;k++){
    const side=g.child(0,0,-.034,k*Math.PI/2);
    const span=k%2?depth-.04:width-.065, face=k%2?(width-.065)/2+.005:(depth-.04)/2+.005;
    const uv=modern?paint.glass(id):paint.period(windowTypes[area]);
    if(!low&&!port)side.panel(paint.walls,0,1.079+upper/2,face,span-.051,upper-.03,uv);
    if(k===2)side.panel(paint.walls,0,.499,.742,width-.182,.677,paint.period(windowTypes[area]));
    if(k%2){
      side.panel(paint.walls,.131*(k===1?1:-1),.457,face+.001,1.01,.61,paint.door(shop.sector===0?2:0));
    }
    if(k!==0)side.box(0,1.059,face+.021,span,.049,.049,cream);
  }
  for(const s of [-1,1]){
    const x=s*(width/2-.101);
    g.box(x,.45,.649,.136,.736,.146,ornate?cream:wall,.64);
    g.box(x,.159,.649,.159,.179,.174,ornate?wood:sign);
    g.box(x,.737,.649,.181,.127,.181,cream);
    g.box(x,.655,.73,.075,.032,.02,gold);
    if(ornate||brick||low)lantern(g,s*.728,.574,.754,.744);
    else g.box(s*.799,.49,.743,.036,.491,.034,'#ffee87');
  }
  g.box(0,.948,.7,width+.04,.374,.121,wood,.68);
  g.panel(paint.signs,0,.948,.768,width-.011,.356,paint.banner(name,sign,fg));
  // The outside pavement has a second entrance. It is the side visible when
  // the player follows the road round the west, north and east faces.
  const rear=g.child(0,0,0,Math.PI);
  rear.box(0,.906,.793,width-.056,.363,.107,wood);
  rear.panel(paint.signs,0,.918,.864,width-.083,.33,paint.banner(name,sign,fg), '#ffffff',.059);
  rear.panel(paint.walls,0,.402,.796,width-.214,.614,paint.door(shop.sector===0?2:area===6?1:modern?3:0));
  rear.box(0,.693,.878,width-.069,.054,.181,awning);
  for(let k=0;k<9;k++) {
    const x=(k-4)*(width-.084)/9;
    rear.box(x,.638,.959,(width-.101)/9,.074,.038,k%2?cream:awning);
  }
  for(const a of [-1,1]){
    rear.box(a*(width*.5-.072),.416,.802,.073,.627,.124,cream);
    if(!modern)lantern(rear,a*(width*.5-.175),.5,.944,.578);
    else rear.box(a*(width*.5-.142),.421,.867,.04,.451,.038,'#a4fffe');
  }
  if(low||port){
    rear.box(0,1.268,.711,width*.924,.268,.119,sign);
    rear.panel(paint.signs,0,1.268,.78,width*.907,.239,paint.banner(port?'冷链直送':id===29?'即炒够镬气':id===30?'生晒鲜蚝':'啤酒冻饮',cream,sign));
  }
  const canopy=port||modern?5:11;
  for(let j=0;j<canopy;j++) {
    const w=(width-.045)/canopy,x=(j-(canopy-1)/2)*w;
    const color=(modern?(j===0||j===4):j%2===0)?awning:cream;
    g.box(x,.751,.788,w-.002,.066,.329,color);
    g.box(x,.689,.935,w-.003,.091,.035,color);
  }
  if (low||port) {
    g.box(0,1.241,.651,width-.064,.34,.092,sign);
    g.panel(paint.signs,0,1.243,.703,width-.089,.327,paint.banner(
      port?'冷链直送':id===29?'即炒够镬气':id===30?'生晒鲜蚝':'啤酒冻饮',cream,sign));
  } else if(ornate||brick||id%4===0){
    const w=width*.77;
    g.box(0,1.099,.764,w,.068,.281,cream);
    for(const x of [-.39,-.117,.192,.415]){
      g.box(x*w,1.201,.859,.027,.2,.027,wood);
    }
    g.box(0,1.302,.859,w,.039,.044,wood,1,gold);
    g.box(0,1.198,.859,w,.03,.031,wood);
    for(const x of [-.52,.426]){
      g.box(x,1.179,.767,.252,.09,.112,'#ab553b');
      g.blob(x,1.242,.768,.152,.079,.073,'#67ad4d');
      g.blob(x+.054,1.286,.771,.065,.066,.059,'#ff5278');
    }
  }
  if (signs[id]) {
    const side=id%2===0?1:-1;
    const y=Math.min(cornice-.067,1.745);
    g.box(side*(width*.5-.065),y,.804,.323,.881,.113,ornate?wood:glass);
    g.panel(paint.signs,side*(width*.5-.065),y,.868,.299,.851,paint.blade(signs[id],id%3?'#ffcc46':'#db362b',id%3?'#9e2825':cream));
    g.box(side*(width*.5-.065),y+.449,.797,.36,.054,.178,cream);
  }
  // Keep a compact list of just the roof vertices. When a shop gains a
  // storey the entire original roof travels with it, including the signs.
  const roofParts=shop.price?[g.b,paint.signs,paint.walls].map(batch=>[batch,batch.size]):[];
  g.box(0,cornice+.04,-.03,width+.098,.097,1.576,cream,.8,roofer[area]);
  if(ornate||brick||id===1) {
    roof(g,width+.105,1.596,cornice+.09,roofer[area],ornate);
    if(ornate) {
      g.box(0,cornice+.182,.814,.92,.303,.098,cream);
      g.panel(paint.signs,0,cornice+.181,.871,.881,.237,paint.banner(areas[area].name,teal));
    }
  } else if(modern) {
    g.box(.024,cornice+.201,-.043,width*.742,.242,1.188,glass,1,cream);
    g.box(.118,cornice+.339,-.094,width*.554,.048,.944,wall);
    g.box(-.548,cornice+.422,-.133,.093,.366,.11,cream);
    g.box(-.548,cornice+.616,-.133,.08,.067,.08,red);
    for(let i=0;i<3;i++)g.box(.027,1.153+(i+1)*(upper/4),.683,width-.058,.027,.039,'#a8fcf4');
    rear.box(0,cornice+.159,.591,width*.795,.327,.081,glass);
    rear.panel(paint.signs,0,cornice+.161,.641,width*.784,.306,paint.banner(name,sign,fg));
    if (bank){
      g.drum(0,cornice+.428,.05,.235,.215,.235,gold,12);
      g.drum(0,cornice+.572,.05,.195,.09,.195,'#ffdd5d',12);
    }
  } else {
    for(const s of [-1,1]){
      g.box(0,cornice+.142,s*.698-.03,width,.13,.061,wall);
      g.box(s*(width/2-.026),cornice+.14,-.028,.058,.127,1.334,wall);
    }
    g.box(-.29,cornice+.187,-.324,.498,.223,.333,'#b1beb4',.62,cream);
    for(let k=0;k<5;k++)g.box(-.29,cornice+.301,-.43+.053*k,.415,.012,.026,teal);
    g.drum(.575,cornice+.273,-.322,.178,.352,.178,id%2?'#98bbc1':'#abc8bd',10);
    g.drum(.575,cornice+.456,-.322,.195,.052,.195,cream,10);
    if(low){
      const roofRear=rear.child(.026,0,-.216);
      for (let s of [-1,1])roofRear.box(.576*s,cornice+.256,0,.036,.388,.043,wood);
      const strip=id===29?'滚热辣':id===30?'炭火现烧':'开到凌晨';
      const hot=id===30?'#ac2241':id===29?'#166754':'#205375';
      roofRear.box(0,cornice+.336,.017,1.49,.377,.066,hot);
      roofRear.panel(paint.signs,0,cornice+.337,.063,1.47,.356,paint.banner(strip,hot,'#ffdf56'));
      for(let k=0;k<6;k++)lantern(g,-.69+k*.276,1.58,.49,.526);
      g.box(0,1.694,.49,1.677,.029,.025,wood);
    }
  }
  if(shop.price){
    paint.roofs.push({id,width,cornice,parts:roofParts.filter(([b,lo])=>b.size>lo).map(([batch,lo])=>({
      batch,lo,hi:batch.size,baseline:batch.p.slice(lo*3,batch.size*3)
    }))});
  }
  const [x,,z]=g.at(-.41+.175*(id%4),0,1.046);
  people.person(x,z,.931);
}

export function buildShops(f,paint,shade,people){
  for(const shop of tiles){
    if(Math.abs(shop.bz)<2.25)continue;
    if(shop.type==='shop'||shop.type==='bank')shopHouse(f,shop,paint,shade,people);
    else if(shop.id===0||shop.id===14)smallPlaza(f,shop,paint,shade,people);
    else kiosk(f,shop,paint,shade,people);
    const g=f.child(shop.bx,0,shop.bz,shop.angle);
    const [x,,z]=g.at(1.198,0,.394);
    if(Math.abs(z)>2.7&&Math.abs(x)<15&&Math.abs(z)<15){
      if(shop.id%2===0)people.tree(x,z,.503,shop.id%4===0);
      else people.flowers(x,z,.212);
    }
  }
}

export function streetLife(f,paint,shade,people,random) {
  const {tree,flowers,person,lamp,umbrella}=people;
  // Market side. The low planters leave the front row legible in portrait.
  for(let j=-7;j<=7;j++){
    const x=j*1.47;
    tree(x,14.904,.776+random()*.25,j%3===0);
    flowers(x-.472,14.885,.264,j%2?'#fa7554':'#f7738e');
    flowers(x+.414,14.918,.29,j%2?'#ffcd64':'#ff5c72');
    if(j%3===1||j%3===-1)lamp(x+.47,14.321,-Math.PI/2);
    if(j%5===0) {
      for(const s of [-1,1])umbrella(x+.405*s,13.791,.857,[j===0?red:teal,cream]);
    }
    person(x-.566,13.281,.82+random()*.298);
    if(j%2===0)person(x-.276,13.501,.91);
  }
  for (let i=-5;i<=5;i++){
    const x=2.431*i;
    tree(x,-14.915,.711+random()*.372,i%3===0);
    flowers(x+.599,-14.856,.28);
    flowers(x-.483,-14.928,.333,'#fa8992');
  }
  for(const s of [-1,1]){
    for(const side of [-1,1]){
      for(let i=0;i<6;i++){
        const z=side*(3.252+1.957*i);
        tree(14.924*s,z,.891+random()*.281,i%3===0);
        flowers(14.854*s,z-.531,.239,'#ff8679');
      }
      for(let k=0;k<5;k++){
        const z=(3.694+.737*k)*side;
        tree(s*9.23,z,.684+random()*.346,k%3===1);
        flowers(s*9.203,z-.295,.226);
      }
      lamp(s*9.344,side*2.534,s>0?Math.PI:0);
      lamp(s*9.22,side*7.28,s>0?Math.PI:0);
      tree(s*8.804,side*8.583,.883,true);
      tree(s*9.341,side*9.106,.72);
      flowers(s*9.301,side*8.541,.314);
      for(let k=0;k<3;k++){
        const z=2.58+.228*(k%2);
        const x=s*(13.145+.471*k);
        flowers(x,z*side,.239,k%2?'#f76b82':'#ffe363');
      }
      for(let j=0;j<10;j++){
        const x=(.44+j*.663)*s;
        const g=f.child(x,0,side*2.221);
        g.box(0,.092,0,.034,.18,.034,teal);
        g.box(-.331*s,.181,0,.665,.031,.032,cream);
        g.box(-.331*s,.088,0,.676,.022,.026,teal);
      }
      // Corner gardens with small bandstands and festive pennants.
      const px=s*13.626,pz=side*13.671;
      tree(px-s*.968,pz,.963,true);
      tree(px,pz+side*.892,1.093);
      flowers(px-s*1.092,pz+side*.661,.365);
      flowers(px+s*.777,pz,.387);
      const court=f.child(px,0,pz,s*.42);
      shade(px,pz,.856,.589,.28);
      court.drum(0,.037,0,.663,.074,.636,cream,8);
      court.drum(0,.099,0,.536,.061,.533,red,8);
      for(let i=0;i<4;i++){
        const a=(i+.5)*Math.PI*.5;
        court.box(.377*Math.sin(a),.456,.377*Math.cos(a),.046,.663,.046,wood);
      }
      court.drum(0,.801,0,.664,.205,.664,teal,8,.487);
      court.drum(0,.984,0,.365,.205,.365,teal,8,.124);
      court.blob(0,1.117,0,.049,.082,.054,gold);
      for(let i=0;i<6;i++)lantern(court,Math.sin(i*TAU/6)*.51,.621,Math.cos(i*TAU/6)*.51,.549);
      person(px+s*.192,pz-side*.861);
      person(px+s*.419,pz-side*.844,.75);
      // Riverside trees are set back from pedestrians walking along the rail.
      for(let i=0;i<5;i++){
        const x=s*(2.278+1.077*i);
        if(side===-1&&i%2)lamp(x,side*3.205,Math.PI/2);
        else tree(x,side*3.328,.568+random()*.298,i===1||i===4);
        flowers(x+.32*s,side*3.256,.205);
        if(i===1||i===3)lamp(x-.431*s,side*2.372,-side*Math.PI/2);
      }
    }
    for(let i=0;i<7;i++) {
      const x=(3.588+i*.411)*s;
      flowers(x,4.937,.314,i%2?'#ff705a':'#ffe483');
      if(i%3===0)tree(x,4.36,1.024+random()*.43,i===3);
    }
    for(let i=0;i<3;i++){
      const x=(2.233+i*1.952)*s;
      lamp(x,5.459,Math.PI/2);
      lamp(x,-9.141,-Math.PI/2);
      person(x-.262,5.408);
      person(x+.238,-9.169);
      if(i===1)person(x+.041,-9.231,.745);
    }
    tree(s*1.724,4.478,.766,true);
    flowers(s*1.276,4.83,.299);
    flowers(s*.974,4.971,.234);
    person(s*.984,5.178);
    person(s*1.236,5.111,.744);
    for(let i=0;i<6;i++){
      tree(s*(.61+i*.97),-9.432,.59+random()*.277,i%4===0);
    }
    for(let i=0;i<4;i++){
      const x=(1.003+i*1.73)*s;
      person(x,7.37,.843+random()*.178);
      if(i%2===0)tree(x+.319*s,7.437,.61);
      if(i===1)person(x+.175,7.422,.653);
    }
    tree(s*6.781,-5.343,.784);
    tree(s*6.781,-4.451,.668,true);
    flowers(s*6.795,-5.891,.318);
    if(s>0)tree(1.473,-5.745,1.159);
    tree(s*2.52,-4.33,.891,true);
    person(s*2.232,-3.882);
  }
  // Festival bulbs above the footpath.
  for(const sign of [-1,1]){
    const g=f.child(sign*7.496,0,14.273);
    for(let j=-2;j<2;j++) {
      const a=j*1.47+.47;
      if(Math.abs(sign*7.496+a)>10.692)continue;
      g.box(a,.399,0,.041,.801,.043,wood);
      g.box(a+1.47,.397,.004,.037,.799,.036,wood);
      const point=t=>[a+1.47*t,.809-.41*t*(1-t),0];
      for(let i=0;i<5;i++){
        const p=point(i/5);
        g.rod(p,point((i+1)/5),.011,wood);
        g.blob(p[0],p[1]-.041,0,.043,.058,.046,i%2?'#ffcf41':'#f24b2e');
      }
    }
  }
}

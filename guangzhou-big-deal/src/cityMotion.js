import * as T from 'three';
import {Batch,Frame,TAU} from './cityGeometry.js';
import {road} from './cityMap.js';

const dark='#284258',cream='#fff5dd',orange='#ff962c',gold='#ffd658',red='#f44939';
function stadium(weight,loop,lane,obj,reverse) {
  const {x,north,south,radius:r}=loop;
  const w=x-r,h=(south-north)/2-r, mid=(north+south)/2;
  const radius=r-lane,arc=Math.PI*radius/2, length=4*(w+h+arc);
  let d=((weight%1)+1)%1 * length;
  const set=(X,Z,yaw)=>{obj.position.x=X;obj.position.z=Z+mid;obj.rotation.y=yaw+(reverse?Math.PI:0);};
  if(d<2*w)return set(-w+d,-h-radius,0);
  if((d-=w*2)<arc)return set(w+radius*Math.sin(d/radius),-h-radius*Math.cos(d/radius),-d/radius);
  if((d-=arc)<2*h)return set(w+radius,-h+d,-Math.PI/2);
  if((d-=h*2)<arc)return set(w+radius*Math.cos(d/radius),h+radius*Math.sin(d/radius),-Math.PI/2-d/radius);
  if((d-=arc)<2*w)return set(w-d,h+radius,Math.PI);
  if((d-=w*2)<arc)return set(-w-radius*Math.sin(d/radius),h+radius*Math.cos(d/radius),Math.PI-d/radius);
  if((d-=arc)<2*h)return set(-w-radius,h-d,Math.PI/2);
  d-=2*h;
  set(-w-radius*Math.cos(d/radius),-h-radius*Math.sin(d/radius),Math.PI/2-d/radius);
}
function vehicle(root,color,bus,taxi) {
  const parts=new Batch(),g=new Frame(parts),L=bus?1.07:.663;
  g.drum(.036,.012,-.022,L*.616,.012,.205,'#3b4558',10);
  g.box(0,.128,0,L,.127,.316,color,.69);
  g.box(0,.086,0,L+.023,.043,.325,dark);
  if(bus) {
    g.box(0,.274,0,L-.028,.172,.306,dark);
    g.box(0,.372,0,L-.014,.041,.318,cream);
    g.box(-.187,.401,0,.326,.045,.205,'#bac9c0');
    g.box(.524,.272,0,.018,.107,.251,'#4a99ae');
  } else {
    const ring=(l,d,y,x)=>[g.at(x-l,y,d),g.at(x+l,y,d),g.at(x+l,y,-d),g.at(x-l,y,-d)];
    g.loft(ring(.259,.15,.171,-.031),ring(.151,.127,.293,-.048),dark,true,.43);
    g.box(-.05,.293,0,.311,.034,.266,taxi?cream:color);
    if(taxi)g.box(-.06,.327,0,.078,.053,.119,gold);
  }
  for(let s of [-1,1]){
    g.box(0,.156,s*.161,L*.98,.024,.01,bus?cream:color);
    g.box(L/2,.144,s*.091,.022,.039,.069,'#ffef87');
    g.box(-L/2,.144,s*.098,.02,.045,.067,red);
    if(bus)for(let k=-2;k<=2;k++)g.box(k*.181,.28,s*.155,.019,.174,.014,cream);
    else g.box(-.073,.222,s*.144,.024,.091,.014,cream);
    for(const i of [-1,1]){
      const x=L*.323*i,y=.082, z=s*.161;
      for(let j=0;j<8;j++){
        const vertex=(r,k,u)=>g.at(x+r*Math.cos(k*TAU/8),y+s*r*Math.sin(k*TAU/8),z+u*s);
        g.b.face([g.at(x,y,z),vertex(.067,j,0),vertex(.067,j+1,0)],'#1e2c3b');
        g.b.face([g.at(x,y,z+.007*s),vertex(.032,j,.007),vertex(.032,j+1,.007)],'#bacecb');
      }
    }
  }
  return parts.mount(root,bus?'花城巴士':taxi?'羊城的士':'私家车',{cast:true});
}

function ferry(root) {
  const parts=new Batch(),g=new Frame(parts);
  const deck=(y,w,l)=>[[-l,-w*.62],[-l*.847,-w],[l*.635,-w],[l*.934,-w*.53],[l,0],[l*.934,w*.53],[l*.635,w],[-l*.847,w],[-l,w*.62]].reverse().map(([x,z])=>g.at(x,y,z));
  g.loft(deck(-.098,.281,1.062),deck(.121,.333,1.163),red);
  g.loft(deck(.118,.338,1.173),deck(.193,.343,1.174),cream);
  g.loft(deck(.198,.31,.916),deck(.399,.299,.887),dark);
  g.loft(deck(.397,.341,1.005),deck(.456,.336,1.017),cream);
  g.box(.032,.55,0,1.306,.204,.502,'#347393');
  g.box(.012,.652,0,1.392,.069,.581,red,1,orange);
  g.box(.441,.732,0,.317,.138,.332,cream);
  g.box(.455,.735,0,.319,.071,.335,dark);
  g.drum(.241,.814,0,.016,.268,.016,cream,6);
  g.box(.181,.917,0,.134,.072,.024,red);
  for (const s of [-1,1]) {
    for(let i=-4;i<5;i++)g.box(.166*i,.298,s*.301,.119,.127,.019,i%3?'#7cced0':'#ffdc7a');
    for(let i=-3;i<4;i++)g.box(.162*i,.543,s*.258,.024,.195,.027,cream);
    g.box(-.071,.459,s*.341,1.676,.038,.025,gold);
    for(let j=0;j<3;j++){
      const x=j*.565-.63;
      g.blob(x,.178,s*.344,.067,.07,.028,red);
      g.blob(x,.179,s*.365,.036,.038,.018,cream);
    }
    g.rod([.978,.019,s*.243],[.241,.019,s*.486],.025,'#bbfff3');
    g.rod([.263,.02,s*.486],[-.851,.018,s*.526],.011,'#d6ffff');
    for(let k=0;k<6;k++)g.box(-1.104-k*.104,.018,s*(.16+k*.052),.196,.013,.041,k%2?'#e3fff5':'#82f0dc');
  }
  g.drum(.033,.012,0,1.143,.009,.436,'#148e91',14);
  return parts.mount(root,'珠江游船');
}

function walkGroup(root,hue) {
  const batch=new Batch(),g=new Frame(batch);
  for (const i of [-1,1]){
    const x=i*.106,z=i*.048,s=i<0?.81:1;
    g.drum(x,.009,z,.131,.011,.061,'#bb8d6a',6);
    g.box(x,.079*s,z,.061,.14*s,.061,dark);
    g.box(x,.182*s,z,.095,.13*s,.133,i<0?'#ec6263':hue);
    g.box(x,.282*s,z,.093,.103*s,.103,'#ffbe82');
    g.box(x-.012,.337*s,z,.116,.055*s,.115,i<0?'#744031':'#422735');
    g.box(x+.034,.161*s,z+.073,.082,.078*s,.034,'#ed9c65');
    g.box(x-.038,.161*s,z-.073,.063,.078*s,.035,'#ed9c65');
    g.box(x+.02,.097*s,z+.093,.076,.079*s,.054,orange);
  }
  return batch.mount(root,'江畔街坊');
}
export function movement(root,random) {
  const water=new Batch(),ripples=new Frame(water);
  for(let i=0;i<154;i++){
    const x=random()*29.9-14.95,z=random()*3.75-1.875;
    const r=.024+random()*.182;
    const a=ripples.at(x-r,0,z),b=ripples.at(x+r,0,z),c=ripples.at(x,.001,z-.025);
    water.face([a,b,c],i%4?'#7feadd':'#dbfff3');
  }
  const wave=water.mount(root,'珠江 · 细浪',{unlit:true});
  const boat=ferry(root);
  const route={x:5.474,north:-.872,south:.872,radius:.871};
  const cars=[red,'#4bc6ba',cream,'#52bfd6',gold,'#3dc098','#e78b3c',cream];
  const fleet=[];
  for(let k=0;k<2;k++)for(let i=0;i<9;i++){
    const model=vehicle(root,cars[(i+k*3)%cars.length],i===1||i===7,i%3===0);
    fleet.push([model,(i+random()*.564)/9,k]);
  }
  const pairs=Array.from({length:5},(_,k)=>walkGroup(root,cars[k+1]));
  function update(t=0) {
    const seconds=Number.isFinite(t)?t:0;
    wave.position.set(.324*Math.sin(seconds*.731),-.592,.106*Math.sin(seconds*.59));
    boat.position.y=-.605+.011*Math.sin(2.81*seconds);
    boat.rotation.x=.018*Math.sin(2.1*seconds);
    stadium(seconds/25.3+.096,route,0,boat,false);
    for(const [model,start,k] of fleet)stadium(start+(k?-1:1)*seconds/(k?23.88:19.36),road,k?-.283:.283,model,k);
    for(let i=0;i<pairs.length;i++) {
      const m=pairs[i],u=seconds*(.194+.024*i)+i*2.41;
      const x=i<3?(i-1)*4.29:i===3?-4.012:4.412;
      m.position.set(x+1.78*Math.sin(u),.006+.012*Math.abs(Math.sin(7.9*seconds+i)),i<3?-2.813:2.785);
      m.rotation.y=Math.cos(u)>0?0:Math.PI;
      m.rotation.z=.038*Math.sin(7.9*seconds+i);
    }
  }
  update(0);
  return update;
}

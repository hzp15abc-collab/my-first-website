// Separate arcade rules. No item logic runs in standard, cup or time trial.
import * as T from 'three';
export const varieties=['','蒸笼','肠粉','凉茶','冻柠'];
const rows=[[68,432,587,896],[46,339,497,878],[80,506,655,990],[49,311,661,910,1099],[64,452,800,996,1150]];
const lanes=[-4.45,0,4.45];
const remaining=(s,car,L)=>((s-car+5*L)%L);
export function createItems(track,race,seed){
 const marks=rows[track.id],spills=[],L=track.length;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 for(const c of race.cars){
  c.item=0;c.incoming=0;c.iced=0;c.shield=0;c.slid=0;c.useAt=0;c.immune=0;
 }
 function log(c,type,item,other){race.events.push({type,item,other,car:c.id})}
 // Each crossing is available once to each kart. An overtaking car cannot
 // steal the pickup under the player's nose on the same physics tick.
 function pickup(c){
  if(c.item||c.airborne)return;
  const offset=(c.lap-1)*L;
  for(const s of marks){
   if(c.prevS>=s+offset||c.s<s+offset||!lanes.some(x=>Math.abs(c.x-x)<1.78))continue;
   const roster=[[1,2,1,3,2],[4,3,2,1,4],[3,1,4,3,2],[3,4,3,4,1]][c.rank-1];
   c.item=roster[Math.floor(rand()*roster.length)];
   c.useAt=race.time+.75+1.8*rand();
   log(c,'item',c.item);
   return;
  }
 }
 function affect(c,item,owner){
  if(c.immune>0||c.finish)return;
  if(c.shield>0){c.shield=0;c.immune=1.15;log(c,'guard',item,owner);return}
  c.immune=2.2;
  if(item===4){c.iced=.96;log(c,'iced',item,owner)}
  else {c.slid=.82;log(c,'slip',item,owner)}
  c.hit=.17;c.speed*=.69;
 }
 function use(c){
  const item=c.item;
  if(!item)return;
  c.item=0;
  const ahead=race.order[c.rank-2];
  // A lemon drink becomes a personal sprint when the kart has just
  // overtaken the intended target, or another driver already chilled it.
  let effect=item;
  if(item===1)c.shield=6;
  else if(item===2)spills.push({s:c.s-2.2,x:c.x,owner:c.id,end:race.time+6.5});
  else if(item===4&&ahead&&!ahead.finish&&!ahead.incoming&&ahead.immune<=0){
   ahead.incoming=1.22;ahead.from=c.id;
  }else{effect=3;c.boost+=1.23}
  log(c,'use',effect,ahead?.id);
 }
 let held=false;
 function step(dt,input){
  const tap=!!input.item&&!held;
  held=!!input.item;
  for(const c of race.cars){
   if(c.finish)continue;
   c.shield=Math.max(0,c.shield-dt);
   c.immune=Math.max(0,c.immune-dt);
   c.slid=Math.max(0,c.slid-dt);c.iced=Math.max(0,c.iced-dt);
   if(c.slid>0||c.iced>0)c.speed=Math.min(c.speed,c.iced>0?21:23);
   if(c.item&&(c.cpu?race.time>=c.useAt||c.item===1&&c.incoming>0&&c.incoming<.66:tap))use(c);
   pickup(c);
  }
  for(const c of race.cars){
   if(c.finish||!c.incoming)continue;
   c.incoming=Math.max(0,c.incoming-dt);
   if(!c.incoming)affect(c,4,c.from)
  }
  for(let i=spills.length-1;i>=0;i--){
   const spot=spills[i];
   if(spot.end<=race.time){spills.splice(i,1);continue}
   for(const c of race.order){
    if(spot.owner===c.id||c.airborne||c.finish||Math.abs(c.x-spot.x)>1.75)continue;
    if(Math.abs(remaining(spot.s,c.s+L/2,L)-L/2)>1.6)continue;
    affect(c,2,spot.owner);spills.splice(i,1);break
   }
  }
 }
 return {marks,spills,step}
}

function surface(draw){
 const el=document.createElement('canvas');el.width=el.height=192;
 const g=el.getContext('2d');draw(g);
 const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;
 return tex
}
function tile(){
 return surface(g=>{
  const grad=g.createLinearGradient(0,0,180,180);
  ['#fff8be','#ff90cf','#7939fa','#3154fe','#47fcf1'].forEach((c,i)=>grad.addColorStop(i/4,c));
  g.fillStyle=grad;g.fillRect(0,0,192,192);g.strokeStyle='#fff6d3';g.lineWidth=6;
  g.strokeRect(7,7,178,178);
  g.textAlign='center';g.font='900 168px sans-serif';g.lineWidth=11;
  g.strokeStyle='#371077';g.strokeText('?',96,157);g.fillStyle='#fffac7';g.fillText('?',96,157);
 })
}
function roll(){
 return surface(g=>{
  g.fillStyle='#8a3820b8';g.beginPath();g.ellipse(96,96,93,73,0,0,7);g.fill();
  for(const y of [45,87,127]){
   const grad=g.createLinearGradient(0,y-17,0,y+13);
   grad.addColorStop(0,'#ffd385');grad.addColorStop(.33,'#fffde4');grad.addColorStop(1,'#cd7143');
   g.strokeStyle=grad;g.lineWidth=33;g.lineCap='round';g.beginPath();g.moveTo(48,y);g.lineTo(147,y+8);g.stroke();
   g.fillStyle='#d07638';g.beginPath();g.arc(147,y+8,10,0,7);g.fill()
  }
  for(let i=0;i<10;i++){g.fillStyle=i%2?'#61b734':'#f64922';g.fillRect(42+i*41%95,50+i*11%93,12,8)}
 })
}
export function makeItemEffects(scene,track,race,cars){
 const row=new T.Group(),mat=new T.MeshBasicMaterial({map:tile()});
 const boxes=lanes.map(x=>{
  const box=new T.Mesh(new T.BoxGeometry(1.38,1.38,1.38),mat);
  box.position.x=x;row.add(box);return box
 });
 scene.add(row);
 const p=race.player,items=race.items,L=track.length;
 const field=new T.SphereGeometry(1.64,18,14);
 const bubbles=cars.map(({k})=>{
  const shell=new T.Mesh(field,new T.MeshBasicMaterial({transparent:true,opacity:.28,depthWrite:false,side:T.DoubleSide}));
  shell.position.y=.81;shell.scale.y=.87;k.add(shell);
  return shell
 });
 const vinegar=new T.MeshBasicMaterial({map:roll(),transparent:true,depthWrite:false});
 const spots=Array.from({length:12},()=>{
  const mesh=new T.Mesh(new T.PlaneGeometry(2.75,2.6),vinegar);
  scene.add(mesh);return mesh
 });
 return t=>{
  let d=200,at=0;
  for(const s of items.marks){
   const dist=remaining(s,p.s,L);
   if(dist<d&&p.s+dist<3*L){d=dist;at=s}
  }
  row.visible=d<100&&!p.item;
  if(row.visible){
   row.position.copy(track.point(at));row.rotation.y=track.yaw(at);
   for(let i=0;i<boxes.length;i++){
    const m=boxes[i];m.rotation.set(Math.sin(t*2+i)*.12,t*1.65+i*.39,.1,'YXZ');
    m.position.y=1.21+.18*Math.sin(t*4+i);
   }
  }
  bubbles.forEach((b,i)=>{
   const c=cars[i].c;b.visible=!!(c.iced||c.shield||c.incoming);
   if(b.visible){
    b.material.color.setHex(c.shield?0xffdc60:c.iced?0x79efff:0xa3d6ff);
    b.material.opacity=c.shield?.23+.06*Math.sin(t*6):c.iced?.5:.15+.14*Math.sin(t*19)
   }
  });
  let visible=0;
  for(const spot of items.spills){
   const delta=remaining(spot.s+6,p.s,L);
   if(delta>99||visible>=spots.length)continue;
   const m=spots[visible++];m.visible=true;
   m.position.copy(track.point(spot.s,spot.x));m.position.y=.074;
   m.rotation.set(-Math.PI/2,track.yaw(spot.s),0,'YXZ')
  }
  for(let j=visible;j<spots.length;j++)spots[j].visible=false;
 }
}

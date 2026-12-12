import {icon} from './icons.js';
import {varieties} from './snacks.js';
const $=id=>document.getElementById(id);
const set=(id,text)=>{const el=$(id);if(el.textContent!==text)el.textContent=text};
export const names=['南沙仔','两罐','鸡霸','灵魂'];
export const cars=['外卖极速车','双煲凉茶车','牛杂档战车','荔枝水果车'];
export const colors=['#3d9bff','#37d6a8','#ff593f','#b667ff'];
export const modes=['单场赛','街坊杯','计时赛','道具赛'];
export function clock(sec){
 const i=Math.floor(sec*100+.0001);
 return Math.floor(i/6000)+':'+String(Math.floor(i/100)%60).padStart(2,'0')+'.'+String(i%100).padStart(2,'0');
}
export function bindControls(canDrive,onDrift){
 const hands=new Map(),keys=new Set(),input={steer:0,boost:false,drift:false,item:false};
 const pads=[...document.querySelectorAll('.driveButton')];
 const bindings={ArrowLeft:'left',ArrowRight:'right',KeyA:'left',KeyD:'right',Space:'drift',ShiftLeft:'boost',ShiftRight:'boost',KeyX:'boost',ArrowUp:'boost',KeyZ:'drift'};
 bindings.KeyC='item';
 let burst=false,use=false;
 const edges=[];
 function refresh(){
  const down=new Set([...hands.values(),...keys]);
  input.steer=Number(down.has('right'))-Number(down.has('left'));
  const pressed=down.has('drift');
  if(input.drift!==pressed){if(pressed)onDrift();edges.push(pressed);if(edges.length>6)edges.shift()}
  if(!input.item&&down.has('item'))use=true;
  input.drift=pressed;input.boost=down.has('boost');input.item=down.has('item');
  pads.forEach(b=>b.classList.toggle('on',down.has(b.dataset.key)))
 }
 function resetTaps(){edges.length=0;burst=use=false}
 function clear(){hands.clear();keys.clear();refresh();resetTaps()}
 for(const p of pads){
  p.onpointerdown=e=>{
   if(!canDrive())return;
   e.preventDefault();p.setPointerCapture?.(e.pointerId);
   const k=p.dataset.key;
   if(k==='boost')burst=true;
   hands.set(e.pointerId,k);refresh();
  };
  p.onpointermove=e=>{
   if(!hands.has(e.pointerId))return;
   const other=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('[data-key]');
   if(!other||p.parentNode!==other.parentNode||!p.parentNode.classList.contains('turn'))return;
   if(hands.get(e.pointerId)!==other.dataset.key){hands.set(e.pointerId,other.dataset.key);refresh()}
  };
  const lift=e=>{if(hands.delete(e.pointerId))refresh()};
  p.onpointerup=p.onpointercancel=p.onlostpointercapture=lift;
 }
 document.addEventListener('keydown',e=>{
  const k=bindings[e.code];if(!k||!canDrive())return;e.preventDefault();
  if(!e.repeat){if(k==='boost')burst=true;keys.add(k);refresh()}
 });
 document.addEventListener('keyup',e=>{if(keys.delete(bindings[e.code]))refresh()});
 // Preserve a complete tap or a release and re-press between two frames.
 return {clear,resetTaps,read(){
  if(!edges.length&&!burst&&!use)return input;
  const state={...input,boost:burst||input.boost,item:use||input.item,drift:edges.length?edges.shift():input.drift};
  burst=use=false;return state
 },input}
}
function mini(track,race){
 const pts=Array.from({length:145},(_,i)=>track.point(i*track.length/144));
 const coords=axis=>pts.map(p=>p[axis]);
 const x=coords('x'),z=coords('z');
 const xmax=Math.max(...x),xmin=Math.min(...x),zmax=Math.max(...z),zmin=Math.min(...z);
 const scale=Math.min(109/(xmax-xmin),69/(zmax-zmin));
 const locate=p=>[(p.x-(xmax+xmin)/2)*scale+63,(p.z-(zmax+zmin)/2)*scale+43];
 const d='M'+pts.map(p=>locate(p).map(n=>n.toFixed(1)).join(',')).join('L')+'Z';
 const items=[...race.cars].sort((c,b)=>(c===race.player)-(b===race.player));
 $('map').innerHTML='<svg viewBox="0 0 126 86"><path d="'+d+'" fill="none" stroke="#111727" stroke-width="9"/><path d="'+d+'" fill="none" stroke="#fff3de" stroke-width="5"/>'+track.gates.map(g=>{
   const [x,y]=locate(track.point(g.s));return '<rect width="6" height="6" x="'+(x-3)+'" y="'+(y-3)+'" fill="#ffc23b" stroke="#663416"/>'
 }).join('')+track.ramps.map(r=>{
   const [x,y]=locate(track.point(r.s));return '<path d="M-4,3 0,-4 4,3Z" transform="translate('+x+' '+y+')" fill="#59efff" stroke="#154469"/>'
 }).join('')+items.map(c=>'<circle stroke="'+(c===race.player?'white':'#121223')+'" fill="'+(c===race.player?'#ffb325':colors[c.id])+'" r="'+(c===race.player?5.7:4)+'" stroke-width="2"/>').join('')+'</svg>';
 const dots=[...$('map').querySelectorAll('circle')];
 return ()=>items.forEach((c,i)=>{
  const [x,y]=locate(track.point(c.s,c.x));dots[i].setAttribute('cx',x.toFixed(1));dots[i].setAttribute('cy',y.toFixed(1))
 })
}
export function makeHUD(track,race,audio,best){
 const drawMini=mini(track,race),p=race.player,solo=race.cars.length===1;
 const slip=$('slip'),burst=$('burst'),baskets=[...burst.querySelectorAll('i')];
 let talkEnd=0,prio=0,lastTime=-1,newsEnd=0,lastMap=-1,drifted=false,reminded=false;
 $('total').textContent=solo?'计时':'/4';
 ['call','cue','hint','notice'].forEach(id=>set(id,''));
 $('bag').hidden=!race.items;
 const skill=slip.querySelector('strong'),power=$('bag').querySelector('strong');
 function talk(txt,duration=1.25,priority=1){
  if(prio>priority&&talkEnd>race.time)return;
  talkEnd=race.time+duration;prio=priority;set('call',txt);set('cue','');
 }
 function announce(txt,duration=.8){
   if($('notice').textContent===txt)return;
   newsEnd=race.time+duration;const n=$('notice');n.className=txt.length>=2?'wide':'';n.textContent=txt;
   void n.offsetWidth;n.classList.add('pop')
 }
 function event(e){
  if(e.car!==p.id)return;
  audio.event(e.type);
  switch(e.type){
   case 'food':talk(e.count===2?'齐嘞，起筷！':(e.gate%2?'凤爪':'虾饺')+'到手！',1.2,3);break;
   case 'boost':talk(e.count===2?'一盅两件，冲啊！':'行先一步！',.89,2);break;
   case 'mini':drifted=true;talk('靓弯！短喷',.64,1);break;
   case 'double':talk('双喷！',.82,4);break;
   case 'draft':talk('借尾流加速！',.83,3);break;
   case 'launch':talk('完美起步！',.89,3);break;
   case 'jump':talk('飞跃！',.47,3);break;
   case 'airboost':talk('空中喷射！',.58,4);break;
   case 'land':talk(e.combo?'空喷接落地喷！':'落地喷！',.99,4);break;
   case 'item':talk('拿到'+varieties[e.item]+'！',.93,2);audio.event('food');break;
   case 'use':talk(['','蒸笼护盾！','小心肠粉！','凉茶提速！','冻柠出发！'][e.item],.96,3);audio.event(e.item===3?'boost':'mini');break;
   case 'guard':talk('蒸笼挡住了！',.98,4);audio.event('food');break;
   case 'iced':talk('冻住啦！',.9,4);audio.event('hit');break;
   case 'slip':talk('踩到肠粉啦！',1,4);audio.event('wall');break;
   case 'pass':talk(e.rank===1?'我行头，唔该！':'借借，唔该晒！',1,2);break;
   case 'lap':talk(e.lap===3?'最后一圈，冲啊！':'第二圈，继续！',1.55,4);break;
   case 'wall':if(!reminded){talk('睇路啊，松一松手！',1,2);reminded=true}break;
   case 'finish':break;
  }
 }
 function tick(count){
  if(race.time>=talkEnd)set('call','');
  if(!count&&race.time>newsEnd)set('notice','');
  let cue='',hint='';
  const k=track.length,t=race.time;
  if(count<=0){
    for(let i=0;i<track.gates.length;i++){
     const g=track.gates[i],d=(g.s-p.s+5*k)%k;
     if(d<88&&d>14&&p.food<2){
      const name=i%2?'凤爪':'虾饺',meters=Math.round(d/5)*5+'m';
      cue=(g.side<0?'◀ 左边  ':'右边  ')+name+' · '+meters+(g.side>0?' ▶':'')
     }
    }
    for(const r of track.ramps){
     const d=(r.s-p.s+5*k)%k;
     if(d<90&&d>1)cue=(r.side<0?'◀ 左边  ':'右边  ')+'跳台 · '+Math.round(d/5)*5+'m'+(r.side>0?' ▶':'')
    }
    if(p.airborne)hint=p.airUsed?'准备落地喷':'点一下空喷！';
    else if(p.doubleWindow>0)hint='再点一下，双喷！';
    else if(p.drift)hint=p.charge>=.34?'松手短喷！':'继续按住漂移';
    else if(p.incoming>0)hint='❄ 冻柠来了！'+(p.item===1?'点蒸笼防御':'');
    else if(p.item)hint=['','蒸笼 · 抵挡一次','肠粉 · 留给后车','凉茶 · 自己加速','冻柠 · 前车减速'][p.item];
    else if(race.items&&t<5)hint='穿过问号箱，点右侧道具';
    else if(p.food>0&&t<32)hint=p.food===2?'两笼齐！点冲刺':'点冲刺，或再储一笼';
    else if(!drifted&&t<9)hint=t<2.6?'自动给油 · 左右转向':'弯中按住漂移，亮灯就松手';
    if(solo&&best?.path?.length&&!cue){
     const at=best.path[Math.floor(p.s/5)];
     if(at!=null){const dt=t-at/100;cue='个人最佳  '+(dt>0?'+':'')+dt.toFixed(2)+' s'}
    }
  }
  const launch=count>0&&count<=1.34;
  if(count>0)hint=p.launchReady?'已蓄力 · 等待发车':launch?'现在点右下角！':'倒数到 1，点右下角起步';
  const label=launch?'起步':p.airborne&&!p.airUsed?'空喷':p.doubleWindow>0?'双喷':'漂移';
  if(skill.textContent!==label)skill.textContent=label;
  slip.classList.toggle('special',label!=='漂移');
  slip.setAttribute('aria-label',label);
  $('draft').hidden=!(p.draft>0);
  if(p.draft>0)$('draft').style.setProperty('--progress',p.draft*100+'%');
  if(race.items){
   const name=varieties[p.item]||'道具';
   if(power.textContent!==name)power.textContent=name;
   $('bag').classList.toggle('has',!!p.item);
   $('bag').setAttribute('aria-label',name)
  }
  set('hint',hint);set('cue',t>=talkEnd?cue:'');
  set('rank',solo?'':String(p.rank));set('lap','第 '+p.lap+' / 3 圈');
  if(Math.floor(t*40)!==lastTime){lastTime=Math.floor(t*40);set('clock',clock(t))}
  if(t-lastMap>.08||!t){drawMini();lastMap=t}
  set('kph',String(Math.round(p.speed*3.6)));
  $('streak').classList.toggle('boost',p.boost>0);
  slip.style.setProperty('--amount',Math.round(p.charge*360)+'deg');
  slip.style.setProperty('--charge',p.charge>=.34?'#ffc33e':'#75e6ff');
  burst.classList.toggle('ready',p.food>0);baskets.forEach((b,i)=>b.classList.toggle('got',p.food>i))
 }
 return {event,announce,talk,tick}
}

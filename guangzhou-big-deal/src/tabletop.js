import {people,tiles,areas,bigCity} from './data.js'
import {rides,diceRoute,preview,cardsFor,rent,income,canCard} from './econ.js'
import {icon as I,btn as B,face as F} from './icons.js'

// The map, route preview and actual movement all use the same blocking rules.
const frequencies=rides.map(({count})=>{
  let weights=[1]
  for(let die=0;die<count;die++){
    let next=Array(weights.length+6).fill(0)
    weights.forEach((n,i)=>{for(let j=1;j<=6;j++)next[i+j]+=n})
    weights=next
  }
  return weights
})
export function outlook(g,index){
  const id=g.hero, p=g.players[id], total=6**rides[index].count, byTile=new Map()
  let charge=0,free=0,own=0,other=0
  frequencies[index].forEach((w,j)=>{
    if(!w)return
    const m=diceRoute(g,id,j), l=g.lots[m.to]
    if(!byTile.has(m.to))byTile.set(m.to,{...m,first:j,last:j,weight:0})
    const r=byTile.get(m.to)
    r.weight+=w;r.last=j
    if(!tiles[m.to].price)other+=w
    else if(l.owner===id)own+=w
    else if(l.owner<0)free+=w
    else charge+=w
  })
  return {rows:[...byTile.values()],total,charge:p.shield?0:charge,free,own,other,shielded:p.shield?charge:0}
}
const pct=(x,n)=>Number((x*100/n).toFixed(1))+'%'
const vehicles=[
 '<path d="M10 17l5-6 10-5 8 10 12 5q6 3 4 9H7l-1-8z" fill="#ef6944"/><path d="M6 25q9 3 21 2l15-3 6 1 2 5-2 3H7l-2-4z" fill="#fff8db"/><path d="M8 19l10 2 7-4M22 11l7-2M25 15l7-2" stroke="#fff3cf"/><path d="M12 13l6 3 6-5" fill="none"/>',
 '<circle cx="12" cy="25" r="9" fill="#e9fbf0"/><circle cx="44" cy="25" r="9" fill="#e9fbf0"/><path d="M12 25l10-12 7 12H12m17 0 10-13-17 1-2-6m24 18L37 5h6" fill="none" stroke="#dc532e" stroke-width="3"/><path d="M16 7h9M37 5h7M26 25h6" stroke-width="3"/>',
 '<path d="M4 19l8-3 7-10h16l9 10 7 3 2 9H3z" fill="#ffc641"/><path d="M15 16l5-8h6v8zm14 0V8h5l7 8z" fill="#84d6e5"/><path d="M4 21h6m35 0h6" stroke="#fffceb" stroke-width="3"/><circle cx="14" cy="28" r="6" fill="#374e54"/><circle cx="42" cy="28" r="6" fill="#374e54"/><path d="M13 28h2m26 0h2" stroke="white" stroke-width="4"/><path d="M24 5V2h8v3" fill="#e75129"/>'
]
const vehicle=i=>'<svg class="vehicle" viewBox="0 0 56 37" stroke="#253d3d" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+vehicles[i]+'</svg>'
const spots=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]]
export const pip=v=>'<i aria-hidden="true" class="littleDie d'+v+'">'+spots[v].map(n=>'<u style="grid-area:'+(1+Math.floor(n/3))+' / '+(n%3+1)+'"></u>').join('')+'</i>'
const rideSwitch=(g,index,compact=false)=>'<div class="fleet'+(compact?' compact':'')+'">'+rides.map((r,i)=>B('ride',vehicle(i)+'<b>'+r.name+'</b><small>'+r.count+'骰'+(r.fee?' · '+r.fee+'万':' · 免费')+'</small>',(i===index?'selected':''),i,g.players[g.hero].cash<r.fee,r.name+'，掷'+r.count+'颗骰子，'+(r.fee?r.fee+'万':'免费'))).join('')+'</div>'
export function rollBar(g,index,nav,pocket){
 const p=g.players[g.hero],s=outlook(g,index),r=rides[index],stop=s.rows.find(x=>x.block),risk=s.charge
 const msg=p.reverse?'调头中 · 本次倒走':stop?'前方有桩 · 最远 '+Math.abs(stop.steps)+' 格':p.shield?'街坊罩 · 免租一次':g.usedCard?'今日已出牌':g.day===1?'手牌有遥控骰，可以自选点数':'空铺 '+pct(s.free,s.total)+'　付租 '+pct(risk,s.total)
 const tray='<span class="handDice">'+[5,4,2].slice(0,r.count).map(pip).join('')+'</span>'
 return '<section class="dock throwDock">'+
   pocket+'<div class="approach">'+B('odds','<span>'+msg+'</span><b>看落点 '+I('next')+'</b>','readRoad')+'</div>'+
   '<div class="rideRow">'+rideSwitch(g,index)+B('roll',tray+'<strong>掷骰子</strong><small>'+(p.reverse?'倒走 ':'')+r.count+'–'+(r.count*6)+' 点</small>','rollKey',g.day,false,'掷骰子，'+r.name+'，共'+r.count+'颗')+'</div>'+nav+'</section>'
}
export function oddsSheet(g,index){
 const s=outlook(g,index),p=g.players[g.hero]
 const crossing=bigCity&&s.rows.some(r=>r.fork)
 const projected={...g,players:g.players.map(q=>q===p?{...p,cash:q.cash-rides[index].fee}:q)}
 return rideSwitch(g,index,true)+(crossing?B('roadPrefs',p.branch==null?'岔口暂按主路算 · 比较两条路':p.branch?'已选支路 · 比较落点':'已选主路 · 比较落点','compareFork'):'')+'<div class="spectrum">'+[['空铺',s.free],['付租',s.charge],['自家',s.own],['特殊格',s.other],['免租',s.shielded]].filter(v=>v[1]||v[0]==='付租').map(([k,v])=>'<span>'+k+'<b>'+pct(v,s.total)+'</b></span>').join('')+'</div>'+
 '<p class="hint">'+(p.reverse?'这次调头倒走。':'')+'按 '+s.total+' 种等可能点数组合计算。遇到别人的路桩会提前停下。点地名看详情。</p>'+
 '<div class="stops">'+s.rows.map(r=>{
   const tile=tiles[r.to],l=g.lots[r.to],danger=l.owner>=0&&l.owner!==g.hero&&!p.shield
   const note=[r.block?'撞桩':'',r.lap?'过圈':''].filter(Boolean).join(' · ')
   return B('tile','<b>'+r.first+(r.last>r.first?'–'+r.last:'')+' 点</b><span>'+tile.name+' '+note+'<small>'+preview(r.lap?{...projected,players:projected.players.map(q=>q.id===g.hero?{...q,cash:q.cash+(q.id===1?38:26)}:q)}:projected,r.to)+'</small></span><strong>'+pct(r.weight,s.total)+'</strong><i style="width:'+r.weight/s.total*100+'%"></i>','item '+(danger?'risk':''),r.to)
 }).join('')+'</div>'
}
const cardArt=['dice','shield','shop','ticket','gong','order','gift','key','stop','reverse','works','guard']
const lineArt={
 works:'M3 12h26v9H3z M7 12l6 9m2-9 6 9m2-9 6 9M6 22v5m20-5v5',
 guard:'M4 7l12-4 12 4v9Q27 25 16 29Q5 25 4 16zM10 16l4 4 8-9',
 shield:'M16 3l11 4v9c-1 7-6 11-11 13C11 27 6 23 5 16V7zM10 15l4 4 8-9',
 ticket:'M3 7h26v6q-5 3 0 6v6H3v-6q5-3 0-6zM21 7v3m0 5v2m0 5v3M9 16h8m-3-3 3 3-3 3',
 gong:'M12 5h8l3 5v9l4 5H5l4-5v-9zM14 28h4M6 5 3 10M26 5l3 5',
 order:'M3 12h18l-2 14H5zM8 12V9a4 4 0 018 0v3M24 6v10m-5-5h10',
 gift:'M4 13h24V8H4zm2 0v15h20V13M16 8v20m0-20Q3 7 9 3q4-2 7 5q13-1 7-5-4-2-7 5',
 key:'M18 18a8 8 0 1 1 3 3L12 30H4v-6l9-9M23 9l-1-1',
 stop:'M5 25h22M7 25v-5m18 5v-5M4 9h24v10H4zM6 18l5-8m2 8 5-8m2 8 5-8',
 reverse:'M7 26V13a9 9 0 1118 0v9m-6-6 6 6 5-6'
}
export function art(id){
 const k=cardArt[id]
 return k==='dice'?pip(4):k==='shop'?I('shop'):'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+lineArt[k]+'"/></svg>'
}
export function handRows(g){
 const deck=cardsFor(g)
 return g.players[g.hero].cards.map((id,i)=>{
   const c=deck[id],ok=canCard(g,i)
   return '<div class="item heldCard"><i class="cardArt art'+id+'">'+(g.mode!=='dice'&&id===0?'↻':art(id))+'</i><span>'+c.name+'<small>'+c.desc+'</small></span>'+B('card',ok?'使用':g.usedCard?'已出牌':'待条件','smallbtn',i,!ok)+'</div>'
 }).join('')
}
export function chooseTargets(c){
 const short=c.card===0||c.card===8
 return '<div class="targetTitle"><i class="cardArt art'+c.card+'">'+art(c.card)+'</i><span><b>'+c.title+'</b><small>'+c.text+'</small></span>'+B('choose','取消','backCard',c.options.length-1)+'</div><div class="targetGrid '+(short?'six':'')+'">'+c.options.slice(0,-1).map((o,i)=>B('choose',
  (c.card===0?pip(o.points):c.card===8?'<em>+'+(i+1)+'</em>':F(o.other))+'<span><b>'+(short?tiles[o.tile].name:o.label)+'</b><small>'+o.hint+'</small></span>','target',i,!!o.disabled,o.label+' '+o.hint)).join('')+'</div>'
}
export function rivals(g,events){
 return '<div class="rivalGrid">'+g.players.filter(p=>p.id!==g.hero).map(p=>{
   const r=events.filter(x=>x.id===p.id)
   const roll=r.find(x=>x.type==='roll'),move=r.filter(x=>x.type==='move').at(-1)
   if(!move)return ''
   const bill=r.find(x=>x.type==='rent'),purchased=r.find(x=>x.type==='buy'&&x.tile===move.to)
   const activity=bill?(bill.amount?'交租 '+bill.amount+'万':'免租'):purchased?'买下铺头':r.some(e=>e.type==='blocked')?'撞桩':roll?roll.faces.join(' + ')+' 点':'直达'
   return '<div style="--pc:'+people[p.id].color+'">'+F(p.id)+'<span>'+people[p.id].nick+'<b>'+tiles[move.to].name+'</b></span><small>'+activity+'</small></div>'
 }).join('')+'</div>'
}
export function travelView(g,events,leg){
 const hero=g.hero,action=events.find(e=>e.id===hero&&e.type==='move'),r=events.find(e=>e.id===hero&&e.type==='roll')
 if(leg==='rivals')return '<b class="screenCall">老友出招</b>'+rivals(g,events)
 if(leg==='roll')return '<b class="screenCall">'+(r.controlled?'遥控骰':rides[r.ride].name+(r.fee?' −'+r.fee+'万':''))+' · '+r.faces.length+' 颗骰子</b><div class="comeOn">'+['发','围','喇','！'].map((t,n)=>'<i style="--i:'+n+'">'+t+'</i>').join('')+'</div>'
 if(!action)return ''
 return '<b class="screenCall">'+(r?r.faces.map(pip).join('')+'　':'')+(action.jump?'直达':action.steps<0?'调头倒走':'沿街出发')+'</b><div class="odometer"><strong>'+tiles[action.to].name+'</strong><b id="remaining">'+(action.jump?'转乘中':'余 '+Math.abs(action.steps)+' 格')+'</b></div>'+(action.stoppedBy!=null?'<small>撞上'+people[action.stoppedBy].nick+'的拦路桩</small>':'')
}
export function deed(g,c,quip){
 const t=tiles[c.tile],l=g.lots[c.tile],buy=c.kind==='buy'
 const boost=buy&&g.lots.some((q,i)=>q.owner===g.hero&&tiles[i].area===t.area)
 return '<div class="deed" style="--district:'+areas[t.area].color+'"><div><small>'+areas[t.area].name+' · '+(buy?'旺铺放售':l.level+' 级自家铺')+'</small><h3>'+t.name+'</h3></div><div class="deedInfo">'+(buy?'<span>日赚<b>'+(income(g,c.tile)+'万')+'</b></span><span>收租<b>'+rent(g,c.tile)+'万</b></span>':'<span>收租<b>'+rent(g,c.tile)+'万</b></span>')+'</div></div><div class="quip">'+(buy?(boost?'同区连锁生意 · 租金和营业额 +30%':'「'+quip+'」'):c.text)+'</div>'
}


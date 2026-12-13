/** 发围喇！广州大生意 | One synchronous command = one durable save point.
 * Units throughout: 万. Every record is plain JSON, including decisions in flight.
 * Rendering and skipping animations have no effect on the random streams.
 */
import { people, tiles, areas, sectors } from './data.js'

export const MAX_LEVEL = 3, MAX_STOCK = 8, INTEREST = 3, MAX_DEBT = 120
export const cards = [
  ['改道签','换三条新路，避开原来的落点。','↻'],
  ['街坊罩','下次付租全免，业主照收。用过才失效。','盾'],
  ['装修券','在候选自家铺中挑一间，免费升一级。','升'],
  ['飞站票','换三条直达路线，跳站不计绕圈。','捷'],
  ['旺场锣','今日自家全部店铺的营业额翻倍。','×2'],
  ['团购单','让现金最多的对手帮衬，最多收 22 万。','团'],
  ['利是封','即收 25 万周转金。','福'],
  ['顶手帖','付原主估值的 110%，接手一家过夜的对手一级铺。','换']
].map(([name,desc,icon],id)=>({id,name,desc,icon}))

// Route mode keeps its original deck and random streams for old saved games.
const diceCards=[
  {id:0,name:'遥控骰',desc:'指定 1 至 6 点，立即步行。仍受调头和路桩影响。',icon:'点'},
  ...cards.slice(1),
  {id:8,name:'拦路桩',desc:'顺行方向 6 格内放一根桩。首位经过的对手停下结算，重放会移走旧桩。',icon:'停'},
  {id:9,name:'调头令',desc:'让一位对手下次掷骰倒走。飞站可绕开，调头留到下次。',icon:'转'}
]
const isDice=g=>g?.mode==='dice'
export const cardsFor=g=>isDice(g)?diceCards:cards
export const rides=[
  {name:'步行',count:1,fee:0},
  {name:'单车',count:2,fee:3},
  {name:'专车',count:3,fee:7}
]
const faces=[1,2,3,4,5,6]
// Relative frequencies of totals, by ride. The AI sees these odds, never a future throw.
const odds=rides.map(({count})=>{
  let weights=[1]
  for(let d=0;d<count;d++){
    const next=Array(weights.length+6).fill(0)
    weights.forEach((w,i)=>faces.forEach(f=>next[i+f]+=w/6))
    weights=next
  }
  return weights
})

const shops = tiles.filter(t=>t.type==='shop').map(t=>t.id)
const N = tiles.length, HAND = 5
const lapBonus = id => id===1 ? 38 : 26
const num = n => Number.isSafeInteger(n)
const nick = id => people[id].nick || people[id].name
const clamp = (x,a,b) => Math.max(a,Math.min(b,x))
const round = Math.round
const sum = xs => xs.reduce((total,n)=>total+n,0)
const price = i => tiles[i].price
const shopName = i => tiles[i].name
const option = (label,hint,score,extra={},disabled=false) => ({label,hint,score,...extra,disabled})

// Independent streams keep the weather and other players' rolls stable on replay.
function random(g,stream='draw'){
  let x = g.rng[stream] = (g.rng[stream]+0x6D2B79F5)>>>0
  x = Math.imul(x^(x>>>15),x|1)
  x ^= x+Math.imul(x^(x>>>7),x|61)
  return ((x^(x>>>14))>>>0)/4294967296
}
const draw = (g,list,stream) => list[Math.floor(random(g,stream)*list.length)]
function sample(g,list,n,stream){
  const pool=list.slice(), result=[]
  while(pool.length && result.length<n)
    result.push(pool.splice(Math.floor(random(g,stream)*pool.length),1)[0])
  return result
}
function emit(g,type,id,text,detail={}){
  g.log.push({day:g.day,type,id,tile:g.players[id]?.pos??0,text,...detail})
}
function add(g,id,amount,text,type='bonus',detail={}){
  g.players[id].cash+=amount
  emit(g,type,id,text,{amount,...detail})
}

export const loanLimit = (g,id=g.hero) => Math.max(0,MAX_DEBT-g.players[id].debt)
export const cost = (g,i,id=g.hero) => round(price(i)*(id===1 ? .92 : 1))
const build = (i,level) => round(price(i)*(level===1 ? .45 : .65))
const directUpgrade = (i,lv,id) => round(build(i,lv)*(id===4 ? .75 : 1))
export function upgradeCost(g,i,id=g.hero){
  const lv=g.lots[i].level
  return !lv || lv>=MAX_LEVEL ? 0 : directUpgrade(i,lv,id)
}
function valuation(i,lv){
  let total=price(i)
  for(let l=1;l<lv;l++) total+=round(build(i,l)*.85)
  return total
}
export const sellPrice = (g,i) => g.lots[i].level ? round(valuation(i,g.lots[i].level)*.75) : 0
const mine = (g,id) => shops.filter(i=>g.lots[i].owner===id)
const countHere = (g,i,id) => shops.reduce((n,j)=>n+Number(j!==i && g.lots[j].owner===id && tiles[j].area===tiles[i].area),0)
export function breakdown(g,id=g.hero){
  const p=g.players[id], {cash,debt}=p
  const lots=sum(mine(g,id).map(i=>valuation(i,g.lots[i].level)))
  const stocks=sum(p.stocks.map((n,j)=>n*g.prices[j]))
  return {cash,lots,stocks,debt,total:cash+lots+stocks-debt}
}
export const worth = (g,id=g.hero) => breakdown(g,id).total
export function rank(g){
  const scores=g.players.map(p=>worth(g,p.id))
  return g.players.map(p=>p.id).sort((a,b)=>scores[b]-scores[a] || g.players[b].cash-g.players[a].cash || a-b)
}

// Neighbours reinforce each other. An unowned shop shows its projected level 1 return.
function factor(g,i,id){
  const t=tiles[i], n=g.news
  return 100+(t.sector===n.sector?35:0)+(t.area===n.area?30:0)
    +(id>=0 && countHere(g,i,id)>0 ? 30:0)
}
function forecast(g,i,id,level){
  return round((price(i)*.041+1.95*(level-1))*factor(g,i,id)/100)+(id===2?1:0)
}
export function income(g,i,id=g.hero){
  const l=g.lots[i], owner=l.owner<0?id:l.owner
  return price(i) ? forecast(g,i,owner,l.level||1)*(g.players[owner]?.hype?2:1) : 0
}
function fullRent(g,i,owner,level){
  return round(tiles[i].rent*[0,1,1.52,2.2][level]*factor(g,i,owner)/100)
}
export function rent(g,i,id=g.hero){
  const l=g.lots[i]
  return fullRent(g,i,l.owner<0?id:l.owner,l.level||1)
}
function due(g,i,id){
  return g.players[id].shield ? 0 : round(rent(g,i,id)*(id===3 ? .6 : 1))
}
const footfall = (g,i) => 7+income(g,i)
const labels={start:'领 15 万及一张牌',card:'战术牌二选一',bank:'减债或拿周转金',metro:'转乘或收 14 万',market:'折价入股或领现',luck:'摆摊或接大单'}
export function preview(g,i,id=g.hero){
  if(!price(i)) return labels[tiles[i].type]
  const l=g.lots[i]
  if(l.owner===id) return '自家铺 +'+footfall(g,i)+'万'
  if(l.owner>=0) return due(g,i,id)?'付'+nick(l.owner)+' '+due(g,i,id)+'万':'街坊罩免租'
  const v=cost(g,i,id)
  return v>g.players[id].cash+loanLimit(g,id)?'试摆 +8万':'买 '+v+'万 · 租 '+rent(g,i,id)+'万'
}

const weather = ['晴天','骤雨','回南天','夜风','台风外围']
const headlines=[
  ['早茶等位排到街尾','广交会客商落单','花城赏花团出发'],
  ['雨中外卖连环单','骑楼底旺过商场','博物馆预约爆满'],
  ['热粥蒸点卖断货','抽湿机一机难求','室内展馆人气旺'],
  ['夜宵档加开十围','夜市直播加场','珠江夜游船加班'],
  ['街坊提前买餸','仓库补货忙到飞','游客留宿多一晚']
]
function openDay(g){
  const climate = draw(g,[0,0,1,1,2,3,3,4],'weather')
  const sector = draw(g,[0,1,2],'weather')
  const area = draw(g,areas,'weather').id
  const title=headlines[climate][sector]
  const text=sectors[sector]+'租金与营业额 +35%，'+areas[area].name+'再加 30%'
  g.news={title,text,area,sector,weather:weather[climate]}
  g.changes=g.prices.map((v,s)=>{
    if(g.day===1) return 0
    const trend=(s===sector?2:-1)+(21-v)*.15+draw(g,[-3,-2,-1,0,1,2,3],'weather')
    return clamp(v+round(trend),9,42)-v
  })
  g.prices=g.prices.map((v,s)=>v+g.changes[s])
  emit(g,'news',g.hero,g.news.weather+' · '+title+'，'+text,{...g.news})
  for(const p of g.players){
    p.usedCard=false
    p.hype=false
    if(!p.id && g.day%7===0) add(g,p.id,37,'七星高照！七仔收 37 万利是')
    if(g.day>1 && g.day%4===1) give(g,p.id)
    p.routes=isDice(g)?[]:routes(g,p.id)
  }
  g.usedCard=false
  g.moves=g.players[g.hero].routes
  g.phase='plan'
  g.choice=null
  refresh(g)
}
function refresh(g){
  g.moves.forEach(m=>m.hint=preview(g,m.to)+(m.lap?' · 过圈 +'+lapBonus(g.hero)+'万':''))
}
function routes(g,id,replace=false){
  const p=g.players[id], stream='route'+id
  const no=replace?p.routes.map(m=>m.steps):[]
  const groups=[[1,2,3],[4,5,6],random(g,stream)<.35?[-1,-2,-3,-4]:[7,8,9,10]]
  return groups.map(group=>{
    const steps=draw(g,group.filter(x=>!no.includes(x)),stream)
    const to=(p.pos+steps+N)%N
    const lap=p.lap+steps>=N
    return {to,steps,lap,label:(steps<0?'后退 ':'前行 ')+Math.abs(steps)+' 格'}
  })
}
function express(g,id){
  const no=g.players[id].routes.map(m=>m.to)
  const valid=i=>i!==g.players[id].pos && !no.includes(i)
  let best=shops.filter(i=>valid(i)&&g.lots[i].owner===-1)
  if(!best.length) best=shops.filter(i=>valid(i)&&g.lots[i].owner===id)
  const chosen=sample(g,best,2)
  const sights=tiles.filter(t=>valid(t.id)&&!t.price).map(t=>t.id)
  return chosen.concat(sample(g,sights,3-chosen.length)).map(to=>({to,steps:0,jump:true,lap:false,label:'直达'}))
}

function give(g,id,c=draw(g,cardsFor(g)).id){
  const p=g.players[id]
  if(p.cards.length>=HAND) return add(g,id,12,nick(id)+'手牌已满，折现 12 万')
  p.cards.push(c)
  emit(g,'draw',id,nick(id)+'拿到「'+cardsFor(g)[c].name+'」',{card:c})
}
function loan(g,id,n){
  const p=g.players[id]
  p.debt+=n
  add(g,id,n,nick(id)+(n>0?'借入 ':'还款 ')+Math.abs(n)+' 万','loan')
}
function trade(g,id,i,n){
  const p=g.players[id], value=n*g.prices[i]
  p.stocks[i]+=n
  add(g,id,-value,nick(id)+(n>0?'买入':'卖出')+sectors[i]+' '+Math.abs(n)+' 股，合计 '+Math.abs(value)+' 万','stock',{sector:i,n})
}
function sell(g,id,i){
  const v=sellPrice(g,i)
  g.lots[i]={owner:-1,level:0}
  g.players[id].stats.sold++
  add(g,id,v,nick(id)+'卖掉'+shopName(i)+'，套现 '+v+' 万','sell',{tile:i})
}
function raise(g,id,need){
  const p=g.players[id]
  if(p.cash>=need) return
  for(let s=0;s<3 && p.cash<need;s++){
    const n=Math.min(p.stocks[s],Math.ceil((need-p.cash)/g.prices[s]))
    if(n) trade(g,id,s,-n)
  }
  if(p.cash<need && loanLimit(g,id)) loan(g,id,Math.min(need-p.cash,loanLimit(g,id)))
  const assets=mine(g,id).sort((a,b)=>sellPrice(g,a)-sellPrice(g,b))
  while(p.cash<need && assets.length) sell(g,id,assets.shift())
  // An unavoidable bill can exceed credit. Unsecured arrears always count against net worth.
  if(p.cash<need){
    const n=need-p.cash
    p.debt+=n
    add(g,id,n,nick(id)+'挂账 '+n+' 万，仍可继续营业','debt')
  }
}
function acquire(g,id,i,paid,kind='buy'){
  const p=g.players[id]
  if(p.cash<paid) loan(g,id,paid-p.cash)
  p.cash-=paid
  g.lots[i]={owner:id,level:1}
  g.opened[i]=g.day
  p.stats.bought++
  if(kind==='auction') p.stats.auctions++
  if(kind!=='auction') emit(g,kind,id,nick(id)+'花 '+paid+' 万盘下'+shopName(i),{tile:i,amount:paid})
}
function upgrade(g,id,i,paid){
  const p=g.players[id]
  p.cash-=paid
  const level=++g.lots[i].level
  p.stats.upgrades++
  emit(g,'upgrade',id,nick(id)+'把'+shopName(i)+'升到 '+level+' 级'+(paid?'，花 '+paid+' 万':'，免费！'),{tile:i,level,amount:paid})
}
function collect(g,id,i){
  const other=g.lots[i].owner, owner=g.players[other], p=g.players[id]
  const gross=rent(g,i), n=due(g,i,id)
  raise(g,id,n)
  p.shield=false
  p.cash-=n
  owner.cash+=gross
  owner.stats.rentIn+=gross
  p.stats.rentOut+=n
  const line=n?nick(id)+'付租 '+n+' 万':nick(id)+'用街坊罩免租'
  emit(g,'rent',id,line+'，'+nick(other)+'收 '+gross+' 万',{tile:i,amount:n,other,gross})
}

function targets(g,id,c){
  if(c===2) return mine(g,id).filter(i=>g.lots[i].level<MAX_LEVEL)
    .sort((a,b)=>upgradeCost(g,b,id)-upgradeCost(g,a,id)).slice(0,3)
  return shops.filter(i=>{
    const l=g.lots[i]
    return l.level===1 && g.opened[i]<g.day && l.owner!==id && round(price(i)*1.1)<=g.players[id].cash
  }).sort((a,b)=>countHere(g,b,id)-countHere(g,a,id) || price(b)-price(a)).slice(0,3)
}
const forward=(pos,n)=>(pos+n+N)%N
const specialTarget=(g,c)=>isDice(g)&&(c===0||c===8||c===9)
const blockSites=(g,id)=>faces.map(n=>forward(g.players[id].pos,n))
const occupied=(g,tile)=>g.blocks.some(b=>b.tile===tile)

// This is also used by the UI to draw the reachable cells before a roll.
export function diceRoute(g,id,points){
  if(!num(points)||points<1||points>18) return null
  const p=g.players[id], direction=p.reverse?-1:1
  for(let n=1;n<=points;n++){
    const steps=n*direction, to=forward(p.pos,steps)
    const block=g.blocks?.find(b=>b.tile===to&&b.owner!==id)
    if(block||n===points) return {to,steps,lap:p.lap+steps>=N,direction,block}
  }
}
function roll(g,id,ride,control){
  const p=g.players[id], {fee,count,name}=rides[ride]
  const values=control?[control]:Array.from({length:count},()=>draw(g,faces,'route'+id))
  const total=sum(values), m=diceRoute(g,id,total)
  p.cash-=fee
  p.reverse=false
  const label=control?'遥控骰':name+(fee?'花 '+fee+' 万':'')
  emit(g,'roll',id,nick(id)+label+'，掷出 '+values.join(' + ')+' 点'+(m.direction<0?'，调头倒走':''),
    {ride,fee,amount:0-fee,faces:values,total,direction:m.direction,controlled:!!control})
  return m
}
function usable(g,id,c){
  const p=g.players[id]
  if(p.usedCard) return false
  if(c===1) return !p.shield
  if(c===2 || c===7) return targets(g,id,c).length>0
  if(c===4) return mine(g,id).length>0
  if(c===5) return g.players.some(q=>q.id!==id && q.cash>0)
  if(isDice(g)&&c===8) return blockSites(g,id).some(i=>!occupied(g,i))
  if(isDice(g)&&c===9) return g.players.some(q=>q.id!==id&&!q.reverse)
  return num(c) && !!cardsFor(g)[c]
}
export const canCard=(g,i)=>g.phase==='plan' && num(i) && usable(g,g.hero,g.players[g.hero].cards[i])
function useCard(g,id,k,target){
  const p=g.players[id], c=p.cards.splice(k,1)[0]
  p.usedCard=true
  p.stats.cards++
  if(id===g.hero) g.usedCard=true
  const detail={card:c,tile:target??p.pos}
  let suffix=''
  if(c===8) suffix='，在'+shopName(target)+'设桩'
  if(c===9){
    detail.other=target
    detail.tile=g.players[target].pos
    suffix='，'+nick(target)+'下次掷骰要倒走'
  }
  emit(g,'card',id,nick(id)+'打出「'+cardsFor(g)[c].name+'」'+suffix,detail)
  switch(c){
    case 0: if(!isDice(g)) p.routes=routes(g,id,true); break
    case 1: p.shield=true; break
    case 2: upgrade(g,id,target,0); break
    case 3: p.routes=express(g,id); break
    case 4: p.hype=true; break
    case 5: {
      const q=g.players.filter(x=>x!==p).sort((a,b)=>b.cash-a.cash)[0], n=Math.min(22,q.cash)
      q.cash-=n
      add(g,id,n,nick(q.id)+'帮衬'+nick(id)+'，付 '+n+' 万','order',{other:q.id})
      break
    }
    case 6: add(g,id,25,nick(id)+'拆利是，收 25 万'); break
    case 7: {
      const other=g.lots[target].owner, v=round(price(target)*1.1)
      sellDirect(g,other,id,target,v)
      break
    }
    case 8:
      g.blocks=g.blocks.filter(b=>b.owner!==id)
      g.blocks.push({tile:target,owner:id})
      break
    case 9: g.players[target].reverse=true; break
  }
  if(id===g.hero) g.moves=p.routes
}
function sellDirect(g,other,id,i,v){
  g.players[other].stats.sold++
  add(g,other,v,nick(other)+'转让'+shopName(i)+'，收 '+v+' 万','sell',{tile:i,other:id})
  acquire(g,id,i,v)
}

// All decisions store only facts already committed. A reload cannot reroll an offer.
function makeChoice(g,id,kind,tile,title,text,options,detail={}){
  const c={kind,tile,title,text,options,...detail}
  if(id===g.hero){
    g.phase='choice'
    g.choice=c
  } else {
    const pick=best(g,c.options.filter(o=>!o.disabled),o=>o.score)
    apply(g,id,c,pick)
  }
}
function best(g,list,score){
  let v=-Infinity,pick
  for(const x of list){
    const k=score(x)+random(g,'bot')*[33,14,5][g.difficulty]
    if(k>v) {v=k;pick=x}
  }
  return pick
}
function aimOptions(g,id,c){
  if(c===0) return faces.map(points=>{
    const m=diceRoute(g,id,points)
    const hint=(m.block?'遇桩 · ':m.lap?'过圈 · ':'')+preview(g,m.to,id)
    const label=(m.direction<0?'倒走 ':'')+points+' 点 · '+shopName(m.to)
    return option(label,hint,routeScore(g,id,m),{points,tile:m.to})
  })
  if(c===8) return blockSites(g,id).map((tile,i)=>{
    const owner=g.lots[tile].owner, blocked=occupied(g,tile)
    const hint=blocked?'这里已有路桩':owner===id?'自家铺 · 租 '+rent(g,tile)+' 万':
      owner>=0?nick(owner)+'的铺头':price(tile)?'空铺 · 售 '+price(tile)+' 万':labels[tiles[tile].type]
    const score=owner===id?rent(g,tile)+30:owner>=0?-10:price(tile)?0:1
    return option('前 '+(i+1)+' 格 · '+shopName(tile),hint,score,{tile},blocked)
  })
  return g.players.filter(p=>p.id!==id).map(p=>
    option(people[p.id].name,p.reverse?'已有调头令':shopName(p.pos)+' · '+worth(g,p.id)+' 万',worth(g,p.id),
      {other:p.id,tile:p.pos},p.reverse))
}
function chooseCard(g,i){
  const id=g.hero, p=g.players[id], c=p.cards[i]
  const aimed=specialTarget(g,c)
  if(c!==2 && c!==7 && !aimed) return useCard(g,id,i)
  const options=aimed?aimOptions(g,id,c):targets(g,id,c).map(tile=>{
    const owner=g.lots[tile].owner
    const hint=c===2?'升至 '+(g.lots[tile].level+1)+' 级，省 '+upgradeCost(g,tile)+' 万':
      '付给'+nick(owner)+' '+round(price(tile)*1.1)+' 万'
    return option(shopName(tile),hint,1,{tile})
  })
  options.push(option('再谂下','不消耗手牌',0,{cancel:true}))
  const {name,desc}=cardsFor(g)[c]
  emit(g,'target',id,nick(id)+'正在为「'+name+'」'+(aimed?'拣目标':'拣铺'),{card:c})
  makeChoice(g,id,'card',p.pos,name,desc,options,aimed?{hand:i,card:c}:{hand:i})
}
const stories={
  5:[
    ['骑楼底摆摊','老街坊问借门口摆张枱。','租张枱','联手卖钵仔糕'],
    ['西关趁墟','铜器师傅有批旧货到咗。','赚脚力钱','摆档淘老物'],
    ['街坊饮茶','茶楼临时多咗几围熟客。','帮手斟茶','包场做点心']
  ],
  14:[
    ['东山影相','红砖小楼有人排队影相。','带路收工','合办摄影展'],
    ['老友有约','老友搵你帮社区做市集。','出租摊位','开咖啡快闪店'],
    ['巷口音乐会','唱片店今晚请来本地乐队。','派飞收工','联营音乐会']
  ],
  26:[
    ['样衣赶货','客人今晚就要睇到新款。','送布赚脚费','接加急大单'],
    ['布行开仓','布匹现货清仓，识拣就有着数。','帮手搬货','批发一车布'],
    ['师傅有桥','工坊师傅想试试新花样。','接零活','合伙出新衫']
  ]
}
const streetStories={
  5:['落雨大，水浸街','骑楼下排起长龙，你带了六把花伞。','租伞收钱','召集街坊送客'],
  14:['窗前有只猫','花窗上趴了只橘猫，游客争相打卡。','卖张明信片','印一批猫仔衫'],
  26:['隔篱档缺布','街尾舞狮队要赶做一批新狮被。','送布去祠堂','包起全队订单']
}
function buyScore(g,id,i){
  const p=g.players[id], v=cost(g,i,id), horizon=g.days+1-g.day
  const gain=forecast(g,i,id,1)
  const spare=p.cash-v
  return gain*Math.min(horizon,7)*1.2+price(i)-v+countHere(g,i,id)*8
    +(spare>=0?3:-4+spare*.16)+(horizon>=4?6:0)
}
function upScore(g,id,i,v){
  const lv=g.lots[i].level
  const gain=forecast(g,i,id,lv+1)-forecast(g,i,id,lv)
  return round(build(i,lv)*.85)-v+gain*Math.min(g.days-g.day+1,8)+((g.players[id].cash-v)<30?-5:3)
}
function land(g,id,i){
  const p=g.players[id], t=tiles[i], l=g.lots[i]
  const choice=(kind,title,text,options,detail)=>makeChoice(g,id,kind,i,title,text,options,detail)
  const take=(n,label='袋袋平安')=>option(label,'即收 '+n+' 万',n,{gift:n})
  if(t.type==='shop'){
    if(l.owner===-1){
      const v=cost(g,i,id), extra=Math.max(0,v-p.cash), cannot=extra>loanLimit(g,id)
      const first='今日营业额 '+income(g,i,id)+' 万，收租 '+rent(g,i,id)+' 万'
      const note=cannot?'现金与额度不足':extra?'含借款 '+extra+' 万，每晚计息 3%':'买后剩 '+(p.cash-v)+' 万'
      const bonus=countHere(g,i,id)?' · 同区联动 +30%':''
      choice('buy',t.name+'招租',first+bonus,[
        option((extra?'借款买铺 ':'买下 ')+v+' 万',note,buyScore(g,id,i),{buy:v},cannot),
        take(8,'试摆一天')
      ])
    } else if(l.owner===id){
      const n=footfall(g,i)
      add(g,id,n,nick(id)+'回'+t.name+'坐镇，多赚 '+n+' 万')
      if(l.level===MAX_LEVEL) return
      const v=round(upgradeCost(g,i,id)*.75)
      const rentNext=fullRent(g,i,id,l.level+1)
      choice('upgrade',t.name+'扩铺','回店多赚 '+n+' 万，现场升级再打七五折',[
        option('升级 '+v+' 万','租金 '+rent(g,i,id)+' → '+rentNext+' 万'+(v>p.cash?'，现金不足':''),upScore(g,id,i,v),{upgrade:v},v>p.cash),
        option('留点现金','维持 '+l.level+' 级',0,{pass:true})
      ])
    } else collect(g,id,i)
  } else if(t.type==='start'){
    add(g,id,15,nick(id)+'到榕树头收 15 万利是')
    give(g,id)
  } else if(t.type==='luck'){
    const pool=isDice(g)?[...stories[i],streetStories[i]]:stories[i]
    const [title,text,safe,risky]=draw(g,pool), stake=draw(g,[10,15,20]), gross=stake+30
    const odds=stake===10?60:stake===15?65:70
    choice('luck',title,text,[
      take(14,safe),
      option(risky,'投 '+stake+' 万，'+odds+'% 收回 '+gross+' 万，否则亏本金',p.cash>=75?16:8,{stake,gross,odds},p.cash<stake),
      option('换个人情','抽一张战术牌',p.cards.length<2?15:10,{draw:true})
    ])
  } else if(t.type==='card'){
    const offers=sample(g,cardsFor(g),2)
    choice('card',t.name,'街坊撑场，挑一张带走。手牌满五张时折现 12 万。',[
      ...offers.map(c=>option(c.name,c.desc,usable(g,id,c.id)?18:12,{pick:c.id})),
      take(13,'拎利是')
    ])
  } else if(t.type==='bank'){
    const principal=Math.min(50,loanLimit(g,id)), relief=Math.min(22,p.debt)
    const opts=[take(16,'领开户礼')]
    if(relief) opts.unshift(option('减免 '+relief+' 万','直接冲减借款',relief+3,{relief}))
    if(principal) opts.push(option('周转贷 '+principal+' 万','另送 19 万，每晚按总欠款计息 3%',p.cash<55?21:11,{principal}))
    opts.push(option('储备人情','拿一张街坊罩，抵下次租金',p.shield?5:15,{pick:1}))
    choice('bank',t.name,'总欠款 '+p.debt+' 万，今日可任选一项优惠。',opts)
  } else if(t.type==='market'){
    const opts=g.prices.map((v,s)=>{
      const n=2, paid=2*v-16
      return option(sectors[s]+' 2 股 · '+paid+' 万','市值 '+v*n+' 万，现省 16 万',16+(21-v)*.45,{sector:s,n,paid},p.cash<paid||p.stocks[s]+2>MAX_STOCK)
    })
    choice('market','街坊认购日','每个行业最多持有 '+MAX_STOCK+' 股。买入后明早起可卖。',[...opts,take(12,'先收现金')])
  } else if(t.type==='metro'){
    // A transfer always ends on a shop, so one ride cannot spawn an infinite transfer.
    const pool=shops.filter(j=>tiles[j].area!==t.area && g.lots[j].owner===-1)
    const home=mine(g,id).filter(j=>tiles[j].area!==t.area)
    const first=sample(g,pool,1), both=first.concat(sample(g,home.length?home:pool.filter(j=>!first.includes(j)),1))
    const opts=both.map(j=>option('去'+shopName(j),preview(g,j,id),routeScore(g,id,{to:j})-3,{jump:j},p.cash<3))
    if(opts.length) choice('metro','地铁换乘','车费 3 万，直达店门口。换乘不计绕圈。',[...opts,take(14,'留站做生意')])
    else add(g,id,14,nick(id)+'在地铁口开档，收 14 万')
  }
}
function apply(g,id,c,o){
  const p=g.players[id], i=c.tile
  if(c.hand!==undefined){
    if(!o.cancel){
      useCard(g,id,c.hand,o.other??o.tile)
      if(c.card===0) move(g,id,roll(g,id,0,o.points))
    }
    else emit(g,'cancel',id,nick(id)+'收起手牌')
  } else if(c.kind==='auction') finishAuction(g,c,o.bid)
  else if(o.buy) acquire(g,id,i,o.buy)
  else if(o.upgrade) upgrade(g,id,i,o.upgrade)
  else if(o.gift) add(g,id,o.gift,nick(id)+'在'+shopName(i)+o.label+'，收 '+o.gift+' 万')
  else if(o.pass) emit(g,'pass',id,nick(id)+'暂缓扩铺')
  else if(o.stake){
    const win=random(g)*100<o.odds
    const v=(win?o.gross:0)-o.stake
    add(g,id,v,nick(id)+o.label+(win?'，净赚 '+v:'，蚀咗 '+o.stake)+' 万','luck')
  } else if(o.draw) give(g,id)
  else if(num(o.pick)) give(g,id,o.pick)
  else if(o.relief){
    p.debt-=o.relief
    emit(g,'relief',id,nick(id)+'获减免 '+o.relief+' 万借款',{amount:o.relief})
  } else if(o.principal){
    loan(g,id,o.principal)
    add(g,id,19,nick(id)+'拿到周转贷奖励 19 万')
  } else if(o.n){
    p.stocks[o.sector]+=o.n
    add(g,id,-o.paid,nick(id)+'以 '+o.paid+' 万认购'+sectors[o.sector]+' 2 股','stock',{sector:o.sector,n:o.n})
  } else if(num(o.jump)){
    add(g,id,-3,nick(id)+'付 3 万换乘地铁','fare')
    move(g,id,{to:o.jump,steps:0,jump:true})
  }
}
function move(g,id,m){
  const p=g.players[id], from=p.pos
  p.pos=m.to
  p.lap+=m.steps
  const note=isDice(g)&&m.jump?'（直达不触桩，不计里程）':''
  emit(g,'move',id,nick(id)+(m.jump?'直达':'到咗')+shopName(m.to)+note,
    {from,to:m.to,steps:m.steps,jump:!!m.jump,...(m.block?{stoppedBy:m.block.owner}:{})})
  if(m.block){
    g.blocks=g.blocks.filter(b=>b.tile!==m.to)
    emit(g,'blocked',id,nick(id)+'撞上'+nick(m.block.owner)+'的路桩，走了 '+Math.abs(m.steps)+' 格，停在'+shopName(m.to),
      {tile:m.to,other:m.block.owner})
  }
  if(p.lap>=N){
    p.lap-=N
    add(g,id,lapBonus(id),nick(id)+'行完一圈，收 '+lapBonus(id)+' 万','pass')
  }
  land(g,id,m.to)
}

function routeScore(g,id,m){
  const p=g.players[id], t=tiles[m.to], l=g.lots[m.to]
  let v=({card:16,luck:15,market:17,bank:19,metro:18,start:28})[t.type]||0
  if(t.type==='shop'){
    if(l.owner===id) v=footfall(g,t.id)+(l.level<MAX_LEVEL?7:0)
    else if(l.owner===-1) v=cost(g,t.id,id)>p.cash+loanLimit(g,id)?8:Math.max(8,buyScore(g,id,t.id))
    else v=-due(g,t.id,id)*.85
  }
  return v+(m.lap?lapBonus(id):Math.max(-4,m.steps||0)*.72)
}
function diceBotCard(g,id){
  const p=g.players[id]
  const risk=faces.some(n=>{
    const tile=diceRoute(g,id,n).to
    return g.lots[tile].owner>=0 && g.lots[tile].owner!==id && due(g,tile,id)>=24
  })
  // Only public positions, balances and visible shops affect card targeting.
  const priority=risk?[1,3,0,2,5,6,4,7,8,9]:[2,5,6,4,1,7,0,3,8,9]
  for(const c of priority){
    const k=p.cards.indexOf(c)
    if(k<0||!usable(g,id,c)) continue
    if(c===7&&(g.days-g.day<3||p.cash<100)) continue
    if(c===9&&g.day===g.days) continue
    if(specialTarget(g,c)){
      const o=best(g,aimOptions(g,id,c).filter(x=>!x.disabled),x=>x.score)
      useCard(g,id,k,o.other??o.tile)
      return o.points
    }
    useCard(g,id,k,c===2||c===7?targets(g,id,c)[0]:undefined)
    break
  }
}
function chooseRide(g,id,aimlessly){
  const available=rides.map((r,i)=>i).filter(i=>rides[i].fee<=g.players[id].cash)
  if(aimlessly) return draw(g,available,'bot')
  const values=Array.from({length:19},(_,n)=>n?routeScore(g,id,diceRoute(g,id,n)):0)
  return best(g,available,i=>sum(odds[i].map((w,n)=>w*values[n]))-rides[i].fee)
}
function botPlan(g,id){
  const p=g.players[id], smart=g.difficulty, days=g.days-g.day
  const able=c=>p.cards.includes(c) && usable(g,id,c)
  const spend=c=>useCard(g,id,p.cards.indexOf(c),(c===2||c===7)?targets(g,id,c)[0]:undefined)
  let control
  if(isDice(g)){
    if(random(g,'bot')<[.22,.68,.96][smart]) control=diceBotCard(g,id)
  } else if(random(g,'bot')<[.19,.83,1][smart]){
    const risky=p.routes.every(m=>routeScore(g,id,m)<5)
    const priority=risky?[1,3,0,6,2,5,4]:[2,5,6,4,1,7,3,0]
    for(const c of priority){
      if(!able(c) || (c===7 && (days<3 || p.cash<100))) continue
      if((c===0||c===3) && p.routes.some(m=>routeScore(g,id,m)>=23) && days>0) continue
      spend(c)
      break
    }
  }
  for(let s=0;s<3;s++){
    if(p.stocks[s] && (p.cash<60 || p.debt || g.prices[s]>=24)) trade(g,id,s,-p.stocks[s])
  }
  if(p.debt && p.cash>20 && random(g,'bot')<[.38,.75,1][smart]) loan(g,id,-Math.min(p.debt,p.cash-10))
  if(random(g,'bot')<[.16,.78,.99][smart]){
    const upgrades=mine(g,id).filter(i=>upgradeCost(g,i,id)>0 && upgradeCost(g,i,id)<=p.cash-16)
    const roi=i=>upScore(g,id,i,upgradeCost(g,i,id))
    if(upgrades.length){
      const i=best(g,upgrades,roi)
      if(roi(i)>3) upgrade(g,id,i,upgradeCost(g,i,id))
    }
  }
  if(!p.debt && p.cash>95 && days && smart && random(g,'bot')<[0,.35,.8][smart]){
    const s=g.prices.indexOf(Math.min(...g.prices))
    const n=Math.min(MAX_STOCK-p.stocks[s],Math.floor((p.cash-68)/g.prices[s]),smart+1)
    if(g.prices[s]<=18 && n) trade(g,id,s,n)
  }
  const aimlessly=random(g,'bot')<[.38,.14,.035][smart]
  if(isDice(g)&&!p.routes.length) return roll(g,id,control?0:chooseRide(g,id,aimlessly),control)
  return aimlessly?draw(g,p.routes,'bot'):best(g,p.routes,m=>routeScore(g,id,m))
}
function auction(g){
  const empty=shops.filter(i=>g.lots[i].owner===-1)
  const festival=!empty.length
  // Prefer lots that at least two traders can contest. Never invent a bid or subsidise one rival.
  const affordable=empty.filter(j=>g.players.filter(p=>p.cash>=round(price(j)*.68)+14).length>=2)
  const i=draw(g,festival?shops:affordable.length?affordable:empty)
  const sector=tiles[i].sector
  const bonus=g.players.map(p=>festival?Math.min(3,mine(g,p.id).filter(j=>tiles[j].sector===sector).length)*5:0)
  const v=festival?62:price(i)
  const asks=(festival?[.68,.92,1.1]:[.68,.92,1.12]).map(f=>round(v*f))
  const order=sample(g,g.players.map(p=>p.id),g.players.length)
  // Rivals commit before the human is prompted. All draw from the same bid ladder.
  const bids=g.players.map(p=>{
    if(p.id===g.hero) return 0
    const reserve=[10,14,4][g.difficulty]
    const chance=festival?bonus[p.id]:countHere(g,i,p.id)*8
    const demand=festival?0:Math.min(15,(g.days-g.day)*3)
    const willingness=v+chance+demand-([35,25,15][g.difficulty]*random(g,'bot'))+(random(g,'bot')*10)
    return Math.max(0,...asks.filter(b=>b<=Math.min(willingness,p.cash-reserve)))
  })
  const title=shopName(i)+(festival?' · 外摆权':' · 暗标')
  const detail=festival?'摆摊收 38 至 86 万，你的同业铺另加 '+bonus[g.hero]+' 万':
    '估值 '+v+' 万，今日营业额 '+income(g,i)+' 万'
  const options=asks.map((bid,k)=>option(['执漏 ','争一争 ','抢铺 '][k]+bid+' 万',
    bid>g.players[g.hero].cash?'现金不足':'中标后剩 '+(g.players[g.hero].cash-bid)+' 万',
    (k===1?16:8),{bid},bid>g.players[g.hero].cash))
  if(festival) options[2].label='抢档 '+asks[2]+' 万'
  options.push(option('不跟','保留现金',0,{bid:0}))
  makeChoice(g,g.hero,'auction',i,title,detail+'。价高者得，同价抽签。',options,{festival,bonus,bids,order})
}
function finishAuction(g,c,bid){
  const bids=c.bids.slice()
  bids[g.hero]=bid
  const amount=Math.max(...bids), i=c.tile
  if(!amount){
    emit(g,'auction',g.hero,shopName(i)+'无人出价，流拍',{tile:i,amount,bids,winner:-1,festival:c.festival})
    return
  }
  const id=c.order.find(x=>bids[x]===amount)
  const tie=bids.filter(x=>x===amount).length>1
  const runner=bids.slice().sort((a,b)=>b-a)[1]
  const msg=nick(id)+(tie?'同价抽中':'中标')+'，'+amount+' 万拿下'+shopName(i)
  let gross=0
  if(c.festival){
    const p=g.players[id]
    gross=38+Math.floor(random(g)*49)+c.bonus[id]
    p.cash+=gross-amount
    p.stats.auctions++
  } else acquire(g,id,i,amount,'auction')
  emit(g,'auction',id,msg+(c.festival?'外摆权，'+(gross>=amount?'净赚 ':'净亏 ')+Math.abs(gross-amount)+' 万':runner?'，次高 '+runner+' 万':'，无人跟标'),
    {tile:i,amount,bids,winner:id,gross,festival:c.festival})
}
function closeDay(g){
  for(const p of g.players){
    const id=p.id, receipts=sum(mine(g,id).map(i=>income(g,i))), interest=Math.ceil(p.debt*INTEREST/100)
    p.stats.business+=receipts
    p.cash+=receipts
    const paid=Math.min(interest,p.cash)
    p.cash-=paid
    p.debt+=interest-paid
    const charge=interest?'，利息 '+interest+' 万'+(interest>paid?'（未付转欠款）':''):''
    emit(g,'income',id,nick(id)+'收工，营业额 '+receipts+' 万'+charge,
      {amount:receipts-paid,gross:receipts,interest})
  }
  const order=rank(g)
  if(g.day<g.days){
    const last=order[order.length-1], gap=worth(g,order[0])-worth(g,last)
    if(gap>=120){
      add(g,last,14,'街坊撑'+nick(last)+'，送 14 万翻身本钱','help')
      if(g.day%3===0) give(g,last)
    }
  }
  g.history.push({day:g.day,rank:rank(g),worth:g.players.map(p=>worth(g,p.id))})
  if(g.day===g.days){
    g.phase='end'
    g.moves=[]
    g.choice=null
    const winner=rank(g)[0]
    emit(g,'end',winner,nick(winner)+'以 '+worth(g,winner)+' 万净值夺冠！')
  } else {
    g.day++
    openDay(g)
  }
}
function opponents(g){
  // Rotate the first rival each day. All four actions are resolved in one command.
  const rivals=g.players.filter(p=>p.id!==g.hero)
  for(let j=0;j<rivals.length;j++){
    const id=rivals[(g.day-1+j)%rivals.length].id
    move(g,id,botPlan(g,id))
  }
  if(g.day%4===2) auction(g)
  else closeDay(g)
}

export function newGame({hero=0,days=20,difficulty=1,seed=Date.now(),mode}={}){
  if(!num(hero) || !people[hero]) hero=0
  if(![10,20,36].includes(days)) days=20
  if(![0,1,2].includes(difficulty)) difficulty=1
  if(!Number.isFinite(seed)){
    let h=2166136261
    for(const c of String(seed)) h=Math.imul(h^c.charCodeAt(0),16777619)
    seed=h
  }
  seed=seed>>>0
  const rng={}
  ;['weather','draw','bot',...people.map(p=>'route'+p.id)].forEach((key,j)=>{
    rng[key]=(seed^Math.imul(j+1,0x9E3779B9))>>>0
  })
  const g={
    ...(mode==='dice'?{mode,blocks:[]}:{}),
    version:1,hero,days,difficulty,seed,day:1,rng,
    phase:'plan',choice:null,moves:[],log:[],history:[],prices:[18,23,21],
    lots:tiles.map(()=>({owner:-1,level:0})),opened:tiles.map(()=>0),
    players:people.map(({id})=>({
      id,pos:0,cash:id===3?258:228,...(mode==='dice'?{reverse:false}:{}),
      cards:mode==='dice'?[0,...sample({rng},[1,2,3,4,5,6,7,8,9],id===0?2:1)]:
        sample({rng},[0,1,2,3,4,5,6,7],id===0?3:2),
      debt:0,stocks:[0,0,0],lap:0,shield:false,hype:false,usedCard:false,
      stats:{rentIn:0,rentOut:0,bought:0,sold:0,upgrades:0,auctions:0,business:0,cards:0}
    }))
  }
  openDay(g)
  return g
}
export function act(g,a){
  if(!a||g.phase==='end'||(a.day!==undefined&&a.day!==g.day)) return []
  const start=g.log.length, id=g.hero, p=g.players[id], {type,i,n}=a
  if(g.phase==='choice'){
    const c=g.choice, o=num(i) && c.options[i]
    if(type!=='choose' || !o || o.disabled) return []
    g.phase='plan'
    g.choice=null
    apply(g,id,c,o)
    if(c.kind==='auction') closeDay(g)
    else if((c.hand===undefined||c.card===0&&!o.cancel) && !g.choice) opponents(g)
  } else if(g.phase==='plan'){
    if(type==='roll' && isDice(g) && !g.moves.length && num(i) && rides[i] && p.cash>=rides[i].fee){
      move(g,id,roll(g,id,i))
      if(!g.choice) opponents(g)
    } else if(type==='move' && num(i) && g.moves[i]){
      move(g,id,g.moves[i])
      if(!g.choice) opponents(g)
    } else if(type==='card' && canCard(g,i)) chooseCard(g,i)
    else if(type==='loan' && num(n) && n && n<=loanLimit(g,id) && -n<=Math.min(p.cash,p.debt)) loan(g,id,n)
    else if(type==='stock' && num(i) && num(n) && n && g.prices[i] && n*g.prices[i]<=p.cash
      && p.stocks[i]+n>=0 && p.stocks[i]+n<=MAX_STOCK) trade(g,id,i,n)
    else if(type==='sell' && num(i) && g.lots[i]?.owner===id) sell(g,id,i)
    else if(type==='upgrade' && num(i) && g.lots[i]?.owner===id && upgradeCost(g,i)>0 && upgradeCost(g,i)<=p.cash) upgrade(g,id,i,upgradeCost(g,i))
    else return []
  } else return []
  if(g.phase==='plan'){
    g.players[g.hero].routes=g.moves
    refresh(g)
  }
  return g.log.slice(start)
}

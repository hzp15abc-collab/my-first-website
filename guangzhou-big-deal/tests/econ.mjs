import assert from 'node:assert/strict'
import {
  newGame, act, cost, income, rent, upgradeCost, sellPrice, rank, worth, breakdown,
  loanLimit, cards, canCard, MAX_STOCK, MAX_LEVEL
} from '../src/econ.js'
import {tiles} from '../src/data.js'

const copy=x=>JSON.parse(JSON.stringify(x))
const maxIndex=xs=>xs.indexOf(Math.max(...xs))
const validMoney=n=>Number.isSafeInteger(n) && n>=0
const lot=(g,i,id,level=1)=>{g.lots[i]={owner:id,level}}
const byType=(g,id,type)=>g.log.filter(e=>e.type===type && e.id===id)
const firstValid=g=>g.choice.options.findIndex(o=>!o.disabled)
function reject(g,a){
  const before=copy(g)
  assert.deepEqual(act(g,a),[])
  assert.deepEqual(g,before)
}
function same(g,a){
  const reload=copy(g), before=g.log.length
  const out=act(g,a)
  assert.deepEqual(out,act(reload,a))
  assert.deepEqual(g,reload)
  assert.deepEqual(g.log.slice(before),out)
  assert.ok(out.length)
  return out
}
function force(g,to,steps=1){
  g.moves[0]={steps,to,label:'TEST'}
  return same(g,{type:'move',i:0})
}

// Reject bad input without consuming time, currency, random rolls or a card.
{
  const g=newGame({hero:2,days:10,seed:19}), h=g.hero, initial=worth(g,h)
  assert.deepEqual(g,newGame({hero:2,days:10,seed:19}))
  for(const a of [null,{}, {type:'choose',i:0},{type:'move',i:3},{type:'move',i:-1},
    {type:'sell',i:1},{type:'loan',n:121},{type:'loan',n:-1},{type:'stock',i:4,n:1},
    {type:'stock',i:1,n:-1},{type:'stock',i:1,n:1.5},{type:'loan',n:Infinity},
    {type:'stock',i:2,n:MAX_STOCK+1},{type:'card',i:-1}]) reject(g,a)
  for(const a of [{type:'loan',n:120},{type:'stock',i:2,n:MAX_STOCK},
    {type:'stock',i:2,n:-MAX_STOCK},{type:'loan',n:-120}]){
    same(g,a)
    assert.equal(worth(g,h),initial)
  }
  lot(g,1,h)
  const level1=income(g,1), r=rent(g,1)
  lot(g,2,h)
  assert.ok(income(g,1)>level1 && rent(g,1)>r)
  for(let lv=1;lv<MAX_LEVEL;lv++){
    const cash=g.players[h].cash, bill=upgradeCost(g,1)
    same(g,{type:'upgrade',i:1})
    assert.equal(g.players[h].cash,cash-bill)
  }
  reject(g,{type:'upgrade',i:1})
  const sale=sellPrice(g,1), cash=g.players[h].cash
  same(g,{type:'sell',i:1})
  assert.equal(g.players[h].cash,cash+sale)
  reject(g,{type:'sell',i:1})
}

// Exercise all eight cards, cancellation, target selection and save before target selection.
for(const {id} of cards){
  const g=newGame({hero:4,days:10,seed:178+id}),p=g.players[4],old=g.moves.map(m=>m.to)
  p.cards=[id,6]
  lot(g,4,4)
  lot(g,1,1)
  if(id===7){
    g.opened[1]=g.day
    assert.equal(canCard(g,0),false)
    g.opened[1]=0
  }
  assert.equal(canCard(g,0),true)
  const before=income(g,4)
  same(g,{type:'card',i:0})
  if(g.choice){
    reject(g,{type:'move',i:1})
    same(g,{type:'choose',i:g.choice.options.length-1})
    assert.equal(p.cards[0],id)
    assert.equal(g.usedCard,false)
    same(g,{type:'card',i:0})
    same(g,{type:'choose',i:0})
  }
  assert.ok(g.usedCard && p.usedCard && p.cards.length===1)
  reject(g,{type:'card',i:0})
  if(id===0||id===3) assert.ok(g.moves.every(m=>!old.includes(m.to)))
  if(id===1) assert.ok(p.shield)
  if(id===2) assert.equal(g.lots[4].level,2)
  if(id===4) assert.equal(income(g,4),2*before)
  if(id===5) assert.equal(g.players[3].cash,258-22)
  if(id===6) assert.equal(p.cash,253)
  if(id===7) assert.equal(g.lots[1].owner,4)
}

// Over-limit rent must be paid once even when out of assets. Debt counts in the score.
{
  const g=newGame({seed:100}),p=g.players[0]
  lot(g,18,3,3)
  p.cash=0
  p.debt=120
  p.stocks[1]=1
  lot(g,1,0)
  const gross=rent(g,18)
  const log=force(g,18)
  assert.equal(log.filter(e=>e.type==='rent'&&e.id===0).length,1)
  assert.ok(byType(g,0,'stock').length && byType(g,0,'sell').length)
  assert.equal(p.stats.rentOut,gross)
  assert.ok(p.debt>120 && p.cash>=0 && loanLimit(g)===0)
  assert.ok(byType(g,0,'debt').length===1)
  assert.equal(g.phase,'plan')
}
{
  const g=newGame({hero:3,seed:711})
  lot(g,1,2)
  const r=rent(g,1)
  const e=force(g,1).find(e=>e.type==='rent'&&e.id===3)
  assert.equal(e.amount,Math.round(r*.6))
  assert.equal(e.gross,r)
}
{
  const g=newGame({hero:1,seed:200}),p=g.players[1]
  assert.equal(cost(g,18),Math.round(128*.92))
  p.lap=35
  const out=force(g,4,1)
  assert.ok(out.some(e=>e.type==='pass'&&e.amount===38))
  assert.equal(p.lap,0)
  reject(g,{type:'stock',i:1,n:1})
  assert.equal(g.choice.kind,'buy')
}
{
  const g=newGame({hero:2,seed:511}),p=g.players[g.hero]
  p.debt=120
  p.cash=0
  force(g,18)
  assert.ok(g.choice.options[0].disabled)
  reject(g,{type:'choose',i:0})
  same(g,{type:'choose',i:1})
  assert.equal(g.phase,'plan')
}
{
  const g=newGame({hero:0,seed:828})
  force(g,9)
  assert.equal(g.choice.kind,'metro')
  same(g,{type:'choose',i:0})
  assert.equal(g.choice.kind,'buy')
  const log=same(g,{type:'choose',i:0})
  assert.equal(log.filter(e=>e.type==='move' && e.id!==g.hero && !e.jump).length<=4,true)
  assert.equal(g.day,2)
  assert.equal(g.history.length,1)
}

// Branch one pending auction four ways. Neither the rivals' bids nor tomorrow's
// news can depend on which of the four buttons was pressed.
{
  const g=newGame({hero:0,days:10,seed:0})
  while(g.choice?.kind!=='auction'){
    assert.ok(g.day<=2)
    const a=g.choice?{type:'choose',i:g.choice.options.length-1}:{type:'move',i:0}
    same(g,a)
  }
  assert.equal(g.day,2)
  const locked=g.choice.bids.slice(1), branches=[]
  assert.ok(locked.filter(Boolean).length>=2)
  for(const [i,o] of g.choice.options.entries()){
    assert.ok(!o.disabled)
    const trial=copy(g)
    const e=same(trial,{type:'choose',i}).find(e=>e.type==='auction')
    assert.deepEqual(e.bids.slice(1),locked)
    assert.equal(e.bids[0],o.bid)
    assert.equal(e.amount,Math.max(...locked,o.bid))
    assert.equal(trial.lots[e.tile].owner,e.winner)
    assert.equal(trial.day,3)
    branches.push(trial)
  }
  assert.equal(branches[2].lots[g.choice.tile].owner,g.hero)
  assert.notEqual(branches[3].lots[g.choice.tile].owner,g.hero)
  for(const b of branches.slice(1)){
    assert.deepEqual(b.news,branches[0].news)
    assert.deepEqual(b.prices,branches[0].prices)
    assert.deepEqual(b.moves.map(m=>m.to),branches[0].moves.map(m=>m.to))
  }
}

// A backstep through the start line cannot create an extra lap payment.
{
  const g=newGame({seed:905,hero:1})
  g.players[1].lap=0
  force(g,34,-2)
  while(g.choice) same(g,{type:'choose',i:firstValid(g)})
  const events=force(g,0,2)
  assert.ok(!events.some(e=>e.id===1 && e.type==='pass' && e.amount>0))
}

// A second, independent ledger reconstructs every cash balance from the public record.
// It does not use the engine's internal update functions.
function verifyLedger(g){
  const cash=[228,228,228,258,228], debt=[0,0,0,0,0]
  const stocks=g.players.map(()=>[0,0,0]), turns=g.players.map(()=>Array(g.days+1).fill(0))
  const lots=tiles.map(()=>({owner:-1,level:0}))
  for(const e of g.log){
    const {type,id,amount=0,tile,day}=e
    assert.ok(e.text && Number.isSafeInteger(amount))
    switch(type){
      case 'auction': {
        assert.equal(amount,Math.max(...e.bids))
        if(e.winner<0) { assert.equal(amount,0); break }
        assert.equal(e.bids[id],amount)
        cash[id]+=e.gross-amount
        if(!e.festival){
          assert.equal(lots[tile].owner,-1)
          lots[tile]={owner:id,level:1}
        }
        break
      }
      case 'buy':
        assert.equal(lots[tile].owner,-1)
        cash[id]-=amount
        lots[tile]={owner:id,level:1}
        break
      case 'upgrade':
        assert.equal(lots[tile].owner,id)
        assert.ok(++lots[tile].level<=MAX_LEVEL)
        cash[id]-=amount
        break
      case 'sell':
        assert.equal(lots[tile].owner,id)
        lots[tile]={owner:-1,level:0}
        cash[id]+=amount
        break
      case 'rent':
        assert.equal(lots[tile].owner,e.other)
        cash[id]-=amount
        cash[e.other]+=e.gross
        break
      case 'order':
        cash[id]+=amount
        cash[e.other]-=amount
        break
      case 'loan': case 'debt':
        cash[id]+=amount
        debt[id]+=amount
        break
      case 'relief':
        debt[id]-=amount
        break
      case 'income':
        cash[id]+=amount
        debt[id]+=e.interest-(e.gross-amount)
        turns[id][day]++
        break
      case 'stock':
        stocks[id][e.sector]+=e.n
        assert.ok(stocks[id][e.sector]>=0 && stocks[id][e.sector]<=MAX_STOCK)
        cash[id]+=amount
        break
      case 'bonus': case 'luck': case 'pass': case 'help': case 'fare':
        cash[id]+=amount
        break
      default:
        assert.equal(amount,0,'Unrecorded transaction '+type)
    }
    assert.ok(validMoney(cash[id]) && validMoney(debt[id]))
  }
  assert.deepEqual(cash,g.players.map(p=>p.cash))
  assert.deepEqual(debt,g.players.map(p=>p.debt))
  assert.deepEqual(stocks,g.players.map(p=>p.stocks))
  assert.deepEqual(lots,g.lots)
  assert.ok(turns.every(row=>row.slice(1).every(n=>n===1)))
  for(const p of g.players){
    const b=breakdown(g,p.id)
    assert.equal(b.total,b.cash+b.lots+b.stocks-b.debt)
    assert.ok(p.cards.length<=5)
  }
  assert.equal(g.history.length,g.days)
  assert.deepEqual(g.history.at(-1).rank,rank(g))
  assert.deepEqual(g.history.at(-1).worth,g.players.map(p=>worth(g,p.id)))
}

// Policy uses only current tile outcomes. It cannot access random state or sealed bids.
function decision(g,mode){
  const h=g.hero, p=g.players[h], left=g.days-g.day
  if(g.choice){
    const c=g.choice
    if(mode==='blind') return {type:'choose',i:firstValid(g)}
    const value=o=>{
      if(o.disabled) return -999
      if(o.bid!==undefined) return o.bid===0?0:o.bid===c.options[1].bid?2:1
      if(o.buy) return left>=2?20:0
      if(o.upgrade) return 10
      if(o.pick!==undefined||o.draw) return 14
      if(o.jump!==undefined) return left>3?15:0
      if(o.gift) return o.gift
      if(o.principal) return p.cash<40?19:1
      if(o.relief) return o.relief
      if(o.n) return 16
      if(o.stake) return o.gross*o.odds/100-o.stake
      return 0
    }
    return {type:'choose',i:maxIndex(c.options.map(value))}
  }
  if(mode==='blind') return {type:'move',i:0}
  if(mode==='active'){
    for(const card of [2,5,6,4,1,7]){
      const i=p.cards.indexOf(card)
      if(canCard(g,i)&&(card!==7||left>=4)) return {type:'card',i}
    }
    if(p.debt && p.cash>0) return {type:'loan',n:-Math.min(p.debt,p.cash)}
    if(left>=3) for(const t of tiles){
      if(g.lots[t.id].owner!==h) continue
      const v=upgradeCost(g,t.id)
      if(v && v<=p.cash-33) return {type:'upgrade',i:t.id}
    }
    for(let i=0;i<3;i++){
      if(g.prices[i]>=22 && p.stocks[i]) return {type:'stock',i,n:-p.stocks[i]}
      if(g.prices[i]<17 && left>0 && p.cash>=110 && p.stocks[i]<MAX_STOCK)
        return {type:'stock',i,n:1}
    }
  }
  const values=g.moves.map(m=>{
    const i=m.to, t=tiles[i], l=g.lots[i]
    const pass=m.lap?(h===1?38:26):m.steps*.7
    if(l.owner===h) return pass+income(g,i)+(l.level<3?14:7)
    if(l.owner>=0) return pass-(p.shield?0:rent(g,i))
    if(!t.price) return pass+({luck:15,card:17,metro:17,start:30,market:16,bank:18}[t.type])
    return pass+(cost(g,i)>p.cash+loanLimit(g)?8:income(g,i)*Math.min(7,left+1)*1.5+(left<2?0:5))
  })
  if(mode==='active' && Math.max(...values)<8){
    for(const card of [3,0]){
      const i=p.cards.indexOf(card)
      if(canCard(g,i)) return {type:'card',i}
    }
  }
  return {type:'move',i:maxIndex(values)}
}

const seeds=Number(process.env.ECON_SEEDS)||16
let complete=0, checks=0, auctions=0, contested=0, dry=0
const checked=new Set(), seenCards=new Set(), modes=['active','casual','blind']
for(const days of [10,20,36]) for(const difficulty of [0,1,2]){
  const results=[]
  for(const mode of modes){
    const wins=[0,0,0,0,0], scores=[0,0,0,0,0], count=mode==='active'?seeds:Math.max(2,Math.ceil(seeds/3))
    for(let j=1;j<=count;j++) for(let hero=0;hero<5;hero++){
      const g=newGame({hero,days,difficulty,seed:j*83447})
      let n=0
      while(g.phase!=='end'){
        assert.ok(++n<days*25,'stalled '+JSON.stringify({days,difficulty,hero,j}))
        if(g.phase==='plan'){
          assert.equal(g.moves.length,3)
          assert.equal(new Set(g.moves.map(m=>m.to)).size,3)
          assert.ok(g.moves.every(m=>m.hint && tiles[m.to]))
        } else {
          assert.equal(g.phase,'choice')
          assert.ok(firstValid(g)>=0)
        }
        const key=g.choice?.kind+(g.choice?.festival?'_festival':'')
        const a=decision(g,mode), audit=!checked.has(key) || (j===1 && hero===0 && days===10 && difficulty===1 && mode==='active')
        checked.add(key)
        const frozen=g.choice?.kind==='auction'?g.choice.bids.slice():null
        const events=audit?same(g,a):act(g,a)
        assert.ok(events.length>0)
        checks++
        for(const e of events){
          if(e.type==='card') seenCards.add(e.card)
          if(e.type==='auction'){
            auctions++
            if(!e.amount) dry++
            if(e.bids.filter(x=>x).length>=2) contested++
            assert.ok(e.bids.every((b,id)=>id===hero||b===frozen[id]))
          }
        }
      }
      verifyLedger(g)
      if(j===1 && hero===0) reject(g,{type:'move',i:0})
      complete++
      if(rank(g)[0]===hero) wins[hero]++
      scores[hero]+=worth(g,hero)
    }
    const total=wins.reduce((a,b)=>a+b,0)
    results.push(mode+' '+(total*20/count).toFixed(1)+'%'+(mode==='active'?' ('+scores.map(n=>Math.round(n/count)).join('/')+')':''))
  }
  console.log(days+'d level '+difficulty+' | '+results.join(' | '))
}
for(const k of ['buy','upgrade','luck','bank','card','metro','market','auction','auction_festival']) assert.ok(checked.has(k),k)
assert.equal(seenCards.size,8)
console.log(JSON.stringify({complete,checks,auctions,contested,dry,seedCount:seeds}))

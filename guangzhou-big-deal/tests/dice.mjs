import assert from 'node:assert/strict'
import {
  newGame,act,rides,cards,cardsFor,diceRoute,canCard,upgradeCost,rank,worth
} from '../src/econ.js'
import {tiles} from '../src/data.js'

const copy=x=>JSON.parse(JSON.stringify(x))
const game=(seed=42,hero=0,days=10,difficulty=0)=>newGame({mode:'dice',seed,hero,days,difficulty})
const player=g=>g.players[g.hero]
const choose=i=>({type:'choose',i})
const card=i=>({type:'card',i})
const roll=(i,day)=>({type:'roll',i,day})
const forward=(i,n)=>(i+n+tiles.length)%tiles.length
const same=(g,a)=>{
  const other=copy(g), at=g.log.length, out=act(g,a)
  assert.ok(out.length,'action failed: '+JSON.stringify(a))
  assert.deepEqual(out,act(other,a))
  assert.deepEqual(g,other)
  assert.deepEqual(g.log.slice(at),out)
  return out
}
function reject(g,a){
  const old=copy(g)
  assert.deepEqual(act(g,a),[])
  assert.deepEqual(g,old)
}
function drawHand(g,...ids){player(g).cards=ids}
const first=g=>g.choice.options.findIndex(o=>!o.disabled)

{
  const g=newGame({seed:7})
  assert.deepEqual(cardsFor(g),cards)
  assert.equal(cards.length,8)
  assert.equal(g.moves.length,3)
  reject(g,roll(0))
}
{
  const g=game()
  assert.deepEqual(g,game())
  assert.equal(g.version,1)
  assert.equal(g.mode,'dice')
  assert.equal(cardsFor(g).length,10)
  assert.equal(g.moves.length,0)
  assert.equal(g.blocks.length,0)
  for(const p of g.players){
    assert.equal(p.cards[0],0)
    assert.equal(p.routes.length,0)
  }
  for(const i of [-1,1.5,NaN,3,undefined,'0']) reject(g,roll(i))
  reject(g,roll(0,2))
  reject(g,{type:'move',i:0})
  player(g).cash=2
  reject(g,roll(1))
  reject(g,roll(2))
  assert.equal(same(g,roll(0))[0].fee,0)
}
for(const [i,r] of rides.entries()){
  const g=game(401), p=player(g), cash=p.cash
  const [e,m]=same(g,roll(i,g.day))
  assert.equal(e.type,'roll')
  assert.equal(e.faces.length,r.count)
  assert.equal(e.fee,r.fee)
  assert.equal(e.controlled,false)
  assert.equal(m.type,'move')
  assert.equal(m.steps,e.faces.reduce((a,b)=>a+b))
  assert.equal(p.pos,m.steps)
  assert.equal(p.cash,cash-r.fee)
  reject(g,roll(i,1))
}

// A target sheet is a real save point. Cancelling never costs a card, a roll or today's slot.
for(const id of [0,2,7,8,9]){
  const g=game(305), p=player(g)
  g.lots[1]={owner:0,level:1}
  g.lots[2]={owner:2,level:1}
  drawHand(g,id,6)
  const before=copy(g)
  same(g,card(0))
  assert.equal(g.choice.kind,'card')
  assert.equal(g.choice.hand,0)
  assert.equal(g.choice.options.at(-1).cancel,true)
  reject(g,roll(0))
  reject(g,card(0))
  reject(g,choose(g.choice.options.length))
  same(g,choose(g.choice.options.length-1))
  assert.deepEqual(g.players,before.players)
  assert.deepEqual(g.rng,before.rng)
  assert.equal(g.usedCard,false)
  assert.ok(canCard(g,1))
  same(g,card(1))
  assert.equal(p.cash,before.players[g.hero].cash+25)
  reject(g,card(0))
}

// Own cones are harmless. An opponent's first cone stops even a controlled throw.
// Check gross vs effective distance and the 36-step bonus across a corner.
{
  const g=game(107,1),p=player(g)
  p.pos=34
  p.lap=33
  g.blocks=[{tile:35,owner:1},{tile:1,owner:0},{tile:3,owner:2}]
  const frozen=copy(g),route=diceRoute(g,g.hero,6)
  assert.deepEqual(g,frozen)
  assert.equal(route.to,1)
  assert.equal(route.steps,3)
  assert.equal(route.block.owner,0)
  assert.equal(route.lap,true)
  same(g,card(0))
  assert.equal(g.choice.options[5].tile,1)
  const out=same(g,choose(5))
  assert.deepEqual(out.map(e=>e.type),['card','roll','move','blocked','pass'])
  assert.equal(out[1].controlled,true)
  assert.deepEqual(out[1].faces,[6])
  assert.equal(out[2].steps,3)
  assert.equal(out[2].stoppedBy,0)
  assert.equal(out[3].other,0)
  assert.equal(out[4].amount,38)
  assert.deepEqual(g.blocks,[frozen.blocks[0],frozen.blocks[2]])
  assert.equal(p.pos,1)
  assert.equal(p.lap,0)
  assert.equal(g.choice.kind,'buy')
  assert.equal(p.usedCard,true)
  assert.deepEqual(g.rng,frozen.rng)
  reject(g,roll(0))
  same(g,choose(0))
  assert.equal(g.day,2)
  reject(g,roll(0,1))
}

// Forced rent on a blocked cell resolves once and still starts the other four turns.
{
  const g=game(108)
  g.lots[2]={owner:2,level:1}
  g.blocks=[{tile:2,owner:2}]
  same(g,card(0))
  const out=same(g,choose(4))
  assert.equal(out.filter(e=>e.type==='rent'&&e.id===g.hero).length,1)
  assert.equal(out.filter(e=>e.type==='move'&&!e.jump).length+
    out.filter(e=>e.type==='card'&&e.card===3).length,5)
  assert.equal(g.day,2)
  assert.equal(g.history.length,1)
}
{
  const g=game(700),p=player(g)
  g.blocks=[{tile:1,owner:3},{tile:15,owner:g.hero}]
  drawHand(g,8,6)
  same(g,card(0))
  reject(g,choose(0))
  same(g,choose(2))
  assert.deepEqual(g.blocks,[{tile:1,owner:3},{tile:3,owner:g.hero}])
  assert.equal(p.usedCard,true)
  assert.equal(g.phase,'plan')
  reject(g,card(0))
  const [e,m]=same(g,roll(2))
  assert.equal(e.faces.length,3)
  assert.equal(m.to,1)
  assert.equal(m.stoppedBy,3)
}
{
  const g=game(115),p=player(g)
  drawHand(g,9)
  g.players[1].reverse=true
  same(g,card(0))
  assert.equal(g.choice.options[0].other,1)
  reject(g,choose(0))
  const [e]=same(g,choose(1))
  assert.equal(e.other,2)
  assert.equal(g.players[2].reverse,true)
  assert.equal(p.reverse,false)
  assert.equal(g.phase,'plan')
}
{
  const g=game(712),p=player(g)
  p.reverse=true
  g.blocks=[{tile:33,owner:4}]
  same(g,card(0))
  const [,e,m]=same(g,choose(5))
  assert.equal(e.direction,-1)
  assert.equal(m.steps,-3)
  assert.equal(m.to,33)
  assert.equal(p.lap,-3)
  assert.equal(p.reverse,false)
  assert.equal(g.choice.kind,'buy')
}
{
  const g=game(816),p=player(g)
  p.reverse=true
  drawHand(g,3)
  same(g,card(0))
  assert.equal(g.moves.length,3)
  reject(g,roll(0))
  const to=g.moves[0].to
  g.blocks=[{tile:to,owner:4}]
  const [m]=same(g,{type:'move',i:0})
  assert.equal(m.jump,true)
  assert.equal(m.to,to)
  assert.equal(m.steps,0)
  assert.equal(p.reverse,true)
  assert.equal(g.blocks.length,1)
  assert.equal(p.lap,0)
}

// A bot's choice and a card lottery cannot move the human's random stream.
// Statistical smoke test. Do not use sampled frequencies for gameplay.
const buckets=rides.map(r=>Array(6).fill(0))
for(let seed=1;seed<=2400;seed++){
  for(const [i,r] of rides.entries()){
    const g=game(seed*11987,seed%5,10,seed%3)
    const a=copy(g)
    drawHand(a,1)
    act(a,card(0))
    const [e]=act(g,roll(i))
    assert.deepEqual(e.faces,act(a,roll(i))[0].faces)
    for(const face of e.faces) buckets[i][face-1]++
  }
}
for(const [i,counts] of buckets.entries()){
  const expected=400*rides[i].count
  assert.ok(counts.every(n=>Math.abs(n-expected)<expected*.2))
}
console.log('Face counts, by ride',buckets)

const summary={games:0,commands:0,rolls:0,controlled:0,blocks:0,reverse:0,auctions:0}
const seen=new Set()
function audit(g){
  const cash=[228,228,228,258,228], positions=[0,0,0,0,0], mileage=[0,0,0,0,0]
  const turns=g.players.map(()=>Array(g.days+1).fill(0))
  const pending=new Map(), reverse=new Set(), blocks=new Map()
  for(const e of g.log){
    const {type,id,amount=0,tile,day}=e
    switch(type){
      case 'card':
        seen.add(e.card)
        if(e.card===9){assert.ok(!reverse.has(e.other));reverse.add(e.other)}
        if(e.card===8){
          assert.ok(!blocks.has(tile))
          for(const [t,owner] of blocks) if(owner===id)blocks.delete(t)
          blocks.set(tile,id)
        }
        if(e.card===3) turns[id][day]++
        break
      case 'roll': {
        summary.rolls++
        if(e.controlled)summary.controlled++
        if(e.direction<0)summary.reverse++
        assert.equal(e.direction,reverse.has(id)?-1:1)
        reverse.delete(id)
        assert.equal(e.faces.length,rides[e.ride].count)
        assert.ok(e.faces.every(f=>Number.isInteger(f)&&f>=1&&f<=6))
        assert.equal(e.faces.reduce((a,b)=>a+b),e.total)
        assert.equal(e.fee,rides[e.ride].fee)
        assert.equal(amount,0-e.fee)
        assert.ok(!pending.has(id))
        pending.set(id,e)
        cash[id]-=e.fee
        turns[id][day]++
        break
      }
      case 'move': {
        assert.equal(e.from,positions[id])
        assert.equal(e.to,tile)
        if(e.jump)assert.equal(e.steps,0)
        else{
          const r=pending.get(id)
          assert.ok(r&&r.day===day)
          pending.delete(id)
          let target=e.from,n=0
          while(n<r.total){
            target=forward(target,r.direction)
            n++
            if(blocks.has(target)&&blocks.get(target)!==id){
              assert.equal(e.stoppedBy,blocks.get(target))
              blocks.delete(target)
              break
            }
          }
          assert.equal(e.to,target)
          assert.equal(e.steps,n*r.direction)
          mileage[id]+=e.steps
        }
        positions[id]=tile
        break
      }
      case 'blocked':summary.blocks++;break
      case 'auction':
        summary.auctions++
        if(e.winner>=0)cash[id]+=e.gross-amount
        break
      case 'buy':case 'upgrade':cash[id]-=amount;break
      case 'rent':cash[id]-=amount;cash[e.other]+=e.gross;break
      case 'order':cash[id]+=amount;cash[e.other]-=amount;break
      case 'pass':
        if(amount){
          assert.ok(mileage[id]>=36)
          mileage[id]-=36
          cash[id]+=amount
        }
        break
      case 'sell':case 'loan':case 'debt':case 'income':case 'stock':
      case 'bonus':case 'luck':case 'help':case 'fare':cash[id]+=amount;break
      case 'relief':break
      default:assert.equal(amount,0)
    }
    assert.ok(Number.isSafeInteger(cash[id])&&cash[id]>=0)
  }
  assert.equal(pending.size,0)
  assert.equal(blocks.size,g.blocks.length)
  for(const b of g.blocks)assert.equal(blocks.get(b.tile),b.owner)
  for(const p of g.players){
    assert.equal(p.reverse,reverse.has(p.id))
    assert.equal(p.cash,cash[p.id])
    assert.equal(p.pos,positions[p.id])
    assert.equal(p.lap,mileage[p.id])
    assert.ok(turns[p.id].slice(1).every(n=>n===1))
    assert.ok(p.cards.length<=5&&p.cards.every(c=>cardsFor(g)[c]))
  }
  assert.deepEqual(g.history.at(-1).rank,rank(g))
  assert.deepEqual(g.history.at(-1).worth,g.players.map(p=>worth(g,p.id)))
  assert.equal(g.history.length,g.days)
}
// Use only the public board, menu options and account balances. No peeking at RNG or sealed bids.
function decide(g,style){
  const p=player(g)
  if(g.choice){
    const c=g.choice
    if(style==='simple')return choose(first(g))
    const score=o=>{
      if(o.disabled||o.cancel)return -Infinity
      if(o.bid!==undefined)return o.bid===c.options[1].bid?10:0
      if(o.points)return g.lots[o.tile].owner===-1?(tiles[o.tile].price||30):-10
      if(o.other!==undefined)return worth(g,o.other)
      if(o.tile!==undefined)return g.lots[o.tile].owner===g.hero?100:tiles[o.tile].price
      if(o.buy)return g.days-g.day>=2?20:0
      if(o.upgrade)return 12
      if(o.draw||o.pick!==undefined)return 14
      if(o.jump!==undefined)return 19
      if(o.principal)return p.cash<20?19:0
      if(o.relief)return o.relief
      if(o.n)return 16
      return o.gift||0
    }
    const values=c.options.map(score)
    return choose(values.indexOf(Math.max(...values)))
  }
  if(g.moves.length)return {type:'move',i:0}
  if(style==='simple')return roll(0,g.day)
  for(const c of [2,5,6,4,1,7,0,3,8,9]){
    const k=p.cards.indexOf(c)
    if(canCard(g,k))return card(k)
  }
  if(p.debt&&p.cash)return {type:'loan',n:-Math.min(p.cash,p.debt)}
  if(g.days-g.day>=3)for(const t of tiles){
    if(g.lots[t.id].owner!==g.hero)continue
    const v=upgradeCost(g,t.id)
    if(v&&v<=p.cash-30)return {type:'upgrade',i:t.id}
  }
  const ride=(g.day+g.hero)%3
  return roll(p.cash>30?ride:0,g.day)
}
const seeds=Number(process.env.DICE_SEEDS)||8
const audited=new Set()
for(const days of [10,20,36])for(const difficulty of [0,1,2]){
  const wins={simple:0,active:0}
  for(const style of Object.keys(wins))for(let seed=1;seed<=seeds;seed++)for(let hero=0;hero<5;hero++){
    const g=game(seed*7351,hero,days,difficulty)
    let n=0
    while(g.phase!=='end'){
      assert.ok(++n<days*18)
      const key=g.choice?.kind+'|'+g.choice?.card
      const a=decide(g,style)
      const out=audited.has(key)?act(g,a):same(g,a)
      assert.ok(out.length)
      audited.add(key)
      summary.commands++
    }
    audit(g)
    if(seed===1&&hero===0)reject(g,roll(0))
    if(rank(g)[0]===hero)wins[style]++
    summary.games++
  }
  console.log(days,difficulty,wins,'out of',5*seeds)
}
assert.equal(seen.size,cardsFor(game()).length)
assert.ok(summary.blocks&&summary.reverse&&summary.controlled&&summary.auctions)
console.log(summary)

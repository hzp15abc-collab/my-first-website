// GZ3=1 node tests/city-rules.mjs
import assert from 'node:assert/strict'
import {bigCity,tiles} from '../src/data.js'
import {newGame,act,canCard,cardsFor,diceRoute,forkInfo,repairCost,rent,worth,income,upgradeCost,visibleLevel} from '../src/econ.js'
import {advance} from '../src/econCity.js'

assert.equal(bigCity,true,'Run with GZ3=1')
const make=(seed=19,hero=0)=>newGame({seed,hero})
const choose=i=>({type:'choose',i}), card=i=>({type:'card',i}), copy=g=>JSON.parse(JSON.stringify(g))
function check(g,a){
  const other=copy(g),events=act(g,a)
  assert.ok(events.length,JSON.stringify(a))
  assert.deepEqual(events,act(other,a))
  assert.deepEqual(g,other)
  return events
}
function reject(g,a){
  const old=copy(g)
  assert.deepEqual(act(g,a),[])
  assert.deepEqual(g,old)
}
function toNextDay(g){
  const day=g.day, out=[]
  for(let i=0;i<12&&g.day===day&&g.phase!=='end';i++){
    const c=g.choice
    const op=c?choose(c.kind==='auction'?3:c.kind==='defend'?c.options.length-1:c.options.findIndex(o=>!o.disabled)):{type:'roll',i:0}
    out.push(...check(g,op))
  }
  assert.ok(g.phase==='end'||g.day===day+1)
  return out
}

{
  const g=make()
  assert.equal(g.days,48)
  assert.equal(g.version,3)
  assert.equal(g.mode,'dice')
  assert.equal(cardsFor(g).length,12)
  assert.equal(tiles.length,96)
  assert.equal(tiles[6].name,'恩宁茶楼')
  assert.equal(g.upcoming.name,'醒狮巡街')
  assert.equal(g.festival,null)
  reject(g,{type:'branch',i:3})
  reject(g,{type:'repair',i:1})
  reject(g,{type:'roll',i:1,day:2})
}

// Every single edge, all possible totals, both route choices, both directions,
// with and without an immediate blocker. Use a separate adjacency function.
let checks=0
for(const side of [false,true])for(const reverse of [false,true])for(let pos=0;pos<96;pos++){
  const g=make(), p=g.players[0]
  Object.assign(p,{pos,branch:side,reverse})
  const path=[]
  let at=pos
  for(let points=1;points<=18;points++){
    if(reverse){
      const k=[72,80,88].indexOf(at)
      at=k>=0?[10,34,58][k]:at===0?71:at-1
    }else{
      const k=[79,87,95].indexOf(at), j=[10,34,58].indexOf(at)
      at=k>=0?[15,39,63][k]:side&&j>=0?[72,80,88][j]:at===71?0:at+1
    }
    path.push(at)
    const route=diceRoute(g,0,points)
    assert.deepEqual(route.path,path)
    assert.equal(route.to,at)
    assert.equal(route.steps,points*(reverse?-1:1))
    g.blocks=[{tile:path[0],owner:1}]
    assert.deepEqual(diceRoute(g,0,points).path,[path[0]])
    g.blocks=[]
    checks+=2
  }
}

// Any combination of detours covers one lap. Reverse must follow the actual
// road just taken, including a merge and turns across the start line.
for(let mask=0;mask<8;mask++){
  const g=make(),p=g.players[0],trail=[]
  let at=0, steps=0, bonus=0
  do{
    const j=[10,34,58].indexOf(at)
    const m=diceRoute(g,0,1,j>=0&&!!(mask&(1<<j)))
    trail.push(at)
    steps++
    bonus+=Number(advance(p,m))
    at=p.pos=m.to
    assert.ok(steps<=84)
  }while(at)
  assert.equal(steps,72+4*mask.toString(2).split('1').length-4)
  assert.equal(bonus,1)
  assert.equal(p.lap,0)
  assert.equal(p.ninths,0)
  p.reverse=true
  while(trail.length){
    const m=diceRoute(g,0,Math.min(18,trail.length))
    assert.deepEqual(m.path,trail.splice(-m.path.length).reverse())
    assert.equal(advance(p,m),false)
    p.pos=m.to
  }
  assert.equal(p.lap,-72)
  assert.equal(p.pos,0)
  p.reverse=false
  const m=diceRoute(g,0,1)
  assert.equal(advance(p,m),false)
  assert.equal(p.lap,-71)
}

for(const base of [10,34,58])for(const side of [false,true]){
  const g=make(), p=g.players[0]
  p.pos=base-2
  g.blocks=[{tile:base+1,owner:2}]
  const expected=diceRoute(g,0,6,side)
  assert.equal(forkInfo(g,0,2),null)
  assert.equal(forkInfo(g,0,3).steps,2)
  check(g,card(0))
  const first=check(g,choose(5))
  assert.equal(p.pos,base)
  assert.equal(g.choice.kind,'branch')
  assert.equal(g.choice.remaining,4)
  assert.equal(g.choice.options[Number(side)].tile,expected.to)
  assert.equal(first.filter(e=>e.type==='roll').length,1)
  assert.deepEqual(first.find(e=>e.type==='move').path,[base-1,base])
  reject(g,{type:'roll',i:1})
  const second=check(g,choose(Number(side)))
  assert.equal(second.filter(e=>e.type==='roll'&&e.id===0).length,0)
  const end=second.find(e=>e.type==='move')
  assert.ok(end.continuation)
  assert.equal(end.to,expected.to)
  assert.deepEqual(end.path,expected.path.slice(2))
  assert.equal(end.stoppedBy,side?undefined:2)
}
{
  const g=make(),p=g.players[0]
  p.pos=10
  const before=p.cash
  const a=check(g,{type:'roll',i:1})
  assert.ok(!a.some(e=>e.type==='move'))
  assert.equal(g.choice.kind,'branch')
  assert.equal(p.cash,before-3)
  const actions=check(g,choose(1))
  assert.equal(actions[0].type,'move')
  assert.equal(actions[0].ride,1)
  assert.equal(actions[0].steps,a[0].total)
  assert.ok(!actions.some(e=>e.type==='roll'&&e.id===0))
}
{
  const g=make(),p=g.players[0]
  p.pos=8
  check(g,{type:'branch',i:1})
  check(g,card(0))
  const result=check(g,choose(3))
  assert.deepEqual(result.find(e=>e.type==='move').path,[9,10,72,73])
  assert.equal(g.choice.kind,'buy')
}

// The no-news example is deliberately independent of daily weather.
{
  const g=make(),p=g.players[0]
  g.news={area:0,sector:1}
  check(g,card(0));check(g,choose(5))
  assert.equal(g.choice.options[0].buy,78)
  const events=check(g,choose(0))
  assert.equal(events[0].type,'buy')
  assert.equal(events[0].amount,78)
  assert.equal(events[0].afterRent,18)
  g.news={area:0,sector:1}
  assert.equal(upgradeCost(g,6),35)
  const balance=p.cash
  check(g,{type:'upgrade',i:6})
  assert.equal(g.choice.kind,'build')
  assert.equal(p.cash,balance)
  const other=copy(g)
  check(other,choose(1))
  const [up]=check(g,choose(0))
  assert.equal(up.beforeRent,18)
  assert.equal(up.afterRent,27)
  assert.equal(g.phase,'plan')
  assert.equal(p.cash,balance-35)
  assert.ok(income(g,6)>income(other,6))
  assert.ok(rent(g,6)<rent(other,6))
  g.lots[7]={owner:0,level:1}
  const two=rent(g,6)
  g.lots[9]={owner:0,level:1}
  assert.equal(two,rent(g,6))
  assert.equal(two,36)
}
{
  const g=make(),p=g.players[0]
  g.lots[6]={owner:0,level:1}
  p.cards=[2]
  check(g,card(0));check(g,choose(0));check(g,choose(2))
  assert.deepEqual(p.cards,[2]);assert.ok(!p.usedCard)
  check(g,card(0));check(g,choose(0));check(g,choose(0))
  assert.deepEqual(p.cards,[])
  assert.equal(p.cash,228)
  assert.equal(g.lots[6].level,2)
  assert.equal(g.phase,'plan')
}
for(const shield of [false,true]){
  const g=make(19,3),p=g.players[3]
  g.news={area:0,sector:1}
  g.lots[6]={owner:0,level:1}
  p.shield=shield
  check(g,card(0))
  const bill=check(g,choose(5)).find(e=>e.type==='rent'&&e.id===3)
  assert.equal(bill.gross,18)
  assert.equal(bill.amount,shield?0:11)
  assert.equal(bill.subsidy,shield?18:7)
}

{
  const g=make(),p=g.players[0]
  p.cards=[10]
  g.lots[6]={owner:1,level:1}
  assert.ok(!canCard(g,0))
  g.lots[6].level=2
  check(g,card(0))
  const protectedGame=copy(g)
  protectedGame.lots[6].shield=true
  const out=check(protectedGame,choose(0))
  assert.ok(out.some(e=>e.type==='guard'&&e.id===1))
  assert.ok(!protectedGame.lots[6].notice)
  check(g,choose(0))
  assert.equal(g.lots[6].notice.by,0)
  assert.equal(g.lots[6].notice.day,1)
}
{
  const g=make(),p=g.players[0]
  g.lots[6]={owner:0,level:2,style:'steady',notice:{by:1,day:1}}
  p.cards=[11,2]
  for(const x of g.players.slice(1))x.cards=[]
  toNextDay(g)
  assert.equal(g.choice.kind,'defend')
  const paid=copy(g), insured=copy(g)
  const balance=p.cash
  check(paid,choose(0))
  assert.equal(paid.players[0].cash,balance-8)
  assert.equal(paid.players[0].usedCard,false)
  check(insured,choose(1))
  assert.equal(insured.players[0].cash,balance)
  assert.equal(insured.players[0].usedCard,true)
  assert.equal(insured.lots[6].notice,undefined)
  check(g,choose(2))
  const work=toNextDay(g).find(e=>e.type==='demolish')
  assert.ok(work)
  assert.equal(work.level,1);assert.ok(work.afterRent<work.beforeRent)
  assert.equal(visibleLevel(g,6),1)
  assert.equal(g.lots[6].level,2)
  assert.equal(repairCost(g,6),5)
  const net=worth(g), early=copy(g),sold=copy(g)
  check(early,{type:'repair',i:6})
  assert.equal(worth(early),net-5)
  assert.equal(visibleLevel(early,6),2)
  reject(early,{type:'repair',i:6})
  check(sold,{type:'sell',i:6})
  assert.deepEqual(sold.lots[6],{owner:-1,level:0})
  reject(g,{type:'upgrade',i:6})
  toNextDay(g)
  assert.equal(visibleLevel(g,6),1)
  const restore=toNextDay(g).find(e=>e.type==='restore'&&e.tile===6)
  assert.ok(restore.auto)
  assert.equal(restore.amount,0)
  assert.equal(g.lots[6].safeUntil,g.day+1)
}
console.log({routeChecks:checks,completeLoops:8,choices:'reload-safe',construction:'guard, reject, demolish, sell, repair, reopen',classicTea:'78 / 35 / 18 → 27'})

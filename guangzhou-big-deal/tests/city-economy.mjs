// GZ3=1 CITY_SEEDS=100 node tests/city-economy.mjs
// An independent grid and cash audit, plus two public-information strategies.
import assert from 'node:assert/strict'
import {bigCity,tiles} from '../src/data.js'
import {newGame,act,rank,rent,worth,upgradeCost,canCard,cardsFor,repairCost} from '../src/econ.js'
assert.ok(bigCity,'Set GZ3=1 to exercise the 96-tile map.')

const seeds=Number(process.env.CITY_SEEDS||3)
const totals={games:0,commands:0,rolls:0,rents:0,paid:0,chains:0,notices:0,guards:0,demolitions:0,restorations:0,questions:0,visits:0,stalls:0,licensed:0,changes:0,comebacks:0}
const seen=new Set(), samples=new Set()
const copy=g=>JSON.parse(JSON.stringify(g))
function decide(g,style){
  const p=g.players[g.hero], c=g.choice
  if(c){
    const available=c.options.map((o,i)=>({...o,i})).filter(o=>!o.disabled)
    if(!style)return {type:'choose',i:available[0].i}
    const score=o=>{
      if(o.cancel)return -Infinity
      if(c.kind==='auction')return o.bid===c.options[1].bid?40:o.bid?10:0
      if(c.kind==='branch'||o.points||o.jump!=null){
        const i=o.tile??o.jump, t=tiles[i],l=g.lots[i]
        if(!t.price)return t.type==='workshop'?12:16
        if(l.owner===g.hero)return 11
        if(l.owner!==-1)return p.shield?0:-rent(g,i)
        const chain=g.lots.some((a,j)=>a.owner===g.hero&&tiles[j].area===t.area)
        return (chain?35:18)+t.price*.1
      }
      if(c.kind==='build')return o.style===(tiles[c.tile].rent>=22?'street':'steady')?20:10
      if(o.buy)return g.day+2<=g.days?31:0
      if(o.upgrade||o.protect||o.fix!=null)return 20
      if(o.fixCard!=null)return 21
      if(o.pick!=null)return [0,2,10,11].includes(o.pick)?20:15
      if(o.principal)return p.cash<30?23:3
      if(o.relief)return o.relief
      if(o.n)return 16
      if(o.tile!=null)return tiles[o.tile].price
      return o.gift||1
    }
    const scores=available.map(score)
    return {type:'choose',i:available[scores.indexOf(Math.max(...scores))].i}
  }
  if(g.moves.length)return {type:'move',i:0}
  if(!style)return {type:'roll',i:0}
  if(p.debt&&p.cash)return {type:'loan',n:-Math.min(p.cash,p.debt)}
  for(const c of [2,5,10,1,6,4,8,7,0,3,9,11]){
    const k=p.cards.indexOf(c)
    if(k!==-1&&canCard(g,k))return {type:'card',i:k}
  }
  for(let i=0;i<g.lots.length;i++){
    if(g.lots[i].owner!==g.hero)continue
    if(repairCost(g,i)&&p.cash>=8)return {type:'repair',i}
    if(g.days-g.day<4)continue
    const v=upgradeCost(g,i)
    if(v&&v<=p.cash-30)return {type:'upgrade',i}
  }
  return {type:'roll',i:p.cash>32?(g.day+g.hero)%3:0}
}

const nexts=Array.from({length:96},(_,i)=>[(i+1)%72])
for(const [fork,base] of [[10,72],[34,80],[58,88]]){
  nexts[fork].push(base)
  for(let n=0;n<8;n++)nexts[base+n]=[n===7?fork+5:base+n+1]
}
function audit(g){
  const cash=[228,228,228,258,228], debt=[0,0,0,0,0], pos=[0,0,0,0,0], units=[0,0,0,0,0]
  const stock=g.players.map(()=>[0,0,0]), lots=tiles.map(()=>[-1,0])
  const rolls=new Map(), turns=g.players.map(()=>Array(g.days+1).fill(0))
  const used=g.players.map(()=>0), cones=new Map(), trail=g.players.map(()=>[]), reversals=new Set()
  const counts={rents:0,paid:0,demolitions:0,questions:0,visits:0,chains:0}
  const ledger=type=>{totals[type]++; if(type in counts)counts[type]++}
  for(const e of g.log){
    const {type,id,day,tile,amount=0}=e
    switch(type){
      case 'card':
        seen.add(e.card)
        assert.notEqual(used[id],day);used[id]=day
        if(e.card===3)turns[id][day]++
        if(e.card===8){
          assert.ok(!cones.has(tile))
          for(const [t,k] of cones)if(k===id)cones.delete(t)
          cones.set(tile,id)
        }
        if(e.card===9)reversals.add(e.other)
        break
      case 'roll':
        assert.ok(!rolls.has(id))
        assert.equal(e.direction,reversals.delete(id)?-1:1)
        turns[id][day]++
        assert.equal(e.total,e.faces.reduce((x,y)=>x+y,0))
        assert.equal(e.faces.length,e.ride+1)
        assert.equal(amount,-[0,3,7][e.ride]||0)
        cash[id]+=amount
        rolls.set(id,{n:e.total,d:e.direction})
        ledger('rolls')
        break
      case 'move':{
        assert.equal(pos[id],e.from)
        assert.equal(e.to,tile)
        assert.equal(e.path.length,Math.abs(e.steps))
        if(e.jump){trail[id]=[];pos[id]=tile;break}
        const r=rolls.get(id)
        assert.ok(r&&r.d===Math.sign(e.steps))
        for(const t of e.path){
          const at=pos[id]
          if(r.d>0){
            assert.ok(nexts[at].includes(t))
            trail[id].push(at)
          }else{
            assert.ok(nexts[t].includes(at),JSON.stringify({t,at,e,trail:trail[id],g:g.seed,hero:g.hero}))
            if(trail[id].length)assert.equal(t,trail[id].pop())
          }
          units[id]+=(t>=72||at>=72?5:9)*r.d
          pos[id]=t
          r.n--
          assert.ok(r.n>=0)
          if(cones.has(t)&&cones.get(t)!==id){
            assert.equal(t,e.to);assert.equal(e.stoppedBy,cones.get(t))
            cones.delete(t);r.n=0
          }
        }
        assert.equal(e.to,pos[id])
        if(!e.partial){
          assert.equal(r.n,0)
          rolls.delete(id)
          if(e.to>=72)ledger('visits')
        }
        break
      }
      case 'fork':ledger('questions');break
      case 'pass':
        if(amount){assert.ok(units[id]>=648);units[id]-=648;cash[id]+=amount}
        break
      case 'rent':
        assert.equal(lots[tile][0],e.other)
        cash[id]-=amount
        cash[e.other]+=e.gross
        assert.equal(e.gross,amount+(e.subsidy||0))
        ledger('rents');counts.paid+=amount;totals.paid+=amount
        break
      case 'buy':
        assert.equal(lots[tile][0],-1)
        lots[tile]=[id,1]
        cash[id]-=amount;break
      case 'upgrade':
        assert.equal(lots[tile][0],id)
        assert.equal(++lots[tile][1],e.level)
        assert.ok(e.level<=3)
        cash[id]-=amount;break
      case 'sell':
        assert.equal(lots[tile][0],id)
        lots[tile]=[-1,0]
        cash[id]+=amount;break
      case 'auction':
        if(e.winner<0)break
        if(!e.festival){
          assert.equal(lots[tile][0],-1)
          lots[tile]=[id,1]
        }else ledger('licensed')
        cash[id]+=e.gross-amount;break
      case 'order':cash[id]+=amount;cash[e.other]-=amount;break
      case 'income':cash[id]+=amount;debt[id]+=e.interest-(e.gross-amount);break
      case 'relief':debt[id]-=amount;break
      case 'loan':case 'debt':debt[id]+=amount;cash[id]+=amount;break
      case 'stock':stock[id][e.sector]+=e.n;cash[id]+=amount;break
      case 'notice':ledger('notices');break
      case 'guard':ledger('guards');cash[id]+=amount;break
      case 'restore':ledger('restorations');assert.equal(e.level,lots[tile][1]);cash[id]+=amount;break
      case 'demolish':ledger('demolitions');assert.equal(e.level,lots[tile][1]-1);break
      case 'chain':ledger('chains');assert.ok(e.tiles.every(i=>lots[i][0]===id));break
      case 'workshop':ledger('stalls');cash[id]+=amount;break
      case 'bonus':case 'help':case 'luck':case 'fare':cash[id]+=amount;break
      default:assert.equal(amount,0)
    }
    assert.ok(Number.isSafeInteger(cash[id])&&cash[id]>=0)
    assert.ok(Number.isSafeInteger(debt[id])&&debt[id]>=0)
  }
  assert.equal(rolls.size,0)
  for(const p of g.players){
    const id=p.id
    assert.ok(turns[id].slice(1).every(x=>x===1))
    assert.equal(p.pos,pos[id])
    assert.equal(p.cash,cash[id]);assert.equal(p.debt,debt[id])
    assert.deepEqual(p.stocks,stock[id])
    assert.equal(p.lap*9+p.ninths,units[id])
    assert.equal(p.reverse,reversals.has(id))
    assert.ok(p.cards.length<=5&&p.cards.every(c=>cardsFor(g)[c]))
  }
  assert.deepEqual(g.lots.map(l=>[l.owner,l.level]),lots)
  assert.equal(g.history.length,g.days)
  assert.deepEqual(rank(g),g.history.at(-1).rank)
  assert.deepEqual(g.history.at(-1).worth,g.players.map(p=>worth(g,p.id)))
  let change=0
  for(let j=1;j<g.days;j++)if(g.history[j].rank[0]!==g.history[j-1].rank[0])change++
  const comeback=Number(g.history[g.days/2-1].rank[0]!==rank(g)[0])
  totals.comebacks+=comeback
  totals.changes+=change
  return {...counts,change,comeback}
}
for(const days of [24,48,72])for(let difficulty=0;difficulty<=2;difficulty++)for(const style of [0,1]){
  const stat={days,difficulty,style:style?'active':'walk',games:0,wins:0,rents:0,paid:0,demolitions:0,questions:0,visits:0,chains:0,change:0,comeback:0}
  for(let seed=1;seed<=seeds;seed++)for(let hero=0;hero<5;hero++){
    const g=newGame({days,hero,difficulty,seed:seed*7351})
    let n=0
    while(g.phase!=='end'){
      assert.ok(++n<days*24)
      const a=decide(g,style)
      const key=(g.choice?.kind||a.type)+'|'+(g.choice?.card??'')
      const old=samples.has(key)?null:copy(g)
      const events=act(g,a)
      if(!events.length)throw Error('Action failed '+JSON.stringify([a,g.choice]))
      if(old){
        assert.deepEqual(act(old,a),events)
        assert.deepEqual(old,g)
        samples.add(key)
      }
      totals.commands++
    }
    const result=audit(g)
    for(const k in result)stat[k]+=result[k]
    if(rank(g)[0]===hero)stat.wins++
    stat.games++
    totals.games++
  }
  console.log(JSON.stringify(stat))
}
assert.equal(seen.size,12)
assert.ok(totals.demolitions&&totals.guards&&totals.restorations&&totals.licensed&&totals.stalls)
console.log(JSON.stringify(totals))

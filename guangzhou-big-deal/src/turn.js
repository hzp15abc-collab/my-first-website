import {castDice} from './dice.js'
import {travelView, pip} from './tabletop.js'
import {tiles,people,areas} from './data.js'
import {icon as I} from './icons.js'

// Commit first, then play the committed events. A skip, tab switch, or lost
// drawing context must resolve the same command, never execute a new one.
export function turnPlayer(world,opts,fx){
 let current=null
 const bar=()=>document.getElementById('liveTurn')
 const road=(tile)=>{
   const a=areas[tiles[tile].area],label=document.querySelector('#space .location')
   if(label)label.innerHTML=I('pin')+a.tag+' · '+a.name
 }
 world.onStep=(n,tile)=>{
   const left=document.getElementById('remaining')
   if(left)left.textContent=n?'余 '+n+' 格':'到埗！'
   if(tiles[tile])road(tile)
 }
 world.onLeg=(leg,events)=>{
   if(!current?.dice||!bar())return
   bar().innerHTML=travelView(current.g,events,leg)
   if(leg==='rivals')fx('whoosh')
 }
 function play(g,events,done){
   const roll=events.find(e=>e.type==='roll'&&e.id===g.hero)
   const move=events.find(e=>e.type==='move'&&e.id===g.hero)
   const job=current={g,dice:g.mode==='dice',done}
   const finish=()=>{
     if(current!==job)return
     current=null
     clearTimeout(job.timer)
     job.cast?.finish()
     if(job.skip&&move&&world.three)world.focus(g.players[g.hero].pos,false,true)
     done()
   }
   job.finish=finish
   function walk(){
     if(current!==job)return
     if(job.skip||document.hidden)return finish()
     if(!world.three){
       if(move&&bar()&&job.dice){
         bar().innerHTML=travelView(g,events,'hero')
         world.onStep(0,move.to)
         job.timer=setTimeout(finish,opts.fast?90:1160)
       }else finish()
       return
     }
     if(!roll)fx(move?'whoosh':'turn')
     if(bar()&&job.dice)bar().innerHTML=travelView(g,events,move?'hero':'rivals')
     world.travel(events,finish)
   }
   if(roll){
     if(bar())bar().innerHTML=travelView(g,events,'roll')
     try{
       job.cast=castDice(document.querySelector('#space'),roll.faces,{steps:move?.steps,eco:opts.eco,slow:opts.slow,fast:opts.fast||matchMedia('(prefers-reduced-motion: reduce)').matches,fx})
       job.cast.finished.then(walk,walk)
     }catch{walk()}
   }else walk()
 }
 function skip(){
   const job=current
   if(!job)return
   job.skip=true
   job.cast?.finish()
   world.done()
   job.finish()
 }
 return {play,skip}
}
export function receipt(host,g,events){
 if(!host)return
 const id=g.hero, own=events.filter(e=>e.id===id||e.other===id)
 const bills=own.filter(e=>e.type==='rent')
 const purchase=own.find(e=>e.type==='buy'&&e.id===id)
 const work=own.find(e=>e.type==='upgrade'&&e.id===id)
 const obstacle=own.find(e=>e.type==='blocked')
 const played=own.find(e=>e.type==='card'&&e.id===id)
 const gifts=own.filter(e=>['pass','bonus','order','sell','luck','relief'].includes(e.type)&&Number.isFinite(e.amount))
 const draw=own.find(e=>e.type==='draw'&&e.id===id)
 const flip=own.find(e=>e.type==='card'&&e.card===9&&e.other===id)
 const landed=own.find(e=>e.type==='move'&&e.id===id)
 const credit=own.find(e=>e.type==='income'&&e.id===id)
 const lines=[]
 if(purchase)lines.push(['签契开张',tiles[purchase.tile].name,'−'+purchase.amount+' 万',''])
 if(work)lines.push(['升到 '+work.level+' 级',tiles[work.tile].name,work.amount?'−'+work.amount+' 万':'免单',''])
 if(obstacle)lines.push(['撞桩停低',people[obstacle.id].nick,'在'+tiles[obstacle.tile].name,''])
 for(const bill of bills){
   const pay=bill.id===id
   lines.push([pay?(bill.amount?'交租':'街坊罩'): '收租',tiles[bill.tile].name,
    pay?(bill.amount?'−'+bill.amount+' 万':'免单'):'+'+bill.gross+' 万',pay&&bill.amount?'loss':''])
 }
 for(const gift of gifts){
   if(gift.id!==id&&gift.type!=='order')continue
   const v=gift.id===id?gift.amount:-gift.amount
   const title=({pass:'行完一圈',sell:'转手',order:'团购',luck:v<0?'蚀本喇':'好彩头',relief:'减债'})[gift.type]||'进账'
   lines.push([title,tiles[gift.tile].name,(v<0?'−':'+')+Math.abs(v)+' 万',v<0?'loss':''])
 }
 if(flip)lines.push(['调头令',people[flip.id].nick+'出招','下次倒走','loss'])
 if(draw)lines.push(['收到手牌',draw.text.split('「').at(-1).split('」')[0],'入手',''])
 if(!lines.length&&played&&!landed)lines.push(['出牌',played.text.split('「').at(-1).split('」')[0],'生效',''])
 if(!lines.length&&!landed&&credit&&credit.gross)lines.push(['每日营业','铺头收入','+'+credit.gross+' 万',''])
 if(!lines.length)return
 const el=document.createElement('div')
 el.className='receipt'
 el.setAttribute('role','status')
 el.innerHTML=lines.slice(0,3).map(([k,place,money,cl],i)=>'<div class="'+cl+'" style="--j:'+i+'"><i>'+k+'</i><span>'+place+'</span><strong>'+money+'</strong></div>').join('')
 host.append(el)
 setTimeout(()=>el.remove(),2500)
}
export function journalLine(e){
 return e.type==='roll'?'<span class="journalDice">'+e.faces.map(pip).join('')+'</span> '+e.text:e.text
}

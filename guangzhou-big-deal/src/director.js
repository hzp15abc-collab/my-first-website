// One committed transaction can have multiple visible consequences.
// Replaying, pausing, leaving or skipping a shot never re-enters the rules.
import {cashShot,cashDelta} from './cashShow.js'
import {people,tiles,sectors} from './data.js'
import {btn as B,icon as I} from './icons.js'
const seconds={buy:2.8,upgrade:3.6,sell:2.65,demolish:3.2,restore:2.8,rent:3,notice:2.65,guard:2.25,order:2.5,workshop:2.1,bonus:1.8,pass:2,stock:1.5,loan:1.8,auction:2.9,luck:2,relief:1.8,income:1.9,help:1.9,debt:1.9,fare:1.45}
const work=['buy','sell','upgrade','restore','demolish']
export function story(g,events,startCash){
 let cash=startCash
 const shots=[]
 for(const e of events){
   const mine=e.id===g.hero,affected=mine||e.other===g.hero
   const before=cash
   cash+=cashDelta(g,e)||0
   if(!(e.type in seconds))continue
   const owner=g.lots[e.tile]?.owner, threat=e.type==='notice'&&owner===g.hero
   if(!affected&&!threat)continue
   if((e.type==='sell'||e.type==='buy')&&!mine)continue
   if(e.type==='auction'&&(e.winner!==g.hero||e.festival))continue
   if(e.type==='income'&&!e.gross&&!e.interest)continue
   if((e.type==='luck'||e.type==='pass')&&!e.amount)continue
   shots.push({e,before,after:cash})
 }
 return shots
}
export function director(world,prefs,band,voice,fx){
 let active
 function stop(){
   if(active){active.cancelled=true;band.stop('fx',true);voice.stop();active.finish()}
 }
 function toggle(){active?.toggle?.()}
 function play(g,shots,onFinish){
   const host=document.querySelector('#space'),bar=document.querySelector('#liveTurn')
   if(!shots.length||!host||!bar||document.hidden)return onFinish()
   const job=active={index:0}
   let movie,frame,timeout,paused=false,last=0,elapsed=0,spoke=false
   function clean(){
     clearTimeout(timeout);cancelAnimationFrame(frame)
     host.classList.remove('playingShot')
     movie?.dispose();movie=null;world.endScene()
   }
   function finish(){
     if(active!==job)return
     clean();active=null;onFinish()
   }
   job.finish=finish
   const next=()=>{
     if(active!==job)return
     if(job.index===shots.length||document.hidden)return finish()
     clean()
     const {e,before,after}=shots[job.index++],own=e.id===g.hero
     const day=document.querySelector('.day strong')
     if(day&&Number(day.textContent)!==e.day&&e.day===g.day){
       day.textContent=e.day
       const news=document.querySelector('.flash'),n=g.news
       if(news)news.innerHTML=I(n.weather==='晴天'?'sun':'cloud')+'<b>'+n.weather+'</b><span>'+(g.festival?.name||(g.upcoming?'明日 · '+g.upcoming.name:n.title))+'</span><em>'+sectors[n.sector]+' ↑35%</em>'+I('next')
     }
     const level=e.type==='auction'?1:e.level
     const target=e.type==='auction'?{...e,id:e.winner,level}:e
     const focus=work.includes(e.type)||['auction','guard','rent','notice'].includes(e.type)
     if(focus)world.sceneAt(target)
     host.classList.add('playingShot')
     const short=matchMedia('(prefers-reduced-motion: reduce)').matches
     const duration=1000*(seconds[e.type]||2.2)*(prefs.slow?1.35:1)
     movie=cashShot(host,g,target,{fx,fast:short,slow:prefs.slow,before,after})
     const topic=({rent:own?(e.amount?'pay':'card'):'rent',buy:'buy',sell:'sell',upgrade:'upgrade'})[e.type]
     const text=e.text||tiles[e.tile]?.name||'街坊生意'
     const chain=eventsChain(e,g)?' · 连铺 +30%':''
     const title=work.includes(e.type)||e.type==='auction'?tiles[e.tile]?.name:people[g.hero].name
     bar.innerHTML='<div class="film"><div><b>'+title+chain+'</b><small>'+job.index+' / '+shots.length+'</small></div><p>'+text+'</p><div>'+B('hold','暂停','hold')+B('skip','跳过全部 '+I('next'),'advance')+'</div></div>'
     const button=bar.querySelector('.hold'),meter=document.querySelector('.cash .num')
     elapsed=0;last=performance.now();spoke=false;paused=false
     let done=false
     const tick=(now)=>{
       if(active!==job||paused||done)return
       elapsed+=Math.max(0,now-last);last=now
       const p=Math.min(1,elapsed/duration)
       movie.update(p);world.sceneProgress(short?1:p)
       if(meter&&Number.isFinite(after)){
         const fraction=short?1:Math.min(1,Math.max(0,(p-.09)/.37))
         const value=String(Math.round(before+(after-before)*fraction))
         if(meter.textContent!==value)meter.textContent=value
       }
       if(!spoke&&p>(e.type==='rent'?.49:.76)){
         spoke=true
         if(topic)voice.say(topic,g.hero)
         world.pose(g.hero,e.type==='rent'&&own&&!!e.amount||e.type==='demolish'?'lose':'win',1.5)
       }
       if(p<1)frame=requestAnimationFrame(tick)
       else if(prefs.holdBills&&['buy','sell','rent','upgrade','demolish','restore','auction'].includes(e.type)){
         done=paused=true;button.textContent='继续';clearTimeout(timeout)
       }else next()
     }
     const arm=()=>{clearTimeout(timeout);timeout=setTimeout(()=>{if(active===job&&!paused)next()},duration-elapsed+1500)}
     job.toggle=()=>{
       if(done)return next()
       paused=!paused;button.textContent=paused?'继续':'暂停'
       if(paused){cancelAnimationFrame(frame);clearTimeout(timeout);band.stop('fx',true)}
       else{last=performance.now();arm();frame=requestAnimationFrame(tick)}
     }
     arm();tick(last)
   }
   next()
 }
 return {play,stop,toggle}
}
function eventsChain(e,g){return (e.type==='buy'||e.type==='auction')&&g.lots.some((v,i)=>i!==e.tile&&v.owner===g.hero&&tiles[i].area===tiles[e.tile].area)}

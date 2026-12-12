import {Game} from './sim.js'
import {AudioEngine} from './audio.js'
import {fitViewport, monitorViewport} from './viewport.js'
import {World,Replay} from './world.js'
import {courts,roster} from './roster.js'
import {icon,icons} from './icons.js'
import * as ui from './ui.js'
import {setupInput} from './input.js'

const $=id=>document.getElementById(id), all=s=>Array.from(document.querySelectorAll(s))
const app=$('app'),stage=$('stage'),panel=$('panel'),hud=$('hud'),canvas=$('world')
const storeKey='gzfive.1', q=new URLSearchParams(location.search)
const p={mode:'3v3',court:0,difficulty:0,quality:0,view:0,mute:false,music:true,fx:true,voice:true,captions:true,
  one:0,three:[0,2,4],five:0,rival:5}
const r={games:0,wins:0,record:0,three:0,titles:0,last:[]},series={league:null,streak:null}
try{
  const data=JSON.parse(localStorage.getItem(storeKey)||'{}')
  Object.assign(p,data.p);Object.assign(r,data.r);Object.assign(series,data.series)
}catch{}
if(['1v1','3v3','5v5'].includes(q.get('mode')))p.mode=q.get('mode')
if(/^[0-3]$/.test(q.get('court')))p.court=Number(q.get('court'))
const save=()=>{try{localStorage.setItem(storeKey,JSON.stringify({p,r,series}))}catch{}}
let screen='home',world,game,clip,activeCourt=p.court,activeSeries=null,config,report=null,lastTime=0,
    size={width:0,height:0,scale:1},w=0,h=0,rot=false,portrait=false,count=0,carry=0,
    yaw=0,focus=false,hero=0,visiting=false,duel=false,drag=null,spin=0,studioTime=0,
    flashEnd=0,lineEnd=0,tipEnd=0,clipTime=0,clipExit='result',lastNum=0,alertTimer,previousScreen,dirty=false,
    budgetFrames=0,budgetCost=0,loadingID=0
const audio=new AudioEngine()
const stamp=performance.now.bind(performance)
const text=(id,value)=>{const el=$(id);if(el.textContent!==String(value))el.textContent=value}
const preloads=['faces','rivals'].map(n=>{const im=new Image();im.src='assets/'+n+'.webp';return im})
function audioSettings(){
  const {mute,music,voice,captions,fx}=p
  audio.set({music:!mute&&music,voice:!mute&&voice,fx:!mute&&fx,captions})
  for(const b of [$('sound'),$('sound2')]){
    b.innerHTML=icon(mute?'mute':'sound')
    b.setAttribute('aria-label',mute?'开启声音':'静音')
  }
}
function line(speaker,phrase){
  const el=$('line')
  el.replaceChildren()
  if(!phrase||!p.captions)return
  const s=document.createElement('strong');s.textContent=speaker;el.append(s,phrase)
  lineEnd=stamp()+Math.max(2320,Math.min(4200,phrase.length*165))
}
audio.onLine=line
function toast(msg,ms=1600){
  text('toast',msg);$('toast').classList.add('show')
  clearTimeout(alertTimer);alertTimer=setTimeout(()=>$('toast').classList.remove('show'),ms)
}
function flash(msg,ms=1020){
  text('flash',msg);$('flash').classList.toggle('show',!!msg);flashEnd=stamp()+ms
}
function point(x,y){
  const rect=stage.getBoundingClientRect(),dx=(x-rect.left)/size.scale,dy=(y-rect.top)/size.scale
  return rot?{x:dy,y:h-dx}:{x:dx,y:dy}
}
const input=setupInput({game:()=>game,active:()=>screen==='game',point,dir:(x,z)=>world.worldDir(x,z),pause,hint:flash})
const playing=()=>['count','game','pause','replay','result','loading'].includes(screen)
function resize(){
  const oldW=w,oldH=h,was=rot
  size=fitViewport(app)
  portrait=size.height>size.width*1.04
  rot=portrait&&playing()
  w=rot?size.height:size.width;h=rot?size.width:size.height
  app.className=portrait?'portrait':w/h<1.49?'tablet squat':w/h<1.85?'squat':w/h>1.98?'wide':''
  stage.className=rot?'rot':''
  stage.style.width=w+'px';stage.style.height=h+'px'
  stage.style.transform=rot?'translateX('+h+'px) rotate(90deg)':''
  stage.style.setProperty('--u',Math.min(w/100,h/(rot||!portrait?48:142))+'px')
  stage.style.setProperty('--v',h/100+'px')
  if(was!==rot||Math.abs(oldW-w)>3||Math.abs(oldH-h)>3){if(game)input.clear();drag=null}
  if(world){
    if(p.quality||screen==='studio')world.scale=1
    world.resize(w,h,p.quality)
    dirty=true
  }
}
function show(page,html='',cls=page){
  screen=page
  app.dataset.screen=page
  $('home').hidden=page!=='home'
  canvas.hidden=page!=='studio'&&!playing()
  hud.hidden=page!=='game'&&page!=='count'
  $('countdown').hidden=page!=='count'
  panel.hidden=!html;panel.className=cls;panel.innerHTML=html
  $('toast').classList.remove('show')
  resize()
}
function selectMode(mode){
  p.mode=mode
  all('[data-mode]').forEach(b=>{
    const on=b.dataset.mode===mode;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',on)
  })
  text('courtName',courts[p.court].name)
}
function home(){
  loadingID++
  input.clear();game=null;clip=null;activeSeries=null;activeCourt=p.court;duel=false
  if(p.three.length<3)fillTeam()
  show('home');selectMode(p.mode);audio.mode('menu');save()
}
function fillTeam(){
  for(const id of [0,2,4,3,1])if(p.three.length<3&&!p.three.includes(id))p.three.push(id)
}
function no3d(){
  audio.mode('menu')
  show('help',ui.header('暂时无法打开球场','GZ FIVE')+'<div class="rule">需要浏览器启用 WebGL 2 并成功加载球员素材。请在 Safari 或 Chrome 新标签中重新打开。</div>'+ui.btn('reload','重新载入','cta'))
}
function getWorld(){
  if(!world){
    world=new World(canvas)
    world.resize(w,h,p.quality)
  }
  return world
}
function studio(id=hero,enter=false){
  if(enter){yaw=-.08;spin=0;studioTime=0;focus=false;visiting=false}
  hero=id
  try{getWorld().setHero(hero,hero>4?1:0)}catch(err){console.error(err);no3d();return}
  show('studio',ui.studio(p,id,visiting,focus,duel))
  const el=$('rotate')
  el.onpointerdown=e=>{
    el.setPointerCapture(e.pointerId);spin=0;drag={id:e.pointerId,x:e.clientX,t:stamp()}
  }
  el.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return
    const dx=(e.clientX-drag.x)/el.clientWidth*5.3
    spin=Math.max(-4,Math.min(4,dx*1000/Math.max(12,stamp()-drag.t)))
    yaw+=dx;drag.x=e.clientX;drag.t=stamp()
  }
  el.onpointercancel=el.onpointerup=el.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
  el.ondblclick=toggleFocus
}
function toggleFocus(){
  focus=!focus;$('focus').innerHTML=icon(focus?'zoom':'camera')
}
function pick(){
  if(entering())return
  if(p.mode==='3v3'&&p.three.length<3){studio(p.three[0]||0,true);toast('请选满三名球员');return}
  start(p.mode)
}
function entering(){return screen==='loading'}
function challenge(key){
  if(key==='duel'){
    p.mode='1v1';p.rival=p.rival>4?(p.one+1)%5:p.rival;duel=true
    studio(p.rival,true);return
  }
  if(key==='league'||key==='streak'){
    const batch=series[key]||{key,step:0,wins:0}
    fillTeam()
    start(key==='league'?'5v5':'3v3',batch)
  }else start(key)
}
function spec(mode,batch){
  const home=ui.homeList(p,mode),i=batch?.step||0
  const away=mode==='1v1'?[p.rival]:mode==='3v3'?[[5,7,9],[6,8,9],[5,6,8],[5,6,9]][i%4]:[5,6,7,8,9]
  if(batch?.key==='league'&&i%2) [away[0],away[1]]=[away[1],away[0]]
  const court=batch?(batch.key==='league'?[0,2,1,3,3][i]:(p.court+i)%4):p.court
  const difficulty=batch?Math.min(2,Math.floor(i/2)):p.difficulty
  return {mode,home,away,difficulty,court,seed:Math.floor(Math.random()*4294967295)}
}
const tips={training:'持球走到任意位置投篮，暂停可结束训练',three:'5 个点位，最后一颗花球计 2 分',clutch:'落后两分，最后 24 秒',
'1v1':'先得 11 分 · 抢到球后先出三分线','3v3':'先得 11 分 · 点传球找空位，长按叫挡拆','5v5':'全场 4 节 · 每节 2 分钟'}
async function start(mode,batch=null,retry=false){
  const job=++loadingID
  input.clear()
  activeSeries=batch
  if(!retry)config=spec(mode,batch)
  else config={...config,seed:Math.floor(Math.random()*4294967295)}
  activeCourt=config.court;save();report=null
  const subtitle=batch?(batch.key==='league'?ui.stages[batch.step]:'连胜挑战 · 第 '+(batch.step+1)+' 场'):tips[mode]
  show('loading',ui.loading(courts[activeCourt].name,subtitle))
  audio.mode('game',activeCourt)
  try{
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    await Promise.all(preloads.map(img=>img.decode?.().catch(()=>{})||Promise.resolve()))
    if(job!==loadingID)return
    if(preloads.some(i=>i.complete&&!i.naturalWidth))throw new Error('Missing portrait textures')
    game=new Game(config);clip=new Replay();count=2.45;carry=0;lastNum=0
    getWorld().match(game,activeCourt)
    world.draw(game,0,{view:p.view,intro:count})
    $('flash').classList.remove('show');line();text('bottomnote','')
    $('drive').hidden=$('pass').hidden=$('stickzone').hidden=game.three
    text('awayName',game.solo?'投篮':game.mode==='1v1'?roster[config.away[0]].name:'黑潮')
    text('homeName',game.mode==='1v1'?roster[config.home[0]].name:'够脚')
    text('topline',(batch?subtitle:(mode.includes('v')?mode.toUpperCase()+' · ':'')+ui.modeNames[mode])+'　/　'+courts[activeCourt].name)
    show('count')
    lastTime=stamp();budgetCost=0;budgetFrames=0
    if(document.hidden)pause()
    else render(0)
  }catch(err){console.error(err);no3d()}
}
function pause(){
  if(!['count','game'].includes(screen))return
  input.clear();audio.mode('pause');line()
  show('pause',ui.paused(game,activeCourt,p,clip.best.length>0),'dim')
}
function resume(){
  input.clear();audio.mode('game',activeCourt)
  show(count>0?'count':'game');lastTime=stamp()
}
function saveResult(){
  const g=game,win=g.winner===0
  let message=modeText(g),next=null
  let title=g.solo?(g.three?'三分大赛':'训练结束'):win?'赢咗！':'惜败'
  let name=ui.modeNames[g.mode]
  if(!g.solo){r.games++;if(win)r.wins++}
  if(g.three){
    r.three=Math.max(r.three,g.score[0])
    message='本次 '+g.score[0]+' 分　·　最佳 '+r.three+' 分'
  }
  const b=activeSeries
  if(b){
    const step=b.step+1,wins=b.wins+Number(win)
    if(b.key==='league'){
      name=ui.stages[b.step]
      if(step<3||step===3&&wins>=2||step===4&&win){
        next={key:b.key,step,wins}
        message=(step<3?'小组赛 '+wins+' 胜 · ':'晋级 · ')+ui.stages[step]
      }else if(step===5&&win){
        r.titles++;title='冠军！';message='广州联赛 · '+wins+' 胜 '+(step-wins)+' 负'
      }else message=(step===5?'联赛亚军':step===4?'联赛四强':'小组未出线')+' · '+wins+' 胜'
    }else{
      name='连胜挑战';r.record=Math.max(r.record,wins)
      if(win)next={key:b.key,step,wins}
      message='本轮 '+wins+' 连胜　·　最佳 '+r.record+' 连胜'
    }
    series[b.key]=next
  }
  if(!g.training){
    r.last.unshift({name,court:activeCourt,win,label:g.three?g.score[0]+' 分':g.score.join(' – ')})
    r.last.splice(12)
  }
  save()
  return {title,message,next}
}
function modeText(g){
  if(g.training)return '训练命中率 '+Math.round(100*g.stats[0].fgm/Math.max(1,g.stats[0].fga))+'%'
  return courts[activeCourt].name+'　·　'+ui.modeNames[g.mode]
}
function finished(){
  input.clear()
  if(!report){
    report=saveResult()
    audio.mode('result',activeCourt);audio.event(game.winner===0?'win':'lose',game)
  }
  show('result',ui.result(game,report,clip.best.length>0),'result')
}
function replay(){
  if(!clip?.best.length)return
  clipTime=0;clipExit=screen;world.first=true
  audio.mode('pause')
  show('replay','<strong>精彩回放　0.5×</strong>'+ui.btn('leaveReplay','返回','mini','close')+'<span><i></i></span>')
}
function leaveReplay(){
  world.first=true;world.draw(game,0,{view:p.view})
  if(clipExit==='pause'){show('pause',ui.paused(game,activeCourt,p,true),'dim');return}
  audio.mode('result',activeCourt);finished()
}
function openSettings(){
  const scroll=panel.querySelector('.scroll')?.scrollTop||0
  show('settings',ui.settings(p))
  panel.querySelector('.scroll').scrollTop=scroll
}
const actions={
  start:pick,studio(){studio(ui.homeList(p)[0],true)},settings:openSettings,
  records(){show('records',ui.records(r))},venues(){show('venues',ui.venues(p))},
  help(){show('help',ui.help())},challenges(){show('challenges',ui.challenges(series))},
  sound(){p.mute=!p.mute;audioSettings();save()},sound2(){actions.sound()},
  pause,resume,quit:home,ready:pick,replay,leaveReplay,
  reload(){location.reload()},
  retry(){
    if(report&&activeSeries){challenge(activeSeries.key);return}
    start(config.mode,activeSeries,true)
  },
  nextGame(){challenge(report.next.key)},
  finish(){game.done=true;game.winner=0;finished()},
  focus:toggleFocus,
  otherTeam(){visiting=!visiting;studio(visiting?Math.max(5,p.rival):ui.homeList(p)[0]||0)},
  add(){
    if(p.three.includes(hero))p.three.splice(p.three.indexOf(hero),1)
    else if(p.three.length<3)p.three.push(hero)
    else {
      const box=document.createElement('div')
      box.id='swapBox'
      box.setAttribute('role','dialog')
      box.setAttribute('aria-label','选择换下的球员')
      box.innerHTML='<div><h3>'+roster[hero].name+' 上场，换下谁？</h3><div class="actions">'+
        p.three.map((id,i)=>'<button class="mini" data-swap="'+i+'">'+roster[id].name+'</button>').join('')+
        '</div>'+ui.btn('closeSwap','取消','mini')+'</div>'
      panel.append(box)
      box.querySelector('button').focus({preventScroll:true})
      return
    }
    studio();if(p.three.length===3)save()
  },
  closeSwap(){$('swapBox')?.remove();$('add')?.focus({preventScroll:true})},
  lead(){
    if(p.mode==='1v1'){
      if(hero===p.rival)p.rival=p.one
      p.one=hero
    }else p.five=hero
    studio();save()
  },
  rival(){if(hero!==p.one){p.rival=hero;studio();save()}},
}
document.addEventListener('pointerdown',()=>{
  if(!document.hidden)audio.unlock()
},{capture:true})
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled||['shoot','drive','pass'].includes(b.id))return
  audio.unlock();audio.event('click')
  const d=b.dataset
  if($('swapBox')){
    if(d.swap!==undefined){
      p.three[+d.swap]=hero
      save();studio()
    }else if(b.id==='closeSwap')actions.closeSwap()
    return
  }
  if(d.back!==undefined){home();return}
  if(d.mode){selectMode(d.mode);save();return}
  if(d.player){yaw=-.08;spin=0;studio(+d.player);return}
  if(d.venue){p.court=+d.venue;home();return}
  if(d.extra){challenge(d.extra);return}
  if(d.pref){
    p[d.pref]=+d.value
    if(d.pref==='view'&&world)world.first=true
    save()
    if(screen==='pause'){
      show('pause',ui.paused(game,activeCourt,p,clip.best.length>0),'dim')
    }else openSettings()
    return
  }
  if(['music','fx','voice','captions'].includes(b.id)){
    p[b.id]=!p[b.id];if(p[b.id]&&b.id!=='captions')p.mute=false
    audioSettings();openSettings();save();return
  }
  actions[b.id]?.()
})
document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.repeat)return
  if(screen==='home'&&e.key==='Enter'&&e.target===document.body){audio.unlock();pick();return}
  if(e.code==='Escape'){
    if($('swapBox'))actions.closeSwap()
    else if(screen==='pause')resume()
    else if(screen==='replay')leaveReplay()
    else if(!playing()&&screen!=='home')home()
  }
})
function interrupt(){
  input.clear();drag=null
  if(screen==='replay')leaveReplay()
  if(['count','game'].includes(screen))pause()
  audio.mode('pause')
}
window.addEventListener('blur',interrupt)
window.addEventListener('pagehide',interrupt)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)interrupt()
  else if(!playing())audio.mode('menu')
})
window.addEventListener('focus',()=>{if(!playing())audio.mode('menu')})
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();interrupt();toast('图形暂时中断，恢复后可继续',3000)})
canvas.addEventListener('webglcontextrestored',()=>{dirty=true;toast('画面已恢复')})


function handleEvents(fast=false){
  const g=game
  for(const e of g.events){
    if(e.type==='score')clip.save(g,e)
    if(fast)continue
    audio.event(e,g)
    if(e.text)flash(e.text,1350)
    const name=roster[g.players[e.player]?.id]?.name||''
    if(e.type==='score'){
      flash((e.style==='dunk'?'入樽！ ':e.style==='layup'?'上篮！ ':'')+name+'  +'+e.pts,1150)
    }else if(e.type==='shoot'&&!e.team&&g.lastShot){
      const s=g.lastShot
      if(s.distance>2.3)flash(s.contest>.38?'强干扰':s.quality>.985?'完美出手！':s.meter<.56?'出手稍早':s.meter>.88?'出手稍迟':'出手不错',590)
    }else if(e.type==='steal'||e.type==='block'||e.type==='rebound'||e.type==='screen'){
      flash(name+' · '+({steal:'抢断',block:'封盖',rebound:'篮板',screen:'挡拆'})[e.type],740)
    }
  }
  g.events.length=0
}
function advance(dt,forceDirection,fast=false){
  const g=game
  if(!g)return
  if(screen==='count'){
    const k=Math.ceil(count)
    if(lastNum!==k){
      const star=roster[g.players[g.control].id]
      hud.classList.toggle('entrance',k>1)
      const label=k>1?'<em>GZ FIVE　/　'+star.pos+'　·　'+star.no+'</em><strong class="ink">'+star.name+'</strong>':'<strong>'+ui.modeNames[g.mode]+'　·　'+courts[activeCourt].name+'</strong>'
      $('countdown').innerHTML=label+'<b>'+k+'</b><small>'+tips[g.mode]+'</small>'
      lastNum=k;audio.event('beep',g)
    }
    count-=dt
    if(count>0)return
    dt=-count;count=0
    hud.classList.remove('entrance')
    show('game');audio.event('go',g);tipEnd=stamp()+4400
    text('bottomnote','按住投篮，指针入绿区时松手')
  }
  if(screen!=='game')return
  carry+=dt
  const dir=forceDirection||input.move()
  while(carry>=1/60&&!g.done){
    input.tick();g.step(1/60,dir)
    clip.sample(g);clip.after(g)
    if(g.events.length)handleEvents(fast)
    carry-=1/60
  }
  if(!fast)audio.tick(g)
  if(g.done)finished()
}
function place(el,pt,dy=0){
  const x=Math.min(w*.95,Math.max(w*.05,pt.x)),y=Math.min(h*.935,Math.max(h*.09,pt.y+dy*h))
  el.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-50%)'
}
function display(g,target){
  const now=stamp()
  const solo=g.solo,off=!g.offense
  const ctrl=g.players[g.control],tag=$('tag'),meter=$('meter')
  text('score0',g.score[0])
  text('score1',solo?g.stats[0].fga:g.score[1])
  text('clock',g.full||g.three?ui.clock(g.clock):g.training?ui.clock(g.time):'VS')
  text('shotclock',g.maxShot?Math.ceil(g.shotClock):'')
  text('state',g.three?(25-g.left)+'/25 球':g.training?'自由训练':(g.full?(g.ot?'加时':('Q'+g.period))+' · ':'抢 11 · ')+(g.needClear?(off?'运出弧线':'等待出线'):off?'我方进攻':'我方防守'))
  const loose=g.flight?.kind==='loose'
  text('shoot',loose?'篮板':off?'投篮':'封盖')
  text('drive',off?'突破':'抢断')
  text('pass',g.n===1?(off?'假投':'协防'):off?'传球':'切人')
  $('pass').hidden=g.three||(!off&&g.n===1)
  $('pad').classList.toggle('def',!off)
  $('drive').classList.toggle('off',ctrl.cool>0)
  meter.hidden=g.charge<0
  if(!meter.hidden){
    meter.lastElementChild.style.left=(g.charge*100)+'%'
    place(meter,world.screen(ctrl.x,ctrl.height+.2,ctrl.z),-.045)
  }
  const feet=world.screen(ctrl.x,0,ctrl.z)
  const obscured=feet.y>h*.785&&feet.x>w*.24&&feet.x<w*.76&&($('line').firstChild||$('bottomnote').textContent)
  tag.hidden=screen==='count'||!!obscured
  text('tag',roster[ctrl.id].name)
  place(tag,feet,.066)
  $('target').hidden=target<0
  if(target>=0){
    const t=g.players[target]
    text('target',roster[t.id].name)
    place($('target'),world.screen(t.x,0,t.z),.054)
  }
  if(now>flashEnd)$('flash').classList.remove('show')
  if(now>lineEnd&&$('line').firstChild)line()
  if(now>tipEnd||g.charge>=0||g.flight||!off)text('bottomnote','')
  $('bottomnote').hidden=!!$('line').firstChild
}
function render(dt){
  if(!world)return
  if(screen==='studio'){
    studioTime+=dt
    if(!drag){yaw+=spin*dt;spin*=Math.exp(-7.3*dt)}
    const talk=studioTime%8.4
    world.studio(studioTime,yaw,focus,portrait,dt,talk>3.8&&talk<4.9?.18+.15*Math.sin(talk*19):.012)
  }else if(screen==='replay'){
    clipTime+=dt*.5
    const idx=Math.floor(clipTime*30)
    if(idx>=clip.best.length){leaveReplay();return}
    const t=(idx+1)/clip.best.length
    world.draw(clip.best[idx],dt,{replay:t})
    panel.querySelector('i').style.transform='scaleX('+t+')'
  }else if(game&&(screen==='game'||screen==='count'||dirty&&['pause','result'].includes(screen))){
    const target=input.target()
    world.draw(game,dt,{target,view:p.view,intro:screen==='count'&&lastNum>1?Math.max(1.001,count):0})
    if(!hud.hidden)display(game,target)
  }
  dirty=false
}
function loop(now){
  requestAnimationFrame(loop)
  const raw=Math.max(0,(now-(lastTime||now))/1000),dt=Math.min(.1,raw)
  lastTime=now
  if(document.hidden)return
  if(screen==='count'||screen==='game')advance(dt)
  if(dirty||['count','game','studio','replay'].includes(screen))render(dt)
  if(world&&screen==='game'&&!p.quality&&raw>0){
    budgetCost+=Math.min(.125,raw);budgetFrames++
    if(budgetFrames>=100){
      const avg=budgetCost/budgetFrames
      const next=avg>.035?Math.max(.63,world.scale-.13):avg<.020?Math.min(1,world.scale+.08):world.scale
      if(world.scale!==next){world.scale=next;world.resize(w,h,p.quality)}
      budgetCost=budgetFrames=0
    }
  }
}
window.hoopsStatus=()=>({screen,mode:game?.mode||p.mode,court:activeCourt,control:game?.control,score:game?.score,
  time:game?.time,charge:game?.charge,offense:game?.offense,players:game?.players.length,hero:screen==='studio'?hero:undefined,
  width:Math.round(size.width),height:Math.round(size.height),draws:world?.renderer.info.render.calls,
  triangles:world?.renderer.info.render.triangles})
if(HOOPS_TEST)window.hoopsTest={
  get game(){return game},get world(){return world},get data(){return {p,r,series,report}},
  step(sec,dir){advance(sec,dir,sec>6);render(.1);lastTime=stamp()}
}
icons();audioSettings();audio.mode('menu')
monitorViewport(resize);home()
if(/^[0-4]-[0-4]$/.test(q.get('duel'))&&q.get('duel')[0]!==q.get('duel')[2]){
  p.mode='1v1';p.one=Number(q.get('duel')[0]);p.rival=Number(q.get('duel')[2]);challenge('duel')
}else if(q.get('player')&&/^[0-4]$/.test(q.get('player'))){studio(+q.get('player'),true);if(screen==='studio')toggleFocus()}
requestAnimationFrame(loop)


import {cashDelta} from './cashShow.js'
import {director,story} from './director.js'
import {quote,rivalStrip,compass,pocket,atlas,roadPrefs,paperCity} from './neighbourhood.js'
import {people,tiles,areas,sectors,bigCity} from './data.js'
import {newGame,act,worth,rank,preview,rent,cost,income,breakdown,cardsFor,rides,upgradeCost,sellPrice,loanLimit,MAX_STOCK,repairCost,canCard} from './econ.js'
import {rollBar,oddsSheet,handRows,chooseTargets,deed,pip} from './tabletop.js'
import {turnPlayer,receipt,journalLine} from './turn.js'
import {World} from './world.js'
import {banter,column} from './banter.js'
import {confetti} from './theatre.js'
import {Voice} from './voice.js'
import {Band} from './music.js'
import {icon as I,btn as B,face as F,roundBtn as R} from './icons.js'
import {fitViewport,monitorViewport} from './viewport.js'

const $=s=>document.querySelector(s),app=$('#app'),stage=$('#stage'),ui=$('#ui'),layer=$('#layer')
const key='gz-deal1-',store=(k,v)=>{try{localStorage.setItem(key+k,JSON.stringify(v));return true}catch{return false}}
const load=(k,f)=>{try{return JSON.parse(localStorage.getItem(key+k))??f}catch{return f}}
const opts={slow:false,holdBills:false,voice:true,fx:true,music:true,raw:true,fast:false,captions:true,eco:false,...load('prefs',{})}
const saveName=bigCity?'city3':'save'
let g=load(saveName,null),records=load('history',[]),best=load('best',0)
if(!g?.players||!g?.opened||g.version!==(bigCity?3:1)||!people[g.hero]||!Array.isArray(g.log)||g.lots?.length!==tiles.length)g=null
let mode=0, ride=0, previousTrack='', fromOdds=false
const dice=()=>g?.mode==='dice'
const modeLabel=v=>v?.version===3?'广州大地图':v?.mode==='dice'?'掷骰局':'选路局'
const slot=v=>bigCity?saveName:v?.mode==='dice'?'diceSave':'routeSave'
const held=()=>load(bigCity?saveName:mode===0?'diceSave':'routeSave',null)
const validRun=v=>v?.players?.length===5 && v.version===(bigCity?3:1) && v.lots?.length===tiles.length && v.phase!=='end' && v.opened && v.log && people[v.hero]
if(g&&validRun(g)&&!load(slot(g),null))store(slot(g),g)
let hero=g?.hero??0,days=bigCity?48:20,difficulty=0,body=false,screen='menu',modal='',tab='',wide=false,busy=false,report='',selection=0,order={},recorded=false,storageOK=true
const band=new Band();band.set(opts)
const fx=n=>band.cue(n)
const world=new World(stage,opts,n=>{if(!modal&&!busy){selection=n;show('place')}},fx,()=>setTimeout(render,0))
const turn=turnPlayer(world,opts,fx)
const voice=new Voice(band,opts,$('#caption'),(i,d)=>{world.pose(i,'talk',d);world.speaker=i;world.talkStart=performance.now();world.talkEnd=world.talkStart+d*1000+420;$('#caption').classList.toggle('talking',screen==='play'&&i===g.hero&&!modal&&world.three&&!opts.eco&&stage.clientHeight>185)})
const film=director(world,opts,band,voice,fx)
world.onZoom=()=>{clearTimeout(world.zoomDelay);world.zoomDelay=setTimeout(()=>store('prefs',opts),300)}
const labelling=i=>quote(i,banter)
let finger=0,rivalID=0,skipShots=false
const wake=document.createElement('button')
wake.className='wake';wake.hidden=true;wake.textContent='轻点恢复声音';app.append(wake)
band.onRecovery=needed=>wake.hidden=!needed
function reconnect(){
 if(!opts.fx&&!opts.voice&&!opts.music)return toast('声音已关闭，可在设置中开启')
 band.reconnect().then(ok=>{
   if(!ok)return toast('音频尚未恢复，稍后可再试一次')
   if(opts.fx)fx('rent');else if(opts.voice)voice.say('start')
   toast('正在试听 · 若无声，请检查控制中心的播放设备',3500)
 })
}
wake.onclick=reconnect
const me=()=>g.players[g.hero],name=i=>people[i].name
const league=['街坊','行家','大亨'],seasons=bigCity?[24,48,72]:[10,20,36]
const logo=`<div class="titlemark"><div class="ribbon"><i></i>广州大生意<i></i></div><h1>发围喇<em>!</em></h1></div>`
let toastT
function toast(s,m=2400){clearTimeout(toastT);$('#toast').textContent=s;$('#toast').classList.add('on');toastT=setTimeout(()=>$('#toast').classList.remove('on'),m)}
function save(){storageOK=store(saveName,g);if(storageOK&&!bigCity)storageOK=store(slot(g),g);if(!storageOK)toast('当前浏览器未能存档，请留在此页完成游戏',3500)}
function scale(){
 const {width:w,height:h}=fitViewport(app)
 app.classList.toggle('side',w>h*1.14&&w>=560||w>=870)
 app.classList.toggle('tiny',h<690)
 app.classList.toggle('short',h<520)
 app.style.setProperty('--unit',Math.min(w/393,h/750,1.25)+'px')
 app.style.setProperty('--art',Math.min(w,h* .64)+'px')
 size()
}
function size(){
 const el=$('#space')
 if(!el)return
 const x=el.offsetLeft,y=el.offsetTop
 app.style.setProperty('--talkX',x+'px');app.style.setProperty('--talkW',el.clientWidth+'px');app.style.setProperty('--talkSize',Math.min(148,el.clientWidth*.29,el.clientHeight*.33)+'px')
 Object.assign(stage.style,{left:x+'px',top:y+'px',width:el.clientWidth+'px',height:el.clientHeight+'px'})
 app.style.setProperty('--edge',(app.clientHeight-y-el.clientHeight+9)+'px')
}
const ro=new ResizeObserver(size)
function sync(){
 ro.disconnect()
 if($('#space')){size();ro.observe($('#space'))}
}
const active=v=>v?' active':''
const heroInfo=i=>`<span class="role" style="--pc:${people[i].color}">${F(i)}<span>${name(i)}</span></span>`
const cashlineFor=p=>'<div class="balance"><span>现金 <b>'+p.cash+' 万</b></span><span>净资产 <b>'+breakdown(g,p.id).total+' 万</b></span></div>'
const cashline=()=>`<div class="balance"><span>手头现金 <b>${me().cash} 万</b></span><span>净资产 <b>${worth(g)} 万</b></span></div>`
function menu(){
 const classic=load('save',null),valid=g&&g.phase!=='end',mute=!opts.music&&!opts.voice&&!opts.fx
 return `<div class="billboard"></div><div class="toolbar">${R('mute',mute?'muted':'sound',mute?'开声音':'静音')}${R('settings','gear','设置')}</div>
 <section class="titlebox">${logo}
 <div class="tagline">${bigCity?'十二街区 · 96 格 · 广州大地图':'经典地图 · 36 格'}</div>
 ${valid?B('continue',I('play')+' 继续做生意 <small>'+modeLabel(g)+' · 第 '+g.day+' 天</small>','mainbtn'):''}
 ${B('new',valid?(dice()?'另开新局':'新开掷骰局 · 保留选路进度'):pip(4)+' 开局做生意',valid?'secondary':'mainbtn')}
 <div class="footlinks">${B('otherCity',I('map')+(bigCity?(classic?.phase&&classic.phase!=='end'?'旧局 · 第'+classic.day+'天':'经典地图'):'96 格大图'))}<i></i>${B('help',I('help')+' 点样玩')}<i></i>${B('records',I('trophy')+' 战绩簿')}</div>
 </section>`
}
function studio(){
 const p=people[hero],prior=held()
 return `<header class="studiohead">${R('home','back','回首页')}<b>拣个老板</b>${R('settings','gear','设置')}</header>
 <div id="space" class="poseSpace">${world.three?B('body',I('rotate')+(body?'看近景':'看全身'),'tag toggle')+B('act',I('sound')+' 打招呼','tag hello'):F(hero)}</div>
 <section class="choices dock">
 <div class="identity"><h2>${p.name}</h2><span><b>${p.skill}</b>${p.desc}</span></div>
 <div class="faces">${people.map((q,i)=>B('hero',F(i)+'<span>'+q.name+'</span>','picker'+active(hero===i),i)).join('')}</div>
 <div class="picks">${bigCity?'':optionRow('玩法','mode',[0,1],mode,['掷骰局','选路局'])}${optionRow('局长','days',seasons,days,bigCity?['24天 快局','48天 标准','72天 长局']:['10天 快局','20天 标准','36天 长局'])}${optionRow('对手','difficulty',[0,1,2],difficulty,league)}</div>
 <div class="studioStart">${validRun(prior)?B('resumeSlot','续玩 · 第 '+prior.day+' 天','secondary'):''}${B('start',mode===0?'掷骰开档':'选路开档','mainbtn')}</div></section>`
}
function optionRow(label,a,values,v,labels){
 return `<div class="seg"><span>${label}</span>${values.map((x,j)=>B(a,labels[j],active(x===v),x)).join('')}</div>`
}
function track(){
 const n=g.news,p=me(),has=people[g.hero],id=p.pos,rk=rank(g).indexOf(g.hero)+1,area=areas[tiles[id].area]
 return `<header class="hud">
  <div class="headinfo">
    ${B('log',F(g.hero)+`<span>${has.name}<small>第 ${rk} 名</small></span>`,'player')}
    ${B('finance',`<span class="num">${p.cash}</span><small>万</small><em>现金</em>`,'cash')}
    <div class="day">第 <strong>${g.day}</strong><small> / ${g.days} 天</small></div>
    ${R('settings','menu','游戏菜单')}
  </div>
  ${wide?'':rivalStrip(g)}
  ${B('news',`${I(n.weather==='晴天'?'sun':'cloud')}<b>${n.weather}</b><span>${g.festival?.name|| (g.upcoming?'明日 · '+g.upcoming.name:n.title)}</span><em>${sectors[n.sector]} ↑35%</em>${I('next')}`,'flash')}
 </header>
 <div id="space" class="mapSpace">${world.three?`<div class="camtools">${R('center','cross','回到当前位置')+R('zoomIn','plus','放大街景')+R('zoomOut','minus','缩小街景')}</div>`:paperCity(g,wide)}
 ${wide?'<div class="location tag">'+I('pin')+' 广州全景</div>':compass(g)}
 ${!wide&&world.three?B('map',atlas(g),'streetMini',0,false,'查看全城'):''}
 </div>`
}
const tabs=(opts,x,a='tab')=>`<div class="tabs">${opts.map(([k,l])=>B(a,l,active(x===k),k)).join('')}</div>`
const nav=()=>`<nav>${B('cards',I('cards')+'手牌 <u>'+me().cards.length+'</u>','',0,g.phase!=='plan'||busy)}
 ${B('finance',I('wallet')+'生意','',0,busy)}
 ${B('log',I('trophy')+'战报','',0,busy)}
 ${B('map',I('map')+'地图','',0,busy)}</nav>`
function actionbar(){
 if(busy)return '<section class="dock waiting liveDock"><section id="liveTurn" aria-live="polite"></section>'+nav()+'</section>'
 const p=me(),c=g.choice,boost=p.shield?'免租':p.hype?'旺场':g.usedCard?'已出牌':''

 if(wide)return `<section class="dock wideBar"><p>${world.three?'拖动画面 · 双指缩放 · 轻点地块查价':'轻点地块查价'}</p>${world.three?`<section class="districts">${areas.map(a=>B('district',a.name,'',a.id)).join('')}</section>`:''}<div>${B('atlas',I('log')+' 商圈名录','secondary')}${B('exitMap',I('back')+' 返回对局','mainbtn')}</div></section>`
 if(c){
   if(dice()&&[0,8,9,10,11].includes(c.card))return '<section class="dock choice targetDock">'+chooseTargets(c)+nav()+'</section>'
   const title=dice()&&['buy','upgrade'].includes(c.kind)?deed(g,c,labelling(c.tile)):null
   return `<section class="dock choice ${c.kind}"><div class="decision">${title||`<div><h3>${c.kind==='auction'?I('bid'):c.kind==='branch'?I('map'):I('shop')} ${c.title}</h3><p>${c.text}</p>${['buy','upgrade'].includes(c.kind)?`<div class="quip">掌柜话　「${labelling(c.tile)}」</div>`:''}</div>`}
   <div class="offers ${c.options.length===3?'threeOffers':''}">${c.options.map((o,j)=>B('choose',`<b>${o.label}</b><small>${o.hint}</small>`,'offer',j,o.disabled)).join('')}</div></div>${nav()}</section>`
 }
 if(dice()&&!g.moves.length){
   if(!rides[ride]||p.cash<rides[ride].fee)ride=0
   return rollBar(g,ride,nav(),pocket(g))
 }
 return `<section class="dock plan">
 <div class="subtitle">${B('log',report?`<span>${report}</span>${I('next')}`:`<span>首日出发，拣间靓铺收租！</span>`,'summary')}<b>${boost}</b></div>
 <div class="routes">${g.moves.map((m,i)=>{
   let t=tiles[m.to],l=g.lots[t.id]
   return B('move',`<span><i>${'ABC'[i]}</i> ${m.label}</span><strong>${t.name}</strong><small class="${l.owner>=0&&l.owner!==g.hero?'danger':''}">${preview(g,m.to)}</small>${m.lap?'<em>过圈 +'+(g.hero===1?38:26)+'</em>':''}`,'ticket',i)
 }).join('')}</div>${nav()}</section>`
}
function render(){
 const play=screen==='play',studioOn=screen==='studio'
 app.dataset.screen=screen;app.classList.toggle('grand',bigCity);app.classList.toggle('rolling',busy);app.classList.toggle('diceMode',play&&dice());app.classList.toggle('overview',wide)
 stage.hidden=!play&&!studioOn||!world.three
 if(!play&&!studioOn)world.hide()
 if(screen==='menu'){band.mode('menu');ui.innerHTML=menu()}
 if(studioOn){
   ui.innerHTML=studio();band.mode('menu')
   world.portrait(hero,body)
 }
 if(play){
   ui.innerHTML=(busy&&previousTrack?previousTrack:track())+actionbar()
   if(busy){
     for(const b of ui.querySelectorAll('.hud button, #space button'))b.disabled=true
     $('#space').insertAdjacentHTML('beforeend',B('skip','跳过 »','tag skip'))
   }
   if(!busy){
     world.board(g,wide)
     const a=tiles[me().pos].area
     band.mode(g.choice?.kind==='auction'?'bid':[0,1,2,3].includes(a)?'old':[4,5,6].includes(a)?'city':'river')
   }
 }
 if(screen==='end'){ui.innerHTML=endPage();band.mode(rank(g)[0]===g.hero?'victory':'loss')}
 sync()
}
function sheet(title,inner,extra=''){
 return `<div class="shade" data-a="close"></div><section class="sheet ${extra}" role="dialog" aria-label="${title}" aria-modal="true"><header><h3>${title}</h3>${R('close','close','关闭')}</header><div class="scroll">${inner}</div></section>`
}
function show(k,t=''){
 modal=k;tab=t;layer.hidden=!k;world.paused=!!k&&!busy
 if(k)world.talkEnd=0
 ui.inert=!!k
 if(!k){layer.innerHTML='';return}
 if(k!=='settings')voice.stop()
 if(k==='finance')tab=t||'shops'
 if(k==='log')tab=t||'rank'
 if(k!=='place')fromOdds=false
 if(k==='help')tab=t||'how'
 layer.innerHTML=popup(k)
}
function refresh(){
 let pos=layer.querySelector('.scroll')?.scrollTop||0
 show(modal,tab)
 if(layer.querySelector('.scroll'))layer.querySelector('.scroll').scrollTop=pos
}
const hint=x=>'<p class="hint">'+x+'</p>',empty=t=>'<div class="empty">'+t+'</div>'
function popup(k){
 switch(k){
 case 'settings':return sheet('街坊设置',
   '<h4>过场速度</h4>'+optionRow('','speed',[0,1,2],opts.fast?2:opts.slow?0:1,['舒展','标准','快进'])+
   '<div class="rowBtns">'+B('recover',I('sound')+' 恢复声音','mainbtn')+B('fxTest','试听收租','secondary')+B('testSound','听粤语','secondary')+'</div>'+
   hint('切回游戏没声音？轻点恢复声音，检查控制中心的 AirPods 输出。')+[
   ['voice','粤语配音','广州话旁白与老友对白'],['raw','老友鬼鬼','开启粗口笑料，关掉更斯文'],['captions','对白字幕','老友讲话时显示原句'],
   ['music','背景音乐','跟街区、暗拍和输赢转场'],['fx','游戏音效','脚步、落槌、收银声'],['holdBills','重要账单等我看完','收付、施工和转手时轻点继续'],['eco','省电模式','降低画面精度和刷新频率']
 ].map(([key,label,sub])=>B(key,`<span>${label}<small>${sub}</small></span><i class="switch ${opts[key]?'on':''}"></i>`,'switchRow')).join('')+
 `<div class="rowBtns">${B('help',I('help')+' 点样玩','secondary')}${screen==='play'?B('quit',I('save')+(storageOK?' 存档退出':' 退出对局'),'secondary') : ''}</div>`+
 hint('游戏进度保存在此浏览器。清理网站数据会清除存档。 · v3.0'))
 case 'replace':return sheet('另开新局？',hint('会替换'+name(held().hero)+'的'+modeLabel(held())+'第 '+held().day+' 天。另一玩法的进度和战绩会保留。')+
 `<div class="rowBtns">${B('close','保留旧局','secondary')}${B('confirmStart','确认开局','mainbtn')}</div>`)
 case 'help':return sheet('点样玩',tabs([['how','玩法'],['money','生意经'],['rules','规则'],['team','制作']],tab)+help())
 case 'records':return sheet('战绩簿',records.length?`<h4>最高净资产　${best} 万</h4>`+records.map(r=>`<div class="item">${heroInfo(r.hero)}<span>${modeLabel(r)} · ${league[r.difficulty]} · ${r.days} 天<small>${r.date}</small></span><b>第 ${r.rank} 名<small>${r.net} 万</small></b></div>`).join(''):empty('还没开过档，等你赚第一桶金！'))
 case 'cards':return sheet('街坊手牌',hint(g.usedCard?'今天已出牌，明天再来。':'出发前可用一张。每四天补一张，最多存五张。')+cashline()+
 (handRows(g)||empty('落在礼物格，或者等街坊派牌。')))
 case 'rival':{
   const p=g.players[rivalID]
   return sheet(people[rivalID].name+'的生意', '<div class="rivalDetail">'+F(rivalID)+'<div><b>'+people[rivalID].skill+'</b><p>'+people[rivalID].desc+'</p></div></div>'+
   cashlineFor(p)+hint('现在位于 '+tiles[p.pos].name+' · '+shops(rivalID).length+' 家铺')+(world.three?B('look','看看街景','secondary',p.pos):'')+directory(t=>g.lots[t.id].owner===p.id))
 }
 case 'roadPrefs':return sheet('岔路怎么走',roadPrefs(g,ride))
 case 'finger':{
   const p=me(),c=cardsFor(g)[p.cards[finger]]
   return sheet(c.name,hint(c.desc)+B('card',g.usedCard?'今日已出牌':canCard(g,finger)?'使用这张牌':'条件未满足','mainbtn',finger,!canCard(g,finger)))
 }
 case 'odds':return sheet('沿途落点',oddsSheet(g,ride))
 case 'place':return sheet(tiles[selection].name,(fromOdds?B('odds',I('back')+' 返回落点','secondary'):'')+place(selection))
 case 'news':return sheet('今日街坊报',(g.festival||g.upcoming?'<h4>'+(g.festival?'今日 · ':'明日 · ')+(g.festival||g.upcoming).name+'</h4>'+hint((g.festival||g.upcoming).desc):'')+`<div class="newsprint"><b>第 ${g.day} 日 · ${g.news.weather}</b><h2>${g.news.title}</h2><p>${g.news.text}。升幅只对今天有效。</p></div>`+hint('看看哪些铺头有着数')+directory(t=>t.price&&(t.area===g.news.area||t.sector===g.news.sector)))
 case 'atlas':return sheet('广州商圈名录',areas.map(a=>`<h4>${a.tag} · ${a.name}</h4>${hint(a.desc)}${directory(t=>t.area===a.id)}`).join(''))
 case 'finance':return sheet('我的生意',cashline()+tabs([['shops','铺头'],['stocks','股票'],['loan','银行']],tab)+finance())
 case 'log':return sheet('生意战报',tabs([['rank','身家榜'],['money','收支'],['journal','流水账'],['auction','暗标']],tab)+ledger())
 case 'order':return sheet(order.title,hint(order.description)+cashline()+`<div class="rowBtns">${B('cancelOrder','再想想','secondary')}${B('confirmOrder','确认'+order.label,'mainbtn')}</div>`)
 case 'bidResult':{
   const e=g.log.filter(e=>e.type==='auction').at(-1)
   const reveal=dice()&&!opts.fast
   return sheet('开标喇！','<div class="bidWrap '+(reveal?'unseal':'')+'"><h4>'+e.text+'</h4>'+bids(e)+'</div>'+B('close',screen==='end'?'睇成绩':'继续做生意','mainbtn'))
 }
 }
}
function bids(e){
 return e.bids.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]||Number(b[1]===e.winner)-Number(a[1]===e.winner)).map(([v,i],j)=>`<div class="item bidRow ${i===e.winner?'winner':''}" style="--j:${4-j}">${heroInfo(i)}${i===e.winner?'<b>中标</b>':''}<strong>${v?v+' 万':'无出价'}</strong></div>`).join('')
}
function help(){
 if(tab==='how')return `<h4>五个老友，收工斗身家</h4><p>你选一位老板，另外四位由电脑控制。最后一天结账，净资产最高就赢。每人每天都有机会出手。</p>
 <h4>① 先看今日行情</h4><p>点天气栏，找出热卖行业和旺区。查看每笔钱可点「战报 → 收支」。出发前可以打手牌、升级铺头、炒股或借钱。</p>
 <h4>② 掷骰局，拣架车再掷</h4><p>步行免费掷 1 颗，单车 3 万掷 2 颗，专车 7 万掷 3 颗。点「看落点」比较买铺和交租机会。点一下掷骰子，或者按住按钮摇骰、松手掷出。摇多久都不改变几率。</p>
 <p>首日手牌里有遥控骰，指定 1 至 6 点即刻行。调头令让对手下次倒走，拦路桩能把对手拦在你的旺铺前。路过不交租，停下才算。</p>
 ${bigCity?'<h4>96 格广州大地图</h4><p>72 格主环，途经三个岔口。永庆坊、琶洲、南沙渔港各自以 8 格支线换掉 4 格主路。轻点路牌查看预估，亦可到岔口再选。地图可切换至经典版，进度分开保存。</p><h4>围蔽、修缮与护铺</h4><p>街坊卡铺有工程牌。二级起能选街坊老店或游客旺铺。收到施工告示后留意反制机会，也可从生意面板提前修复。</p>':'<p>选路局从 A、B、C 三张车票指定去处。经典图的两种玩法各自存档。</p>'}
 <h4>③ 抢铺、收租、埋单</h4><p>自己的铺每天有营业额。回店可多赚一笔，现场升级再打七五折。第 2 天起每四天一次暗拍，大家一起出价，同价抽签。</p>
 <h4>④ 转转广州</h4><p>横拖转视角，双指缩放，点格子查地价。打开地图可拖动整座城。每次决定都自动存档。</p>`
 if(tab==='money')return `<h4>净资产怎么算？</h4><p>现金 ＋ 物业估值 ＋ 股票市值 − 欠款。铺头按原价入账，装修按基础费用的 85% 计入。急售只能拿回估值的 75%。</p>
 <h4>隔篱开多间</h4><p>同区拥有至少两间铺，租金和营业额都多 30%。当天热卖行业 +35%，旺区 +30%，可以叠加。</p>
 <h4>想翻盘，先留返现金</h4><p>刚买的铺有一晚保护。一级铺可能被顶手帖买走，升级就保得住。借款上限 120 万，每晚按欠款收 3% 利息，向上取整。收租前先算算够不够钱供楼。</p>`
 if(tab==='rules')return `<h4>环线和手牌</h4><p>${bigCity?"顺行绕完一圈":"净前行满 36 格"}领 26 万，南沙仔领 38 万。地铁和直达不算里程。每日可用一张牌，逢第 5、9、13 天等补牌。净资产并列先比现金，再按选角顺序。</p>`+cardsFor(bigCity||screen==='menu'||screen==='studio'&&mode===0?{mode:'dice'}:screen==='studio'?{}:g).map(c=>`<div class="item"><i class="stamp">${c.icon}</i><span>${c.name}<small>${c.desc}</small></span></div>`).join('')
 return `<h4>发围喇！广州大生意</h4><p>五个老友，一座架空广州。街区位置、店铺和价钱经过游戏化处理。全程使用虚拟货币。</p>
 <h4>街坊电台</h4><p>粤语合成配音，配器随老城、江畔和新城转换。可在设置里单独关闭音乐、粗口和字幕。</p>
 <h4>制作资料</h4><p>三维引擎 Three.js，字体马善政及 Barlow Condensed。角色依照五张照片重建，侧面与身材由美术推定。头像、对白及场景仅供游戏演出。</p><p><a href="./studio.html" target="_blank" rel="noopener">3.0 制作流程与六段实录 ↗</a></p><p><a href="./THIRD-PARTY.txt" target="_blank" rel="noopener">开源许可与鸣谢 ↗</a></p>`
}
function directory(filter){
 return tiles.filter(filter).map(t=>B('tile',`<b>${t.name}</b><span>${preview(g,t.id)}</span>${I('next')}`,'item',t.id)).join('')
}
function place(i){
 const t=tiles[i],a=areas[t.area],l=g.lots[i],m=g.moves.findIndex(m=>m.to===i)
 return `<h4>${a.tag} · ${a.name}${t.price?' / '+sectors[t.sector]:''}</h4><p>${a.desc}</p><div class="streetQuote">「${labelling(i)}」</div>
 ${g.players.some(p=>p.pos===i)?hint('正在这里　'+g.players.filter(p=>p.pos===i).map(p=>name(p.id)).join('、')):''}
 ${t.price?`<div class="newsprint"><b>${l.owner<0?'空置待售 · 售价 '+cost(g,i)+' 万':name(l.owner)+'的 '+l.level+' 级铺'}</b>
 <p>今日营业额 ${income(g,i)} 万　收租 ${rent(g,i)} 万</p><b>${siteInfo(l)}</b></div>`:''}
 ${g.blocks?.some(b=>b.tile===i)?hint('拦路桩 · '+name(g.blocks.find(b=>b.tile===i).owner)+'设置，首次拦下过路对手后消失。'):''}
 ${hint('到达效果　'+preview(g,i))}
 ${g.phase==='plan'&&m>=0?B('move','拣 '+('ABC'[m])+' · '+g.moves[m].label+'到这里','mainbtn',m):''}
 ${world.three?B('look',I('cross')+' 定位街景','secondary',i):''}`
}
function siteInfo(l){
   if(!bigCity||!l)return ''
   return [l.style==='street'?'游客旺铺':l.style==='steady'?'街坊老店':'',l.shield?'已加固':'',l.notice?'围蔽预告':'',l.closedUntil>=g.day?'围蔽剩 '+(l.closedUntil-g.day+1)+' 天':''].filter(Boolean).join(' · ')
}
const shops=i=>tiles.filter(t=>g.lots[t.id].owner===i)
function finance(){
 const p=me(),a=g.phase==='plan'
 const msg=a?'':hint('当前先完成选择，下次出发前再交易。')
 if(tab==='shops')return msg+hint('每天合计营业额 '+shops(g.hero).reduce((n,t)=>n+income(g,t.id),0)+' 万 · 同区两店起加成 30%')+
 (shops(g.hero).map(({name,id,area})=>{
   const u=upgradeCost(g,id),l=g.lots[id],repair=bigCity?repairCost(g,id):0
   return `<div class="shopline"><div><strong>${name}　<em>${'★'.repeat(g.lots[id].level)}</em></strong><small>${areas[area].name} · 日赚 ${income(g,id)} 万 · 租 ${rent(g,id)} 万</small><small>${siteInfo(l)}</small></div>
   <div class="rowBtns">${B('sell','卖 '+sellPrice(g,id)+' 万','sell smallbtn',id,!a)}${repair?B('repair','修 '+repair+' 万','smallbtn',id,!a||p.cash<repair):B('upgrade',u?'升 '+u+' 万':'已满级','smallbtn',id,!a||!u||p.cash<u||!!l.notice||l.closedUntil>=g.day)}</div></div>`
 }).join('')||empty('未有铺头。落在空铺就能开第一间。'))
 if(tab==='stocks')return msg+hint('每日开市重新定价，每个行业最多 8 股。点 − 卖出一股，点 ＋ 买入一股。')+
 sectors.map((s,i)=>`<div class="item price"><span>${s} <small>${p.stocks[i]} 股 · 市值 ${p.stocks[i]*g.prices[i]} 万</small></span><b>${g.prices[i]} 万<small class="${g.changes[i]<0?'danger':'up'}">${g.changes[i]>0?'+':''}${g.changes[i]}</small></b>${B('stockDown',I('minus'),'secondary',i,!a||!p.stocks[i],'卖一股'+s)}${B('stockUp',I('plus'),'smallbtn',i,!a||p.stocks[i]>=MAX_STOCK||g.prices[i]>p.cash,'买一股'+s)}</div>`).join('')
 const n=Math.min(p.debt,p.cash)
 return msg+`<div class="newsprint"><b>借款余额 ${p.debt} 万</b><p>今晚利息 ${Math.ceil(p.debt*.03)} 万　还能借 ${loanLimit(g)} 万</p></div>`+
 hint('借款每晚计息 3%，向上取整。付不起租时会依次卖股、借钱、卖铺，差额挂账。')+
 `<div class="rowBtns">${B('loan','还 '+n+' 万','secondary',-n,!a||!n)}${B('loan','借 '+Math.min(30,loanLimit(g))+' 万','mainbtn',Math.min(30,loanLimit(g)),!a||!loanLimit(g))}</div>`
}
function chart(){
 if(!g.history.length)return ''
 let all=g.history.flatMap(v=>v.worth),min=Math.min(...all),max=Math.max(...all)
 return `<div class="chart"><small>每日净资产　${min} – ${max} 万</small><svg viewBox="0 0 300 72">${[5,35,65].map(y=>`<path d="M2 ${y}H298" stroke="#376655" fill="none"/>`).join('')}${people.map(p=>`<polyline points="${g.history.map((v,i)=>(3+i*294/Math.max(1,g.history.length-1))+','+(65-60*(v.worth[p.id]-min)/Math.max(1,max-min))).join(' ')}" stroke="${p.color}" stroke-width="${p.id===g.hero?4:2}" stroke-linecap="round" fill="none"/>`).join('')}</svg></div>`
}
function leader(){
 return rank(g).map((id,i)=>{
   const p=g.players[id],s=breakdown(g,id)
   return `<div class="leader item ${id===g.hero?'you':''}"><b>${i+1}</b>${F(id)}<span><em style="background:${people[id].color}"></em>${name(id)}${id===g.hero?' · 我':''}<small>现金 ${s.cash}　铺 ${s.lots}　股 ${s.stocks}　债 ${s.debt}</small></span><strong>${s.total}<small>万</small></strong></div>`
 }).join('')
}
// Reconstruct the rolling statement from the same signed amounts shown in the street.
function statement(){
 let total=me().cash
 const days=new Map()
 for(let i=g.log.length-1;i>=0;i--){
   const e=g.log[i],delta=cashDelta(g,e)
   if(!delta)continue
   if(!days.has(e.day))days.set(e.day,{end:total,items:[]})
   const d=days.get(e.day)
   const reason=e.type==='rent'?tiles[e.tile].name+' · ':e.type==='roll'?'车费 · ':''
   d.items.push('<div class="posting"><span>'+reason+e.text+'</span><b class="'+(delta>0?'up':'danger')+'">'+(delta>0?'+':'−')+Math.abs(delta)+' 万</b><small>现金 '+(total-delta)+' → '+total+' 万</small></div>')
   total-=delta;d.start=total
 }
 return cashline()+(days.size?[...days].map(([day,d],i)=>'<details '+(i?'':'open')+'><summary>第 '+day+' 天　'+d.start+' → '+d.end+' 万</summary>'+d.items.join('')+'</details>').join(''):empty('第一笔交易会记在这里。'))
}
function ledger(){
 if(tab==='money')return statement()
 if(tab==='rank'){
   const gap=worth(g,rank(g)[0])-worth(g)
   const note=g.days-g.day<7?hint(gap?'还差 '+gap+' 万追上榜首。街口收租、争取经营权或卖股周转，留意今晚利息。':'你的身家已在榜首。留现金防付租，别让借款利息吃掉优势。'):''
   return note+leader()+chart()+hint('身家按现金、铺头估值及股票市值合计，再扣欠款。金额单位为万。')
 }
 if(tab==='auction')return g.log.filter(x=>x.type==='auction').reverse().map(e=>`<details><summary>第 ${e.day} 天　${e.text}</summary>${bids(e)}</details>`).join('')||empty('第 2 天起每隔四天，收工前暗拍。')
 let day=0
 return g.log.slice().reverse().map(e=>{
   const header=day!==e.day?`<h4>第 ${e.day} 天</h4>`:''
   day=e.day
   return header+`<div class="note ${e.id===g.hero||e.other===g.hero?'mine':''}"><i style="background:${people[e.id]?.color||'#777'}"></i>${journalLine(e)}</div>`
 }).join('')
}
function endPage(){
 const [title,saying]=column(g,worth(g))
 const r=rank(g),pos=r.indexOf(g.hero)+1,p=me(),s=breakdown(g),v=p.stats
 return `<section class="finish scroll"><div class="finishTitle">${I('trophy')}<h2>${pos===1?'发围喇！':'埋单喇！'}</h2><p>${league[g.difficulty]}场 · ${g.days} 天　${name(g.hero)}第 ${pos} 名</p></div>
 <div class="finalNet"><small>你的净资产</small><b>${s.total}</b> 万<p>营业 ${v.business}　收租 ${v.rentIn}　付租 ${v.rentOut}　中标 ${v.auctions} 次</p></div>
 <div class="blurb"><b>街坊封你做「${title}」</b><p>${saying}</p></div>
 ${leader()}${chart()}
 <div class="rowBtns">${B('log','睇账单','secondary')}${B('home','返首页','secondary')}${B('again','再来一铺','mainbtn')}</div></section>`
}
function start(){
 voice.stop()
 g=newGame({hero,days,difficulty,seed:Date.now(),mode:mode===0?'dice':'route'});ride=0
 recorded=false;wide=false;report='';save()
 screen='play';show('');render();fx('deal')
 voice.say('start')
}
function finish(){
 if(recorded)return
 recorded=true
 records.unshift({version:g.version,mode:g.mode,hero:g.hero,difficulty:g.difficulty,days:g.days,rank:rank(g).indexOf(g.hero)+1,net:worth(g),date:new Date().toLocaleDateString('zh-CN')})
 records.length=Math.min(50,records.length)
 best=Math.max(best,worth(g));store('best',best);store('history',records)
}
function perform(a,keep=false){
 const volatile=screen==='play',returnTab=tab
 if(volatile)previousTrack=track()
 const cash=me().cash
 const before=g.phase,events=act(g,a)
 if(!events.length&&g.phase===before){toast('这一步暂时行唔通');return}
 save()
 if(g.phase==='end')finish()
 const watch=!opts.fast&&screen==='play'&&(!keep||['upgrade','sell','loan','repair'].includes(a.type))&&!document.hidden
 const shots=watch?story(g,events,cash):[]
 if(!keep||shots.length)show('')
 skipShots=false
 const self=g.hero,who=events.filter(e=>e.id===self||e.other===self)
 const by=type=>who.find(e=>e.type===type),bid=events.find(e=>e.type==='auction')
 let event=bid||by('rent')||by('sell')||by('buy')||by('upgrade')||by('order')||by('luck')||by('card')||by('stock')||by('loan')||by('bonus')||by('income')||by('move')
 let topic=event?.type,whoId=self
 if(topic==='rent'&&event.id===self)topic=event.amount?'pay':'card'
 if(topic==='luck')topic=event.amount<0?'pay':'bonus'
 if(by('order')?.other===self&&topic==='order')topic='pay'
 if(topic==='auction')topic='bid'
 const paid=topic==='pay'||(bid&&bid.winner!==self)
 const walking=events.some(e=>e.type==='move'||e.type==='roll')
 if(event)report=event.text
 if(by('income')&&!bid&&event?.type!=='income')report+=' · 营业 +'+by('income').gross+'万'
 if(g.phase==='plan'&&a.type==='card'&&g.usedCard)report='已出牌 · '+(by('card')?.text||'手牌生效')
 const done=()=>{
   busy=false
   previousTrack=''
   if(g.phase==='end')screen='end'
   render()
   if(keep&&!shots.length)refresh()
   else if(screen==='play'&&dice()&&!bid&&(!shots.length||skipShots)){
     receipt($('#space'),g,events)
     if(cash!==me().cash) $('.cash')?.classList.add(cash>me().cash?'debit':'credit')
   }
   if(screen==='end'){
     const win=rank(g)[0]===self
     if(!bid)voice.say(win?'win':'lose',self);fx(win?'win':'lose')
     if(bid)show('bidResult')
     return
   }
   if(bid){
     show('bidResult');fx(bid.winner===self?'win':'negative')
     if(bid.winner>=0)voice.say('bid',bid.winner)
   }else if(g.choice?.kind==='auction'){
     fx('auction');voice.say('auction')
   }else if(shots.length||skipShots){
     if(keep&&screen==='play')show('finance',returnTab)
   }else if(!keep){
     fx(paid?'negative':({buy:'buy',upgrade:'upgrade',rent:'rent',card:'card',sell:'cash',move:'turn',order:'cash'})[topic]||'deal')
     const words=['rent','pay','buy','sell','card','upgrade']
     if(words.includes(topic))voice.say(topic,whoId)
     else if(g.choice?.kind==='luck')voice.say('luck')
     else if(me().cash<22&&g.phase==='plan')voice.say('low')
     else if(g.day%4===3&&by('income'))voice.say('news')
     else if(topic==='move'&&Math.random()<.23)voice.say('move')
     else if(topic==='bonus')voice.say('cash')
   }else{fx(cash>me().cash?'pay':'cash');if(topic==='sell')voice.say('sell',self)}
   world.pose(self,paid?'lose':g.choice?.kind==='auction'?'bid':['buy','rent','upgrade','sell'].includes(topic)?'win':'idle',1.32)
   if(!keep&&!dice()&&event&&['rent','sell','order'].includes(event.type))toast(event.text)
   if(!shots.length&&!keep&&!paid&&!bid&&['buy','rent','upgrade','bonus','sell'].includes(topic))confetti($('#space'))
 }
 const afterTravel=()=>{
   if(!shots.length||skipShots||document.hidden)return done()
   world.board(g,false)
   film.play(g,shots,done)
 }
 if(shots.length||walking&&(world.three||dice())){
   busy=true;wide=false;voice.stop();world.talkEnd=0
   render()
   // A decision at the counter can end the day. Finish showing the purchase
   // before moving the other four players, so their rent has a visible cause.
   const firstRival=events.findIndex(e=>e.type==='move'&&e.id!==self)
   const firstCut=firstRival>0&&!events.some(e=>e.id===self&&e.type==='move')
     ? shots.filter(s=>events.indexOf(s.e)<firstRival&&s.e.id===self&&!['income','auction'].includes(s.e.type)) : []
   if(firstCut.length&&firstCut.every((s,i)=>shots[i]===s)){
     const later=shots.slice(firstCut.length)
     world.updateProperties()
     film.play(g,firstCut,()=>{
       if(skipShots||document.hidden)return done()
       turn.play(g,events,()=>{
         if(skipShots||document.hidden||!later.length)return done()
         world.board(g,false)
         film.play(g,later,done)
       })
     })
   }else if(walking)turn.play(g,events,afterTravel);else afterTravel()
 }else done()
}
function endPlayback(){
 if(!busy)return
 skipShots=true;turn.skip();film.stop()
}
function handle(a,x){
 const i=Number(x),move=(type,n)=>perform({type,i,n})
 if(busy){if(a==='hold')film.toggle();if(a==='skip')endPlayback();return}
 if(a==='skip')return
 if(a==='close'){
   const winnerSpeech=modal==='bidResult'&&screen==='end';show('');if(winnerSpeech)voice.say(rank(g)[0]===g.hero?'win':'lose',g.hero);return
 }
 if(['settings','help','records','finance','log','cards','news','atlas'].includes(a)){
   if(a==='cards'&&g?.phase!=='plan')return
   show(a);if(a==='news')voice.say('news');return
 }
 if(a==='tab'){show(modal,x);return}
 if(a==='mute'){
   const mute=opts.music||opts.voice||opts.fx
   opts.voice=opts.fx=opts.music=!mute;band.set(opts);store('prefs',opts);render()
   if(mute)voice.stop();else voice.preload()
   return
 }
 if(Object.prototype.hasOwnProperty.call(opts,a)){
   opts[a]=!opts[a];store('prefs',opts);band.set(opts)
   if(!opts.voice||!opts.captions||a==='raw')voice.stop()
   if(opts.voice)voice.preload()
   if(screen==='menu')render()
   refresh()
   return
 }
 switch(a){
 case 'otherCity':location.href=bigCity?'?classic=1&v=3.0.0':'?v=3.0.0';break
 case 'speed':opts.fast=i===2;opts.slow=i===0;store('prefs',opts);refresh();break
 case 'finger':if(g.phase==='plan'){finger=i;show('finger')}break
 case 'rival':rivalID=i;show('rival');break
 case 'roadPrefs':if(g.phase==='plan'&&bigCity)show('roadPrefs');break
 case 'routeSet':perform({type:'branch',i});break
 case 'recover':reconnect();break
 case 'fxTest':if(opts.fx)fx('rent');else toast('请先开启游戏音效');break
 case 'new':mode=0;case 'again':screen='studio';body=false;show('');render();fx('select');voice.say('hello',hero);break
 case 'body':body=!body;render();break
 case 'act':world.studioAngle=0;voice.say('hello',hero,people[hero].line);break
 case 'hero':hero=i;render();fx('select');voice.say('hello',hero,people[hero].line);break
 case 'days':days=i;render();break
 case 'difficulty':difficulty=i;render();break
 case 'mode':mode=i;render();break
 case 'start':if(validRun(held()))show('replace');else start();break
 case 'confirmStart':start();break
 case 'testSound':if(!opts.voice)toast('请先开启粤语配音');else voice.say('start');break
 case 'resumeSlot':if(!validRun(held()))break;g=held();save()
 case 'continue':if(g){mode=dice()?0:1;ride=0;hero=g.hero;days=g.days;difficulty=g.difficulty;wide=false;screen='play';report='接住上局，继续搵钱！';render();fx('deal')}break
 case 'quit':save()
 case 'home':voice.stop();show('');wide=false;screen='menu';render();break
 case 'ride':if(!dice()||g.phase!=='plan'||g.moves.length||!rides[i]||me().cash<rides[i].fee)break
   ride=i;fx('select');render();if(modal==='odds')show('odds');break
 case 'odds':if(dice()&&g.phase==='plan'&&!g.moves.length)show('odds');break
 case 'roll':if(i===g.day&&dice()&&g.phase==='plan'&&!g.moves.length){wide=false;perform({type:'roll',i:ride,day:i})}break
 case 'card':case 'move':case 'choose':wide=false;move(a);break
 case 'stockDown':case 'stockUp':perform({type:'stock',i,n:a==='stockUp'?1:-1},true);break
 case 'repair':{
   order={label:'修缮',title:'修缮 · '+tiles[i].name,tab,description:'支付 '+repairCost(g,i)+' 万修缮铺位。',action:{type:'repair',i}}
   show('order');break
 }
 case 'upgrade':case 'sell':case 'loan':{
   const label=a==='upgrade'?'升级':a==='sell'?'卖铺':i>0?'借入':'还款'
   order={label,title:label+(a==='loan'?'确认':' · '+tiles[i].name),tab,
   description:a==='upgrade'?'花 '+upgradeCost(g,i)+' 万升至 '+(g.lots[i].level+1)+' 级。':a==='sell'?'按估值的 75% 卖出，只能收回 '+sellPrice(g,i)+' 万。':label+Math.abs(i)+' 万，今晚利息为 '+Math.ceil((me().debt+i)*.03)+' 万。',
    action:{type:a,i,n:i}}
   show('order');break
 }
 case 'confirmOrder':if(bigCity&&order.action.type==='upgrade')perform(order.action);else{show('finance',order.tab);perform(order.action,true)}break
 case 'cancelOrder':show('finance',order.tab);break
 case 'map':case 'exitMap':voice.stop();world.talkEnd=0;wide=a==='map';render();break
 case 'tile':fromOdds=modal==='odds';selection=i;show('place');break
 case 'look':show('');if(wide){wide=false;render()}world.focus(i);break
 case 'district':{const target=tiles.filter(t=>t.area===i)[bigCity?3:2];world.focus(target.id,true);world.goal.set(target.x*.94,.25,target.z*.94);world.zoom=bigCity?4.6:2.42;$('.location').innerHTML=I('pin')+areas[i].tag+' · '+areas[i].name;break}
 case 'center':world.focus(me().pos,wide);if(wide)$('.location').innerHTML=I('pin')+'广州全景';break
 case 'zoomIn':case 'zoomOut':world.setZoom(world.zoom*(a==='zoomIn'?1.3:1/1.3));break
 }
}
let shaking=null
function release(){
 if(!shaking)return
 clearInterval(shaking.timer)
 clearTimeout(shaking.delay)
 shaking.overlay?.remove()
 shaking.button.classList.remove('windup')
 shaking=null
}
app.addEventListener('pointerdown',e=>{
 band.unlock();voice.preload()
 const b=e.target.closest('[data-a=roll]')
 if(!b||busy||shaking||e.isPrimary===false||e.button!==0)return
 b.classList.add('windup')
 const timer=setInterval(()=>{if(!b.isConnected)return release();fx('dice')},440)
 const delay=setTimeout(()=>{
   if(!shaking||shaking.button!==b||!b.isConnected)return release()
   const el=document.createElement('div')
   el.className='tossHold';el.innerHTML='<div class="cup">'+Array.from({length:rides[ride].count},(_,j)=>pip([4,6,3][j])).join('')+'</div><b>松手掷骰！</b>'
   $('#space').append(el);shaking.overlay=el
 },270)
 shaking={timer,button:b,delay}
},{passive:true})
for(const ev of ['pointerup','pointercancel','blur','pagehide'])window.addEventListener(ev,release)
app.addEventListener('contextmenu',e=>{if(e.target.closest('[data-a=roll]'))e.preventDefault()})
app.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(!b||b.disabled)return
 if(b.classList.contains('shade')&&e.target!==b)return
 band.unlock();fx('tap');handle(b.dataset.a,b.dataset.i)
})
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!busy){if(modal)show('');else if(wide)handle('exitMap');else if(screen==='studio')handle('home');else if(screen==='play')show('settings')}
})
window.addEventListener('portrait-unavailable',()=>toast('人像纹理未下载成功，网络恢复后请刷新，进度会保留。',6500))
window.addEventListener('pagehide',()=>{voice.stop();endPlayback()})
document.addEventListener('visibilitychange',()=>{if(document.hidden){release();voice.stop();endPlayback()}})
window.dealStatus=()=>({mode:g?.mode||'route',ride,screen,modal,hero,day:g?.day,days:g?.days,phase:g?.phase,cash:g&&me().cash,choice:g?.choice?.kind,busy,three:!!world.three,wide,voice:!!voice.buffer,draw:world.r?.info.render.calls})
if(DEAL_TEST)window.lab={world,band,voice,opts,state:()=>g,handle,render,perform}
monitorViewport(scale)
show('');render();document.fonts.ready.then(sync)

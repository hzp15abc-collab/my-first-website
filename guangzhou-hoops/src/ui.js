import {icon} from './icons.js'
import {courts,roster} from './roster.js'
export const modeNames={'1v1':'单挑','3v3':'街头','5v5':'全场',clutch:'绝杀时刻',three:'三分大赛',training:'自由训练'}
const num=n=>('0'+n).slice(-2)
export const clock=s=>num(Math.floor(Math.ceil(s)/60))+':'+num(Math.ceil(s)%60)
export const header=(title,tag,rest='')=>`<header><button class="round" data-back aria-label="返回">${icon('back')}</button><h2>${title}</h2><small>${tag}</small><span class="spacer"></span>${rest}</header>`
export const loading=(msg,tips)=>`<span class="ink">${msg}</span><div class="bar"></div><p>${tips}</p>`
export const btn=(id,name,cls='mini',i)=>`<button class="${cls}" id="${id}">${i?icon(i):''}${name}</button>`
const levels=['街坊','高手','职业']
const switches=[['music','背景音乐'],['fx','球场音效'],['voice','普通话解说 · 粤语对白'],['captions','对白字幕']]
const choices=(key,list,value)=>list.map((label,i)=>`<button class="mini ${value===i?'on':''}" data-pref="${key}" data-value="${i}">${label}</button>`).join('')
function option(key,label,items,opts){
  return `<div class="row"><span>${label}</span><div class="choices">${choices(key,items,opts[key])}</div></div>`
}
export function settings(p){
  return header('设置','OPTIONS')+`<div class="scroll">
    ${option('difficulty','比赛难度',levels,p)}
    ${option('quality','画面清晰度',['自动','省电','高清'],p)}
    ${option('view','镜头',['智能','底线','转播'],p)}
    ${switches.map(([key,label])=>`<div class="row"><span>${label}</span>${btn(key,p[key]?'已开启':'已关闭','mini '+(p[key]?'on':''))}</div>`).join('')}
    <p class="note">${p.mute?'当前静音。点击主画面喇叭恢复声音。 ':''}解说使用设备本地普通话和粤语语音。缺少对应语音时可看字幕。省电档会降低渲染分辨率。</p></div>`
}
export function venues(p){
  return header('选择球场','GUANGZHOU')+`<div class="grid">${courts.map((c,i)=>`<button data-venue="${i}" class="tile ${p.court===i?'selected':''}" style="background-image:url('assets/gym${i}.webp')"><span class="num">0${i+1} / ${c.tag}</span>${p.court===i?'<span class="check">'+icon('check')+'</span>':''}<h3>${c.name}</h3><small>${c.desc}</small></button>`).join('')}</div>`
}
export const extra=[
 ['three','三分大赛','60 秒 · 5 个点位 · 花球双分','25','3PT CONTEST'],
 ['clutch','绝杀时刻','最后 24 秒 · 落后 2 分','24″','CLUTCH'],
 ['streak','连胜挑战','半场 3 对 3 · 对手逐级变强','∞','WIN STREAK'],
 ['league','广州联赛','三场小组赛 · 四强赛 · 决赛','5V5','GZ LEAGUE'],
 ['training','自由训练','不限时 · 自由练习投篮和突破','01','PRACTICE'],
 ['duel','兄弟内战','任选两位老友，半场分高下','VS','RIVALRY']
]
export const stages=['小组赛 · 第一场','小组赛 · 第二场','小组赛 · 第三场','半决赛','总决赛']
export function challenges(progress){
  return header('挑战赛','CHALLENGES')+`<div class="grid tilegrid">${extra.map(([key,name,desc,n,tag],i)=>`<button data-extra="${key}" class="tile" style="--art:url(assets/gym${[1,3,2,3,0,2][i]}.webp)">
  <span class="num">${tag}</span><b class="big">${n}</b><h3>${name}</h3><small>${progress[key]?(key==='league'?'继续 · '+stages[progress[key].step]:'继续 · 已连胜 '+progress[key].step+' 场'):desc}</small></button>`).join('')}</div>`
}
const rules=[
 ['左手移动，右手出招','拖动左下摇杆，绿色脚圈是你。按住投篮，在指针进入绿色区时松手。轻点也可以快速投篮。'],
 ['突破和扣篮','向空当推摇杆，同时点突破。贴近篮筐再投篮，球员按距离、体力和冲刺状态上篮或扣篮。'],
 ['传球和挡拆','点传球找空位，按住滑向队友可指定目标，划回原点取消。长按不动叫队友掩护。接球后自动切人。'],
 ['防守和篮板','防守时用切人、抢断、封盖。贴住对手可干扰出手。篮板落下时，抢占位置再起跳。'],
 ['半场 · 1V1 和 3V3','先得 11 分获胜，线内 1 分，线外 2 分。每攻 12 秒。防守抢到球先出三分线。单挑可用假动作。'],
 ['全场 · 5V5','每节 2 分钟，共 4 节，每攻 24 秒。平局加时先得分胜。街坊难度无人操作会协助向前推进。'],
 ['换阵容','先在首页选模式，进更衣室调整球员。3V3 点替补换人上场，5V5 可指定开场持球人。兄弟内战可以指定另一位老友当对手。'],
 ['电脑操作','WASD 或方向键移动，J 投篮，K 传球，L 突破。防守时对应封盖、切人和抢断。Esc 暂停。']
]
export function help(){
  return header('怎么玩','PLAYBOOK')+`<div class="scroll"><div class="rows">${rules.map(([k,v])=>`<div class="rule"><strong>${k}</strong>${v}</div>`).join('')}</div></div>`
}
export function records(r){
  return header('我的战绩','CAREER')+`<div class="scroll"><div class="metricsGrid">${[['比赛场次',r.games],['总胜场',r.wins],['最长连胜',r.record],['三分赛最高分',r.three]].map(([s,n])=>`<div class="metric">${s}<b>${n}</b></div>`).join('')}</div>
   <div class="row"><span>最近比赛</span><span>联赛冠军 × ${r.titles}</span></div>
   ${r.last.length?r.last.map(x=>`<div class="row"><small>${x.name}</small><span>${courts[x.court].name}</span><strong style="color:${x.win?'var(--teal)':'var(--sun)'}">${x.label}</strong></div>`).join(''):'<div class="note">打完一场比赛，这里就有你的第一份战报。</div>'}
   <p class="note">战绩保存在当前浏览器中。自由训练不计入战绩。</p></div>`
}
export const homeList=(p,mode=p.mode)=>mode==='5v5'||mode==='clutch'?[p.five,...[0,1,2,3,4].filter(i=>i!==p.five)]:mode==='3v3'?p.three:[p.one]
export function studio(p,id,visiting,focus,duel){
  const player=roster[id],m=p.mode,on=homeList(p)
  const list=roster.slice(visiting?5:0,visiting?10:5)
  const current=visiting?[p.rival]:on
  const against=m==='1v1'&&p.rival===id
  const caption=m==='1v1'?'单挑':m==='3v3'?'街头 3V3':'全场 5V5'
  const action=visiting?(m==='1v1'?btn('rival',against?'已选为对手':'设为对手','cta'):''):
   m==='3v3'?btn('add',on.includes(id)?'退出阵容 '+on.length+'/3':on.length===3?'换人上场':'加入阵容 '+on.length+'/3','cta'):
   btn('lead',on[0]===id?'首发持球':'设为首发','cta')+(m==='1v1'&&on[0]!==id?btn('rival',against?'当前对手':'设为对手'):'')
  return header('更衣室',caption,btn('otherTeam',visiting?'够脚队':'黑潮队')+btn('ready','开波','mini on','play'))+`
    <div id="rotate" role="img" aria-label="拖动旋转球员"></div>
    <div id="rotateHint">${icon('rotate')}拖动旋转</div>
    <button id="focus" class="round" aria-label="切换近景">${icon(focus?'zoom':'camera')}</button>
    <div class="dossier"><h2 class="ink"><b>${player.no}</b>${player.name}</h2>
    <small>${player.pos}　${player.role}　·　${Math.round(player.height*100)} cm</small>
    <div class="metrics">${['得分','组织','防守'].map((s,i)=>`<span>${s} <b>${player.ratings[i]}</b></span>`).join('')}</div>
    <div class="sig">${icon('fire')}${player.skill}</div><p>${player.desc}</p>
    <div class="rosterActions">${action}</div>
    ${m==='1v1'?`<div class="vs">${roster[p.one].name} <b>VS</b> ${roster[p.rival].name}</div>`:m==='3v3'&&!visiting&&p.three.length===3?'<div class="vs">勾选为首发 · 点替补换人</div>':''}
    </div><div id="squad">${list.map(a=>`<button data-player="${a.id}" class="${a.id===id?'selected':''}"><span class="pic" style="background-position:${(a.id%5)*25}% ${visiting?100:0}%"></span>
      <span class="playername"><b>${a.no}</b>${a.name}</span>${(!visiting||m==='1v1')&&current.includes(a.id)?'<span class="onCourt">'+icon('check')+'</span>':''}</button>`).join('')}</div>`
}
export function paused(g,c,p,canReplay){
  return `<div class="dialog"><h2 class="ink">暂停</h2>
   <div><p>${courts[c].name}　·　${modeNames[g.mode]}　·　${levels[g.difficulty]}</p>
   <b class="score">${g.score[0]}　–　${g.score[1]}</b></div>
   <div class="scroll">
   <div class="row"><span>镜头</span><div class="choices">${choices('view',['智能','底线','转播'],p.view)}</div></div>
   <div class="row"><span>${g.training?'结束本次练习':'本场精彩片段'}</span>${g.training?btn('finish','结束训练'):canReplay?btn('replay','慢动作回放','mini','play'):'<small>进球后可回看</small>'}</div></div>
   <div class="actions">${btn('quit','退出','mini','home')}${btn('retry','重开','mini','repeat')}${btn('resume','继续比赛','cta','play')}</div>
   </div>`
}
export function result(g,report,canReplay){
  const hero=g.stats.map(s=>s.pts+s.ast*1.6+s.stl*1.4+s.reb+s.blk*1.5)
  const best=hero.indexOf(Math.max(...hero))
  const summary=g.solo?g.stats[0].fgm+' / '+g.stats[0].fga:g.score.join(' – ')
  return `<div class="fin">
     <h2 class="ink">${report.title}</h2>
     <b class="score">${summary}</b>
     <p>${report.message}</p>
     ${canReplay?btn('replay','精彩回放','mini','play'):''}
     <div class="actions">${btn('quit','首页','mini','home')}${report.next?btn('nextGame','下一场','cta','play'):btn('retry','再来一场','cta','repeat')}</div>
   </div>
   <div class="scroll"><table class="box"><thead><tr><th>球员</th><th>得分</th><th>命中</th><th>板</th><th>助</th><th>断</th><th>帽</th></tr></thead>
    <tbody>${g.players.map((p,i)=>{
       const s=g.stats[i]
       return `<tr class="${p.team?'opp':''}"><td>${roster[p.id].name} ${i===best&&hero[i]>0?'<b class="mvp">MVP</b>':''}</td><td>${s.pts}</td><td>${s.fgm}/${s.fga}</td><td>${s.reb}</td><td>${s.ast}</td><td>${s.stl}</td><td>${s.blk}</td></tr>`
    }).join('')}</tbody></table>
   <p class="note">${g.solo?'命中数 / 出手数':'浅色 · 够脚队　橙色 · 对手'}</p></div>`
}

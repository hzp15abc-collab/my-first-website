import {tiles,people,areas,bigCity} from './data.js'
import {btn as B,icon as I,face as F} from './icons.js'
import {forkInfo,preview,diceRoute,rent,cardsFor,rides} from './econ.js'
import {art} from './tabletop.js'
const sayings=['靓铺开档，街坊帮衬。','入得嚟睇铺，记得留返啲周转钱。','好铺唔等人，睇准先落订。','手快有，手慢就要畀租喇。','隔篱有人买，成条街就旺。','人来人往，做生意就靠呢度。']
export function quote(i,banter){
 if(!bigCity||i<4||i===6||i===7)return banter[i]
 const a=tiles[i]
 return ({'西关茶摊':'得闲饮茶，坐低慢慢倾。','竹升面':'淋返啲猪油，香到行唔郁。','大排档':'今晚埋单，边个请客？','云顶商厦':'望到成条江，租金当然唔平。','滨海乐园':'摩天轮慢慢转，租金日日涨。','炭烧生蚝':'蒜蓉多到搵唔到只蚝。','船家乐':'鲜虾啱啱上水，仲识跳。','龙船饭':'龙船饭，扒慢两啖就冇。','打版房':'今晚起版，听朝就要？你嚟车啦！','布行':'布有几长，条数就有几长。','湿辣牛河':'少辣？咁都食到一头汗。','广彩坊':'睇住只碟，贵过碟餸。'})[a.name]||sayings[i%sayings.length]
}
export function rivalStrip(g){
 return '<div class="bossLine">'+g.players.filter(p=>p.id!==g.hero).map(p=>B('rival',F(p.id)+'<span>'+people[p.id].nick+'<b>'+p.cash+'万</b></span>','rival',p.id,false,people[p.id].name+'，现金'+p.cash+'万')).join('')+'</div>'
}
export function pocket(g){
 const p=g.players[g.hero],hand=p.cards.map((id,i)=>B('finger','<i class="cardArt art'+id+'">'+art(id)+'</i><b>'+cardsFor(g)[id].name+'</b>','pocketCard',i,false,'查看'+cardsFor(g)[id].name)).join('')
 return hand?'<div class="pocket">'+hand+'</div>':''
}
export function compass(g){
 const hero=g.players[g.hero],t=tiles[hero.pos]
 const d=bigCity?forkInfo(g,g.hero,18):null
 const icon=hero.branch==null?'到时选':hero.branch?'走支路':'走主路'
 const line=d?d.name+' · '+(hero.branch==null?(d.steps?'前方'+d.steps+'格':'岔口'):icon):'路线 · '+icon
 return '<section class="zoneTag"><div class="location tag">'+I('pin')+areas[t.area].tag+' · '+areas[t.area].name+'</div>'+(bigCity&&g.phase==='plan'&&!g.moves.length?B('roadPrefs',line+I('next'),'routePref'+(d?' near':'')):'')+'</section>'
}
export function atlas(g){
 const pts=tiles.map(t=>[t.x+30,t.z+32])
 const paths=[Array.from({length:bigCity?72:36},(_,i)=>i).concat(0)]
 if(bigCity)for(let i=0;i<3;i++)paths.push([10+i*24,...Array.from({length:8},(_,j)=>72+i*8+j),15+i*24])
 const at=(i,z=0)=>'cx="'+pts[i][0]+'" cy="'+(pts[i][1]+z)+'"'
 return '<svg viewBox="'+(bigCity?'1 2 58 60':'15 17 30 30')+'" role="img" aria-label="玩家和物业分布">'+paths.map((l,i)=>'<polyline points="'+l.map(j=>pts[j].join(',')).join(' ')+'" fill="none" stroke="'+(i?'#ffb352':'#72cba8')+'" stroke-width="1"/>').join('')+tiles.map((t,i)=>'<circle '+at(i)+' r=".83" fill="'+(people[g.lots[i].owner]?.color||'#f3e9ce')+'"/>').join('')+g.players.slice().sort((a,b)=>Number(a.id===g.hero)-Number(b.id===g.hero)).map(p=>'<circle '+at(p.pos)+' r="'+(p.id===g.hero?2.05:1.38)+'" fill="'+people[p.id].color+'" stroke="'+(p.id===g.hero?'#ffed7c':'white')+'" stroke-width=".6"/>').join('')+'</svg>'
}
export function roadPrefs(g,ride){
 const h=g.hero,p=g.players[h],n=forkInfo(g,h,18)
 let result='<div class="crossing">'+atlas(g)+'<section><b>'+(n?'前往'+n.name:'广州环路')+'</b><p>'+(n?'到岔口还要 '+n.steps+' 格。支路多走四格。':'主环 72 格，三条支路各 8 格。')+'</p></section></div>'
 result+='<div class="wayTabs">'+['走主路','走支路','到时选'].map((s,i)=>B('routeSet',s,'secondary'+((p.branch==null?2:Number(p.branch))===i?' checked':''),i)).join('')+'</div>'
 if(n&&n.steps<(ride+1)*6&&!p.reverse){
   const paid={...g,players:g.players.map(q=>q===p?{...p,cash:p.cash-rides[ride].fee}:q)}
   result+='<h4>按骰点比较两条路</h4><div class="riskTable"><b>点数</b><b>主路</b><b>支路</b>'
   for(let v=Math.max(ride+1,n.steps+1);v<=(ride+1)*6;v++){
     const row=[false,true].map(alt=>{
       const m=diceRoute(g,h,v,alt),t=tiles[m.to]
       const view=m.lap?{...paid,players:paid.players.map(q=>q.id===h?{...q,cash:q.cash+(h===1?38:26)}:q)}:paid
       return '<span>'+t.name+'<small>'+preview(view,t.id)+'</small></span>'
     }).join('')
     result+='<b>'+v+'</b>'+row
   }
   result+='</div>'
 }
 return result
}
export function paperCity(g,wide){
 const h=g.players[g.hero],t=tiles[h.pos],spot=i=>{
   const l=g.lots[i],a=tiles[i],player=people[l.owner]
   return B('tile','<b>'+a.name+'</b><small>'+(player?player.nick+' · 租'+rent(g,i)+'万':a.price?'售 '+a.price+' 万':areas[a.area].name)+'</small>','paperTile'+(i===h.pos?' active':''),i)
 }
 if(wide)return '<div class="paperAtlas">'+atlas(g)+'<span>当前位置 · '+t.name+'</span></div>'
 const ids=!bigCity?tiles.map(t=>t.id):[h.pos,...Array.from({length:8},(_,i)=>g.mode==='dice'?diceRoute(g,h.id,i+1).to:(h.pos+1+i)%tiles.length)]
 return '<div class="paperScenic"><section>'+F(h.id)+'<div>当前位置<b>'+t.name+'</b></div>'+'<div class="mini">'+atlas(g)+'</div>'+'</section><div>'+[...new Set(ids)].map(spot).join('')+'</div></div>'
}

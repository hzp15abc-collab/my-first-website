// A physical circuit has 72–84 steps. Nine units on the main road and five
// on a side street make both routes between a fork and its merge worth 45.
// All arithmetic is integral. Teleports don't contribute to a circuit.
import { areas } from './data.js'

const MAIN=72, UNIT=9
export const junctions=[10,34,58].map((tile,k)=>({
  tile,first:MAIN+8*k,end:MAIN+8*k+7,merge:tile+5,area:9+k
}))
const forks=new Map(junctions.map(f=>[f.tile,f]))
const blockAt=(g,id,tile)=>g.blocks?.find(b=>b.tile===tile&&b.owner!==id)

function nextTile(at,side){
  if(at>=MAIN){
    const f=junctions[(at-MAIN)>>3]
    return at===f.end?f.merge:at+1
  }
  const f=side&&forks.get(at)
  return f?f.first:(at+1)%MAIN
}
function previousTile(at){
  if(at>=MAIN){
    const f=junctions[(at-MAIN)>>3]
    return at===f.first?f.tile:at-1
  }
  return (at+MAIN-1)%MAIN
}
function units(path,from){
  let total=0
  for(const to of path){
    total+=(from>=MAIN||to>=MAIN)?5:UNIT
    from=to
  }
  return total
}
export function cityPath(g,id,n,side,direction=1,blocks=true){
  const p=g.players[id], path=[], reverse=direction<0
  let to=p.pos, block, fork=null
  for(let i=0;i<n;i++){
    if(!reverse&&forks.has(to)) fork={...forks.get(to),steps:i}
    to=reverse?(p.trail?.[p.trail.length-i-1]??previousTile(to)):nextTile(to,side)
    path.push(to)
    if(blocks && (block=blockAt(g,id,to)))break
  }
  const distance=units(path,p.pos)*direction
  const lap=(p.lap*UNIT+(p.ninths||0)+distance>=MAIN*UNIT)
  return {to,steps:path.length*direction,lap,direction,block,path,fork,distance}
}
export function advance(p,m){
  if(m.jump){p.trail=[];return false}
  if(m.steps<0)p.trail.splice(Math.max(0,p.trail.length+m.steps))
  else p.trail.push(p.pos,...m.path.slice(0,-1))
  const total=p.lap*UNIT+(p.ninths||0)+m.distance
  p.lap=Math.floor(total/UNIT)
  p.ninths=total-p.lap*UNIT
  if(p.lap<MAIN)return false
  p.lap-=MAIN
  return true
}
export function junctionInfo(g,id,range){
  const p=g.players[id]
  if(p.reverse)return null
  const f=cityPath(g,id,range,false).fork
  return f?{tile:f.tile,area:f.area,name:areas[f.area].name,steps:f.steps,direction:1}:null
}

export const cityCards=[
  {id:10,name:'围蔽施工',desc:'选对手二级以上铺头，预告一天后拆一层外摆，租金降两天。',icon:'拆'},
  {id:11,name:'护铺符',desc:'护住一家已扩建的铺头，可挡一次围蔽或马上复业。',icon:'护'}
]

// Weather remains random. These are fixed local events, so the next day's
// public notice never peeks at the weather, dice or private opponent streams.
const schedule=[
  {name:'醒狮巡街',area:9,desc:'骑楼聚客，永庆坊租金加 25%，到店领 8 万彩头',tip:8},
  {name:'琶洲开馆',area:10,desc:'展会订单，琶洲每家铺日收多 4 万，到场领 12 万',tip:12},
  {name:'渔港涨潮',area:11,desc:'渔船赶集，渔港来客每人领 18 万鲜货单',tip:18}
]
export function festivalAt(day){
  if(day<2)return null
  const i=(day-2)%12
  return i%4<2?{...schedule[Math.floor(i/4)],remaining:2-i%4}:null
}
export const styleName=style=>style==='steady'?'街坊老店':style==='street'?'游客旺铺':''
export function areaStory(area){
  return [
    ['榕树底开档','老街早市加了几张枱。','卖白卖','包办早餐'],
    ['骑楼底趁墟','老铺腾出一个转角。','借位卖饼','办茶点会'],
    ['书院晒书','街坊从阁楼搬出旧书。','修补旧册','包起旧书摊'],
    ['花窗拍照','一队客人想拍岭南小楼。','带客睇楼','办摄影展'],
    ['花城晚会','广场上来了几台巡游花车。','售卖小旗','承包看台'],
    ['龙舟下水','村里催开一批龙舟饭。','帮手派饭','承接围餐'],
    ['样衣赶货','布行要连夜送样。','送布赚脚费','接加急单'],
    ['夜宵加台','档主想请人打理街边空位。','帮手开枱','包起夜市档'],
    ['冷链到港','一批新鲜水果刚卸船。','帮忙理货','批发水果'],
    ['骑楼工匠','师傅来替老店补招牌。','带路领工钱','包办花窗展'],
    ['展会赶单','新到的采购商急着找印刷厂。','帮手排版','接整馆订单'],
    ['渔船返港','鱼栏喊你接货，趁早抢鲜。','过秤收工','包起一船鱼']
  ][area]
}

export function stallStock(g,i){
  const fav=(g.day+i)%2?10:11, second=[0,2,8,9][(g.day+i)%4]
  return [{pick:fav,cost:fav===10?9:6},{pick:second,cost:second===2?24:14}]
    .map(item=>({...item,sold:g.soldCards[i]?.includes(item.pick)||false}))
}
export function branchLabel(m){
  const f=m.fork
  return f?(m.path[f.steps]===f.first?areas[f.area].name:'主街'):''
}

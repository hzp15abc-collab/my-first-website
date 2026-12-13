// The expanded board is a street network, independent from the 36-square save.
const districts=[
 ['永庆坊','荔湾','#bd533d','一边是粤剧行头，一边是装修师傅。沿着麻石路，找人帮手看铺。'],
 ['琶洲','海珠','#3e64bb','展会开馆，客商去洽谈厅赶大单，别忘记先看好客流。'],
 ['南沙渔港','南沙','#127e8d','咸风吹过冰鲜档，潮水涨落，码头的货价跟着变。']
]
export const extraAreas=districts.map(([name,tag,color,desc],i)=>({id:i+9,name,tag,color,desc}))

// Four columns: name, listed price, base rent, sector. A string replaces a price on functional spaces.
const grid=[
 ['榕树头','start'],['市桥白卖',44,11,0],['糖水铺',58,14,0],['醒狮社',54,13,2],
 ['街坊卡铺','workshop'],['花市奇遇','luck'],
 ['恩宁茶楼',78,18,0],['广彩坊',72,16,2],['西关花园','card'],['趟栊木行',65,15,1],
 ['恩宁街口','luck'],['打铜铺',58,14,1],['荔湾票号','bank'],['云吞世家',64,16,0],
 ['萧岗公寓',60,14,1],['搭地铁','metro'],['街坊礼','card'],['书院茶居',50,12,0],
 ['石桥奇遇','luck'],['石磨粉',52,12,0],['竹器行',48,11,1],['云山书院',72,17,2],
 ['步梯旧楼',67,17,1],['洋楼艺廊',89,22,2],['老友记','luck'],['红砖冰室',75,18,0],
 ['花窗影楼',79,19,2],['东山银行','bank'],['山茶花市','card'],['旧唱片行',63,15,1],
 ['花城广场',105,27,2],['珠江银行','bank'],['云顶商厦',128,34,1],['金牌酒家',98,24,0],
 ['会展路口','card'],['剧院票房',117,29,2],['交易大厅','market'],['商务公寓',112,28,1],
 ['龙船饭',80,19,0],['涌边会馆',94,23,2],['猎德商铺',92,21,1],['行情所','market'],
 ['龙舟码头',78,20,2],['猎德新街',90,22,1],['祠堂巡游','luck'],['岭南小馆',79,18,0],
 ['打版房',51,13,1],['布行',70,16,1],['工坊奇遇','luck'],['地铁快线','metro'],
 ['成衣铺',61,15,1],['布市卡铺','workshop'],['印花工场',64,16,1],['巷口食堂',55,13,0],
 ['夜市礼','card'],['湿辣牛河',64,16,0],['炭烧生蚝',83,21,0],['大排档',88,22,0],
 ['渔港路口','luck'],['砂锅粥',69,16,0],['啤酒花园',74,18,2],['宝业银行','bank'],
 ['果蔬冷库',66,15,1],['码头礼','card'],['南沙奇遇','luck'],['滨海乐园',76,17,2],
 ['远洋货仓',95,23,1],['港口银行','bank'],['海门客栈',81,20,2],['南沙蕉行',55,13,1],
 ['番禺广场','metro'],['陈皮饼家',49,12,0],
 // Each eight-stop detour rejoins the main loop beyond four bypassed locations.
 ['西关茶摊',53,13,0],['粤剧戏台',86,22,2],['匠人卡铺','workshop'],['竹升面',61,15,0],
 ['老街工匠','luck'],['灰塑工坊',76,19,2],['绣庄',71,17,1],['骑楼客栈',84,20,2],
 ['展商礼','card'],['展馆酒店',111,28,2],['订单大厅','luck'],['采购中心',107,27,1],
 ['临江餐厅',95,24,0],['展会行情','market'],['设计馆',98,23,2],['进口行',112,26,1],
 ['海市卡铺','workshop'],['临海酒家',73,18,0],['鱼市场',68,17,1],['潮汐订单','luck'],
 ['海味行',84,21,1],['船家乐',72,18,2],['赶海礼','card'],['海钓场',80,19,2]
]

const bounds=[
 // First tile, number of edges, start x/z, direction, camera outward x/z
 [0,8,0,10,-1,0,0,1],
 [8,20,-8,10,0,-1,-1,0],
 [28,16,-8,-10,1,0,0,-1],
 [44,20,8,-10,0,1,1,0],
 [64,8,8,10,-1,0,0,1]
]
const roads=bounds.flatMap(([start,n,x,z,u,v,nx,nz]) =>
 Array.from({length:n},(_,j)=>[x+u*j,z+v*j,nx,nz,u,v]))
for(const entry of [10,34,58]){
 const [x,z,nx,nz,u,v]=roads[entry]
 for(const [i,j] of [[0,1],[0,2],[1,2],[2,2],[3,2],[4,2],[5,2],[5,1]]){
   roads.push([x+i*u+j*nx,z+i*v+j*nz,nx,nz,u,v])
 }
}
const key=(x,z)=>x+','+z
const occupied=new Set(roads.map(([x,z])=>key(x,z)))
function place(id){
 const [x,z,nx,nz,u,v]=roads[id]
 const off=id%8
 const turns=[8,28,44,64]
 const edge=turns.includes(id),before=turns.includes(id+1)
 const opts=id>=72?
   (off===0||off===7?[[u*(off?1:-1),v*(off?1:-1)],[nx,nz]]:[[nx,nz]]):
   edge?[[nx,nz],[-u,-v]]:
   before?[[nx,nz],[-nx,-nz]]:[[-nx,-nz],[nx,nz]]
 opts.push([u,v],[-u,-v],[nx,nz],[-nx,-nz])
 const free=opts.find(([a,b])=>!occupied.has(key(x+a,z+b)))
 if(!free)throw Error('No vacant frontage for tile '+id)
 const [a,b]=free
 occupied.add(key(x+a,z+b))
 let yaw=Math.atan2(nx,nz)-.244
 // Look along the pavement where a corner shop would otherwise hide the pawn
 // once it reaches its full three-storey height.
 // Each detour turns through 180 degrees. Ease the approach over three
 // squares rather than reversing the camera at the first or last house.
 if(id>=72)yaw+=Math.PI*[-.301,-.605,-.883,1,1,.883,.605,.301][off]
 if(edge)yaw+=id===8?.31:id===64?1.324:Math.PI*.25
 if(before||id===9||id===16||id===40)yaw=Math.atan2(nx,nz)-.866
 if(id===65)yaw=.866
 if(id===63)yaw=1.767
 if(id===66)yaw=.266
 return {x:x*2.5,z:z*2.5,bx:x*2.5+a*2.49,bz:z*2.5+b*2.49,angle:Math.atan2(-a,-b),yaw}
}
export const grandTiles=grid.map(([name,p,rent=0,sector=0],id)=>({
 id,name,...place(id),type:typeof p==='number'?'shop':p,price:typeof p==='number'?p:0,rent,sector,
 area:id>=72?9+Math.floor((id-72)/8):Math.floor(((id+2)%72)/8)
}))

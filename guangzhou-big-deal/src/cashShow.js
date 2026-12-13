// One receipt per *posted* entry. No random draws, timeouts or changes to the ledger.
import {people,tiles,sectors} from './data.js'
import {face, icon} from './icons.js'

const {max,min,abs,round,sin,cos,PI}=Math
const clip=v=>min(1,max(0,v))
const pct=(p,a,b)=>clip((p-a)/(b-a))
const sign=v=>v>0?'+':v<0?'−':''
const signed=v=>sign(v)+abs(v)
const cash=v=>signed(v)+' 万'
const named=i=>people[i]?.nick||'街坊'
const rentLabel=e=>Number.isFinite(e.afterRent)
  ? '租金 '+(Number.isFinite(e.beforeRent)&&e.beforeRent!==e.afterRent&&e.beforeRent?e.beforeRent+' → ':'')+e.afterRent+' 万' : ''

// Both legs of a takeover already have their own sell and buy records.
// Rent and group orders, in contrast, have two participants in one record.
export function cashDelta(g,e){
 const n=e.amount||0,h=g.hero
 if(h!==e.id)return e.other!==h?0:e.type==='rent'?(e.gross??n):e.type==='order'?-n:0
 switch(e.type){
   case 'rent':case 'buy':case 'upgrade':return -n
   case 'auction':return e.winner<0?0:(e.gross||0)-n
   case 'relief':case 'notice':case 'demolish':case 'chain':return 0
   default:return n
 }
}

function describe(g,e){
 const id=e.id,me=g.hero,n=e.amount||0,delta=cashDelta(g,e)
 let subject=tiles[e.tile]?.name||'广州', title='入账', note='', label='', detail=''
 let from='街坊',to=id, artifact='coin', source='wallet', dest='shop'
 let value=delta, sounds=[]
 const receipt=e.type
 switch(receipt){
 case 'rent':{
   title=id===me?n?'交租':'免租':e.other===me?'收租':'过路租'
   const diff=(e.gross??n)-n
   from=id;to=e.other
   value=id===me?-n:e.gross??n
   if(diff>0) note=!n?'街坊罩代付 '+diff+' 万':id===me?'补贴 '+diff+' 万 · 业主收 '+e.gross+' 万':named(id)+'付 '+n+' 万 ＋ 补贴 '+diff+' 万'
   if(!n&&id===me) label='免租'
   if(!n){artifact='shield';sounds=id===me?[[.14,'open']]:[[.14,'open'],[.36,'rent']]}
   else sounds=id===me?[[.08,'whoosh'],[.24,'pay']]:[[.08,'cash'],[.24,'rent']]
   break
 }
 case 'buy':
   title=e.seller!=null?'接手':'签契';from=id;to=e.seller??'业主';value=-n
   artifact='contract';sounds=[[.07,'pay'],[.35,'stamp'],[.52,'cash'],[.73,'open']]
   note=rentLabel(e);break
 case 'upgrade':
   title='扩铺';from=id;to='工程队';value=-n
   if(!n){label='免单';detail=e.level?'升至 '+e.level+' 级':'免费扩建'}
   note=(e.level&&n?'升至 '+e.level+' 级　':'')+rentLabel(e)
   artifact=n?'bill':'voucher';sounds=[...(n?[[.07,'pay']]:[]),[.22,'stamp'],[.4,'hammer'],[.53,'hammer'],[.64,'hammer'],[.7,'stamp'],[.82,'open']];break
 case 'sell':
   title=e.other!=null?'转手':'卖铺';from=e.other??'买家';to=id;value=n
   artifact='contract';sounds=[[.12,'stamp'],[.39,'cash']];break
 case 'auction':{
   title='落槌';from=id;to='拍卖行';source=dest='bid';value=-n
   artifact='contract';sounds=[[.10,'bid'],[.45,'stamp'],[.7,'open']]
   if(e.winner<0){from='拍卖行';to='全场';label='流拍';artifact='none';sounds=[[.2,'negative']]}
   else if(e.festival){
     note='流水 '+e.gross+' 万　净收益 '+cash(e.gross-n)
     title='中标';to='经营权';artifact='bill'
   }else note=rentLabel(e)
   break
 }
 case 'demolish':
   title='暂拆';from='工程队';to=id;label='拆一层';source='shop';artifact='none'
   if(e.closedUntil)detail=e.closedUntil>=g.days?'本局余下时间降租':'第 '+(e.closedUntil+1)+' 天复业'
   note=rentLabel(e);sounds=[[.19,'stamp'],[.32,'hammer'],[.42,'hammer'],[.50,'tear'],[.74,'stamp']];break
 case 'restore':
   title='复业';from=id;to='工程队';if(!n)label='复原';source='shop';artifact=n?'bill':'none'
   if(!n)detail='两天免围蔽'
   note=rentLabel(e);sounds=[...(n?[[.07,'pay']]:[]),[.22,'stamp'],[.4,'hammer'],[.53,'hammer'],[.64,'hammer'],[.7,'stamp'],[.82,'open']];break
 case 'guard':
   title='护铺';from=id;to='工程队';artifact=n?'bill':'shield'
   if(e.other!=null)to=e.other
   if(e.text?.includes('预先加固')){label='加固';note='可挡一次围蔽'}
   else {if(!n)label='保住喇';note='围蔽已解除'}
   sounds=[[.12,'stamp'],[.53,'open']];break
 case 'notice':
   title='围蔽';from=id;to=e.other;label='施工告示';artifact='none'
   if(e.starts)detail='第 '+e.starts+' 天动工'
   note='施工前可加固';sounds=[[.17,'stamp']];break
 case 'chain':
   title='连铺';from=id;to='商业街';label='连成街';artifact='none'
   note='同区租金及营业额加成';sounds=[[.24,'open']];break
 case 'workshop':
   title='入手';from=id;to='卡铺';dest='cards';if(!n)label='免费';break
 case 'order':
   title=id===me?'接单':'团购';from=e.other;to=id;value=id===me?n:-n;break
 case 'income':{
   title='收工';subject='第 '+e.day+' 天'
   const paid=e.gross-n
   note='营业 '+e.gross+' 万'+(e.interest?'　利息 '+paid+' 万'+(e.interest>paid?' · 余转欠款':''):'')
   from='铺头';source='shop'
   if(n<0){from=id;to='银行';dest='wallet'}
   if(!n)label='持平'
   break
 }
 case 'loan':
   title=n<0?'还款':'借入';subject='银行';from='银行';to=id;artifact='bill';break
 case 'debt':title='挂账';subject='欠款';from='银行';artifact='bill';break
 case 'relief':title='减债';subject='银行';from='银行';label='减 '+n+' 万';artifact='voucher';break
 case 'stock':
   title=n>0?'卖出':'买入';from='行情所';subject=(sectors[e.sector]||'股票')+' '+abs(e.n||0)+' 股';artifact='bill';break
 case 'roll':case 'fare':title='车费';subject=e.type==='fare'?'地铁':e.ride===1?'单车':'专车';from='车站';break
 case 'pass':
   if(n){title='绕城';subject='过圈奖';from='市桥'}
   else {title='暂缓';from=id;to='工程队';label='迟啲先';artifact='none'}
   break
 case 'help':title='翻身本';subject='街坊撑你';from='街坊';break
 case 'luck':title=n<0?'蚀本':'好彩';break
 case 'bonus':
   title=n<0?'开支':'进账'
   if(e.festival){from='市集';subject=e.festival;source='shop'}
   else if(e.text?.includes('利是')){from='利是封';source='coin';artifact='bill'}
   else if(e.text?.includes('坐镇')){from='自家铺';source='shop'}
   break
 default:title=n<0?'付款':'收款'
 }
 // Sign is relative to the player being shown. Debits always move away from the payer.
 if(n<0&&to===id&&typeof from==='string'&&value<0){[from,to]=[to,from];dest=source}
 if(!sounds.length)sounds=label?[[.32,'open']]:value<0?[[.08,'pay'],[.41,'stamp']]:[[.35,'cash']]
 if(!label&&!value)label='免单'
 const affected=me===id||me===e.other&&(receipt==='rent'||receipt==='order')
 const hazard=['demolish','notice'].includes(receipt)
 const mode=hazard?'warning':label?'gold':value<0?'expense':'income'
 return {subject,title,note,label,detail,from,to,value,mode,affected,artifact,sounds,source,dest,delta}
}
function party(who,kind,side,hero){
 const person=people[who]
 return '<div class="cs-party cs-'+side+'"><div class="cs-bust" style="--hue:'+(person?.color||'#09675a')+'">'+
   (person?face(who):icon(kind))+'</div><strong>'+(person?(who===hero?'<span class="cs-me">我</span>':'')+person.nick:who)+'</strong></div>'
}

// Draw one reusable sprite per type at 2x scale. Coins and paper travel on separate paths.
function sprite(kind){
 const bill=kind==='bill',gold=kind==='coin',page=kind==='contract'||kind==='voucher'
 const w=bill?43:page?35:30,h=bill?26:page?44:30
 const img=document.createElement('canvas');img.width=w*2;img.height=h*2
 const c=img.getContext('2d');c.scale(2,2)
 const box=(x,y,width,height,color)=>{c.fillStyle=color;c.fillRect(x,y,width,height)}
 const ink=(s,x,y,size,color)=>{c.font='900 '+size+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y)}
 const circle=(x,y,r,color)=>{c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=color;c.fill()}
 const gradient=(...colors)=>{let paint=c.createLinearGradient(4,0,w-5,h);colors.forEach((color,i)=>paint.addColorStop(i/(colors.length-1),color));return paint}
 if(gold){
   circle(15,16,14,'#8d400f');circle(15,15,14,'#f79811');circle(15,14,13.2,gradient('#ffe863','#fffad9','#fec03c','#ffda54'))
   circle(15,14,10.5,'#b76508');circle(15,14.6,10,gradient('#f7980f','#ffde32','#ffed8e'))
   ink('¥',15,15.7,18,'#fff8b4');ink('¥',15,14.7,18,'#b76312')
 }else if(bill){
   box(0,0,w,h,'#085046');box(1,1,w-2,h-2,gradient('#acedd5','#fff6af','#abf1ae'))
   box(3,3,w-6,h-6,'#319460');box(4,4,w-8,h-8,'#b1e596')
   for(const x of [4,39])for(const y of [4,22])circle(x,y,3,'#319460')
   for(let i=0;i<3;i++){box(7,10+i*3,5,1,'#308c69');box(31,10+i*3,5,1,'#308c69')}
   circle(21.5,13,10.7,'#157352');ink('¥',21.5,13.8,17,'#fff5ba')
 }else if(page){
   box(0,0,w,h,'#a5591b');box(1,1,w-2,h-2,gradient('#ffe38c','#ffffdd','#ffda8c'))
   box(3,3,w-6,h-6,'#d99340');box(4,4,w-8,h-8,'#fff3c5')
   ink(kind==='contract'?'契':'券',w/2,14,16,'#754026')
   for(let i=0;i<4;i++)box(7,23+i*4,i<2?20:11,1,'#85613b')
   circle(25,32,6,'#df3025');circle(25,32,4.5,'#ffdc8c');ink('印',25,32.6,8,'#db3025')
 }else{
   c.beginPath();c.moveTo(15,0);c.lineTo(28,5);c.bezierCurveTo(28,20,26,23,15,30)
   c.bezierCurveTo(4,23,2,20,2,5);c.closePath();c.fillStyle='#ffca3c';c.fill()
   c.strokeStyle='#086a66';c.lineWidth=2;c.stroke();ink('免',15,14,15,'#086a66')
 }
 return {img,w,h}
}
const sprites=new Map()
function stamp(c,kind,x,y,angle,sx,sy){
 if(!sprites.has(kind))sprites.set(kind,sprite(kind))
 const {img,w,h}=sprites.get(kind)
 c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy);c.drawImage(img,-w/2,-h/2,w,h);c.restore()
}
function star(c,x,y,r,angle){
 c.save();c.translate(x,y);c.rotate(angle)
 c.beginPath()
 for(let i=0;i<8;i++){let a=i*PI/4,s=i%2?r*.32:r;c.lineTo(cos(a)*s,sin(a)*s)}
 c.closePath();c.strokeStyle='#f5a227';c.lineWidth=1.6;c.stroke();c.fillStyle='#fff7a7';c.fill();c.restore()
}
function sweat(c,x,y,t){
 c.save();c.translate(x-10*t,y-9*sin(PI*t)+6*t);c.rotate(.42)
 c.globalAlpha=sin(PI*t)
 c.beginPath();c.moveTo(0,-9);c.bezierCurveTo(0,-9,-6,0,-6,3)
 c.bezierCurveTo(-6,11,6,11,6,3);c.quadraticCurveTo(6,0,0,-9)
 c.fillStyle='#4ccdf1';c.fill();c.strokeStyle='#ffffc8';c.lineWidth=2;c.stroke()
 c.restore()
}

function projector(root,d,e){
 const canvas=root.querySelector('canvas'),context=canvas.getContext('2d')
 const payer=root.querySelector('.cs-left .cs-bust'),recipient=root.querySelector('.cs-right .cs-bust')
 let width=0,height=0,l=0,r=0,y=0,rise=0
 const works=['buy','upgrade','demolish','restore','guard','sell','auction'].includes(e.type)
 function measure(){
   const w=root.clientWidth,h=root.clientHeight
   root.classList.toggle('cs-low',h<325);root.classList.toggle('cs-small',w<350);root.classList.toggle('cs-tiny',h<218)
   root.classList.toggle('cs-narrow',w<295)
   const ratio=min(devicePixelRatio||1,2)
   if(w===width&&h===height)return
   width=w;height=h
   canvas.width=round(w*ratio);canvas.height=round(h*ratio);context?.scale(ratio,ratio)
   const anchor=root.querySelector('.cs-book')
   l=anchor.offsetLeft+payer.parentElement.offsetLeft+payer.parentElement.offsetWidth*.5
   r=anchor.offsetLeft+recipient.parentElement.offsetLeft+recipient.parentElement.offsetWidth*.5
   y=anchor.offsetTop+payer.parentElement.offsetTop+payer.offsetTop+payer.offsetHeight*.5
   rise=min(height*(works?.245:.36),width*(works?.32:.43))
 }
 measure()
 const watch=typeof ResizeObserver!=='undefined'?new ResizeObserver(measure):null
 watch?.observe(root)
 const single=d.artifact==='shield'||d.artifact==='voucher'
 const count=d.artifact==='none'?0:single?1:abs(d.value)>40?8:6
 let painted=false
 function draw(p){
   if(!context)return
   const c=context
   if(painted)c.clearRect(0,0,width,height)
   painted=false
   if(!count||p<.06||p>.79)return
   painted=true
   for(let j=0;j<count;j++){
     const delay=j*(works?.021:.024)
     const phase=pct(p,.068+delay,(works?.321:.362)+delay)
     if(!phase||phase>=1)continue
     const k=phase*phase*(3-2*phase),arch=4*phase*(1-phase)
     const paper=d.artifact==='bill'&&j%2===0||d.artifact==='contract'&&j%3===0||e.type==='rent'&&j%4===1
     const kind=single?d.artifact:paper?'bill':'coin'
     const x=d.artifact==='shield'?l:l+(r-l)*k,yy=y-arch*rise*(.74+(j%3)*.13)
     const scale=(.55+.55*arch)*(width<345?.83:1)
     const rot=kind==='coin'?phase*PI*(j%2?1:-1):.6*(phase-.4)+.3*sin(phase*8+j)
     c.globalAlpha=clip(8*phase)*clip(8*(1-phase))
     if(!single){
       c.beginPath();c.moveTo(x-arch*23,yy+arch*5);c.lineTo(x,yy-5);c.lineTo(x,yy+5)
       c.fillStyle=kind==='bill'?'#afffa48a':'#fff38b9c';c.fill()
     }
     stamp(c,kind,x,yy,rot,scale*(kind==='coin'?max(.12,abs(cos(phase*PI*2+j*.7))):1),scale)
   }
   if(e.type==='rent'&&!single&&p<.42)sweat(c,l-16,y-14,pct(p,.08,.42))
   if(d.artifact==='contract'){
     const q=pct(p,.42,.75)
     if(q>0&&q<1){
       c.globalAlpha=clip(q*9)*clip((1-q)*7)
       stamp(c,'contract',r+(l-r)*q,y-sin(PI*q)*rise,-.22+.24*q,1.3,1.3)
     }
   }
   for(let i=0;i<13;i++){
     const a=PI*(1.04+(i%9)*.112),t=pct(p,.31+.013*(i%6),.61+.018*(i%8))
     if(!t||t>=1)continue
     const b=(1-(1-t)**2)*(29+(i%5)*11)
     c.globalAlpha=1-t
     star(c,r+cos(a)*b,y+sin(a)*b+t*t*14,3+(i%3)*2,t*1.5)
   }
   c.globalAlpha=1
 }
 return {draw,dispose:()=>watch?.disconnect()}
}

// Caller controls time. Pausing, skipping, backgrounding and reduced motion never
// queue a late sound or replay a previously handled transaction.
export function cashShot(host,g,e,{fx=()=>{},fast=false,before,after}={}){
 if(!host)return {update(){},dispose(){}}
 const d=describe(g,e)
 const end=Number.isFinite(after)?after:Number.isFinite(before)?before+d.delta:g.players[g.hero].cash
 const start=Number.isFinite(before)?before:end-d.delta
 const flat=fast||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
 const root=document.createElement('div')
 root.className='cs-shot cs-'+d.mode
 const ledger=d.affected&&d.delta!==0&&start!==end
 const details=ledger?'现金 '+start+' → '+end+' 万':e.type==='rent'?'业主收 '+(e.gross??e.amount)+' 万':d.detail||d.note||d.subject
 const display=d.label||cash(d.value)
 root.setAttribute('role','status')
 root.setAttribute('aria-label',[...new Set([d.subject,d.title,display,details,d.note].filter(Boolean))].join('，'))
 root.innerHTML='<div class="cs-ticker"><b>'+d.title+'</b><span>'+d.subject+'</span></div>'+
  '<div class="cs-book" aria-hidden="true">'+party(d.from,d.source,'left',g.hero)+
  '<div class="cs-mid"><div class="cs-number"><em></em>'+(d.label?'':'<small>万</small>')+'</div><span class="cs-balance"></span></div>'+
  party(d.to,d.dest,'right',g.hero)+(d.note&&d.note!==details?'<div class="cs-note">'+d.note+'</div>':'')+
  '</div><canvas aria-hidden="true"></canvas>'
 host.append(root);host.classList.add('cs-playing')
 const meter=root.querySelector('.cs-number'),number=meter.querySelector('em'),balance=root.querySelector('.cs-balance')
 number.textContent=d.label||signed(d.value)
 if(d.label)meter.classList.add('cs-words')
 if(abs(d.value)>=1000)meter.classList.add('cs-four')
 const left=root.querySelector('.cs-left .cs-bust'),right=root.querySelector('.cs-right .cs-bust')
 const view=projector(root,d,e)
 let played=0,dead=false,rendered=-1
 function update(progress){
   if(dead)return
   let p=clip(progress)
   let cue
   while(played<d.sounds.length&&p>=d.sounds[played][0])cue=d.sounds[played++][1]
   if(cue&&p<.98)fx(cue)
   p=flat?1:p
   if(p===rendered)return
   rendered=p
   const k=pct(p,.09,.46),account=round(start+(end-start)*k)
   const current=ledger?'现金 '+start+' → '+account+' 万':details
   if(balance.textContent!==current)balance.textContent=current
   const show=pct(p,0,.09),fromHit=sin(PI*pct(p,.055,.265)),toHit=sin(PI*pct(p,.316,.546)),pop=sin(PI*pct(p,.36,.53))
   root.style.opacity=String(.32+.68*show)
   root.style.setProperty('--cs-dy',((1-show)**2*25)+'px')
   meter.style.transform='scale('+(1+pop*.105)+')'
   left.style.transform='translateY('+2*fromHit+'px) rotate('+(-11*fromHit)+'deg) scale('+(1-.11*fromHit)+')'
   right.style.transform='translateY('+(-4*toHit)+'px) rotate('+8*toHit+'deg) scale('+(1+.15*toHit)+')'
   view.draw(p)
 }
 update(0)
 return {update,dispose(){
   if(dead)return
   dead=true;view.dispose();root.remove()
   if(!host.querySelector('.cs-shot'))host.classList.remove('cs-playing')
 }}
}

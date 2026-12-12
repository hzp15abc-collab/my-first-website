import {Vector3} from './three.module.js';
import {blocks,spawns,district} from './court.js';
import {lineClear} from './survival.js';
const {min,max,sin,cos,abs,atan2,PI,ceil,floor,hypot,round}=Math,tau=PI*2;
const clamp=(v,l=0,h=1)=>min(h,max(l,v)),names=['侍卫','布衣','甲士'];
const serif='"Songti SC",STSong,"Noto Serif CJK SC",serif';
const sans='-apple-system,"PingFang SC","Noto Sans CJK SC",sans-serif';
const gold='#e7c387',ivory='#fff2d8',mist='#c4d3d6',fire='#ff8864',jade='#84dcc0',blue='#9bd8f1',coal='#061018';
const paths={
 sound:'M-15 -6L-9 -6L0 -14V14L-9 6H-15Z M6 -7Q13 0 6 7 M11 -11Q22 0 11 11',
 mute:'M-15 -6L-9 -6L0 -14V14L-9 6H-15Z M6 -5L16 5 M6 5L16 -5',
 close:'M-10 -10L10 10 M-10 10L10 -10',
 pause:'M-5 -10V10M5 -10V10',
 center:'M-11 0A11 11 0 1 0 11 0A11 11 0 1 0 -11 0 M-16 0H-6M16 0H6M0 -16V-6M0 16V6 M-1 0H1',
 pin:'M0 15Q-11 3 -11 -3A11 11 0 1 1 11 -3Q11 3 0 15Z M-4 -3A4 4 0 1 0 4 -3A4 4 0 1 0 -4 -3',
 coat:'M-5 -14L0 -6L5 -14L17 -7L12 1L8 -1L10 13H-10L-8 -1L-12 1L-17 -7L-5 -14M0 -6L-8 1M-8 5H8',
 help:'M-14 -12Q-5 -13 0 -9Q5 -13 14 -12V10Q5 9 0 13Q-5 9 -14 10Z M0 -9V13M-10 -5L-5 -4M5 -4L10 -5M5 1L10 0M-10 0L-5 1',
 sword:'M-8 4L7 -12L16 -16L12 -7L-4 8Z M-12 1L-1 12 M-6 6L-14 14M-16 12L-12 16M-4 4L9 -9',
 shot:'M0 -17Q6 -6 1 -3Q6 -3 9 -8Q19 9 1 16Q9 8 -1 3Q-3 9 -7 12Q-17 4 -9 -8L-8 -2Q-2 -5 0 -17Z',
 swap:'M-15 -6H13L7 -12 M15 6H-13L-7 12',
 heal:'M-4 -15H4V-5H14V4H4V14H-4V4H-14V-5H-4Z',
 dash:'M-16 -4L-4 -4L-8 -11L2 0L-8 11L-4 4H-14M2 -11L14 0L2 11',
 jump:'M-13 3L0 -10L13 3M-11 13L0 2L11 13',
 ward:'M-9 -16H9V10L0 16L-9 10Z M-4 -9H4M-4 -3H4M0 -6V8M-4 4L0 0L4 4',
 enemy:'M0 -14L12 8L0 4L-12 8Z',
 home:'M-16 0Q-5 -1 0 -13Q5 -1 16 0ZM-9 0V10M9 0V10M-13 11H13M-4 0V11M4 0V11',
 tick:'M-10 -1L-3 7L11 -8'
};
const icons={};
export function ink(c,art){
 let W,H,L,R,T,B,u,sw,sh,X,Y,Z,ui,mode,g,t,dt,camera,buttons;
 const v=new Vector3(),point=new Vector3();
 let pain=0,note='',life=0,notecolor=gold,impact=0,fx=[],hits=[],feed=[],strike=0;
 const setFill=s=>c.fillStyle=s,rect=(x,y,w,h,s)=>{setFill(s);c.fillRect(x,y,w,h)};
 function grad(x,y,a,b,...colors){
   const h=c.createLinearGradient(x,y,a,b);
   colors.forEach((color,i)=>h.addColorStop(i/(colors.length-1),color));return h
 }
 function finish(fill,stroke,width=1){
   if(fill){setFill(fill);c.fill()}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
 }
 function line(x,y,u,v,col,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);finish(null,col,w)}
 function poly(p,col,stroke,width){
   c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length;i++)c.lineTo(...p[i]);c.closePath();finish(col,stroke,width)
 }
 function arc(x,y,r,fill,stroke,width=1,a=0,b=tau){
   c.beginPath();c.arc(x,y,max(.01,r),a,b);finish(fill,stroke,width)
 }
 function label(txt,x,y,size=16,col=ivory,weight=600,face=serif,align='center',shade=0){
   c.font=weight+' '+size+'px '+face;c.textBaseline='middle';c.textAlign=align;
   if(shade){c.strokeStyle='#071219af';c.lineWidth=shade;c.strokeText(txt,x,y)}
   setFill(col);c.fillText(txt,x,y)
 }
 function small(txt,x,y,size=15,col=ivory,align='center',shade=3){
   label(txt,x,y,size,col,600,sans,align,shade)
 }
 function icon(id,x,y,size,col,width=2.1){
   c.save();c.translate(x,y);c.scale(size/32,size/32);
   const path=icons[id]??=new Path2D(paths[id]);c.lineWidth=width;c.strokeStyle=col;c.stroke(path);c.restore()
 }
 function hit(id,title,x,y,w,h){
   w=max(w,ui.hit);h=max(h,ui.hit);
   buttons.push({id,label:title,x:clamp(x-w/2,L,W-R-w),y:clamp(y-h/2,T,Z-h),w,h})
 }
 function gem(x,y,s,color){
   poly([[x-s,y],[x,y-s],[x+s,y],[x,y+s]],color)
 }
 function slit(x,y,w,col){
   const a=w*.5;
   line(x-a,y,x-8,y,grad(x-a,y,x,y,'#dfbc7300',col));
   line(x+8,y,x+a,y,grad(x,y,x+a,y,col,'#dfbc7300'));gem(x,y,4,col)
 }
 function frame(x,y,w,h,fill,edge,r=7,lw=1.15){
   const l=x-w/2,b=x+w/2,q=y-h/2,e=y+h/2;
   poly([[l+r,q],[b-r,q],[b,q+r],[b,e-r],[b-r,e],[l+r,e],[l,e-r],[l,q+r]],fill,edge,lw)
 }
 function button(id,title,x,y,w,h=53,hot=false,txt=title){
   const pressed=ui.down===id,edge=pressed?ivory:hot?gold:'#d0ae72af';
   hit(id,title,x,y,w,h);
   c.save();c.translate(x,y);if(pressed)c.scale(.958,.958);
   const fill=hot?grad(0,-h/2,0,h/2,'#b23b27','#952318','#62160f'):pressed?'#503424':'#0a1a21eb';
   frame(0,0,w,h,fill,edge,8,hot?1.7:1.1);
   frame(0,0,w-8,h-8,null,hot?'#fed4905f':'#d6b89326',6);
   if(hot){
     for(const a of [-1,1]){
       gem(a*(w*.5-20),0,3.6,gold);
       line(a*(w*.5-28),0,a*(w*.5-45),0,'#eec79391')
     }
   }
   label(txt,0,-.5,min(h*.46,(w-(hot?98:25))/txt.length),hot?ivory:gold,700);
   c.restore()
 }
 function tool(id,title,x,y,name=id,r=23){
   hit(id,title,x,y,2*r+7,2*r+7);
   arc(x,y,r,ui.down===id?'#723a22de':'#060e14a6','#f1d8a49c',1.3);
   icon(name,x,y,1.04*r,ivory,name==='pause'?4:2.25)
 }
 function cross(){tool('back','返回',W-R-37*u,T+36*u,'close',22*u)}
 function vignette(strength=.46){
   let a=c.createRadialGradient(W*.5,H*.48,H*.29,W*.5,H*.45,hypot(H,W)*.59);
   a.addColorStop(0,'rgba(2,7,11,0)');a.addColorStop(1,'rgba(0,4,9,'+strength+')');rect(0,0,W,H,a)
 }
 function snow(k=1){
   for(let i=0;i<k*96;i++){
     const f=(i*127.31)%1,b=i*.347,x=((i*113.44+t*(4+21*f)+sin(t+b)*14)%(W+20))-10;
     const y=((i*351.84+t*(22+46*f))%(H+20))-10;
     c.globalAlpha=.14+.6*f*f;
     if(i%7===0)line(x,H-y,x+1.4,H-y-2.8,'#ffc977',1.5);
     else arc(x,y,.48+1.18*f*f,'#deebef')
   }
   c.globalAlpha=1
 }
 function title(){
   rect(0,0,W,H,'#060f11');
   const left=max(0,L-W*.024),w=max(W-left,min(H*1.89,W*1.134)),h=w/2.11;
   const top=clamp((H-h)*.32,-.085*h,H*.08);
   if(art?.naturalWidth||art?.width){
     c.drawImage(art,left,top,w,h)
   }else label('紫禁夜魇',L+sw*.222,T+sh*.228,67,gold,800);
   if(left>0)rect(0,0,left+28,H,grad(left,0,left+28,0,'#060f11','#060f1100'));
   if(top>0)rect(0,0,W,top+36,grad(0,top,0,top+36,'#060f11','#060f1100'));
   const foot=min(H,top+h);
   rect(0,foot-82,W,86,grad(0,foot-82,0,foot,'#060f1100','#060f11'));
   vignette(.41);snow(1);
   const k=min(1.18,sw/867,sh/433),x=clamp(left+.218*w,L+174*k,L+sw*.273);
   const y=clamp(top+h*.46,T+sh*.438,Z-219*k);
   const bw=306*k;
   rect(0,y-28*k,x+bw*.74,276*k,grad(x,0,x+bw*.74,0,'#06111575','#06111500'));
   for(const j of [0,1]){
     const a=x+(j-.5)*bw*.5,sel=ui.mode===j,id=j?'siege':'battle',txt=j?'尸潮守夜':'宫城夺魁';
     hit(id,txt,a,y+4*k,bw*.5,48*k);
     const col=sel?ivory:'#b5baba';
     icon(j?'ward':'sword',a-49*k,y,21*k,sel?gold:'#b9b4a6');
     label(txt,a+13*k,y,20.8*k,col,700,serif,'center',2.6);
     line(a-bw*.25,y+24*k,a+bw*.25,y+24*k,sel?gold:'#bfb59a55',sel?2:1);
     if(sel)gem(a,y+24*k,4.4*k,gold)
   }
   small(ui.mode?'独守三波尸潮，撑到天明':'16 人争夺头名，提防宫中僵尸',x,y+51*k,15.2*k,'#d5d0be');
   button('start','入宫',x,y+109*k,bw,62*k,true,'入  宫');
   for(const j of [0,1]){
     const a=x+(j-.5)*bw*.5,Y=y+180*k,id=j?'robe':'ports';
     hit(id,j?'更换服饰':'入场地点',a,Y,bw*.49,58*k);
     icon(j?'coat':'pin',a-44*k,Y,20*k,ui.down===id?ivory:gold);
     label(j?names[ui.outfit]:spawns[ui.spawn].name,a+1*k,Y,18*k,ivory,600,serif,'center',2.6);
     line(a+43*k,Y-4*k,a+47*k,Y,gold,1.5);line(a+47*k,Y,a+43*k,Y+4*k,gold,1.5)
   }
   line(x,y+171*k,x,y+189*k,'#cfb18280');
   tool('sound','声音',W-R-36*u,T+37*u,ui.save.mute?'mute':'sound',22*u);
   tool('help','玩法',W-R-103*u,T+37*u,'help',22*u);
   if(ui.save.wins+ui.save.clears>0)small('夺魁 '+ui.save.wins+'    守夜 '+ui.save.clears,W-R-24,Z-24,14,gold,'right');
   else if(ui.lite)small('轻量画质',W-R-23,Z-21,13,'#aaa99d','right')
 }
 function robe(){
   rect(0,0,W,H,grad(0,0,W*.636,0,'#020a0cfd','#061117db','#06111700'));vignette();
   const x=L+sw*.235,k=min(sh/432,1.21,sw/854);
   label('更 换 服 饰',x,Y-155*k,32*k,gold,700);slit(x,Y-122*k,271*k,gold);
   names.forEach((name,j)=>{
     const y=Y+(-77+j*68)*k,on=ui.outfit===j;
     hit('cloth'+j,name,x,y,247*k,56*k);
     frame(x,y,247*k,54*k,on?'#723427e6':'#0e181dda',on?gold:'#d1b57477');
     label(name,x-64*k,y,21*k,on?ivory:gold);
     small(['补服红缨','素衫长辫','铁甲披膊'][j],x+14*k,y,15*k,mist,'center',0);
     if(on)icon('tick',x+89*k,y,20*k,gold,3)
   });
   small('服饰只改变外观',x,Y+111*k,14*k,mist);
   button('back','确定',x,Y+163*k,247*k,54*k,true,'确  定')
 }
 function pin(x,y,yaw,r=1){
   c.save();c.translate(x,y);c.rotate(-yaw);c.scale(r,r);
   poly([[0,-13],[9,10],[0,5],[-9,10]],ivory,coal,2);c.restore()
 }
 function mapArt(cx,cy,k,full,choose=false){
   const w=180*k,h=210*k,p=g.p;
   c.save();c.translate(cx,cy);
   const big=full;
   if(full){
     frame(0,0,w+12,h+12,'#101f22',gold,4);frame(0,0,w,h,'#293533','#b79b69',1)
   }else{
     arc(0,0,65,'#05141ce3','#ecd09a9f',2);
     arc(0,0,61,'#1b2b30');c.clip()
   }
   c.save();if(full){c.beginPath();c.rect(-w/2,-h/2,w,h);c.clip()}
   c.scale(k,k);if(!big)c.translate(-p.x,-p.z);
   line(0,-105,0,105,'#9079485f',3);
   for(const s of [-1,1])line(s*34,-104,s*34,104,'#99856433',.55);
   line(-90,80,90,80,'#5c919e53',4);
   for(const a of blocks){
     const x=a.x-a.w*.5,y=a.z-a.d*.5;
     if(!big&&(abs(a.x-p.x)>48+a.w/2||abs(a.z-p.z)>48+a.d/2))continue;
     const col=a.kind==='hall'?'#ab8251':a.h>3?'#967a58':'#6b7365';
     rect(x,y,a.w,a.d,col);
     if(big&&a.kind==='hall'){
       rect(x+.7,y+.7,a.w-1.4,a.d-1.4,'#724a31');line(x+1,a.z,x+a.w-1,a.z,gold,.55)
     }
   }
   if(!choose){
     if(!g.mode){
       const z=g.zone;
       c.beginPath();c.rect(-280,-280,560,560);c.moveTo(z.x+z.r,z.z);c.arc(z.x,z.z,z.r,0,tau);
       setFill('#b429287f');c.fill('evenodd');
       arc(z.x,z.z,z.r,null,'#ff6e48',1.44/k);arc(z.nx,z.nz,max(z.nr,.1),null,ivory,1.51/k)
     }
     for(const b of g.items)if(b.kind==='drop')gem(b.x,b.z,6/k,gold);
     for(const a of g.actors){
       if(!a.id||!a.alive||hypot(p.x-a.x,p.z-a.z)>43)continue;
       arc(a.x,a.z,4/k,a.zombie?jade:'#ff7857','#140a07',1/k)
     }
   }
   c.restore();
   if(big){
     for(const [text,x,y] of [['午门',0,94],['乾清宫',0,-23],['坤宁宫',0,-53],['东六宫',60,-48],['武英殿',-59,15]]){
       label(text,x*k,y*k,13.5,'#e2d6bc',600,serif,'center',3)
     }
     for(const [j,q] of spawns.entries()){
       const on=ui.spawn===j,x=q.x*k,y=q.z*k;
       if(choose){
         hit('point'+j,q.name,cx+x,cy+y,92,52);
         frame(x,y,89,37,on?'#9e3020':'#091719',on?ivory:gold,4);
         label(q.name,x,y,17,on?ivory:gold,700)
       }else label(q.name,x,y+15,14,ivory,600,serif,'center',3)
     }
     if(!choose)pin(p.x*k,p.z*k,ui.yaw,.81)
   }else{
     pin(0,0,ui.yaw,.91);
     c.restore();hit('map','全图',cx,cy,130,130);return
   }
   c.restore()
 }
 function atlas(choose){
   const x=L+sw*.345,y=Y,k=min((sh-52)/210,sw*.51/180,2.48);
   const a=L+sw*.74;
   mapArt(x,y,k,true,choose);
   label(choose?'择地入宫':'紫禁舆图',a,y-130,31,gold,700);slit(a,y-96,224,gold);
   label(choose?spawns[ui.spawn].name:district(g.p.x,g.p.z),a,y-57,26);
   if(choose){
     small('轻触舆图，选择起点',a,y-14,16,mist);
     small(['中轴广场，视野开阔','殿宇之间，矮墙相隔','深巷交错，转角藏敌','古松与山石环绕'][ui.spawn],a,y+21,16,ivory)
   }else{
     small('红点为选手，青点为僵尸',a,y-9,16,mist);
     small(g.mode?'金色菱形为秘藏':'白圈为下一安全区',a,y+24,16,ivory)
   }
   button(choose?'start':'resume',choose?'从此入宫':'返回对局',a,y+107,236,55,true);
   cross()
 }
 function overlay(){
   const p=g.p,k=min(1.32,sh/445,sw/828);
   rect(0,0,W,H,grad(0,0,0,H,'#00080fef','#050f17cc','#03090ff7'));
   if(mode==='ports'||mode==='map'){atlas(mode==='ports');return}
   if(mode==='help'){
     label('入 宫 须 知',X,Y-166*k,33*k,gold);slit(X,Y-132*k,330*k,gold);cross();
     const rows=[
       ['sword','宫城夺魁','你与十五名对手争夺头名。避开红雾，向白圈内移动。'],
       ['ward','尸潮守夜','撑过三波，或提前清完每波。红圈将合，及时闪避。'],
       ['center','移动转向','左手移动，右手滑屏转身。点准星找目标，点小地图看全图。'],
       ['swap','御敌','长按出招，剑有三连击。点切换改用火铳，自动追踪。'],
       ['heal','拾取补给','靠近自动拾取。金符强化，蓝甲护身。点加号使用药葫芦。']
     ];
     for(const [i,[ic,h,txt]] of rows.entries()){
       const y=Y+(-96+i*48)*k;
       icon(ic,X-309*k,y,22*k,gold);label(h,X-242*k,y,18*k,gold);
       label(txt,X-177*k,y,16.4*k,ivory,500,sans,'left')
     }
     button('backHelp','知道了',X,Y+166*k,226*k,53*k,true);return
   }
   if(mode==='pause'){
     tool('sound','声音',W-R-36*u,T+37*u,ui.save.mute?'mute':'sound',22*u);
     tool('help','玩法',W-R-103*u,T+37*u,'help',22*u);
     label(district(p.x,p.z),X,Y-142*k,18*k,gold);slit(X,Y-117*k,253*k,gold);
     label('暂 歇',X,Y-61*k,48*k,ivory,700);
     small(g.mode?'第 '+g.wave+' 波     ·     斩尸 '+p.slain:'存活 '+g.alive+'     ·     淘汰 '+p.kills+'     ·     斩尸 '+p.slain,X,Y-7*k,17*k,gold);
     button('resume','继续对局',X,Y+65*k,271*k,57*k,true);
     button('leave','退出本局',X,Y+139*k,228*k,52*k)
   }else if(mode==='leave'){
     label('退出本局？',X,Y-62,35,gold);small('本局进度不会保留',X,Y-9,17,ivory);
     button('resume','继续对局',X-125,Y+77,224,55,true);button('home','退出',X+125,Y+77,224,55)
   }else{
     const won=mode==='win';
     if(won)snow(.93);
     const reason=g.cause==='curse'?'未能逃离尸煞':g.cause==='fog'?'止步于红雾':g.cause==='zombie'?'遭遇'+(g.lastHit?.name||'宫尸')+'，力战而尽':g.lastHit?'被「'+g.lastHit.name+'」淘汰':'长夜未尽';
     label(g.mode?'尸 潮 守 夜':'宫 城 夺 魁',X,Y-166*k,19*k,gold);slit(X,Y-138*k,338*k,gold);
     label(won?(g.mode?'守 至 天 明':'独 占 鳌 头'):g.mode?'守至第 '+g.wave+' 波':'第 '+g.rank+' 名',X,Y-83*k,54*k,won?gold:ivory,700);
     small(won?(g.mode?'三波尸潮尽退':'十六人中，唯你生还'):reason,X,Y-30*k,17*k,won?ivory:fire);
     const stats=[[g.mode?p.slain:p.kills,g.mode?'斩尸':'淘汰'],[g.mode?round(p.damage):p.slain,g.mode?'伤害':'斩尸'],[ceil(g.time)+' 秒','存活']];
     for(const [i,[a,b]] of stats.entries()){
       const x=X+(i-1)*139*k;
       label(a,x,Y+24*k,28*k,gold,700);small(b,x,Y+59*k,15*k,mist)
     }
     button('again','再来一局',X-124*k,Y+142*k,227*k,56*k,true);
     button('home','返回主菜单',X+124*k,Y+142*k,227*k,56*k)
   }
 }
 function start(){pain=life=impact=strike=0;fx=[];hits=[];feed=[]}
 function notice(msg,seconds=1.5,tint=gold){note=msg;life=seconds;notecolor=tint}
 function effect(e,m){
   const {type,actor,victim}=e,a=m.actors[actor],p=m.p;
   if(type==='hit'){
     if(victim===0){
       pain=.74;
       if(a)hits.push({x:a.x,z:a.z,life:.84})
     }
     if(actor===0){
       impact=.16;fx.push({...e,life:.57,side:(fx.length%2?1:-1)})
     }
   }
   if(type==='slash'&&!actor)strike=.34;
   if(type==='kill'&&actor===0){
     const q=m.actors[victim];
     notice(q.zombie?(q.elite?'尸王已伏':'斩尸  '+p.slain):'淘汰  '+q.name,1.18,ivory)
   }else if(type==='kill'&&victim&&!e.zombie){
     feed.unshift({left:2.27,text:(a?.name||'红雾')+'  ›  '+m.actors[victim].name});feed.length=min(2,feed.length)
   }
   if(type==='drop')notice('宫中秘藏已现，查看舆图',1.75);
   if(type==='shrink')notice('红雾逼近',1.28,fire);
   if(type==='rest')notice('本波已过，附近落下秘藏',2.15);
   if(type==='wave')notice(m.wave===3?'第三波 · 尸王现身':'第二波 · 留意脚下尸煞',1.8,fire);
   if(type==='swap'&&!actor)notice(p.gun?'火铳 · 远袭':'佩剑 · 三连击',.88);
   if(type==='heal'&&!actor)notice('已用金疮药',.82,jade);
   if(type==='pickup'&&!actor)notice(({chip:'金符 · 威力提升',heal:'药葫芦 +1',shield:'护甲补充',drop:'秘藏 · 护甲充满，威力提升'})[e.kind],1.08)
 }
 function project(x,y,z){
   point.set(x,y,z).applyMatrix4(camera.matrixWorldInverse);
   if(point.z>=-.1)return false;point.applyMatrix4(camera.projectionMatrix);
   point.x=(1+point.x)*W/2;point.y=(1-point.y)*H/2;
   return point.x>L+4&&point.x<W-R-4&&point.y>T&&point.y<Z
 }
 function pointTo(x,z,r,col,opacity=1){
   const angle=atan2(x-g.p.x,g.p.z-z)+ui.yaw;
   c.save();c.globalAlpha=opacity;c.translate(W*.5,H*.48);c.rotate(angle);c.translate(0,-r);
   poly([[0,-8],[-11,4],[0,1],[11,4]],col,'#160b0a9c',1);c.restore()
 }
 function focus(){
   const p=g.p,q=g.target;
   let tx=W*.5,ty=H*.465;
   for(const a of g.actors){
     if(!a.id||!a.alive)continue;
     const target=q===a,d=hypot(p.x-a.x,p.z-a.z),top=a.y+(a.elite?2.53:2.05);
     const tint=a.zombie?jade:fire;
     if(d<8&&(!project(a.x,a.y+1,a.z)||point.x<L+102||point.x>W-R-120)){
       if(lineClear(p,a))pointTo(a.x,a.z,H*.246,tint,.8)
     }
     if((!target&&d>14)||!project(a.x,top,a.z)||!lineClear(p,a))continue;
     const x=point.x,y=point.y,w=target?59:31;
     if(y>T+16){
       rect(x-w/2-1,y-1,w+2,6,'#100e12be');
       rect(x-w/2,y,w*a.hp/a.hpMax,4,tint);
       if(a.shield>0)rect(x-w/2,y-2,w*a.shield/60,2,blue);
       if(target||a.elite)small((a.elite?'尸王':a.zombie?'僵尸':a.name)+'  '+ceil(d)+'m',x,y-12,14,ivory,'center',3);
       else gem(x,y-7,3.5,tint)
     }
     if(target&&project(a.x,a.y+1.06,a.z)){tx=point.x;ty=point.y}
   }
   if(q&&hypot(tx-W/2,ty-H*.465)<1&&project(q.x,q.y+1,q.z)){tx=point.x;ty=point.y}
   const r=11+3*impact;
   if(q||p.gun){
     for(const s of [0,1])arc(tx,ty,r,null,impact>0?fire:ivory,1.7,PI*s-.62,PI*s+.62);
     arc(tx,ty,1.7,ivory,coal,.85)
   }
   if(impact>0)for(const i of [-1,1])for(const j of [-1,1])line(tx+6*i,ty+6*j,tx+11*i,ty+11*j,gold,1.7);
   for(const s of fx){
     if(!project(s.x,s.y+.22,s.z))continue;
     c.save();c.globalAlpha=clamp(s.life*4);
     const k=.57-s.life;small(round(s.damage),point.x+s.side*(23+19*k),point.y-32-k*71,s.gun?19:22,gold,'center',3.1);c.restore()
   }
   for(const a of hits)pointTo(a.x,a.z,H*.223,'#ff553d',clamp(a.life*2));
   fx=fx.filter(a=>(a.life-=dt)>0);hits=hits.filter(a=>(a.life-=dt)>0);
   if(!g.mode){
     const s=g.zone,d=hypot(s.nx-p.x,s.nz-p.z)-s.nr;
     if(d>0)pointTo(s.nx,s.nz,H*.311,ivory)
   }
 }
 function action(id,txt,x,y,r,name,color,cool=0,sub=txt){
   const hot=id==='fire',on=ui.held[id],angle=-PI*.5;
   hit(id,txt,x,y,r*2+5,r*2+5);
   c.save();c.translate(x,y);if(on)c.scale(.925,.925);
   arc(0,0,r,hot?on?'#a63d22ed':'#701e15cf':on?'#755334d1':'#06101992',color,1.53);
   arc(0,0,r-4,null,hot?'#f9cd809d':'#ffebc459',1.06);
   if(hot)for(let i=0;i<4;i++){
     gem(r*cos(i*PI*.5),r*sin(i*PI*.5),3.6,gold)
   }
   if(cool>0){
     arc(0,0,r-2,'#000a');arc(0,0,r-2,null,color,3.8,angle,angle+tau*(1-cool))
   }
   if(!cool)icon(name,0,-r*.18,hot?r*.93:r*.74,hot?ivory:color,hot?1.88:2.45);
   else small((cool*(id==='dash'?2.2:5)).toFixed(1),0,-r*.18,r*.52,ivory);
   label(sub,0,r*.47,hot?r*.334:r*.410,ivory,700,serif,'center',2.45);c.restore()
 }
 function game(){
   const p=g.p,z=g.zone,m=ui.mode,out=!m&&hypot(z.x-p.x,z.z-p.z)>z.r;
   vignette(.44);
   if(pain>0||out){
     const grad=c.createRadialGradient(W*.5,H*.48,H*.24,W*.5,H*.48,W*.56);
     grad.addColorStop(0,'#a40c0400');grad.addColorStop(1,'#b2230b');
     c.globalAlpha=max(pain,out?.7:0);rect(0,0,W,H,grad);c.globalAlpha=1
   }
   rect(0,0,W,T+90,grad(0,0,0,T+90,'#030609a2','#03111a00'));
   focus();
   const mx=L+85,my=T+77;
   mapArt(mx,my,1.57,false);small('北',mx,my-59,12.5,ivory);
   frame(mx,T+149,111,25,'#060e11ca','#c4ac7459',3);label(district(p.x,p.z),mx,T+149,16,ivory,600);
   const right=W-R;
   tool('pause','暂停',right-36*u,T+36*u,'pause',23*u);
   tool('center','回正视角',right-36*u,T+105*u,'center',23*u);
   const seat=right-77*u,cy=T+28;
   const stats=m?'余尸  '+g.undead+'     斩尸  '+p.slain:'存活  '+g.alive+'    淘汰  '+p.kills+'    斩尸  '+p.slain;
   small(stats,seat,cy,16.2,ivory,'right',3.8);
   feed=feed.filter(a=>(a.left-=dt)>0);
   for(const [j,f] of feed.entries()){
     c.globalAlpha=min(.88,f.left*2);small(f.text,seat,cy+29+j*22,14,mist,'right');c.globalAlpha=1
   }
   const zoneDist=hypot(p.x-z.nx,p.z-z.nz)-z.nr;
   const state=m?(g.rest?'休整  '+ceil(g.rest)+' 秒':'尸潮  '+g.wave+' / 3     '+ceil(g.remaining)+'s'):
     (out?'脱离红雾':z.shrinking?'红雾逼近':'第 '+z.phase+' 圈')+'    '+ceil(z.left)+'s'+(zoneDist>0?'    距白圈 '+ceil(zoneDist)+'m':'');
   rect(X-161,T+9,322,34,grad(X-160,0,X+160,0,'#02121c00','#07151dea','#02121c00'));
   label(state,X,T+25,17.3,out?fire:ivory,600,serif,'center',3);
   let message=life>0?note:'',col=life>0?notecolor:ivory;
   if(!message&&g.time<3)message='左手移动 · 右手长按出招';
   if(!message&&g.time>3&&g.time<6.2)message='右侧滑动转身 · 点切换使用'+(p.gun?'佩剑':'火铳');
   if(!p.gun&&ui.held.fire&&g.target&&hypot(p.x-g.target.x,p.z-g.target.z)>6.3&&life<=0)
     message='目标较远 · 点切换使用火铳';
   if(g.curse&&hypot(g.curse.x-p.x,g.curse.z-p.z)<g.curse.r){message='尸煞将至 · 立刻离开红圈';col=fire}
   if(message){
     const w=max(106,message.length*16.5+51),y=T+65;
     rect(X-w/2,y-15,w,31,grad(X-w/2,y,X+w/2,y,'#06101500','#061014e9','#061014ea','#06101500'));
     small(message,X,y,16.3,col)
   }
   const l=ui.stick?.x??L+105*u,h=ui.stick?.y??Z-100*u,r=66*u;
   arc(l,h,r,'#08151f54','#feedd49e',1.3);arc(l,h,r-5,null,'#fff4cc40');
   for(let i=0;i<4;i++){
     const a=i*PI*.5;gem(l+(r-10)*cos(a),h+(r-10)*sin(a),4,'#ffeac4b0')
   }
   const x=l+ui.axis.x*r*.71,y=h+ui.axis.z*r*.71;
   arc(x,y,r*.418,'#091318a8','#f7dbacdc',1.6);arc(x,y,r*.33,'#f6deae53');gem(x,y,5,ivory);
   const rx=right-84*u,ry=Z-89*u;
   action('fire','出招',rx,ry,53*u,p.gun?'shot':'sword',gold,0,p.gun?'火铳':'佩剑');
   action('dash','闪避',right-177*u,Z-58*u,34*u,'dash',ivory,p.dashCD/2.2);
   action('jump','跳跃',right-55*u,Z-186*u,34*u,'jump',ivory);
   action('swap','切换',right-144*u,Z-176*u,34*u,'swap',gold);
   const bw=min(227,sw*.245),start=X-bw*.5,by=Z-22;
   action('heal','治疗',min(L+221*u,start-42*u),Z-53*u,31.5*u,'heal',jade,p.healCD/5,'× '+p.kits);
   rect(start-5,by-17,bw+10,32,'#02070bca');rect(start,by-4,bw,12,'#482625');
   rect(start,by-4,bw*clamp(p.hp/100),12,grad(start,0,start+bw,0,'#9d261b','#db5140'));
   rect(start,by-12,bw,5,'#27363e');rect(start,by-12,bw*p.shield/60,5,blue);
   small(ceil(p.hp),X,by+1,14,ivory);
   for(const [j,d] of [-1,0,1].entries())gem(start+bw-23+d*14,by-27,5.3,j<p.tier?gold:'#867664b0');
   if(strike>0)label(['','壹','贰','叁'][p.combo]+' 式',X,by-33,17,gold,700,serif,'center',3);
   if(p.inv>.33)small('护身',start+2,by-27,14,blue,'left');
   life-=dt;strike-=dt;impact-=dt;pain=max(0,pain-dt*1.86)
 }
 function draw(state,match,layout,params,seconds,delta,cam){
   ({W,H,L,R,T,B,u}=layout);Z=H-B;sw=W-L-R;sh=Z-T;X=L+sw/2;Y=T+sh/2;
   ui=params;mode=state;g=match;t=seconds;dt=delta;camera=cam;buttons=[];
   c.clearRect(0,0,W,H);c.save();c.lineJoin=c.lineCap='round';
   if(state==='title')title();
   else if(state==='robe')robe();
   else if(state==='game')game();
   else if(state==='intro'){
     vignette();rect(0,0,W,T+37,'#020406');rect(0,Z-37,W,B+37,'#020406');
     const a=Z-87;
     label(spawns[ui.spawn].name,X,a,32,ivory,700,serif,'center',5);
     small(ui.mode?'独守宫城  ·  三波尸潮':'十六人入宫  ·  最后一人夺魁',X,a+32,15,gold);
     rect(X-93,Z-34,186*ui.fly,2,gold)
   }else{
     if(state==='ports'||state==='help'&&ui.back==='title'){
       title();buttons=[]
     }
     overlay()
   }
   if(ui.fade>0){c.globalAlpha=ui.fade;rect(0,0,W,H,coal)}
   c.restore();return buttons
 }
 return {draw,effect,start,notice}
}

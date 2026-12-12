import {Vector3} from './three.module.js';
import {blocks} from './city.js';
import {lineClear,spawnPoints} from './match.js';
export const ports=['尖沙咀','红磡','中环','湾仔'];
const {PI,sin,cos,hypot,abs,round,min,max,ceil,floor,atan2}=Math,tau=2*PI;
const ink='#0a1025',white='#fffdf6',orange='#ff6724',gold='#ffcf43',aqua='#67fff4',red='#ff5162';
const sans='-apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans CJK SC", sans-serif';
const clamp=(v,a=0,b=1)=>max(a,min(b,v)),wrap=a=>atan2(sin(a),cos(a));
const emblem={
 play:'M-10 -16L15 0L-10 16Z',
 dash:'M-19 -13H-10L1 0L-10 13H-19L-8 0ZM-3 -13H6L18 0L6 13H-3L8 0Z',
 fire:'M3 -19L-12 2H-4L-8 19L13 -5H4L11 -19Z',
 heal:'M-5 -14H5V-5H14V5H5V14H-5V5H-14V-5H-5Z',
 shield:'M0 -15L13 -10L11 5L0 16L-11 5L-13 -10Z',
 jump:'M-17 1L0 -15L17 1L12 6L4 -1V12H-4V-1L-12 6Z M-9 15H9V18H-9Z',
 swap:'M-16 -9H4V-16L17 -6L4 4V-3H-16ZM16 9H-4V16L-17 6L-4 -4V3H16Z',
 pause:'M-10 -12H-3V12H-10ZM3 -12H10V12H3Z',
 mute:'M-16 -5H-10L-2 -13V13L-10 5H-16Z',
 sound:'M-16 -5H-10L-2 -13V13L-10 5H-16Z',
 pin:'M0 18Q-13 3 -13 -4A13 13 0 1 1 13 -4Q13 3 0 18ZM0 1A5 5 0 1 0 0 -9A5 5 0 1 0 0 1Z',
 medal:'M-17 -10L-7 -2L0 -14L7 -2L17 -10L13 7H-13ZM-13 10H13V14H-13Z',
 person:'M-7 -7A7 7 0 1 1 7 -7A7 7 0 1 1 -7 -7 M-14 13Q-14 1 0 1Q14 1 14 13Z',
 close:'M-13 -8L-8 -13L0 -5L8 -13L13 -8L5 0L13 8L8 13L0 5L-8 13L-13 8L-5 0Z'
};
const icons={};
export function display(c){
 let W,H,L,R,T,B,u,mid,safeW,tm,dt,state,ui,g,camera,buttons;
 let banner='',show=0,damage=0,scored=0,lastHurt=null,fx=[],feed=[];
 const point=new Vector3();
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 function gradient(x,y,X,Y,...col){
   let grad=c.createLinearGradient(x,y,X,Y);col.forEach((v,i)=>grad.addColorStop(i/(col.length-1),v));return grad
 }
 function end(fill,stroke,lw=1){
   if(fill){c.fillStyle=fill;c.fill()}
   if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}
 }
 function line(x,y,X,Y,col,w=1){
   c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);end(null,col,w)
 }
 function poly(a,col,stroke=null,lw=1){
   c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();end(col,stroke,lw)
 }
 function arc(x,y,r,col,stroke,lw=1,a=0,b=tau){
   c.beginPath();c.arc(x,y,max(r,.04),a,b);end(col,stroke,lw)
 }
 function label(text,x,y,size=17,col=white,weight=700,align='center',edge=0){
   c.font=min(900,round(weight/100)*100)+' '+size+'px '+sans;c.textAlign=align;c.textBaseline='middle';
   if(edge){c.strokeStyle='#09112dc7';c.lineWidth=edge;c.strokeText(text,x,y)}
   c.fillStyle=col;c.fillText(text,x,y)
 }
 function spaced(text,x,y,s,k,col=white){
   c.font='900 '+s+'px Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;
   for(let i=0;i<text.length;i++)c.fillText(text[i],x+k*(i-(text.length-1)*.5),y)
 }
 function icon(id,x,y,s=1,col=white){
   c.save();c.translate(x,y);c.scale(s,s);
   if(emblem[id]){const p=icons[id]??=new Path2D(emblem[id]);c.fillStyle=col;c.fill(p,'evenodd')}
   if(id==='help'){
     arc(0,0,14,null,col,2.5);
     const p=icons.help??=new Path2D('M-5 -4C-4 -12 10 -9 4 -2L0 1V3');
     c.strokeStyle=col;c.lineWidth=3.3;c.stroke(p);arc(0,8,1.8,col)
   }
   if(id==='sound'){arc(-2,0,10,null,col,3,-.72,.72);arc(-2,0,17,null,col,3,-.75,.75)}
   if(id==='mute'){line(5,-5,15,5,col,3);line(5,5,15,-5,col,3)}
   if(id==='center'){
     arc(0,0,11,null,col,2.5);arc(0,0,3,col);
     for(let j=0;j<4;j++){line(0,-16,0,-9,col,2.3);c.rotate(PI/2)}
   }
   if(id==='chip'){poly([0,-16,16,0,0,16,-16,0],col);poly([0,-8,8,0,0,8,-8,0],ink)}
   c.restore()
 }
 function hit(id,desc,x,y,w,h){
   w=max(w,ui.hit);h=max(h,ui.hit);buttons.push({id,label:desc,x:x-w/2,y:y-h/2,w,h})
 }
 function tool(id,desc,x,y,type=id){
   const r=25*u;hit(id,desc,x,y,2*r+8,2*r+8);
   arc(x,y,r,ui.down===id?'#057581':'#080e29b8','#ffffff8c',1.3);icon(type,x,y,.93*u)
 }
 function plate(x,y,w,h,fill,edge,lw=1,k=9){
   const l=x-w/2,r=x+w/2,a=y-h/2,b=y+h/2;
   poly([l+k,a,r,a,r-k,b,l,b],fill,edge,lw)
 }
 function button(id,text,x,y,w,h,hot=false,ico){
   hit(id,text,x,y,w,h);c.save();c.translate(x,y);
   const on=ui.down===id;if(on)c.scale(.959,.959);
   if(hot){
     c.shadowColor='#ff5f1270';c.shadowBlur=17;
     plate(0,4,w,h,'#c24113',null,1,14);
     c.shadowBlur=0;
     plate(0,0,w,h,gradient(0,-h/2,0,h/2,'#ffe575','#ffb01d'),'#fff386',1.9,14);
     for(let i=0;i<3;i++)plate(w*.5-33-i*11,0,7,h*.94,'#ff7b2460',null,1,13)
   }else plate(0,0,w,h,on?'#274f68':'#0d1733ec','#8ec3db94',1.4);
   const clr=hot?ink:white,sz=min(h*(hot?.425:.364),(w-38)/(text.length+(ico?1.76:0)));
   if(ico)icon(ico,-sz*(text.length*.52+.29),0,sz*.032,hot?clr:aqua);
   label(text,ico?sz*.5:0,-1,sz,clr,900);
   c.restore()
 }
 function logo(x,y,s){
   c.save();c.translate(x,y);c.scale(s,s);c.rotate(-.045);
   c.transform(1,0,-.13,1,0,0);
   // Two-tone masthead, typeset in the device's local Chinese display face.
   c.font='900 92px '+sans;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
   const run=(fill,dy,stroke,lw)=>{
     for(let i=0;i<4;i++){
       const x=(i-1.5)*92,word='維港突圍'[i];
       if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.strokeText(word,x,dy)}
       c.fillStyle=Array.isArray(fill)?fill[i>>1]:fill;c.fillText(word,x,dy)
     }
   };
   run('#191636',8,'#0c132e',8);
   run(ink,2,ink,6);
   run([gradient(0,-44,0,46,'#ffffff','#e1f1ff'),gradient(0,-41,0,42,'#fff180','#ffae18')],-1,null);
   plate(-122,-65,116,19,orange,null,1,5);
   spaced('HONG KONG',-122,-65,12,11);
   for(let i=0;i<4;++i)plate(-57+9*i,-65,6,19,i<2?orange:gold,null,1,5);
   line(-185,65,-140,65,aqua,2);
   line(140,65,181,65,aqua,2);
   spaced('HARBOUR ROYALE',0,66,18,19,white);c.restore()
 }
 function title(won=false){
   const x=L+safeW*.235+4,y=(H+T-B)*.5,k=min(1.15,safeW/846,(H-T-B)/468);
   rect(0,0,W,H,gradient(0,H*.58,W*.69,H*.45,'#060d26e8','#14113488','#1f1b3a00'));
   rect(0,H*.59,W,H*.41,gradient(0,H*.59,0,H,'#160c2700','#120e2f88'));
   if(!won){
     logo(x,y-91*k+sin(tm*1.5)*1.8,k);
     const w=357*k;
     const up=ui.save.wins>0?'冠军 '+ui.save.wins+'    /    单局最高淘汰 '+ui.save.best:'单人对战    /    你与 15 名电脑对手';
     label(up,x,y+17*k,17*k,white,650,'center',3);
     button('start','开始对局',x,y+85*k,w,69*k,true,'play');
     button('ports','空降点   '+ports[ui.spawn],x,y+165*k,w,54*k,false,'pin')
   }else{
     spaced('VICTORY',x,y-145*k,20*k,21*k,aqua);
     label('成功吃鸡！',x,y-83*k,63*k,gold,950,'center',7);
     label('第 1 名    /    16 人',x,y-12*k,23*k,white,800,'center',4);
     label('淘汰 '+g.p.kills+'    ·    伤害 '+round(g.p.damage)+'    ·    '+ceil(g.time)+' 秒',x,y+33*k,18*k,white,650,'center',3);
     button('again','再来一局',x,y+108*k,315*k,62*k,true,'play');
     button('home','主菜单',x,y+185*k,251*k,54*k)
   }
   if(!won){
     tool('sound','声音',W-R-39*u,T+38*u,ui.save.mute?'mute':'sound');
     tool('help','玩法',W-R-107*u,T+38*u);
     if(ui.lite)label('轻量画质',W-R-18,H-B-17,13,'#dde4ed',600,'right',2)
   }
 }
 function pointer(x,y,a,size,col){
   c.save();c.translate(x,y);c.rotate(a);c.scale(size,size);
   poly([0,-11,9,10,0,5,-9,10],col,ink,1.5);c.restore()
 }
 function map(x,y,w,h,big=false,choose=false){
   c.save();c.translate(x,y);c.beginPath();c.rect(-w/2,-h/2,w,h);c.clip();
   rect(-w/2,-h/2,w,h,'#131e38');const k=w/192;
   c.save();c.scale(k,k);
   rect(-96,-16,192,32,'#14627d');
   for(const sign of [-1,1]){
     rect(-96,sign<0?-76:16,192,60,'#26375a');
     for(const j of [17,26,37,53,74])line(-96,j*sign,96,j*sign,j===17?'#61d8db':'#3b4f70',j===17?.73:1.4)
   }
   for(const a of blocks)rect(a.x-a.w/2,a.z-a.d/2,a.w,a.d,a.h>3?'#77809a':'#b98862');
   if(!choose){
     const z=g.zone;
     c.beginPath();c.rect(-100,-80,200,160);c.moveTo(z.x+z.r,z.z);c.arc(z.x,z.z,z.r,0,tau,true);
     c.fillStyle='#ff226769';c.fill('evenodd');
     arc(z.x,z.z,z.r,null,'#ff6191',big?1:2);
     arc(z.nx,z.nz,max(z.nr,1),null,'#f0f9ff',big?.7:1.8);
     for(const o of g.items)if(o.kind==='drop')icon('chip',o.x,o.z,big?.22:.46,gold);
     for(const a of g.actors)if(a.id&&a.alive&&hypot(a.x-g.p.x,a.z-g.p.z)<49){
       arc(a.x,a.z,big?1.75:3.46,'#ff604b','#ffe8b3',big?.48:.94)
     }
     pointer(g.p.x,g.p.z,-ui.yaw,big?.48:.92,aqua)
   }
   c.restore();
   if(big){
     label('九   龙',0,-57*k,15,'#d5eaff',800,'center',3);label('香 港 岛',0,57*k,15,'#d5eaff',800,'center',3);
     label('维    多    利    亚    港',0,0,14,aqua,700);
     for(const [j,q] of spawnPoints.entries()){
       if(choose){
         const active=j===ui.spawn;
         const dx=q.x*k,dy=q.z*k;
         hit('point'+j,ports[j],x+dx,y+dy,118,56);
         plate(dx,dy,112,42,active?gold:'#101937ed',active?white:'#a3eeff',1,7);
         icon('pin',dx-35,dy,.59,active?ink:aqua);
         label(ports[j],dx+9,dy,17,active?ink:white,800)
       }else label(ports[j],q.x*k,q.z*k+Math.sign(q.z)*23,14,white,650,'center',3)
     }
   }
   c.restore();
   c.strokeStyle='#86cee297';c.lineWidth=1.6;c.strokeRect(x-w/2,y-h/2,w,h);
   if(!big)hit('map','全图',x,y,w,h)
 }
 function overlay(){
   const x=mid,y=(H+T-B)/2,back=state==='pause';
   rect(0,0,W,H,gradient(0,0,W,H,'#090d22f3','#0d1433d9','#110e25f5'));
   if(state==='ports'||state==='map'){
     const choose=state==='ports',w=min(safeW*.577,(H-B-T-68)*1.263),h=w*.792;
     const a=L+safeW*.318,b=L+safeW*.808;
     map(a,y,w,h,true,choose);
     label(choose?'选择空降点':'维港全图',b,y-128,30,white,900);
     label(choose?ports[ui.spawn]:'剩余 '+g.alive+' 人',b,y-57,26,gold,800);
     if(choose){
       label(ui.spawn<2?'九龙半岛':'香港岛',b,y-21,18,aqua);
       label('轻触地图切换落点',b,y+14,16,'#c8d5e6',500)
     }else{
       label('白圈  ·  下一安全区',b,y-15,16);
       label('红点  ·  附近的对手',b,y+18,16,'#ff907a');
       label('金钻  ·  空投补给',b,y+51,16,gold)
     }
     button(choose?'start':'resume',choose?'立即空降':'返回对局',b,y+120,213,62,true,'play');
     tool('back','返回',W-R-39*u,T+39*u,'close');return
   }
   if(state==='help'){
     label('对局指南',x,y-162,33,white,900);
     const rows=[
       ['center','移动转向','左手摇杆移动，右手滑动转镜。准星键回正。'],
       ['fire','能量对战','长按发射自动追踪，点切换在脉冲与重击间切换。'],
       ['jump','过海跑圈','入海自动滑行，跳过矮障碍，离开粉色风暴。'],
       ['chip','捡取补给','金晶升级伤害，蓝罐回盾，医疗包需点加号使用。'],
       ['medal','赢得冠军','小地图红点代表附近对手，留到最后就能吃鸡。']
     ];
     const l=x-min(333,safeW*.44);
     for(const [i,[id,key,desc]] of rows.entries()){
       const v=y-99+i*46;
       icon(id,l+16,v,.84,i%2?aqua:gold);
       label(key,l+47,v,19,white,800,'left');label(desc,l+158,v,16.8,'#c7dbf1',550,'left');
       line(l,v+22,2*x-l,v+22,'#adc5db35')
     }
     label('键盘   WASD 移动    J 发射    K 切换    L 闪避    空格跳    H 治疗    R 回正',x,y+130,14,aqua,600);
     button('back','知道了',x,y+185,221,54,true);return
   }
   if(back){
     tool('sound','声音',W-R-39*u,T+39*u,ui.save.mute?'mute':'sound');
     tool('help','玩法',W-R-107*u,T+39*u);
     spaced('PAUSED',x,y-140,14,15,aqua);
     label('对局暂停',x,y-83,43,white,900);
     label('第 '+g.zone.phase+' 圈     /     剩余 '+g.alive+' 人     /     淘汰 '+g.p.kills,x,y-18,19,gold);
     button('resume','继续对局',x,y+72,314,64,true,'play');
     button('leave','退出本局',x,y+156,249,51);
   }else if(state==='leave'){
     label('确定退出本局？',x,y-66,36,white,850);
     label('当前对局不会保留',x,y-7,18,gold);
     button('resume','继续对局',x-121,y+72,221,60,true);button('home','退出',x+121,y+72,206,60)
   }else{
     spaced('MATCH RESULT',x,y-166,15,14,aqua);
     label('第 '+g.rank+' 名',x,y-101,64,gold,900);
     label(g.lastHit?'被「'+g.lastHit.name+'」淘汰':'未能离开风暴',x,y-43,19,white,600);
     for(const [i,[v,desc]] of [[g.p.kills,'淘汰'],[round(g.p.damage),'伤害'],[ceil(g.time)+' s','生存时间']].entries()){
       const xx=x+(i-1)*140;
       label(v,xx,y+14,29,white,900);label(desc,xx,y+46,15,'#b6ccde',500)
     }
     button('again','再来一局',x,y+115,296,59,true,'play');
     button('home','返回主菜单',x,y+191,220,51)
   }
 }
 function notice(msg,seconds=1.6){banner=msg;show=seconds}
 function start(){fx=[];feed=[];lastHurt=null;show=scored=damage=0}
 function effect(e,match){
   const {type,actor,victim}=e,a=match.actors[actor],v=match.actors[victim];
   if(type==='hit'){
     if(!victim){damage=.58;lastHurt=a}
     if(!actor){fx.push({...e,life:.56});scored=.16}
   }
   if(type==='kill'){
     if(actor===0)notice('淘汰  '+v.name+'     +'+match.p.kills,1.93);
     feed.unshift({left:3.05,text:(a?.name||'风暴')+'  ›  '+v.name,me:actor===0});feed.length=min(feed.length,3)
   }
   if(type==='drop')notice('金色空投抵达',1.7);
   if(type==='shrink')notice('风暴正在收缩',1.5);
   if(!actor&&type==='heal')notice('恢复 45 生命',.9);
   if(!actor&&type==='pickup')notice(({shield:'护盾补充',heal:'医疗包 +1',chip:'能量强化  Lv.'+(match.p.tier+1),drop:'空投补给  ·  护盾充满'})[e.kind],1.12);
   if(!actor&&type==='swap')notice(match.p.gun?'切换至重击':'切换至脉冲',.71)
 }
 function project(x,y,z){
   point.set(x,y,z).applyMatrix4(camera.matrixWorldInverse);
   if(point.z>=-.1)return false;
   point.applyMatrix4(camera.projectionMatrix);
   point.x=(point.x+1)*W/2;point.y=(1-point.y)*H/2;
   return point.x>L+8&&point.x<W-R-8&&point.y>T+8&&point.y<H-B
 }
 function aim(){
   const p=g.p;
   let tx=W/2,ty=H*.414,lock=false;
   for(const q of g.actors){
     if(!q.id||!q.alive)continue;
     const r=hypot(q.x-p.x,q.z-p.z);
     if(r>53||!lineClear(p,q))continue;
     const target=q===g.target;
     if(!project(q.x,q.y+1.17,q.z)){
       if(target||r<14){
         const a=atan2(q.x-p.x,p.z-q.z)+ui.yaw;
         pointer(W*.5+sin(a)*145,H*.495-cos(a)*104,a,1.1,red)
       }
       continue
     }
     const x=point.x,y=point.y;
     if(target){tx=x;ty=y;lock=true}
     if(!project(q.x,q.y+2.18,q.z))continue;
     const vy=max(78+T,point.y-11),vx=point.x;
     const rad=target?28:17;
     if(!target&&r>28){poly([vx-4,vy,vx+4,vy,vx,vy+6],red,ink);continue}
     rect(vx-rad-1,vy-1,rad*2+2,9,ink);
     rect(vx-rad,vy+2,rad*2*q.hp/100,4.4,red);
     if(q.shield)rect(vx-rad,vy,rad*2*q.shield/60,2,aqua);
     if(target)label(ceil(r)+' m',vx,vy-12,14,white,750,'center',4)
   }
   c.save();c.translate(tx,ty);
   const r=lock?19:11;
   for(let i=0;i<4;i++){
     c.rotate(PI/2);
     if(lock){arc(0,0,r,null,ink,4,-.35,.35);arc(0,0,r,null,gold,2.5,-.35,.35)}
     else{line(0,r,0,r*.51,ink,3.8);line(0,r,0,r*.51,white,2)}
     if(scored>0)line(5,5,12,12,white,2.5)
   }
   arc(0,0,2.3,white,ink);c.restore();
   for(let i=fx.length-1;i>=0;i--){
     const q=fx[i];q.life-=dt;
     if(q.life<0){fx.splice(i,1);continue}
     if(!project(q.x,q.y+.28,q.z))continue;
     c.save();c.globalAlpha=clamp(q.life*5);label(q.damage,point.x+32,point.y-10-75*(.56-q.life),q.gun?26:21,q.gun?gold:white,900,'left',4);c.restore()
   }
   if(damage>0&&lastHurt){
     const a=atan2(lastHurt.x-p.x,p.z-lastHurt.z)+ui.yaw;
     c.save();c.globalAlpha=min(1,damage*3);c.translate(W/2,H/2);c.rotate(a);
     arc(0,0,101,null,'#ff385e',7,-1.98,-1.16);
     poly([-10,-94,0,-107,10,-94],'#ff385e');c.restore()
   }
 }
 function pad(id,desc,x,y,r,tint,ratio=0,sub='',ico=id){
   hit(id,desc,x,y,2*r+6,2*r+6);
   c.save();c.translate(x,y);
   const down=ui.held[id]||ui.down===id,fire=id==='fire';
   if(down)c.scale(.934,.934);
   arc(0,0,r,fire?'#f38a14b8':'#0c142eb5',tint,2);
   arc(0,0,r-5,gradient(0,-r,0,r,tint+(down?'92':'41'),tint+'02',tint+'21'),tint+'61',1.1);
   arc(0,0,r-2,null,'#ffffffbb',1.8,-2.44,-.76);
   if(ratio>0)arc(0,0,r,null,white,3.7,-PI*.5,-PI*.5+tau*clamp(1-ratio));
   c.globalAlpha=ratio>.04?.66:1;
   icon(ico,0,-r*.17,r*(fire?.025:.023),tint);
   label(sub||desc,0,r*.49,max(13,r*.34),white,800,'center',fire?2:0);
   c.restore()
 }
 function compass(){
   const z=g.zone,p=g.p,m=mid,y=T+20;
   const a=ui.yaw,deg=(-a*180/PI%360+360)%360;
   for(let j=-6;j<=6;j++){
     let val=floor(deg/15)+j,d=val*15-deg;
     if(abs(d)>69)continue;
     const x=m+d*2;
     if(val%3===0)label(['北','东北','东','东南','南','西南','西','西北'][(val+24)%24/3],x,y,13.7,white,700,'center',3);
     else line(x,y-2,x,y+3,'#dfecffb2',1.6)
   }
   poly([m-4,T+3,m+4,T+3,m,T+10],gold);
   const d=hypot(p.x-z.x,p.z-z.z),next=hypot(p.x-z.nx,p.z-z.nz);
   const outside=d>z.r,go=next>z.nr;
   plate(m,y+31,go?252:203,32,outside?'#bd2553dd':'#0b1229c9');
   const sec=ceil(z.left);
   const s=outside?'脱离风暴':z.shrinking?'缩圈中':'第 '+z.phase+' 圈';
   label(s+'  '+String(sec).padStart(2,'0')+'s',m-(go?49:0),y+31,16,outside?white:z.shrinking?gold:white,740);
   if(go){
     const angle=atan2(z.nx-p.x,p.z-z.nz)+a;
     pointer(m+24,y+31,angle,.93,aqua);
     label(ceil(next-z.nr)+' m',m+44,y+31,16,aqua,800,'left')
   }
 }
 function game(){
   const p=g.p,z=g.zone,base=H-B;
   const outside=hypot(p.x-z.x,p.z-z.z)>z.r;
   if(outside||damage>0){
     const grad=c.createRadialGradient(W/2,H/2,H*.25,W/2,H/2,W*.55);
     grad.addColorStop(0,'#fe264500');grad.addColorStop(1,outside?'#ef298e':'#ff1040');
     c.save();c.globalAlpha=max(damage,outside?.53+.14*sin(tm*5):0);rect(0,0,W,H,grad);c.restore()
   }
   aim();rect(0,0,W,T+112,gradient(0,0,0,T+112,'#050a23c5','#08102900'));
   compass();
   const mw=149,xx=L+18+mw/2,yy=T+15+mw*.396;
   map(xx,yy,mw,mw*.792);
   const where=p.water?'维多利亚港':ports[(p.x>0?1:0)+(p.z>0?2:0)];
   plate(xx,T+145,mw-2,25,'#10182dc9');label(where,xx,T+145,15,white,750);
   tool('pause','暂停',W-R-39*u,T+38*u);
   tool('center','回正视角',W-R-40*u,T+106*u);
   const cx=W-R-75*u-75,cy=T+32;
   plate(cx,cy,148,35,'#09102ad4');
   icon('person',cx-51,cy,.62,white);label(g.alive,cx-24,cy,21,white,900);
   line(cx-1,cy-10,cx-1,cy+10,'#c0c2dd5a');icon('center',cx+22,cy,.61,orange);label(p.kills,cx+45,cy,21,gold,900);
   feed=feed.filter(q=>(q.left-=dt)>0);
   for(const [i,q] of feed.entries()){
     const size=14,px=cx+67,py=cy+37+i*22;
     c.save();c.globalAlpha=clamp(q.left*3);
     label(q.text,px,py,size,q.me?gold:'#f6f2ff',600,'right',3.7);c.restore()
   }
   const left=ui.stick?.x??L+110*u,top=ui.stick?.y??base-110*u,r=70*u;
   arc(left,top,r,'#07132b55','#ecf8ff84',1.8);
   arc(left,top,r*.73,null,'#cceeff3a',1.3);
   for(let j=0;j<4;j++){
     c.save();c.translate(left,top);c.rotate(PI*j/2);poly([-6,-r*.8,0,-r*.89,6,-r*.8],'#ffffffae');c.restore()
   }
   const kx=left+ui.axis.x*r*.7,ky=top+ui.axis.z*r*.7;
   arc(kx,ky,r*.44,'#bfffffa8','#f1fffcdd',2.1);arc(kx,ky,r*.35,null,'#ecffff82',1.3);
   const rx=W-R-72*u,ry=base-79*u;
   pad('fire','发射',rx-14*u,ry-13*u,56*u,'#fff498',0,p.gun?'重击':'脉冲');
   pad('dash','闪避',rx-105*u,ry+9*u,34*u,aqua,p.dashCD/2.2);
   pad('jump','跳跃',rx+16*u,ry-115*u,35*u,white);
   pad('swap','切换',rx-70*u,ry-105*u,34*u,'#ffd867');
   const bw=min(218,safeW*.248),sx=mid-bw*.5+6,sy=base-28;
   const hx=min(L+229*u,sx-39*u);
   pad('heal','治疗',hx,base-57*u,31*u,'#7affe1',p.healCD/5,'×'+p.kits);
   rect(sx-5,sy-23,bw+10,36,'#0b1027cd');
   rect(sx,sy-18,bw,7,'#3a4160');rect(sx,sy-18,bw*p.shield/60,7,aqua);
   rect(sx,sy-8,bw,16,'#402739');rect(sx,sy-8,bw*p.hp/100,16,p.hp<32?'#ff5a4b':'#64dc88');
   label(ceil(p.hp),sx+bw/2,sy,14,white,800,'center',2.7);
   label('Lv.'+(p.tier+1),sx+bw-1,sy-33,15,gold,800,'right',3);
   if(p.inv>.25)label('保护中',sx+1,sy-33,14,aqua,700,'left',3);
   let text=show>0?banner:'';
   if(!text&&g.time<3.6)text='左手移动  ·  右手长按发射';
   if(!text&&p.water&&g.time<7)text='水上加速  ·  自动滑行';
   if(!text&&!p.water&&g.time>=4&&g.time<7)text='滑动空白处转镜  ·  点小地图看全图';
   if(text){
     const y=T+94;
     plate(mid,y,36+text.length*16.3,32,'#111933c9');
     label(text,mid,y,16,gold,740)
   }
   damage=max(0,damage-dt*1.6);show-=dt;scored-=dt
 }
 function draw(mode,match,layout,input,seconds,delta,cam){
   ({W,H,L,R,T,B,u}=layout);state=mode;ui=input;g=match;tm=seconds;dt=delta;camera=cam;
   mid=(W+L-R)/2;safeW=W-L-R;buttons=[];
   c.clearRect(0,0,W,H);c.save();c.lineJoin=c.lineCap='round';
   if(state==='title'||state==='win')title(state==='win');
   else if(state==='game')game();
   else if(state==='drop'){
     rect(0,0,W,T+85,gradient(0,0,0,T+85,'#080e2fbb','#080e2f00'));
     label('空降  /  '+ports[g.spawn],mid,T+46,24,white,900,'center',4);
     const y=H-B-46;plate(mid,y,261,38,'#090f27b9');
     label('16 人参赛  ·  生存到最后',mid,y,17,white,750);
     rect(mid-128,y+19,256*ui.fly,3,gold)
   }else overlay();
   if(ui.fade>0){c.globalAlpha=ui.fade;rect(0,0,W,H,ink)}
   c.restore();return buttons
 }
 return {draw,effect,start,notice}
}

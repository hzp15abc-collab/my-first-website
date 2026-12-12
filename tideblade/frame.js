// Underwater theatre | draw the world in 500-unit coordinates, independent of device density.
window.Frame = (c,images)=>{
  'use strict';
  const {PI,sin,cos,max,min,abs,sqrt,round,floor,random}=Math,TAU=PI*2;
  const clamp=(n,l=0,h=1)=>max(l,min(h,n)),gold='#ffe4a0',cyan='#83fff4',white='#fff9ec',ink='#031932';
  let W,H,L,R,T,B,u,portrait,tm,game,cam,fx=[],ghosts=[],flash=0,shake=0,hurt=0,banner='',showFor=0,dt,tilt=0;
  const shapes=new Map();
  function path(d,color,edge,width=1) {
    let p=shapes.get(d);if(!p)shapes.set(d,p=new Path2D(d));
    if(color){c.fillStyle=color;c.fill(p)}
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p)}
  }
  function circ(x,y,r,color,edge,width=1){
    if(r<=0)return;c.beginPath();c.arc(x,y,r,0,TAU);
    if(color){c.fillStyle=color;c.fill()}
    if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
  }
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function roundRect(x,y,w,h,r,col,edge){
    r=min(w*.5,h*.5,r);c.beginPath();c.moveTo(x+r,y);
    c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);
    c.closePath();if(col){c.fillStyle=col;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=1.25;c.stroke()}
  }
  function line(x,y,a,b,col,width=1){
    c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
  }
  function grad(x,y,x2,y2,...cols){
    const g=c.createLinearGradient(x,y,x2,y2);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g;
  }
  const fonts='-apple-system, "PingFang SC", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif';
  function txt(s,x,y,size,col=white,weight=700,align='center',shadow=false){
    c.textAlign=align;c.textBaseline='middle';c.font=(Math.round(weight/100)*100)+' '+size+'px '+fonts;
    if(shadow){c.lineJoin='round';c.strokeStyle='#04182c95';c.lineWidth=4;c.strokeText(s,x,y)}
    c.fillStyle=col;c.fillText(s,x,y);
  }
  function tracking(s,x,y,size,spacing,col=white) {
    c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px Georgia,serif';
    for(let i=0;i<s.length;i++)c.fillText(s[i],x+(i-(s.length-1)/2)*spacing,y);
  }
  function star(x,y,r,color,angle=0){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(.075*r,.1*r);
    path('M0 -10Q1 -1 10 0Q1 1 0 10Q-1 1 -10 0Q-1 -1 0 -10',color);c.restore()
  }
  const glows={};
  function glow(x,y,r,color,opacity=1){
    if(!glows[color]){
      const canvas=document.createElement('canvas');canvas.width=canvas.height=100;
      const a=canvas.getContext('2d'),g=a.createRadialGradient(50,50,0,50,50,50);
      g.addColorStop(0,color);g.addColorStop(.34,color+'83');g.addColorStop(1,color+'00');
      a.fillStyle=g;a.fillRect(0,0,100,100);glows[color]=canvas;
    }
    const alpha=c.globalAlpha;c.globalAlpha*=opacity;c.drawImage(glows[color],x-r,y-r,r*2,r*2);c.globalAlpha=alpha;
  }
  function sigil(type,x,y,scale,color=white){
    c.save();c.translate(x,y);c.scale(scale,scale);c.lineCap='round';c.lineJoin='round';
    const d={
      sword:'M-12 8L8 -16L19 -19L16 -8L-8 12Z M-18 3L-3 18L-1 14L-14 1Z M-14 11L-20 17L-17 20L-11 14Z',
      dash:'M-20 -14L-10 -14L3 0L-10 14L-20 14L-7 0Z M-3 -14L7 -14L20 0L7 14L-3 14L10 0Z',
      jump:'M-19 2L0 -17L19 2L15 8L4 -2L4 17L-4 17L-4 -2L-15 8Z',
      cannon:'M-17 -1L5 -16L17 -4L2 15L-9 15L-9 7Z M6 -18L10 -22L22 -10L18 -6Z M-16 3A8 8 0 1 0 -8 17L-12 16L-12 9Z',
      pause:'M-10 -13H-3V13H-10Z M3 -13H10V13H3Z',
      play:'M-8 -14L13 0L-8 14Z',
      audio:'M-18 -6H-11L-2 -14V14L-11 6H-18Z',
      mute:'M-18 -6H-11L-2 -14V14L-11 6H-18Z',
      heart:'M0 15C-6 10 -19 2 -17 -7Q-14 -19 0 -10Q14 -19 17 -7C19 2 6 10 0 15Z',
      crown:'M-19 -12L-8 -4L0 -16L8 -4L19 -12L13 7H-13Z M-13 10H13V14H-13Z',
      next:'M-8 -15L-1 -15L12 0L-1 15H-8L4 0Z'
    };
    if(d[type])path(d[type],color);
    if(type==='audio')path('M5 -8Q13 0 5 8M11 -14Q24 0 11 14',null,color,3.6);
    if(type==='mute')path('M6 -6L18 6M18 -6L6 6',null,color,3.5);
    if(type==='help'){circ(0,0,16,null,color,2.5);path('M-6 -5C-5 -15 12 -10 4 -2L0 1V3',null,color,3);circ(0,8,1.9,color)}
    if(type==='infinite')path('M0 0C-25 -35 -25 35 0 0C25 -35 25 35 0 0Z',null,color,4.7);
    if(type==='back')path('M6 -13L-8 0L6 13',null,color,4);
    if(type==='sword')path('M-8 8L17 -17L14 -9Z','#077fa58c');
    if(type==='cannon')circ(-12,11,3,'#88412f');
    c.restore()
  }
  function jewel(x,y,kind,s=1){
    c.save();c.translate(x,y);c.scale(s,s);
    if(kind==='heal'){
      glow(0,0,28,'#ff526c',.75);sigil('heart',0,0,.79,'#ff6670');path('M0 -6V6M-6 0H6',null,white,2.6)
    }else{
      let pearl=kind==='pearl';
      glow(0,0,22,pearl?'#a1faff':'#ffc636',.75);
      c.scale(.76+.21*sin(tm*4+x/60),1);
      path('M0 -13L10 -2L8 6L0 13L-9 4L-10 -2Z',pearl?'#43f6ff':'#ffaf20',pearl?'#c7ffff':'#fff393',1.6);
      path('M0 -12L-3 2L-9 -2Z M0 -12L9 -2L3 1Z','#fffee9');
      path('M0 12L3 1L8 -2L7 5Z',pearl?'#4795ed':'#ff6526');
      path('M0 -10L3 1L0 6L-3 2Z',white);
    }
    c.restore();
  }
  function init(g,w) {
    if(game)for(const a of game.pads)if(a.art){a.art.width=a.art.height=1;a.art=null}
    game=g;fx=[];ghosts=[];showFor=hurt=shake=tilt=0;flash=.36;
    const span=g.mode==='story'?w:max(w,1030);
    const focus=g.mode==='boss'?(g.boss.x+g.p.x)/2:g.p.x;
    cam=clamp(focus-span*(g.mode==='story'?.32:.5),0,max(g.len-span,0));
    for(const [i,p] of g.pads.entries())p.art=Reef.build(p.w,p.floating?60:Math.ceil(585-p.y),g.stage,i*151+27,p.floating);
  }
  function burst(x,y,color,n,v,mode='spark'){
    for(let i=0;i<n;i++){
      const a=random()*TAU,f=(.22+random()*.78)*v;
      fx.push({x,y,color,vx:cos(a)*f,vy:sin(a)*f-47,life:0,dur:.21+random()*.28,mode,r:2+random()*5});
    }
  }
  const ring=(x,y,color,r)=>fx.push({x,y,color,mode:'ring',r,dur:.31,life:0,vx:0,vy:0});
  const float=(x,y,color,label,sz=22)=>fx.push({x,y,color,mode:'text',label,sz,dur:.67,life:0,vx:0,vy:-77});
  function notice(s,d=1.75){banner=s;showFor=d}
  function effect(e) {
    const {x,y,type}=e;
    switch(type){
      case 'land':case 'jump':case 'double':burst(x,y,cyan,9,104,'bubble');if(type==='double')ring(x,y,cyan,43);break;
      case 'dash':ring(x,y,cyan,43);burst(x,y,cyan,12,160);break;
      case 'shot':burst(x,y,gold,6,146);shake=e.heavy?3:1.5;break;
      case 'hit':{
        let col=e.melee?cyan:gold;
        burst(x,y,col,e.melee?13:8,279);ring(x,y,col,34);
        float(x+random()*30-15,y-24,e.damage>3?gold:white,e.damage,e.damage>3?29:20);
        shake=e.melee?5:2.5;break
      }
      case 'parry':burst(x,y,white,15,297);float(x,y-36,cyan,'弹反',23);ring(x,y,cyan,65);flash=.12;break;
      case 'kill':burst(x,y,'#ffac5d',23,265);burst(x,y,'#ff677b',12,211,'star');ring(x,y,gold,79);shake=6;
        if(e.big){flash=.49;shake=12;burst(x,y,gold,51,415,'star')}break;
      case 'hurt':hurt=.46;shake=9;burst(x,y,'#ff675f',17,196);break;
      case 'pickup':burst(x,y,gold,6,123,'star');if(e.n>1)float(x,y,cyan,'+5');break;
      case 'heal':ring(x,y,'#ff9c9c',51);float(x,y-16,'#ffdfd2','生命恢复',19);break;
      case 'checkpoint':notice('潮灯点亮  ·  生命与炮能已回满',2);ring(x,y,cyan,122);burst(x,y,cyan,25,180,'star');break;
      case 'boss':notice('深渊蟹王  ·  跳起躲开红色地浪',2.5);shake=6;break;
      case 'wave':notice('第 '+e.n+' 波  ·  '+(e.n%5?'守住回廊':'蟹王来袭'));break;
      case 'blast':shake=8;burst(x,y,'#ff945a',24,208);break;
      case 'open':ring(x,y,cyan,115);if(game.mode==='story')notice('守卫已击败  ·  进入光门');break;
      case 'clear':flash=.56;burst(x,y,gold,39,386,'star');break;
      case 'death':burst(x,y,'#ff765a',31,299,'star');break;
    }
    if(fx.length>200)fx.splice(0,fx.length-200);
  }
  function particles(){
    for(const q of fx){
      q.life+=dt;let k=q.life/q.dur;if(k>=1)continue;
      let {mode,x,y,r,color,vx,vy}=q;
      q.x+=vx*dt;q.y+=vy*dt;
      c.globalAlpha=clamp((1-k)*2);
      if(mode==='ring')circ(x,y,r*sqrt(k),null,color,3*(1-k));
      else if(mode==='text')txt(q.label,x,y,q.sz*(1+.13*sin(k*PI*2)),color,900,'center',true);
      else if(mode==='bubble')circ(x,y,r*(1-k),null,'#aaf9ffc4',1.2);
      else {
        q.vy+=dt*374;
        if(mode==='star')star(x,y,r*(2-k),color,k*2);
        else line(x,y,x-vx*.061*(1-k),y-vy*.061*(1-k),color,3.8*(1-k));
      }
    }
    c.globalAlpha=1;fx=fx.filter(q=>q.life<q.dur);
  }
  function projectile(b){
    const {x,y,r,friend,surge}=b;
    let col=friend?'#ffc542':'#ff2052';
    c.save();c.translate(x,y);c.rotate(Math.atan2(b.vy,b.vx));
    glow(0,0,r*3,col,.75);
    if(surge){
      if(b.vx<0)c.scale(1,-1);
      path('M-53 15Q-17 -3 -28 -39Q21 -21 22 15Z','#ff1e47','#ffb078',3);
      path('M-25 11Q-6 -3 -14 -22Q11 -5 14 11Z','#fff1bb');
    }else{
      c.scale(r/10,r/10);
      path('M-64 0L0 -9V9Z',grad(-64,0,0,0,col+'00',col));
      circ(0,0,10,col,friend?'#fff7a0':'#540027',1.9);
      circ(0,0,6,friend?'#ffffe5':'#ffc7a2');
      if(!friend)circ(0,0,2.9,'#ff2b50');
    }
    c.restore();
  }
  function drawWorld(g,active) {
    const {p}=g,t=g.time;
    if(!active)dt=0;
    showFor-=dt;shake=max(0,shake-40*dt);flash=max(0,flash-dt*1.45);hurt=max(0,hurt-dt);
    const trail=g.mode==='story'&&!(g.boss?.awake&&g.boss.hp>0);
    // In an arena keep both combatants framed, even on squarer browser windows.
    const span=g.mode==='story'?W:max(W,1030),zoom=W/span;
    const rightEdge=max(0,g.len-span+(trail?139:0));
    const duel=g.boss?.hp>0&&(g.boss.awake||g.mode==='boss');
    const focus=duel?clamp((g.boss.x+p.x)*.5,p.x-span*.34,p.x+span*.34):p.x;
    const target=clamp(focus-span*(trail?.325:.5),0,rightEdge);
    cam+=clamp((target-cam)*(1-Math.exp(-8.8*dt)),-dt*830,dt*830);
    if(p.x-cam>span*.92||p.x-cam<span*.08)cam=target;
    cam=clamp(cam,0,rightEdge);
    const left=g.len<span?(g.len-span)/2:cam;
    const visible=(x,m=94)=>x>left-m&&x<left+span+m;
    Water.draw(c,g.stage===1?images.depth:images.realms,W,H,g.stage,cam,g.len,t);
    // Keep the action just above the touch targets. Ease the framing up on high jumps.
    const lift=clamp(19+B*.53+(u-1)*52,16,42);
    const aim=clamp((p.y-125)/91)*lift;
    tilt+=(aim-tilt)*(1-Math.exp(-dt*8));
    const fireX=W-R-92*u*max(.88,min(1,W/910));
    nearPad=abs((p.x-left)*zoom-fireX)<76||g.mobs.some(e=>abs((e.x-left)*zoom-fireX)<(e.kind==='boss'?132:79));
    c.save();c.translate(0,335*(1-zoom));c.scale(zoom,zoom);
    c.translate(-left+(random()-.5)*shake,(random()-.5)*shake-tilt);
    for(const a of g.pads)if(a.x+a.w>=left-40&&a.x<left+span+40)c.drawImage(a.art,a.x-40,a.y-80);
    if(g.beacon&&visible(g.beacon.x)){
      c.save();c.translate(g.beacon.x,g.beacon.y);Reef.beacon(c,t,g.beacon.lit);c.restore();
    }
    if(g.mode==='story'&&visible(g.gate.x)){
      c.save();c.translate(g.gate.x,g.gate.y);
      Reef.gate(c,t,g.gate.open);
      if(!g.gate.open)txt('击败守卫',0,-167,16,gold,700,'center',true);
      else sigil('next',0,-72,1+.12*sin(5*t));c.restore()
    }
    for(const q of g.gems)if(visible(q.x,32)){
      const y=q.y+sin(t*3+q.x/58)*4;
      jewel(q.x,y,q.kind,q.kind==='pearl'?1.3:1);
      if(sin(t*4+q.x)>.86)star(q.x+6,y-9,8,white,t)
    }
    for(const h of g.hazards){
      const v=h.age>.83,sz=v?156:13+6*sin(22*t);
      rect(h.x-42,h.y-156,84,156,grad(0,h.y-156,0,h.y,'#ff265000',v?'#ff3047de':'#ff36504d'));
      rect(h.x-40,h.y-sz,80,sz,grad(0,h.y-sz,0,h.y,'#ff352000','#ff4551','#ffe697'));
      if(!v)txt('!',h.x,h.y-28,22,'#ffdb9f',900,'center',true);
    }
    for(const e of g.mobs)if(visible(e.x,155)){
      const big=e.kind==='boss';
      c.save();c.translate(e.x,e.y);
      if(e.kind!=='ray'){c.scale(1,.22);circ(0,0,big?83:29,'#010c2b94');c.scale(1,1/.22)}
      Actors.foe(c,e,t);
      if(!big&&(e.hp<e.max||e.guard)){
        rect(-23,-69,46,6,'#190f2f');rect(-22,-68,44*e.hp/e.max,4,e.guard?gold:'#ff655f');
      }
      if(e.guard&&!big)sigil('crown',0,-85,.56,gold);
      if(e.action==='windup'){
        const top=big?-184:e.guard?-116:-93;
        glow(0,top,28,'#ff534e');circ(0,top,13,'#bd123d','#ffeacc',1.5);
        txt('!',0,top-.5,20,white,900);
        if(big)txt(['散射','冲锋','地浪'][e.pattern],0,top-29,17,'#ffecbd',800,'center',true)
      }
      c.restore();
    }
    if(dt>0&&p.action==='dash'&&(!ghosts.length||t-ghosts[ghosts.length-1].t>.022))ghosts.push({t,p:{...p}});
    ghosts=ghosts.filter(i=>t-i.t<.17);
    for(const i of ghosts){
      c.save();c.globalAlpha=.45*(1-(t-i.t)/.17);c.translate(i.p.x,i.p.y);Actors.hero(c,i.p,i.t);c.restore()
    }
    if(p.ground){c.save();c.translate(p.x,p.y);c.scale(1,.21);circ(0,0,33,'#010c2baa');c.restore()}
    if(dt>0&&abs(p.vx)>160&&random()<dt*33)fx.push({x:p.x-p.face*25,y:p.y-30+random()*15,color:cyan,mode:'bubble',vx:-p.vx*.16,vy:-40-random()*55,dur:.28+random()*.45,life:0,r:2+random()*4});
    c.save();c.translate(p.x,p.y);
    if(p.inv>.12&&p.action!=='dash'&&sin(t*30)<0)c.globalAlpha=.61;
    Actors.hero(c,p,t);c.restore();
    for(const b of g.balls)if(visible(b.x))projectile(b);
    particles();c.restore();
    if(hurt>0){
      const fade=c.createRadialGradient(W/2,H/2,120,W/2,H/2,W*.57);
      fade.addColorStop(0,'#ff253400');fade.addColorStop(1,'#ff1722');
      c.globalAlpha=hurt;rect(0,0,W,H,fade);c.globalAlpha=1;
    }
    if(flash>0){c.globalAlpha=flash;rect(0,0,W,H,'#b1fffd');c.globalAlpha=1}
  }
  let buttons,ui,nearPad=false;
  function box(id,label,x,y,w,h){
    buttons.push({id,label,x:x-w/2,y:y-h/2,w,h});
  }
  function tool(id,label,x,y,icon) {
    const r=25*u;
    circ(x,y,r,'#011e39ac','#d5fcff8c',1.4);sigil(icon,x,y,.88*u);
    box(id,label,x,y,2*r+9,2*r+9);
  }
  function pad(id,label,x,y,r,col,fade=false) {
    const down=ui.held[id];
    box(id,label,x,y,r*2+9,r*2+9);
    c.save();c.translate(x,y);
    if(down){glow(0,0,r*1.62,col,.62);c.scale(.94,.94)}
    c.globalAlpha=(fade?.52:1)*(nearPad&&id==='cannon'&&!down?.53:1);
    circ(0,0,r,'#051a37a9',col,2.1);
    circ(0,0,r-5,grad(0,-r,0,r,col+(down?'ba':'51'),col+'0a',col+(down?'c0':'39')),col+'70',1.1);
    c.beginPath();c.arc(0,0,r-2.6,-2.57,-.93);c.strokeStyle=white;c.lineWidth=1.8;c.stroke();
    if(fade&&id==='dash'){
      c.beginPath();c.arc(0,0,r,-PI/2,-PI/2+TAU*(1-game.p.dashCD/(game.perk.includes('wind')?.49:.86)));
      c.strokeStyle=white;c.lineWidth=4;c.stroke();
    }
    sigil(id,0,-r*.15,r*.023,col);txt(label,0,r*.53,max(13,r*.326),white,700);
    c.restore();
  }
  function hud(g) {
    const p=g.p;
    rect(0,0,W,109+T,grad(0,0,0,109+T,'#01172bcb','#01172b42','#01172b00'));
    const lx=26+L,ty=T+34;
    for(let i=0;i<p.max;i++){
      const x=lx+12+i*32;
      sigil('heart',x,ty,.87,'#082741');
      sigil('heart',x,ty,.73,i<p.hp?'#ff515f':'#2d4760');
      if(i<p.hp){circ(x-5,ty-5,2.7,'#ffcfc0');line(x-6,ty+.5,x,ty+6,'#ed2e55',2.1)}
    }
    for(let i=0;i<6;i++){
      const x=lx+i*32,y=ty+21;
      roundRect(x-1,y-1,30,10,3,'#05233d');
      const charge=clamp(p.ammo-i);
      if(charge>0)roundRect(x+1,y+1,26*charge,6,2,charge===1?'#ffdc76':'#ec8b39');
    }
    const boss=g.boss?.hp>0&&(g.boss.awake||g.mode==='boss');
    const cx=W*.5;
    if(boss){
      txt('深 渊 蟹 王',cx,ty-6,18,white,800,'center',true);
      let w=min(303,W*.27);
      roundRect(cx-w/2-2,ty+11,w+4,11,6,'#300f29','#f5c592');
      roundRect(cx-w/2,ty+13,w*g.boss.hp/g.boss.max,7,5,grad(cx-w/2,0,cx+w/2,0,'#ff4933','#ff8960'));
    }else if(g.mode==='story'){
      const w=min(168,W*.17);
      txt('0'+g.stage+'   '+g.name,cx,ty-5,18,white,750,'center',true);
      line(cx-w/2,ty+15,cx+w/2,ty+15,'#073653a8',5);
      const f=clamp(p.x/g.gate.x);
      line(cx-w/2,ty+15,cx-w/2+w*f,ty+15,cyan,3);star(cx-w/2+w*f,ty+15,8,white);
    }else txt('第 '+g.wave+' 波',cx,ty,21,white,800,'center',true);
    const px=W-R-38*u;
    tool('pause','暂停',px,T+36*u,'pause');
    const story=g.mode==='story';
    if(story)jewel(px-132*u,ty,'gem',1.04);
    txt(story?String(g.crystals).padStart(3,'0'):g.score+' 分',px-56*u,ty,23,gold,850,'right',true);
    if(g.streak>=3&&g.streakTime>.03){
      c.save();c.translate(lx+4,ty+69);c.transform(1,0,-.15,1,0,0);
      txt(g.streak+' 连击',0,0,23+clamp((g.streakTime-2.15)*30),gold,900,'left',true);c.restore();
    }
    let m=showFor>0?banner:'';
    if(!m&&g.stage===1&&story&&!g.beacon.lit){
      if(g.time<3.9&&p.x<680)m='向右前进  ·  按住「斩」连击，「炮」连射';
      else if(p.x>706&&p.x<1025)m='跳过断桥  ·  空中再按一次跳';
      else if(p.x>1370&&p.x<1840)m='挥剑弹开光弹  ·  命中可恢复炮能';
    }
    if(!m&&story&&!g.gate.open&&p.x>g.gate.x-180&&g.mobs.some(e=>e.guard&&e.x<p.x-132))m='向左返回  ·  击败戴王冠的守卫';
    if(m&&p.y>198){
      const w=Array.from(m).length*17.6+37;
      roundRect(cx-w/2,ty+43,w,35,18,'#04172fc7','#a3e7ed65');
      txt(m,cx,ty+60,17,white,600);
    }
    const size=u*max(.88,min(1,W/910)),y=H-B-75*size,x=L+106*size;
    const a=ui.held.left, d=ui.held.right;
    roundRect(x-88*size,y-41*size,176*size,82*size,41*size,'#051a359e','#c8fbff99');
    for(const dir of [-1,1]){
      let pos=x+dir*45*size, down=dir<0?a:d;
      box(dir<0?'left':'right',dir<0?'左移':'右移',pos,y,90*size,113*size);
      circ(pos,y,35*size,down?'#66efff5c':'#b1edff14',down?cyan:'#e4ffff55',1);
      c.save();c.translate(pos,y);c.scale(dir*size,size);sigil('next',0,0,.84,down?white:'#e4ffffde');c.restore();
    }
    const edge=W-R;
    pad('sword','斩',edge-163*size,H-B-81*size,51*size,'#98fff4');
    pad('jump','跳',edge-58*size,H-B-87*size,42*size,'#ecfaff');
    pad('cannon','炮',edge-92*size,H-B-182*size,42*size,'#ffcf78',p.ammo<1);
    pad('dash','闪',edge-263*size,H-B-66*size,35*size,'#a1ccff',p.dashCD>0);
  }
  function logo(x,y,scale) {
    c.save();c.translate(x,y);c.scale(scale,scale);
    const d='M-130 -60Q-96 -53 -107 -37L-113 -36Z M-140 -26Q-109 -27 -118 -9L-123 -9Z M-141 18L-129 17L-102 -26L-119 21L-120 51L-133 58L-133 32Z '+
      'M-106 -47L-87 -49L-89 -65L-71 -61L-74 -49L-67 -50L-61 -58L-51 -46L-75 -43L-76 -31L-69 -32L-62 -38L-52 -30L-57 8L-70 12L-69 8L-78 9L-79 21L-69 20L-61 13L-51 23L-79 26L-82 53L-97 59L-93 27L-114 29L-115 24L-92 22L-91 11L-96 11L-108 16L-104 -35L-93 -31L-88 -31L-87 -42L-104 -41Z '+
      'M-92 -26L-93 -13L-69 -15L-68 -28Z M-94 -8L-95 5L-70 3L-69 -10Z '+
      'M-55 -57L-42 -53L-24 -55L-17 -62L-3 -54L-9 -48L-18 37Q-19 51 -38 56Q-36 44 -51 38L-33 38L-28 6L-46 8Q-53 42 -84 61Q-54 31 -55 -57Z M-40 -48L-41 -26L-25 -28L-23 -50Z M-42 -20L-45 2L-28 0L-26 -22Z '+
      'M2 -49L105 -55L116 -65L135 -51L128 -44Q119 26 101 43Q91 55 71 57Q72 45 47 33L80 34Q94 31 105 -47L72 -45Q64 33 -16 60Q41 25 50 -44L8 -41Z M9 -23Q76 -17 77 13L67 19Q45 -4 9 -23Z';
    const g=grad(0,-48,0,65,'#fffde9','#fffcec','#baf7ef','#62d8dc');
    c.save();c.transform(1,0,-.125,1,0,3);c.lineJoin='round';path(d,'#046780','#05243c',5);c.translate(0,-4);path(d,g);
    c.restore();
    path('M-166 58Q-16 40 166 -38L116 -10L128 -19Q-7 38 -166 58','#fff1c9');
    path('M-119 58Q16 32 135 -16L90 8L100 0Q0 38 -119 58','#f6a851');
    star(116,-18,17+sin(tm*2)*3,white,.12);
    tracking('TIDEBLADE',-3,86,18,24,gold);
    line(-138,86,-118,86,gold);line(112,86,132,86,gold);star(-141,86,4,gold);star(135,86,4,gold);
    c.restore();
  }
  function button(id,s,x,y,w,h,primary=false,icon=''){
    box(id,s,x,y,w,h);
    const sel=ui.down===id;
    c.save();c.translate(x,y);
    if(sel)c.scale(.965,.965);
    const a=w/2,b=h/2,r=min(16,b*.47);
    const border=primary?'#fff3c9':'#8fd6e2af';
    function cut(k,fill,stroke){
      c.beginPath();c.moveTo(-a+r,-b+k);c.lineTo(a-r,-b+k);c.lineTo(a-k,0);c.lineTo(a-r,b-k);
      c.lineTo(-a+r,b-k);c.lineTo(-a+k,0);c.closePath();
      if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=k?1:1.7;c.strokeStyle=stroke;c.stroke()}
    }
    if(primary){c.shadowColor='#ffb0396e';c.shadowBlur=16}
    cut(0,primary?grad(0,-b,0,b,'#fff1b1','#ffd076','#f19b37'):sel?'#15566e':'#041c34da',border);
    c.shadowBlur=0;
    if(primary){
      cut(4,null,'#b87031a9');
      star(-a+19,0,6,'#a55223');star(a-19,0,6,'#a55223');
    }
    const color=primary?'#442517':white,sz=h*(primary?.41:.365);
    if(icon)sigil(icon,-(s.length*sz/2+7),0,h*.014,primary?color:gold);
    txt(s,icon?h*.26:0,-1,sz,color,primary?850:650);c.restore();
  }
  function title(){
    const img=images.cover;
    const wide=portrait?H*.59:H;
    rect(0,0,W,H,'#04172e');
    if(img&&img.width){
      const s=max(W/img.width,wide/img.height),w=img.width*s,h=img.height*s;
      c.drawImage(img,(W-w)*(portrait?.887:.53),(wide-h)*.47,w,h);
    }
    if(portrait)rect(0,H*.32,W,H*.68,grad(0,H*.32,0,H*.606,'#03152c00','#01152b93','#03152d'));
    else rect(0,0,W*.64,H,grad(0,0,W*.64,0,'#00163066','#02172e33','#03152c00'));
    for(let i=0;i<54;i++){
      const x=(i*193.73)%W+5*sin(tm+i),y=H-((19*i*i+8*i+tm*(7+(i%9)*2))%H);
      if(i%4===1)circ(x,y,(1+i%5)*.78,null,'#caffff52',.9);
      else glow(x,y,1.8+i%5,'#ccfff9',.37+.29*sin(i+tm*1.5));
    }
    const x=portrait?W/2:max(L+169,W*.24);
    const k=portrait?min(W/415,H/750):min(1.06,(W-L-R)/856,(H-T-B)/451);
    const cy=portrait?H*.545:(H+T-B)*.311;
    logo(x,cy,k);
    const by=portrait?min(H-B-144,cy+161*k):cy+166*k;
    const bw=321*k,hh=max(48,61*k);
    button('story',ui.save.run?'继续冒险':'开始冒险',x,by,bw,hh,true,'play');
    const y=by+hh*.5+max(38,k*41);
    button('boss','王座试炼',x-bw*.254,y,bw*.49,max(43,49*k),false,'crown');
    button('endless','无尽潮汐',x+bw*.254,y,bw*.49,max(43,49*k),false,'infinite');
    tool('sound','声音',W-R-39*u,T+39*u,ui.save.mute?'mute':'audio');
    tool('help','玩法',W-R-102*u,T+39*u,'help');
    if(portrait)txt('横屏游玩  ·  锁定方向也可直接开始',x,H-B-33,15,'#b4d9e6',550);
    else if(ui.save.run){
      let v=ui.save.run;
      txt('0'+v.stage+'  /  '+Sea.names[v.stage]+(v.checkpoint?'  ·  潮灯':'') ,x,y+43*k,15,'#cbf7ff',550);
    }
  }
  function overlay(state,g){
    const x=W/2, y=(H+T-B)/2;
    rect(0,0,W,H,grad(0,0,W,H,'#04152ede','#02122ac9','#03132ef3'));
    const ornament=(s,label)=>{
      tracking(s,x,y-177,13,15,gold);
      txt(label,x,y-129,39,white,850);
      for(const d of [-1,1]){
        line(x+d*108,y-125,x+d*186,y-125,'#fab95699',1.4);
        star(x+d*104,y-125,6,gold);
      }
    };
    if(state==='help'){
      ornament('FIELD NOTES','冒险手册');
      const notes=[
        ['dash','移动与闪避','左侧按住移动，闪可穿过敌人和光弹','A / D   ·   L'],
        ['jump','二段跳','在空中再跳一次，越过断桥和红色地浪','K / 空格'],
        ['sword','三连斩','长按连斩，出剑瞬间弹反光弹，命中回能','J'],
        ['cannon','潮汐炮','长按自动瞄准，每三发重击，停火回能','I']
      ];
      const w=min(W-L-R-35,685);
      for(const [i,[id,name,hint,key]] of notes.entries()){
        const ny=y-65+48*i;
        line(x-w/2,ny+23,x+w/2,ny+23,'#8dd9eb33');
        sigil(id,x-w/2+22,ny,.79,id==='cannon'?gold:cyan);
        txt(name,x-w/2+51,ny,18,white,700,'left');
        txt(hint,x-w/2+161,ny,16,'#c6e3ee',450,'left');
        if(w>605)txt(key,x+w/2-10,ny,14,gold,600,'right');
      }
      txt('点亮潮灯保存进度，击败王冠守卫后进入光门。',x,y+131,17,gold,550);
      button('back','知道了',x,y+181,182,48,true);
    }else if(state==='perk'){
      ornament('RELICS','选择一件遗物');
      const list=[['edge','月牙刃','剑击伤害 +1','sword'],['fire','曜石芯','炮击伤害 +1','cannon'],
        ['life','潮汐心','生命上限 +2','heart'],['wind','疾流鳞','闪避加快并造成伤害','dash']].filter(q=>!g.perk.includes(q[0])).slice(0,3);
      if(g.stage===2&&!list.some(q=>q[0]==='wind'))list[2]=['wind','疾流鳞','闪避加快并造成伤害','dash'];
      const w=min((W-L-R-66)/3,205);
      for(const [i,[key,name,desc,icon]] of list.entries()){
        let mx=x+(i-1)*(w+15);
        box(key,name,mx,y+24,w,210);
        roundRect(mx-w/2,y-81,w,210,18,ui.down===key?'#195670':'#0b2b43ec','#ffdc8ab3');
        glow(mx,y-24,61,'#37d6ff',.22);circ(mx,y-24,34,'#0a2434',gold,1.2);
        sigil(icon,mx,y-24,1.1,icon==='heart'?'#ff8993':gold);
        txt(name,mx,y+41,24,white,800);
        txt(desc,mx,y+82,16,cyan,600);
      }
      txt('轻触选择，带着新能力前往「'+Sea.names[g.stage+1]+'」',x,y+173,17,gold,550);
    }else{
      const paused=state==='pause',dead=state==='dead',win=state==='clear';
      const name=paused?'航程暂停':dead?(g.mode==='endless'?'潮汐退去':'沉入深海'):g.mode==='boss'?'王座征服':g.stage===3?'破浪归来':'穿越光门';
      ornament(paused?'PAUSE':dead?'DIVE LOG':'VICTORY',name);
      if(paused){
        tool('sound','声音',W-R-39*u,T+39*u,ui.save.mute?'mute':'audio');
        tool('help','玩法',W-R-102*u,T+39*u,'help')
      }
      const mode=g.mode==='story'?'第 '+g.stage+' 关  ·  '+g.name:g.mode==='endless'?'无尽潮汐  ·  第 '+g.wave+' 波':'王座试炼';
      txt(mode,x,y-72,19,gold);
      [[g.score,'得分'],[g.kills,'击败'],[g.high,'最高连击'],[Math.floor(g.time)+'s','用时']].forEach(([v,s],i)=>{
        const tx=x+125*(i-1.5);
        if(i)line(tx-62,y-24,tx-62,y+25,'#95dbea58');
        txt(v,tx,y-9,27,white,800);txt(s,tx,y+23,15,'#a3d0df',500)
      });
      const next=win&&g.mode==='story'&&g.stage<3;
      const sub=paused?'退出后可从最近的潮灯或关卡起点继续':dead&&g.beacon?.lit?'潮灯已点亮，可从潮灯重试':'个人最佳  ·  '+(ui.save.best[g.mode]||0)+' 分';
      txt(paused&&g.mode!=='story'?'本次挑战离开后将结束':sub,x,y+62,16,'#c3e7f3',550);
      button(paused?'resume':next?'perk':win&&g.mode==='story'?'again':'retry',
        paused?'继续游戏':next?'选择遗物':win&&g.mode==='story'?'再度启航':dead&&g.beacon?.lit?'从潮灯重试':'再战一次',x,y+118,280,57,true,'play');
      if(paused){
        button('restart','重开本关',x-80,y+182,148,45);
        button('home','主菜单',x+80,y+182,148,45);
      }else button('home','返回主菜单',x,y+182,195,45);
    }
  }
  function draw(state,g,layout,input,seconds,delta){
    ({W,H,L,R,T,B,u,portrait}=layout);ui=input;buttons=[];tm=seconds;dt=delta;
    c.save();c.lineCap=c.lineJoin='round';
    if(state==='title')title();
    else if(!g)rect(0,0,W,H,'#043054');
    else drawWorld(g,state==='game'||state==='ending');
    if(state==='game')hud(g);
    else if(!['title','ending'].includes(state))overlay(state,g);
    c.restore();return buttons;
  }
  return {draw,effect,init,notice};
};

import {Vector3} from './three.module.js';
const names=['','鲸歌长桥','幽月回廊','熔潮王座'];
export function Frame(c){
  let buttons=[],ui,nearPad=false,cam,game,W,H,L,R,T,B,u,tm,dt,flash=0,hurt=0,fx=[],banner='',showFor=0;
  const {PI,sin,cos,max,min,abs,sqrt,round,floor,random}=Math,TAU=PI*2;
  const clamp=(n,l=0,h=1)=>max(l,min(h,n)),gold='#ffe4a0',cyan='#83fff4',white='#fff9ec',ink='#031932';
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
    if(type==='center'){circ(0,0,13,null,color,2.5);circ(0,0,3.5,color);path('M-19 0H-10M10 0H19M0 -19V-10M0 10V19',null,color,3)}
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
  function box(id,label,x,y,w,h){
    w=max(w,ui.hit);h=max(h,ui.hit);buttons.push({id,label,x:x-w/2,y:y-h/2,w,h});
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
      c.beginPath();c.arc(0,0,r,-PI/2,-PI/2+TAU*(1-game.p.dashCD/(game.perks.includes('wind')?.54:.9)));
      c.strokeStyle=white;c.lineWidth=4;c.stroke();
    }
    sigil(id,0,-r*.15,r*.023,col);txt(label,0,r*.53,max(14,r*.365),white,700);
    c.restore();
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
    tracking('TIDEBLADE II',-3,86,18,15.4,gold);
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
  function overlay(state,g){
    const x=(W+L-R)/2, y=(H+T-B)/2;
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
        ['center','视角与移动','左手摇杆移动，右手拖动转向，准星键回正','WASD · R'],
        ['dash','闪避','冲刺穿过敌人与光弹，离开红圈','L'],
        ['jump','二段跳','空中再跳，沿金晶越过断桥和地浪','空格'],
        ['sword','三连斩','长按连斩，出剑瞬间弹反光弹，命中回能','J'],
        ['cannon','潮汐炮','长按自动瞄准，每三发重击，停火回能','I']
      ];
      const w=min(W-L-R-35,685);
      for(const [i,[id,name,hint,key]] of notes.entries()){
        const ny=y-77+42*i;
        line(x-w/2,ny+20,x+w/2,ny+20,'#8dd9eb33');
        sigil(id,x-w/2+22,ny,.79,id==='cannon'?gold:cyan);
        txt(name,x-w/2+51,ny,18,white,700,'left');
        txt(hint,x-w/2+151,ny,16,'#c6e3ee',450,'left');
        if(w>605)txt(key,x+w/2-10,ny,14,gold,600,'right');
      }
      txt('点亮潮灯保存进度，击败王冠守卫后进入光门。',x,y+130,17,gold,550);
      button('back','知道了',x,y+179,182,48,true);
    }else if(state==='perk'){
      ornament('RELICS','选择一件遗物');
      const list=[['edge','月牙刃','剑击伤害 +1','sword'],['fire','曜石芯','炮击伤害 +1','cannon'],
        ['life','潮汐心','生命上限 +2','heart'],['wind','疾流鳞','闪避加快并造成伤害','dash']].filter(q=>!g.perks.includes(q[0])).slice(0,3);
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
      txt('轻触选择，带着新能力前往「'+names[g.stage+1]+'」',x,y+173,17,gold,550);
    }else{
      const paused=state==='pause',dead=state==='dead',win=state==='clear';
      const name=paused?'航程暂停':dead?(g.mode==='endless'?'潮汐退去':'沉入深海'):g.mode==='boss'?'王座征服':g.stage===3?'破浪归来':'穿越光门';
      ornament(paused?'PAUSE':dead?'DIVE LOG':'VICTORY',name);
      if(paused){
        tool('sound','声音',W-R-39*u,T+39*u,ui.save.mute?'mute':'audio');
        tool('help','玩法',W-R-102*u,T+39*u,'help')
      }
      const mode=g.mode==='story'?'第 '+g.stage+' 关  ·  '+names[g.stage]:g.mode==='endless'?'无尽潮汐  ·  第 '+g.wave+' 波':'王座试炼';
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
        paused?'继续游戏':next?'选择遗物':win&&g.mode==='story'?'再度启航':dead&&g.beacon?.lit?'从潮灯重试':'再战一次',x,y+112,280,57,true,'play');
      if(paused){
        button('restart','重开本关',x-94,y+184,172,50);
        button('home','主菜单',x+94,y+184,172,50);
      }else button('home','返回主菜单',x,y+184,195,50);
    }
  }
  function title(){
    const x=L+(W-L-R)*.265,y=(H+T-B)*.5,k=min(1.09,(W-L-R)/841,(H-T-B)/460);
    rect(0,0,W,H,grad(0,H*.58,W*.71,H*.32,'#01132df6','#021c39dd','#03244798','#03244700'));
    rect(0,0,W,H,grad(0,H*.69,0,H,'#01143100','#0114317a'));
    let v=sin(tm*1.32);
    c.save();c.globalAlpha=.75;glow(x,y-86,205*k,'#178cbe',.31);c.restore();
    logo(x,y-117*k+3*v,1.03*k);
    txt('沉  海  之  冠',x,y+6*k,18*k,gold,700,'center',true);
    const run=ui.save.run,w=min((W-L-R)*.48,364*k),h=64*max(k,.9);
    button('story',ui.save.pending?'选择遗物  ·  继续':run?'继续第 '+run.stage+' 关':'启程冒险',x,y+75*k,w,h,true,'play');
    button('boss','王座试炼',x-w*.255,y+151*k,w*.49,55*max(k,.9),false,'crown');
    button('endless','无尽潮汐',x+w*.255,y+151*k,w*.49,55*max(k,.9),false,'infinite');
    if(ui.save.best.story)txt('冒险纪录   '+ui.save.best.story+'  分',x,y+202*k,15,'#bcdae7',600);
    tool('sound','声音',W-R-40*u,T+41*u,ui.save.mute?'mute':'audio');
    tool('help','操作手册',W-R-104*u,T+41*u,'help');
    if(ui.lite)txt('轻量画质',W-R-22,H-B-20,13,'#deffef',500,'right',true);
  }
  function effect(e){
    if(e.type==='hurt'){hurt=.55;if(e.fall)notice('落水了，沿金晶起跳',1.43)}
    if(e.type==='hit'||e.type==='parry')fx.push({...e,life:.66});
    if(e.type==='parry'){flash=.28;notice('完美弹反',.79)}
    if(e.type==='kill'&&e.big)flash=.51;
    if(e.type==='heal')notice('潮心  ·  恢复生命',1);
    if(e.type==='pickup'&&e.n>1)notice('珍珠  ·  满能护盾',1.2);
    if(e.type==='wave')notice('第 '+e.n+' 波',1.7);
    if(e.type==='open'&&game?.mode==='story')notice('光门开启  ·  跟随金色指针',2.3);
    if(e.type==='checkpoint')notice('潮灯已亮  ·  进度已保存',2);
  }
  function notice(text,d){showFor=d;banner=text}
  function init(g){game=g;fx.length=0;hurt=showFor=0;flash=.29}
  const pt=new Vector3();
  function project(x,y,z){
    pt.set(x,y,z).applyMatrix4(cam.matrixWorldInverse);
    if(pt.z>=-.1)return false;
    pt.applyMatrix4(cam.projectionMatrix);
    pt.x=(pt.x+1)*W*.5;pt.y=(1-pt.y)*H*.5;
    return pt.x>-30&&pt.x<W+30&&pt.y>-20&&pt.y<H
  }
  function arrow(x,y,angle,size,color){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
    path('M0 -11 L9 9 L0 5 L-9 9Z',color,'#142333',1.4);
    c.restore();
  }
  function world(g){
    const p=g.p;
    for(const e of g.mobs){
      const active=e.action==='windup',target=e===g.target;
      if(!e.awake&&!e.guard||Math.hypot(e.x-p.x,e.z-p.z)>24)continue;
      const d=({crab:1.54,ray:1.2,shell:1.94,boss:4.34})[e.kind];
      if(project(e.x,e.y+d,e.z)&&pt.y>T+60){
        const {x,y}=pt,boss=e.kind==='boss';
        if(!boss){
          const r=target||e.guard?28:20;
          if(e.hp<e.max||target||e.guard){
            roundRect(x-r-1,y,2*r+2,7,3,'#0a1935cc');
            roundRect(x-r,y+1,2*r*e.hp/e.max,4.5,2,e.guard?gold:'#ff7165');
          }
          if(e.guard)sigil('crown',x,y-12,.58,gold);
          else if(target){c.save();c.translate(x,y-9+2*sin(tm*6));path('M-7 -5H7L0 2Z',cyan,ink,1.4);c.restore()}
        }
        if(active){
          const Y=y-(boss?0:29);
          circ(x,Y,13+sin(tm*21), '#bf2543',white,1.5);txt('!',x,Y,20,white,800);
        }
      }else if(active){
        const a=Math.atan2(e.x-p.x,p.z-e.z)+ui.yaw;
        arrow(W*.5+sin(a)*151,H*.52-cos(a)*110,a,1.35,'#ff414e')
      }
    }
    for(let i=fx.length-1;i>=0;i--){
      const v=fx[i];if((v.life-=dt)<0){fx.splice(i,1);continue}
      if(!project(v.x,v.y+.35+(1-v.life)*1.46,v.z))continue;
      c.save();c.globalAlpha=clamp(v.life*5);
      const high=v.damage>=6;
      txt(v.damage||'反',pt.x,pt.y,(high?36:26)*(1+.24*sin(PI*clamp((.66-v.life)*7))),high?gold:white,900,'center',true);c.restore()
    }
    if(hurt>0){
      const h=c.createRadialGradient(W/2,H/2,H*.26,W/2,H/2,W*.56);
      h.addColorStop(0,'#ed254400');h.addColorStop(1,'#f82a48');
      c.save();c.globalAlpha=hurt;rect(0,0,W,H,h);c.restore();hurt=max(0,hurt-1.65*dt)
    }
    if(flash>0){c.save();c.globalAlpha=flash;rect(0,0,W,H,'#c7fffe');c.restore();flash=max(0,flash-2*dt)}
  }
  function hud(g){
    const p=g.p,x=L+29,y=T+30,m=(W+L-R)*.5,duel=g.boss?.awake&&g.boss.hp>0,base=H-B;
    rect(0,0,W,T+120,grad(0,0,0,T+120,'#00142be6','#00142b00'));
    for(let j=0;j<p.max;j++)sigil('heart',x+j*24,y,.58,j<p.hp?'#ff6479':'#061c32ae');
    for(let j=0;j<6;j++){
      roundRect(x-11+j*24,y+17,22,7,2,'#052542bc');
      const a=clamp(p.ammo-j);
      if(a>.01)roundRect(x-11+j*24,y+17,22*a,7,2,cyan)
    }
    jewel(x,y+47,'gem',.73);txt(g.crystals,x+15,y+48,18,white,700,'left',true);
    star(x+65,y+47,9,gold);txt(g.score,x+79,y+48,17,gold,700,'left',true);
    if(g.streak>=2)txt('× '+g.streak+' 连击',x-6,y+82,23,gold,800,'left',true);
    const label=duel?'赤 潮 蟹 王':g.mode==='endless'?'无尽潮汐   /   第 '+g.wave+' 波':'0'+g.stage+'   /   '+names[g.stage];
    txt(label,m,y,20,white,800,'center',true);
    if(duel){
      const size=min(W*.34,346);
      roundRect(m-size*.5-3,y+18,size+6,13,7,'#031426ce','#ffdc9499');
      roundRect(m-size*.5,y+21,max(.1,g.boss.hp/g.boss.max*size),7,4,grad(m,y+21,m,y+29,'#ffb75b','#ff4262'));
    }
    tool('pause','暂停',W-R-39*u,T+39*u,'pause');
    tool('center','回正镜头',W-R-107*u,T+39*u,'center');
    const b=base-24*u,r=45*u,rx=W-R-69*u;
    nearPad=p.ammo<1;
    pad('sword','剑',rx-72*u,b-r,r,cyan);
    pad('cannon','炮',rx,b-116*u,40*u,gold);
    pad('jump','跳',rx-159*u,b-52*u,38*u,white);
    pad('dash','闪',rx-89*u,b-139*u,35*u,'#b4dcff',p.dashCD>0);
    const sx=ui.stick?.x??L+110*u,sy=ui.stick?.y??base-107*u,rad=73*u;
    circ(sx,sy,rad,'#05183065','#d3faff7b',2);
    circ(sx,sy,rad*.66,null,'#99e9ff54',1.4);
    for(let j=0;j<4;j++){
      c.save();c.translate(sx,sy);c.rotate(PI*j*.5);c.translate(0,-rad*.8);
      path('M-8 3L0 -4L8 3','#d3faffb3');c.restore()
    }
    const dx=sx+ui.axis.x*rad*.67,dy=sy+ui.axis.z*rad*.67;
    circ(dx,dy,rad*.433,grad(dx,dy-30,dx,dy+30,'#b1fffed9','#1c809dad'),'#e0fffaee',1.7);
    circ(dx,dy,rad*.338,null,'#ffffff5c',1.2);
    if(g.nav){
      const n=g.nav,a=Math.atan2(n.x-p.x,p.z-n.z)+ui.yaw;
      const sign=n.jump?'起跳':n.kind==='gate'?'光门':n.kind==='guard'?'守卫':n.kind==='enemy'?'敌人':n.kind==='beacon'?'潮灯':'前进';
      const tx=m-49,ty=base-30;
      roundRect(tx-20,ty-18,138,36,18,'#031c37b6');
      arrow(tx,ty,a,1,n.jump?white:gold);
      txt(sign+'   '+Math.ceil(Math.hypot(n.x-p.x,n.z-p.z))+' m',tx+20,ty,16,white,650,'left')
    }
    const q=g.pads[p.pad],next=g.main[p.pad+1];
    const d=p.z-(q.z-q.d*.5);
    const gap=next&&d<5.2&&d>0&&q.z-q.d*.5>next.z+next.d*.5+.4;
    let hint=showFor>0?banner:'';
    if(g.mode==='story'&&g.nav?.jump)hint='现在跳！';
    else if(gap&&p.ground)hint='前方断桥  ·  连点两次跳';
    else if(!hint&&g.mode==='story'&&g.stage===1&&!g.beacon.lit){
      if(g.time<4&&p.z>-5)hint='左手移动  ·  右手滑动转镜';
      else if(g.time<9&&p.z>-16)hint='长按炮远射  ·  靠近长按剑';
    }else if(!hint&&g.mode==='boss'&&g.time<3.5)hint='闪出红圈  ·  跳过地浪';
    if(showFor>0)showFor-=dt;
    if(hint){
      const j=!!g.nav?.jump,hy=y+(duel?68:44),w=hint.length*19+40;
      roundRect(m-w/2,hy-19,w,38,19,j?'#ffcf7a':'#032142bd',j?'#fffbc0':'#c8faff4a');
      txt(hint,m,hy,18,j?ink:gold,750)
    }
  }
  function draw(state,g,layout,input,seconds,delta,camera){
    ({W,H,L,R,T,B,u}=layout);ui=input;cam=camera;buttons=[];tm=seconds;dt=delta;
    c.save();c.lineCap=c.lineJoin='round';c.clearRect(0,0,W,H);
    if(state==='title')title();
    else if(state==='game'||state==='ending'){world(g);if(state==='game')hud(g)}
    else overlay(state,g);
    c.restore();return buttons;
  }
  return {draw,effect,init,notice}
}

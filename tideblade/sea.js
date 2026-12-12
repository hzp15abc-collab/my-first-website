// Tideblade | fixed time-step platforming and combat. All positions use the ground under the feet.
window.Sea = (() => {
  'use strict';
  const {abs,sign,hypot,max,min,sin,cos,PI}=Math;
  const clamp=(v,a,b)=>min(b,max(a,v)), move=(v,to,d)=>v+clamp(to-v,-d,d);
  const names=['','鲸落之庭','幽月回廊','赤潮王座'];
  const layouts=[
    null,
    [[0,980,362],[1090,840,332],[2040,870,370],[3040,600,326],[3780,1170,368]],
    [[0,710,364],[840,500,318],[1490,490,368],[2120,660,312],[2930,500,364],[3600,480,312],[4230,1160,364]],
    [[0,830,355],[975,450,300],[1580,620,350],[2370,565,312],[3110,500,370],[3780,620,320],[4550,1450,366]]
  ];
  const extras=[
    null,
    [[590,190,257],[1360,218,224],[2200,185,268],[2510,220,205],[4100,220,254]],
    [[385,155,248],[1020,170,205],[1670,158,247],[2440,188,205],[3170,200,235],[3860,150,199],[4440,210,248]],
    [[475,190,230],[1100,175,202],[1870,215,235],[2550,200,187],[3280,166,249],[4060,200,202],[4790,180,242],[5560,180,242]]
  ];
  // A section of low pressure after the beacon lets players discover a new enemy safely.
  const packs=[null,
    [[0,622,'crab'],[1,270,'crab'],[1,685,'ray'],[2,415,'crab'],[2,715,'shell'],[3,278,'ray'],[4,395,'crab'],[4,765,'shell',true]],
    [[0,435,'ray'],[1,260,'shell'],[2,194,'crab'],[2,361,'ray'],[3,434,'shell'],[4,220,'ray'],[4,340,'crab'],[5,312,'shell'],[6,380,'ray',true],[6,682,'shell',true]],
    [[0,470,'shell'],[0,705,'ray'],[1,250,'crab'],[2,321,'shell'],[2,493,'crab'],[3,346,'ray'],[4,210,'crab'],[4,374,'shell'],[5,358,'ray'],[6,848,'boss',true]]];
  function enemy(g,i,offset,kind,guard=false) {
    const pad=g.floor[i], x=pad.x+offset,y=pad.y-(kind==='ray'?105:0);
    const hp=({crab:4,ray:4,shell:6,boss:g.mode==='boss'?154:g.mode==='endless'?min(154,52+3*g.wave):80})[kind]+
      (kind==='boss'?0:g.mode==='endless'?min(8,Math.floor(g.wave/2)):(g.stage-1))+(guard&&kind!=='boss'?4:0);
    const e={kind,guard,pad,x,y,bx:x,by:y,action:'idle',phase:0,flash:0,face:-1,vx:0,hp,max:hp,
      cool:kind==='boss'?1.3:.7+(offset%7)*.08,turn:0,stun:0,age:0,awake:false,knock:0};
    g.mobs.push(e);
    if(kind==='boss')g.boss=e;
  }
  function wave(g) {
    g.wave++;
    const n=min(3+Math.floor(g.wave/2),7);
    g.boss=null;
    if(g.wave%5===0)enemy(g,0,g.p.x<600?905:270,'boss',true);
    else {
      // Eleven slots leave seven distinct spawns even if the player blocks four.
      const slots=[100,1100,200,1000,300,900,400,800,500,700,600].filter(x=>abs(x-g.p.x)>=190);
      for(let i=0;i<n;i++)enemy(g,0,slots[i],['crab','ray','shell'][(i+g.wave-1)%3]);
    }
    g.p.hp=min(g.p.max,g.p.hp+1);
    g.p.inv=1.3;g.p.ammo=6;
    g.tide=2.25;
    g.events.push({type:'wave',n:g.wave});
    g.inter=0;
  }
  function create(mode='story',stage=1,opts={}){
    const story=mode==='story';
    if(!story)stage=mode==='boss'?3:2;
    const rows=story?layouts[stage]:[[0,1200,365]];
    const floor=rows.map(([x,w,y])=>({x,w,y,floating:false}));
    const upper=(story?extras[stage]:[[201,170,240],[829,170,240]]).map(([x,w,y])=>({x,w,y,floating:true}));
    const end=floor[floor.length-1],len=end.x+end.w;
    const perk=opts.perks||[],life=6+(perk.includes('life')?2:0);
    const cp=story?floor[[0,2,3,6][stage]]:null, at=opts.checkpoint&&cp?cp:floor[0];
    const p={x:at.x+(story?(at===cp?130:210):mode==='boss'?245:600),y:at.y,vx:0,vy:0,ground:true,pad:at,
      face:1,hp:life,max:life,ammo:6,combo:0,chain:0,action:'idle',phase:0,age:0,cd:0,dashCD:0,inv:0,flash:0,air:1,coyote:.1,charge:0,shots:0};
    const g={mode,stage,name:mode==='endless'?'无尽潮汐':mode==='boss'?'王座试炼':names[stage],floor,upper,pads:[...floor,...upper],len,p,perk,events:[],mobs:[],balls:[],gems:[],hazards:[],
      time:0,freeze:0,score:opts.score||0,crystals:opts.crystals||0,kills:0,streak:0,high:0,streakTime:0,status:'play',wave:0,inter:0,
      beacon:cp?{x:cp.x+105,y:cp.y,lit:!!opts.checkpoint}:null,gate:{x:len-155,y:end.y,open:false},
      safe:{x:p.x,y:p.y},buffer:{jump:0,dash:0,sword:0,cannon:0},keys:{},boss:null};
    if(story){
      for(const pack of packs[stage])if(!opts.checkpoint||floor[pack[0]].x>=cp.x)enemy(g,...pack);
      const gem=(x,y,kind='gem')=>{if(x>=at.x)g.gems.push({x,y,kind})};
      floor.forEach((a,i)=>{
        gem(a.x+a.w*.42,a.y-42);
        const b=floor[i+1]; if(!b)return;
        for(let k=0;k<5;k++) {
          let t=k/4;
          gem(a.x+a.w-40+(b.x-a.x-a.w+80)*t,a.y*(1-t)+b.y*t-44-84*sin(t*PI));
        }
      });
      upper.forEach((a,i)=>{
        gem(a.x+27,a.y-37);gem(a.x+a.w/2,a.y-51,i%3===1?'heal':'pearl');gem(a.x+a.w-27,a.y-37);
      });
    }else if(mode==='boss')enemy(g,0,875,'boss',true);
    else wave(g);
    return g;
  }
  function event(g,type,x,y,data={}){g.events.push({type,x,y,...data})}
  function hurt(g,from,fall=false) {
    const p=g.p;
    if((p.inv>0||p.action==='dash')&&!fall||p.hp<=0)return;
    p.hp--; p.inv=1.35;p.flash=.18;g.streak=0;
    p.action='idle';p.cd=.1;p.vx=sign(p.x-from)*215;p.vy=-220;p.ground=false;
    g.freeze=.064;
    if(fall){p.x=g.safe.x;p.y=g.safe.y;p.vx=p.vy=0;p.ground=true;p.air=1;}
    event(g,'hurt',p.x,p.y-36);
    if(!p.hp){g.status='dead';event(g,'death',p.x,p.y-38)}
  }
  function hit(g,e,damage,dir,melee=false) {
    if(e.hp<=0)return;
    const big=e.kind==='boss',y=e.y-(big?83:32);
    e.hp=max(0,e.hp-damage);e.flash=.12;
    if(!big){e.knock=dir*(melee?115:50);if(e.action==='idle')e.stun=.12}
    g.streak++;g.streakTime=2.3;g.high=max(g.high,g.streak);g.score+=10*damage;
    if(melee){g.freeze=max(g.freeze,g.p.combo===3?.063:.038);g.p.ammo=min(6,g.p.ammo+.85)}
    event(g,'hit',e.x-dir*(big?45:8),y,{damage,dir,melee});
    if(!e.hp){
      const value=(big?600:e.guard?180:75)+5*min(16,g.streak);
      g.kills++;g.score+=value;
      event(g,'kill',e.x,y,{value,big});g.freeze=max(g.freeze,big?.15:.057);
      if(big){g.balls.length=g.hazards.length=0}
      if(g.mode==='endless'&&g.kills%7===0&&g.gems.length<2)g.gems.push({x:e.x,y:e.pad.y-50,kind:'heal'});
    }
  }
  function shoot(g,x,y,dx,dy,friend=false,power=1,r=10,life=3.3,surge=false){
    g.balls.push({x,y,vx:dx,vy:dy,friend,power,r,life,surge});
  }
  const height=e=>e.kind==='boss'?76:e.kind==='shell'?33:25;
  function nearest(g,maxDist){
    const p=g.p;let best=maxDist,target=null;
    for(const e of g.mobs)if(e.hp>0){
      let dx=e.x-p.x,dy=e.y-height(e)-p.y+34;
      const d=hypot(dx,dy)*(dx*p.face<0&&abs(dx)>60?1.18:1);
      if(d<best){target=e;best=d}
    }
    return target;
  }
  function action(g,name,duration) {
    const p=g.p;
    p.action=name;p.age=p.phase=0;p.duration=duration;p.cd=duration;g.buffer[name]=0;
    if(name==='sword'){
      p.combo=p.chain>0?p.combo%3+1:1;p.chain=.72;p.targets=new Set();p.reflected=false;
      const aim=nearest(g,160);if(aim)p.face=sign(aim.x-p.x)||p.face;
      event(g,'slash',p.x,p.y-35,{combo:p.combo});
    }else if(name==='cannon'){
      const aim=nearest(g,640);
      if(aim)p.face=sign(aim.x-p.x)||p.face;
      // Aim from the shoulder so targets inside the barrel still get hit.
      const dx=aim?aim.x-p.x:p.face,dy=aim?aim.y-height(aim)-p.y+34:0,
        a=abs(dx)<16&&abs(dy)<18?(p.face>0?0:PI):Math.atan2(dy,dx);
      const reach=aim?min(53,hypot(dx,dy)*.8):53;
      const x=p.x+cos(a)*reach,y=p.y-34+sin(a)*reach;
      p.aimAngle=Math.atan2(sin(a),cos(a)*p.face);
      const heavy=++p.shots%3===0;
      shoot(g,x,y,cos(a)*780,sin(a)*780,true,(heavy?5:2)+(g.perk.includes('fire')?1:0),heavy?14:9,.9);
      p.ammo-=1;p.charge=.19;
      event(g,'shot',x,y,{heavy,dir:p.face});
    }else{
      p.inv=max(.26,p.inv);p.vy=0;p.dashCD=g.perk.includes('wind')?.49:.86;p.targets=new Set();
      event(g,'dash',p.x,p.y-32);
    }
  }
  function player(g,dt,keys){
    const p=g.p,b=g.buffer,dir=(keys.right?1:0)-(keys.left?1:0);
    for(const k of ['inv','flash','cd','dashCD','chain','charge','coyote'])p[k]=max(0,p[k]-dt);
    p.age+=dt;p.phase=clamp(p.age/(p.duration||1),0,1);
    if(p.phase>=1)p.action='idle';
    if(p.ground){p.coyote=.105;p.air=1}
    if(!p.charge)p.ammo=min(6,p.ammo+dt*2.2);
    if(p.action!=='dash'&&p.flash<.12){
      if(dir&&p.action==='idle')p.face=dir;
      // If dash and jump arrive on the same tick, jump on dash exit.
      if(b.jump>0&&b.dash>0&&!p.dashCD)b.jump=.21;
      else if(b.jump>0&&(p.coyote||p.air)){
        let first=!!p.coyote;
        if(!first)p.air=0;
        p.coyote=0;p.ground=false;p.vy=first?-625:-570;b.jump=0;
        event(g,first?'jump':'double',p.x,p.y);
      }
      if(b.dash>0&&!p.dashCD){
        p.face=dir||p.face;action(g,'dash',.165)
      }else if(!p.cd){
        if(b.sword||keys.sword&&!b.cannon)action(g,'sword',p.chain&&p.combo===2?.38:.26);
        else if((b.cannon||keys.cannon)&&p.ammo>=1)action(g,'cannon',.285);
      }
    }
    const dash=p.action==='dash';
    if(dash){p.vx=p.face*910;p.vy=0}
    else{
      p.vx=move(clamp(p.vx,-338,338),dir*326,dt*(p.ground?2750:1980));
      p.vy=min(935,p.vy+1780*dt);
      // Ease into the waterline so a double jump from a high ledge stays on screen.
      if(p.vy<0)p.vy=max(p.vy,min(0,(99-p.y)*17));
    }
    const minX=g.boss?.awake&&g.mode==='story'&&g.boss.hp>0?g.boss.pad.x+42:22;
    p.x=clamp(p.x+p.vx*dt,minX,g.len-22);
    const prev=p.y,landed=p.ground;
    p.y+=p.vy*dt;p.ground=false;
    for(const a of g.pads){
      if(p.x>=a.x-10&&p.x<=a.x+a.w+10&&prev<=a.y+.1&&p.y>=a.y&&p.vy>=0){
        if(!landed&&p.vy>360)event(g,'land',p.x,a.y);
        p.y=a.y;p.vy=0;p.pad=a;p.ground=true;
        if(p.x>a.x+32&&p.x<a.x+a.w-32)g.safe={x:clamp(p.x,a.x+62,a.x+a.w-62),y:p.y};
        break;
      }
    }
    if(p.y>555)hurt(g,p.x,true);
    if(p.action==='sword'&&p.phase>.24&&p.phase<.81||dash&&g.perk.includes('wind')){
      for(const e of g.mobs){
        const dx=(e.x-p.x)*p.face,pad=e.kind==='boss'?67:23,dy=e.y-height(e)-p.y+35;
        if(dx>-pad-26&&dx<(dash?38:109)+pad&&abs(dy)<(e.kind==='boss'?106:76)&&!p.targets.has(e)){
          p.targets.add(e);
          hit(g,e,dash?2:(p.combo===3?5:3)+(g.perk.includes('edge')?1:0),p.face,true);
        }
      }
    }
  }

  function foes(g,dt) {
    const p=g.p;
    for(const e of g.mobs) {
      if(e.hp<=0)continue;
      const {kind,pad}=e,big=kind==='boss',fly=kind==='ray',melee=kind==='crab';
      const dx=p.x-e.x,dist=abs(dx),dir=sign(dx)||1;
      e.flash=max(0,e.flash-dt);e.stun=max(0,e.stun-dt);e.age+=dt;
      if(fly)e.y=e.by+sin(g.time*2.85+e.bx)*27;
      if(!e.awake){
        if(dist>(big?780:605)&&g.mode==='story')continue;
        e.awake=true;if(big)event(g,'boss',e.x,e.y-85);
      }
      if(dist>760&&!big&&g.mode==='story')continue;
      if(e.action==='idle'){
        e.face=dir;
        e.cool-=dt;
        e.vx=e.stun?0:melee&&dist>69?dir*(108+g.stage*11):
          fly?clamp((p.x-dir*168-e.x)*1.3,-99,99):
          big&&dist>270?dir*(e.hp<e.max*.5?128:85):
          big&&g.mode!=='story'&&dist<242?-dir*180:
          kind==='shell'&&g.mode==='endless'&&dist>465?dir*86:0;
        if(!e.stun&&e.cool<=0&&dist<(melee?139:big?690:504)){
          e.action='windup';e.vx=e.age=e.phase=0;e.done=false;
          e.turn++;
          e.pattern=big?(e.turn-1)%3:0;
          e.wait=big?(e.pattern===2?.94:.72):melee?.42:.59;
          e.aimX=p.x;e.aimY=p.y-34;
          if(dist<400||big)event(g,'warn',e.x,e.y-height(e));
        }
      }else if(e.action==='windup'){
        e.phase=min(1,e.age/e.wait);
        if(e.phase>=1){
          e.action='attack';e.phase=e.age=0;
          const x=e.x+e.face*(big?52:18),y=e.y-height(e);
          const a=Math.atan2(e.aimY-y,e.aimX-x);
          if(melee)e.vx=365*e.face;
          else if(big&&e.pattern===1)e.vx=e.face*(e.hp<e.max/2?603:478);
          else if(big&&e.pattern===2){
            // Ground surges must be jumped or dashed through. A sword can only turn ordinary shots.
            for(const dir of [-1,1])shoot(g,e.x,e.y-15,dir*371,0,false,1,19,3.1,true);
            for(const delta of [-210,0,210]){
              const hx=clamp(e.aimX+delta,pad.x+45,pad.x+pad.w-45);
              g.hazards.push({x:hx,y:pad.y,age:0});
            }
            event(g,'blast',e.x,e.y);
          }else {
            const n=big?(e.hp<e.max*.5?3:2):kind==='shell'&&g.stage>1?1:0;
            const v=big?321:fly?238:225;
            for(let i=-n;i<=n;i++){
              const angle=a+i*(big?.25:.32);
              shoot(g,x,y,cos(angle)*v,sin(angle)*v,false,1,big?14:10);
            }
          }
          event(g,'enemy',x,y);
        }
      }else{
        e.phase=min(1,e.age/(big?.58:melee?.31:.36));
        if((melee||big&&e.pattern===1)&&!e.done&&dist<(big?100:59)&&abs(p.y-e.y)<(big?81:55)){
          e.done=true;
          if(melee&&p.action==='sword'&&p.phase<.44){event(g,'parry',p.x,p.y-40);hit(g,e,3,p.face,true)}
          else hurt(g,e.x);
        }
        if(e.phase>=1){
          // In the trial, the second phase leaves a telegraphed eruption after each rush.
          if(big&&g.mode==='boss'&&e.pattern===1&&e.hp<e.max/2){
            g.hazards.push({x:clamp(p.x,pad.x+45,pad.x+pad.w-45),y:pad.y,age:0});
          }
          e.vx=e.age=0;e.action='idle';
          e.cool=big?(e.hp<e.max/2?.72:1.15)-(g.mode==='boss'?.18:0):melee?.86:fly?1.7:1.58;
        }
      }
      e.x=clamp(e.x+(e.vx+e.knock)*dt,pad.x+(big?99:32),pad.x+pad.w-(big?99:32));
      e.knock=move(e.knock,0,dt*670);
    }
  }
  function projectiles(g,dt){
    const p=g.p;
    for(const b of g.balls){
      if(g.status!=='play')return;
      b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
      if(b.friend){
        for(const e of g.mobs)if(e.hp>0&&abs(b.x-e.x)<(e.kind==='boss'?77:24)+b.r&&abs(b.y-e.y+height(e))<height(e)+b.r+5){
          b.life=0;hit(g,e,b.power,sign(b.vx));break;
        }
      }else{
        const d=hypot(b.x-p.x,b.y-p.y+35);
        if(!b.surge&&d<78&&p.action==='sword'&&p.phase<.38){
          // A whole volley can be blocked, but each swing only reflects one projectile.
          if(p.reflected){b.life=0;continue}
          p.reflected=true;
          const e=nearest(g,840);const a=e?Math.atan2(e.y-height(e)-b.y,e.x-b.x):Math.atan2(-b.vy,-b.vx);
          b.vx=cos(a)*730;b.vy=sin(a)*730;b.friend=true;b.life=1.2;b.power=4;
          p.ammo=min(6,p.ammo+1);g.freeze=.046;event(g,'parry',b.x,b.y);
        }else if(abs(b.x-p.x)<b.r+16&&abs(b.y-p.y+35)<b.r+25){
          b.life=0;hurt(g,b.x);
        }
      }
    }
    g.balls=g.balls.filter(b=>b.life>0&&b.y>-120&&b.y<540);
    for(const h of g.hazards){
      h.age+=dt;
      if(h.age>.83&&h.age<1.14&&abs(p.x-h.x)<44&&p.y>h.y-145)hurt(g,h.x);
      if(h.age>=.83&&!h.burst){h.burst=true;event(g,'blast',h.x,h.y)}
    }
    g.hazards=g.hazards.filter(h=>h.age<1.22);
    g.mobs=g.mobs.filter(e=>e.hp>0);
  }
  function collect(g,dt) {
    const p=g.p;
    for(const q of g.gems){
      const d=hypot(q.x-p.x,q.y-p.y+34);
      if(d<42){
        q.used=true;
        if(q.kind==='heal'){
          p.hp=min(p.max,p.hp+2);
          event(g,'heal',q.x,q.y);
        }else {
          const n=q.kind==='pearl'?5:1;
          g.crystals+=n;g.score+=15*n;event(g,'pickup',q.x,q.y,{n});
        }
      }else if(d<97){
        q.x+=(p.x-q.x)*dt*11;q.y+=(p.y-34-q.y)*dt*11;
      }
    }
    g.gems=g.gems.filter(q=>!q.used);
    const a=g.beacon;
    if(a&&!a.lit&&p.x>=a.x-28&&p.y<=a.y+12){
      a.lit=true;p.hp=p.max;p.ammo=6;g.safe={x:a.x,y:a.y};
      event(g,'checkpoint',a.x,a.y-40);
    }
    if(g.mode==='endless'){
      if(!g.mobs.length){
        g.balls.length=g.hazards.length=0;
        g.inter+=dt;
        if(g.inter>=2.1)wave(g);
      }else if(g.wave>=7&&!g.boss&&(g.tide-=dt)<=0){
        // Keep the late waves mobile. The same warning as the king's eruption gives time to sidestep.
        g.hazards.push({x:clamp(p.x,45,g.len-45),y:g.floor[0].y,age:0});
        g.tide=max(2.65,4.8-g.wave*.09);
      }
      return;
    }
    if(!g.gate.open&&!g.mobs.some(e=>e.guard)){
      g.gate.open=true;event(g,'open',g.gate.x,g.gate.y-58);
    }
    if(g.gate.open&&(g.mode==='boss'||abs(p.x-g.gate.x)<53&&abs(p.y-g.gate.y)<106)){
      g.status='clear';g.score+=p.hp*50;event(g,'clear',p.x,p.y-30);
    }
  }
  function press(g,k){
    if(k in g.buffer)g.buffer[k]=k==='jump'?(g.p.action==='dash'?.19:.145):k==='dash'?.11:.17;
  }
  function step(g,dt,keys={}){
    if(g.status!=='play')return;
    for(const k in g.buffer)if(keys[k]&&!g.keys[k])press(g,k);
    g.keys={...keys};
    g.time+=dt;
    if(g.freeze>0){g.freeze-=dt;return}
    if((g.streakTime-=dt)<=0)g.streak=0;
    player(g,dt,keys);
    if(g.status==='play')foes(g,dt);
    if(g.status==='play')projectiles(g,dt);
    if(g.status==='play')collect(g,dt);
    for(const k in g.buffer)g.buffer[k]=max(0,g.buffer[k]-dt);
  }
  return {create,step,press,names};
})();


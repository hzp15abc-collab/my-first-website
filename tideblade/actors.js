/* Tideblade — hand-inked articulated characters, drawn in local foot coordinates. */
window.Actors = (() => {
  'use strict';
  const {sin,cos,PI,abs,min,max} = Math, clamp = n => max(0,min(1,n));
  const ink='#091332', ivory='#fffbe3', ice='#7ffeff', gold='#ffbe50',
    dark='#2c1439', wine='#76204d', coral='#ff505d', pink='#ff9477', gleam='#ffffb8';
  const paths=new Map();
  let c, flash;
  function path(d,color,edge,w=2){
    let p=d;
    if(typeof d==='string'){
      p=paths.get(d);
      if(!p)paths.set(d,p=new Path2D(d));
    }
    if(color){c.fillStyle=flash>.58?'#fff7d7':color;c.fill(p)}
    if(edge){c.strokeStyle=flash>.7?'#ffcfb1':edge;c.lineWidth=w;c.stroke(p)}
  }
  function pose(x,y,a=0,sx=1,sy=1){
    c.save();c.translate(x,y);
    if(a)c.rotate(a);
    if(sx!==1||sy!==1)c.scale(sx,sy);
  }
  function start(ctx,u){
    c=ctx; flash=(u.flash||0)/(u.kind ? 0.12:.18);
    pose(0,0,0,u.face<0?-1:1);
    c.lineJoin='round';c.lineCap='round';
  }
  function gem(x,y,r,col=coral){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);g.addColorStop(1,col+'00');
    c.save();c.globalCompositeOperation='lighter';c.fillStyle=g;
    c.fillRect(x-r,y-r,r*2,r*2);c.restore();
  }
  function boot(x,y,a,far){
    pose(x,y,a);
    path('M-6 -3L4 -2L4 6L2 11Q12 13 10 17L-5 17L-6 11L-4 6Z',far?ink:'#253c75',ink);
    path('M-6 6L4 4L4 8L-5 10Z',far?'#975355':gold);
    path('M-4 10L3 9L3 12L-3 14Z',far?'#274877':'#5bcfe4');
    c.restore();
  }
  function tail(t,speed,jump){
    // Two loose ends move at different frequencies and fold back on themselves.
    for(let i=1;i>=0;i--){
      const p=new Path2D(),l=49+speed*18+i*11, lift=10*jump+12*speed;
      const a=sin(t*6+i*2),b=cos(t*5+i*3),y=2+i*5+a*8-lift;
      p.moveTo(-4,-4);p.bezierCurveTo(-27,-7+b*5-lift,-30,y+10,-l,y);
      p.lineTo(-l+9,y+5);p.lineTo(-l+3,y+9);
      p.bezierCurveTo(-25,y+17,-30,4+b*5-lift,-3,5);p.closePath();
      path(p,i?'#b72148':'#fa3834',ink,1.6);
      if(!i){
        const h=new Path2D();h.moveTo(-5,-2);h.bezierCurveTo(-27,-5+b*5-lift,-30,y+12,-l+5,y+2);
        path(h,null,'#ff9363',2);
      }
    }
  }
  function mask(t){
    // A ridged conch helm with a scalloped gold-edged fin.
    path('M-4 -11Q-6 -18 -15 -24Q-6 -21 1 -14L5 -20L6 -13Z','#d6dfd6',ink);
    path('M-16 -6Q-13 -20 6 -14Q18 -10 18 4L14 12L6 16L-12 12Q-20 8 -16 -6Z','#759aba',ink,2.2);
    path('M-17 2L-28 5L-17 10L-7 10L-4 6Z','#e7e5ce',ink,1.6);
    path('M-7 -10Q-19 -18 -38 -24Q-31 -20 -32 -15Q-26 -14 -29 -9Q-23 -9 -24 -4L-14 -2Z',ivory,ink);
    path('M-34 -21L-28 -15L-29 -13L-20 -8L-16 -4L-11 -9Z','#aadae1');
    path('M-34 -22Q-18 -15 -11 -6M-30 -14L-14 -6M-26 -8L-15 -5',null,'#c7833b',1);
    path('M-10 0Q-2 -8 12 -5L17 3Q14 16 4 14L-6 9Z',ink,ink);
    path('M-7 3L1 9L4 12L13 14L1 15L-8 10L-15 12Z',ivory,ink,1.4);
    path('M-16 -3Q-18 -13 -7 -15L-3 -18L2 -15L10 -17L10 -12Q19 -8 19 7Q12 -3 -2 -2Z',ivory,ink,1.9);
    path('M-8 -5L0 -14L-2 -9L8 -15L4 -9L11 -11L9 -7L14 -7L17 2L9 -4L-8 -3Z','#b2c5ce');
    path('M-5 -4L9 -6L15 -3L18 4L10 -2L-1 -2Z','#ffc866');
    path('M0 -5L5 -10L4 -6L11 -9L9 -5L14 -4L17 2L10 -4Z','white');
    path('M-1 0Q-6 8 -12 7Q-21 4 -17 -5Q-12 -12 -4 -8L-1 -6Z',ivory,ink,1.4);
    path('M-3 -2Q-6 -12 -14 -5Q-19 0 -13 4Q-7 7 -5 1Q-4 -4 -9 -4Q-13 -4 -12 -1Q-12 2 -9 0',null,'#93623c',1.65);
    path('M-14 5L-16 0L-17 2ZM-9 6L-11 1L-7 3ZM-7 -6L-12 -5L-8 -8Z','#9bb3b4');
    pose(7,5,-.28,1,(t%4.2)>4.08 ? 0.15:1);
    path('M-6 -5L6 -1Q5 5 0 4Q-6 3 -6 -5Z','#16fcff');
    path('M-4 -3L5 0L0 2Z','white');
    gem(1,0,9,'#00d2ff');c.restore();
  }
  function blade(t,active){
    path('M-16 -2L7 -3L7 3L-16 2Z','#2a7799',ink);
    path('M5 -5L26 -8L23 -5L86 -2L26 6L5 4Z','#88FFFF',ink,2.4);
    path('M14 -3L52 -4L86 -2L21 2Z','#0183af');
    path('M18 -1L36 -4L27 -1L77 -2L23 5Z','#12e3da');
    path('M14 3L28 3L86 -2L26 6L19 5Z','white');
    path('M5 -4L22 -7L17 -3L32 -3L20 0L22 4L5 3Z','#194678');
    path('M11 -1L23 -5L17 -1L27 4L18 2Z',gold);
    path('M28 1L38 -2L40 0L57 -3L43 1L38 -1Z',ivory);
    path('M-6 -14Q3 -14 6 -7L9 -4L20 -1L9 3L6 6Q4 14 -6 14L0 9L1 5L-1 2L1 -6Z',gold,ink,1.8);
    path('M-3 -12L4 -8L7 -3L2 -5ZM-4 13L4 7L9 2L6 8Z',gleam);
    path('M-2 0L4 -5L11 0L4 5Z',ink);
    path('M1 0L4 -3L8 0L4 3Z',ice);
    const glint=active ? 0.77:clamp(1-abs((t%2.4)-.5)*2);
    if(glint>.02){
      pose(26+(active?34:(t%2.4)*54),-2,0,glint,glint);
      gem(0,0,13,'#0affea');path('M0 -8L1 -1L10 0L1 1L0 8L-1 1L-11 0L-1 -1Z','white');
      c.restore();
    }
  }
  function project(v){
    const y=sin(v);
    return y<.16 ? y : .16+.18*Math.tanh((y-.16)/.18);
  }
  function sweep(a,travel,s,power,alpha){
    // A receding crescent and a thin caustic along the leading edge.
    c.save();c.globalAlpha*=alpha;c.globalCompositeOperation='lighter';
    const r=power?105:95;
    function ribbon(off,width,col,len,d){
      const q=new Path2D(),n=24;
      for(let j=0;j<=n;j++){
        const k=j/n,v=a-s*(k*len+d),l=r+off-18*k*k;
        q.lineTo(cos(v)*l,project(v)*l);
      }
      for(let j=n;j>=0;j--){
        const k=j/n,v=a-s*(k*len+d),l=r+off-18*k*k-width*(1-k);
        q.lineTo(cos(v)*l,project(v)*l);
      }
      q.closePath(); path(q,col);
    }
    ribbon(10,64,power?'#ff341020':'#006aff30',travel,0);
    ribbon(3,42,power?'#ff5c2466':'#037fff88',travel,0);
    ribbon(0,18,power?'#ffb62bcc':'#04ffffaa',travel,0);
    ribbon(-2,9,'#eeffff',travel*.88,0);
    ribbon(10,2.5,power?gold:ice,travel*.7,.23);
    ribbon(-24,4,power?gold:ice,travel*.44,.1);
    c.restore();
  }
  function cannon(q,aim,heavy){
    const kick=sin(PI*clamp(q*2.2));
    pose(12-kick*(heavy?10:6),-33,max(-1.25,min(.95,aim))-kick*.15);
    path('M-6 -5L4 -12L15 -11L20 -7L42 -9L45 -5L45 7L41 10L19 8L14 12L0 11L-6 6Z','#164273',ink,2.6);
    path('M13 -4L39 -6L40 3L16 4Z','#ff7528');
    path('M16 -2L40 -4L40 0L15 1Z',gleam);
    path('M2 -12L16 -11L22 -5L10 -5L4 -1L3 6L-5 4L-6 -4ZM6 8L22 5L18 10L3 11Z','#d2f3e9',ink,1.5);
    path('M32 -10L42 -11L46 -6L46 8L41 11L33 9Z',gold,ink);
    path('M36 -9L43 -8L41 5L37 5Z','#fff0a0');
    path('M42 -5L46 -5L46 5L42 6Z',ink);
    path('M8 -2L12 -5L17 0L12 6L7 3Z',gold,ink,1);
    gem(43,0,17,'#ff7a00');
    if(q<.38){
      const flare=(1-q*2.5)*(heavy?1.38:1);
      pose(45,0,0,flare,flare);
      path('M0 -4L16 -16L12 -6L36 -11L18 -2L44 1L14 5L25 17L9 9L0 5Z','#ff9823');
      path('M0 -3L19 -6L12 0L30 0L12 2L16 7L0 3Z',gleam);
      gem(9,0,24,'#ffac38'); c.restore();
    }
    c.restore();
  }
  function hero(ctx,p,t){
    start(ctx,p);
    const {action,combo}=p,q=clamp(p.phase||0),dash=action==='dash',hit=action==='sword',
      fire=action==='cannon',air=p.ground===false,fast=dash?1:clamp(abs(p.vx||0)/180),
      run=t*17,swing=sin(run)*fast,bob=air?0:fast*abs(cos(run))*2.4+.9*sin(t*4),
      u=clamp(combo===2?(q-.07)/.46:(q-.018)/.313),cut=u*u*(3-2*u),force=hit?sin(PI*cut):0,
      lean=dash ? 0.78:.2*fast+.32*force+(fire?-.1:0)+(air ? 0.12:0);
    let back=swing*1.03,front=-swing*1.03;
    if(air){back=.96; front=p.vy<0?-.4:-.65}
    if(dash){back=1.5;front=.93}
    const y=-18-bob+(dash?5:1.35*force);
    pose(16*sin(lean),y-16*cos(lean),-.03);
    tail(t,fast,air?clamp((p.vy||0)/290):0);c.restore();
    boot(-4,y,back+.34,true);
    pose(0,y,lean);

    path('M1 -17L8 -15L16 -6L11 1L5 -2Z','#176297',ink);
    path('M-9 -14L7 -18L11 -7L7 -2L13 5L1 3L-4 7L-12 4L-23 5L-14 -5Z','#1766a2',ink);
    path('M-10 -8L-15 2L-3 -1L6 1L8 -7L5 -11Z','#0b2a59');
    path('M-16 0L-6 -12L-5 -6L-10 -1ZM3 -12L8 -14L9 -9L6 -5Z','#39dbed');
    path('M-14 -3L10 -6L7 -2L-9 1L-18 6Z',gold);
    c.restore();
    boot(5,y,front-.35,false);
    pose(0,y,lean);

    pose(0,-31,-lean*.57-.045*sin(t*4)+(hit&&combo===2?-.14*force:0));
    mask(t);c.restore();
    path('M-15 -22Q-5 -15 12 -19L9 -13L-1 -10L-15 -14Z','#fb4439',ink);
    path('M-14 -21Q-6 -15 10 -17L1 -14L-9 -15Z','#ff9f55');
    path('M-13 -18L-8 -14L-13 -8L-19 -14Z','#ef3834',ink,1.2);
    c.restore();
    if(fire)cannon(q,p.aimAngle||0,p.shots>0&&p.shots%3===0);
    let x=16+2*swing,h=y-6+2*swing,a=.219+.035*sin(t*5)-.05*fast;
    if(air){x=-4; h=y-6; a=3.24+.19*sin(t*5)}
    if(hit){
      const s=combo===2?-1:1,range=combo===3?4.68:combo===2?3.12:2.76;
      const start=combo===2 ? 0.88:combo===3?-4.34:-2.37;
      const prep=clamp(q/(combo===2 ? 0.07:.018)),settle=clamp((q-.64)/.36),rest=settle*settle*(3-2*settle);
      const ready=a;
      x=19+8*force;h=y-13+6*rest;
      a=ready+(start-ready)*prep+s*range*cut;
      if(combo!==2)a+=.2*sin(PI*clamp((q-.33)/.31));
      pose(x,h);
      const fade=clamp((.83-q)*2.4);
      if(cut>0&&fade>0){
        sweep(a-.03,min(4,range*cut)*(.6+.4*fade),s,combo===3,fade);
        if(q>.16&&q<.44){
          c.globalAlpha*=sin(PI*(q-.16)/.28);
          c.globalCompositeOperation='lighter';
          path('M15 -12L100 -15L60 -12ZM46 10L109 5L78 10L40 13Z', combo===3?gold:ice);
        }
      }
      c.restore();
      a+=(ready-a)*rest;
    }
    if(dash){a=3.39;x=-7;h=y-5}
    if(fire){x=10;h=-27}
    if(!fire){
      pose(x,h,0,1,hit&&sin(a)>.16?project(a)/sin(a):1);
      c.rotate(a);blade(t,hit);c.restore();
    }
    const ox=lean*10-4,oy=y-13;
    pose(ox,oy,Math.atan2(h-oy,x-ox),Math.hypot(x-ox,h-oy)/11,1);
    path('M-3 -4L10 -4L10 4L-2 4Z','#215285',ink,1.6);
    c.restore();
    pose(ox,oy);path('M-8 0L-4 -5L4 -5L7 0L2 5L-6 4Z',gold,ink,1.6);
    path('M-7 0L-3 -4L4 -3L1 0Z',gleam);c.restore();
    pose(x,h,a);
    path('M-10 -4L-3 -5L0 -3L-1 4L-9 5L-12 2Z','#2968a8',ink,1.7);
    path('M-9 -3L-3 -3L-7 0L-10 1Z','#66e5ff');c.restore();
    c.restore();
  }
  // The reef guards share an articulated pincer and a luminous pearl core.
  function claw(turn,open,regal){
    pose(0,0,turn);
    path('M-4 -6Q1 -16 12 -13L9 -18Q24 -15 30 -4L17 -6L12 2L6 7L-3 3Z',wine,dark,2.3);
    path('M-2 -7Q5 -12 12 -11L12 -15L26 -6L16 -9L11 -3L4 -2Z',coral);
    path('M2 -7L10 -11L15 -9L6 -7Z',pink);
    pose(3,1,open);
    path('M-4 -4L8 -3L13 1L27 -4Q20 11 5 8L-2 5Z','#c83750',dark);
    path('M11 2L24 -1Q15 6 6 5Z',pink);
    c.restore();
    if(regal){
      path('M21 -11L32 -3L19 -5ZM-4 -9L4 -11L0 -4L1 5L-7 4Z',gold,dark,1.4);
      path('M-8 -4L-3 -10L2 -3L-3 4Z',gold,dark);
      path('M-6 -4L-3 -7L-1 -4L-3 1Z',coral);
      path('M13 -7L17 -6L14 -3L12 -4Z',gleam);
    }
    c.restore();
  }
  function pearl(x,y,r,f){
    pose(x,y,0,r,r);
    path('M-1 0L0 -1.35L1 0L0 1.35Z',dark,gold,.16);
    path('M-.65 0L0 -.97L.65 0L0 .97Z',coral);
    path('M-.25 -.08L.08 -.75L.26 .04L0 .58Z',gleam);
    gem(0,0,1.5+f*.8,'#ff142d');
    c.restore();
  }
  function crab(t,prep,hit,walk,king){
    if(king)pose(0,0,0,1.94,1.96);
    const rise=sin(t*4)*1.3+prep*3-hit*3;
    for(let side=-1;side<=1;side+=2){
      pose(0,0,0,side,1);
      for(let j=0;j<3;j++){
        const phase=t*(walk?22:6)+j*2.1+side;
        pose(5+j*6,-12+rise*.4-sin(phase)*(walk?3:.6),cos(phase)*(walk ? 0.29:.06),1.1-j*.11,1);
        path('M-4 -5L10 -10L15 -4L14 2L19 10L15 12L7 4L6 -1L-1 3Z',wine,dark,2.2);
        path('M1 -5L10 -8L13 -4L9 -5L6 -2Z',coral);
        path('M11 5L15 4L18 10Z',king?gold:pink);c.restore();
      }
      c.restore();
    }
    pose(0,-23+rise,hit*.045-prep*.07);
    for(let side=-1;side<=1;side+=2){
      pose(0,0,0,side,1);
      path('M14 -2L27 -5L32 -17L36 -9L33 4L19 9L14 6Z',wine,dark);
      path('M24 1L33 -9L30 2Z',coral);
      if(king){
        path('M6 -9L17 -21L13 -31L20 -28L21 -36L25 -30L34 -35L28 -24L31 -20L38 -25L34 -14L16 -5Z',wine,dark);
        path('M10 -10L23 -22L18 -27L26 -26L32 -31L26 -21L30 -16L33 -18L28 -11Z',coral);
        path('M-5 -15L8 -29L20 -26L19 -18L29 -20L24 -6L11 -1Z','#4a1741',dark);
        path('M9 -26L19 -25L18 -20L15 -23L2 -16ZM27 -18L22 -9L19 -11Z',gold);
      }
      c.restore();
    }
    path('M-23 -7L-26 -16L-17 -12Q-10 -21 0 -18Q14 -18 19 -11L24 -15L22 -5L26 -4L20 9L9 15L-9 14L-22 5L-26 -4Z',wine,dark,2.5);
    path('M-23 -12L-15 -9Q-9 -19 4 -16L18 -8L17 -6L23 -10L19 0L6 5L-10 2L-21 -3Z','#d52f55');
    path('M-18 -7Q-9 -16 4 -15L17 -8L4 -10L-6 -7L-9 -3Z',coral);
    path('M-10 -11L-2 -15L4 -14L-6 -11Z',pink);
    path('M-18 -2L4 3L21 -3L15 9L4 13L-12 8Z',dark);
    path('M-11 -2L2 3Q-4 11 -8 5ZM8 3L18 -2Q16 9 10 6Z',coral);
    path('M-8 0L0 3L-4 5ZM10 3L16 0L13 5Z',gleam);
    path('M-3 9L2 10L1 14ZM6 10L11 9L7 14Z',king?gold:ivory);
    if(king){
      // Trident crown, gilt cheeks and plates.
      path('M-23 -15L-11 -13L-15 -24L0 -15L16 -24L13 -13L24 -16L16 -5L5 -1L-12 -4Z','#d78237',dark,1.7);
      path('M-22 -13L-13 -10L-2 -9L-9 -5L-18 -8ZM21 -14L12 -10L4 -9L10 -5L17 -8Z',gold);
      path('M-13 -16L-20 -37L-23 -41L-17 -47L-12 -41L-14 -36L-6 -28L-3 -36L-6 -41L1 -52L8 -41L5 -36L9 -29L15 -36L14 -40L19 -46L25 -40L21 -35L14 -16L1 -8Z',gold,dark,2.1);
      path('M-12 -20L-16 -34L-6 -23L1 -37L8 -23L18 -33L12 -18L1 -12Z',wine);
      path('M-10 -18L-14 -29L-5 -20L1 -32L7 -20L16 -28L11 -18Z',dark);
      path('M1 -49L-4 -41L0 -39ZM-17 -45L-20 -41L-17 -39ZM19 -44L16 -40L20 -39Z',gleam);
      path('M-25 -8L-18 0L-16 9L-8 13L-15 13L-24 3ZM25 -8L19 2L17 8L11 13L18 11L23 3Z',gold,dark,1.1);
      path('M-18 -33L-11 -22L-8 -23L-6 -20L-12 -18ZM3 -36L6 -23L4 -25ZM12 -20L20 -34L14 -17Z','#ffdf85');
      path('M-16 4L-10 7L-11 9L-18 6ZM15 8L20 4L18 9Z',coral);
      pearl(2,-14,8,prep);
      gem(1,-14,12,'#f51e31');
    }else pearl(4,-8,5,prep);
    for(const side of [-1,1]){
      const high=side===1?1:.64;
      pose(side*(24+hit*7),-3+sin(5*t+side)*2-12*prep,0,side*(king ? 0.94:.68),king ? 0.94:.68);
      claw(-.56+.12*sin(5*t+side)-prep*.91+hit*high*.83,.23+prep*.83-hit*.25,king);
      c.restore();
    }
    c.restore();
    if(king)c.restore();
  }
  function ray(t,prep,hit){
    const wave=sin(t*7.4);
    pose(hit*5,-23+wave*1.9,prep*-.35+hit*.21);
    pose(-12,0,wave*.22);
    path('M0 -6Q-18 -8 -27 3T-51 5Q-43 18 -26 9T0 6Z','#c0346a',dark);
    path('M-11 0Q-27 6 -33 10Q-25 4 -36 2Z',pink);
    c.restore();
    for(const side of [-1,1]){
      pose(1,side*3,0,1,(side===1 ? 0.88:-1)*(.8+.32*wave+prep*.16));
      path('M-21 -6Q-31 14 -39 22L-28 20L-36 28Q-11 25 10 11L15 3Z','#6b2364',dark);
      path('M-16 0L-31 19L-23 16L-31 25L-11 17L-3 12L-15 13L-1 6Z','#c42b6a');
      path('M-25 21L-6 14L-13 20Z',pink);
      c.restore();
    }
    path('M-25 -13L-14 -12Q7 -20 17 -9L30 -14L24 -3L29 3L18 9L7 16L-16 10L-24 4L-18 -2Z',wine,dark,2.2);
    path('M-22 -11L-7 -9L8 -13L16 -6L26 -11L19 1L7 6L-9 3Z',coral);
    path('M-13 -5L5 -11L10 -8L-1 -7Z',pink);
    path('M-8 0L6 3L23 -3L26 4L9 13L-4 8Z',dark);
    path('M0 3L14 4L9 9L4 9Z',gleam);
    pearl(-10,-2,5,prep);
    c.restore();
  }
  function shell(t,prep,hit){
    const roll=sin(t*4.5);
    path('M-23 -14L10 -14L23 -3L13 0L-19 -1L-29 -4Z',wine,dark);
    path('M-24 -5L-9 -10L13 -8L18 -4L-12 -3Z',coral);
    pose(-4,-33+roll+5*prep,-.09*roll-prep*.29+hit*.25);
    for(let i=0;i<6;i++){
      pose(0,0,i*.82-.55);
      path('M-8 -20L-6 -32L2 -26L7 -18Z',gold,dark);
      c.restore();
    }
    path('M-24 6C-34 -18 -10 -33 9 -25Q28 -21 24 0L17 18L1 26L-17 20Z','#562365',dark,2.5);
    path('M-22 4Q-28 -18 -6 -24L8 -22Q23 -15 20 -4Q15 -16 -2 -13Q-18 -9 -11 4L-9 15Z','#be2d68');
    path('M-20 -9L-13 -19L-2 -22L7 -20L-10 -15Z',pink);
    path('M-13 19Q-29 -1 -6 -12Q13 -18 14 -2Q14 10 4 10Q-7 10 -5 1L-1 -2Q-3 8 5 5Q13 1 6 -6Q-1 -11 -10 -2Q-15 4 -4 15L8 19L4 24Z',coral,dark);
    path('M-12 9Q-17 -1 -9 -6L-11 2L-8 9L4 18L-7 15Z',pink);
    pearl(0,0,6,prep);
    c.restore();
    pose(17+hit*5,-18-13*prep+roll,-.36-prep*.44+hit*.38);
    path('M-12 -11L-6 -17L18 -9L21 -1L17 10L-9 16L-17 5Z',wine,dark,2.4);
    path('M-12 -9L-5 -14L11 -10L4 -4L-12 -2Z',coral);
    path('M6 -8L18 -9L22 -4L20 7L9 11L4 2Z',gold,dark);
    path('M10 -6L18 -7L20 0L17 6L12 7L8 1Z',dark);
    path('M-12 0L1 2Q-5 12 -10 6Z',gleam);
    pearl(15,0,4,prep+hit);
    c.restore();
  }
  function foe(ctx,e,t){
    start(ctx,e);
    const u=clamp(e.phase||0), wind=e.action==='windup',prep=wind?u:0,
      hit=e.action==='attack'?sin(u*PI):0;
    if(wind)gem(0,e.kind==='boss'?-69:-26,(e.kind==='boss'?80:42)*(1+prep*.4),'#fc1c43');
    if(e.kind==='ray')ray(t,prep,hit);
    else if(e.kind==='shell')shell(t,prep,hit);
    else crab(t,prep,hit,abs(e.vx||0)>4,e.kind==='boss');
    c.restore();
  }
  return {hero,foe};
})();

// Shared, deterministic arcade physics. Distances are in metres and times in seconds.
// Human and computer cars send the same three commands to the same drive model.
const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
const mix = (a, b, t) => a + (b - a) * t;
const mod = (x,n) => x - n * Math.floor(x / n);
const sign = x => x < 0 ? -1 : 1;
const tables = new WeakMap();
const blank = Object.freeze({steer:0, drift:false, boost:false});

function trackData(track) {
  if (tables.has(track)) return tables.get(track);
  // A two-metre cache also removes single-sample kinks at the spline seam.
  const N = Math.ceil(track.length/2), factor = N / track.length;
  const turns = new Float32Array(N+1);
  for (let i=0;i<N;i++) {
    let k = 0;
    for (let j=-2;j<=2;j++) k += (3-Math.abs(j)) * track.curve(mod((i+j)/factor, track.length));
    turns[i] = clamp(k * 33 / 9, -1, 1);
  }
  turns[N] = turns[0];
  function turn(s) {
    const at = mod(s,track.length)*factor, i = Math.min(N-1,Math.floor(at));
    return mix(turns[i], turns[i+1], at-i);
  }
  tables.set(track,turn);
  return turn;
}

function random(seed) {
  let n = (seed | 0) || 1;
  return () => {
    n = (Math.imul(n,1664525)+1013904223)>>>0;
    return n/4294967296;
  };
}

export function createRace(track, options={}) {
  const {player=0, solo=false, assist=true, seed=1234, grid=0, autoplay=false} = options;
  const length = track.length, limit = track.half-.9;
  const turn = trackData(track), gates = track.gates || [];
  const rnd = random(seed);
  const events=[], cars=[], results=[], order=[];
  const race = {cars, player:null, time:0, done:false, events, results, order, step};
  const pace = clamp(length/32,27.5,34.5);
  const total = solo ? 1 : 4;
  const playerSlot = solo ? 0 : mod(grid,4);
  const driverIds = Array.from({length:total},(_,i)=>mod(i+player-playerSlot,4));
  const skills = autoplay ? [.27,.38,.5,.62] : [.27,.43,.60];
  // Shuffle driving styles independently of vehicle identity.
  for (let i=skills.length-1;i>0;i--) {
    const j=Math.floor(rnd()*(i+1));
    [skills[i],skills[j]]=[skills[j],skills[i]];
  }
  for (let slot=0;slot<total;slot++) {
    const id=driverIds[slot], cpu=autoplay || id!==player;
    const s=solo ? 0 : -(slot&1)*.9-(slot>>1)*4.2;
    const c={
      id, s, prevS:s, x:solo ? 0 : (slot&1 ? 1.82 : -1.82), vx:0, speed:0,
      steer:0, drift:false, driftDir:0, charge:0, boost:0, food:0,
      lap:1, rank:slot+1, finish:0, laps:[], hit:0, lastFood:-1, collected:0,
      lapStart:0, cooldown:0, passDelay:2.2, wallDelay:0, driftTime:0,
      button:false, gate:-1, lane:0, turn:0, rubbing:false, cpu,
      skill:cpu ? (options.skill ?? skills.pop()) : 0,
      target:0, plan:0, rethink:0, driftGoal:0, nextDrift:0, boostAt:0,
      command:{steer:0,drift:false,boost:false}, bias:0, laneOffset:0,
      hitDelay:0, lapCount:0, cornerPref:rnd()<.5 ? -1 : 1, onWall:false
    };
    if (id===player) race.player=c;
    cars.push(c);
    order.push(c);
  }
  // Keep ID indexing useful to the renderer without making the grid depend on it.
  cars.sort((a,b)=>a.id-b.id);
  const gridCars=order.slice();

  function emit(type,c,extra) {events.push({type,car:c.id,...extra});}

  function command(c,dt) {
    const skill=c.skill, cmd=c.command;
    const corner=turn(c.s+8);
    c.rethink -= dt;
    if (c.rethink<=0) {
      c.rethink=.20+rnd()*.19;
      c.bias = (rnd()-.5)*(2.9-1.25*skill);
      if (!c.drift && race.time>=c.nextDrift && Math.abs(corner)>.21 && c.speed>14) {
        c.driftGoal=rnd()<(.14+.55*skill) ? .37+rnd()*.48 : 0;
        c.nextDrift=race.time+1.75+rnd()*(2.8-1.8*skill);
      }
    }
    // Select a line early enough to reach it with normal steering.
    let best=Infinity, gi=-1;
    for (let i=0;i<gates.length;i++) {
      const d=mod(gates[i].s-c.s+19,length)-19;
      if (d<best) {best=d;gi=i;}
    }
    const lane=c.cornerPref;
    let aim = corner*(1.1+skill*2) + c.bias + lane*.85;
    if (gi!==-1 && best<54) {
      if (!c.plan) {
        c.plan = (c.food<2 && rnd()<.47+.32*skill ? 1 : -1)*gates[gi].side;
        c.laneOffset = (rnd()-.5)*(2.6-1.65*skill);
      }
      const chosen=c.lane||c.plan;
      aim = chosen * (chosen===gates[gi].side ? 4.3 : 3.25)+c.laneOffset;
    } else {
      c.plan=0;
      for (const other of gridCars) {
        if (other===c || other.finish) continue;
        const distance=mod(other.s-c.s,length);
        if (distance<7.8 && Math.abs(aim-other.x)<2.05) {
          const dir=Math.abs(other.x)>3.4 ? -sign(other.x) : sign(c.x-other.x);
          aim = other.x+dir*2.24;
        }
      }
    }
    c.target=clamp(aim,-5,5);
    cmd.steer=clamp((c.target-c.x-.085*c.vx)*(.26+.16*skill),-1,1);
    cmd.drift=c.driftGoal>0 && c.charge<c.driftGoal && c.driftTime<1.3;
    if (!cmd.drift && c.drift) c.driftGoal=0;
    cmd.boost=(c.food>0 && race.time>=c.boostAt && c.boost<.08 &&
      (Math.abs(corner)<.56 || c.food===2 || length*3-c.s<80));
    return cmd;
  }

  function bank(c) {
    if (!c.drift) return;
    if (c.charge>=.34) {
      const duration = .18+.44*c.charge;
      c.boost+=duration;
      emit('mini',c,{duration});
    }
    c.cooldown=c.charge>=.34 ? 1.18 : .33;
    c.charge=0; c.driftTime=0; c.drift=false; c.driftDir=0;
  }

  function drive(c,dt,cmd) {
    c.prevS=c.s;
    c.hit=Math.max(0,c.hit-dt);
    c.wallDelay=Math.max(0,c.wallDelay-dt);
    c.hitDelay=Math.max(0,c.hitDelay-dt);
    c.passDelay=Math.max(0,c.passDelay-dt);
    c.cooldown=Math.max(0,c.cooldown-dt);
    c.boost=Math.max(0,c.boost-dt);
    if (c.finish) {
      c.speed=Math.max(0,c.speed-4*dt);
      c.s+=c.speed*dt;
      c.steer=0;
      return;
    }
    const side=clamp(cmd.steer||0,-1,1);
    const k=c.turn=turn(c.s+3.5), bend=Math.abs(k);
    c.steer=mix(c.steer,side,1-Math.exp(-dt*(side===0 ? 16 : 12)));
    if (!c.drift && cmd.drift && c.speed>10 && c.cooldown===0 && (Math.abs(side)>.1 || bend>.1)) {
      c.drift=true;
      c.driftDir=sign(Math.abs(side)>.1 ? side : k);
      emit('drift',c);
    }
    if (c.drift && !cmd.drift) bank(c);
    if (c.drift) {
      c.driftTime+=dt;
      // A clean arc builds sparks. Holding a button on a straight or
      // spamming it while riding a wall cannot sustain a boost.
      const steering=Math.abs(c.steer), slip=clamp(Math.abs(c.vx)*.25,0,1);
      const effort=clamp((bend-.07)*1.5+steering*.49,0,1) * (.37+.63*slip);
      c.charge=clamp(c.charge+dt*(c.driftTime>2.3 ? -.48 : 1.32*effort),0,1);
    }
    if (cmd.boost && !c.button && c.food) {
      const count=c.food,duration=count===1 ? .7 : 1.65;
      c.boost+=duration;
      c.food=0;
      emit('boost',c,{count,duration});
    }
    c.button=!!cmd.boost;
    const helping=assist||c.cpu;
    const lateral=(c.drift ? 8.1 : 10.6)*clamp(.52+c.speed/56,.52,1.12);
    let wish=c.steer*lateral - k*(helping ? 1.6 : 3.1)*(c.speed/pace)**2;
    if (helping && !c.drift && !side && !c.lane && Math.abs(c.x)>4.7) wish-=sign(c.x)*(Math.abs(c.x)-4.7)*1.5;
    c.vx=mix(c.vx,wish,1-Math.exp(-dt*(c.drift ? 6.5 : 14)));
    c.x+=c.vx*dt;
    // The splitter widens gently before the physical island. Once committed
    // a driver can only leave that lane past the back of the island.
    let outer=false;
    let minLane=0, split=0;
    for (let g=0;g<gates.length;g++) {
      const gate=gates[g], ds=mod(c.s-gate.s+32,length)-32;
      if (ds>=32) continue;
      split=clamp((32-Math.abs(ds))/12,0,1);
      if (ds>=-23 && ds<=19) {
        if (c.gate!==g) {
          c.gate=g;
          c.lane=sign((Math.abs(c.x)>.24 ? c.x : c.x+.12*c.vx) || -gate.side);
        }
        minLane=1.57*clamp((ds+23)/12,0,1)*clamp((19-ds)/8,0,1);
        if (c.lane*c.x<minLane) {
          c.x=minLane*c.lane;
          c.vx=c.lane*Math.max(0,c.lane*c.vx);
        }
      }
      outer=(c.lane||sign(c.x))===gate.side;
      break;
    }
    c.minLane=minLane;
    if (!minLane) {c.gate=-1;c.lane=0;}
    c.rubbing=Math.abs(c.x)>limit;
    if (c.rubbing) {
      const d=sign(c.x);
      if (!c.onWall && c.wallDelay===0) {
        c.hit=.22;
        c.wallDelay=.66;
        c.speed*=.78;
        emit('wall',c,{side:d});
      }
      c.x=d*limit;
      c.vx=-d*.8;
      c.charge=0;
      c.onWall=true;
    } else if (Math.abs(c.x)<limit-.23) c.onWall=false;
    const drifting=c.drift && c.driftTime<2;
    const drag=(drifting ? .183 : .235)*bend + (c.drift ? .043 : 0);
    const target=pace*(1-drag + (c.boost>0 ? .34 : 0) - (c.onWall ? .18 : 0));
    const accel=c.boost>0 ? 35 : c.speed<pace*.67 ? 12 : 9;
    c.speed+=clamp(target-c.speed,-dt*(c.speed>pace ? 28 : 16),dt*accel);
    const radiusAdvantage=clamp(k*c.x*.021,-.08,.08)*(1-split);
    const distance=c.speed*dt*(1+radiusAdvantage-(outer ? split*.080 : 0));
    c.s+=distance;
    for (let i=0;i<gates.length;i++) {
      const gate=gates[i], crossed=gate.s+(c.lap-1)*length;
      if (c.prevS<crossed && c.s>=crossed && !(c.collected&(1<<i)) &&
          c.food<2 && Math.abs(c.x-gate.side*4.3)<=1.65) {
        c.collected|=1<<i;
        c.lastFood=i;
        c.food++;
        if (c.cpu) c.boostAt=race.time+.18+rnd()*.55;
        emit('food',c,{gate:i,count:c.food});
      }
    }
    if (c.s>=length*c.lap) {
      const crossing=race.time-dt*clamp((c.s-length*c.lap)/distance,0,1);
      c.laps.push(crossing-c.lapStart);
      c.lapStart=crossing;
      c.lapCount++;
      if (c.lap===3) {
        c.finish=crossing;
        c.drift=false;c.charge=0;c.boost=0;c.driftDir=0;
        results.push(c);
        emit('finish',c,{time:crossing});
      } else {
        c.lap++; c.collected=0;c.lastFood=-1;
        emit('lap',c,{lap:c.lap});
      }
    }
  }

  function contact(a,b,dt) {
    if (a.finish || b.finish) return;
    const z=mod(a.s-b.s+length*.5,length)-length*.5;
    const dz=Math.abs(z);
    const dx=Math.abs(a.x-b.x);
    if (dz>=2.5 || dx>=1.72) return;
    const penetration=Math.min(1.72-dx,(2.5-dz)*1.7);
    const push=Math.min(dt*10, penetration*.52);
    if (dz>1.8 && dx<1.24) {
      const ahead=z>0 ? a : b, rear=z>0 ? b : a;
      rear.speed=Math.min(rear.speed,ahead.speed+.3);
    }
    const side=sign(a.x-b.x);
    a.x=clamp(a.x+side*push, a.lane>0 ? a.minLane : -limit, a.lane<0 ? -a.minLane : limit);
    b.x=clamp(b.x-side*push, b.lane>0 ? b.minLane : -limit, b.lane<0 ? -b.minLane : limit);
    // Cancel relative closing speed even during the audio/haptic cooldown.
    // Otherwise two held steering commands can gradually push through a rival.
    if (side*(a.vx-b.vx)<0) {
      const average=(a.vx+b.vx)*.5;
      a.vx=average+side*.18;
      b.vx=average-side*.18;
    }
    if (a.hitDelay>0 || b.hitDelay>0) return;
    a.vx=side*2.4;
    b.vx=-side*2.4;
    a.hit=b.hit=.19;
    a.hitDelay=b.hitDelay=1.45;
    a.speed*=.945;b.speed*=.945;
    emit('hit',a,{other:b.id});emit('hit',b,{other:a.id});
  }

  function step(dt,input=blank) {
    events.length=0;
    if (race.done || !(dt>0)) return;
    race.time+=dt;
    for (const c of gridCars) if (c.cpu && !c.finish) command(c,dt);
    for (const c of gridCars) drive(c,dt,c.cpu ? c.command : input);
    for (let i=0;i<total;i++) for (let j=i+1;j<total;j++) contact(gridCars[i],gridCars[j],dt);
    if (results.length>1) results.sort((a,b)=>a.finish-b.finish || a.rank-b.rank);
    order.sort((a,b)=>a.finish || b.finish ? (a.finish||Infinity)-(b.finish||Infinity) : b.s-a.s);
    for (let i=0;i<order.length;i++) {
      const c=order[i];
      if (c.rank>i+1 && c.passDelay===0 && !c.finish) {
        c.passDelay=1.35;
        emit('pass',c,{rank:i+1});
      }
      c.rank=i+1;
    }
    race.done=!!race.player.finish;
  }
  return race;
}

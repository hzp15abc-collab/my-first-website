// Run node checks.mjs for the release checks, batch 40 for balance statistics
// or camera 8 for traversal trials. No DOM, renderer, downloads or test hooks.
// Playthroughs use create and step only. We consume the public event queue just
// as the client does. No teleporting, healing, unlocking gates or editing mobs.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {create,step,press} from './game.js';
import {axes,Follow} from './camera.js';
import {PerspectiveCamera,Vector3} from './three.module.js';

const Hz=90, dt=1/Hz;
const {min,max,abs,hypot,atan2,cos,sin,round}=Math;
const rounded=x=>round(x*100)/100;
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const contains=(a,b,margin=0)=>abs(a.x-b.x)<=a.w*.5+margin&&abs(a.z-b.z)<=a.d*.5+margin;
const empty={x:0,z:0,yaw:0,jump:false,dash:false,sword:false,cannon:false};
const rngFor=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
const towards=(p,q,stop=0)=>{
  if(!q)return {x:0,z:0};
  const d=distance(p,q);
  if(d<stop+.08)return {x:0,z:0};
  const scale=min(1,(d-stop)/.72)/d;
  return {x:(q.x-p.x)*scale,z:(q.z-p.z)*scale};
};
function tick(g,k=empty){
  step(g,dt,k);
  const p=g.p;
  if(!Number.isFinite(p.x+p.y+p.z+p.yaw+p.vy+p.speed+p.hp+p.ammo+g.score+g.time)||
    p.hp<0||p.hp>p.max||p.ammo<-.0001||p.ammo>6.0001)throw Error('Non-finite player/stat or invalid resource');
  if(g.status==='dead'&&p.hp!==0)throw Error('Dead player gained health');
  if(g.balls.length>150||g.mobs.length>50||g.hazards.length>75)throw Error('Unbounded active population');
  return g.events.splice(0);
}
function playFor(g,frames,keys={}){
  const events=[];
  for(let i=0;i<frames;i++)events.push(...tick(g,{...empty,...(typeof keys==='function'?keys(i,g):keys)}));
  return events;
}
function nearest(g,q=g.p){
  let d=Infinity,target;
  for(const e of g.mobs)if(e.hp>0&&distance(e,q)<d){d=distance(e,q);target=e}
  return target;
}
// For a bonus route, follow the direct path to the junction, cross, and return
// before resuming the main route. Jump at the edge, even on the return leg.
function detour(g,d){
  const p=g.p,b=d.side,a=d.main;
  if(!b||d.done)return null;
  if(d.phase===0){
    if(-p.z<-b.z-1.4)return null;
    d.phase=1;
  }
  const direction=Math.sign(b.x-a.x);
  if(d.phase===1&&contains(b,p,.01)&&p.ground&&abs(p.x-b.x)<1.4){
    d.visited=true;d.phase=2;
  }
  if(d.phase===2&&p.ground&&contains(a,p,-.4)){d.done=true;return null}
  const dst=d.phase===1?b:a,src=d.phase===1?a:b;
  const edge=src.w*.5-(p.x-src.x)*direction*(d.phase===1?1:-1);
  return {x:dst.x,z:b.z,jump:p.ground&&edge<=1.45&&contains(src,p,.15)};
}
// Controller decides about every 100–200 ms, with one direction stick and one
// action at a time. All movement is in world coordinates, like the client API.
export function trial({mode='story',stage=1,style='mixed',seed=1,opts={},limit=90,through=6,delay=1,side=-1,trace=false,camera=false,straight=false,aspect=852/393}={}){
  const g=create(mode,stage,opts),p=g.p,rand=rngFor(seed);
  const cam=new PerspectiveCamera(52,aspect,.1,190);
  const follow=camera?new Follow(cam,p):null;
  let err=0,offscreen=0,angle=0,camYaw=0;
  const extra=g.pads.filter(a=>a.side)[side];
  const route={side:extra,phase:0,main:g.pads.find(a=>!a.side&&extra&&abs(a.z-extra.z)<a.d/2)};
  const count={},log=[],pads=new Set(),bossMoves=new Set(),waveTimes=[],hints=new Set();
  let next=0,second=0,keys=empty,falls=0,low=p.hp,peak=0,cp,pearls=0;
  let lastJump=-2,lastDash=-2,runUntil=0;
  for(let n=0;n<Hz*limit&&g.status==='play'&&g.wave<=through;n++){
    const t=n*dt;
    if(g.nav?.jump)hints.add(p.pad);
    if(n>=next){
      next=n+max(2,round((.10+.10*rand())*delay*Hz));
      const e=nearest(g),d=e?distance(p,e):Infinity,boss=e?.kind==='boss';
      const branch=detour(g,route);
      const target=branch||g.nav||g.gate;
      const inFight=mode!=='story'||(!g.gate.open&&p.pad===g.main.length-1);
      const shooter=['gun','turret'].includes(style),blade=['sword','spin'].includes(style);
      const still=['idle','turret','spin'].includes(style);
      const attacking=!['idle','run'].includes(style);
      const wantMelee=blade||(!shooter&&d<(boss?5.1:3.65));
      let jump=false,dash=false;
      let movement=towards(p,target);
      if(inFight){
        movement=towards(p,e,shooter?(boss?8:6):boss?2.45:1.42);
        if(mode==='endless'&&!e)movement=towards(p,g.pads[0],1);
      }
      if(still)movement={x:0,z:0};
      else if((target?.jump&&p.ground&&movement.z<-.08||branch?.jump)&&t-lastJump>.31){
        jump=true;second=t+.24+.09*rand();
      }else if(second&&t>=second){
        if(!p.ground&&p.air)jump=true;
        second=0;
      }else if(inFight&&attacking){
        if(!shooter&&e?.kind==='ray'&&d<3.65&&p.ground&&t-lastJump>.78)jump=true;
        if(boss&&e.action==='windup'&&e.phase>.7){
          if(e.pattern===1&&!p.dashCD&&t-lastDash>.7){
            dash=true;movement=towards(p,e);
          }else if(e.pattern===2&&p.ground&&t-lastJump>.62){
            jump=true;second=t+.32;
          }else if(e.pattern===0&&!blade&&p.ground&&t-lastJump>.84)jump=true;
        }
        if(g.hazards.some(h=>h.kind==='burst'&&distance(h,p)<h.r+1.2&&h.age>=h.delay-.45)){
          runUntil=t+.34;
        }
        if(runUntil>t){
          movement=towards(p,g.pads[0],.2);
          if(!p.dashCD&&t-lastDash>.72)dash=true;
        }
      }
      if(jump)lastJump=t;
      if(dash)lastDash=t;
      const aim=(d<18?e:target);
      const yaw=aim?atan2(p.x-aim.x,p.z-aim.z):0;
      const fire=attacking&&!jump&&!dash;
      // Re-aim the left thumb only at decision times. Between those times its
      // direction is fixed on the glass; the production camera can still move.
      if(camera){
        const {x,z}=movement,c=cos(follow.yaw),s=sin(follow.yaw);
        movement=straight&&!inFight&&!g.gate.open?{x:0,z:-1}:{x:x*c-z*s,z:z*c+x*s};
      }
      keys={...movement,yaw,jump:jump&&!dash,dash,sword:fire&&wantMelee,cannon:fire&&!wantMelee&&d<21};
    }
    if(n%18===0){
      for(const group of [g.mobs,g.balls,g.items,g.hazards])for(const obj of group){
        assert(Number.isFinite(obj.x+obj.y+obj.z),'World object left finite space');
      }
    }
    const events=tick(g,camera?{...keys,...axes(keys.x,keys.z,follow.yaw)}:keys);
    if(camera){
      follow.update(g,dt,keys);
      let turn=abs(follow.yaw-camYaw);camYaw=follow.yaw;
      angle+=turn;
      if(p.y>=0){
        const screen=new Vector3(p.x,p.y+1,p.z).project(cam);
        err=max(err,abs(screen.x),abs(screen.y));
        if(abs(screen.x)>1||abs(screen.y)>1||screen.z>1)offscreen++;
      }
    }
    if(p.ground)pads.add(p.pad);
    low=min(low,p.hp);peak=max(peak,g.streak);
    for(const ev of events){
      count[ev.type]=(count[ev.type]||0)+1;
      if(ev.type==='pickup'&&ev.n===5)pearls++;
      if(ev.type==='hurt'&&ev.fall)falls++;
      if(ev.type==='checkpoint')cp={score:g.score,crystals:g.crystals,checkpoint:true,perks:opts.perks||[]};
      if(ev.type==='wave')waveTimes.push([ev.n,rounded(g.time),p.hp]);
    }
    const king=g.mobs.find(e=>e.kind==='boss'&&e.action==='windup');
    if(king)bossMoves.add(king.pattern);
    if(trace&&(n%45===0||events.some(ev=>['hurt','death','clear','jump','double','checkpoint','open','wave','kill'].includes(ev.type)))){
      const e=nearest(g);
      log.push([rounded(t),rounded(p.x),rounded(p.y),rounded(p.z),p.hp,p.pad,g.nav?.kind,
        p.action,e?.kind,e?.hp,e&&rounded(distance(p,e)),events.map(e=>e.type+(e.fall?'!':'')).join(' ')]);
    }
  }
  const stopped=g.status==='play'&&g.wave<=through;
  return {status:g.status,time:rounded(g.time),hp:p.hp,low,kills:g.kills,wave:g.wave,falls,peak,
    score:g.score,crystals:g.crystals,pearls,count,pads:[...pads],hints:[...hints],bossMoves:[...bossMoves],cp,
    visited:!!route.visited,returned:!!route.done,waveTimes,stopped,log,offscreen,screenPeak:rounded(err),turn:round(angle*180/Math.PI)};
}

function suite(){
  const rows=[];
  const test=(name,fn)=>{
    try{fn();rows.push([name,'OK'])}
    catch(e){rows.push([name,e.message.slice(0,110)]);process.exitCode=1}
  };
  for(const stage of [1,2,3]){
    const a=create('story',stage);
    const main=a.pads.filter(p=>!p.side);
    test('Stage '+stage+' layout',()=>{
      assert(contains(main[0],a.p)&&contains(main.at(-1),a.gate));
      assert(main.some(p=>contains(p,a.beacon)));
      assert(a.mobs.some(e=>e.guard));
      assert(!a.gate.open);
      for(const [i,p] of main.entries()){
        assert(p.w>0&&p.d>0&&p.y>=0);
        if(!i)continue;
        const prev=main[i-1];
        assert(abs(prev.x-p.x)+2<(p.w+prev.w)/2);
      }
    });
    const run=trial({stage});
    test('Stage '+stage+' gap cues',()=>{
      const gaps=main.slice(0,-1).flatMap((a,i)=>{
        const b=main[i+1];
        return a.z-b.z-(a.d+b.d)*.5>1?[i]:[];
      });
      assert.deepEqual(run.hints,gaps);
      assert.equal(run.count.land>=gaps.length,true);
    });
    test('Stage '+stage+' stick and follow camera',()=>{
      for(const aspect of [667/320,852/340,760/393]){
        for(const straight of [true,false]){
          const q=trial({stage,straight,camera:true,aspect});
          assert.equal(q.status,'clear');
          assert.equal(q.offscreen,0,'player torso left viewport');
          assert.equal(q.falls,0,'unexpected fall on main path');
        }
      }
    });
    test('Stage '+stage+' from spawn',()=>{
      assert.equal(run.status,'clear');
      assert.equal(run.count.open,1);assert.equal(run.count.clear,1);
      assert.equal(run.count.checkpoint,1);assert.equal(run.falls,0);
      assert(main.every(p=>run.pads.includes(a.pads.indexOf(p))));
      assert(run.crystals>0&&run.kills>0);
    });
    test('Stage '+stage+' checkpoint and retry',()=>{
      assert(run.cp);
      const opts=JSON.parse(JSON.stringify(run.cp));
      const b=create('story',stage,opts);
      assert(b.beacon.lit&&distance(b.p,b.beacon)<4);
      assert.equal(b.p.hp,b.p.max);assert.equal(b.p.ammo,6);
      assert.equal(b.score,opts.score);assert.equal(b.crystals,opts.crystals);
      const retry=trial({stage,opts});
      assert.equal(retry.status,'clear');assert(!retry.count.checkpoint);
      assert.equal(retry.falls,0);
    });
    for(const [i,b] of a.pads.filter(a=>a.side).entries()){
      test('Stage '+stage+' branch '+(i+1)+' two ways',()=>{
        const r=trial({stage,side:i});
        assert(r.visited&&r.returned,'unreached branch or failed to return');
        assert.equal(r.pearls,1,'missed bonus pearl');
        assert(r.pads.includes(a.pads.indexOf(b)));
        assert.equal(r.status,'clear');assert.equal(r.falls,0);
      });
    }
  }
  test('Final arena keeps focus across the last gap',()=>{
    const r=trial({stage:3,style:'gun',camera:true,straight:true,seed:4});
    assert.equal(r.status,'clear');assert.equal(r.offscreen,0);
    assert.equal(r.falls,0,'pulled back over the gap');
  });
  test('Camera axes and joystick length',()=>{
    for(const yaw of [0,Math.PI*.5,Math.PI,-Math.PI*.5,4*Math.PI+.1]){
      const f=axes(0,-1,yaw),r=axes(1,0,yaw),d=axes(1,-1,yaw);
      assert(abs(f.x+sin(yaw))<1e-6&&abs(f.z+cos(yaw))<1e-6);
      assert(abs(r.x-cos(yaw))<1e-6&&abs(r.z+sin(yaw))<1e-6);
      assert(abs(hypot(d.x,d.z)-1)<1e-6&&abs(f.x*r.x+f.z*r.z)<1e-6);
    }
  });
  test('View drag, release and recenter',()=>{
    const g=create(),cam=new PerspectiveCamera(54,2.15,.1,180),follow=new Follow(cam,g.p);
    follow.drag(Math.PI,2);
    for(let n=0;n<90;n++)follow.update(g,dt);
    assert(abs(abs(follow.yaw)-Math.PI)<.005);
    follow.center(g);
    for(let n=0;n<90;n++)follow.update(g,dt);
    const a=atan2(g.p.x-g.nav.x,g.p.z-g.nav.z);
    assert(cos(a-follow.yaw)>.99);
  });
  test('Cardinal movement from neutral',()=>{
    for(const [x,z] of [[1,0],[0,-1],[-1,0],[0,1]]){
      const g=create();
      playFor(g,44,{x,z});
      assert(g.p.x*x+g.p.z*z>1.5);
      assert(abs(g.p.x*z-g.p.z*x)<.05);
    }
  });
  test('No diagonal speed boost',()=>{
    const a=create(),b=create();
    playFor(a,52,{z:-1});
    playFor(b,52,{x:Math.SQRT1_2,z:-Math.SQRT1_2});
    assert(abs(a.p.speed-b.p.speed)<.05);
  });
  test('Only two jump presses until landing',()=>{
    const g=create();
    const ev=playFor(g,150,i=>({jump:[1,26,39].includes(i)}));
    assert.equal(ev.filter(e=>e.type==='jump').length,1);
    assert.equal(ev.filter(e=>e.type==='double').length,1);
    assert(g.p.ground);
  });
  test('Jump requires fresh press',()=>{
    const g=create();
    const ev=playFor(g,140,{jump:true});
    assert.equal(ev.filter(e=>['jump','double'].includes(e.type)).length,1);
  });
  test('Short taps survive between simulation ticks',()=>{
    for(const [button,event] of Object.entries({dash:'dash',jump:'jump',sword:'slash',cannon:'shot'})){
      const g=create();
      press(g,button);
      const ev=playFor(g,40);
      assert.equal(ev.filter(e=>e.type===event).length,1,button);
    }
  });
  test('A jump tapped during a dash fires once',()=>{
    const g=create();
    const ev=playFor(g,60,i=>({dash:i===0,jump:i===4}));
    assert.deepEqual(ev.filter(e=>['dash','jump','double'].includes(e.type)).map(e=>e.type),['dash','jump']);
  });
  test('Dash cannot repeat by holding',()=>{
    const g=create();
    const ev=playFor(g,105,{dash:true});
    assert.equal(ev.filter(e=>e.type==='dash').length,1);
    assert(g.p.z<-2);
  });
  test('Sword combo cycles and resets',()=>{
    const g=create();
    const ev=playFor(g,129,{sword:true});
    assert.deepEqual(ev.filter(e=>e.type==='slash').slice(0,4).map(e=>e.combo),[1,2,3,1]);
    playFor(g,95);
    const again=playFor(g,18,{sword:true});
    assert.equal(again.find(e=>e.type==='slash')?.combo,1);
  });
  test('Cannon heavy shot and recharge',()=>{
    const g=create();
    const ev=playFor(g,110,{cannon:true});
    assert(ev.filter(e=>e.type==='shot')[2]?.heavy);
    assert(g.p.ammo<6);
    playFor(g,370);
    assert(g.p.ammo>=5.99);
  });
  test('Fall takes one heart and resets to ground',()=>{
    const g=create();
    for(let i=0;i<3*Hz;i++){
      const ev=tick(g,{...empty,z:1});
      if(ev.some(e=>e.type==='hurt'&&e.fall)){
        assert.equal(g.p.hp,g.p.max-1);assert(contains(g.pads[0],g.p,.01));
        playFor(g,22);assert(g.p.ground);
        return;
      }
    }
    assert.fail('No fall after leaving starting platform');
  });
  test('Boss challenge from spawn',()=>{
    const r=trial({mode:'boss'});
    assert.equal(r.status,'clear');assert.equal(r.count.clear,1);
    assert(r.bossMoves.length>=3);
  });
  test('Endless round progression',()=>{
    const r=trial({mode:'endless',through:5,limit:165});
    assert(r.wave>=6);
    assert(r.count.boss>0||r.bossMoves.length>0);
  });
  test('Death stops simulation and retry is fresh',()=>{
    const g=create('boss');
    const ev=playFor(g,80*Hz);
    assert.equal(g.status,'dead');assert.equal(ev.filter(e=>e.type==='death').length,1);
    const t=g.time;
    playFor(g,50,{jump:true,sword:true});assert.equal(g.time,t);
    const fresh=create('boss');assert.equal(fresh.p.hp,fresh.p.max);
    assert.equal(fresh.status,'play');assert.equal(fresh.kills,0);
  });
  test('Idle attacks cannot clear boss',()=>{
    for(const style of ['spin','turret'])assert.equal(trial({mode:'boss',style}).status,'dead');
  });
  test('Life relic increases HP, starts filled',()=>{
    const a=create(),b=create('story',2,{perks:['life']});
    assert(b.p.max>a.p.max&&b.p.hp===b.p.max);
  });
  test('Weapon relics buff only their own attack',()=>{
    const damage=(button,perks=[])=>{
      const g=create('story',1,{perks});
      const ev=playFor(g,145,{z:-1,[button]:true});
      return ev.find(e=>e.type==='hit').damage;
    };
    for(const button of ['sword','cannon']){
      const base=damage(button);
      assert.equal(damage(button,['edge']),base+(button==='sword'?1:0));
      assert.equal(damage(button,['fire']),base+(button==='cannon'?1:0));
    }
  });
  test('Wind relic reduces dash cooldown',()=>{
    const a=create(),b=create('story',1,{perks:['wind']});
    for(const g of [a,b])playFor(g,1,{dash:true});
    assert(b.p.dashCD>0&&b.p.dashCD<a.p.dashCD);
  });
  test('Repeatability at fixed input and step',()=>{
    assert.deepEqual(trial({seed:4}),trial({seed:4}));
  });
  console.table(rows.map(([test,result])=>({test,result})));
  console.log(rows.filter(r=>r[1]==='OK').length+'/'+rows.length+' simulation tests passed');
}
function cameras(n=8){
  const rows=[];
  for(const stage of [1,2,3])for(const straight of [true,false])for(const style of ['mixed','gun','sword']){
    const a=Array.from({length:n},(_,i)=>trial({stage,straight,camera:true,style,seed:i+1}));
    const avg=f=>rounded(a.reduce((s,r)=>s+f(r),0)/a.length);
    rows.push({stage,stick:straight?'forward':'steer',style,wins:a.filter(r=>r.status==='clear').length,
      degrees:avg(r=>r.turn),falls:avg(r=>r.falls),offscreen:avg(r=>r.offscreen),
      hp:avg(r=>r.hp),time:avg(r=>r.time)});
  }
  console.log('Trials per row:',n,'Total:',rows.length*n,'Forward = push ahead through the traversal, steer in arena.');
  console.table(rows);
}
function batch(n=12){
  const rows=[];
  for(const [mode,stage] of [['story',1],['story',2],['story',3],['boss',3],['endless',2]]){
    const styles=mode==='story'?['run','gun','sword','mixed','delayed']:['spin','turret','gun','sword','mixed','delayed'];
    for(const style of styles){
      const samples=Array.from({length:n},(_,i)=>trial({mode,stage,seed:11+i,
        limit:mode==='endless'?165:75,through:5,delay:style==='delayed'?1.65:1,
        style:style==='delayed'?'mixed':style}));
      const avg=f=>rounded(samples.reduce((a,r)=>a+f(r),0)/n);
      rows.push({mode:mode==='story'?mode+stage:mode,style,
        wins:samples.filter(r=>r.status==='clear'||r.wave>=6).length,
        deaths:samples.filter(r=>r.status==='dead').length,timeout:samples.filter(r=>r.stopped).length,
        time:avg(r=>r.time),hp:avg(r=>r.hp),kills:avg(r=>r.kills),falls:avg(r=>r.falls),
        parries:avg(r=>r.count.parry||0),wave:avg(r=>r.wave)});
    }
  }
  console.log('Simulations per row:',n,'Total:',rows.length*n,'Endless win means reaching wave 6.');
  console.table(rows);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [command='core',value]=process.argv.slice(2);
  if(command==='trace'){
    const {log,...results}=trial({...JSON.parse(value||'{}'),trace:true});
    console.log(results,'\n t  x  y  z  hp  pad  nav  action  threat  life  distance  events');
    for(const row of log)console.log(row.join(' '));
  }else if(command==='batch')batch(Number(value||12));
  else if(command==='camera')cameras(Number(value||8));
  else if(command==='core')suite();
  else throw Error('Use node checks.mjs [core | batch N | camera N | trace JSON]');
}

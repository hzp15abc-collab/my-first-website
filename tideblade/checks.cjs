'use strict';
const assert = require('node:assert/strict');
global.window=global;
require('./sea.js');
const dt=1/120, round=n=>Number(n.toFixed(2));
const make=(mode='story',stage=1,perks=[],checkpoint=false)=>Sea.create(mode,stage,{perks,checkpoint});
const randFor=seed=>()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
const frame=(g,k={})=>{Sea.step(g,dt,k);return g.events.splice(0)};
const runN=(g,frames,keys={})=>{let es=[];for(let i=0;i<frames;i++)es.push(...frame(g,keys));return es};
const quiet=g=>{g.mobs=[];g.gems=[];g.boss=null;return g;};
function directed({mode='story',stage=1,perks=[],cp=false,style='mixed',seed=1,limit=62,jitter=1,throughWave=8}={}) {
  const dodge=style==='dodge';if(dodge)style='ranged';const g=make(mode,stage,perks,cp),p=g.p,r=randFor(seed);
  const count={}, actions=[],wTimes=[],platforms=[];
  let nextThink=-1,pendingSecond=0,left=false,right=false,cannon=false,sword=false,step=0,jumpTarget,falls=0,jump=false,dash=false,lastJump=-1,minHP=p.hp;
  for(;step<limit/dt&&g.status==='play'&&g.wave<=throughWave;step++) {
    jump=dash=false;
    const x=p.x,t=g.time;
    if(t>=nextThink) {
      nextThink=t+.05+jitter*.1*r();
      const distance=e=>Math.hypot(e.x-x,e.y-p.y);
      const near=g.mobs.slice().sort((a,b)=>distance(a)-distance(b))[0];
      const guards=g.mobs.filter(e=>e.guard);
      const target=mode==='story'?(guards[0]||g.gate):near;
      const dx=target?target.x-x:0;
      const aim=style==='ranged'?320:style==='sword'?75:style==='mixed'?96:0;
      const slack=target===g.gate?18:style==='runner'||style==='rush'?12:aim;
      left=dx< -slack; right=dx>slack;
      if(style==='idle'||style==='turret'||style==='spin')left=right=false;
      sword=['sword','spin','rush'].includes(style)||(style==='mixed'&&near&&distance(near)<153);
      cannon=['ranged','turret'].includes(style)||(style==='mixed'&&near&&distance(near)<590&&!sword);
      if(mode==='story'&&right&&p.ground&&!p.pad.floating) {
        const k=g.floor.indexOf(p.pad),b=g.floor[k+1],lip=p.pad.x+p.pad.w;
        if(b&&x>lip-(step%2?54:62)-jitter*(r()-.5)*52){
          jump=true;
          jumpTarget=b;
          pendingSecond=t+.268+r()*.125*jitter;
        }
      }
      if(jumpTarget&&pendingSecond&&t>pendingSecond){
        if(!p.ground&&x<jumpTarget.x+20)jump=true;
        pendingSecond=0;
      }
      if(near&&style==='mixed'&&near.kind==='boss'&&near.action==='windup'&&near.phase>.8&&near.pattern===1&&!p.dashCD){dash=true;left=near.x<x;right=!left;}
      if(style!=='spin'&&near&&near.kind==='ray'&&distance(near)<250&&t-lastJump>1.05&&p.ground&&(!right||mode!=='story')&&(sword||style==='mixed'))jump=true;
      if(dodge&&near&&near.kind==='boss'&&near.action==='windup'&&near.phase>.84&&t-lastJump>.66){if(near.pattern===1)dash=true;else jump=true;}
      if(dodge&&near&&near.kind==='boss'&&near.action==='attack'&&near.phase>.55&&t-lastJump>.32&&!p.ground&&p.air)jump=true;
      if(dodge&&g.hazards.some(h=>h.age>.64&&h.age<1.1&&Math.abs(p.x-h.x)<78)&&!p.dashCD)dash=true;
      if(jump)lastJump=t;
    }
    const oldY=p.y;
    const ev=frame(g,{right,left,sword,cannon,jump,dash});
    minHP=Math.min(minHP,p.hp);
    if(!Number.isFinite(p.x+p.y+p.vx+p.vy+p.hp+p.ammo)||p.hp<0||p.hp>p.max||p.ammo>6.0001||p.ammo<0)throw Error('physics invariant');
    for(const e of ev){
      count[e.type]=(count[e.type]||0)+1;
      if(e.type==='hurt'&&oldY>535)falls++;
      if(e.type==='wave')wTimes.push([e.n,round(g.time),p.hp]);
      if(e.type==='land')platforms.push([Math.round(p.x),p.y]);
      if(['hurt','checkpoint','kill','boss','jump','double','open','death','clear','parry'].includes(e.type))actions.push([round(g.time),e.type,Math.round(p.x),Math.round(p.y),p.hp]);
    }
  }
  return {status:g.status,time:round(g.time),wave:g.wave,hp:p.hp,minHP,kills:g.kills,x:Math.round(p.x),gems:g.crystals,mobs:g.mobs.map(e=>[e.kind,e.hp,Math.round(e.x)]),count,falls,wTimes,platforms,actions};
}
function jumpWindows() {
  let rows=[];
  for(let stage=1;stage<=3;stage++){
    const g0=make('story',stage);
    for(let i=0;i<g0.floor.length-1;i++){
      const a=g0.floor[i],b=g0.floor[i+1],edge=a.x+a.w;
      const windows=[];
      for(const second of [-1,38]){
        const passed=[];
        for(let before=-45;before<=185;before+=5){
          const g=quiet(make('story',stage)),p=g.p;
          p.x=edge-245;p.y=a.y;p.pad=g.floor[i];p.vx=326;
          let started=-1,ok=false;
          for(let f=0;f<220;f++){
            const jump=started<0&&p.x>=edge-before;
            if(jump)started=f;
            frame(g,{right:true,jump:jump||(second>=0&&started>=0&&f-started===second)});
            if(p.ground&&p.pad===g.floor[i+1]){ok=true;break}
            if(p.hp<6||p.x>edge+440)break;
          }
          if(ok)passed.push(before);
        }
        windows.push(passed.length?[passed[0],passed[passed.length-1]]:['none']);
      }
      rows.push({stage,i,gap:b.x-edge,rise:a.y-b.y,single:windows[0].join('..'),double:windows[1].join('..')});
    }
  }
  console.log('Jump windows / px before lip, running at full speed. Second press at 317 ms.');console.table(rows);
}
function summary(n){
  const rows=[];
  for(const [mode,stage] of [['story',1],['story',2],['story',3],['boss',3],['endless',2]]){
    for(const style of ['runner','rush','sword','ranged','mixed','dodge','spin','turret']){
      if(mode!=='story'&&style==='rush'||mode==='story'&&['spin','turret'].includes(style)||stage!==3&&style==='dodge')continue;
      const results=Array.from({length:n},(_,i)=>directed({mode,stage,style,seed:i+7,limit:mode==='endless'?118:52}));
      const avg=f=>round(results.reduce((a,b)=>a+f(b),0)/n);
      rows.push({mode:mode+stage,style,clear:results.filter(q=>q.status==='clear').length,dead:results.filter(q=>q.status==='dead').length,sec:avg(q=>q.time),hp:avg(q=>q.hp),minHP:avg(q=>q.minHP),kills:avg(q=>q.kills),falls:avg(q=>q.falls),parries:avg(q=>q.count.parry||0),wave:avg(q=>q.wave)});
    }
  }
  console.log('Trials per row:',n);console.table(rows);
}
function core(){
  const tests=[];
  const test=(name,fn)=>{try{fn();tests.push([name,'ok']);}catch(e){tests.push([name,'FAIL: '+e.message.slice(0,100)]);process.exitCode=1}};
  for(let stage=1;stage<=3;stage++){
    test('checkpoint stage '+stage,()=>{
      let g=make('story',stage);
      g.p.hp=2;g.p.x=g.beacon.x;g.p.y=g.beacon.y;
      const ev=runN(g,4);
      assert(g.beacon.lit&&g.p.hp===g.p.max&&ev.filter(e=>e.type==='checkpoint').length===1);
      g=make('story',stage,[],true);
      assert(g.beacon.lit&&g.p.x>g.beacon.x&&g.mobs.every(e=>e.x>=g.beacon.x));
      assert.equal(directed({cp:true,stage}).status,'clear');
    });
    test('mixed stage '+stage+' no perks',()=>assert.equal(directed({stage}).status,'clear'));
  }
  test('rescue recovers at most recent safe ground',()=>{
    const g=quiet(make());runN(g,365,{right:true});assert.equal(g.p.hp,5);assert(g.p.ground&&g.p.x<980);
  });
  test('hold sword combo + reset',()=>{
    const g=make();const ev=runN(g,210,{sword:true});assert.deepEqual(ev.filter(e=>e.type==='slash').map(e=>e.combo),[1,2,3,1,2,3]);
    runN(g,140);assert.equal(frame(g,{sword:true})[0].combo,1);
  });
  test('dash cancels sword, ignoring repeat',()=>{
    const g=make();runN(g,15,{sword:true});const ev=runN(g,60,{dash:true});assert.equal(ev.filter(e=>e.type==='dash').length,1);assert(g.p.x>352&&g.p.x<400);
  });
  test('late jump after walking off, air jump, no third jump',()=>{
    const g=quiet(make());g.p.x=975;g.p.vx=326;
    runN(g,11,{right:true});assert(!g.p.ground);assert(frame(g,{jump:true}).some(e=>e.type==='jump'));
    runN(g,18);assert(frame(g,{jump:true}).some(e=>e.type==='double'));runN(g,5);assert(!frame(g,{jump:true}).some(e=>e.type==='double'));
  });
  test('real landing buffer',()=>{
    const g=quiet(make());const p=g.p;p.y-=22;p.vy=300;p.ground=false;p.coyote=0;p.air=0;
    assert(runN(g,14,{jump:true}).some(e=>e.type==='jump'));
  });
  test('boss clear',()=>assert.equal(directed({mode:'boss'}).status,'clear'));
  test('endless wave 6+',()=>assert(directed({mode:'endless',limit:90}).wave>=6));
  test('boss death terminal state',()=>{const g=make('boss');runN(g,5200);assert.equal(g.status,'dead');assert.equal(g.p.hp,0);const t=g.time;runN(g,120,{jump:true});assert.equal(g.time,t)});
  test('max life and checkpoint ammo',()=>{const g=make('story',1,['life'],true);assert.equal(g.p.max,8);assert.equal(g.p.ammo,6)});
  test('no duplicate wave spawn on same pixel',()=>{const g=make('endless');g.p.x=1020;g.mobs=[];runN(g,254);assert.equal(new Set(g.mobs.map(e=>e.bx)).size,g.mobs.length)});
  test('death cannot collect healing item',()=>{const g=make();g.p.hp=1;g.gems=[{x:g.p.x,y:g.p.y-34,kind:'heal'}];g.balls.push({x:g.p.x,y:g.p.y-34,r:9,vx:0,vy:0,life:1});frame(g);assert.equal(g.status,'dead');assert.equal(g.p.hp,0)});
  test('idle enemy must eventually approach in endless',()=>{const g=make('endless');g.p.x=1150;g.mobs=g.mobs.filter(e=>e.kind==='crab');runN(g,1800);assert(g.p.hp<g.p.max)});
  test('ground wave cannot be parried, jump and dash can evade',()=>{
    for(const style of ['sword','jump','dash']){
      const g=make('boss');g.balls.push({x:g.p.x+138,y:g.p.y-15,vx:-371,vy:0,r:19,life:2,surge:true});
      runN(g,26);const ev=runN(g,50,{[style]:true});
      assert(!ev.some(e=>e.type==='parry'));assert.equal(g.p.hp,style==='sword'?5:6);
    }
  });
  test('one reflection per slash',()=>{
    const g=make('boss');
    for(let i=0;i<7;i++)g.balls.push({x:g.p.x+60,y:g.p.y-34,vx:-300,vy:0,r:14,life:2});
    const ev=frame(g,{sword:true});assert.equal(ev.filter(e=>e.type==='parry').length,1);assert.equal(g.balls.length,1);
  });
  test('no standing cheese at 22 positions',()=>{
    for(let x=22;x<1179;x+=55){
      const g=make('boss');g.p.x=x;runN(g,5000,{sword:true});assert.equal(g.status,'dead');
    }
  });
  test('dash and jump simultaneously',()=>{
    const g=quiet(make());const ev=runN(g,32,{jump:true,dash:true});
    assert.deepEqual(ev.map(e=>e.type).filter(t=>t!=='open'),['dash','jump']);assert(g.p.y<340);
  });
  test('late waves always have distinct, distant slots',()=>{
    for(let x=22;x<1179;x+=7){
      const g=make('endless');g.wave=17;g.inter=2.1;g.mobs=[];g.p.x=x;frame(g);
      assert.equal(g.mobs.length,7);assert.equal(new Set(g.mobs.map(e=>e.x)).size,7);assert(g.mobs.every(e=>Math.abs(e.x-x)>=190));
    }
  });
  test('all 20 upper platforms reachable',()=>{
    let n=0;
    for(let stage=1;stage<=3;stage++){
      for(const a of make('story',stage).upper){
        const g=quiet(make('story',stage)),p=g.p;p.x=a.x+a.w*.5;
        p.pad=g.floor.find(b=>p.x>=b.x&&p.x<=b.x+b.w);p.y=p.pad.y;
        for(let f=0;f<190;f++)frame(g,{jump:f===0||f===38});
        assert(p.ground&&p.pad.floating&&p.pad.x===a.x);n++;
      }
    }
    assert.equal(n,20);
  });
  test('loop reaches late waves without stalling',()=>assert(directed({mode:'endless',throughWave:14,limit:180}).wave>=15));
  test('point blank shot registers in either direction',()=>{
    for(const d of [-18,-6,0,6,18]){
      const g=make(),e=g.mobs[0];e.x=g.p.x+d;e.pad=g.floor[0];const ev=runN(g,3,{cannon:true});assert(ev.some(e=>e.type==='hit'));
    }
  });
  test('high platforms keep hero in frame',()=>{
    const g=quiet(make('story',3)),p=g.p;
    p.pad=g.upper[3];p.y=p.pad.y;p.x=p.pad.x+50;
    for(let f=0;f<190;f++){frame(g,{jump:f===0||f===33});assert(p.y>=99)}
    assert(p.ground&&p.pad===g.upper[3]);
  });
  console.table(tests.map(([test,result])=>({test,result})));
}
const [cmd,n]=process.argv.slice(2);
if(cmd==='trace')console.log(JSON.stringify(directed(JSON.parse(n)),null,2));
else if(cmd==='batch')summary(Number(n||12));
else if(cmd==='jump')jumpWindows();
else if(cmd==='core')core();
else if(require.main===module){core();jumpWindows();summary(10);}
module.exports={directed,core,jumpWindows,summary,make,frame,runN};

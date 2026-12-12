// Pure game tests. No renderer, wall clock, random external input or UI hooks.
import assert from 'node:assert/strict';
import {Game} from '../src/sim.js';

const dt=1/60;
const advance=(g,n,dir={x:0,z:0})=>{for(let i=0;i<n;i++)g.step(dt,dir)};
const tally={};
function inspect(g) {
  let holders=0;
  for(const p of g.players) {
    if(p.hasBall){
      holders++;assert.equal(p.idx,g.owner);
      assert(Math.hypot(p.x-g.ball.x,p.z-g.ball.z)<.7,'held ball too far away');
    }
    assert(p.x>=-7.5&&p.x<=7.5&&p.z>=-14&&p.z<=(g.full?14:0));
    assert(Number.isFinite(p.vx+p.vz+p.jump+p.phase+p.yaw));
    assert(p.stamina>=0&&p.stamina<=1);
  }
  assert(g.ball.y>=.119&&Number.isFinite(g.ball.x+g.ball.y+g.ball.z));
  assert.equal(holders,Number(g.owner>=0));
  assert(g.players[g.control].team===0);
  if(g.owner>=0){
    assert(!g.flight);
    assert.equal(g.players[g.owner].team,g.offense);
    if(!g.offense)assert.equal(g.owner,g.control);
  }
  if(g.charge>=0)assert(g.owner===g.control&&g.players[g.owner].action==='gather');
  assert(g.shotClock>=0&&g.clock>=0);
}
function play(mode,seed=9,difficulty=1){
  const g=new Game({mode,seed,auto:true,difficulty});
  const ledger=[...g.score],periods=new Set([g.period]);
  let pending=false;
  while(!g.done&&g.time<780){
    const {x,y,z}=g.ball,dead=g.dead;
    g.step(dt);
    if(!dead)assert(Math.hypot(x-g.ball.x,y-g.ball.y,z-g.ball.z)<.55,'ball teleported');
    inspect(g);
    periods.add(g.period);
    for(const e of g.events.splice(0)){
      tally[e.type]=(tally[e.type]||0)+1;
      if(e.type==='shoot'){assert(!pending);pending=true}
      if(e.type==='miss'||e.type==='score'){assert(pending);pending=false}
      if(e.type==='score')ledger[e.team]+=e.pts;
    }
  }
  assert(g.done,mode+' failed to end for seed '+seed);
  assert.deepEqual(ledger,g.score);
  if(mode==='1v1'||mode==='3v3')assert(Math.max(...g.score)>=11);
  if(mode==='5v5'){assert(periods.size>=4);assert(g.liveTime>=479.95)}
  if(mode==='three'){assert.equal(g.stats[0].fga,25);assert.equal(g.left,0);assert(g.score[0]<=30)}
  assert(!pending);
  for(let team=0;team<2;team++){
    const pts=g.stats.slice(g.n*team,g.n*(team+1)).reduce((t,r)=>t+r.pts,0);
    assert.equal(pts+(mode==='clutch'?[68,70][team]:0),g.score[team]);
  }
  if(!g.solo)assert.equal(g.winner,g.score[0]>g.score[1]?0:1);
  return [g.score,g.stats,g.time];
}
for(const m of ['1v1','3v3','5v5','clutch','three']){
  const base=play(m,913,1);
  assert.deepEqual(play(m,913,1),base);
  for(const level of [0,1,2])play(m,level+220,level);
  console.log(m,'5 complete matches • baseline',base[0].join(' – '),Math.round(base[2])+' s');
}
for(const event of ['net','rim','board','block','pass','screen','rebound','steal','dunk','cross']){
  assert(tally[event]>0,'Missing '+event);
}
assert.equal(tally.score,tally.net);
assert.equal(tally.shoot,tally.miss+tally.score);

// A stale touch release following a turnover must not launch a shot or jump.
for(let seed=0;seed<100;seed++){
  const g=new Game({mode:'3v3',seed});g.shotClock=.25;
  assert(g.action('shootStart'));advance(g,63);
  assert.equal(g.offense,1);assert.equal(g.charge,-1);
  assert(!g.action('shootEnd'));advance(g,1);inspect(g);
  assert(!g.events.some(e=>e.type==='shoot'||e.type==='block'));
}
// Clock can expire after the release. The throw still counts once.
{
  const g=new Game({mode:'clutch',seed:9});g.clock=.45;
  assert(g.action('shootStart'));assert(g.action('shootEnd'));
  advance(g,28);assert(g.flight?.kind==='shot'&&!g.done&&g.clock===0);
  advance(g,90);assert.equal(g.events.filter(e=>['score','miss'].includes(e.type)).length,1);
}
// Clearing an opponent possession is compulsory in half-court play.
{
  const g=new Game({mode:'3v3'});const q=g.players[3];q.x=0;q.z=-10.9;
  g._take(q,'steal');assert(g.needClear);
  assert(!g._shoot(q,.75));advance(g,180);assert(!g.needClear);
}
{
  const g=new Game({mode:'3v3',home:[0,4,2],seed:13});
  assert.equal(g.passTarget({x:-1,z:0}),1);
  assert.equal(g.passTarget({x:1,z:0}),2);
  assert(g.action('pass',{x:1,z:0}));advance(g,50);
  assert.equal(g.owner,2);assert.equal(g.control,2);
  assert(g.action('screen'));advance(g,145);
  assert(g.events.some(e=>e.type==='screen'));
}
{
  const g=new Game({mode:'training'});
  assert(g.action('shootStart'));advance(g,36);assert(Math.abs(g.charge-.75)<.00001);
  assert(g.action('cancel'));assert(!g.action('shootEnd'));advance(g,70);
  assert.equal(g.stats[0].fga,0);assert.equal(g.charge,-1);
  assert(g.action('drive',{x:0,z:-1}));advance(g,73,{x:0,z:-1});
  assert(g.action('shootStart'));assert(g.action('shootEnd'));advance(g,28);
  assert(['dunk','layup'].includes(g.lastShot.style));
  advance(g,172);assert(!g.done&&g.owner===0);
}
// Tied regulation must enter overtime and next basket wins.
{
  const g=new Game({mode:'clutch',seed:173,auto:true});g.clock=.01;g.score=[70,70];
  g.step(dt);assert(g.ot&&!g.done);assert.equal(g.period,5);
  advance(g,60*140);assert(g.done);assert(Math.max(...g.score)<=73);
}
// Beginners who tap from behind half court pass ahead. Manual shot timing
// overrides this assistance, including a heave at the end of a period.
{
  const g=new Game({mode:'5v5',difficulty:0});
  g._reset(0,false);assert(g.action('shootStart'));assert(g.action('shootEnd'));
  assert.equal(g.players[g.control].action,'pass');
  g._reset(0,false);assert(g.action('shootStart'));advance(g,35);assert(g.action('shootEnd'));
  assert.equal(g.players[g.control].action,'shoot');
}
{
  const g=new Game({mode:'3v3',seed:401});
  // A full burst of independently rotating input and repeated presses.
  let key=973;
  const random=()=>((key=(Math.imul(1664525,key)+1013904223)>>>0)/4294967296);
  const actions=['shootStart','shootEnd','pass','screen','drive','steal','switch','block','fake','cancel'];
  let input={};
  for(let i=0;i<4200&&!g.done;i++){
    if(i%17===0)input={x:random()*2-1,z:random()*2-1};
    if(i%4===0)g.action(actions[Math.floor(random()*actions.length)],input);
    g.step(dt,input);inspect(g);
  }
}
// Paired seeds, same player, distance and release. Verify timing and
// defensive pressure affect conversion in the expected directions.
const rates=[0,0,0];
for(let seed=0;seed<500;seed++)for(let caseId=0;caseId<3;caseId++){
  const g=new Game({mode:'1v1',seed:seed*657+95});
  const p=g.players[0],q=g.players[1];
  q.z=caseId===2?p.z-.87:p.z-4.2;
  g._shoot(p,caseId===1?.25:.75);
  g._release(p,p.anim);
  rates[caseId]+=+g.flight.make;
}
assert(rates[0]>rates[1]+140&&rates[0]>rates[2]+75);
console.log('500 paired shots (clean, early, contested)',rates);
console.log('Possession, clocks, ball travel, shot ledger, screen, clear, overtime, training, input stress and seed replay OK');

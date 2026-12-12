// Node-only deterministic physics checks. These are not measurements of a phone's GPU.
import assert from 'node:assert/strict';
import {createRace} from '../src/race.js';
import {makeTrack} from '../src/track.js';

const hz=120, dt=1/hz;
const seeds=process.argv.includes('--quick')?8:400;
const clamp=x=>Math.min(1,Math.max(-1,x));
function simulate(track,opts={},controller=null,fps=hz) {
  const r=createRace(track,opts), c=r.player, events={}, samples=[];
  let overlap=0;
  while (!r.done && r.time<185) {
    const cmd=controller?.(c,r,track);
    r.step(1/fps,cmd);
    for (const event of r.events) if (event.car===c.id) {
      events[event.type]=(events[event.type]||0)+1;
      if (event.type==='boost') samples.push(event);
    }
    if (c.x>track.half-.89999 || c.x < -track.half+.89999 || c.s<c.prevS || c.food>2 ||
      !(c.speed>=0) || !(c.charge>=0) || c.charge>1) throw new Error('Out of bounds at '+r.time);
    if (opts.autoplay) for (const other of r.cars) if (other!==c && !other.finish &&
      Math.abs(c.s-other.s)<1.55 && Math.abs(c.x-other.x)<1.15) overlap++;
  }
  assert.ok(r.done && r.time<185);
  assert.equal(c.laps.length,3);
  assert.equal(events.lap,2);
  assert.equal(events.finish,1);
  assert.equal(r.order[c.rank-1],c);
  assert.equal(r.results[c.rank-1],c);
  // More than one car can cross in the final physics frame.
  assert.ok(r.results.length>=c.rank);
  for (let i=0;i<r.results.length;i++) {
    assert.equal(r.results[i],r.order[i]);
    if (i>0) assert.ok(r.results[i].finish>=r.results[i-1].finish);
  }
  assert.ok(Math.abs(c.laps.reduce((a,b)=>a+b,0)-c.finish)<1e-6);
  assert.ok(!events.food || events.food<=6);
  assert.equal(r.order[0].rank,1);
  const snapshot=[r.time,c.s,c.x,c.finish,c.rank];
  r.step(dt,{steer:1,drift:true,boost:true});
  assert.deepEqual(snapshot,[r.time,c.s,c.x,c.finish,c.rank]);
  assert.equal(r.events.length,0);
  return {race:r,events,samples,overlap};
}

function strategy(mode) {
  return (c,r,t)=>{
    const s=c.s%t.length;
    const g=t.gates.find(g=>s>=g.s-34 && s<g.s+1);
    const outside=mode==='outside' || (mode==='mixed' && c.lap!==2);
    const target=g ? g.side*(outside?4.3:-3.3) : 0;
    return {
      steer:clamp((target-c.x-.12*c.vx)*.65),
      drift:c.drift ? c.charge<.8 && c.driftTime<1.9 : Math.abs(c.turn)>.29,
      boost:c.food===2 || (c.food===1 && t.length*3-c.s<60)
    };
  };
}

function inputTests(track) {
  const r=createRace(track,{solo:true, player:3}), c=r.player;
  assert.equal(r.cars.length,1);assert.equal(c.id,3);
  for (let i=0;i<100*hz/60;i++) r.step(dt);
  const x=c.x;
  r.step(dt,{steer:1});
  assert.ok(c.vx>0 && c.x>x,'first steering frame');
  for(let i=1;i<6*hz/60;i++) r.step(dt,{steer:1});
  for(let i=0;i<22*hz/60;i++) r.step(dt,{});
  assert.ok(c.x-x>.35 && c.x-x<1.45 && Math.abs(c.steer)<.01,'tap distance or recenter');
  for (const stock of [1,2]) {
    c.food=stock;c.boost=.25;
    r.step(dt,{boost:true});
    assert.equal(c.food,0);
    assert.ok(Math.abs(c.boost-(.25-dt+(stock===1?.7:1.65)))<1e-6,'extend clock only');
    assert.equal(r.events.filter(e=>e.type==='boost').length,1);
    r.step(dt,{boost:true});
    assert.equal(r.events.filter(e=>e.type==='boost').length,0,'one action per button edge');
    r.step(dt,{});
  }
  const wall=simulate(track,{solo:true},()=>({steer:1}));
  assert.ok(wall.events.wall>0 && wall.events.wall<8,'wall effect repeated while held');
  const idle=simulate(track,{seed:597});
  assert.ok(idle.race.player.rank>1);
  const skilled=simulate(track,{seed:597},strategy('outside'));
  assert.ok(skilled.race.player.finish < idle.race.player.finish-2);
  assert.ok(skilled.events.mini>0 && skilled.events.food>0 && skilled.samples.length>0);
  const repeat=simulate(track,{seed:597},strategy('outside'));
  assert.deepEqual(skilled.race.player.laps,repeat.race.player.laps);
  const alt=simulate(track,{seed:597,assist:false},strategy('outside'),120);
  assert.ok(alt.race.player.finish<120 && alt.race.player.finish>90);
  const routes=['inside','outside','mixed'].map(name=>simulate(track,{solo:true},strategy(name)));
  assert.equal(routes[0].events.food||0,0);
  assert.equal(routes[1].events.food,6);
  assert.equal(routes[2].events.food,4);
  const times=routes.map(m=>m.race.player.finish/3);
  const spread=Math.max(...times)/Math.min(...times)-1;
  assert.ok(spread<=.03,'route times too imbalanced');
  console.log(track.name, 'idle / guided (s)',idle.race.player.finish.toFixed(2),skilled.race.player.finish.toFixed(2),
    'three route lap means',times.map(t=>t.toFixed(2)),'spread',(spread*100).toFixed(2)+'%');
}

for(let id=0;id<3;id++) {
  const track=makeTrack(id);
  inputTests(track);
  const wins=[0,0,0,0], slotWins=[0,0,0,0];
  let total=0,fast=Infinity,slow=0,overlap=0;
  for (let run=0;run<seeds;run++) {
    const seed=Math.imul(1+run+id*400,0x9e3779b1);
    const grid=run%4;
    const {race,overlap:frames}=simulate(track,{player:0,grid,seed,autoplay:true,skill:.5});
    const winner=race.order[0].id;
    wins[winner]++;
    slotWins[(winner+grid)%4]++;
    const seconds=race.player.finish;
    fast=Math.min(fast,seconds);slow=Math.max(slow,seconds);
    total+=seconds;overlap+=frames;
  }
  const winRates=wins.map(n=>n*100/seeds);
  console.log(track.name,seeds,'races. Wins by kart',wins,'by grid',slotWins,
    'time (fast/mean/slow)',fast.toFixed(1),(total/seeds).toFixed(1),slow.toFixed(1),
    'deep contact frames per 100k player ticks',(overlap*100000/(total*hz)).toFixed(2));
  assert.ok(fast>=90 && slow<=120);
  if (seeds===400) assert.ok(winRates.every(x=>x>=20 && x<=30),'equal-skill win rates');
}

// Replay noisy mobile inputs, including changes of direction during a boost,
// with and without steering assistance. Test all vehicles in all grid slots.
if (process.argv.includes('--stress')) {
  let state=42;
  const random=()=>{
    state=(Math.imul(1664525,state)+1013904223)>>>0;
    return state/4294967296;
  };
  let ticks=0, edge=0, deep=0, divider=0, shortest=Infinity, longest=0;
  for (let id=0;id<3;id++) {
    const track=makeTrack(id);
    for (let j=0;j<55;j++) {
      const race=createRace(track,{grid:j%4,player:j%4,assist:!!(j%2),seed:Math.floor(random()*1e8)});
      let control={},next=0;
      while (!race.done && race.time<200) {
        if (next<=race.time) {
          control={steer:random()<.25 ? 0 : Math.sign(random()-.5),drift:random()<.5,boost:random()<.28};
          next+=.07+random()*.47;
        }
        race.step(dt,control);
        for (const c of race.cars) {
          if (c.finish) continue;
          ticks++;
          assert.ok(Math.abs(c.x)<=track.half-.8999);
          for (const gate of track.gates) {
            const offset=c.s%track.length-gate.s;
            if (Math.abs(offset)<10 && Math.abs(c.x)<1.48) divider++;
          }
          for (const other of race.cars) {
            if (other.finish || other.id<=c.id) continue;
            const dx=Math.abs(c.x-other.x), ds=Math.abs(c.s-other.s);
            if (dx<1.52 && ds<2.32) edge++;
            if (dx<1.2 && ds<1.7) deep++;
          }
        }
      }
      assert.ok(race.done);
      shortest=Math.min(shortest,race.time);
      longest=Math.max(longest,race.time);
    }
  }
  console.log('165 random-input runs', {ticks,edge,deep,divider,shortest,longest});
  assert.ok(shortest>=90 && longest<=120 && deep===0 && divider===0);
}

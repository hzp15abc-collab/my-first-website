// Deterministic engine-only regression. No browser, WebGL, stage or audio coverage.
// Usage: node tests/regression.cjs [path/to/legacy-reference.cjs] [path/to/core.js]
// Supplied code is executed locally. Use only a trusted copy of the original combat script.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const ids = ['nansha','liangguan','linghun','jiba','chaoluoming','kun','baolong','maoshen'];
const difficulties = ['easy','normal','hard','expert'];
const expectedHits = [10,8,9,8,10,9,8,10];
const moves = [
  ['瓜子连射'], ['酒神旋风'], ['灵魂波'], ['劲酒喷射'], ['麦霸高歌'],
  ['运球突破','后撤步三分','坤式舞步','RAP连击'],
  ['驴仔突袭','牛欢喜投','粗口连发','驴蹄飞踢'],
  ['猫爪连击','猫咪飞扑','猫旋风','便利店必杀']
];
const supers = ['天降瓜子雨','两罐干杯','万魂归一','劲酒爆发','螺王大合唱','坤之领域','驴王降临','九命·猫之舞'];
const step = 1 / 60;
function load(file) {
  const w = {};
  const source = fs.readFileSync(file,'utf8').replace(/^global.window=globalThis;\s*/, '');
  new Function('window','globalThis','module',source)(w,w,undefined);
  assert(w.KofEngine && w.KofCharacters && w.KofSettings, 'Missing engine exports in ' + file);
  return w;
}
function clock(frameHz, seconds, tick) {
  let bank = 0, index = 0;
  for (let i = 0; i < seconds * frameHz; i++) {
    bank += 1 / frameHz;
    while (bank + 1e-10 >= step) {
      tick(index++);
      bank -= step;
    }
  }
  assert.equal(index,seconds*60);
}
function game(w, a, b, difficulty = 'easy', seed = 1) {
  const events = [];
  const engine = new w.KofEngine(w.KofCharacters.roster, {
    difficulty, random: () => ((seed = (Math.imul(1664525,seed) + 1013904223) >>> 0) / 4294967296),
    onEvent: e => events.push([engine.elapsed,e])
  });
  engine.start(a,b);
  return {engine, events, eventsOf:type=>events.filter(x=>x[1].type===type).map(x=>x[1])};
}
function sandbox(w, a, b, gap = 100, guard = false) {
  const match = game(w,a,b);
  const k = match.engine;
  for (let i=0;i<160 && k.phase==='intro';i++) k.update(step,{});
  assert.equal(k.phase,'fight');
  k._decideCPU=()=>({guard});
  const [p,c] = k.fighters;
  p.x=400; c.x=p.x+gap;
  p.power=100;
  return {...match,p,c};
}
function snapshot(k) {
  return [k.phase, k.timeLeft, k.hitstop, k.round, k.winner, k.roundWins.slice(), k.projectiles.length,
    ...k.fighters.map(f=>[f.state,f.facing,f.hp,f.power,f.x,f.y,f.vx,f.vy,f.hitsLanded,f.combo,f.attack?.name])];
}
function compareMotions(w) {
  const mirror = [0,3,2,1,6,5,4,9,8,7];
  function resolve(sequence, face, times, at, attack='punch') {
    const reader = new w.KofMotionInput();
    for (let i=0;i<sequence.length;i++) {
      const d = face===1 ? +sequence[i] : mirror[sequence[i]];
      reader.update({down:d<=3,up:d>=7,left:d%3===1,right:d%3===0},face,times[i]);
    }
    const result = reader.recognize(attack,at);
    assert.equal(reader.recognize(attack,at),null,'single-use recognition');
    return result;
  }
  for(const face of [1,-1]) {
    for(const [seq,action] of [['236','special'],['214','specialBack'],['623','uppercut'],['236236','super']]) {
      for(const attack of ['punch','kick']) {
        const command = resolve(seq,face,Array.from(seq,(_,i)=>i*70),seq.length*70,attack);
        assert.equal(command?.action,action);
        assert.equal(command.facing,face);
        for (const id of ids) {
          const {engine:k,p,c}=sandbox(w,id,'linghun',face*100);
          k.update(step,{command});
          assert.equal(p.facing,face);
          assert.equal(p.attack?.name,k.getMoveList(id).commands.find(x=>x.action===action).name, id+' '+seq);
          assert.equal(c.facing,-face);
        }
      }
    }
    assert.equal(resolve('236',face,[0,340,630],750)?.action,'special');
    assert.equal(resolve('236',face,[0,340,630],751),null);
    assert.equal(resolve('236',face,[0,50,100],340)?.action,'special');
    assert.equal(resolve('236',face,[0,50,100],341),null);
    assert.equal(resolve('236236',face,[0,230,460,690,920,1150],1300)?.action,'super');
    assert.notEqual(resolve('236236',face,[0,230,460,690,920,1150],1301)?.action,'super');
  }
  const reader=new w.KofMotionInput();
  reader.push(2,1,0).push(3,1,50).push(4,-1,100);
  assert.equal(reader.recognize('punch',120),null,'invalid cross-up history');
}
function verifyDefense(w) {
  for (const id of ids) {
    const {engine:k,eventsOf,c}=sandbox(w,id,'jiba',100,true);
    c.hp=1;
    clock(60,6,i=>k.update(step,{super:i===0}));
    assert(eventsOf('block').length>0);
    assert.equal(eventsOf('hit').length,0);
    assert.equal(eventsOf('ko').length,0);
    assert.equal(c.hp,1);
    const open=sandbox(w,id,'jiba');
    open.c.hp=1;
    clock(60,4,i=>open.engine.update(step,{super:i===0}));
    assert.equal(open.eventsOf('ko')[0]?.winner,0);
    assert.equal(open.eventsOf('superfinisher').length,1);
  }
  const dry=sandbox(w,'jiba','nansha');
  dry.p.power=0;
  dry.engine.update(step,{super:true});
  assert.equal(dry.eventsOf('super').length,0);
  clock(60,4,()=>dry.engine.update(step,{charge:true}));
  assert.equal(dry.p.power,100);
  const match=sandbox(w,'jiba','linghun');
  const k=match.engine;
  for (const winner of [-1,1,0,0]) {
    k.timeLeft = 0.01;
    if(winner!==-1) k.fighters[1-winner].hp=99;
    k.fighters[0].power=95;
    k.update(step,{});
    assert.equal(k.phase,'ko');
    assert.equal(k.roundWinner,winner);
    for (let t=0;t<350 && k.phase!=='fight' && k.phase!=='result';t++) k.update(step,{});
    if (k.phase==='fight') assert.equal(k.fighters[0].power,65);
  }
  assert.equal(k.phase,'result');
  assert.deepEqual(k.roundWins,[2,1]);
  assert.equal(match.eventsOf('result').length,1);
  assert.equal(k.winner,0);
}
function replay(w, title) {
  const digest=crypto.createHash('sha256');
  const log=x=>digest.update(JSON.stringify(x));
  assert.deepEqual(w.KofCharacters.roster.map(c=>c.id),ids);
  assert.equal(w.KofSettings.roundTime,60);
  assert.equal(w.KofSettings.roundsToWin,2);
  log(w.KofSettings);log(w.KofCharacters);
  if(w.KofMotionInput) compareMotions(w);
  verifyDefense(w);
  for(const [index,id] of ids.entries()) {
    for (const [j,move] of moves[index].entries()) {
      const {engine:k,events,eventsOf}=sandbox(w,id,'linghun');
      if (moves[index].length>1) assert(k.chooseSkill(id,j));
      assert.equal(k.getMoveList(id).specialName,move);
      clock(60,3,i=>k.update(step,{special:i===0}));
      assert.equal(eventsOf('special')[0]?.moveName,move);
      assert(eventsOf('hit').some(hit=>hit.moveName===move && hit.damage>0),move);
      log([events,snapshot(k)]);
    }
    for (const enemy of ids) for(const gap of [80,100,120,160,180]) {
      let standard;
      for (const hz of [60,30,120]) {
        const {engine:k,events,eventsOf}=sandbox(w,id,enemy,gap);
        clock(hz,6,i=>k.update(step,{super:i===0}));
        assert.equal(eventsOf('super')[0]?.moveName,supers[index]);
        assert.equal(eventsOf('superhit').length,expectedHits[index],id+' vs '+enemy);
        assert.equal(eventsOf('superfinisher').length,1);
        assert.equal(eventsOf('superhit').at(-1).finisher,true);
        const record=JSON.stringify([events,snapshot(k)]);
        if (hz===60) {standard=record; log(record);}
        else assert.equal(record,standard,'rate-dependent outcome');
      }
    }
  }
  let count=0;
  for(const a of ids) for(const b of ids) for(const difficulty of difficulties) {
    const {engine:k,events,eventsOf}=game(w,a,b,difficulty,++count);
    assert.equal(k.difficulty,difficulty);
    assert.deepEqual(k.fighters.map(f=>f.id),[a,b]);
    for(let n=0; n<18000 && k.phase!=='result'; n++) {
      const p=k.fighters[0], forward=p.facing>0?'right':'left', r=n%540;
      const control = r<120?{charge:true}:r<185?{[forward]:true,jump:r===120}:r<280?{kick:true}:
        r<290?{special:r===280}:r<350?{guard:true}:r<450?{[forward]:true,punch:true}:
        r<470?{super:r===450}:r<490?{dodge:r===470}:{special:r===500};
      k.update(step,control);
      if(n%60===0) {
        log(snapshot(k));
        for (const f of k.fighters) assert(f.hp>=0 && f.hp<=100 && f.power>=0 && f.power<=100 && Number.isFinite(f.x+f.y));
      }
    }
    assert.equal(k.phase,'result',[a,b,difficulty].join('/'));
    assert.equal(eventsOf('result').length,1);
    assert.equal(k.roundWins[k.winner],2);
    log(events); log(snapshot(k));
  }
  const hash=digest.digest('hex');
  console.log(title, {matches:count, specials:17, supers:8, fixedStepTrials:960,
    motion:w.KofMotionInput?'checked':'absent in reference', hash});
  return hash;
}
const baseline = process.argv[2] ? replay(load(process.argv[2]),'reference') : '480948ef9e2af24d16e8256b5d4b5729c7e21acb81645c2430f0372c2c2af2eb';
const candidate = load(process.argv[3] || path.join(root,'src/core.js'));
assert(candidate.KofMotionInput,'Motion input not loaded');
assert.equal(replay(candidate,'candidate'),baseline,'Replay changed against original');
console.log('PASS: deterministic battle regression. Clock tested in isolation, no renderer or DOM.');

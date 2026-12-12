// node tests/arena.mjs — deterministic mechanics tests. No GPU or local server.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { buildSync } from 'esbuild';

// Bundle the same engine and furniture data used by the browser, in memory.
const source = buildSync({
  stdin: {
    contents: "export {Duel} from './src/arena.js'; export {obstacles} from './src/plaza.js';",
    resolveDir: fileURLToPath(new URL('../', import.meta.url))
  },
  bundle: true, write: false, format: 'iife', globalName: 'api'
}).outputFiles[0].text;
const w = {};
const { Duel, obstacles } = new Function('window', source + '\nreturn api;')(w);
const { roster } = w.KofCharacters;
const dt = 1 / 60;
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const near = (a, b, tol = 1e-7) => assert(Math.abs(a - b) < tol, `${a} ≠ ${b}`);
function options(seed = 42) {
  return { difficulty: 'normal', random: () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296) };
}
function step(game, count, input = {}) {
  for (let i = 0; i < count; ++i) game.update(dt, input);
}
function start(props = [], player = 'linghun', cpu = 'jiba', ai = false) {
  const game = new Duel(roster, options());
  game.setArena(props);
  game.start(player, cpu);
  for (let i = 0; i < 180 && game.phase === 'intro'; ++i) game.update(dt);
  assert.equal(game.phase, 'fight');
  if (!ai) game._decideCPU = () => ({});
  return game;
}
function place(game, x, z, x2, z2) {
  const [a, b] = game.arena.positions;
  Object.assign(a, {x, z});
  Object.assign(b, {x:x2, z:z2});
  game._axis();
}
function checkFloor(game) {
  const {positions, obstacles, dist:gap, dx, dz} = game.arena;
  near(dist(...positions), gap);
  near(Math.hypot(dx, dz), 1);
  near(game.fighters[1].x - game.fighters[0].x, gap * 100);
  if (game.phase === 'fight') {
    const minGap = .005 * (game.fighters[0].width + game.fighters[1].width);
    assert(gap >= minGap - .005, 'fighters overlapping');
  }
  for (const p of positions) {
    assert(Math.abs(p.x) <= 7 && Math.abs(p.z) <= 6, 'outside the plaza');
    for (const o of obstacles) assert(dist(p,o) >= o.r + .31 - 1e-6, 'inside furniture');
  }
}

// A locked camera should circle a stationary opponent and retain the facing axis.
for (const [key,sign] of [['left',-1], ['right',1]]) {
  const game = start();
  const s = game.arena;
  place(game, 0, 1.8, 0, 0);
  step(game, 72, {[key]:true});
  checkFloor(game);
  assert(sign * s.positions[0].x > 1.7 && s.dist < 1.85);
  assert(sign * game.fighters[0].arenaSide > 1.9);
  near(game.fighters[0].arenaForward, 0);
  step(game, 18, {forward:true});
  assert(s.dist < 1.3);
  step(game, 35, {back:true});
  assert(s.dist > 1.8 && game.fighters[0].guarding);
}
{
  const game = start();
  const s = game.arena;
  s.free = true;
  s.pan(Math.PI/2);
  step(game, 60, {forward:true});
  assert(s.positions[0].x > 2);
  near(s.positions[0].z, 2.1);
  s.lock();
  step(game, 48);
  near(s.cameraYaw, s.yaw, .001);
  step(game, 120, {forward:true});
  checkFloor(game);
  near(s.dist, .005 * (game.fighters[0].width + game.fighters[1].width));
  step(game, 420, {back:true});
  checkFloor(game);
  near(s.positions[0].z, 6);
}

// A tap is enough to commit to a lateral dodge. Releasing it must not turn
// the rest of the dodge into a retreat. A later neutral dodge still retreats.
for (const [key,sign] of [['left',-1], ['right',1]]) {
  const game = start();
  const p = game.arena.positions[0];
  step(game, 1, {[key]:true, dodge:true});
  step(game, 15);
  assert.equal(game.fighters[0].state, 'dodge');
  assert(p.x * sign > .55 && Math.abs(p.z - 2.1) < .12, 'tap to dodge ' + key);
  step(game, 60);
  const z = p.z;
  step(game, 1, {dodge:true});
  step(game, 15);
  assert(p.z - z > .55, 'stale dodge input');
}

// Start on opposite sides of a real table. The player cannot walk through it.
// With the player stationary, CPU pathfinding must reach the other side.
let routes = 0;
for (let stage = 0; stage < 3; ++stage) {
  const props = obstacles(stage);
  const {x,z,r} = props.find(o => o.kind === 'table');
  const game = start(props);
  place(game, x - 2, z, x + 2, z);
  step(game, 90, {forward:true});
  near(game.arena.positions[0].x, x - r - .31);
  checkFloor(game);
  for (const o of props) for (let i = 0; i < 8; ++i) {
    const dx = Math.cos(i*Math.PI/4), dz = Math.sin(i*Math.PI/4);
    const bot = start(props, 'linghun', 'jiba', true);
    place(bot, o.x-2*dx, o.z-2*dz, o.x+2*dx, o.z+2*dz);
    const p = bot.arena.positions[1];
    const along = () => (p.x-o.x)*dx + (p.z-o.z)*dz;
    let detour = 0;
    for (let f = 0; f < 600 && along() > -.1; ++f) {
      bot.update(dt);
      checkFloor(bot);
      detour = Math.max(detour, Math.abs((p.z-o.z)*dx - (p.x-o.x)*dz));
    }
    assert(detour >= o.r + .30 && along() <= -.1,
      `CPU stuck on stage ${stage} at ${o.x},${o.z} from direction ${i}`);
    ++routes;
  }
}

// Same separation with and without an obstruction. Jiba can just reach across
// a chord of a tabletop, so a miss cannot be explained by attack range alone.
const table = obstacles(2)[0];
for (const blocked of [false,true]) {
  for (const [id,span,offset] of [['jiba',1.09,.93], ['baolong',2,0]]) {
    const game = start(blocked ? [table] : [], id);
    place(game, table.x-span, table.z+offset, table.x+span, table.z+offset);
    checkFloor(game);
    step(game, 1, {special:true});
    assert.equal(game.fighters[0].state, 'special');
    step(game, 95);
    checkFloor(game);
    assert.equal(game.fighters[1].hp === 100, blocked, id + ' table occlusion');
  }
}

// Wait until the CPU has fired before moving. A projectile must stick to its
// launch vector even as the axis between fighters turns.
for (const avoid of [false,true]) {
  const game = start([], 'nansha', 'linghun');
  let fire = true;
  game._decideCPU = () => ({special:fire});
  game.update(dt);
  fire = false;
  for (let i = 0; i < 90 && !game.projectiles.length; ++i) game.update(dt);
  assert.equal(game.projectiles.length, 1);
  const shot = game.projectiles[0];
  const origin = {...shot.world};
  assert(origin.vz > 0);
  const input = avoid ? {right:true} : {};
  step(game, 18, input);
  near(shot.world.x, origin.x);
  near(shot.world.z, origin.z + 18*dt*origin.vz);
  step(game, 170, input);
  assert.equal(game.fighters[0].hp === 100, avoid, 'sidestep after launch');
  assert.equal(game.projectiles.length, 0);
}

// The CPU's super can interrupt a frame after P1 moved but before both
// fighters were separated. The frozen camera and range must see the new axis.
{
  const game = start();
  game.fighters[1].power = 100;
  game._decideCPU = () => ({super:true});
  game.update(dt, {forward:true, right:true});
  assert.equal(game.superScene?.phase, 'prelude');
  assert(game.arena.positions[0].x > 0);
  checkFloor(game);
}

// All original multi-hit sequences should connect at close range, whichever
// direction the two fighters face in the plaza.
for (const [i, {id}] of roster.entries()) {
  const game = start([], id);
  place(game, Math.cos(i*Math.PI/4), Math.sin(i*Math.PI/4), 0, 0);
  game.fighters[0].power = 100;
  game.update(dt, {super:true});
  const hits = game.superScene.totalHits;
  step(game, 410);
  checkFloor(game);
  assert.equal(game.fighters[0].hitsLanded, hits, id + ' incomplete super');
  assert.equal(game.superScene, null);
}

// Let the real AI play uninterrupted to a result. Validate round reset and
// fighter placement rather than forcing HP or a timeout to manufacture a win.
{
  const game = start(obstacles(2), 'linghun', 'jiba', true);
  let round = 1;
  for (let i = 0; i < 18000 && game.phase !== 'result'; ++i) {
    game.update(dt);
    checkFloor(game);
    if (round !== game.round) {
      assert.equal(game.round, ++round);
      assert.equal(game.phase, 'intro');
      assert.deepEqual(game.arena.positions, [{x:0,z:2.1},{x:0,z:-2.1}]);
      assert.equal(game.projectiles.length, 0);
      assert(game.fighters.every(f => f.hp === 100));
    }
  }
  assert(round >= 2 && game.phase === 'result', 'AI did not finish');
  assert.equal(game.winner, 1);
  assert.equal(game.roundWins[1], 2);
}

// Switching back to classic must delegate every move, timer and hit to core.
function snapshot(k) {
  return [k.phase, k.round, k.roundWins.slice(), k.hitstop, k.timeLeft,
    ...k.fighters.map(f => [f.state, f.stateTime, f.facing, f.x, f.y, f.vx, f.vy,
      f.hp, f.power, f.hitsLanded, f.combo, f.attack?.name, f.attack?.t]),
    ...k.projectiles.map(p => [p.id, p.x, p.y, p.vx, p.vy, p.life])];
}
for (const {id} of roster) {
  const original = new w.KofEngine(roster, options());
  const game = new Duel(roster, options());
  game.setArena([]);
  game.setArena(null);
  for (const k of [original,game]) k.start(id, 'chaoluoming');
  for (let i = 0; i < 1200; ++i) {
    const t = i % 240;
    const input = t < 60 ? {right:true} : t === 60 ? {punch:true} :
      t === 88 ? {kick:true} : t === 128 ? {special:true} : t > 180 ? {left:true} : {};
    original.update(dt, {...input});
    game.update(dt, {...input});
    assert.deepEqual(snapshot(game), snapshot(original), `classic ${id} frame ${i}`);
  }
}
console.log(`Arena OK — movement, camera, collisions, dodge, ${routes} CPU paths, table occlusion, sidestep, 8 supers, rounds and 8 classic replays`);

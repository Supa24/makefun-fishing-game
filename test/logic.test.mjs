// Logic tests for Tide Lanterns (pure state, no DOM). Run: node test/logic.test.mjs
import assert from 'node:assert';
import { createRandom } from '../game/src/random.js';
import {
  buy, createGame, daySummary, nextDay, PHASE, releaseCast, setHook,
  startCharge, update,
} from '../game/src/state.js';

const step = (g, sec, input = {}) => { for (let t = 0; t < sec; t += 1 / 60) update(g, 1 / 60, input); };
function castAndHook(g, power = 0.6) {
  g.phase = PHASE.AIM; startCharge(g); g.aimPower = power; releaseCast(g);
  for (let i = 0; i < 60 * 15 && g.phase !== PHASE.BITE; i++) update(g, 1 / 60, {});
  assert.equal(g.phase, PHASE.BITE, 'a bite eventually comes');
  assert.ok(setHook(g));
  assert.equal(g.phase, PHASE.REEL);
}
// A sensible angler: reel while tension is safe, ease off when it climbs.
function fight(g) {
  let frames = 0;
  while (g.phase === PHASE.REEL && frames < 60 * 90) {
    update(g, 1 / 60, { holding: g.tension < 0.72 });
    frames++;
  }
  assert.ok(frames < 60 * 90, 'fight terminates');
  return g.phase;
}

// 1. Determinism: same seed -> identical school and identical first catch.
function playSeed(seed) {
  const g = createGame(createRandom(seed));
  const school = g.fish.map((f) => `${f.sp.id}@${f.x.toFixed(2)}`).join(',');
  castAndHook(g); fight(g);
  return { school, log: JSON.stringify(g.log), coins: g.coins, phase: g.phase };
}
const a = playSeed(42), b = playSeed(42);
assert.deepEqual(a, b, 'same seed, same game');
assert.notEqual(playSeed(43).school, a.school, 'different seed, different school');
console.log('determinism ok', a.phase, a.log);

// 2. Reel simulation terminates across many seeds; a careful angler lands
//    most fish, a reckless one (always holding) snaps lines.
let landed = 0, lost = 0;
for (let seed = 1; seed <= 40; seed++) {
  const g = createGame(createRandom(seed));
  castAndHook(g, 0.35 + (seed % 6) * 0.11);
  fight(g) === PHASE.CAUGHT ? landed++ : lost++;
}
console.log(`careful angler: ${landed} landed, ${lost} lost of 40`);
assert.ok(landed >= 24, 'careful play usually lands the fish');

let snapped = 0;
for (let seed = 1; seed <= 20; seed++) {
  const g = createGame(createRandom(seed));
  castAndHook(g, 0.8);
  let frames = 0;
  while (g.phase === PHASE.REEL && frames++ < 60 * 90) update(g, 1 / 60, { holding: true });
  if (g.lostReason === 'snap') snapped++;
}
console.log(`reckless angler: ${snapped} snapped lines of 20`);
assert.ok(snapped >= 8, 'holding forever snaps the line');

// 3. Catch accounting: coins, log, day summary all agree.
{
  const g = createGame(createRandom(7));
  const start = g.coins;
  for (let i = 0; i < 5; i++) { castAndHook(g, 0.4 + i * 0.12); fight(g); step(g, 3.4); }
  const s = daySummary(g);
  assert.equal(s.count, g.log.length);
  assert.equal(g.coins, start + s.value, 'coins = start + sold value');
  assert.equal(g.stats.caught, s.count);
  console.log('accounting ok', s);
}

// 4. Shop maths: exact prices, refusal when broke, no double-charge at max.
{
  const g = createGame(createRandom(3));
  g.coins = 100;
  const r1 = buy(g, 'rod');
  assert.ok(r1.ok && g.coins === 10 && g.gear.rod === 1, 'rod tier 1 costs 90');
  assert.equal(buy(g, 'line').why, 'coins', 'cannot afford line at 70 with 10');
  assert.equal(g.coins, 10, 'failed buy does not charge');
  g.coins = 100000;
  buy(g, 'rod'); buy(g, 'rod');
  assert.equal(buy(g, 'rod').why, 'maxed');
  console.log('shop ok');
}

// 5. Day flow: casts run out -> day end + shop; next day rotates spot.
{
  const g = createGame(createRandom(9));
  g.castsLeft = 1;
  castAndHook(g); fight(g); step(g, 3.4);
  assert.equal(g.phase, PHASE.DAY_END);
  assert.equal(g.overlay, 'shop');
  nextDay(g);
  assert.equal(g.day, 2); assert.equal(g.castsLeft, 12); assert.equal(g.phase, PHASE.AIM);
  console.log('day flow ok, day 2 spot:', g.spot.name, g.weather.name);
}
console.log('ALL TESTS PASSED');

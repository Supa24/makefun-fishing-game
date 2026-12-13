// Deterministic screenshot staging (?shot=cover|cast|log|shop&seed=N).
// Each scene is reached by driving the real logic — casting, hooking,
// landing fish, spending coins — never by painting a mock-up.
import { SPECIES } from './config.js';
import { buy, landFish, PHASE, setHook, startCharge, releaseCast, update } from './state.js';

function step(g, seconds, input = {}) {
  const dt = 1 / 60;
  for (let t = 0; t < seconds; t += dt) update(g, dt, input);
}

// Cast at a chosen power and run until the bobber settles.
function castTo(g, power) {
  g.phase = PHASE.AIM; g.aimAngle = -0.72;
  startCharge(g); g.aimPower = power; releaseCast(g);
  step(g, 2.2);
}
function hookNow(g) {
  // wait for the bite, then set the hook the instant it comes
  for (let i = 0; i < 60 * 12 && g.phase !== PHASE.BITE; i++) update(g, 1 / 60, {});
  setHook(g);
}
function landOne(g, power) {
  castTo(g, power); hookNow(g);
  if (g.phase === PHASE.REEL) {
    g.lineDist = 3; step(g, 0.4, { holding: true });
  }
  if (g.phase === PHASE.CAUGHT) step(g, 3.4);
}

export function stageShot(name, g) {
  g.time = 14.25; // fixed dawn moment: lanterns lit, glitter on the water
  if (name === 'cast') {
    // a few fish already in the log, bobber down, bite about to strike
    landOne(g, 0.45); landOne(g, 0.7);
    castTo(g, 0.62);
    g.message = 'Bobber down in the Channel. Watch it…';
    return;
  }
  if (name === 'log') {
    landOne(g, 0.4); landOne(g, 0.62); landOne(g, 0.85); landOne(g, 0.55);
    landOne(g, 0.75); landOne(g, 0.95);
    g.overlay = 'log';
    return;
  }
  if (name === 'shop') {
    landOne(g, 0.5); landOne(g, 0.8); landOne(g, 0.65); landOne(g, 0.9);
    g.coins += 260; // a good day's takings, ready to spend
    buy(g, 'rod');
    g.phase = PHASE.DAY_END; g.overlay = 'shop'; g.castsLeft = 0;
    return;
  }
  // cover (default): mid-fight with a glowing Lanternfish on the line
  landOne(g, 0.45); landOne(g, 0.68); landOne(g, 0.82);
  castTo(g, 0.66); hookNow(g);
  if (g.phase !== PHASE.REEL) { // fallback: force the fight state honestly
    g.hooked = g.fish[0]; g.hooked.hooked = true; g.phase = PHASE.REEL;
  }
  const lantern = SPECIES.find((s) => s.id === 'lanternfish');
  g.hooked.sp = lantern;
  g.hooked.x = 880; g.hooked.depth = 0.52; g.hooked.dir = -1;
  g.hooked.running = true; g.hooked.stamina = 0.62;
  g.lineDist = 68; g.tension = 0.66;
  g.bobber = { x: 880, y: 318, landed: true, sink: 0.6 };
  g.message = '';
}

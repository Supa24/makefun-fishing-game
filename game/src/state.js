// Pure game logic: no DOM, no canvas. main.js feeds it input intents and
// render.js paints whatever this state says. Keeping it pure lets the same
// code be unit-tested in Node (determinism, reel termination, shop maths).
import { DAY_CASTS, DAY_SECONDS, RARITIES, SHOP, SPECIES, SPOTS, SURFACE_Y, WEATHERS, W, ZONES } from './config.js';

export const PHASE = {
  AIM: 'aim', CAST: 'cast', WAIT: 'wait', BITE: 'bite',
  REEL: 'reel', CAUGHT: 'caught', LOST: 'lost', DAY_END: 'dayEnd',
};

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const zoneOf = (depth) => ZONES.find((z) => depth <= z.to) ?? ZONES[2];
export const depthY = (depth) => SURFACE_Y + 46 + depth * 372; // px of a depth 0..1

export function createGame(rng) {
  const g = {
    rng, phase: PHASE.AIM, time: 0, day: 1,
    spot: SPOTS[0], weather: WEATHERS[0],
    coins: 40, totalEarned: 0, castsLeft: DAY_CASTS, clock: DAY_SECONDS,
    aimAngle: -0.72, aimPower: 0, charging: false, chargeDir: 1,
    bobber: null, fish: [], hooked: null, tension: 0, lineDist: 0,
    slackTime: 0, biteTimer: 0, biteWindow: 0, message: '', messageT: 0,
    log: [], dayLog: [], best: null, lastCatch: null, lostReason: '',
    gear: { rod: 0, line: 0, tackle: 0 }, overlay: null, // null | 'log' | 'shop'
    stats: { casts: 0, bites: 0, caught: 0, snapped: 0, escaped: 0 },
    events: [], // sound/animation cues drained by main.js each frame
  };
  seedFish(g);
  say(g, 'Aim with mouse or ←/→, hold SPACE (or press) to charge, release to cast.');
  return g;
}

export const gearOf = (g, track) => SHOP.find((s) => s.track === track).tiers[g.gear[track]];
function say(g, text) { g.message = text; g.messageT = 6; }
function cue(g, name) { g.events.push(name); }

// Ambient fish shadows: a fresh school each day, biased by the spot.
export function seedFish(g) {
  g.fish = [];
  const n = 9 + g.day;
  for (let i = 0; i < n; i++) {
    const sp = weightedSpecies(g, g.rng.next());
    g.fish.push({
      sp, x: g.rng.range(430, W - 70),
      depth: clamp(sp.depth + g.spot.depthBias + g.rng.range(-0.09, 0.09), 0.04, 0.97),
      dir: g.rng.chance(0.5) ? 1 : -1, speed: g.rng.range(9, 26),
      phase: g.rng.range(0, 6.28), interest: 0, hooked: false,
    });
  }
}

// Rarity-weighted pick; tackle tier and later days tilt toward rarer fish.
export function weightedSpecies(g, roll) {
  const rareBoost = gearOf(g, 'tackle').rare * (1 + (g.day - 1) * 0.12);
  const weights = SPECIES.map((sp) => {
    const base = [46, 24, 8, 2.2][sp.rarity];
    return sp.rarity >= 2 ? base * rareBoost : base;
  });
  let total = weights.reduce((a, b) => a + b, 0);
  let r = roll * total;
  for (let i = 0; i < SPECIES.length; i++) { r -= weights[i]; if (r <= 0) return SPECIES[i]; }
  return SPECIES[0];
}

// ---- casting -------------------------------------------------------------
export function startCharge(g) {
  if (g.phase !== PHASE.AIM || g.overlay) return;
  g.charging = true; g.aimPower = 0; g.chargeDir = 1;
}
export function releaseCast(g) {
  if (!g.charging) return;
  g.charging = false;
  if (g.phase !== PHASE.AIM) return;
  const power = (260 + g.aimPower * 420) * gearOf(g, 'rod').power;
  g.bobber = {
    x: 268, y: 196,
    vx: Math.cos(g.aimAngle) * power, vy: Math.sin(g.aimAngle) * power,
    landed: false, sink: 0,
  };
  g.phase = PHASE.CAST; g.castsLeft -= 1; g.stats.casts += 1;
  cue(g, 'cast');
}
export function cancelCast(g, why) {
  g.bobber = null; g.hooked = null; g.phase = PHASE.AIM; g.tension = 0;
  if (why) say(g, why);
  checkDayEnd(g);
}

// Which fish, if any, will take the bait: nearest interested shadow whose
// depth band matches how deep the bobber rig sinks, weighted by affinity.
function pickBiter(g) {
  const lureDepth = clamp(g.bobber.sink, 0, 1);
  let best = null, bestScore = 0;
  for (const f of g.fish) {
    const dist = Math.abs(f.x - g.bobber.x) / W;
    const depthFit = 1 - Math.abs(f.depth - lureDepth);
    const affinity = f.sp.likes === 'any' ? 1 : 1.35;
    const score = depthFit * affinity * (1 - dist) * g.rng.range(0.6, 1.4);
    if (score > bestScore) { bestScore = score; best = f; }
  }
  return best;
}

function beginBite(g) {
  const f = pickBiter(g);
  if (!f) { cancelCast(g, 'Nothing down there. Cast again.'); return; }
  g.hooked = f; f.hooked = true;
  g.phase = PHASE.BITE;
  g.biteWindow = clamp(1.15 - f.sp.fight * 0.45, 0.55, 1.15) * gearOf(g, 'rod').control;
  g.biteTimer = g.biteWindow; g.stats.bites += 1;
  cue(g, 'bite');
  say(g, 'BITE! Press SPACE / tap NOW to set the hook!');
}

export function setHook(g) {
  if (g.phase !== PHASE.BITE) return false;
  const f = g.hooked;
  g.phase = PHASE.REEL;
  g.lineDist = clamp((f.x - 268) / 9, 14, 95); // metres of line out
  g.tension = 0.45; g.slackTime = 0; f.runT = 0; f.stamina = 1;
  cue(g, 'hook');
  say(g, `Hooked! Hold to reel — keep tension in the green band.`);
  return true;
}

// ---- the fight ------------------------------------------------------------
// Hold: reel in, tension climbs. Release: tension falls, fish recovers line.
// Fish surges in runs; over-tension snaps the line, long slack shakes it free.
export function stepReel(g, dt, holding) {
  const f = g.hooked, sp = f.sp;
  const strength = gearOf(g, 'line').strength;
  const control = gearOf(g, 'rod').control;
  f.runT -= dt;
  if (f.runT <= 0) { // a new surge (or a breather) begins
    f.running = g.rng.chance(0.35 + sp.fight * 0.5);
    f.runT = g.rng.range(0.7, 1.7);
    if (f.running) cue(g, 'run');
  }
  const surge = f.running ? sp.fight * g.weather.fight : sp.fight * 0.25;
  if (holding) {
    g.tension += dt * (0.55 + surge * 0.9) / control;
    g.lineDist -= dt * (7.5 * control) * (1.15 - g.tension * 0.55) * (1.1 - sp.fight * 0.45);
    f.stamina -= dt * 0.11 * (1.15 - sp.fight) * (g.tension > 0.55 ? 1.6 : 1);
  } else {
    g.tension -= dt * 0.85;
    g.lineDist += dt * surge * 6.5;
    f.stamina = Math.min(1, f.stamina + dt * 0.03);
  }
  g.tension = clamp(g.tension, 0, 2.4);
  f.x = 268 + g.lineDist * 9;
  f.depth = clamp(f.depth + (f.running ? dt * 0.12 : -dt * 0.1), 0.05, 0.96);
  if (g.tension < 0.16) { g.slackTime += dt; } else g.slackTime = 0;

  if (g.tension >= strength) return loseFish(g, 'snap');
  if (g.slackTime > 2.4) return loseFish(g, 'escape');
  if (g.lineDist > 118) return loseFish(g, 'escape');
  if (g.lineDist <= 2.5 || f.stamina <= 0) return landFish(g);
  return null;
}

function loseFish(g, why) {
  const name = g.hooked.sp.name;
  g.hooked.hooked = false; g.hooked = null; g.bobber = null;
  g.phase = PHASE.LOST; g.lostReason = why; g.phaseT = 1.6;
  if (why === 'snap') { g.stats.snapped += 1; cue(g, 'snap'); say(g, `SNAP! The line parted — the ${name} is gone.`); }
  else { g.stats.escaped += 1; cue(g, 'escape'); say(g, `It shook free… the ${name} slips back into the tide.`); }
  return why;
}

export function landFish(g) {
  const sp = g.hooked.sp;
  const kg = +(g.rng.range(sp.kg[0], sp.kg[1]) * (0.85 + g.rng.next() * 0.45)).toFixed(2);
  const value = Math.max(1, Math.round(kg * sp.perKg));
  const entry = { name: sp.name, rarity: sp.rarity, kg, value, day: g.day, spot: g.spot.name, zone: zoneOf(g.hooked.depth).name };
  g.log.push(entry); g.dayLog.push(entry);
  g.coins += value; g.totalEarned += value; g.stats.caught += 1;
  if (!g.best || kg > g.best.kg) g.best = entry;
  g.lastCatch = { ...entry, sp };
  g.fish = g.fish.filter((f) => f !== g.hooked);
  g.hooked = null; g.bobber = null; g.phase = PHASE.CAUGHT; g.phaseT = 3.2;
  cue(g, 'catch');
  say(g, `Caught a ${RARITIES[sp.rarity].label} ${sp.name} — ${kg} kg, worth ${value} coins!`);
  return entry;
}

// ---- shop & days ----------------------------------------------------------
export function nextTier(g, track) {
  const shop = SHOP.find((s) => s.track === track);
  return g.gear[track] + 1 < shop.tiers.length ? shop.tiers[g.gear[track] + 1] : null;
}
export function buy(g, track) {
  const tier = nextTier(g, track);
  if (!tier) return { ok: false, why: 'maxed' };
  if (g.coins < tier.price) return { ok: false, why: 'coins' };
  g.coins -= tier.price; g.gear[track] += 1; cue(g, 'buy');
  say(g, `Bought ${tier.name}.`);
  return { ok: true, tier };
}

export function daySummary(g) {
  const kg = g.dayLog.reduce((a, e) => a + e.kg, 0);
  const value = g.dayLog.reduce((a, e) => a + e.value, 0);
  const best = g.dayLog.reduce((a, e) => (!a || e.kg > a.kg ? e : a), null);
  return { count: g.dayLog.length, kg: +kg.toFixed(2), value, best };
}

function checkDayEnd(g) {
  if ((g.castsLeft <= 0 || g.clock <= 0) && g.phase === PHASE.AIM) {
    g.phase = PHASE.DAY_END; g.overlay = 'shop';
    cue(g, 'dayEnd');
    say(g, `Day ${g.day} done. Sell-up is automatic — spend coins, then start day ${g.day + 1}.`);
  }
}
export function nextDay(g) {
  g.day += 1; g.castsLeft = DAY_CASTS; g.clock = DAY_SECONDS; g.dayLog = [];
  g.spot = SPOTS[(g.day - 1) % SPOTS.length];
  g.weather = WEATHERS[g.rng.int(0, WEATHERS.length - 1)];
  g.phase = PHASE.AIM; g.overlay = null; g.bobber = null; g.hooked = null;
  seedFish(g);
  say(g, `Day ${g.day}: ${g.spot.name}, ${g.weather.name}. ${g.spot.note}`);
}

// ---- per-frame update -----------------------------------------------------
export function update(g, dt, input) {
  g.time += dt;
  if (g.messageT > 0) g.messageT -= dt;
  if (g.phase !== PHASE.DAY_END && !g.overlay) g.clock = Math.max(0, g.clock - dt);

  // ambient fish drift (hooked fish is driven by the fight instead)
  for (const f of g.fish) {
    if (f.hooked) continue;
    f.x += f.dir * f.speed * dt * (1 + g.spot.current * 0.6);
    if (f.x > W - 60) f.dir = -1;
    if (f.x < 400) f.dir = 1;
    f.phase += dt * 3;
    if (g.phase === PHASE.WAIT && g.bobber) {
      const near = Math.abs(f.x - g.bobber.x) < 190;
      f.interest = clamp(f.interest + (near ? dt * 0.5 : -dt * 0.3), 0, 1);
      if (near) f.x += Math.sign(g.bobber.x - f.x) * dt * 14 * f.interest;
    }
  }

  switch (g.phase) {
    case PHASE.AIM:
      if (input.aimDelta) g.aimAngle = clamp(g.aimAngle + input.aimDelta * dt, -1.25, -0.18);
      if (g.charging) {
        g.aimPower += g.chargeDir * dt * 0.85;
        if (g.aimPower >= 1) { g.aimPower = 1; g.chargeDir = -1; }
        if (g.aimPower <= 0) { g.aimPower = 0; g.chargeDir = 1; }
      }
      checkDayEnd(g);
      break;
    case PHASE.CAST: {
      const b = g.bobber;
      b.vy += 620 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y >= SURFACE_Y) {
        b.y = SURFACE_Y; b.landed = true;
        g.phase = PHASE.WAIT;
        // How far out you cast decides how deep the rig fishes.
        g.bobber.sink = clamp((b.x - 430) / 760, 0.05, 1);
        g.waitT = g.rng.range(1.6, 4.6) / (g.weather.bite * gearOf(g, 'tackle').bite);
        cue(g, 'splash');
        say(g, `Bobber down in the ${zoneOf(g.bobber.sink).name}. Watch it…`);
      }
      if (b.x > W - 30) cancelCast(g, 'Cast too far — into the far reeds. No bite.');
      break;
    }
    case PHASE.WAIT:
      g.waitT -= dt;
      if (g.waitT <= 0) beginBite(g);
      break;
    case PHASE.BITE:
      g.biteTimer -= dt;
      if (g.biteTimer <= 0) {
        g.hooked.hooked = false; g.hooked = null; g.bobber = null;
        g.phase = PHASE.LOST; g.phaseT = 1.4; g.lostReason = 'missed';
        cue(g, 'escape'); say(g, 'Too slow — it spat the hook and vanished.');
      }
      break;
    case PHASE.REEL:
      stepReel(g, dt, input.holding);
      break;
    case PHASE.CAUGHT:
    case PHASE.LOST:
      g.phaseT -= dt;
      if (g.phaseT <= 0) { g.phase = PHASE.AIM; checkDayEnd(g); }
      break;
    default:
      break;
  }
}

// HUD and overlays: top bar, power meter, tension gauge, catch card,
// catch log and the tackle shop / day summary. Buttons are registered into
// the array passed in so main.js can route clicks back to the logic.
import { RARITIES, SHOP, SPECIES, W } from './config.js';
import { button, panel, rr, text } from './draw.js';
import { daySummary, gearOf, nextTier, PHASE } from './state.js';
import { drawFish } from './scene.js';

const fmtClock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function topBar(ctx, g, buttons, muted) {
  panel(ctx, 14, 12, W - 28, 64, 'rgba(14,22,38,0.82)');
  text(ctx, '🏮 Tide Lanterns', 34, 36, 27, '#ffd97a', 'left', 800);
  text(ctx, 'estuary angler', 36, 60, 14, '#bcd3e8', 'left', 600);
  const mid = `Day ${g.day} · ${g.spot.name} · ${g.weather.name}`;
  text(ctx, mid, 500, 36, 21, '#fff7e8', 'center', 700);
  text(ctx, `Casts left ${g.castsLeft}   ·   Tide clock ${fmtClock(g.clock)}`, 500, 60, 15, '#bcd3e8', 'center', 600);
  text(ctx, `🐟 Caught ${g.stats.caught}`, 800, 36, 21, '#9fd8c9', 'center', 800);
  text(ctx, g.best ? `Best ${g.best.name} ${g.best.kg} kg` : 'Best —', 800, 60, 14, '#bcd3e8', 'center', 600);
  text(ctx, `🪙 ${g.coins}`, 975, 44, 26, '#ffd97a', 'center', 800);
  button(ctx, buttons, 'log', 1046, 24, 92, 40, '📖 Log', { fill: '#256b8a', size: 18 });
  button(ctx, buttons, 'shop', 1148, 24, 92, 40, '🛒 Shop', { fill: '#b8546e', size: 18 });
  if (muted) text(ctx, 'muted (M)', 975, 68, 12, '#8fa5bd', 'center', 600);
}

function powerMeter(ctx, g) {
  if (g.phase !== PHASE.AIM) return;
  const x = 430, y = 726, w = 420, h = 26;
  panel(ctx, x - 16, y - 40, w + 32, 86, 'rgba(14,22,38,0.8)');
  text(ctx, g.charging ? 'CAST POWER — release to throw!' : 'Hold SPACE / press & hold to charge your cast', x + w / 2, y - 18, 17, '#fff7e8', 'center', 700);
  rr(ctx, x, y, w, h, 13); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7ad0c2'); grad.addColorStop(0.6, '#ffd97a'); grad.addColorStop(1, '#e4572e');
  rr(ctx, x, y, Math.max(10, w * g.aimPower), h, 13); ctx.fillStyle = grad; ctx.fill();
  text(ctx, 'shallows', x + 8, y + h + 15, 13, '#9fd8c9', 'left', 700);
  text(ctx, 'channel', x + w / 2, y + h + 15, 13, '#ffd97a', 'center', 700);
  text(ctx, 'deep hole →', x + w - 8, y + h + 15, 13, '#ff9ecb', 'right', 700);
}

function tensionGauge(ctx, g) {
  if (g.phase !== PHASE.REEL || !g.hooked) return;
  const strength = gearOf(g, 'line').strength;
  const frac = Math.min(1, g.tension / strength);
  const x = 340, y = 700, w = 600, h = 30;
  panel(ctx, x - 20, y - 58, w + 40, 128, 'rgba(14,22,38,0.86)');
  const sp = g.hooked.sp;
  text(ctx, `🎣 Fighting: ${RARITIES[sp.rarity].mark} ${sp.name} (${RARITIES[sp.rarity].label})`, x + w / 2, y - 36, 21, '#ffd97a', 'center', 800);
  text(ctx, `Line out ${Math.max(0, g.lineDist).toFixed(0)} m · fish stamina ${Math.round(g.hooked.stamina * 100)}% · hold to reel, ease off in the red`, x + w / 2, y - 12, 15, '#dbe9f5', 'center', 600);
  // zones with word labels: slack / sweet spot / danger (never colour-only)
  const zones = [[0, 0.16, '#5d7d99', 'SLACK'], [0.16, 0.78, '#3fae7a', 'SWEET SPOT'], [0.78, 1, '#d64533', 'DANGER']];
  for (const [a, b, colour, label] of zones) {
    ctx.fillStyle = colour;
    ctx.fillRect(x + a * w, y, (b - a) * w, h);
    text(ctx, label, x + ((a + b) / 2) * w, y + h / 2 + 1, 14, '#ffffff', 'center', 800);
  }
  rr(ctx, x, y, w, h, 8); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  const nx = x + frac * w;
  ctx.fillStyle = '#fff7e8';
  ctx.beginPath(); ctx.moveTo(nx, y - 8); ctx.lineTo(nx - 9, y - 22); ctx.lineTo(nx + 9, y - 22); ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 2.5, y - 6, 5, h + 12);
  text(ctx, g.hooked.running ? '⚠ IT RUNS! Ease off!' : 'It is tiring — reel now!', x + w / 2, y + h + 24, 17,
    g.hooked.running ? '#ff9e8a' : '#9fd8c9', 'center', 800);
}

function messageBanner(ctx, g) {
  if (!g.message || g.overlay) return;
  if (g.phase === PHASE.REEL || g.phase === PHASE.AIM) return; // gauges carry their own text
  const w = Math.min(880, 90 + g.message.length * 10.5);
  panel(ctx, (W - w) / 2, 92, w, 52, g.phase === PHASE.BITE ? 'rgba(122,31,13,0.92)' : 'rgba(14,22,38,0.86)');
  text(ctx, g.message, W / 2, 119, 21, g.phase === PHASE.BITE ? '#ffd97a' : '#fff7e8', 'center', 800);
}

function caughtCard(ctx, g, reduced) {
  if (g.phase !== PHASE.CAUGHT || !g.lastCatch) return;
  const c = g.lastCatch, r = RARITIES[c.rarity];
  panel(ctx, 400, 150, 480, 300, 'rgba(14,28,38,0.94)');
  text(ctx, '🎉 CAUGHT!', 640, 188, 30, '#ffd97a', 'center', 900);
  drawFish(ctx, { sp: c.sp, x: 640, depth: 0.36, dir: 1, phase: 1 }, g.time, reduced, 1);
  text(ctx, `${r.mark} ${c.name}`, 640, 330, 30, r.colour, 'center', 800);
  text(ctx, `${r.label} · ${c.kg} kg · ${c.zone}`, 640, 364, 20, '#dbe9f5', 'center', 600);
  text(ctx, `Sold for 🪙 ${c.value}   ·   Caught today: ${g.dayLog.length}`, 640, 398, 20, '#9fd8c9', 'center', 700);
  text(ctx, 'Any press to cast again', 640, 428, 15, '#8fa5bd', 'center', 600);
}

function logOverlay(ctx, g, buttons) {
  panel(ctx, 250, 110, 780, 590, 'rgba(12,20,34,0.96)');
  text(ctx, '📖 Catch Log', 640, 152, 32, '#ffd97a', 'center', 900);
  const s = daySummary(g);
  text(ctx, `Today (day ${g.day}): ${s.count} fish · ${s.kg} kg · worth 🪙 ${s.value}` +
    (s.best ? ` · best ${s.best.name} ${s.best.kg} kg` : ''), 640, 188, 18, '#dbe9f5', 'center', 600);
  text(ctx, `All time: ${g.stats.caught} caught · 🪙 ${g.totalEarned} earned · ${g.stats.snapped} snapped · ${g.stats.escaped} escaped`,
    640, 214, 16, '#8fa5bd', 'center', 600);
  const rows = [...g.log].slice(-7).reverse();
  if (!rows.length) text(ctx, 'No fish yet — the estuary is waiting.', 640, 320, 20, '#dbe9f5', 'center', 600);
  rows.forEach((e, i) => {
    const y = 256 + i * 34, r = RARITIES[e.rarity];
    if (i % 2 === 0) { ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(292, y - 15, 696, 30); }
    text(ctx, `${r.mark} ${e.name}`, 310, y, 18, r.colour, 'left', 700);
    text(ctx, r.label, 545, y, 16, '#dbe9f5', 'left', 600);
    text(ctx, `${e.kg} kg`, 725, y, 17, '#fff7e8', 'right', 700);
    text(ctx, `🪙 ${e.value}`, 810, y, 17, '#ffd97a', 'right', 700);
    text(ctx, `day ${e.day} · ${e.zone}`, 970, y, 15, '#8fa5bd', 'right', 600);
  });
  // species collection: every estuary resident, ticked once landed
  const seen = new Set(g.log.map((e) => e.name));
  text(ctx, `Estuary collection: ${seen.size}/${SPECIES.length} species landed`, 640, 540, 17, '#ffd97a', 'center', 800);
  SPECIES.forEach((sp, i) => {
    const x = 292 + (i % 5) * 148, y = 574 + Math.floor(i / 5) * 30;
    const got = seen.has(sp.name);
    text(ctx, `${got ? '✓' : '○'} ${sp.name}`, x, y, 13, got ? '#9fd8c9' : '#7d90a8', 'left', got ? 700 : 600);
  });
  button(ctx, buttons, 'close', 560, 636, 160, 44, 'Close (L)', { fill: '#256b8a' });
}

const TRACK_BLURB = {
  rod: 'Longer casts, steadier tension control.',
  line: 'Higher tension before the line snaps.',
  tackle: 'Faster bites, rarer fish show up.',
};
function shopOverlay(ctx, g, buttons) {
  const dayEnd = g.phase === PHASE.DAY_END;
  panel(ctx, 190, 96, 900, 618, 'rgba(12,20,34,0.96)');
  if (dayEnd) {
    const s = daySummary(g);
    text(ctx, `🌅 Day ${g.day} at ${g.spot.name} — the day's worth`, 640, 140, 30, '#ffd97a', 'center', 900);
    text(ctx, `${s.count} fish landed · ${s.kg} kg total · sold for 🪙 ${s.value}` +
      (s.best ? ` · best: ${s.best.name} (${s.best.kg} kg)` : ''), 640, 176, 19, '#dbe9f5', 'center', 600);
  } else {
    text(ctx, '🛒 Tackle Shop', 640, 140, 32, '#ffd97a', 'center', 900);
    text(ctx, 'Upgrade between casts — better gear, bigger fish.', 640, 176, 18, '#dbe9f5', 'center', 600);
  }
  text(ctx, `Your coins: 🪙 ${g.coins}`, 640, 206, 21, '#ffd97a', 'center', 800);
  SHOP.forEach((shop, i) => {
    const x = 232 + i * 292, y = 232, w = 268;
    panel(ctx, x, y, w, 330, 'rgba(255,255,255,0.06)');
    text(ctx, shop.name, x + w / 2, y + 34, 24, '#fff7e8', 'center', 800);
    text(ctx, TRACK_BLURB[shop.track], x + w / 2, y + 64, 13.5, '#bcd3e8', 'center', 600);
    shop.tiers.forEach((tier, ti) => {
      const ty = y + 96 + ti * 40;
      const owned = ti <= g.gear[shop.track];
      const isNext = ti === g.gear[shop.track] + 1;
      text(ctx, `${owned ? '✓' : isNext ? '›' : '·'} ${tier.name}`, x + 18, ty, 16,
        owned ? '#9fd8c9' : isNext ? '#ffd97a' : '#7d90a8', 'left', owned || isNext ? 700 : 600);
      text(ctx, tier.price ? `🪙 ${tier.price}` : 'start', x + w - 18, ty, 15, '#bcd3e8', 'right', 600);
    });
    const next = nextTier(g, shop.track);
    if (next) {
      button(ctx, buttons, `buy:${shop.track}`, x + 24, y + 262, w - 48, 46,
        `Buy next · 🪙 ${next.price}`,
        { fill: '#e07b2e', size: 17, disabled: g.coins < next.price });
    } else {
      text(ctx, '★ Best in the estuary ★', x + w / 2, y + 285, 17, '#ffd97a', 'center', 800);
    }
  });
  if (dayEnd) {
    button(ctx, buttons, 'nextDay', 490, 592, 300, 56, `Start day ${g.day + 1} →`, { fill: '#3fae7a', size: 21 });
    text(ctx, 'New spot, new weather, fresh school of fish.', 640, 672, 15, '#8fa5bd', 'center', 600);
  } else {
    button(ctx, buttons, 'close', 560, 592, 160, 48, 'Close (B)', { fill: '#256b8a' });
  }
}

function helpFooter(ctx, g) {
  if (g.overlay) return;
  text(ctx, '←/→ or mouse: aim · hold SPACE / press: charge & cast, set hook, reel · L log · B shop · M mute · R reduced motion',
    W / 2, 786, 14.5, 'rgba(230,246,255,0.75)', 'center', 600);
}

export function drawHud(ctx, g, buttons, opts) {
  topBar(ctx, g, buttons, opts.muted);
  messageBanner(ctx, g);
  if (!g.overlay) { powerMeter(ctx, g); tensionGauge(ctx, g); }
  caughtCard(ctx, g, opts.reduced);
  if (g.overlay === 'log') logOverlay(ctx, g, buttons);
  if (g.overlay === 'shop') shopOverlay(ctx, g, buttons);
  helpFooter(ctx, g);
}

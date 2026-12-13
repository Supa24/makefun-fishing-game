// The estuary at dawn: sky, mangroves, lantern pier, cross-section water
// with labelled depth zones, fish, bobber, line and the angler.
// Everything is drawn with paths — no image assets, works fully offline.
import { H, PIER_X, SURFACE_Y, W, ZONES } from './config.js';
import { depthY, PHASE } from './state.js';

const ROD_BASE = { x: 252, y: 218 };
export function rodTip(g) {
  const bend = g.phase === PHASE.REEL ? Math.min(46, g.tension * 38) : g.charging ? g.aimPower * 14 : 0;
  const ang = g.phase === PHASE.AIM ? g.aimAngle : -0.62;
  return { x: ROD_BASE.x + Math.cos(ang) * 150, y: ROD_BASE.y + Math.sin(ang) * 150 + bend };
}

function sky(ctx, g, t, reduced) {
  const [top, mid, low] = g.spot.sky;
  const grad = ctx.createLinearGradient(0, 0, 0, SURFACE_Y);
  grad.addColorStop(0, top); grad.addColorStop(0.62, mid); grad.addColorStop(1, low);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, SURFACE_Y);
  // low sun with a soft halo
  const sx = 1010, sy = SURFACE_Y - 66;
  const halo = ctx.createRadialGradient(sx, sy, 8, sx, sy, 190);
  halo.addColorStop(0, 'rgba(255,236,190,0.95)'); halo.addColorStop(0.25, 'rgba(255,205,140,0.55)');
  halo.addColorStop(1, 'rgba(255,205,140,0)');
  ctx.fillStyle = halo; ctx.fillRect(sx - 200, sy - 200, 400, 400);
  ctx.beginPath(); ctx.arc(sx, sy, 40, 0, 6.29); ctx.fillStyle = '#fff3d6'; ctx.fill();
  // drifting dawn clouds (still when reduced motion is on)
  ctx.fillStyle = 'rgba(255,240,225,0.5)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 317 + (reduced ? 0 : t * (4 + i * 2))) % (W + 260)) - 130;
    const cy = 52 + i * 34;
    for (const [dx, dy, r] of [[0, 0, 34], [38, 6, 26], [-38, 8, 24], [12, -12, 24]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, r * 1.7, r * 0.52, 0, 0, 6.29); ctx.fill();
    }
  }
  // distant mangrove ridge
  ctx.fillStyle = 'rgba(38,58,64,0.85)';
  ctx.beginPath(); ctx.moveTo(330, SURFACE_Y);
  for (let x = 330; x <= W; x += 46) ctx.lineTo(x, SURFACE_Y - 26 - 30 * Math.abs(Math.sin(x * 0.011 + 2)));
  ctx.lineTo(W, SURFACE_Y); ctx.closePath(); ctx.fill();
  // birds
  ctx.strokeStyle = 'rgba(40,44,70,0.8)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const bx = 560 + i * 130 + (reduced ? 0 : Math.sin(t * 0.4 + i) * 14);
    const by = 92 + (i % 2) * 30, flap = reduced ? 4 : Math.sin(t * 6 + i * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap); ctx.stroke();
  }
}

function water(ctx, g, t, reduced) {
  const grad = ctx.createLinearGradient(0, SURFACE_Y, 0, H);
  grad.addColorStop(0, '#3d8fa8'); grad.addColorStop(0.35, '#256b8a');
  grad.addColorStop(0.75, '#173f63'); grad.addColorStop(1, '#102a4a');
  ctx.fillStyle = grad; ctx.fillRect(0, SURFACE_Y, W, H - SURFACE_Y);
  // sun glitter path
  for (let i = 0; i < 22; i++) {
    const y = SURFACE_Y + 10 + i * 11;
    const wob = reduced ? 0 : Math.sin(t * 2.2 + i * 1.7) * 20;
    ctx.fillStyle = `rgba(255,224,160,${0.16 - i * 0.005})`;
    for (let s = 0; s < 3; s++) { // broken dashes, not a solid barcode
      const w = 26 + ((i * 37 + s * 53) % 60);
      ctx.fillRect(1010 - 90 + s * 74 + wob + ((i * 29) % 23), y, w, 3.2);
    }
  }
  // zone bands + labels (words, not just colour)
  for (const z of ZONES) {
    const y = depthY(z.to);
    if (z.to < 1) {
      ctx.strokeStyle = 'rgba(255,255,255,0.20)'; ctx.setLineDash([7, 9]); ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(392, y); ctx.lineTo(W - 14, y); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  const labelAt = [0.16, 0.5, 0.85];
  ZONES.forEach((z, i) => {
    ctx.font = '700 15px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(230,246,255,0.72)'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.fillText(z.name.toUpperCase(), W - 22, depthY(labelAt[i]));
  });
  // god rays
  ctx.fillStyle = 'rgba(190,235,255,0.055)';
  for (let i = 0; i < 4; i++) {
    const x = 560 + i * 190;
    ctx.beginPath(); ctx.moveTo(x, SURFACE_Y); ctx.lineTo(x + 70, SURFACE_Y);
    ctx.lineTo(x + 190, H); ctx.lineTo(x + 60, H); ctx.closePath(); ctx.fill();
  }
  // riverbed, rocks, weed
  ctx.fillStyle = '#0d2338';
  ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, H - 34);
  for (let x = 0; x <= W; x += 64) ctx.lineTo(x, H - 30 - 14 * Math.abs(Math.sin(x * 0.017)));
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(96,190,150,0.65)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 15; i++) {
    const x = 430 + i * 58, sway = reduced ? 0 : Math.sin(t * 1.4 + i * 1.3) * 7;
    ctx.beginPath(); ctx.moveTo(x, H - 26);
    ctx.quadraticCurveTo(x + sway, H - 66, x + sway * 1.8, H - 96 - (i % 3) * 16); ctx.stroke();
  }
  // surface wave line + foam flecks
  ctx.strokeStyle = 'rgba(255,248,230,0.9)'; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = SURFACE_Y + (reduced ? 0 : Math.sin(x * 0.045 + t * 2.6) * 2.6);
    x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  // bubbles rising from the deep
  if (!reduced) {
    ctx.strokeStyle = 'rgba(210,240,255,0.5)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 18; i++) {
      const x = 470 + ((i * 149) % 740);
      const y = H - 40 - ((t * (16 + (i % 5) * 5) + i * 97) % 400);
      ctx.beginPath(); ctx.arc(x + Math.sin(t * 3 + i) * 4, y, 2.4 + (i % 3), 0, 6.29); ctx.stroke();
    }
  }
}

function lantern(ctx, x, y, t, i, reduced) {
  const sway = reduced ? 0 : Math.sin(t * 1.3 + i * 1.7) * 3;
  const glow = ctx.createRadialGradient(x + sway, y, 2, x + sway, y, 46);
  glow.addColorStop(0, 'rgba(255,196,96,0.75)'); glow.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = glow; ctx.fillRect(x + sway - 48, y - 48, 96, 96);
  ctx.fillStyle = i % 2 ? '#e4572e' : '#f2a03d';
  ctx.beginPath(); ctx.ellipse(x + sway, y, 13, 16, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(120,40,10,0.55)'; ctx.lineWidth = 1.4;
  for (const dx of [-7, 0, 7]) {
    ctx.beginPath(); ctx.ellipse(x + sway, y, Math.abs(dx) + 2, 16, 0, 0, 6.29); ctx.stroke();
  }
  ctx.fillStyle = '#7a3b12'; ctx.fillRect(x + sway - 6, y - 19, 12, 5); ctx.fillRect(x + sway - 6, y + 14, 12, 5);
  ctx.strokeStyle = '#c73e1d'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + sway, y + 19); ctx.lineTo(x + sway, y + 30); ctx.stroke();
}

function pier(ctx, g, t, reduced) {
  // posts into the water
  ctx.fillStyle = '#4a3220';
  for (const x of [36, 130, 224, 318]) ctx.fillRect(x, SURFACE_Y - 6, 17, 190);
  ctx.fillStyle = 'rgba(20,40,60,0.35)';
  for (const x of [36, 130, 224, 318]) ctx.fillRect(x, SURFACE_Y + 4, 17, 182);
  // deck planks
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? '#7d5732' : '#8a6338';
    ctx.fillRect(6 + i * 42, SURFACE_Y - 22, 40, 18);
  }
  ctx.fillStyle = '#5d3f22'; ctx.fillRect(0, SURFACE_Y - 6, 392, 7);
  // lantern poles + string
  ctx.fillStyle = '#3d2a18';
  ctx.fillRect(48, 118, 9, SURFACE_Y - 140); ctx.fillRect(352, 128, 9, SURFACE_Y - 150);
  ctx.strokeStyle = 'rgba(40,30,20,0.85)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(52, 122);
  ctx.quadraticCurveTo(205, 176, 356, 132); ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const u = (i + 0.5) / 6;
    const x = (1 - u) * (1 - u) * 52 + 2 * (1 - u) * u * 205 + u * u * 356;
    const y = (1 - u) * (1 - u) * 122 + 2 * (1 - u) * u * 176 + u * u * 132;
    ctx.strokeStyle = 'rgba(40,30,20,0.8)';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 12); ctx.stroke();
    lantern(ctx, x, y + 30, t, i, reduced);
  }
  // crate, bucket, coiled rope
  ctx.fillStyle = '#96683a'; ctx.fillRect(58, SURFACE_Y - 62, 52, 40);
  ctx.strokeStyle = '#6e4a26'; ctx.lineWidth = 3; ctx.strokeRect(58, SURFACE_Y - 62, 52, 40);
  ctx.beginPath(); ctx.moveTo(58, SURFACE_Y - 62); ctx.lineTo(110, SURFACE_Y - 22);
  ctx.moveTo(110, SURFACE_Y - 62); ctx.lineTo(58, SURFACE_Y - 22); ctx.stroke();
  ctx.fillStyle = '#b8c4cc';
  ctx.beginPath(); ctx.moveTo(122, SURFACE_Y - 56); ctx.lineTo(158, SURFACE_Y - 56);
  ctx.lineTo(152, SURFACE_Y - 22); ctx.lineTo(128, SURFACE_Y - 22); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3d8fa8'; ctx.fillRect(124, SURFACE_Y - 56, 32, 7);
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(316, SURFACE_Y - 26, 24, 8, 0, 0, 6.29); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(316, SURFACE_Y - 31, 17, 6, 0, 0, 6.29); ctx.stroke();
}

function angler(ctx, g, t, reduced) {
  const x = PIER_X, feet = SURFACE_Y - 22;
  const bob = reduced ? 0 : Math.sin(t * 1.8) * 1.6;
  const lean = g.phase === PHASE.REEL ? Math.min(0.22, g.tension * 0.16) : g.charging ? -g.aimPower * 0.1 : 0;
  ctx.save(); ctx.translate(x, feet); ctx.rotate(-lean);
  // legs + boots
  ctx.strokeStyle = '#31456b'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -62); ctx.lineTo(-13, -4); ctx.moveTo(2, -62); ctx.lineTo(17, -4); ctx.stroke();
  ctx.fillStyle = '#26303e'; ctx.fillRect(-24, -9, 22, 9); ctx.fillRect(8, -9, 24, 9);
  // coat
  ctx.fillStyle = '#e4572e';
  ctx.beginPath(); ctx.moveTo(-17, -58); ctx.quadraticCurveTo(-21, -112, -6, -124);
  ctx.lineTo(14, -124); ctx.quadraticCurveTo(24, -96, 19, -58); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c73e1d'; ctx.fillRect(-17, -70, 38, 9); // belt
  // head + straw hat
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(4, -138 + bob * 0.3, 14, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath(); ctx.ellipse(4, -148 + bob * 0.3, 27, 7, -0.08, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(4, -154 + bob * 0.3, 15, 9, 0, 3.14, 6.29); ctx.fill();
  ctx.fillStyle = '#b8546e'; ctx.fillRect(-11, -152 + bob * 0.3, 30, 5);
  // arms to the rod grip
  ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(10, -112); ctx.lineTo(38, -84); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -104); ctx.lineTo(30, -72); ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(40, -82, 7, 0, 6.29); ctx.fill();
  ctx.restore();
  // rod (bends under tension) + reel
  const tip = rodTip(g);
  ctx.strokeStyle = '#5d3f22'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ROD_BASE.x - 26, ROD_BASE.y + 26);
  ctx.quadraticCurveTo(ROD_BASE.x + 66, ROD_BASE.y - 66, tip.x, tip.y); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,210,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(ROD_BASE.x - 26, ROD_BASE.y + 24);
  ctx.quadraticCurveTo(ROD_BASE.x + 66, ROD_BASE.y - 68, tip.x, tip.y); ctx.stroke();
  ctx.fillStyle = '#31456b'; ctx.beginPath(); ctx.arc(ROD_BASE.x + 2, ROD_BASE.y + 14, 10, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(ROD_BASE.x + 2, ROD_BASE.y + 14, 4, 0, 6.29); ctx.fill();
  return tip;
}

export function drawFish(ctx, f, t, reduced, alpha = 1) {
  const sp = f.sp, y = depthY(f.depth);
  const wig = reduced ? 0 : Math.sin(t * 7 + f.phase) * 0.16;
  ctx.save(); ctx.translate(f.x, y); ctx.scale(f.dir, 1); ctx.globalAlpha = alpha;
  if (sp.glow) {
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, sp.len * 0.95);
    glow.addColorStop(0, 'rgba(255,220,130,0.5)'); glow.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = glow; ctx.fillRect(-sp.len, -sp.len * 0.7, sp.len * 2, sp.len * 1.4);
  }
  const L = sp.len, Hh = sp.eel ? L * 0.16 : L * 0.34;
  // tail
  ctx.fillStyle = sp.fin;
  ctx.save(); ctx.translate(-L * 0.42, 0); ctx.rotate(wig);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-L * 0.3, -Hh * 0.85);
  ctx.quadraticCurveTo(-L * 0.2, 0, -L * 0.3, Hh * 0.85); ctx.closePath(); ctx.fill();
  ctx.restore();
  // body
  const grad = ctx.createLinearGradient(0, -Hh, 0, Hh);
  grad.addColorStop(0, sp.body); grad.addColorStop(1, sp.fin);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-L * 0.45, 0);
  ctx.quadraticCurveTo(-L * 0.1, -Hh, L * 0.28, -Hh * 0.72);
  ctx.quadraticCurveTo(L * 0.52, -Hh * 0.25, L * 0.52, 0);
  ctx.quadraticCurveTo(L * 0.52, Hh * 0.25, L * 0.28, Hh * 0.72);
  ctx.quadraticCurveTo(-L * 0.1, Hh, -L * 0.45, 0);
  ctx.fill();
  // dorsal + pectoral fins
  ctx.fillStyle = sp.fin;
  ctx.beginPath(); ctx.moveTo(-L * 0.12, -Hh * 0.82);
  ctx.quadraticCurveTo(L * 0.05, -Hh * 1.45, L * 0.2, -Hh * 0.7); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.translate(L * 0.08, Hh * 0.35); ctx.rotate(0.6 + wig);
  ctx.beginPath(); ctx.ellipse(0, Hh * 0.3, L * 0.13, Hh * 0.42, 0.5, 0, 6.29); ctx.fill(); ctx.restore();
  if (sp.spots) {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (const [dx, dy, r] of [[-0.2, -0.2, 0.09], [0.02, 0.25, 0.07], [0.18, -0.3, 0.06], [-0.32, 0.3, 0.06]]) {
      ctx.beginPath(); ctx.arc(dx * L, dy * Hh * 2, r * L * 0.5, 0, 6.29); ctx.fill();
    }
  }
  if (sp.whiskers) {
    ctx.strokeStyle = sp.fin; ctx.lineWidth = 2.4;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(L * 0.48, s * Hh * 0.2);
      ctx.quadraticCurveTo(L * 0.72, s * Hh * 0.55, L * 0.8, s * Hh * 0.15); ctx.stroke();
    }
  }
  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(20,40,60,0.35)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(L * 0.3, 0, Hh * 0.62, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(L * 0.38, -Hh * 0.28, Math.max(3.4, L * 0.055), 0, 6.29); ctx.fill();
  ctx.fillStyle = '#14202e'; ctx.beginPath(); ctx.arc(L * 0.4, -Hh * 0.28, Math.max(1.9, L * 0.03), 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,60,0.6)';
  ctx.beginPath(); ctx.arc(L * 0.5, Hh * 0.12, L * 0.05, 0.4, 2.4); ctx.stroke();
  ctx.restore();
}

function lineAndBobber(ctx, g, tip, t, reduced) {
  const b = g.bobber;
  if (g.phase === PHASE.AIM) {
    // dotted cast preview arc
    ctx.fillStyle = 'rgba(255,247,232,0.75)';
    const power = 260 + (g.charging ? g.aimPower : 0.55) * 420;
    let x = 268, y = 196, vx = Math.cos(g.aimAngle) * power, vy = Math.sin(g.aimAngle) * power;
    for (let i = 0; i < 46; i++) {
      vy += 620 * 0.045; x += vx * 0.045; y += vy * 0.045;
      if (y > SURFACE_Y) break;
      if (i % 2 === 0) { ctx.beginPath(); ctx.arc(x, y, 3, 0, 6.29); ctx.fill(); }
    }
    ctx.strokeStyle = 'rgba(255,247,232,0.85)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(268, 196); ctx.stroke();
    return;
  }
  if (!b && !g.hooked) return;
  const target = g.hooked
    ? { x: g.hooked.x + g.hooked.dir * g.hooked.sp.len * 0.5, y: depthY(g.hooked.depth) }
    : { x: b.x, y: b.y };
  const sag = g.phase === PHASE.REEL ? Math.max(2, 26 - g.tension * 26) : 34;
  ctx.strokeStyle = g.phase === PHASE.REEL && g.tension > 0.8 ? '#ff8a7a' : 'rgba(255,250,238,0.92)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + target.x) / 2, Math.max(tip.y, target.y) + sag, target.x, target.y);
  ctx.stroke();
  if (b && !g.hooked) {
    const dip = g.phase === PHASE.BITE ? 13 : g.phase === PHASE.WAIT ? Math.sin(t * 3.2) * 3 : 0;
    const by = b.y + dip;
    // ripples
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const r = 14 + i * 15 + (reduced ? 0 : (t * 22 + i * 14) % 15);
      ctx.globalAlpha = 0.55 - i * 0.16;
      ctx.beginPath(); ctx.ellipse(b.x, SURFACE_Y + 3, r, r * 0.24, 0, 0, 6.29); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // bobber: red top, white bottom, antenna — readable at a glance
    ctx.fillStyle = '#fff7e8'; ctx.beginPath(); ctx.arc(b.x, by, 11, 0, 3.14); ctx.fill();
    ctx.fillStyle = '#e4572e'; ctx.beginPath(); ctx.arc(b.x, by, 11, 3.14, 6.29); ctx.fill();
    ctx.strokeStyle = '#7a3b12'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(b.x, by - 10); ctx.lineTo(b.x, by - 26); ctx.stroke();
    ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(b.x, by - 29, 4.6, 0, 6.29); ctx.fill();
    // sinking rig line toward the lure depth
    if (g.phase === PHASE.WAIT || g.phase === PHASE.BITE) {
      ctx.strokeStyle = 'rgba(255,250,238,0.55)'; ctx.setLineDash([4, 6]);
      ctx.beginPath(); ctx.moveTo(b.x, by + 8); ctx.lineTo(b.x, depthY(b.sink)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#ffd97a';
      ctx.beginPath(); ctx.arc(b.x, depthY(b.sink), 5, 0, 6.29); ctx.fill();
    }
    if (g.phase === PHASE.BITE) {
      ctx.font = '900 54px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 8; ctx.strokeStyle = '#7a1f0d';
      ctx.strokeText('!', b.x, by - 72); ctx.fillStyle = '#ffd97a'; ctx.fillText('!', b.x, by - 72);
    }
  }
  if (g.hooked) { // splash ring where the fish fights near the top
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2.4;
    const r = 20 + (reduced ? 0 : Math.sin(t * 9) * 5);
    ctx.beginPath(); ctx.ellipse(g.hooked.x, SURFACE_Y + 3, r + 16, 8, 0, 0, 6.29); ctx.stroke();
  }
}

function rain(ctx, g, t, reduced) {
  if (!g.weather.rain || reduced) return;
  ctx.strokeStyle = 'rgba(220,240,255,0.4)'; ctx.lineWidth = 1.6;
  const n = Math.floor(90 * g.weather.rain);
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const x = (i * 173 + t * 260) % W;
    const y = (i * 211 + t * 620) % SURFACE_Y;
    ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 17);
  }
  ctx.stroke();
}

export function drawScene(ctx, g, reduced) {
  const t = g.time;
  sky(ctx, g, t, reduced);
  water(ctx, g, t, reduced);
  for (const f of g.fish) if (!f.hooked) drawFish(ctx, f, t, reduced, 0.92);
  pier(ctx, g, t, reduced);
  const tip = angler(ctx, g, t, reduced);
  if (g.hooked) drawFish(ctx, g.hooked, t, reduced, 1);
  lineAndBobber(ctx, g, tip, t, reduced);
  rain(ctx, g, t, reduced);
}

// Boot and the one loop. Fixed 1/60 s logic steps, canvas scaled to fit
// while keeping the 1280x800 design space. ?seed=N fixes the estuary;
// ?shot=cover|cast|log|shop stages a deterministic scene for screenshots.
import { BEST_KEY, H, W } from './config.js';
import { createRandom } from './random.js';
import {
  buy, createGame, nextDay, PHASE, releaseCast, setHook, startCharge, update,
} from './state.js';
import { createInput, hitButton } from './input.js';
import { drawScene } from './scene.js';
import { drawHud } from './hud.js';
import { stageShot } from './shots.js';
import { isMuted, playCue, setMuted } from './audio.js';

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const g = createGame(createRandom(seed));
let reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
let buttons = [];
let view = { scale: 1, ox: 0, oy: 0 };

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  view.scale = Math.min(canvas.width / W, canvas.height / H);
  view.ox = (canvas.width - W * view.scale) / 2;
  view.oy = (canvas.height - H * view.scale) / 2;
}
window.addEventListener('resize', resize);
resize();

function toDesign(cx, cy) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  return { x: (cx * dpr - view.ox) / view.scale, y: (cy * dpr - view.oy) / view.scale };
}

function draw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0d1626'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  drawScene(ctx, g, reduced);
  buttons = [];
  drawHud(ctx, g, buttons, { muted: isMuted(), reduced });
  ctx.restore();
}

function announce() {
  const line = g.message || `Day ${g.day}, ${g.castsLeft} casts left, ${g.stats.caught} fish caught.`;
  if (status.textContent !== line) status.textContent = line;
}

function saveBest() {
  try {
    const prev = Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
    if (g.totalEarned > prev) window.localStorage.setItem(BEST_KEY, String(g.totalEarned));
  } catch { /* storage may be off; the day still counts */ }
}

function handleButton(id) {
  if (id === 'log') g.overlay = g.overlay === 'log' ? null : 'log';
  else if (id === 'shop') g.overlay = g.overlay === 'shop' ? null : 'shop';
  else if (id === 'close') g.overlay = null;
  else if (id === 'nextDay') { saveBest(); nextDay(g); }
  else if (id.startsWith('buy:')) buy(g, id.slice(4));
}

if (shot) {
  stageShot(shot, g);
  let painted = 0;
  const paint = () => {
    draw(); painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
} else {
  const input = createInput(canvas, toDesign);
  let last = performance.now(), acc = 0;
  const STEP = 1 / 60;

  function frame(now) {
    acc += Math.min(0.25, (now - last) / 1000);
    last = now;
    // aim: mouse position or arrow keys
    let aimDelta = 0;
    if (input.keys.has('ArrowLeft') || input.keys.has('KeyA')) aimDelta -= 1.1;
    if (input.keys.has('ArrowRight') || input.keys.has('KeyD')) aimDelta += 1.1;
    if (input.pointer && g.phase === PHASE.AIM && !input.holding) {
      const dx = input.pointer.x - 268, dy = input.pointer.y - 196;
      if (dx > 30) g.aimAngle = Math.max(-1.25, Math.min(-0.18, Math.atan2(dy, dx)));
    }
    if (input.pressed) {
      input.pressed = false;
      const hit = input.pointer ? hitButton(buttons, input.pointer.x, input.pointer.y) : null;
      if (hit) { handleButton(hit.id); input.holding = false; }
      else if (g.overlay) { /* clicks on a panel do nothing */ }
      else if (g.phase === PHASE.BITE) setHook(g);
      else if (g.phase === PHASE.CAUGHT || g.phase === PHASE.LOST) g.phaseT = Math.min(g.phaseT, 0.05);
      else if (g.phase === PHASE.AIM) startCharge(g);
    }
    if (!input.holding && g.charging) releaseCast(g);
    while (acc >= STEP) {
      update(g, STEP, { holding: input.holding, aimDelta });
      acc -= STEP;
    }
    for (const cue of g.events.splice(0)) playCue(cue);
    draw();
    announce();
    requestAnimationFrame(frame);
  }
  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyL') handleButton('log');
    else if (e.code === 'KeyB') handleButton('shop');
    else if (e.code === 'KeyM') setMuted(!isMuted());
    else if (e.code === 'KeyR') reduced = !reduced;
    else if (e.code === 'Escape') g.overlay = null;
    else if (e.code === 'KeyN' && g.phase === PHASE.DAY_END) handleButton('nextDay');
  });
  requestAnimationFrame(frame);
}

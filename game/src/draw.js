// Shared canvas helpers for the scene and HUD painters.
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function panel(ctx, x, y, w, h, fill = 'rgba(16,24,40,0.88)') {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4;
  rr(ctx, x, y, w, h, 16); ctx.fillStyle = fill; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(255,217,160,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}
export function text(ctx, str, x, y, size = 20, colour = '#fff7e8', align = 'left', weight = 600) {
  ctx.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
  ctx.fillStyle = colour; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
export function button(ctx, buttons, id, x, y, w, h, label, opts = {}) {
  const { fill = '#e07b2e', fg = '#fff7e8', size = 19, disabled = false } = opts;
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = disabled ? 'rgba(120,130,150,0.5)' : fill; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, size, disabled ? '#cfd6e4' : fg, 'center', 700);
  if (!disabled) buttons.push({ id, x, y, w, h });
}
export const lerp = (a, b, t) => a + (b - a) * t;

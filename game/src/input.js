// Keyboard + mouse + touch, unified into intents main.js consumes.
// Press-and-hold is the one verb: charge a cast, set the hook, reel.
export function createInput(canvas, toDesign) {
  const input = {
    holding: false, aimDelta: 0, pointer: null,
    pressed: false, // edge: true for one frame after a press
    keys: new Set(),
  };
  const press = (x, y) => { input.holding = true; input.pressed = true; input.pointer = { x, y }; };
  const release = () => { input.holding = false; };

  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture?.(e.pointerId);
    const p = toDesign(e.clientX, e.clientY);
    press(p.x, p.y);
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = toDesign(e.clientX, e.clientY);
    input.pointer = p;
  });
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    input.keys.add(e.code);
    if (e.code === 'Space' || e.code === 'Enter') { press(0, 0); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    input.keys.delete(e.code);
    if (e.code === 'Space' || e.code === 'Enter') release();
  });
  window.addEventListener('blur', release);
  return input;
}

// Clickable rectangles registered by the renderer each frame (buttons).
export function hitButton(buttons, x, y) {
  return buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) ?? null;
}

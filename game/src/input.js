// Keyboard and mouse input for DERBY DAY, sampled once per animation frame.
export const input = {
  keys: new Set(), pressed: new Set(), mouseX: 640, mouseY: 360, mouseDown: false,
  rightDown: false, aimActive: false,
};
export function installInput(canvas) {
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (!input.keys.has(key)) input.pressed.add(key);
    input.keys.add(key);
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => input.keys.delete(event.key.toLowerCase()));
  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = (event.clientX - rect.left) * (canvas.width / rect.width);
    input.mouseY = (event.clientY - rect.top) * (canvas.height / rect.height);
    input.aimActive = true;
  });
  canvas.addEventListener('mousedown', (event) => {
    if (event.button === 0) { input.mouseDown = true; input.pressed.add('mouse-pass'); }
    if (event.button === 2) { input.rightDown = true; input.pressed.add('mouse-shoot'); }
  });
  window.addEventListener('mouseup', (event) => {
    if (event.button === 0) input.mouseDown = false;
    if (event.button === 2) { input.rightDown = false; input.pressed.add('mouse-shoot-release'); }
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
}
export function moveVector() {
  let x = 0, y = 0;
  if (input.keys.has('a') || input.keys.has('arrowleft')) x -= 1;
  if (input.keys.has('d') || input.keys.has('arrowright')) x += 1;
  if (input.keys.has('w') || input.keys.has('arrowup')) y -= 1;
  if (input.keys.has('s') || input.keys.has('arrowdown')) y += 1;
  const len = Math.hypot(x, y) || 1;
  return { x: x / len, y: y / len, active: x !== 0 || y !== 0 };
}
export function wasPressed(key) { return input.pressed.has(key); }
export function endInputFrame() { input.pressed.clear(); }

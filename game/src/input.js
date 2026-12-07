// Keyboard and mouse input. Movement is WASD/arrows, Shift sprints,
// J passes, K threads a through ball, L charges a curving shot,
// Space calls the press, Q switches player, P pauses, R restarts.
// The mouse aims passes and shots; clicking passes toward the cursor.

import { VIEW_W, VIEW_H } from "./config.js";

export const keys = new Set();
export const pressed = new Set();   // edge-triggered, cleared each frame
export const mouse = { x: VIEW_W * 0.7, y: VIEW_H * 0.5, down: false, clicked: false };

const GAME_KEYS = new Set([
  "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space",
  "KeyW", "KeyA", "KeyS", "KeyD", "KeyJ", "KeyK", "KeyL", "KeyQ",
  "KeyP", "KeyR", "Enter", "ShiftLeft", "ShiftRight",
]);

export function installInput(canvas) {
  window.addEventListener("keydown", (event) => {
    if (GAME_KEYS.has(event.code)) event.preventDefault();
    if (!keys.has(event.code)) pressed.add(event.code);
    keys.add(event.code);
  });
  window.addEventListener("keyup", (event) => keys.delete(event.code));
  window.addEventListener("blur", () => keys.clear());

  canvas.addEventListener("mousemove", (event) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * VIEW_W;
    mouse.y = ((event.clientY - rect.top) / rect.height) * VIEW_H;
  });
  canvas.addEventListener("mousedown", () => { mouse.down = true; mouse.clicked = true; });
  window.addEventListener("mouseup", () => { mouse.down = false; });
  canvas.addEventListener("contextmenu", (event) => event.preventDefault());
}

export function moveVector() {
  let x = 0;
  let y = 0;
  if (keys.has("KeyA") || keys.has("ArrowLeft")) x -= 1;
  if (keys.has("KeyD") || keys.has("ArrowRight")) x += 1;
  if (keys.has("KeyW") || keys.has("ArrowUp")) y -= 1;
  if (keys.has("KeyS") || keys.has("ArrowDown")) y += 1;
  const len = Math.hypot(x, y);
  if (len > 0) { x /= len; y /= len; }
  return { x, y };
}

export function sprintHeld() {
  return keys.has("ShiftLeft") || keys.has("ShiftRight");
}

export function endFrameInput() {
  pressed.clear();
  mouse.clicked = false;
}

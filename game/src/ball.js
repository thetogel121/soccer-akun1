// Ball physics: rolling friction on a wet pitch, rising shots, spin and trail.
import { PITCH, clamp } from './config.js';

export function makeBall() {
  return { x: 0, y: 0, vx: 0, vy: 0, z: 0, vz: 0, owner: null, intended: null,
    shotBy: -1, spin: 0, trail: [], lastTouch: -1, passFromX: 0, passTeam: -1 };
}
export function resetBallToCentre(state) {
  const b = state.ball;
  b.x = PITCH.x + PITCH.w / 2; b.y = PITCH.y + PITCH.h / 2;
  b.vx = 0; b.vy = 0; b.z = 0; b.vz = 0; b.owner = null; b.intended = null; b.trail = []; b.shotBy = -1;
}
export function strikeBall(state, from, vx, vy, vz = 0) {
  const b = state.ball;
  b.owner = null; b.vx = vx; b.vy = vy; b.vz = vz; b.lastTouch = from.team;
  b.spin = clamp(vy * 0.004, -3, 3);
}
export function updateBall(state, dt) {
  const b = state.ball;
  if (b.owner) {
    const o = b.owner;
    const dribble = 15 + Math.min(10, o.speedNow * 0.05);
    b.x += ((o.x + o.face * dribble) - b.x) * Math.min(1, dt * 14);
    b.y += ((o.y + 17) - b.y) * Math.min(1, dt * 14);
    b.z = 0; b.trail.length = 0;
    return;
  }
  b.x += b.vx * dt; b.y += b.vy * dt;
  b.z += b.vz * dt; b.vz -= 620 * dt;
  if (b.z <= 0) { b.z = 0; b.vz = Math.abs(b.vz) > 90 ? -b.vz * 0.42 : 0; }
  const friction = b.z > 2 ? 0.25 : 1.15; // wet grass skids, then grips
  const damp = Math.exp(-friction * dt);
  b.vx *= damp; b.vy *= damp;
  b.spin *= Math.exp(-0.7 * dt);
  b.vy += b.spin * 26 * dt; // curl on a struck shot
  if (Math.hypot(b.vx, b.vy) > 240 || b.z > 8) {
    b.trail.push([b.x, b.y, b.z]);
    if (b.trail.length > 16) b.trail.shift();
  } else if (b.trail.length) b.trail.shift();
}
export function ballSpeed(ball) { return Math.hypot(ball.vx, ball.vy); }

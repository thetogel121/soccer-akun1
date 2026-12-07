// Player locomotion: acceleration toward a target point, sprinting that
// drains and recovers stamina, facing, and the run-cycle phase the
// renderer uses for leg swing. Keepers move on their line in ai.js.

import { PITCH_W, PITCH_H, PLAYER_SPEED, SPRINT_SPEED, clamp } from "./config.js";
import { W } from "./world.js";

export function movePlayerToward(player, targetX, targetY, dt, urgency) {
  const dx = targetX - player.x;
  const dy = targetY - player.y;
  const distance = Math.hypot(dx, dy);
  const tired = player.stamina < 0.18;
  let speed = PLAYER_SPEED * urgency;
  if (urgency > 1.05 && !tired) speed = SPRINT_SPEED * Math.min(urgency, 1.18);
  if (tired) speed *= 0.72;
  if (distance > 4) {
    const step = Math.min(distance, speed * dt);
    player.vx = (dx / distance) * speed;
    player.vy = (dy / distance) * speed;
    player.x += (dx / distance) * step;
    player.y += (dy / distance) * step;
    player.faceX = dx / distance;
    player.faceY = dy / distance;
    player.runPhase += dt * (urgency > 1.05 ? 15 : 10.5);
    if (urgency > 1.05) player.stamina = clamp(player.stamina - dt * 0.16, 0, 1);
  } else {
    player.vx *= 0.7;
    player.vy *= 0.7;
  }
  player.stamina = clamp(player.stamina + dt * 0.055, 0, 1);
  player.x = clamp(player.x, 8, PITCH_W - 8);
  player.y = clamp(player.y, 10, PITCH_H - 10);
  if (player.kickAnim > 0) player.kickAnim -= dt * 3.2;
  if (player.diveAnim > 0) player.diveAnim -= dt * 1.6;
}

export function driveControlled(dt, move, sprinting) {
  const player = W.controlled;
  if (!player) return;
  const moving = move.x !== 0 || move.y !== 0;
  if (!moving) {
    player.vx *= 0.75;
    player.vy *= 0.75;
    player.stamina = clamp(player.stamina + dt * 0.09, 0, 1);
    if (player.kickAnim > 0) player.kickAnim -= dt * 3.2;
    return;
  }
  const canSprint = sprinting && player.stamina > 0.05;
  const speed = canSprint ? SPRINT_SPEED : PLAYER_SPEED;
  player.vx = move.x * speed;
  player.vy = move.y * speed;
  player.x = clamp(player.x + move.x * speed * dt, 8, PITCH_W - 8);
  player.y = clamp(player.y + move.y * speed * dt, 10, PITCH_H - 10);
  player.faceX = move.x;
  player.faceY = move.y;
  player.runPhase += dt * (canSprint ? 16 : 11);
  player.stamina = clamp(player.stamina + (canSprint ? -dt * 0.22 : dt * 0.04), 0, 1);
  if (player.kickAnim > 0) player.kickAnim -= dt * 3.2;
}

// Dribbling keeps the ball glued just ahead of the owner's boots, nudged
// further out at sprint speed so a heavy touch can be tackled.
export function dribbleBall(dt) {
  const owner = W.owner;
  if (!owner) return;
  const speed = Math.hypot(owner.vx, owner.vy);
  const lead = 20 + speed * 0.045;
  const tx = owner.x + owner.faceX * lead;
  const ty = owner.y + owner.faceY * lead;
  const ball = W.ball;
  ball.x += (tx - ball.x) * Math.min(1, dt * 14);
  ball.y += (ty - ball.y) * Math.min(1, dt * 14);
  ball.vx = owner.vx;
  ball.vy = owner.vy;
  ball.z = 0;
  ball.vz = 0;
  ball.spin = 0;
  ball.curve = 0;
  pushTrail();
}

export function pushTrail() {
  const ball = W.ball;
  ball.trail.unshift({ x: ball.x, y: ball.y, z: ball.z });
  if (ball.trail.length > 16) ball.trail.pop();
}

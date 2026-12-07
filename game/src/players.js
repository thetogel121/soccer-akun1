// Player movement, sprinting and stamina drain/recovery for both teams.
import { PITCH, clamp } from './config.js';

export function movePlayerToward(player, targetX, targetY, speed, dt) {
  const dx = targetX - player.x, dy = targetY - player.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 0.25) { player.vx = 0; player.vy = 0; return dist; }
  const step = Math.min(dist, speed * dt);
  player.vx = (dx / dist) * speed; player.vy = (dy / dist) * speed;
  player.x += (dx / dist) * step; player.y += (dy / dist) * step;
  if (Math.abs(dx) > 0.4) player.facing = dx > 0 ? 1 : -1;
  player.runPhase += dt * speed * 1.15;
  keepOnPitch(player);
  return dist;
}

export function movePlayerBy(player, dirX, dirY, speed, dt) {
  player.vx = dirX * speed; player.vy = dirY * speed;
  player.x += dirX * speed * dt; player.y += dirY * speed * dt;
  if (Math.abs(dirX) > 0.2) player.facing = dirX > 0 ? 1 : -1;
  player.runPhase += dt * speed * 1.2;
  keepOnPitch(player);
}

function keepOnPitch(player) {
  player.x = clamp(player.x, 1.2, PITCH.length - 1.2);
  player.y = clamp(player.y, 1.2, PITCH.width - 1.2);
}

export function updateStamina(world, dt) {
  for (const player of world.players) {
    const running = Math.hypot(player.vx, player.vy);
    if (running > 15) player.stamina = clamp(player.stamina - dt * 0.16, 0.12, 1);
    else player.stamina = clamp(player.stamina + dt * 0.055, 0.12, 1);
    player.kickTimer = Math.max(0, player.kickTimer - dt);
    player.diveTimer = Math.max(0, player.diveTimer - dt);
  }
  world.teamStamina = clamp(world.teamStamina + dt * 0.03, 0, 1);
}

export function sprintSpeed(player, base) {
  return base * (0.72 + 0.5 * player.stamina);
}

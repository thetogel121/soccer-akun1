// Eleven articulated players per side: formation homes, stamina, poses, movement.
import { PITCH, FORMATION, TEAMS, SKIN_TONES, HAIR_COLOURS, clamp } from './config.js';

export function makeTeamPlayers(team) {
  return FORMATION.map((slot, i) => ({
    team, index: team * 11 + i, num: slot.num, role: slot.role,
    homeFx: slot.fx, homeFy: slot.fy, x: 0, y: 0, vx: 0, vy: 0,
    face: TEAMS[team].dir, phase: i * 0.9 + team * 2.1, speedNow: 0,
    stamina: 1, pose: 'idle', poseTimer: 0, skin: SKIN_TONES[(i + team * 3) % SKIN_TONES.length],
    hair: HAIR_COLOURS[(i * 2 + team) % HAIR_COLOURS.length], kickCooldown: 0,
  }));
}
export function homePosition(player) {
  const dir = TEAMS[player.team].dir;
  const fx = dir > 0 ? player.homeFx : 1 - player.homeFx;
  return { x: PITCH.x + fx * PITCH.w, y: PITCH.y + player.homeFy * PITCH.h };
}
export function placeAtFormation(players) {
  for (const p of players) {
    const home = homePosition(p);
    p.x = home.x; p.y = home.y; p.vx = 0; p.vy = 0; p.pose = 'idle'; p.face = TEAMS[p.team].dir;
  }
}
// Move toward a target with acceleration, stamina drain on sprints and pose updates.
export function movePlayerToward(player, tx, ty, dt, effort = 1) {
  const dx = tx - player.x, dy = ty - player.y;
  const d = Math.hypot(dx, dy);
  const topSpeed = (player.role === 'GK' ? 150 : 205) * effort * (0.72 + 0.28 * player.stamina);
  if (d > 4) {
    const want = Math.min(topSpeed, d * 4);
    player.vx += ((dx / d) * want - player.vx) * Math.min(1, dt * 7);
    player.vy += ((dy / d) * want - player.vy) * Math.min(1, dt * 7);
    if (Math.abs(dx) > 6) player.face = dx > 0 ? 1 : -1;
  } else { player.vx *= 0.8; player.vy *= 0.8; }
  player.x = clamp(player.x + player.vx * dt, PITCH.x - 26, PITCH.x + PITCH.w + 26);
  player.y = clamp(player.y + player.vy * dt, PITCH.y - 8, PITCH.y + PITCH.h + 14);
  player.speedNow = Math.hypot(player.vx, player.vy);
  player.phase += dt * (4 + player.speedNow * 0.055);
  if (effort > 1.12 && player.speedNow > 120) player.stamina = clamp(player.stamina - dt * 0.045, 0.25, 1);
  else player.stamina = clamp(player.stamina + dt * 0.012, 0.25, 1);
  if (player.poseTimer > 0) player.poseTimer -= dt;
  else if (player.speedNow > 26) player.pose = 'run';
  else player.pose = 'idle';
  if (player.kickCooldown > 0) player.kickCooldown -= dt;
}
export function setPose(player, pose, seconds = 0.55) { player.pose = pose; player.poseTimer = seconds; }
export function nearestPlayer(players, x, y, team = -1, excludeGk = false) {
  let best = null, bestD = Infinity;
  for (const p of players) {
    if (team >= 0 && p.team !== team) continue;
    if (excludeGk && p.role === 'GK') continue;
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bestD) { bestD = d; best = p; }
  }
  return best;
}
export function depthScale(player) {
  // Big articulated figures: roughly 64px tall at the far touchline, 88px near.
  return 1.04 + clamp((player.y - PITCH.y) / PITCH.h, 0, 1) * 0.48;
}

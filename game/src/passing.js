// Passing: the ball visibly travels to a teammate; triangles build momentum.
import { distance } from './config.js';
import { setTicker } from './world.js';
import { playKick } from './audio.js';

export function bestPassTarget(world, passer, aimX, aimY) {
  let best = null, bestScore = -Infinity;
  for (const mate of world.players) {
    if (mate.team !== passer.team || mate === passer || mate.role === 'GK') continue;
    const toMate = Math.atan2(mate.y - passer.y, mate.x - passer.x);
    const toAim = Math.atan2(aimY - passer.y, aimX - passer.x);
    let angleGap = Math.abs(toMate - toAim);
    if (angleGap > Math.PI) angleGap = Math.PI * 2 - angleGap;
    const forwardBonus = passer.team === 0 ? mate.x - passer.x : passer.x - mate.x;
    const score = -angleGap * 26 + forwardBonus * 0.55 - distance(passer.x, passer.y, mate.x, mate.y) * 0.12;
    if (score > bestScore) { bestScore = score; best = mate; }
  }
  return best;
}

export function playPass(world, passer, aimX, aimY, throughBall = false) {
  const target = bestPassTarget(world, passer, aimX, aimY);
  if (!target) return false;
  const lead = throughBall ? 9 + world.momentum * 8 : 2.2;
  const dirX = passer.team === 0 ? 1 : -1;
  const destX = target.x + dirX * lead * (throughBall ? 1 : 0.25);
  const destY = target.y + (target.y - passer.y) * 0.08;
  launchBall(world, passer, destX, destY, throughBall ? 34 : 27, 0);
  world.stats.passes[passer.team]++;
  if (passer.team === 0) {
    world.momentum = Math.min(1, world.momentum + (throughBall ? 0.05 : 0.11));
    setTicker(world, throughBall
      ? 'Through ball! Split the defence — the striker is racing onto it!'
      : 'Crisp passing triangle — Rovers are building momentum.');
  }
  return true;
}

export function launchBall(world, kicker, destX, destY, speed, lift) {
  const ball = world.ball;
  const dx = destX - ball.x, dy = destY - ball.y;
  const dist = Math.hypot(dx, dy) || 1;
  ball.owner = null;
  kicker.hasBall = false;
  kicker.kickTimer = 0.32;
  ball.vx = (dx / dist) * speed;
  ball.vy = (dy / dist) * speed;
  ball.vz = lift;
  ball.lastTouch = kicker.team;
  playKick(Math.min(1, speed / 42));
}

// Passing: short passes that travel to a team-mate's feet, and through
// balls threaded into space ahead of a runner. Completed passes build
// momentum, which makes the next through ball sharper — forming attacks
// beats chasing the ball.

import { PASS_SPEED, THROUGH_SPEED, PITCH_W, clamp, angleTo, dist } from "./config.js";
import { W, say, cue } from "./world.js";
import { strikeBall } from "./ball.js";

function bestTeamMate(passer, aimAngle, through) {
  let best = null;
  let bestScore = -Infinity;
  for (const p of W.players) {
    if (p.team !== passer.team || p === passer || p.role === "keeper") continue;
    const angle = angleTo(passer.x, passer.y, p.x, p.y);
    let diff = Math.abs(angle - aimAngle);
    if (diff > Math.PI) diff = Math.PI * 2 - diff;
    const forward = (p.x - passer.x) * (passer.team === 0 ? 1 : -1);
    const score = -diff * 2.4 + forward / 420 - dist(passer.x, passer.y, p.x, p.y) / 900
      + (through && p.role === "forward" ? 0.7 : 0);
    if (score > bestScore) { bestScore = score; best = p; }
  }
  return best;
}

export function playPass(passer, aimAngle) {
  const mate = bestTeamMate(passer, aimAngle, false);
  if (!mate) return;
  const lead = 0.32;
  const tx = mate.x + mate.vx * lead;
  const ty = mate.y + mate.vy * lead;
  const angle = angleTo(passer.x, passer.y, tx, ty);
  const speed = clamp(dist(passer.x, passer.y, tx, ty) * 2.5, 330, PASS_SPEED + 140);
  passer.kickAnim = 1;
  W.ball.passTarget = mate;
  W.lastTouchTeam = passer.team;
  W.stats.passes[passer.team] += 1;
  strikeBall(W.ball.x, W.ball.y, angle, speed, 26, 0);
  cue("pass");
  if (passer.team === 0) {
    W.momentum = clamp(W.momentum + 0.035, 0.05, 0.95);
    W.controlled = mate;
  }
}

export function playThroughBall(passer, aimAngle) {
  const mate = bestTeamMate(passer, aimAngle, true);
  if (!mate) return;
  const dir = passer.team === 0 ? 1 : -1;
  const sharpness = passer.team === 0 ? 0.75 + W.momentum * 0.55 : 1;
  const tx = clamp(mate.x + dir * 150 * sharpness, 40, PITCH_W - 40);
  const ty = mate.y + (mate.y < 270 ? -34 : 34);
  const angle = angleTo(passer.x, passer.y, tx, ty);
  passer.kickAnim = 1;
  mate.targetX = tx;
  mate.targetY = ty;
  W.ball.passTarget = mate;
  W.lastTouchTeam = passer.team;
  W.stats.passes[passer.team] += 1;
  strikeBall(W.ball.x, W.ball.y, angle, THROUGH_SPEED, 12, 0);
  cue("through");
  say(passer.team === 0
    ? "Through ball! The striker races clear — the derby is alive!"
    : "Luna City slice it through the middle!");
  W.crowdExcitement = Math.min(1, W.crowdExcitement + 0.25);
  if (passer.team === 0) W.controlled = mate;
}

// Shooting: hold to charge power, release to strike a rising shot that
// bends with Magnus curve toward the far corner. The keeper reads the
// flight and dives; placement and curve beat raw power.

import { PITCH_W, PITCH_H, GOAL_HALF, SHOT_SPEED, MAGNUS_BEND, clamp, angleTo } from "./config.js";
import { W, say, cue } from "./world.js";
import { strikeBall } from "./ball.js";

export function chargeShot(dt) {
  W.shotCharge = clamp(W.shotCharge + dt * 1.35, 0, 1);
}

export function releaseShot(shooter, aimY) {
  const dir = shooter.team === 0 ? 1 : -1;
  const goalX = shooter.team === 0 ? PITCH_W : 0;
  const centreY = PITCH_H / 2;
  // Aim at the far corner from the shooter, bent back in by the curve.
  const corner = aimY !== undefined
    ? clamp(aimY, centreY - GOAL_HALF + 14, centreY + GOAL_HALF - 14)
    : centreY + (shooter.y < centreY ? GOAL_HALF - 22 : -GOAL_HALF + 22);
  const power = 0.45 + W.shotCharge * 0.75;
  const angle = angleTo(shooter.x, shooter.y, goalX + dir * 30, corner);
  const spin = (corner < centreY ? 1 : -1) * MAGNUS_BEND * (0.55 + W.shotCharge * 0.7) * dir;
  shooter.kickAnim = 1;
  W.ball.shotBy = shooter.team;
  W.ball.passTarget = null;
  W.lastTouchTeam = shooter.team;
  W.stats.shots[shooter.team] += 1;
  W.shotMap.push({ x: shooter.x, y: shooter.y, team: shooter.team, goal: false });
  strikeBall(W.ball.x, W.ball.y, angle, SHOT_SPEED * power, 150 + W.shotCharge * 190, spin);
  W.shotCharge = 0;
  cue("shot");
  say(shooter.team === 0
    ? "He bends it with the outside of the boot — curving, rising…"
    : "Luna City let fly from distance!");
  W.crowdExcitement = Math.min(1, W.crowdExcitement + 0.3);
}

// AI shooters fire without charging when the angle opens up.
export function aiShoot(shooter) {
  W.shotCharge = 0.55 + Math.random() * 0.35;
  releaseShot(shooter);
}

// Shooting: charged strikes that rise and curl, aimed at the far corner.
import { PITCH, TEAMS, clamp, dist } from './config.js';
import { strikeBall } from './ball.js';
import { setPose } from './players.js';
import { setMessage } from './world.js';

export function goalMouthX(team) {
  return TEAMS[team].dir > 0 ? PITCH.x + PITCH.w : PITCH.x;
}
export function shootAtGoal(state, shooter, charge = 0.65, aimLift = 0) {
  const gx = goalMouthX(shooter.team);
  const centreY = PITCH.y + PITCH.h / 2;
  const corner = shooter.y < centreY ? centreY + 42 : centreY - 42; // far corner
  const ty = corner + aimLift * 30;
  const d = Math.max(60, dist(shooter.x, shooter.y, gx, ty));
  const speed = 560 + charge * 520;
  state.ball.intended = null; state.ball.shotBy = shooter.team;
  strikeBall(state, shooter, ((gx - shooter.x) / d) * speed, ((ty - shooter.y) / d) * speed, 90 + charge * 260);
  state.ball.spin = (shooter.y < centreY ? -1 : 1) * (1.2 + charge);
  setPose(shooter, 'kick', 0.6);
  state.stats.shots[shooter.team]++;
  state.shotMap.push([(shooter.x - PITCH.x) / PITCH.w, (shooter.y - PITCH.y) / PITCH.h, shooter.team]);
  if (state.shotMap.length > 28) state.shotMap.shift();
  state.momentum = clamp(state.momentum + (shooter.team === 0 ? 0.18 : -0.18), -1, 1);
  if (d < 330) setMessage(state, 'Shot rising toward the far corner!', 2.4);
}
export function shotOnTarget(ball, team) {
  const gx = goalMouthX(team);
  const centreY = PITCH.y + PITCH.h / 2;
  const nearLine = Math.abs(ball.x - gx) < 130;
  return nearLine && Math.abs(ball.y - centreY) < 58 && ball.z < 78;
}

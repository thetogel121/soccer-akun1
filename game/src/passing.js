// Passing: pick the teammate the aim favours, lead the run, through balls into space.
import { TEAMS, clamp, dist } from './config.js';
import { strikeBall } from './ball.js';
import { setPose } from './players.js';
import { offsideLineX, setMessage } from './world.js';

export function choosePassTarget(state, passer, aimX, aimY, through = false) {
  const dir = TEAMS[passer.team].dir;
  let best = null, bestScore = -Infinity;
  for (const mate of state.players) {
    if (mate.team !== passer.team || mate === passer || mate.role === 'GK') continue;
    const dx = mate.x - passer.x, dy = mate.y - passer.y;
    const d = Math.hypot(dx, dy) || 1;
    const aimDot = (dx * aimX + dy * aimY) / d;
    const forward = (dx * dir) / d;
    const laneBlocked = state.players.some((opp) => opp.team !== passer.team &&
      dist(opp.x, opp.y, passer.x + dx * 0.5, passer.y + dy * 0.5) < 34);
    let score = aimDot * 2.2 + forward * (through ? 1.5 : 0.7) - d / 900 - (laneBlocked ? 0.8 : 0);
    if (through && mate.role !== 'ST' && mate.role !== 'RW' && mate.role !== 'LW') score -= 0.5;
    if (score > bestScore) { bestScore = score; best = mate; }
  }
  return best;
}
export function playPass(state, passer, aimX, aimY, through = false, targetOverride = null) {
  const target = targetOverride || choosePassTarget(state, passer, aimX, aimY, through);
  if (!target) return false;
  const dir = TEAMS[passer.team].dir;
  const lead = through ? 95 : 26;
  const tx = target.x + dir * lead + target.vx * 0.35;
  const ty = target.y + target.vy * 0.35;
  const d = Math.max(30, dist(passer.x, passer.y, tx, ty));
  const speed = clamp(d * 2.6, 260, through ? 640 : 560);
  state.ball.passFromX = passer.x; state.ball.passTeam = passer.team;
  state.ball.intended = target; state.ball.shotBy = -1;
  strikeBall(state, passer, ((tx - passer.x) / d) * speed, ((ty - passer.y) / d) * speed, through ? 40 : 0);
  setPose(passer, 'kick', 0.4);
  state.stats.passes[passer.team]++;
  state.passLines = [[passer.x, passer.y, tx, ty]];
  if (through) setMessage(state, 'Through ball — ' + target.role + ' is in behind!', 2.2);
  return true;
}
// A receiver beyond the second-last defender when the pass was struck is offside.
export function checkOffsideOnReceive(state, receiver) {
  const dir = TEAMS[receiver.team].dir;
  const line = offsideLineX(state, dir);
  const beyond = dir > 0 ? receiver.x > line + 6 : receiver.x < line - 6;
  const inOwnHalf = dir > 0 ? state.ball.passFromX < 640 : state.ball.passFromX > 640;
  return beyond && !inOwnHalf && state.ball.passTeam === receiver.team;
}

// Team AI: formation shifts with the ball, carriers dribble/pass/shoot, keepers sweep.
import { PITCH, TEAMS, clamp, dist } from './config.js';
import { homePosition, movePlayerToward, setPose } from './players.js';
import { playPass } from './passing.js';
import { shootAtGoal, goalMouthX } from './shooting.js';
import { pressingAssignments, attemptTackle } from './pressing.js';

function shiftedHome(state, player) {
  const home = homePosition(player);
  const ballPull = (state.ball.x - (PITCH.x + PITCH.w / 2)) * (player.role === 'GK' ? 0.05 : 0.34);
  const widthPull = (state.ball.y - (PITCH.y + PITCH.h / 2)) * 0.16;
  return { x: clamp(home.x + ballPull, PITCH.x + 14, PITCH.x + PITCH.w - 14),
           y: clamp(home.y + widthPull, PITCH.y + 16, PITCH.y + PITCH.h - 16) };
}
function keeperTarget(state, keeper) {
  const ownGoalX = TEAMS[keeper.team].dir > 0 ? PITCH.x : PITCH.x + PITCH.w;
  const centreY = PITCH.y + PITCH.h / 2;
  const ballThreat = 1 - clamp(Math.abs(state.ball.x - ownGoalX) / 520, 0, 1);
  return { x: ownGoalX + TEAMS[keeper.team].dir * (16 + ballThreat * 42),
           y: centreY + clamp((state.ball.y - centreY) * 0.62, -52, 52) };
}
export function updateAiPlayer(state, player, dt, audio, rng) {
  const ball = state.ball;
  const isCarrier = ball.owner === player;
  if (player.role === 'GK') {
    const t = keeperTarget(state, player);
    // Dive at a shot flashing across the six-yard box.
    if (!ball.owner && ball.shotBy === 1 - player.team && dist(player.x, player.y, ball.x, ball.y) < 92 && ball.z < 84) {
      setPose(player, 'dive', 0.7);
      movePlayerToward(player, ball.x, ball.y, dt, 1.65);
      if (dist(player.x, player.y, ball.x, ball.y) < 34) {
        ball.vx = TEAMS[player.team].dir * 420; ball.vy = (ball.y < PITCH.y + PITCH.h / 2 ? -1 : 1) * 240;
        ball.vz = 120; ball.shotBy = -1; ball.lastTouch = player.team;
        state.stats.onTarget[1 - player.team]++;
        if (audio) audio.roar(0.5);
      }
      return;
    }
    movePlayerToward(player, t.x, t.y, dt, 1.05);
    if (isCarrier && player.kickCooldown <= 0) { // distribute long after a claim
      player.kickCooldown = 2;
      playPass(state, player, TEAMS[player.team].dir, (rng() - 0.5), true);
    }
    return;
  }
  if (isCarrier) {
    const dir = TEAMS[player.team].dir;
    const gx = goalMouthX(player.team);
    const distGoal = Math.abs(gx - player.x);
    const pressure = state.players.some((o) => o.team !== player.team && dist(o.x, o.y, player.x, player.y) < 62);
    movePlayerToward(player, gx, PITCH.y + PITCH.h / 2 + Math.sin(state.time * 1.3 + player.index) * 70, dt, pressure ? 1.22 : 1.05);
    if (player.kickCooldown > 0) return;
    if (distGoal < 300 && Math.abs(player.y - (PITCH.y + PITCH.h / 2)) < 190 && rng() < dt * 1.6) {
      shootAtGoal(state, player, 0.55 + rng() * 0.4); player.kickCooldown = 1.4;
    } else if ((pressure && rng() < dt * 2.4) || rng() < dt * 0.55) {
      playPass(state, player, dir, (rng() - 0.5) * 1.4, distGoal < 520 && rng() < 0.4);
      player.kickCooldown = 1.1;
    }
    return;
  }
  const press = pressingAssignments(state, player.team);
  if (press.hunter === player && ball.owner) {
    movePlayerToward(player, ball.owner.x, ball.owner.y + 8, dt, 1.28);
    if (dist(player.x, player.y, ball.owner.x, ball.owner.y) < 40 && player.kickCooldown <= 0) {
      player.kickCooldown = 1.6;
      if (rng() < 0.62) attemptTackle(state, player, audio);
      else setPose(player, 'slide', 0.5);
    }
    return;
  }
  if (press.screen === player && ball.owner) {
    movePlayerToward(player, (ball.owner.x + homePosition(player).x) / 2, ball.owner.y, dt, 1.1);
    return;
  }
  // Loose ball: the closest outfielder of each side chases it.
  if (!ball.owner && ball.shotBy < 0) {
    const mates = state.players.filter((p) => p.team === player.team && p.role !== 'GK');
    const closest = mates.sort((a, b) => dist(a.x, a.y, ball.x, ball.y) - dist(b.x, b.y, ball.x, ball.y))[0];
    if (closest === player) { movePlayerToward(player, ball.x, ball.y, dt, 1.24); return; }
  }
  const home = shiftedHome(state, player);
  // Attackers make a run beyond the ball when their team has it.
  const teamHasBall = ball.owner && ball.owner.team === player.team;
  const runX = teamHasBall && (player.role === 'ST' || player.role === 'RW' || player.role === 'LW')
    ? clamp(ball.x + TEAMS[player.team].dir * 150, PITCH.x + 30, PITCH.x + PITCH.w - 30) : home.x;
  movePlayerToward(player, runX, home.y, dt, teamHasBall ? 1.08 : 0.94);
}
export function updateBothTeamsAi(state, dt, audio, rng, humanIndex) {
  for (const player of state.players) {
    if (player.index === humanIndex && state.ball.owner?.team === 0) continue;
    if (player.index === humanIndex && player.team === 0) continue;
    updateAiPlayer(state, player, dt, audio, rng);
  }
}

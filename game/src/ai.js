// Team AI: support runs, a compact block, counter-attacks and keeper play.
import { FORMATIONS, PITCH, clamp, distance } from './config.js';
import { movePlayerToward, sprintSpeed } from './players.js';
import { playPass } from './passing.js';
import { releaseShot } from './shooting.js';
import { giveBall } from './world.js';

let aiDecisionTimer = 0;

function homeSpot(world, player) {
  const base = FORMATIONS[world.formation][player.slot];
  const shift = (world.ball.x - PITCH.length / 2) * 0.22;
  if (player.team === 0) return { x: clamp(base[0] + shift, 3, 100), y: base[1] };
  return { x: clamp(PITCH.length - base[0] + shift, 5, 102), y: base[1] };
}

export function updateTeamAI(world, dt) {
  aiDecisionTimer -= dt;
  const ball = world.ball;
  for (const player of world.players) {
    if (player.team === 0 && player.slot === world.activeIndex && world.phase === 'play') continue;
    if (player.hasBall && player.team === 1) { driveCityAttack(world, player, dt); continue; }
    if (player.hasBall && player.team === 0) continue; // human decides
    if (player.role === 'GK') { guardGoal(world, player, dt); continue; }
    const spot = homeSpot(world, player);
    const chasing = !ball.owner || ball.owner.team !== player.team;
    const nearest = nearestOutfield(world, player.team);
    if (chasing && nearest === player && distance(player.x, player.y, ball.x, ball.y) < 30) {
      movePlayerToward(player, ball.x, ball.y, sprintSpeed(player, 15.5), dt);
      tryTackle(world, player, dt);
    } else if (ball.owner && ball.owner.team === player.team) {
      // Support: stretch the pitch and offer the passing triangle.
      const dir = player.team === 0 ? 1 : -1;
      movePlayerToward(player, clamp(spot.x + dir * 9, 3, 102), spot.y + (player.slot % 2 ? 5 : -5), 12.5, dt);
    } else {
      movePlayerToward(player, spot.x, spot.y, 12, dt);
    }
  }
}

function nearestOutfield(world, team) {
  let best = null, bestDist = Infinity;
  for (const p of world.players) {
    if (p.team !== team || p.role === 'GK') continue;
    const d = distance(p.x, p.y, world.ball.x, world.ball.y);
    if (d < bestDist) { bestDist = d; best = p; }
  }
  return best;
}

function tryTackle(world, player, dt) {
  const carrier = world.ball.owner;
  if (!carrier || carrier.team === player.team) return;
  if (distance(player.x, player.y, carrier.x, carrier.y) < 1.8 && Math.random() < dt * 1.5) {
    giveBall(world, player);
    if (player.team === 0) world.momentum = Math.min(1, world.momentum + 0.1);
  }
}

function guardGoal(world, keeper, dt) {
  const goalX = keeper.team === 0 ? 3.2 : PITCH.length - 3.2;
  const targetY = clamp(PITCH.width / 2 + (world.ball.y - PITCH.width / 2) * 0.45,
    PITCH.width / 2 - 5.4, PITCH.width / 2 + 5.4);
  movePlayerToward(keeper, goalX, targetY, 13, dt);
  if (keeper.hasBall && aiDecisionTimer <= 0) {
    aiDecisionTimer = 0.9;
    playPass(world, keeper, PITCH.length / 2, keeper.y < 34 ? 18 : 50, false);
  }
}

function driveCityAttack(world, carrier, dt) {
  const goalX = 0, goalY = PITCH.width / 2;
  const distToGoal = distance(carrier.x, carrier.y, goalX, goalY);
  const pressure = nearestOutfield(world, 0);
  const pressed = pressure && distance(pressure.x, pressure.y, carrier.x, carrier.y) < 7;
  if (aiDecisionTimer <= 0) {
    aiDecisionTimer = 0.55 + Math.random() * 0.5;
    if (distToGoal < 34 && Math.random() < 0.72) {
      world.shotCharge = 0.45 + Math.random() * 0.5;
      releaseShot(world, carrier, goalY + (Math.random() < 0.5 ? -4 : 4));
      return;
    }
    if (pressed || Math.random() < 0.4) {
      playPass(world, carrier, carrier.x - 18, carrier.y + (Math.random() < 0.5 ? -14 : 14), Math.random() < 0.3);
      return;
    }
  }
  const weave = Math.sin(world.time * 2.1 + carrier.slot) * 6;
  movePlayerToward(carrier, goalX + 6, clamp(goalY + weave, 8, 60), sprintSpeed(carrier, 14.5), dt);
}

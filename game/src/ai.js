// Team AI for both sides: shape that shifts with the ball, support runs
// into space, Luna City's counter-attack, and keepers who track the ball,
// come off their line, and dive at rising shots.

import { PITCH_W, PITCH_H, GOAL_HALF, clamp, angleTo } from "./config.js";
import { W } from "./world.js";
import { movePlayerToward } from "./players.js";
import { playPass, playThroughBall } from "./passing.js";
import { aiShoot } from "./shooting.js";

function shapeTarget(player) {
  const ballShiftX = (W.ball.x - PITCH_W / 2) * 0.34;
  const ballShiftY = (W.ball.y - PITCH_H / 2) * 0.22;
  const weHaveIt = W.owner && W.owner.team === player.team;
  const push = weHaveIt ? (player.team === 0 ? 90 : -90) : 0;
  const width = player.role === "midfield" ? 1.12 : 1;
  return {
    x: clamp(player.homeX + ballShiftX + push, 30, PITCH_W - 30),
    y: clamp(PITCH_H / 2 + (player.homeY - PITCH_H / 2) * width + ballShiftY, 24, PITCH_H - 24),
  };
}

function updateKeeper(keeper, dt) {
  const ownGoalX = keeper.team === 0 ? 0 : PITCH_W;
  const dir = keeper.team === 0 ? 1 : -1;
  const ball = W.ball;
  const threat = Math.abs(ball.x - ownGoalX) < 330;
  const lineX = ownGoalX + dir * (threat ? 52 : 34);
  const trackY = clamp(
    PITCH_H / 2 + (ball.y - PITCH_H / 2) * (threat ? 0.72 : 0.4),
    PITCH_H / 2 - GOAL_HALF + 16, PITCH_H / 2 + GOAL_HALF - 16,
  );
  // Dive at a shot flying toward this goal.
  const shotComing = ball.shotBy === 1 - keeper.team
    && Math.sign(ball.vx) === -dir && Math.abs(ball.x - ownGoalX) < 300;
  if (shotComing && keeper.diveAnim <= 0) {
    const timeToLine = Math.abs(ball.x - ownGoalX) / Math.max(1, Math.abs(ball.vx));
    const arrivalY = ball.y + ball.vy * timeToLine;
    keeper.diveAnim = 1;
    keeper.diveDir = arrivalY < keeper.y ? -1 : 1;
    keeper.targetY = clamp(arrivalY, PITCH_H / 2 - GOAL_HALF, PITCH_H / 2 + GOAL_HALF);
  }
  if (keeper.diveAnim > 0.25) {
    movePlayerToward(keeper, lineX + dir * 18, keeper.targetY, dt, 1.35);
  } else {
    movePlayerToward(keeper, lineX, trackY, dt, threat ? 1.05 : 0.7);
  }
  keeper.faceX = dir;
  keeper.faceY = 0;
  // Keeper in possession distributes to a wide midfielder.
  if (W.owner === keeper) {
    keeper.aiTimer -= dt;
    if (keeper.aiTimer <= 0) {
      keeper.aiTimer = 0.9;
      playPass(keeper, angleTo(keeper.x, keeper.y, PITCH_W / 2, keeper.y < 270 ? 90 : 450));
    }
  } else {
    keeper.aiTimer = 0.8;
  }
}

function updateLunaCarrier(carrier, dt) {
  const goalX = 0;
  const distToGoal = Math.hypot(carrier.x - goalX, carrier.y - PITCH_H / 2);
  const nearestRed = Math.min(...W.players
    .filter((p) => p.team === 0)
    .map((p) => Math.hypot(p.x - carrier.x, p.y - carrier.y)));
  carrier.aiTimer -= dt;
  if (distToGoal < 300 && Math.abs(carrier.y - PITCH_H / 2) < 190 && carrier.aiTimer <= 0) {
    aiShoot(carrier);
    carrier.aiTimer = 1.4;
    return;
  }
  if (nearestRed < 78 && carrier.aiTimer <= 0) {
    carrier.aiTimer = 0.85;
    if (Math.random() < 0.34) {
      playThroughBall(carrier, Math.PI + (carrier.y < 270 ? 0.35 : -0.35));
    } else {
      playPass(carrier, Math.PI + (Math.random() - 0.5) * 1.5);
    }
    return;
  }
  // Dribble toward goal, veering away from the nearest presser.
  const weave = Math.sin(W.time * 2.1 + carrier.number) * 90;
  movePlayerToward(carrier, 60, clamp(PITCH_H / 2 + weave, 60, PITCH_H - 60), dt, 1.02);
}

export function updateTeamAI(dt) {
  const ball = W.ball;
  for (const player of W.players) {
    if (player.role === "keeper") { updateKeeper(player, dt); continue; }
    if (player === W.controlled && player.team === 0) continue;
    if (W.owner === player && player.team === 1) { updateLunaCarrier(player, dt); continue; }
    if (W.owner === player) continue;

    const isPassTarget = ball.passTarget === player && !W.owner;
    if (isPassTarget) {
      movePlayerToward(player, ball.x + ball.vx * 0.14, ball.y + ball.vy * 0.14, dt, 1.12);
      continue;
    }
    // Nearest Luna player presses our carrier; the rest hold shape.
    if (player.team === 1 && W.owner && W.owner.team === 0) {
      const mates = W.players.filter((p) => p.team === 1 && p.role !== "keeper");
      const sorted = mates.slice().sort((a, b) =>
        Math.hypot(a.x - W.owner.x, a.y - W.owner.y) - Math.hypot(b.x - W.owner.x, b.y - W.owner.y));
      if (player === sorted[0]) {
        movePlayerToward(player, W.owner.x, W.owner.y, dt, 1.08);
        if (Math.hypot(player.x - W.owner.x, player.y - W.owner.y) < 26 && Math.random() < dt * 1.5) {
          W.owner = player;
          W.lastTouchTeam = 1;
        }
        continue;
      }
      if (player === sorted[1]) {
        movePlayerToward(player, W.owner.x + 90, W.owner.y + (W.owner.y < 270 ? 90 : -90), dt, 0.98);
        continue;
      }
    }
    // Loose ball: closest player on each team chases it.
    if (!W.owner && ball.shotBy === -1) {
      const mates = W.players.filter((p) => p.team === player.team && p.role !== "keeper"
        && !(player.team === 0 && p === W.controlled));
      const closest = mates.slice().sort((a, b) =>
        Math.hypot(a.x - ball.x, a.y - ball.y) - Math.hypot(b.x - ball.x, b.y - ball.y))[0];
      if (player === closest && Math.hypot(player.x - ball.x, player.y - ball.y) < 340) {
        movePlayerToward(player, ball.x, ball.y, dt, 1.1);
        continue;
      }
    }
    const target = shapeTarget(player);
    // Forwards on the attacking team stretch the line for through balls.
    if (player.role === "forward" && W.owner && W.owner.team === player.team) {
      target.x = clamp(target.x + (player.team === 0 ? 130 : -130), 40, PITCH_W - 40);
      target.y = clamp(PITCH_H / 2 + Math.sin(W.time * 0.9 + player.number) * 120, 50, PITCH_H - 50);
    }
    movePlayerToward(player, target.x, target.y, dt, 0.82);
  }
}

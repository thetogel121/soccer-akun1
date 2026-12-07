// Ball physics: rolling friction, rising shots with gravity, Magnus curve
// bending the flight sideways, post bounces, goal detection with a
// billowing net, and quick throw-ins / goal-kicks so play never stalls.

import { PITCH_W, PITCH_H, GOAL_HALF, GOAL_DEPTH, clamp } from "./config.js";
import { W, say, cue } from "./world.js";
import { pushTrail } from "./players.js";

export function strikeBall(fromX, fromY, angle, speed, lift, spin) {
  const ball = W.ball;
  ball.x = fromX;
  ball.y = fromY;
  ball.vx = Math.cos(angle) * speed;
  ball.vy = Math.sin(angle) * speed;
  ball.vz = lift;
  ball.z = Math.max(ball.z, 2);
  ball.spin = spin;
  ball.curve = spin;
  ball.looseTimer = 0;
  ball.trail = [];
  W.owner = null;
}

function bounceOffPost(postX, postY) {
  const ball = W.ball;
  const dx = ball.x - postX;
  const dy = ball.y - postY;
  const d = Math.hypot(dx, dy);
  if (d > 0 && d < 17) {
    ball.x = postX + (dx / d) * 17;
    ball.y = postY + (dy / d) * 17;
    const dot = ball.vx * (dx / d) + ball.vy * (dy / d);
    if (dot < 0) {
      ball.vx -= 1.7 * dot * (dx / d);
      ball.vy -= 1.7 * dot * (dy / d);
      ball.vx *= 0.62;
      ball.vy *= 0.62;
      ball.spin *= 0.4;
      say("Off the post! The whole Curva Bowl gasps!");
      cue("post");
      W.crowdExcitement = Math.min(1, W.crowdExcitement + 0.35);
    }
  }
}

function registerGoal(scoringTeam) {
  const ball = W.ball;
  W.score[scoringTeam] += 1;
  W.shotMap.push({ x: ball.x, y: ball.y, team: scoringTeam, goal: true });
  W.netBulge[scoringTeam === 0 ? 1 : 0] = 1;
  W.goalFlash = 1;
  W.crowdExcitement = 1;
  W.shake = 7;
  W.momentum = clamp(W.momentum + (scoringTeam === 0 ? 0.22 : -0.22), 0.05, 0.95);
  W.phase = "goal";
  W.phaseTimer = 3.2;
  say(scoringTeam === 0
    ? "GOAL! Solmar Rovers bend it into the top corner — golden hour glory!"
    : "Goal for Luna City. The away end erupts under the floodlights.");
  cue("goal");
  cue("whistle");
}

function restartDeadBall(kind, team) {
  const ball = W.ball;
  ball.vx = 0; ball.vy = 0; ball.vz = 0; ball.z = 0; ball.spin = 0; ball.curve = 0;
  ball.trail = [];
  ball.passTarget = null;
  ball.shotBy = -1;
  if (kind === "throw") {
    ball.y = ball.y < PITCH_H / 2 ? 16 : PITCH_H - 16;
    ball.x = clamp(ball.x, 60, PITCH_W - 60);
    say("Throw-in, taken quickly — the tempo never drops.");
  } else {
    ball.x = team === 0 ? 90 : PITCH_W - 90;
    ball.y = PITCH_H / 2;
    say("Goal-kick. The keeper waves everyone up the pitch.");
  }
  let best = null;
  let bestDist = Infinity;
  for (const p of W.players) {
    if (p.team !== team) continue;
    if (kind === "goalkick" && p.role !== "keeper") continue;
    const d = Math.hypot(p.x - ball.x, p.y - ball.y);
    if (d < bestDist) { bestDist = d; best = p; }
  }
  if (best) {
    best.x = ball.x - (team === 0 ? 24 : -24);
    best.y = ball.y;
    W.owner = best;
    W.lastTouchTeam = team;
    if (team === 0 && best.role !== "keeper") W.controlled = best;
  }
  cue("whistle");
}

// Returns true when a goal was scored this frame.
export function updateBall(dt) {
  const ball = W.ball;
  if (W.owner) return false;
  ball.looseTimer += dt;

  // Magnus effect: spin bends the flight path sideways, strongest early.
  if (ball.curve !== 0) {
    const speed = Math.hypot(ball.vx, ball.vy) || 1;
    const bend = ball.curve * dt;
    ball.vx += (-ball.vy / speed) * bend;
    ball.vy += (ball.vx / speed) * bend;
    ball.curve *= Math.pow(0.35, dt);
  }

  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.z += ball.vz * dt;
  ball.vz -= 640 * dt;
  if (ball.z <= 0) {
    ball.z = 0;
    ball.vz = ball.vz < -160 ? -ball.vz * 0.42 : 0;
  }
  const friction = ball.z > 4 ? 0.995 : Math.pow(0.32, dt);
  ball.vx *= friction;
  ball.vy *= friction;
  pushTrail();

  const centreY = PITCH_H / 2;
  bounceOffPost(0, centreY - GOAL_HALF);
  bounceOffPost(0, centreY + GOAL_HALF);
  bounceOffPost(PITCH_W, centreY - GOAL_HALF);
  bounceOffPost(PITCH_W, centreY + GOAL_HALF);

  const inMouth = Math.abs(ball.y - centreY) < GOAL_HALF - 4 && ball.z < 74;
  if (ball.x > PITCH_W + 6 && inMouth) { registerGoal(0); return true; }
  if (ball.x < -6 && inMouth) { registerGoal(1); return true; }

  if (ball.x > PITCH_W + GOAL_DEPTH) { restartDeadBall("goalkick", 1); return false; }
  if (ball.x < -GOAL_DEPTH) { restartDeadBall("goalkick", 0); return false; }
  if (ball.y < -14 || ball.y > PITCH_H + 14) {
    restartDeadBall("throw", W.lastTouchTeam === 0 ? 1 : 0);
    return false;
  }
  return false;
}

// A loose ball is collected by the first player close enough, unless it is
// flying too fast or too high — then it deflects off them instead.
export function tryCollectBall() {
  const ball = W.ball;
  if (W.owner || ball.looseTimer < 0.12) return;
  const speed = Math.hypot(ball.vx, ball.vy);
  for (const p of W.players) {
    const d = Math.hypot(p.x - ball.x, p.y - ball.y);
    const reach = p.role === "keeper" ? 34 : 24;
    if (d < reach && ball.z < 46) {
      if (speed > 560 && p.role !== "keeper") {
        ball.vx *= -0.28;
        ball.vy = ball.vy * 0.4 + (ball.y - p.y) * 4;
        ball.looseTimer = 0;
        say("Blocked! Bodies on the line at the Curva Bowl.");
        cue("block");
        return;
      }
      W.owner = p;
      W.lastTouchTeam = p.team;
      ball.passTarget = null;
      ball.shotBy = -1;
      ball.trail = [];
      if (p.team === 0 && p.role !== "keeper") W.controlled = p;
      if (p.role === "keeper") {
        say(p.team === 0 ? "Safe hands from the Solmar keeper!" : "The Luna keeper claims it and slows the game.");
        cue("catch");
      }
      return;
    }
  }
}

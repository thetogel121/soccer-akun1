// Golden Hour Derby — match loop and state machine.
// Menu -> kick-off -> open play (pass, through ball, Magnus curve shots,
// pressing traps, stamina) -> goal celebration -> kick-off again, until
// the clock runs out and full time brings the rematch offer.

import { MATCH_SECONDS, clamp, angleTo } from "./config.js";
import { W, resetMatch, resetTeams, nearestSolmarToBall, say } from "./world.js";
import { installInput, keys, pressed, mouse, moveVector, sprintHeld, endFrameInput } from "./input.js";
import { driveControlled, dribbleBall } from "./players.js";
import { updateBall, tryCollectBall } from "./ball.js";
import { playPass, playThroughBall } from "./passing.js";
import { chargeShot, releaseShot } from "./shooting.js";
import { updatePressing, attemptTackle } from "./pressing.js";
import { updateTeamAI } from "./ai.js";
import { updateConfetti, spawnConfetti } from "./crowd.js";
import { renderScene, unproject } from "./render.js";
import { drawHud } from "./hud.js";
import { playCue, unlockAudio } from "./audio.js";
import { stageShot } from "./shots.js";

const canvas = document.getElementById("pitch");
const ctx = canvas.getContext("2d");
installInput(canvas);

const shotParam = new URLSearchParams(window.location.search).get("shot");
const staged = stageShot(shotParam);
if (!staged) {
  resetMatch();
  W.phase = "menu";
  W.score = [2, 1];
  W.clockMinute = 84.2;
  say("Golden hour at the Curva Bowl — press ENTER for kick-off.");
}

function aimAngle(fromPlayer) {
  const aim = unproject(mouse.x, mouse.y);
  W.aimX = aim.x;
  W.aimY = aim.y;
  const usingMouse = Math.hypot(aim.x - fromPlayer.x, aim.y - fromPlayer.y) > 60;
  if (usingMouse) return angleTo(fromPlayer.x, fromPlayer.y, aim.x, aim.y);
  return Math.atan2(fromPlayer.faceY, fromPlayer.faceX);
}

function switchPlayer() {
  const candidates = W.players
    .filter((p) => p.team === 0 && p.role !== "keeper" && p !== W.controlled)
    .sort((a, b) => Math.hypot(a.x - W.ball.x, a.y - W.ball.y)
      - Math.hypot(b.x - W.ball.x, b.y - W.ball.y));
  if (candidates[0]) W.controlled = candidates[0];
}

function handlePlayInput(dt) {
  const controlled = W.controlled;
  if (!controlled) return;
  const weOwn = W.owner && W.owner.team === 0;
  if (pressed.has("KeyQ")) switchPlayer();
  W.pressHeld = keys.has("Space") && !weOwn;

  if (weOwn && W.owner === controlled) {
    if (pressed.has("KeyJ") || mouse.clicked) playPass(controlled, aimAngle(controlled));
    else if (pressed.has("KeyK")) playThroughBall(controlled, aimAngle(controlled));
    else if (keys.has("KeyL")) chargeShot(dt);
    else if (W.shotCharge > 0.04) {
      const aim = unproject(mouse.x, mouse.y);
      releaseShot(controlled, aim.y);
    }
  } else {
    W.shotCharge = 0;
    if (pressed.has("KeyJ") || pressed.has("Space")) attemptTackle();
    if (!W.owner && W.ball.shotBy === -1) {
      const nearest = nearestSolmarToBall();
      if (nearest && pressed.has("KeyQ")) W.controlled = nearest;
    }
  }
}

function updateMatch(dt) {
  W.time += dt;
  W.clockMinute = clamp((W.time / MATCH_SECONDS) * 90, 0, 90);
  if (W.owner) W.stats.possession[W.owner.team] += dt;
  W.momentum = clamp(W.momentum + (W.owner && W.owner.team === 0 ? dt * 0.008 : -dt * 0.008), 0.05, 0.95);

  handlePlayInput(dt);
  driveControlled(dt, moveVector(), sprintHeld());
  updatePressing(dt);
  updateTeamAI(dt);
  if (W.owner) dribbleBall(dt);
  const goalScored = updateBall(dt);
  if (!goalScored) tryCollectBall();
  if (goalScored) spawnConfetti();
  updateConfetti(dt);

  if (W.clockMinute >= 90) {
    W.phase = "fulltime";
    W.pressHeld = false;
    say("Full time at the Curva Bowl — what a derby that was!");
    playCue("whistle");
    spawnConfetti();
  }
}

function update(dt) {
  if (pressed.has("Enter") || pressed.has("KeyR")) {
    unlockAudio();
    if (W.phase === "menu" || W.phase === "fulltime" || pressed.has("KeyR")) {
      resetMatch();
      playCue("whistle");
      endFrameInput();
      return;
    }
  }
  if (pressed.has("KeyP")) {
    if (W.phase === "play") W.phase = "paused";
    else if (W.phase === "paused") W.phase = "play";
  }
  if (mouse.clicked || pressed.size) unlockAudio();

  if (W.phase === "play") {
    updateMatch(dt);
  } else if (W.phase === "goal") {
    W.phaseTimer -= dt;
    updateConfetti(dt);
    if (W.ball.x > 0) {
      W.ball.x += W.ball.vx * dt * 0.25;
      W.ball.z = Math.max(0, W.ball.z - dt * 26);
    }
    if (W.phaseTimer <= 0 && !staged) {
      const conceding = W.lastTouchTeam === 0 ? 1 : 0;
      resetTeams(conceding);
      W.phase = "play";
      say("Back to the centre spot — the derby rolls on.");
      playCue("whistle");
    }
  } else {
    updateConfetti(dt);
    // Idle sway behind the menu so the stadium feels alive.
    for (const player of W.players) player.runPhase += dt * 2;
  }
  while (W.events.length) playCue(W.events.shift());
  endFrameInput();
}

let lastTimestamp = performance.now();
function frame(timestamp) {
  const dt = clamp((timestamp - lastTimestamp) / 1000, 0, 0.05);
  lastTimestamp = timestamp;
  if (!staged) update(dt);
  else updateConfetti(0.016);
  renderScene(ctx, timestamp / 1000);
  drawHud(ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

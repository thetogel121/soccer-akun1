// DERBY DAY entry point: game loop, human control and match state machine.
import { MATCH_SECONDS, PITCH, clamp } from './config.js';
import { endInputFrame, input, installInput, moveVector, wasPressed } from './input.js';
import { createWorld, giveBall, resetKickoff, setTicker } from './world.js';
import { updateBall, afterGoalKickoff } from './ball.js';
import { movePlayerBy, sprintSpeed, updateStamina } from './players.js';
import { playPass } from './passing.js';
import { chargeShot, releaseShot } from './shooting.js';
import { callPress, updatePressing } from './pressing.js';
import { updateTeamAI } from './ai.js';
import { updateCrowd } from './crowd.js';
import { renderScene, project } from './render.js';
import { renderHud } from './hud.js';
import { stageShot } from './shots.js';
import { playWhistle, unlockAudio } from './audio.js';

const canvas = document.getElementById('pitch');
const ctx = canvas.getContext('2d');
installInput(canvas);
const world = createWorld();
const shotName = new URLSearchParams(location.search).get('shot');
if (shotName) stageShot(world, shotName);
window.DERBY_DAY_STATE = world; // handy for playtesting, harmless in play

function aimPoint(player) {
  if (!input.aimActive) return { x: player.x + player.facing * 24, y: player.y };
  // Invert the perspective projection approximately for mouse aiming.
  const t = clamp((input.mouseY - 168) / 480, 0, 1);
  const left = 168 + (46 - 168) * t, right = 1112 + (1234 - 1112) * t;
  return {
    x: clamp(((input.mouseX - left) / (right - left)) * PITCH.length, 0, PITCH.length),
    y: clamp(t * PITCH.width, 0, PITCH.width),
  };
}

function switchActivePlayer() {
  let best = world.activeIndex, bestDist = Infinity;
  for (const player of world.players) {
    if (player.team !== 0 || player.role === 'GK') continue;
    const d = Math.hypot(player.x - world.ball.x, player.y - world.ball.y);
    if (d < bestDist) { bestDist = d; best = player.slot; }
  }
  world.activeIndex = best;
}

function updateHuman(dt) {
  const player = world.players[world.activeIndex];
  const move = moveVector();
  const sprinting = (input.keys.has('shift')) && player.stamina > 0.16;
  const speed = sprintSpeed(player, sprinting ? 19 : 13.5);
  if (move.active) movePlayerBy(player, move.x, move.y, speed, dt);
  else { player.vx = 0; player.vy = 0; }

  const aim = aimPoint(player);
  if (player.hasBall) {
    if (wasPressed('j') || wasPressed('mouse-pass')) playPass(world, player, aim.x, aim.y, false);
    else if (wasPressed('k')) playPass(world, player, aim.x, aim.y, true);
    if (input.keys.has('l') || input.rightDown) chargeShot(world, dt);
    if ((wasPressed('l-release') || wasPressed('mouse-shoot-release')) && world.shotCharge > 0) {
      releaseShot(world, player, aim.y);
    }
  }
  if (wasPressed(' ')) callPress(world);
  if (wasPressed('q')) switchActivePlayer();
  if (wasPressed('1')) { world.formation = 'attacking'; setTicker(world, 'Rovers push on — attacking formation!'); }
  if (wasPressed('2')) { world.formation = 'balanced'; setTicker(world, 'Balanced shape restored.'); }
  if (wasPressed('3')) { world.formation = 'defensive'; setTicker(world, 'Rovers sit in a compact defensive block.'); }
}

let lWasDown = false;
function trackShotRelease() {
  const lDown = input.keys.has('l');
  if (lWasDown && !lDown) input.pressed.add('l-release');
  lWasDown = lDown;
}

function startMatch() {
  world.score = [0, 0]; world.matchClock = 0; world.scorers = [];
  world.stats = { shots: [0, 0], passes: [0, 0], possession: [0, 0], saves: [0, 0] };
  world.momentum = 0.35; world.teamStamina = 1; world.confetti = [];
  resetKickoff(world, 0);
  world.phase = 'play';
  setTicker(world, 'Kick-off! Rovers in red attack the City goal — build the triangle!');
  playWhistle(1);
}

function update(dt) {
  world.time += dt;
  trackShotRelease();
  if (wasPressed('enter') && world.phase === 'menu') { unlockAudio(); startMatch(); }
  if (wasPressed('r') && world.phase !== 'menu') { unlockAudio(); startMatch(); }
  if (wasPressed('p') && (world.phase === 'play' || world.phase === 'paused')) {
    world.phase = world.phase === 'play' ? 'paused' : 'play';
  }
  if (world.phase === 'play' || world.phase === 'goal') {
    if (world.phase === 'play') {
      world.matchClock += dt;
      if (world.ball.owner) world.stats.possession[world.ball.owner.team] += dt;
      world.momentum = clamp(world.momentum - dt * 0.012, 0.08, 1);
      updateHuman(dt);
      updateTeamAI(world, dt);
      updatePressing(world, dt);
      if (world.matchClock >= MATCH_SECONDS) {
        world.phase = 'end';
        setTicker(world, 'Full time! Press R for a rematch.');
        playWhistle(3);
      }
    } else {
      world.bannerTimer -= dt;
      if (world.bannerTimer <= 0) {
        world.banner = '';
        if (world.matchClock >= MATCH_SECONDS) world.phase = 'end';
        else afterGoalKickoff(world);
      }
    }
    updateBall(world, dt);
    updateStamina(world, dt);
  }
  updateCrowd(world, dt);
  endInputFrame();
}

let lastTimestamp = performance.now();
function frame(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  if (!shotName) update(dt);
  else { world.time += dt; updateCrowd(world, dt); }
  renderScene(ctx, world);
  renderHud(ctx, world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
void giveBall; void project;

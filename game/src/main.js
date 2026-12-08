// RAINLINE DERBY entry point: human control, match loop, substitutions, staged shots.
import { VIEW_W, VIEW_H, clamp, dist } from './config.js';
import { createMatch, stageShot, setMessage } from './world.js';
import { movePlayerToward, nearestPlayer } from './players.js';
import { updateBall } from './ball.js';
import { playPass, choosePassTarget } from './passing.js';
import { shootAtGoal } from './shooting.js';
import { attemptTackle } from './pressing.js';
import { updateBothTeamsAi } from './ai.js';
import { applyBallRules, collectLooseBall, advanceMatchClock, updateShootout } from './rules.js';
import { createInput, moveVector, consumePress, endInputFrame } from './input.js';
import { createAudio } from './audio.js';
import { renderFrame } from './render.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W; canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();
let state = createMatch();
let rngState = 987654321;
function rng() { rngState = (rngState * 1664525 + 1013904223) >>> 0; return rngState / 4294967296; }
const shotMode = new URLSearchParams(location.search).get('shot');
if (shotMode) stageShot(state, shotMode);
window.addEventListener('pointerdown', () => audio.unlock());
window.addEventListener('keydown', () => audio.unlock());

function switchControlled() {
  const ball = state.ball;
  const mates = state.players.filter((p) => p.team === 0 && p.role !== 'GK')
    .sort((a, b) => dist(a.x, a.y, ball.x, ball.y) - dist(b.x, b.y, ball.x, ball.y));
  const current = mates.findIndex((p) => p.index === state.controlled);
  state.controlled = mates[(current + 1) % Math.min(4, mates.length)].index;
}
function makeSubstitution() {
  if (state.subsUsed[0] >= 5) { setMessage(state, 'All five substitutes used.', 2.4); return; }
  const tired = state.players.filter((p) => p.team === 0 && p.role !== 'GK')
    .sort((a, b) => a.stamina - b.stamina)[0];
  tired.stamina = 1; state.subsUsed[0]++;
  setMessage(state, 'Substitution: fresh legs for No.' + tired.num + ' (' + state.subsUsed[0] + '/5).', 3);
  audio.whistle(1);
}
function updateHuman(dt) {
  const me = state.players[state.controlled];
  const move = moveVector(input);
  const sprint = input.keys.has('shift') && me.stamina > 0.3;
  if (move.active) {
    movePlayerToward(me, me.x + move.x * 90, me.y + move.y * 90, dt, sprint ? 1.38 : 1.08);
  } else movePlayerToward(me, me.x, me.y, dt, 0.6);
  const aimX = move.active ? move.x : 1;
  const aimY = move.active ? move.y : 0;
  const haveBall = state.ball.owner === me;
  if (haveBall && consumePress(input, 'j')) { playPass(state, me, aimX, aimY, false); audio.kick(0.35); }
  if (haveBall && consumePress(input, 'k')) { playPass(state, me, aimX, aimY, true); audio.kick(0.5); }
  if (haveBall && input.mouseClicked) {
    const target = choosePassTarget(state, me, input.mouseX - me.x, input.mouseY - me.y, false);
    playPass(state, me, 1, 0, false, target); audio.kick(0.35);
  }
  if (haveBall && (input.keys.has(' ') || input.keys.has('l'))) {
    state.charging = true;
    state.charge = clamp(state.charge + dt * 1.5, 0, 1);
  } else if (state.charging) {
    if (haveBall) { shootAtGoal(state, me, 0.35 + state.charge * 0.65, aimY); audio.kick(0.4 + state.charge * 0.6); }
    state.charging = false; state.charge = 0;
  }
  if (!haveBall && consumePress(input, 'e')) attemptTackle(state, me, audio);
  if (!haveBall && consumePress(input, 'j')) {
    const nearest = nearestPlayer(state.players, state.ball.x, state.ball.y, 0, true);
    if (nearest) state.controlled = nearest.index;
  }
  if (consumePress(input, 'q')) switchControlled();
  if (consumePress(input, 't')) makeSubstitution();
}
function update(dt) {
  state.time += dt;
  if (consumePress(input, 'p')) state.paused = !state.paused;
  if (consumePress(input, 'r')) { state = createMatch(); setMessage(state, 'Rematch at the Rainline — kick-off!', 3); }
  if (state.paused) return;
  if (state.phase === 'shootout') {
    updateShootout(state, dt, consumePress(input, ' ') || consumePress(input, 'l'), rng, audio);
    advanceMatchClock(state, dt, audio);
    return;
  }
  if (state.phase === 'play') {
    updateHuman(dt);
    updateBothTeamsAi(state, dt, audio, rng, state.controlled);
    updateBall(state, dt);
    collectLooseBall(state, audio);
    applyBallRules(state, audio);
    if (state.passLines.length && rng() < dt * 1.4) state.passLines = [];
  } else {
    // Goal celebration / full time: players mill about, ball settles in the net.
    for (const p of state.players) movePlayerToward(p, p.x, p.y, dt, 0.4);
    updateBall(state, dt);
  }
  advanceMatchClock(state, dt, audio);
  audio.setCrowd(state.crowdExcitement);
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shotMode) update(dt);
  renderFrame(ctx, state);
  endInputFrame(input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

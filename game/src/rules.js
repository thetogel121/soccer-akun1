// Laws of the match: goals, throw-ins, corners, goal kicks, offside, full time, shootout.
import { PITCH, GOAL_HALF, TEAMS, clamp, dist } from './config.js';
import { giveBallTo, kickoffReset, setMessage } from './world.js';
import { nearestPlayer, setPose } from './players.js';
import { checkOffsideOnReceive } from './passing.js';
import { shotOnTarget } from './shooting.js';

const CENTRE_Y = () => PITCH.y + PITCH.h / 2;
export function collectLooseBall(state, audio) {
  const ball = state.ball;
  if (ball.owner || ball.z > 26) return;
  const speed = Math.hypot(ball.vx, ball.vy);
  const catcher = nearestPlayer(state.players, ball.x, ball.y);
  if (!catcher) return;
  const reach = catcher.role === 'GK' ? 40 : 30;
  if (dist(catcher.x, catcher.y, ball.x, ball.y) > reach) return;
  if (speed > 620 && catcher.role !== 'GK') return; // too hot to control
  if (ball.shotBy >= 0 && catcher.team !== ball.shotBy && shotOnTarget(ball, ball.shotBy)) {
    state.stats.onTarget[ball.shotBy]++;
  }
  ball.shotBy = -1;
  if (checkOffsideOnReceive(state, catcher)) {
    state.offsideFlash = 2.2;
    setMessage(state, 'Offside! Flag up — free kick ' + TEAMS[1 - catcher.team].name + '.', 3);
    if (audio) audio.whistle(2);
    const taker = nearestPlayer(state.players, ball.x, ball.y, 1 - catcher.team, true);
    giveBallTo(state, taker);
    return;
  }
  giveBallTo(state, catcher);
  if (catcher.team === 0) state.controlled = catcher.index;
}
function awardGoal(state, scoringTeam, audio) {
  state.score[scoringTeam]++;
  state.lastScorer = scoringTeam;
  state.phase = 'goal'; state.phaseTimer = 3.2;
  state.crowdExcitement = 1;
  state.momentum = clamp(state.momentum + (scoringTeam === 0 ? 0.45 : -0.45), -1, 1);
  if (state.ball.shotBy === scoringTeam) state.stats.onTarget[scoringTeam]++;
  for (const p of state.players) if (p.team === scoringTeam && p.role !== 'GK') setPose(p, 'celebrate', 2.6);
  setMessage(state, 'GOAL! ' + TEAMS[scoringTeam].name + ' ' + state.score[0] + '-' + state.score[1] + ' ' + TEAMS[1 - scoringTeam].name, 3.2);
  if (audio) { audio.roar(1); audio.whistle(1); }
}
function restartFromTouchline(state, audio) {
  const ball = state.ball;
  const throwTeam = 1 - (ball.lastTouch >= 0 ? ball.lastTouch : 0);
  const taker = nearestPlayer(state.players, clamp(ball.x, PITCH.x + 20, PITCH.x + PITCH.w - 20), ball.y, throwTeam, true);
  taker.x = clamp(ball.x, PITCH.x + 24, PITCH.x + PITCH.w - 24);
  taker.y = ball.y < CENTRE_Y() ? PITCH.y + 12 : PITCH.y + PITCH.h - 12;
  giveBallTo(state, taker);
  setMessage(state, 'Throw-in to ' + TEAMS[throwTeam].name + '.', 2);
  if (audio) audio.whistle(1);
}
function restartFromGoalLine(state, crossedRight, audio) {
  const ball = state.ball;
  const attackingTeam = crossedRight ? 0 : 1; // team attacking that goal
  const defendingTeam = 1 - attackingTeam;
  if (ball.lastTouch === defendingTeam) {
    // Corner: attacking winger places it on the arc.
    const taker = nearestPlayer(state.players, ball.x, ball.y, attackingTeam, true);
    taker.x = crossedRight ? PITCH.x + PITCH.w - 16 : PITCH.x + 16;
    taker.y = ball.y < CENTRE_Y() ? PITCH.y + 16 : PITCH.y + PITCH.h - 16;
    giveBallTo(state, taker);
    setMessage(state, 'Corner to ' + TEAMS[attackingTeam].name + ' — swing it in!', 2.6);
  } else {
    const keeper = state.players[defendingTeam * 11];
    giveBallTo(state, keeper); keeper.kickCooldown = 1.2;
    setMessage(state, 'Goal kick. Keeper restarts play.', 2);
  }
  if (audio) audio.whistle(1);
}
export function applyBallRules(state, audio) {
  const ball = state.ball;
  if (state.phase !== 'play') return;
  const inMouth = Math.abs(ball.y - CENTRE_Y()) < GOAL_HALF && ball.z < 80;
  if (ball.x > PITCH.x + PITCH.w + 8 && inMouth) return awardGoal(state, 0, audio);
  if (ball.x < PITCH.x - 8 && inMouth) return awardGoal(state, 1, audio);
  if (ball.y < PITCH.y - 16 || ball.y > PITCH.y + PITCH.h + 16) return restartFromTouchline(state, audio);
  if (ball.x > PITCH.x + PITCH.w + 30) return restartFromGoalLine(state, true, audio);
  if (ball.x < PITCH.x - 30) return restartFromGoalLine(state, false, audio);
  // Posts: a rising shot can clang off the woodwork.
  for (const gx of [PITCH.x, PITCH.x + PITCH.w]) {
    for (const py of [CENTRE_Y() - GOAL_HALF, CENTRE_Y() + GOAL_HALF]) {
      if (dist(ball.x, ball.y, gx, py) < 10 && ball.z < 84 && !ball.owner) {
        ball.vx = -ball.vx * 0.55; ball.vy += (ball.y < py ? -90 : 90);
        setMessage(state, 'Off the post! The Rainline rattles.', 2.6);
        if (audio) audio.clang();
      }
    }
  }
}
export function advanceMatchClock(state, dt, audio) {
  if (state.phase === 'play') state.clockMin += dt / 2; // SECONDS_PER_MINUTE = 2
  if (state.messageTimer > 0) state.messageTimer -= dt;
  if (state.offsideFlash > 0) state.offsideFlash -= dt;
  state.crowdExcitement = Math.max(0.3, state.crowdExcitement - dt * 0.12);
  if (state.ball.owner) state.stats.possessionTicks[state.ball.owner.team]++;
  if (state.phase === 'goal') {
    state.phaseTimer -= dt;
    if (state.phaseTimer <= 0) {
      if (state.clockMin >= 90) finishMatch(state, audio);
      else kickoffReset(state, 1 - state.lastScorer);
    }
    return;
  }
  if (state.phase === 'play' && state.clockMin >= 90) finishMatch(state, audio);
}
export function finishMatch(state, audio) {
  state.clockMin = 90;
  if (audio) audio.whistle(3);
  if (state.score[0] === state.score[1]) {
    state.phase = 'shootout';
    state.shootout = { round: 1, taken: [0, 0], scored: [0, 0], marks: [[], []], winner: -1, timer: 1.2 };
    setMessage(state, 'Full time ' + state.score[0] + '-' + state.score[1] + ' — penalty shootout!', 5);
  } else {
    state.phase = 'end';
    const winner = state.score[0] > state.score[1] ? 0 : 1;
    for (const p of state.players) if (p.team === winner) setPose(p, 'celebrate', 6);
    setMessage(state, 'Full time: ' + TEAMS[winner].name + ' win ' + state.score[0] + '-' + state.score[1] + '!', 8);
    if (audio) audio.roar(1);
  }
}
// Alternating penalties; the human presses shoot to take Harbourline kicks.
export function updateShootout(state, dt, humanShoot, rng, audio) {
  const s = state.shootout;
  if (!s || s.winner >= 0) return;
  s.timer -= dt;
  const turnTeam = (s.taken[0] + s.taken[1]) % 2 === 0 ? 0 : 1;
  if (turnTeam === 0 && !humanShoot && s.timer > -6) return; // wait for the player
  if (s.timer > 0 && turnTeam === 1) return;
  const scored = rng() < (turnTeam === 0 ? 0.78 : 0.72);
  s.taken[turnTeam]++; if (scored) s.scored[turnTeam]++;
  s.marks[turnTeam].push(scored ? 1 : 0);
  s.timer = 1.5;
  setMessage(state, TEAMS[turnTeam].name + (scored ? ' score' : ' miss') + ' — shootout ' + s.scored[0] + '-' + s.scored[1], 2.4);
  if (audio) { if (scored) audio.roar(0.8); else audio.whistle(1); }
  const remaining = [5 - s.taken[0], 5 - s.taken[1]];
  if (s.taken[0] >= 5 && s.taken[1] >= 5 && s.scored[0] !== s.scored[1]) s.winner = s.scored[0] > s.scored[1] ? 0 : 1;
  else if (s.scored[0] > s.scored[1] + remaining[1]) s.winner = 0;
  else if (s.scored[1] > s.scored[0] + remaining[0]) s.winner = 1;
  if (s.winner >= 0) {
    state.phase = 'end';
    setMessage(state, TEAMS[s.winner].name + ' win the shootout ' + s.scored[0] + '-' + s.scored[1] + '!', 8);
  }
}

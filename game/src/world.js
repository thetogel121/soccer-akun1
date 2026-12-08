// Match state: score, clock, phases, statistics, momentum and staged shot poses.
import { PITCH, FORMATION, TEAMS } from './config.js';
import { makeTeamPlayers, placeAtFormation } from './players.js';
import { makeBall, resetBallToCentre } from './ball.js';

export function createMatch() {
  const state = {
    players: [...makeTeamPlayers(0), ...makeTeamPlayers(1)],
    ball: makeBall(),
    score: [0, 0], clockMin: 0, phase: 'play', phaseTimer: 0,
    controlled: 9, charge: 0, charging: false, paused: false,
    message: 'Kick-off at the Rainline!', messageTimer: 4,
    stats: { shots: [0, 0], onTarget: [0, 0], passes: [0, 0], tackles: [0, 0], possessionTicks: [1, 1] },
    shotMap: [], momentum: 0, lastScorer: -1, offsideFlash: 0, passLines: [],
    shootout: null, subsUsed: [0, 0], time: 0, crowdExcitement: 0.35, shotMode: '',
  };
  resetBallToCentre(state);
  giveBallTo(state, state.players[9]);
  return state;
}
export function giveBallTo(state, player) {
  state.ball.owner = player; state.ball.x = player.x + TEAMS[player.team].dir * 14;
  state.ball.y = player.y + 16; state.ball.vx = 0; state.ball.vy = 0; state.ball.z = 0; state.ball.vz = 0;
  state.ball.intended = null; state.ball.shotBy = -1;
}
export function kickoffReset(state, teamWithBall) {
  placeAtFormation(state.players);
  resetBallToCentre(state);
  const striker = state.players[teamWithBall * 11 + 9];
  striker.x = PITCH.x + PITCH.w / 2 - TEAMS[teamWithBall].dir * 18; striker.y = PITCH.y + PITCH.h / 2;
  giveBallTo(state, striker);
  state.phase = 'play'; state.charge = 0; state.charging = false;
}
export function setMessage(state, text, seconds = 3.5) { state.message = text; state.messageTimer = seconds; }
export function clockText(state) {
  const totalSec = Math.floor(state.clockMin * 60);
  const mm = String(Math.min(90, Math.floor(totalSec / 60))).padStart(2, '0');
  const ss = String(totalSec % 60).padStart(2, '0');
  return mm + ':' + ss;
}
export function possessionPercent(state) {
  const [a, b] = state.stats.possessionTicks;
  return Math.round((a / (a + b)) * 100);
}
// The second-deepest defender of the team defending `attackDir` sets the offside line.
export function offsideLineX(state, attackDir) {
  const defenders = state.players.filter((p) => TEAMS[p.team].dir !== attackDir);
  const xs = defenders.map((p) => p.x).sort((a, b) => (attackDir > 0 ? b - a : a - b));
  return xs[1] ?? (attackDir > 0 ? PITCH.x + PITCH.w : PITCH.x);
}
function shiftTeam(state, team, dx, spread = 1) {
  for (const p of state.players) if (p.team === team) {
    p.x += dx; p.y = PITCH.y + PITCH.h / 2 + (p.y - (PITCH.y + PITCH.h / 2)) * spread;
  }
}
// Deterministic poses for the four dossier screenshots (?shot=cover|goal|press|end).
export function stageShot(state, mode) {
  state.shotMode = mode; state.time = 12.4; state.paused = false;
  placeAtFormation(state.players);
  if (mode === 'cover') {
    state.score = [2, 1]; state.clockMin = 78.4; state.momentum = 0.55;
    state.stats = { shots: [13, 8], onTarget: [7, 4], passes: [412, 356], tackles: [18, 21], possessionTicks: [58, 42] };
    state.shotMap = [[0.86,0.42,0],[0.78,0.6,0],[0.92,0.5,0],[0.7,0.35,0],[0.14,0.55,1],[0.2,0.4,1],[0.08,0.48,1]];
    shiftTeam(state, 0, 250); shiftTeam(state, 1, 60);
    const st = state.players[9]; st.x = 902; st.y = 486; st.pose = 'kick'; st.face = 1;
    const gk = state.players[11]; gk.x = 1118; gk.y = 392; gk.pose = 'dive'; gk.face = -1;
    state.players[7].x = 828; state.players[7].y = 344; state.players[7].pose = 'run';
    state.players[10].x = 856; state.players[10].y = 566; state.players[10].pose = 'run';
    state.players[16].x = 990; state.players[16].y = 522; state.players[16].pose = 'slide';
    state.players[14].x = 1024; state.players[14].y = 318;
    state.players[13].x = 1052; state.players[13].y = 470;
    state.ball.owner = null; state.ball.x = 1048; state.ball.y = 404; state.ball.z = 42; state.ball.shotBy = 0;
    state.ball.trail = [[918,472,4],[962,442,16],[1006,420,30],[1048,404,42]];
    state.controlled = 9; setMessage(state, 'No.9 curls it toward the top corner!', 99);
  } else if (mode === 'goal') {
    state.score = [3, 1]; state.clockMin = 79.1; state.phase = 'goal'; state.phaseTimer = 2.6; state.lastScorer = 0;
    state.momentum = 0.9; state.crowdExcitement = 1;
    state.stats = { shots: [14, 8], onTarget: [8, 4], passes: [418, 356], tackles: [18, 21], possessionTicks: [59, 41] };
    state.shotMap = [[0.86,0.42,0],[0.93,0.36,0],[0.78,0.6,0],[0.14,0.55,1],[0.2,0.4,1]];
    shiftTeam(state, 0, 300); shiftTeam(state, 1, 110);
    const scorer = state.players[9]; scorer.x = 1018; scorer.y = 540; scorer.pose = 'celebrate';
    state.players[7].x = 950; state.players[7].y = 492; state.players[7].pose = 'celebrate';
    state.players[10].x = 1086; state.players[10].y = 576; state.players[10].pose = 'celebrate';
    state.players[11].x = 1152; state.players[11].y = 420; state.players[11].pose = 'dive';
    state.ball.owner = null; state.ball.x = 1172; state.ball.y = 366; state.ball.z = 30;
    state.ball.trail = [[1040,470,6],[1100,408,24],[1172,366,30]];
    setMessage(state, 'GOAL! Harbourline 3-1 Northgate', 99);
  } else if (mode === 'press') {
    state.score = [1, 1]; state.clockMin = 57.2; state.momentum = -0.15;
    state.stats = { shots: [8, 9], onTarget: [4, 5], passes: [286, 301], tackles: [24, 19], possessionTicks: [49, 51] };
    state.shotMap = [[0.8,0.5,0],[0.72,0.38,0],[0.18,0.44,1],[0.24,0.62,1]];
    const carrier = state.players[17]; carrier.x = 660; carrier.y = 420; carrier.pose = 'run'; carrier.face = -1;
    giveBallTo(state, carrier);
    state.players[6].x = 706; state.players[6].y = 452; state.players[6].pose = 'slide'; state.players[6].face = -1;
    state.players[8].x = 612; state.players[8].y = 344; state.players[8].pose = 'run';
    state.players[5].x = 560; state.players[5].y = 500;
    state.players[19].x = 548; state.players[19].y = 380; state.players[19].face = -1;
    state.passLines = [[660,420,548,380],[660,420,612,344]];
    state.controlled = 6; setMessage(state, 'Pressing trap: two reds hunt the ball', 99);
  } else if (mode === 'end') {
    state.score = [2, 2]; state.clockMin = 90; state.phase = 'shootout';
    state.stats = { shots: [15, 13], onTarget: [8, 7], passes: [502, 471], tackles: [27, 25], possessionTicks: [53, 47] };
    state.shotMap = [[0.86,0.42,0],[0.78,0.6,0],[0.92,0.5,0],[0.14,0.55,1],[0.2,0.4,1],[0.08,0.48,1]];
    state.shootout = { round: 4, taken: [4, 4], scored: [3, 2], marks: [[1,1,0,1],[1,0,1,0]], winner: -1, timer: 0 };
    state.players.forEach((p, i) => {
      const teamRow = p.team === 0 ? 0 : 1;
      p.x = 430 + (i % 11) * 42; p.y = 486 + teamRow * 92; p.pose = i % 3 === 0 ? 'celebrate' : 'idle'; p.face = 1;
    });
    state.ball.owner = null; state.ball.x = 640; state.ball.y = 532; state.ball.z = 0; state.ball.trail = [];
    setMessage(state, 'Full time 2-2 — penalty shootout', 99);
  }
}
export { FORMATION };

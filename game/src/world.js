// Match state for Golden Hour Derby: players, ball, clock, score, shot map,
// momentum, crowd excitement and the commentary ticker all live here so
// every other module reads one shared, inspectable world object.

import { FORMATION, PITCH_W, PITCH_H, TEAMS } from "./config.js";

export const W = {
  phase: "menu",            // menu | play | goal | fulltime | paused
  phaseTimer: 0,
  time: 0,                  // seconds played in this match
  clockMinute: 0,           // displayed match minute, 0..90
  score: [0, 0],
  players: [],
  ball: null,
  controlled: null,         // the human-driven Solmar player
  owner: null,              // player currently dribbling, or null if loose
  lastTouchTeam: 0,
  momentum: 0.55,           // 0..1, Solmar share of the momentum bar
  pressHeld: false,
  shotCharge: 0,            // 0..1 while the shot button is held
  shotMap: [],              // {x, y, team, goal} dots for the mini shot map
  stats: { shots: [0, 0], passes: [0, 0], possession: [0, 0] },
  commentary: "Golden hour at the Curva Bowl — Solmar Rovers host Luna City.",
  crowdExcitement: 0.35,    // 0..1, drives jumping fans and confetti
  confetti: [],
  goalFlash: 0,
  netBulge: [0, 0],         // billowing-net animation per goal, decays to 0
  shake: 0,
  events: [],               // sound cues queued for audio.js
  aimX: PITCH_W * 0.75,
  aimY: PITCH_H / 2,
  seed: 7,
};

// Small deterministic PRNG so crowd layout and staged shots are stable.
export function rand() {
  W.seed = (W.seed * 1103515245 + 12345) % 2147483648;
  return W.seed / 2147483648;
}

function makePlayer(teamIndex, slot, index) {
  const mirror = teamIndex === 1;
  const homeX = mirror ? PITCH_W - slot.homeX : slot.homeX;
  return {
    team: teamIndex,
    role: slot.role,
    number: slot.number,
    homeX,
    homeY: slot.homeY,
    x: homeX,
    y: slot.homeY,
    vx: 0,
    vy: 0,
    faceX: TEAMS[teamIndex].attackDir,
    faceY: 0,
    stamina: 1,
    runPhase: index * 1.7,
    kickAnim: 0,
    diveAnim: 0,
    diveDir: 0,
    skin: TEAMS[teamIndex].skinTones[index % TEAMS[teamIndex].skinTones.length],
    aiTimer: 0,
    targetX: homeX,
    targetY: slot.homeY,
  };
}

export function makeBall() {
  return {
    x: PITCH_W / 2, y: PITCH_H / 2,
    vx: 0, vy: 0,
    z: 0, vz: 0,            // height above the pitch for rising shots
    spin: 0,                // Magnus spin, bends shots sideways in flight
    curve: 0,               // current sideways bend strength
    trail: [],              // recent positions, drawn as the curve trail
    looseTimer: 0,
    passTarget: null,
    shotBy: -1,
  };
}

export function resetTeams(kickoffTeam) {
  W.players = [];
  for (let team = 0; team < 2; team++) {
    FORMATION.forEach((slot, i) => W.players.push(makePlayer(team, slot, i)));
  }
  W.ball = makeBall();
  const striker = W.players.find((p) => p.team === kickoffTeam && p.role === "forward");
  striker.x = PITCH_W / 2 - TEAMS[kickoffTeam].attackDir * 26;
  striker.y = PITCH_H / 2 + 18;
  const playmaker = W.players.find((p) => p.team === kickoffTeam && p.number === 10);
  playmaker.x = PITCH_W / 2 - TEAMS[kickoffTeam].attackDir * 70;
  playmaker.y = PITCH_H / 2 - 40;
  W.owner = striker;
  W.lastTouchTeam = kickoffTeam;
  W.controlled = kickoffTeam === 0 ? striker : nearestSolmarToBall();
  W.shotCharge = 0;
  W.pressHeld = false;
}

export function nearestSolmarToBall() {
  let best = null;
  let bestDist = Infinity;
  for (const p of W.players) {
    if (p.team !== 0 || p.role === "keeper") continue;
    const d = Math.hypot(p.x - W.ball.x, p.y - W.ball.y);
    if (d < bestDist) { bestDist = d; best = p; }
  }
  return best;
}

export function resetMatch() {
  W.time = 0;
  W.clockMinute = 0;
  W.score = [0, 0];
  W.momentum = 0.55;
  W.shotMap = [];
  W.stats = { shots: [0, 0], passes: [0, 0], possession: [0, 0] };
  W.confetti = [];
  W.goalFlash = 0;
  W.netBulge = [0, 0];
  W.commentary = "Kick-off under a copper sky — the derby is alive!";
  resetTeams(0);
  W.phase = "play";
}

export function say(text) {
  W.commentary = text;
}

export function cue(sound) {
  W.events.push(sound);
}

// Deterministic staging for screenshots (?shot=cover|goal|press|fulltime).
// Each scene arranges real match state — score, clock, shot map, player
// positions, a curving ball in flight — and the normal renderer draws it,
// so every screenshot is an honest render of the game itself.

import { PITCH_W, PITCH_H } from "./config.js";
import { W, resetMatch, say } from "./world.js";
import { spawnConfetti } from "./crowd.js";

function place(team, number, x, y, faceX, faceY) {
  const player = W.players.find((p) => p.team === team && p.number === number);
  if (!player) return null;
  player.x = x;
  player.y = y;
  player.vx = faceX * 150;
  player.vy = faceY * 150;
  player.faceX = faceX;
  player.faceY = faceY;
  player.stamina = 0.55 + (number % 5) * 0.1;
  return player;
}

function seedShotMap() {
  W.shotMap = [
    { x: 820, y: 210, team: 0, goal: true },
    { x: 790, y: 330, team: 0, goal: false },
    { x: 880, y: 270, team: 0, goal: true },
    { x: 760, y: 160, team: 0, goal: false },
    { x: 230, y: 300, team: 1, goal: true },
    { x: 300, y: 210, team: 1, goal: false },
    { x: 190, y: 380, team: 1, goal: false },
  ];
  W.stats.shots = [9, 6];
  W.stats.passes = [86, 71];
  W.stats.possession = [58, 42];
}

function baseScene() {
  resetMatch();
  W.score = [2, 1];
  W.clockMinute = 84.2;
  W.time = 168;
  W.momentum = 0.68;
  W.crowdExcitement = 0.82;
  seedShotMap();
  // Solmar (red) attacking right, spread across the whole pitch.
  place(0, 1, 52, 270, 1, 0);
  place(0, 4, 250, 150, 1, 0.2);
  place(0, 5, 235, 395, 1, -0.2);
  place(0, 8, 455, 115, 1, 0.3);
  place(0, 6, 440, 430, 1, -0.3);
  place(0, 10, 585, 300, 1, -0.15);
  place(0, 9, 760, 235, 1, 0.1);
  // Luna City (blue) defending, keeper set on his line.
  place(1, 1, 1002, 262, -1, 0);
  place(1, 4, 845, 175, -1, 0.2);
  place(1, 5, 855, 380, -1, -0.2);
  place(1, 8, 660, 140, -1, 0.3);
  place(1, 6, 650, 415, -1, -0.3);
  place(1, 10, 520, 185, -1, 0.2);
  place(1, 9, 360, 320, -1, -0.1);
}

function curveTrail(fromX, fromY, toX, toY, bend, lift) {
  W.ball.trail = [];
  for (let i = 14; i >= 1; i--) {
    const t = i / 15;
    const x = fromX + (toX - fromX) * (1 - t);
    const y = fromY + (toY - fromY) * (1 - t) + Math.sin(t * Math.PI) * bend;
    W.ball.trail.push({ x, y, z: lift * (1 - t) * 0.8 });
  }
}

export function stageShot(name) {
  if (!name) return false;
  baseScene();
  if (name === "cover") {
    // The number 10 has just bent a rising shot; it curves toward the far
    // corner past a diving keeper while the striker follows in.
    const shooter = place(0, 10, 700, 330, 1, -0.35);
    shooter.kickAnim = 0.85;
    place(0, 9, 845, 300, 1, -0.1);
    const keeper = place(1, 1, 1006, 238, -1, 0);
    keeper.diveAnim = 0.82;
    keeper.diveDir = -1;
    W.ball.x = 905;
    W.ball.y = 232;
    W.ball.z = 52;
    W.ball.vx = 620;
    W.ball.vy = -140;
    W.ball.vz = 90;
    W.ball.shotBy = 0;
    curveTrail(712, 326, 905, 232, -46, 52);
    W.owner = null;
    W.controlled = shooter;
    W.shotCharge = 0;
    say("He bends it with the outside of the boot — curving toward the top corner!");
  } else if (name === "goal") {
    W.score = [3, 1];
    W.clockMinute = 86.05;
    W.phase = "goal";
    W.phaseTimer = 99;
    W.goalFlash = 0.55;
    W.netBulge[1] = 1;
    W.crowdExcitement = 1;
    const scorer = place(0, 9, 920, 330, 0.4, 1);
    scorer.kickAnim = 0.4;
    place(0, 10, 820, 390, 1, 0.4);
    const keeper = place(1, 1, 1004, 300, -1, 0);
    keeper.diveAnim = 0.55;
    keeper.diveDir = 1;
    W.ball.x = PITCH_W + 26;
    W.ball.y = 222;
    W.ball.z = 38;
    W.ball.vx = 60;
    W.ball.vy = 0;
    curveTrail(845, 315, PITCH_W + 26, 222, -38, 38);
    W.owner = null;
    W.controlled = scorer;
    spawnConfetti();
    for (const piece of W.confetti) piece.y += 260;
    say("GOAL! Solmar Rovers bend it into the top corner — golden hour glory!");
  } else if (name === "press") {
    W.clockMinute = 67.4;
    W.pressHeld = true;
    W.momentum = 0.6;
    const carrier = place(1, 10, 565, 275, -1, 0.15);
    const hunterA = place(0, 10, 520, 238, 1, 0.55);
    const hunterB = place(0, 8, 512, 330, 1, -0.6);
    const controlled = place(0, 9, 640, 300, -1, -0.2);
    hunterA.kickAnim = 0.55;
    W.owner = carrier;
    W.controlled = controlled;
    W.ball.x = carrier.x - 24;
    W.ball.y = carrier.y + 6;
    W.ball.z = 0;
    W.ball.trail = [];
    say("Pressing trap springs shut — Solmar win it high up the pitch!");
  } else if (name === "fulltime") {
    W.score = [3, 1];
    W.clockMinute = 90;
    W.phase = "fulltime";
    W.crowdExcitement = 0.95;
    place(0, 9, 600, 270, 0.3, 1);
    place(0, 10, 520, 330, 0.6, 0.8);
    W.owner = W.players.find((p) => p.team === 0 && p.number === 10);
    W.ball.x = 545;
    W.ball.y = 345;
    W.ball.trail = [];
    spawnConfetti();
    for (const piece of W.confetti) piece.y += 200;
    say("Full time at the Curva Bowl — Solmar Rovers take the derby!");
  } else {
    return false;
  }
  W.phase = name === "goal" ? "goal" : name === "fulltime" ? "fulltime" : "play";
  return true;
}

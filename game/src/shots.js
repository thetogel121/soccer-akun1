// Deterministic screenshot staging (?shot=cover|goal|pressing|end).
import { celebrateGoal } from './crowd.js';

function place(world, index, x, y, facing = 1) {
  const player = world.players[index];
  player.x = x; player.y = y; player.facing = facing;
  player.vx = facing * 8; player.vy = 0; player.runPhase = index * 1.31;
  return player;
}

export function stageShot(world, name) {
  world.phase = 'play';
  world.score = [2, 1];
  world.matchClock = (78.4 / 90) * 180;
  world.momentum = 0.82; world.teamStamina = 0.68;
  world.crowdExcitement = 0.55;
  world.stats = { shots: [9, 6], passes: [64, 48], possession: [58, 42], saves: [3, 4] };
  world.scorers = ["DER 23'", "CTY 51'", "DER 67'"];
  // Rovers attacking the right goal, City defending it; both goals in frame.
  place(world, 0, 4, 34); place(world, 1, 30, 16); place(world, 2, 46, 50);
  place(world, 3, 58, 26); const striker = place(world, 4, 76, 38);
  place(world, 5, 101, 34, -1); place(world, 6, 84, 20, -1); place(world, 7, 72, 52, -1);
  place(world, 8, 62, 40, -1); place(world, 9, 48, 30, -1);
  world.activeIndex = 4;
  world.ticker = 'Through ball! The Rovers striker races clear — the derby is alive!';

  if (name === 'cover') {
    // A travelling through ball with a bright trail, striker about to collect.
    for (const p of world.players) p.hasBall = false;
    world.ball.owner = null;
    world.ball.x = 70; world.ball.y = 35.5; world.ball.z = 0.4;
    world.ball.vx = 30; world.ball.vy = 4; world.ball.vz = 1;
    world.ball.trail = [];
    for (let i = 14; i >= 0; i--) {
      world.ball.trail.push({ x: 70 - i * 1.15, y: 35.5 - i * 0.16, z: 0.4 });
    }
    striker.kickTimer = 0;
  } else if (name === 'goal') {
    world.phase = 'goal'; world.goalTeam = 0; world.banner = 'GOAL!'; world.bannerTimer = 3.0;
    world.score = [3, 1]; world.scorers.push("DER 79'");
    for (const p of world.players) p.hasBall = false;
    world.ball.owner = null;
    world.ball.x = 103.4; world.ball.y = 29.5; world.ball.z = 1.9;
    world.ball.vx = 4; world.ball.vy = 0; world.ball.vz = 0;
    world.ball.trail = [];
    for (let i = 14; i >= 0; i--) {
      world.ball.trail.push({ x: 103.4 - i * 1.3, y: 29.5 + i * 0.55, z: Math.max(0, 1.9 - i * 0.14) });
    }
    world.players[5].diveTimer = 0.45;
    striker.x = 88; striker.y = 30; striker.kickTimer = 0.2;
    world.ticker = 'GOAL FOR THE ROVERS! Top corner — the red end absolutely erupts!';
    celebrateGoal(world, 0);
    for (const piece of world.confetti) piece.y = Math.random() * 420;
  } else if (name === 'pressing') {
    world.pressingTimer = 2.4; world.teamStamina = 0.44; world.momentum = 0.6;
    const carrier = place(world, 8, 56, 34, -1);
    place(world, 3, 53.4, 31.4); place(world, 2, 53.6, 37.2); place(world, 4, 64, 42);
    for (const p of world.players) p.hasBall = false;
    carrier.hasBall = true; world.ball.owner = carrier;
    world.ball.x = carrier.x - 1.2; world.ball.y = carrier.y + 0.5; world.ball.z = 0;
    world.activeIndex = 4;
    world.ticker = 'PRESSING TRAP! Two red shirts swarm the carrier — win it and counter!';
  } else if (name === 'end') {
    world.phase = 'end'; world.score = [3, 1]; world.matchClock = 180;
    world.scorers = ["DER 23'", "CTY 51'", "DER 67'", "DER 79'"];
    for (const p of world.players) p.hasBall = false;
    world.ball.owner = null; world.ball.x = 52.5; world.ball.y = 34; world.ball.z = 0;
    world.ball.vx = 0; world.ball.vy = 0;
    world.ticker = 'Full time at the derby — Rovers 3, City 1. What a night!';
    celebrateGoal(world, 0);
    for (const piece of world.confetti) piece.y = Math.random() * 500;
  }
  return world;
}

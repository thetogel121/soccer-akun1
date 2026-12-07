// Ball physics: a travelling pass, a rising shot, posts, goals and restarts.
import { PITCH, clamp } from './config.js';
import { giveBall, resetKickoff, setTicker, showBanner } from './world.js';
import { celebrateGoal } from './crowd.js';
import { playGoalCheer, playPostClang, playWhistle } from './audio.js';

export function updateBall(world, dt) {
  const ball = world.ball;
  ball.trail.push({ x: ball.x, y: ball.y, z: ball.z });
  if (ball.trail.length > 16) ball.trail.shift();
  if (ball.owner) {
    const owner = ball.owner;
    ball.x = owner.x + owner.facing * 1.15;
    ball.y = owner.y + 0.55;
    ball.z = 0;
    return;
  }
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.z = Math.max(0, ball.z + ball.vz * dt);
  ball.vz -= 26 * dt;
  if (ball.z === 0 && ball.vz < 0) ball.vz = -ball.vz * 0.42;
  const friction = ball.z > 0.4 ? 0.995 : Math.pow(0.35, dt);
  ball.vx *= friction; ball.vy *= friction;
  ball.spin += Math.hypot(ball.vx, ball.vy) * dt;

  // Goal posts: a rising shot can clang off the woodwork and bounce back in.
  for (const goalX of [0, PITCH.length]) {
    for (const postY of [PITCH.width / 2 - PITCH.goalHalfWidth, PITCH.width / 2 + PITCH.goalHalfWidth]) {
      if (Math.abs(ball.x - goalX) < 0.55 && Math.abs(ball.y - postY) < 0.55 && ball.z < 3.2) {
        ball.vx = -ball.vx * 0.62; ball.x += Math.sign(ball.vx) * 0.8;
        playPostClang(); setTicker(world, 'OFF THE POST! The whole stand gasps as it bounces away!');
      }
    }
  }

  const inGoalMouth = Math.abs(ball.y - PITCH.width / 2) < PITCH.goalHalfWidth && ball.z < 3.4;
  if ((ball.x < -1.6 || ball.x > PITCH.length + 1.6) && inGoalMouth) {
    scoreGoal(world, ball.x > PITCH.length / 2 ? 0 : 1);
    return;
  }
  if (ball.x < -2 || ball.x > PITCH.length + 2 || ball.y < -2 || ball.y > PITCH.width + 2) {
    restartFromOut(world);
    return;
  }
  // Loose-ball pickup: the nearest player who reaches a slow ball collects it.
  const speed = Math.hypot(ball.vx, ball.vy);
  if (ball.z < 1.6) {
    let nearest = null, best = 1.5;
    for (const player of world.players) {
      const d = Math.hypot(player.x - ball.x, player.y - ball.y);
      if (d < best) { best = d; nearest = player; }
    }
    if (nearest && (speed < 26 || nearest.role === 'GK')) {
      if (nearest.role === 'GK' && speed > 14) {
        world.stats.saves[nearest.team]++;
        setTicker(world, `WHAT A SAVE! The ${nearest.team === 0 ? 'Rovers' : 'City'} keeper claws it away!`);
      }
      giveBall(world, nearest);
    }
  }
}

function scoreGoal(world, team) {
  world.score[team]++;
  world.goalTeam = team;
  world.phase = 'goal';
  world.bannerTimer = 3.2;
  const minute = Math.max(1, Math.round((world.matchClock / 180) * 90));
  world.scorers.push(`${team === 0 ? 'DER' : 'CTY'} ${minute}'`);
  showBanner(world, 'GOAL!', 3.2);
  setTicker(world, team === 0
    ? 'GOAL FOR THE ROVERS! The red end erupts — scarves, flags and pure noise!'
    : 'GOAL FOR CITY! The away end bounces behind the goal!');
  celebrateGoal(world, team);
  playGoalCheer();
  playWhistle(2);
  world.ball.vx *= 0.15; world.ball.vy *= 0.15;
}

function restartFromOut(world) {
  const ball = world.ball;
  const attackingRight = ball.lastTouch === 0;
  const corner = (ball.x > PITCH.length && attackingRight) || (ball.x < 0 && !attackingRight);
  if (corner) {
    const team = attackingRight ? 0 : 1;
    const taker = world.players[team * 5 + 3];
    taker.x = attackingRight ? PITCH.length - 2 : 2;
    taker.y = ball.y < PITCH.width / 2 ? 2 : PITCH.width - 2;
    giveBall(world, taker);
    setTicker(world, 'Corner kick — whipped into a crowded box, everyone up!');
  } else if (ball.x < 0 || ball.x > PITCH.length) {
    const defendingTeam = ball.x > PITCH.length ? 1 : 0;
    giveBall(world, world.players[defendingTeam * 5]);
    setTicker(world, 'Goal kick. The keeper slows it down and picks a pass.');
  } else {
    const team = ball.lastTouch === 0 ? 1 : 0;
    const taker = world.players[team * 5 + 2];
    taker.x = clamp(ball.x, 4, PITCH.length - 4);
    taker.y = ball.y < PITCH.width / 2 ? 1.5 : PITCH.width - 1.5;
    giveBall(world, taker);
    setTicker(world, 'Throw-in, taken quickly — the tempo never drops on derby day.');
  }
}

export function afterGoalKickoff(world) {
  resetKickoff(world, world.goalTeam === 0 ? 1 : 0);
  world.phase = 'play';
}

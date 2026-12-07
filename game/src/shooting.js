// Shooting: a charged strike that rises toward the corner, shadow and all.
import { PITCH } from './config.js';
import { launchBall } from './passing.js';
import { setTicker } from './world.js';

export function chargeShot(world, dt) {
  world.shotCharge = Math.min(1, world.shotCharge + dt * 1.5);
}

export function releaseShot(world, shooter, aimY) {
  const goalX = shooter.team === 0 ? PITCH.length + 1 : -1;
  const centre = PITCH.width / 2;
  const cornerOffset = (aimY < centre ? -1 : 1) * (3.4 + world.shotCharge * 2.1);
  const targetY = centre + cornerOffset;
  const power = 30 + world.shotCharge * 22;
  const lift = 3.5 + world.shotCharge * 7.5; // the shot visibly rises off the turf
  launchBall(world, shooter, goalX, targetY, power, lift);
  world.stats.shots[shooter.team]++;
  world.shotCharge = 0;
  setTicker(world, shooter.team === 0
    ? 'HE HITS IT! Rising toward the top corner — the crowd is on its feet!'
    : 'City let fly! It is climbing toward the far corner!');
  // The defending keeper reads the shot and dives across his goal.
  const keeper = world.players[(1 - shooter.team) * 5];
  keeper.diveTimer = 0.7;
  keeper.y += Math.sign(targetY - keeper.y) * Math.min(4.6, Math.abs(targetY - keeper.y) * 0.8);
}

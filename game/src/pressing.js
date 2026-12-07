// Pressing trap: two Rovers hunt the ball carrier, at a team-stamina cost.
import { distance } from './config.js';
import { movePlayerToward, sprintSpeed } from './players.js';
import { giveBall, setTicker } from './world.js';

export function callPress(world) {
  if (world.teamStamina < 0.18) {
    setTicker(world, 'Too tired to press — the Rovers need a breather first.');
    return;
  }
  world.pressingTimer = 2.6;
  world.teamStamina = Math.max(0, world.teamStamina - 0.22);
  setTicker(world, 'PRESSING TRAP! Two red shirts swarm the ball carrier!');
}

export function updatePressing(world, dt) {
  if (world.pressingTimer <= 0) return;
  world.pressingTimer -= dt;
  const carrier = world.ball.owner;
  if (!carrier || carrier.team === 0) return;
  const hunters = world.players
    .filter((p) => p.team === 0 && p.role !== 'GK' && p.slot !== world.activeIndex)
    .sort((a, b) => distance(a.x, a.y, carrier.x, carrier.y) - distance(b.x, b.y, carrier.x, carrier.y))
    .slice(0, 2);
  hunters.forEach((hunter, index) => {
    const angle = index === 0 ? 0.7 : -0.7;
    movePlayerToward(hunter, carrier.x + Math.cos(angle) * 1.6, carrier.y + Math.sin(angle) * 2.2,
      sprintSpeed(hunter, 17), dt);
    if (distance(hunter.x, hunter.y, carrier.x, carrier.y) < 1.7 && Math.random() < dt * 2.4) {
      giveBall(world, hunter);
      world.momentum = Math.min(1, world.momentum + 0.18);
      setTicker(world, 'Won it back! The press pays off — Rovers counter at pace!');
    }
  });
}

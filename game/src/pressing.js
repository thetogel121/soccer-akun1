// Pressing: holding Space sends the two nearest Solmar players hunting
// the ball carrier while the rest squeeze up. It wins the ball high, but
// drains team stamina — press in bursts or get played through.

import { PRESS_RADIUS, clamp } from "./config.js";
import { W, say, cue } from "./world.js";
import { movePlayerToward } from "./players.js";

export function updatePressing(dt) {
  if (!W.pressHeld || !W.owner || W.owner.team === 0) return false;
  const carrier = W.owner;
  const hunters = W.players
    .filter((p) => p.team === 0 && p.role !== "keeper" && p !== W.controlled)
    .sort((a, b) => Math.hypot(a.x - carrier.x, a.y - carrier.y)
      - Math.hypot(b.x - carrier.x, b.y - carrier.y))
    .slice(0, 2);
  let anyInRange = false;
  hunters.forEach((hunter, i) => {
    const d = Math.hypot(hunter.x - carrier.x, hunter.y - carrier.y);
    if (d < PRESS_RADIUS) anyInRange = true;
    // First hunter attacks the ball, second cuts the escape lane.
    const tx = i === 0 ? carrier.x : carrier.x - 70;
    const ty = i === 0 ? carrier.y : carrier.y + (carrier.y < 270 ? 80 : -80);
    movePlayerToward(hunter, tx, ty, dt, 1.14);
    hunter.stamina = clamp(hunter.stamina - dt * 0.1, 0, 1);
    if (d < 30 && hunter.stamina > 0.12) {
      W.owner = hunter;
      W.controlled = hunter;
      W.lastTouchTeam = 0;
      W.momentum = clamp(W.momentum + 0.09, 0.05, 0.95);
      say("Pressing trap springs shut — Solmar win it high up the pitch!");
      cue("tackle");
      W.crowdExcitement = Math.min(1, W.crowdExcitement + 0.3);
    }
  });
  return anyInRange;
}

// A controlled tackle: lunge at the carrier when close. Mistime it and
// you are beaten; time it and the crowd roars.
export function attemptTackle() {
  const tackler = W.controlled;
  if (!tackler || !W.owner || W.owner.team === 0) return;
  const d = Math.hypot(tackler.x - W.owner.x, tackler.y - W.owner.y);
  tackler.kickAnim = 1;
  if (d < 44) {
    W.owner = tackler;
    W.lastTouchTeam = 0;
    W.momentum = clamp(W.momentum + 0.07, 0.05, 0.95);
    say("Crunching tackle! The Curva end loves that.");
    cue("tackle");
    W.crowdExcitement = Math.min(1, W.crowdExcitement + 0.35);
  } else {
    tackler.stamina = clamp(tackler.stamina - 0.12, 0, 1);
    say("He dives in and misses — Luna City break away!");
  }
}

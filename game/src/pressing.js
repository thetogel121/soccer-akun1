// Pressing and tackling: the nearest defender hunts, a second cuts the lane.
import { dist, clamp } from './config.js';
import { setPose } from './players.js';
import { setMessage, giveBallTo } from './world.js';

export function attemptTackle(state, tackler, audio) {
  const carrier = state.ball.owner;
  setPose(tackler, 'slide', 0.55);
  if (!carrier || carrier.team === tackler.team) return false;
  const d = dist(tackler.x, tackler.y, carrier.x, carrier.y);
  const clean = d < 46 && tackler.stamina > 0.3;
  if (clean) {
    giveBallTo(state, tackler);
    state.stats.tackles[tackler.team]++;
    state.momentum = clamp(state.momentum + (tackler.team === 0 ? 0.12 : -0.12), -1, 1);
    setMessage(state, 'Won it clean! ' + (tackler.team === 0 ? 'Harbourline' : 'Northgate') + ' break forward.', 2.6);
    if (audio) audio.thud();
    return true;
  }
  tackler.stamina = clamp(tackler.stamina - 0.06, 0.25, 1);
  setMessage(state, 'Slide missed — the carrier rides it.', 1.8);
  return false;
}
// Who presses: closest outfielder to the carrier; the next one screens the pass.
export function pressingAssignments(state, defendingTeam) {
  const carrier = state.ball.owner;
  if (!carrier || carrier.team === defendingTeam) return { hunter: null, screen: null };
  const sorted = state.players
    .filter((p) => p.team === defendingTeam && p.role !== 'GK')
    .sort((a, b) => dist(a.x, a.y, carrier.x, carrier.y) - dist(b.x, b.y, carrier.x, carrier.y));
  return { hunter: sorted[0] || null, screen: sorted[1] || null };
}

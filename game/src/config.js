// RAINLINE DERBY — floodlit rainy-night 11v11 stadium soccer.
// Original teams: Harbourline (red/white, you) vs Northgate (blue/yellow).
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const PITCH = { x: 96, y: 176, w: 1088, h: 444 };
export const GOAL_HALF = 58;          // half the goal mouth, px
export const GOAL_DEPTH = 36;
export const MATCH_MINUTES = 90;
export const SECONDS_PER_MINUTE = 2;  // a full match in about three minutes
export const TEAMS = [
  { name: 'HARBOURLINE', short: 'HAR', shirt: '#d7263d', shirtAlt: '#ffffff', shorts: '#ffffff', socks: '#d7263d', gk: '#19c37d', dir: 1 },
  { name: 'NORTHGATE', short: 'NOR', shirt: '#1450c8', shirtAlt: '#ffd23f', shorts: '#0d2a63', socks: '#ffd23f', gk: '#ff8c1a', dir: -1 },
];
// 4-3-3 shape as pitch fractions (x from own goal, y across), numbers and roles.
export const FORMATION = [
  { fx: 0.035, fy: 0.50, num: 1, role: 'GK' },
  { fx: 0.16, fy: 0.14, num: 2, role: 'RB' }, { fx: 0.13, fy: 0.38, num: 5, role: 'CB' },
  { fx: 0.13, fy: 0.62, num: 4, role: 'CB' }, { fx: 0.16, fy: 0.86, num: 3, role: 'LB' },
  { fx: 0.34, fy: 0.28, num: 8, role: 'CM' }, { fx: 0.30, fy: 0.52, num: 6, role: 'DM' },
  { fx: 0.34, fy: 0.74, num: 10, role: 'AM' },
  { fx: 0.52, fy: 0.16, num: 7, role: 'RW' }, { fx: 0.56, fy: 0.50, num: 9, role: 'ST' },
  { fx: 0.52, fy: 0.84, num: 11, role: 'LW' },
];
export const SKIN_TONES = ['#f2c79b', '#d99a63', '#a96a3f', '#7c4a26', '#f7d7b5', '#c07f4e'];
export const HAIR_COLOURS = ['#191410', '#3a2415', '#6b4423', '#111111', '#8a8d91', '#241a12'];
export function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
export function dist(ax, ay, bx, by) { return Math.hypot(bx - ax, by - ay); }
export function lerp(a, b, t) { return a + (b - a) * t; }
// Small deterministic generator so staged screenshots and crowd dots never change.
export function seededRandom(seed) {
  let s = seed >>> 0;
  return function next() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

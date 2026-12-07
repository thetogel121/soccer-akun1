// DERBY DAY match constants: pitch size, tempo, teams and control bindings.
export const SCREEN = { width: 1280, height: 720 };
export const PITCH = { length: 105, width: 68, goalHalfWidth: 6.2, boxDepth: 16, boxHalfWidth: 20 };
export const MATCH_SECONDS = 180; // three real minutes shown as a 90 minute clock
export const HOME_TEAM = {
  code: 'DER', name: 'Derby Rovers', shirt: '#d7263d', shirtDark: '#9e1428',
  shorts: '#ffffff', socks: '#d7263d', skinTones: ['#f2c49b', '#c68642', '#8d5524', '#ffdbac', '#e0ac69'],
};
export const AWAY_TEAM = {
  code: 'CTY', name: 'City Athletic', shirt: '#1450b4', shirtDark: '#0b3578',
  shorts: '#ffd23f', socks: '#1450b4', skinTones: ['#8d5524', '#ffdbac', '#c68642', '#f2c49b', '#e0ac69'],
};
export const FORMATIONS = {
  balanced: [[4, 34], [26, 18], [38, 46], [52, 24], [66, 38]],
  attacking: [[4, 34], [34, 16], [48, 48], [62, 22], [78, 36]],
  defensive: [[4, 34], [18, 20], [26, 46], [38, 26], [52, 38]],
};
export const KEYS_HELP =
  'WASD move · SHIFT sprint · J pass · K through ball · hold L shoot · SPACE press · Q switch · 1/2/3 formation · P pause · R restart';
export function clamp(value, low, high) { return Math.max(low, Math.min(high, value)); }
export function distance(ax, ay, bx, by) { return Math.hypot(bx - ax, by - ay); }
export function lerp(a, b, t) { return a + (b - a) * t; }

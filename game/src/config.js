// Golden Hour Derby — shared constants for the 2.5D floodlit stadium.
// Logical pitch coordinates run x: 0..1050 (goal to goal), y: 0..540
// (touchline to touchline). render.js projects them onto the trapezoid
// pitch so the whole field, both goals and all 14 players stay on screen.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const PITCH_W = 1050;
export const PITCH_H = 540;
export const GOAL_HALF = 86;          // half the goal mouth, logical units
export const GOAL_DEPTH = 46;         // how deep the net box reaches
export const MATCH_SECONDS = 180;     // a full match lasts three real minutes
export const CLOCK_START = 0;         // displayed minute starts at kick-off
export const BALL_RADIUS = 13;        // deliberately oversized, readable ball
export const PLAYER_SPEED = 215;
export const SPRINT_SPEED = 315;
export const PASS_SPEED = 520;
export const THROUGH_SPEED = 610;
export const SHOT_SPEED = 760;
export const MAGNUS_BEND = 210;       // sideways curve acceleration on shots
export const PRESS_RADIUS = 260;

export const TEAMS = [
  {
    id: "sol", short: "SOL", name: "Solmar Rovers", attackDir: 1,
    shirt: "#e63946", shirtDark: "#a41623", shorts: "#ffffff",
    socks: "#e63946", skinTones: ["#f2c79b", "#c68863", "#8d5524", "#ffdbac"],
  },
  {
    id: "lun", short: "LUN", name: "Luna City", attackDir: -1,
    shirt: "#1d4ed8", shirtDark: "#12307e", shorts: "#fbbf24",
    socks: "#1d4ed8", skinTones: ["#ffdbac", "#e0ac69", "#a0663a", "#6b4423"],
  },
];

// 7-a-side formation, home positions in logical pitch units for the team
// defending the left goal. The other team mirrors x. Roles drive the AI:
// keeper guards the line, defenders hold shape, midfielders offer angles,
// forwards stretch the last line for through balls.
export const FORMATION = [
  { role: "keeper",   number: 1,  homeX: 46,  homeY: 270 },
  { role: "defender", number: 4,  homeX: 210, homeY: 150 },
  { role: "defender", number: 5,  homeX: 195, homeY: 390 },
  { role: "midfield", number: 8,  homeX: 400, homeY: 120 },
  { role: "midfield", number: 10, homeX: 430, homeY: 270 },
  { role: "midfield", number: 6,  homeX: 400, homeY: 425 },
  { role: "forward",  number: 9,  homeX: 600, homeY: 270 },
];

export const AD_BOARDS = [
  ["GOLDEN HOUR COLA", "#b45309", "#fff7ed"],
  ["MAGNUS TYRES", "#7c2d12", "#ffedd5"],
  ["SOLMAR AIR", "#991b1b", "#fee2e2"],
  ["CURVA SNACKS", "#065f46", "#d1fae5"],
  ["LUNA MOTORS", "#1e3a8a", "#dbeafe"],
  ["DERBY ALE", "#713f12", "#fef3c7"],
];

export function clamp(value, lo, hi) {
  return value < lo ? lo : value > hi ? hi : value;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function dist(ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  return Math.hypot(dx, dy);
}

export function angleTo(ax, ay, bx, by) {
  return Math.atan2(by - ay, bx - ax);
}

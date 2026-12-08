// Rendering: wet floodlit pitch, big netted goals, articulated 3/4-view players.
import { VIEW_W, VIEW_H, PITCH, GOAL_HALF, GOAL_DEPTH, TEAMS, clamp, seededRandom } from './config.js';
import { drawTerraces, drawAdBoards, drawFloodlights, drawRain, drawDugout, roundRect } from './crowd.js';
import { drawScoreboard, drawMomentumAndShotMap, drawBottomStrip, drawGoalBanner, drawEndPanel, drawPaused } from './hud.js';
import { depthScale } from './players.js';
import { offsideLineX } from './world.js';

const CENTRE_X = PITCH.x + PITCH.w / 2;
const CENTRE_Y = PITCH.y + PITCH.h / 2;
const puddles = [];
{
  const rng = seededRandom(4242);
  for (let i = 0; i < 26; i++) puddles.push({ x: PITCH.x + 40 + rng() * (PITCH.w - 80),
    y: PITCH.y + 26 + rng() * (PITCH.h - 52), rx: 26 + rng() * 64, ry: 6 + rng() * 10 });
}
export function drawPitch(ctx, state) {
  ctx.fillStyle = '#0b3d1e'; ctx.fillRect(0, 158, VIEW_W, VIEW_H - 158);
  // Mowing stripes running goal to goal.
  const stripes = 14, sw = PITCH.w / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 ? '#177a37' : '#1c8a40';
    ctx.fillRect(PITCH.x + i * sw, PITCH.y, sw + 1, PITCH.h);
  }
  // Wet sheen: floodlight reflections in standing water.
  for (const p of puddles) {
    const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.rx);
    g.addColorStop(0, 'rgba(190,225,255,0.34)'); g.addColorStop(1, 'rgba(190,225,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, 6.29); ctx.fill();
  }
  const sheen = ctx.createLinearGradient(0, PITCH.y, 0, PITCH.y + PITCH.h);
  sheen.addColorStop(0, 'rgba(255,255,255,0.10)'); sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.16)');
  ctx.fillStyle = sheen; ctx.fillRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  drawMarkings(ctx);
  drawOffsideLine(ctx, state);
  drawGoal(ctx, PITCH.x, -1);
  drawGoal(ctx, PITCH.x + PITCH.w, 1);
}
function line(ctx, x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
export function drawMarkings(ctx) {
  ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 3;
  ctx.strokeRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  line(ctx, CENTRE_X, PITCH.y, CENTRE_X, PITCH.y + PITCH.h);
  ctx.beginPath(); ctx.arc(CENTRE_X, CENTRE_Y, 74, 0, 6.29); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(CENTRE_X, CENTRE_Y, 4.5, 0, 6.29); ctx.fill();
  for (const side of [0, 1]) {
    const gx = side === 0 ? PITCH.x : PITCH.x + PITCH.w;
    const dir = side === 0 ? 1 : -1;
    ctx.strokeRect(side === 0 ? gx : gx - 158, CENTRE_Y - 138, 158, 276);       // penalty box
    ctx.strokeRect(side === 0 ? gx : gx - 64, CENTRE_Y - 72, 64, 144);          // six-yard box
    ctx.beginPath(); ctx.arc(gx + dir * 112, CENTRE_Y, 4.5, 0, 6.29); ctx.fill(); // penalty spot
    ctx.beginPath(); ctx.arc(gx + dir * 112, CENTRE_Y, 62, dir > 0 ? -0.93 : 2.21, dir > 0 ? 0.93 : 4.07); ctx.stroke();
  }
  for (const [cx, cy, a0] of [[PITCH.x, PITCH.y, 0], [PITCH.x + PITCH.w, PITCH.y, 1.57],
    [PITCH.x + PITCH.w, PITCH.y + PITCH.h, 3.14], [PITCH.x, PITCH.y + PITCH.h, 4.71]]) {
    ctx.beginPath(); ctx.arc(cx, cy, 15, a0, a0 + 1.57); ctx.stroke();
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; // corner flag
    line(ctx, cx, cy, cx, cy - 26);
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.moveTo(cx, cy - 26); ctx.lineTo(cx + 15, cy - 21); ctx.lineTo(cx, cy - 16); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  }
}
export function drawOffsideLine(ctx, state) {
  const attackDir = state.ball.owner ? TEAMS[state.ball.owner.team].dir : 1;
  const x = clamp(offsideLineX(state, attackDir), PITCH.x + 8, PITCH.x + PITCH.w - 8);
  ctx.save();
  ctx.strokeStyle = state.offsideFlash > 0 ? '#ff4757' : 'rgba(255,210,63,0.85)';
  ctx.lineWidth = 3; ctx.setLineDash([12, 9]);
  ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 8;
  line(ctx, x, PITCH.y + 4, x, PITCH.y + PITCH.h - 4);
  ctx.restore();
  ctx.fillStyle = '#ffd23f'; ctx.font = '900 12px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('OFFSIDE LINE', x, PITCH.y + 14);
}
export function drawGoal(ctx, gx, outward) {
  const top = CENTRE_Y - GOAL_HALF, bottom = CENTRE_Y + GOAL_HALF;
  const backX = gx + outward * GOAL_DEPTH;
  // Net box with mesh, drawn behind the posts.
  ctx.fillStyle = 'rgba(225,238,255,0.20)';
  ctx.beginPath(); ctx.moveTo(gx, top); ctx.lineTo(backX, top + 12); ctx.lineTo(backX, bottom - 12); ctx.lineTo(gx, bottom); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(240,248,255,0.55)'; ctx.lineWidth = 1;
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    line(ctx, gx + outward * GOAL_DEPTH * t, top + 12 * t, gx + outward * GOAL_DEPTH * t, bottom - 12 * t);
    line(ctx, gx, top + (bottom - top) * t, backX, top + 12 + (bottom - top - 24) * t);
  }
  // Posts and crossbar, thick and bright so the goal reads at thumbnail size.
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  line(ctx, gx, top, gx, bottom);
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3;
  line(ctx, gx, top, backX, top + 12); line(ctx, gx, bottom, backX, bottom - 12);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(gx, top, 5.5, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(gx, bottom, 5.5, 0, 6.29); ctx.fill();
}
function limb(ctx, x1, y1, x2, y2, x3, y3, width, colour) {
  ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.stroke();
}
// One articulated player, about 56px tall: head, numbered kit, swinging arms and legs.
export function drawPlayer(ctx, state, p) {
  const kit = TEAMS[p.team];
  const s = depthScale(p);
  const shirt = p.role === 'GK' ? kit.gk : kit.shirt;
  const swing = Math.sin(p.phase) * clamp(p.speedNow / 150, 0, 1.25);
  ctx.save();
  ctx.translate(p.x, p.y);
  // Soft shadow and a reflection smear on the wet grass.
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath(); ctx.ellipse(3, 20 * s, 19 * s, 6 * s, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = 'rgba(200,230,255,0.16)';
  ctx.beginPath(); ctx.ellipse(0, 27 * s, 13 * s, 9 * s, 0, 0, 6.29); ctx.fill();
  if (p.pose === 'dive') ctx.rotate(p.face * 1.18);
  if (p.pose === 'slide') ctx.rotate(p.face * 0.85);
  ctx.scale(p.face * s, s);
  const hipY = -6, shoulderY = -30;
  let legA = swing, legB = -swing, armA = -swing * 0.8, armB = swing * 0.8;
  if (p.pose === 'kick') { legA = 1.25; legB = -0.25; armA = -0.9; armB = 0.7; }
  if (p.pose === 'celebrate') { legA = 0.35; legB = -0.35; armA = 2.7; armB = 2.7; }
  if (p.pose === 'dive') { legA = 0.5; legB = -0.4; armA = 2.9; armB = 2.5; }
  if (p.pose === 'slide') { legA = 1.5; legB = 0.7; armA = -1.2; armB = 0.4; }
  const bounce = p.pose === 'celebrate' ? -Math.abs(Math.sin(state.time * 6 + p.index)) * 7 : Math.abs(Math.sin(p.phase)) * -2;
  ctx.translate(0, bounce);
  // Legs: thigh in shorts colour, shin in socks, dark boot.
  for (const [leg, shade] of [[legB, 0.82], [legA, 1]]) {
    const kneeX = Math.sin(leg) * 11, kneeY = hipY + 13;
    const footX = Math.sin(leg) * 19, footY = 19 - Math.max(0, Math.cos(leg)) * 4;
    limb(ctx, 0, hipY, kneeX, kneeY, footX, footY, 9.5, shadeColor(kit.shorts, shade));
    limb(ctx, kneeX, kneeY, (kneeX + footX) / 2, (kneeY + footY) / 2, footX, footY, 7.2, shadeColor(kit.socks, shade));
    ctx.fillStyle = '#14181f';
    ctx.beginPath(); ctx.ellipse(footX + 3, footY + 1, 6, 3, 0, 0, 6.29); ctx.fill();
  }
  // Torso: tapered shirt with a contrast sash and the squad number.
  ctx.fillStyle = shirt;
  ctx.beginPath();
  ctx.moveTo(-12, shoulderY); ctx.lineTo(12, shoulderY); ctx.lineTo(9.5, hipY + 3); ctx.lineTo(-9.5, hipY + 3); ctx.closePath(); ctx.fill();
  ctx.fillStyle = p.role === 'GK' ? '#101c38' : kit.shirtAlt;
  ctx.beginPath();
  ctx.moveTo(-12, shoulderY + 7); ctx.lineTo(12, shoulderY + 15); ctx.lineTo(11.2, shoulderY + 21); ctx.lineTo(-11.2, shoulderY + 13); ctx.closePath(); ctx.fill();
  ctx.fillStyle = kit.shorts; ctx.fillRect(-10, hipY - 1, 20, 8);
  // Arms with sleeves, skin forearms, keeper gloves. Celebration throws both up.
  for (const [arm, shade, side] of [[armB, 0.85, -1], [armA, 1, 1]]) {
    const raised = arm > 2;
    const elbowX = raised ? side * 13 : Math.sin(arm) * 11;
    const elbowY = raised ? shoulderY - 8 : shoulderY + 12;
    const handX = raised ? side * 17 : Math.sin(arm) * 17;
    const handY = raised ? shoulderY - 24 : shoulderY + 23;
    limb(ctx, side * 6, shoulderY + 3, elbowX, elbowY, handX, handY, 7.6, shadeColor(shirt, shade));
    limb(ctx, elbowX, elbowY, (elbowX + handX) / 2, (elbowY + handY) / 2, handX, handY, 5.6, shadeColor(p.skin, shade));
    if (p.role === 'GK') { ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(handX, handY, 5, 0, 6.29); ctx.fill(); }
  }
  // Head and hair.
  ctx.fillStyle = p.skin;
  ctx.beginPath(); ctx.arc(1.5, shoulderY - 9, 8.2, 0, 6.29); ctx.fill();
  ctx.fillStyle = p.hair;
  ctx.beginPath(); ctx.arc(0.5, shoulderY - 11.5, 8.2, 3.25, 6.15); ctx.fill();
  ctx.fillRect(-7.5, shoulderY - 13, 16, 4);
  // Number, kept upright whichever way the player faces.
  ctx.save(); ctx.scale(p.face, 1);
  ctx.fillStyle = '#ffffff'; ctx.font = '900 13px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 3;
  ctx.strokeText(String(p.num), 0, shoulderY + 11);
  ctx.fillText(String(p.num), 0, shoulderY + 11);
  ctx.restore();
  ctx.restore();
  // Controlled-player ring and stamina bar.
  if (p.index === state.controlled && p.team === 0 && state.phase === 'play') {
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 20 * s, 24 * s, 8 * s, 0, 0, 6.29); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; roundRect(ctx, p.x - 24, p.y - 58 * s, 48, 7, 3); ctx.fill();
    ctx.fillStyle = p.stamina > 0.5 ? '#19c37d' : '#ffb703';
    roundRect(ctx, p.x - 22, p.y - 56 * s, 44 * p.stamina, 3.5, 2); ctx.fill();
  }
  if (state.shotMode === 'press' && p.pose !== 'idle') {
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; roundRect(ctx, p.x - 20, p.y - 56 * s, 40, 6, 3); ctx.fill();
    ctx.fillStyle = '#19c37d'; roundRect(ctx, p.x - 18, p.y - 54.5 * s, 36 * p.stamina, 3, 1.5); ctx.fill();
  }
}
function shadeColor(hex, factor) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * factor), g = Math.round(((n >> 8) & 255) * factor), b = Math.round((n & 255) * factor);
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}
export function drawBall(ctx, state) {
  const b = state.ball;
  // Curling trail behind a struck shot.
  if (b.trail.length > 1) {
    ctx.strokeStyle = 'rgba(255,210,63,0.75)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath();
    b.trail.forEach(([x, y, z], i) => { if (i === 0) ctx.moveTo(x, y - z); else ctx.lineTo(x, y - z); });
    ctx.lineTo(b.x, b.y - b.z); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath(); ctx.ellipse(b.x + b.z * 0.22, b.y + 6, 11 - Math.min(5, b.z * 0.05), 4, 0, 0, 6.29); ctx.fill();
  const r = 11 + Math.min(4, b.z * 0.04);
  const by = b.y - b.z;
  const grad = ctx.createRadialGradient(b.x - 4, by - 5, 2, b.x, by, r + 2);
  grad.addColorStop(0, '#ffffff'); grad.addColorStop(1, '#c9d4e2');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(b.x, by, r, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#22304a'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = '#18263f';
  for (let i = 0; i < 5; i++) {
    const a = state.time * 3 + i * 1.257;
    ctx.beginPath(); ctx.arc(b.x + Math.cos(a) * r * 0.58, by + Math.sin(a) * r * 0.58, r * 0.24, 0, 6.29); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(b.x, by, r * 0.3, 0, 6.29); ctx.fill();
}
export function drawPassLines(ctx, state) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.6; ctx.setLineDash([8, 7]);
  for (const [x1, y1, x2, y2] of state.passLines) {
    line(ctx, x1, y1, x2, y2);
    const a = Math.atan2(y2 - y1, x2 - x1);
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - Math.cos(a - 0.42) * 14, y2 - Math.sin(a - 0.42) * 14);
    ctx.lineTo(x2 - Math.cos(a + 0.42) * 14, y2 - Math.sin(a + 0.42) * 14);
    ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.setLineDash([8, 7]);
  }
  ctx.restore();
}
export function renderFrame(ctx, state) {
  ctx.fillStyle = '#07101f'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawTerraces(ctx, state);
  drawAdBoards(ctx);
  drawPitch(ctx, state);
  drawFloodlights(ctx, state);
  drawPassLines(ctx, state);
  const sorted = [...state.players].sort((a, b) => a.y - b.y);
  for (const p of sorted) drawPlayer(ctx, state, p);
  drawBall(ctx, state);
  drawDugout(ctx, state);
  drawRain(ctx, state);
  drawScoreboard(ctx, state);
  drawMomentumAndShotMap(ctx, state);
  drawGoalBanner(ctx, state);
  drawEndPanel(ctx, state);
  drawBottomStrip(ctx, state);
  drawPaused(ctx, state);
}

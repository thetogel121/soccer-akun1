// 2.5D stadium renderer: sunset sky, floodlights, packed stands, ad
// boards, a perspective trapezoid pitch with full markings, big goals
// with billowing nets, 14 readable players, and an oversized ball whose
// golden Magnus trail shows the curve of every shot.

import { VIEW_W, VIEW_H, PITCH_W, PITCH_H, GOAL_HALF, TEAMS, AD_BOARDS, clamp, lerp } from "./config.js";
import { W } from "./world.js";
import { drawCrowd, drawConfetti } from "./crowd.js";

const PITCH_TOP = 208;
const PITCH_BOTTOM = 668;

export function project(x, y) {
  const t = clamp(y / PITCH_H, -0.15, 1.15);
  const sy = PITCH_TOP + t * (PITCH_BOTTOM - PITCH_TOP);
  const left = lerp(108, 34, t);
  const right = lerp(1172, 1246, t);
  return {
    x: left + (x / PITCH_W) * (right - left),
    y: sy,
    scale: 0.74 + t * 0.52,
  };
}

export function unproject(sx, sy) {
  const t = clamp((sy - PITCH_TOP) / (PITCH_BOTTOM - PITCH_TOP), 0, 1);
  const left = lerp(108, 34, t);
  const right = lerp(1172, 1246, t);
  return {
    x: clamp(((sx - left) / (right - left)) * PITCH_W, 0, PITCH_W),
    y: t * PITCH_H,
  };
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function pitchLine(ctx, points, width) {
  ctx.beginPath();
  points.forEach((p, i) => {
    const s = project(p[0], p[1]);
    if (i === 0) ctx.moveTo(s.x, s.y); else ctx.lineTo(s.x, s.y);
  });
  ctx.strokeStyle = "rgba(255,255,255,0.92)";
  ctx.lineWidth = width || 3;
  ctx.stroke();
}

function drawSkyAndStands(ctx, now) {
  const sky = ctx.createLinearGradient(0, 0, 0, 210);
  sky.addColorStop(0, "#2b1055");
  sky.addColorStop(0.45, "#7c2d5e");
  sky.addColorStop(0.78, "#e76f51");
  sky.addColorStop(1, "#f4a261");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, 212);
  // Low sun behind the far stand.
  const sun = ctx.createRadialGradient(640, 168, 8, 640, 168, 190);
  sun.addColorStop(0, "rgba(255,214,140,0.95)");
  sun.addColorStop(0.25, "rgba(255,170,80,0.55)");
  sun.addColorStop(1, "rgba(255,140,60,0)");
  ctx.fillStyle = sun;
  ctx.fillRect(380, 0, 520, 212);
  ctx.fillStyle = "#ffd98a";
  ctx.beginPath();
  ctx.arc(640, 166, 30, 0, Math.PI * 2);
  ctx.fill();
  // Stand bowl behind the crowd.
  ctx.fillStyle = "#1c1440";
  ctx.fillRect(0, 44, VIEW_W, 132);
  ctx.fillStyle = "#120c30";
  ctx.fillRect(0, 44, VIEW_W, 10);
  drawCrowd(ctx, now);
  // Floodlight towers with warm glow.
  for (const fx of [70, 1210]) {
    ctx.strokeStyle = "#0f0a28";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(fx, 190);
    ctx.lineTo(fx, 52);
    ctx.stroke();
    const glow = ctx.createRadialGradient(fx, 44, 4, fx, 44, 120);
    glow.addColorStop(0, "rgba(255,240,200,0.9)");
    glow.addColorStop(1, "rgba(255,240,200,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(fx - 120, -70, 240, 220);
    ctx.fillStyle = "#fff7d6";
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 4; c++) ctx.fillRect(fx - 26 + c * 14, 30 + r * 13, 10, 9);
    }
  }
}

function drawAdBoards(ctx) {
  const boardW = VIEW_W / AD_BOARDS.length;
  AD_BOARDS.forEach(([label, bg, fg], i) => {
    ctx.fillStyle = bg;
    ctx.fillRect(i * boardW + 2, 176, boardW - 4, 30);
    ctx.fillStyle = fg;
    ctx.font = "900 17px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(label, i * boardW + boardW / 2, 197);
  });
}

function drawPitch(ctx) {
  // Apron around the pitch, warm dark green in the dusk.
  ctx.fillStyle = "#14532d";
  ctx.fillRect(0, 206, VIEW_W, VIEW_H - 206);
  // Mowing stripes following the perspective.
  const stripes = 14;
  for (let i = 0; i < stripes; i++) {
    const x0 = (i / stripes) * PITCH_W;
    const x1 = ((i + 1) / stripes) * PITCH_W;
    poly(ctx, [
      project(x0, 0), project(x1, 0), project(x1, PITCH_H), project(x0, PITCH_H),
    ], i % 2 === 0 ? "#22a355" : "#1b8a47");
  }
  // Golden-hour wash across the grass.
  const wash = ctx.createLinearGradient(0, PITCH_TOP, 0, PITCH_BOTTOM);
  wash.addColorStop(0, "rgba(255,170,80,0.20)");
  wash.addColorStop(0.5, "rgba(255,170,80,0.04)");
  wash.addColorStop(1, "rgba(20,40,90,0.14)");
  poly(ctx, [project(0, 0), project(PITCH_W, 0), project(PITCH_W, PITCH_H), project(0, PITCH_H)], wash);

  pitchLine(ctx, [[0, 0], [PITCH_W, 0], [PITCH_W, PITCH_H], [0, PITCH_H], [0, 0]], 4);
  pitchLine(ctx, [[PITCH_W / 2, 0], [PITCH_W / 2, PITCH_H]], 3);
  // Centre circle, projected point by point.
  const circle = [];
  for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.18) {
    circle.push([PITCH_W / 2 + Math.cos(a) * 96, PITCH_H / 2 + Math.sin(a) * 96]);
  }
  pitchLine(ctx, circle, 3);
  // Penalty boxes, six-yard boxes, spots and arcs at both ends.
  for (const side of [0, 1]) {
    const gx = side === 0 ? 0 : PITCH_W;
    const dir = side === 0 ? 1 : -1;
    pitchLine(ctx, [
      [gx, 108], [gx + dir * 168, 108], [gx + dir * 168, PITCH_H - 108], [gx, PITCH_H - 108],
    ], 3);
    pitchLine(ctx, [
      [gx, 196], [gx + dir * 66, 196], [gx + dir * 66, PITCH_H - 196], [gx, PITCH_H - 196],
    ], 3);
    const spot = project(gx + dir * 118, PITCH_H / 2);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(spot.x, spot.y, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    const arc = [];
    for (let a = -0.95; a <= 0.95; a += 0.14) {
      arc.push([gx + dir * (118 + Math.cos(a) * 82), PITCH_H / 2 + Math.sin(a) * 82]);
    }
    pitchLine(ctx, arc, 3);
  }
  const centre = project(PITCH_W / 2, PITCH_H / 2);
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(centre.x, centre.y, 6, 4, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawGoal(ctx, side) {
  const gx = side === 0 ? 0 : PITCH_W;
  const out = side === 0 ? -1 : 1;
  const topPost = project(gx, PITCH_H / 2 - GOAL_HALF);
  const botPost = project(gx, PITCH_H / 2 + GOAL_HALF);
  const barH = 68 * topPost.scale;
  const depth = 58 + W.netBulge[side] * 34;
  const backTop = { x: topPost.x + out * depth, y: topPost.y - barH + 16 };
  const backBot = { x: botPost.x + out * depth, y: botPost.y - barH * 0.82 + 16 };
  const frontTopL = { x: topPost.x, y: topPost.y - barH };
  const frontTopR = { x: botPost.x, y: botPost.y - barH * 0.92 };

  // Back net panel with a billowing bulge after a goal.
  ctx.fillStyle = "rgba(240,248,255,0.30)";
  poly(ctx, [backTop, backBot,
    { x: backBot.x, y: botPost.y - 4 }, { x: backTop.x, y: topPost.y - 4 }],
    "rgba(240,248,255,0.30)");
  ctx.strokeStyle = "rgba(255,255,255,0.8)";
  ctx.lineWidth = 1.4;
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const bulge = Math.sin(t * Math.PI) * W.netBulge[side] * 22 * out;
    ctx.beginPath();
    ctx.moveTo(lerp(backTop.x, backBot.x, t) + bulge, lerp(backTop.y, backBot.y, t));
    ctx.lineTo(lerp(backTop.x, backBot.x, t) + bulge, lerp(topPost.y - 4, botPost.y - 4, t));
    ctx.stroke();
  }
  for (let i = 0; i <= 5; i++) {
    const t = i / 5;
    ctx.beginPath();
    ctx.moveTo(backTop.x, lerp(backTop.y, topPost.y - 4, t));
    ctx.lineTo(backBot.x, lerp(backBot.y, botPost.y - 4, t));
    ctx.stroke();
  }
  // Side + roof nets.
  ctx.strokeStyle = "rgba(255,255,255,0.72)";
  for (let i = 0; i <= 4; i++) {
    const t = i / 4;
    ctx.beginPath();
    ctx.moveTo(lerp(frontTopL.x, backTop.x, t), lerp(frontTopL.y, backTop.y, t));
    ctx.lineTo(lerp(topPost.x, backTop.x, t), lerp(topPost.y, topPost.y - 4, t));
    ctx.moveTo(lerp(frontTopR.x, backBot.x, t), lerp(frontTopR.y, backBot.y, t));
    ctx.lineTo(lerp(botPost.x, backBot.x, t), lerp(botPost.y, botPost.y - 4, t));
    ctx.moveTo(lerp(frontTopL.x, frontTopR.x, t), lerp(frontTopL.y, frontTopR.y, t));
    ctx.lineTo(lerp(backTop.x, backBot.x, t), lerp(backTop.y, backBot.y, t));
    ctx.stroke();
  }
  // Posts and crossbar, thick and bright.
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(topPost.x, topPost.y);
  ctx.lineTo(frontTopL.x, frontTopL.y);
  ctx.lineTo(frontTopR.x, frontTopR.y);
  ctx.lineTo(botPost.x, botPost.y);
  ctx.stroke();
  ctx.strokeStyle = "rgba(15,23,42,0.35)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(topPost.x + 4, topPost.y);
  ctx.lineTo(frontTopL.x + 4, frontTopL.y);
  ctx.stroke();
}

function drawPlayer(ctx, player, now) {
  const s = project(player.x, player.y);
  const h = 54 * s.scale;
  const w = h * 0.46;
  const team = TEAMS[player.team];
  const isKeeper = player.role === "keeper";
  const shirt = isKeeper ? (player.team === 0 ? "#f59e0b" : "#10b981") : team.shirt;
  const shorts = isKeeper ? "#111827" : team.shorts;
  const speed = Math.hypot(player.vx, player.vy);
  const running = speed > 24;
  const swing = running ? Math.sin(player.runPhase) * w * 0.42 : w * 0.16;
  const bob = running ? Math.abs(Math.sin(player.runPhase)) * 3.2 * s.scale : Math.sin(now * 2 + player.number) * 0.8;
  const dive = player.diveAnim > 0 ? Math.sin(Math.min(1, player.diveAnim) * Math.PI) : 0;

  // Long golden-hour shadow.
  ctx.fillStyle = "rgba(10,40,25,0.38)";
  ctx.beginPath();
  ctx.ellipse(s.x + h * 0.34, s.y + 3, w * 0.95, h * 0.11, 0.32, 0, Math.PI * 2);
  ctx.fill();

  if (player === W.controlled && W.phase === "play") {
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(s.x, s.y + 3, w * 0.92, h * 0.16, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.moveTo(s.x - 8, s.y - h - 20);
    ctx.lineTo(s.x + 8, s.y - h - 20);
    ctx.lineTo(s.x, s.y - h - 9);
    ctx.closePath();
    ctx.fill();
    // Stamina bar above the controlled player.
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(s.x - 20, s.y - h - 32, 40, 6);
    ctx.fillStyle = player.stamina > 0.3 ? "#4ade80" : "#f87171";
    ctx.fillRect(s.x - 19, s.y - h - 31, 38 * player.stamina, 4);
  }

  ctx.save();
  ctx.translate(s.x, s.y - bob);
  if (dive > 0) {
    ctx.translate(player.diveDir * dive * h * 0.55, -dive * h * 0.22);
    ctx.rotate(player.diveDir * dive * 1.15);
  }
  const kick = player.kickAnim > 0 ? Math.sin(Math.min(1, player.kickAnim) * Math.PI) : 0;
  // Legs with socks and boots.
  ctx.lineCap = "round";
  for (const sideSign of [-1, 1]) {
    const legSwing = sideSign < 0 ? swing : -swing + kick * w * 0.9;
    ctx.strokeStyle = player.skin;
    ctx.lineWidth = w * 0.3;
    ctx.beginPath();
    ctx.moveTo(sideSign * w * 0.22, -h * 0.34);
    ctx.lineTo(sideSign * w * 0.22 + legSwing * 0.55, -h * 0.17);
    ctx.stroke();
    ctx.strokeStyle = isKeeper ? "#111827" : team.socks;
    ctx.beginPath();
    ctx.moveTo(sideSign * w * 0.22 + legSwing * 0.55, -h * 0.17);
    ctx.lineTo(sideSign * w * 0.22 + legSwing, -2);
    ctx.stroke();
    ctx.fillStyle = "#111827";
    ctx.fillRect(sideSign * w * 0.22 + legSwing - 3, -5, 11 * s.scale, 5);
  }
  // Shorts and shirt with a darker side panel.
  ctx.fillStyle = shorts;
  ctx.fillRect(-w * 0.46, -h * 0.46, w * 0.92, h * 0.17);
  ctx.fillStyle = shirt;
  ctx.beginPath();
  ctx.moveTo(-w * 0.52, -h * 0.82);
  ctx.lineTo(w * 0.52, -h * 0.82);
  ctx.lineTo(w * 0.44, -h * 0.44);
  ctx.lineTo(-w * 0.44, -h * 0.44);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = isKeeper ? "rgba(0,0,0,0.25)" : team.shirtDark;
  ctx.fillRect(w * 0.18, -h * 0.82, w * 0.3, h * 0.38);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(-w * 0.52, -h * 0.82, w * 1.04, h * 0.055);
  // Arms, gloves for keepers.
  ctx.strokeStyle = player.skin;
  ctx.lineWidth = w * 0.26;
  const armSwing = running ? Math.cos(player.runPhase) * w * 0.3 : w * 0.12;
  const reach = isKeeper ? dive * w * 0.9 + w * 0.35 : 0;
  for (const sideSign of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(sideSign * w * 0.48, -h * 0.78);
    ctx.lineTo(sideSign * (w * 0.66 + reach), -h * 0.52 + sideSign * armSwing * 0.4);
    ctx.stroke();
    if (isKeeper) {
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.arc(sideSign * (w * 0.7 + reach), -h * 0.5 + sideSign * armSwing * 0.4, w * 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Head and hair.
  ctx.fillStyle = player.skin;
  ctx.beginPath();
  ctx.arc(0, -h * 0.93, h * 0.145, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = player.number % 3 === 0 ? "#111827" : player.number % 3 === 1 ? "#3b2314" : "#0f172a";
  ctx.beginPath();
  ctx.arc(0, -h * 0.975, h * 0.14, Math.PI, Math.PI * 2);
  ctx.fill();
  // Shirt number, readable at contact-sheet size.
  ctx.fillStyle = player.team === 0 && !isKeeper ? "#ffffff" : "#ffffff";
  ctx.font = `900 ${Math.round(h * 0.3)}px Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.fillText(String(player.number), 0, -h * 0.53);
  ctx.restore();
}

function drawBall(ctx) {
  const ball = W.ball;
  // Golden Magnus trail, fat dots fading behind the flight.
  ball.trail.forEach((point, i) => {
    const s = project(point.x, point.y);
    const fade = 1 - i / ball.trail.length;
    ctx.fillStyle = `rgba(251,191,36,${0.75 * fade})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y - point.z * s.scale * 0.55, (3 + 8 * fade) * s.scale, 0, Math.PI * 2);
    ctx.fill();
  });
  const s = project(ball.x, ball.y);
  const lift = ball.z * s.scale * 0.55;
  ctx.fillStyle = "rgba(10,40,25,0.42)";
  ctx.beginPath();
  ctx.ellipse(s.x + lift * 0.35, s.y + 4, 15 * s.scale, 5 * s.scale, 0, 0, Math.PI * 2);
  ctx.fill();
  const r = 14.5 * s.scale + 2;
  const by = s.y - r * 0.72 - lift;
  const grad = ctx.createRadialGradient(s.x - r * 0.35, by - r * 0.4, r * 0.15, s.x, by, r);
  grad.addColorStop(0, "#ffffff");
  grad.addColorStop(0.75, "#f1f5f9");
  grad.addColorStop(1, "#cbd5e1");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(s.x, by, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(15,23,42,0.55)";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // Pentagons rotating with travel.
  ctx.fillStyle = "#111827";
  const rot = ball.x * 0.02 + ball.y * 0.013;
  for (let i = 0; i < 5; i++) {
    const a = rot + (i / 5) * Math.PI * 2;
    const px = s.x + Math.cos(a) * r * 0.58;
    const py = by + Math.sin(a) * r * 0.58;
    ctx.beginPath();
    ctx.arc(px, py, r * 0.24, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(s.x, by, r * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e63946";
  ctx.beginPath();
  ctx.arc(s.x, by, r * 0.13, 0, Math.PI * 2);
  ctx.fill();
}

export function renderScene(ctx, now) {
  ctx.save();
  if (W.shake > 0) {
    ctx.translate((Math.random() - 0.5) * W.shake, (Math.random() - 0.5) * W.shake);
  }
  drawSkyAndStands(ctx, now);
  drawAdBoards(ctx);
  drawPitch(ctx);
  drawGoal(ctx, 0);
  drawGoal(ctx, 1);
  const sorted = W.players.slice().sort((a, b) => a.y - b.y);
  for (const player of sorted) drawPlayer(ctx, player, now);
  drawBall(ctx);
  drawConfetti(ctx);
  if (W.goalFlash > 0) {
    ctx.fillStyle = `rgba(255,220,150,${W.goalFlash * 0.22})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  ctx.restore();
}

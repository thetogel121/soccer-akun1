// Pseudo-3D broadcast rendering: a perspective pitch, layered stands, big kits.
import { AWAY_TEAM, HOME_TEAM, PITCH, lerp } from './config.js';
import { crowdFans } from './crowd.js';

// World (x: 0..105 goal to goal, y: 0..68 far touchline to near) -> screen.
export function project(x, y) {
  const t = y / PITCH.width;
  const left = lerp(168, 46, t), right = lerp(1112, 1234, t);
  return { x: left + (x / PITCH.length) * (right - left), y: lerp(168, 648, Math.pow(t, 1.06)), scale: lerp(0.58, 1.32, t) };
}

export function renderScene(ctx, world) {
  drawStands(ctx, world);
  drawAdBoards(ctx);
  drawPitch(ctx);
  drawGoal(ctx, 0); drawGoal(ctx, 1);
  drawPassGuide(ctx, world);
  const sorted = [...world.players].sort((a, b) => a.y - b.y);
  for (const player of sorted) drawPlayer(ctx, world, player);
  drawBall(ctx, world);
  drawConfetti(ctx, world);
}

function drawStands(ctx, world) {
  const sky = ctx.createLinearGradient(0, 0, 0, 130);
  sky.addColorStop(0, '#1b2a4a'); sky.addColorStop(1, '#31456e');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 132);
  // Floodlight pylons with a soft evening glow.
  for (const fx of [70, 1210]) {
    const glow = ctx.createRadialGradient(fx, 26, 4, fx, 26, 130);
    glow.addColorStop(0, 'rgba(255,244,190,0.85)'); glow.addColorStop(1, 'rgba(255,244,190,0)');
    ctx.fillStyle = glow; ctx.fillRect(fx - 130, 0, 260, 150);
    ctx.fillStyle = '#e8ecf4'; ctx.fillRect(fx - 16, 12, 32, 16);
    ctx.fillStyle = '#5a6a86'; ctx.fillRect(fx - 2, 28, 4, 92);
  }
  for (const fan of crowdFans) {
    const wave = Math.sin(world.time * 2.4 - fan.x * 0.012 + fan.phase) * 2.2;
    const jump = world.crowdExcitement > 0.65
      ? Math.abs(Math.sin(world.time * 7 + fan.phase)) * 6 * world.crowdExcitement : 0;
    const base = fan.homeEnd ? [215, 38, 61] : [20, 80, 180];
    const white = (Math.floor(fan.x / 34) + fan.row) % 5 === 0;
    ctx.fillStyle = white ? '#f4f4f4'
      : `rgb(${base[0] * fan.shade | 0},${base[1] * fan.shade | 0},${base[2] * fan.shade | 0})`;
    const fy = fan.y + wave - jump;
    ctx.fillRect(fan.x, fy, 5.4, 8);
    ctx.fillStyle = '#e8b98d';
    ctx.beginPath(); ctx.arc(fan.x + 2.7, fy - 2.4, 2.6, 0, Math.PI * 2); ctx.fill();
    if (world.crowdExcitement > 0.65) { // arms up for the goal
      ctx.strokeStyle = '#e8b98d'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(fan.x, fy + 2); ctx.lineTo(fan.x - 3, fy - 5);
      ctx.moveTo(fan.x + 5.4, fy + 2); ctx.lineTo(fan.x + 8.4, fy - 5);
      ctx.stroke();
    }
  }
  ctx.fillStyle = 'rgba(10,16,34,0.55)'; ctx.fillRect(0, 116, 1280, 16);
  ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('★ DERBY DAY ★  ROVERS v CITY  ★ SOLD OUT ★', 640, 129);
}

const BOARD_TEXT = ['DERBY COLA', 'ROVERS AIR', 'CITY MOTORS', 'GOAL! SNACKS', 'NORTH END ALE', 'TURBO TYRES'];
function drawAdBoards(ctx) {
  for (let i = 0; i < 6; i++) {
    const x = 40 + i * 200;
    ctx.fillStyle = ['#123a7d', '#d7263d', '#f4f4f4', '#0d7a4a', '#ffd23f', '#5b2a86'][i];
    ctx.fillRect(x, 134, 196, 30);
    ctx.fillStyle = i === 2 || i === 4 ? '#16324f' : '#ffffff';
    ctx.font = 'bold 19px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(BOARD_TEXT[i], x + 98, 156);
  }
}

function pitchPath(ctx, inset = 0) {
  const corners = [project(inset, inset), project(PITCH.length - inset, inset),
    project(PITCH.length - inset, PITCH.width - inset), project(inset, PITCH.width - inset)];
  ctx.beginPath();
  corners.forEach((c, i) => i === 0 ? ctx.moveTo(c.x, c.y) : ctx.lineTo(c.x, c.y));
  ctx.closePath();
}

function drawPitch(ctx) {
  ctx.fillStyle = '#0e5c33'; ctx.fillRect(0, 164, 1280, 556);
  // Mowing stripes following the perspective.
  for (let stripe = 0; stripe < 14; stripe++) {
    const x0 = (stripe / 14) * PITCH.length, x1 = ((stripe + 1) / 14) * PITCH.length;
    const a = project(x0, 0), b = project(x1, 0), c = project(x1, PITCH.width), d = project(x0, PITCH.width);
    ctx.fillStyle = stripe % 2 ? '#1d8a4c' : '#22a057';
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 3;
  pitchPath(ctx); ctx.stroke();
  line(ctx, PITCH.length / 2, 0, PITCH.length / 2, PITCH.width);
  // Centre circle, squashed by perspective.
  ctx.beginPath();
  for (let i = 0; i <= 48; i++) {
    const angle = (i / 48) * Math.PI * 2;
    const p = project(PITCH.length / 2 + Math.cos(angle) * 9.15, PITCH.width / 2 + Math.sin(angle) * 9.15);
    i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
  }
  ctx.stroke();
  spot(ctx, PITCH.length / 2, PITCH.width / 2);
  for (const side of [0, 1]) {
    const gx = side === 0 ? 0 : PITCH.length, dir = side === 0 ? 1 : -1;
    box(ctx, gx, dir, PITCH.boxDepth, PITCH.boxHalfWidth);
    box(ctx, gx, dir, 6, 9.5);
    spot(ctx, gx + dir * 11, PITCH.width / 2);
    ctx.beginPath(); // penalty arc
    for (let i = 0; i <= 24; i++) {
      const angle = -0.95 + (i / 24) * 1.9;
      const p = project(gx + dir * 11 + Math.cos(angle) * dir * 9.15, PITCH.width / 2 + Math.sin(angle) * 9.15);
      i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }
}

function line(ctx, x1, y1, x2, y2) {
  const a = project(x1, y1), b = project(x2, y2);
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
}
function box(ctx, goalX, dir, depth, halfWidth) {
  const c = PITCH.width / 2;
  line(ctx, goalX, c - halfWidth, goalX + dir * depth, c - halfWidth);
  line(ctx, goalX + dir * depth, c - halfWidth, goalX + dir * depth, c + halfWidth);
  line(ctx, goalX + dir * depth, c + halfWidth, goalX, c + halfWidth);
}
function spot(ctx, x, y) {
  const p = project(x, y);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(p.x, p.y, 3.4 * p.scale, 0, Math.PI * 2); ctx.fill();
}

function drawGoal(ctx, side) {
  const goalX = side === 0 ? 0 : PITCH.length;
  const dir = side === 0 ? -1 : 1;
  const c = PITCH.width / 2, half = PITCH.goalHalfWidth;
  const topNear = project(goalX, c + half), topFar = project(goalX, c - half);
  const backNear = project(goalX + dir * 3.4, c + half), backFar = project(goalX + dir * 3.4, c - half);
  const heightNear = 44 * topNear.scale, heightFar = 44 * topFar.scale;
  ctx.fillStyle = 'rgba(240,248,255,0.28)';
  ctx.beginPath();
  ctx.moveTo(topFar.x, topFar.y - heightFar); ctx.lineTo(backFar.x, backFar.y - heightFar * 0.8);
  ctx.lineTo(backNear.x, backNear.y - heightNear * 0.8); ctx.lineTo(topNear.x, topNear.y - heightNear);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1;
  for (let i = 1; i < 6; i++) {
    const t = i / 6;
    ctx.beginPath();
    ctx.moveTo(lerp(topFar.x, topNear.x, t), lerp(topFar.y - heightFar, topNear.y - heightNear, t));
    ctx.lineTo(lerp(backFar.x, backNear.x, t), lerp(backFar.y - heightFar * 0.8, backNear.y - heightNear * 0.8, t));
    ctx.stroke();
  }
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(topFar.x, topFar.y); ctx.lineTo(topFar.x, topFar.y - heightFar);
  ctx.lineTo(topNear.x, topNear.y - heightNear); ctx.lineTo(topNear.x, topNear.y);
  ctx.stroke();
}

function drawPassGuide(ctx, world) {
  const owner = world.ball.owner;
  if (!owner || owner.team !== 0 || world.phase !== 'play') return;
  let best = null, bestScore = -Infinity;
  for (const mate of world.players) {
    if (mate.team !== 0 || mate === owner || mate.role === 'GK') continue;
    const score = mate.x - Math.abs(mate.y - owner.y) * 0.6;
    if (score > bestScore) { bestScore = score; best = mate; }
  }
  if (!best) return;
  const a = project(world.ball.x, world.ball.y), b = project(best.x, best.y);
  ctx.strokeStyle = 'rgba(255,210,63,0.85)'; ctx.lineWidth = 3; ctx.setLineDash([9, 8]);
  ctx.beginPath(); ctx.moveTo(a.x, a.y - 6); ctx.lineTo(b.x, b.y - 10); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath(); ctx.arc(b.x, b.y - 34 * b.scale, 5, 0, Math.PI * 2); ctx.fill();
}

function drawPlayer(ctx, world, player) {
  const team = player.team === 0 ? HOME_TEAM : AWAY_TEAM;
  const p = project(player.x, player.y);
  const s = p.scale * 1.22; // oversized kits stay readable at contact-sheet size
  const running = Math.hypot(player.vx, player.vy) > 2;
  const swing = running ? Math.sin(player.runPhase * 6) : 0;
  const lean = clampLean(player.vx * 0.35);
  // Soft shadow anchors the player to the turf.
  ctx.fillStyle = 'rgba(0,40,18,0.35)';
  ctx.beginPath(); ctx.ellipse(p.x + 4 * s, p.y + 3 * s, 15 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill();
  if (player.team === 0 && player.slot === world.activeIndex && world.phase !== 'end') {
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 3 * s, 19 * s, 7 * s, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.moveTo(p.x - 7 * s, p.y - 62 * s); ctx.lineTo(p.x + 7 * s, p.y - 62 * s); ctx.lineTo(p.x, p.y - 52 * s);
    ctx.closePath(); ctx.fill();
  }
  const dive = player.diveTimer > 0 ? Math.sin((0.7 - player.diveTimer) / 0.7 * Math.PI) : 0;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(lean * 0.04 + dive * 1.15 * (player.y < PITCH.width / 2 ? -1 : 1));
  ctx.scale(s, s);
  // Legs with socks and boots, animated while running; a kick swings through.
  const kick = player.kickTimer > 0 ? Math.sin((0.32 - player.kickTimer) / 0.32 * Math.PI) : 0;
  ctx.lineCap = 'round';
  for (const sideSign of [-1, 1]) {
    const legSwing = sideSign * swing * 7 + (sideSign > 0 ? kick * 13 * player.facing : 0);
    ctx.strokeStyle = player.skin; ctx.lineWidth = 5.4;
    ctx.beginPath(); ctx.moveTo(sideSign * 4.4, -17); ctx.lineTo(sideSign * 4.4 + legSwing * 0.5, -8); ctx.stroke();
    ctx.strokeStyle = team.socks; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(sideSign * 4.4 + legSwing * 0.5, -8); ctx.lineTo(sideSign * 4.4 + legSwing, -1); ctx.stroke();
    ctx.fillStyle = '#16181d';
    ctx.fillRect(sideSign * 4.4 + legSwing - 2.4, -3, 7.5, 3.4);
  }
  // Shorts, shirt with a chest stripe, arms pumping.
  ctx.fillStyle = team.shorts; ctx.fillRect(-8.6, -25, 17.2, 10);
  ctx.fillStyle = team.shirt;
  ctx.beginPath(); ctx.roundRect(-9.6, -45, 19.2, 22, 5); ctx.fill();
  ctx.fillStyle = team.shirtDark; ctx.fillRect(-9.6, -31, 19.2, 4.6);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(-9.6, -42.5, 19.2, 3);
  ctx.strokeStyle = player.skin; ctx.lineWidth = 4.8;
  for (const sideSign of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(sideSign * 9, -42);
    ctx.lineTo(sideSign * 13.5, -30 + sideSign * swing * 4 - dive * 12);
    ctx.stroke();
    ctx.strokeStyle = team.shirt; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(sideSign * 9, -42); ctx.lineTo(sideSign * 11.4, -37); ctx.stroke();
    ctx.strokeStyle = player.skin; ctx.lineWidth = 4.8;
  }
  // Shirt number and head with hair.
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(String(player.number), 0, -33.5);
  ctx.fillStyle = player.skin;
  ctx.beginPath(); ctx.arc(0, -52, 7.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = ['#201612', '#4a2c14', '#0d0d0d', '#6b4423', '#201612'][player.slot];
  ctx.beginPath(); ctx.arc(0, -54.6, 7.6, Math.PI, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Stamina pip under the controlled player.
  if (player.team === 0 && player.slot === world.activeIndex) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(p.x - 17 * s, p.y + 9 * s, 34 * s, 4.6 * s);
    ctx.fillStyle = player.stamina > 0.35 ? '#35d07f' : '#ff5a5a';
    ctx.fillRect(p.x - 17 * s, p.y + 9 * s, 34 * s * player.stamina, 4.6 * s);
  }
}
function clampLean(v) { return Math.max(-6, Math.min(6, v)); }

function drawBall(ctx, world) {
  const ball = world.ball;
  // Motion trail so a travelling pass and a rising shot read in a still frame.
  ball.trail.forEach((point, index) => {
    const p = project(point.x, point.y);
    const alpha = (index / ball.trail.length) * 0.4;
    ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y - 7 * p.scale - point.z * 9 * p.scale, (2 + index * 0.32) * p.scale, 0, Math.PI * 2);
    ctx.fill();
  });
  const p = project(ball.x, ball.y);
  const lift = ball.z * 10 * p.scale;
  ctx.fillStyle = 'rgba(0,40,18,0.4)';
  ctx.beginPath();
  ctx.ellipse(p.x + lift * 0.35, p.y + 2, Math.max(3, 10 * p.scale - ball.z), 3.6 * p.scale, 0, 0, Math.PI * 2);
  ctx.fill();
  const radius = (8.6 + ball.z * 0.7) * p.scale;
  const gradient = ctx.createRadialGradient(p.x - radius * 0.35, p.y - lift - radius * 0.4, 1, p.x, p.y - lift, radius);
  gradient.addColorStop(0, '#ffffff'); gradient.addColorStop(1, '#c9d2dc');
  ctx.fillStyle = gradient;
  ctx.beginPath(); ctx.arc(p.x, p.y - 7 * p.scale - lift, radius, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,45,0.5)'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = '#1b2432';
  for (let i = 0; i < 5; i++) {
    const angle = ball.spin * 0.7 + (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(p.x + Math.cos(angle) * radius * 0.58, p.y - 7 * p.scale - lift + Math.sin(angle) * radius * 0.58,
      radius * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawConfetti(ctx, world) {
  for (const piece of world.confetti) {
    ctx.save(); ctx.translate(piece.x, piece.y); ctx.rotate(piece.spin);
    ctx.fillStyle = piece.colour; ctx.fillRect(-4, -2, 8, 4);
    ctx.restore();
  }
}

// The Curva Bowl crowd: thousands of seeded fans in red and blue ends who
// bounce with excitement, wave banners, and shower confetti after goals.
// Fan positions are precomputed once so rendering stays cheap.

import { VIEW_W, clamp } from "./config.js";
import { W, rand } from "./world.js";

const FANS = [];
const FAN_COLOURS = [
  "#e63946", "#f8fafc", "#fbbf24", "#1d4ed8", "#93c5fd",
  "#fca5a5", "#fde68a", "#e2e8f0", "#dc2626", "#2563eb",
];

function buildCrowd() {
  if (FANS.length) return;
  const savedSeed = W.seed;
  W.seed = 20261208;
  for (let row = 0; row < 9; row++) {
    const y = 58 + row * 13;
    for (let x = 14; x < VIEW_W - 10; x += 13) {
      const endBias = x < VIEW_W * 0.42 ? 0 : x > VIEW_W * 0.58 ? 1 : (rand() < 0.5 ? 0 : 1);
      const palette = endBias === 0
        ? ["#e63946", "#f8fafc", "#dc2626", "#fca5a5", "#fbbf24"]
        : ["#1d4ed8", "#fbbf24", "#93c5fd", "#f8fafc", "#2563eb"];
      FANS.push({
        x: x + rand() * 6,
        y: y + rand() * 4,
        colour: palette[Math.floor(rand() * palette.length)],
        skin: ["#f2c79b", "#c68863", "#8d5524", "#ffdbac"][Math.floor(rand() * 4)],
        phase: rand() * Math.PI * 2,
        row,
      });
    }
  }
  W.seed = savedSeed;
}

export function drawCrowd(ctx, now) {
  buildCrowd();
  const bounce = 1.5 + W.crowdExcitement * 7;
  for (const fan of FANS) {
    const jump = Math.abs(Math.sin(now * (2.2 + W.crowdExcitement * 3.4) + fan.phase)) * bounce;
    const y = fan.y - jump;
    ctx.fillStyle = fan.colour;
    ctx.fillRect(fan.x - 4, y + 3, 8, 8);
    ctx.fillStyle = fan.skin;
    ctx.beginPath();
    ctx.arc(fan.x, y, 3.4, 0, Math.PI * 2);
    ctx.fill();
    if (W.crowdExcitement > 0.72 && fan.row % 2 === 0) {
      ctx.strokeStyle = fan.skin;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fan.x - 4, y + 4);
      ctx.lineTo(fan.x - 7, y - 5);
      ctx.moveTo(fan.x + 4, y + 4);
      ctx.lineTo(fan.x + 7, y - 5);
      ctx.stroke();
    }
  }
  // Giant banners across both ends.
  ctx.font = "900 21px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(127,29,29,0.92)";
  ctx.fillRect(150, 140, 330, 28);
  ctx.fillStyle = "#fff7ed";
  ctx.fillText("SOLMAR • CURVA DORADA", 315, 161);
  ctx.fillStyle = "rgba(30,58,138,0.92)";
  ctx.fillRect(800, 140, 330, 28);
  ctx.fillStyle = "#fef3c7";
  ctx.fillText("LUNA CITY • AWAY END", 965, 161);
}

export function spawnConfetti() {
  const colours = ["#fbbf24", "#e63946", "#f8fafc", "#38bdf8", "#f472b6"];
  for (let i = 0; i < 220; i++) {
    W.confetti.push({
      x: 80 + rand() * (VIEW_W - 160),
      y: -20 - rand() * 220,
      vx: (rand() - 0.5) * 70,
      vy: 90 + rand() * 150,
      size: 5 + rand() * 7,
      colour: colours[Math.floor(rand() * colours.length)],
      spin: rand() * Math.PI * 2,
      spinSpeed: (rand() - 0.5) * 9,
    });
  }
}

export function updateConfetti(dt) {
  for (const piece of W.confetti) {
    piece.x += piece.vx * dt + Math.sin(piece.spin) * 26 * dt;
    piece.y += piece.vy * dt;
    piece.spin += piece.spinSpeed * dt;
  }
  W.confetti = W.confetti.filter((piece) => piece.y < 760);
  W.crowdExcitement = clamp(W.crowdExcitement - dt * 0.055, 0.3, 1);
  if (W.goalFlash > 0) W.goalFlash = clamp(W.goalFlash - dt * 0.5, 0, 1);
  W.netBulge[0] = clamp(W.netBulge[0] - dt * 0.55, 0, 1);
  W.netBulge[1] = clamp(W.netBulge[1] - dt * 0.55, 0, 1);
  if (W.shake > 0) W.shake = Math.max(0, W.shake - dt * 16);
}

export function drawConfetti(ctx) {
  for (const piece of W.confetti) {
    ctx.save();
    ctx.translate(piece.x, piece.y);
    ctx.rotate(piece.spin);
    ctx.fillStyle = piece.colour;
    ctx.fillRect(-piece.size / 2, -piece.size / 4, piece.size, piece.size / 2);
    ctx.restore();
  }
}

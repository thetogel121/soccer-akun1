// Broadcast HUD: a big scoreboard with clock, a live shot map, the
// momentum bar, shot-charge meter, commentary ticker, and the menu /
// goal / full-time overlays. Everything is sized to read at a glance.

import { VIEW_W, VIEW_H, PITCH_W, PITCH_H, TEAMS, clamp } from "./config.js";
import { W } from "./world.js";

function roundedPanel(ctx, x, y, w, h, radius, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function clockText() {
  const minute = Math.floor(W.clockMinute);
  const second = Math.floor((W.clockMinute - minute) * 60);
  return `${String(minute).padStart(2, "0")}:${String(second).padStart(2, "0")}`;
}

function drawScoreboard(ctx) {
  roundedPanel(ctx, 18, 14, 392, 104, 14, "rgba(12,8,38,0.97)");
  ctx.fillStyle = "#e63946";
  ctx.fillRect(18, 14, 10, 104);
  ctx.fillStyle = "#1d4ed8";
  ctx.fillRect(400, 14, 10, 104);
  ctx.textAlign = "center";
  ctx.fillStyle = "#fbbf24";
  ctx.font = "800 15px Arial, sans-serif";
  ctx.fillText(W.phase === "fulltime"
    ? "FULL TIME • GOLDEN HOUR DERBY • 7-A-SIDE"
    : "● LIVE • GOLDEN HOUR DERBY • 7-A-SIDE", 214, 38);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 52px Arial, sans-serif";
  ctx.fillText(`${TEAMS[0].short} ${W.score[0]} – ${W.score[1]} ${TEAMS[1].short}`, 214, 88);
  ctx.fillStyle = "#fde047";
  ctx.font = "900 26px Arial, sans-serif";
  ctx.fillText(clockText(), 214, 112);
}

function drawShotMapAndMomentum(ctx) {
  const x = VIEW_W - 300;
  roundedPanel(ctx, x, 14, 282, 150, 14, "rgba(12,8,38,0.97)");
  ctx.fillStyle = "#fbbf24";
  ctx.font = "900 16px Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("SHOT MAP", x + 16, 38);
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "700 13px Arial, sans-serif";
  ctx.fillText(`SOL ${W.stats.shots[0]} shots`, x + 118, 38);
  ctx.fillText(`LUN ${W.stats.shots[1]} shots`, x + 198, 38);
  // Mini pitch.
  const mx = x + 16;
  const my = 48;
  const mw = 250;
  const mh = 62;
  ctx.fillStyle = "#166534";
  ctx.fillRect(mx, my, mw, mh);
  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = 1.6;
  ctx.strokeRect(mx, my, mw, mh);
  ctx.beginPath();
  ctx.moveTo(mx + mw / 2, my);
  ctx.lineTo(mx + mw / 2, my + mh);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(mx + mw / 2, my + mh / 2, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeRect(mx, my + 14, 26, mh - 28);
  ctx.strokeRect(mx + mw - 26, my + 14, 26, mh - 28);
  for (const shot of W.shotMap) {
    const sx = mx + (clamp(shot.x, 0, PITCH_W) / PITCH_W) * mw;
    const sy = my + (clamp(shot.y, 0, PITCH_H) / PITCH_H) * mh;
    ctx.fillStyle = shot.goal ? "#fde047" : shot.team === 0 ? "#f87171" : "#60a5fa";
    ctx.beginPath();
    ctx.arc(sx, sy, shot.goal ? 5.5 : 4, 0, Math.PI * 2);
    ctx.fill();
    if (shot.goal) {
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  }
  // Momentum bar: red share vs blue share.
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "800 13px Arial, sans-serif";
  ctx.fillText("MOMENTUM", x + 16, 132);
  ctx.fillStyle = "#1d4ed8";
  ctx.fillRect(x + 104, 120, 162, 13);
  ctx.fillStyle = "#e63946";
  ctx.fillRect(x + 104, 120, 162 * W.momentum, 13);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x + 104 + 162 * W.momentum - 1.5, 118, 3, 17);
  ctx.font = "700 12px Arial, sans-serif";
  ctx.fillStyle = "#cbd5e1";
  ctx.fillText(W.pressHeld ? "PRESSING! Space held — stamina draining" : "Hold SPACE to press • L bends a shot", x + 16, 154);
}

function drawTicker(ctx) {
  ctx.fillStyle = "rgba(10,6,32,0.92)";
  ctx.fillRect(0, VIEW_H - 42, VIEW_W, 42);
  ctx.fillStyle = "#b45309";
  ctx.fillRect(0, VIEW_H - 42, 196, 42);
  ctx.fillStyle = "#fff7ed";
  ctx.font = "900 19px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("GOLDEN HOUR", 98, VIEW_H - 14);
  ctx.textAlign = "left";
  ctx.fillStyle = "#f8fafc";
  ctx.font = "700 20px Arial, sans-serif";
  ctx.fillText(W.commentary, 214, VIEW_H - 14);
}

function drawShotCharge(ctx) {
  if (W.shotCharge <= 0) return;
  const w = 300;
  const x = VIEW_W / 2 - w / 2;
  const y = VIEW_H - 86;
  roundedPanel(ctx, x - 8, y - 26, w + 16, 52, 10, "rgba(12,8,38,0.85)");
  ctx.fillStyle = "#fbbf24";
  ctx.font = "900 15px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("MAGNUS CURVE POWER — RELEASE TO BEND IT!", VIEW_W / 2, y - 6);
  ctx.fillStyle = "#334155";
  ctx.fillRect(x, y + 4, w, 14);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, "#fbbf24");
  grad.addColorStop(0.65, "#f97316");
  grad.addColorStop(1, "#e63946");
  ctx.fillStyle = grad;
  ctx.fillRect(x, y + 4, w * W.shotCharge, 14);
}

function overlay(ctx, title, lines, titleColour) {
  ctx.fillStyle = "rgba(10,6,32,0.52)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  roundedPanel(ctx, VIEW_W / 2 - 430, 196, 860, 300, 22, "rgba(16,10,48,0.94)");
  ctx.strokeStyle = "#fbbf24";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(VIEW_W / 2 - 430, 196, 860, 300, 22);
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = titleColour || "#fde047";
  ctx.font = "900 58px Arial, sans-serif";
  ctx.fillText(title, VIEW_W / 2, 272);
  ctx.fillStyle = "#f8fafc";
  lines.forEach((line, i) => {
    ctx.font = i === 0 ? "800 25px Arial, sans-serif" : "600 21px Arial, sans-serif";
    ctx.fillText(line, VIEW_W / 2, 322 + i * 36);
  });
}

export function drawHud(ctx) {
  drawScoreboard(ctx);
  drawShotMapAndMomentum(ctx);
  drawShotCharge(ctx);
  drawTicker(ctx);
  if (W.phase === "menu") {
    overlay(ctx, "GOLDEN HOUR DERBY", [
      "2.5D stadium soccer • 7-a-side • Magnus curve shots • billowing nets",
      "WASD / arrows move • Shift sprint • J pass • K through ball",
      "Hold L to charge a curving shot • Space pressing trap • Q switch",
      "Mouse aims passes and shots • P pause • R restart",
      "Press ENTER to kick off under the floodlights",
    ]);
  } else if (W.phase === "goal") {
    const scorer = W.score[0] > W.score[1] ? TEAMS[0] : TEAMS[1];
    ctx.textAlign = "center";
    ctx.font = "900 118px Arial, sans-serif";
    ctx.lineWidth = 14;
    ctx.strokeStyle = "rgba(60,20,0,0.85)";
    const text = "GOAL!";
    ctx.strokeText(text, VIEW_W / 2, 330);
    ctx.fillStyle = "#fde047";
    ctx.fillText(text, VIEW_W / 2, 330);
    ctx.font = "900 34px Arial, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(`${TEAMS[0].short} ${W.score[0]} – ${W.score[1]} ${TEAMS[1].short} • ${clockText()}`, VIEW_W / 2, 382);
    ctx.font = "700 22px Arial, sans-serif";
    ctx.fillText(`${scorer.name} score at golden hour — the nets are still billowing`, VIEW_W / 2, 416);
  } else if (W.phase === "fulltime") {
    const totalPossession = Math.max(1, W.stats.possession[0] + W.stats.possession[1]);
    const solPossession = Math.round((W.stats.possession[0] / totalPossession) * 100);
    const verdict = W.score[0] > W.score[1]
      ? "Solmar Rovers take the derby at golden hour!"
      : W.score[0] < W.score[1]
        ? "Luna City steal the derby under the lights."
        : "Honours even — a derby classic ends level.";
    overlay(ctx, "FULL TIME", [
      `${TEAMS[0].name} ${W.score[0]} – ${W.score[1]} ${TEAMS[1].name}`,
      verdict,
      `Shots ${W.stats.shots[0]}–${W.stats.shots[1]} • Passes ${W.stats.passes[0]}–${W.stats.passes[1]} • Possession ${solPossession}%–${100 - solPossession}%`,
      "Press ENTER or R for the rematch",
    ]);
  } else if (W.phase === "paused") {
    overlay(ctx, "PAUSED", ["Press P to resume the derby", "R restarts the match"]);
  }
}

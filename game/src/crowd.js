// Terraces, banners, floodlights, ad boards, dugout and rain — the stadium shell.
import { VIEW_W, seededRandom, clamp } from './config.js';

const crowdDots = [];
{
  const rng = seededRandom(20261208);
  const palette = ['#e8e3d8', '#c93b4a', '#31549e', '#e5b83b', '#7d8aa5', '#f0f0f0', '#8e2f3c', '#2c6e63'];
  for (let row = 0; row < 7; row++) {
    for (let i = 0; i < 150; i++) {
      crowdDots.push({ x: 8 + rng() * (VIEW_W - 16), y: 14 + row * 13 + rng() * 6,
        c: palette[Math.floor(rng() * palette.length)], s: 2.4 + rng() * 2.2, ph: rng() * 6.28 });
    }
  }
}
export function drawTerraces(ctx, state) {
  const grad = ctx.createLinearGradient(0, 0, 0, 150);
  grad.addColorStop(0, '#0a1226'); grad.addColorStop(1, '#1b2a4a');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, VIEW_W, 152);
  for (let tier = 0; tier < 3; tier++) {
    ctx.fillStyle = tier % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, 8 + tier * 34, VIEW_W, 32);
  }
  const bounce = state.crowdExcitement;
  for (const dot of crowdDots) {
    const jump = bounce > 0.75 ? Math.abs(Math.sin(state.time * 7 + dot.ph)) * 5 : Math.sin(state.time * 2 + dot.ph) * 1.1;
    ctx.fillStyle = dot.c;
    ctx.beginPath(); ctx.arc(dot.x, dot.y - jump, dot.s, 0, 6.29); ctx.fill();
    if (bounce > 0.8) { // arms up after a goal
      ctx.strokeStyle = dot.c; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(dot.x, dot.y - jump); ctx.lineTo(dot.x - 3, dot.y - jump - 6);
      ctx.moveTo(dot.x, dot.y - jump); ctx.lineTo(dot.x + 3, dot.y - jump - 6); ctx.stroke();
    }
  }
  drawBanner(ctx, 330, 34, 620, 40, 'RAINLINE DERBY', '#ffd23f', '#101c38');
  drawBanner(ctx, 34, 86, 250, 30, 'HARBOUR END', '#ffffff', '#8e1f30');
  drawBanner(ctx, 996, 86, 250, 30, 'NORTHGATE AWAY', '#ffd23f', '#123a8c');
  // Flags on poles along the roof line.
  for (let i = 0; i < 8; i++) {
    const x = 70 + i * 164, wave = Math.sin(state.time * 3 + i) * 3;
    ctx.strokeStyle = '#cfd6e4'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, 4); ctx.lineTo(x, 34); ctx.stroke();
    ctx.fillStyle = i % 2 ? '#d7263d' : '#1450c8';
    ctx.beginPath(); ctx.moveTo(x, 5); ctx.lineTo(x + 30, 10 + wave); ctx.lineTo(x, 18); ctx.closePath(); ctx.fill();
  }
}
function drawBanner(ctx, x, y, w, h, text, fg, bg) {
  ctx.fillStyle = bg; roundRect(ctx, x, y, w, h, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(255,210,63,0.75)'; ctx.lineWidth = 2; roundRect(ctx, x, y, w, h, 6); ctx.stroke();
  ctx.fillStyle = fg; ctx.font = '900 ' + Math.floor(h * 0.58) + 'px Arial, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2 + 1);
}
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
const AD_BOARDS = [['RAINLINE', '#0d2a63', '#ffd23f'], ['HARBOUR TEA', '#8e1f30', '#ffffff'],
  ['NORTHGATE RAIL', '#123a8c', '#ffffff'], ['FLOODLIGHT CO', '#f2f2f2', '#123a8c'],
  ['DERBY DAY', '#d7263d', '#ffffff'], ['WET BOOTS LTD', '#14532d', '#d9f99d']];
export function drawAdBoards(ctx) {
  const w = VIEW_W / AD_BOARDS.length;
  AD_BOARDS.forEach(([text, bg, fg], i) => {
    ctx.fillStyle = bg; ctx.fillRect(i * w, 124, w - 3, 34);
    ctx.fillStyle = fg; ctx.font = '900 19px Arial, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, i * w + w / 2, 142);
  });
}
export function drawFloodlights(ctx, state) {
  for (const x of [46, VIEW_W - 46]) {
    ctx.strokeStyle = '#39445c'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x, 176); ctx.lineTo(x, 42); ctx.stroke();
    ctx.fillStyle = '#141c30'; roundRect(ctx, x - 30, 12, 60, 34, 5); ctx.fill();
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      const glow = ctx.createRadialGradient(x - 21 + c * 14, 21 + r * 15, 1, x - 21 + c * 14, 21 + r * 15, 17);
      glow.addColorStop(0, 'rgba(255,246,200,0.95)'); glow.addColorStop(1, 'rgba(255,246,200,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x - 21 + c * 14, 21 + r * 15, 17, 0, 6.29); ctx.fill();
    }
    const cone = ctx.createLinearGradient(x, 46, 640, 460);
    cone.addColorStop(0, 'rgba(255,244,190,0.13)'); cone.addColorStop(1, 'rgba(255,244,190,0)');
    ctx.fillStyle = cone;
    ctx.beginPath(); ctx.moveTo(x, 46); ctx.lineTo(x < 640 ? 620 : 660, 640); ctx.lineTo(x < 640 ? 60 : 1220, 640); ctx.closePath(); ctx.fill();
  }
  void state;
}
export function drawRain(ctx, state) {
  ctx.strokeStyle = 'rgba(190,220,255,0.42)'; ctx.lineWidth = 1.3;
  ctx.beginPath();
  const rng = seededRandom(777);
  for (let i = 0; i < 240; i++) {
    const baseX = rng() * (VIEW_W + 120), baseY = rng() * 720;
    const fall = (state.time * 560 + i * 37) % 760;
    const x = baseX - fall * 0.22, y = (baseY + fall) % 740 - 10;
    ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 15);
  }
  ctx.stroke();
  // Splash rings where the rain hits the wet pitch.
  ctx.strokeStyle = 'rgba(220,240,255,0.35)';
  for (let i = 0; i < 46; i++) {
    const rng2 = seededRandom(4000 + i);
    const x = 100 + rng2() * 1080, y = 190 + rng2() * 420;
    const r = 2 + ((state.time * 9 + i) % 1) * 6;
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.36, 0, 0, 6.29); ctx.stroke();
  }
}
export function drawDugout(ctx, state) {
  const x = 470, y = 622;
  ctx.fillStyle = 'rgba(10,18,36,0.92)'; roundRect(ctx, x, y, 340, 46, 8); ctx.fill();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2; roundRect(ctx, x, y, 340, 46, 8); ctx.stroke();
  ctx.fillStyle = '#ffd23f'; ctx.font = '900 12px Arial'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('DUGOUT · SUBS', x + 10, y + 11);
  // Seated substitutes in bibs, coach standing with arms folded.
  for (let i = 0; i < 5; i++) {
    const sx = x + 34 + i * 44;
    ctx.fillStyle = i % 2 ? '#ffb703' : '#fb8500';
    roundRect(ctx, sx - 9, y + 22, 18, 17, 4); ctx.fill();
    ctx.fillStyle = ['#f2c79b', '#a96a3f', '#d99a63', '#7c4a26', '#f7d7b5'][i];
    ctx.beginPath(); ctx.arc(sx, y + 17, 7, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#191410'; ctx.beginPath(); ctx.arc(sx, y + 14, 7, 3.4, 6.0); ctx.fill();
  }
  const coachX = x + 292, bob = Math.sin(state.time * 2) * 1.2;
  ctx.fillStyle = '#101c38'; roundRect(ctx, coachX - 10, y + 16 + bob, 20, 28, 5); ctx.fill();
  ctx.fillStyle = '#d99a63'; ctx.beginPath(); ctx.arc(coachX, y + 10 + bob, 8, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#101c38'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(coachX - 11, y + 28 + bob); ctx.lineTo(coachX + 11, y + 34 + bob); ctx.stroke();
  void clamp;
}

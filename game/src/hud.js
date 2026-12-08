// Broadcast HUD: scoreboard with clock, momentum, shot map, stats and controls.
import { VIEW_W, VIEW_H, TEAMS, clamp } from './config.js';
import { clockText, possessionPercent } from './world.js';
import { roundRect } from './crowd.js';

export function drawScoreboard(ctx, state) {
  const x = 18, y = 166, w = 372, h = 86;
  ctx.fillStyle = 'rgba(7,13,28,0.93)'; roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2.5; roundRect(ctx, x, y, w, h, 10); ctx.stroke();
  ctx.fillStyle = '#ffd23f'; ctx.font = '900 13px Arial'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('RAINLINE DERBY · 11v11', x + 14, y + 15);
  ctx.fillStyle = '#d7263d'; roundRect(ctx, x + 12, y + 28, 32, 34, 5); ctx.fill();
  ctx.fillStyle = '#1450c8'; roundRect(ctx, x + 226, y + 28, 32, 34, 5); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.font = '900 29px Arial';
  ctx.fillText(TEAMS[0].short, x + 50, y + 46);
  ctx.fillText(TEAMS[1].short, x + 264, y + 46);
  ctx.font = '900 38px Arial'; ctx.textAlign = 'center';
  ctx.fillText(state.score[0] + ' - ' + state.score[1], x + 168, y + 46);
  ctx.textAlign = 'left';
  // Clock chip on the right edge of the board.
  ctx.fillStyle = '#ffd23f'; roundRect(ctx, x + w - 4, y + 8, 92, 44, 8); ctx.fill();
  ctx.fillStyle = '#101c38'; ctx.font = '900 30px Arial'; ctx.textAlign = 'center';
  ctx.fillText(clockText(state), x + w + 42, y + 31);
  ctx.font = '900 11px Arial'; ctx.fillText(state.phase === 'shootout' ? 'SHOOTOUT' : state.clockMin >= 45 ? '2ND HALF' : '1ST HALF', x + w + 42, y + 64);
  ctx.textAlign = 'left';
  // Possession bar under the score.
  const poss = possessionPercent(state);
  ctx.fillStyle = '#26355a'; roundRect(ctx, x + 14, y + h - 14, w - 28, 7, 3); ctx.fill();
  ctx.fillStyle = '#d7263d'; roundRect(ctx, x + 14, y + h - 14, (w - 28) * poss / 100, 7, 3); ctx.fill();
  ctx.fillStyle = '#cdd8f2'; ctx.font = '700 11px Arial';
  ctx.fillText('POSS ' + poss + '%', x + 14, y + h + 12);
}
export function drawMomentumAndShotMap(ctx, state) {
  const x = VIEW_W - 252, y = 166, w = 234, h = 118;
  ctx.fillStyle = 'rgba(7,13,28,0.9)'; roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,210,63,0.8)'; ctx.lineWidth = 2; roundRect(ctx, x, y, w, h, 10); ctx.stroke();
  ctx.fillStyle = '#ffd23f'; ctx.font = '900 12px Arial'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('MOMENTUM', x + 12, y + 14);
  const mid = x + w / 2, m = clamp(state.momentum, -1, 1);
  ctx.fillStyle = '#26355a'; roundRect(ctx, x + 12, y + 24, w - 24, 10, 5); ctx.fill();
  ctx.fillStyle = m >= 0 ? '#d7263d' : '#3f7dff';
  const mw = Math.abs(m) * (w - 24) / 2;
  roundRect(ctx, m >= 0 ? mid : mid - mw, y + 24, Math.max(4, mw), 10, 5); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(mid - 1, y + 22, 2, 14);
  // Mini shot map: every attempt plotted where it was struck.
  ctx.fillStyle = '#ffd23f'; ctx.fillText('SHOT MAP', x + 12, y + 50);
  const mx = x + 12, my = y + 58, mw2 = w - 24, mh = 48;
  ctx.fillStyle = '#1d6b35'; roundRect(ctx, mx, my, mw2, mh, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.4; roundRect(ctx, mx, my, mw2, mh, 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(mx + mw2 / 2, my); ctx.lineTo(mx + mw2 / 2, my + mh); ctx.stroke();
  ctx.beginPath(); ctx.arc(mx + mw2 / 2, my + mh / 2, 9, 0, 6.29); ctx.stroke();
  ctx.strokeRect(mx, my + 12, 24, 24); ctx.strokeRect(mx + mw2 - 24, my + 12, 24, 24);
  for (const [fx, fy, team] of state.shotMap) {
    ctx.fillStyle = team === 0 ? '#ff4757' : '#ffd23f';
    ctx.beginPath(); ctx.arc(mx + fx * mw2, my + fy * mh, 3.4, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.stroke();
  }
}
export function drawBottomStrip(ctx, state) {
  const y = VIEW_H - 44;
  ctx.fillStyle = 'rgba(7,13,28,0.94)'; ctx.fillRect(0, y, VIEW_W, 44);
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(0, y, VIEW_W, 3);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff'; ctx.font = '800 15px Arial';
  const s = state.stats;
  ctx.fillText('SHOTS ' + s.shots[0] + '-' + s.shots[1] + '   ON TARGET ' + s.onTarget[0] + '-' + s.onTarget[1] +
    '   PASSES ' + s.passes[0] + '-' + s.passes[1] + '   TACKLES ' + s.tackles[0] + '-' + s.tackles[1], 18, y + 23);
  ctx.fillStyle = '#cdd8f2'; ctx.font = '700 14px Arial'; ctx.textAlign = 'right';
  ctx.fillText('WASD move · J pass · K through · hold SPACE shoot · SHIFT sprint · E press · Q switch · click pass', VIEW_W - 16, y + 23);
  ctx.textAlign = 'left';
  // Commentary ticker above the strip.
  if (state.message && state.messageTimer > 0) {
    ctx.font = '900 19px Arial';
    const tw = ctx.measureText(state.message).width + 36;
    ctx.fillStyle = 'rgba(7,13,28,0.88)'; roundRect(ctx, 18, y - 44, tw, 34, 8); ctx.fill();
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 1.6; roundRect(ctx, 18, y - 44, tw, 34, 8); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.fillText(state.message, 36, y - 26);
  }
  // Shot charge meter near the controlled player.
  if (state.charging) {
    const p = state.players[state.controlled];
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; roundRect(ctx, p.x - 30, p.y - 74, 60, 9, 4); ctx.fill();
    ctx.fillStyle = state.charge > 0.85 ? '#ff4757' : '#ffd23f';
    roundRect(ctx, p.x - 28, p.y - 72, 56 * clamp(state.charge, 0, 1), 5, 2); ctx.fill();
  }
}
export function drawGoalBanner(ctx, state) {
  if (state.phase !== 'goal') return;
  const scale = 1 + Math.sin(Math.min(1, (3.2 - state.phaseTimer)) * 3.14) * 0.06;
  ctx.save(); ctx.translate(VIEW_W / 2, 300); ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(7,13,28,0.88)'; roundRect(ctx, -300, -74, 600, 148, 16); ctx.fill();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4; roundRect(ctx, -300, -74, 600, 148, 16); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd23f'; ctx.font = '900 92px Arial';
  ctx.fillText('GOAL!', 0, -18);
  ctx.fillStyle = '#ffffff'; ctx.font = '900 30px Arial';
  ctx.fillText(TEAMS[0].name + ' ' + state.score[0] + ' - ' + state.score[1] + ' ' + TEAMS[1].name, 0, 46);
  ctx.restore();
  // Confetti rain over the pitch.
  const colours = ['#ffd23f', '#d7263d', '#ffffff', '#3f7dff'];
  for (let i = 0; i < 130; i++) {
    const x = (i * 97 + state.time * 60) % VIEW_W;
    const y = (i * 61 + state.time * 190) % 560;
    ctx.fillStyle = colours[i % 4];
    ctx.save(); ctx.translate(x, y); ctx.rotate(state.time * 4 + i);
    ctx.fillRect(-4, -2, 8, 4); ctx.restore();
  }
}
export function drawEndPanel(ctx, state) {
  if (state.phase !== 'end' && state.phase !== 'shootout') return;
  const w = 640, h = state.phase === 'shootout' ? 210 : 180;
  const x = (VIEW_W - w) / 2, y = 218;
  ctx.fillStyle = 'rgba(7,13,28,0.94)'; roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3.5; roundRect(ctx, x, y, w, h, 16); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd23f'; ctx.font = '900 34px Arial';
  ctx.fillText(state.phase === 'shootout' ? 'FULL TIME — PENALTY SHOOTOUT' : 'FULL TIME', VIEW_W / 2, y + 38);
  ctx.fillStyle = '#ffffff'; ctx.font = '900 54px Arial';
  ctx.fillText(TEAMS[0].short + ' ' + state.score[0] + ' - ' + state.score[1] + ' ' + TEAMS[1].short, VIEW_W / 2, y + 92);
  const s = state.stats;
  ctx.font = '800 18px Arial'; ctx.fillStyle = '#cdd8f2';
  ctx.fillText('Shots ' + s.shots[0] + '-' + s.shots[1] + ' · Possession ' + possessionPercent(state) + '% · Passes ' + s.passes[0] + '-' + s.passes[1], VIEW_W / 2, y + 132);
  if (state.shootout) {
    const so = state.shootout;
    ctx.font = '900 20px Arial'; ctx.fillStyle = '#ffffff';
    ctx.fillText('SHOOTOUT  ' + so.scored[0] + ' - ' + so.scored[1], VIEW_W / 2, y + 162);
    for (let team = 0; team < 2; team++) {
      for (let i = 0; i < 5; i++) {
        const cx = VIEW_W / 2 + (team === 0 ? -150 + i * 34 : 30 + i * 34);
        const mark = so.marks[team][i];
        ctx.beginPath(); ctx.arc(cx, y + 188, 11, 0, 6.29);
        ctx.fillStyle = mark === undefined ? '#26355a' : mark ? '#19c37d' : '#d7263d'; ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; ctx.stroke();
        if (mark !== undefined) {
          ctx.fillStyle = '#ffffff'; ctx.font = '900 13px Arial';
          ctx.fillText(mark ? '✓' : '✗', cx, y + 189);
        }
      }
    }
  } else {
    ctx.font = '800 17px Arial'; ctx.fillStyle = '#ffd23f';
    ctx.fillText('Press R for a rematch under the lights', VIEW_W / 2, y + 158);
  }
}
export function drawPaused(ctx, state) {
  if (!state.paused) return;
  ctx.fillStyle = 'rgba(4,8,18,0.55)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#ffffff'; ctx.font = '900 54px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('PAUSED — press P', VIEW_W / 2, VIEW_H / 2);
}

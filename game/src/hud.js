// Broadcast HUD: scorebug with clock, momentum and stamina bars, ticker.
import { AWAY_TEAM, HOME_TEAM, KEYS_HELP } from './config.js';
import { clockText } from './world.js';

export function renderHud(ctx, world) {
  drawScorebug(ctx, world);
  drawBars(ctx, world);
  drawTicker(ctx, world);
  if (world.shotCharge > 0) drawShotCharge(ctx, world);
  if (world.bannerTimer > 0 && world.banner) drawBanner(ctx, world);
  if (world.phase === 'menu') drawMenu(ctx, world);
  if (world.phase === 'end') drawFullTime(ctx, world);
  if (world.phase === 'paused') drawPaused(ctx);
}

function panel(ctx, x, y, w, h, radius, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, radius); ctx.fill();
}

function drawScorebug(ctx, world) {
  panel(ctx, 26, 14, 392, 82, 10, 'rgba(8,18,38,0.92)');
  ctx.fillStyle = HOME_TEAM.shirt; ctx.fillRect(26, 14, 14, 82);
  ctx.fillStyle = AWAY_TEAM.shirt; ctx.fillRect(404, 14, 14, 82);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(world.phase === 'end' ? 'FULL TIME' : 'LIVE · DERBY DAY', 222, 34);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 32px system-ui, sans-serif';
  ctx.fillText(`${HOME_TEAM.code}  ${world.score[0]} – ${world.score[1]}  ${AWAY_TEAM.code}`, 222, 66);
  ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(clockText(world), 222, 90);
}

function drawBars(ctx, world) {
  panel(ctx, 916, 14, 338, 82, 10, 'rgba(8,18,38,0.82)');
  ctx.textAlign = 'left'; ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff'; ctx.fillText('MOMENTUM', 934, 40);
  ctx.fillText('PRESS STAMINA', 934, 66);
  bar(ctx, 1062, 28, 172, 13, world.momentum, '#ffd23f');
  bar(ctx, 1062, 54, 172, 13, world.teamStamina, '#35d07f');
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(`FORMATION ${world.formation.toUpperCase()}`, 934, 89);
}
function bar(ctx, x, y, w, h, fraction, colour) {
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = colour; ctx.fillRect(x, y, w * Math.max(0, Math.min(1, fraction)), h);
}

function drawTicker(ctx, world) {
  panel(ctx, 0, 678, 1280, 42, 0, 'rgba(8,18,38,0.94)');
  ctx.fillStyle = '#d7263d'; ctx.fillRect(0, 678, 168, 42);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 19px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('DERBY DAY', 84, 706);
  ctx.textAlign = 'left'; ctx.font = '600 19px system-ui, sans-serif';
  ctx.fillText(world.ticker, 186, 706);
}

function drawShotCharge(ctx, world) {
  panel(ctx, 490, 626, 300, 30, 8, 'rgba(8,18,38,0.85)');
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('SHOT POWER', 504, 647);
  bar(ctx, 606, 634, 168, 14, world.shotCharge, world.shotCharge > 0.8 ? '#ff5a5a' : '#ffd23f');
}

function drawBanner(ctx, world) {
  const scale = 1 + Math.sin(Math.min(1, (3.2 - world.bannerTimer) * 2.4) * Math.PI) * 0.12;
  ctx.save(); ctx.translate(640, 318); ctx.scale(scale, scale);
  ctx.textAlign = 'center';
  ctx.font = '900 118px system-ui, sans-serif';
  ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(8,18,38,0.9)';
  ctx.strokeText(world.banner, 0, 0);
  const gradient = ctx.createLinearGradient(0, -90, 0, 10);
  gradient.addColorStop(0, '#ffe97a'); gradient.addColorStop(1, '#ff9d2e');
  ctx.fillStyle = gradient; ctx.fillText(world.banner, 0, 0);
  ctx.font = 'bold 30px system-ui, sans-serif'; ctx.fillStyle = '#ffffff';
  ctx.fillText(world.goalTeam === 0 ? 'DERBY ROVERS SCORE!' : 'CITY ATHLETIC SCORE!', 0, 48);
  ctx.restore();
}

function drawMenu(ctx, world) {
  panel(ctx, 290, 196, 700, 330, 22, 'rgba(6,22,16,0.88)');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23f'; ctx.font = '900 74px system-ui, sans-serif';
  ctx.fillText('DERBY DAY', 640, 282);
  ctx.fillStyle = '#ffffff'; ctx.font = '600 24px system-ui, sans-serif';
  ctx.fillText('Derby Rovers v City Athletic — five-a-side, one pitch, ninety minutes', 640, 326);
  ctx.font = '500 20px system-ui, sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.fillText('Pass in triangles to build momentum, spring the pressing trap,', 640, 366);
  ctx.fillText('then bend a rising shot into the top corner.', 640, 394);
  ctx.fillStyle = '#35d07f'; ctx.font = 'bold 27px system-ui, sans-serif';
  ctx.fillText('PRESS ENTER TO KICK OFF', 640, 452);
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.font = '500 16px system-ui, sans-serif';
  ctx.fillText(KEYS_HELP, 640, 492);
  void world;
}

function drawFullTime(ctx, world) {
  panel(ctx, 300, 176, 680, 372, 22, 'rgba(6,22,16,0.92)');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23f'; ctx.font = '900 58px system-ui, sans-serif';
  ctx.fillText('FULL TIME', 640, 248);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 54px system-ui, sans-serif';
  ctx.fillText(`${HOME_TEAM.code} ${world.score[0]} – ${world.score[1]} ${AWAY_TEAM.code}`, 640, 318);
  ctx.font = '600 23px system-ui, sans-serif';
  const verdict = world.score[0] > world.score[1] ? 'The Rovers take the derby — the red end sings!'
    : world.score[0] < world.score[1] ? 'City steal the derby. The away end bounces home.'
    : 'Honours even in a breathless derby draw.';
  ctx.fillText(verdict, 640, 360);
  ctx.font = '500 20px system-ui, sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.9)';
  const possession = Math.round(100 * world.stats.possession[0] /
    Math.max(1, world.stats.possession[0] + world.stats.possession[1]));
  ctx.fillText(`Shots ${world.stats.shots[0]}–${world.stats.shots[1]} · Passes ${world.stats.passes[0]}–${world.stats.passes[1]} · Possession ${possession}%–${100 - possession}%`, 640, 404);
  ctx.fillText(`Scorers: ${world.scorers.length ? world.scorers.join('  ·  ') : 'none'}`, 640, 438);
  ctx.fillStyle = '#35d07f'; ctx.font = 'bold 25px system-ui, sans-serif';
  ctx.fillText('PRESS R FOR A REMATCH', 640, 502);
}

function drawPaused(ctx) {
  panel(ctx, 470, 300, 340, 110, 18, 'rgba(6,22,16,0.9)');
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 40px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('PAUSED', 640, 352);
  ctx.font = '500 18px system-ui, sans-serif';
  ctx.fillText('Press P to play on', 640, 384);
}

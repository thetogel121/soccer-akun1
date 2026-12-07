// Match state for DERBY DAY: two five-a-side teams, the ball, score and clock.
import { AWAY_TEAM, FORMATIONS, HOME_TEAM, PITCH } from './config.js';

const ROLES = ['GK', 'DF', 'MF', 'MF', 'FW'];
const NUMBERS = [1, 4, 8, 10, 9];

function makePlayer(team, teamIndex, slot) {
  const home = FORMATIONS.balanced[slot];
  const x = teamIndex === 0 ? home[0] : PITCH.length - home[0];
  return {
    team: teamIndex, slot, role: ROLES[slot], number: NUMBERS[slot],
    x, y: home[1], vx: 0, vy: 0, homeX: x, homeY: home[1],
    facing: teamIndex === 0 ? 1 : -1, stamina: 1, runPhase: slot * 1.7,
    kickTimer: 0, diveTimer: 0, skin: team.skinTones[slot], hasBall: false,
  };
}

export function createWorld() {
  const world = {
    phase: 'menu', // menu | play | goal | end | paused
    time: 0, matchClock: 0, score: [0, 0], formation: 'balanced',
    players: [], ball: null, activeIndex: 4, momentum: 0.35, teamStamina: 1,
    pressingTimer: 0, shotCharge: 0, banner: '', bannerTimer: 0,
    ticker: 'Welcome to DERBY DAY — Rovers in red, City in blue. Press ENTER to kick off!',
    stats: { shots: [0, 0], passes: [0, 0], possession: [0, 0], saves: [0, 0] },
    scorers: [], goalTeam: -1, confetti: [], crowdExcitement: 0.25, seed: 7,
  };
  resetKickoff(world, 0);
  return world;
}

export function resetKickoff(world, kickoffTeam) {
  world.players = [];
  for (let slot = 0; slot < 5; slot++) world.players.push(makePlayer(HOME_TEAM, 0, slot));
  for (let slot = 0; slot < 5; slot++) world.players.push(makePlayer(AWAY_TEAM, 1, slot));
  world.ball = {
    x: PITCH.length / 2, y: PITCH.width / 2, z: 0, vx: 0, vy: 0, vz: 0,
    owner: null, trail: [], lastTouch: kickoffTeam, spin: 0,
  };
  const taker = world.players[kickoffTeam * 5 + 4];
  taker.x = PITCH.length / 2 - (kickoffTeam === 0 ? 1.4 : -1.4);
  taker.y = PITCH.width / 2;
  giveBall(world, taker);
  world.activeIndex = 4;
  world.shotCharge = 0;
}

export function giveBall(world, player) {
  for (const p of world.players) p.hasBall = false;
  player.hasBall = true;
  world.ball.owner = player;
  world.ball.lastTouch = player.team;
  world.ball.vx = 0; world.ball.vy = 0; world.ball.vz = 0; world.ball.z = 0;
  if (player.team === 0 && player.role !== 'GK') world.activeIndex = player.slot;
}

export function clockText(world) {
  const shown = (world.matchClock / 180) * 90 * 60;
  const minutes = Math.floor(shown / 60);
  const seconds = Math.floor(shown % 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function setTicker(world, text) { world.ticker = text; }
export function showBanner(world, text, seconds = 2.4) {
  world.banner = text; world.bannerTimer = seconds;
}

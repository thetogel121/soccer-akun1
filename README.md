# Golden Hour Derby — 2.5D Magnus Curve Soccer

[![Golden Hour Derby on make.fun](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounties/best-soccer-game-20261207-1600)
[![Rank](https://make.fun/badge/best-soccer-game-20261207-1600/thetogel121/soccer-akun1/rank.svg)](https://make.fun/bounties/best-soccer-game-20261207-1600)
[![Reward](https://make.fun/badge/best-soccer-game-20261207-1600/thetogel121/soccer-akun1/reward.svg)](https://make.fun/bounties/best-soccer-game-20261207-1600)

A 7-a-side arcade soccer derby at golden hour: Solmar Rovers host Luna City
in the floodlit Curva Bowl, rendered as a 2.5D perspective stadium with the
whole pitch, both goals and all fourteen players on one screen.

## Features

- **Magnus curve physics** — hold L to charge, release to bend a rising shot
  around the keeper; the golden trail draws the curve of every strike.
- **Billowing nets** — big 3D goal boxes whose nets bulge and ripple when
  the ball ripples them, with confetti, a roaring crowd and a GOAL banner.
- **Live shot map + momentum bar** — every attempt is plotted on the mini
  pitch in the broadcast HUD next to the big scoreboard and clock.
- **Passing that travels, through balls into space** — completed passes build
  momentum, and momentum makes the next through ball sharper.
- **Pressing trap** — hold Space to send two hunters at the carrier; it wins
  the ball high but drains stamina, so press in bursts.
- **Stamina, sprinting, switching** — Shift sprints, Q switches player, the
  controlled player's stamina bar sits above his head.
- **Real match flow** — three-minute matches, a running clock, kick-offs
  after goals, throw-ins, goal-kicks, post bounces, diving keepers,
  full-time stats and a rematch.
- **Synthesised WebAudio** — boot thumps, post pings, whistles and crowd
  roars, with zero audio files and zero network requests.

## Controls

| Input | Action |
| --- | --- |
| WASD / arrow keys | Move |
| Shift | Sprint (drains stamina) |
| J or mouse click | Pass (mouse aims) |
| K | Through ball |
| Hold L, release | Charge and bend a Magnus curve shot |
| Space | Pressing trap / tackle |
| Q | Switch player |
| P | Pause |
| R | Restart |
| Enter | Kick off / rematch |

## Structure

The game lives in `game/` as readable ES modules, one job per file:
`config.js` (pitch, teams, formation), `world.js` (match state),
`input.js`, `players.js` (locomotion and stamina), `ball.js` (Magnus
physics, posts, goals), `passing.js`, `shooting.js`, `pressing.js`,
`ai.js` (shape, counter-attack, diving keepers), `crowd.js`,
`render.js` (2.5D stadium), `hud.js` (scoreboard, shot map, ticker),
`audio.js`, `shots.js` (deterministic screenshot staging) and `main.js`
(match loop). No libraries, no network, all art drawn in code.

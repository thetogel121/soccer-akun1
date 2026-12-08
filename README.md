# Rainline Derby

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/thetogel121/soccer-akun1/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/thetogel121/soccer-akun1/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

Floodlit 11v11 rainy-night stadium soccer: Harbourline (red/white, you) vs
Northgate (blue/yellow) on a wet pitch with standing water, a glowing offside
line, dugout substitutes, a broadcast scoreboard with momentum and a shot map,
and a penalty shootout if the match ends level.

## Play

Open `game/index.html` in desktop Chrome (no network, no build step).

- WASD / arrows — move
- J — pass (aim with movement) · click — pass toward the pointer
- K — through ball into space
- Hold SPACE / L — charge a rising, curling shot, release to strike
- SHIFT — sprint (drains stamina) · E — press / sliding tackle
- Q — switch player · T — substitution · P — pause · R — rematch

Full rules: offside, throw-ins, corners, goal kicks, posts, goalkeeper dives,
90-minute clock, full time, and a five-kick shootout on a draw. Sound is
procedural WebAudio (rain, crowd, whistle, kicks) with no audio files.

## Layout

`game/src/` splits the game one job per file: `config`, `world`, `players`,
`ai`, `ball`, `passing`, `shooting`, `pressing`, `rules`, `crowd`, `hud`,
`audio`, `input`, `render`, `main`. `main.ts` hands the entry in by copying
`game/` and `screenshots/` to the output directory and writing `dossier.json`.

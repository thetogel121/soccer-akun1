// The crowd: two coloured ends, a Mexican wave, and a goal celebration.
export const crowdFans = [];
(function seedCrowd() {
  let seed = 1234567;
  const random = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let row = 0; row < 7; row++) {
    for (let i = 0; i < 150; i++) {
      const x = 8 + i * 8.45 + random() * 3;
      crowdFans.push({
        x, y: 14 + row * 14.5, row, phase: random() * Math.PI * 2,
        homeEnd: x < 640, shade: 0.75 + random() * 0.45,
      });
    }
  }
})();

export function celebrateGoal(world, team) {
  world.crowdExcitement = 1;
  for (let i = 0; i < 130; i++) {
    world.confetti.push({
      x: team === 0 ? 900 + Math.random() * 360 : 20 + Math.random() * 360,
      y: -10 - Math.random() * 160, vx: (Math.random() - 0.5) * 60,
      vy: 90 + Math.random() * 130, spin: Math.random() * Math.PI,
      colour: ['#ffd23f', '#ffffff', team === 0 ? '#d7263d' : '#1450b4', '#35d07f'][i % 4],
    });
  }
}

export function updateCrowd(world, dt) {
  const target = world.phase === 'goal' ? 1 : 0.3 + world.momentum * 0.25;
  world.crowdExcitement += (target - world.crowdExcitement) * Math.min(1, dt * 1.6);
  for (const piece of world.confetti) {
    piece.x += piece.vx * dt; piece.y += piece.vy * dt; piece.spin += dt * 6;
  }
  world.confetti = world.confetti.filter((piece) => piece.y < 740);
}

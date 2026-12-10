// Solver: grid-search launch velocities for each level and report whether
// the beacon is reachable, and whether all stars can be collected too.
// Run: node scripts/solve.js
const { simulate } = require('../src/physics.js');
const { LEVELS } = require('../src/levels.js');

function solve(level) {
  let best = null;
  for (let speed = 120; speed <= 860; speed += 20) {
    for (let deg = 0; deg < 360; deg += 2) {
      const rad = (deg * Math.PI) / 180;
      const vx = Math.cos(rad) * speed, vy = Math.sin(rad) * speed;
      const r = simulate(level, vx, vy, 12);
      if (r.event !== 'beacon') continue;
      const allStars = r.stars.length === level.stars.length;
      const score = (allStars ? 100 : 0) - speed / 10;
      if (!best || score > best.score) best = { speed, deg, allStars, stars: r.stars.length, score };
      if (allStars) return best; // found a perfect shot
    }
  }
  return best;
}

let ok = 0;
LEVELS.forEach((lv, i) => {
  const s = solve(lv);
  if (s) {
    ok++;
    console.log(`L${i + 1} ${lv.name}: SOLVABLE speed=${s.speed} angle=${s.deg} allStars=${s.allStars} stars=${s.stars}/${lv.stars.length}`);
  } else {
    console.log(`L${i + 1} ${lv.name}: *** UNSOLVABLE ***`);
  }
});
console.log(`${ok}/${LEVELS.length} levels solvable`);
process.exit(ok === LEVELS.length ? 0 : 1);

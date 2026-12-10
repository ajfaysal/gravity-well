// Check each star individually: is there any launch that collects it
// (beacon not required — stars persist across shots in a level)?
const { simulate } = require('../src/physics.js');
const { LEVELS } = require('../src/levels.js');

let bad = 0;
LEVELS.forEach((lv, i) => {
  lv.stars.forEach((st, si) => {
    let found = null;
    outer:
    for (let speed = 120; speed <= 860; speed += 20) {
      for (let deg = 0; deg < 360; deg += 2) {
        const rad = (deg * Math.PI) / 180;
        const r = simulate(lv, Math.cos(rad) * speed, Math.sin(rad) * speed, 12);
        if (r.stars.includes(si)) { found = { speed, deg, event: r.event }; break outer; }
      }
    }
    if (!found) { bad++; console.log(`L${i + 1} star ${si + 1} at (${st.x},${st.y}): UNREACHABLE`); }
    else console.log(`L${i + 1} star ${si + 1}: reachable speed=${found.speed} angle=${found.deg} (ends ${found.event})`);
  });
});
console.log(bad === 0 ? 'ALL STARS REACHABLE' : `${bad} UNREACHABLE STARS`);
process.exit(bad === 0 ? 0 : 1);

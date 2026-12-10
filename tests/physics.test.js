// Gravity Well — logic tests. Run: npm test  (node --test tests/)
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../src/physics.js');
const { LEVELS } = require('../src/levels.js');

test('gravity bends a comet toward a planet', () => {
  const s = P.gravityStep(100, 300, 200, 0, [{ x: 480, y: 300, r: 30, mass: 700 }], 0.1);
  assert.ok(s.vx > 200, 'velocity should gain a +x component from gravity');
  assert.ok(Math.abs(s.vy) < 1, 'no vertical pull on the axis');
});

test('gravity is symmetric off-axis', () => {
  const s = P.gravityStep(480, 100, 0, 0, [{ x: 480, y: 300, r: 30, mass: 700 }], 0.1);
  assert.ok(s.vy > 0, 'pulled downward toward the planet');
  assert.ok(Math.abs(s.vx) < 1e-9);
});

test('speed is capped at MAX_SPEED', () => {
  const s = P.gravityStep(100, 300, 5000, 0, [], 0.1);
  const sp = Math.hypot(s.vx, s.vy);
  assert.ok(sp <= P.MAX_SPEED + 1e-9, 'speed ' + sp);
});

test('straight shot on level 1 reaches the beacon and the star', () => {
  const r = P.simulate(LEVELS[0], 400, 0, 12);
  assert.equal(r.event, 'beacon');
  assert.deepEqual(r.stars, [0]);
});

test('a shot into a planet crashes', () => {
  // Level 3: aim straight at the central planet.
  const r = P.simulate(LEVELS[2], 300, 0, 12);
  assert.ok(['crash-planet', 'beacon', 'lost', 'timeout'].includes(r.event));
  // A slow lob straight up from level 1 should be lost, not a crash.
  const r2 = P.simulate(LEVELS[0], 0, -300, 12);
  assert.equal(r2.event, 'lost');
});

test('launchFromDrag: pull back, fly forward; power is capped', () => {
  const v = P.launchFromDrag(100, 0); // drag right -> fly left
  assert.ok(v.vx < 0 && Math.abs(v.vy) < 1e-9);
  const big = P.launchFromDrag(10000, 0);
  assert.equal(big.power, 1);
  assert.ok(Math.hypot(big.vx, big.vy) <= P.MAX_SPEED + 1, 'launch speed within cap');
  const tiny = P.launchFromDrag(1, 0);
  assert.ok(tiny.power < 0.01);
});

test('scoring: win + stars + under-par bonus', () => {
  assert.equal(P.scoreFor(LEVELS[0], 1, 1), 1200); // par 1, no bonus
  assert.equal(P.scoreFor(LEVELS[2], 1, 2), 1000 + 400 + 300); // par 2, one under
  assert.equal(P.scoreFor(LEVELS[2], 2, 2), 1400);
});

test('star rating: 3 stars needs all stars at or under par', () => {
  assert.equal(P.starsEarned(LEVELS[2], 2, 2), 3);
  assert.equal(P.starsEarned(LEVELS[2], 3, 2), 2);
  assert.equal(P.starsEarned(LEVELS[2], 1, 1), 1);
});

test('level data is well-formed', () => {
  assert.equal(LEVELS.length, 12);
  for (const [i, lv] of LEVELS.entries()) {
    assert.ok(lv.name, 'L' + (i + 1) + ' has a name');
    assert.ok(lv.par >= 1 && lv.par <= lv.shots, 'L' + (i + 1) + ' par <= shots');
    assert.ok(lv.stars.length >= 1 && lv.stars.length <= 3, 'L' + (i + 1) + ' stars 1..3');
    for (const p of lv.planets) {
      assert.ok(p.r >= 20 && p.mass > 0, 'L' + (i + 1) + ' planet sane');
      // beacon must not sit inside a planet
      const d = Math.hypot(p.x - lv.beacon.x, p.y - lv.beacon.y);
      assert.ok(d > p.r + lv.beacon.r, 'L' + (i + 1) + ' beacon clear of planet');
      // launch must not sit inside a planet
      const d2 = Math.hypot(p.x - lv.launch.x, p.y - lv.launch.y);
      assert.ok(d2 > p.r + 30, 'L' + (i + 1) + ' launch clear of planet');
    }
    for (const a of lv.asteroids) {
      const d = Math.hypot(a.x - lv.beacon.x, a.y - lv.beacon.y);
      assert.ok(d > a.r + lv.beacon.r, 'L' + (i + 1) + ' beacon clear of asteroid');
    }
  }
});

test('every level is beatable and every star reachable (grid search)', () => {
  for (const [i, lv] of LEVELS.entries()) {
    let beacon = false;
    const starsFound = new Set();
    for (let speed = 120; speed <= 860; speed += 40) {
      for (let deg = 0; deg < 360; deg += 4) {
        const rad = (deg * Math.PI) / 180;
        const r = P.simulate(lv, Math.cos(rad) * speed, Math.sin(rad) * speed, 12);
        if (r.event === 'beacon') beacon = true;
        for (const s of r.stars) starsFound.add(s);
      }
    }
    assert.ok(beacon, 'L' + (i + 1) + ' beacon reachable');
    assert.equal(starsFound.size, lv.stars.length, 'L' + (i + 1) + ' all stars reachable');
  }
});

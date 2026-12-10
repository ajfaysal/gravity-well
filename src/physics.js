// Gravity Well — pure physics & game logic.
// No DOM, no audio, no canvas here: this module runs identically in the
// browser and under `node --test`, so every rule below is unit-tested.
(function (root) {
  'use strict';

  var G = 1400;          // gravity constant (px^3 / s^2 per unit mass)
  var MAX_SPEED = 900;   // px/s
  var DT = 1 / 240;      // physics substep
  var WORLD_W = 960;
  var WORLD_H = 600;

  function dist2(ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay;
    return dx * dx + dy * dy;
  }

  // One gravity step for a point mass at (x,y) with velocity (vx,vy).
  // Returns { x, y, vx, vy, ax, ay }.
  function gravityStep(x, y, vx, vy, planets, dt) {
    var ax = 0, ay = 0;
    for (var i = 0; i < planets.length; i++) {
      var p = planets[i];
      var dx = p.x - x, dy = p.y - y;
      var r2 = dx * dx + dy * dy;
      if (r2 < 1) r2 = 1;
      var r = Math.sqrt(r2);
      var a = G * p.mass / r2;
      ax += a * dx / r;
      ay += a * dy / r;
    }
    vx += ax * dt;
    vy += ay * dt;
    var sp = Math.sqrt(vx * vx + vy * vy);
    if (sp > MAX_SPEED) { vx = vx / sp * MAX_SPEED; vy = vy / sp * MAX_SPEED; }
    x += vx * dt;
    y += vy * dt;
    return { x: x, y: y, vx: vx, vy: vy, ax: ax, ay: ay };
  }

  // Simulate a flight. Returns an event list: the first terminal event
  // ('beacon' | 'crash-planet' | 'crash-asteroid' | 'lost') plus every
  // star collected on the way, and the path sampled every 4th substep.
  // maxTime seconds cap keeps runaway orbits finite.
  function simulate(level, vx, vy, maxTime) {
    maxTime = maxTime || 12;
    var comet = { x: level.launch.x, y: level.launch.y, vx: vx, vy: vy };
    var stars = level.stars.map(function (s) { return { x: s.x, y: s.y, r: s.r || 16, got: false }; });
    var got = [];
    var path = [{ x: comet.x, y: comet.y }];
    var steps = Math.floor(maxTime / DT);
    var event = null;
    for (var i = 0; i < steps; i++) {
      var s = gravityStep(comet.x, comet.y, comet.vx, comet.vy, level.planets, DT);
      comet = s;
      if (i % 4 === 0) path.push({ x: comet.x, y: comet.y });

      // beacon?
      if (dist2(comet.x, comet.y, level.beacon.x, level.beacon.y) <= level.beacon.r * level.beacon.r) {
        event = 'beacon'; break;
      }
      // planets?
      for (var p = 0; p < level.planets.length; p++) {
        var pl = level.planets[p];
        if (dist2(comet.x, comet.y, pl.x, pl.y) <= pl.r * pl.r) { event = 'crash-planet'; break; }
      }
      if (event) break;
      // asteroids?
      for (var a = 0; a < (level.asteroids || []).length; a++) {
        var as = level.asteroids[a];
        if (dist2(comet.x, comet.y, as.x, as.y) <= as.r * as.r) { event = 'crash-asteroid'; break; }
      }
      if (event) break;
      // stars?
      for (var st = 0; st < stars.length; st++) {
        if (!stars[st].got && dist2(comet.x, comet.y, stars[st].x, stars[st].y) <= stars[st].r * stars[st].r) {
          stars[st].got = true; got.push(st);
        }
      }
      // lost?
      if (comet.x < -80 || comet.x > WORLD_W + 80 || comet.y < -80 || comet.y > WORLD_H + 80) {
        event = 'lost'; break;
      }
    }
    if (!event) event = 'timeout';
    return { event: event, stars: got, path: path, end: { x: comet.x, y: comet.y } };
  }

  // Slingshot: dragging the mouse back from the ship sets the launch
  // velocity. drag is {dx, dy} in px. Returns {vx, vy, power 0..1}.
  function launchFromDrag(dx, dy) {
    var POWER = 3.2;      // px/s of velocity per px of drag
    var MAX_DRAG = 260;   // px
    var len = Math.sqrt(dx * dx + dy * dy);
    var cl = Math.min(len, MAX_DRAG);
    var nx = len > 0 ? dx / len : 0;
    var ny = len > 0 ? dy / len : 0;
    return { vx: -nx * cl * POWER, vy: -ny * cl * POWER, power: cl / MAX_DRAG };
  }

  // Scoring: win is worth 1000, each star 200, and every shot under par
  // is worth 300. Shots over par cost nothing extra — the level just ends
  // when shots run out.
  function scoreFor(level, shotsUsed, starsGot) {
    var s = 1000 + 200 * starsGot;
    if (shotsUsed < level.par) s += 300 * (level.par - shotsUsed);
    return s;
  }

  function starsEarned(level, shotsUsed, starsGot) {
    // 1 star: finished. 2 stars: finished with all stars. 3 stars: all
    // stars and at or under par.
    if (starsGot >= level.stars.length && shotsUsed <= level.par) return 3;
    if (starsGot >= level.stars.length) return 2;
    return 1;
  }

  var api = {
    G: G, MAX_SPEED: MAX_SPEED, DT: DT, WORLD_W: WORLD_W, WORLD_H: WORLD_H,
    gravityStep: gravityStep, simulate: simulate,
    launchFromDrag: launchFromDrag, scoreFor: scoreFor, starsEarned: starsEarned
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GravityWellPhysics = api;
})(typeof self !== 'undefined' ? self : this);

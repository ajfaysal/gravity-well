// Gravity Well — rendering, input, sound and UI.
// All artwork is drawn in code and all sound is synthesized: the game
// ships as static files with no external assets, so it draws its first
// frame with no network at all.
(function () {
  'use strict';
  var P = window.GravityWellPhysics;
  var LEVELS = window.GravityWellLevels.LEVELS;
  var W = P.WORLD_W, H = P.WORLD_H;

  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var overlay = document.getElementById('overlay');

  // ---------- progress ----------
  var SAVE_KEY = 'gravity-well-progress-v1';
  var progress = { unlocked: 1, stars: {}, best: 0 };
  try {
    var saved = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (saved) progress = saved;
  } catch (e) { /* fresh start */ }
  function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch (e) {} }

  // ---------- sound (synthesized, WebAudio) ----------
  var audio = null, muted = false;
  function ac() {
    if (!audio) { try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
    if (audio && audio.state === 'suspended') audio.resume();
    return audio;
  }
  function tone(freq, dur, type, vol, when) {
    if (muted) return;
    var c = ac(); if (!c) return;
    var t = c.currentTime + (when || 0);
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }
  var sfx = {
    launch: function () { tone(220, 0.25, 'triangle', 0.14); tone(440, 0.2, 'sine', 0.08, 0.05); },
    star: function () { tone(880, 0.12, 'sine', 0.14); tone(1318, 0.18, 'sine', 0.12, 0.07); },
    win: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.3, 'triangle', 0.13, i * 0.1); }); },
    crash: function () { tone(90, 0.4, 'sawtooth', 0.16); tone(55, 0.5, 'square', 0.1, 0.05); },
    click: function () { tone(660, 0.06, 'sine', 0.07); }
  };

  // ---------- sprites (pre-rendered once, for speed) ----------
  function makeSprite(size, draw) {
    var c = document.createElement('canvas'); c.width = c.height = size;
    draw(c.getContext('2d'), size);
    return c;
  }
  var cometSprite = makeSprite(64, function (g, s) {
    var gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.25, '#a5f3fc'); gr.addColorStop(1, 'rgba(34,211,238,0)');
    g.fillStyle = gr; g.fillRect(0, 0, s, s);
  });
  var starSprite = makeSprite(64, function (g, s) {
    g.translate(32, 32); g.fillStyle = '#fde68a';
    g.shadowColor = '#f59e0b'; g.shadowBlur = 14;
    g.beginPath();
    for (var i = 0; i < 8; i++) {
      var r = i % 2 === 0 ? 20 : 8, a = i * Math.PI / 4 - Math.PI / 2;
      g[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath(); g.fill();
  });
  var beaconSprite = makeSprite(128, function (g, s) {
    g.strokeStyle = '#4ade80'; g.lineWidth = 5; g.shadowColor = '#22c55e'; g.shadowBlur = 16;
    g.beginPath(); g.arc(64, 64, 40, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(64, 64, 26, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#bbf7d0'; g.beginPath(); g.arc(64, 64, 10, 0, Math.PI * 2); g.fill();
  });
  function planetSprite(color, r) {
    var size = (r + 26) * 2;
    return makeSprite(size, function (g, s) {
      var c = s / 2;
      var gr = g.createRadialGradient(c - r * 0.35, c - r * 0.35, r * 0.1, c, c, r);
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.25, color); gr.addColorStop(1, '#1e1b4b');
      g.fillStyle = gr; g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.fill();
      g.strokeStyle = color; g.globalAlpha = 0.5; g.lineWidth = 2;
      g.beginPath(); g.arc(c, c, r + 8, 0, Math.PI * 2); g.stroke();
    });
  }
  var planetSprites = {};
  function planetSpriteFor(pl) {
    var key = pl.color + '|' + pl.r;
    if (!planetSprites[key]) planetSprites[key] = planetSprite(pl.color, pl.r);
    return planetSprites[key];
  }
  var asteroidSprite = makeSprite(80, function (g, s) {
    g.translate(40, 40);
    g.fillStyle = '#9ca3af'; g.strokeStyle = '#6b7280'; g.lineWidth = 2;
    g.beginPath();
    for (var i = 0; i < 9; i++) {
      var a = i / 9 * Math.PI * 2, r = 26 + ((i * 37) % 10);
      g[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#6b7280';
    g.beginPath(); g.arc(-8, -6, 5, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(10, 8, 4, 0, Math.PI * 2); g.fill();
  });
  // starfield background
  var stars = [];
  for (var i = 0; i < 150; i++) {
    stars.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.6 + 0.4, tw: Math.random() * Math.PI * 2, sp: 0.5 + Math.random() * 1.5 });
  }
  var bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, '#070818'); bgGrad.addColorStop(0.55, '#0b1030'); bgGrad.addColorStop(1, '#12082e');

  // ---------- game state ----------
  var state = 'menu'; // menu | levels | howto | playing | paused | levelEnd | gameEnd
  var levelIndex = 0;
  var level = LEVELS[0];
  var shotsLeft = 3, shotsUsed = 0;
  var starsGot = {}; // star index -> true, persists across shots in the level
  var totalScore = 0;
  var aiming = false, drag = null; // drag: {x0,y0,x1,y1}
  var flight = null; // {x,y,vx,vy,trail:[],time}
  var particles = [];
  var shake = 0, time = 0;
  var endTimer = 0, endResult = null;

  function startLevel(idx) {
    levelIndex = idx; level = LEVELS[idx];
    shotsLeft = level.shots; shotsUsed = 0; starsGot = {};
    flight = null; drag = null; particles = []; endTimer = 0; endResult = null;
    state = 'playing';
    overlay.innerHTML = '';
    updateHUD();
  }
  function updateHUD() {
    document.getElementById('hud-level').textContent = 'Level ' + (levelIndex + 1) + ' · ' + level.name;
    document.getElementById('hud-hint').textContent = state === 'playing' ? level.hint : '';
    var got = Object.keys(starsGot).length;
    document.getElementById('hud-stars').textContent = '★ ' + got + '/' + level.stars.length;
    document.getElementById('hud-shots').textContent = 'Shots ' + shotsLeft + '/' + level.shots;
    document.getElementById('hud-score').textContent = totalScore.toLocaleString();
  }
  function burst(x, y, color, n, speed) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, s = (0.3 + Math.random() * 0.7) * speed;
      particles.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.6 + Math.random() * 0.5, max: 1, color: color, r: 2 + Math.random() * 3 });
    }
    if (particles.length > 220) particles.splice(0, particles.length - 220);
  }

  // ---------- overlays ----------
  function show(html) { overlay.innerHTML = html; }
  function menuHTML() {
    return '<div class="panel"><h1>GRAVITY WELL</h1>' +
      '<p>A slingshot puzzle in deep space. Drag back from your comet, release, and let gravity do the work. Collect the stars, hit the beacon — and do it in as few shots as you can.</p>' +
      '<p class="sub">12 levels · mouse to aim · R restart · P pause · M mute · progress is saved</p>' +
      '<button class="btn" data-act="play">▶ Play</button>' +
      '<button class="btn ghost" data-act="levels">Levels</button>' +
      '<button class="btn ghost" data-act="howto">How to play</button>' +
      '<p class="sub">Best score: ' + progress.best.toLocaleString() + '</p></div>';
  }
  function levelsHTML() {
    var h = '<div class="panel"><h2>Choose a level</h2><div class="level-grid">';
    for (var i = 0; i < LEVELS.length; i++) {
      var locked = i + 1 > progress.unlocked;
      var st = progress.stars[i] ? '★'.repeat(progress.stars[i]) : '';
      h += '<button data-act="level" data-i="' + i + '" class="' + (locked ? 'locked' : '') + '">' + (i + 1) + '<span class="st">' + st + '</span></button>';
    }
    return h + '</div><button class="btn ghost" data-act="menu">← Back</button></div>';
  }
  function howtoHTML() {
    return '<div class="panel"><h2>How to play</h2>' +
      '<p><b>Drag</b> anywhere and pull back like a slingshot — the dotted line shows where your comet will fly. <b>Release</b> to launch.</p>' +
      '<p>Planets pull your comet with gravity. Use them to curve around obstacles, or they will drag you in and end the shot.</p>' +
      '<p>★ Stars are optional but worth points — they stay collected even if a shot fails. Reach the green beacon to finish the level.</p>' +
      '<p>Finish at or under <b>par</b> with all stars for 3 stars. Shots run out and the level restarts.</p>' +
      '<p class="sub"><span class="kbd">R</span> restart &nbsp; <span class="kbd">P</span> pause &nbsp; <span class="kbd">M</span> mute &nbsp; <span class="kbd">Esc</span> menu</p>' +
      '<button class="btn" data-act="play">Got it — play</button></div>';
  }
  function showMenu() { state = 'menu'; show(menuHTML()); updateHUD(); }
  function showLevels() { state = 'levels'; show(levelsHTML()); }
  function showHowto() { state = 'howto'; show(howtoHTML()); }

  overlay.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    sfx.click();
    var act = b.getAttribute('data-act');
    if (act === 'play') startLevel(Math.min(progress.unlocked - 1, LEVELS.length - 1));
    else if (act === 'levels') showLevels();
    else if (act === 'howto') showHowto();
    else if (act === 'menu') showMenu();
    else if (act === 'level') {
      var i = parseInt(b.getAttribute('data-i'), 10);
      if (i + 1 <= progress.unlocked) startLevel(i);
    }
    else if (act === 'retry') startLevel(levelIndex);
    else if (act === 'next') startLevel(Math.min(levelIndex + 1, LEVELS.length - 1));
  });

  // ---------- input ----------
  function toWorld(e) {
    var r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
  }
  canvas.addEventListener('pointerdown', function (e) {
    if (state !== 'playing' || flight) return;
    ac();
    var p = toWorld(e);
    aiming = true; drag = { x0: p.x, y0: p.y, x1: p.x, y1: p.y };
  });
  // Move/up listen on window: a slingshot drag often leaves the canvas
  // (the ship sits near the left edge), and the drag must keep tracking.
  window.addEventListener('pointermove', function (e) {
    if (!aiming) return;
    var p = toWorld(e);
    drag.x1 = p.x; drag.y1 = p.y;
  });
  window.addEventListener('pointerup', function (e) {
    if (!aiming) return;
    aiming = false;
    var dx = drag.x1 - drag.x0, dy = drag.y1 - drag.y0;
    var len = Math.sqrt(dx * dx + dy * dy);
    drag = null;
    if (len < 12) return; // accidental click, not a launch
    var v = P.launchFromDrag(dx, dy);
    flight = { x: level.launch.x, y: level.launch.y, vx: v.vx, vy: v.vy, trail: [], time: 0 };
    shotsUsed++; shotsLeft--;
    sfx.launch();
    updateHUD();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'm' || e.key === 'M') { muted = !muted; document.getElementById('btn-sound').textContent = muted ? '✕' : '♪'; }
    if (state === 'playing' && (e.key === 'r' || e.key === 'R')) startLevel(levelIndex);
    if (state === 'playing' && (e.key === 'p' || e.key === 'P')) { state = 'paused'; show('<div class="panel"><h2>Paused</h2><p>Take a breath. Gravity will wait.</p><button class="btn" data-act="resume">Resume</button></div>'); }
    if (state === 'paused' && (e.key === 'p' || e.key === 'P')) { state = 'playing'; overlay.innerHTML = ''; }
    if (e.key === 'Escape' && (state === 'playing' || state === 'paused')) showMenu();
  });
  document.getElementById('btn-restart').addEventListener('click', function () { if (state === 'playing') startLevel(levelIndex); });
  document.getElementById('btn-pause').addEventListener('click', function () {
    if (state === 'playing') { state = 'paused'; show('<div class="panel"><h2>Paused</h2><button class="btn" data-act="resume">Resume</button></div>'); }
  });
  document.getElementById('btn-menu').addEventListener('click', showMenu);
  document.getElementById('btn-sound').addEventListener('click', function () { muted = !muted; this.textContent = muted ? '✕' : '♪'; });
  overlay.addEventListener('click', function (e) {
    if (e.target.closest('[data-act="resume"]')) { state = 'playing'; overlay.innerHTML = ''; }
  });

  // ---------- flight update ----------
  function stepFlight(dt) {
    var f = flight;
    var sub = Math.max(1, Math.round(dt / P.DT));
    var h = dt / sub;
    for (var i = 0; i < sub; i++) {
      var s = P.gravityStep(f.x, f.y, f.vx, f.vy, level.planets, h);
      f.x = s.x; f.y = s.y; f.vx = s.vx; f.vy = s.vy;
      f.time += h;
      if (i % 6 === 0) { f.trail.push({ x: f.x, y: f.y }); if (f.trail.length > 240) f.trail.shift(); }
      // beacon
      var dx = f.x - level.beacon.x, dy = f.y - level.beacon.y;
      if (dx * dx + dy * dy <= level.beacon.r * level.beacon.r) return endFlight('beacon');
      // planets
      for (var p = 0; p < level.planets.length; p++) {
        var pl = level.planets[p];
        var ddx = f.x - pl.x, ddy = f.y - pl.y;
        if (ddx * ddx + ddy * ddy <= pl.r * pl.r) return endFlight('crash-planet');
      }
      // asteroids
      for (var a = 0; a < level.asteroids.length; a++) {
        var as = level.asteroids[a];
        var adx = f.x - as.x, ady = f.y - as.y;
        if (adx * adx + ady * ady <= as.r * as.r) return endFlight('crash-asteroid');
      }
      // stars
      for (var st = 0; st < level.stars.length; st++) {
        if (starsGot[st]) continue;
        var sd = level.stars[st];
        var sdx = f.x - sd.x, sdy = f.y - sd.y;
        if (sdx * sdx + sdy * sdy <= 18 * 18) {
          starsGot[st] = true; sfx.star(); burst(sd.x, sd.y, '#fde68a', 22, 160); updateHUD();
        }
      }
      if (f.x < -80 || f.x > W + 80 || f.y < -80 || f.y > H + 80) return endFlight('lost');
      if (f.time > 14) return endFlight('timeout');
    }
  }
  function endFlight(event) {
    var f = flight; flight = null;
    if (event === 'beacon') {
      var got = Object.keys(starsGot).length;
      var earned = P.starsEarned(level, shotsUsed, got);
      var pts = P.scoreFor(level, shotsUsed, got);
      totalScore += pts;
      progress.stars[levelIndex] = Math.max(progress.stars[levelIndex] || 0, earned);
      progress.unlocked = Math.max(progress.unlocked, Math.min(levelIndex + 2, LEVELS.length));
      progress.best = Math.max(progress.best, totalScore);
      save();
      sfx.win(); burst(f.x, f.y, '#4ade80', 50, 260); burst(level.beacon.x, level.beacon.y, '#a5f3fc', 30, 200);
      endResult = { type: 'win', earned: earned, pts: pts, got: got };
      endTimer = 1.0;
    } else {
      sfx.crash(); shake = 10;
      burst(f.x, f.y, '#f87171', 40, 220);
      if (shotsLeft <= 0) {
        endResult = { type: 'fail', event: event };
        endTimer = 1.0;
      }
    }
    updateHUD();
  }
  function showEnd(result) {
    if (result.type === 'win') {
      var last = levelIndex === LEVELS.length - 1;
      var starRow = '★'.repeat(result.earned) + '☆'.repeat(3 - result.earned);
      show('<div class="panel"><h2>Level complete!</h2><div class="stars-big">' + starRow + '</div>' +
        '<p>' + level.name + ' cleared in ' + shotsUsed + ' shot' + (shotsUsed > 1 ? 's' : '') + ' (par ' + level.par + ') · ' + result.got + '/' + level.stars.length + ' stars</p>' +
        '<p>+ ' + result.pts.toLocaleString() + ' points · total ' + totalScore.toLocaleString() + '</p>' +
        (last
          ? '<p><b>You finished Gravity Well!</b> Every level cleared. Thank you for playing.</p><button class="btn" data-act="menu">Menu</button>'
          : '<button class="btn" data-act="next">Next level →</button><button class="btn ghost" data-act="retry">Replay</button><button class="btn ghost" data-act="menu">Menu</button>') +
        '</div>');
      state = 'levelEnd';
    } else {
      show('<div class="panel"><h2>Out of shots</h2><p>The comet is lost to the void (' + result.event.replace('-', ' ') + '). ' + level.name + ' gives you ' + level.shots + ' shots — try a gentler pull, or a wider arc.</p>' +
        '<button class="btn" data-act="retry">Try again</button><button class="btn ghost" data-act="menu">Menu</button></div>');
      state = 'levelEnd';
    }
  }

  // ---------- rendering ----------
  function drawBackground(t) {
    ctx.fillStyle = bgGrad; ctx.fillRect(0, 0, W, H);
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * s.sp + s.tw);
      ctx.fillStyle = '#cdd6ff';
      ctx.fillRect(s.x, s.y, s.r, s.r);
    }
    ctx.globalAlpha = 1;
  }
  function drawLevel(t) {
    // planets
    for (var i = 0; i < level.planets.length; i++) {
      var pl = level.planets[i];
      var spr = planetSpriteFor(pl);
      ctx.drawImage(spr, pl.x - spr.width / 2, pl.y - spr.height / 2);
    }
    // asteroids (slow spin)
    for (var a = 0; a < level.asteroids.length; a++) {
      var as = level.asteroids[a];
      ctx.save(); ctx.translate(as.x, as.y); ctx.rotate(t * 0.3 + a);
      ctx.drawImage(asteroidSprite, -40, -40); ctx.restore();
    }
    // stars (bob + spin)
    for (var st = 0; st < level.stars.length; st++) {
      if (starsGot[st]) continue;
      var sd = level.stars[st];
      var bob = Math.sin(t * 2 + st * 1.7) * 4;
      ctx.save(); ctx.translate(sd.x, sd.y + bob); ctx.rotate(Math.sin(t + st) * 0.25);
      ctx.drawImage(starSprite, -20, -20, 40, 40); ctx.restore();
    }
    // beacon (pulse)
    var pulse = 1 + 0.08 * Math.sin(t * 3);
    var bs = 96 * pulse;
    ctx.drawImage(beaconSprite, level.beacon.x - bs / 2, level.beacon.y - bs / 2, bs, bs);
    // launch pad
    ctx.strokeStyle = 'rgba(165,243,252,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(level.launch.x, level.launch.y, 22, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(165,243,252,0.25)';
    ctx.beginPath(); ctx.arc(level.launch.x, level.launch.y, 22, 0, Math.PI * 2); ctx.fill();
  }
  function drawAim() {
    if (!drag) return;
    var dx = drag.x1 - drag.x0, dy = drag.y1 - drag.y0;
    var v = P.launchFromDrag(dx, dy);
    if (v.power < 0.04) return;
    // slingshot band
    ctx.strokeStyle = 'rgba(165,243,252,0.8)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(level.launch.x, level.launch.y); ctx.lineTo(drag.x1, drag.y1); ctx.stroke();
    // predicted path
    var sim = P.simulate(level, v.vx, v.vy, 2.5);
    ctx.fillStyle = v.power > 0.85 ? '#f87171' : '#a5f3fc';
    for (var i = 0; i < sim.path.length; i += 2) {
      ctx.globalAlpha = Math.max(0.15, 0.9 - i / sim.path.length);
      ctx.beginPath(); ctx.arc(sim.path[i].x, sim.path[i].y, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    var last = sim.path[sim.path.length - 1];
    var label = sim.event === 'beacon' ? '✓ hits the beacon' : sim.event === 'timeout' ? 'drifts on…' : '✕ ' + sim.event.replace('-', ' ');
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillStyle = sim.event === 'beacon' ? '#4ade80' : sim.event === 'timeout' ? '#a5f3fc' : '#f87171';
    if (last.x > W - 220) { ctx.textAlign = 'right'; ctx.fillText(label, last.x - 12, labelY(last.y)); ctx.textAlign = 'left'; }
    else ctx.fillText(label, Math.min(last.x + 12, W - 190), labelY(last.y));
    function labelY(y) { return Math.min(Math.max(y < 44 ? y + 30 : y - 10, 44), H - 10); }
    // power meter
    ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(level.launch.x - 50, level.launch.y + 34, 100, 6);
    ctx.fillStyle = v.power > 0.85 ? '#f87171' : '#4ade80';
    ctx.fillRect(level.launch.x - 50, level.launch.y + 34, 100 * v.power, 6);
  }
  function drawFlight() {
    if (!flight) return;
    var f = flight;
    if (f.trail.length > 1) {
      ctx.strokeStyle = 'rgba(165,243,252,0.55)'; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(f.trail[0].x, f.trail[0].y);
      for (var i = 1; i < f.trail.length; i++) ctx.lineTo(f.trail[i].x, f.trail[i].y);
      ctx.stroke();
    }
    ctx.drawImage(cometSprite, f.x - 22, f.y - 22, 44, 44);
  }
  function drawParticles(dt) {
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.life -= dt; if (p.life <= 0) { particles.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.98; p.vy *= 0.98;
      ctx.globalAlpha = p.life / p.max;
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function drawShip() {
    if (flight || state !== 'playing') return;
    var bob = Math.sin(time * 2) * 3;
    ctx.drawImage(cometSprite, level.launch.x - 18, level.launch.y + bob - 18, 36, 36);
  }

  var last = performance.now();
  function frame(now) {
    var dt = Math.min((now - last) / 1000, 0.05);
    last = now; time += dt;
    if (state === 'playing') {
      if (flight) stepFlight(dt);
      if (endTimer > 0) { endTimer -= dt; if (endTimer <= 0 && endResult) { var r = endResult; endResult = null; showEnd(r); } }
    }
    ctx.save();
    if (shake > 0.5) { ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); shake *= 0.88; }
    drawBackground(time);
    if (state !== 'menu' && state !== 'levels' && state !== 'howto') {
      drawLevel(time);
      drawAim();
      drawFlight();
      drawShip();
    }
    drawParticles(dt);
    ctx.restore();
    requestAnimationFrame(frame);
  }

  // Debug handle for automated playtesting (harmless in play).
  window.__gw = {
    get state() { return state; },
    get level() { return levelIndex; },
    get flight() { return flight; },
    get shotsLeft() { return shotsLeft; },
    get starsGot() { return Object.keys(starsGot).length; },
    get score() { return totalScore; }
  };

  // ---------- boot ----------
  updateHUD();
  showMenu();
  requestAnimationFrame(frame);
})();

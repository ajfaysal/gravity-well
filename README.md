# Gravity Well — a slingshot puzzle

A puzzle & casual game by MD Faysal Howlader ([ajfaysal](https://github.com/ajfaysal)).

Drag back from your comet like a slingshot, release, and let gravity do the
work. Curve around planets, collect the stars, and hit the beacon — in as few
shots as you can. 12 hand-designed levels, par ratings, 3-star ratings,
synthesized sound, and progress saved in your browser.

## Play

Open `index.html` in a desktop browser — nothing to install, no account,
no sign-in. Or serve the folder:

```bash
python3 -m http.server 8321   # then open http://localhost:8321
```

- **Mouse:** drag back from the comet and release to launch. The dotted
  line previews your flight and tells you honestly what will happen
  ("✓ hits the beacon", "✕ crash-planet", "drifts on…").
- **R** restart level · **P** pause · **M** mute · **Esc** menu.
- Stars stay collected even if a shot fails. Finish at or under par with
  all stars for 3 stars. Shots run out and the level restarts.

## Why this game

- **Original idea:** a slingshot puzzle where gravity is the tool, not just
  the trap. Every level was verified beatable by brute-force search over
  launch velocities (see `scripts/solve.js`), and every star reachable
  (`scripts/solve-stars.js`).
- **Depth:** 12 levels introduce one idea at a time — gentle pull,
  slingshot curves, gates, asteroid fields, twin suns, a black hole, and a
  final orbit. Scoring rewards stars and under-par finishes, so there is a
  reason to replay every level.
- **Performance:** pure Canvas 2D, zero dependencies, all art drawn in code
  and all sound synthesized with WebAudio. Pre-rendered sprites, capped
  trail/particles, no per-frame allocations in the hot loop. First frame
  draws with no network at all.

## Files

```
index.html          entry point (static, index.html at the root of the build)
style.css           HUD + overlay styling
src/physics.js      pure physics & scoring (shared by the game and the tests)
src/levels.js       12 level definitions
src/game.js         rendering, input, sound, UI
tests/physics.test.js   10 unit tests (node --test)
scripts/solve.js        brute-force level solvability check
scripts/solve-stars.js  per-star reachability check
public/screenshots/    real gameplay captures (1920×1080)
```

## Tests

```bash
npm test            # 10/10 pass
npm run solve       # 12/12 levels beatable, 21/21 stars reachable
```

Full results: [docs/TEST_RESULTS.md](docs/TEST_RESULTS.md)

## Notes

- Static files only, `index.html` at the root. No server needed; the game
  draws its first frame offline.
- Desktop mouse + keyboard, resizes with the window. No mobile gameplay.
- No account, sign-in, email, payments, crypto, ads or tracking.
- Everything in the build is owned by the author: code, art and audio are
  all generated in code. No third-party assets, no API keys in the build.
- Build size: a few hundred KB total.

## Credits

Design, code, art and sound: MD Faysal Howlader. Built with plain
JavaScript and Canvas 2D — no engine, no libraries.

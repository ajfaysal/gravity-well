# Gravity Well — test results

**Date:** 2026-12-10. **Method:** unit tests in Node, brute-force solvability
search, and real browser playtests in headless Chromium (Playwright +
system Chromium 1148) against the game served on localhost:8321.

## Unit tests — 10/10 pass

`npm test` (`node --test tests/physics.test.js`):

| Test | Result |
|------|--------|
| gravity bends a comet toward a planet | pass |
| gravity is symmetric off-axis | pass |
| speed is capped at MAX_SPEED | pass |
| straight shot on level 1 reaches the beacon and the star | pass |
| a shot into a planet crashes / a lob is lost | pass |
| launchFromDrag: pull back, fly forward; power capped | pass |
| scoring: win + stars + under-par bonus | pass |
| star rating: 3 stars needs all stars at or under par | pass |
| level data is well-formed (12 levels, par ≤ shots, beacon/launch clear of planets) | pass |
| every level beatable and every star reachable (grid search) | pass |

## Solvability search — 12/12 levels, 21/21 stars

`npm run solve`:

- `scripts/solve.js`: every level has a launch velocity that reaches the
  beacon (grid: speed 120–860 px/s, angle 0–359°).
- `scripts/solve-stars.js`: every one of the 21 stars is reachable by some
  launch (stars persist across shots within a level, so a player can collect
  them on separate shots and finish with a beacon shot).

## Browser playtests (headless Chromium, 1920×1080)

- Menu renders, no console errors (one favicon 404 found and fixed with an
  inline SVG favicon; re-run clean).
- How-to panel, level-select grid (with seeded progress) render correctly.
- Level 1, scripted slingshot drag: aim preview shows "✓ hits the beacon",
  release flies the comet through the star to the beacon; **Level complete,
  3 stars, +1,200 points** (1000 win + 200 star, par 1, 1 shot).
- Level 3 (Slingshot), scripted drag: preview curves past the planet,
  flight collects 1 star, comet flies on (shot ended "lost" — the scripted
  aim was deliberately imperfect; the level itself is verified beatable by
  the solver).
- Pause, restart, mute and menu buttons present; keyboard shortcuts R/P/M/Esc
  wired (verified in code; R/P exercised in playtest runs without errors).

## Bugs found and fixed during testing

1. **Drag froze at the canvas edge** — `pointermove`/`pointerup` listened on
   the canvas, so a slingshot pull past the left edge stopped tracking (the
   ship sits at x=90). Fixed: move/up now listen on `window`.
2. **Level-complete panel never appeared** — `showEnd()` read `endResult`
   after it was nulled. Fixed: the result is passed as an argument.
3. **Aim label overlapped the beacon/HUD** when the predicted path ended
   near the right edge or off-screen top. Fixed: right-aligned label and a
   clamped label Y below the HUD bar.
4. **Favicon 404** in the console. Fixed with an inline SVG data-URI favicon.

## Performance note

Headless Chromium on this VM uses SwiftShader (software rendering), so its
frame rate is not representative of a real laptop. The game is built for
speed anyway: pre-rendered sprites (planets, comet, stars, beacon), a capped
trail (240 points) and capped particles (220), no per-frame allocations in
the render loop, and zero network requests after load. The page makes no
external requests at all — verified by grepping the shipped files for
`http://`/`https://` (only the SVG namespace string in the inline favicon).
It draws its first frame offline.

## Screenshots (all real, viewed)

- `01-menu.png` — title menu
- `02-how-to.png` — how-to panel
- `03-aiming.png` — level 1 aim preview, "✓ hits the beacon"
- `04-flight.png` — comet in flight
- `05-result.png` — level complete, 3 stars, +1,200
- `06-level-select.png` — level grid
- `07-slingshot-aim.png` — level 3 aim curving past the planet
- `08-slingshot-flight.png` — level 3 flight, star-collect particles

## Demo video

`demo-video.mp4` — 49.11 s, 1920×1080, H.264 + AAC, 4.3 MB. Helio male
voice, 6 narration segments (47.36 s total) joined with 0.35 s silences
via the concat demuxer; captions burned in. Frame-checked at 12/28/45 s
(narration matches visuals); audio has zero silences ≥1 s (silencedetect,
−50 dB). Assembled from the real screenshots above (stated in
DEMO_SCRIPT.md), not a continuous recording.

# Gravity Well — OpenGame Game Jam #1 submission package

**Status: NOT submitted.** Game built, tested and filmed; upload + entry
still need the owner's browser/account (OpenGame upload is a human step —
see below).

## Jam (re-verified on the official page, 2026-12-10)

- **Jam:** OpenGame Game Jam #1 — https://opengame.io/jam
- **Deadline:** 18 Dec 2026, 11:59 PM PT (19 Dec, 07:59 UTC). Winners
  announced 30 Dec 2026.
- **Prizes:** $100,000 cash, 33 winners — Overall 1st $25,000 / 2nd $17,500 /
  3rd $7,500; top 3 in each of 10 genres $2,500 / $1,500 / $1,000. One cash
  award per entry. Payouts are net of any tax OpenGame must withhold, up to
  30% for winners outside the US.
- **Genre entered:** Puzzle & casual (15% of entries so far — the largest
  genre share; also cross-submittable to Chroma Awards "Puzzle & strategy").
- **Rules:** solo, 18+, worldwide except sanctioned countries. Browser game,
  static files, `index.html` at the root, no install/sign-in, desktop
  mouse + keyboard, resizes with the window. Created during the jam
  (10 Dec 2026). No payments, crypto, ads or tracking. Judged on creativity,
  depth, fun, performance and visual fidelity (equal weight).

## The game

**Gravity Well** — a slingshot puzzle. Drag back from your comet, release,
and let gravity curve it around planets to the beacon. 12 levels, par
ratings, 3-star ratings, stars that persist across shots, synthesized
sound, progress saved locally. Pure Canvas 2D, zero dependencies, all art
drawn in code and all sound synthesized — the build is a few hundred KB and
draws its first frame with no network at all.

## Submission fields (suggested)

- **Title:** Gravity Well
- **Genre:** Puzzle & casual
- **Tagline:** A slingshot puzzle in deep space — drag back, release, and let
  gravity do the work.
- **Description:** Launch a comet around planets, collect the stars, and hit
  the beacon in as few shots as you can. Twelve hand-designed levels
  introduce one idea at a time: a gentle pull, a slingshot curve, a gate
  between two worlds, an asteroid field, twin suns, a black hole, and a
  final orbit. A dotted preview shows your flight before you commit — and
  tells you honestly what will happen. No install, no sign-in, no ads.
  Just you, a comet, and gravity.
- **Build:** `dist/gravity-well.zip` — static files, `index.html` at the
  root (see "Build the upload ZIP" below).
- **Repo:** https://github.com/ajfaysal/gravity-well (to be created — see
  human steps)
- **Demo video:** `demo-video.mp4` (under 3 min, Helio male voice, captions;
  a narrated walkthrough of real gameplay frames — the DEMO_SCRIPT says so
  plainly).

## Build the upload ZIP

```bash
cd ~/workspace/hackathons/opengame
bash scripts/package.sh   # writes dist/gravity-well.zip
```

The ZIP contains only the game (`index.html`, `style.css`, `src/`,
`README.md`) — no tests, no screenshots, no video, no node_modules.
Verified: `index.html` at the root, total size well under the 4 GB packed /
5 GB unpacked / 25,000-file limits.

## Human steps remaining (owner, in order)

1. **Create the public GitHub repo** `ajfaysal/gravity-well` on github.com
   (the GitHub App cannot create repos — 403, as with every other project),
   then push the local commit.
2. **Upload on OpenGame** from the owner's browser/account: the jam page
   says the agent does the upload with a prompt the owner copies, and the
   owner approves sign-in and deploy. The automated review playtests the
   entry before it is public — only published entries are judged, so a
   private preview does not count.
3. **Enter the jam** on the deploy's page, genre Puzzle & casual.
4. Optional cross-submit: Chroma Awards by 7 Jan 2027
   (submit.chromaawards.com, list OpenGame in Community Awards).
5. KYC/payment details only if it wins (winners 30 Dec).

## Honest caveats

- No win is guaranteed. This is a first game from a solo builder whose
  strength is web/AI tooling, not games; the realistic target is a genre
  top-3 ($1,000–$2,500), not the $25,000 overall.
- The demo video is a narrated slideshow of real gameplay frames, not a
  continuous recording — stated in DEMO_SCRIPT.md and in the video itself.
- The game was built entirely during the jam (10 Dec 2026). Reusable
  general-purpose code (none — this is plain Canvas 2D) aside, no
  pre-existing game code, levels or assets were used.

# Gravity Well — OpenGame Game Jam #1 submission package

**Status: READY TO SUBMIT — except the two owner-only steps below.**
Game built, tested, filmed and packaged; repo live; upload + jam entry
still need the owner's browser/account (OpenGame upload is a human step —
see below). **Demo videos go to X only, never YouTube.**

## Jam (re-verified on the official page, 2026-12-10 15:17 UTC)

- **Jam:** OpenGame Game Jam #1 — https://opengame.io/jam
- **Deadline:** 18 Dec 2026, 11:59 PM PT (19 Dec, 07:59 UTC). Winners
  announced 30 Dec 2026. Publish early — the latest published version at
  the deadline is the one judged; nothing after the close.
- **Prizes:** $100,000 cash, 33 winners — Overall 1st $25,000 / 2nd $17,500 /
  3rd $7,500; top 3 in each of 10 genres $2,500 / $1,500 / $1,000. One cash
  award per entry (a game in the overall top 3 does not also take a genre
  prize). Sponsor tracks pay separately in sponsor credit. Payouts are net
  of any tax OpenGame must withhold, up to 30% for winners outside the US.
- **Genre entered:** Puzzle & casual (15% of entries so far — the largest
  genre share; also cross-submittable to Chroma Awards "Puzzle & strategy",
  $3,500, and "Music & rhythm", $3,500).
- **Rules (9, verified on the page):** solo, 18+, worldwide except where
  sanctions apply — Bangladesh not named as excluded. Individual creators
  only, up to 2 entries per person, no second account. Browser game, static
  files, `index.html` at the root of the build, no install/sign-in/email
  wall, desktop mouse + keyboard, resizes with the window, no mobile
  gameplay. No payments, crypto, ads or ad tracking; first frame must draw
  without a server. Created during the jam (10 Dec 2026). Judged on
  creativity, depth, fun, performance and visual fidelity (equal weight).
  Plays/likes do not count.
- **Upload limits:** ZIP 4.0 GB packed / 5.0 GB unpacked / 25,000 files,
  `index.html` at the root. Automated review playtests the entry before it
  is public — only published entries are judged, so a private preview does
  not count.

## The game

**Gravity Well** — a slingshot puzzle. Drag back from your comet, release,
and let gravity curve it around planets to the beacon. 12 levels, par
ratings, 3-star ratings, stars that persist across shots, synthesized
sound, progress saved locally. Pure Canvas 2D, zero dependencies, all art
drawn in code and all sound synthesized — the build is a few hundred KB and
draws its first frame with no network at all.

## Submission fields (copy-paste ready)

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
- **Build:** `dist/gravity-well.zip` — 16 KB, 7 entries, `index.html` at the
  root (verified 2026-12-10 after a packaging fix — see below).
- **Repo:** https://github.com/ajfaysal/gravity-well (live, public)
- **Demo video:** X post link — to be added after the owner uploads
  `demo-video.mp4` to X from @0xFaysalAI (49.11 s, 1920×1080, Helio male
  voice, captions; a narrated walkthrough of real gameplay frames — the
  DEMO_SCRIPT says so plainly). X only, never YouTube.
- **Team:** Solo — DevFaysal (GitHub: ajfaysal, X: @0xFaysalAI), Bangladesh,
  18+

## Build the upload ZIP

```bash
cd ~/workspace/hackathons/opengame
bash scripts/package.sh   # writes dist/gravity-well.zip
```

The ZIP contains only the game (`index.html`, `style.css`, `src/`,
`README.md`) — no tests, no screenshots, no video, no node_modules.
Verified 2026-12-10: `index.html` at the root, 16 KB, 7 entries, well
under the 4 GB packed / 5 GB unpacked / 25,000-file limits. Tests:
`npm test` 10/10 pass; 12/12 levels beatable, 21/21 stars reachable.

**Packaging fix (2026-12-10):** the first ZIP nested everything inside a
`gravity-well/` folder (`gravity-well/index.html`), which breaks OpenGame
rule 06. `scripts/package.sh` now zips the build contents directly, so
`index.html` is at the ZIP root, and the ZIP was rebuilt and re-verified.

## Human steps remaining (owner, in order)

1. **Upload the demo video to X** from @0xFaysalAI and paste the post link
   into this file's Demo video field. (WoopSocial free credits are
   exhausted, so this is a manual X upload.)
2. **Upload on OpenGame** from the owner's browser/account: on
   https://opengame.io/jam press "Get your prompt", paste it into the
   agent, approve sign-in and deploy when asked. The automated review
   playtests the entry; check the private preview, then **enter the jam**
   on the deploy's page, genre Puzzle & casual. Only published entries
   are judged.
3. Optional cross-submit: Chroma Awards by 7 Jan 2027
   (submit.chromaawards.com, list OpenGame in Community Awards).
4. KYC/payment details only if it wins (winners 30 Dec).

## Honest caveats

- No win is guaranteed. This is a first game from a solo builder whose
  strength is web/AI tooling, not games; the realistic target is a genre
  top-3 ($1,000–$2,500), not the $25,000 overall.
- The demo video is a narrated slideshow of real gameplay frames, not a
  continuous recording — stated in DEMO_SCRIPT.md and in the video itself.
- The game was built entirely during the jam (10 Dec 2026). Reusable
  general-purpose code (none — this is plain Canvas 2D) aside, no
  pre-existing game code, levels or assets were used.

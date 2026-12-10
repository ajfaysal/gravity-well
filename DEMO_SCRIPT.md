# Gravity Well — demo video script (≤ 3 min)

**Format:** narrated walkthrough built from the real gameplay screenshots in
`public/screenshots/`, 1920×1080, natural male voice (Helio). The video is a
slideshow of real captures, not a continuous screen recording — the
narration says only what the game does, and every shot is a real frame of
the game running in a browser.

## Shots

| # | Visual | Narration (approx.) |
|---|--------|---------------------|
| 1 | Title card | "Gravity Well. A slingshot puzzle in deep space. Drag back, release, and let gravity do the work." (~12 s) |
| 2 | `01-menu.png` | "Twelve hand-designed levels. One comet, a handful of shots, and a beacon to reach." (~14 s) |
| 3 | `03-aiming.png` | "You aim with a slingshot. The dotted line previews your flight — and it tells you honestly what will happen. Hits the beacon, or drifts on." (~20 s) |
| 4 | `07-slingshot-aim.png` | "Planets pull your comet. Gravity is the tool here, not just the trap — curve around a world to reach the far side." (~20 s) |
| 5 | `08-slingshot-flight.png` | "Stars are worth points, and they stay collected even if a shot fails. Finish at or under par with every star for three stars." (~18 s) |
| 6 | `05-result.png` | "That is Gravity Well — a tiny, complete puzzle game. No install, no sign-in. Just you, a comet, and gravity." (~16 s) |

Total narration ≈ 47 s. Video target: under 2 minutes. Final video:
`demo-video.mp4` — **49.11 s, 1920×1080, H.264 + AAC, 4.3 MB**, narration
joined with 0.35 s silences, zero silences ≥1 s in the audio
(silencedetect at −50 dB), captions verified by frame extraction at 12/28/45 s.

## Build

`video/build_video.sh` assembles the video from the screenshots and the
narration segments (`video/narr-*.mp3`, Helio male voice) with ffmpeg:
slow zoom on each still, captions burned in, narration joined with 0.35 s
silence between segments (concat demuxer with a real silence file — never a
shared `anullsrc` label, which silently inflates the join).

## Checklist

- [x] Narration rendered with a natural male voice (Helio), `narration.mp3`
- [x] Screenshots are real frames of the game (1920×1080, viewed)
- [x] Video under 3 minutes, 1920×1080, H.264 + AAC
- [x] No claim the video is a continuous recording

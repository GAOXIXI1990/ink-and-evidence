# 墨痕修复所 · Ink & Evidence — spot the forged brushstrokes

A complete offline spot-the-difference game for a desktop browser. You are
the restorer in a Song-style painting workshop: an original handscroll and
its suspect copy hang side by side, and forged brushstrokes hide in one of
them — a stroke lifted clean away, a pigment swapped, a seal shifted, a
lantern resized, a crane mirrored.

## Play

Serve `game/` with any static server (or `node serve.ts`) and open it.

- **Mouse** — the brass magnifying lens follows your cursor at 2.1×;
  **click either scroll** to mark a forgery
- **Arrow keys + Enter** — move the lens precisely and mark; **Tab**
  switches panels, **Shift** creeps
- **H** — buy a hint for 150 points: the senior restorer rings a wide
  region on both scrolls, never the exact stroke
- **P** pause · **R** restart · **1–6** choose an unlocked scroll

A wrong mark lands as an ink blot: −5 seconds, combo lost. Consecutive
finds build a combo worth +40 each, and the timer bar reddens as the ink
dries. Six seeded scrolls raise the hunt from 5 forgeries to 10, each one
subtler than the last; finishing a scroll earns a restorer grade from
Junior to Master and unlocks the next. Every landscape is generated from
its seed — peaks, pagoda, pines, plum branch, sail boats, a fisher, a
collector's seal and an inscription column — so a retry is the same
painting with the same forgeries.

## Structure

- `game/src/rng.js` — seeded randomness; every scroll reproducible
- `game/src/scene.js` — landscape generation + the five forgery kinds
  (missing / recolor / shift / scale / flip), difficulty by scroll
- `game/src/state.js` — pure logic: marking, combo, ink-blot penalty,
  priced region hint, clock, grades (no DOM)
- `game/src/paint.js` — ink-wash painting of every element kind
- `game/src/render.js` — desk, both panels, found markers, blots, hint
  ring, magnifying lens, HUD with the remaining counter
- `game/src/audio.js` — WebAudio paper, seal-stamp and blot sounds
- `game/src/main.js` — input, loop, staged screenshot scenes (`?shot=`)
- `tests/logic.test.mjs` — headless tests that play whole scrolls
- `tests/browser-play.mjs` — real-browser play test + screenshot capture
- `main.ts` — hand-in: copies `game/` + `screenshots/` out and writes
  `dossier.json` via `vendor/makefun-game.ts`

No network requests, no libraries, no build step. Original art, names and
sounds throughout.

## make.fun

Entered in the [best spot the difference game bounty](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400) on make.fun.

![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/GAOXIXI1990/ink-and-evidence/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/GAOXIXI1990/ink-and-evidence/reward.svg)

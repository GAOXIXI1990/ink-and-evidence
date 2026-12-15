// Pure game logic: no DOM, no canvas. The clock, the combo, the ink-blot
// penalty and the priced hint all live here so headless tests can play a
// whole scroll and the browser only paints what this module decides.

import { buildScroll, SCROLLS } from './scene.js';

export const WRONG_TIME_COST = 5;    // seconds docked per false mark
export const HINT_SCORE_COST = 150;  // a hint is bought, never free
export const HINT_RADIUS = 92;       // hint shows a region, not the spot

export function createGame(scrollIndex = 0) {
  const { scroll, original, forged, diffs } = buildScroll(scrollIndex);
  return {
    scrollIndex, scroll, original, forged, diffs,
    phase: 'playing',           // playing | won | lost | paused
    timeLeft: scroll.time,
    score: 0, combo: 0, bestCombo: 0,
    wrong: 0, hintsUsed: 0,
    blots: [],                  // ink blots from false marks {x,y,side,age}
    hint: null,                 // {x,y,age} region ring, fades out
    lastFind: null,             // {x,y,age,label} for the seal-stamp pop
    message: 'Find every forged brushstroke. Click either scroll.',
    elapsed: 0,
  };
}

export const remaining = (g) => g.diffs.filter((d) => !d.found).length;
export const foundCount = (g) => g.diffs.length - remaining(g);

// A click in panel-local coordinates (either panel; side only decides
// where a blot lands). Returns 'found' | 'wrong' | 'already' | 'idle'.
export function clickAt(g, x, y, side = 'right') {
  if (g.phase !== 'playing') return 'idle';
  let nearest = null, nearestDist = Infinity;
  for (const d of g.diffs) {
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist < nearestDist) { nearest = d; nearestDist = dist; }
  }
  if (nearest && nearestDist <= nearest.r) {
    if (nearest.found) { g.message = 'Already restored — that mark is sealed.'; return 'already'; }
    nearest.found = true;
    g.combo += 1;
    g.bestCombo = Math.max(g.bestCombo, g.combo);
    const gain = 100 + (g.combo - 1) * 40 + Math.ceil(g.timeLeft / 10);
    g.score += gain;
    g.lastFind = { x: nearest.x, y: nearest.y, age: 0, label: nearest.label, gain };
    g.message = `Restored: ${nearest.label} (${nearest.kind}). +${gain}` +
      (g.combo > 1 ? `  Combo ×${g.combo}` : '');
    if (remaining(g) === 0) finishScroll(g);
    return 'found';
  }
  g.combo = 0;
  g.wrong += 1;
  g.timeLeft = Math.max(0, g.timeLeft - WRONG_TIME_COST);
  g.score = Math.max(0, g.score - 25);
  g.blots.push({ x, y, side, age: 0 });
  g.message = `Ink blot! That stroke is genuine. −${WRONG_TIME_COST}s, combo lost.`;
  if (g.timeLeft <= 0) loseScroll(g);
  return 'wrong';
}

// Buy a region hint: costs score and rings a wide area around one unfound
// forgery on both panels. It never points at the exact stroke.
export function buyHint(g) {
  if (g.phase !== 'playing') return null;
  const open = g.diffs.filter((d) => !d.found);
  if (!open.length) return null;
  const target = open[g.hintsUsed % open.length];
  g.hintsUsed += 1;
  g.combo = 0;
  g.score = Math.max(0, g.score - HINT_SCORE_COST);
  g.hint = { x: target.x, y: target.y, age: 0 };
  g.message = `The senior restorer circles a region (−${HINT_SCORE_COST}). The stroke is inside.`;
  return g.hint;
}

export function tick(g, dt) {
  if (g.phase !== 'playing') return;
  g.elapsed += dt;
  g.timeLeft -= dt;
  for (const b of g.blots) b.age += dt;
  if (g.hint) { g.hint.age += dt; if (g.hint.age > 4) g.hint = null; }
  if (g.lastFind) g.lastFind.age += dt;
  if (g.timeLeft <= 0) { g.timeLeft = 0; loseScroll(g); }
}

function finishScroll(g) {
  g.phase = 'won';
  g.score += Math.ceil(g.timeLeft) * 5;
  g.message = 'Scroll restored. The forgery is exposed.';
}

function loseScroll(g) {
  if (g.phase === 'won') return;
  g.phase = 'lost';
  g.message = 'The ink dried. The forgeries remain hidden in this scroll.';
}

// Restorer grade from accuracy, speed and hint discipline.
export function gradeFor(g) {
  if (g.phase !== 'won') return { rank: 'Apprentice', note: 'The scroll keeps its secrets.' };
  const clean = g.wrong === 0 && g.hintsUsed === 0;
  if (clean && g.timeLeft > g.scroll.time * 0.45)
    return { rank: 'Master Restorer', note: 'Not one false mark. The workshop bows.' };
  if (g.wrong <= 2 && g.hintsUsed <= 1)
    return { rank: 'Senior Restorer', note: 'A steady eye and a steady brush.' };
  if (g.wrong <= 5)
    return { rank: 'Restorer', note: 'Restored, blots and all.' };
  return { rank: 'Junior Restorer', note: 'Found them — the paper remembers the search.' };
}

export const hasNextScroll = (g) => g.scrollIndex + 1 < SCROLLS.length;

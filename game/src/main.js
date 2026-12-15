// Input and loop: mouse lens + click to mark, keyboard lens for precise
// work, scroll selection with local unlocks, and staged scenes for the
// screenshots (?shot=cover|combo|hint|result) plus a scripted self-play
// (?autotest=1) the headless browser test drives.

import { createGame, clickAt, buyHint, tick, remaining } from './state.js';
import { render, LEFT, RIGHT, VIEW_W, VIEW_H } from './render.js';
import { PANEL_W, PANEL_H, SCROLLS } from './scene.js';
import { sounds } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);

let unlocked = Math.min(SCROLLS.length,
  Math.max(1, Number(localStorage.getItem('ink-evidence-unlocked') ?? 1) || 1));
let game = createGame(Math.min(unlocked - 1, SCROLLS.length - 1));
let cursor = null;         // {x, y, side} in view coordinates
let lensKeys = { x: PANEL_W / 2, y: PANEL_H / 2, side: 'right', active: false };

function startScroll(index) {
  game = createGame(Math.max(0, Math.min(index, SCROLLS.length - 1)));
  sounds.paper();
}

function markAt(viewX, viewY) {
  for (const [side, origin] of [['left', LEFT], ['right', RIGHT]]) {
    const lx = viewX - origin.x, ly = viewY - origin.y;
    if (lx < 0 || ly < 0 || lx > PANEL_W || ly > PANEL_H) continue;
    const before = game.phase;
    const result = clickAt(game, lx, ly, side);
    if (result === 'found') sounds.sealStamp(game.combo);
    if (result === 'wrong') sounds.blot();
    if (before === 'playing' && game.phase === 'won') {
      sounds.win();
      unlocked = Math.max(unlocked, Math.min(SCROLLS.length, game.scrollIndex + 2));
      localStorage.setItem('ink-evidence-unlocked', String(unlocked));
    }
    if (before === 'playing' && game.phase === 'lost') sounds.lose();
    return result;
  }
  return 'outside';
}

canvas.addEventListener('mousemove', (ev) => {
  const rect = canvas.getBoundingClientRect();
  const x = (ev.clientX - rect.left) * (VIEW_W / rect.width);
  const y = (ev.clientY - rect.top) * (VIEW_H / rect.height);
  const side = x < VIEW_W / 2 ? 'left' : 'right';
  cursor = { x, y, side };
  lensKeys.active = false;
});
canvas.addEventListener('mouseleave', () => { cursor = null; });
canvas.addEventListener('click', (ev) => {
  const rect = canvas.getBoundingClientRect();
  markAt((ev.clientX - rect.left) * (VIEW_W / rect.width),
         (ev.clientY - rect.top) * (VIEW_H / rect.height));
});

window.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  if (key === 'h') { if (buyHint(game)) sounds.hint(); return; }
  if (key === 'p') {
    if (game.phase === 'playing') game.phase = 'paused';
    else if (game.phase === 'paused') game.phase = 'playing';
    return;
  }
  if (key === 'r') { startScroll(game.scrollIndex); return; }
  if (key === 'n' && game.phase === 'won') { startScroll(game.scrollIndex + 1); return; }
  if (/^[1-6]$/.test(key)) {
    const idx = Number(key) - 1;
    if (idx < unlocked) startScroll(idx);
    else game.message = `Scroll ${idx + 1} is still sealed. Restore scroll ${unlocked} first.`;
    return;
  }
  const step = ev.shiftKey ? 4 : 14;
  const moves = { arrowleft: [-step, 0], arrowright: [step, 0], arrowup: [0, -step], arrowdown: [0, step] };
  if (moves[key]) {
    ev.preventDefault();
    lensKeys.active = true;
    lensKeys.x = Math.max(0, Math.min(PANEL_W, lensKeys.x + moves[key][0]));
    lensKeys.y = Math.max(0, Math.min(PANEL_H, lensKeys.y + moves[key][1]));
    const origin = lensKeys.side === 'left' ? LEFT : RIGHT;
    cursor = { x: origin.x + lensKeys.x, y: origin.y + lensKeys.y, side: lensKeys.side };
    return;
  }
  if (key === 'tab') {
    ev.preventDefault();
    lensKeys.side = lensKeys.side === 'left' ? 'right' : 'left';
    const origin = lensKeys.side === 'left' ? LEFT : RIGHT;
    cursor = { x: origin.x + lensKeys.x, y: origin.y + lensKeys.y, side: lensKeys.side };
    return;
  }
  if ((key === 'enter' || key === ' ') && lensKeys.active) {
    ev.preventDefault();
    const origin = lensKeys.side === 'left' ? LEFT : RIGHT;
    markAt(origin.x + lensKeys.x, origin.y + lensKeys.y);
  }
});

// --- Staged scenes for screenshots: real game state, real clicks. ---
function stageShot(name) {
  if (name === 'cover') {
    startScroll(2);                       // 7 forgeries, mid difficulty
    const [a, b] = game.diffs;
    clickAt(game, a.x, a.y, 'right');
    clickAt(game, b.x, b.y, 'left');
    game.lastFind.age = 0.35;
    const target = game.diffs.find((d) => !d.found);
    cursor = { x: RIGHT.x + target.x, y: RIGHT.y + target.y, side: 'right' };
    game.timeLeft = game.scroll.time * 0.78;
  } else if (name === 'combo') {
    startScroll(3);
    for (const d of game.diffs.slice(0, 4)) clickAt(game, d.x, d.y, 'right');
    clickAt(game, 60, 420, 'right');      // a false mark: ink blot
    clickAt(game, game.diffs[4].x, game.diffs[4].y, 'left');
    game.combo = 5; game.bestCombo = 5;  // staged for the frame
    game.lastFind.age = 0.25;
    for (const b of game.blots) b.age = 0.4;
    game.timeLeft = game.scroll.time * 0.42;
    const target = game.diffs.find((d) => !d.found);
    cursor = { x: LEFT.x + target.x, y: LEFT.y + target.y, side: 'left' };
  } else if (name === 'hint') {
    startScroll(5);                       // hardest scroll, 10 forgeries
    clickAt(game, game.diffs[0].x, game.diffs[0].y, 'right');
    clickAt(game, game.diffs[1].x, game.diffs[1].y, 'right');
    buyHint(game);
    game.hint.age = 0.6;
    game.lastFind.age = 2;
    game.timeLeft = game.scroll.time * 0.6;
    // Lens parked at the ring's edge so both ring and zoom stay visible.
    cursor = { x: RIGHT.x + game.hint.x + 196, y: RIGHT.y + game.hint.y - 84, side: 'right' };
  } else if (name === 'result') {
    startScroll(2);
    for (const d of [...game.diffs]) clickAt(game, d.x, d.y, 'right');
    game.wrong = 1;                       // one blot on an otherwise clean run
    unlocked = 4;
    cursor = null;
  }
  game.message = game.message; // keep the staged line
  render(ctx, game, cursor, unlocked, 1.2);
  document.title = `shot:${name}:remaining=${remaining(game)}:phase=${game.phase}`;
}

// --- Scripted self-play for the headless test: clicks through the real
// markAt path, buys a hint, makes a false mark, finishes the scroll. ---
function autotest() {
  const log = [];
  startScroll(0);
  log.push(`start remaining=${remaining(game)}`);
  log.push(`hint=${buyHint(game) ? 'ok' : 'none'} score=${game.score}`);
  const t0 = game.timeLeft;
  log.push(`wrong=${markAt(RIGHT.x + 24, RIGHT.y + PANEL_H - 18)} timeCost=${Math.round(t0 - game.timeLeft)}`);
  for (const d of [...game.diffs]) log.push(`mark=${markAt(RIGHT.x + d.x, RIGHT.y + d.y)}`);
  log.push(`phase=${game.phase} remaining=${remaining(game)} score=${game.score} combo=${game.bestCombo}`);
  startScroll(1);
  log.push(`next scroll=${game.scrollIndex} remaining=${remaining(game)}`);
  render(ctx, game, null, unlocked, 0);
  document.title = `autotest:${log.join(' ')}`;
  document.body.dataset.autotest = log.join(' ');
}

const shot = params.get('shot');
if (shot) {
  stageShot(shot);
} else if (params.has('autotest')) {
  autotest();
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const before = game.phase;
    tick(game, dt);
    if (before === 'playing' && game.phase === 'lost') sounds.lose();
    render(ctx, game, cursor, unlocked, now / 1000);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

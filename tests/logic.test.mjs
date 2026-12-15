// Headless logic tests: play whole scrolls through state.js and check the
// forgery generator honours its contract on every scroll.
import assert from 'node:assert/strict';
import { SCROLLS, buildScroll, FORGERY_KINDS, PANEL_W, PANEL_H } from '../game/src/scene.js';
import { createGame, clickAt, buyHint, tick, remaining, gradeFor, WRONG_TIME_COST } from '../game/src/state.js';

let passed = 0;
const ok = (name, fn) => { fn(); passed++; console.log(`ok - ${name}`); };

ok('every scroll generates its diff count, spread apart, in-panel', () => {
  SCROLLS.forEach((scroll, i) => {
    const { original, forged, diffs } = buildScroll(i);
    assert.equal(diffs.length, scroll.diffs);
    assert.ok(original.length >= 30, `scene too sparse: ${original.length}`);
    assert.ok(forged.length <= original.length);
    for (const d of diffs) {
      assert.ok(FORGERY_KINDS.includes(d.kind));
      assert.ok(d.x >= 0 && d.x <= PANEL_W && d.y >= 0 && d.y <= PANEL_H, `diff out of panel ${d.x},${d.y}`);
    }
    for (let a = 0; a < diffs.length; a++)
      for (let b = a + 1; b < diffs.length; b++)
        assert.ok(Math.hypot(diffs[a].x - diffs[b].x, diffs[a].y - diffs[b].y) >= 60,
          'diffs too close to click apart');
  });
});

ok('all five forgery kinds appear across the scroll set', () => {
  const kinds = new Set();
  SCROLLS.forEach((_, i) => buildScroll(i).diffs.forEach((d) => kinds.add(d.kind)));
  assert.deepEqual([...kinds].sort(), [...FORGERY_KINDS].sort());
});

ok('generation is deterministic per seed', () => {
  const a = buildScroll(2), b = buildScroll(2);
  assert.deepEqual(a.diffs.map((d) => [d.x, d.y, d.kind]), b.diffs.map((d) => [d.x, d.y, d.kind]));
});

ok('a clean run wins, combos, and grades Master', () => {
  const g = createGame(0);
  for (const d of [...g.diffs]) assert.equal(clickAt(g, d.x, d.y), 'found');
  assert.equal(g.phase, 'won');
  assert.equal(remaining(g), 0);
  assert.equal(g.bestCombo, g.diffs.length);
  assert.ok(g.score > 500);
  assert.equal(gradeFor(g).rank, 'Master Restorer');
});

ok('wrong marks blot, dock time, break combo', () => {
  const g = createGame(1);
  clickAt(g, g.diffs[0].x, g.diffs[0].y);
  assert.equal(g.combo, 1);
  const t = g.timeLeft;
  assert.equal(clickAt(g, 8, PANEL_H - 8, 'left'), 'wrong');
  assert.equal(g.combo, 0);
  assert.equal(g.wrong, 1);
  assert.equal(g.blots.length, 1);
  assert.ok(Math.abs((t - g.timeLeft) - WRONG_TIME_COST) < 1e-9);
});

ok('re-clicking a found diff is free', () => {
  const g = createGame(0);
  const d = g.diffs[0];
  clickAt(g, d.x, d.y);
  const score = g.score;
  assert.equal(clickAt(g, d.x, d.y), 'already');
  assert.equal(g.score, score);
  assert.equal(g.wrong, 0);
});

ok('hint costs score, rings a region, breaks combo', () => {
  const g = createGame(2);
  clickAt(g, g.diffs[0].x, g.diffs[0].y);
  const score = g.score;
  const hint = buyHint(g);
  assert.ok(hint);
  assert.equal(g.combo, 0);
  assert.ok(g.score < score);
  assert.ok(g.diffs.some((d) => !d.found && Math.hypot(d.x - hint.x, d.y - hint.y) < 1));
});

ok('the clock can lose the scroll', () => {
  const g = createGame(0);
  tick(g, g.scroll.time + 1);
  assert.equal(g.phase, 'lost');
  assert.equal(clickAt(g, g.diffs[0].x, g.diffs[0].y), 'idle');
});

ok('difficulty rises: more diffs, subtler forgeries', () => {
  assert.ok(SCROLLS[5].diffs > SCROLLS[0].diffs);
  assert.ok(SCROLLS[5].subtle > SCROLLS[0].subtle);
});

console.log(`\n${passed} logic tests passed`);

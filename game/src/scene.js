// Scene generation: a Song-style landscape scroll built from named ink
// elements. The left panel is the original; the right panel is the same
// element list with a handful of forgeries applied. Five forgery kinds:
// missing (a stroke lifted), recolor (pigment swapped), shift (moved),
// scale (grown or shrunk) and flip (mirrored). Difficulty shrinks the
// forgery and raises the count, so later scrolls hide in plain sight.

import { makeRng } from './rng.js';

export const PANEL_W = 560;
export const PANEL_H = 452;
export const FORGERY_KINDS = ['missing', 'recolor', 'shift', 'scale', 'flip'];

export const SCROLLS = [
  { name: 'Scroll I · Pine Ford', seed: 'pine-ford', diffs: 5, time: 150, subtle: 0.0 },
  { name: 'Scroll II · Reed Ferry', seed: 'reed-ferry', diffs: 6, time: 160, subtle: 0.2 },
  { name: 'Scroll III · Mist Pavilion', seed: 'mist-pavilion', diffs: 7, time: 170, subtle: 0.4 },
  { name: 'Scroll IV · Crane Shoal', seed: 'crane-shoal', diffs: 8, time: 180, subtle: 0.55 },
  { name: 'Scroll V · Night Lanterns', seed: 'night-lanterns', diffs: 9, time: 190, subtle: 0.7 },
  { name: 'Scroll VI · The Master Copy', seed: 'master-copy', diffs: 10, time: 200, subtle: 0.85 },
];

const INKS = ['#2e3a42', '#41555c', '#5d7268', '#7a8b6f', '#8c6a4a', '#a34a3a', '#33506b', '#6b4a63'];
const ACCENTS = ['#b03a2e', '#c96f2e', '#2e6b6b', '#4455aa', '#8a2e5a', '#3a7a3a'];

// One element of the painting. x/y are panel-local, r is the click radius
// a forgery on this element answers to.
function el(rng, kind, x, y, s, opts = {}) {
  return {
    id: `${kind}-${Math.floor(rng.next() * 1e9).toString(36)}`,
    kind, x, y, s,
    r: opts.r ?? Math.max(16, s * 0.62),
    ink: opts.ink ?? rng.pick(INKS),
    accent: opts.accent ?? rng.pick(ACCENTS),
    flip: opts.flip ?? false,
    seed: Math.floor(rng.next() * 1e9),
    layer: opts.layer ?? 2,
    label: opts.label ?? kind,
  };
}

// Lay out a full landscape: far peaks, a pagoda ridge, pines, a river with
// boats and a fisher, birds, clouds, a seal and an inscription column.
// Positions jitter by seed so every scroll is a different painting, but
// the composition always reads left-to-right like a handscroll section.
export function generateScene(seedText) {
  const rng = makeRng(seedText);
  const els = [];
  const add = (e) => { els.push(e); return e; };

  add(el(rng, 'sun', rng.range(70, 150), rng.range(52, 84), rng.range(24, 32),
    { ink: '#c96f2e', accent: '#b03a2e', layer: 0, label: 'the sun disc' }));
  for (let i = 0; i < 3; i++)
    add(el(rng, 'cloud', rng.range(60, 500), rng.range(36, 96), rng.range(34, 58),
      { ink: '#9db3ac', layer: 0, label: 'a mist cloud' }));
  for (let i = 0; i < 4; i++)
    add(el(rng, 'bird', rng.range(90, 490), rng.range(60, 150), rng.range(13, 20),
      { layer: 1, label: 'a distant bird' }));

  // Far and near mountain ridges.
  add(el(rng, 'peak', rng.range(90, 150), 210, rng.range(120, 150),
    { ink: '#7d968c', layer: 1, label: 'the far peak' }));
  add(el(rng, 'peak', rng.range(300, 370), 196, rng.range(140, 170),
    { ink: '#5d7d70', layer: 1, label: 'the tall peak' }));
  add(el(rng, 'peak', rng.range(460, 520), 224, rng.range(96, 124),
    { ink: '#6d8a7a', layer: 1, label: 'the east peak' }));
  add(el(rng, 'waterfall', rng.range(310, 350), 268, rng.range(30, 40),
    { ink: '#b9cdc4', layer: 2, label: 'the waterfall' }));

  add(el(rng, 'pagoda', rng.range(104, 146), 258, rng.range(52, 62),
    { layer: 2, ink: '#3a4a52', accent: '#a34a3a', label: 'the pagoda' }));
  add(el(rng, 'pavilion', rng.range(430, 486), 286, rng.range(40, 50),
    { layer: 2, ink: '#41555c', accent: '#b03a2e', label: 'the riverside pavilion' }));
  add(el(rng, 'bridge', rng.range(230, 300), 356, rng.range(64, 80),
    { layer: 3, label: 'the arched bridge' }));

  for (let i = 0; i < 6; i++)
    add(el(rng, 'pine', rng.range(36, 530), rng.range(268, 344), rng.range(34, 58),
      { layer: 3, ink: rng.pick(['#2e4a3a', '#38584a', '#2e5a4a', '#44684e']), label: 'a pine' }));
  for (let i = 0; i < 3; i++)
    add(el(rng, 'rock', rng.range(40, 520), rng.range(330, 392), rng.range(22, 38),
      { layer: 3, label: 'a scholar rock' }));
  add(el(rng, 'plum', rng.range(52, 84), rng.range(112, 142), rng.range(40, 50),
    { layer: 3, accent: '#c65a6a', label: 'the plum branch' }));

  add(el(rng, 'boat', rng.range(120, 200), rng.range(386, 410), rng.range(46, 58),
    { layer: 4, label: 'the sail boat' }));
  add(el(rng, 'boat', rng.range(380, 470), rng.range(398, 422), rng.range(34, 44),
    { layer: 4, label: 'the small boat' }));
  add(el(rng, 'fisher', rng.range(250, 330), rng.range(392, 414), rng.range(26, 32),
    { layer: 4, label: 'the fisher' }));
  for (let i = 0; i < 5; i++)
    add(el(rng, 'reed', rng.range(30, 535), rng.range(404, 434), rng.range(20, 30),
      { layer: 4, ink: rng.pick(['#4a6b4a', '#5d7d52', '#3e5f46']), accent: '#8a6a44', label: 'a reed clump' }));
  for (let i = 0; i < 3; i++)
    add(el(rng, 'lantern', rng.range(60, 510), rng.range(300, 360), rng.range(15, 20),
      { layer: 4, label: 'a stone lantern' }));
  add(el(rng, 'crane', rng.range(180, 260), rng.range(120, 170), rng.range(26, 34),
    { layer: 2, label: 'the crane' }));

  // The collector's seal and the inscription: classic forgery targets.
  add(el(rng, 'seal', rng.range(492, 522), rng.range(376, 402), 21,
    { ink: '#b03a2e', accent: '#f3e9d2', layer: 5, r: 20, label: 'the collector seal' }));
  add(el(rng, 'inscription', rng.range(508, 530), rng.range(120, 160), 30,
    { layer: 5, r: 26, label: 'the inscription column' }));

  return els.sort((a, b) => a.layer - b.layer);
}

// Choose forgery targets spread across the panel (no two within 74px, so
// a click is never ambiguous) and apply one forgery kind to each.
export function forgeScene(elements, scroll) {
  const rng = makeRng(`${scroll.seed}:forge`);
  const pool = rng.shuffle(elements.filter((e) => e.kind !== 'cloud'));
  const chosen = [];
  for (const cand of pool) {
    if (chosen.length >= scroll.diffs) break;
    if (chosen.some((c) => Math.hypot(c.x - cand.x, c.y - cand.y) < 76)) continue;
    chosen.push(cand);
  }
  const kinds = rng.shuffle(
    Array.from({ length: scroll.diffs }, (_, i) => FORGERY_KINDS[i % FORGERY_KINDS.length]));
  const subtle = scroll.subtle;
  const diffs = chosen.map((target, i) => {
    // A whole mountain changing pigment is a billboard, not a forgery:
    // peaks are shifted instead of recolored.
    const kind = target.kind === 'peak' && kinds[i] === 'recolor' ? 'shift' : kinds[i];
    const d = { id: `diff-${i}`, targetId: target.id, kind, label: target.label, found: false };
    if (kind === 'shift') {
      const dist = 34 - subtle * 18;
      const ang = rng.range(0, Math.PI * 2);
      d.dx = Math.cos(ang) * dist; d.dy = Math.sin(ang) * dist * 0.6;
    } else if (kind === 'scale') {
      d.factor = rng.chance(0.5) ? 1.42 - subtle * 0.2 : 0.62 + subtle * 0.16;
    } else if (kind === 'recolor') {
      d.ink = rng.pick(ACCENTS.filter((c) => c !== target.ink));
      d.accent = rng.pick(INKS);
    }
    // The click point: where the eye should land on either panel.
    d.x = target.x + (d.dx ?? 0) / 2;
    d.y = target.y + (d.dy ?? 0) / 2;
    d.r = Math.max(24, target.r + 8);
    return d;
  });
  const byId = new Map(diffs.map((d) => [d.targetId, d]));
  const forged = elements
    .filter((e) => byId.get(e.id)?.kind !== 'missing')
    .map((e) => {
      const d = byId.get(e.id);
      if (!d) return e;
      const copy = { ...e };
      if (d.kind === 'shift') { copy.x += d.dx; copy.y += d.dy; }
      if (d.kind === 'scale') { copy.s *= d.factor; copy.r *= d.factor; }
      if (d.kind === 'flip') copy.flip = !copy.flip;
      if (d.kind === 'recolor') { copy.ink = d.ink; copy.accent = d.accent; }
      return copy;
    });
  return { forged, diffs };
}

export function buildScroll(index) {
  const scroll = SCROLLS[Math.min(index, SCROLLS.length - 1)];
  const original = generateScene(scroll.seed);
  const { forged, diffs } = forgeScene(original, scroll);
  return { scroll, original, forged, diffs };
}

// Frame rendering: the workshop desk, two scroll panels side by side,
// found markers stamped on both, ink blots, the hint ring, a magnifying
// lens that follows the cursor, and the HUD a judge reads at a glance:
// title, remaining counter, timer bar, combo and score.

import { PANEL_W, PANEL_H } from './scene.js';
import { paintPanel } from './paint.js';
import { remaining, foundCount, gradeFor, HINT_RADIUS } from './state.js';
import { SCROLLS } from './scene.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const LEFT = { x: 36, y: 142 };
export const RIGHT = { x: 1280 - 36 - PANEL_W, y: 142 };

const INK = '#2b2620';
const PAPER = '#f3e9d2';
const SEAL_RED = '#b03a2e';
const GOLD = '#c9a45c';

// Offscreen copies of both panels so the lens can zoom real pixels.
const panelCache = { key: '', left: null, right: null };
function panelCanvases(g) {
  const key = `${g.scrollIndex}:${g.scroll.seed}`;
  if (panelCache.key === key) return panelCache;
  const make = (elements) => {
    const c = document.createElement('canvas');
    c.width = PANEL_W; c.height = PANEL_H;
    paintPanel(c.getContext('2d'), elements, g.scroll.seed);
    return c;
  };
  panelCache.key = key;
  panelCache.left = make(g.original);
  panelCache.right = make(g.forged);
  return panelCache;
}

function panelFrame(ctx, origin, title) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  ctx.fillStyle = PAPER;
  ctx.fillRect(origin.x - 8, origin.y - 8, PANEL_W + 16, PANEL_H + 16);
  ctx.restore();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
  ctx.strokeRect(origin.x - 8, origin.y - 8, PANEL_W + 16, PANEL_H + 16);
  // Silk mounting strips top and bottom, like a real handscroll section.
  ctx.fillStyle = '#5d4a63';
  ctx.fillRect(origin.x - 8, origin.y - 8, PANEL_W + 16, 7);
  ctx.fillRect(origin.x - 8, origin.y + PANEL_H + 1, PANEL_W + 16, 7);
  ctx.fillStyle = PAPER;
  ctx.font = '600 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, origin.x + PANEL_W / 2, origin.y - 16);
}

function foundMarker(ctx, x, y, pulse) {
  ctx.save();
  ctx.strokeStyle = SEAL_RED; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.arc(x, y, 26 + pulse, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(176,58,46,0.5)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(x, y, 32 + pulse, 0, Math.PI * 2); ctx.stroke();
  // Seal tick at the top of the ring.
  ctx.fillStyle = SEAL_RED;
  ctx.beginPath(); ctx.arc(x, y - 26 - pulse, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function inkBlot(ctx, x, y, age) {
  const r = Math.min(20, 7 + age * 26);
  const alpha = Math.max(0.25, 0.85 - age * 0.12);
  ctx.save();
  ctx.fillStyle = `rgba(30,32,40,${alpha})`;
  ctx.beginPath();
  for (let i = 0; i <= 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const rr = r * (0.72 + 0.38 * Math.sin(a * 3 + x));
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * 0.82;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = `rgba(30,32,40,${alpha * 0.8})`;
  ctx.beginPath(); ctx.arc(x + r * 0.9, y + r * 0.5, r * 0.22, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x - r * 0.8, y - r * 0.4, r * 0.16, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function hintRing(ctx, x, y, age) {
  ctx.save();
  ctx.strokeStyle = 'rgba(201,164,92,0.95)';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 9]);
  ctx.lineDashOffset = -age * 26;
  ctx.beginPath(); ctx.arc(x, y, HINT_RADIUS, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = GOLD;
  ctx.font = '700 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('hint region', x, y - HINT_RADIUS - 8);
  ctx.restore();
}

function magnifier(ctx, g, cursor, panels) {
  if (!cursor || g.phase !== 'playing') return;
  const side = cursor.side;
  const origin = side === 'left' ? LEFT : RIGHT;
  const src = side === 'left' ? panels.left : panels.right;
  const lx = cursor.x - origin.x, ly = cursor.y - origin.y;
  if (lx < 0 || ly < 0 || lx > PANEL_W || ly > PANEL_H) return;
  const R = 86, ZOOM = 2.1;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 5;
  ctx.beginPath(); ctx.arc(cursor.x, cursor.y, R, 0, Math.PI * 2);
  ctx.fillStyle = PAPER; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.clip();
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(src,
    lx - R / ZOOM, ly - R / ZOOM, (R * 2) / ZOOM, (R * 2) / ZOOM,
    cursor.x - R, cursor.y - R, R * 2, R * 2);
  // Crosshair at the exact mark point.
  ctx.strokeStyle = 'rgba(176,58,46,0.85)'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cursor.x - 13, cursor.y); ctx.lineTo(cursor.x + 13, cursor.y);
  ctx.moveTo(cursor.x, cursor.y - 13); ctx.lineTo(cursor.x, cursor.y + 13);
  ctx.stroke();
  ctx.restore();
  // Brass rim and handle.
  ctx.save();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(cursor.x, cursor.y, R, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#8a6d3a'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cursor.x + R * 0.68, cursor.y + R * 0.68);
  ctx.lineTo(cursor.x + R * 1.28, cursor.y + R * 1.28);
  ctx.stroke();
  ctx.restore();
}

function hud(ctx, g) {
  ctx.fillStyle = PAPER;
  ctx.textAlign = 'left';
  ctx.font = '700 34px Georgia, "Songti SC", serif';
  ctx.fillText('墨痕修复所 · Ink & Evidence', 36, 52);
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = '#d8c9a3';
  ctx.fillText(`${g.scroll.name} — spot the forged brushstrokes`, 38, 78);

  // Remaining counter: the number the whole game hangs on.
  const left = remaining(g);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(243,233,210,0.12)';
  ctx.beginPath(); ctx.roundRect(VIEW_W / 2 - 128, 18, 256, 66, 12); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = PAPER;
  ctx.font = '700 30px Georgia, serif';
  ctx.fillText(`${left} to find`, VIEW_W / 2, 52);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = '#d8c9a3';
  ctx.fillText(`${foundCount(g)} of ${g.diffs.length} restored`, VIEW_W / 2, 74);

  ctx.textAlign = 'right';
  ctx.fillStyle = PAPER;
  ctx.font = '700 26px Georgia, serif';
  ctx.fillText(`Score ${g.score}`, VIEW_W - 36, 48);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = g.combo > 1 ? '#f0b35e' : '#d8c9a3';
  ctx.fillText(g.combo > 1 ? `COMBO ×${g.combo}  ·  best ×${g.bestCombo}` : `best combo ×${g.bestCombo}`,
    VIEW_W - 36, 74);

  // Timer bar under the title row; it reddens as the ink dries.
  const frac = Math.max(0, g.timeLeft / g.scroll.time);
  ctx.fillStyle = 'rgba(243,233,210,0.18)';
  ctx.beginPath(); ctx.roundRect(36, 94, VIEW_W - 72, 12, 6); ctx.fill();
  ctx.fillStyle = frac < 0.22 ? SEAL_RED : frac < 0.45 ? '#c96f2e' : '#7a9a7e';
  if (frac > 0) {
    ctx.beginPath(); ctx.roundRect(36, 94, (VIEW_W - 72) * frac, 12, 6); ctx.fill();
  }
  ctx.fillStyle = 'rgba(36,29,22,0.85)';
  ctx.beginPath(); ctx.roundRect(VIEW_W / 2 - 30, 91, 60, 18, 9); ctx.fill();
  ctx.fillStyle = PAPER;
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.ceil(g.timeLeft)}s`, VIEW_W / 2, 105);
}

function footer(ctx, g) {
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText(g.message, 36, VIEW_H - 58);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = '#b8a888';
  ctx.fillText(
    'Click either scroll to mark a forgery · wrong mark: ink blot, −5s · H hint (−150, region only) · ' +
    'arrows move lens, Enter marks · P pause · R restart · 1–6 choose scroll',
    36, VIEW_H - 32);
  // Scroll progress pips.
  ctx.textAlign = 'right';
  for (let i = 0; i < SCROLLS.length; i++) {
    const x = VIEW_W - 36 - (SCROLLS.length - 1 - i) * 30;
    ctx.beginPath(); ctx.arc(x, VIEW_H - 62, 10, 0, Math.PI * 2);
    ctx.fillStyle = i === g.scrollIndex ? SEAL_RED : i < g.scrollIndex ? GOLD : 'rgba(243,233,210,0.25)';
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = '700 11px Georgia, serif';
    ctx.fillText(String(i + 1), x, VIEW_H - 58);
  }
}

function endOverlay(ctx, g, unlocked) {
  ctx.save();
  ctx.fillStyle = 'rgba(24,20,16,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const w = 620, h = 380, x = (VIEW_W - w) / 2, y = (VIEW_H - h) / 2;
  ctx.fillStyle = PAPER;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
  const grade = gradeFor(g);
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = '700 36px Georgia, serif';
  ctx.fillText(g.phase === 'won' ? '卷轴修复完成 · Scroll Restored' : '墨已干 · The Ink Dried',
    VIEW_W / 2, y + 62);
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText(g.scroll.name, VIEW_W / 2, y + 92);
  // The restorer's seal of grade.
  ctx.save();
  ctx.translate(VIEW_W / 2, y + 168);
  ctx.rotate(-0.06);
  ctx.fillStyle = SEAL_RED;
  ctx.beginPath(); ctx.roundRect(-92, -34, 184, 68, 8); ctx.fill();
  ctx.fillStyle = PAPER;
  ctx.font = '700 24px Georgia, serif';
  ctx.fillText(grade.rank, 0, 9);
  ctx.restore();
  ctx.fillStyle = INK;
  ctx.font = '17px Georgia, serif';
  ctx.fillText(grade.note, VIEW_W / 2, y + 238);
  ctx.font = '16px Georgia, serif';
  ctx.fillText(
    `Score ${g.score} · found ${foundCount(g)}/${g.diffs.length} · false marks ${g.wrong} · ` +
    `hints ${g.hintsUsed} · best combo ×${g.bestCombo} · ${Math.ceil(g.timeLeft)}s to spare`,
    VIEW_W / 2, y + 270);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#6b5a44';
  const next = g.scrollIndex + 1 < SCROLLS.length
    ? `Press N for ${SCROLLS[g.scrollIndex + 1].name} (${SCROLLS[g.scrollIndex + 1].diffs} forgeries)`
    : 'All six scrolls examined. Press R to restore this one again.';
  ctx.fillText(`${next} · R retry · scrolls unlocked: ${unlocked}/${SCROLLS.length}`,
    VIEW_W / 2, y + 312);
  ctx.restore();
}

export function render(ctx, g, cursor, unlocked = 1, now = 0) {
  // Workshop desk.
  const desk = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  desk.addColorStop(0, '#3a3128');
  desk.addColorStop(1, '#241d16');
  ctx.fillStyle = desk;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  const panels = panelCanvases(g);
  panelFrame(ctx, LEFT, 'ORIGINAL · 原作');
  panelFrame(ctx, RIGHT, 'SUSPECT COPY · 待鉴摹本');
  ctx.drawImage(panels.left, LEFT.x, LEFT.y);
  ctx.drawImage(panels.right, RIGHT.x, RIGHT.y);

  // Hint region rings on both panels.
  if (g.hint) {
    hintRing(ctx, LEFT.x + g.hint.x, LEFT.y + g.hint.y, g.hint.age);
    hintRing(ctx, RIGHT.x + g.hint.x, RIGHT.y + g.hint.y, g.hint.age);
  }
  // Found markers stamped on both panels.
  const pulse = Math.sin(now * 3) * 1.6;
  for (const d of g.diffs) {
    if (!d.found) continue;
    foundMarker(ctx, LEFT.x + d.x, LEFT.y + d.y, pulse);
    foundMarker(ctx, RIGHT.x + d.x, RIGHT.y + d.y, pulse);
  }
  // Fresh find: expanding seal ring + floating gain.
  if (g.lastFind && g.lastFind.age < 1.1) {
    const f = g.lastFind;
    for (const origin of [LEFT, RIGHT]) {
      ctx.save();
      ctx.strokeStyle = `rgba(176,58,46,${1 - f.age})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(origin.x + f.x, origin.y + f.y, 26 + f.age * 46, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#f0b35e';
    ctx.font = '700 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`+${f.gain}`, RIGHT.x + f.x, RIGHT.y + f.y - 44 - f.age * 26);
  }
  // Ink blots where false marks landed.
  for (const b of g.blots) {
    const origin = b.side === 'left' ? LEFT : RIGHT;
    inkBlot(ctx, origin.x + b.x, origin.y + b.y, b.age);
  }

  hud(ctx, g);
  footer(ctx, g);
  magnifier(ctx, g, cursor, panels);
  if (g.phase === 'paused') {
    ctx.fillStyle = 'rgba(24,20,16,0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = PAPER;
    ctx.font = '700 40px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Paused — the scroll rests. P to resume.', VIEW_W / 2, VIEW_H / 2);
  }
  if (g.phase === 'won' || g.phase === 'lost') endOverlay(ctx, g, unlocked);
}

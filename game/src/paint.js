// Painting one scroll panel: layered ink wash, paper grain and every
// element kind drawn as brush strokes. Both panels run through the same
// painter; the forged panel simply receives the mutated element list, so
// a difference is always a real difference in the drawing, never a trick
// of the renderer.

import { makeRng } from './rng.js';
import { PANEL_W, PANEL_H } from './scene.js';

export function paintPaper(ctx, seedText) {
  const rng = makeRng(`${seedText}:paper`);
  const grad = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  grad.addColorStop(0, '#f6ecd4');
  grad.addColorStop(0.55, '#f1e2c2');
  grad.addColorStop(1, '#e9d6ae');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  // River band along the bottom third.
  const river = ctx.createLinearGradient(0, PANEL_H * 0.72, 0, PANEL_H);
  river.addColorStop(0, 'rgba(120,160,150,0.0)');
  river.addColorStop(0.35, 'rgba(120,160,150,0.35)');
  river.addColorStop(1, 'rgba(86,128,124,0.55)');
  ctx.fillStyle = river;
  ctx.fillRect(0, PANEL_H * 0.72, PANEL_W, PANEL_H * 0.28);
  // Fibre flecks.
  ctx.fillStyle = 'rgba(150,120,80,0.16)';
  for (let i = 0; i < 260; i++)
    ctx.fillRect(rng.range(0, PANEL_W), rng.range(0, PANEL_H), rng.range(1, 3), 1);
  // Water ripple strokes.
  ctx.strokeStyle = 'rgba(70,110,108,0.4)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 26; i++) {
    const y = rng.range(PANEL_H * 0.78, PANEL_H - 8);
    const x = rng.range(0, PANEL_W - 40);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 14, y - 3, x + 30, y);
    ctx.stroke();
  }
}

function stroke(ctx, color, width, alpha = 1) {
  ctx.strokeStyle = color; ctx.lineWidth = width;
  ctx.globalAlpha = alpha; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
}
function fill(ctx, color, alpha = 1) { ctx.fillStyle = color; ctx.globalAlpha = alpha; }

const PAINTERS = {
  sun(ctx, e) {
    fill(ctx, e.ink, 0.9);
    ctx.beginPath(); ctx.arc(0, 0, e.s * 0.62, 0, Math.PI * 2); ctx.fill();
    stroke(ctx, e.accent, 2, 0.55);
    ctx.beginPath(); ctx.arc(0, 0, e.s * 0.85, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
  },
  cloud(ctx, e, rng) {
    fill(ctx, e.ink, 0.34);
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse((i - 2) * e.s * 0.34, rng.range(-4, 4), e.s * 0.42, e.s * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },
  bird(ctx, e) {
    stroke(ctx, e.ink, 2.2);
    ctx.beginPath();
    ctx.moveTo(-e.s, 0); ctx.quadraticCurveTo(-e.s * 0.4, -e.s * 0.55, 0, 0);
    ctx.quadraticCurveTo(e.s * 0.4, -e.s * 0.55, e.s, 0);
    ctx.stroke(); ctx.globalAlpha = 1;
  },
  peak(ctx, e, rng) {
    fill(ctx, e.ink, 0.5);
    ctx.beginPath();
    ctx.moveTo(-e.s, e.s * 0.72);
    ctx.lineTo(-e.s * 0.38, -e.s * 0.28);
    ctx.lineTo(-e.s * 0.08, -e.s * 0.72);
    ctx.lineTo(e.s * 0.34, -e.s * 0.2);
    ctx.lineTo(e.s, e.s * 0.72);
    ctx.closePath(); ctx.fill();
    // Texture strokes (cun) down the face.
    stroke(ctx, '#2e3a42', 1.6, 0.4);
    for (let i = 0; i < 9; i++) {
      const x = rng.range(-e.s * 0.6, e.s * 0.6);
      const y = rng.range(-e.s * 0.4, e.s * 0.4);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + rng.range(4, 14), y + rng.range(10, 22)); ctx.stroke();
    }
    // Snow cap.
    fill(ctx, '#fbf6e8', 0.85);
    ctx.beginPath();
    ctx.moveTo(-e.s * 0.2, -e.s * 0.52); ctx.lineTo(-e.s * 0.08, -e.s * 0.72);
    ctx.lineTo(e.s * 0.06, -e.s * 0.5); ctx.lineTo(-e.s * 0.02, -e.s * 0.42);
    ctx.lineTo(-e.s * 0.1, -e.s * 0.5); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  },
  waterfall(ctx, e, rng) {
    stroke(ctx, e.ink, 3, 0.85);
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 5, -e.s);
      ctx.quadraticCurveTo(i * 7 + rng.range(-3, 3), 0, i * 9, e.s);
      ctx.stroke();
    }
    fill(ctx, '#ffffff', 0.5);
    ctx.beginPath(); ctx.ellipse(0, e.s + 4, e.s * 0.7, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  },
  pagoda(ctx, e) {
    const tiers = 4, w = e.s * 0.9, th = e.s * 0.52;
    for (let i = 0; i < tiers; i++) {
      const y = -i * th, tw = w * (1 - i * 0.16);
      fill(ctx, '#e8dcc0'); ctx.fillRect(-tw * 0.32, y - th * 0.62, tw * 0.64, th * 0.62);
      fill(ctx, e.ink);
      ctx.beginPath();
      ctx.moveTo(-tw * 0.62, y - th * 0.6);
      ctx.quadraticCurveTo(0, y - th * 1.25, tw * 0.62, y - th * 0.6);
      ctx.quadraticCurveTo(0, y - th * 0.82, -tw * 0.62, y - th * 0.6);
      ctx.fill();
      fill(ctx, e.accent);
      ctx.fillRect(-3, y - th * 0.5, 6, th * 0.42);
    }
    stroke(ctx, e.accent, 2.4);
    ctx.beginPath(); ctx.moveTo(0, -tiers * th - 2); ctx.lineTo(0, -tiers * th - 14); ctx.stroke();
    fill(ctx, e.accent);
    ctx.beginPath(); ctx.arc(0, -tiers * th - 17, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  },
  pavilion(ctx, e) {
    fill(ctx, e.ink);
    ctx.beginPath();
    ctx.moveTo(-e.s * 0.85, -e.s * 0.55);
    ctx.quadraticCurveTo(0, -e.s * 1.35, e.s * 0.85, -e.s * 0.55);
    ctx.quadraticCurveTo(0, -e.s * 0.82, -e.s * 0.85, -e.s * 0.55);
    ctx.fill();
    stroke(ctx, '#5a4632', 3.4);
    for (const px of [-0.55, -0.18, 0.18, 0.55]) {
      ctx.beginPath(); ctx.moveTo(px * e.s, -e.s * 0.55); ctx.lineTo(px * e.s, e.s * 0.5); ctx.stroke();
    }
    stroke(ctx, e.accent, 2.6);
    ctx.beginPath(); ctx.moveTo(-e.s * 0.62, e.s * 0.18); ctx.lineTo(e.s * 0.62, e.s * 0.18); ctx.stroke();
    fill(ctx, e.accent);
    ctx.beginPath(); ctx.arc(0, -e.s * 0.28, 5, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  },
  bridge(ctx, e) {
    stroke(ctx, e.ink, 5);
    ctx.beginPath();
    ctx.moveTo(-e.s, e.s * 0.3);
    ctx.quadraticCurveTo(0, -e.s * 0.75, e.s, e.s * 0.3);
    ctx.stroke();
    stroke(ctx, e.ink, 3, 0.8);
    ctx.beginPath();
    ctx.moveTo(-e.s, e.s * 0.52);
    ctx.quadraticCurveTo(0, -e.s * 0.42, e.s, e.s * 0.52);
    ctx.stroke();
    stroke(ctx, e.accent, 2.6);
    for (let i = -3; i <= 3; i++) {
      const x = i * e.s * 0.26;
      const y = -e.s * 0.36 + Math.abs(i) * e.s * 0.09;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 11); ctx.stroke();
      fill(ctx, e.accent); ctx.beginPath(); ctx.arc(x, y - 13, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  },
  pine(ctx, e, rng) {
    stroke(ctx, '#4a3826', 4.4);
    ctx.beginPath();
    ctx.moveTo(0, e.s * 0.7);
    ctx.quadraticCurveTo(e.s * 0.16, 0, -e.s * 0.05, -e.s * 0.55);
    ctx.stroke();
    for (let tier = 0; tier < 4; tier++) {
      const y = -e.s * (0.15 + tier * 0.24);
      const spread = e.s * (0.95 - tier * 0.17);
      // Filled needle canopy so the pine reads as foliage, not bare twigs.
      fill(ctx, e.ink, 0.82);
      ctx.beginPath();
      ctx.ellipse(0, y - 2, spread * 0.92, e.s * 0.17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      for (const dir of [-1, 1]) {
        stroke(ctx, e.ink, 2.6);
        ctx.beginPath();
        ctx.moveTo(0, y + 6);
        ctx.quadraticCurveTo(dir * spread * 0.6, y - 6, dir * spread, y + 2);
        ctx.stroke();
        // Needle fans.
        stroke(ctx, e.ink, 1.5, 0.75);
        for (let n = 0; n < 7; n++) {
          const fx = dir * spread * (0.45 + n * 0.09);
          ctx.beginPath();
          ctx.moveTo(fx, y);
          ctx.lineTo(fx + dir * rng.range(2, 7), y + rng.range(6, 12));
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
  },
  rock(ctx, e, rng) {
    fill(ctx, e.ink, 0.72);
    ctx.beginPath();
    const pts = 7;
    for (let i = 0; i <= pts; i++) {
      const ang = (i / pts) * Math.PI * 2;
      const rr = e.s * rng.range(0.55, 0.95);
      const x = Math.cos(ang) * rr, y = Math.sin(ang) * rr * 0.72;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill();
    stroke(ctx, '#22303a', 1.8, 0.6);
    ctx.beginPath(); ctx.moveTo(-e.s * 0.4, -e.s * 0.2); ctx.lineTo(e.s * 0.1, e.s * 0.25); ctx.stroke();
    ctx.globalAlpha = 1;
  },
  plum(ctx, e, rng) {
    stroke(ctx, '#3d2c22', 4);
    ctx.beginPath();
    ctx.moveTo(-e.s, e.s * 0.5);
    ctx.quadraticCurveTo(-e.s * 0.2, -e.s * 0.1, e.s * 0.7, -e.s * 0.55);
    ctx.stroke();
    stroke(ctx, '#3d2c22', 2.4);
    ctx.beginPath();
    ctx.moveTo(-e.s * 0.2, 0);
    ctx.quadraticCurveTo(e.s * 0.2, e.s * 0.25, e.s * 0.75, e.s * 0.1);
    ctx.stroke();
    for (let i = 0; i < 16; i++) {
      const t = rng.next();
      const x = -e.s + t * e.s * 1.7 + rng.range(-9, 9);
      const y = e.s * 0.5 - t * e.s * 1.0 + rng.range(-10, 10);
      fill(ctx, e.accent, 0.92);
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(x + Math.cos(a) * 2.8, y + Math.sin(a) * 2.8, 2.7, 0, Math.PI * 2);
        ctx.fill();
      }
      fill(ctx, '#f6e3a1');
      ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  },
  boat(ctx, e) {
    fill(ctx, '#5a4632');
    ctx.beginPath();
    ctx.moveTo(-e.s, 0); ctx.lineTo(e.s, 0);
    ctx.quadraticCurveTo(e.s * 0.6, e.s * 0.42, 0, e.s * 0.46);
    ctx.quadraticCurveTo(-e.s * 0.6, e.s * 0.42, -e.s, 0);
    ctx.fill();
    stroke(ctx, '#3d2c22', 3);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -e.s * 1.25); ctx.stroke();
    // Sail: the accent pigment is what a recolor forgery swaps.
    fill(ctx, e.accent, 0.92);
    ctx.beginPath();
    ctx.moveTo(2, -e.s * 1.22);
    ctx.quadraticCurveTo(e.s * 0.85, -e.s * 0.7, e.s * 0.62, -e.s * 0.12);
    ctx.lineTo(2, -e.s * 0.12);
    ctx.closePath(); ctx.fill();
    fill(ctx, '#efe3c8', 0.95);
    ctx.beginPath();
    ctx.moveTo(-2, -e.s * 1.05);
    ctx.quadraticCurveTo(-e.s * 0.6, -e.s * 0.6, -e.s * 0.45, -e.s * 0.12);
    ctx.lineTo(-2, -e.s * 0.12);
    ctx.closePath(); ctx.fill();
    stroke(ctx, 'rgba(70,110,108,0.55)', 2);
    ctx.beginPath(); ctx.moveTo(-e.s * 0.8, e.s * 0.58); ctx.lineTo(e.s * 0.8, e.s * 0.58); ctx.stroke();
    ctx.globalAlpha = 1;
  },
  fisher(ctx, e) {
    // Hat, robe, rod and line: small but full of checkable detail.
    fill(ctx, '#c9a45c');
    ctx.beginPath();
    ctx.moveTo(-e.s * 0.55, -e.s * 0.72); ctx.lineTo(e.s * 0.55, -e.s * 0.72);
    ctx.lineTo(0, -e.s * 1.05); ctx.closePath(); ctx.fill();
    fill(ctx, e.ink);
    ctx.beginPath();
    ctx.moveTo(-e.s * 0.34, e.s * 0.7);
    ctx.quadraticCurveTo(-e.s * 0.3, -e.s * 0.5, 0, -e.s * 0.62);
    ctx.quadraticCurveTo(e.s * 0.3, -e.s * 0.5, e.s * 0.34, e.s * 0.7);
    ctx.closePath(); ctx.fill();
    stroke(ctx, e.accent, 3);
    ctx.beginPath(); ctx.moveTo(-e.s * 0.3, -e.s * 0.05); ctx.lineTo(e.s * 0.3, -e.s * 0.05); ctx.stroke();
    stroke(ctx, '#3d2c22', 2.2);
    ctx.beginPath();
    ctx.moveTo(e.s * 0.2, -e.s * 0.3);
    ctx.quadraticCurveTo(e.s * 1.1, -e.s * 0.95, e.s * 1.7, -e.s * 0.8);
    ctx.stroke();
    stroke(ctx, 'rgba(40,50,58,0.7)', 1.2);
    ctx.beginPath(); ctx.moveTo(e.s * 1.7, -e.s * 0.8); ctx.lineTo(e.s * 1.7, e.s * 0.45); ctx.stroke();
    fill(ctx, e.accent);
    ctx.beginPath(); ctx.arc(e.s * 1.7, e.s * 0.1, 3, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  },
  reed(ctx, e, rng) {
    for (let i = -3; i <= 3; i++) {
      stroke(ctx, e.ink, 2);
      ctx.beginPath();
      ctx.moveTo(i * 4, e.s * 0.6);
      ctx.quadraticCurveTo(i * 5, 0, i * 6 + rng.range(-4, 4), -e.s * rng.range(0.7, 1.05));
      ctx.stroke();
      fill(ctx, e.accent, 0.9);
      ctx.beginPath();
      ctx.ellipse(i * 6, -e.s * 0.82, 2.6, 7, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },
  lantern(ctx, e) {
    fill(ctx, '#8a8f8c');
    ctx.fillRect(-3, 0, 6, e.s * 0.9);
    fill(ctx, '#6d726e');
    ctx.fillRect(-e.s * 0.55, -e.s * 0.5, e.s * 1.1, e.s * 0.55);
    fill(ctx, e.accent, 0.95);
    ctx.fillRect(-e.s * 0.34, -e.s * 0.38, e.s * 0.68, e.s * 0.32);
    fill(ctx, e.ink);
    ctx.beginPath();
    ctx.moveTo(-e.s * 0.75, -e.s * 0.5);
    ctx.quadraticCurveTo(0, -e.s * 1.15, e.s * 0.75, -e.s * 0.5);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  },
  crane(ctx, e) {
    fill(ctx, '#fbf6e8');
    ctx.beginPath(); ctx.ellipse(0, 0, e.s * 0.72, e.s * 0.34, -0.15, 0, Math.PI * 2); ctx.fill();
    stroke(ctx, e.ink, 2.6);
    ctx.beginPath();
    ctx.moveTo(-e.s * 0.5, -e.s * 0.1);
    ctx.quadraticCurveTo(-e.s * 1.15, -e.s * 0.75, -e.s * 1.5, -e.s * 0.55);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(e.s * 0.55, -e.s * 0.18);
    ctx.quadraticCurveTo(e.s * 1.0, -e.s * 0.55, e.s * 1.3, -e.s * 0.42);
    ctx.stroke();
    fill(ctx, e.accent);
    ctx.beginPath(); ctx.arc(e.s * 1.32, -e.s * 0.44, 3.6, 0, Math.PI * 2); ctx.fill();
    stroke(ctx, e.ink, 2);
    ctx.beginPath(); ctx.moveTo(-e.s * 0.2, e.s * 0.3); ctx.lineTo(-e.s * 0.75, e.s * 0.72); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, e.s * 0.32); ctx.lineTo(-e.s * 0.45, e.s * 0.8); ctx.stroke();
    ctx.globalAlpha = 1;
  },
  seal(ctx, e, rng) {
    fill(ctx, e.ink, 0.94);
    const w = e.s * 1.5;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -w / 2, w, w, 4);
    ctx.fill();
    // Carved white glyph strokes inside the seal.
    stroke(ctx, e.accent, 2.6);
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 2; col++) {
        const gx = -w / 4 + col * w / 2, gy = -w / 4 + row * w / 2;
        ctx.beginPath();
        ctx.moveTo(gx - 5, gy - 5); ctx.lineTo(gx + 5, gy - 5);
        ctx.moveTo(gx, gy - 6); ctx.lineTo(gx, gy + 6);
        ctx.moveTo(gx - 5, gy + 2); ctx.lineTo(gx + 4, gy + 2);
        if (rng.chance(0.7)) { ctx.moveTo(gx - 4, gy + 6); ctx.lineTo(gx + 5, gy + 6); }
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  },
  inscription(ctx, e, rng) {
    // A column of calligraphy glyphs: stacked stroke clusters.
    stroke(ctx, '#2b2b2b', 2.4);
    for (let g = 0; g < 5; g++) {
      const gy = -e.s * 1.5 + g * e.s * 0.72;
      const strokes = 3 + Math.floor(rng.next() * 3);
      for (let sIdx = 0; sIdx < strokes; sIdx++) {
        const y = gy + rng.range(-7, 7);
        ctx.beginPath();
        if (rng.chance(0.55)) {
          ctx.moveTo(rng.range(-8, -3), y);
          ctx.quadraticCurveTo(0, y + rng.range(-3, 3), rng.range(3, 8), y + rng.range(-2, 4));
        } else {
          const x = rng.range(-6, 6);
          ctx.moveTo(x, gy - 7);
          ctx.quadraticCurveTo(x + rng.range(-3, 3), gy, x + rng.range(-5, 5), gy + 7);
        }
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  },
};

export function paintElement(ctx, e) {
  const painter = PAINTERS[e.kind];
  if (!painter) return;
  ctx.save();
  ctx.translate(e.x, e.y);
  if (e.flip) ctx.scale(-1, 1);
  painter(ctx, e, makeRng(e.seed));
  ctx.restore();
}

export function paintPanel(ctx, elements, seedText) {
  paintPaper(ctx, seedText);
  for (const e of elements) paintElement(ctx, e);
  // Drifting mist bands over the ridges, under the foreground: depth the
  // eye must read through, identical on both panels.
  for (const [y, h, alpha] of [[196, 26, 0.20], [300, 20, 0.16]]) {
    const mist = ctx.createLinearGradient(0, y - h, 0, y + h);
    mist.addColorStop(0, 'rgba(246,236,212,0)');
    mist.addColorStop(0.5, `rgba(246,236,212,${alpha})`);
    mist.addColorStop(1, 'rgba(246,236,212,0)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, y - h, PANEL_W, h * 2);
  }
}

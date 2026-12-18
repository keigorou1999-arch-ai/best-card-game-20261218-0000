// Drawing a stamp: the perforated paper, the denomination, the series' corner shape and its
// engraved motif (heron, lighthouse, fern, comet), and the back of the Postmaster's hidden stamps.
// Each face is drawn once into an offscreen canvas and reused.
import { FONT, PALETTE, SERIES } from './config.js';

const SUPERSAMPLE = 2;
const cache = new Map();

/** Draws `card` face up (or its back) with its top-left at x, y. */
export function drawStamp(ctx, card, x, y, w, h, faceUp = true) {
  const key = `${faceUp ? card.id : 'back'}|${w}x${h}`;
  let sprite = cache.get(key);
  if (!sprite) {
    sprite = document.createElement('canvas');
    sprite.width = Math.ceil((w + 8) * SUPERSAMPLE);
    sprite.height = Math.ceil((h + 8) * SUPERSAMPLE);
    const g = sprite.getContext('2d');
    g.scale(SUPERSAMPLE, SUPERSAMPLE);
    g.translate(4, 4);
    if (faceUp) paintFace(g, card, w, h);
    else paintBack(g, w, h);
    cache.set(key, sprite);
  }
  ctx.drawImage(sprite, x - 4, y - 4, w + 8, h + 8);
}

/** The outline of a perforated stamp: straight corners, half-round notches along each edge. */
export function perforatedPath(g, x, y, w, h, r) {
  const step = r * 3.1;
  const across = Math.max(2, Math.floor((w - 2 * r) / step));
  const down = Math.max(2, Math.floor((h - 2 * r) / step));
  const gapX = w / (across + 1);
  const gapY = h / (down + 1);
  g.beginPath();
  g.moveTo(x, y);
  for (let i = 1; i <= across; i += 1) {
    const cx = x + gapX * i;
    g.lineTo(cx - r, y);
    g.arc(cx, y, r, Math.PI, 0, true);
  }
  g.lineTo(x + w, y);
  for (let i = 1; i <= down; i += 1) {
    const cy = y + gapY * i;
    g.lineTo(x + w, cy - r);
    g.arc(x + w, cy, r, -Math.PI / 2, Math.PI / 2, true);
  }
  g.lineTo(x + w, y + h);
  for (let i = across; i >= 1; i -= 1) {
    const cx = x + gapX * i;
    g.lineTo(cx + r, y + h);
    g.arc(cx, y + h, r, 0, Math.PI, true);
  }
  g.lineTo(x, y + h);
  for (let i = down; i >= 1; i -= 1) {
    const cy = y + gapY * i;
    g.lineTo(x, cy + r);
    g.arc(x, cy, r, Math.PI / 2, -Math.PI / 2, true);
  }
  g.closePath();
}

/** A series' corner mark: a filled triangle, circle, square or five-point star. */
export function drawSeriesShape(g, shape, cx, cy, size, fill) {
  g.fillStyle = fill;
  g.beginPath();
  if (shape === 'triangle') {
    g.moveTo(cx, cy - size * 0.58);
    g.lineTo(cx + size * 0.55, cy + size * 0.42);
    g.lineTo(cx - size * 0.55, cy + size * 0.42);
  } else if (shape === 'circle') {
    g.arc(cx, cy, size * 0.48, 0, Math.PI * 2);
  } else if (shape === 'square') {
    g.rect(cx - size * 0.42, cy - size * 0.42, size * 0.84, size * 0.84);
  } else {
    for (let i = 0; i < 10; i += 1) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? size * 0.56 : size * 0.24;
      g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
  }
  g.closePath();
  g.fill();
}

function paintFace(g, card, w, h) {
  const series = SERIES[card.series];
  const r = Math.max(2.2, h * 0.026);
  g.save();
  g.shadowColor = 'rgba(20, 12, 6, 0.35)';
  g.shadowBlur = 5;
  g.shadowOffsetY = 2;
  perforatedPath(g, 0, 0, w, h, r);
  g.fillStyle = PALETTE.paper;
  g.fill();
  g.restore();

  // The printed frame and its engraved field.
  const m = w * 0.085;
  const fx = m;
  const fy = m;
  const fw = w - m * 2;
  const fh = h - m * 2;
  g.fillStyle = series.tint;
  g.fillRect(fx, fy, fw, fh);
  g.save();
  g.beginPath();
  g.rect(fx, fy, fw, fh);
  g.clip();
  g.strokeStyle = series.ink;
  g.globalAlpha = 0.13;
  g.lineWidth = 0.7;
  for (let yy = fy + 2; yy < fy + fh; yy += 3) {
    g.beginPath();
    g.moveTo(fx, yy);
    g.lineTo(fx + fw, yy);
    g.stroke();
  }
  g.globalAlpha = 1;
  const band = fh * 0.2;
  const art = { x: fx + fw * 0.08, y: fy + fh * 0.3, w: fw * 0.84, h: fh * 0.5 - band * 0.1 };
  if (card.refund) paintRefundArrow(g, art, series.ink);
  else MOTIFS[series.id](g, art, series.ink);
  g.restore();

  g.strokeStyle = series.ink;
  g.lineWidth = Math.max(1.4, w * 0.018);
  g.strokeRect(fx, fy, fw, fh);

  // Bottom band: series name reversed out of the ink.
  g.fillStyle = series.ink;
  g.fillRect(fx, fy + fh - band, fw, band);
  g.fillStyle = PALETTE.paper;
  g.font = `bold ${Math.round(band * 0.56)}px ${FONT.sans}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText((card.refund ? 'REFUND' : series.name).toUpperCase(), fx + fw / 2, fy + fh - band / 2 + 1);

  // Denomination, top left, on a paper plate so it reads at thumbnail size.
  const label = card.refund ? '−3' : String(card.value);
  const numSize = Math.round(fh * 0.34);
  g.font = `bold ${numSize}px ${FONT.serif}`;
  const plateW = Math.max(numSize * 0.78, g.measureText(label).width + numSize * 0.22);
  g.fillStyle = PALETTE.paper;
  g.fillRect(fx, fy, plateW, numSize * 1.02);
  g.strokeStyle = series.ink;
  g.lineWidth = 1;
  g.strokeRect(fx, fy, plateW, numSize * 1.02);
  g.fillStyle = PALETTE.ink;
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  g.fillText(label, fx + plateW / 2, fy + numSize * 0.86);

  // Series mark, top right.
  const markSize = fh * 0.2;
  drawSeriesShape(g, series.shape, fx + fw - markSize * 0.72, fy + markSize * 0.72, markSize, series.ink);
}

function paintBack(g, w, h) {
  const r = Math.max(2.2, h * 0.026);
  g.save();
  g.shadowColor = 'rgba(20, 12, 6, 0.35)';
  g.shadowBlur = 5;
  g.shadowOffsetY = 2;
  perforatedPath(g, 0, 0, w, h, r);
  g.fillStyle = PALETTE.paperShade;
  g.fill();
  g.restore();
  const m = w * 0.1;
  g.save();
  g.beginPath();
  g.rect(m, m, w - m * 2, h - m * 2);
  g.clip();
  g.fillStyle = '#d9cfb8';
  g.fillRect(m, m, w - m * 2, h - m * 2);
  g.strokeStyle = PALETTE.airBlue;
  g.globalAlpha = 0.45;
  g.lineWidth = 0.8;
  for (let k = 0; k < 14; k += 1) {
    g.beginPath();
    for (let xx = m; xx <= w - m; xx += 2) {
      const yy = m + k * ((h - 2 * m) / 13) + Math.sin((xx / w) * Math.PI * 4 + k * 0.8) * 3;
      if (xx === m) g.moveTo(xx, yy);
      else g.lineTo(xx, yy);
    }
    g.stroke();
  }
  g.restore();
  g.strokeStyle = PALETTE.airBlue;
  g.lineWidth = 1.4;
  g.strokeRect(m, m, w - m * 2, h - m * 2);
  g.fillStyle = PALETTE.paperShade;
  g.beginPath();
  g.ellipse(w / 2, h / 2, w * 0.24, h * 0.17, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.fillStyle = PALETTE.airBlue;
  g.font = `bold ${Math.round(h * 0.14)}px ${FONT.serif}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('EP', w / 2, h / 2 + 1);
}

function paintRefundArrow(g, a, ink) {
  const cx = a.x + a.w / 2;
  const cy = a.y + a.h / 2;
  const s = Math.min(a.w, a.h);
  g.strokeStyle = ink;
  g.lineWidth = s * 0.11;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(cx, cy, s * 0.34, Math.PI * 0.15, Math.PI * 1.35);
  g.stroke();
  const ex = cx + Math.cos(Math.PI * 1.35) * s * 0.34;
  const ey = cy + Math.sin(Math.PI * 1.35) * s * 0.34;
  g.fillStyle = ink;
  g.beginPath();
  g.moveTo(ex + s * 0.2, ey - s * 0.02);
  g.lineTo(ex - s * 0.04, ey - s * 0.2);
  g.lineTo(ex - s * 0.06, ey + s * 0.12);
  g.closePath();
  g.fill();
}

/** The engraved picture each series carries, drawn inside box `a` in the series ink. */
const MOTIFS = {
  heron(g, a, ink) {
    const s = Math.min(a.w, a.h);
    const cx = a.x + a.w * 0.46;
    const base = a.y + a.h;
    g.strokeStyle = ink;
    g.fillStyle = ink;
    g.lineCap = 'round';
    // reeds and water
    g.lineWidth = s * 0.03;
    for (let i = 0; i < 4; i += 1) {
      const rx = a.x + a.w * (0.78 + i * 0.05);
      g.beginPath();
      g.moveTo(rx, base);
      g.quadraticCurveTo(rx - s * 0.05, base - s * 0.35, rx - s * 0.02 + i * 2, base - s * (0.55 + i * 0.07));
      g.stroke();
    }
    g.beginPath();
    g.moveTo(a.x, base - s * 0.02);
    g.lineTo(a.x + a.w, base - s * 0.02);
    g.stroke();
    // legs
    g.lineWidth = s * 0.035;
    g.beginPath();
    g.moveTo(cx - s * 0.04, base - s * 0.36);
    g.lineTo(cx - s * 0.08, base);
    g.moveTo(cx + s * 0.04, base - s * 0.36);
    g.lineTo(cx + s * 0.06, base);
    g.stroke();
    // body
    g.beginPath();
    g.ellipse(cx, base - s * 0.46, s * 0.22, s * 0.11, -0.35, 0, Math.PI * 2);
    g.fill();
    // tail
    g.beginPath();
    g.moveTo(cx - s * 0.16, base - s * 0.4);
    g.lineTo(cx - s * 0.3, base - s * 0.3);
    g.lineTo(cx - s * 0.14, base - s * 0.48);
    g.fill();
    // neck
    g.lineWidth = s * 0.06;
    g.beginPath();
    g.moveTo(cx + s * 0.14, base - s * 0.54);
    g.bezierCurveTo(cx + s * 0.28, base - s * 0.66, cx + s * 0.02, base - s * 0.78, cx + s * 0.13, base - s * 0.92);
    g.stroke();
    // head and beak
    g.beginPath();
    g.arc(cx + s * 0.15, base - s * 0.93, s * 0.055, 0, Math.PI * 2);
    g.fill();
    g.lineWidth = s * 0.03;
    g.beginPath();
    g.moveTo(cx + s * 0.19, base - s * 0.93);
    g.lineTo(cx + s * 0.4, base - s * 0.88);
    g.stroke();
  },
  light(g, a, ink) {
    const s = Math.min(a.w, a.h);
    const cx = a.x + a.w * 0.5;
    const base = a.y + a.h;
    const top = base - s * 0.78;
    const halfBase = s * 0.15;
    const halfTop = s * 0.09;
    g.fillStyle = ink;
    g.strokeStyle = ink;
    // beams
    g.globalAlpha = 0.35;
    g.beginPath();
    g.moveTo(cx, top - s * 0.06);
    g.lineTo(a.x, top - s * 0.24);
    g.lineTo(a.x, top + s * 0.1);
    g.closePath();
    g.moveTo(cx, top - s * 0.06);
    g.lineTo(a.x + a.w, top - s * 0.24);
    g.lineTo(a.x + a.w, top + s * 0.1);
    g.closePath();
    g.fill();
    g.globalAlpha = 1;
    // tower with bands
    g.beginPath();
    g.moveTo(cx - halfBase, base - s * 0.08);
    g.lineTo(cx - halfTop, top);
    g.lineTo(cx + halfTop, top);
    g.lineTo(cx + halfBase, base - s * 0.08);
    g.closePath();
    g.lineWidth = s * 0.03;
    g.stroke();
    for (let i = 0; i < 3; i += 1) {
      const y0 = top + (base - s * 0.08 - top) * (0.18 + i * 0.3);
      const y1 = y0 + (base - top) * 0.13;
      const t0 = (y0 - top) / (base - s * 0.08 - top);
      const t1 = (y1 - top) / (base - s * 0.08 - top);
      const w0 = halfTop + (halfBase - halfTop) * t0;
      const w1 = halfTop + (halfBase - halfTop) * t1;
      g.beginPath();
      g.moveTo(cx - w0, y0);
      g.lineTo(cx + w0, y0);
      g.lineTo(cx + w1, y1);
      g.lineTo(cx - w1, y1);
      g.closePath();
      g.fill();
    }
    // lantern room and roof
    g.fillRect(cx - halfTop * 1.3, top - s * 0.03, halfTop * 2.6, s * 0.03);
    g.strokeRect(cx - halfTop * 0.8, top - s * 0.12, halfTop * 1.6, s * 0.09);
    g.beginPath();
    g.moveTo(cx - halfTop, top - s * 0.12);
    g.lineTo(cx, top - s * 0.2);
    g.lineTo(cx + halfTop, top - s * 0.12);
    g.closePath();
    g.fill();
    // rocks and waves
    g.beginPath();
    g.ellipse(cx, base - s * 0.05, s * 0.3, s * 0.07, 0, Math.PI, 0);
    g.fill();
    g.lineWidth = s * 0.025;
    for (let i = 0; i < 3; i += 1) {
      const wy = base - s * 0.01;
      const wx = a.x + i * a.w * 0.36;
      g.beginPath();
      g.arc(wx + s * 0.06, wy, s * 0.06, Math.PI, 0);
      g.stroke();
    }
  },
  fern(g, a, ink) {
    const s = Math.min(a.w, a.h);
    const x0 = a.x + a.w * 0.3;
    const y0 = a.y + a.h;
    const x1 = a.x + a.w * 0.62;
    const y1 = a.y + a.h * 0.02;
    const cx = a.x + a.w * 0.05;
    const cy = a.y + a.h * 0.35;
    const point = (t) => ({
      x: (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1,
      y: (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1,
    });
    g.strokeStyle = ink;
    g.fillStyle = ink;
    g.lineWidth = s * 0.035;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x0, y0);
    g.quadraticCurveTo(cx, cy, x1, y1);
    g.stroke();
    const leaves = 9;
    for (let i = 1; i <= leaves; i += 1) {
      const t = i / (leaves + 1.5);
      const p = point(t);
      const q = point(t + 0.01);
      const ang = Math.atan2(q.y - p.y, q.x - p.x);
      const len = s * 0.3 * (1 - t * 0.7);
      for (const side of [-1, 1]) {
        g.save();
        g.translate(p.x, p.y);
        g.rotate(ang + side * 1.05);
        g.beginPath();
        g.ellipse(len * 0.5, 0, len * 0.5, len * 0.16, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
    }
    // fiddlehead curl at the tip
    g.lineWidth = s * 0.03;
    g.beginPath();
    g.arc(x1 + s * 0.04, y1 + s * 0.03, s * 0.05, Math.PI, Math.PI * 2.6);
    g.stroke();
  },
  comet(g, a, ink) {
    const s = Math.min(a.w, a.h);
    const hx = a.x + a.w * 0.28;
    const hy = a.y + a.h * 0.72;
    g.strokeStyle = ink;
    g.fillStyle = ink;
    g.lineCap = 'round';
    for (let i = 0; i < 6; i += 1) {
      g.lineWidth = s * (0.05 - i * 0.006);
      g.globalAlpha = 1 - i * 0.12;
      const spread = (i - 2.5) * s * 0.045;
      g.beginPath();
      g.moveTo(hx, hy);
      g.quadraticCurveTo(hx + s * 0.35, hy - s * 0.25 + spread, a.x + a.w * 0.98, a.y + a.h * 0.05 + spread * 1.6);
      g.stroke();
    }
    g.globalAlpha = 1;
    g.beginPath();
    g.arc(hx, hy, s * 0.11, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = PALETTE.paper;
    g.beginPath();
    g.arc(hx - s * 0.03, hy - s * 0.03, s * 0.035, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = ink;
    const stars = [[0.08, 0.15], [0.55, 0.85], [0.85, 0.6], [0.15, 0.4], [0.7, 0.3]];
    for (const [sx, sy] of stars) {
      const px = a.x + a.w * sx;
      const py = a.y + a.h * sy;
      const r = s * 0.04;
      g.beginPath();
      g.moveTo(px, py - r * 1.6);
      g.lineTo(px + r * 0.4, py);
      g.lineTo(px, py + r * 1.6);
      g.lineTo(px - r * 0.4, py);
      g.closePath();
      g.fill();
    }
  },
};

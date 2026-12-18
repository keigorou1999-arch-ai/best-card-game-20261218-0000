// Short-lived flourishes over the table: rubber-stamp slams, ink spatter, floating standing
// changes, a shaken counter and the shower of stamps when the match is won.
import { FONT, PALETTE } from './config.js';

export function makeEffects() {
  return { list: [], shake: 0 };
}

/** A rubber stamp slammed onto the table: it drops from large to its size and leaves a spatter. */
export function slamStamp(fx, text, x, y, color, size = 64, rot = -0.14) {
  fx.list.push({ kind: 'slam', text, x, y, color, size, rot, t: 0, life: 99 });
  for (let i = 0; i < 14; i += 1) {
    const a = (i / 14) * Math.PI * 2 + Math.random() * 0.4;
    const v = 140 + Math.random() * 160;
    fx.list.push({ kind: 'ink', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2 + Math.random() * 3, color, t: 0, life: 0.45 });
  }
  fx.shake = Math.max(fx.shake, 7);
}

export function floatText(fx, text, x, y, color) {
  fx.list.push({ kind: 'float', text, x, y, color, t: 0, life: 1.4 });
}

/** Stamps falling across the whole table, for the win screen. */
export function stampShower(fx, cards, width) {
  cards.forEach((card, i) => {
    fx.list.push({ kind: 'fall', card, x: (i / cards.length) * width + Math.random() * 60, y: -140 - Math.random() * 500, vy: 160 + Math.random() * 140, spin: (Math.random() - 0.5) * 2, rot: Math.random() - 0.5, t: 0, life: 99 });
  });
}

export function clearSlams(fx) {
  fx.list = fx.list.filter((e) => e.kind !== 'slam');
}

export function stepEffects(fx, dt) {
  fx.shake *= Math.exp(-dt * 9);
  for (const e of fx.list) {
    e.t += dt;
    if (e.kind === 'ink') {
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.vx *= 0.9;
      e.vy *= 0.9;
    } else if (e.kind === 'fall') {
      e.y += e.vy * dt;
      e.rot += e.spin * dt;
      if (e.y > 900) e.y = -160;
    }
  }
  fx.list = fx.list.filter((e) => e.t < e.life);
}

/** Draws the slams, spatter and floating numbers; falling stamps are drawn by `drawCard`. */
export function drawEffects(ctx, fx, drawCard) {
  for (const e of fx.list) {
    if (e.kind === 'fall') {
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.rot);
      drawCard(e.card, -42, -52, 84, 105);
      ctx.restore();
    }
  }
  for (const e of fx.list) {
    if (e.kind === 'ink') {
      ctx.globalAlpha = Math.max(0, 1 - e.t / e.life) * 0.8;
      ctx.fillStyle = e.color;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else if (e.kind === 'slam') {
      const p = Math.min(1, e.t / 0.16);
      const scale = 2.4 - 1.4 * (1 - Math.pow(1 - p, 3));
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.rot);
      ctx.scale(scale, scale);
      ctx.globalAlpha = 0.25 + 0.65 * p;
      drawRubberStamp(ctx, e.text, e.size, e.color);
      ctx.restore();
      ctx.globalAlpha = 1;
    } else if (e.kind === 'float') {
      const p = e.t / e.life;
      ctx.globalAlpha = Math.min(1, (1 - p) * 2);
      ctx.fillStyle = e.color;
      ctx.font = `bold 34px ${FONT.serif}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(e.text, e.x, e.y - p * 46);
      ctx.globalAlpha = 1;
    }
  }
}

/** A double-ruled rubber stamp impression with its words in capitals, centred on the origin. */
export function drawRubberStamp(ctx, text, size, color) {
  ctx.font = `bold ${size}px ${FONT.sans}`;
  const w = ctx.measureText(text).width + size * 0.8;
  const h = size * 1.35;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = size * 0.07;
  ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.lineWidth = size * 0.03;
  ctx.strokeRect(-w / 2 + size * 0.12, -h / 2 + size * 0.12, w - size * 0.24, h - size * 0.24);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, size * 0.04);
}

export { PALETTE };

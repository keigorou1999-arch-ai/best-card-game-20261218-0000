// Drawing the sorting-office counter: the walnut desk and blotter, the letter with its postage,
// the pile and tray, the ledger of moves, both standing plates, Mr. Pike's cameo and his remarks,
// the hold button and the preview tag over the stamp under your hand.
import { CARD, FONT, LAYOUT, PALETTE, RULES, SERIES, VIEW } from './config.js';
import { drawSeriesShape, drawStamp } from './draw-stamp.js';
import { drawRubberStamp } from './effects.js';
import { RIVAL, YOU } from './rules.js';

export const HOLD_BUTTON = { x: 1034, y: 700, w: 214, h: 62 };

export function drawDesk(ctx, withBlotter = true) {
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // wood grain: long, slightly wavy strokes
  ctx.strokeStyle = PALETTE.woodGrain;
  ctx.lineWidth = 2;
  for (let i = 0; i < 46; i += 1) {
    const y = i * 18 + ((i * 37) % 11);
    ctx.globalAlpha = 0.35 + ((i * 13) % 5) * 0.08;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 40) {
      const yy = y + Math.sin(x * 0.004 + i) * 5 + Math.sin(x * 0.013 + i * 2) * 2;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (!withBlotter) return;
  // the blotter under the play
  const b = { x: 150, y: 222, w: 1110, h: 344 };
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(b.x + 4, b.y + 6, b.w, b.h);
  ctx.fillStyle = PALETTE.blotter;
  ctx.fillRect(b.x, b.y, b.w, b.h);
  ctx.strokeStyle = PALETTE.blotterEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(b.x + 8, b.y + 8, b.w - 16, b.h - 16);
  ctx.fillStyle = PALETTE.leather;
  for (const [cx, cy, sx, sy] of [[b.x, b.y, 1, 1], [b.x + b.w, b.y, -1, 1], [b.x, b.y + b.h, 1, -1], [b.x + b.w, b.y + b.h, -1, -1]]) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + sx * 54, cy);
    ctx.lineTo(cx, cy + sy * 54);
    ctx.closePath();
    ctx.fill();
  }
}

/** The letter on the counter, offset by (dx, dy) while it is carried away. */
export function drawLetter(ctx, match, dx = 0, dy = 0, alpha = 1) {
  const env = LAYOUT.envelope;
  const letter = match.letter;
  const x = env.x + dx;
  const y = env.y + dy;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x + 5, y + 7, env.w, env.h);
  ctx.fillStyle = PALETTE.envelope;
  ctx.fillRect(x, y, env.w, env.h);
  // airmail border
  const stripe = 14;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, env.w, env.h);
  ctx.rect(x + 10, y + 10, env.w - 20, env.h - 20);
  ctx.clip('evenodd');
  for (let i = -20; i < (env.w + env.h) / stripe; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.airRed : PALETTE.airBlue;
    if (i % 4 === 1 || i % 4 === 3) continue;
    ctx.beginPath();
    const ox = x + i * stripe * 2;
    ctx.moveTo(ox, y);
    ctx.lineTo(ox + stripe, y);
    ctx.lineTo(ox + stripe - env.h, y + env.h);
    ctx.lineTo(ox - env.h, y + env.h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // address
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `italic 20px ${FONT.serif}`;
  ctx.fillText(`Letter ${match.letterNumber}`, x + 30, y + 46);
  ctx.font = `italic 30px ${FONT.serif}`;
  ctx.fillText(`To ${letter.to}`, x + 30, y + 166);
  ctx.strokeStyle = PALETTE.inkSoft;
  ctx.lineWidth = 1;
  for (let i = 0; i < 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 30, y + 178 + i * 26);
    ctx.lineTo(x + 250, y + 178 + i * 26);
    ctx.stroke();
  }
  // route
  const route = SERIES[letter.route];
  ctx.font = `bold 15px ${FONT.sans}`;
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('ROUTE', x + 30, y + 80);
  drawSeriesShape(ctx, route.shape, x + 44, y + 103, 22, route.ink);
  ctx.fillStyle = route.ink;
  ctx.font = `bold 20px ${FONT.sans}`;
  ctx.fillText(`${route.name}  +${RULES.routeBonus} if it seals`, x + 62, y + 110);

  // postage box: the one number that matters, large
  const box = { x: x + 30, y: y + 222, w: env.w - 60, h: 52 };
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  ctx.font = `bold 14px ${FONT.sans}`;
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('POSTAGE', box.x + 12, box.y + 21);
  ctx.fillText('PAID', box.x + 112, box.y + 21);
  ctx.fillText('SEALING HITS FOR', box.x + 196, box.y + 21);
  ctx.font = `bold 22px ${FONT.serif}`;
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(String(letter.postage), box.x + 12, box.y + 45);
  ctx.fillText(String(letter.total), box.x + 112, box.y + 45);
  ctx.fillText(`${letter.reward}`, box.x + 196, box.y + 45);
  const due = letter.postage - letter.total;
  ctx.textAlign = 'right';
  ctx.font = `bold 14px ${FONT.sans}`;
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('TO PAY', box.x + box.w - 70, box.y + 32);
  ctx.font = `bold 46px ${FONT.serif}`;
  ctx.fillStyle = due < 0 ? PALETTE.warn : PALETTE.ink;
  ctx.fillText(String(Math.max(0, due)), box.x + box.w - 10, box.y + 44);
  ctx.textAlign = 'left';
  ctx.restore();
}

/** One stamp sprite: squashed across its width while it flips, lifted while it travels. */
export function drawCardSprite(ctx, card, s) {
  const flip = Math.abs(s.face * 2 - 1);
  const faceUp = s.face > 0.5;
  const lift = 1 + s.travel * 0.07;
  const squash = s.land ? Math.sin(s.land * Math.PI) * 0.06 : 0;
  ctx.save();
  ctx.translate(s.x + s.w / 2, s.y + s.h / 2);
  ctx.rotate(s.rot);
  ctx.scale(Math.max(0.04, flip) * lift * (1 + squash), lift * (1 - squash));
  if (s.travel > 0.05) {
    ctx.fillStyle = `rgba(0,0,0,${0.18 * s.travel})`;
    ctx.fillRect(-s.w / 2 + 10, -s.h / 2 + 16, s.w, s.h);
  }
  drawStamp(ctx, card, -s.w / 2, -s.h / 2, Math.round(s.w), Math.round(s.h), faceUp);
  ctx.restore();
}

export function drawPileAndTray(ctx, match) {
  const { w, h } = CARD.rival;
  const d = LAYOUT.deck;
  const back = { id: 'back' };
  const layers = Math.min(5, Math.ceil(match.deck.length / 6));
  for (let i = 0; i < layers; i += 1) drawStamp(ctx, back, d.x - i * 1.5, d.y - i * 2, w, h, false);
  label(ctx, `PILE · ${match.deck.length}`, d.x + w / 2, d.y + h + 22);
  const t = LAYOUT.discard;
  const top = match.discard[match.discard.length - 1];
  ctx.strokeStyle = 'rgba(245,239,224,0.35)';
  ctx.setLineDash([6, 5]);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(t.x, t.y - 20, w, h * 0.6);
  ctx.setLineDash([]);
  if (top) {
    ctx.save();
    ctx.translate(t.x + w / 2, t.y - 20 + h * 0.3);
    ctx.rotate(-0.08);
    drawStamp(ctx, top, -w * 0.4, -h * 0.4, Math.round(w * 0.8), Math.round(h * 0.8), true);
    ctx.restore();
  }
  label(ctx, `TRAY · ${match.discard.length}`, t.x + w / 2, t.y + h * 0.6 + 18);
}

function label(ctx, text, x, y) {
  ctx.font = `bold 14px ${FONT.sans}`;
  ctx.fillStyle = PALETTE.paper;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y);
  ctx.textAlign = 'left';
}

/** The ledger: letters sent by each side and the last moves, newest at the top. */
export function drawLedger(ctx, match) {
  const L = LAYOUT.ledger;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(L.x + 4, L.y + 6, L.w, L.h);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(L.x, L.y, L.w, L.h);
  ctx.strokeStyle = '#c9b8a0';
  ctx.lineWidth = 1;
  for (let yy = L.y + 66; yy < L.y + L.h - 6; yy += 26) {
    ctx.beginPath();
    ctx.moveTo(L.x + 12, yy);
    ctx.lineTo(L.x + L.w - 12, yy);
    ctx.stroke();
  }
  ctx.strokeStyle = PALETTE.airRed;
  ctx.beginPath();
  ctx.moveTo(L.x + 34, L.y + 8);
  ctx.lineTo(L.x + 34, L.y + L.h - 8);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 17px ${FONT.serif}`;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('Counter ledger', L.x + 44, L.y + 28);
  ctx.font = `14px ${FONT.sans}`;
  ctx.fillStyle = PALETTE.inkSoft;
  const you = match.players[YOU];
  const pike = match.players[RIVAL];
  ctx.fillText(`Sent  You ${you.sent} · Pike ${pike.sent}    Holds ${you.holds} · ${pike.holds}`, L.x + 44, L.y + 52);
  ctx.font = `13px ${FONT.sans}`;
  ctx.fillStyle = PALETTE.ink;
  match.log.slice(0, 8).forEach((line, i) => {
    ctx.globalAlpha = 1 - i * 0.09;
    ctx.fillText(clip(ctx, line, L.w - 56), L.x + 44, L.y + 86 + i * 26);
  });
  ctx.globalAlpha = 1;
}

function clip(ctx, text, width) {
  if (ctx.measureText(text).width <= width) return text;
  let t = text;
  while (t.length > 4 && ctx.measureText(t + '…').width > width) t = t.slice(0, -1);
  return t + '…';
}

/** A standing plate: the number large, and one postmark ring per point of standing. */
export function drawStanding(ctx, x, y, title, standing, color, flash) {
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(x + 4, y + 5, 236, 78);
  ctx.fillStyle = flash > 0 ? '#f3d9cf' : PALETTE.paper;
  ctx.fillRect(x, y, 236, 78);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 4, y + 4, 228, 70);
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = `bold 13px ${FONT.sans}`;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(title, x + 14, y + 24);
  ctx.fillStyle = color;
  ctx.font = `bold 44px ${FONT.serif}`;
  ctx.textAlign = 'right';
  ctx.fillText(String(standing), x + 222, y + 62);
  ctx.textAlign = 'left';
  for (let i = 0; i < RULES.startStanding; i += 1) {
    const cx = x + 20 + (i % 8) * 18;
    const cy = y + 42 + Math.floor(i / 8) * 18;
    ctx.beginPath();
    ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = color;
    if (i < standing) {
      ctx.fillStyle = color;
      ctx.fill();
    } else ctx.stroke();
  }
}

/** Mr. Pike's cameo and what he just said. */
export function drawPike(ctx, line) {
  const x = 60;
  const y = 30;
  ctx.fillStyle = PALETTE.paper;
  ctx.beginPath();
  ctx.ellipse(x + 36, y + 46, 36, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x + 36, y + 46, 33, 41, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = PALETTE.ink;
  // shoulders, head in profile, peaked cap, moustache
  ctx.beginPath();
  ctx.ellipse(x + 36, y + 98, 34, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x + 28, y + 58, 16, 22);
  ctx.beginPath();
  ctx.ellipse(x + 37, y + 46, 15, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 50, y + 44);
  ctx.lineTo(x + 57, y + 50);
  ctx.lineTo(x + 50, y + 53);
  ctx.fill();
  ctx.fillRect(x + 20, y + 24, 32, 10);
  ctx.beginPath();
  ctx.moveTo(x + 46, y + 32);
  ctx.lineTo(x + 62, y + 36);
  ctx.lineTo(x + 46, y + 36);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = PALETTE.paper;
  ctx.font = `bold 17px ${FONT.serif}`;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('Mr. Ottoline Pike', x + 84, y + 26);
  ctx.font = `13px ${FONT.sans}`;
  ctx.fillStyle = '#d8ccb6';
  ctx.fillText('Postmaster, Owlpen sorting office', x + 84, y + 44);
  // his remark, on a slip
  const slip = { x: x + 84, y: y + 56, w: 268, h: 52 };
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(slip.x, slip.y, slip.w, slip.h);
  ctx.beginPath();
  ctx.moveTo(slip.x, slip.y + 10);
  ctx.lineTo(slip.x - 10, slip.y + 4);
  ctx.lineTo(slip.x, slip.y + 20);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `italic 14px ${FONT.serif}`;
  wrap(ctx, `“${line}”`, slip.x + 10, slip.y + 17, slip.w - 18, 16);
}

function wrap(ctx, text, x, y, width, lh) {
  const words = text.split(' ');
  let line = '';
  let row = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > width && line) {
      ctx.fillText(line, x, y + row * lh);
      line = word;
      row += 1;
    } else line = test;
  }
  ctx.fillText(line, x, y + row * lh);
}

/** Who is to move, said in a tab above the hand. */
export function drawTurnTab(ctx, text, mine) {
  ctx.font = `bold 16px ${FONT.sans}`;
  const w = ctx.measureText(text).width + 36;
  const x = HOLD_BUTTON.x + HOLD_BUTTON.w - w;
  const y = HOLD_BUTTON.y - 44;
  ctx.fillStyle = mine ? PALETTE.paper : 'rgba(245,239,224,0.6)';
  ctx.fillRect(x, y, w, 30);
  ctx.fillStyle = mine ? PALETTE.airRed : PALETTE.inkSoft;
  ctx.fillRect(x, y, 6, 30);
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2 + 3, y + 16);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

export function drawHoldButton(ctx, armed, enabled) {
  const b = HOLD_BUTTON;
  ctx.globalAlpha = enabled ? 1 : 0.45;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(b.x + 3, b.y + 4, b.w, b.h);
  ctx.fillStyle = armed ? PALETTE.airBlue : PALETTE.paper;
  ctx.fillRect(b.x, b.y, b.w, b.h);
  ctx.strokeStyle = PALETTE.airBlue;
  ctx.lineWidth = 2;
  ctx.strokeRect(b.x + 3, b.y + 3, b.w - 6, b.h - 6);
  ctx.fillStyle = armed ? PALETTE.paper : PALETTE.ink;
  ctx.font = `bold 18px ${FONT.serif}`;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(armed ? 'Pick a stamp to bin' : 'Hold the letter  [H]', b.x + 16, b.y + 27);
  ctx.font = `13px ${FONT.sans}`;
  ctx.fillText(armed ? 'Esc to cancel' : `Bin 1 stamp, draw, −${RULES.holdCost} standing`, b.x + 16, b.y + 47);
  ctx.globalAlpha = 1;
}

/** The tag above a hovered stamp: what it would do to the letter, and whether Pike can answer it. */
export function drawPreviewTag(ctx, sprite, preview, threats, holding) {
  let text;
  let color;
  if (holding) {
    text = 'Bin this stamp';
    color = PALETTE.airBlue;
  } else if (preview.outcome === 'seal') {
    text = `Seals! Pike −${preview.damage}`;
    color = PALETTE.good;
  } else if (preview.outcome === 'over') {
    text = `Over by ${preview.by}: you −${preview.damage}`;
    color = PALETTE.warn;
  } else if (threats.length > 0) {
    text = `Leaves ${preview.remaining} — Pike shows it!`;
    color = PALETTE.warn;
  } else {
    text = `Leaves ${preview.remaining}`;
    color = PALETTE.ink;
  }
  const extra = !holding && preview.paired ? `Pair ×2 = ${preview.value > 0 ? '+' : '−'}${Math.abs(preview.value)}` : '';
  ctx.font = `bold 15px ${FONT.sans}`;
  const w = Math.max(ctx.measureText(text).width, extra ? ctx.measureText(extra).width : 0) + 22;
  const h = extra ? 46 : 28;
  const x = Math.min(VIEW.width - w - 8, Math.max(8, sprite.x + sprite.w / 2 - w / 2));
  const y = sprite.y - h - 10;
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y + h - 4, w, 4);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + 14);
  if (extra) {
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.fillText(extra, x + w / 2, y + 32);
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

/** The cancellation mark across a letter once it is sent or bounced. */
export function drawCancellation(ctx, kind, dx, dy) {
  const env = LAYOUT.envelope;
  ctx.save();
  ctx.translate(env.x + env.w * 0.52 + dx, env.y + env.h * 0.5 + dy);
  ctx.rotate(-0.16);
  ctx.globalAlpha = 0.85;
  const words = { seal: 'SENT', over: 'POSTAGE DUE', void: 'WITHDRAWN' };
  const inks = { seal: PALETTE.airRed, over: PALETTE.cancel, void: PALETTE.inkSoft };
  drawRubberStamp(ctx, words[kind], kind === 'seal' ? 70 : 50, inks[kind]);
  ctx.restore();
}

// The title screen and the two endings: delivered in full (a win) and return to sender (a loss).
import { FONT, PALETTE, RULES, SERIES, VIEW } from './config.js';
import { drawSeriesShape, drawStamp } from './draw-stamp.js';
import { drawDesk } from './draw-table.js';
import { drawRubberStamp } from './effects.js';
import { RIVAL, YOU } from './rules.js';

export const START_BUTTON = { x: 490, y: 618, w: 300, h: 64 };
export const AGAIN_BUTTON = { x: 500, y: 600, w: 280, h: 58 };

const SAMPLE = [
  { id: 'heron-7', series: 0, value: 7 },
  { id: 'light-4', series: 1, value: 4 },
  { id: 'fern-9', series: 2, value: 9 },
  { id: 'comet-refund', series: 3, value: -3, refund: true },
];

export function drawTitle(ctx, time) {
  drawDesk(ctx, false);
  // a large envelope carrying the name
  const env = { x: 150, y: 70, w: 980, h: 300 };
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(env.x + 6, env.y + 8, env.w, env.h);
  ctx.fillStyle = PALETTE.envelope;
  ctx.fillRect(env.x, env.y, env.w, env.h);
  ctx.fillStyle = PALETTE.envelopeFold;
  ctx.beginPath();
  ctx.moveTo(env.x, env.y);
  ctx.lineTo(env.x + env.w / 2, env.y + env.h * 0.42);
  ctx.lineTo(env.x + env.w, env.y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#cdbf9f';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `bold 96px ${FONT.serif}`;
  ctx.fillText('Exact Postage', env.x + env.w / 2, env.y + 210);
  ctx.font = `italic 24px ${FONT.serif}`;
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('A duel of stamps across the counter of the Owlpen sorting office', env.x + env.w / 2, env.y + 256);
  ctx.save();
  ctx.translate(env.x + env.w - 140, env.y + 80);
  ctx.rotate(-0.12);
  ctx.globalAlpha = 0.8;
  drawRubberStamp(ctx, 'OWLPEN', 26, PALETTE.airRed);
  ctx.restore();

  // the four series, each with its shape, colour and motif
  SAMPLE.forEach((card, i) => {
    const x = 210 + i * 232;
    const bob = Math.sin(time * 1.4 + i) * 3;
    ctx.save();
    ctx.translate(x + 64, 470 + bob);
    ctx.rotate((i - 1.5) * 0.05);
    drawStamp(ctx, card, -64, -80, 128, 160, true);
    ctx.restore();
    const s = SERIES[card.series];
    drawSeriesShape(ctx, s.shape, x + 12, 578, 16, s.ink);
    ctx.fillStyle = PALETTE.paper;
    ctx.font = `bold 15px ${FONT.sans}`;
    ctx.textAlign = 'left';
    ctx.fillText(card.refund ? `${s.name} refund −3` : `${s.name} series`, x + 26, 584);
  });

  // how to play, three lines
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.paper;
  ctx.font = `16px ${FONT.sans}`;
  ctx.fillText('Take turns sticking stamps on one letter. Hit the postage exactly to send it: Mr. Pike loses standing.', VIEW.width / 2, 724);
  ctx.fillText('Overpay and you lose the excess. Same series as the stamp below counts double. First to 0 standing loses.', VIEW.width / 2, 748);
  ctx.fillStyle = '#d8ccb6';
  ctx.font = `14px ${FONT.sans}`;
  ctx.fillText(`Mouse: click a stamp · Keys: 1–5 choose, Enter stick, H hold, M mute · Both start at ${RULES.startStanding}`, VIEW.width / 2, 776);

  const b = START_BUTTON;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(b.x + 4, b.y + 5, b.w, b.h);
  ctx.fillStyle = PALETTE.airRed;
  ctx.fillRect(b.x, b.y, b.w, b.h);
  ctx.strokeStyle = PALETTE.paper;
  ctx.lineWidth = 2;
  ctx.strokeRect(b.x + 5, b.y + 5, b.w - 10, b.h - 10);
  ctx.fillStyle = PALETTE.paper;
  ctx.font = `bold 24px ${FONT.serif}`;
  ctx.fillText('Open the counter', b.x + b.w / 2, b.y + 34);
  ctx.font = `13px ${FONT.sans}`;
  ctx.fillText('click or press Enter', b.x + b.w / 2, b.y + 52);
  ctx.textAlign = 'left';
}

/** The ending card over the dimmed counter. `t` is seconds since the match ended. */
export function drawEnding(ctx, match, t, drawBehindCard) {
  const won = match.winner === YOU;
  ctx.fillStyle = `rgba(30, 22, 16, ${Math.min(0.55, t * 1.2)})`;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawBehindCard();
  const rise = Math.max(0, 1 - t / 0.45);
  const card = { x: 340, y: 150 + rise * 420, w: 600, h: 530 };
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(card.x + 6, card.y + 8, card.w, card.h);
  ctx.fillStyle = PALETTE.envelope;
  ctx.fillRect(card.x, card.y, card.w, card.h);
  ctx.strokeStyle = won ? PALETTE.airRed : PALETTE.cancel;
  ctx.lineWidth = 3;
  ctx.strokeRect(card.x + 12, card.y + 12, card.w - 24, card.h - 24);

  const you = match.players[YOU];
  const pike = match.players[RIVAL];
  const cx = card.x + card.w / 2;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = `bold 15px ${FONT.sans}`;
  ctx.fillText(won ? 'THE EVENING’S POST IS YOURS' : 'THE COUNTER IS CLOSED TO YOU', cx, card.y + 52);

  const slam = Math.min(1, Math.max(0, (t - 0.35) / 0.16));
  if (slam > 0) {
    ctx.save();
    ctx.translate(cx, card.y + 124);
    ctx.rotate(-0.07);
    const sc = 2.2 - 1.2 * (1 - Math.pow(1 - slam, 3));
    ctx.scale(sc, sc);
    ctx.globalAlpha = 0.3 + 0.7 * slam;
    drawRubberStamp(ctx, won ? 'DELIVERED IN FULL' : 'RETURN TO SENDER', 40, won ? PALETTE.airRed : PALETTE.cancel);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 64px ${FONT.serif}`;
  ctx.fillText(`${you.standing} – ${pike.standing}`, cx, card.y + 250);
  ctx.font = `14px ${FONT.sans}`;
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('YOUR STANDING  ·  MR. PIKE’S STANDING', cx, card.y + 276);

  ctx.font = `18px ${FONT.serif}`;
  ctx.fillStyle = PALETTE.ink;
  const rows = [
    `Letters sent: you ${you.sent}, Mr. Pike ${pike.sent}`,
    `Overpaid: you ${you.overpaid}, Mr. Pike ${pike.overpaid}   ·   Holds: you ${you.holds}, Mr. Pike ${pike.holds}`,
    match.bestSeal ? `Your best seal: ${match.bestSeal.damage} standing, to ${match.bestSeal.to}` : 'You sealed no letter tonight',
  ];
  rows.forEach((row, i) => ctx.fillText(row, cx, card.y + 320 + i * 28));
  ctx.font = `italic 19px ${FONT.serif}`;
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText(won ? '“Well stamped. I shall need a new ledger.” — Mr. Pike' : '“Exact postage, my friend. Exact.” — Mr. Pike', cx, card.y + 420);

  const b = AGAIN_BUTTON;
  const by = b.y + rise * 420;
  ctx.fillStyle = won ? PALETTE.airRed : PALETTE.airBlue;
  ctx.fillRect(b.x, by, b.w, b.h);
  ctx.strokeStyle = PALETTE.paper;
  ctx.lineWidth = 2;
  ctx.strokeRect(b.x + 5, by + 5, b.w - 10, b.h - 10);
  ctx.fillStyle = PALETTE.paper;
  ctx.font = `bold 21px ${FONT.serif}`;
  ctx.fillText('Another evening  [Enter]', b.x + b.w / 2, by + 36);
  ctx.textAlign = 'left';
}

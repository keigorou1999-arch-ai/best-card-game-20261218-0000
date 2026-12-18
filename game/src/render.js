// Composes one frame: the counter, the letter (or the one being carried off), the stamps in their
// sprites' places, the controls and tags, the flourishes, and the title or ending on top.
import { FONT, LAYOUT, PALETTE, TIMING } from './config.js';
import { drawStamp } from './draw-stamp.js';
import { drawCancellation, drawCardSprite, drawDesk, drawHoldButton, drawLedger, drawLetter, drawPike, drawPileAndTray, drawPreviewTag, drawStanding, drawTurnTab } from './draw-table.js';
import { drawEffects } from './effects.js';
import { SCREEN_OVER, SCREEN_TITLE } from './game.js';
import { letterSlot } from './layout.js';
import { RIVAL, YOU, previewStamp, rivalThreats } from './rules.js';
import { drawEnding, drawTitle } from './screens.js';

const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const drawLoose = (ctx) => (card, x, y, w, h) => drawStamp(ctx, card, x, y, w, h, true);

function drawPairBadge(ctx, x, y) {
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(x, y, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.paper;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 14px ${FONT.sans}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('×2', x, y + 1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

export function renderFrame(ctx, game) {
  if (game.screen === SCREEN_TITLE) {
    drawTitle(ctx, game.time);
    return;
  }
  const m = game.match;
  const v = game.view;
  ctx.save();
  if (game.fx.shake > 0.3) ctx.translate((Math.random() - 0.5) * game.fx.shake, (Math.random() - 0.5) * game.fx.shake);
  drawDesk(ctx);
  drawPike(ctx, m.say);
  drawStanding(ctx, 30, 690, 'YOUR STANDING', m.players[YOU].standing, PALETTE.airRed, v.flash[YOU]);
  drawStanding(ctx, 1014, 30, 'MR. PIKE’S STANDING', m.players[RIVAL].standing, PALETTE.airBlue, v.flash[RIVAL]);
  ctx.fillStyle = '#d8ccb6';
  ctx.font = `bold 13px ${FONT.sans}`;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(`MR. PIKE’S HAND · ${m.players[RIVAL].hand.filter((c) => c.shown).length} ON DISPLAY`, LAYOUT.rivalX, LAYOUT.rivalY - 10);
  drawPileAndTray(ctx, m);

  if (v.away) {
    const p = easeInOut(Math.min(1, v.away.t / TIMING.letterAway));
    const dx = v.away.dir * p * 980;
    const dy = -p * 90;
    const ghost = { letter: v.away.letter, letterNumber: v.away.number };
    drawLetter(ctx, ghost, dx, dy);
    v.away.letter.stamps.forEach((stamp, i) => {
      const slot = letterSlot(i, stamp.card.id);
      drawCardSprite(ctx, stamp.card, { ...slot, x: slot.x + dx, y: slot.y + dy, face: 1, travel: 0 });
    });
    drawCancellation(ctx, v.away.kind, dx, dy);
  } else {
    drawLetter(ctx, m, -(1 - easeOut(v.arrive)) * 900, 0);
  }
  drawLedger(ctx, m);

  // stamps: the letter's, then Pike's, then yours, the hovered one last
  const order = [];
  m.letter.stamps.forEach((s) => order.push(s.card));
  if (v.away) order.length = 0;
  m.players[RIVAL].hand.forEach((c) => order.push(c));
  m.players[YOU].hand.forEach((c) => {
    if (c.id !== v.hover) order.push(c);
  });
  const hovered = m.players[YOU].hand.find((c) => c.id === v.hover);
  if (hovered) order.push(hovered);
  for (const card of order) {
    const s = game.book.sprites.get(card.id);
    if (s && s.delay <= 0) drawCardSprite(ctx, card, s);
  }
  // a pair counts double: mark it on the letter
  if (!v.away) {
    m.letter.stamps.forEach((stamp) => {
      const s = game.book.sprites.get(stamp.card.id);
      if (stamp.paired && s) drawPairBadge(ctx, s.x + s.w - 6, s.y + s.h - 8);
    });
  }

  if (game.screen !== SCREEN_OVER) {
    const mine = m.turn === YOU && !m.pending && !v.away;
    let tab = mine ? (v.holding ? 'Holding: choose the stamp to bin' : 'Your turn — stick a stamp') : 'Mr. Pike is choosing…';
    const kind = m.pending ? m.pending.kind : v.away ? v.away.kind : null;
    if (kind) tab = { seal: 'Letter sent', over: 'Overpaid — postage due', void: 'Letter withdrawn' }[kind];
    drawTurnTab(ctx, tab, mine);
    drawHoldButton(ctx, v.holding, mine);
    if (hovered && mine) {
      const s = game.book.sprites.get(hovered.id);
      const preview = previewStamp(m, hovered);
      const threats = preview.outcome === 'open' ? rivalThreats(m, preview.remaining, hovered.series) : [];
      if (s) drawPreviewTag(ctx, s, preview, threats, v.holding);
    }
  }
  const over = game.screen === SCREEN_OVER;
  drawEffects(ctx, over ? { list: game.fx.list.filter((e) => e.kind !== 'fall') } : game.fx, drawLoose(ctx));
  ctx.restore();
  if (over) {
    // the shower falls between the dimmed counter and the ending card
    drawEnding(ctx, m, game.endT, () => drawEffects(ctx, { list: game.fx.list.filter((e) => e.kind === 'fall') }, drawLoose(ctx)));
  }
}

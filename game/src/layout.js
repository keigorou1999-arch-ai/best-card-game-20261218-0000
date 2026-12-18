// Where every stamp belongs on the counter right now: hand slots, the Postmaster's display, the
// letter, the pile and the tray. The sprites ease toward these places every frame.
import { CARD, LAYOUT, VIEW } from './config.js';
import { RIVAL, YOU } from './rules.js';

/** A small fixed tilt for each stamp, the same every time for the same id. */
export function tiltFor(id, range) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i += 1) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return (((h >>> 0) % 1000) / 1000 - 0.5) * range;
}

export function handSlot(index, count) {
  const { w, h } = CARD.hand;
  const total = count * w + (count - 1) * LAYOUT.handGap;
  const x0 = (VIEW.width - total) / 2;
  const mid = (count - 1) / 2;
  return { x: x0 + index * (w + LAYOUT.handGap), y: LAYOUT.handY + Math.abs(index - mid) * 5, w, h, rot: (index - mid) * 0.025 };
}

export function rivalSlot(index, count) {
  const { w, h } = CARD.rival;
  // Right of Mr. Pike's cameo and remark, left of his standing plate.
  return { x: LAYOUT.rivalX + index * (w + LAYOUT.rivalGap), y: LAYOUT.rivalY, w, h, rot: 0 };
}

/** The n-th stamp stuck on the letter: rows of three in the top-right corner, clear of the address. */
export function letterSlot(index, id) {
  const env = LAYOUT.envelope;
  const { w, h } = CARD.placed;
  const perRow = 3;
  const col = index % perRow;
  const row = Math.floor(index / perRow) % 3;
  return {
    x: env.x + env.w - 22 - w - col * (w + 4) - row * 12,
    y: env.y + 20 + row * 42,
    w,
    h,
    rot: tiltFor(id, 0.16),
  };
}

export function deckSlot() {
  return { x: LAYOUT.deck.x, y: LAYOUT.deck.y, w: CARD.rival.w, h: CARD.rival.h, rot: 0 };
}

export function discardSlot(id) {
  return { x: LAYOUT.discard.x, y: LAYOUT.discard.y, w: CARD.rival.w, h: CARD.rival.h, rot: tiltFor(id, 0.3) };
}

/** Every visible stamp with the place it should be and whether it shows its face. */
export function targetsFor(match, view) {
  const targets = [];
  const you = match.players[YOU].hand;
  you.forEach((card, i) => {
    const slot = handSlot(i, you.length);
    const lifted = view.hover === card.id && match.turn === YOU && !match.pending && match.winner === null;
    targets.push({ card, ...slot, y: slot.y - (lifted ? 26 : 0), faceUp: true, zone: 'hand', index: i });
  });
  const rival = match.players[RIVAL].hand;
  rival.forEach((card, i) => {
    targets.push({ card, ...rivalSlot(i, rival.length), faceUp: Boolean(card.shown), zone: 'rival', index: i });
  });
  if (!view.letterAway) {
    match.letter.stamps.forEach((stamp, i) => {
      targets.push({ card: stamp.card, ...letterSlot(i, stamp.card.id), faceUp: true, zone: 'letter', index: i });
    });
  }
  return targets;
}

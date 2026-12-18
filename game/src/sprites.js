// Stamps in motion: each card has a sprite that slides toward its target with a little lift and
// tilt while it travels, waits its turn when dealt, and flips by squashing across its width.
import { TIMING } from './config.js';
import { deckSlot } from './layout.js';

export function makeSpriteBook() {
  return { sprites: new Map(), dealQueue: 0 };
}

/** Brings every sprite one step closer to its target; new cards start on the pile and are dealt in turn. */
export function stepSprites(book, targets, dt, instant) {
  const seen = new Set();
  const deck = deckSlot();
  for (const t of targets) {
    seen.add(t.card.id);
    let s = book.sprites.get(t.card.id);
    if (!s) {
      s = { x: deck.x, y: deck.y, w: deck.w, h: deck.h, rot: 0, face: 0, delay: 0, travel: 0 };
      if (t.zone === 'hand' || t.zone === 'rival') {
        s.delay = book.dealQueue * TIMING.dealStagger;
        book.dealQueue += 1;
      }
      book.sprites.set(t.card.id, s);
    }
    if (instant) {
      Object.assign(s, { x: t.x, y: t.y, w: t.w, h: t.h, rot: t.rot, face: t.faceUp ? 1 : 0, delay: 0, travel: 0 });
      continue;
    }
    if (s.delay > 0) {
      s.delay -= dt;
      continue;
    }
    const k = 1 - Math.exp(-dt / (TIMING.slide / 4));
    const dx = t.x - s.x;
    const dy = t.y - s.y;
    const wasTravelling = s.travel > 0.12;
    s.travel = Math.min(1, Math.hypot(dx, dy) / 260);
    // landing: a short squash, as a stamp pressed onto paper
    if (wasTravelling && s.travel <= 0.12) s.land = 1;
    s.land = Math.max(0, (s.land || 0) - dt * 5);
    s.x += dx * k;
    s.y += dy * k;
    s.w += (t.w - s.w) * k;
    s.h += (t.h - s.h) * k;
    s.rot += (t.rot - s.rot) * k;
    const kf = 1 - Math.exp(-dt / (TIMING.flip / 4));
    s.face += ((t.faceUp ? 1 : 0) - s.face) * kf;
  }
  for (const id of book.sprites.keys()) if (!seen.has(id)) book.sprites.delete(id);
  book.dealQueue = Math.max(0, book.dealQueue - dt / TIMING.dealStagger);
}

/** True while some sprite is still noticeably on its way. */
export function spritesMoving(book) {
  for (const s of book.sprites.values()) if (s.delay > 0 || s.travel > 0.02) return true;
  return false;
}

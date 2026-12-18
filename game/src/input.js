// Mouse and keyboard: pointer positions mapped onto the logical counter, then turned into the
// controller's verbs (hover, choose a stamp, hold, cancel, start).
import { wakeAudio, toggleMute } from './audio.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, cancel, chooseStamp, startMatch, toggleHold } from './game.js';
import { HOLD_BUTTON } from './draw-table.js';
import { AGAIN_BUTTON, START_BUTTON } from './screens.js';
import { YOU } from './rules.js';

const inside = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

/** The stamp in your hand under the point, topmost first. */
function stampAt(game, p) {
  const hand = game.match.players[YOU].hand;
  const ids = hand.map((c) => c.id);
  if (game.view.hover) ids.push(game.view.hover);
  for (let i = ids.length - 1; i >= 0; i -= 1) {
    const s = game.book.sprites.get(ids[i]);
    if (s && inside(p, { x: s.x, y: s.y, w: s.w, h: s.h + 30 })) return ids[i];
  }
  return null;
}

export function attachInput(canvas, game, toLogical, newSeed) {
  canvas.addEventListener('pointermove', (event) => {
    if (game.screen !== SCREEN_PLAY) return;
    const p = toLogical(event.clientX, event.clientY);
    game.view.hover = stampAt(game, p);
    canvas.style.cursor = game.view.hover || inside(p, HOLD_BUTTON) ? 'pointer' : 'default';
  });
  canvas.addEventListener('pointerdown', (event) => {
    wakeAudio();
    const p = toLogical(event.clientX, event.clientY);
    if (game.screen === SCREEN_TITLE) {
      startMatch(game, newSeed());
      return;
    }
    if (game.screen === SCREEN_OVER) {
      if (game.endT > 0.8 && inside(p, { ...AGAIN_BUTTON, h: AGAIN_BUTTON.h + 10 })) startMatch(game, newSeed());
      return;
    }
    if (inside(p, HOLD_BUTTON)) {
      toggleHold(game);
      return;
    }
    const id = stampAt(game, p);
    if (id) chooseStamp(game, id);
  });
  window.addEventListener('keydown', (event) => {
    wakeAudio();
    const key = event.key.toLowerCase();
    if (key === 'm') {
      toggleMute();
      return;
    }
    if (game.screen === SCREEN_TITLE || game.screen === SCREEN_OVER) {
      if ((key === 'enter' || key === ' ') && (game.screen === SCREEN_TITLE || game.endT > 0.8)) startMatch(game, newSeed());
      return;
    }
    const hand = game.match.players[YOU].hand;
    if (key >= '1' && key <= '9') {
      const card = hand[Number(key) - 1];
      if (card) game.view.hover = card.id;
    } else if (key === 'arrowleft' || key === 'arrowright') {
      const at = hand.findIndex((c) => c.id === game.view.hover);
      const next = at < 0 ? 0 : (at + (key === 'arrowleft' ? -1 : 1) + hand.length) % hand.length;
      game.view.hover = hand[next].id;
    } else if ((key === 'enter' || key === ' ') && game.view.hover) {
      chooseStamp(game, game.view.hover);
      event.preventDefault();
    } else if (key === 'h') toggleHold(game);
    else if (key === 'escape') cancel(game);
  });
}

export { START_BUTTON };

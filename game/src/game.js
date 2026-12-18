// The match controller: which screen is up, your clicks and keys turned into moves, Mr. Pike's
// thinking pause, and the beats after a letter is finished (the slam, the pause, the letter carried
// off and a new one slid in).
import { LAYOUT, TIMING, VIEW } from './config.js';
import { playSound } from './audio.js';
import { clearSlams, floatText, makeEffects, slamStamp, stampShower, stepEffects } from './effects.js';
import { targetsFor } from './layout.js';
import { chooseRivalMove } from './opponent.js';
import { RIVAL, YOU, clearLetter, holdLetter, newMatch, playStamp } from './rules.js';
import { makeSpriteBook, spritesMoving, stepSprites } from './sprites.js';
import { PALETTE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

const PLATE = { [YOU]: { x: 148, y: 668 }, [RIVAL]: { x: 1128, y: 22 } };

export function makeGame() {
  return { screen: SCREEN_TITLE, time: 0, match: null, book: makeSpriteBook(), fx: makeEffects(), view: freshView(), endT: 0 };
}

function freshView() {
  return { hover: null, holding: false, letterAway: false, away: null, arrive: 1, resolveT: 0, rivalT: 0, flash: [0, 0] };
}

export function startMatch(game, seed) {
  game.match = newMatch(seed);
  game.book = makeSpriteBook();
  game.fx = makeEffects();
  game.view = freshView();
  game.view.arrive = 0;
  game.screen = SCREEN_PLAY;
  game.endT = 0;
  playSound('deal');
}

function yourTurn(game) {
  const m = game.match;
  return game.screen === SCREEN_PLAY && m.turn === YOU && !m.pending && m.winner === null && !game.view.away;
}

/** You chose a stamp: stick it on the letter, or bin it if you are holding. */
export function chooseStamp(game, cardId) {
  if (!yourTurn(game)) return;
  if (game.view.holding) {
    if (holdLetter(game.match, YOU, cardId)) {
      game.view.holding = false;
      game.view.flash[YOU] = 0.4;
      floatText(game.fx, `−1`, PLATE[YOU].x, PLATE[YOU].y, PALETTE.warn);
      playSound('hold');
    }
    return;
  }
  const result = playStamp(game.match, YOU, cardId);
  if (result) afterPlay(game, YOU, result);
}

export function toggleHold(game) {
  if (!yourTurn(game)) return;
  game.view.holding = !game.view.holding;
}

export function cancel(game) {
  game.view.holding = false;
}

function afterPlay(game, who, result) {
  playSound('slide');
  game.view.hover = null;
  setTimeoutBeat(game, () => playSound('thunk'));
  const m = game.match;
  if (m.pending) game.view.resolveT = 0;
}

/** A sound that lands as the stamp reaches the letter. */
function setTimeoutBeat(game, fn) {
  game.view.beats = (game.view.beats || []).concat([{ t: TIMING.slide * 0.8, fn }]);
}

export function updateGame(game, dt) {
  game.time += dt;
  stepEffects(game.fx, dt);
  if (game.screen === SCREEN_TITLE || !game.match) return;
  const m = game.match;
  const v = game.view;
  v.flash = v.flash.map((f) => Math.max(0, f - dt));
  v.arrive = Math.min(1, v.arrive + dt / TIMING.letterAway);
  v.beats = (v.beats || []).filter((b) => {
    b.t -= dt;
    if (b.t <= 0) b.fn();
    return b.t > 0;
  });
  stepSprites(game.book, targetsFor(m, v), dt, false);

  if (game.screen === SCREEN_OVER) {
    game.endT += dt;
    return;
  }

  if (v.away) {
    v.away.t += dt;
    if (v.away.t >= TIMING.letterAway) {
      v.away = null;
      v.letterAway = false;
      if (m.winner !== null) endMatch(game);
      else v.arrive = 0;
    }
    return;
  }

  if (m.pending) {
    if (v.resolveT === 0) announce(game);
    v.resolveT += dt;
    if (v.resolveT >= TIMING.resolvePause + TIMING.slide) carryLetterAway(game);
    return;
  }

  if (m.turn === RIVAL && !spritesMoving(game.book) && v.arrive >= 1) {
    v.rivalT += dt;
    if (v.rivalT >= TIMING.rivalThink) {
      v.rivalT = 0;
      rivalMoves(game);
    }
  }
}

function rivalMoves(game) {
  const m = game.match;
  const move = chooseRivalMove(m);
  m.say = move.line;
  if (move.kind === 'hold') {
    holdLetter(m, RIVAL, move.card.id);
    game.view.flash[RIVAL] = 0.4;
    floatText(game.fx, '−1', PLATE[RIVAL].x, PLATE[RIVAL].y + 90, PALETTE.warn);
    playSound('hold');
  } else {
    const result = playStamp(m, RIVAL, move.card.id);
    if (result) afterPlay(game, RIVAL, result);
  }
}

/** The slam and the standing change, once the finishing stamp has landed. */
function announce(game) {
  const m = game.match;
  const p = m.pending;
  const env = LAYOUT.envelope;
  game.view.resolveT = 0.0001;
  const hit = p.kind === 'seal' ? 1 - p.who : p.who;
  const at = PLATE[hit];
  if (p.kind === 'void') {
    slamStamp(game.fx, 'WITHDRAWN', env.x + env.w * 0.52, env.y + env.h * 0.5, PALETTE.inkSoft, 50);
    playSound('due');
    return;
  }
  setTimeoutBeat(game, () => {
    slamStamp(game.fx, p.kind === 'seal' ? 'SENT' : 'POSTAGE DUE', env.x + env.w * 0.52, env.y + env.h * 0.5, p.kind === 'seal' ? PALETTE.airRed : PALETTE.cancel, p.kind === 'seal' ? 70 : 50);
    floatText(game.fx, `−${p.damage}`, at.x, hit === RIVAL ? at.y + 90 : at.y, PALETTE.warn);
    game.view.flash[hit] = 0.6;
    playSound(p.kind === 'seal' ? 'bell' : 'due');
    if (p.kind === 'seal' && p.who === YOU) m.say = 'Hm. Sent, and fairly. Next letter.';
    if (p.kind === 'over' && p.who === YOU) m.say = 'Overpaid! The counter thanks you.';
  });
}

function carryLetterAway(game) {
  const m = game.match;
  const kind = m.pending.kind;
  const who = m.pending.who;
  clearSlams(game.fx);
  game.view.away = { t: 0, kind, letter: m.letter, number: m.letterNumber, dir: kind === 'seal' ? 1 : -1, who };
  game.view.letterAway = true;
  game.view.resolveT = 0;
  clearLetter(m);
  playSound('slide');
}

function endMatch(game) {
  const m = game.match;
  game.screen = SCREEN_OVER;
  game.endT = 0;
  if (m.winner === YOU) {
    const shower = [];
    for (let i = 0; i < 18; i += 1) shower.push(m.deck[i % Math.max(1, m.deck.length)] || m.discard[i % Math.max(1, m.discard.length)]);
    stampShower(game.fx, shower.filter(Boolean), VIEW.width);
    playSound('win');
  } else playSound('lose');
}

/** Snaps every sprite to its place, for screenshots. */
export function settleSprites(game) {
  game.view.arrive = 1;
  stepSprites(game.book, targetsFor(game.match, game.view), 0, true);
}

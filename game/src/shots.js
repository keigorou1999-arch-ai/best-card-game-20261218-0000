// The screenshot scenes behind ?shot=title|table|win|loss. Each plays the real rules forward from a
// seeded match, your side steered by a simple autopilot and Mr. Pike by his own choices, then
// stops on the frame: the same seed always gives the same picture.
import { chooseRivalMove } from './opponent.js';
import { RIVAL, YOU, clearLetter, holdLetter, playStamp, previewStamp, rivalThreats } from './rules.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, settleSprites, startMatch, updateGame } from './game.js';
import { stampShower } from './effects.js';
import { VIEW } from './config.js';

/** Your side's autopilot: seal when it can, avoid overpaying and the remainders Pike shows. */
export function autopilotMove(match) {
  const hand = match.players[YOU].hand;
  let best = null;
  let bestScore = -Infinity;
  for (const card of hand) {
    const p = previewStamp(match, card);
    let score = p.outcome === 'seal' ? 100 + p.damage : p.outcome === 'over' ? -p.damage * 1.3 - 0.6 : 0;
    if (p.outcome === 'open') score -= rivalThreats(match, p.remaining, card.series).length * 5 + (p.remaining <= 9 ? 1 : 0) - card.value * 0.05;
    score += match.rng.next() * 0.4;
    if (score > bestScore) {
      bestScore = score;
      best = { kind: 'play', card };
    }
  }
  if (bestScore < -2.2) return { kind: 'hold', card: hand.slice().sort((a, b) => b.value - a.value)[0] };
  return best;
}

function step(match) {
  if (match.pending) {
    clearLetter(match);
    return;
  }
  const move = match.turn === YOU ? autopilotMove(match) : chooseRivalMove(match);
  if (match.turn === RIVAL) match.say = move.line;
  if (move.kind === 'play') playStamp(match, match.turn, move.card.id);
  else holdLetter(match, match.turn, move.card.id);
}

/** A mid-match frame: your turn, a few stamps on the letter, a stamp lifted with its preview. */
function tableScene(game) {
  for (let seed = 7; seed < 400; seed += 1) {
    startMatch(game, seed);
    const m = game.match;
    for (let n = 0; n < 60 && m.winner === null; n += 1) {
      const ready = m.turn === YOU && !m.pending && m.letter.stamps.length >= 3 && m.letterNumber >= 2 && m.players[YOU].standing > m.players[RIVAL].standing;
      if (ready) {
        const hand = m.players[YOU].hand;
        const sealer = hand.find((c) => previewStamp(m, c).outcome === 'seal');
        const pairs = m.letter.stamps.some((s) => s.paired);
        if (sealer && pairs) {
          m.say = rivalLineFor(m);
          game.view.hover = sealer.id;
          settleSprites(game);
          return;
        }
      }
      step(m);
    }
  }
}

function rivalLineFor(m) {
  const due = m.letter.postage - m.letter.total;
  return `That leaves ${due}. I doubt you carry a ${due}.`;
}

function endingScene(game, wantWin) {
  for (let seed = 11; seed < 600; seed += 1) {
    startMatch(game, seed);
    const m = game.match;
    for (let n = 0; n < 400 && m.winner === null; n += 1) step(m);
    // the ending is a seal by the winner, not a bust or a hold
    const sealedByWinner = m.pending && m.pending.kind === 'seal' && m.pending.who === m.winner;
    if (m.winner === (wantWin ? YOU : RIVAL) && m.letterNumber >= 4 && sealedByWinner) {
      if (m.pending) clearLetter(m);
      game.screen = SCREEN_OVER;
      game.endT = 3;
      settleSprites(game);
      if (wantWin) {
        const cards = m.deck.concat(m.discard).slice(0, 18);
        stampShower(game.fx, cards, VIEW.width);
        for (let i = 0; i < 40; i += 1) updateGame(game, 1 / 30);
      }
      return;
    }
  }
}

/** Sets the game up for the named scene; returns false for an unknown one. */
export function stageShot(game, name) {
  if (name === 'title') {
    game.screen = SCREEN_TITLE;
    game.time = 0.6;
    return true;
  }
  if (name === 'table') {
    tableScene(game);
    game.screen = SCREEN_PLAY;
    return true;
  }
  if (name === 'win' || name === 'loss') {
    endingScene(game, name === 'win');
    return true;
  }
  return false;
}

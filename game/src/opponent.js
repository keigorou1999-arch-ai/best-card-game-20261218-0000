// Mr. Ottoline Pike, Postmaster: how he picks a stamp, and what he says about it.
//
// He knows his own hand, the letter and the discard tray, never your hand. He always seals when he
// can (route series first), never overpays while another stamp keeps the letter open, and otherwise
// leaves the remainder you are least likely to hit, counting the stamps he has not seen.
import { RULES } from './config.js';
import { RIVAL, YOU, previewStamp } from './rules.js';

/** The stamps the Postmaster cannot see: the pile and your hand. */
function unseenStamps(match) {
  return match.deck.concat(match.players[YOU].hand);
}

/** Chance that a hand of `handSize` drawn from `pool` holds a stamp worth exactly `remaining` on `topSeries`. */
function chanceToSeal(pool, remaining, topSeries, handSize) {
  if (pool.length === 0) return 0;
  const hits = pool.filter((card) => (card.series === topSeries ? card.value * 2 : card.value) === remaining).length;
  return 1 - Math.pow(1 - hits / pool.length, handSize);
}

/** Chance that every stamp in such a hand overpays, forcing a bust or a hold. */
function chanceStuck(pool, remaining, topSeries, handSize) {
  if (pool.length === 0) return 0;
  const busts = pool.filter((card) => (card.series === topSeries ? card.value * 2 : card.value) > remaining).length;
  return Math.pow(busts / pool.length, handSize);
}

/** Scores every play and hold open to the Postmaster and returns the best, with his reasoning. */
export function chooseRivalMove(match) {
  const hand = match.players[RIVAL].hand;
  const letter = match.letter;
  const pool = unseenStamps(match);
  const options = [];
  for (const card of hand) {
    const result = previewStamp(match, card);
    let score;
    if (result.outcome === 'seal') score = 100 + result.damage;
    else if (result.outcome === 'over') score = -result.damage * 1.3 - 0.6;
    else {
      const seal = chanceToSeal(pool, result.remaining, card.series, RULES.handSize);
      const stuck = chanceStuck(pool, result.remaining, card.series, RULES.handSize);
      score = -seal * (letter.reward + 1) + stuck * letter.reward * 0.7;
      if (card.refund) score -= 0.6; // a refund is worth keeping for a tight spot
      score += card.value * 0.03; // shed big stamps while the letter can take them
      result.seal = seal;
    }
    score += match.rng.next() * 0.8; // he is a sharp clerk, not a perfect one
    options.push({ kind: 'play', card, result, score });
  }
  const binnable = hand.slice().sort((a, b) => b.value - a.value)[0];
  options.push({ kind: 'hold', card: binnable, score: -RULES.holdCost - 1.2 });
  options.sort((a, b) => b.score - a.score);
  const best = options[0];
  return { ...best, line: rivalLine(best, letter) };
}

function rivalLine(move, letter) {
  if (move.kind === 'hold') return 'I shall hold this one. A penny well spent.';
  const r = move.result;
  if (r.outcome === 'seal') return r.route ? `Sealed, and on the route. That is ${r.damage} off you.` : `Exactly ${letter.postage}. Sealed — ${r.damage} off your standing.`;
  if (r.outcome === 'over') return `Over by ${r.by}. Cheaper than letting you seal it.`;
  if (r.paired) return `A pair counts double. ${r.remaining} left to pay.`;
  if (r.remaining > 18) return `${r.remaining} still to pay. Plenty of paper left on this one.`;
  if (r.seal < 0.25 && r.remaining <= 9) return `That leaves ${r.remaining}. I doubt you carry a ${r.remaining}.`;
  return `${r.remaining} left. Mind what I keep on display.`;
}

// The stamp sheet and the letter sack: what cards exist, and how they are shuffled and drawn.
import { LETTERS, RULES, SERIES } from './config.js';
import { shuffle } from './rng.js';

/** Forty stamps: each series has denominations 1 to 9 and one Refund stamp worth −3. */
export function buildStampSheet() {
  const stamps = [];
  SERIES.forEach((series, s) => {
    for (let value = 1; value <= 9; value += 1) stamps.push({ id: `${series.id}-${value}`, series: s, value, refund: false });
    stamps.push({ id: `${series.id}-refund`, series: s, value: RULES.refundValue, refund: true });
  });
  return stamps;
}

/** Every letter once, each given a route series; shuffled into the sack. */
export function buildLetterSack(rng) {
  const sack = LETTERS.map((letter, index) => ({ ...letter, id: `letter-${index}`, route: rng.int(SERIES.length) }));
  return shuffle(sack, rng);
}

/** Takes the top stamp, turning the discard tray over into a fresh pile when the pile runs out. */
export function drawStamp(match) {
  if (match.deck.length === 0) {
    if (match.discard.length === 0) return null;
    match.deck = shuffle(match.discard, match.rng);
    match.discard = [];
    match.log.unshift('The tray is turned over into a fresh pile.');
  }
  return match.deck.pop();
}

/** The next letter from the sack, refilling it once every letter has crossed the counter. */
export function drawLetter(match) {
  if (match.sack.length === 0) match.sack = buildLetterSack(match.rng);
  return match.sack.pop();
}

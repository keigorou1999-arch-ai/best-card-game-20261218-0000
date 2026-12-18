// The rules of Exact Postage, as pure changes to a match: nothing here draws or waits.
//
// Two players take turns sticking one stamp on a shared letter. A stamp of the same series as the
// stamp below it counts double (a pair). Bring the total to exactly the postage and the letter is
// sent: the other side loses the letter's reward in standing (+2 when the sealing stamp is from the
// letter's route series). Go over and the postage is due on you: you lose the excess yourself, at
// most the reward. Instead of playing you may hold the letter: discard a stamp, draw, and pay 1
// standing; two holds in a row withdraw the letter unsent.
import { RULES, SERIES } from './config.js';
import { buildLetterSack, buildStampSheet, drawLetter, drawStamp } from './deck.js';
import { makeRng, shuffle } from './rng.js';

export const YOU = 0;
export const RIVAL = 1;

export function newMatch(seed) {
  const rng = makeRng(seed);
  const match = {
    rng,
    seed,
    deck: shuffle(buildStampSheet(), rng),
    discard: [],
    sack: [],
    players: [
      { name: 'You', standing: RULES.startStanding, hand: [], sent: 0, overpaid: 0, holds: 0 },
      { name: 'Mr. Pike', standing: RULES.startStanding, hand: [], sent: 0, overpaid: 0, holds: 0 },
    ],
    letter: null,
    turn: YOU,
    pending: null,
    winner: null,
    letterNumber: 0,
    bestSeal: null,
    log: [],
    say: 'Evening. Exact postage only at this counter.',
  };
  match.sack = buildLetterSack(rng);
  for (let i = 0; i < RULES.handSize; i += 1) {
    match.players[YOU].hand.push(drawStamp(match));
    match.players[RIVAL].hand.push(drawStamp(match));
  }
  revealRivalStamps(match);
  openLetter(match, YOU);
  return match;
}

/** Puts a fresh letter on the counter; `leader` sticks the first stamp. */
export function openLetter(match, leader) {
  match.letter = { ...drawLetter(match), stamps: [], total: 0 };
  match.letterNumber += 1;
  match.turn = leader;
  match.log.unshift(`Letter ${match.letterNumber} for ${match.letter.to}: ${match.letter.postage} due, ${SERIES[match.letter.route].name} route.`);
}

/** What a stamp is worth on this letter right now: doubled when it pairs the series of the stamp below. */
export function appliedValue(card, letter) {
  const top = letter.stamps[letter.stamps.length - 1];
  const paired = top !== undefined && top.card.series === card.series;
  return { value: paired ? card.value * 2 : card.value, paired };
}

/** What would happen if `card` went on the letter now, without changing anything. */
export function previewStamp(match, card) {
  const letter = match.letter;
  const { value, paired } = appliedValue(card, letter);
  const total = Math.max(0, letter.total + value);
  const route = card.series === letter.route;
  if (total === letter.postage) return { outcome: 'seal', value, paired, total, damage: letter.reward + (route ? RULES.routeBonus : 0), route };
  // Overpaying forfeits the excess, never more than the letter's reward.
  if (total > letter.postage) return { outcome: 'over', value, paired, total, damage: Math.min(letter.reward, total - letter.postage), by: total - letter.postage, route };
  return { outcome: 'open', value, paired, total, remaining: letter.postage - total, route };
}

/** Sticks a stamp from `who`'s hand on the letter and settles what it causes. */
export function playStamp(match, who, cardId) {
  const player = match.players[who];
  const index = player.hand.findIndex((card) => card.id === cardId);
  if (index < 0 || match.pending || match.winner !== null || match.turn !== who) return null;
  const card = player.hand[index];
  const result = previewStamp(match, card);
  player.hand.splice(index, 1);
  card.shown = false;
  match.letter.stamps.push({ card, value: result.value, paired: result.paired, by: who });
  match.letter.total = result.total;
  match.letter.lastWasHold = false;
  refillHand(match, who);
  const sign = result.value < 0 ? '−' : '+';
  const label = `${player.name} ${card.refund ? 'refund' : SERIES[card.series].name + ' ' + card.value}${result.paired ? ' (pair)' : ''}: ${sign}${Math.abs(result.value)} → ${result.total}`;
  match.log.unshift(label);
  if (result.outcome === 'seal') {
    const other = match.players[1 - who];
    other.standing = Math.max(0, other.standing - result.damage);
    player.sent += 1;
    if (who === YOU && (match.bestSeal === null || result.damage > match.bestSeal.damage)) match.bestSeal = { damage: result.damage, to: match.letter.to };
    match.pending = { kind: 'seal', who, damage: result.damage, route: result.route };
    match.log.unshift(`Sent to ${match.letter.to}! ${other.name} −${result.damage}${result.route ? ' (route bonus)' : ''}.`);
  } else if (result.outcome === 'over') {
    player.standing = Math.max(0, player.standing - result.damage);
    player.overpaid += 1;
    match.pending = { kind: 'over', who, damage: result.damage, by: result.by };
    match.log.unshift(`Over by ${result.by}. Postage due: ${player.name} −${result.damage}.`);
  } else {
    match.turn = 1 - who;
  }
  settleWinner(match);
  return result;
}

/** Holds the letter: `who` discards one stamp, draws a new one and pays the hold cost in standing. */
export function holdLetter(match, who, cardId) {
  const player = match.players[who];
  const index = player.hand.findIndex((card) => card.id === cardId);
  if (index < 0 || match.pending || match.winner !== null || match.turn !== who) return null;
  const [card] = player.hand.splice(index, 1);
  card.shown = false;
  match.discard.push(card);
  player.standing = Math.max(0, player.standing - RULES.holdCost);
  player.holds += 1;
  refillHand(match, who);
  match.log.unshift(`${player.name} holds the letter, binning a ${card.refund ? 'refund' : card.value} (−${RULES.holdCost}).`);
  if (match.letter.lastWasHold) {
    // Two holds in a row: nobody will pay it, so the letter is withdrawn unsent.
    match.pending = { kind: 'void', who, damage: 0 };
    match.log.unshift(`Both held: the letter to ${match.letter.to} is withdrawn.`);
  } else match.turn = 1 - who;
  match.letter.lastWasHold = true;
  settleWinner(match);
  return card;
}

/** Clears a sent or bounced letter off the counter; the side that did not finish it leads the next. */
export function clearLetter(match) {
  if (!match.pending) return;
  for (const stamp of match.letter.stamps) match.discard.push(stamp.card);
  const leader = 1 - match.pending.who;
  match.pending = null;
  if (match.winner === null) openLetter(match, leader);
}

function refillHand(match, who) {
  const hand = match.players[who].hand;
  while (hand.length < RULES.handSize) {
    const card = drawStamp(match);
    if (card === null) break;
    hand.push(card);
  }
  if (who === RIVAL) revealRivalStamps(match);
}

/** Keeps exactly RULES.rivalShown of the Postmaster's stamps face up, turning new ones at random. */
function revealRivalStamps(match) {
  const hand = match.players[RIVAL].hand;
  let shown = hand.filter((card) => card.shown).length;
  while (shown < Math.min(RULES.rivalShown, hand.length)) {
    const hidden = hand.filter((card) => !card.shown);
    match.rng.pick(hidden).shown = true;
    shown += 1;
  }
}

function settleWinner(match) {
  if (match.players[YOU].standing <= 0) match.winner = RIVAL;
  else if (match.players[RIVAL].standing <= 0) match.winner = YOU;
}

/** The Postmaster's face-up stamps that would seal the letter if `remaining` were left with `topSeries` on top. */
export function rivalThreats(match, remaining, topSeries) {
  return match.players[RIVAL].hand.filter((card) => card.shown && (topSeries === card.series ? card.value * 2 : card.value) === remaining);
}

// Every number and colour the game is tuned by, in one place.

/** The logical canvas: everything is laid out on this grid, then scaled to fit the window. */
export const VIEW = { width: 1280, height: 800 };

export const RULES = {
  startStanding: 12,
  handSize: 5,
  /** Standing it costs to hold the letter: discard one stamp and draw instead of playing. */
  holdCost: 1,
  /** Extra damage when the stamp that seals a letter is from the letter's route series. */
  routeBonus: 2,
  /** How many of the Postmaster's stamps lie face up on his side of the counter. */
  rivalShown: 2,
  refundValue: -3,
};

/** The four stamp series: each told apart by colour, corner shape and engraved motif. */
export const SERIES = [
  { id: 'heron', name: 'Heron', shape: 'triangle', ink: '#2c5a8a', tint: '#dfe7ee' },
  { id: 'light', name: 'Lighthouse', shape: 'circle', ink: '#ad3528', tint: '#f1dfd6' },
  { id: 'fern', name: 'Fern', shape: 'square', ink: '#3b7036', tint: '#e0e9d6' },
  { id: 'comet', name: 'Comet', shape: 'star', ink: '#b07a14', tint: '#f3e7c8' },
];

/** The letters that cross the counter: postage due, the route series and what delivery costs the other side. */
export const LETTERS = [
  { to: 'Wexmoor', postage: 15, reward: 3 },
  { to: 'Port Ilsa', postage: 17, reward: 3 },
  { to: 'Calder Fen', postage: 18, reward: 3 },
  { to: 'Brannock', postage: 19, reward: 3 },
  { to: 'Saltmarsh Row', postage: 21, reward: 4 },
  { to: 'Hollin Quay', postage: 22, reward: 4 },
  { to: 'Ambery', postage: 23, reward: 4 },
  { to: 'Tessel Lock', postage: 24, reward: 4 },
  { to: 'Gorrow Heath', postage: 26, reward: 5 },
  { to: 'Little Vane', postage: 27, reward: 5 },
  { to: 'Owlpen Cross', postage: 29, reward: 5 },
  { to: 'Marrowby', postage: 31, reward: 5 },
];

export const PALETTE = {
  wood: '#5f4130',
  woodGrain: '#523727',
  woodLight: '#6e4c37',
  blotter: '#3f5b58',
  blotterEdge: '#2b3f3d',
  leather: '#2e2620',
  paper: '#f5efe0',
  paperShade: '#e4dbc6',
  envelope: '#efe5cf',
  envelopeFold: '#e2d6bb',
  airRed: '#b0382d',
  airBlue: '#2d4c86',
  ink: '#2a2420',
  inkSoft: '#5c5047',
  cancel: '#3b3550',
  gold: '#c69b45',
  warn: '#b0382d',
  good: '#3b7036',
};

export const FONT = {
  serif: 'Georgia, "Iowan Old Style", "Times New Roman", serif',
  sans: '"Gill Sans", "Trebuchet MS", "Helvetica Neue", Arial, sans-serif',
};

/** Card sizes on the table, in logical pixels. */
export const CARD = {
  hand: { w: 128, h: 160 },
  rival: { w: 92, h: 115 },
  placed: { w: 76, h: 95 },
};

export const LAYOUT = {
  handY: 628,
  handGap: 18,
  rivalX: 448,
  rivalY: 96,
  rivalGap: 12,
  envelope: { x: 316, y: 240, w: 592, h: 306 },
  deck: { x: 184, y: 262 },
  discard: { x: 184, y: 470 },
  ledger: { x: 930, y: 250, w: 300, h: 290 },
};

/** Seconds each kind of motion takes. */
export const TIMING = {
  slide: 0.32,
  deal: 0.28,
  dealStagger: 0.07,
  flip: 0.26,
  rivalThink: 0.75,
  letterAway: 0.7,
  resolvePause: 0.9,
};

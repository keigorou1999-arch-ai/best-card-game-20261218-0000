// Boots Exact Postage: sizes the canvas to the window (the 1280×800 counter scaled to fit), wires
// the input and runs the frame loop. ?shot=title|table|win|loss freezes a screenshot scene instead.
import { VIEW } from './config.js';
import { makeGame, updateGame } from './game.js';
import { attachInput } from './input.js';
import { renderFrame } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const game = makeGame();
let fit = { scale: 1, x: 0, y: 0, dpr: 1 };

function resize() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  fit = { scale, dpr, x: (window.innerWidth - VIEW.width * scale) / 2, y: (window.innerHeight - VIEW.height * scale) / 2 };
}

function toLogical(clientX, clientY) {
  return { x: (clientX - fit.x) / fit.scale, y: (clientY - fit.y) / fit.scale };
}

function draw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#3a281d';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(fit.dpr * fit.scale, 0, 0, fit.dpr * fit.scale, fit.dpr * fit.x, fit.dpr * fit.y);
  renderFrame(ctx, game);
}

function announce() {
  const m = game.match;
  status.textContent = m ? `You ${m.players[0].standing}, Mr. Pike ${m.players[1].standing}. Letter ${m.letterNumber}: ${m.letter.total} of ${m.letter.postage} paid.` : 'Exact Postage. Press Enter to begin.';
}

resize();
window.addEventListener('resize', resize);
const shot = new URLSearchParams(location.search).get('shot');
if (shot && stageShot(game, shot)) {
  draw();
  document.body.dataset.ready = 'yes';
} else {
  attachInput(canvas, game, toLogical, () => (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0);
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    updateGame(game, dt);
    draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  setInterval(announce, 1000);
}

/**
 * Tegel "neon" — crème balk bovenaan, daaronder een donkere, magenta
 * scène met neonringen en een gekanteld lettervlak. (Wordle · Oneindig)
 */
import { escapeHtml } from '../../lib/dom.js';

const ROWS = [
  ['p', 'i', 'a', 'n', 'o'],
  ['p', 'l', 'a', 'n', 't'],
  ['p', 'l', 'e', 'i', 'n'],
  ['', '', '', '', ''],
];
const STATES = [
  ['c', 'a', 'p', 'a', 'a'],
  ['c', 'c', 'p', 'a', 'a'],
  ['c', 'c', 'c', 'c', 'c'],
];

function deck() {
  return ROWS.map((row, r) =>
    row
      .map((letter, c) => `<i class="ne-key ne-key--${STATES[r]?.[c] ?? 'e'}">${letter}</i>`)
      .join(''),
  ).join('');
}

export default function neon(tile) {
  return `
  <div class="art-neon">
    <div class="ne-bar">
      <span class="ne-moon"></span>
      <span class="ne-logo"><b>∞</b> ${escapeHtml(tile.game.toUpperCase())}</span>
      <span class="ne-bar__end">${escapeHtml(tile.title)}</span>
    </div>

    <div class="ne-scene">
      <span class="ne-haze"></span>
      <span class="ne-ring ne-ring--big"></span>
      <span class="ne-ring ne-ring--small"></span>

      <div class="ne-deck-wrap"><div class="ne-deck">${deck()}</div></div>

      <div class="ne-copy">
        <h3><span class="ne-serif">Raad door,</span><span class="ne-sans">woord na woord.</span></h3>
        <span class="ne-pill">Speel ${escapeHtml(tile.title.toLowerCase())} <i>↗</i></span>
      </div>
    </div>
  </div>`;
}

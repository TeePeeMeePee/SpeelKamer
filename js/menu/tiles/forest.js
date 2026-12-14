/**
 * Tegel "forest" — donker, organisch (mos-textuur), serif-kop en een
 * gekanteld apparaat. Rustig en premium. (Sudoku · Lastig)
 */
import { escapeHtml } from '../../lib/dom.js';

/* Mosachtige textuur met SVG-ruis (geen afbeeldingen nodig) */
const texture = `
<svg class="fo-texture" viewBox="0 0 600 340" preserveAspectRatio="xMidYMid slice">
  <filter id="fo-moss" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.018 0.026" numOctaves="4" seed="11"/>
    <feColorMatrix values="0 0 0 0 0.22  0 0 0 0 0.21  0 0 0 0 0.09  0 0 0 1.4 -0.45"/>
  </filter>
  <filter id="fo-grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3"/>
    <feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.5  0 0 0 0 0.3  0 0 0 0.55 -0.12"/>
  </filter>
  <rect width="600" height="340" filter="url(#fo-moss)"/>
  <rect width="600" height="340" filter="url(#fo-grain)" opacity="0.6"/>
</svg>`;

const leaf = `
<svg class="fo-leaf" viewBox="0 0 60 90">
  <path d="M30 4 C52 22 56 52 32 86 C8 56 6 26 30 4Z" fill="#b5683c"/>
  <path d="M30 10 C31 40 31 62 32 84" stroke="#7a3f1f" stroke-width="2" fill="none"/>
</svg>`;

/* Mini-sudoku op het scherm van het apparaat */
function screenGrid() {
  const digits = '8..6.3..9.4...7.1..2.9...5..7..1.8..'.split('');
  return digits.map((d) => `<i>${d === '.' ? '' : d}</i>`).join('');
}

export default function forest(tile) {
  return `
  <div class="art-forest">
    ${texture}
    <span class="fo-light"></span>
    <span class="fo-bokeh fo-bokeh--1"></span>
    <span class="fo-bokeh fo-bokeh--2"></span>
    <span class="fo-bokeh fo-bokeh--3"></span>

    <div class="fo-device"><div class="fo-screen">${screenGrid()}</div></div>
    ${leaf}

    <span class="fo-badge">9</span>
    <h3 class="fo-title">${escapeHtml(tile.game)}, op z’n lastigst.</h3>
    <p class="fo-sub">Maak kennis met ${escapeHtml(tile.title)}. Een puzzel voor<br>diepe focus en een rustig hoofd.</p>

    <div class="fo-thumb">
      <span class="fo-thumb__trees"></span>
      <span class="fo-thumb__play"></span>
    </div>
  </div>`;
}

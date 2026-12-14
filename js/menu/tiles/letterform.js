/**
 * Tegel "letterform" — licht, typografisch: reuzenletters in blauw
 * met geometrische vormen. (Wordle · Woord van de dag)
 */
import { escapeHtml } from '../../lib/dom.js';

const ROW = [
  ['w', 'correct'],
  ['o', 'present'],
  ['o', 'absent'],
  ['r', 'correct'],
  ['d', 'absent'],
];

export default function letterform(tile) {
  return `
  <div class="art-letterform">
    <div class="lf-nav">
      <span class="lf-logo"><i></i>${escapeHtml(tile.game.toLowerCase())}</span>
      <span class="lf-links"><span>Spelregels</span><span>Statistieken</span><span>Reeksen</span><span>Archief</span></span>
      <span class="lf-btn">Speel nu</span>
    </div>

    <span class="lf-shape lf-mint"></span>
    <span class="lf-shape lf-ring"></span>
    <span class="lf-shape lf-arc"></span>
    <span class="lf-shape lf-orange"></span>
    <span class="lf-shape lf-lilac"></span>

    <span class="lf-glyphs">wo</span>

    <div class="lf-copy">
      <h3>${escapeHtml(tile.title)}</h3>
      <p>Zes pogingen, één woord.<br>Elke dag een nieuw woord.</p>
    </div>

    <div class="lf-row">
      ${ROW.map(([l, s]) => `<span class="lf-tile is-${s}">${l}</span>`).join('')}
    </div>

    <span class="lf-pill">Raad het woord van vandaag</span>
  </div>`;
}

/**
 * Tegel "blueprint" — diep blauw met zwevende, isometrische panelen
 * (als een dashboard-systeem). (Woordzoeker · Eten & drinken)
 */
import { escapeHtml } from '../../lib/dom.js';

const GRID = ['KAASPLW', 'TBROODE', 'HONINGF', 'EVLAMSP', 'ESOEPKR', 'WAFELTI'];

function letterPanel() {
  // Markeer KAAS (rij 0), BROOD (rij 1) en HONING (rij 2)
  const marks = { 0: [0, 3], 1: [1, 5], 2: [0, 5] };
  return GRID.map((row, r) =>
    [...row]
      .map((letter, c) => {
        const m = marks[r];
        const on = m && c >= m[0] && c <= m[1];
        return `<i class="${on ? `is-on is-on--${r}` : ''}">${letter}</i>`;
      })
      .join(''),
  ).join('');
}

export default function blueprint(tile) {
  return `
  <div class="art-blueprint">
    <span class="bp-glow"></span>
    <span class="bp-pill"><span>Thema: ${escapeHtml(tile.title.toLowerCase())}</span></span>

    <div class="bp-scene">
      <div class="bp-stack">
        <div class="bp-panel bp-panel--back"><span class="bp-label">Woordenlijst</span>
          <ul><li class="is-done">kaas</li><li class="is-done">brood</li><li>wafel</li><li>soep</li><li>thee</li></ul>
        </div>
        <div class="bp-panel bp-panel--mid">
          <span class="bp-label">Gevonden</span>
          <span class="bp-gauge"><span class="bp-gauge__ring"></span><b>3/8</b></span>
        </div>
        <div class="bp-panel bp-panel--front"><div class="bp-grid">${letterPanel()}</div></div>
      </div>
    </div>

    <div class="bp-side">
      <span>12 × 12</span><span>8 richtingen</span><span>${escapeHtml(tile.title)}</span>
    </div>

    <h3 class="bp-title">${escapeHtml(tile.game)}</h3>
  </div>`;
}

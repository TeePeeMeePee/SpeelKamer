/**
 * Tegel "portfolio" — wit raster met beeldblokken en kleine bijschriften,
 * als een ontwerpbureau-portfolio. (Sudoku · Makkelijk)
 */
import { escapeHtml } from '../../lib/dom.js';
import { createRng } from '../../lib/random.js';

/** Pixelpatroon (vaste seed, dus altijd hetzelfde). */
function pixels() {
  const rng = createRng(7);
  let rects = '';
  for (let r = 0; r < 14; r++) {
    for (let c = 0; c < 10; c++) {
      const chance = 0.75 - c * 0.075;
      if (rng() < chance) {
        const o = (0.35 + rng() * 0.65).toFixed(2);
        rects += `<rect x="${c * 10 + 1}" y="${r * 10 + 1}" width="8" height="8" fill="#fff" opacity="${o}"/>`;
      }
    }
  }
  return `<svg viewBox="0 0 100 140" preserveAspectRatio="xMinYMid slice">${rects}</svg>`;
}

/** Klein 3×3-blok met een paar cijfers. */
const box = (digits) =>
  `<span class="pf-box">${digits.map((d) => `<i>${d || ''}</i>`).join('')}</span>`;

const vines = `
<svg class="pf-vines" viewBox="0 0 400 160" preserveAspectRatio="none" fill="none" stroke-linecap="round">
  <path d="M0 22 C40 18 60 40 92 30 S140 4 168 20" stroke="#ff4f9a" stroke-width="4"/>
  <path d="M60 32 C70 52 66 70 82 82" stroke="#ff4f9a" stroke-width="3"/>
  <path d="M400 30 C362 24 344 50 312 40 S268 10 236 26" stroke="#ff4f9a" stroke-width="4"/>
  <path d="M340 44 C332 66 344 84 330 100" stroke="#ff4f9a" stroke-width="3"/>
  <path d="M0 150 C40 132 70 150 110 138" stroke="#ff4f9a" stroke-width="3"/>
  <path d="M400 142 C364 128 336 150 300 136" stroke="#ff4f9a" stroke-width="3"/>
  <g fill="#2fd39a">
    <ellipse cx="38" cy="14" rx="9" ry="4" transform="rotate(-25 38 14)"/>
    <ellipse cx="122" cy="10" rx="9" ry="4" transform="rotate(20 122 10)"/>
    <ellipse cx="78" cy="64" rx="8" ry="3.5" transform="rotate(70 78 64)"/>
    <ellipse cx="360" cy="22" rx="9" ry="4" transform="rotate(25 360 22)"/>
    <ellipse cx="276" cy="14" rx="9" ry="4" transform="rotate(-20 276 14)"/>
    <ellipse cx="338" cy="74" rx="8" ry="3.5" transform="rotate(-70 338 74)"/>
    <ellipse cx="70" cy="140" rx="9" ry="4" transform="rotate(-10 70 140)"/>
    <ellipse cx="340" cy="138" rx="9" ry="4" transform="rotate(10 340 138)"/>
  </g>
  <g fill="#ffd34d"><circle cx="168" cy="20" r="5"/><circle cx="236" cy="26" r="5"/><circle cx="92" cy="30" r="3.5"/><circle cx="312" cy="40" r="3.5"/></g>
</svg>`;

export default function portfolio(tile) {
  return `
  <div class="art-portfolio">
    <div class="pf-row pf-row--top">
      <figure class="pf-card">
        <div class="pf-img pf-pixels">${pixels()}<span class="pf-brand">${escapeHtml(tile.game.toUpperCase())}®</span></div>
        <figcaption><span>/2026</span><b>Raster</b></figcaption>
      </figure>
      <figure class="pf-card">
        <div class="pf-img pf-feature">
          <span class="pf-meta">Logisch puzzelen<br>voor iedereen</span>
          ${vines}
          <span class="pf-title"><em>Sudoku</em><small>${escapeHtml(tile.title)}</small><span>40 cijfers gegeven · 9 × 9</span></span>
        </div>
        <figcaption><span>/01</span><b>${escapeHtml(tile.title)}</b></figcaption>
      </figure>
      <figure class="pf-card">
        <div class="pf-img pf-dark"><span class="pf-meta pf-meta--right">Nieuwe puzzel<br>bij elk spel</span><span class="pf-nine">9</span></div>
        <figcaption><span>/09</span><b>Cijfers</b></figcaption>
      </figure>
    </div>

    <div class="pf-row pf-row--mid">
      <figure class="pf-card"><div class="pf-img pf-maroon"></div></figure>
      <figure class="pf-card">
        <div class="pf-img pf-studio">${box([5, 3, '', 6, '', '', '', 9, 8])}</div>
        <figcaption><span>/02</span><b>Rij</b></figcaption>
      </figure>
      <figure class="pf-card">
        <div class="pf-img pf-lava"><span class="pf-big">5</span></div>
        <figcaption><span>/03</span><b>Kolom</b></figcaption>
      </figure>
      <figure class="pf-card">
        <div class="pf-img pf-play"><i></i><i></i><i></i><i></i><span class="pf-big pf-big--3d">3</span></div>
        <figcaption><span>/04</span><b>Blok</b></figcaption>
      </figure>
      <figure class="pf-card"><div class="pf-img pf-paper"></div></figure>
    </div>

    <div class="pf-row pf-row--bottom">
      <div class="pf-img" style="background:#f3e63c"></div>
      <div class="pf-img" style="background:#2858ff"></div>
      <div class="pf-img" style="background:linear-gradient(135deg,#2a6dff,#ff6fb5)"></div>
      <div class="pf-img" style="background:#1d1f24"></div>
      <div class="pf-img" style="background:#8fb7c9"></div>
      <div class="pf-img" style="background:linear-gradient(135deg,#ff7a3d,#ffd36e)"></div>
      <div class="pf-img" style="background:#3a0f2a"></div>
    </div>
  </div>`;
}

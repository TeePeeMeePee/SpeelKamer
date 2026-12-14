/**
 * Tegel "simple" — eenvoudig ontwerp voor nieuwe spellen zonder eigen tegel.
 * Kleur instellen met `color` in games.config.js.
 */
import { escapeHtml } from '../../lib/dom.js';

export default function simple(tile) {
  const color = tile.color || '#2322c8';
  return `
  <div class="art-simple" style="--tile-color: ${escapeHtml(color)}">
    <span class="si-circle"></span>
    <span class="si-game">${escapeHtml(tile.game)}</span>
    <h3 class="si-title">${escapeHtml(tile.title)}</h3>
    <span class="si-cta">Speel nu →</span>
  </div>`;
}

/**
 * progress.js — korte statuslabels die het hoofdmenu op een tegel toont,
 * bijvoorbeeld "Opgelost in 3/6" of "Ga verder · 4:12".
 *
 * Spellen schrijven hier hun status naartoe met het tegel-id uit
 * js/menu/games.config.js. Het menu leest ze alleen uit; zo blijven
 * menu en spellen los van elkaar.
 */
import { storage } from './storage.js';

const key = (tileId) => `progress:${tileId}`;

/**
 * @param {string} tileId   id van de tegel (bv. "wordle-dag")
 * @param {string} label    tekst op de tegel
 * @param {{until?: number}} options  optioneel: verloopt na dit tijdstip (ms)
 */
export function setProgress(tileId, label, { until } = {}) {
  storage.set(key(tileId), { label, until: until ?? null });
}

export function clearProgress(tileId) {
  storage.remove(key(tileId));
}

export function getProgress(tileId) {
  const entry = storage.get(key(tileId));
  if (!entry) return null;
  if (entry.until && Date.now() > entry.until) {
    clearProgress(tileId);
    return null;
  }
  return entry.label;
}

/** Tijdstip van middernacht vannacht (handig voor dagelijkse puzzels). */
export function endOfToday() {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d.getTime();
}

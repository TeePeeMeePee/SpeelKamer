/**
 * random.js — (herhaalbare) willekeur en datum-helpers.
 * Met een "seed" krijg je steeds dezelfde reeks: zo heeft iedereen
 * hetzelfde woord van de dag.
 */

/** Snelle seeded random generator (mulberry32). Geeft een functie → [0, 1). */
export function createRng(seed = Date.now()) {
  let a = typeof seed === 'string' ? hashString(seed) : seed >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Maakt van een tekst een 32-bit getal (FNV-1a). */
export function hashString(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export const randInt = (rng, min, max) => min + Math.floor(rng() * (max - min + 1));

export const pick = (rng, list) => list[Math.floor(rng() * list.length)];

/** Fisher–Yates: geeft een nieuwe, geschudde kopie terug. */
export function shuffle(list, rng = Math.random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Datum als "2026-12-14" in lokale tijd. */
export function dateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Aantal dagen sinds 1 januari 2025 (lokale tijd) — gebruikt voor dagelijkse puzzels. */
export function dayNumber(date = new Date()) {
  const start = new Date(2025, 0, 1);
  const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((today - start) / 86_400_000);
}

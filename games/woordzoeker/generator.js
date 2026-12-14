/**
 * generator.js — maakt een woordzoeker-raster (zonder DOM).
 */
import { createRng, shuffle } from '../../js/lib/random.js';

const RIGHT = [0, 1];
const DOWN = [1, 0];
const DOWN_RIGHT = [1, 1];
const UP_RIGHT = [-1, 1];
const ALL = [RIGHT, DOWN, DOWN_RIGHT, UP_RIGHT, [0, -1], [-1, 0], [-1, -1], [1, -1]];

export const LEVELS = {
  makkelijk: { label: 'Makkelijk', size: 10, count: 8, directions: [RIGHT, DOWN, DOWN_RIGHT] },
  normaal: { label: 'Normaal', size: 12, count: 11, directions: [RIGHT, DOWN, DOWN_RIGHT, UP_RIGHT] },
  lastig: { label: 'Lastig', size: 14, count: 14, directions: ALL },
};

/* Vulletters, gewogen naar (afgevlakte) letterfrequentie in het Nederlands */
const LETTER_WEIGHTS = {
  e: 19, n: 10, a: 7.5, t: 6.8, i: 6.5, r: 6.4, o: 6.1, d: 5.9, s: 3.7, l: 3.6, g: 3.4,
  v: 2.8, h: 2.4, k: 2.2, m: 2.2, u: 2, b: 1.6, p: 1.6, w: 1.5, j: 1.5, z: 1.4, c: 1.2,
  f: 0.8, x: 0.1, y: 0.1, q: 0.05,
};
const LETTER_BAG = Object.entries(LETTER_WEIGHTS).flatMap(([letter, weight]) =>
  Array(Math.max(1, Math.round(Math.sqrt(weight) * 4))).fill(letter.toUpperCase()),
);

/**
 * @param {{ words: string[], level: keyof LEVELS, seed?: number }} options
 * @returns {{ size: number, grid: string[][], words: {word: string, start: number[], end: number[]}[] }}
 */
export function generatePuzzle({ words, level = 'makkelijk', seed = Date.now() }) {
  const { size, count, directions } = LEVELS[level];
  const rng = createRng(seed);
  const grid = Array.from({ length: size }, () => Array(size).fill(''));

  // Kies kandidaten en plaats de langste eerst (die zijn het lastigst kwijt te kunnen)
  const pool = shuffle(
    [...new Set(words.map((w) => w.toUpperCase()))].filter((w) => w.length >= 3 && w.length <= size),
    rng,
  );
  const candidates = [...pool.slice(0, count + 6)].sort((a, b) => b.length - a.length);
  const backup = pool.slice(count + 6);

  const placed = [];
  for (const word of [...candidates, ...backup]) {
    if (placed.length >= count) break;
    const spot = findSpot(grid, word, directions, rng);
    if (!spot) continue;

    const [r, c, [dr, dc]] = spot;
    [...word].forEach((letter, k) => (grid[r + dr * k][c + dc * k] = letter));
    placed.push({ word, start: [r, c], end: [r + dr * (word.length - 1), c + dc * (word.length - 1)] });
  }

  // Lege vakjes opvullen
  for (const row of grid) {
    for (let c = 0; c < size; c++) {
      if (!row[c]) row[c] = LETTER_BAG[Math.floor(rng() * LETTER_BAG.length)];
    }
  }

  // Woordenlijst alfabetisch, dat zoekt prettiger
  placed.sort((a, b) => a.word.localeCompare(b.word));
  return { size, grid, words: placed };
}

/** Zoekt een plek waar het woord past (eventueel kruisend met gelijke letters). */
function findSpot(grid, word, directions, rng) {
  const size = grid.length;
  const options = [];

  for (const dir of directions) {
    const [dr, dc] = dir;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const endR = r + dr * (word.length - 1);
        const endC = c + dc * (word.length - 1);
        if (endR < 0 || endR >= size || endC < 0 || endC >= size) continue;

        let overlap = 0;
        let fits = true;
        for (let k = 0; k < word.length; k++) {
          const existing = grid[r + dr * k][c + dc * k];
          if (existing === word[k]) overlap++;
          else if (existing) {
            fits = false;
            break;
          }
        }
        if (fits && overlap < word.length) options.push({ spot: [r, c, dir], overlap });
      }
    }
  }
  if (!options.length) return null;

  // Soms bewust een kruising kiezen: dat maakt het raster leuker
  const crossing = options.filter((o) => o.overlap > 0);
  const list = crossing.length && rng() < 0.45 ? crossing : options;
  return list[Math.floor(rng() * list.length)].spot;
}

/** Letters langs een rechte lijn tussen start en eind (of null als het geen rechte lijn is). */
export function lettersBetween(grid, [r1, c1], [r2, c2]) {
  const dr = Math.sign(r2 - r1);
  const dc = Math.sign(c2 - c1);
  const length = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1));
  const straight = r1 === r2 || c1 === c2 || Math.abs(r2 - r1) === Math.abs(c2 - c1);
  if (!straight) return null;

  let text = '';
  for (let k = 0; k <= length; k++) text += grid[r1 + dr * k][c1 + dc * k];
  return text;
}

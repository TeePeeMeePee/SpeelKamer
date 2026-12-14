/**
 * generator.js — maakt en lost sudoku's op (zonder DOM).
 *
 * Een raster is een array van 81 getallen (0 = leeg), rij voor rij.
 * Elke gegenereerde puzzel heeft precies één oplossing.
 */
import { createRng, shuffle } from '../../js/lib/random.js';

export const LEVELS = {
  makkelijk: { label: 'Makkelijk', clues: 40 },
  normaal: { label: 'Normaal', clues: 32 },
  lastig: { label: 'Lastig', clues: 26 },
};

export const rowOf = (i) => Math.floor(i / 9);
export const colOf = (i) => i % 9;
export const boxOf = (i) => Math.floor(rowOf(i) / 3) * 3 + Math.floor(colOf(i) / 3);

/** Indexen van alle cellen in dezelfde rij, kolom of 3×3-blok (zonder i zelf). */
export const PEERS = Array.from({ length: 81 }, (_, i) => {
  const peers = new Set();
  for (let j = 0; j < 81; j++) {
    if (j !== i && (rowOf(j) === rowOf(i) || colOf(j) === colOf(i) || boxOf(j) === boxOf(i))) {
      peers.add(j);
    }
  }
  return [...peers];
});

const bit = (digit) => 1 << digit;
const popcount = (n) => {
  let count = 0;
  while (n) {
    n &= n - 1;
    count++;
  }
  return count;
};

/**
 * Backtracking-oplosser met bitmaskers en "minst aantal kandidaten eerst".
 * Telt oplossingen tot `limit` en schrijft de eerste gevonden oplossing in `out`.
 */
function search(grid, limit, rng, out) {
  const rows = new Array(9).fill(0);
  const cols = new Array(9).fill(0);
  const boxes = new Array(9).fill(0);

  for (let i = 0; i < 81; i++) {
    const v = grid[i];
    if (!v) continue;
    const b = bit(v);
    if (rows[rowOf(i)] & b || cols[colOf(i)] & b || boxes[boxOf(i)] & b) return 0; // ongeldig
    rows[rowOf(i)] |= b;
    cols[colOf(i)] |= b;
    boxes[boxOf(i)] |= b;
  }

  const cells = grid.slice();
  let found = 0;

  function step() {
    let best = -1;
    let bestMask = 0;
    let bestCount = 10;
    for (let i = 0; i < 81; i++) {
      if (cells[i]) continue;
      const mask = ~(rows[rowOf(i)] | cols[colOf(i)] | boxes[boxOf(i)]) & 0b1111111110;
      const count = popcount(mask);
      if (count < bestCount) {
        best = i;
        bestMask = mask;
        bestCount = count;
        if (count <= 1) break;
      }
    }

    if (best === -1) {
      found++;
      if (out && found === 1) out.splice(0, 81, ...cells);
      return found >= limit;
    }
    if (bestCount === 0) return false;

    let digits = [];
    for (let d = 1; d <= 9; d++) if (bestMask & bit(d)) digits.push(d);
    if (rng) digits = shuffle(digits, rng);

    const r = rowOf(best);
    const c = colOf(best);
    const bx = boxOf(best);
    for (const d of digits) {
      const b = bit(d);
      cells[best] = d;
      rows[r] |= b;
      cols[c] |= b;
      boxes[bx] |= b;
      if (step()) return true;
      rows[r] &= ~b;
      cols[c] &= ~b;
      boxes[bx] &= ~b;
    }
    cells[best] = 0;
    return false;
  }

  step();
  return found;
}

/** Aantal oplossingen (stopt bij `limit`). */
export function countSolutions(grid, limit = 2) {
  return search(grid, limit, null, null);
}

/** Geeft de oplossing terug, of null als er geen is. */
export function solve(grid) {
  const out = [];
  return search(grid, 1, null, out) ? out : null;
}

/**
 * Maakt een nieuwe puzzel.
 * @returns {{ puzzle: number[], solution: number[] }}
 */
export function generate(level = 'makkelijk', seed = Date.now()) {
  const rng = createRng(seed);
  const target = LEVELS[level]?.clues ?? LEVELS.makkelijk.clues;

  // 1. Een volledig, willekeurig ingevuld raster
  const solution = [];
  search(new Array(81).fill(0), 1, rng, solution);

  // 2. Cellen weghalen (symmetrisch, in paren) zolang de oplossing uniek blijft
  const puzzle = solution.slice();
  let clues = 81;

  for (const i of shuffle([...Array(41).keys()], rng)) {
    if (clues <= target) break;
    const j = 80 - i; // gespiegeld door het midden
    const pair = i === j ? [i] : [i, j];
    if (clues - pair.length < target - 1) continue;

    const backup = pair.map((k) => puzzle[k]);
    pair.forEach((k) => (puzzle[k] = 0));

    if (countSolutions(puzzle, 2) === 1) {
      clues -= pair.length;
    } else {
      pair.forEach((k, n) => (puzzle[k] = backup[n]));
    }
  }

  // 3. Nog niet genoeg weggehaald? Probeer losse cellen (zonder symmetrie)
  for (const i of shuffle([...Array(81).keys()], rng)) {
    if (clues <= target) break;
    if (!puzzle[i]) continue;
    const backup = puzzle[i];
    puzzle[i] = 0;
    if (countSolutions(puzzle, 2) === 1) clues--;
    else puzzle[i] = backup;
  }

  return { puzzle, solution };
}

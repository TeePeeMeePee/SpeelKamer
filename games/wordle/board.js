/**
 * board.js — het speelbord: 6 rijen van 5 tegels, met animaties.
 */
import { h, prefersReducedMotion, wait } from '../../js/lib/dom.js';
import { WORD_LENGTH, MAX_GUESSES } from './logic.js';

export class Board {
  constructor({ rows = MAX_GUESSES, cols = WORD_LENGTH } = {}) {
    this.tiles = [];
    this.rows = [];

    this.el = h('div', { class: 'wordle-board', role: 'grid', 'aria-label': 'Speelbord' });

    for (let r = 0; r < rows; r++) {
      const rowTiles = [];
      const row = h('div', { class: 'wordle-row', role: 'row' });
      for (let c = 0; c < cols; c++) {
        const tile = h('div', { class: 'wordle-tile', role: 'gridcell' });
        rowTiles.push(tile);
        row.append(tile);
      }
      this.rows.push(row);
      this.tiles.push(rowTiles);
      this.el.append(row);
    }
  }

  /** Zet de letters van een rij (tijdens het typen). */
  setRow(rowIndex, word) {
    this.tiles[rowIndex].forEach((tile, i) => {
      const letter = word[i] ?? '';
      if (tile.textContent !== letter) {
        tile.textContent = letter;
        tile.classList.toggle('is-filled', Boolean(letter));
        if (letter && !prefersReducedMotion()) {
          tile.animate(
            [{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }],
            { duration: 140, easing: 'ease-out' },
          );
        }
      }
    });
  }

  /** Draait de tegels één voor één om en toont de kleuren. */
  async reveal(rowIndex, result, { animate = true } = {}) {
    const tiles = this.tiles[rowIndex];
    const label = (state) =>
      ({ correct: 'goed', present: 'zit erin', absent: 'zit er niet in' })[state];

    if (!animate || prefersReducedMotion()) {
      tiles.forEach((tile, i) => {
        tile.dataset.state = result[i];
        tile.setAttribute('aria-label', `${tile.textContent} ${label(result[i])}`);
      });
      return;
    }

    await Promise.all(
      tiles.map(async (tile, i) => {
        await wait(i * 260);
        await tile.animate([{ transform: 'rotateX(0)' }, { transform: 'rotateX(90deg)' }], {
          duration: 230,
          easing: 'ease-in',
          fill: 'forwards',
        }).finished;
        tile.dataset.state = result[i];
        tile.setAttribute('aria-label', `${tile.textContent} ${label(result[i])}`);
        await tile.animate([{ transform: 'rotateX(90deg)' }, { transform: 'rotateX(0)' }], {
          duration: 230,
          easing: 'ease-out',
          fill: 'forwards',
        }).finished;
      }),
    );
  }

  shake(rowIndex) {
    if (prefersReducedMotion()) return;
    this.rows[rowIndex].animate(
      [0, -9, 9, -7, 7, -4, 4, 0].map((x) => ({ transform: `translateX(${x}px)` })),
      { duration: 420, easing: 'ease-in-out' },
    );
  }

  bounce(rowIndex) {
    if (prefersReducedMotion()) return;
    this.tiles[rowIndex].forEach((tile, i) => {
      tile.animate(
        [
          { transform: 'translateY(0)' },
          { transform: 'translateY(-26px)' },
          { transform: 'translateY(4px)' },
          { transform: 'translateY(0)' },
        ],
        { duration: 520, delay: i * 90, easing: 'ease-out' },
      );
    });
  }

  reset() {
    for (const row of this.tiles) {
      for (const tile of row) {
        tile.textContent = '';
        tile.classList.remove('is-filled');
        tile.removeAttribute('data-state');
        tile.removeAttribute('aria-label');
        tile.getAnimations().forEach((a) => a.cancel());
      }
    }
  }
}

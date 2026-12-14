/**
 * board.js — het 9×9-raster van de sudoku.
 * Weet niets van spelregels: krijgt een toestand en tekent die.
 */
import { h, prefersReducedMotion } from '../../js/lib/dom.js';
import { rowOf, colOf, boxOf } from './generator.js';

export class SudokuBoard {
  /** @param {{ onSelect: (index: number) => void }} options */
  constructor({ onSelect }) {
    this.cells = [];
    this.el = h('div', { class: 'sudoku-board', role: 'grid', 'aria-label': 'Sudoku-raster' });

    for (let i = 0; i < 81; i++) {
      const r = rowOf(i);
      const c = colOf(i);
      const notes = h(
        'span',
        { class: 'cell__notes', 'aria-hidden': 'true' },
        Array.from({ length: 9 }, (_, n) => h('span', {}, '')),
      );
      const cell = h(
        'button',
        {
          type: 'button',
          role: 'gridcell',
          tabindex: '-1',
          class: ['cell', c % 3 === 2 && c < 8 && 'edge-right', r % 3 === 2 && r < 8 && 'edge-bottom'],
          dataset: { index: i },
          onClick: () => onSelect(i),
        },
        h('span', { class: 'cell__value' }),
        notes,
      );
      this.cells.push(cell);
      this.el.append(cell);
    }
  }

  /**
   * @param {object} view
   * @param {number[]} view.puzzle    gegeven cijfers (0 = leeg)
   * @param {number[]} view.values    huidige invulling
   * @param {number[]} view.notes     potloodnotities als bitmasker per cel
   * @param {number[]} view.solution
   * @param {number[]} view.hinted    indexen die via een hint zijn ingevuld
   * @param {number|null} view.selected
   */
  render({ puzzle, values, notes, solution, hinted = [], selected = null }) {
    const selValue = selected !== null ? values[selected] : 0;
    const hintSet = new Set(hinted);

    this.cells.forEach((cell, i) => {
      const value = values[i];
      const given = puzzle[i] !== 0;
      const isPeer =
        selected !== null &&
        i !== selected &&
        (rowOf(i) === rowOf(selected) || colOf(i) === colOf(selected) || boxOf(i) === boxOf(selected));

      cell.classList.toggle('is-given', given);
      cell.classList.toggle('is-selected', i === selected);
      cell.classList.toggle('is-peer', isPeer);
      cell.classList.toggle('is-same', Boolean(selValue) && value === selValue && i !== selected);
      cell.classList.toggle('is-wrong', Boolean(value) && value !== solution[i]);
      cell.classList.toggle('is-hint', hintSet.has(i));
      cell.tabIndex = i === selected ? 0 : -1;

      cell.firstChild.textContent = value || '';

      const noteSpans = cell.lastChild.children;
      for (let n = 0; n < 9; n++) {
        const on = !value && notes[i] & (1 << (n + 1));
        noteSpans[n].textContent = on ? n + 1 : '';
        noteSpans[n].classList.toggle('is-match', Boolean(on) && selValue === n + 1);
      }

      const label = `Rij ${rowOf(i) + 1}, kolom ${colOf(i) + 1}: ${value || 'leeg'}${given ? ' (gegeven)' : ''}`;
      cell.setAttribute('aria-label', label);
    });
  }

  focus(index) {
    this.cells[index]?.focus({ preventScroll: true });
  }

  /** Kort oplichten van cellen (bv. een volle rij). */
  flash(indices) {
    if (prefersReducedMotion()) return;
    indices.forEach((i, n) => {
      this.cells[i].animate(
        [{ backgroundColor: 'rgba(109, 223, 161, 0.55)' }, { backgroundColor: 'transparent' }],
        { duration: 700, delay: n * 25, easing: 'ease-out' },
      );
    });
  }

  /** Feestelijke golf over het hele bord. */
  celebrate() {
    if (prefersReducedMotion()) return;
    this.cells.forEach((cell, i) => {
      const distance = Math.hypot(rowOf(i) - 4, colOf(i) - 4);
      cell.animate(
        [
          { transform: 'scale(1)' },
          { transform: 'scale(0.82)', backgroundColor: 'rgba(40, 88, 255, 0.25)' },
          { transform: 'scale(1)' },
        ],
        { duration: 600, delay: distance * 70, easing: 'ease-in-out' },
      );
    });
  }
}

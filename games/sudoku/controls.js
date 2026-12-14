/**
 * controls.js — cijferknoppen en gereedschap (ongedaan maken, wissen, notities, hint).
 */
import { h } from '../../js/lib/dom.js';
import { icon } from '../../js/components/icons.js';

export class SudokuControls {
  constructor({ onDigit, onErase, onUndo, onToggleNotes, onHint }) {
    const tool = (name, label, handler) =>
      h(
        'button',
        { type: 'button', class: 'tool', onClick: handler, 'aria-label': label },
        h('span', { class: 'tool__icon', html: icon(name, { size: 22 }) }),
        h('span', { class: 'tool__label' }, label),
      );

    this.undoBtn = tool('undo', 'Ongedaan', onUndo);
    this.eraseBtn = tool('erase', 'Wissen', onErase);
    this.notesBtn = tool('pencil', 'Notities', onToggleNotes);
    this.notesBadge = h('span', { class: 'tool__badge' }, 'uit');
    this.notesBtn.append(this.notesBadge);
    this.hintBtn = tool('bulb', 'Hint', onHint);

    this.digitBtns = Array.from({ length: 9 }, (_, n) =>
      h(
        'button',
        { type: 'button', class: 'digit', onClick: () => onDigit(n + 1), 'aria-label': `Cijfer ${n + 1}` },
        h('span', { class: 'digit__value' }, n + 1),
        h('span', { class: 'digit__left' }),
      ),
    );

    this.el = h(
      'div',
      { class: 'sudoku-controls' },
      h('div', { class: 'tools' }, this.undoBtn, this.eraseBtn, this.notesBtn, this.hintBtn),
      h('div', { class: 'digits' }, this.digitBtns),
    );
  }

  /**
   * @param {{ remaining: number[], notesMode: boolean, canUndo: boolean }} view
   * remaining[d] = hoeveel keer cijfer d nog geplaatst moet worden
   */
  update({ remaining, notesMode, canUndo }) {
    this.digitBtns.forEach((btn, n) => {
      const left = remaining[n + 1];
      btn.lastChild.textContent = left > 0 ? left : '';
      btn.classList.toggle('is-done', left === 0);
    });
    this.notesBtn.classList.toggle('is-active', notesMode);
    this.notesBtn.setAttribute('aria-pressed', String(notesMode));
    this.notesBadge.textContent = notesMode ? 'aan' : 'uit';
    this.undoBtn.disabled = !canUndo;
  }
}

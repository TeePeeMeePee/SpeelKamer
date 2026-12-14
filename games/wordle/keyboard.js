/**
 * keyboard.js — toetsenbord op het scherm.
 * Roept onKey('a'…'z' | 'enter' | 'backspace') aan.
 */
import { h } from '../../js/lib/dom.js';
import { icon } from '../../js/components/icons.js';

const LAYOUT = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['enter', 'z', 'x', 'c', 'v', 'b', 'n', 'm', 'backspace'],
];

export class Keyboard {
  constructor({ onKey }) {
    this.keys = {};
    this.el = h('div', { class: 'keyboard', 'aria-label': 'Toetsenbord' });

    for (const row of LAYOUT) {
      const rowEl = h('div', { class: 'keyboard__row' });
      for (const key of row) {
        const wide = key === 'enter' || key === 'backspace';
        const button = h(
          'button',
          {
            type: 'button',
            class: ['key', wide && 'key--wide'],
            dataset: { key },
            'aria-label': key === 'backspace' ? 'Wissen' : key === 'enter' ? 'Invoeren' : key,
            onClick: (event) => {
              onKey(key);
              event.currentTarget.blur(); // zodat Enter op het toetsenbord niet nog eens klikt
            },
          },
          key === 'backspace' ? h('span', { html: icon('backspace', { size: 22 }) }) : key === 'enter' ? 'Enter' : key,
        );
        this.keys[key] = button;
        rowEl.append(button);
      }
      this.el.append(rowEl);
    }
  }

  /** states: { a: 'correct', b: 'absent', … } */
  setStates(states) {
    for (const [key, button] of Object.entries(this.keys)) {
      if (states[key]) button.dataset.state = states[key];
      else button.removeAttribute('data-state');
    }
  }
}

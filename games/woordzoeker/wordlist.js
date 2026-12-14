/**
 * wordlist.js — de lijst met te zoeken woorden plus voortgangsbalk.
 */
import { h } from '../../js/lib/dom.js';
import { capitalize } from '../../js/lib/format.js';

export class WordList {
  constructor() {
    this.items = new Map();
    this.counter = h('span', { class: 'ws-count' });
    this.bar = h('span', { class: 'ws-progress__fill' });
    this.list = h('ul', { class: 'ws-words' });

    this.el = h(
      'div',
      { class: 'ws-wordlist' },
      h('div', { class: 'ws-wordlist__head' }, h('h2', {}, 'Zoek deze woorden'), this.counter),
      h('div', { class: 'ws-progress', 'aria-hidden': 'true' }, this.bar),
      this.list,
    );
  }

  /** @param {string[]} words  in hoofdletters */
  setWords(words) {
    this.items.clear();
    this.list.replaceChildren(
      ...words.map((word) => {
        const item = h('li', { class: 'ws-word' }, h('span', { class: 'ws-word__dot' }), capitalize(word));
        this.items.set(word, item);
        return item;
      }),
    );
    this.updateCount();
  }

  markFound(word, color) {
    const item = this.items.get(word);
    if (!item) return;
    item.classList.add('is-found');
    item.style.setProperty('--dot', color);
    this.updateCount();
  }

  updateCount() {
    const total = this.items.size;
    const found = [...this.items.values()].filter((item) => item.classList.contains('is-found')).length;
    this.counter.textContent = `${found} / ${total}`;
    this.bar.style.width = total ? `${(found / total) * 100}%` : '0%';
  }
}

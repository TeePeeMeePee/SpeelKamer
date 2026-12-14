/**
 * topbar.js — kopbalk voor elke spelpagina.
 *
 *   const bar = createTopbar({
 *     title: 'Sudoku',
 *     subtitle: 'Makkelijk',
 *     actions: [{ icon: 'help', label: 'Uitleg', onClick: showHelp }],
 *   });
 *   document.body.prepend(bar.el);
 *   bar.setSubtitle('Lastig');
 */
import { h } from '../lib/dom.js';
import { icon } from './icons.js';

export function createTopbar({ title, subtitle = '', backHref = '../../', actions = [] }) {
  const subtitleEl = h('span', { class: 'topbar__subtitle' }, subtitle);

  const el = h(
    'header',
    { class: 'topbar' },
    h(
      'a',
      { class: 'topbar__back', href: backHref, 'aria-label': 'Terug naar alle spellen' },
      h('span', { html: icon('back', { size: 18 }) }),
      h('span', { class: 'topbar__back-label' }, 'Alle spellen'),
    ),
    h('div', { class: 'topbar__heading' }, h('h1', { class: 'topbar__title' }, title), subtitleEl),
    h(
      'div',
      { class: 'topbar__actions' },
      actions.map((action) =>
        h('button', {
          class: 'icon-btn',
          type: 'button',
          title: action.label,
          'aria-label': action.label,
          html: icon(action.icon),
          onClick: action.onClick,
        }),
      ),
    ),
  );

  return {
    el,
    setSubtitle(text) {
      subtitleEl.textContent = text;
    },
  };
}

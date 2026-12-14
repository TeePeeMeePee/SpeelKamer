/**
 * modal.js — dialoogvenster op basis van het native <dialog>-element.
 *
 *   openModal({
 *     title: 'Gewonnen!',
 *     content: someNode,                       // Node of tekst
 *     actions: [{ label: 'Nieuw spel', onClick: newGame }],
 *   });
 *
 * Sluiten kan met Esc, de sluitknop of door naast het venster te klikken.
 */
import { h } from '../lib/dom.js';
import { icon } from './icons.js';

let current = null;

export function openModal({ title, content = '', actions = [], onClose, className = '' }) {
  current?.close();

  const dialog = h('dialog', { class: ['modal', className], 'aria-labelledby': 'modal-title' });

  const close = () => {
    if (!dialog.open) return;
    dialog.classList.add('modal--closing');
    setTimeout(() => {
      dialog.close();
      dialog.remove();
    }, 160);
  };

  dialog.append(
    h(
      'div',
      { class: 'modal__card', tabindex: '-1' },
      h(
        'div',
        { class: 'modal__header' },
        h('h2', { class: 'modal__title', id: 'modal-title' }, title),
        h('button', {
          class: 'modal__close',
          type: 'button',
          'aria-label': 'Sluiten',
          html: icon('close'),
          onClick: close,
        }),
      ),
      h('div', { class: 'modal__body' }, content),
      actions.length
        ? h(
            'div',
            { class: 'modal__actions' },
            actions.map((action) =>
              h(
                'button',
                {
                  type: 'button',
                  class: ['btn', action.variant === 'ghost' && 'btn--ghost'],
                  onClick: () => {
                    action.onClick?.();
                    if (action.close !== false) close();
                  },
                },
                action.icon ? h('span', { html: icon(action.icon, { size: 18 }) }) : null,
                action.label,
              ),
            ),
          )
        : null,
    ),
  );

  // Klik op de achtergrond (buiten de kaart) sluit het venster
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) close();
  });
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  });
  dialog.addEventListener('close', () => {
    if (current?.el === dialog) current = null;
    onClose?.();
  });

  document.body.append(dialog);
  dialog.showModal();
  dialog.querySelector('.modal__card').focus({ preventScroll: true }); // geen focusring op de sluitknop

  current = { el: dialog, close };
  return current;
}

/** Is er nu een venster open? (spellen negeren dan toetsenbord-invoer) */
export const isModalOpen = () => Boolean(document.querySelector('dialog[open]'));

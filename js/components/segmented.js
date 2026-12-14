/**
 * segmented.js — rij keuzeknoppen (bv. niveau of thema).
 *
 *   const levels = createSegmented({
 *     label: 'Niveau',
 *     options: [{ value: 'makkelijk', label: 'Makkelijk' }, …],
 *     value: 'makkelijk',
 *     onChange: (value) => …,
 *   });
 *   container.append(levels.el);
 */
import { h } from '../lib/dom.js';

export function createSegmented({ label, options, value, onChange, scrollable = false }) {
  let selected = value;

  const buttons = options.map((option) =>
    h(
      'button',
      {
        type: 'button',
        class: 'segmented__option',
        role: 'radio',
        dataset: { value: option.value },
        onClick: () => {
          if (option.value === selected) return;
          set(option.value);
          onChange?.(option.value);
        },
      },
      option.label,
    ),
  );

  const el = h(
    'div',
    { class: ['segmented', scrollable && 'segmented--scroll'], role: 'radiogroup', 'aria-label': label },
    buttons,
  );

  function set(newValue) {
    selected = newValue;
    for (const button of buttons) {
      const active = button.dataset.value === newValue;
      button.setAttribute('aria-checked', String(active));
      button.classList.toggle('is-active', active);
    }
  }

  set(selected);
  return { el, set, get value() { return selected; } };
}

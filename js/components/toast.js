/**
 * toast.js — korte meldingen bovenin beeld.
 *   toast('Niet in de woordenlijst');
 *   toast('Het woord was: PAARD', { duration: 4000 });
 */
import { h } from '../lib/dom.js';

let region = null;

function getRegion() {
  if (!region) {
    region = h('div', { class: 'toast-region', role: 'status', 'aria-live': 'polite' });
    document.body.append(region);
  }
  return region;
}

export function toast(message, { duration = 1600 } = {}) {
  const region = getRegion();
  region.replaceChildren(); // één melding tegelijk: de nieuwste wint
  const item = h('div', { class: 'toast' }, message);
  region.append(item);

  setTimeout(() => {
    item.classList.add('toast--leaving');
    item.addEventListener('animationend', () => item.remove(), { once: true });
    setTimeout(() => item.remove(), 400); // vangnet als animaties uit staan
  }, duration);
}

/**
 * wall.js — bouwt de verspringende "muur" met spel-tegels.
 *
 * - elke tegel is een link met een eigen ontwerp (zie tiles/)
 * - tegels schuiven zachtjes in beeld tijdens het scrollen
 * - rijen drijven licht tegen elkaar in (parallax) op brede schermen
 */
import { h, prefersReducedMotion } from '../lib/dom.js';
import { getProgress } from '../lib/progress.js';
import { ARTS } from './tiles/index.js';

export function renderWall(container, tiles) {
  const items = tiles.map((tile, index) => createItem(tile, index));
  container.replaceChildren(...items);
  revealOnScroll(items);
  driftOnScroll(container, items);
}

function createItem(tile, index) {
  const render = ARTS[tile.art] ?? ARTS.simple;
  const status = getProgress(tile.id);

  return h(
    'div',
    { class: 'wall-item', style: { '--i': index } },
    status
      ? h('span', { class: 'wall-item__status' }, h('span', { class: 'wall-item__dot' }), status)
      : null,
    h(
      'a',
      {
        class: ['tile', `tile--${tile.art}`],
        href: tile.href,
        'aria-label': `${tile.game}: ${tile.title}${status ? ` (${status})` : ''}`,
      },
      h('div', { class: 'tile__art', 'aria-hidden': 'true', html: render(tile) }),
    ),
  );
}

/** Tegels verschijnen met een kleine vertraging zodra ze in beeld komen. */
function revealOnScroll(items) {
  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    items.forEach((item) => item.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  items.forEach((item) => observer.observe(item));
}

/** Rijen bewegen tijdens het scrollen een beetje naar links of rechts. */
function driftOnScroll(container, items) {
  if (prefersReducedMotion()) return;

  let ticking = false;
  const update = () => {
    ticking = false;
    const cols = Number(getComputedStyle(container).getPropertyValue('--cols')) || 1;
    const viewport = window.innerHeight;

    items.forEach((item, i) => {
      if (cols < 2) {
        item.style.removeProperty('--drift');
        return;
      }
      const rect = item.getBoundingClientRect();
      const progress = (rect.top + rect.height / 2 - viewport / 2) / viewport; // ~ -1 … 1
      const direction = Math.floor(i / cols) % 2 === 0 ? 1 : -1;
      item.style.setProperty('--drift', `${(progress * 28 * direction).toFixed(1)}px`);
    });
  };
  const request = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  update();
}

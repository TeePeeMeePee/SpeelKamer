/**
 * dom.js — kleine helpers om DOM-elementen te maken zonder framework.
 *
 *   h('button', { class: 'btn', onClick: () => … }, 'Klik')
 *
 * - `class`   : string of array met klassennamen
 * - `dataset` : object → data-* attributen
 * - `style`   : object of string
 * - `onXxx`   : event-listeners (onClick, onPointerDown, …)
 * - `html`    : zet innerHTML (alleen voor vertrouwde, eigen markup!)
 * - overige   : worden als attribuut gezet (false/null = weglaten)
 */
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);

  for (const [key, value] of Object.entries(props || {})) {
    if (value === false || value === null || value === undefined) continue;

    if (key === 'class') {
      el.className = Array.isArray(value) ? value.filter(Boolean).join(' ') : value;
    } else if (key === 'dataset') {
      Object.assign(el.dataset, value);
    } else if (key === 'style' && typeof value === 'object') {
      for (const [prop, v] of Object.entries(value)) {
        if (prop.startsWith('--')) el.style.setProperty(prop, v);
        else el.style[prop] = v;
      }
    } else if (key === 'html') {
      el.innerHTML = value;
    } else if (key.startsWith('on') && typeof value === 'function') {
      el.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (value === true) {
      el.setAttribute(key, '');
    } else {
      el.setAttribute(key, value);
    }
  }

  append(el, children);
  return el;
}

/** Voegt kinderen toe; accepteert strings, nodes, arrays en null. */
export function append(parent, children) {
  for (const child of [children].flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    parent.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return parent;
}

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

/** Escapet tekst voor gebruik in HTML-strings (template literals). */
export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Respecteert de systeeminstelling "minder beweging". */
export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Promise-versie van setTimeout. */
export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * grid.js — het letterraster met sleep-selectie (muis, touch en pen).
 *
 * Selecteren kan op twee manieren:
 *  1. slepen van de eerste naar de laatste letter;
 *  2. tikken op de eerste letter en daarna op de laatste.
 *
 * Bij een selectie wordt onSelect(start, end) aangeroepen met [rij, kolom]-paren.
 * Geeft onSelect `true` terug, dan was het een goed woord.
 */
import { h, prefersReducedMotion } from '../../js/lib/dom.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

/* Acht richtingen, geïndexeerd op hoek (stappen van 45°) */
const OCTANTS = {
  0: [0, 1], 1: [1, 1], 2: [1, 0], 3: [1, -1], 4: [0, -1],
  '-4': [0, -1], '-3': [-1, -1], '-2': [-1, 0], '-1': [-1, 1],
};

export class WordGrid {
  constructor({ onSelect }) {
    this.onSelect = onSelect;
    this.size = 0;
    this.drag = null; // { start, end, moved }
    this.anchor = null; // eerste tik bij tik-tik-selectie

    this.letters = h('div', { class: 'ws-letters' });
    this.svg = document.createElementNS(SVG_NS, 'svg');
    this.svg.classList.add('ws-overlay');
    this.svg.setAttribute('aria-hidden', 'true');
    this.foundLayer = document.createElementNS(SVG_NS, 'g');
    this.selection = document.createElementNS(SVG_NS, 'line');
    this.selection.classList.add('ws-selection');
    this.svg.append(this.foundLayer, this.selection);

    this.el = h('div', { class: 'ws-board' }, this.svg, this.letters);

    this.letters.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    this.letters.addEventListener('pointermove', (e) => this.onPointerMove(e));
    this.letters.addEventListener('pointerup', (e) => this.onPointerUp(e));
    this.letters.addEventListener('pointercancel', () => this.cancel());
  }

  /** Laadt een nieuw raster (array van rijen met letters). */
  load(grid) {
    this.size = grid.length;
    this.el.style.setProperty('--n', this.size);
    this.svg.setAttribute('viewBox', `0 0 ${this.size} ${this.size}`);
    this.foundLayer.replaceChildren();
    this.cancel();

    this.cells = [];
    this.letters.replaceChildren(
      ...grid.flatMap((row, r) =>
        row.map((letter, c) => {
          const cell = h('span', { class: 'ws-cell', dataset: { r, c } }, letter);
          this.cells.push(cell);
          return cell;
        }),
      ),
    );
  }

  /** Tekent een gevonden woord als gekleurde markering. */
  markFound(start, end, color, { animate = true } = {}) {
    const line = this.makeLine(start, end);
    line.classList.add('ws-found');
    line.style.stroke = color;
    this.foundLayer.append(line);

    for (const [r, c] of this.cellsOnLine(start, end)) {
      this.cells[r * this.size + c].classList.add('is-found');
    }

    if (animate && !prefersReducedMotion()) {
      line.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, easing: 'ease-out' });
    }
  }

  /* ---------------- Selectie ---------------- */

  onPointerDown(event) {
    const cell = this.cellFromEvent(event, false);
    if (!cell) return;
    event.preventDefault();
    this.letters.setPointerCapture(event.pointerId);
    this.drag = { start: cell, end: cell, moved: false };
    this.drawSelection(cell, cell);
  }

  onPointerMove(event) {
    if (!this.drag) return;
    const raw = this.cellFromEvent(event, true);
    const end = this.snap(this.drag.start, raw);
    if (end[0] !== this.drag.end[0] || end[1] !== this.drag.end[1]) {
      this.drag.end = end;
      this.drag.moved = true;
      this.drawSelection(this.drag.start, end);
    }
  }

  onPointerUp() {
    if (!this.drag) return;
    const { start, end, moved } = this.drag;
    this.drag = null;

    if (moved && !same(start, end)) {
      this.anchor = null;
      this.finish(start, end);
      return;
    }

    // Tik zonder slepen: eerste of tweede tik van tik-tik-selectie
    if (this.anchor && !same(this.anchor, start) && inLine(this.anchor, start)) {
      const anchor = this.anchor;
      this.anchor = null;
      this.finish(anchor, start);
    } else if (this.anchor && same(this.anchor, start)) {
      this.cancel();
    } else {
      this.anchor = start;
      this.drawSelection(start, start);
    }
  }

  finish(start, end) {
    const correct = this.onSelect(start, end);
    if (!correct && !prefersReducedMotion()) {
      this.selection.classList.add('is-miss');
      setTimeout(() => {
        this.selection.classList.remove('is-miss');
        this.hideSelection();
      }, 320);
    } else {
      this.hideSelection();
    }
  }

  cancel() {
    this.drag = null;
    this.anchor = null;
    this.hideSelection();
  }

  /* ---------------- Hulpfuncties ---------------- */

  /** Cel onder de aanwijzer. `fractional` geeft kommagetallen (voor de hoek). */
  cellFromEvent(event, fractional) {
    const rect = this.letters.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * this.size;
    const y = ((event.clientY - rect.top) / rect.height) * this.size;
    if (fractional) return [y - 0.5, x - 0.5];
    const r = Math.floor(y);
    const c = Math.floor(x);
    return r >= 0 && r < this.size && c >= 0 && c < this.size ? [r, c] : null;
  }

  /** Rondt een vrije richting af naar de dichtstbijzijnde van de 8 richtingen. */
  snap([r0, c0], [rawR, rawC]) {
    const dr = rawR - r0;
    const dc = rawC - c0;
    if (Math.hypot(dr, dc) < 0.5) return [r0, c0];

    const [sr, sc] = OCTANTS[Math.round(Math.atan2(dr, dc) / (Math.PI / 4))];
    let length = sr && sc ? Math.round((Math.abs(dr) + Math.abs(dc)) / 2) : Math.round(Math.max(Math.abs(dr), Math.abs(dc)));

    const inside = (k) => {
      const r = r0 + sr * k;
      const c = c0 + sc * k;
      return r >= 0 && r < this.size && c >= 0 && c < this.size;
    };
    while (length > 0 && !inside(length)) length--;
    return [r0 + sr * length, c0 + sc * length];
  }

  cellsOnLine([r1, c1], [r2, c2]) {
    const dr = Math.sign(r2 - r1);
    const dc = Math.sign(c2 - c1);
    const length = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1));
    return Array.from({ length: length + 1 }, (_, k) => [r1 + dr * k, c1 + dc * k]);
  }

  makeLine([r1, c1], [r2, c2]) {
    const line = document.createElementNS(SVG_NS, 'line');
    line.setAttribute('x1', c1 + 0.5);
    line.setAttribute('y1', r1 + 0.5);
    line.setAttribute('x2', c2 + 0.5);
    line.setAttribute('y2', r2 + 0.5);
    return line;
  }

  drawSelection([r1, c1], [r2, c2]) {
    this.selection.setAttribute('x1', c1 + 0.5);
    this.selection.setAttribute('y1', r1 + 0.5);
    this.selection.setAttribute('x2', c2 + 0.5);
    this.selection.setAttribute('y2', r2 + 0.5);
    this.selection.classList.add('is-visible');
  }

  hideSelection() {
    this.selection.classList.remove('is-visible');
  }
}

const same = (a, b) => a[0] === b[0] && a[1] === b[1];
const inLine = ([r1, c1], [r2, c2]) =>
  r1 === r2 || c1 === c2 || Math.abs(r2 - r1) === Math.abs(c2 - c1);

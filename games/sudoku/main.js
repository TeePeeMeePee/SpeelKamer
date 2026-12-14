/**
 * main.js — Sudoku: spelverloop, invoer, opslaan en vensters.
 *
 * Niveau via de URL:  ?niveau=makkelijk | normaal | lastig
 */
import { h } from '../../js/lib/dom.js';
import { storage } from '../../js/lib/storage.js';
import { formatTime } from '../../js/lib/format.js';
import { setProgress, endOfToday } from '../../js/lib/progress.js';
import { createTopbar } from '../../js/components/topbar.js';
import { createSegmented } from '../../js/components/segmented.js';
import { openModal, isModalOpen } from '../../js/components/modal.js';
import { toast } from '../../js/components/toast.js';
import { Timer } from '../../js/components/timer.js';
import { icon } from '../../js/components/icons.js';
import { LEVELS, PEERS, generate, rowOf, colOf, boxOf } from './generator.js';
import { SudokuBoard } from './board.js';
import { SudokuControls } from './controls.js';

const params = new URLSearchParams(location.search);
let level = params.get('niveau') in LEVELS ? params.get('niveau') : 'makkelijk';

/* ------------------------------------------------------------------ */
/* Toestand                                                            */
/* ------------------------------------------------------------------ */

let game; // zie newGame() voor de vorm
let selected = null;
let notesMode = false;
let undoStack = []; // stapel met { cells: [{ i, value, note }] } voor ongedaan maken

const saveKey = () => `sudoku:save:${level}`;

function newGame() {
  const { puzzle, solution } = generate(level);
  return {
    level,
    puzzle,
    solution,
    values: puzzle.slice(),
    notes: new Array(81).fill(0),
    hinted: [],
    mistakes: 0,
    seconds: 0,
    done: false,
  };
}

function loadOrCreate() {
  const saved = storage.get(saveKey());
  return saved && !saved.done ? saved : newGame();
}

function save() {
  game.seconds = timer.seconds;
  storage.set(saveKey(), game);
  const started = game.values.some((v, i) => v !== game.puzzle[i]);
  if (!game.done && started) setProgress(`sudoku-${level}`, `Ga verder · ${formatTime(game.seconds)}`);
}

/* ------------------------------------------------------------------ */
/* Opbouw van de pagina                                                */
/* ------------------------------------------------------------------ */

const topbar = createTopbar({
  title: 'Sudoku',
  subtitle: LEVELS[level].label,
  actions: [
    { icon: 'help', label: 'Spelregels', onClick: showHelp },
    { icon: 'refresh', label: 'Nieuwe sudoku', onClick: requestNewGame },
  ],
});

const levelSwitch = createSegmented({
  label: 'Niveau',
  value: level,
  options: Object.entries(LEVELS).map(([value, { label }]) => ({ value, label })),
  onChange: switchLevel,
});

const timeChip = h('span', { class: 'chip', title: 'Speeltijd' });
const mistakeChip = h('span', { class: 'chip', title: 'Fouten' });

const timer = new Timer({
  onTick: (seconds) => {
    timeChip.innerHTML = `${icon('clock')}<span>${formatTime(seconds)}</span>`;
    if (seconds % 5 === 0 && !game?.done) save();
  },
});

const board = new SudokuBoard({ onSelect: select });
const controls = new SudokuControls({
  onDigit: inputDigit,
  onErase: erase,
  onUndo: undo,
  onToggleNotes: toggleNotes,
  onHint: hint,
});

document.body.prepend(topbar.el);
document.querySelector('#game').append(
  h('div', { class: 'toolbar' }, levelSwitch.el),
  h(
    'div',
    { class: 'sudoku-layout' },
    h('section', { class: 'panel sudoku-board-panel' }, board.el),
    h(
      'aside',
      { class: 'panel sudoku-side' },
      h('div', { class: 'sudoku-status' }, timeChip, mistakeChip),
      controls.el,
      h('p', { class: 'sudoku-keys' }, 'Toetsenbord: 1–9, pijltjes, Backspace, N voor notities, Ctrl+Z.'),
    ),
  ),
);

start(loadOrCreate());

/* ------------------------------------------------------------------ */
/* Spelverloop                                                         */
/* ------------------------------------------------------------------ */

function start(newState) {
  game = newState;
  undoStack = [];
  notesMode = false;
  selected = game.values.findIndex((v) => v === 0);
  if (selected < 0) selected = 0;
  timer.start(game.seconds);
  render();
}

function render() {
  board.render({ ...game, selected });

  const remaining = Array(10).fill(9);
  game.values.forEach((v, i) => {
    if (v && v === game.solution[i]) remaining[v]--;
  });
  controls.update({ remaining, notesMode, canUndo: undoStack.length > 0 });

  mistakeChip.textContent = `Fouten: ${game.mistakes}`;
  timeChip.innerHTML = `${icon('clock')}<span>${formatTime(timer.seconds)}</span>`;
}

function select(index) {
  selected = index;
  render();
  board.focus(index);
}

const isEditable = (i) => i !== null && !game.done && game.puzzle[i] === 0;

/** Bewaart de huidige waarden van cellen zodat we ze kunnen terugzetten. */
function snapshot(indices) {
  undoStack.push({ cells: indices.map((i) => ({ i, value: game.values[i], note: game.notes[i] })) });
  if (undoStack.length > 300) undoStack.shift();
}

function inputDigit(digit) {
  if (!isEditable(selected)) return;
  const i = selected;

  if (notesMode) {
    if (game.values[i]) return;
    snapshot([i]);
    game.notes[i] ^= 1 << digit;
    afterChange();
    return;
  }

  if (game.values[i] === digit) return;

  const bit = 1 << digit;
  const touched = PEERS[i].filter((p) => game.notes[p] & bit);
  snapshot([i, ...touched]);

  game.values[i] = digit;
  game.notes[i] = 0;
  touched.forEach((p) => (game.notes[p] &= ~bit)); // notitie wegstrepen bij buren

  if (digit !== game.solution[i]) {
    game.mistakes++;
  } else {
    flashCompletedGroups(i);
  }
  afterChange();
}

function erase() {
  if (!isEditable(selected)) return;
  const i = selected;
  if (!game.values[i] && !game.notes[i]) return;
  snapshot([i]);
  game.values[i] = 0;
  game.notes[i] = 0;
  afterChange();
}

function undo() {
  const entry = undoStack.pop();
  if (!entry || game.done) return;
  for (const { i, value, note } of entry.cells) {
    game.values[i] = value;
    game.notes[i] = note;
  }
  selected = entry.cells[0].i;
  afterChange();
}

function toggleNotes() {
  notesMode = !notesMode;
  render();
}

function hint() {
  if (game.done) return;
  const needsHelp = (i) => game.values[i] !== game.solution[i];

  let target = isEditable(selected) && needsHelp(selected) ? selected : null;
  if (target === null) {
    const open = game.values.map((_, i) => i).filter(needsHelp);
    if (!open.length) return;
    target = open[Math.floor(Math.random() * open.length)];
  }

  const digit = game.solution[target];
  const bit = 1 << digit;
  const touched = PEERS[target].filter((p) => game.notes[p] & bit);
  snapshot([target, ...touched]);

  game.values[target] = digit;
  game.notes[target] = 0;
  touched.forEach((p) => (game.notes[p] &= ~bit));
  game.hinted.push(target);
  selected = target;

  flashCompletedGroups(target);
  afterChange();
}

function afterChange() {
  render();
  if (game.values.every((v, i) => v === game.solution[i])) win();
  else save();
}

function flashCompletedGroups(i) {
  const groups = [
    (j) => rowOf(j) === rowOf(i),
    (j) => colOf(j) === colOf(i),
    (j) => boxOf(j) === boxOf(i),
  ];
  for (const inGroup of groups) {
    const cells = game.values.map((_, j) => j).filter(inGroup);
    if (cells.every((j) => game.values[j] === game.solution[j])) board.flash(cells);
  }
}

function win() {
  game.done = true;
  timer.stop();
  game.seconds = timer.seconds;
  storage.set(saveKey(), game);

  const bestKey = `sudoku:best:${level}`;
  const best = storage.get(bestKey);
  const isRecord = !game.hinted.length && (!best || game.seconds < best);
  if (isRecord) storage.set(bestKey, game.seconds);

  setProgress(`sudoku-${level}`, `Opgelost in ${formatTime(game.seconds)}`, { until: endOfToday() });

  selected = null;
  render();
  board.celebrate();

  const stat = (value, label) =>
    h('div', { class: 'stat' }, h('span', { class: 'stat__value' }, value), h('span', { class: 'stat__label' }, label));

  setTimeout(() => {
    openModal({
      title: isRecord ? 'Nieuw record!' : 'Opgelost!',
      content: h(
        'div',
        {},
        h('p', {}, `Je hebt de sudoku op niveau ${LEVELS[level].label.toLowerCase()} opgelost.`),
        h(
          'div',
          { class: 'stat-row', style: { marginTop: '14px' } },
          stat(formatTime(game.seconds), 'Tijd'),
          stat(game.mistakes, 'Fouten'),
          stat(game.hinted.length, 'Hints'),
        ),
        storage.get(bestKey)
          ? h('p', { style: { marginTop: '12px' } }, 'Beste tijd zonder hints: ', h('strong', {}, formatTime(storage.get(bestKey))))
          : null,
      ),
      actions: [{ label: 'Nieuwe sudoku', onClick: () => start(newGame()) }],
    });
  }, 900);
}

function switchLevel(newLevel) {
  save();
  level = newLevel;
  topbar.setSubtitle(LEVELS[level].label);
  window.history.replaceState(null, '', `?niveau=${level}`);
  start(loadOrCreate());
}

function requestNewGame() {
  const started = game.values.some((v, i) => v !== game.puzzle[i]);
  if (!started || game.done) {
    start(newGame());
    return;
  }
  openModal({
    title: 'Nieuwe sudoku?',
    content: h('p', {}, 'Je voortgang van deze puzzel gaat dan verloren.'),
    actions: [
      { label: 'Nieuwe sudoku', onClick: () => start(newGame()) },
      { label: 'Verder spelen', variant: 'ghost' },
    ],
  });
}

function showHelp() {
  openModal({
    title: 'Hoe speel je Sudoku?',
    content: h(
      'div',
      {},
      h('p', {}, 'Vul het raster zo in dat elke ', h('strong', {}, 'rij'), ', elke ', h('strong', {}, 'kolom'), ' en elk ', h('strong', {}, '3×3-blok'), ' de cijfers 1 tot en met 9 precies één keer bevat.'),
      h('p', {}, 'Kies een vakje en tik op een cijfer. Foute cijfers worden rood.'),
      h('p', {}, h('strong', {}, 'Notities'), ': zet ze aan om kleine kandidaat-cijfers in een vakje te zetten. Ze worden automatisch weggestreept als je een cijfer plaatst.'),
      h('p', {}, h('strong', {}, 'Hint'), ': vult het gekozen vakje (of een willekeurig vakje) correct in.'),
      h('p', {}, 'Je voortgang wordt automatisch bewaard.'),
    ),
    actions: [{ label: 'Begrepen' }],
  });
}

/* ------------------------------------------------------------------ */
/* Toetsenbord                                                         */
/* ------------------------------------------------------------------ */

document.addEventListener('keydown', (event) => {
  if (isModalOpen() || event.altKey) return;

  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
    event.preventDefault();
    undo();
    return;
  }
  if (event.ctrlKey || event.metaKey) return;

  const digitMatch = /^(Digit|Numpad)([1-9])$/.exec(event.code);
  if (digitMatch) {
    event.preventDefault();
    const digit = Number(digitMatch[2]);
    if (event.shiftKey) {
      // Shift + cijfer = notitie, ongeacht de modus
      const previous = notesMode;
      notesMode = true;
      inputDigit(digit);
      notesMode = previous;
      render();
    } else {
      inputDigit(digit);
    }
    return;
  }

  const moves = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 };
  if (event.key in moves) {
    event.preventDefault();
    const current = selected ?? 40;
    let r = rowOf(current);
    let c = colOf(current);
    if (event.key === 'ArrowUp') r = (r + 8) % 9;
    if (event.key === 'ArrowDown') r = (r + 1) % 9;
    if (event.key === 'ArrowLeft') c = (c + 8) % 9;
    if (event.key === 'ArrowRight') c = (c + 1) % 9;
    select(r * 9 + c);
    return;
  }

  if (['Backspace', 'Delete', '0'].includes(event.key)) {
    event.preventDefault();
    erase();
  } else if (event.key.toLowerCase() === 'n') {
    toggleNotes();
    toast(notesMode ? 'Notities aan' : 'Notities uit', { duration: 900 });
  }
});

window.addEventListener('pagehide', () => {
  if (!game.done) save();
});

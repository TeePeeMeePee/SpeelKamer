/**
 * main.js — Woordzoeker: thema en niveau kiezen, woorden vinden, opslaan.
 *
 * Via de URL:  ?thema=dieren&niveau=makkelijk
 */
import { h } from '../../js/lib/dom.js';
import { storage } from '../../js/lib/storage.js';
import { formatTime, capitalize } from '../../js/lib/format.js';
import { setProgress, endOfToday } from '../../js/lib/progress.js';
import { createTopbar } from '../../js/components/topbar.js';
import { createSegmented } from '../../js/components/segmented.js';
import { openModal } from '../../js/components/modal.js';
import { toast } from '../../js/components/toast.js';
import { Timer } from '../../js/components/timer.js';
import { icon } from '../../js/components/icons.js';
import { THEMES, getTheme } from './themes.js';
import { LEVELS, generatePuzzle, lettersBetween } from './generator.js';
import { WordGrid } from './grid.js';
import { WordList } from './wordlist.js';

const COLORS = ['#6ddfa1', '#f8b704', '#ff8fb1', '#a1a2e2', '#7fd3ff', '#f26837', '#b6ec6c', '#d6a2ff'];
const CHEERS = ['Gevonden!', 'Top!', 'Goed gezien!', 'Lekker bezig!', 'Ja!'];

const params = new URLSearchParams(location.search);
let themeId = getTheme(params.get('thema')).id;
let level = params.get('niveau') in LEVELS ? params.get('niveau') : 'makkelijk';

/** @type {{ theme: string, level: string, puzzle: object, found: {word: string, start: number[], end: number[]}[], seconds: number, done: boolean }} */
let game;

/* ------------------------------------------------------------------ */
/* Opbouw van de pagina                                                */
/* ------------------------------------------------------------------ */

const topbar = createTopbar({
  title: 'Woordzoeker',
  subtitle: getTheme(themeId).naam,
  actions: [
    { icon: 'help', label: 'Spelregels', onClick: showHelp },
    { icon: 'refresh', label: 'Nieuwe puzzel', onClick: () => start(newGame()) },
  ],
});

const themeSwitch = createSegmented({
  label: 'Thema',
  scrollable: true,
  value: themeId,
  options: THEMES.map((theme) => ({ value: theme.id, label: theme.naam })),
  onChange: (value) => {
    themeId = value;
    changeSettings();
  },
});

const levelSwitch = createSegmented({
  label: 'Niveau',
  value: level,
  options: Object.entries(LEVELS).map(([value, { label }]) => ({ value, label })),
  onChange: (value) => {
    level = value;
    changeSettings();
  },
});

const timeChip = h('span', { class: 'chip', title: 'Speeltijd' });
const timer = new Timer({
  onTick: (seconds) => {
    timeChip.innerHTML = `${icon('clock')}<span>${formatTime(seconds)}</span>`;
    if (seconds % 5 === 0 && game && !game.done) save();
  },
});

const grid = new WordGrid({ onSelect: checkSelection });
const wordList = new WordList();

document.body.prepend(topbar.el);
document.querySelector('#game').append(
  h('div', { class: 'toolbar' }, themeSwitch.el, levelSwitch.el),
  h(
    'div',
    { class: 'ws-layout' },
    h('section', { class: 'panel ws-board-panel' }, grid.el),
    h(
      'aside',
      { class: 'panel ws-side' },
      h('div', { class: 'ws-side__status' }, timeChip),
      wordList.el,
      h('p', { class: 'ws-tip' }, 'Sleep over de letters, of tik op de eerste en daarna op de laatste letter.'),
    ),
  ),
);

start(loadOrCreate());

/* ------------------------------------------------------------------ */
/* Spelverloop                                                         */
/* ------------------------------------------------------------------ */

function newGame() {
  const puzzle = generatePuzzle({ words: getTheme(themeId).woorden, level });
  return { theme: themeId, level, puzzle, found: [], seconds: 0, done: false };
}

function loadOrCreate() {
  const saved = storage.get('woordzoeker:save');
  const matches = saved && saved.theme === themeId && saved.level === level && !saved.done;
  return matches ? saved : newGame();
}

function save() {
  game.seconds = timer.seconds;
  storage.set('woordzoeker:save', game);
  if (!game.done && game.found.length) {
    setProgress(`woordzoeker-${game.theme}`, `Ga verder · ${game.found.length}/${game.puzzle.words.length}`);
  }
}

function start(state) {
  game = state;
  grid.load(game.puzzle.grid);
  wordList.setWords(game.puzzle.words.map((w) => w.word));
  game.found.forEach((f, i) => {
    const color = COLORS[i % COLORS.length];
    grid.markFound(f.start, f.end, color, { animate: false });
    wordList.markFound(f.word, color);
  });
  timer.start(game.seconds);
  save();
}

function changeSettings() {
  if (game && !game.done && game.found.length) save();
  topbar.setSubtitle(getTheme(themeId).naam);
  window.history.replaceState(null, '', `?thema=${themeId}&niveau=${level}`);
  start(loadOrCreate());
}

/** Wordt aangeroepen door het raster. Geeft true terug bij een goed woord. */
function checkSelection(start, end) {
  if (game.done) return false;
  const text = lettersBetween(game.puzzle.grid, start, end);
  if (!text) return false;

  const reversed = [...text].reverse().join('');
  const open = game.puzzle.words.filter((w) => !game.found.some((f) => f.word === w.word));
  const match = open.find((w) => w.word === text) ?? open.find((w) => w.word === reversed);
  if (!match) return false;

  const color = COLORS[game.found.length % COLORS.length];
  game.found.push({ word: match.word, start, end });
  grid.markFound(start, end, color);
  wordList.markFound(match.word, color);

  if (game.found.length === game.puzzle.words.length) {
    win();
  } else {
    toast(`${CHEERS[Math.floor(Math.random() * CHEERS.length)]} ${capitalize(match.word)}`, { duration: 1100 });
    save();
  }
  return true;
}

function win() {
  game.done = true;
  timer.stop();
  game.seconds = timer.seconds;
  storage.set('woordzoeker:save', game);
  setProgress(`woordzoeker-${game.theme}`, `Opgelost in ${formatTime(game.seconds)}`, { until: endOfToday() });

  const bestKey = `woordzoeker:best:${game.theme}:${game.level}`;
  const best = storage.get(bestKey);
  const isRecord = !best || game.seconds < best;
  if (isRecord) storage.set(bestKey, game.seconds);

  const stat = (value, label) =>
    h('div', { class: 'stat' }, h('span', { class: 'stat__value' }, value), h('span', { class: 'stat__label' }, label));

  setTimeout(() => {
    openModal({
      title: isRecord ? 'Nieuw record!' : 'Alles gevonden!',
      content: h(
        'div',
        {},
        h('p', {}, `Je vond alle ${game.puzzle.words.length} woorden in het thema ${getTheme(game.theme).naam.toLowerCase()}.`),
        h(
          'div',
          { class: 'stat-row', style: { marginTop: '14px' } },
          stat(formatTime(game.seconds), 'Tijd'),
          stat(formatTime(storage.get(bestKey)), 'Record'),
        ),
      ),
      actions: [
        { label: 'Nieuwe puzzel', onClick: () => start(newGame()) },
        {
          label: 'Ander thema',
          variant: 'ghost',
          onClick: () => {
            themeSwitch.el.scrollIntoView({ block: 'center', behavior: 'smooth' });
            themeSwitch.el.animate(
              [{ transform: 'scale(1)' }, { transform: 'scale(1.05)' }, { transform: 'scale(1)' }],
              { duration: 500, delay: 200, easing: 'ease-in-out' },
            );
          },
        },
      ],
    });
  }, 500);
}

function showHelp() {
  openModal({
    title: 'Hoe speel je?',
    content: h(
      'div',
      {},
      h('p', {}, 'Alle woorden uit de lijst zitten verstopt in het raster: horizontaal, verticaal of schuin.'),
      h('p', {}, h('strong', {}, 'Sleep'), ' van de eerste naar de laatste letter van een woord, of ', h('strong', {}, 'tik'), ' op de eerste en daarna op de laatste letter.'),
      h(
        'p',
        {},
        h('strong', {}, 'Makkelijk'), ': van links naar rechts, van boven naar beneden en schuin omlaag. ',
        h('strong', {}, 'Normaal'), ': ook schuin omhoog. ',
        h('strong', {}, 'Lastig'), ': alle richtingen, ook achterstevoren.',
      ),
    ),
    actions: [{ label: 'Zoeken maar!' }],
  });
}

window.addEventListener('pagehide', () => {
  if (game && !game.done) save();
});

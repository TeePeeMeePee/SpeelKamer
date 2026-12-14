/**
 * main.js — Wordle: koppelt bord, toetsenbord, logica en opslag aan elkaar.
 *
 * Modi (via de URL):
 *   ?modus=dag       → één woord per dag, hetzelfde voor iedereen
 *   ?modus=oneindig  → zoveel woorden als je wilt
 */
import { h } from '../../js/lib/dom.js';
import { storage } from '../../js/lib/storage.js';
import { dateKey } from '../../js/lib/random.js';
import { setProgress, clearProgress, endOfToday } from '../../js/lib/progress.js';
import { createTopbar } from '../../js/components/topbar.js';
import { createSegmented } from '../../js/components/segmented.js';
import { openModal, isModalOpen } from '../../js/components/modal.js';
import { toast } from '../../js/components/toast.js';
import { Board } from './board.js';
import { Keyboard } from './keyboard.js';
import { loadStats, recordResult, renderStats } from './stats.js';
import {
  WORD_LENGTH,
  MAX_GUESSES,
  evaluateGuess,
  isValidGuess,
  getDailyWord,
  getDailyNumber,
  getRandomWord,
  keyStatesFrom,
  shareGrid,
} from './logic.js';

const MODES = {
  dag: { label: 'Woord van de dag', tileId: 'wordle-dag' },
  oneindig: { label: 'Oneindig', tileId: 'wordle-oneindig' },
};
const PRAISE = ['Geniaal!', 'Fantastisch!', 'Prachtig!', 'Knap gedaan!', 'Goed zo!', 'Pfoe, op het nippertje!'];

const requested = new URLSearchParams(location.search).get('modus');
const mode = requested in MODES ? requested : 'dag';

/* ------------------------------------------------------------------ */
/* Toestand                                                            */
/* ------------------------------------------------------------------ */

/** @type {{answer: string, guesses: string[], status: 'playing'|'won'|'lost', date?: string}} */
let state = loadGame();
let current = ''; // letters die nu getypt worden
let busy = false; // true tijdens animaties

function loadGame() {
  const saved = storage.get(`wordle:${mode}`);
  if (mode === 'dag') {
    const today = dateKey();
    if (saved?.date === today && saved.answer === getDailyWord()) return saved;
    return { date: today, answer: getDailyWord(), guesses: [], status: 'playing' };
  }
  if (saved?.answer) return saved;
  return { answer: getRandomWord(), guesses: [], status: 'playing' };
}

const saveGame = () => storage.set(`wordle:${mode}`, state);

/* ------------------------------------------------------------------ */
/* Opbouw van de pagina                                                */
/* ------------------------------------------------------------------ */

const actions = [
  { icon: 'help', label: 'Spelregels', onClick: showHelp },
  { icon: 'stats', label: 'Statistieken', onClick: () => showStats() },
];
if (mode === 'oneindig') actions.push({ icon: 'refresh', label: 'Nieuw woord', onClick: requestNewWord });

const topbar = createTopbar({ title: 'Wordle', subtitle: MODES[mode].label, actions });

const modeSwitch = createSegmented({
  label: 'Spelmodus',
  value: mode,
  options: [
    { value: 'dag', label: 'Woord van de dag' },
    { value: 'oneindig', label: 'Oneindig' },
  ],
  onChange: (value) => {
    location.search = `?modus=${value}`;
  },
});

const board = new Board();
const keyboard = new Keyboard({ onKey: handleKey });

document.body.prepend(topbar.el);
document.querySelector('#game').append(
  modeSwitch.el,
  h('section', { class: 'panel wordle-panel' }, board.el, keyboard.el),
);

restoreBoard();

if (!storage.get('wordle:seenHelp')) {
  storage.set('wordle:seenHelp', true);
  showHelp();
} else if (state.status !== 'playing') {
  setTimeout(() => showStats({ afterGame: true }), 400);
}

/* ------------------------------------------------------------------ */
/* Invoer                                                              */
/* ------------------------------------------------------------------ */

document.addEventListener('keydown', (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey || isModalOpen()) return;
  if (event.key === 'Enter') {
    event.preventDefault();
    handleKey('enter');
  } else if (event.key === 'Backspace') {
    handleKey('backspace');
  } else if (/^[a-z]$/i.test(event.key)) {
    handleKey(event.key.toLowerCase());
  }
});

function handleKey(key) {
  if (busy || state.status !== 'playing') return;

  if (key === 'enter') {
    submitGuess();
    return;
  }
  if (key === 'backspace') current = current.slice(0, -1);
  else if (current.length < WORD_LENGTH) current += key;

  board.setRow(state.guesses.length, current);
}

async function submitGuess() {
  const row = state.guesses.length;

  if (current.length < WORD_LENGTH) {
    board.shake(row);
    toast('Te weinig letters');
    return;
  }
  if (!isValidGuess(current)) {
    board.shake(row);
    toast('Niet in de woordenlijst');
    return;
  }

  const guess = current;
  current = '';
  state.guesses.push(guess);

  const won = guess === state.answer;
  const lost = !won && state.guesses.length >= MAX_GUESSES;
  if (won) state.status = 'won';
  if (lost) state.status = 'lost';

  // Eerst opslaan (en statistiek bijwerken), dan pas animeren:
  // zo kun je niet valsspelen door tijdens de animatie te verversen.
  saveGame();
  if (won || lost) recordResult(mode, { won, guessCount: state.guesses.length });
  updateProgress();

  busy = true;
  await board.reveal(row, evaluateGuess(guess, state.answer));
  keyboard.setStates(keyStatesFrom(state.guesses, state.answer));
  busy = false;

  if (won) {
    toast(PRAISE[row]);
    board.bounce(row);
    setTimeout(() => showStats({ afterGame: true }), 1700);
  } else if (lost) {
    toast(`Het woord was ${state.answer.toUpperCase()}`, { duration: 3200 });
    setTimeout(() => showStats({ afterGame: true }), 2200);
  }
}

/* ------------------------------------------------------------------ */
/* Spelverloop                                                         */
/* ------------------------------------------------------------------ */

function restoreBoard() {
  board.reset();
  state.guesses.forEach((guess, row) => {
    board.setRow(row, guess);
    board.reveal(row, evaluateGuess(guess, state.answer), { animate: false });
  });
  keyboard.setStates(keyStatesFrom(state.guesses, state.answer));
}

function startNewWord() {
  state = { answer: getRandomWord(state.answer), guesses: [], status: 'playing' };
  current = '';
  saveGame();
  restoreBoard();
}

/** Oneindig: nieuw woord. Halverwege stoppen telt als verloren. */
function requestNewWord() {
  if (busy) return;
  if (state.status !== 'playing' || state.guesses.length === 0) {
    startNewWord();
    return;
  }
  openModal({
    title: 'Nieuw woord?',
    content: h('p', {}, 'Je bent nog bezig. Als je nu een nieuw woord kiest, telt dit woord als verloren.'),
    actions: [
      {
        label: 'Nieuw woord',
        onClick: () => {
          recordResult(mode, { won: false, guessCount: state.guesses.length });
          toast(`Het woord was ${state.answer.toUpperCase()}`, { duration: 2600 });
          startNewWord();
          updateProgress();
        },
      },
      { label: 'Verder spelen', variant: 'ghost' },
    ],
  });
}

function updateProgress() {
  const { tileId } = MODES[mode];
  const count = state.guesses.length;

  if (mode === 'dag') {
    const until = endOfToday();
    if (state.status === 'won') setProgress(tileId, `Opgelost in ${count}/6`, { until });
    else if (state.status === 'lost') setProgress(tileId, 'Morgen een nieuw woord', { until });
    else if (count > 0) setProgress(tileId, `Bezig · ${count}/6`, { until });
    return;
  }

  const { streak } = loadStats(mode);
  if (streak > 0) setProgress(tileId, `Reeks van ${streak}`);
  else clearProgress(tileId);
}

/* ------------------------------------------------------------------ */
/* Vensters                                                            */
/* ------------------------------------------------------------------ */

function showStats({ afterGame = false } = {}) {
  const finished = state.status !== 'playing';
  const won = state.status === 'won';
  const stats = loadStats(mode);

  const content = h('div', {});

  if (afterGame && finished) {
    content.append(
      h(
        'p',
        { class: 'wordle-result' },
        won ? 'Goed geraden! Het woord was ' : 'Helaas. Het woord was ',
        h('strong', {}, state.answer.toUpperCase()),
        '. ',
        h(
          'a',
          { href: `https://www.woorden.org/woord/${state.answer}`, target: '_blank', rel: 'noopener' },
          'Betekenis opzoeken',
        ),
      ),
    );
  }

  content.append(renderStats(stats, { highlight: won ? state.guesses.length : null }));

  let countdownTimer = null;
  if (mode === 'dag') {
    const countdown = h('strong', { class: 'wordle-countdown__time' });
    const tick = () => {
      const ms = endOfToday() - Date.now();
      const hms = [ms / 3_600_000, (ms / 60_000) % 60, (ms / 1000) % 60].map((n) =>
        String(Math.floor(n)).padStart(2, '0'),
      );
      countdown.textContent = hms.join(':');
    };
    tick();
    countdownTimer = setInterval(tick, 1000);
    content.append(h('p', { class: 'wordle-countdown' }, 'Volgende woord over ', countdown));
  }

  const modalActions = [];
  if (finished) modalActions.push({ label: 'Deel resultaat', icon: 'share', onClick: share, close: false });
  if (mode === 'oneindig' && finished) modalActions.push({ label: 'Nieuw woord', onClick: startNewWord });
  if (mode === 'dag' && finished) {
    modalActions.push({
      label: 'Speel oneindig',
      variant: 'ghost',
      onClick: () => (location.search = '?modus=oneindig'),
    });
  }

  openModal({
    title: afterGame && finished ? (won ? 'Gewonnen!' : 'Volgende keer beter') : 'Statistieken',
    content,
    actions: modalActions,
    onClose: () => clearInterval(countdownTimer),
  });
}

async function share() {
  const score = state.status === 'won' ? state.guesses.length : 'X';
  const title = mode === 'dag' ? `Wordle #${getDailyNumber()}` : 'Wordle oneindig';
  const text = `Puzzelkamer · ${title} · ${score}/6\n\n${shareGrid(state.guesses, state.answer)}`;
  try {
    await navigator.clipboard.writeText(text);
    toast('Gekopieerd naar je klembord');
  } catch {
    toast('Kopiëren lukte niet');
  }
}

function showHelp() {
  const example = (word, index, state) =>
    h(
      'div',
      { class: 'help-row' },
      [...word].map((letter, i) =>
        h('span', { class: 'wordle-tile is-filled', dataset: i === index ? { state } : {} }, letter),
      ),
    );

  openModal({
    title: 'Hoe speel je Wordle?',
    content: h(
      'div',
      { class: 'wordle-help' },
      h('p', {}, 'Raad het woord van ', h('strong', {}, '5 letters'), ' in ', h('strong', {}, '6 pogingen'), '.'),
      h('p', {}, 'Elke gok moet een bestaand Nederlands woord zijn. Na elke gok kleuren de letters:'),
      example('paard', 0, 'correct'),
      h('p', {}, h('strong', {}, 'P'), ' zit in het woord, op de goede plek.'),
      example('fiets', 2, 'present'),
      h('p', {}, h('strong', {}, 'E'), ' zit in het woord, maar op een andere plek.'),
      example('molen', 3, 'absent'),
      h('p', {}, h('strong', {}, 'E'), ' zit niet (vaker) in het woord.'),
      h(
        'p',
        { class: 'wordle-help__note' },
        'Tip: IJ telt als twee letters (I + J). Woordenlijst gebaseerd op OpenTaal.',
      ),
    ),
    actions: [{ label: 'Spelen!' }],
  });
}

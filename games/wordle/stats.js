/**
 * stats.js — statistieken per modus (dag / oneindig), opgeslagen in localStorage.
 */
import { h } from '../../js/lib/dom.js';
import { storage } from '../../js/lib/storage.js';
import { dateKey } from '../../js/lib/random.js';
import { MAX_GUESSES } from './logic.js';

const empty = () => ({
  played: 0,
  wins: 0,
  streak: 0,
  maxStreak: 0,
  distribution: Array(MAX_GUESSES).fill(0),
  lastWinDate: null,
});

export function loadStats(mode) {
  return { ...empty(), ...storage.get(`wordle:stats:${mode}`, {}) };
}

/** Verwerkt een afgelopen spel en geeft de nieuwe statistieken terug. */
export function recordResult(mode, { won, guessCount }) {
  const stats = loadStats(mode);
  stats.played++;

  if (won) {
    stats.wins++;
    stats.distribution[guessCount - 1]++;

    if (mode === 'dag') {
      // Reeks telt alleen door als je gisteren ook won
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      stats.streak = stats.lastWinDate === dateKey(yesterday) ? stats.streak + 1 : 1;
      stats.lastWinDate = dateKey();
    } else {
      stats.streak++;
    }
    stats.maxStreak = Math.max(stats.maxStreak, stats.streak);
  } else {
    stats.streak = 0;
  }

  storage.set(`wordle:stats:${mode}`, stats);
  return stats;
}

/** Bouwt de weergave: kerncijfers + verdeling van het aantal pogingen. */
export function renderStats(stats, { highlight = null } = {}) {
  const winPct = stats.played ? Math.round((stats.wins / stats.played) * 100) : 0;
  const max = Math.max(1, ...stats.distribution);

  const stat = (value, label) =>
    h('div', { class: 'stat' }, h('span', { class: 'stat__value' }, value), h('span', { class: 'stat__label' }, label));

  return h(
    'div',
    { class: 'wordle-stats' },
    h(
      'div',
      { class: 'stat-row' },
      stat(stats.played, 'Gespeeld'),
      stat(`${winPct}%`, 'Gewonnen'),
      stat(stats.streak, 'Reeks'),
      stat(stats.maxStreak, 'Record'),
    ),
    h('h3', { class: 'wordle-stats__heading' }, 'Aantal pogingen'),
    h(
      'div',
      { class: 'distribution' },
      stats.distribution.map((count, i) =>
        h(
          'div',
          { class: 'distribution__row' },
          h('span', { class: 'distribution__label' }, i + 1),
          h(
            'span',
            {
              class: ['distribution__bar', highlight === i + 1 && 'is-current'],
              style: { width: `${Math.max(8, (count / max) * 100)}%` },
            },
            count,
          ),
        ),
      ),
    ),
  );
}

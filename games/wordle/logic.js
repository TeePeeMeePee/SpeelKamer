/**
 * logic.js — de spelregels van Wordle, zonder DOM.
 * Hierdoor is de logica makkelijk te testen en te hergebruiken.
 */
import { ANSWERS, GUESSES } from './words.js';
import { createRng, shuffle, dayNumber } from '../../js/lib/random.js';

export const WORD_LENGTH = 5;
export const MAX_GUESSES = 6;

/** Status per letter. */
export const CORRECT = 'correct'; // goede letter, goede plek
export const PRESENT = 'present'; // letter zit erin, andere plek
export const ABSENT = 'absent'; //  letter zit er niet (meer) in

/**
 * Vergelijkt een gok met het antwoord.
 * Houdt correct rekening met dubbele letters:
 * eerst alle groene, daarna gele zolang er nog letters "over" zijn.
 */
export function evaluateGuess(guess, answer) {
  const result = Array(WORD_LENGTH).fill(ABSENT);
  const remaining = {};

  for (let i = 0; i < WORD_LENGTH; i++) {
    if (guess[i] === answer[i]) result[i] = CORRECT;
    else remaining[answer[i]] = (remaining[answer[i]] || 0) + 1;
  }
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (result[i] === CORRECT) continue;
    if (remaining[guess[i]] > 0) {
      result[i] = PRESENT;
      remaining[guess[i]]--;
    }
  }
  return result;
}

export const isValidGuess = (word) => GUESSES.has(word);

/* Vaste volgorde voor het woord van de dag (zelfde voor iedereen). */
const dailyOrder = shuffle(ANSWERS, createRng('puzzelkamer-wordle'));

export function getDailyWord(date = new Date()) {
  const index = ((dayNumber(date) % dailyOrder.length) + dailyOrder.length) % dailyOrder.length;
  return dailyOrder[index];
}

export function getDailyNumber(date = new Date()) {
  return dayNumber(date) + 1;
}

export function getRandomWord(exclude = '') {
  let word;
  do {
    word = ANSWERS[Math.floor(Math.random() * ANSWERS.length)];
  } while (word === exclude && ANSWERS.length > 1);
  return word;
}

/** Combineert de status van alle gokken tot één status per toets. */
const rank = { [ABSENT]: 1, [PRESENT]: 2, [CORRECT]: 3 };

export function keyStatesFrom(guesses, answer) {
  const states = {};
  for (const guess of guesses) {
    evaluateGuess(guess, answer).forEach((state, i) => {
      const letter = guess[i];
      if (!states[letter] || rank[state] > rank[states[letter]]) states[letter] = state;
    });
  }
  return states;
}

/** Emoji-raster om te delen. */
export function shareGrid(guesses, answer) {
  const emoji = { [CORRECT]: '🟩', [PRESENT]: '🟨', [ABSENT]: '⬜' };
  return guesses.map((g) => evaluateGuess(g, answer).map((s) => emoji[s]).join('')).join('\n');
}

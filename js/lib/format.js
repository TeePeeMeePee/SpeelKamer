/** format.js — kleine opmaak-helpers. */

/** 75 → "1:15", 3725 → "1:02:05" */
export function formatTime(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(s / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const seconds = String(s % 60).padStart(2, '0');
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}`
    : `${minutes}:${seconds}`;
}

/** "olifant" → "Olifant" */
export const capitalize = (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();

/** Nederlandse datum: "14 december 2026" */
export const formatDate = (date = new Date()) =>
  date.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });

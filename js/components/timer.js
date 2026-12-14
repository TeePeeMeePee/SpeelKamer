/**
 * timer.js — stopwatch die automatisch pauzeert als het tabblad verborgen is.
 *
 *   const timer = new Timer({ onTick: (s) => label.textContent = formatTime(s) });
 *   timer.start(0);
 *   timer.stop();
 */
export class Timer {
  constructor({ onTick = () => {} } = {}) {
    this.onTick = onTick;
    this.elapsed = 0; // seconden vóór de huidige loop
    this.startedAt = null; // performance.now() van de huidige loop
    this.interval = null;
    this.pausedByVisibility = false;

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.running) {
        this.pause();
        this.pausedByVisibility = true;
      } else if (!document.hidden && this.pausedByVisibility) {
        this.pausedByVisibility = false;
        this.resume();
      }
    });
  }

  get running() {
    return this.startedAt !== null;
  }

  get seconds() {
    const current = this.running ? (performance.now() - this.startedAt) / 1000 : 0;
    return Math.floor(this.elapsed + current);
  }

  start(fromSeconds = 0) {
    this.stop();
    this.elapsed = fromSeconds;
    this.resume();
  }

  resume() {
    if (this.running) return;
    this.startedAt = performance.now();
    this.onTick(this.seconds);
    this.interval = setInterval(() => this.onTick(this.seconds), 500);
  }

  pause() {
    if (!this.running) return;
    this.elapsed = this.seconds;
    this.startedAt = null;
    clearInterval(this.interval);
  }

  stop() {
    this.pause();
    this.pausedByVisibility = false;
  }
}

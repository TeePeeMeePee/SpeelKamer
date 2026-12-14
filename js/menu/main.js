/**
 * menu/main.js — startpunt van het hoofdmenu (index.html).
 */
import { SITE, TILES } from './games.config.js';
import { renderWall } from './wall.js';

const wall = document.querySelector('#wall');
renderWall(wall, TILES);

document.querySelector('[data-site-name]').textContent = SITE.name;
document.querySelector('[data-site-tagline]').textContent = SITE.tagline;
document.querySelector('[data-year]').textContent = new Date().getFullYear();

// Terug vanuit een spel? Dan statuslabels opnieuw tekenen (pagina kan uit de cache komen).
window.addEventListener('pageshow', (event) => {
  if (event.persisted) renderWall(wall, TILES);
});

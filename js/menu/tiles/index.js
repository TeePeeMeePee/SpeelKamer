/**
 * tiles/index.js — koppelt de `art`-naam uit games.config.js aan een ontwerp.
 *
 * Elk ontwerp is een functie (tile) => HTML-string. De bijbehorende CSS
 * staat in css/tiles/<naam>.css. Nieuw ontwerp? Maak beide bestanden,
 * registreer de functie hieronder en link de CSS in index.html.
 */
import letterform from './letterform.js';
import portfolio from './portfolio.js';
import forest from './forest.js';
import blueprint from './blueprint.js';
import cartoon from './cartoon.js';
import neon from './neon.js';
import simple from './simple.js';

export const ARTS = { letterform, portfolio, forest, blueprint, cartoon, neon, simple };

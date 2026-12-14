/**
 * games.config.js — HIER voeg je spellen (tegels) toe aan het hoofdmenu.
 *
 * Elke tegel:
 *   id     unieke naam; spellen gebruiken deze om een status te tonen
 *          ("Opgelost in 3/6") via js/lib/progress.js
 *   game   naam van het spel
 *   title  ondertitel / variant
 *   href   link naar de spelpagina (relatief, zodat het ook op GitHub Pages werkt)
 *   art    ontwerp van de tegel; zie js/menu/tiles/index.js
 *          Gebruik 'simple' voor een nieuw spel zonder eigen ontwerp.
 *   color  (optioneel) achtergrondkleur voor het 'simple'-ontwerp
 *
 * De volgorde hier is de volgorde in het menu.
 */
export const SITE = {
  name: 'Puzzelkamer',
  tagline: 'Drie spellen · zes manieren om te spelen',
};

export const TILES = [
  {
    id: 'wordle-dag',
    game: 'Wordle',
    title: 'Woord van de dag',
    href: 'games/wordle/?modus=dag',
    art: 'letterform',
  },
  {
    id: 'sudoku-makkelijk',
    game: 'Sudoku',
    title: 'Makkelijk',
    href: 'games/sudoku/?niveau=makkelijk',
    art: 'portfolio',
  },
  {
    id: 'sudoku-lastig',
    game: 'Sudoku',
    title: 'Lastig',
    href: 'games/sudoku/?niveau=lastig',
    art: 'forest',
  },
  {
    id: 'woordzoeker-eten',
    game: 'Woordzoeker',
    title: 'Eten & drinken',
    href: 'games/woordzoeker/?thema=eten',
    art: 'blueprint',
  },
  {
    id: 'woordzoeker-dieren',
    game: 'Woordzoeker',
    title: 'Dieren',
    href: 'games/woordzoeker/?thema=dieren',
    art: 'cartoon',
  },
  {
    id: 'wordle-oneindig',
    game: 'Wordle',
    title: 'Oneindig',
    href: 'games/wordle/?modus=oneindig',
    art: 'neon',
  },

  // Voorbeeld van een nieuw spel met het eenvoudige ontwerp:
  // {
  //   id: 'kruiswoord',
  //   game: 'Kruiswoord',
  //   title: 'Mini',
  //   href: 'games/kruiswoord/',
  //   art: 'simple',
  //   color: '#f26837',
  // },
];

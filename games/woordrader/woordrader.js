// woordrader.js — de code voor Woordrader.
//
// Zo werkt het, in het kort:
//   1. Het spel kiest een geheim woord uit de lijst in woorden.js.
//   2. De speler typt een woord van 5 letters en drukt op Enter.
//      Alleen woorden uit de lijst in woorden.js tellen.
//   3. Elke letter krijgt een kleur:
//        goed  (groen)  → goede letter op de goede plek
//        bijna (oranje) → de letter zit in het woord, maar op een andere plek
//        fout  (grijs)  → de letter zit niet in het woord
//   4. Geraden binnen 6 beurten? Gewonnen! Anders zie je het woord.


/* ================================================================
   1. INSTELLINGEN
   ================================================================ */

const LENGTE = 5;      // letters per woord
const BEURTEN = 6;     // aantal pogingen

// De toetsen van het toetsenbord op het scherm, rij voor rij
const TOETSEN = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['Enter', 'z', 'x', 'c', 'v', 'b', 'n', 'm', 'Wis'],
];


/* ================================================================
   2. TOESTAND VAN HET SPEL
   ================================================================ */

let geheim = '';       // het woord dat geraden moet worden
let pogingen = [];     // de verstuurde gokken: { woord: 'appel', uitslag: ['goed', 'fout', ...] }
let huidig = '';       // wat de speler nu aan het typen is
let klaar = false;     // true als het spel voorbij is (gewonnen of verloren)
let letterKleur = {};  // de beste kleur per letter, voor het toetsenbord. Bijv. { a: 'goed', p: 'fout' }


/* ================================================================
   3. ELEMENTEN UIT DE HTML
   ================================================================ */

const bordElement = document.querySelector('#bord');
const toetsenbordElement = document.querySelector('#toetsenbord');
const meldingElement = document.querySelector('#melding');
const nieuwKnop = document.querySelector('#nieuw');

const tegels = [];     // tegels[rij][positie] — de 30 tegels van het bord
const toetsen = {};    // toetsen['a'] — de knop voor elke letter


/* ================================================================
   4. DE UITSLAG VAN EEN GOK BEPALEN
   ================================================================ */

// Geeft voor elke letter van `gok` terug: 'goed', 'bijna' of 'fout'.
//
// Dat gaat in twee rondes, zodat dubbele letters goed gaan.
// Voorbeeld: geheim = 'appel', gok = 'pappa'
//   Ronde 1: letters op precies de goede plek worden 'goed'.
//   Ronde 2: van de overige letters kijken we of ze nog "over" zijn in het
//            geheime woord. Elke letter in het geheim mag maar één keer meetellen.
function beoordeel(gok, geheim) {
  const uitslag = new Array(LENGTE).fill('fout');
  const over = {}; // letters van het geheim die nog niet zijn "gebruikt", met hoe vaak

  // Ronde 1: goede plek
  for (let i = 0; i < LENGTE; i++) {
    if (gok[i] === geheim[i]) {
      uitslag[i] = 'goed';
    } else {
      over[geheim[i]] = (over[geheim[i]] || 0) + 1;
    }
  }

  // Ronde 2: zit de letter er nog ergens anders in?
  for (let i = 0; i < LENGTE; i++) {
    if (uitslag[i] === 'goed') continue;
    if (over[gok[i]] > 0) {
      uitslag[i] = 'bijna';
      over[gok[i]]--; // deze letter is nu gebruikt
    }
  }

  return uitslag;
}

// Alle woorden ook in een Set: daarin kun je veel sneller opzoeken dan in een lange lijst
const WOORDEN_SET = new Set(WOORDEN);

// Is dit een echt woord? Dan moet het in de lijst van woorden.js staan.
function isEchtWoord(woord) {
  return WOORDEN_SET.has(woord);
}

// Onthoud per letter de beste kleur voor het toetsenbord.
// 'goed' is beter dan 'bijna', en 'bijna' is beter dan 'fout'.
function onthoudKleuren(woord, uitslag) {
  const rang = { fout: 1, bijna: 2, goed: 3 };
  for (let i = 0; i < LENGTE; i++) {
    const letter = woord[i];
    const oud = letterKleur[letter];
    if (!oud || rang[uitslag[i]] > rang[oud]) {
      letterKleur[letter] = uitslag[i];
    }
  }
}


/* ================================================================
   5. TEKENEN
   ================================================================ */

// Maakt eenmalig de 6 rijen met elk 5 tegels
function bouwBord() {
  for (let rij = 0; rij < BEURTEN; rij++) {
    const rijElement = document.createElement('div');
    rijElement.className = 'rij';
    tegels.push([]);

    for (let i = 0; i < LENGTE; i++) {
      const tegel = document.createElement('div');
      tegel.className = 'tegel';
      rijElement.appendChild(tegel);
      tegels[rij].push(tegel);
    }
    bordElement.appendChild(rijElement);
  }
}

// Maakt eenmalig het toetsenbord op het scherm
function bouwToetsenbord() {
  for (const rij of TOETSEN) {
    const rijElement = document.createElement('div');
    rijElement.className = 'toets-rij';

    for (const toets of rij) {
      const knop = document.createElement('button');
      knop.className = 'toets';
      knop.textContent = toets;
      if (toets === 'Enter' || toets === 'Wis') knop.classList.add('breed');

      knop.addEventListener('click', () => drukOp(toets));

      rijElement.appendChild(knop);
      toetsen[toets] = knop;
    }
    toetsenbordElement.appendChild(rijElement);
  }
}

// Werkt alle tegels bij: welke letter erin staat en welke kleur
function tekenBord() {
  for (let rij = 0; rij < BEURTEN; rij++) {
    for (let i = 0; i < LENGTE; i++) {
      const tegel = tegels[rij][i];
      let letter = '';
      let klasse = 'tegel';

      if (rij < pogingen.length) {
        // Een rij die al is verstuurd: letter met kleur
        letter = pogingen[rij].woord[i];
        klasse += ' ' + pogingen[rij].uitslag[i];
      } else if (rij === pogingen.length && i < huidig.length) {
        // De rij waar je nu in typt
        letter = huidig[i];
        klasse += ' gevuld';
      }

      tegel.textContent = letter;
      tegel.className = klasse;
    }
  }
}

// Kleurt de toetsen op het scherm
function tekenToetsenbord() {
  for (const letter in toetsen) {
    const knop = toetsen[letter];
    knop.classList.remove('goed', 'bijna', 'fout');
    if (letterKleur[letter]) knop.classList.add(letterKleur[letter]);
  }
}

function toonMelding(tekst) {
  meldingElement.textContent = tekst;
}


/* ================================================================
   6. WAT DE SPELER DOET
   ================================================================ */

// Eén toets: een letter, 'Enter' of 'Wis'
function drukOp(toets) {
  if (klaar) return;

  if (toets === 'Enter') {
    verstuur();
  } else if (toets === 'Wis') {
    huidig = huidig.slice(0, -1); // laatste letter eraf
    toonMelding('');
  } else if (huidig.length < LENGTE) {
    huidig += toets;
    toonMelding('');
  }

  tekenBord();
}

// De gok versturen en controleren
function verstuur() {
  if (huidig.length < LENGTE) {
    toonMelding('Het woord moet ' + LENGTE + ' letters hebben.');
    return;
  }

  if (!isEchtWoord(huidig)) {
    toonMelding('"' + huidig.toUpperCase() + '" staat niet in de woordenlijst.');
    return; // telt niet als beurt, je kunt het woord aanpassen
  }

  const uitslag = beoordeel(huidig, geheim);
  pogingen.push({ woord: huidig, uitslag: uitslag });
  onthoudKleuren(huidig, uitslag);

  if (huidig === geheim) {
    klaar = true;
    toonMelding('Goed geraden! Je had ' + pogingen.length + ' van de ' + BEURTEN + ' beurten nodig.');
  } else if (pogingen.length === BEURTEN) {
    klaar = true;
    toonMelding('Helaas! Het woord was: ' + geheim.toUpperCase());
  }

  huidig = '';
  tekenBord();
  tekenToetsenbord();
}

// Begin opnieuw met een nieuw geheim woord
function nieuwSpel() {
  geheim = WOORDEN[Math.floor(Math.random() * WOORDEN.length)];
  pogingen = [];
  huidig = '';
  klaar = false;
  letterKleur = {};

  toonMelding('');
  tekenBord();
  tekenToetsenbord();
  nieuwKnop.blur(); // anders drukt Enter op deze knop in plaats van je woord te versturen
}


/* ================================================================
   7. KNOPPEN EN TOETSENBORD KOPPELEN
   ================================================================ */

nieuwKnop.addEventListener('click', nieuwSpel);

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; // sneltoetsen van de browser laten we met rust

  const toets = e.key.toLowerCase();
  if (toets === 'enter') drukOp('Enter');
  else if (toets === 'backspace') drukOp('Wis');
  else if (/^[a-z]$/.test(toets)) drukOp(toets); // één letter van a t/m z
  else return;

  e.preventDefault();
});


/* ================================================================
   8. STARTEN
   ================================================================ */

bouwBord();
bouwToetsenbord();
nieuwSpel();

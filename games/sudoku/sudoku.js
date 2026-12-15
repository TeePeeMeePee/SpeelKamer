// sudoku.js — de code voor Sudoku.
//
// Zo werkt het, in het kort:
//   1. We maken een volledig ingevulde, geldige sudoku (de oplossing).
//   2. We halen er willekeurig cijfers uit: dat is de puzzel.
//   3. De speler vult vakjes in. Na elke zet tekenen we het bord opnieuw
//      en kleuren we cijfers rood die botsen met een ander cijfer.
//   4. Is elk vakje gevuld en botst er niets? Dan is de sudoku opgelost.
//
// Notities: met de knop "Notities" (of de toets N) zet je kleine cijfertjes
// in een leeg vakje, om te onthouden welke cijfers daar nog kunnen.
//
// Het bord bewaren we als een lijst van 9 rijen met elk 9 getallen:
//   bord[rij][kolom]  →  0 betekent "leeg", 1 t/m 9 is een ingevuld cijfer.
// Rijen en kolommen tellen vanaf 0, dus van 0 t/m 8.


/* ================================================================
   1. INSTELLINGEN
   ================================================================ */

// Hoeveel vakjes we leeg maken per niveau (van de 81)
const LEGE_VAKJES = {
  makkelijk: 36,
  normaal: 46,
  moeilijk: 54,
};


/* ================================================================
   2. TOESTAND VAN HET SPEL
   Deze variabelen veranderen tijdens het spelen.
   ================================================================ */

let bord = [];          // de getallen op het bord (9x9)
let vast = [];          // true = dit cijfer stond er al, de speler mag het niet veranderen
let notities = [];      // per vakje een Set met notitie-cijfers, bijv. Set {2, 7}
let notitieModus = false; // true = cijfers worden als notitie gezet in plaats van ingevuld
let gekozen = null;     // het vakje dat de speler heeft aangeklikt: { rij, kolom } of null
let niveau = 'normaal';
let opgelost = false;

let seconden = 0;       // voor de tijd bovenaan
let timer = null;


/* ================================================================
   3. ELEMENTEN UIT DE HTML
   ================================================================ */

const bordElement = document.querySelector('#bord');
const tijdElement = document.querySelector('#tijd');
const meldingElement = document.querySelector('#melding');
const niveauKnoppen = document.querySelectorAll('[data-niveau]');
const cijferKnoppen = document.querySelectorAll('[data-cijfer]');
const nieuwKnop = document.querySelector('#nieuw');
const notitieKnop = document.querySelector('#notities');
const spelElement = document.querySelector('.sudoku');

// De 81 vakjes (knoppen) bewaren we ook als 9x9, zodat vakjes[rij][kolom] werkt
const vakjes = [];


/* ================================================================
   4. HULPFUNCTIES
   ================================================================ */

// Maakt een 9x9-lijst gevuld met dezelfde waarde
function maakRaster(waarde) {
  const raster = [];
  for (let rij = 0; rij < 9; rij++) {
    raster.push(new Array(9).fill(waarde));
  }
  return raster;
}

// Maakt een 9x9-lijst met in elk vakje een eigen, lege Set voor notities.
// (Een Set is een lijstje waarin elk cijfer maar één keer kan voorkomen.)
function maakNotities() {
  const raster = [];
  for (let rij = 0; rij < 9; rij++) {
    raster.push([]);
    for (let kolom = 0; kolom < 9; kolom++) {
      raster[rij].push(new Set());
    }
  }
  return raster;
}

// Zet een lijst in een willekeurige volgorde (husselen)
function hussel(lijst) {
  const kopie = [...lijst];
  for (let i = kopie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [kopie[i], kopie[j]] = [kopie[j], kopie[i]];
  }
  return kopie;
}

// Mag `getal` op plek (rij, kolom) staan volgens de sudoku-regels?
// Dat mag als hetzelfde getal NIET al elders staat in:
//   - dezelfde rij
//   - dezelfde kolom
//   - hetzelfde blok van 3x3
// Het vakje zelf slaan we over, zodat we deze functie ook kunnen gebruiken
// om te controleren of een ingevuld cijfer botst.
function magHier(raster, rij, kolom, getal) {
  // Rij en kolom
  for (let i = 0; i < 9; i++) {
    if (i !== kolom && raster[rij][i] === getal) return false;
    if (i !== rij && raster[i][kolom] === getal) return false;
  }

  // Blok van 3x3: zoek eerst de linkerbovenhoek van het blok
  const blokRij = rij - (rij % 3);
  const blokKolom = kolom - (kolom % 3);
  for (let r = blokRij; r < blokRij + 3; r++) {
    for (let k = blokKolom; k < blokKolom + 3; k++) {
      const isZelf = r === rij && k === kolom;
      if (!isZelf && raster[r][k] === getal) return false;
    }
  }

  return true;
}

// Liggen twee vakjes in hetzelfde blok van 3x3?
function zelfdeBlok(rij1, kolom1, rij2, kolom2) {
  return Math.floor(rij1 / 3) === Math.floor(rij2 / 3)
      && Math.floor(kolom1 / 3) === Math.floor(kolom2 / 3);
}


/* ================================================================
   5. PUZZEL MAKEN
   ================================================================ */

// Vult alle lege vakjes van het raster met geldige cijfers.
// Dit heet "backtracking": probeer een cijfer, ga door naar het volgende
// lege vakje, en loop je vast, ga dan terug en probeer een ander cijfer.
function vulRaster(raster) {
  for (let rij = 0; rij < 9; rij++) {
    for (let kolom = 0; kolom < 9; kolom++) {
      if (raster[rij][kolom] !== 0) continue; // al gevuld, volgende

      // Probeer de cijfers 1–9 in willekeurige volgorde
      for (const getal of hussel([1, 2, 3, 4, 5, 6, 7, 8, 9])) {
        if (magHier(raster, rij, kolom, getal)) {
          raster[rij][kolom] = getal;
          if (vulRaster(raster)) return true; // de rest lukte ook: klaar!
          raster[rij][kolom] = 0;             // vastgelopen: maak weer leeg
        }
      }
      return false; // geen enkel cijfer past hier: een stap terug
    }
  }
  return true; // geen lege vakjes meer: het raster is vol
}

// Maakt een nieuwe puzzel: een volle sudoku waar `aantalLeeg` cijfers uit zijn gehaald
function maakPuzzel(aantalLeeg) {
  const puzzel = maakRaster(0);
  vulRaster(puzzel);

  // Zet alle 81 plekken in willekeurige volgorde en maak de eerste `aantalLeeg` leeg
  const plekken = [];
  for (let i = 0; i < 81; i++) plekken.push(i);

  for (const plek of hussel(plekken).slice(0, aantalLeeg)) {
    const rij = Math.floor(plek / 9);
    const kolom = plek % 9;
    puzzel[rij][kolom] = 0;
  }

  return puzzel;
}


/* ================================================================
   6. CONTROLEREN
   ================================================================ */

// Botst het cijfer in dit vakje met een ander cijfer?
function isFout(rij, kolom) {
  const getal = bord[rij][kolom];
  return getal !== 0 && !magHier(bord, rij, kolom, getal);
}

// Staat `getal` al 9 keer op het bord, allemaal zonder fout?
// Dan is dat cijfer helemaal af: in elke rij, kolom en blok staat het precies één keer.
function isCijferCompleet(getal) {
  let aantal = 0;
  for (let rij = 0; rij < 9; rij++) {
    for (let kolom = 0; kolom < 9; kolom++) {
      if (bord[rij][kolom] === getal) {
        if (isFout(rij, kolom)) return false; // botst ergens: nog niet goed
        aantal++;
      }
    }
  }
  return aantal === 9;
}

// Opgelost = elk vakje is gevuld en er is nergens een fout
function isOpgelost() {
  for (let rij = 0; rij < 9; rij++) {
    for (let kolom = 0; kolom < 9; kolom++) {
      if (bord[rij][kolom] === 0 || isFout(rij, kolom)) return false;
    }
  }
  return true;
}


/* ================================================================
   7. TEKENEN
   ================================================================ */

// Maakt eenmalig de 81 vakjes in de HTML
function bouwBord() {
  for (let rij = 0; rij < 9; rij++) {
    vakjes.push([]);
    for (let kolom = 0; kolom < 9; kolom++) {
      const vakje = document.createElement('button');
      vakje.className = 'vakje';

      // Dikke lijn na kolom 3 en 6, en na rij 3 en 6
      if (kolom === 2 || kolom === 5) vakje.classList.add('dik-rechts');
      if (rij === 2 || rij === 5) vakje.classList.add('dik-onder');

      vakje.addEventListener('click', () => kiesVakje(rij, kolom));

      bordElement.appendChild(vakje);
      vakjes[rij].push(vakje);
    }
  }
}

// Werkt alle vakjes bij: welk cijfer erin staat en welke kleur ze krijgen
function tekenBord() {
  // Het cijfer in het gekozen vakje (0 als er niets gekozen is)
  const gekozenGetal = gekozen ? bord[gekozen.rij][gekozen.kolom] : 0;

  for (let rij = 0; rij < 9; rij++) {
    for (let kolom = 0; kolom < 9; kolom++) {
      const vakje = vakjes[rij][kolom];
      const getal = bord[rij][kolom];

      tekenInhoud(vakje, getal, notities[rij][kolom]);

      let isGekozen = false;
      let zelfdeLijn = false;
      if (gekozen) {
        isGekozen = rij === gekozen.rij && kolom === gekozen.kolom;
        zelfdeLijn = rij === gekozen.rij
                  || kolom === gekozen.kolom
                  || zelfdeBlok(rij, kolom, gekozen.rij, gekozen.kolom);
      }

      // classList.toggle(naam, true/false) zet een klasse aan of uit
      vakje.classList.toggle('vast', vast[rij][kolom]);
      vakje.classList.toggle('gekozen', isGekozen);
      vakje.classList.toggle('zelfde-lijn', zelfdeLijn);
      vakje.classList.toggle('zelfde-cijfer', getal !== 0 && getal === gekozenGetal);
      vakje.classList.toggle('fout', isFout(rij, kolom));
    }
  }

  tekenCijferKnoppen();
}

// Cijfers die helemaal af zijn: knop vaag maken en uitzetten.
// (De knop "Wis" heeft cijfer 0 en blijft altijd aan.)
function tekenCijferKnoppen() {
  for (const knop of cijferKnoppen) {
    const getal = Number(knop.dataset.cijfer);
    knop.disabled = getal !== 0 && isCijferCompleet(getal);
  }
}

// Zet in één vakje óf het grote cijfer, óf de kleine notities
function tekenInhoud(vakje, getal, notitieSet) {
  vakje.replaceChildren(); // eerst alles uit het vakje halen

  const toonNotities = getal === 0 && notitieSet.size > 0;
  vakje.classList.toggle('met-notities', toonNotities);

  if (getal !== 0) {
    vakje.textContent = getal;
  } else if (toonNotities) {
    // 9 plekjes: cijfer 1 linksboven, 5 in het midden, 9 rechtsonder
    for (let n = 1; n <= 9; n++) {
      const plekje = document.createElement('span');
      plekje.className = 'notitie';
      plekje.textContent = notitieSet.has(n) ? n : '';
      vakje.appendChild(plekje);
    }
  }
}

// Laat zien welk niveau gekozen is
function tekenNiveaus() {
  for (const knop of niveauKnoppen) {
    knop.classList.toggle('actief', knop.dataset.niveau === niveau);
  }
}


/* ================================================================
   8. TIJD
   ================================================================ */

// Zet seconden om naar "m:ss", bijvoorbeeld 75 → "1:15"
function formatTijd(totaal) {
  const minuten = Math.floor(totaal / 60);
  const sec = totaal % 60;
  return minuten + ':' + String(sec).padStart(2, '0');
}

function startTimer() {
  clearInterval(timer);
  seconden = 0;
  tijdElement.textContent = formatTijd(seconden);
  timer = setInterval(() => {
    seconden++;
    tijdElement.textContent = formatTijd(seconden);
  }, 1000);
}

function stopTimer() {
  clearInterval(timer);
}


/* ================================================================
   9. WAT DE SPELER DOET
   ================================================================ */

// Speler klikt op een vakje
function kiesVakje(rij, kolom) {
  gekozen = { rij, kolom };
  tekenBord();
}

// Speler drukt op een cijfer (0 = wissen).
// In de notitiemodus wordt het een notitie, anders wordt het cijfer ingevuld.
function vulIn(getal) {
  if (gekozen === null || opgelost) return;
  if (vast[gekozen.rij][gekozen.kolom]) return; // cijfers van de puzzel blijven staan
  if (getal !== 0 && isCijferCompleet(getal)) return; // dit cijfer is al helemaal af (ook bij typen)

  if (notitieModus) {
    zetNotitie(getal);
  } else {
    zetCijfer(getal);
  }
}

// Notitie aan- of uitzetten in het gekozen vakje (0 = alle notities wissen)
function zetNotitie(getal) {
  const { rij, kolom } = gekozen;
  if (bord[rij][kolom] !== 0) return; // in een gevuld vakje passen geen notities

  const notitieSet = notities[rij][kolom];
  if (getal === 0) {
    notitieSet.clear();
  } else if (notitieSet.has(getal)) {
    notitieSet.delete(getal); // stond er al: weghalen
  } else {
    notitieSet.add(getal);    // stond er nog niet: toevoegen
  }
  tekenBord();
}

// Haalt `getal` weg uit de notities in dezelfde rij, kolom en blok.
// Als je een 5 invult, kan er in die rij, kolom en dat blok geen 5 meer bij.
function haalNotitiesWeg(rij, kolom, getal) {
  for (let r = 0; r < 9; r++) {
    for (let k = 0; k < 9; k++) {
      if (r === rij || k === kolom || zelfdeBlok(r, k, rij, kolom)) {
        notities[r][k].delete(getal);
      }
    }
  }
}

// Een echt cijfer invullen in het gekozen vakje (0 = wissen)
function zetCijfer(getal) {
  const { rij, kolom } = gekozen;

  bord[rij][kolom] = getal;
  notities[rij][kolom].clear(); // een ingevuld vakje heeft geen notities meer nodig
  if (getal !== 0) haalNotitiesWeg(rij, kolom, getal);
  tekenBord();

  if (isOpgelost()) {
    opgelost = true;
    stopTimer();
    meldingElement.textContent = 'Gefeliciteerd! Je hebt de sudoku opgelost in ' + formatTijd(seconden) + '.';
    meldingElement.hidden = false;
  }
}

// Speler gebruikt de pijltjestoetsen: verplaats het gekozen vakje
function beweeg(stapRij, stapKolom) {
  if (gekozen === null) {
    kiesVakje(0, 0);
    return;
  }
  // Math.min/max houdt het binnen het bord (0 t/m 8)
  const rij = Math.min(8, Math.max(0, gekozen.rij + stapRij));
  const kolom = Math.min(8, Math.max(0, gekozen.kolom + stapKolom));
  kiesVakje(rij, kolom);
}

// Notitiemodus aan of uit zetten
function wisselNotitieModus() {
  notitieModus = !notitieModus;

  notitieKnop.textContent = notitieModus ? '✏️ Notities: aan' : '✏️ Notities: uit';
  notitieKnop.classList.toggle('aan', notitieModus);
  notitieKnop.setAttribute('aria-pressed', notitieModus);
  spelElement.classList.toggle('notitie-modus', notitieModus); // cijferknoppen zien er dan anders uit
}

// Start een nieuw spel op het huidige niveau
function nieuwSpel() {
  bord = maakPuzzel(LEGE_VAKJES[niveau]);

  // Alles wat nu al gevuld is, is een vast cijfer van de puzzel
  vast = maakRaster(false);
  for (let rij = 0; rij < 9; rij++) {
    for (let kolom = 0; kolom < 9; kolom++) {
      vast[rij][kolom] = bord[rij][kolom] !== 0;
    }
  }

  notities = maakNotities();
  gekozen = null;
  opgelost = false;
  meldingElement.hidden = true;

  tekenNiveaus();
  tekenBord();
  startTimer();
}


/* ================================================================
   10. KNOPPEN EN TOETSENBORD KOPPELEN
   ================================================================ */

for (const knop of cijferKnoppen) {
  knop.addEventListener('click', () => vulIn(Number(knop.dataset.cijfer)));
}

for (const knop of niveauKnoppen) {
  knop.addEventListener('click', () => {
    niveau = knop.dataset.niveau;
    nieuwSpel();
  });
}

nieuwKnop.addEventListener('click', nieuwSpel);
notitieKnop.addEventListener('click', wisselNotitieModus);

document.addEventListener('keydown', (e) => {
  if (e.key >= '1' && e.key <= '9') vulIn(Number(e.key));
  else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') vulIn(0);
  else if (e.key === 'ArrowUp') beweeg(-1, 0);
  else if (e.key === 'ArrowDown') beweeg(1, 0);
  else if (e.key === 'ArrowLeft') beweeg(0, -1);
  else if (e.key === 'ArrowRight') beweeg(0, 1);
  else if (e.key === 'n' || e.key === 'N') wisselNotitieModus();
  else return; // een andere toets: niets doen

  e.preventDefault(); // voorkom dat de pagina gaat scrollen bij de pijltjes
});


/* ================================================================
   11. STARTEN
   ================================================================ */

bouwBord();
nieuwSpel();

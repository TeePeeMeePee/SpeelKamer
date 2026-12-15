// menu.js — vloeiend scrollen door het menu met slepen (met uitrollen) en het muiswieltje,
// en eindeloos rondgaan: na het laatste spel komt weer het eerste.

const menu = document.querySelector(".menu");

// Toestand van het slepen
let startX = 0;
let startScroll = 0;
let ingedrukt = false;
let gesleept = false;
let snelheid = 0; // pixels per milliseconde
let vorigeX = 0;
let vorigeTijd = 0;

/* ---------- Eindeloos rondgaan ----------
   We zetten 5 kopieën van de spellen achter elkaar en houden de gebruiker
   in de middelste. Komt hij te ver naar links of rechts, dan springen we
   ongemerkt precies één set terug of vooruit (de inhoud is identiek). */

const KOPIEEN = 5;
const MIDDEN = Math.floor(KOPIEEN / 2);
const origineel = [...menu.children];

for (let i = 1; i < KOPIEEN; i++) {
  for (const vak of origineel) {
    const kopie = vak.cloneNode(true);
    kopie.setAttribute("aria-hidden", "true"); // schermlezers zien elk spel maar één keer
    kopie.tabIndex = -1;
    menu.appendChild(kopie);
  }
}

let setBreedte = 0;

function meetSet() {
  // Afstand van het eerste vak van set 1 tot het eerste vak van set 2 (inclusief gap)
  setBreedte = menu.children[origineel.length].offsetLeft - menu.children[0].offsetLeft;
}

// Hoeveel we moeten verschuiven om positie p binnen de middelste sets te houden
function sprongVoor(p) {
  const min = (MIDDEN - 1) * setBreedte;
  const max = (MIDDEN + 1) * setBreedte;
  let sprong = 0;
  while (p + sprong < min) sprong += setBreedte;
  while (p + sprong >= max) sprong -= setBreedte;
  return sprong;
}

/* ---------- Eigen vloeiende animatie ----------
   pos  = waar het menu nu staat
   doel = waar het naartoe glijdt (bij wieltje en na het loslaten van een sleep) */

let pos = 0;
let doel = 0;
let laatstGezet = 0; // de scrollLeft die wij zelf het laatst hebben ingesteld
let frame = 0;

const ZACHTHEID = 0.1; // hoe kleiner, hoe langer het uitglijden duurt

function zetPositie() {
  const sprong = sprongVoor(pos);
  pos += sprong;
  doel += sprong;
  startScroll += sprong;
  menu.scrollLeft = pos;
  laatstGezet = menu.scrollLeft;
}

function lus() {
  if (!ingedrukt) pos += (doel - pos) * ZACHTHEID;
  if (!ingedrukt && Math.abs(doel - pos) < 0.5) pos = doel;
  zetPositie();
  frame = ingedrukt || pos !== doel ? requestAnimationFrame(lus) : 0;
}

function startLus() {
  if (!frame) frame = requestAnimationFrame(lus);
}

function start() {
  meetSet();
  pos = doel = MIDDEN * setBreedte + (menu.scrollLeft % setBreedte);
  zetPositie();
}

start();
window.addEventListener("resize", start);

// Scrollen door de browser zelf (touchpad, touchscreen): overnemen en,
// als het stilvalt, ongemerkt terug naar het midden
let stilTimer;
menu.addEventListener("scroll", () => {
  if (Math.abs(menu.scrollLeft - laatstGezet) <= 1) return; // dat waren wij zelf
  cancelAnimationFrame(frame);
  frame = 0;
  pos = doel = menu.scrollLeft;
  clearTimeout(stilTimer);
  stilTimer = setTimeout(() => {
    if (!ingedrukt && !frame) {
      pos = doel = menu.scrollLeft;
      zetPositie();
    }
  }, 150);
});

/* ---------- Slepen met de muis, met uitrollen ---------- */

menu.addEventListener("pointerdown", (e) => {
  if (e.pointerType !== "mouse" || e.button !== 0) return; // touch scrollt al vanzelf
  ingedrukt = true;
  gesleept = false;
  pos = doel = menu.scrollLeft; // een glijdend menu stopt als je het vastpakt
  startX = vorigeX = e.clientX;
  startScroll = pos;
  vorigeTijd = e.timeStamp;
  snelheid = 0;
  startLus();
});

window.addEventListener("pointermove", (e) => {
  if (!ingedrukt) return;
  const afstand = e.clientX - startX;
  // Pas na een paar pixels telt het als slepen, zodat gewoon klikken blijft werken
  if (!gesleept && Math.abs(afstand) > 5) {
    gesleept = true;
    menu.classList.add("is-slepen");
  }
  if (!gesleept) return;

  // Snelheid bijhouden (afgevlakt) voor het uitrollen na het loslaten
  const dt = Math.max(e.timeStamp - vorigeTijd, 1);
  snelheid = 0.7 * ((e.clientX - vorigeX) / dt) + 0.3 * snelheid;
  vorigeX = e.clientX;
  vorigeTijd = e.timeStamp;

  pos = doel = startScroll - afstand;
});

window.addEventListener("pointerup", (e) => {
  if (!ingedrukt) return;
  ingedrukt = false;
  menu.classList.remove("is-slepen");
  // Even stilgehouden voor het loslaten? Dan niet meer uitrollen
  if (e.timeStamp - vorigeTijd > 80) snelheid = 0;
  doel = pos - snelheid * 250;
  startLus();
});

// Na slepen geen link openen
menu.addEventListener("click", (e) => {
  if (gesleept) {
    e.preventDefault();
    gesleept = false;
  }
}, true);

// Voorkom dat de browser een link of tekst gaat "meeslepen"
menu.addEventListener("dragstart", (e) => e.preventDefault());

/* ---------- Muiswieltje ---------- */

// Verticaal muiswieltje scrollt het menu vloeiend horizontaal
menu.addEventListener("wheel", (e) => {
  if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return; // touchpad-swipe opzij werkt al
  e.preventDefault();
  const stap = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY; // sommige muizen geven regels i.p.v. pixels
  doel += stap * 1.5;
  startLus();
}, { passive: false });

# Puzzelkamer

Een kleine spellen-website in het Nederlands met **Wordle**, **Sudoku** en **Woordzoeker**.
Puur HTML, CSS en JavaScript (ES-modules): geen build-stap, geen frameworks, geen afhankelijkheden.
Werkt lokaal met een simpele Python-server en direct op GitHub Pages.

---

## Starten (lokaal)

Open een terminal in deze map en start een van deze twee:

```bash
python serve.py            # opent vanzelf http://localhost:8000
# of
python -m http.server 8000 # en ga dan zelf naar http://localhost:8000
```

> **Let op:** de pagina's gebruiken JavaScript-modules. Die werken **niet** als je
> `index.html` dubbelklikt (`file://`). Gebruik altijd een server.
>
> Laden de spellen niet op Windows (lege pagina, fout over "MIME type")? Gebruik dan
> `python serve.py`: dat script geeft `.js`-bestanden het juiste type.

---

## Mappenstructuur

```
puzzelkamer/
├── index.html                 Hoofdmenu (scrollbare muur met spel-tegels)
├── serve.py                   Lokale server met juiste MIME-types
├── .nojekyll                  Zorgt dat GitHub Pages alles ongewijzigd serveert
│
├── assets/
│   ├── favicon.svg
│   └── fonts/                 Lettertypes (lokaal, geen Google-verzoeken)
│
├── css/
│   ├── fonts.css              @font-face-regels
│   ├── base.css               Design tokens (kleuren, fonts, radius), reset, knoppen
│   ├── menu.css               Opmaak van het hoofdmenu en de muur
│   ├── game-shell.css         Gedeeld voor alle spellen: kopbalk, vensters, meldingen
│   └── tiles/                 Eén CSS-bestand per tegel-ontwerp
│       ├── letterform.css  portfolio.css  forest.css
│       ├── blueprint.css   cartoon.css    neon.css
│       └── simple.css         Standaardontwerp voor nieuwe spellen
│
├── js/
│   ├── lib/                   Hulpfuncties zonder opmaak
│   │   ├── dom.js             h()-helper om elementen te maken
│   │   ├── storage.js         localStorage-wrapper (voorvoegsel "puzzelkamer:")
│   │   ├── random.js          Seeded random, schudden, datum-helpers
│   │   ├── format.js          Tijd en tekst opmaken
│   │   └── progress.js        Statuslabels die het menu op tegels toont
│   │
│   ├── components/            Herbruikbare UI-onderdelen voor alle spellen
│   │   ├── topbar.js          Kopbalk met terugknop, titel en actieknoppen
│   │   ├── modal.js           Dialoogvenster (<dialog>)
│   │   ├── toast.js           Korte meldingen
│   │   ├── timer.js           Stopwatch (pauzeert als het tabblad verborgen is)
│   │   ├── segmented.js       Rij keuzeknoppen (niveau / thema / modus)
│   │   └── icons.js           Inline SVG-iconen
│   │
│   └── menu/
│       ├── main.js            Startpunt van het hoofdmenu
│       ├── games.config.js    ★ Lijst met tegels — hier voeg je spellen toe
│       ├── wall.js            Bouwt de verspringende muur + scroll-animaties
│       └── tiles/             Eén JS-bestand per tegel-ontwerp (geeft HTML terug)
│
└── games/
    ├── wordle/
    │   ├── index.html  wordle.css
    │   ├── main.js            Koppelt alles; modus "dag" of "oneindig"
    │   ├── logic.js           Spelregels (zonder DOM, goed testbaar)
    │   ├── board.js           Bord met flip-animaties
    │   ├── keyboard.js        Schermtoetsenbord
    │   ├── stats.js           Statistieken per modus
    │   └── words.js           Woordenlijsten (antwoorden + geldige gokken)
    ├── sudoku/
    │   ├── index.html  sudoku.css
    │   ├── main.js            Spelverloop, ongedaan maken, hints, opslaan
    │   ├── generator.js       Maakt puzzels met precies één oplossing
    │   ├── board.js           9×9-raster
    │   └── controls.js        Cijferknoppen en gereedschap
    └── woordzoeker/
        ├── index.html  woordzoeker.css
        ├── main.js            Thema/niveau kiezen, controleren, opslaan
        ├── generator.js       Plaatst woorden in het raster
        ├── grid.js            Letterraster met sleep- en tik-selectie
        ├── wordlist.js        Woordenlijst + voortgangsbalk
        └── themes.js          ★ Thema's en woorden — hier voeg je woorden toe
```

**Opbouw-principe:** per spel is de *logica* (`logic.js`, `generator.js`) los van de
*weergave* (`board.js`, `grid.js`, …). `main.js` verbindt die twee en regelt opslaan.
Gedeelde onderdelen staan in `js/components/` en `css/game-shell.css`.

---

## Links naar een specifieke variant

| Spel        | URL-voorbeeld                                   |
| ----------- | ----------------------------------------------- |
| Wordle      | `games/wordle/?modus=dag` of `?modus=oneindig`  |
| Sudoku      | `games/sudoku/?niveau=makkelijk` / `normaal` / `lastig` |
| Woordzoeker | `games/woordzoeker/?thema=dieren&niveau=lastig` |

Thema's woordzoeker: `dieren`, `eten`, `natuur`, `sport`, `beroepen`, `muziek`, `ruimte`, `huis`.

---

## Een nieuw spel toevoegen

1. Maak een map `games/mijnspel/` met een `index.html`. Kopieer de `<head>` van een
   bestaand spel (zodat fonts, `base.css` en `game-shell.css` geladen worden).
2. Maak `games/mijnspel/main.js` en gebruik de gedeelde onderdelen:

   ```js
   import { createTopbar } from '../../js/components/topbar.js';
   import { openModal } from '../../js/components/modal.js';

   const topbar = createTopbar({ title: 'Mijn spel', subtitle: 'Normaal' });
   document.body.prepend(topbar.el);
   ```

3. Voeg een tegel toe in `js/menu/games.config.js`:

   ```js
   { id: 'mijnspel', game: 'Mijn spel', title: 'Normaal',
     href: 'games/mijnspel/', art: 'simple', color: '#f26837' },
   ```

4. Wil je een status op de tegel tonen? Roep in je spel aan:

   ```js
   import { setProgress } from '../../js/lib/progress.js';
   setProgress('mijnspel', 'Ga verder · 3/10');
   ```

### Een eigen tegel-ontwerp maken

1. Maak `js/menu/tiles/mijnontwerp.js` met een functie `(tile) => '<div class="art-mijnontwerp">…</div>'`.
2. Maak `css/tiles/mijnontwerp.css`. Gebruik **`cqw`-eenheden** (1cqw = 1% van de tegelbreedte),
   dan schaalt alles mee met de grootte van de tegel.
3. Registreer het in `js/menu/tiles/index.js` en link de CSS in `index.html`.
4. Zet `art: 'mijnontwerp'` bij de tegel in `games.config.js`.

---

## Woorden aanpassen

- **Wordle:** `games/wordle/words.js` — `ANSWER_TEXT` bevat de woorden die geraden moeten
  worden, `EXTRA_GUESS_TEXT` de extra woorden die je mag intypen. Kleine letters, precies 5 letters.
- **Woordzoeker:** `games/woordzoeker/themes.js` — voeg woorden of hele thema's toe.
  Kleine letters, alleen a–z (geen ë/é), 3–14 letters.

---

## Publiceren op GitHub Pages

1. Maak een nieuwe repository op GitHub en upload de inhoud van deze map
   (of `git init`, `git add .`, `git commit`, `git push`).
2. Ga naar **Settings → Pages**.
3. Kies bij *Source*: **Deploy from a branch**, branch **main**, map **/ (root)** → *Save*.
4. Na een minuut staat de site op `https://<gebruikersnaam>.github.io/<repo-naam>/`.

Alle links zijn relatief, dus het werkt ook in een submap zoals `/<repo-naam>/`.

---

## Opslag

Voortgang, statistieken en records worden in de browser bewaard (`localStorage`,
sleutels beginnen met `puzzelkamer:`). Er gaat niets naar een server.

## Credits

- Wordle-woordenlijst: gebaseerd op de **OpenTaal**-woordenlijst (BSD / CC BY 3.0), via het
  npm-pakket `dictionary-nl`, aangevuld met woordfrequenties.
- Lettertypes: Fraunces, Instrument Serif en Inter Tight — SIL Open Font License
  (zie `assets/fonts/LICENSE.txt`).
- Wordle is oorspronkelijk een spel van Josh Wardle.

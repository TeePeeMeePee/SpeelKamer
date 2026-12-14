/**
 * Tegel "cartoon" — vlakke illustratie met dikke lijnen en een
 * keuzepaneel ernaast, als een speels "maak je eigen"-spel.
 * (Woordzoeker · Dieren)
 */
import { escapeHtml } from '../../lib/dom.js';

const S = 'stroke="#1d1a2e" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';

const scene = `
<svg class="ct-scene" viewBox="0 0 420 340" preserveAspectRatio="xMidYMid slice">
  <rect width="420" height="340" fill="#d9d3f6"/>

  <!-- boog met bakstenen -->
  <path d="M-10 300 V100 A42 42 0 0 1 74 100 V300" fill="#c6bcf0" ${S}/>
  <g stroke="#9d90d6" stroke-width="2" stroke-linecap="round">
    <path d="M6 130h18M34 130h18M14 150h22M46 150h16M4 170h16M30 170h22M12 190h20M42 190h18"/>
  </g>

  <!-- plank met potten -->
  <rect x="96" y="92" width="122" height="9" rx="2" fill="#f8b704" ${S}/>
  <path d="M110 101v14M204 101v14" ${S} fill="none"/>
  <rect x="104" y="56" width="22" height="36" rx="5" fill="#fffaf0" ${S}/>
  <rect x="108" y="68" width="14" height="10" rx="2" fill="#a1a2e2" ${S}/>
  <path d="M134 92 V60 h24 v32" fill="#e7e2fb" ${S}/>
  <path d="M131 60h30M146 60v-8" ${S} fill="none"/>
  <path d="M172 92 a16 14 0 0 1 32 0 Z" fill="#7d63a5" ${S}/>
  <path d="M188 80 c-4 -14 -14 -18 -20 -16 M188 80 c2 -16 10 -20 16 -18 M188 80 c0 -18 0 -22 0 -26" ${S} fill="none"/>
  <g fill="#c3f880" ${S}>
    <ellipse cx="170" cy="63" rx="7" ry="4" transform="rotate(20 170 63)"/>
    <ellipse cx="204" cy="61" rx="7" ry="4" transform="rotate(-20 204 61)"/>
    <ellipse cx="188" cy="52" rx="4" ry="7"/>
  </g>

  <!-- hangplant -->
  <path d="M276 0v34" ${S}/>
  <path d="M256 34h40l-6 22h-28z" fill="#fffaf0" ${S}/>
  <path d="M262 54 C250 80 236 92 230 120 M290 54 C300 82 318 96 318 128 M276 56 C276 80 270 96 266 110" ${S} fill="none"/>
  <g fill="#c3f880" ${S}>
    <ellipse cx="246" cy="78" rx="9" ry="5" transform="rotate(-40 246 78)"/>
    <ellipse cx="234" cy="104" rx="9" ry="5" transform="rotate(-60 234 104)"/>
    <ellipse cx="228" cy="124" rx="8" ry="5" transform="rotate(-80 228 124)"/>
    <ellipse cx="306" cy="80" rx="9" ry="5" transform="rotate(40 306 80)"/>
    <ellipse cx="318" cy="106" rx="9" ry="5" transform="rotate(70 318 106)"/>
    <ellipse cx="318" cy="130" rx="8" ry="5" transform="rotate(90 318 130)"/>
    <ellipse cx="270" cy="92" rx="8" ry="5" transform="rotate(-70 270 92)"/>
  </g>

  <!-- lijst met kopje -->
  <rect x="338" y="116" width="58" height="66" rx="3" fill="#7d63a5" ${S}/>
  <rect x="346" y="124" width="42" height="50" fill="#fffaf0" ${S}/>
  <path d="M356 146h20v10a10 10 0 0 1-20 0z" fill="#f26837" ${S}/>
  <path d="M376 149h4a4 4 0 0 1 0 8h-4" ${S} fill="none"/>
  <path d="M366 150c-3-3-6 0-3 3l3 3 3-3c3-3 0-6-3-3" fill="#fffaf0" stroke="#1d1a2e" stroke-width="1.5"/>

  <!-- aanrecht + machine -->
  <rect x="40" y="150" width="70" height="52" rx="8" fill="#e7e2fb" ${S}/>
  <rect x="50" y="160" width="26" height="14" rx="3" fill="#a1a2e2" ${S}/>
  <path d="M86 162h14M93 162v16" ${S} fill="none"/>
  <rect x="86" y="184" width="14" height="14" rx="2" fill="#fffaf0" ${S}/>
  <rect x="12" y="202" width="168" height="10" rx="3" fill="#efeafc" ${S}/>
  <rect x="18" y="212" width="156" height="80" fill="#b3a6ea" ${S}/>
  <path d="M70 212v80M122 212v80" ${S}/>
  <path d="M60 246v10M80 246v10M132 246v10" stroke="#1d1a2e" stroke-width="3.5" stroke-linecap="round"/>

  <!-- vitrine met koekjes -->
  <path d="M300 214 a20 20 0 0 1 20 -20 h104 v98 h-124z" fill="#f1edff" ${S}/>
  <path d="M300 246h124" ${S}/>
  <g fill="#f2a03d" ${S}>
    <circle cx="322" cy="234" r="9"/><circle cx="344" cy="234" r="9"/><circle cx="366" cy="234" r="9"/><circle cx="388" cy="234" r="9"/>
    <circle cx="326" cy="270" r="9"/><circle cx="350" cy="270" r="9"/><circle cx="374" cy="270" r="9"/>
  </g>
  <g fill="#1d1a2e"><circle cx="320" cy="232" r="1.6"/><circle cx="346" cy="236" r="1.6"/><circle cx="364" cy="232" r="1.6"/><circle cx="390" cy="236" r="1.6"/><circle cx="324" cy="268" r="1.6"/><circle cx="352" cy="272" r="1.6"/><circle cx="372" cy="268" r="1.6"/></g>

  <!-- vloer + kleed -->
  <rect x="-4" y="292" width="430" height="60" fill="#f8b704" ${S}/>
  <rect x="34" y="304" width="110" height="26" rx="3" fill="#7d63a5" ${S}/>
  <path d="M52 304v26M70 304v26M88 304v26M106 304v26M124 304v26" stroke="#a1a2e2" stroke-width="3"/>

  <!-- plant in pot -->
  <path d="M362 238 c-6 20 -4 40 4 56 M372 230 c4 24 2 44 -2 64 M380 244 c10 16 12 34 6 50 M354 250 c-12 12 -14 30 -8 44" fill="none" stroke="#1d1a2e" stroke-width="2.4"/>
  <g fill="#c3f880" ${S}>
    <path d="M362 238 l-14 -26 l18 18z"/><path d="M372 230 l2 -30 l8 28z"/><path d="M380 244 l22 -18 l-14 26z"/><path d="M354 250 l-24 -10 l20 18z"/>
  </g>
  <path d="M346 292 h48 l-6 40 h-36z" fill="#7d63a5" ${S}/>

  <!-- uil met vergrootglas -->
  <ellipse cx="216" cy="322" rx="54" ry="8" fill="#1d1a2e" opacity="0.15"/>
  <path d="M196 312 l-8 10 h16 z M236 312 l-8 10 h16 z" fill="#f8b704" ${S}/>
  <ellipse cx="216" cy="254" rx="54" ry="66" fill="#8b6df0" ${S}/>
  <ellipse cx="216" cy="272" rx="35" ry="40" fill="#f3eaff" ${S}/>
  <g fill="none" stroke="#8b6df0" stroke-width="2.4" stroke-linecap="round">
    <path d="M200 256l5 5 5-5M222 256l5 5 5-5M206 274l5 5 5-5M216 290l5 5 5-5M196 290l5 5 5-5"/>
  </g>
  <path d="M164 246 c-14 18 -14 40 -2 56 c10 -8 14 -30 6 -52" fill="#6f52d8" ${S}/>
  <path d="M266 236 c18 -6 30 -16 34 -30" fill="none" stroke="#1d1a2e" stroke-width="15" stroke-linecap="round"/>
  <path d="M266 236 c18 -6 30 -16 34 -30" fill="none" stroke="#6f52d8" stroke-width="10.5" stroke-linecap="round"/>
  <circle cx="226" cy="226" r="20" fill="#fff" ${S}/>
  <circle cx="190" cy="226" r="20" fill="#fff" ${S}/>
  <circle cx="194" cy="228" r="9" fill="#1d1a2e"/>
  <circle cx="230" cy="228" r="9" fill="#1d1a2e"/>
  <circle cx="197" cy="224" r="3" fill="#fff"/>
  <circle cx="233" cy="224" r="3" fill="#fff"/>
  <path d="M201 246 h14 l-7 12 z" fill="#f8b704" ${S} transform="translate(1 0)"/>
  <path d="M168 200 c4 -30 24 -40 48 -40 s44 10 48 40 z" fill="#6ddfa1" ${S}/>
  <rect x="164" y="194" width="104" height="14" rx="7" fill="#6ddfa1" ${S}/>
  <circle cx="216" cy="156" r="7" fill="#6ddfa1" ${S}/>
  <path d="M290 224 l-14 18" stroke="#1d1a2e" stroke-width="8" stroke-linecap="round"/>
  <circle cx="304" cy="206" r="20" fill="#bfeaff" fill-opacity="0.75" stroke="#1d1a2e" stroke-width="5"/>
  <path d="M296 198 a10 10 0 0 1 10 -4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
</svg>`;

const LETTERS = ['V', 'O', 'S', 'K', 'U', 'E', 'G', 'E', 'I', 'L', 'E', 'L', 'L', 'A', 'M', 'A', 'P', 'A', 'U', 'W'];
const PICKED = new Set([4, 8, 12]); // U-I-L
const MARKED = new Set([0, 1, 2]); // V-O-S

export default function cartoon(tile) {
  const cells = LETTERS.map((letter, i) => {
    const cls = PICKED.has(i) ? 'is-picked' : MARKED.has(i) ? 'is-marked' : '';
    return `<span class="${cls}">${letter}</span>`;
  }).join('');

  return `
  <div class="art-cartoon">
    ${scene}
    <div class="ct-panel">
      <div class="ct-tabs"><span>Thema's</span><span>Niveau</span><span class="is-active">${escapeHtml(tile.title)}</span></div>
      <div class="ct-grid">${cells}</div>
      <div class="ct-links"><span>Opnieuw</span><span>Spelen</span></div>
    </div>
  </div>`;
}

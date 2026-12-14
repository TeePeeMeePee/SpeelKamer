/**
 * themes.js — woordenlijsten per thema voor de woordzoeker.
 *
 * Nieuw thema toevoegen? Voeg een object toe met een uniek `id`,
 * een `naam` en een lijst `woorden` (kleine letters, alleen a–z, 3–14 letters).
 * Het thema verschijnt dan vanzelf in de keuzelijst.
 */
export const THEMES = [
  {
    id: 'dieren',
    naam: 'Dieren',
    woorden: [
      'olifant', 'giraffe', 'zebra', 'leeuw', 'tijger', 'konijn', 'egel', 'vos', 'wolf', 'beer',
      'paard', 'koe', 'schaap', 'geit', 'varken', 'eend', 'zwaan', 'uil', 'muis', 'kat', 'hond',
      'dolfijn', 'walvis', 'haai', 'krokodil', 'papegaai', 'schildpad', 'kikker', 'slang',
      'vlinder', 'mier', 'otter', 'bever', 'hert', 'eekhoorn', 'kameel', 'neushoorn', 'gorilla',
      'panda', 'koala', 'zeehond', 'flamingo', 'pauw', 'lama', 'hamster', 'cavia', 'nijlpaard',
    ],
  },
  {
    id: 'eten',
    naam: 'Eten & drinken',
    woorden: [
      'brood', 'kaas', 'boter', 'appel', 'peer', 'banaan', 'aardbei', 'druif', 'citroen', 'tomaat',
      'komkommer', 'wortel', 'spinazie', 'prei', 'aardappel', 'rijst', 'pasta', 'pizza', 'soep',
      'taart', 'koekje', 'wafel', 'pannenkoek', 'hagelslag', 'poffertjes', 'hutspot', 'stamppot',
      'haring', 'friet', 'kroket', 'bitterbal', 'melk', 'thee', 'koffie', 'limonade', 'chocolade',
      'honing', 'yoghurt', 'vla', 'drop', 'pindakaas', 'stroopwafel', 'oliebol', 'erwtensoep',
    ],
  },
  {
    id: 'natuur',
    naam: 'Natuur',
    woorden: [
      'boom', 'bos', 'blad', 'bloem', 'tulp', 'roos', 'gras', 'mos', 'rivier', 'beek', 'meer',
      'zee', 'strand', 'duin', 'heide', 'berg', 'dal', 'waterval', 'regen', 'sneeuw', 'wind',
      'storm', 'wolk', 'regenboog', 'eikel', 'kastanje', 'tak', 'stam', 'zaad', 'polder', 'dijk',
      'sloot', 'moeras', 'weide', 'vulkaan', 'grot', 'eiland', 'woestijn', 'oerwoud', 'mist',
    ],
  },
  {
    id: 'sport',
    naam: 'Sport',
    woorden: [
      'voetbal', 'hockey', 'tennis', 'zwemmen', 'schaatsen', 'fietsen', 'turnen', 'judo',
      'korfbal', 'handbal', 'volleybal', 'basketbal', 'roeien', 'zeilen', 'golf', 'boksen',
      'darten', 'atletiek', 'marathon', 'keeper', 'doelpunt', 'medaille', 'beker', 'team',
      'coach', 'stadion', 'sprint', 'estafette', 'karate', 'surfen', 'klimmen', 'wielrennen',
      'scheidsrechter', 'penalty', 'finish',
    ],
  },
  {
    id: 'beroepen',
    naam: 'Beroepen',
    woorden: [
      'bakker', 'slager', 'dokter', 'leraar', 'juf', 'meester', 'agent', 'brandweer', 'piloot',
      'kapper', 'kok', 'boer', 'visser', 'timmerman', 'loodgieter', 'schilder', 'monteur',
      'architect', 'advocaat', 'rechter', 'tandarts', 'dierenarts', 'postbode', 'zanger',
      'acteur', 'journalist', 'fotograaf', 'kapitein', 'astronaut', 'kunstenaar', 'verkoper',
      'tuinman', 'bouwvakker', 'apotheker',
    ],
  },
  {
    id: 'muziek',
    naam: 'Muziek',
    woorden: [
      'piano', 'gitaar', 'viool', 'trompet', 'fluit', 'drums', 'harp', 'orgel', 'cello',
      'saxofoon', 'tuba', 'koor', 'zanger', 'lied', 'melodie', 'ritme', 'noot', 'akkoord',
      'band', 'concert', 'podium', 'dirigent', 'orkest', 'toon', 'maat', 'trommel', 'microfoon',
      'festival', 'refrein', 'solo', 'duet', 'hobo', 'banjo', 'ukelele',
    ],
  },
  {
    id: 'ruimte',
    naam: 'Ruimte',
    woorden: [
      'planeet', 'ster', 'maan', 'zon', 'aarde', 'mars', 'venus', 'jupiter', 'saturnus',
      'mercurius', 'neptunus', 'uranus', 'komeet', 'meteoor', 'raket', 'astronaut', 'satelliet',
      'melkweg', 'nevel', 'krater', 'baan', 'telescoop', 'heelal', 'sterrenbeeld', 'pluto',
      'lichtjaar', 'zonnestelsel', 'maanlander', 'ruimtepak',
    ],
  },
  {
    id: 'huis',
    naam: 'In huis',
    woorden: [
      'tafel', 'stoel', 'bank', 'kast', 'bed', 'lamp', 'deur', 'raam', 'keuken', 'zolder',
      'kelder', 'trap', 'spiegel', 'kussen', 'deken', 'gordijn', 'vloer', 'tapijt', 'oven',
      'koelkast', 'wasmachine', 'douche', 'bad', 'toilet', 'bureau', 'schilderij', 'vaas',
      'plant', 'klok', 'sleutel', 'kapstok', 'brievenbus',
    ],
  },
];

export const getTheme = (id) => THEMES.find((theme) => theme.id === id) ?? THEMES[0];

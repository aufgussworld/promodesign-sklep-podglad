/* Nazwy kolorów wariantów do pokazania na stronie – jedna mapa dla wszystkich widoków (karta produktu, karta odzieży,
   koszyk, wizualizacja, sklepy branżowe: karta hotspotu i „Pokaż wszystko”; generator stron branżowych zapisuje już
   czyste nazwy). Katalogi dostawców podają kolory po swojemu: bez polskich znaków („Pomaranczowy”), po angielsku
   („French Navy”), z numerami i dopiskami („czarny 01 (brand label)”), z nazwami marek („marlboro czerwony”).
   Zasady: po polsku, z ogonkami, małą literą; dwa kolory jak w polszczyźnie („biało-czarny”), a gdy się nie da – „biały / fuksja”.
   Nazwa spoza mapy: oczyszczona (bez nawiasów, numerów i kodów, ogonki przywrócone słowo po słowie), nigdy kod dostawcy.
   Nowe nazwy z katalogu: dopisać do NAZWY (klucz małymi literami, jak po oczyszczeniu) albo słowo do SLOWA. */

/** Całe nazwy, których nie da się przetłumaczyć słowo po słowie (klucz: małe litery, bez numerów na końcu). */
const NAZWY = {
  'abyss blue': 'ciemnoniebieski', 'ancient pink': 'pudrowy róż', 'anthracite melanged': 'antracytowy melanż', 'apple green': 'zielone jabłko',
  'green apple': 'zielone jabłko', 'apricot': 'morelowy', 'arctic blue': 'lodowy błękit', 'armia': 'wojskowa zieleń', 'army': 'wojskowa zieleń',
  'dark army': 'ciemna wojskowa zieleń', 'military': 'wojskowa zieleń', 'astral purple': 'fioletowy', 'atlantic blue': 'ciemnoniebieski', 'azure': 'lazurowy',
  'baby blue': 'błękitny', 'beige': 'beżowy', 'shear beige': 'beżowy', 'dusty beige': 'przygaszony beżowy', 'heather beige': 'beżowy melanż',
  'bourbon vanilla': 'waniliowy', 'brak koloru': 'bez koloru', 'bright rojo': 'jaskrawoczerwony', 'bright sky': 'jasnobłękitny',
  'brut denim': 'ciemny dżinsowy', 'denim blue': 'dżinsowy', 'brzoskwinia': 'brzoskwiniowy', 'bud green': 'jasnozielony', 'bugatti blue': 'chabrowy',
  'burgund': 'bordowy', 'burgundy': 'bordowy', 'medium burgundy': 'bordowy', 'burnt orange': 'rdzawy', 'cameo': 'pudrowy',
  'camo': 'moro', 'blue camo': 'niebieskie moro', 'grey camo': 'szare moro', 'camouflage brown': 'brązowe moro', 'camouflage dark gray': 'ciemnoszare moro',
  'camouflage gray': 'szare moro', 'camouflage green': 'zielone moro', 'camouflage petrol': 'morskie moro',
  'carbon grey': 'grafitowy', 'charcoal grey': 'grafitowy', 'charcoal melange': 'grafitowy melanż', 'deep charcoal grey': 'ciemnografitowy',
  'chestnut': 'kasztanowy', 'chili red': 'czerwony', 'chocolate': 'czekoladowy', 'czekolada': 'czekoladowy', 'dark chocolate': 'ciemnoczekoladowy',
  'ciemna pomarańcza': 'ciemnopomarańczowy', 'cream': 'kremowy', 'creamy blue': 'pastelowy niebieski', 'creamy dark blue': 'pastelowy granatowy',
  'creamy green': 'pastelowy zielony', 'cukierowy róż': 'cukierkowy róż', 'candy pink': 'cukierkowy róż', 'dark khaki': 'ciemny khaki', 'deep khaki': 'ciemny khaki',
  'dark navy': 'ciemnogranatowy', 'midnight blue': 'ciemnogranatowy', 'night': 'ciemnogranatowy', 'deep black': 'czarny', 'satin black': 'czarny satynowy',
  'desert sand': 'piaskowy', 'warm sand': 'piaskowy', 'dorado': 'złoty', 'drewna': 'drewniany', 'dusty green': 'przygaszony zielony',
  'earth': 'ziemisty', 'ziemia': 'ziemisty', 'ebony gray': 'ciemnoszary', 'emerald': 'szmaragdowy', 'eucalyptus': 'eukaliptusowy',
  'flannel grey': 'szary', 'flash pink': 'jaskraworóżowy', 'fluorescencyjny -fuksja': 'fluorescencyjna fuksja', 'fluorescencyjny fuksja': 'fluorescencyjna fuksja',
  'folk pink twin': 'różowy wzór ludowy', 'folk red twin': 'czerwony wzór ludowy', 'linen twin': 'lniany', 'forest green': 'ciemnozielony', 'kelly green': 'zielony',
  'formula red': 'czerwony', 'pepper red': 'czerwony', 'tango red': 'czerwony', 'francuski granat': 'granatowy', 'francuski granatowy': 'granatowy',
  'french navy': 'granatowy', 'navy pro': 'granatowy', 'melange french navy': 'granatowy melanż', 'fr navy': 'granatowy', 'marynarka': 'granatowy',
  'frost': 'lodowy', 'frosty mint': 'miętowy', 'frozen green': 'lodowa zieleń', 'spring green': 'wiosenna zieleń', 'fuchsia': 'fuksja', 'fuchsia red': 'fuksja',
  'garnet': 'ciemnoczerwony', 'oxblood': 'ciemnobordowy', 'graphite': 'grafitowy', 'light graphite': 'jasnografitowy', 'gray melange': 'szary melanż',
  'grey melange': 'szary melanż', 'gray melanged': 'szary melanż', 'deep grey melange': 'ciemnoszary melanż', 'stone melange': 'kamienny melanż',
  'storm gray melange': 'grafitowy melanż', 'heather light green': 'jasnozielony melanż', 'heather pink': 'różowy melanż', 'heather sky': 'błękitny melanż',
  'hibiscus': 'malinowy', 'ice blue': 'lodowy błękit', 'indigo': 'indygo', 'ink': 'atramentowy', 'kacze jajo': 'kacze jajo', 'kosc sloniowa': 'kość słoniowa',
  'królewski niebieski': 'chabrowy', 'royal': 'chabrowy', 'royal blue': 'chabrowy', 'royal blue shirt': 'chabrowy', 'reflex blue': 'ciemnoniebieski',
  'lavender': 'lawendowy', 'lilac': 'liliowy', 'limestone': 'jasnoszary', 'light oxford': 'jasnoszary melanż', 'lodowo siwy': 'lodowosiwy',
  'matowy zloty': 'matowy złoty', 'zloty mat': 'złoty mat', 'medium grey': 'szary', 'medium orange': 'pomarańczowy', 'medium pink': 'różowy',
  'menta': 'miętowy', 'mint': 'miętowy', 'miętowy zielony': 'miętowy', 'metal grey': 'stalowy', 'mix': 'mieszany', 'mysi szary': 'mysi szary',
  'neon coral': 'neonowy koralowy', 'neon corail': 'neonowy koralowy', 'neon mandarine': 'neonowy mandarynkowy', 'neonowy róż': 'neonowy róż',
  'ocean green': 'morska zieleń', 'ochre': 'ochrowy', 'off white': 'złamana biel', 'off-white': 'złamana biel', 'optic white': 'biały',
  'ombre blue': 'niebieskie ombre', 'orchid': 'orchideowy', 'orchid pink': 'orchideowy róż', 'pale pink': 'bladoróżowy', 'pearl grey': 'perłowy szary',
  'petrol': 'morski', 'petrol blue': 'morski', 'snorkel blue': 'morski', 'pistachio': 'pistacjowy', 'pool blue': 'turkusowy', 'pop orange': 'pomarańczowy',
  'popiól': 'popielaty', 'popiół': 'popielaty', 'pro green': 'zielony', 'pure grey': 'szary', 'rafia': 'naturalny', 'red plum': 'śliwkowy',
  'ribbon pink': 'różowy', 'rope': 'sznurkowy', 'sznur': 'sznurkowy', 'rose pink': 'różowy', 'safety verde-amarillo': 'zielono-żółty',
  'sage': 'szałwiowy', 'sage green': 'szałwiowy', 'silver gray': 'srebrnoszary', 'sky blue pique': 'błękitny', 'slant blue': 'niebieski',
  'soft blue': 'pastelowy niebieski', 'soft gray': 'jasnoszary', 'sunny yellow': 'żółty', 'sunset': 'pomarańczowy', 'szampan': 'szampański',
  'taupe': 'szarobrązowy', 'terakota': 'terakotowy', 'titanium grey': 'tytanowy', 'transparentny': 'przezroczysty', 'turkus': 'turkusowy', 'turquoise': 'turkusowy',
  'ultramaryna': 'ultramarynowy', 'umber': 'brązowy', 'white pepper': 'biały melanż', 'wielokolorowy': 'wielokolorowy', 'zieleń avocado': 'zieleń awokado',
  'zielone imperium': 'ciemnozielony', 'zielony golf': 'zielony', 'zinc': 'cynkowy', 'koral': 'koralowy', 'limonka': 'limonkowy', 'fuksjowy': 'fuksjowy',
  'lemon': 'cytrynowy', 'convoy gray': 'szary', 'red plum melanż': 'śliwkowy melanż', 'blanco': 'biały', 'negro': 'czarny', 'rojo': 'czerwony', 'verde': 'zielony', 'amarillo': 'żółty',
};

/** Słowo po słowie: ogonki w nazwach bez polskich znaków i proste słowa angielskie. */
const SLOWA = {
  bialy: 'biały', biala: 'biała', zolty: 'żółty', 'zólty': 'żółty', zolta: 'żółta', pomaranczowy: 'pomarańczowy', pomarancza: 'pomarańcza',
  rozowy: 'różowy', 'rózowy': 'różowy', roz: 'róż', 'róz': 'róż', brazowy: 'brązowy', bezowy: 'beżowy', zloty: 'złoty', zlota: 'złota',
  blekitny: 'błękitny', blekit: 'błękit', kosc: 'kość', sloniowa: 'słoniowa', blyszczacy: 'błyszczący', melanz: 'melanż', zielen: 'zieleń',
  weglowy: 'węglowy', lupkowy: 'łupkowy', sredni: 'średni', srebrny: 'srebrny', szarosc: 'szarość',
  white: 'biały', black: 'czarny', red: 'czerwony', blue: 'niebieski', navy: 'granatowy', green: 'zielony', grey: 'szary', gray: 'szary',
  orange: 'pomarańczowy', yellow: 'żółty', pink: 'różowy', purple: 'fioletowy', brown: 'brązowy', beige: 'beżowy', silver: 'srebrny', gold: 'złoty',
  melange: 'melanż', melanged: 'melanż', neon: 'neonowy', natural: 'naturalny', transparent: 'przezroczysty', denim: 'dżinsowy', turkus: 'turkusowy',
  limonka: 'limonkowy', lime: 'limonkowy', aqua: 'turkusowy', coral: 'koralowy', cream: 'kremowy', sand: 'piaskowy', mint: 'miętowy', camo: 'moro',
  dark: 'ciemny', light: 'jasny', deep: 'ciemny', bright: 'jaskrawy', sky: 'błękitny', royal: 'chabrowy', fuchsia: 'fuksja', lemon: 'cytrynowy', plum: 'śliwkowy', 'beż': 'beżowy', knit: '',
};

/** Przedrostki, które z przymiotnikiem piszemy łącznie: „ciemny zielony” → „ciemnozielony”, „zielony jasny” → „jasnozielony”. */
const PRZED = { ciemny: 'ciemno', ciemno: 'ciemno', jasny: 'jasno', jasno: 'jasno', jaskrawy: 'jaskrawo', jaskrawo: 'jaskrawo' };
const NIE_PRZYMIOTNIK = new Set(['khaki', 'dżinsowy']);
const przymiotnik = (w) => /^\p{L}+[yi]$/u.test(w) && !NIE_PRZYMIOTNIK.has(w);

function jedna(cz) {
  // słowa z cyframi to numery i kody dostawcy („czarny 01”, „PMS 485C”) – nigdy na stronę
  let k = cz.split(/\s+/).filter((t) => !/\d/.test(t)).join(' ').trim().toLocaleLowerCase('pl');
  if (!k) return '';
  if (/marlboro/.test(k)) return 'czerwony'; // nazwa marki papierosów z katalogu – zostaje sam kolor
  if (NAZWY[k]) return NAZWY[k];
  let w = k.split(' ').map((s) => SLOWA[s] ?? NAZWY[s] ?? s).filter(Boolean);
  k = w.join(' ');
  if (NAZWY[k]) return NAZWY[k];
  let m;
  if ((m = /^melanż (.+)$/u.exec(k))) k = `${m[1]} melanż`; // „Melanż Denim” → „dżinsowy melanż”
  w = k.split(' ');
  if ((m = /^(ciemny|ciemno|jasny|jasno|jaskrawy|jaskrawo)[ -](\p{L}+)(.*)$/u.exec(k)) && przymiotnik(m[2])) k = PRZED[m[1]] + m[2] + m[3];
  else if (w.length === 2 && przymiotnik(w[0]) && (w[1] === 'jasny' || w[1] === 'ciemny')) k = PRZED[w[1]] + w[0];
  return k.replace(/^(\p{L}+)-(\p{L}+)$/u, (x, a, b) => (PRZED[a] && przymiotnik(b) ? PRZED[a] + b : x)); // „ciemno-zielony” → „ciemnozielony”
}

/** Nazwa koloru do pokazania: „Pomaranczowy” → „pomarańczowy”, „Bialy/Niebieski” → „biało-niebieski”, „marlboro czerwony” → „czerwony”. */
export function nazwaKoloru(n) {
  let s = String(n ?? '').replace(/\s*\([^)]*\)/g, '').trim(); // „czarny 01 (brand label)”, kody w nawiasach
  s = s.replace(/^.*?\d+\s*ml\s+/i, ''); // nazwa produktu przed kolorem („… 320ml rose pink/biały”)
  if (!s) return '';
  const czesci = [...new Set(s.split(/\s*[/|]\s*/).map(jedna).filter(Boolean))];
  if (czesci.length < 2) return czesci[0] ?? '';
  // dwa kolory: „biało-niebieski”, gdy każda część to jeden przymiotnik; inaczej „biały / fuksja”
  return czesci.every((c) => przymiotnik(c)) ? czesci.map((c, i) => (i < czesci.length - 1 ? c.replace(/[yi]$/, 'o') : c)).join('-') : czesci.join(' / ');
}

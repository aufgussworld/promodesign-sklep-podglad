// Nazwy miejsc nadruku z katalogów producentów bywają po angielsku i ze skrótem techniki (pd, tc, dl, screen…).
// Sklep jest po polsku: tłumaczymy słowo po słowie (rzecz + cechy), skróty technik pomijamy.
// Nazwy już polskie tylko porządkujemy („bok - str. 1” → „Bok, strona 1”).
const RZECZ = {
  'shoulder strap': 'pasek na ramię', 'coloured part': 'kolorowa część', 'mouse pad': 'podkładka', 'handle fork': 'rączka widelca',
  'cutting board': 'deska', 'paper insert': 'wkładka papierowa', 'egg tray': 'podstawka na jajka', 'tea pot': 'dzbanek', 'pencil case': 'piórnik',
  'usb stick': 'pendrive', 'back rest': 'oparcie', 'wrist support': 'podkładka pod nadgarstek', 'body of bear': 'tułów misia', 'red part': 'czerwona część',
  'white part': 'biała część', 'black part': 'czarna część', 'black strap': 'czarny pasek', 'reflective part': 'część odblaskowa', 'metal plate': 'metalowa blaszka',
  'small bag': 'woreczek', 'ball pen': 'długopis', 'random patch': 'naszywka',
  pocket: 'kieszeń', strap: 'pasek', 'strap(s)': 'paski', lid: 'pokrywka', box: 'pudełko', cup: 'kubek', mug: 'kubek', pot: 'pojemnik', pouch: 'woreczek',
  barrel: 'korpus', head: 'główka', clip: 'klips', cap: 'nasadka', case: 'etui', plate: 'blaszka', notebook: 'notes', keyring: 'brelok', coin: 'moneta',
  racket: 'rakietka', glove: 'rękawica', buckle: 'klamra', mirror: 'lusterko', earbud: 'słuchawka', bottle: 'butelka', lunchbox: 'lunchbox', frisbee: 'frisbee',
  blanket: 'koc', stand: 'podstawka', strip: 'pasek', band: 'opaska', ring: 'pierścień', microphone: 'mikrofon', blender: 'blender', side: 'bok', chest: 'pierś',
  corner: 'róg', inside: 'wnętrze', top: 'góra', bottom: 'spód', base: 'podstawa', ball: 'piłka', star: 'gwiazdka', tree: 'choinka', snowflake: 'śnieżynka',
  hourglass: 'klepsydra', charger: 'ładowarka', inlay: 'wkładka', grip: 'uchwyt', knife: 'nóż', ear: 'ucho', tong: 'szczypce', plug: 'wtyczka', cutter: 'nożyk',
  handle: 'rączka', label: 'etykieta', tray: 'tacka', holder: 'uchwyt', mitten: 'rękawica', apron: 'fartuch', opener: 'otwieracz', leaf: 'liść', pen: 'długopis',
  ballpen: 'długopis', roller: 'pióro kulkowe', hat: 'kapelusz', towel: 'ręcznik', glass: 'szklanka', slippers: 'kapcie', coaster: 'podkładka', keyboard: 'klawiatura',
  bag: 'torba', sock: 'skarpeta', part: 'część', segment: 'segment', spoon: 'łyżka', powerbank: 'powerbank', ribbon: 'wstążka', leg: 'nogawka', straw: 'słomka',
  magnet: 'magnes', scraper: 'skrobaczka', fork: 'widelec', train: 'pociąg', hood: 'kaptur', infuser: 'zaparzacz', body: 'korpus', egg: 'jajko', closure: 'zapięcie',
  umbrella: 'parasol', torch: 'latarka', screwdriver: 'śrubokręt', heart: 'serce', brim: 'daszek', plank: 'deska', tag: 'zawieszka', flap: 'klapa', token: 'żeton',
  pillow: 'poduszka', utensils: 'sztućce', panel: 'panel', bear: 'miś', carafe: 'karafka', lapel: 'klapa', neck: 'szyjka', lamp: 'lampa', piece: 'element', envelope: 'koperta',
  display: 'wyświetlacz', 't-shirt': 'koszulka', roundpart: 'okrągła część', 'pvc bag': 'torebka PVC', 'inside piece': 'element wewnętrzny', 'outside piece': 'element zewnętrzny',
  'paper envelope': 'koperta papierowa', 'full color inlay': 'wkładka w pełnym kolorze', 'additional inlay': 'dodatkowa wkładka',
};
const CECHA = {
  front: 'przód', back: 'tył', upper: 'góra', lower: 'dół', middle: 'środek', center: 'środek', left: 'lewa strona', right: 'prawa strona', down: 'dół',
  'right handed': 'dla praworęcznych', 'left handed': 'dla leworęcznych', 'r handed': 'dla praworęcznych', 'l handed': 'dla leworęcznych', rh: 'dla praworęcznych', lh: 'dla leworęcznych',
  'on white': 'na białym', 360: 'dookoła', top: 'góra', bottom: 'spód', round: 'okrągłe pole', end: 'końcówka', other: 'inne', silver: 'srebrny',
  'opposite the clip': 'naprzeciw klipsa', 'opposite of handle': 'naprzeciw ucha', 'in line with clip': 'w linii klipsa', 'next to clip': 'obok klipsa',
  'above pocket': 'nad kieszenią', 'below pocket': 'pod kieszenią', 'below the hood': 'pod kapturem', 'above utensils': 'nad sztućcami', 'below keyboard': 'pod klawiaturą',
  textured: 'strona frotte', smooth: 'strona gładka', single: '', a: 'A', b: 'B', soft: 'miękka', hard: 'twarda',
};
const TECHNIKA = new Set(['pd', 'tc', 'pad', '(pad)', '(pd)', 'screen', 'laser', 'transfer', 'digital', 'roundscreen', 't1', 'td1', 'embroidery', 'sublimation',
  'debossing', 'doming', 'roundscreen', 'dl', 'do', 'e', 's', 't', 'ts', 'str']);
const TYLKO_TECHNIKA = { embroidery: 'Haft', sublimation: 'Sublimacja', laser: 'Grawer', roundscreen: 'Dookoła' };
const duza = (w) => w.charAt(0).toUpperCase() + w.slice(1);
const POLSKIE = /[ąćęłńóśźż]|---|(^|\s)(na|z|str\.|str \d|s\.\d|strona|bok|bryt|bidon|wieko|kieszen|waga|obudowa|torba|plecak|blok|komin|zestaw|uchwyt|korek|miarka|poziomica|widelec|obracarka|wspornik|wieczko|zatyczka|zawieszka|personalizacja|membrana|kosmetyczka|bilecik|szczoteczka|szczotka|gra|plansza|szachy|nadruk|element|linijka|kieliszek|serce|gwiazdka|naprzeciwko|notes|brelok|długopis)(\s|$|\W)/i;

export function miejscePl(nazwa) {
  const n = nazwa.trim().replace(/\s+/g, ' ');
  if (POLSKIE.test(n) || / - /.test(n)) {
    return duza(n.replace(/\.?\s*-{3,}\s*/, ': ').replace(/\s+-\s+(\d+)$/, ' $1').replace(/tampon xl/gi, 'tampodruk, duże pole').replace(/nadruk xl/gi, 'duże pole').replace(/\s+-\s+/g, ', ').replace(/\bstr\.?\s?(\d)/gi, 'strona $1').replace(/\bs\.(\d)/g, 'strona $1')
      .replace(/\(xl\)|\bxl\b/gi, '(duże pole)').replace(/\btampon\b/gi, 'tampodruk').replace(/\bkieszen\b/i, 'kieszeń').replace(/, (soft|hard)$/i, (_, x) => (x === 'soft' ? ', miękka' : ', twarda')));
  }
  const t = n.toLowerCase();
  if (TYLKO_TECHNIKA[t]) return TYLKO_TECHNIKA[t];
  const sl = t.split(' ');
  let rzecz = null; const cechy = [];
  for (let i = 0; i < sl.length; i++) {
    let trafione = false;
    for (const dl of [4, 3, 2]) {
      const fraza = sl.slice(i, i + dl).join(' ');
      if (sl.length - i < dl) continue;
      if (!rzecz && RZECZ[fraza]) { rzecz = RZECZ[fraza]; i += dl - 1; trafione = true; break; }
      if (CECHA[fraza] !== undefined) { cechy.push(CECHA[fraza]); i += dl - 1; trafione = true; break; }
      if (rzecz && RZECZ[fraza]) { cechy.push(RZECZ[fraza]); i += dl - 1; trafione = true; break; }
    }
    if (trafione) continue;
    const w = sl[i];
    if (TECHNIKA.has(w) && sl.length > 1) continue;
    if (w === '360') cechy.push('dookoła');
    else if (/^\d+$/.test(w)) { if (rzecz) rzecz += ' ' + w; else if (cechy.length) cechy[cechy.length - 1] += ' ' + w; else cechy.push(w); }
    else if (!rzecz && RZECZ[w] && !(CECHA[w] && i === sl.length - 1 && sl.length > 1)) rzecz = RZECZ[w];
    else if (CECHA[w] !== undefined) cechy.push(CECHA[w]);
    else if (rzecz && RZECZ[w]) cechy.push(RZECZ[w]);
    else return rzecz || cechy.length ? null : duza(n); // nic angielskiego nie rozpoznano – to raczej polska nazwa
  }
  const wynik = [rzecz, ...cechy].filter(Boolean).join(', ');
  return wynik ? duza(wynik) : null;
}

/** Etykiety miejsc produktu po polsku; nieprzetłumaczalne → „Miejsce nadruku N”. */
export function etykietyPl(miejsca) {
  let nr = 0;
  const zrodlo = miejsca.map((m) => m.etykieta);
  for (const m of miejsca) m.etykieta = miejscePl(m.etykieta) ?? `Miejsce nadruku ${++nr}`;
  // ta sama nazwa dwa razy (np. „Right” i „Right debossing”) – dopisujemy technikę ze starej nazwy
  const TECH = { debossing: 'tłoczenie', laser: 'grawer', embroidery: 'haft', sublimation: 'sublimacja', pd: 'tampodruk', pad: 'tampodruk', screen: 'sitodruk', transfer: 'transfer', doming: 'naklejka wypukła', digital: 'druk cyfrowy', dl: 'druk cyfrowy' };
  miejsca.forEach((m, i) => {
    if (miejsca.filter((x) => x.etykieta === m.etykieta).length < 2) return;
    const t = zrodlo[i].toLowerCase().split(/[\s()]+/).map((w) => TECH[w]).find(Boolean);
    if (t) m.etykieta += ` (${t})`;
  });
  return miejsca;
}

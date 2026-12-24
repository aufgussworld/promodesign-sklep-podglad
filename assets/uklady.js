/* Układy kreatora zdobienia: z przepisu, gadżetu i logo składa gotowy projekt w milimetrach pola.
   Czysty moduł: bez DOM, bez pobierania plików, działa też w node. Ten sam przepis daje zawsze ten sam wynik. */

const BIEL = '#FFFFFF', CZERN = '#1D1D1B', PT = 25.4 / 72;
const n3 = (v) => Math.round(v * 1000) / 1000;
const zakres = (v, a, b) => Math.min(b, Math.max(a, v));
const suma = (t, f = (x) => x) => t.reduce((s, x, i) => s + f(x, i), 0);

export const UKLADY = {
  obok: { nazwa: 'Logo obok hasła', teksty: ['haslo'], rysunek: null, zdjecie: false, tlo: false, kolory: ['tekst'] },
  pod: { nazwa: 'Logo nad hasłem', teksty: ['haslo'], rysunek: null, zdjecie: false, tlo: false, kolory: ['tekst'] },
  haslo: { nazwa: 'Mocne hasło', teksty: ['haslo', 'dopisek', 'uslugi', 'kontakt'], rysunek: null, zdjecie: false, tlo: false, kolory: ['tekst'] },
  pieczec: { nazwa: 'Pieczęć', teksty: ['haslo', 'dopisek', 'uslugi', 'kontakt'], rysunek: null, zdjecie: false, tlo: false, kolory: ['tekst'] },
  komiks: { nazwa: 'Komiks', teksty: ['haslo', 'dopisek', 'uslugi', 'kontakt'], rysunek: 'komiks', zdjecie: false, tlo: false, kolory: ['tekst', 'rysunek'] },
  plakat: { nazwa: 'Plakat', teksty: ['haslo', 'dopisek', 'uslugi', 'kontakt'], rysunek: 'plakat', zdjecie: false, tlo: false, kolory: ['tlo', 'tekst'] },
  zdjecie: { nazwa: 'Zdjęcie na całe pole', teksty: ['haslo', 'dopisek'], rysunek: null, zdjecie: true, tlo: true, kolory: ['tlo', 'tekst'] },
  ramka: { nazwa: 'Zdjęcie w ramce', teksty: ['haslo', 'dopisek', 'uslugi', 'kontakt'], rysunek: null, zdjecie: true, tlo: false, kolory: ['tekst'] },
  przejscie: { nazwa: 'Przejście tonalne', teksty: ['haslo', 'dopisek'], rysunek: null, zdjecie: false, tlo: true, kolory: ['tekst'] },
  wzor: { nazwa: 'Wzór z logo', teksty: ['haslo'], rysunek: null, zdjecie: false, tlo: true, kolory: ['tlo', 'tekst'] },
  kolory: { nazwa: 'Kolory firmy', teksty: ['haslo', 'dopisek'], rysunek: null, zdjecie: false, tlo: true, kolory: ['tlo', 'tekst', 'rysunek'] },
  tlo: { nazwa: 'Pełne tło', teksty: ['haslo', 'dopisek'], rysunek: null, zdjecie: false, tlo: true, kolory: ['tlo', 'tekst'] },
};

/** Krótka paleta sklepu: dla logo czarnego, białego albo szarego i gdy logo jeszcze nie ma. */
export const PALETA = [
  { hex: '#D3222A', nazwa: 'czerwony' }, { hex: '#E4564A', nazwa: 'koralowy' }, { hex: '#F26A1B', nazwa: 'pomarańczowy' }, { hex: '#F2B705', nazwa: 'słoneczny' },
  { hex: '#8DB92E', nazwa: 'limonkowy' }, { hex: '#2F8F4E', nazwa: 'zielony' }, { hex: '#19B59B', nazwa: 'morski' }, { hex: '#2CA6C4', nazwa: 'błękitny' },
  { hex: '#2F62C9', nazwa: 'niebieski' }, { hex: '#1F3A5F', nazwa: 'granatowy' }, { hex: '#7B52B9', nazwa: 'fioletowy' }, { hex: '#CF4583', nazwa: 'malinowy' },
];
const BARWA_BRANZY = { budowa: '#F26A1B', instalacje: '#2CA6C4', motoryzacja: '#D3222A', sport: '#19B59B', finanse: '#E4564A', gastronomia: '#F2B705', uroda: '#CF4583', zdrowie: '#19B59B', it: '#2F62C9', transport: '#F2B705', ogrody: '#8DB92E', edukacja: '#7B52B9' };

// ───────────────────────── kolory

const rgb = (hex) => { const h = hex.replace('#', ''), p = h.length === 3 ? [...h].map((z) => z + z).join('') : h; return [0, 2, 4].map((i) => parseInt(p.slice(i, i + 2), 16)); };
const hex = (t) => '#' + t.map((v) => Math.round(zakres(v, 0, 255)).toString(16).padStart(2, '0')).join('').toUpperCase();
const mieszaj = (a, b, ile) => { const A = rgb(a), B = rgb(b); return hex(A.map((v, i) => v + (B[i] - v) * ile)); };
const liniowo = (v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
const jasnosc = (h) => { const [r, g, b] = rgb(h).map(liniowo); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const kontrast = (a, b) => { const x = jasnosc(a), y = jasnosc(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/** Ciemne jest to, od czego biel odcina się mocniej niż czerń. */
export const ciemna = (h) => kontrast('#FFFFFF', h) > kontrast('#000000', h);
const nasycenie = (h) => { const t = rgb(h); return (Math.max(...t) - Math.min(...t)) / 255; };
const blisko = (a, b) => { const A = rgb(a), B = rgb(b); return Math.hypot(...A.map((v, i) => v - B[i])) < 24; };
// duży biały napis zostaje biały także na pomarańczowym i czerwonym
const naTle = (tlo) => (kontrast(BIEL, tlo) >= 2.6 ? BIEL : CZERN);
/** Barwy z pliku logo bez powtórzeń; obrazek nie ma części, więc oddaje barwy odczytane z pikseli. */
export const barwyLogo = (logo) => { const z = zCzesci(logo); return z.length ? z : [...logo?.barwy ?? []]; };
/** Miejsca, w których leży część logo, główne na początku. Pliki klientów ogląda kreator-logo.js, a nasze przykłady mają samo na: { część: część pod nią }. */
const miejscaCzesci = (logo, id) => logo.lezy?.[id] ?? [{ na: logo.na?.[id] ?? null, ...dno(logo.na ?? {}, id) }];
const dno = (na, id) => { let odwrotnie = false; while (na[id]) { id = na[id]; odwrotnie = !odwrotnie; } return { od: id, odwrotnie }; };
/** Część, na której leżą inne: tablica szyldu, plakietka, białe tło całego pliku. */
const podInnymi = (logo, id) => Object.keys(logo?.czesci ?? {}).some((x) => miejscaCzesci(logo, x).some((m) => m.na === id));
const zCzesci = (logo) => Object.entries(logo?.czesci ?? {}).filter(([id, k]) => k && !(podInnymi(logo, id) && kontrast(BIEL, k) < 1.15)).map(([, k]) => k)
  .reduce((t, k) => (t.some((x) => blisko(x, k)) ? t : [...t, k.toUpperCase()]), []);
/** Obrazek z pikseli ma stałe kolory. Wyjątkiem jest białe logo, które działa jak szablon (kreator-logo.js). */
const obrazek = (logo) => Boolean(logo?.raster && !logo.jednolite);
/** Czy logo pokaże się na tym tle w swoich kolorach. Napis na tablicy porównujemy z tablicą, a sama tablica może zlać się z tłem.
    Pliki rysuje się na białej kartce, więc na białym gadżecie wystarczy, że nic nie znika i choć jedna część jest wyraźna.
    `naKolorze` = tło wybrał projekt, a nie gadżet: tam nazwa firmy ma się odcinać równie mocno jak hasło, inaczej lepsza jest wersja biała albo czarna. */
export function widacLogo(logo, tlo, naKolorze = false) {
  const cz = Object.entries(logo?.czesci ?? {}).filter(([, c]) => c), biale = kontrast(BIEL, tlo) < 1.15, ciemne = ciemna(tlo), prog = biale ? 1.25 : ciemne ? 2.4 : 1.9, mocny = biale ? 1.9 : naKolorze && ciemne ? 4.5 : 3;
  return cz.some(([, c]) => kontrast(c, tlo) >= mocny) && cz.every(([id, c]) => miejscaCzesci(logo, id).every((m) => (m.na ? kontrast(c, logo.czesci[m.na] ?? tlo) >= 1.2 : (!m.samo && podInnymi(logo, id)) || kontrast(c, tlo) >= prog)));
}
/** Jedna farba: co leży na tablicy, zostaje gołym gadżetem, a co leży na tym, znów jest farbą. Tablicy w kolorze gadżetu i białej kartki pod całym plikiem nie drukujemy.
    `poprawki` to miejsca, w których ta sama barwa leży inaczej niż reszta: litera na plakietce przy napisie w tym samym kolorze. */
function wJednejFarbie(logo, tlo) {
  const naGolym = (id) => !(podInnymi(logo, id) && (logo.arkusz === id || kontrast(logo.czesci[id], tlo) < 1.5)), farba = (m) => m.samo || naGolym(m.od) !== m.odwrotnie;
  const druk = Object.fromEntries(Object.keys(logo.czesci).map((id) => [id, farba(miejscaCzesci(logo, id)[0])]));
  const poprawki = Object.keys(logo.czesci).flatMap((id) => miejscaCzesci(logo, id).slice(1).map((m) => ({ id, d: m.d, farba: farba(m) }))).filter((m) => m.farba !== druk[m.id]);
  return { druk, poprawki };
}

/** Kolor firmy: najżywsza barwa logo, a gdy logo jest bezbarwne albo go nie ma, barwa z palety sklepu dobrana do branży. */
export function kolorFirmy(logo, przepis = {}) {
  const zywe = barwyLogo(logo).filter((k) => nasycenie(k) > 0.16).sort((a, b) => nasycenie(b) - nasycenie(a));
  return zywe[0] ?? BARWA_BRANZY[przepis.branza] ?? '#2F62C9';
}

/** Barwa jako jasność, nasycenie i odcień (OKLCH): równe kroki wyglądają równo, więc środek przejścia nie szarzeje. */
function naLch(h) {
  const [r, g, b] = rgb(h).map(liniowo), l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
  const x = 1.978 * l - 2.4286 * m + 0.4506 * s, y = 0.0259 * l + 0.7828 * m - 0.8087 * s; return [0.2105 * l + 0.7936 * m - 0.0041 * s, Math.hypot(x, y), (Math.atan2(y, x) * 180 / Math.PI + 360) % 360];
}
/** Z powrotem na hex; barwa, której ekran nie pokaże, traci tylko nasycenie. */
function zLch(L, C, H) {
  for (let c = C; ; c *= 0.97) {
    const x = c * Math.cos(H * Math.PI / 180), y = c * Math.sin(H * Math.PI / 180), l = (L + 0.3963 * x + 0.2158 * y) ** 3, m = (L - 0.1056 * x - 0.0639 * y) ** 3, s = (L - 0.0895 * x - 1.2915 * y) ** 3;
    const k = [4.0767 * l - 3.3077 * m + 0.2310 * s, -1.2684 * l + 2.6098 * m - 0.3413 * s, -0.0042 * l - 0.7034 * m + 1.7076 * s];
    if (c < 0.004 || k.every((v) => v > -0.002 && v < 1.002)) return hex(k.map((v) => 255 * (v <= 0.0031 ? 12.92 * Math.max(0, v) : 1.055 * v ** (1 / 2.4) - 0.055)));
  }
}
// żywy sąsiad na kole barw: [do odcienia, odcień sąsiada, jego jasność i nasycenie]
const SASIAD = [[18, 50, 0.78, 0.15], [40, 60, 0.79, 0.16], [62, 88, 0.85, 0.17], [105, 36, 0.66, 0.18], [135, 160, 0.6, 0.14], [168, 120, 0.84, 0.17], [215, 248, 0.6, 0.16], [285, 200, 0.77, 0.12], [330, 357, 0.72, 0.16], [361, 48, 0.78, 0.15]];
const mieszanka = (a, b) => { const A = naLch(a), B = naLch(b), d = (B[2] - A[2] + 540) % 360 - 180; return [0, 0.25, 0.5, 0.75, 1].map((t) => [t, t ? t < 1 ? zLch(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, (A[2] + d * t + 360) % 360) : b : a]); };
/** Przejście w kolorach firmy. Gdy między dwoma kolorami logo wychodzi szarość, błotnista oliwka albo pół tęczy, główny kolor przechodzi w swojego sąsiada. */
export function przejscieFirmy(od, drugi = null) {
  const k = drugi && mieszanka(od, drugi), [, , a] = naLch(od), [, C, b] = drugi ? naLch(drugi) : [0, 0, 0];
  const brudne = !k || C < 0.06 || Math.abs((b - a + 540) % 360 - 180) > 160 || k.slice(1, 4).some(([, c]) => { const [L, S, H] = naLch(c); return S < 0.07 || (H > 65 && H < 125 && L < 0.6); });
  if (!brudne) return k; const h = naLch(od)[2], [, H, L, S] = SASIAD.find(([x]) => h < x); return mieszanka(od, zLch(L, S, H));
}
const rozjasnij = (k, zCzym, ile) => { let w = k; for (let i = 1; i <= 20 && kontrast(w, zCzym) < ile; i++) w = mieszaj(k, BIEL, i * 0.04); return w; };

// ───────────────────────── pismo w krzywych

const WERSALIKI = new Set(['anton', 'barlow', 'alfa', 'saira']);
const pamiecPisma = new WeakMap();
const schowek = (f) => { let s = pamiecPisma.get(f); if (!s || s.size > 4000) pamiecPisma.set(f, s = new Map()); return s; };
const zeSchowka = (f, klucz, licz) => { const s = schowek(f); if (!s.has(klucz)) s.set(klucz, licz()); return s.get(klucz); };
const wersalik = (f) => zeSchowka(f, '#cap', () => f.charToGlyph('H').getMetrics().yMax / f.unitsPerEm);

/** Odcinki ścieżki opentype albo d z SVG, z krzywymi pociętymi na 6 części. */
function odcinki(kom, fn) {
  let x = 0, y = 0, sx = 0, sy = 0;
  const krzywa = (p) => { const [ox, oy] = [x, y]; for (let i = 1; i <= 6; i++) { const [a, b] = p(i / 6, ox, oy); fn(x, y, a, b); x = a; y = b; } };
  for (const c of kom) {
    if (c.type === 'M') { x = sx = c.x; y = sy = c.y; } else if (c.type === 'L') { fn(x, y, c.x, c.y); x = c.x; y = c.y; }
    else if (c.type === 'C') krzywa((t, a, b) => { const u = 1 - t; return [u * u * u * a + 3 * u * u * t * c.x1 + 3 * u * t * t * c.x2 + t * t * t * c.x, u * u * u * b + 3 * u * u * t * c.y1 + 3 * u * t * t * c.y2 + t * t * t * c.y]; });
    else if (c.type === 'Q') krzywa((t, a, b) => { const u = 1 - t; return [u * u * a + 2 * u * t * c.x1 + t * t * c.x, u * u * b + 2 * u * t * c.y1 + t * t * c.y]; });
    else if (c.type === 'Z') { fn(x, y, sx, sy); x = sx; y = sy; }
  }
}

const ODSTEP = { s: 0.5, l: 0, p: 1 }; // wyrównanie: środek, lewo, prawo
const SZCZEBEL = 2; // szerokość kolumny profilu przy kroju 100 jednostek
/** Jeden wiersz przy kroju 100: krzywe, prostokąt farby i profil góry oraz dołu (żeby ogonki i kreski nad literami nie wpadały na sąsiedni wiersz). */
const wiersz = (f, tekst, sp = 0) => zeSchowka(f, `w|${sp}|${tekst}`, () => {
  const p = f.getPath(tekst, 0, 0, 100, { letterSpacing: sp }), o = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
  odcinki(p.commands, (a, b, c, d) => { o.x0 = Math.min(o.x0, a, c); o.x1 = Math.max(o.x1, a, c); o.y0 = Math.min(o.y0, b, d); o.y1 = Math.max(o.y1, b, d); });
  if (!Number.isFinite(o.x0)) return { d: '', x0: 0, x1: 0.01, y0: -1, y1: 0, gora: [0], dol: [0] };
  const ile = Math.ceil((o.x1 - o.x0) / SZCZEBEL) + 1, gora = new Array(ile).fill(-1e6), dol = new Array(ile).fill(-1e6);
  odcinki(p.commands, (a, b, c, d) => { if (a > c) [a, b, c, d] = [c, d, a, b]; const i0 = Math.floor((a - o.x0) / SZCZEBEL), i1 = Math.floor((c - o.x0) / SZCZEBEL);
    for (let i = i0; i <= i1; i++) { const x = zakres(o.x0 + (i + 0.5) * SZCZEBEL, a, c), y = c - a < 1e-6 ? null : b + (d - b) * (x - a) / (c - a), g = y ?? Math.min(b, d), l = y ?? Math.max(b, d); gora[i] = Math.max(gora[i], -g); dol[i] = Math.max(dol[i], l); } });
  return { d: p.toPathData(2), ...o, gora, dol };
});
const brakujace = (f, tekst) => [...new Set([...tekst].filter((z) => z.trim() && f.charToGlyphIndex(z) === 0))];

// słówka, które nie powinny zostać same na końcu wiersza
const SIEROTY = new Set('a i o u w z'.split(' ')), KROTKIE = new Set('na do od za po ze we ku to że czy nie bez dla pod nad'.split(' '));
const slowo = (s) => s.toLocaleLowerCase('pl').replace(/[^\p{L}]/gu, '');

/** Wszystkie podziały hasła na wiersze, policzone przy szerokości bloku 1 (potem tylko skala).
    styl: blok = wiersze zbite do jednej szerokości, rowne = jedna wielkość, reka = jedna wielkość, pierwsze zdanie większe. */
const podzialy = (f, tekst, styl, ileWierszy, wyr = 's', wzor = null) => zeSchowka(f, `p|${styl}|${ileWierszy ?? ''}|${wyr}|${tekst}|${wzor ? wzor.join('/') : ''}`, () => {
  const slowa = tekst.split(' '), n = slowa.length, cap = wersalik(f) * 100, koniecZdania = slowa.map((s) => /[.!?…:]$/.test(s)), przecinek = slowa.map((s) => /[,;–]$/.test(s));
  const szer = (a, b) => { const w = wiersz(f, slowa.slice(a, b).join(' ')); return w.x1 - w.x0; };
  const kary = (ciecia) => { let k = 1; const gr = [0, ...ciecia, n];
    for (let i = 1; i < gr.length; i++) { const a = gr[i - 1], b = gr[i];
      if (b < n) { const s = slowo(slowa[b - 1]); if (SIEROTY.has(s)) k *= 0.45; else if (KROTKIE.has(s)) k *= 0.78; if (koniecZdania[b - 1]) k *= 1.25; else if (przecinek[b - 1]) k *= 1.12; }
      if (b - a === 1 && n > 2 && slowo(slowa[a]).length <= 2) k *= 0.6;
      for (let j = a; j < b - 1; j++) if (koniecZdania[j]) k *= 0.72; }
    return k; };
  // podział zapisany przy haśle ma pierwszeństwo, dopóki klient nie zmieni tekstu
  const zWzoru = wzor && wzor.join(' ').toLocaleUpperCase('pl') === tekst.toLocaleUpperCase('pl') ? [0, ...wzor.map((w, i) => suma(wzor.slice(0, i + 1), (x) => x.split(' ').length))].join() : '';
  const wszystkie = [], maks = Math.min(n, ileWierszy ?? (tekst.length > 30 ? 4 : 3));
  for (let w = ileWierszy ? maks : 1; w <= maks; w++) {
    const grupa = [], idz = (od, zostalo, ciecia) => { if (!zostalo) { const gr = [0, ...ciecia, n], s = gr.slice(1).map((b, i) => szer(gr[i], b)); const kara = kary(ciecia) * (gr.join() === zWzoru ? 1.5 : 1), rozrzut = Math.max(...s) / Math.min(...s);
      grupa.push({ gr, kara, wst: kara / (styl === 'blok' ? Math.max(1, rozrzut / 2.2) : Math.sqrt(rozrzut)) }); return; }
      for (let i = od; i <= n - zostalo; i++) idz(i + 1, zostalo - 1, [...ciecia, i]); };
    idz(1, w - 1, []);
    grupa.sort((a, b) => b.wst - a.wst || a.gr.join().localeCompare(b.gr.join())); wszystkie.push(...grupa.slice(0, 14));
  }
  return wszystkie.map(({ gr, kara }) => {
    const l = gr.slice(1).map((b, i) => wiersz(f, slowa.slice(gr[i], b).join(' '))), sz = l.map((x) => x.x1 - x.x0);
    const pierwsze = koniecZdania.indexOf(true) + 1, dwaZdania = styl === 'reka' && pierwsze > 0 && pierwsze < n && gr.includes(pierwsze);
    let s;
    if (styl === 'blok') { s = sz.map((x) => 1 / x); const naj = Math.min(...s) * 2.6; s = s.map((x) => { if (x > naj) kara *= 0.72; return Math.min(x, naj); }); } else {
      const w = gr.slice(1).map((b) => (dwaZdania && b <= pierwsze ? 1.42 : 1)), m = Math.max(...sz.map((x, i) => x * w[i])); s = w.map((x) => x / m); }
    const wys = s.map((x) => x * cap), xs = l.map((x, i) => ODSTEP[wyr] * (1 - sz[i] * s[i]) - x.x0 * s[i]), ys = [-l[0].y0 * s[0]];
    // światło między wierszami jest jedno w całym bloku i liczy się od wersalików: ogonki i kreski mogą w nie wejść, a gdy któraś dotyka litery, rosną wszystkie odstępy naraz
    const duze = Math.max(...wys), odst = (i) => (styl === 'rowne' && !/\p{Ll}/u.test(tekst) ? wys[i] * 1.24 : styl === 'blok' ? wys[i] + 0.18 * duze : Math.max(wys[i - 1], wys[i]) * 0.55 + wys[i] * 1.12); let wiecej = 0;
    for (let i = 1; i < l.length; i++) {
      const [a, b] = [l[i - 1], l[i]], swiatlo = Math.min(wys[i - 1], wys[i]) * 0.11;
      const dol = (x) => a.dol[Math.floor(((x - xs[i - 1]) / s[i - 1] - a.x0) / SZCZEBEL)] ?? -1e6, gora = (x) => b.gora[Math.floor(((x - xs[i]) / s[i] - b.x0) / SZCZEBEL)] ?? -1e6;
      for (let x = 0; x <= 1; x += 0.008) { const d = Math.max(dol(x - 0.008), dol(x), dol(x + 0.008)), g = gora(x); if (d > -1e5 && g > -1e5) wiecej = Math.max(wiecej, d * s[i - 1] + g * s[i] + swiatlo - odst(i)); }
    }
    for (let i = 1; i < l.length; i++) ys.push(ys[i - 1] + odst(i) + wiecej);
    if (styl === 'blok') kara *= (0.18 * duze / (0.18 * duze + wiecej)) ** 0.35; // luźny blok ustępuje podziałowi, w którym ogonek trafia w przerwę
    const k = l.length - 1;
    const dl = sz.map((x, i) => x * s[i]).slice(dwaZdania ? gr.indexOf(pierwsze) : 0);
    return { styl, l, s, xs, ys, wys, kara, dwaZdania: dwaZdania ? gr.indexOf(pierwsze) : 0, rowno: 0.6 + 0.4 * Math.min(...dl) / Math.max(...dl), h: Math.max(...l.map((x, i) => ys[i] + x.y1 * s[i])), kreskaDolu: ys[k], szczyt: ys[0] - wys[0], em: Math.min(...s) * 100, capMin: Math.min(...wys), capMax: Math.max(...wys), teksty: gr.slice(1).map((b, i) => slowa.slice(gr[i], b).join(' ')) };
  });
});

/** Najlepszy podział do prostokąta w × h (mm). null = nawet najmniejsze dozwolone pismo się nie mieści. */
function dopasuj(f, tekst, w, h, { styl = 'blok', wiersze = null, podzial = null, maksCap = Infinity, minPt = 8, wyr = 's', szeroko = 0 } = {}) {
  const probuj = (ile) => dopasuj(f, tekst, w, h, { styl, wiersze: ile, podzial, maksCap, minPt, wyr, szeroko });
  let naj = null; const wzor = Math.sqrt(w * h / Math.max(6, tekst.length));
  for (const p of podzialy(f, tekst, styl, wiersze, wyr, podzial)) {
    const m = Math.min(w, h / p.h, maksCap / p.capMax), pt = p.em * m / PT; if (pt < minPt - 0.01) continue;
    // blok ma wypełnić miejsce, pismo ręczne ma być duże i mieć równe wiersze
    const ocena = (styl === 'reka' ? (p.capMin * m / wzor) * p.rowno / Math.sqrt(p.l.length) : Math.sqrt(m * m * p.h / (w * h)) * Math.sqrt(p.capMin * m / wzor)) * p.kara * (styl === 'rowne' ? p.rowno ** 2 : 1) * (p.capMax / p.capMin > 1.2 && styl === 'blok' ? 1.06 : 1) * (szeroko ? (m / w) ** szeroko : 1);
    if (!naj || ocena > naj.ocena + 1e-9) naj = { p, m, w: m, h: p.h * m, pt, ocena };
  }
  if (!naj && wiersze) { naj = probuj(null); if (naj) naj.inaczej = true; }
  return naj;
}
/** Krzywe bloku w jego własnym układzie: lewy górny róg w (0,0). */
const krzyweBloku = (b, kol) => b.p.l.map((l, i) => `<path fill="${kol(i, b.p)}" transform="translate(${n3(b.p.xs[i] * b.m)} ${n3(b.p.ys[i] * b.m)}) scale(${n3(b.p.s[i] * b.m * 1000) / 1000})" d="${l.d}"/>`).join('');
// większe wiersze dostają kolor firmy; przy równych co drugi
const akcenty = (tekst, akc) => (i, p) => { if (tekst === akc) return tekst; if (p.styl === 'reka') return i < p.dwaZdania ? akc : tekst; const duze = p.wys.map((c) => c > p.capMax * 0.86); return (duze.every(Boolean) ? (p.l.length > 2 ? i % 2 === 0 : i === p.l.length - 1 && p.l.length > 1) : duze[i]) ? akc : tekst; };

// ───────────────────────── rysunki

const pamiecRysunkow = new WeakMap();
/** d z SVG → polecenia bezwzględne M L C Q Z. */
function polecenia(d) {
  const wy = [], t = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) ?? []; let i = 0, z = 'M', x = 0, y = 0, sx = 0, sy = 0, px = 0, py = 0;
  const l = () => Number(t[i++]);
  while (i < t.length) {
    if (/[a-zA-Z]/.test(t[i])) z = t[i++]; const w = z === z.toLowerCase() && z !== 'z', Z = z.toUpperCase(), X = () => l() + (w ? x : 0), Y = () => l() + (w ? y : 0); let ost = '';
    if (Z === 'Z') { wy.push({ type: 'Z' }); x = sx; y = sy; if (i < t.length && !/[a-zA-Z]/.test(t[i])) i++; continue; }
    if (Z === 'M') { const a = X(), b = Y(); wy.push({ type: 'M', x: a, y: b }); x = sx = a; y = sy = b; z = w ? 'l' : 'L'; } else if (Z === 'L' || Z === 'T') { const a = X(), b = Y(); wy.push({ type: 'L', x: a, y: b }); x = a; y = b; }
    else if (Z === 'H') { x = X(); wy.push({ type: 'L', x, y }); } else if (Z === 'V') { y = Y(); wy.push({ type: 'L', x, y }); }
    else if (Z === 'C' || Z === 'S') { let a, b; if (Z === 'C') { a = X(); b = Y(); } else { a = 2 * x - px; b = 2 * y - py; } const c = X(), e = Y(), g = X(), h = Y(); wy.push({ type: 'C', x1: a, y1: b, x2: c, y2: e, x: g, y: h }); px = c; py = e; x = g; y = h; ost = 'C'; }
    else if (Z === 'Q') { const a = X(), b = Y(), c = X(), e = Y(); wy.push({ type: 'Q', x1: a, y1: b, x: c, y: e }); x = c; y = e; } else if (Z === 'A') { i += 5; const a = X(), b = Y(); wy.push({ type: 'L', x: a, y: b }); x = a; y = b; } else i++;
    if (!ost) { px = x; py = y; }
  }
  return wy;
}
const PASY = 36;
/** Prostokąt farby rysunku i jego zarys w poziomych pasach (skąd dokąd sięga na każdej wysokości). */
function zarys(r) {
  let z = pamiecRysunkow.get(r); if (z) return z;
  const kom = polecenia(r.sylwetka ?? `${r.kreska ?? ''} ${r.wypelnienie ?? ''}`), o = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity }, lewy = new Array(PASY).fill(Infinity), prawy = new Array(PASY).fill(-Infinity);
  odcinki(kom, (a, b, c, d) => { o.x0 = Math.min(o.x0, a, c); o.x1 = Math.max(o.x1, a, c); o.y0 = Math.min(o.y0, b, d); o.y1 = Math.max(o.y1, b, d); });
  const hp = (o.y1 - o.y0) / PASY || 1;
  odcinki(kom, (a, b, c, d) => { const i0 = zakres(Math.floor((Math.min(b, d) - o.y0) / hp), 0, PASY - 1), i1 = zakres(Math.floor((Math.max(b, d) - o.y0) / hp), 0, PASY - 1); for (let i = i0; i <= i1; i++) { lewy[i] = Math.min(lewy[i], a, c); prawy[i] = Math.max(prawy[i], a, c); } });
  z = { ...o, w: o.x1 - o.x0, h: o.y1 - o.y0, lewy, prawy, zLewej: o.x0 < r.W * 0.012, zPrawej: o.x1 > r.W * 0.988 };
  pamiecRysunkow.set(r, z); return z;
}

// ───────────────────────── co wolno na gadżecie

const czyDookola = (g) => Boolean(g.naczynie) && g.pole.W > (g.widoczne || g.pole.W) * 1.3;
const czyDwieStrony = (g) => czyDookola(g) && Boolean(g.naczynie.ucho) && g.pole.W >= 150 && g.pole.H >= 45 && g.srodki?.length > 1;
/** Światło przy krawędzi pola w układach bez tła: na długopisie 1 mm, na torbie 300 × 300 mm 9 mm. */
export const oddech = ({ W, H }) => Math.max(1, Math.min(W, H) * 0.03);
const waskiePionowe = (g) => !czyDookola(g) && g.pole.H / g.pole.W > 2.4;

export function dostepne(g, { logo = null, haslo = true, wzornik = false } = {}) {
  const { W, H } = g.pole, a = Math.max(W, H), b = Math.min(W, H), t = g.technika, pelny = t.klasa === 'pelny' && (t.biel || !g.ciemny), prosty = g.naczynie?.walec !== false, duze = a >= 50 && b >= 40;
  const kilka = t.klasa === 'farby' && wzornik && t.maxKolory !== 1, kolo = Math.min(b, g.widoczne || b) - (czyDookola(g) ? 0 : 2 * oddech(g.pole));
  const wolno = {
    zdjecie: pelny && duze && prosty, przejscie: pelny && b >= 40, ramka: pelny && duze && prosty, komiks: duze,
    plakat: duze && prosty && (pelny || (t.klasa === 'farby' && (g.ciemny || kilka))), haslo, pieczec: haslo && b >= 30 && (!logo || kolo * 0.56 >= 3 * Math.max(1, logo.w / logo.h)),
    wzor: pelny && b >= 40 && !logo?.raster, kolory: pelny && b >= 40 && prosty, tlo: pelny && b >= 15,
    obok: haslo && a / b > 2.4, pod: haslo && a / b <= 2.4,
  };
  const lista = Object.keys(wolno).filter((u) => wolno[u]);
  return lista.length ? lista : [a / b > 2.4 ? 'obok' : 'pod']; // bez hasła na małym polu zostaje samo logo
}

/** Pola tekstowe, których układ używa na tym gadżecie (usługi i kontakt tylko w projekcie na dwie strony). */
/** Pismo odręczne pasuje do komiksu i do zdjęcia w ramce. Pod plakatowym hasłem dopisek składamy wąskim, prostym krojem i większy, bo tam najłatwiej ginie. */
export const krojDopisku = (uklad) => (['komiks', 'ramka'].includes(uklad) ? 'patrick' : 'barlow');
export const polaTekstow = (uklad, g) => { const { W, H } = g.pole, pasek = Math.max(W, H) / Math.min(W, H) > 3 && !czyDookola(g); return UKLADY[uklad].teksty.filter((p) => (p === 'uslugi' || p === 'kontakt' ? czyDwieStrony(g) : p !== 'dopisek' || !pasek)); };

// ───────────────────────── płótno: zbiera krzywe, ramki, napisy i farby

/** Tekst wklejony z Worda albo ze strony: bez znaków, których nie widać, ze zwykłym łącznikiem i zwykłą spacją. */
export const oczysc = (t) => String(t ?? '').normalize('NFC').replace(/[\u0000-\u0008\u000E-\u001F\u007F-\u009F\u00AD\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFE00-\uFE0F\uFEFF\uFFF9-\uFFFC]/g, '').replace(/[\u2010\u2011\u2212]/g, '-').replace(/[\u00A0\u2007\u202F]/g, ' ');
const czysty = (t) => oczysc(t).replace(/\s+/g, ' ').trim();
const skrot = (t) => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h.toString(36); };

function plotno(przepis, g, logo, zasoby, { wzornik, jedna = false }) {
  const { W, H } = g.pole, t = g.technika, klasa = t.klasa, pelny = klasa === 'pelny', kolory = przepis.kolory ?? {};
  const kilka = klasa === 'farby' && wzornik && t.maxKolory !== 1 && !jedna;
  const tusz = klasa === 'grawer' || klasa === 'folia' ? t.barwa ?? (g.ciemny ? '#D9DADB' : '#6F7276') : g.ciemny ? BIEL : CZERN;
  const kroje = zasoby.kroje ?? {}, kroj = (id) => kroje[id] ?? kroje.anton ?? Object.values(kroje)[0];
  const k = { przepis, g, W, H, zasoby, kolory, pelny, kilka, klasa, tusz, marka: kolorFirmy(logo, przepis), id: 'u' + skrot(JSON.stringify([przepis, g.id, logo?.nazwa ?? '', wzornik, jedna])),
    spod: '', zdjecia: [], svg: '', ramki: { logo: [], haslo: [], rysunek: [] }, napisy: new Map(), farby: new Set(), uwagi: new Set(), brak: new Set(), bledy: new Set(), niewidoczne: new Set(), podloze: null, dookola: czyDookola(g), dwie: czyDwieStrony(g) };
  k.teksty = { haslo: czysty(przepis.teksty?.haslo), dopisek: czysty(przepis.teksty?.dopisek), uslugi: (przepis.teksty?.uslugi ?? []).map(czysty).filter(Boolean).slice(0, 4), kontakt: czysty(przepis.teksty?.kontakt) };
  k.kroj = przepis.kroj && kroje[przepis.kroj] ? przepis.kroj : przepis.uklad === 'komiks' ? 'patrick' : 'anton';
  k.fHaslo = kroj(k.kroj); k.fReka = kroj('patrick'); k.fInfo = kroj('barlow'); k.fDop = kroj(krojDopisku(przepis.uklad)); k.wersaliki = WERSALIKI.has(k.kroj); k.styl = k.wersaliki ? 'blok' : 'reka';
  k.napisHasla = k.wersaliki ? k.teksty.haslo.toLocaleUpperCase('pl') : k.teksty.haslo;
  if (!logo) k.brak.add('logo');
  k.logo = logo ?? { w: 35, h: 10, czesci: {}, svg: (f) => { const c = typeof f === 'string' ? f : k.marka, l = wiersz(k.fInfo, 'TWOJE LOGO', 0.04), s = 29.4 / (l.x1 - l.x0); return `<rect x=".45" y=".45" width="34.1" height="9.1" rx="2" fill="none" stroke="${c}" stroke-width=".8"/><path fill="${c}" transform="translate(${n3(2.8 - l.x0 * s)} ${n3(5 + wersalik(k.fInfo) * 50 * s)}) scale(${n3(s * 1000) / 1000})" d="${l.d}"/>`; } };
  k.barwy = logo ? barwyLogo(logo) : [];
  k.farba = (h) => { k.farby.add(h.toUpperCase()); return h; };
  /** Najmniejsze pismo: 8 pt, a jasna farba na ciemnym 10 pt. */
  k.minPt = (kol, tlo) => (!pelny && klasa !== 'farby' ? 8 : jasnosc(kol) > jasnosc(tlo) && ciemna(tlo) ? 10 : 8);
  /** Kolory napisów na danym tle: tekst, akcent (kolor firmy) i wersja logo. */
  k.na = (tlo, { zostawLogo = true } = {}) => {
    if (!pelny && !kilka) return { tlo, tekst: tusz, akcent: tusz, logo: tusz };
    const widac = widacLogo(logo, tlo, tlo !== g.barwa);
    const najciemniejszy = [...k.barwy].sort((a, b) => kontrast(b, tlo) - kontrast(a, tlo))[0];
    const tekst = kolory.tekst ?? (kilka ? (najciemniejszy && widac && kontrast(najciemniejszy, tlo) >= 4 ? najciemniejszy : naTle(tlo)) : ciemna(tlo) || naTle(tlo) === BIEL ? BIEL : najciemniejszy && kontrast(najciemniejszy, tlo) >= 8 ? najciemniejszy : CZERN);
    // najżywszy kolor logo bywa za jasny na tło, a drugi już się nadaje: fiolet przy żółtym
    const akcent = kolory.tekst ?? [k.marka, ...[...k.barwy].filter((b) => nasycenie(b) > 0.16).sort((a, b) => nasycenie(b) - nasycenie(a))].find((c) => kontrast(c, tlo) >= 3 && (pelny || k.barwy.some((b) => blisko(b, c)))) ?? tekst;
    return { tlo, tekst, akcent, logo: (obrazek(logo) || (zostawLogo && widac)) ? null : logo ? naTle(tlo) : kontrast(k.marka, tlo) >= 3 && pelny ? k.marka : tekst, raster: obrazek(logo) };
  };
  /** Kontrast napisu z tym, na czym stoi. k.podloze(x, y) oddaje barwę podłoża, gdy zmienia się ona pod napisem (przejście, zdjęcie). */
  k.widac = (pole, kolor, tlo, { x, y, w, h }) => {
    const l = k.podloze ? [0.1, 0.3, 0.5, 0.7, 0.9].flatMap((i) => [0.2, 0.5, 0.8].map((j) => kontrast(kolor, k.podloze(x + w * i, y + h * j)))).sort((a, b) => a - b) : [kontrast(kolor, tlo)], c = l[l.length >> 1];
    if (c < 1.3) k.niewidoczne.add(pole); if (kolory.tekst && c < 1.8) k.uwagi.add('Napis w tym kolorze będzie słabo widoczny.');
  };
  k.zapisz = (pole, tekst, pt) => { const b = k.napisy.get(pole + tekst), swoj = pole === 'haslo' || pole === 'dopisek' ? Boolean(przepis.swoje?.[pole]) : true; k.napisy.set(pole + tekst, { pole, tekst, pt: Math.round(Math.min(pt, b?.pt ?? Infinity) * 10) / 10, swoj }); };
  k.ramka = (typ, x, y, w, h) => k.ramki[typ].push({ x: n3(x), y: n3(y), w: n3(w), h: n3(h) });
  k.wiersze = (b) => { if (b.inaczej) k.uwagi.add(`W ${przepis.wiersze} wierszach hasło tu nie wejdzie, więc ułożyliśmy je inaczej.`); };
  k.zle = (co) => { k.bledy.add(co); };
  return k;
}

/** Logo w jednym kolorze. Gdy jego części leżą na sobie, maska zostawia po nich dziury, przez które widać gadżet. */
function jednaBarwa(k, kol, tlo) {
  const L = k.logo, { druk, poprawki } = wJednejFarbie(L, tlo); if (!poprawki.length && Object.values(druk).every(Boolean)) return L.svg(kol);
  const id = `${k.id}m${k.maski = (k.maski ?? 0) + 1}`, pole = `width="${n3(L.w)}" height="${n3(L.h)}"`, BIALO = '#FFFFFF', CZARNO = '#000000';
  const wMiejscu = poprawki.map((m, i) => `<clipPath id="${id}p${i}"><path d="${m.d}"/></clipPath><g clip-path="url(#${id}p${i})">${L.svg((c) => (c === m.id ? (m.farba ? BIALO : CZARNO) : 'none'))}</g>`).join('');
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" ${pole}>${L.svg((c) => (druk[c] ? BIALO : CZARNO))}${wMiejscu}</mask><rect ${pole} fill="${kol}" mask="url(#${id})"/>`;
}
/** Logo w jednej skali w obu osiach. kol: null = kolory z pliku, hex = jeden kolor. */
function rysujLogo(k, x, y, w, kol, tlo, ramka = true) {
  const L = k.logo, s = w / L.w;
  if (kol != null) k.farba(kol); else for (const c of [...k.barwy, ...Object.entries(L.czesci ?? {}).filter(([id, c]) => podInnymi(L, id) && kontrast(BIEL, c) < 1.15 && kontrast(c, tlo) >= 1.15).map(([, c]) => c)]) k.farba(c); // biała tablica na ciemnym gadżecie to też farba
  if (kol != null && L.zlane) k.uwagi.add('W jednym kolorze części Twojego logo zlewają się ze sobą. Lepiej wyjdzie wersja jednokolorowa, poproś o nią osobę, która je robiła.');
  if (ramka) k.ramka('logo', x, y, w, L.h * s);
  return `<g transform="translate(${n3(x)} ${n3(y)}) scale(${Math.round(s * 1e6) / 1e6})">${kol == null ? L.svg() : jednaBarwa(k, kol, tlo)}</g>`;
}
/** Szerokość i wysokość logo: kwadratowe i długie znaki dostają podobną powierzchnię, krótszy bok ma co najmniej 3 mm. */
/** Najmniejszy bok logo w mm. Nazwa złożona naszym krojem to zwykły napis, więc wystarcza jej ok. 8 pt. */
const najmniej = (k) => (k.logo.zNazwy ? 2.2 : 3);
function miaraLogo(k, w, h, granica = { w: w * 1.15, h: h * 1.4 }, skala = zakres(k.przepis.logoSkala || 1, 0.6, 1.4)) {
  const r = k.logo.w / k.logo.h; let sz = Math.sqrt(w * h * 0.7 * r); sz *= Math.min(1, w / sz, h / (sz / r)); sz = Math.min(sz * skala, granica.w, granica.h * r);
  if (k.logo.raster && k.logo.px) { const ostre = (k.logo.px[0] ?? k.logo.px.w) / 300 * 25.4; if (sz > ostre) { sz = ostre; k.uwagi.add('Logo z obrazka stoi tak duże, jak pozwala jego rozdzielczość (300 dpi).'); } }
  const najm = najmniej(k), min = najm * Math.max(1, r); if (sz < min) sz = Math.min(min, granica.w, granica.h * r);
  if (Math.min(sz, sz / r) < najm - 0.01) k.zle('logo');
  return { w: sz, h: sz / r };
}

// ───────────────────────── elementy stosu: { w, h, rys(cx, y) }

function elLogo(k, w, h, kol, granica) {
  const m = miaraLogo(k, w, h, granica), plyta = kol.raster && k.pelny && kol.tlo !== BIEL ? Math.min(m.w, m.h) * 0.16 : 0;
  // logo z obrazka nie zmienia kolorów, więc na kolorze stoi na jasnej tabliczce
  return { w: m.w + 2 * plyta, h: m.h + 2 * plyta, rys: (cx, y) => { if (plyta) k.svg += `<rect x="${n3(cx - m.w / 2 - plyta)}" y="${n3(y)}" width="${n3(m.w + 2 * plyta)}" height="${n3(m.h + 2 * plyta)}" rx="${n3(plyta * 0.6)}" fill="${BIEL}"/>`; k.svg += rysujLogo(k, cx - m.w / 2, y + plyta, m.w, kol.logo, kol.tlo); } };
}
function elHaslo(k, w, h, kol, o = {}) {
  const tekst = o.tekst ?? k.napisHasla, f = o.f ?? k.fHaslo, styl = o.styl ?? k.styl, b = dopasuj(f, tekst, w, h, { styl, wiersze: o.wiersze !== undefined ? o.wiersze : k.przepis.wiersze, podzial: k.przepis.wierszeTekst, maksCap: o.maksCap, minPt: k.minPt(kol.tekst, kol.tlo), wyr: o.wyr, szeroko: o.szeroko });
  if (!b) return null;
  return { w: b.w, h: b.h, pt: b.pt, b, cap: b.p.capMin * b.m, rys: (cx, y) => { k.svg += `<g transform="translate(${n3(cx - b.w / 2)} ${n3(y)})">${krzyweBloku(b, akcenty(kol.tekst, o.bezAkcentu ? kol.tekst : kol.akcent))}</g>`; k.farba(kol.tekst); if (!o.bezAkcentu) b.p.l.forEach((_, i) => k.farba(akcenty(kol.tekst, kol.akcent)(i, b.p))); k.wiersze(b); k.ramka('haslo', cx - b.w / 2, y, b.w, b.h); k.zapisz(o.pole ?? 'haslo', o.zapis ?? k.teksty[o.pole ?? 'haslo'], b.pt); k.widac(o.pole ?? 'haslo', kol.tekst, kol.tlo, { x: cx - b.w / 2, y, w: b.w, h: b.h }); } };
}
/** Tekst w jednej wielkości: najmniej wierszy, które się mieszczą przy danej wysokości wersalika. */
function elTekst(k, f, tekst, pole, { w, cap, wiersze = 3, kol, tlo, sp = 0, wyrownaj = 's', co = 0 }) {
  const min = Math.max(co, k.minPt(kol, tlo) * PT * wersalik(f)), warianty = sp ? null : podzialy(f, tekst, 'rowne', null, wyrownaj), jeden = warianty?.find((p) => p.l.length === 1); let naj = null;
  if (jeden && w * jeden.capMax >= Math.max(min, cap * 0.8)) cap = Math.min(cap, w * jeden.capMax);
  for (let c = Math.max(cap, min); !naj && c >= min - 1e-6; c = c > min + 1e-6 ? Math.max(min, c * 0.94) : 0) {
    if (sp) { const l = wiersz(f, tekst, sp), s = c / (wersalik(f) * 100); if ((l.x1 - l.x0) * s <= w) naj = { jeden: l, s, w: (l.x1 - l.x0) * s, h: c }; continue; }
    const ok = warianty.filter((p) => p.l.length <= wiersze && c / p.capMax <= w + 1e-6); if (!ok.length) continue;
    const ile = Math.min(...ok.map((p) => p.l.length)), p = ok.filter((x) => x.l.length === ile).sort((x, y) => x.capMax * x.kara < y.capMax * y.kara ? 1 : -1)[0], m = c / p.capMax; naj = { p, m, w: m, h: p.h * m };
  }
  if (!naj) return null;
  const pt = (naj.jeden ? naj.s * 100 : naj.p.em * naj.m) / PT;
  return { w: naj.w, h: naj.h, pt, rys: (cx, y) => { const x = wyrownaj === 'l' ? cx : wyrownaj === 'p' ? cx - naj.w : cx - naj.w / 2; k.svg += naj.jeden ? `<path fill="${kol}" transform="translate(${n3(x - naj.jeden.x0 * naj.s)} ${n3(y + naj.h)}) scale(${n3(naj.s * 1000) / 1000})" d="${naj.jeden.d}"/>` : `<g transform="translate(${n3(x)} ${n3(y)})">${krzyweBloku(naj, () => kol)}</g>`; k.farba(kol); k.zapisz(pole, tekst, pt); k.widac(pole, kol, tlo, { x, y, w: naj.w, h: naj.h }); } };
}
const elDopisek = (k, o) => elTekst(k, k.fDop, k.teksty.dopisek, 'dopisek', { ...o, cap: o.cap * (k.fDop === k.fReka ? 1 : 1.22) });
function elLista(k, teksty, { w, cap, kol, tlo }) {
  const napis = (t) => t.toLocaleUpperCase('pl'), min = k.minPt(kol, tlo) * PT * wersalik(k.fInfo), szer = Math.max(...teksty.map((t) => { const l = wiersz(k.fInfo, napis(t), 0.035); return (l.x1 - l.x0) / (wersalik(k.fInfo) * 100); }));
  const c = Math.max(min, Math.min(cap, w / szer)); if (c * szer > w + 0.01) return null;
  const krok = c * 2.05, s = c / (wersalik(k.fInfo) * 100);
  return { w: szer * c, h: krok * (teksty.length - 1) + c, rys: (cx, y) => { teksty.forEach((t, i) => { const l = wiersz(k.fInfo, napis(t), 0.035); k.svg += `<path fill="${kol}" transform="translate(${n3(cx - (l.x0 + l.x1) / 2 * s)} ${n3(y + c + i * krok)}) scale(${n3(s * 1000) / 1000})" d="${l.d}"/>`; k.zapisz('usluga', t, c / wersalik(k.fInfo) / PT); }); k.farba(kol); k.widac('usluga', kol, tlo, { x: cx - szer * c / 2, y, w: szer * c, h: krok * (teksty.length - 1) + c }); } };
}
const elKreska = (k, w, g, kol) => ({ w, h: g, rys: (cx, y) => { k.svg += `<rect x="${n3(cx - w / 2)}" y="${n3(y)}" width="${n3(w)}" height="${n3(g)}" fill="${k.farba(kol)}"/>`; } });

const BLEDY = { haslo: 'Hasło się nie mieści. Skróć je albo wybierz inny układ.', dopisek: 'Dopisek się nie mieści. Skróć go albo wybierz inny układ.', usluga: 'Usługi się nie mieszczą. Skróć najdłuższą.', kontakt: 'Kontakt się nie mieści. Skróć go.', rysunek: 'Wybierz rysunek.', logo: 'Logo wychodzi na tym polu za małe. Usuń hasło albo wgraj logo w bardziej zwartym układzie.', nazwa: 'W tym kroju nazwa firmy wychodzi za mała. Zmień krój przy logo na węższy albo usuń hasło.' };
/** Elementy jeden pod drugim, wyśrodkowane w prostokącie p. Gdy razem są za wysokie, maleją wspólnie. Zwraca zajęty prostokąt. */
function stos(k, p, czesci, { rysuj = true, srodek = 0.5 } = {}) {
  let lista = czesci.filter(Boolean);
  for (;;) {
    let winny = null;
    for (let s = 1; s > 0.3; s *= 0.93) {
      const el = lista.map((c) => c.el(s)), zly = el.findIndex((e) => !e); if (zly >= 0) { winny = lista[zly].pole; continue; }
      const h = suma(el, (e, i) => e.h + (i ? lista[i].od * s : 0)); if (h > p.h + 0.01) { winny ??= lista.findLast((c) => c.pole !== 'logo')?.pole ?? 'haslo'; continue; }
      const w = Math.max(...el.map((e) => e.w)); let y = p.y + (p.h - h) * srodek; const y0 = y, cx = p.x + p.w / 2;
      const wykonaj = () => el.forEach((e, i) => { if (i) y += lista[i].od * s; e.rys(cx, y); y += e.h; });
      if (rysuj) wykonaj(); return { x: cx - w / 2, y: y0, w, h, wykonaj };
    }
    k.zle(winny ?? 'haslo'); lista = lista.filter((c) => c.pole !== winny); if (!lista.length || !winny) return { x: p.x, y: p.y, w: 0, h: 0, wykonaj() {} };
  }
}

// ───────────────────────── miejsca na polu

/** Prostokąt strony: na naczyniu szerokość widoczna z jednej strony i 5 mm od góry i dołu (10% na niskim polu). */
function strona(k, i = 0) {
  const { W, H, g } = k; if (!k.dookola) return { x: 0, y: 0, w: Math.min(W, g.typ === 'dlugopis' ? g.widoczne || W : W), h: H };
  const w = Math.min(g.widoczne, W - 20), my = H < 50 ? H * 0.1 : 5, cx = zakres(k.dwie ? g.srodki[i] : k.przod ?? W / 2, 10 + w / 2, W - 10 - w / 2);
  return { x: cx - w / 2, y: my, w, h: H - 2 * my };
}
const zmniejsz = (p, dx, dy = dx) => ({ x: p.x + dx, y: p.y + dy, w: p.w - 2 * dx, h: p.h - 2 * dy });
/** Miejsce na teksty i logo: na naczyniu węższe, bo ścianka ucieka w bok; gdzie indziej ze światłem przy krawędzi, a na niskim pasku tylko z boków, bo wysokość jest tam potrzebna literom. */
const wnetrze = (k, p, tlo = false) => (k.dookola ? zmniejsz(p, p.w * 0.07, 0) : tlo ? zmniejsz(p, Math.max(1, Math.min(p.w, p.h) * 0.08)) : zmniejsz(p, oddech(k), p.h < 30 ? 0 : oddech(k)));
const strony = (k) => (k.dwie ? (k.przepis.zamien ? [strona(k, 1), strona(k, 0)] : [strona(k, 0), strona(k, 1)]) : [strona(k)]);

/** Druga strona kubka: logo, pod nim dopisek (w komiksie hasło), usługi i kontakt. */
function stronaLogo(k, p0, kol, { zHaslem = false, wieksze = false } = {}) {
  const p = wnetrze(k, p0), { dopisek, uslugi, kontakt } = k.teksty, haslo = zHaslem && k.teksty.haslo, sama = !dopisek && !uslugi.length && !kontakt && !haslo, h = p.h, geste = uslugi.length || kontakt, u = Math.min(h, p.w * 1.35);
  stos(k, p, [
    { pole: 'logo', el: (s) => elLogo(k, p.w * (sama ? 1 : 0.94), u * (sama ? 0.36 : geste ? 0.23 : 0.28) * Math.sqrt(s), kol, { w: p.w, h: h * 0.5 }) },
    haslo && { pole: 'haslo', od: u * 0.12, el: (s) => elHaslo(k, p.w * (k.wersaliki ? 0.9 : 0.98), h * (geste ? 0.3 : 0.42) * s, kol, { maksCap: u * (k.wersaliki ? (wieksze ? 0.2 : 0.13) : wieksze ? 0.09 : 0.078) * s }) },
    dopisek && { pole: 'dopisek', od: u * (haslo ? 0.07 : 0.11), el: (s) => elDopisek(k, { w: p.w, cap: u * (haslo ? 0.05 : 0.06) * s, kol: kol.tekst, tlo: kol.tlo }) },
    uslugi.length > 0 && { pole: 'usluga', od: u * 0.11, el: (s) => elLista(k, uslugi, { w: p.w, cap: u * 0.038 * s, kol: kol.tekst, tlo: kol.tlo }) },
    kontakt && (uslugi.length > 0 || dopisek || haslo) && { pole: 'kontakt', od: u * 0.075, el: () => elKreska(k, u * 0.16, Math.max(0.35, u * 0.005), kol.akcent) },
    kontakt && { pole: 'kontakt', od: u * 0.07, el: (s) => elTekst(k, k.fInfo, kontakt, 'kontakt', { w: p.w, cap: u * 0.048 * s, wiersze: 1, kol: kol.akcent, tlo: kol.tlo, sp: 0.02 }) },
  ]);
}
/** Logo z hasłem i dopiskiem: na tle, na zdjęciu, na tabliczce. */
const wizytowka = (k, p, kol, { logoH = 0.27, hasloH = 0.44, dopisek = k.teksty.dopisek, haslo = k.teksty.haslo, najpierwHaslo = false, maksCap = 0.24, u = Math.min(p.h, p.w * 1.25) } = {}) => {
  const L = { pole: 'logo', od: u * 0.115, el: (s) => elLogo(k, p.w * (haslo ? 0.86 : 0.96), u * (haslo ? logoH : logoH * 1.35) * Math.sqrt(s), kol, { w: p.w, h: p.h * 0.6 }) };
  const T = haslo && { pole: 'haslo', od: u * 0.115, el: (s) => elHaslo(k, p.w * (k.wersaliki ? 0.92 : 1), p.h * hasloH * s, kol, { maksCap: u * (k.wersaliki ? maksCap : 0.12) * s }) };
  const D = dopisek && { pole: 'dopisek', od: u * 0.07, el: (s) => elDopisek(k, { w: p.w, cap: u * 0.056 * s, wiersze: 2, kol: kol.tekst, tlo: kol.tlo }) };
  return najpierwHaslo ? [T, D, L] : [L, T, D];
};

/** Dopisek na tyle krótki, że staje na drugiej stronie kubka (na butelce niżej) jako drugie wielkie hasło: PONIEDZIAŁEK / PIĄTEK. */
const jakDrugieHaslo = (k) => { const { haslo, dopisek } = k.teksty; return haslo && dopisek && dopisek.length <= 24 && dopisek.split(' ').length <= 4; };
/** Hasło w prostokącie a, wielki dopisek z logo w b. */
function dwaTeksty(k, a, b, ka, kb, pion = false) {
  const u = Math.min(a.h + (pion ? b.h : 0), a.w * 1.35), duzy = k.wersaliki ? k.teksty.dopisek.toLocaleUpperCase('pl') : k.teksty.dopisek;
  stos(k, a, [{ pole: 'haslo', el: (s) => elHaslo(k, a.w, a.h * 0.8 * s, ka, { maksCap: u * 0.26 * s }) }]);
  stos(k, b, [{ pole: 'dopisek', el: (s) => elHaslo(k, b.w, b.h * 0.6 * s, kb, { tekst: duzy, pole: 'dopisek', maksCap: u * 0.32 * s }) }, { pole: 'logo', od: u * 0.1, el: (s) => elLogo(k, b.w * 0.8, u * 0.18 * Math.sqrt(s), kb, { w: b.w, h: u * 0.3 }) }]);
}

// na pasku liczy się czytelność: największe pismo, potem wypełnienie wysokości
const naPasku = (b, w, h) => b.p.capMin * b.m * Math.sqrt(b.p.kara) * b.p.rowno * (b.h / h) ** 0.3 * (b.w / w) ** 0.15;
const szerLogo = (k, w) => Math.max(0.5, Math.min(0.62, 1.007 * najmniej(k) * k.logo.w / k.logo.h / w));
/** Na niskim pasku pole sięga krawędzi, więc logo dostaje po pół milimetra zapasu z góry i z dołu: maszyna ma swoją dokładność. */
const wysLogo = (k, h) => (k.H < 30 ? h - 1 : h);
/** Pasek: logo, cienka kreska, hasło. */
function pasek(k, p, kol) {
  const h = Math.min(p.h, p.w * 0.42), haslo = k.napisHasla, hL = wysLogo(k, h), m = miaraLogo(k, p.w * (haslo ? 0.4 : 1), hL, { w: p.w * (haslo ? szerLogo(k, p.w) : 1), h: hL }), odst = Math.max(1.6, h * 0.24), gr = Math.max(0.3, h * 0.028), cy = p.y + p.h / 2, minPt = k.minPt(kol.tekst, kol.tlo); let L = m, b = null;
  // logo ustępuje hasłu najwyżej o jedną trzecią
  for (const s of [1, 0.9, 0.8, 0.7]) {
    L = { w: m.w * s, h: m.h * s }; if (Math.min(L.w, L.h) < najmniej(k) && s < 1) break; const w = p.w - L.w - 2 * odst - gr; if (!haslo || w <= 4) break;
    b = ['blok', 'rowne'].map((styl) => dopasuj(k.fHaslo, haslo, w, k.dookola ? h : h * 0.94, { styl, wiersze: k.przepis.wiersze, podzial: k.przepis.wierszeTekst, minPt, maksCap: h * 0.72, wyr: 'l' })).filter(Boolean).sort((x, y) => naPasku(y, w, h) - naPasku(x, w, h))[0]; if (b) break;
  }
  if (haslo && !b) { k.zle('haslo'); L = m; }
  let x = p.x + (p.w - L.w - (b ? 2 * odst + gr + b.w : 0)) / 2; k.svg += rysujLogo(k, x, cy - L.h / 2, L.w, kol.logo, kol.tlo); x += L.w + odst; if (!b) return;
  const hk = Math.max(L.h, b.h) * 0.92; k.svg += `<rect x="${n3(x)}" y="${n3(cy - hk / 2)}" width="${n3(gr)}" height="${n3(hk)}" fill="${k.farba(kol.akcent)}"/>`; blokWSrodku(k, b, x + gr + odst, p, kol);
}
/** Blok hasła wyśrodkowany w pionie po literach, a nie po ogonkach i kreskach nad nimi. */
function blokWSrodku(k, b, x, p, kol) {
  const y = zakres(p.y + p.h / 2 - (b.p.szczyt + b.p.kreskaDolu) / 2 * b.m, p.y, p.y + p.h - b.h);
  k.svg += `<g transform="translate(${n3(x)} ${n3(y)})">${krzyweBloku(b, () => k.farba(kol.tekst))}</g>`; k.wiersze(b); k.ramka('haslo', x, y, b.w, b.h); k.zapisz('haslo', k.teksty.haslo, b.pt); k.widac('haslo', kol.tekst, kol.tlo, { x, y, w: b.w, h: b.h });
}
/** Duże płaskie pole: motyw, a pod nim w jednym wierszu logo z lewej i dopisek z prawej, równo z brzegami motywu. Litery dopisku są zawsze mniejsze od liter hasła.
    Dopisek mniejszy niż ok. 30 pt wygląda na torbie jak zabrudzenie, więc przy szerokim logo najpierw ustępuje mu logo, a potem dopisek schodzi w osobny wiersz. */
function plakatowaStopka(k, p, kol, motyw) {
  const { dopisek } = k.teksty, u = Math.min(p.w, p.h), odst = u * 0.06, przed = k.bledy;
  const stopka = (szer, maks) => {
    const cap = Math.min(u * 0.05, maks * 0.72), tekst = { cap, wiersze: 2, kol: kol.tekst, tlo: kol.tlo, co: Math.min(u * 0.028, cap) }, L0 = miaraLogo(k, szer * (dopisek ? 0.4 : 0.5), u * 0.13, { w: szer * 0.5, h: u * 0.24 }); let L = L0, D = null;
    if (dopisek) for (const s of k.przepis.logoSkala > 1 ? [1] : [1, 0.85, 0.72]) { L = { w: L0.w * s, h: L0.h * s }; if (s < 1 && Math.min(L.w, L.h) < najmniej(k)) break; D = elDopisek(k, { ...tekst, w: szer - L.w - 1.5 * odst, wyrownaj: 'p' }); if (D) break; }
    if (!dopisek || D) return { L, D, w: L.w + (D ? D.w + odst : 0), h: Math.max(L.h, D?.h ?? 0) };
    D = elDopisek(k, { ...tekst, w: szer }) ?? elDopisek(k, { ...tekst, w: p.w }) ?? elDopisek(k, { ...tekst, w: p.w, wiersze: 3, co: 0 }); if (!D) k.zle('dopisek');
    return { L: L0, D, pod: true, w: Math.max(L0.w, D?.w ?? 0), h: L0.h + (D ? D.h + odst : 0) };
  };
  // szerokość wiersza zależy od motywu, a miejsce na motyw od wysokości wiersza, więc zgrywamy je w kilku krokach
  let szer = p.w, maks = Infinity, s, e;
  for (let i = 0; i < 4; i++) { k.bledy = new Set(przed); s = stopka(szer, maks); e = motyw(p.w, p.h - s.h - odst); if (!e) { k.zle('haslo'); break; } const n = Math.max(e.w, p.w * 0.5), m = e.cap ?? Infinity; if (Math.abs(n - szer) < 2 && Math.abs(m - maks) < 0.5) break; szer = n; maks = m; }
  const { L, D, pod } = s, w = Math.max(e?.w ?? 0, s.w), h = (e ? e.h + odst : 0) + s.h, cx = p.x + p.w / 2, y = p.y + (p.h - h) / 2, yS = y + h - s.h / 2;
  e?.rys(cx, y); if (pod) { D?.rys(cx, y + h - s.h); k.svg += rysujLogo(k, cx - L.w / 2, y + h - L.h, L.w, kol.logo, kol.tlo); return; }
  k.svg += rysujLogo(k, D ? cx - w / 2 : cx - L.w / 2, yS - L.h / 2, L.w, kol.logo, kol.tlo); D?.rys(cx + w / 2, yS - D.h / 2);
}

// ───────────────────────── układy

// mocne hasło i pieczęć bez hasła: zostaje porządna wizytówka z logo
function bezHasla(k) {
  const S = strony(k); if (S[0].w / S[0].h > 3) { RYSUJ.obok(k); return; }
  const kol = k.na(k.g.barwa); for (const p of S) stronaLogo(k, p, kol);
}

const RYSUJ = {
  obok(k) { for (const p of strony(k)) pasek(k, wnetrze(k, p), k.na(k.g.barwa)); },

  pod(k) {
    for (const p0 of strony(k)) { const p = wnetrze(k, p0), kol = k.na(k.g.barwa), u = Math.min(p.h, p.w * 1.2), haslo = k.napisHasla, L = miaraLogo(k, p.w * 0.94, u * (haslo ? 0.4 : 0.6), { w: p.w, h: p.h * 0.6 }), wH = zakres(L.w, p.w * 0.72, p.w);
      stos(k, p, [{ pole: 'logo', el: (s) => elLogo(k, p.w * 0.94, u * (haslo ? 0.4 : 0.6) * Math.sqrt(s), kol, { w: p.w, h: p.h * 0.6 }) }, haslo && { pole: 'haslo', od: u * 0.11, el: (s) => [wH, p.w].reduce((e, w) => e ?? elHaslo(k, w, p.h * 0.42 * s, kol, { maksCap: Math.max(u * 0.115, L.h * 0.38) * s, bezAkcentu: true, szeroko: 2 }), null) }]); }
  },

  haslo(k) {
    if (!k.napisHasla) { bezHasla(k); return; }
    const kol = k.na(k.g.barwa), [A, B] = strony(k), p = wnetrze(k, A), { dopisek } = k.teksty;
    const zListwami = (w, h) => { const e = elHaslo(k, w, h, kol); if (!e || e.h > w * 0.2) return e; const gr = Math.max(0.5, w * 0.022), od = Math.max(e.h * 0.55, w * 0.045), l = elKreska(k, e.w, gr, kol.akcent); return { ...e, h: e.h + 2 * (gr + od), rys: (cx, y) => { l.rys(cx, y); e.rys(cx, y + gr + od); l.rys(cx, y + gr + 2 * od + e.h); } }; };
    if (B) { stos(k, p, [{ pole: 'haslo', el: (s) => zListwami(p.w, p.h * 0.94 * s) }]); stronaLogo(k, B, kol); return; }
    if (p.w / p.h > 3) { // wąski pasek: hasło pierwsze i większe, logo kończy wiersz
      const L0 = miaraLogo(k, p.w * 0.28, p.h * 0.86, { w: p.w * szerLogo(k, p.w), h: wysLogo(k, p.h) }), odst = Math.max(2, p.h * 0.42), minPt = k.minPt(kol.tekst, kol.tlo); let L = L0, b = null;
      for (const s of [1, 0.85, 0.7]) { L = { w: L0.w * s, h: L0.h * s }; if (Math.min(L.w, L.h) < najmniej(k) && s < 1) break; const w = p.w - L.w - odst; b = ['blok', 'rowne'].map((styl) => dopasuj(k.fHaslo, k.napisHasla, w, p.h, { styl, wiersze: k.przepis.wiersze, podzial: k.przepis.wierszeTekst, minPt, wyr: 'l' })).filter(Boolean).sort((x, y) => naPasku(y, w, p.h) - naPasku(x, w, p.h))[0]; if (b) break; }
      if (!b) { k.zle('haslo'); k.svg += rysujLogo(k, p.x + (p.w - L0.w) / 2, p.y + (p.h - L0.h) / 2, L0.w, kol.logo, kol.tlo); return; }
      const x = p.x + (p.w - b.w - odst - L.w) / 2, cy = p.y + p.h / 2, y = zakres(cy - (b.p.szczyt + b.p.kreskaDolu) / 2 * b.m, p.y, p.y + p.h - b.h);
      k.svg += `<g transform="translate(${n3(x)} ${n3(y)})">${krzyweBloku(b, () => k.farba(kol.tekst))}</g>` + rysujLogo(k, x + b.w + odst, cy - L.h / 2, L.w, kol.logo, kol.tlo); k.ramka('haslo', x, y, b.w, b.h); k.zapisz('haslo', k.teksty.haslo, b.pt); k.widac('haslo', kol.tekst, kol.tlo, { x, y, w: b.w, h: b.h }); return;
    }
    if (!k.dookola && p.w >= 110) { plakatowaStopka(k, p, kol, zListwami); return; }
    const u = Math.min(p.h, p.w * 1.7);
    stos(k, p, [
      { pole: 'haslo', el: (s) => zListwami(p.w, p.h * 0.62 * s) },
      dopisek && { pole: 'dopisek', od: u * 0.055, el: (s) => elDopisek(k, { w: p.w, cap: u * 0.045 * s, kol: kol.tekst, tlo: kol.tlo }) },
      { pole: 'logo', od: u * 0.085, el: (s) => elLogo(k, p.w * 0.74, u * 0.15 * Math.sqrt(s), kol, { w: p.w, h: u * 0.24 }) },
    ]);
  },

  pieczec(k) {
    if (!k.napisHasla) { bezHasla(k); return; }
    const kol = k.na(k.g.barwa), [A, B] = strony(k), p = k.dookola ? zmniejsz(A, A.w * 0.015, 0) : wnetrze(k, A), { dopisek } = k.teksty;
    if (B) { pieczec(k, p.x + p.w / 2, p.y + p.h / 2, Math.min(p.w, p.h) / 2, kol); stronaLogo(k, B, kol); return; }
    const miejsce = p.h - p.w, u = Math.min(p.w, p.h);
    if (!dopisek) { pieczec(k, p.x + p.w / 2, p.y + p.h / 2, u / 2, kol); return; }
    const d = elDopisek(k, { w: p.w * 0.94, cap: u * 0.055, wiersze: miejsce > u * 0.3 ? 3 : 1, kol: kol.tekst, tlo: kol.tlo }) ?? elDopisek(k, { w: p.w * 0.94, cap: u * 0.055, wiersze: 3, kol: kol.tekst, tlo: kol.tlo });
    if (!d) { k.zle('dopisek'); pieczec(k, p.x + p.w / 2, p.y + p.h / 2, u / 2, kol); return; }
    const odst = u * 0.06, D = Math.min(u, p.h - d.h - odst), y = p.y + (p.h - D - odst - d.h) / 2; pieczec(k, p.x + p.w / 2, y + D / 2, D / 2, kol); d.rys(p.x + p.w / 2, y + D + odst);
  },

  komiks(k) {
    const kol = k.na(k.g.barwa), [A, B] = strony(k), r = k.zasoby.rysunki?.[k.przepis.rysunek], { dopisek } = k.teksty; if (!r) k.zle('rysunek');
    if (B) { if (r) komiks(k, r, zmniejsz(A, A.w * 0.02, 0), kol); stronaLogo(k, B, kol, { zHaslem: true }); return; }
    const p = wnetrze(k, A), u = Math.min(p.h, p.w * 1.7), z = r ? zarys(r) : { w: 1, h: 1 }, haslo = k.teksty.haslo; let v = u;
    const podpis = (q, v) => [
      haslo && { pole: 'haslo', el: (s) => elHaslo(k, q.w, q.h * 0.6 * s, kol, { maksCap: v * (k.wersaliki ? 0.16 : 0.075) * s }) },
      dopisek && { pole: 'dopisek', od: v * 0.045, el: (s) => elDopisek(k, { w: q.w, cap: v * 0.042 * s, kol: kol.tekst, tlo: kol.tlo }) },
      { pole: 'logo', od: v * 0.07, el: (s) => elLogo(k, q.w * 0.7, v * 0.13 * Math.sqrt(s), kol, { w: q.w, h: v * 0.22 }) }];
    if (p.w / p.h > 1.5) { const wR = Math.min(p.w * 0.5, p.h * z.w / z.h); if (r) komiks(k, r, { ...p, w: wR }, kol); const q = { ...p, x: p.x + wR + p.w * 0.05, w: p.w * 0.95 - wR }; stos(k, q, podpis(q, p.h * 1.3)); return; }
    // podpis dostaje tyle, ile potrzebuje, reszta należy do rysunku
    if (!k.dookola && p.w >= 110) v = u * 0.68;
    const q = { ...p, h: p.h * 0.46 }, t = stos(k, q, podpis(q, v), { rysuj: false }), odst = u * 0.05, hR = Math.min(p.h - t.h - odst, (p.w * (k.dookola ? 1.12 : 1)) * z.h / z.w), y = p.y + (p.h - hR - odst - t.h) / 2;
    if (r) komiks(k, r, { x: p.x - (k.dookola ? p.w * 0.06 : 0), w: p.w * (k.dookola ? 1.12 : 1), y, h: hR }, kol); stos(k, { ...p, y: y + hR + odst, h: t.h + 0.02 }, podpis(q, v));
  },

  plakat(k) {
    const kol = k.na(k.g.barwa), [A, B] = strony(k), r = k.zasoby.rysunki?.[k.przepis.rysunek]; if (!r) k.zle('rysunek');
    const p = k.dookola ? A : wnetrze(k, A), postaw = (p) => { const e = plakat(k, r, p, kol); e.rys(p.x + p.w / 2, p.y + (p.h - e.h) / 2); };
    if (B) { if (r) postaw(A); stronaLogo(k, B, kol); return; }
    if (!k.dookola && p.w >= 110) { plakatowaStopka(k, p, kol, (w, h) => (r ? plakat(k, r, { ...p, w, h }, kol) : { w, h, rys() {} })); return; }
    const u = Math.min(p.h, p.w * 1.7), { dopisek } = k.teksty, q = { ...wnetrze(k, A), h: p.h * 0.3 };
    const dol = [{ pole: 'logo', el: (s) => elLogo(k, q.w * 0.74, u * 0.14 * Math.sqrt(s), kol, { w: q.w, h: u * 0.22 }) }, dopisek && { pole: 'dopisek', od: u * 0.05, el: (s) => elDopisek(k, { w: q.w, cap: u * 0.042 * s, wiersze: 2, kol: kol.tekst, tlo: kol.tlo }) }];
    const t = stos(k, q, dol, { rysuj: false }), odst = u * 0.07; if (r) postaw({ ...p, h: p.h - t.h - odst }); stos(k, { ...q, y: p.y + p.h - t.h, h: t.h + 0.02 }, dol);
  },

  zdjecie(k) {
    const z = zdjecie(k), { W, H } = k, butelka = k.dookola && !k.dwie; k.pelneTlo = true;
    // butelka nie ma ucha, więc jej przód wyznaczamy sami: jest tam, gdzie motyw zdjęcia, a szew ucieka do tyłu
    if (butelka && z.dane?.motyw != null && z.dane.px) k.przod = zakres(miejsceMotywu(z.dane, W, H) * W, 10 + k.g.widoczne / 2, W - 10 - k.g.widoczne / 2);
    const [A, B] = strony(k);
    k.zdjecia.push({ id: z.id, src: z.src, x: 0, y: 0, w: W, h: H, r: 0, kadr: z.kadr }); if (!z.jest) k.spod += `<rect width="${W}" height="${H}" fill="#8C8F94"/>`;
    const brzeg = k.przepis.zdjecie?.brzeg ?? z.dane?.brzeg ?? (z.ciemne ? '#1B1F25' : '#F3F1EC');
    // butelka nie ma ucha, więc oba końce zdjęcia schodzą się w jednym spokojnym kolorze
    if (k.dookola && !k.g.naczynie.ucho) { const st = (f) => [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => `<stop offset="${t}" stop-color="${brzeg}" stop-opacity="${n3(1 - f(t) * f(t) * (3 - 2 * f(t)))}"/>`).join('');
      k.svg += `<defs><linearGradient id="${k.id}l">${st((t) => t)}</linearGradient><linearGradient id="${k.id}p">${st((t) => 1 - t)}</linearGradient></defs><rect width="10" height="${H}" fill="url(#${k.id}l)"/><rect x="${n3(W - 10)}" width="10" height="${H}" fill="url(#${k.id}p)"/>`; }
    if (butelka && napisyNaZdjeciu(k, z, A)) return;
    const p0 = B ?? A, tabliczka = z.klienta || z.dane?.haslo === null || (k.dwie && k.przepis.zamien) || (k.dookola && !k.dwie), p = wnetrze(k, p0, true);
    if (!tabliczka) { const pod = z.dane?.podNapisem ?? z.dane?.brzeg; if (pod) k.podloze = () => pod; // samo „ciemne” nie mówi, czy pod napisem jest czerń kawy, czy szare niebo
      const kol = k.na(z.ciemne ? '#14161A' : '#F3F1EC'), y = z.dane?.haslo?.y ?? 0.5, h = k.dwie ? p.h : p.h * 0.62, q = { ...p, y: zakres(p.y + p.h * y - h / 2, p.y, p.y + p.h - h), h };
      stos(k, q, wizytowka(k, q, { ...kol, akcent: z.ciemne ? (kontrast(k.marka, '#14161A') >= 6.5 ? k.marka : kol.tekst) : kol.akcent }, { u: Math.min(p.h, p.w * 1.25) })); return; }
    const barwa = k.kolory.tlo ?? k.marka, kol = k.na(barwa), waskie = p.h > p.w * 1.35, pad = Math.min(p.w, p.h) * 0.085, q = zmniejsz(waskie ? { ...p, y: p.y + p.h * 0.5, h: p.h * 0.5 } : k.dwie ? p : { ...p, y: p.y + p.h * 0.42, h: p.h * 0.58 }, pad);
    const cz = wizytowka(k, q, { ...kol, akcent: kol.tekst }, { u: Math.min(q.h, q.w) * 0.95, logoH: 0.26 }), t = stos(k, q, cz, { rysuj: false, srodek: k.dwie ? 0.5 : 1 });
    const w = Math.max(t.w, q.w * 0.86) + 2 * pad, h = t.h + 2 * pad; k.svg += `<rect x="${n3(q.x + q.w / 2 - w / 2)}" y="${n3(t.y - pad)}" width="${n3(w)}" height="${n3(h)}" rx="${n3(pad * 0.3)}" fill="${barwa}"/>`; t.wykonaj();
  },

  ramka(k) {
    const z = zdjecie(k), kol = k.na(k.g.barwa), [A, B] = strony(k), { W, H } = k;
    const obraz = (x, y, w, h) => { if (!z.jest) k.spod += `<rect x="${n3(x)}" y="${n3(y)}" width="${n3(w)}" height="${n3(h)}" fill="#8C8F94"/>`; k.zdjecia.push({ id: z.id, src: z.src, x: n3(x), y: n3(y), w: n3(w), h: n3(h), r: 0, kadr: z.kadr }); k.ramka('rysunek', x, y, w, h);
      if (z.klienta || k.przepis.zdjecie?.zostaw) return; k.brak.add('zdjecie');
      const l = wiersz(k.fReka, 'Tu wejdzie Twoje'), c = Math.min(w, h) * 0.075, s = c / (wersalik(k.fReka) * 100), tw = (l.x1 - l.x0) * s, bw = tw + c * 2.4, bh = c * 2.5, bx = x + (w - bw) / 2, by = y + h - bh - c * 1.2;
      k.svg += `<rect x="${n3(bx)}" y="${n3(by)}" width="${n3(bw)}" height="${n3(bh)}" rx="${n3(c * 0.35)}" fill="${BIEL}"/><path fill="${CZERN}" transform="translate(${n3(bx + c * 1.2 - l.x0 * s)} ${n3(by + bh / 2 + c * 0.42)}) scale(${n3(s * 1000) / 1000})" d="${l.d}"/>`; };
    if (B) { obraz(A.x, A.y, A.w, A.h); stronaRamki(k, B, kol); return; }
    const q = wnetrze(k, A), p = k.dookola ? A : q;
    if (p.w / p.h > 1.35) { const w = Math.min(p.w * 0.52, p.h * 1.3); obraz(p.x, p.y, w, p.h); const r = { ...p, x: p.x + w + p.w * 0.05, w: p.w * 0.95 - w }; stos(k, r, wizytowka(k, r, kol)); return; }
    const cz = wizytowka(k, { ...q, h: p.h * 0.48 }, kol, { u: Math.min(p.h * 0.62, p.w * 0.9), logoH: 0.2, hasloH: 0.6, najpierwHaslo: true }), t = stos(k, { ...q, h: p.h * 0.48 }, cz, { rysuj: false }), odst = Math.min(p.w, p.h) * 0.075, h = Math.min(p.h - t.h - odst, p.w * 1.1), y = p.y + (p.h - h - odst - t.h) / 2;
    obraz(p.x, y, p.w, h); stos(k, { ...q, y: y + h + odst, h: t.h + 0.02 }, cz);
  },

  przejscie(k) {
    const { W, H } = k, S = strony(k), P = k.przepis.przejscie, gotowe = P?.id ? k.zasoby.przejscia?.[P.id] : null, pion = k.dookola && !k.dwie, id = k.id + 'g'; k.pelneTlo = true;
    const od = P?.od ?? k.marka, drugi = k.barwy.filter((b) => nasycenie(b) > 0.16 && !blisko(b, k.marka))[0], kolory = gotowe?.kolory ?? przejscieFirmy(od, P?.do ?? drugi);
    const barwa = (t) => { const i = Math.max(1, kolory.findIndex(([s]) => s >= t)), [a, A] = kolory[i - 1], [b, B] = kolory[i] ?? kolory.at(-1); return mieszaj(A, B, zakres((t - a) / (b - a || 1), 0, 1)); };
    const srodki = S.map((p) => p.x + p.w / 2), slonce = gotowe?.slonce ? (pion ? [W / 2, H * 0.72, W * 0.27] : [Math.max(...srodki), H * 0.48, Math.min(H * 0.55, 52)]) : null, naj = kolory.at(-1)[1], jasne = mieszaj(naj, BIEL, 0.6);
    k.spod += `<defs><linearGradient id="${id}" ${pion ? 'x1="0" y1="0" x2="0" y2="1"' : 'x1="0" y1="0" x2="1" y2="0"'}>${kolory.map(([s, c]) => `<stop offset="${s}" stop-color="${c}"/>`).join('')}</linearGradient>${slonce ? `<radialGradient id="${id}s"><stop offset="0" stop-color="${jasne}"/><stop offset=".45" stop-color="${naj}" stop-opacity=".75"/><stop offset="1" stop-color="${naj}" stop-opacity="0"/></radialGradient>` : ''}</defs><rect width="${W}" height="${H}" fill="url(#${id})"/>${slonce ? `<circle cx="${n3(slonce[0])}" cy="${n3(slonce[1])}" r="${n3(slonce[2])}" fill="url(#${id}s)"/>` : ''}`;
    const podloze = (x, y) => { const t = barwa(pion ? y / H : x / W), d = slonce ? Math.hypot(x - slonce[0], y - slonce[1]) / slonce[2] : 1; return d >= 1 ? t : d < 0.45 ? mieszaj(t, mieszaj(jasne, naj, d / 0.45), 1 - 0.25 * d / 0.45) : mieszaj(t, naj, 0.75 * (1 - d) / 0.55); };
    k.podloze = podloze;
    /** Klient wybiera kolor tekstów. Logo bierze go tylko tam, gdzie zostaje czytelne, a poza tym staje się białe albo czarne. */
    const logoWidac = (q, kol) => { if (!k.kolory.tekst || kol.raster) return kol; const naj = (c) => Math.min(...[0.05, 0.25, 0.5, 0.75, 0.95].flatMap((a) => [0.2, 0.5, 0.8].map((b) => kontrast(c, podloze(q.x + q.w * b, q.y + q.h * a))))); return naj(kol.logo) >= 2.2 ? kol : { ...kol, logo: naj(BIEL) >= naj(CZERN) ? BIEL : CZERN }; };
    const jeden = (tlo, napis) => { const t = k.kolory.tekst ?? napis; return { tlo, tekst: t, akcent: t, logo: obrazek(k.logo) ? null : t, raster: obrazek(k.logo) }; };
    // o kolorze napisu decyduje gorszy brzeg bloku, bo środek bywa ciemniejszy od niego
    const kolStrony = (p) => { const t = (p.x + p.w / 2) / W, gorszy = (c) => Math.min(kontrast(c, barwa(p.x / W)), kontrast(c, barwa((p.x + p.w) / W))), biel = gorszy(BIEL); return jeden(barwa(t), (t < 0.5 ? gotowe?.tekstA : gotowe?.tekstB) ?? (biel >= 3 || biel >= gorszy(CZERN) ? BIEL : CZERN)); };
    if (pion && jakDrugieHaslo(k) && !k.kolory.tekst) { // hasło na początku przejścia, dopisek z logo na końcu, każde w kolorze, który się tam odcina
      const p = wnetrze(k, S[0], true), gora = { ...p, h: p.h * 0.36 }, dol = { ...p, y: p.y + p.h * 0.5, h: p.h * 0.5 };
      const napis = (q, swoj) => [swoj, BIEL, CZERN].find((c) => c && [0, 0.25, 0.5, 0.75, 1].every((u) => kontrast(c, podloze(W / 2, q.y + q.h * u)) >= 3)), a = napis(gora, gotowe?.tekstA), b = napis(dol, gotowe?.tekstB);
      if (a && b) { dwaTeksty(k, gora, dol, jeden(barwa(0.2), a), jeden(barwa(0.8), b), true); return; }
    }
    if (k.dwie && jakDrugieHaslo(k)) { const [a, b] = S.map((p) => wnetrze(k, p, true)); dwaTeksty(k, a, b, kolStrony(a), logoWidac(b, kolStrony(b))); return; }
    for (const p0 of S) {
      let p = wnetrze(k, p0, true), kol = kolStrony(p);
      if (pion) { // z góry na dół: cały blok staje tam, gdzie jeden kolor napisu odcina się od tła
        const pasmo = (c, ile) => { let n = [0, 0], od = null; for (let i = 0; i <= 41; i++) { const t = i / 40, ok = i <= 40 && kontrast(c, podloze(W / 2, t * H)) >= ile; if (ok) od ??= t; else if (od !== null) { if (t - od > n[1] - n[0]) n = [od, t - 0.025]; od = null; } } return n; };
        const b = pasmo(BIEL, 3), c = pasmo(gotowe?.tekstB ?? CZERN, 4.5), biel = k.kolory.tekst || b[1] - b[0] >= Math.min(0.5, c[1] - c[0]), [a, d] = k.kolory.tekst ? [0, 1] : biel ? b : c, y0 = Math.max(p.y, a * H), y1 = Math.min(p.y + p.h, d * H);
        const cale = p; kol = jeden(barwa((a + d) / 2), biel ? BIEL : gotowe?.tekstB ?? CZERN); if (y1 - y0 > p.h * 0.3) p = { ...p, y: y0, h: y1 - y0 };
        // gdy teksty mają tylko część wysokości, logo schodzi na drugi koniec, bo inaczej połowa butelki zostaje pusta
        const pod = cale.y + cale.h - p.y - p.h, dol = { ...cale, y: cale.y + cale.h - pod * 0.72, h: pod * 0.72 }, inna = [BIEL, CZERN].find((c) => [0, 0.5, 1].every((v) => kontrast(c, podloze(W / 2, dol.y + dol.h * v)) >= 3));
        if (k.teksty.haslo && pod > cale.h * 0.25 && inna && !k.logo.raster) { const [, haslo, dopisek] = wizytowka(k, p, kol, { maksCap: 0.3, hasloH: 0.6 }); stos(k, p, [haslo, dopisek]); stos(k, dol, wizytowka(k, dol, { ...jeden(barwa(0.8), inna), logo: inna }, { haslo: '', dopisek: '', logoH: 0.5 })); continue; }
      }
      stos(k, p, wizytowka(k, p, logoWidac({ ...p, h: p.h * 0.5 }, kol), { maksCap: 0.3 }));
    }
  },

  wzor(k) {
    const { W, H } = k, tlo = k.kolory.tlo ?? k.marka, L = k.logo, r = L.w / L.h, odcien = ciemna(tlo) || jasnosc(tlo) < 0.32 ? mieszaj(tlo, BIEL, 0.17) : mieszaj(tlo, '#000000', 0.1); k.pelneTlo = true;
    // skośne logo w cegiełkę; podziałka dzieli szerokość i wysokość bez reszty, więc brzegi się schodzą
    const kat = -18, a = Math.abs(kat) * Math.PI / 180, bok = Math.sqrt(k.dookola ? 560 : Math.min(W, H) ** 2 * 0.055), lw = bok * Math.sqrt(r) * 0.82, lh = lw / r, bw = lw * Math.cos(a) + lh * Math.sin(a), bh = lw * Math.sin(a) + lh * Math.cos(a);
    const nx = Math.max(2, Math.round(W / (bw * 1.16))), ny = Math.max(2, Math.round(H / (bh * 0.8))), dx = W / nx, dy = H / ny, s = lw / L.w; let u = '';
    for (let j = -1; j <= ny; j++) for (let i = -1; i <= nx; i++) u += `<use href="#${k.id}z" x="${n3(i * dx + (j & 1 ? dx / 2 : 0) + dx / 2)}" y="${n3((j + 0.5) * dy)}"/>`;
    k.spod += `<defs><g id="${k.id}z"><g transform="rotate(${kat}) scale(${Math.round(s * 1e6) / 1e6}) translate(${n3(-L.w / 2)} ${n3(-L.h / 2)})">${jednaBarwa(k, odcien, tlo)}</g></g><clipPath id="${k.id}c"><rect width="${W}" height="${H}"/></clipPath></defs><rect width="${W}" height="${H}" fill="${tlo}"/><g clip-path="url(#${k.id}c)">${u}</g>`;
    for (const p0 of strony(k)) { const p = wnetrze(k, p0, true), kb = k.na(BIEL), plyta = kb.logo === null || !L.czesci || k.brak.has('logo') ? BIEL : CZERN, kol = k.na(plyta), pad = Math.min(p.w, p.h) * 0.1, q = zmniejsz(p, pad);
      const cz = wizytowka(k, q, kol, { logoH: 0.34, hasloH: 0.32, dopisek: '', maksCap: 0.13, u: Math.min(q.h, q.w) }), t = stos(k, q, cz, { rysuj: false }), w = Math.max(t.w, q.w * 0.7) + 2 * pad, h = t.h + 2 * pad;
      k.svg += `<rect x="${n3(q.x + q.w / 2 - w / 2)}" y="${n3(q.y + q.h / 2 - h / 2)}" width="${n3(w)}" height="${n3(h)}" rx="${n3(pad * 0.45)}" fill="${plyta}"/>`; t.wykonaj(); }
  },

  kolory(k) {
    const { W, H } = k, dolny = k.kolory.tlo ?? k.marka, gorny = k.na(BIEL).logo === null || k.brak.has('logo') || obrazek(k.logo) ? BIEL : CZERN, wst = k.kolory.rysunek ?? k.barwy.filter((b) => !blisko(b, dolny) && kontrast(b, gorny) > 1.4)[0] ?? mieszaj(dolny, gorny, 0.55); k.pelneTlo = true;
    // fala: pełna liczba okresów, więc zaczyna się i kończy na tej samej wysokości
    const okresy = Math.max(1, Math.round(W / 115)), amp = Math.min(H * 0.055, W / okresy * 0.07), faza = 0.6, y0 = H * 0.53;
    const fala = (y, A, f) => { const n = okresy * 8, kr = W / n, Y = (x) => y + A * Math.sin(2 * Math.PI * okresy * x / W + f), Yp = (x) => A * 2 * Math.PI * okresy / W * Math.cos(2 * Math.PI * okresy * x / W + f); let d = `M0 ${n3(Y(0))}`; for (let i = 0; i < n; i++) { const a = i * kr, b = a + kr; d += `C${n3(a + kr / 3)} ${n3(Y(a) + Yp(a) * kr / 3)} ${n3(b - kr / 3)} ${n3(Y(b) - Yp(b) * kr / 3)} ${n3(b)} ${n3(Y(b))}`; } return `${d}V${H}H0Z`; };
    k.spod += `<rect width="${W}" height="${H}" fill="${gorny}"/><path fill="${wst}" d="${fala(y0 - H * 0.035, amp * 1.35, faza + 0.55)}"/><path fill="${gorny}" d="${fala(y0 - H * 0.008, amp * 1.15, faza + 0.3)}"/><path fill="${dolny}" d="${fala(y0 + H * 0.012, amp, faza)}"/>`;
    const gora = y0 - H * 0.035 - amp * 1.35, dol = y0 + H * 0.012 + amp;
    for (const p0 of strony(k)) { const p = wnetrze(k, p0, true), odst = Math.min(p.w, p.h) * 0.05, a = { ...p, h: gora - odst - p.y }, b = { ...p, y: dol + odst, h: p.y + p.h - dol - odst }, kg = k.na(gorny), kd = k.na(dolny), kt = { ...kd, akcent: kd.tekst };
      const { haslo, dopisek } = k.teksty; stos(k, a, [{ pole: 'logo', el: () => elLogo(k, p.w * 0.94, a.h * 0.86, kg, { w: p.w, h: a.h }) }]);
      if (haslo || dopisek) stos(k, b, [haslo && { pole: 'haslo', el: (s) => elHaslo(k, p.w, b.h * (dopisek ? 0.7 : 0.92) * s, kt, { maksCap: b.h * (k.wersaliki ? 0.52 : 0.3) * s }) }, dopisek && { pole: 'dopisek', od: b.h * 0.12, el: (s) => elDopisek(k, { w: p.w, cap: p.h * 0.05 * s, wiersze: 2, kol: kt.tekst, tlo: kt.tlo }) }]); }
  },

  tlo(k) {
    const { W, H } = k, tlo = k.kolory.tlo ?? k.marka, kol = k.na(tlo); k.pelneTlo = true; k.spod += `<rect width="${W}" height="${H}" fill="${tlo}"/>`;
    if (k.dwie && jakDrugieHaslo(k)) { const [a, b] = strony(k).map((p) => wnetrze(k, p, true)), jeden = { ...kol, akcent: kol.tekst }; dwaTeksty(k, a, b, jeden, jeden); return; }
    for (const p0 of strony(k)) { const p = wnetrze(k, p0, true);
      if (p.w / p.h > 2.4) { pasek(k, p, { ...kol, akcent: kol.tekst }); continue; }
      stos(k, p, wizytowka(k, p, { ...kol, akcent: kol.tekst }, { logoH: 0.36, hasloH: 0.4, maksCap: 0.2 })); }
  },
};

// ───────────────────────── motywy: rysunek komiksowy, plakat, pieczęć, zdjęcie

const warstwa = (r, d, kol) => `<path fill="${kol}" fill-rule="evenodd" d="${d}"/>`;

function komiks(k, r, p, kol) {
  const z = zarys(r), pelna = Math.min(p.w / z.w, p.h / z.h); let s = Math.min(pelna, pelna * 0.97 * zakres(k.przepis.rysunekSkala || 1, 0.6, 1.4));
  if (r.minMm) { s = Math.max(s, Math.min(pelna, r.minMm / r.H)); if (r.H * s < r.minMm - 0.5) k.uwagi.add('Rysunek jest na tym polu tak mały, że najcieńsze kreski mogą się zlać.'); }
  const x = p.x + (p.w - z.w * s) / 2, y = p.y + (p.h - z.h * s) / 2, { barwa, ciemny } = k.g, w = [], jasny = kontrast(barwa, BIEL) < 1.15;
  if (!k.pelny && !k.kilka) { if (k.klasa === 'grawer' || !ciemny) w.push([r.kreska, k.farba(k.tusz)]); else w.push([r.wypelnienie, k.farba(k.tusz)], [r.kreska, barwa]); } else {
    const kreska = k.pelny || !ciemny ? CZERN : barwa, kolor = k.kolory.rysunek ?? (k.pelny ? rozjasnij(k.marka, CZERN, 4.2) : k.marka);
    if (!(k.pelny ? jasny : !ciemny)) w.push([r.wypelnienie, k.farba(BIEL)]);
    if (r.kolor && kontrast(kolor, kreska) >= 1.8 && (k.kolory.rysunek || kontrast(kolor, ciemny ? BIEL : barwa) >= 1.25)) w.push([r.kolor, k.farba(kolor)]);
    w.push([r.kreska, kreska === barwa ? barwa : k.farba(kreska)]);
  }
  k.svg += `<g transform="translate(${n3(x - z.x0 * s)} ${n3(y - z.y0 * s)}) scale(${Math.round(s * 1e6) / 1e6})">${w.filter(([d]) => d).map(([d, c]) => warstwa(r, d, c)).join('')}</g>`;
  k.ramka('rysunek', x, y, z.w * s, z.h * s);
}

/** Barwa sylwetki na plakacie; kolor pola musi się od niej odcinać, bo inaczej zostaje sam prostokąt. */
export const sylwetkaPlakatu = (g) => (g.technika.klasa === 'pelny' || !g.ciemny ? CZERN : g.barwa);
export const ODCINA = 1.8;
/** Plakat: pole koloru, na nim sylwetka stojąca na dolnej krawędzi, hasło pionowo obok niej albo pod polem. Zwraca element { w, h, rys(cx, y) }. */
function plakat(k, r, p, kol) {
  const z = zarys(r), t = k.napisHasla, { barwa, ciemny } = k.g, skala = zakres(k.przepis.rysunekSkala || 1, 0.6, 1.4), jedna = !k.pelny && !k.kilka;
  const sylwetka = sylwetkaPlakatu(k.g), odcina = (c) => c && kontrast(c, sylwetka) >= ODCINA, pole = jedna ? k.tusz : [k.kolory.tlo, k.kolory.rysunek].find(odcina) ?? (k.pelny ? rozjasnij(k.marka, CZERN, 3.4) : odcina(k.marka) ? k.marka : ciemny ? BIEL : rozjasnij(k.marka, sylwetka, 2.4));
  const wPolu = jedna ? barwa : k.kolory.tekst ?? (k.kilka && !ciemny ? (kontrast(barwa, pole) >= 2.2 ? barwa : CZERN) : naTle(pole)), minPt = k.minPt(wPolu, pole);
  const zapas = k.dookola ? Math.max(0, Math.min(8.2, p.x - 4, k.W - 4 - p.x - p.w)) : 0, F = p.w + 2 * zapas, m = Math.min(p.w, p.h) * 0.075, xl = zapas + (k.dookola ? p.w * 0.03 : m), xr = F - xl, odst = p.w * 0.04, lustro = z.zPrawej && !z.zLewej, zLewej = lustro || z.zLewej;
  const prawy = lustro ? z.lewy.map((v) => z.x1 - v) : z.prawy.map((v) => v - z.x0), pas = z.h / PASY; let naj = null; const lepszy = (o) => { if (!naj || o.ocena > naj.ocena + 1e-9) naj = o; };
  // na dużym płaskim polu hasło pionowe wygląda na wciśnięte w róg, więc stoi tylko pod rysunkiem
  if (t && (k.dookola || k.W < 200)) for (let u = 0.97; u >= 0.55; u -= 0.03) { // hasło pionowo
    const s = Math.min(u * skala, 0.97) * p.h / z.h, ws = z.w * s, x = zLewej ? 0 : xl, gora = p.h - z.h * s; if (x + ws > (z.zLewej && z.zPrawej ? F + 0.1 : xr)) continue;
    for (let yb = p.h - m; yb > p.h * 0.45; yb -= p.h / 28) {
      let wolne = xl; for (let i = 0; i < PASY; i++) if (gora + i * pas * s < yb + odst) wolne = Math.max(wolne, x + prawy[i] * s + odst); if (xr - wolne < 5) continue;
      const b = dopasuj(k.fHaslo, t, yb - m, xr - wolne, { styl: k.styl, wiersze: k.przepis.wiersze, podzial: k.przepis.wierszeTekst, minPt }); if (!b) continue;
      lepszy({ tryb: 'pion', s, x, b, wolne, yb, ocena: (z.h * s / p.h) ** 2.6 * (b.w * b.h / (p.w * p.h)) ** 0.4 * Math.sqrt(b.ocena) * 1.3 });
    }
  }
  for (let hb = 0.14; hb <= 0.46; hb += 0.04) { // hasło pod polem
    const b = t ? dopasuj(k.fHaslo, t, p.w, p.h * hb, { styl: k.styl, wiersze: k.przepis.wiersze, podzial: k.przepis.wierszeTekst, minPt: k.minPt(kol.tekst, kol.tlo) }) : null; if (t && !b) continue;
    const gap = b ? Math.min(p.w, p.h) * 0.055 : 0, fh = p.h - (b ? b.h + gap : 0), s = Math.min(0.93 * fh / z.h, (zLewej ? 1 : 0.92) * p.w / z.w) * Math.min(1, skala), hf = Math.min(fh, z.h * s / 0.8);
    lepszy({ tryb: 'dol', s, b, hf, gap, ocena: (z.h * s * z.w * s / (p.w * p.h)) ** 0.8 * (b ? b.w * b.h / (p.w * p.h) : 1) ** 0.4 * Math.sqrt(b?.ocena ?? 1) * 1.15 });
    if (!t) break;
  }
  // na szerokim płaskim polu plakat węższy od pola, dopasowany do sylwetki: w pełnej szerokości ponad połowa zostawała pusta
  if (!k.dookola && p.w >= 110 && naj?.tryb === 'dol' && z.w * naj.s < p.w * 0.66 && !k.wPlakacie) { const bylo = k.bledy.has('haslo'); k.wPlakacie = true; const e = plakat(k, r, { ...p, w: Math.max(p.w * 0.5, z.w * naj.s / 0.84) }, kol); k.wPlakacie = false; if (bylo || !k.bledy.has('haslo')) return e; k.bledy.delete('haslo'); }
  if (!naj) { k.zle('haslo'); naj = { tryb: 'dol', b: null, gap: 0, s: Math.min(0.93 * p.h / z.h, 0.92 * p.w / z.w), hf: p.h }; }
  if (r.minMm && r.H * naj.s < r.minMm - 0.5) k.uwagi.add('Rysunek jest na tym polu tak mały, że najcieńsze kreski mogą się zlać.');
  const { s, b } = naj, pion = naj.tryb === 'pion', w = pion ? F : p.w, hf = pion ? p.h : naj.hf, ws = z.w * s, wolneMiejsce = pion ? xr - naj.wolne - b.h : 0;
  const xs = pion ? (zLewej ? 0 : naj.x + wolneMiejsce / 2) : zLewej ? 0 : (w - ws) / 2, xSyl = lustro ? w - xs - ws : xs;
  return { w, h: pion ? p.h : hf + (b ? naj.gap + b.h : 0), cap: b ? b.p.capMin * b.m : undefined, rys: (cx, y) => {
    const x = cx - w / 2, X = x + xSyl, Y = y + hf - z.h * s; k.farba(pole); if (sylwetka !== barwa) k.farba(sylwetka);
    k.svg += `<rect x="${n3(x)}" y="${n3(y)}" width="${n3(w)}" height="${n3(hf)}" fill="${pole}"/><g transform="translate(${n3(X - z.x0 * s)} ${n3(Y - z.y0 * s)}) scale(${Math.round(s * 1e6) / 1e6})">${warstwa(r, r.sylwetka, sylwetka)}</g>`;
    z.lewy.forEach((a, i) => { if (z.prawy[i] > a) k.ramka('rysunek', X + (a - z.x0) * s, Y + i * pas * s, (z.prawy[i] - a) * s, pas * s); });
    if (!b) return; if (wPolu !== barwa && pion) k.farba(wPolu);
    if (pion) { const L = b.w, x0 = naj.wolne + wolneMiejsce / 2, xT = x + (lustro ? w - x0 - b.h : x0), yT = y + (m + naj.yb) / 2 + L / 2; k.svg += `<g transform="translate(${n3(xT)} ${n3(yT)}) rotate(-90)">${krzyweBloku(b, () => wPolu)}</g>`; k.ramka('haslo', xT, yT - L, b.h, L); k.widac('haslo', wPolu, pole, {}); } else {
      const yT = y + hf + naj.gap; k.svg += `<g transform="translate(${n3(cx - b.w / 2)} ${n3(yT)})">${krzyweBloku(b, () => k.farba(kol.tekst))}</g>`; k.ramka('haslo', cx - b.w / 2, yT, b.w, b.h); k.widac('haslo', kol.tekst, kol.tlo, {}); }
    k.wiersze(b); k.zapisz('haslo', k.teksty.haslo, b.pt);
  } };
}

const gwiazda = (x, y, r, kat, kol) => `<path fill="${kol}" d="M${Array.from({ length: 10 }, (_, i) => { const a = kat + i * Math.PI / 5, q = i % 2 ? r * 0.42 : r; return `${n3(x + Math.sin(a) * q)} ${n3(y - Math.cos(a) * q)}`; }).join('L')}Z"/>`;
const literki = (f, tekst) => zeSchowka(f, `l|${tekst}`, () => { const w = [], kon = f.forEachGlyph(tekst, 0, 0, 100, {}, (g, x) => w.push({ x, adv: g.advanceWidth / f.unitsPerEm * 100, d: g.getPath(0, 0, 100).toPathData(2) })); return { w, dl: kon }; });

function pieczec(k, cx, cy, R, kol) {
  const f = k.fHaslo, slowa = k.napisHasla.split(' '), c1 = wersalik(f) * 100, g1 = Math.max(0.5, R * 0.046), g2 = Math.max(0.3, R * 0.011), swiatlo = Math.max(0.35, R * 0.026), rZ = R - g1 - swiatlo - g2, minPt = k.minPt(kol.tekst, kol.tlo);
  // podział na dwa łuki: górny trochę dłuższy, najchętniej po znaku przestankowym
  let gora = k.napisHasla, dol = '', najO = -1;
  for (let i = 1; i < slowa.length; i++) { const a = slowa.slice(0, i).join(' '), b = slowa.slice(i).join(' '), udz = a.length / (a.length + b.length), s = slowo(slowa[i - 1]); const o = (1 - Math.abs(udz - 0.55)) * (/[.!?,:;–]$/.test(a) ? 1.2 : 1) * (SIEROTY.has(s) ? 0.6 : KROTKIE.has(s) ? 0.85 : 1); if (o > najO) { najO = o; gora = a; dol = b; } }
  if (Math.min(gora.length, dol.length) < 3 && slowa.length > 1 && k.napisHasla.length < 14) { gora = k.napisHasla; dol = ''; }
  const przerwa = 0.34; let G = literki(f, gora), D = dol ? literki(f, dol) : null, naj = null;
  for (let t = 0.27; t >= 0.1 && !naj; t -= 0.008) {
    const pas = t * R, cap = pas * 0.55, s = cap / c1, rm = rZ - pas / 2, pt = 100 * s / PT; if (pt < minPt - 0.01) break;
    const kat = (l, sp) => (l.dl * s + (l.w.length - 1) * sp * cap) / rm, miejsce = 2 * Math.PI - (dol ? 2 : 1) * przerwa * (dol ? 1 : 2.6);
    for (const sp of [0.34, 0.28, 0.22, 0.17, 0.12, 0.08]) { const a = kat(G, sp), b = D ? kat(D, sp) : 0; if (Math.max(a, b) > (dol ? 3.0 : 4.4) || a + b > miejsce) continue; if (sp > 0.2 && a + b > miejsce * 0.8) continue; naj = { pas, cap, s, rm, pt, sp, a, b }; break; }
  }
  if (!naj) { // nie wchodzi nawet najmniejszym pismem: rysujemy tyle, ile się mieści, żeby klient zobaczył urwany napis zamiast pustego pierścienia
    k.zle('haslo'); const s = minPt * PT / 100, cap = s * c1, pas = cap / 0.55, rm = rZ - pas / 2, sp = 0.08, dl = (l) => (l.dl * s + (l.w.length - 1) * sp * cap) / rm;
    const utnij = (tekst) => { let x = tekst; while (x.length > 1 && dl(literki(f, x)) > (dol ? 2.6 : 4.4)) x = x.slice(0, -1); return literki(f, x); };
    G = utnij(gora); D = dol ? utnij(dol) : null; naj = { pas, cap, s, rm, pt: minPt, sp, a: dl(G), b: D ? dl(D) : 0 };
  }
  const { pas, cap, s, rm, sp, a, b } = naj, rW = rZ - pas, c = kol.tekst, kr = (r, g) => `<circle cx="${n3(cx)}" cy="${n3(cy)}" r="${n3(r)}" fill="none" stroke="${c}" stroke-width="${n3(g)}"/>`; k.farba(c);
  let o = kr(R - g1 / 2, g1) + kr(rZ + g2 / 2, g2) + kr(rW - g2 / 2, g2);
  const luk = (L, naDole) => { let x = -(L.dl * s + (L.w.length - 1) * sp * cap) / 2; const rb = naDole ? rm + cap / 2 : rm - cap / 2;
    L.w.forEach((l, i) => { const sr = (x + l.x * s + i * sp * cap + l.adv * s / 2) / rm, kat = naDole ? Math.PI - sr : sr, px = cx + Math.sin(kat) * rb, py = cy - Math.cos(kat) * rb, obr = naDole ? kat - Math.PI : kat; if (!l.d) return;
      o += `<path fill="${c}" transform="translate(${n3(px)} ${n3(py)}) rotate(${n3(obr * 180 / Math.PI)}) scale(${n3(s * 1000) / 1000}) translate(${n3(-l.adv / 2)} 0)" d="${l.d}"/>`;
      const mx = cx + Math.sin(kat) * rm, my = cy - Math.cos(kat) * rm, q = cap * 0.62; k.ramka('haslo', mx - q, my - q, 2 * q, 2 * q); }); };
  luk(G, false); if (D) luk(D, true); k.zapisz('haslo', k.teksty.haslo, naj.pt); k.widac('haslo', c, kol.tlo, {});
  const gw = pas * 0.2, znak = (kat, r) => { o += gwiazda(cx + Math.sin(kat) * rm, cy - Math.cos(kat) * rm, r, kat, c); };
  if (dol) { const kat = (a / 2 + Math.PI - b / 2) / 2; znak(kat, gw); znak(-kat, gw); const od = a / 2 + cap * 0.75 / rm, doGw = kat - gw * 1.9 / rm, gr = Math.max(0.3, R * 0.011);
    if (doGw - od > 0.12) for (const st of [-1, 1]) for (const [q, w] of [[od, doGw], [2 * kat - doGw, 2 * kat - od]]) { const P = (t) => `${n3(cx + st * Math.sin(t) * rm)} ${n3(cy - Math.cos(t) * rm)}`; o += `<path fill="none" stroke="${c}" stroke-width="${n3(gr)}" d="M${P(q)}A${n3(rm)} ${n3(rm)} 0 0 ${st > 0 ? 1 : 0} ${P(w)}"/>`; } } else for (const i of [-1, 0, 1]) znak(Math.PI + i * pas * 0.62 / rm, i ? gw * 0.8 : gw * 1.15);
  k.svg += o;
  // logo wpisane w środek; nad i pod szerokim znakiem zostaje światło, więc domykają je gwiazdka i kreski
  const rs = rW - g2 - R * 0.07, r = k.logo.w / k.logo.h, w0 = 2 * rs * r / Math.hypot(r, 1), L = miaraLogo(k, w0, w0 / r, { w: w0, h: w0 / r }, 0.97 * Math.min(1.03, zakres(k.przepis.logoSkala || 1, 0.6, 1.4)) / Math.min(1, Math.sqrt(0.7)));
  k.svg += rysujLogo(k, cx - L.w / 2, cy - L.h / 2, L.w, kol.logo, kol.tlo);
  const luz = rs - L.h / 2; if (luz > rs * 0.42) { const y = L.h / 2 + luz * 0.4, pol = Math.sqrt(Math.max(0, rs * rs - y * y)) * 0.62, q = R * 0.045, g = Math.max(0.3, R * 0.012); for (const zn of [-1, 1]) { k.svg += gwiazda(cx, cy + zn * y, q, 0, c); for (const st of [-1, 1]) k.svg += `<rect x="${n3(st < 0 ? cx - pol : cx + q * 2)}" y="${n3(cy + zn * y - g / 2)}" width="${n3(Math.max(0, pol - q * 2))}" height="${n3(g)}" fill="${c}"/>`; } }
}

function zdjecie(k) {
  const q = k.przepis.zdjecie, Z = k.zasoby.zdjecia ?? {}, id = q?.src ? null : q?.id ?? (Z[k.przepis.branza] ? k.przepis.branza : Object.keys(Z)[0]) ?? null, dane = id ? Z[id] : null, klienta = Boolean(q?.klienta || q?.src), kadr = { x: 0.5, y: 0.5, skala: 1, ...q?.kadr };
  return { id, src: q?.src ?? null, kadr, dane, klienta, jest: Boolean(q?.src || dane), ciemne: dane?.ciemne ?? (q?.brzeg ? ciemna(q.brzeg) : true) };
}
/** Kadr w poziomie (0–1), przy którym motyw zdjęcia staje jak najbliżej środka miejsca w × h. */
export function kadrMotywu({ px, motyw }, w, h) {
  if (!px || motyw == null) return 0.5;
  const widac = Math.min(1, w / h / (px[0] / px[1])); return widac >= 1 ? 0.5 : zakres((motyw - widac / 2) / (1 - widac), 0, 1);
}
/** Gdzie przy tym kadrze leży motyw: część szerokości miejsca. */
const miejsceMotywu = (z, w, h) => { const widac = Math.min(1, w / h / (z.px[0] / z.px[1])); return (z.motyw - kadrMotywu(z, w, h) * (1 - widac)) / widac; };
/** Butelka: logo i napisy w jednym kolorze na dole zdjęcia, pod nimi łagodne przyciemnienie (przy jasnym zdjęciu rozjaśnienie). false = napisy byłyby nieczytelne i trzeba je postawić na tabliczce. */
function napisyNaZdjeciu(k, z, p0) {
  const { H } = k, t = k.kolory.tekst, jasny = t ? !ciemna(t) : k.kolory.tlo ? naTle(k.kolory.tlo) === BIEL : z.ciemne, tekst = t ?? (jasny ? BIEL : CZERN), barwa = k.kolory.tlo ?? mieszaj(z.dane?.brzeg ?? k.przepis.zdjecie?.brzeg ?? '#4A3A30', jasny ? '#000000' : BIEL, 0.8);
  const kol = { tlo: barwa, tekst, akcent: tekst, logo: obrazek(k.logo) ? null : tekst, raster: obrazek(k.logo) }, p = wnetrze(k, p0, true), q = { ...p, y: p.y + p.h * 0.48, h: p.h * 0.5 };
  const przed = new Set(k.bledy), cz = wizytowka(k, q, kol, { u: Math.min(q.h * 1.25, q.w), logoH: 0.24 }), s = stos(k, q, cz, { rysuj: false, srodek: 1 }), y0 = Math.max(H * 0.2, Math.min(H * 0.55, s.y - H * 0.2)), y1 = y0 + (s.y - y0) / 0.6;
  // zdjęcia klienta nie znamy, więc liczymy z najgorszym: białym pod jasnym napisem, czarnym pod ciemnym
  const krycie = (y) => { const u = zakres((y - y0) / (y1 - y0), 0, 1); return 0.8 * u * u * (3 - 2 * u); }, foto = z.dane?.podNapisem ?? (jasny ? '#FFFFFF' : '#000000'), podloze = (x, y) => mieszaj(foto, barwa, krycie(y));
  if (kontrast(tekst, podloze(0, s.y)) < 3) { k.bledy = przed; return false; }
  k.svg += `<defs><linearGradient id="${k.id}d" gradientUnits="userSpaceOnUse" x1="0" y1="${n3(y0)}" x2="0" y2="${n3(y1)}">${[0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => `<stop offset="${u}" stop-color="${barwa}" stop-opacity="${n3(krycie(y0 + (y1 - y0) * u))}"/>`).join('')}</linearGradient></defs><rect y="${n3(y0)}" width="${k.W}" height="${n3(H - y0)}" fill="url(#${k.id}d)"/>`;
  k.podloze = podloze; s.wykonaj(); return true;
}
const stronaRamki = (k, p, kol) => stronaLogo(k, p, kol, { zHaslem: true, wieksze: true });

// ───────────────────────── składanie

const LIMIT = { haslo: 60, dopisek: 60, usluga: 32, kontakt: 40 };
function zlozNa(przepis, g, logo, zasoby, opcje) {
  const k = plotno(przepis, g, logo, zasoby, opcje);
  // podziałów wklejonego akapitu są miliony i strona by stanęła, więc składamy tylko kilka pierwszych słów, a błąd zgłaszamy od razu
  for (const pole of ['haslo', 'dopisek']) if (k.teksty[pole].length > 2 * LIMIT[pole]) { k.zle(pole); const ile = LIMIT[pole] / 2; k.teksty[pole] = k.teksty[pole].slice(0, ile).trim(); if (pole === 'haslo') k.napisHasla = k.napisHasla.slice(0, ile).trim(); }
  for (const [pole, f, t] of [['haslo', k.fHaslo, k.napisHasla], ['dopisek', k.fDop, k.teksty.dopisek], ['usluga', k.fInfo, k.teksty.uslugi.join(' ')], ['kontakt', k.fInfo, k.teksty.kontakt]]) {
    const b = brakujace(f, t); if (!b.length || !UKLADY[przepis.uklad].teksty.includes(pole === 'usluga' ? 'uslugi' : pole)) continue;
    k.znak ??= `Ten krój nie ma znaku „${b[0]}”. Usuń go albo zmień krój.`; const bez = (x) => czysty([...x].filter((z) => !b.includes(z)).join(''));
    if (pole === 'haslo') { k.napisHasla = bez(k.napisHasla); k.teksty.haslo = bez(k.teksty.haslo); } else if (pole === 'usluga') k.teksty.uslugi = k.teksty.uslugi.map(bez).filter(Boolean); else k.teksty[pole] = bez(k.teksty[pole]);
  }
  RYSUJ[przepis.uklad](k);
  // tekst klienta, którego układ nie używa, nie może zniknąć bez słowa
  const pola = polaTekstow(przepis.uklad, g), poza = [przepis.swoje?.dopisek && k.teksty.dopisek && !pola.includes('dopisek') && 'dopisek', k.teksty.uslugi.length && !pola.includes('uslugi') && 'usługi', k.teksty.kontakt && !pola.includes('kontakt') && 'kontakt'].filter(Boolean);
  if (poza.length) k.uwagi.add(`W tym układzie nie ma miejsca na: ${poza.join(', ')}.`);
  return k;
}
function plotnoGotowe(przepis, g, logo, zasoby, { wzornik = false } = {}) {
  let k = zlozNa(przepis, g, logo, zasoby, { wzornik }); if (!k.kilka) return k;
  // farby logo i najwyżej jedna dodatkowa; gdy wychodzi więcej, niż umie technika, cały projekt idzie w jednej
  const farby = farbyK(k), dodatkowe = farby.filter((f) => !k.barwy.some((b) => b === f)).length, maks = g.technika.maxKolory || 99;
  if (farby.length > maks || dodatkowe > (k.barwy.some((b) => farby.includes(b)) ? 1 : 2)) { k = zlozNa(przepis, g, logo, zasoby, { wzornik, jedna: true }); k.uwagi.add(`Ten projekt wychodzi w jednej ${g.ciemny ? 'białej' : 'czarnej'} farbie, bo kolorów byłoby za dużo.`); }
  return k;
}
const farbyK = (k) => (k.pelny ? [] : [...k.farby].filter((f) => f !== k.g.barwa.toUpperCase()));

/** Składa projekt. Współrzędne w mm pola, początek w lewym górnym rogu; kolejność rysowania: spod, zdjecia, svg. */
export function zloz(przepis, gadzet, logo, zasoby, opcje = {}) {
  const obrot = waskiePionowe(gadzet), { W, H } = gadzet.pole, g = obrot ? { ...gadzet, pole: { W: H, H: W }, srodki: [H / 2], widoczne: H } : gadzet, k = plotnoGotowe(przepis, g, logo, zasoby, opcje);
  // wąskie pole pionowe działa jak poziome obrócone o 90 stopni
  const w = (s) => (obrot && s ? `<g transform="translate(0 ${H}) rotate(-90)">${s}</g>` : s), r = ({ x, y, w: a, h: b, ...reszta }) => (obrot ? { ...reszta, x: y, y: n3(H - x - a), w: b, h: a } : { ...reszta, x, y, w: a, h: b });
  const bledy = ['haslo', 'dopisek', 'usluga', 'kontakt', 'rysunek', 'logo'].filter((b) => k.bledy.has(b));
  // rada ma działać: gdy samo logo też się nie mieści, usuwanie hasła nic nie da
  const zaMale = () => (k.teksty.haslo && !plotnoGotowe({ ...przepis, teksty: { ...przepis.teksty, haslo: '', dopisek: '' } }, g, logo, zasoby, opcje).bledy.size ? BLEDY.logo : `To logo wychodzi tu za małe. Wgraj jego ${logo.w / logo.h > W / H ? 'bardziej zwartą' : 'poziomą'} wersję.`);
  return { W, H, spod: w(k.spod), zdjecia: k.zdjecia.map((z) => ({ ...r(z), r: obrot ? -90 : 0 })), svg: w(k.svg), pelny: k.pelny, farby: farbyK(k), strony: k.pelneTlo && k.dookola ? 'dookola' : k.dwie ? 2 : 1,
    napisy: [...k.napisy.values()], brak: [...k.brak], uwagi: [...k.uwagi], niewidoczne: ['haslo', 'dopisek', 'usluga', 'kontakt'].filter((p) => k.niewidoczne.has(p)), ramki: Object.fromEntries(Object.entries(k.ramki).map(([t, l]) => [t, l.map(r)])), blad: k.znak ?? (bledy[0] === 'logo' && logo && !logo.zNazwy ? zaMale() : BLEDY[bledy[0] === 'logo' && logo?.zNazwy ? 'nazwa' : bledy[0]]) ?? null, przod: n3(k.przod ?? W / 2) };
}

/** Kolory do ceny i do wyboru w dopracowaniu: tryb druku, farby projektu, barwy logo i kolor firmy. */
export function farbyPrzepisu(przepis, gadzet, logo, zasoby, opcje = {}) {
  const k = plotnoGotowe(przepis, gadzet, logo, zasoby, opcje); return { tryb: k.pelny ? 'pelny' : k.kilka ? 'farby' : 'jedna', farby: farbyK(k), logo: k.barwy, marka: k.marka };
}

const PROBKA = 'Dobra robota broni się sama i nie potrzebuje wielkich słów, ale lubi porządny kubek z kawą i chwilę spokoju przed ósmą rano';
/** Ile znaków ma tekst i ile zmieści się w tym układzie z tym logo i krojem. slowo = najdłuższe słowo, gdy to ono jest za szerokie i skracanie reszty nie pomoże. */
export function licznik(przepis, gadzet, logo, zasoby, pole, opcje = {}) {
  const nr = opcje.nr ?? 0, teraz = pole === 'usluga' ? czysty(przepis.teksty?.uslugi?.[nr]) : czysty(przepis.teksty?.[pole]), jest = [...teraz].length, obrot = waskiePionowe(gadzet), g = obrot ? { ...gadzet, pole: { W: gadzet.pole.H, H: gadzet.pole.W }, widoczne: gadzet.pole.H } : gadzet;
  const wejdzie = (t) => { const u = [...(przepis.teksty?.uslugi ?? [])]; if (pole === 'usluga') u[nr] = t; const teksty = { ...przepis.teksty, ...(pole === 'usluga' ? { uslugi: u } : { [pole]: t }) }; return !plotnoGotowe({ ...przepis, teksty }, g, logo, zasoby, opcje).bledy.has(pole); };
  let a = 0, b = LIMIT[pole] + 1; const probka = (n) => { const t = PROBKA.slice(0, n); return t.endsWith(' ') ? `${t.slice(0, -1)}e` : t; };
  while (b - a > 1) { const s = (a + b) >> 1; if (wejdzie(probka(s))) a = s; else b = s; }
  if (jest > 2 * LIMIT[pole]) return { jest, max: a, slowo: null }; // wklejony akapit: bez składania wiadomo, że za długi
  if (!jest || wejdzie(teraz)) return { jest, max: jest ? Math.min(LIMIT[pole], Math.max(a, jest)) : a, slowo: null };
  // zwykłe słowa o tej samej długości by weszły, więc przeszkadza szerokość jednego
  const slowo = teraz.split(' ').reduce((x, y) => ([...y].length > [...x].length ? y : x)); return { jest, max: Math.min(a, jest - 1), slowo: przepis.uklad !== 'pieczec' && jest <= LIMIT[pole] && (a >= jest || !wejdzie(slowo)) ? slowo : null };
}

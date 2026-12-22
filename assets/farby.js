/* Farby w makiecie (projekt B1, etap 4): zmyślona paleta testowa, dobór najbliższej farby i opis zgodności.
   Numery T001–T842 powstają ze wzoru i niczego nie oznaczają. Prawdziwe numery i wartości przyjdą dopiero z licencją PANTONE®.
   Moduł nic nie wie o koszyku ani o rysowaniu. */

// ── Kolory: sRGB ↔ Lab, różnica ΔE 2000 ─────────────────
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), gam = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
const BIEL = [0.95047, 1, 1.08883];
export function lab(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
  const f = [0.4124564 * r + 0.3575761 * g + 0.1804375 * b, 0.2126729 * r + 0.7151522 * g + 0.072175 * b, 0.0193339 * r + 0.119192 * g + 0.9503041 * b].map((v, i) => { const t = v / BIEL[i]; return t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116; });
  return { l: 116 * f[1] - 16, a: 500 * (f[0] - f[1]), b: 200 * (f[1] - f[2]) };
}
/** Lab → hex albo null, gdy ekran takiej barwy nie pokaże. */
function hexZLab(l, a, b) {
  const y = (l + 16) / 116, [X, Y, Z] = [y + a / 500, y, y - b / 200].map((t, i) => (t ** 3 > 216 / 24389 ? t ** 3 : (116 * t - 16) / (24389 / 27)) * BIEL[i]);
  const k = [3.2404542 * X - 1.5371385 * Y - 0.4985314 * Z, -0.969266 * X + 1.8760108 * Y + 0.041556 * Z, 0.0556434 * X - 0.2040259 * Y + 1.0572252 * Z].map(gam);
  return k.every((v) => v >= -0.001 && v <= 1.001) ? '#' + k.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('').toUpperCase() : null;
}
export function roznica(h1, h2) {
  const p = lab(h1), q = lab(h2), R = Math.PI / 180, C1 = Math.hypot(p.a, p.b), C2 = Math.hypot(q.a, q.b), c7 = ((C1 + C2) / 2) ** 7, G = 0.5 * (1 - Math.sqrt(c7 / (c7 + 25 ** 7)));
  const a1 = p.a * (1 + G), a2 = q.a * (1 + G), c1 = Math.hypot(a1, p.b), c2 = Math.hypot(a2, q.b), kat = (a, b) => (a || b ? (Math.atan2(b, a) / R + 360) % 360 : 0), h1_ = kat(a1, p.b), h2_ = kat(a2, q.b);
  const dL = q.l - p.l, dC = c2 - c1, dh = c1 * c2 === 0 ? 0 : ((h2_ - h1_ + 540) % 360) - 180, dH = 2 * Math.sqrt(c1 * c2) * Math.sin(dh / 2 * R);
  const L = (p.l + q.l) / 2, C = (c1 + c2) / 2, H = c1 * c2 === 0 ? h1_ + h2_ : Math.abs(h1_ - h2_) <= 180 ? (h1_ + h2_) / 2 : (h1_ + h2_ + 360) / 2 % 360;
  const T = 1 - 0.17 * Math.cos((H - 30) * R) + 0.24 * Math.cos(2 * H * R) + 0.32 * Math.cos((3 * H + 6) * R) - 0.2 * Math.cos((4 * H - 63) * R);
  const SL = 1 + 0.015 * (L - 50) ** 2 / Math.sqrt(20 + (L - 50) ** 2), SC = 1 + 0.045 * C, SH = 1 + 0.015 * C * T, C7 = C ** 7, RT = -2 * Math.sqrt(C7 / (C7 + 25 ** 7)) * Math.sin(60 * Math.exp(-(((H - 275) / 25) ** 2)) * R);
  return Math.sqrt((dL / SL) ** 2 + (dC / SC) ** 2 + (dH / SH) ** 2 + RT * (dC / SC) * (dH / SH));
}

// ── Paleta testowa ──────────────────────────────────────
const PALETA = (() => {
  const w = [];
  for (let l = 25; l <= 95; l += 10) w.push(hexZLab(l, 0, 0));
  for (let h = 2; h < 362; h += 10) for (const l of [20, 29, 38, 47, 56, 65, 74, 83]) for (const c of [14, 28, 42, 56]) { const k = hexZLab(l, c * Math.cos(h * Math.PI / 180), c * Math.sin(h * Math.PI / 180)); if (k) w.push(k); }
  return w.map((hex, i) => ({ kod: `T${String((211 * i + 96) % w.length + 1).padStart(3, '0')}`, hex }));
})();
const WG_KODU = new Map(PALETA.map((f) => [f.kod, f]));
/** Dwie farby bez numeru. */
export const STANDARD = { biala: { kod: 'biala', hex: '#FFFFFF', nazwa: 'biała' }, czarna: { kod: 'czarna', hex: '#1D1D1B', nazwa: 'czarna' } };
export const farba = (kod) => STANDARD[kod] ?? WG_KODU.get(kod) ?? null;
export const standard = (kod) => kod in STANDARD;
/** Jak farba nazywa się na ekranie: „T406” albo „biała”. */
export const etykieta = (kod) => STANDARD[kod]?.nazwa ?? kod;
/** Najbliższe zwykłe farby, od najbliższej. */
export const najblizsze = (hex, ile = 3, pomin = []) => PALETA.filter((f) => !pomin.includes(f.kod)).map((f) => ({ ...f, d: roznica(hex, f.hex) })).sort((a, b) => a.d - b.d).slice(0, ile);
export const bialy = (hex) => roznica(hex, '#FFFFFF') < 2;
export const czarny = (hex) => { const x = lab(hex); return x.l <= 15 && Math.hypot(x.a, x.b) <= 4; };
/** Opis zgodności dla klienta. Progi 2 i 5 są z projektu. */
export const opisZgodnosci = (d) => (d < 2 ? 'praktycznie ten sam kolor' : d <= 5 ? 'podobny kolor' : 'wyraźnie inny kolor');
const ODCIENIE = [[35, 'czerwony'], [62, 'pomarańczowy'], [92, 'żółty'], [145, 'zielony'], [195, 'turkusowy'], [275, 'niebieski'], [318, 'fioletowy'], [355, 'różowy']];
/** W stronę którego koloru farba ucieka: najbliższy odcień po tej stronie koła, w którą się przesunęła. */
function kuKtoremu(hex, h, dh) {
  const dal = ([k], s) => (((k - h) * s) % 360 + 360) % 360, blizej = (s) => ODCIENIE.filter((o) => dal(o, s) > 6).sort((a, b) => dal(a, s) - dal(b, s))[0][1], s = Math.sign(dh), cel = blizej(s);
  return nazwijKolor(hex).endsWith(cel) ? `mniej ${blizej(-s)}` : `bardziej ${cel}`; // „bardziej zielony” przy zielonym nic by nie mówiło
}
/** Czym farba różni się od koloru z pliku, słowem: „ciemniejszy i mniej jaskrawy”, „bardziej zielony”. Najwyżej dwie cechy, od najmocniejszej.
    „Jaskrawy” mówimy tylko o kolorach jasnych i mocnych; ciemny brąz może być najwyżej żywszy albo bardziej stonowany. */
export function cecha(hex, kod, ile = 0) {
  const f = farba(kod), d = roznica(hex, f.hex);
  if (d > 20 && nazwijKolor(hex) !== nazwijKolor(f.hex)) return nazwijKolor(f.hex);
  const p = lab(hex), q = lab(f.hex), c1 = Math.hypot(p.a, p.b), c2 = Math.hypot(q.a, q.b), kat = (x) => Math.atan2(x.b, x.a) * 180 / Math.PI, dh = ((kat(q) - kat(p) + 540) % 360) - 180;
  const jas = q.l - p.l, nas = c2 - c1, odc = 2 * Math.sqrt(c1 * c2) * Math.sin(dh / 2 * Math.PI / 180), prog = d > 5 ? 1 : 0.45;
  const jaskrawy = p.l >= 50 && c1 >= 40, w = [[Math.abs(jas) / 3, jas > 0 ? 'jaśniejszy' : 'ciemniejszy'], [Math.abs(nas) / 6, nas > 0 ? (jaskrawy ? 'bardziej jaskrawy' : 'żywszy') : jaskrawy ? 'mniej jaskrawy' : 'bardziej stonowany'], ...(c1 > 6 && c2 > 6 ? [[Math.abs(odc) / 5, kuKtoremu(hex, (kat(p) + 360) % 360, dh)]] : [])].filter(([ile]) => ile >= prog).sort((a, b) => b[0] - a[0]).slice(0, ile || (d > 5 ? 2 : 1)).map(([, x]) => x);
  return w.length > 2 ? `${w.slice(0, -1).join(', ')} i ${w.at(-1)}` : w.length ? w.join(' i ') : 'w innym odcieniu';
}
/** To zdanie klient widzi przed kliknięciem i to samo zapisuje jego zgoda. */
export const opisFarby = (hex, kod) => { const d = roznica(hex, farba(kod).hex); return d < 2 ? opisZgodnosci(d) : `${opisZgodnosci(d)}, ${d <= 5 ? 'trochę ' : ''}${cecha(hex, kod)}`; };

/** Krótkie opisy do listy farb: gdy dwie wychodzą tak samo, dokładamy drugą cechę, żeby było co porównać. */
export function opisyListy(hex, kody) {
  const w = kody.map((k) => (standard(k) ? '' : roznica(hex, farba(k).hex) < 2 ? 'praktycznie ten sam kolor' : `${roznica(hex, farba(k).hex) <= 5 ? 'trochę ' : ''}${cecha(hex, k)}`));
  return w.map((x, i) => (x && w.indexOf(x) !== i ? `${roznica(hex, farba(kody[i]).hex) <= 5 ? 'trochę ' : ''}${cecha(hex, kody[i], roznica(hex, farba(kody[i]).hex) <= 5 ? 2 : 3)}` : x));
}

/** Dobór farb do kolorów pliku. `wyjatki.zapisane` = numer zapisany w pliku przy kolorze.
    Dwa różne kolory nie dostają po cichu tej samej farby: drugi bierze następną (`wspolna` = ta zajęta), a gdy jest wyraźnie inna, pytamy klienta. */
export function dobierz(kolory, zapisane = {}) {
  const karta = {}, zajete = [];
  for (const { hex } of kolory) {
    if (bialy(hex) || czarny(hex)) { karta[hex] = { kod: bialy(hex) ? 'biala' : 'czarna', skad: 'robot', d: 0 }; continue; }
    const n = najblizsze(hex, 1)[0], z = zapisane[hex] && farba(zapisane[hex]);
    if (z) { const d = roznica(hex, z.hex); karta[hex] = d <= 5 ? { kod: z.kod, skad: 'plik', d } : { kod: n.kod, skad: 'robot', d: n.d, pytanie: 'nazwa', zPliku: z.kod }; zajete.push(karta[hex].kod); continue; }
    if (!zajete.includes(n.kod)) { karta[hex] = { kod: n.kod, skad: 'robot', d: n.d }; zajete.push(n.kod); continue; }
    const nast = najblizsze(hex, 1, zajete)[0];
    karta[hex] = { kod: nast.kod, skad: 'robot', d: nast.d, wspolna: n.kod, zKim: Object.keys(karta).find((x) => karta[x].kod === n.kod), ...(nast.d > 5 ? { pytanie: 'para' } : {}) };
    zajete.push(nast.kod);
  }
  return karta;
}

/** Numer wpisany przez klienta. Zwraca { typ, kod?, tekst? }. */
export function szukajNumeru(wpis, hex) {
  const t = wpis.trim().toUpperCase().replace(/^PANTONE|^PMS/, '').replace(/[\s®-]+/g, ' ').trim();
  if (!t) return { typ: 'pusty', tekst: 'Wpisz numer, na przykład T214 C.' };
  if (/(TCX|TPX|TPG|TCP|TN)$/.test(t)) return { typ: 'tkaniny', tekst: 'To numer ze wzornika kolorów tkanin. Do nadruku potrzebny jest numer z literą C na końcu. W księdze znaku stoi zwykle tuż obok.' };
  // w palecie testowej farby metaliczne to M01–M20, a neonowe N01–N10
  if (/^(M(0?[1-9]|1\d|20)|N(0?[1-9]|10))\s?C?$/.test(t)) return { typ: 'specjalna', kod: najblizsze(hex, 1)[0].kod, tekst: `To farba ${t[0] === 'N' ? 'neonowa' : 'metaliczna'}. Takimi jeszcze nie drukujemy. Najbliższa zwykła:` };
  const m = /^T?\s?(\d{1,3})\s?([A-Z]{0,2})$/.exec(t), kod = m && `T${m[1].padStart(3, '0')}`;
  if (!m || !WG_KODU.has(kod)) return { typ: 'brak', tekst: 'Nie znamy takiego numeru. W księdze znaku szukaj numeru przy słowie „Pantone”, a nie przy CMYK, RGB ani HEX.' };
  if (m[2] && m[2] !== 'C') return { typ: 'koncowka', kod, tekst: `${m[2][0] === 'U' ? `Numer z literą U pokazuje kolor na zwykłym papierze. ` : ''}Na gadżetach drukujemy wersją z literą C. W sklepie to farba ${kod}.` };
  return { typ: 'jest', kod };
}

/** Polska nazwa koloru z odcienia, jasności i nasycenia. Opisuje kolor z pliku, nigdy nie zastępuje numeru farby. */
export function nazwijKolor(hex) {
  if (bialy(hex)) return 'biały'; if (czarny(hex)) return 'czarny';
  const { l, a, b } = lab(hex), c = Math.hypot(a, b), h = (Math.atan2(b, a) * 180 / Math.PI + 360) % 360;
  if (c < 7) return l < 30 ? 'grafitowy' : l < 60 ? 'ciemnoszary' : l < 85 ? 'szary' : 'jasnoszary';
  if (h >= 55 && h < 118 && c < 30 && l >= 88) return 'kremowy';
  if (h >= 60 && h < 105 && c < 30 && l >= 46) return 'beżowy';
  // brąz to ciemny pomarańcz albo przygaszona czerwień; nasycona ciemna czerwień jest czerwona albo bordowa
  if (h >= 30 && h < 92 && l < 46 && c < (h < 48 ? 36 : 75)) return l < 16 ? 'ciemnobrązowy' : 'brązowy';
  if ((h < 45 || h >= 345) && l < 34) return 'bordowy';
  if (h >= 245 && h < 315 && l < 24) return 'granatowy';
  const n = [[16, 'różowy'], [46, 'czerwony'], [72, 'pomarańczowy'], [104, 'żółty'], [128, 'limonkowy'], [172, 'zielony'], [222, 'turkusowy'], [308, 'niebieski'], [335, 'fioletowy'], [361, 'różowy']].find(([k]) => h < k)[1];
  return l < 32 && n !== 'żółty' ? `ciemno${n}` : l > 78 && !['żółty', 'limonkowy'].includes(n) ? `jasno${n}` : n;
}

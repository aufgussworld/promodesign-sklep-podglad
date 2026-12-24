/* Nadruk w koszyku i w edytorze: pliki logo, geometria pola w mm, sprawdzenie pliku, cena i rysowanie.
   ZASADA: logo ma jedną skalę. Zapisujemy szerokość, wysokość zawsze wynika z proporcji pliku.
   Ceny: dane/koszyk-nadruki.json policzył silnik (każda zmiana jednego nadruku = cały koszyk przeliczony od nowa). */
import { dane, esc, odmiana, notkaMakiety } from './sklep.js';
import { GRAFIKI } from './grafiki-klienta.js';
import { farba, etykieta, standard, roznica, bialy, lab, dobierz, najblizsze, nazwijKolor, opisFarby } from './farby.js';

export const D = await dane('koszyk-nadruki');
for (const p of D.pozycje) for (const m of p.miejsca) { m.nazwaWaska = m.nazwa; m.nazwa = m.nazwa.replace(/\u00AD/g, ''); } // miękkie łączniki tylko w wąskich kafelkach miejsc; w zdaniach przeszkadzają
const PAMIEC = 'pd-nadruki-3';

// ── Kolor produktu ──────────────────────────────────────
const FABRYCZNE = D.pozycje.map((p) => ({ nazwa: p.kolor, barwa: p.barwa, zdjecie: p.zdjecie, miejsca: p.miejsca.map((m) => ({ obraz: m.obraz, wym: m.wym, tlo: m.tlo })) }));
/** Ten sam gadżet w innym kolorze ma te same zdjęcia, różni je tylko dwucyfrowy przyrostek w nazwie pliku. */
const INNE_KOLORY = Object.fromEntries(Object.entries(await dane('kolory-nadrukow')).map(([i, k]) => { const zdj = (x, nr) => x.replace(/-\d\d(?=[._][^/]*$)/, `-${nr}`), f = FABRYCZNE[i];
  return [i, k.map((x) => ({ nazwa: x.nazwa, barwa: x.barwa, zdjecie: zdj(f.zdjecie, x.przyrostek), miejsca: x.miejsca.map((m, j) => ({ obraz: zdj(f.miejsca[j].obraz, x.przyrostek), wym: m.wym, tlo: m.tlo })) }))]; }));
export const koloryProduktu = (i) => (INNE_KOLORY[i] ? [FABRYCZNE[i], ...INNE_KOLORY[i]] : []);
/** biały – bieli z logo nie drukujemy; niepewny – drukujemy, dopóki klient jej nie wyłączy; kolorowy – biała farba jest potrzebna. */
const stanKoloru = (x) => (/^biał[yae]$/i.test(x) ? 'bialy' : /biał|przezrocz|ecru|natural|kremow/i.test(x) ? 'niepewny' : 'kolorowy');
let BRAK = false; // sklep przed zakupem wzornika: numerów nie ma i nie wiadomo, kiedy będą
/** Wybrany kolor produktu wchodzi do wspólnych danych: zdjęcia, tło pola i zasada bieli. */
export function ubierz(S) {
  BRAK = S.zrodlo === 'brak';
  D.pozycje.forEach((p, i) => { const k = koloryProduktu(i).find((x) => x.nazwa === S.kolory?.[i]) ?? FABRYCZNE[i]; Object.assign(p, { kolor: k.nazwa, barwa: k.barwa, zdjecie: k.zdjecie }); p.miejsca.forEach((m, j) => Object.assign(m, k.miejsca[j], { produkt: k.nazwa, biel: stanKoloru(k.nazwa), maPelny: p.miejsca.some((x) => x.techniki.some((t) => zasada(t) === 'pelny')), maGrawer: p.miejsca.some((x) => x.techniki.some((t) => zasada(t) === 'bez')) })); });
  return S;
}

// ── Liczby ──────────────────────────────────────────────
export const mm = (v) => (Math.round(v * 10) / 10).toFixed(1).replace('.', ',');
/** Rozmiar na etykiecie: „60 × 28 mm”, bez zbędnego „,0”. */
export const mmk = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
export const liczba = (t) => { const n = Number(String(t).replace(',', '.').replace(/[^\d.-]/g, '')); return Number.isFinite(n) ? n : null; };
const dol01 = (x) => Math.floor(x * 10 + 1e-6) / 10;
export const ileKolorow = (n) => `${n} ${odmiana(n, 'kolor', 'kolory', 'kolorów')}`;

// ── Pliki ───────────────────────────────────────────────
/** Części logo → kolor z pliku; lista kolorów (największy najpierw) powstaje z nich. `na` = część leży na innej części. */
function zCzesci(czesci, nazwy = {}) {
  const kolory = [...new Set(Object.values(czesci))].map((hex) => ({ hex, nazwa: nazwy[hex] ?? nazwijKolor(hex), bialy: bialy(hex) })), ile = Map.groupBy(kolory, (k) => k.nazwa);
  for (const [nazwa, w] of ile) if (w.length > 1) w.forEach((k, i) => { k.nazwa = `${nazwa} ${i + 1}`; }); // „zielony 1”, „zielony 2”: inaczej nie wiadomo, o którym mowa
  return { czesci, kolory };
}
const svg = (nazwa, grafika, { barwy, nazwy, ...x } = {}) => ({ nazwa, typ: 'SVG', rodzaj: 'wektor', w: 30, h: 14, linia: 0.3, grafika, ...(GRAFIKI[grafika].na ? { na: GRAFIKI[grafika].na } : {}), ...zCzesci(barwy ?? GRAFIKI[grafika].czesci, nazwy), ...x });
const ZNAK_JPG = [{ hex: '#4A2F1D', nazwa: 'brązowy' }, { hex: '#046A38', nazwa: 'zielony' }]; // co zostaje z obrazka po usunięciu tła
export const WZORY = {
  kolor: svg('pod-lipa.svg', 'logo2'),
  szyld: svg('pod-lipa-szyld.svg', 'szyld', { linia: null }),
  biale: svg('pod-lipa-biale.svg', 'logo', { barwy: { logo: '#FFFFFF' }, linia: null }),
  wiosna: svg('pod-lipa-wiosna.svg', 'logo2', { barwy: { napis: '#4A2F1D', lisc: '#6CC800' } }),
  jesien: svg('pod-lipa-jesien.svg', 'logo2', { barwy: { napis: '#AF4B19', lisc: '#C84B00' }, nazwy: { '#AF4B19': 'rdzawy', '#C84B00': 'pomarańczowy' } }),
  stare: svg('pod-lipa-2019.svg', 'logo2', { barwy: { napis: '#4A2F1D', lisc: '#55A85B' }, zapisane: { '#55A85B': 'T514', '#4A2F1D': 'T390' } }),
  naBialym: svg('pod-lipa-na-bialym.svg', 'logoTlo', { oTlo: 'pytanie' }),
  dwa: svg('pod-lipa-dwie-wersje.svg', 'dwa', { h: 31, znaki: [{ nazwa: 'górne logo', grafika: 'szyld', linia: null }, { nazwa: 'dolne logo', grafika: 'logo2', linia: 0.3 }], oZnak: 'pytanie' }),
  mail: { nazwa: 'logo-z-maila.jpg', typ: 'JPG', rodzaj: 'raster', w: 30, h: 14, px: [480, 224], kolory: null, tlo: true, oTlo: 'zostaw', grafika: 'logo2', znak: ZNAK_JPG },
  duzyJpg: { nazwa: 'logo-duze.jpg', typ: 'JPG', rodzaj: 'raster', w: 30, h: 14, px: [2400, 1120], kolory: null, tlo: true, oTlo: 'pytanie', grafika: 'logo2', znak: ZNAK_JPG },
  naglowek: svg('podlipa.pl, logo z nagłówka', 'logo2'),
  podglad: { nazwa: 'podlipa.pl, obrazek dla Facebooka', typ: 'PNG', rodzaj: 'raster', w: 232, h: 100, px: [1200, 517], kolory: null, tlo: true, grafika: 'opaska' },
};
/** Własny plik klienta z podmienionymi kolorami (tylko zapis #rrggbb i #rgb – uproszczenie makiety). */
const TRESC = new Map();
function przemaluj(p, f) {
  if (!TRESC.has(p.adres)) TRESC.set(p.adres, new TextDecoder().decode(Uint8Array.from(atob(p.adres.split(',')[1]), (c) => c.charCodeAt(0))));
  const t = TRESC.get(p.adres).replace(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi, (x) => f(pelnyHex(x)) ?? x);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(t)}`;
}
const pelnyHex = (x) => (x.length === 4 ? '#' + [...x.slice(1)].map((c) => c + c).join('') : x).toUpperCase();
let nrMaski = 0;
/** Wnętrze logo w jego własnych jednostkach (w × h). `mapa`: część logo → kolor farby albo null (bez druku, widać produkt);
    'grawer' = sam kształt; bez mapy – kolory z pliku. */
function wnetrze(p, mapa) {
  const rys = (f) => (p.adres ? `<image href="${f && p.czesci ? przemaluj(p, f) : p.adres}" width="${p.w}" height="${p.h}" preserveAspectRatio="xMidYMid meet"/>`
    : `${p.tlo && p.grafika !== 'opaska' ? `<rect width="${p.w}" height="${p.h}" fill="#fff"/>` : ''}${p.oTlo === 'samoTlo' ? GRAFIKI[p.grafika].swiatla : ''}${GRAFIKI[p.grafika].svg(f ?? (p.czesci && ((id) => p.czesci[id])))}`);
  if (mapa === 'grawer') return `<g filter="url(#nd-grawer)">${rys()}</g>`;
  if (!mapa) return rys();
  if (!Object.values(mapa).includes(null)) return rys((id) => mapa[id]);
  const id = `nd-m${nrMaski++}`, spod = Object.values(mapa).find(Boolean); // wycięta część ma pod maską kolor tego, na czym leży, więc na krawędzi nie zostaje obwódka
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${p.w}" height="${p.h}">${rys((x) => (mapa[x] ? '#FFFFFF' : '#000000'))}</mask><g mask="url(#${id})">${rys((x) => mapa[x] ?? mapa[p.na?.[x]] ?? spod)}</g>`;
}
/** Kolor graweru: ślad lasera w materiale, jaśniejszy albo ciemniejszy od produktu. */
export const FILTR = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="nd-grawer" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 .55  0 0 0 0 .55  0 0 0 0 .57  0 0 0 1 0"/></filter></svg>`;
export const miniatura = (p, mapa = null, klasa = '') => { const ciemne = p.kolory?.every((k) => k.bialy), o = ciemne ? p.h * 0.1 : 0; return `<svg class="nd-mini-logo${ciemne ? ' ciemne' : ''}${klasa}" viewBox="${-o} ${-o} ${p.w + 2 * o} ${p.h + 2 * o}" role="img" aria-label="Logo z pliku ${esc(p.nazwa)}">${wnetrze(p, mapa)}</svg>`; };
/** Kawałek z literami w powiększeniu, na tle produktu: tu widać, co zostaje z bieli po usunięciu tła. */
export const zblizenie = (p, tlo) => `<svg class="fk-zblizenie" preserveAspectRatio="xMidYMid slice" viewBox="${p.w * 0.37} ${p.h * 0.17} ${p.w * 0.42} ${p.h * 0.75}" role="img" aria-label="Litery w powiększeniu"><rect width="100%" height="100%" x="${p.w * 0.37}" y="${p.h * 0.17}" fill="${tlo}"/>${wnetrze(p)}</svg>`;
/** „dwa logo”: tyle, ile robot znalazł w pliku. */
export const ileLogo = (p) => `${{ 2: 'dwa', 3: 'trzy', 4: 'cztery' }[p.znaki.length]} logo`;
export const opisPliku = (p) => `${p.typ}, ${p.oZnak === 'pytanie' ? `${ileLogo(p)} w środku` : p.kolory ? ileKolorow(p.kolory.length) : p.farbaNie ? { przejscie: 'przejście kolorów', przezrocze: 'półprzezroczyste części', duzo: `${p.ileKolorow} kolorów`, obrazek: 'obrazek w środku' }[p.farbaNie] : `${p.px[0]}\u00A0×\u00A0${p.px[1]}\u00A0px`}`;

// ── Geometria (mm) ──────────────────────────────────────
export const prop = (p) => p.w / p.h;
/** Prostokąt obejmujący logo po obrocie. */
export function obrys(n, p) {
  const h = n.szer / prop(p), r = n.kat * Math.PI / 180, c = Math.abs(Math.cos(r)), s = Math.abs(Math.sin(r));
  const bw = n.szer * c + h * s, bh = n.szer * s + h * c;
  return { x: n.cx - bw / 2, y: n.cy - bh / 2, w: bw, h: bh, wys: h };
}
export function rogi(n, p) {
  const h = n.szer / prop(p), r = n.kat * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const x = a * n.szer / 2, y = b * h / 2; return { x: n.cx + x * c - y * s, y: n.cy + x * s + y * c }; });
}
const TOL = 1e-6; // logo nigdy nie wychodzi poza pole; zaokrąglamy zawsze w dół
export function wPolu(n, p, m) {
  return rogi(n, p).every(({ x, y }) => (m.ksztalt === 'elipsa'
    ? ((x - m.W / 2) / (m.W / 2 + TOL)) ** 2 + ((y - m.H / 2) / (m.H / 2 + TOL)) ** 2 <= 1
    : x >= -TOL && y >= -TOL && x <= m.W + TOL && y <= m.H + TOL));
}
/** Największe t z [0,1], dla którego `ok(t)`; zakładamy ok(0). */
function polow(ok) { if (ok(1)) return 1; let a = 0, b = 1; for (let i = 0; i < 40; i++) { const s = (a + b) / 2; if (ok(s)) a = s; else b = s; } return a; }
export function najwieksza(p, m, kat = 0) {
  const max = Math.hypot(m.W, m.H) * 2;
  return Math.max(0.1, dol01(max * polow((t) => wPolu({ cx: m.W / 2, cy: m.H / 2, szer: Math.max(0.01, max * t), kat }, p, m))));
}
/** Zdjęcie pokazuje naczynie z trzech stron. `sylw` = wiersze [y, brzegi trzech widoków] w px zdjęcia. */
export const dookola = (m) => Boolean(m.sylw);
/** Ile mm nadruku widać naraz z jednej strony: ćwierć szerokości zdjęcia z trzema widokami (zmierzone: 80 mm na kubku, 63–83 mm na stożku). */
export const jednaStrona = (m) => (m.sylw ? dol01(m.wym[0] / 4 * m.W / m.px.szer) : null);
/** Największa szerokość logo widocznego w całości z jednej strony, z małym zapasem. */
export function naJednaStrone(p, m, kat = 0) { const o = obrys({ cx: 0, cy: 0, szer: 100, kat }, p); return Math.min(najwieksza(p, m, kat), dol01(jednaStrona(m) * 0.95 * 100 / o.w)); }
/** Granice widoków na polu w mm, do linii na siatce. */
export const graniceWidokow = (m) => (m.sylw ? [[2, 3], [4, 5]].map(([a, b]) => ((m.sylw[0][a] + m.sylw[0][b]) / 2 - m.px.x) * m.W / m.px.szer).filter((x) => x > 0 && x < m.W) : []);
/** Wstawienie: środek pola, największy rozmiar. Dookoła: tyle, ile widać z jednej strony. Zwykły obrazek w pełnym kolorze: tyle, ile wyjdzie ostro. */
export function wstaw(p, m, kat = 0, t = null) {
  const max = dookola(m) ? naJednaStrone(p, m, kat) : najwieksza(p, m, kat), ostro = t && t.klasa === 'pelnyKolor' && p.rodzaj === 'raster' ? Math.max(5, dol01(p.px[0] / 300 * 25.4)) : Infinity;
  return { cx: m.W / 2, cy: m.H / 2, szer: Math.min(max, ostro), kat };
}
/** Ta sama wielkość, najbliższe miejsce, w którym logo mieści się w polu; za duże logo – zmniejszone. */
export function domiesc(n, p, m) {
  let q = { ...n, szer: Math.min(Math.max(1, n.szer), najwieksza(p, m, n.kat)) };
  if (m.ksztalt !== 'elipsa') {
    const o = obrys(q, p);
    q.cx = Math.min(Math.max(q.cx, o.w / 2), m.W - o.w / 2); q.cy = Math.min(Math.max(q.cy, o.h / 2), m.H - o.h / 2);
    if (o.w > m.W) q.cx = m.W / 2; if (o.h > m.H) q.cy = m.H / 2;
    return q;
  }
  const s = { x: m.W / 2, y: m.H / 2 };
  const t = polow((u) => wPolu({ ...q, cx: s.x + (q.cx - s.x) * u, cy: s.y + (q.cy - s.y) * u }, p, m));
  return { ...q, cx: s.x + (q.cx - s.x) * t, cy: s.y + (q.cy - s.y) * t };
}
/** Skalowanie za róg: przeciwległy róg stoi w miejscu, a rozmiar rośnie najwyżej do krawędzi pola. */
export function skalujOdRogu(n, p, m, rog, cel) {
  const R = rogi(n, p), A = R[(rog + 2) % 4], P = R[rog];
  const dx = P.x - A.x, dy = P.y - A.y, d2 = dx * dx + dy * dy;
  const chce = Math.max(1 / n.szer, ((cel.x - A.x) * dx + (cel.y - A.y) * dy) / d2);
  const ust = (r) => ({ ...n, szer: n.szer * r, cx: A.x + (n.cx - A.x) * r, cy: A.y + (n.cy - A.y) * r });
  if (chce <= 1) return ust(chce);
  return ust(1 + (chce - 1) * polow((t) => wPolu(ust(1 + (chce - 1) * t), p, m)));
}

/** Kontrast dwóch kolorów jak w WCAG: 1 = nie do odróżnienia. */
function kontrast(a, b) {
  const L = (hex) => { const [r, g, u] = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * u; };
  const x = L(a), y = L(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
/** Na jasnym produkcie barwna farba odcina się samą barwą: limonkowy liść na białym kubku widać mimo podobnej jasności. */
export const widac = (hex, m) => { if (!m.tlo || kontrast(hex, m.tlo) >= 2) return true; const a = lab(hex), b = lab(m.tlo); return b.l > 60 && kontrast(hex, m.tlo) >= 1.35 && Math.hypot(a.a - b.a, a.b - b.b) >= 45; };

// ── Farby w nadruku ─────────────────────────────────────
/** Która zasada koloru działa przy technice. Jawna lista, bo sama klasa techniki nie wystarcza. */
const ZASADY = { 'Kalka ceramiczna': 'niepewne', Haft: 'niepewne', 'Transfer odblaskowy': 'folia' };
export const zasada = (t) => ZASADY[t.nazwa] ?? (t.klasa === 'bezFarby' ? 'bez' : t.klasa === 'pelnyKolor' || t.maxKolory === 0 ? 'pelny' : 'numery');
const FOLIA = '#C3C7CC', SLAD = '#8C8C91'; // srebrna folia i ślad lasera na podglądzie
/** Farba koloru z pliku; bez wzornika nie ma numeru, ale farba i tak się liczy. */
const kodKoloru = (p, hex) => p.farby?.[hex]?.kod ?? `?${hex}`;
export const farbaKodu = (kod) => (kod[0] === '?' ? { kod, hex: kod.slice(1), nazwa: nazwijKolor(kod.slice(1)), bezNumeru: true } : { ...farba(kod), nazwa: etykieta(kod) });
/** Wersję druku (jedna farba) i wersję kształtu (grawer, folia) pamiętamy osobno: wybór przy grawerze nie może po cichu zmienić późniejszego druku. */
export const poleWersji = (t) => (zasada(t) === 'numery' ? 'wyjatek' : 'ksztalt');
/** Porównanie bez daty zgody. */
export const bezDaty = (x) => JSON.stringify(x ?? 0, (k, v) => (k === 'kiedy' ? undefined : v));
/** Wersja jednokolorowa pamięta kolor z karty, a nie numer. Numer zmieniony na karcie albo dobrany później trafia więc i tu. */
const kodWersji = (p, w) => (w.zHex ? kodKoloru(p, w.zHex) : w.kod);
/** Co naprawdę się wydrukuje: liczone za każdym razem z karty farb pliku, wybranej wersji i koloru produktu. */
export function rozpiska(p, t, m, n = {}) {
  const w = { z: zasada(t), farby: [], mapa: null, biel: null, wyjatek: null, nic: null };
  if (!p?.czesci || !['numery', 'folia', 'bez'].includes(w.z)) return w;
  const cz = Object.entries(p.czesci), zap = n[poleWersji(t)], wyj = zap?.plik === p.id ? { ...zap, kod: kodWersji(p, zap) } : null, jeden = p.kolory.length === 1, jednym = (x, k) => Object.fromEntries(cz.map(([id]) => [id, !x || x.czesci[id] ? k : null]));
  w.wyjatek = wyj;
  if (w.z === 'folia') { w.mapa = wyj || jeden ? jednym(wyj, FOLIA) : null; w.czeka = !w.mapa; return w; }
  // laser nie zna kolorów: gdy części leżą na sobie, bez prześwitów zostałaby sama plama, więc robot od razu bierze wersję z prześwitami
  if (w.z === 'bez') { w.domyslna = wyj ? null : wersje(p, m).find((x) => x.id === 'przeswity') ?? null; w.plama = !wyj && !w.domyslna && Boolean(p.adres) && !jeden; w.mapa = wyj || w.domyslna ? jednym(wyj ?? w.domyslna, SLAD) : null; return w; }
  const drukBieli = n.biel?.kolor === m.produkt ? n.biel.druk : m.biel !== 'bialy';
  const kody = cz.map(([id, hex]) => [id, wyj ? (wyj.czesci[id] ? wyj.kod : null) : bialy(hex) && !drukBieli ? null : kodKoloru(p, hex)]);
  w.mapa = Object.fromEntries(kody.map(([id, k]) => [id, k && farbaKodu(k).hex]));
  w.farby = [...new Set(kody.map(([, k]) => k).filter(Boolean))].map(farbaKodu);
  if (!wyj && p.kolory.some((k) => k.bialy)) w.biel = { druk: drukBieli, mozna: m.biel !== 'kolorowy' };
  if (m.biel === 'bialy' && (wyj ? wyj.kod === 'biala' : jeden && p.kolory[0].bialy)) w.nic = 'bialy'; else if (!w.farby.length) w.nic = 'nic';
  return w;
}
/** Farby, które zleją się z produktem. Część leżąca na innej wydrukowanej części nie dotyka produktu, więc się nie liczy.
    Biel na jasnym produkcie też nie, o ile logo niesie inna farba. */
export function slabeKolory(p, t, m, n = {}) {
  if (!m.tlo || zasada(t) === 'bez') return [];
  if (!p.czesci) return p.tlo ? [] : (p.znak ?? []).filter((k) => !widac(k.hex, m));
  const r = rozpiska(p, t, m, n), w = [], kolor = (id) => (r.mapa ? r.mapa[id] : r.z === 'folia' ? FOLIA : p.czesci[id]), pomijamBiel = m.biel !== 'kolorowy' && Object.keys(p.czesci).some((id) => kolor(id) && !bialy(kolor(id)));
  for (const [id, hex] of Object.entries(p.czesci)) {
    const k = kolor(id), pod = p.na?.[id];
    if (!k || (pomijamBiel && bialy(k)) || widac(k, m) || (pod && kolor(pod))) continue;
    const nazwa = r.wyjatek ? (r.wyjatek.kod ? farbaKodu(r.wyjatek.kod).nazwa : '') : p.kolory.find((x) => x.hex === hex).nazwa; if (!w.some((x) => x.nazwa === nazwa)) w.push({ hex: k, nazwa });
  }
  return w;
}
/** Z produktem zlewa się tylko płyta pod znakiem, a wszystko, co na niej leży, odcina się wyraźnie: znak zostaje czytelny, więc ostrzegamy spokojniej. */
export function ginieSamaPlyta(p, t, m, n = {}) {
  if (!p.czesci || !m.tlo) return false;
  const r = rozpiska(p, t, m, n), kolor = (id) => (r.mapa ? r.mapa[id] : p.czesci[id]), id_ = Object.keys(p.czesci).filter(kolor), gina = id_.filter((id) => !widac(kolor(id), m) && !(p.na?.[id] && kolor(p.na[id])));
  return gina.length > 0 && gina.every((id) => { const na = id_.filter((x) => p.na?.[x] === id); return na.length > 0 && na.every((x) => kontrast(kolor(x), m.tlo) >= 3); });
}
/** To samo zdanie w kafelku przed wyborem logo i przy nadruku po nim; '' = nie chodzi o samą płytę. */
export const oPlycie = (p, t, m, n) => (zasada(t) !== 'folia' && ginieSamaPlyta(p, t, m, n) ? `tło logo ${slabeKolory(p, t, m, n).every((k) => niewidoczna(k.hex, m)) ? 'zleje się z produktem' : 'będzie słabo widać'}, ale reszta zostanie czytelna.` : '');
const ktoreCzesci = (cz) => Object.keys(cz).filter((id) => cz[id]).sort().join();
export const taSamaWersja = (a, b) => ktoreCzesci(a.czesci) === ktoreCzesci(b.czesci);
/** Wersje w jednej farbie: najwyżej trzy różne, najpierw te bez ostrzeżenia. Wersji, z której zostałaby sama plama, nie pokazujemy wcale. */
export function wersje(p, m) {
  const cz = Object.keys(p.czesci), glebokosc = (id) => (p.na?.[id] ? glebokosc(p.na[id]) + 1 : 0), pod = cz.filter((id) => !p.na?.[id]), dzieci = pod.length < cz.length, plyta = dzieci && pod.length === 1 ? pod[0] : null;
  const jasny = m.biel !== 'kolorowy' || lab(m.tlo).l > 60, w = [];
  const daj = (id, nazwa, krotko, zestaw, ostrzez = '') => { if (zestaw.length && w.length < 3 && !w.some((x) => x.zestaw.join() === zestaw.join())) w.push({ id, nazwa, krotko, zestaw, ostrzez, czesci: Object.fromEntries(cz.map((x) => [x, zestaw.includes(x)])) }); };
  const przeswity = () => { if (dzieci) daj('przeswity', 'Z prześwitami', 'z prześwitami', cz.filter((id) => glebokosc(id) % 2 === 0)); }, znak = () => { if (plyta) daj('znak', 'Samo logo bez tła', 'samo logo bez tła', cz.filter((id) => id !== plyta)); };
  if (plyta && jasny && bialy(p.czesci[plyta])) znak();
  if (jasny) przeswity(); znak();
  const czesc = cz.filter((id) => (lab(p.czesci[id]).l < 55) === jasny), zgubione = cz.some((id) => !czesc.includes(id) && !p.na?.[id] && !czesc.some((x) => p.na?.[x] === id));
  if (!plyta && czesc.length < cz.length) daj('czesc', jasny ? 'Tylko ciemne części' : 'Tylko jasne części', jasny ? 'tylko ciemne części' : 'tylko jasne części', czesc, zgubione ? 'Zniknie część logo.' : '');
  przeswity();
  if (!plyta) daj('pelna', 'Całe logo', 'całe logo', cz, dzieci || (p.adres && cz.length > 1) ? 'Logo może zlać się w jedną plamę.' : ''); // przy pliku klienta makieta nie wie, co na czym leży
  return w.sort((a, b) => Boolean(a.ostrzez) - Boolean(b.ostrzez));
}
/** Farby do wersji jednokolorowej. Na ciemnym produkcie pierwsza jest biała. `slabo` = widać ją słabo, więc stoi na końcu; niewidocznych nie ma. */
export function farbyWersji(p, m) {
  const zKarty = Object.values(p.czesci).filter((h) => !bialy(h)).map((h) => ({ zHex: h, ...farbaKodu(kodKoloru(p, h)) })), ciemny = m.biel === 'kolorowy' && lab(m.tlo).l <= 60, B = farbaKodu('biala'), C = farbaKodu('czarna');
  return (ciemny ? [B, ...zKarty, C] : [...zKarty, C, B]).filter((f, i, a) => a.findIndex((x) => x.kod === f.kod) === i).map((f) => ({ ...f, slabo: !widac(f.hex, m) }))
    .filter((f) => !f.slabo || (f.zHex && !niewidoczna(f.hex, m))).filter((f) => f.kod !== 'biala' || m.biel !== 'bialy').sort((a, b) => a.slabo - b.slabo || (BRAK ? Boolean(a.bezNumeru) - Boolean(b.bezNumeru) : 0)); // bez wzornika pierwsza jest farba, którą da się zamówić
}
export const niewidoczna = (hex, m) => Boolean(m.tlo) && kontrast(hex, m.tlo) < 1.2;
export const wyjatekZ = (p, w, f) => ({ plik: p.id, wersja: w.id, krotko: w.krotko, czesci: w.czesci, ...(f?.zHex ? { zHex: f.zHex } : f ? { kod: f.kod } : {}), kiedy: new Date().toISOString() });
/** „2 farby: T514, T390” – to samo zdanie w koszyku i w edytorze. */
export function opisFarb(r, kolory) {
  if (r.z === 'bez') return r.mapa ? `bez koloru, ${(r.wyjatek ?? r.domyslna).krotko}` : ''; if (r.z === 'pelny') return 'pełny kolor'; if (r.z === 'folia') return r.wyjatek ? `kolor folii, ${r.wyjatek.krotko}` : 'kolor folii'; if (r.z === 'niepewne' || !r.mapa) return ileKolorow(kolory);
  if (!r.farby.length) return 'bez farby';
  const ile = `${r.farby.length} ${odmiana(r.farby.length, 'farba', 'farby', 'farb')}`;
  return `${ile}: ${r.farby.map((f) => f.nazwa).join(', ')}${r.wyjatek ? `, ${r.wyjatek.krotko}` : ''}`;
}
// ── Sprawdzenie pliku (reguły jak w silniku) ────────────
/** Cieńsza linia potrafi zniknąć w druku. Wartość do potwierdzenia z drukarnią. */
const MIN_LINIA = 0.15;
const mmk2 = (v) => String(Math.round(v * 100) / 100).replace('.', ',');
const lista = (a) => (a.length < 2 ? a[0] : `${a.slice(0, -1).join(', ')} i ${a.at(-1)}`);
/** zle – blokują zapis; ryzyko – wolno zapisać, ale klient ma o tym wiedzieć także w koszyku; uwagi – informacje. */
export function sprawdz(p, t, m, n) {
  const zle = [], ryzyko = [], uwagi = [], dobrze = [], { szer } = n;
  if (!p) return { zle, ryzyko, uwagi, dobrze, kolory: 1, farby: rozpiska(null, t, m) };
  const r = rozpiska(p, t, m, n);
  const wys = szer / prop(p), raster = p.rodzaj === 'raster', blad = (kod, tekst) => zle.push({ kod, tekst });
  const jaki = p.osadzony ? `W pliku ${p.nazwa} siedzi zwykły obrazek.` : `Plik ${p.nazwa} to zwykły obrazek.`;
  if (p.tekst) blad('plik', 'W pliku jest tekst zapisany czcionką. Bez niej wydruk wyglądałby inaczej niż podgląd. Zamień tekst na krzywe, czyli na zwykłe kształty, i wgraj plik jeszcze raz. W Illustratorze: „Tekst → Utwórz kontury”, w Inkscape: „Ścieżka → Obiekt w ścieżkę”, w CorelDRAW: „Obiekt → Konwertuj na krzywe”.');
  // pełny kolor obiecujemy tylko tam, gdzie ten produkt taki druk ma
  const wyjscie = (jaka) => (m.maPelny ? `Na tym produkcie wydrukujemy je w pełnym kolorze, inną techniką. Możesz też wgrać wersję ${jaka}.` : `Na tym produkcie nie ma druku w pełnym kolorze. Wgraj wersję ${jaka}${m.maGrawer ? ' albo wybierz grawer, bo tam liczy się tylko kształt' : ''}.`);
  const wektor = () => {
    dobrze.push('Plik wektorowy, ostry w każdym rozmiarze');
    if (p.linia == null) { uwagi.push('Obejrzyj drobne elementy na podglądzie. Bardzo cienkie linie potrafią zniknąć w druku.'); return; }
    const l = p.linia * szer / p.w;
    if (l < MIN_LINIA - 1e-6) ryzyko.push({ kod: 'linia', krotko: 'logo jest bardzo małe', tekst: `Najcieńsza linia w logo będzie miała ${l < 0.1 ? 'mniej niż 0,1' : mmk(l)} mm. Tak cienkie linie potrafią zniknąć, więc powiększ logo, jeśli się da.` });
    else dobrze.push(`Cienkie linie wyjdą wyraźnie, najcieńsza będzie miała ${mmk2(l)} mm`);
  };
  if (wys < 3 || szer < 5) ryzyko.push({ kod: 'male', krotko: 'logo jest bardzo małe', tekst: `Logo ma tylko ${mmk(szer)} × ${mmk(wys)} mm. Z daleka nikt go nie przeczyta.` });
  else { const mx = najwieksza(p, m); if (mx >= 60 && szer < mx * 0.2) ryzyko.push({ kod: 'drobne', krotko: 'logo bardzo małe jak na to miejsce', tekst: `Logo ma ${mmk(szer / 10)} cm szerokości, a zmieści się tu do ${mmk(Math.floor(mx / 10))} cm. Z kilku kroków trudno będzie je przeczytać.` }); }
  if (t.klasa === 'farby') {
    if (raster) blad('technika', `${jaki} Ta technika nakłada każdy kolor osobną farbą i potrzebuje pliku wektorowego (SVG), czyli takiego, który po powiększeniu zostaje ostry. Zwykle ma go grafik, który projektował logo.`);
    else { if (p.farbaNie) blad('kolory', p.farbaNie === 'przejscie' ? `To logo ma płynne przejście kolorów, a farby kładziemy osobno, jedna obok drugiej. ${wyjscie('bez przejścia')}` : p.farbaNie === 'przezrocze' ? `W tym logo są półprzezroczyste części, a farba zawsze kryje w całości. ${wyjscie('bez przezroczystości')}` : `To logo ma ${p.ileKolorow} kolorów, a farbą drukujemy najwyżej kilka. ${wyjscie('z mniejszą liczbą kolorów')}`); wektor(); }
  } else if (t.klasa === 'bezFarby') {
    if (raster) blad('technika', `${jaki} Laser wycina kształt po liniach, więc potrzebuje pliku wektorowego (SVG). Zwykle ma go grafik, który projektował logo.`);
    else { if (p.kolory?.length > 1 || p.farbaNie) uwagi.push('Ta technika nie nanosi kolorów: logo wyjdzie jako kształt w kolorze materiału.'); wektor(); }
    if (r.plama) ryzyko.push({ kod: 'plama', krotko: 'logo może zlać się w plamę', tekst: 'Laser nie zna kolorów. Jeśli części logo leżą jedna na drugiej, zostanie z nich jedna plama. Obejrzyj podgląd i wybierz wersję, która dobrze wygląda.' });
  } else if (t.klasa === 'pelnyKolor') {
    if (raster) {
      const dpi = p.px[0] / (szer / 25.4), maks = p.px[0] / 300 * 25.4;
      if (dpi < 300 - 1e-6) blad('rozmiar', `Na ${mmk(szer)} × ${mmk(wys)} mm ten plik ma za mało pikseli. Ostro wydrukujemy go najwyżej w rozmiarze ${mmk(dol01(maks))} × ${mmk(dol01(maks / prop(p)))} mm.`);
      else dobrze.push(`Plik wystarczy na ostry wydruk w tym rozmiarze (${Math.floor(dpi)} dpi, potrzeba 300)`);
      if (p.tlo && m.tlo && kontrast('#FFFFFF', m.tlo) > 1.5) ryzyko.push({ kod: 'prostokat', krotko: 'logo w białym prostokącie', tekst: p.oTlo ? 'To logo ma białe tło, więc na tym produkcie wyjdzie w białym prostokącie. Tło możesz usunąć.' : 'Plik nie ma przezroczystego tła, więc logo wyjdzie w białym prostokącie. Bez tła będzie w SVG albo w PNG z przezroczystością.' });
      else if (p.tlo) uwagi.push('Plik nie ma przezroczystego tła, więc na kolorowym produkcie logo wyjdzie w prostokącie. Bez tła będzie w SVG albo w PNG z przezroczystością.');
    } else dobrze.push('Plik wektorowy, ostry w każdym rozmiarze');
  } else if (!raster) wektor();
  if (r.nic === 'bialy') blad('bialy', 'Nikt go nie zobaczy. Wydrukuj logo ciemniejszą farbą, zmień kolor produktu albo użyj innego pliku.');
  else if (r.z === 'pelny' && m.biel === 'bialy' && p.kolory?.every((k) => k.bialy)) blad('bialy', 'Nikt go nie zobaczy. Zmień kolor produktu, użyj innego pliku albo wydrukuj logo jedną ciemną farbą.');
  else if (r.nic) blad('nic', 'W tej wersji nic się nie wydrukuje. Dodaj białą farbę albo wydrukuj logo jedną, ciemniejszą.');
  const slabe = zle.some((x) => x.kod === 'bialy') ? [] : slabeKolory(p, t, m, n).map((k) => k.nazwa);
  const plyta = slabe.length ? oPlycie(p, t, m, n) : '';
  if (plyta) uwagi.push(plyta[0].toUpperCase() + plyta.slice(1));
  else if (slabe.length) {
    const kto = r.z === 'folia' ? 'Srebrna folia będzie na tym produkcie słabo widoczna.' : r.wyjatek ? `Farba ${slabe[0]} będzie na tym produkcie słabo widoczna.` : slabe.length > 1 ? `Winne są ${lista(slabe)}: na tym produkcie będą słabo widoczne.` : `Winny jest ${slabe[0]}: na tym produkcie będzie słabo widoczny.`;
    ryzyko.unshift({ kod: 'kontrast', krotko: 'logo będzie słabo widać', tekst: `${kto}${r.z === 'folia' ? ' Zmień technikę albo kolor produktu.' : r.z !== 'numery' ? ' Zmień kolor produktu albo użyj innego pliku.' : r.wyjatek ? ' Wybierz ciemniejszą albo jaśniejszą, taką, która odcina się od produktu.' : ' Wydrukuj logo jedną, dobrze widoczną farbą albo użyj innego pliku.'}` });
  }
  if (!raster && wys >= 3 && wys < 10) uwagi.push(`Logo będzie miało ${mmk(wys)} mm wysokości. Jeśli jest w nim drobny napis, porównaj go z monetą na rysunku pola.`);
  // do ceny i do limitu idzie liczba farb, które trafią na produkt, a nie liczba kolorów w pliku
  const kolory = r.z === 'numery' && r.mapa ? Math.max(1, r.farby.length) : r.z === 'niepewne' ? p.kolory?.length ?? 1 : 1, farb = (k) => `${k} ${odmiana(k, 'farbę', 'farby', 'farb')}`;
  if (p.oZnak === 'pytanie') return { zle: zle.filter((x) => ['plik', 'technika'].includes(x.kod)), ryzyko: [], uwagi: [], dobrze, kolory, farby: r, dpiMaks: null }; // najpierw wybór logo z pliku: blokada kolorów, rozmiar i rady mogą zniknąć razem z drugim logo
  if (r.czeka) blad('kolory', `Twoje logo ma ${ileKolorow(p.kolory.length)}, a folia odblaskowa tylko jeden. Wybierz wersję logo, która dobrze wygląda w jednym kolorze.`);
  else if (r.z === 'numery' && r.mapa) {
    if (kolory > t.maxKolory) blad('kolory', `Ta technika przyjmuje ${t.maxKolory === 1 ? 'tylko jedną farbę' : `najwyżej ${t.maxKolory} ${odmiana(t.maxKolory, 'farbę', 'farby', 'farb')}`}, a Twoje logo potrzebuje ${{ 2: 'dwóch', 3: 'trzech', 4: 'czterech' }[kolory] ?? kolory}. Wydrukuj je jedną farbą albo zmień technikę nadruku.`);
    else if (!r.nic) dobrze.push(t.maxKolory === 1 ? 'Jedna farba, tyle ta technika przyjmuje' : `Farb w tym nadruku: ${kolory}, ta technika przyjmie do\u00A0${t.maxKolory}`);
  }
  if (!zle.length) dobrze.push('Logo mieści się w polu, proporcje bez zmian');
  return { zle, ryzyko, uwagi, dobrze, kolory, farby: r, dpiMaks: raster ? dol01(p.px[0] / 300 * 25.4) : null };
}
/** Krótki powód przy technice, która nie przyjmie pliku; null = przyjmie. */
export function czemuNie(p, t, m, n) {
  const o = p && sprawdz(p, t, m, n), z = o?.zle.find((x) => x.kod !== 'rozmiar'); if (!z) return null;
  const powod = { kolory: () => (p.farbaNie ? (m.maPelny ? 'to logo wejdzie tylko w pełnym kolorze' : { przejscie: 'logo ma przejście kolorów', przezrocze: 'logo ma półprzezroczyste części' }[p.farbaNie] ?? 'logo ma za dużo kolorów') : o.farby.z === 'folia' ? `folia ma jeden kolor, a logo ${p.kolory.length}` : `wejdzie ${t.maxKolory} ${odmiana(t.maxKolory, 'farba', 'farby', 'farb')}, a logo ma ${ileKolorow(p.kolory.length)}`), plik: () => 'plik wymaga poprawki', bialy: () => 'białe logo na białym produkcie', nic: () => 'nic się nie wydrukuje' }[z.kod];
  return powod ? powod() : 'potrzebny plik SVG';
}
/** Czy technika w ogóle przyjmie ten plik (za mały rozmiar w pikselach da się naprawić zmniejszeniem). */
export const pasuje = (p, t, m, n) => sprawdz(p, t, m, n).zle.every((z) => z.kod === 'rozmiar');

// ── Stan makiety (pamięć karty przeglądarki) ────────────
const WSZYSTKIE = D.pozycje.flatMap((p, i) => p.sloty.map((_, s) => `${i}-${s}`));
/** Nadruki pozycji, które są w koszyku. */
export const numery = (S) => WSZYSTKIE.filter((n) => !S.usuniete.includes(Number(n.split('-')[0])));
export const nakladNr = (S, i) => S.naklady[i] ?? D.pozycje[i].naklad;
const start = (i, s) => ({ m: D.pozycje[i].sloty[s].m, t: D.pozycje[i].sloty[s].t, plik: null, stan: 'brak' });
export function stanPoczatkowy(tryb = 'praca') {
  const S = ubierz({ tryb, zrodlo: { brak: 'brak', awaria: 'awaria' }[tryb] ?? 'jest', kolory: {}, pliki: {}, kolejnosc: [], naklady: {}, usuniete: [], nadruki: Object.fromEntries(WSZYSTKIE.map((n) => { const [i, s] = n.split('-').map(Number); return [n, start(i, s)]; })) });
  if (tryb === 'pierwszy') return S;
  const { pliki, nadruki, bez = [], kolory = {} } = SYTUACJE[tryb] ?? SYTUACJE.praca;
  S.kolory = { ...kolory }; ubierz(S);
  for (const id of pliki) dodajPlik(S, id, WZORY[id]);
  S.usuniete = [...bez];
  for (const [nr, [plik, stan, m, t, wersja]] of Object.entries(nadruki)) {
    const n = Object.assign(S.nadruki[nr], { plik, stan }, m === undefined ? {} : { m, t }), p = S.pliki[plik], pole = miejsceNr(S, nr);
    Object.assign(n, wstaw(p, pole, 0, technikaNr(S, nr)));
    if (wersja) n[poleWersji(technikaNr(S, nr))] = wyjatekZ(p, wersje(p, pole).find((w) => w.id === wersja), farbyWersji(p, pole)[0]);
  }
  return S;
}
/** Sytuacje do obejrzenia: pliki na półce i nadruki [plik, stan, miejsce, technika, wersja jednokolorowa]. `bez` = produkty usunięte z koszyka. */
const SYTUACJE = {
  praca: { pliki: ['kolor', 'szyld', 'mail'], nadruki: { '0-0': ['kolor', 'gotowy'], '1-0': ['kolor', 'auto'], '2-0': ['kolor', 'auto'], '3-0': ['mail', 'auto'], '4-0': ['szyld', 'gotowy', 0, 'P4'], '4-1': ['kolor', 'auto'] } },
  roznica: { pliki: ['wiosna'], bez: [1], kolory: { 3: 'Biały' }, nadruki: { '0-0': ['wiosna', 'gotowy'], '2-0': ['wiosna', 'gotowy', 0, 'P2'], '3-0': ['wiosna', 'auto', 0, 'S1'], '4-0': ['wiosna', 'gotowy', 0, 'P4'], '4-1': ['wiosna', 'auto'] } },
  para: { pliki: ['jesien'], bez: [1, 3], nadruki: { '0-0': ['jesien', 'gotowy'], '2-0': ['jesien', 'gotowy', 0, 'P2'], '4-0': ['jesien', 'gotowy', 0, 'P4'], '4-1': ['jesien', 'auto'] } },
  numer: { pliki: ['stare'], bez: [1, 3], nadruki: { '0-0': ['stare', 'gotowy'], '2-0': ['stare', 'gotowy', 0, 'P2'], '4-0': ['stare', 'gotowy', 0, 'P4'], '4-1': ['stare', 'auto'] } },
  mniej: { pliki: ['szyld'], nadruki: { '0-0': ['szyld', 'auto', 0, 'RS6'], '1-0': ['szyld', 'auto', 1, 'RS3'], '2-0': ['szyld', 'auto', 0, 'P2'], '3-0': ['szyld', 'auto', 0, 'TR'], '4-0': ['szyld', 'gotowy', 0, 'P4'], '4-1': ['szyld', 'auto'] } },
  biel: { pliki: ['biale', 'szyld'], bez: [1], nadruki: { '0-0': ['szyld', 'gotowy'], '2-0': ['szyld', 'gotowy', 3, 'P2'], '3-0': ['biale', 'gotowy', 0, 'S1'], '4-0': ['biale', 'auto', 0, 'P4'], '4-1': ['biale', 'auto'] } },
  tlo: { pliki: ['naBialym', 'duzyJpg'], bez: [2], nadruki: { '0-0': ['naBialym', 'gotowy'], '1-0': ['duzyJpg', 'auto'], '3-0': ['naBialym', 'auto', 0, 'S1'], '4-0': ['naBialym', 'gotowy', 0, 'P4'], '4-1': ['naBialym', 'auto'] } },
  dwa: { pliki: ['dwa'], bez: [1], nadruki: { '0-0': ['dwa', 'auto', 0, 'RS6'], '2-0': ['dwa', 'gotowy', 0, 'P2'], '3-0': ['dwa', 'auto', 0, 'S1'], '4-0': ['dwa', 'gotowy', 0, 'P4'], '4-1': ['dwa', 'auto'] } },
};
SYTUACJE.brak = SYTUACJE.awaria = { pliki: ['kolor', 'biale'], bez: [1], nadruki: { '0-0': ['kolor', 'gotowy'], '2-0': ['kolor', 'gotowy', 0, 'P2'], '3-0': ['biale', 'gotowy', 0, 'S1'], '4-0': ['kolor', 'gotowy', 0, 'P4'], '4-1': ['kolor', 'auto'] } };
export function wczytaj() { try { const s = JSON.parse(sessionStorage.getItem(PAMIEC)); if (s && WSZYSTKIE.every((n) => s.nadruki[n])) return ubierz(s); } catch { /* brak zapisu */ } return stanPoczatkowy(); }

// ── Karta farb pliku ────────────────────────────────────
/** Nowy plik w koszyku: robot dobiera farby, a kolor znany z innego logo dostaje ten sam numer. */
export function dodajPlik(S, id, wzor) {
  const p = S.pliki[id] = { ...structuredClone(wzor), id };
  if (!S.kolejnosc.includes(id)) S.kolejnosc.push(id);
  if (p.kolory) nadajFarby(S, id);
  return p;
}
export function nadajFarby(S, id) {
  const p = S.pliki[id], karta = dobierz(p.kolory, p.zapisane);
  if (S.zrodlo !== 'jest') { for (const [h, w] of Object.entries(karta)) if (!standard(w.kod)) delete karta[h]; p.farby = karta; return; }
  for (const [hex, w] of Object.entries(karta)) for (const inny of S.kolejnosc) {
    const x = inny !== id && Object.entries(S.pliki[inny].farby ?? {}).find(([h, y]) => !y.pytanie && roznica(h, hex) < 2)?.[1];
    if (x && !w.pytanie && w.skad === 'robot' && !zajeta(karta, hex, x.kod)) { delete w.wspolna; delete w.zKim; Object.assign(w, { kod: x.kod, d: roznica(hex, farba(x.kod).hex), ...(x.zgoda ? { zgoda: x.zgoda } : {}) }); } // numer przejęty z innego logo dalej idzie razem z nim
  }
  p.farby = karta; uporzadkuj(p);
}
/** Kolor, który zajął najbliższą farbę, mógł w międzyczasie dostać inną. Wtedy pytanie o wspólną farbę traci sens, a kolor bez decyzji dostaje najbliższą wolną.
    Farby, o którą nikt nie pyta, po cichu nie zmieniamy: znika tylko zdanie, kto ją zajął. */
function uporzadkuj(p) {
  for (const [hex, w] of Object.entries(p.farby)) {
    if (!w.wspolna || p.farby[w.zKim]?.kod === w.wspolna) continue;
    const otwarte = w.skad === 'robot' && (w.pytanie === 'para' || (w.d > 5 && !w.zgoda)); delete w.wspolna; delete w.zKim; if (w.pytanie === 'para') delete w.pytanie;
    if (!otwarte) continue;
    const naj = najblizsze(hex, 1)[0], n = najblizsze(hex, 1, Object.entries(p.farby).filter(([h]) => h !== hex).map(([, x]) => x.kod))[0];
    Object.assign(w, { kod: n.kod, d: n.d }, n.kod === naj.kod ? {} : { wspolna: naj.kod, zKim: zajeta(p.farby, hex, naj.kod), ...(n.d > 5 ? { pytanie: 'para' } : {}) });
  }
}
/** Farbę tego koloru wskazał klient dla innego, więc robot bierze następną wolną. O wspólną farbę nie pytamy: klient przed chwilą sam zdecydował, a dla jego koloru nie musi to być najbliższa. */
function ustapFarbe(p, hex, komu) {
  const { zgoda, pytanie, ...w } = p.farby[hex], n = najblizsze(hex, 1, Object.entries(p.farby).filter(([h]) => h !== hex).map(([, x]) => x.kod))[0];
  p.farby[hex] = { ...w, kod: n.kod, d: n.d, wspolna: p.farby[komu].kod, zKim: komu };
}
/** Kolor, który w tej karcie już ma tę farbę; dwa kolory z jedną farbą to jedna plama. */
const zajeta = (karta, hex, kod) => Object.entries(karta).find(([h, w]) => h !== hex && w.kod === kod)?.[0] ?? null;
/** Nadruki, w których ten kolor z pliku naprawdę się drukuje farbą z karty. Nadruk, w którym farb jest za dużo, się nie liczy: tak i tak go nie wydrukujemy. */
export const nadrukiKoloru = (S, id, hex) => numery(S).filter((nr) => { const n = S.nadruki[nr]; if (n.plik !== id) return false; const p = S.pliki[id], t = technikaNr(S, nr), r = rozpiska(p, t, miejsceNr(S, nr), n), kod = kodKoloru(p, hex); return r.z === 'numery' && (r.wyjatek ? r.wyjatek.zHex === hex : r.farby.length <= t.maxKolory && r.farby.some((f) => f.kod === kod)); });
const tenSamKolor = (S, id, hex) => S.kolejnosc.filter((x) => x !== id).flatMap((x) => Object.entries(S.pliki[x].farby ?? {}).filter(([h, w]) => !w.pytanie && roznica(h, hex) < 2).map(([h, w]) => ({ id: x, hex: h, w })));
/** Ten sam kolor w innych plikach: numer zmienia się razem, o ile klient nie wybrał tam innego sam. */
export const blizniaki = (S, id, hex) => tenSamKolor(S, id, hex).filter((x) => x.w.skad === 'robot');
/** Ten sam kolor, a w innym pliku inny numer: pokazujemy to i proponujemy wyrównanie. */
export const inneNumery = (S, id, hex) => tenSamKolor(S, id, hex).filter((x) => x.w.kod !== S.pliki[id].farby[hex]?.kod);
const decyzja = (hex, kod) => { const d = standard(kod) ? 0 : roznica(hex, farba(kod).hex); return { kod, d, zgoda: { kiedy: new Date().toISOString(), opis: standard(kod) ? 'farba standardowa' : opisFarby(hex, kod), wzornik: 'testowy' } }; };
/** Pliki, w których ta zmiana zlałaby dwa kolory. „Użyj farby” ich nie rusza, a „Wszędzie farba…” ostrzega. */
export const zlaneGdzieIndziej = (S, id, hex, kod, takzeWybrane = false) => (takzeWybrane ? inneNumery(S, id, hex) : blizniaki(S, id, hex)).map((c) => ({ ...c, zKim: c.w.kod === kod ? null : zajeta(S.pliki[c.id].farby, c.hex, kod) })).filter((c) => c.zKim);
/** Klient wskazuje farbę: numer z księgi, wybór z listy albo zgoda na propozycję. W drugim pliku pochodzenie zostaje „robot”, żeby następna zmiana też go objęła.
    Plik, w którym ta farba jest już zajęta, zostaje przy swojej: inaczej dwie części logo zlałyby się bez wiedzy klienta. */
export function ustawFarbe(S, id, hex, kod) {
  for (const c of blizniaki(S, id, hex)) if (!zajeta(S.pliki[c.id].farby, c.hex, kod)) { S.pliki[c.id].farby[c.hex] = { ...decyzja(c.hex, kod), skad: 'robot' }; uporzadkuj(S.pliki[c.id]); }
  S.pliki[id].farby[hex] = { ...decyzja(hex, kod), skad: 'klient' }; uporzadkuj(S.pliki[id]);
}
/** Ten sam numer we wszystkich plikach z tym kolorem, także tam, gdzie klient wybrał inny. */
export function wyrownaj(S, id, hex) { const { kod } = S.pliki[id].farby[hex]; for (const c of inneNumery(S, id, hex)) { S.pliki[c.id].farby[c.hex] = { ...decyzja(c.hex, kod), skad: 'robot' }; uporzadkuj(S.pliki[c.id]); } }
/** Pytania bez odpowiedzi przy pliku: które logo z pliku (dopóki wisi, o resztę nie pytamy, bo zależy od wyboru), białe tło, dwa kolory na jedną farbę, numer z pliku, wyraźnie inna farba. */
export function pytania(S, id) {
  const p = S.pliki[id], w = [];
  if (p.oZnak === 'pytanie' && numery(S).some((nr) => S.nadruki[nr].plik === id)) return [{ typ: 'znak', id }];
  if (p.oTlo === 'pytanie' && numery(S).some((nr) => S.nadruki[nr].plik === id && (miejsceNr(S, nr).biel !== 'bialy' || zasada(technikaNr(S, nr)) === 'bez'))) w.push({ typ: 'tlo', id });
  if (S.zrodlo !== 'jest') return w;
  for (const [hex, f] of Object.entries(p.farby ?? {})) {
    if (!nadrukiKoloru(S, id, hex).length) continue;
    if (f.pytanie) w.push({ typ: f.pytanie, id, hex }); else if (f.d > 5 && !f.zgoda) w.push({ typ: 'roznica', id, hex });
  }
  return w;
}
/** Co jeszcze dzieli koszyk od wizualizacji do akceptacji: pytania o logo, nadruki, których na razie nie sprzedajemy, i te bez dobranej farby. */
export const coZostalo = (S) => { const w = numery(S); return { pytania: S.kolejnosc.flatMap((id) => pytania(S, id)), niepewne: w.filter((nr) => S.nadruki[nr].plik && zasada(technikaNr(S, nr)) === 'niepewne'), czeka: w.filter((nr) => czekaNaNumer(S, nr)) }; };
export const pytanieNadruku = (S, nr) => { const n = S.nadruki[nr]; return n.plik ? pytania(S, n.plik).find((q) => (q.typ === 'znak' ? true : q.hex ? nadrukiKoloru(S, n.plik, q.hex).includes(nr) : miejsceNr(S, nr).biel !== 'bialy' || zasada(technikaNr(S, nr)) === 'bez')) ?? null : null; };
/** Decyzje, które klient już podjął przy tym pliku: do pokazania na liście i zmiany. */
export const decyzje = (S, id) => [...(S.pliki[id].oZnak && S.pliki[id].oZnak !== 'pytanie' ? [{ typ: 'znak', id }] : []), ...(S.pliki[id].oTlo && S.pliki[id].oTlo !== 'pytanie' ? [{ typ: 'tlo', id }] : []), ...Object.entries(S.pliki[id].farby ?? {}).filter(([, f]) => f.skad === 'klient' && f.zgoda).map(([hex, f]) => ({ typ: 'farba', id, hex, f }))];
/** Nadruk czeka na numer farby, bo nie ma wzornika. Biała i czarna numeru nie potrzebują. */
export const czekaNaNumer = (S, nr) => S.zrodlo !== 'jest' && wynik(S, nr).r.farby.some((f) => f.bezNumeru);
/** To samo dla techniki, której klient jeszcze nie wybrał. */
export const czekaTechnika = (S, p, t, m, n = {}) => S.zrodlo !== 'jest' && zasada(t) === 'numery' && (p ? rozpiska(p, t, m, n).farby.some((f) => f.bezNumeru) : false);
/** Białe tło: znika sama płyta albo – w obrazku – cała biel. Oryginał zostaje, więc decyzję da się cofnąć.
    „Zostaw” przy pierwszym pytaniu zapisuje tylko odpowiedź, bo w logo nic się nie zmienia. */
export function zmienTlo(S, id, co) {
  const p = S.pliki[id], bylo = p.oTlo, w = Object.values(WZORY).find((x) => x.nazwa === p.nazwa) ?? p, calosc = (x) => x === 'pytanie' || x === 'zostaw';
  p.oTlo = co; if (co === bylo || (calosc(co) && calosc(bylo))) return;
  if (p.rodzaj === 'wektor') Object.assign(p, structuredClone(co === 'zostaw' ? { czesci: w.czesci, kolory: w.kolory, na: w.na } : (() => { const { tlo, ...czesci } = w.czesci; return { ...zCzesci(czesci), na: Object.fromEntries(Object.entries(w.na ?? {}).filter(([a, b]) => a !== 'tlo' && b !== 'tlo')) }; })()));
  p.tlo = p.rodzaj === 'raster' && co === 'zostaw';
  if (p.kolory) { const stare = p.farby; nadajFarby(S, id); for (const h of Object.keys(p.farby)) if (stare?.[h]) p.farby[h] = stare[h]; }
  for (const n of Object.values(S.nadruki)) if (n.plik === id) { delete n.wyjatek; delete n.ksztalt; delete n.biel; if (n.stan === 'gotowy') n.stan = 'auto'; }
}
/** Pytanie, które trzeba zamknąć przed wyborem farb i wersji: które logo z pliku albo białe tło. */
export const najpierw = (p) => (p?.oZnak === 'pytanie' ? 'znak' : p?.oTlo === 'pytanie' ? 'tlo' : '');
/** Która wersja pliku jest w użyciu: wybrane logo i decyzja o tle. */
export const wersjaPliku = (p) => (p ? `${p.oZnak ?? ''}|${p.oTlo ?? ''}` : null);
/** Odpowiedzi „cały plik” i „zostaw białe tło” niczego w logo nie zmieniają: dla nadruku to ta sama wersja co przed pytaniem. */
const toSamoLogo = (a, b) => { const k = (x) => (x ?? '').replace(/^(pytanie|calosc)\|/, '|').replace(/\|(pytanie|zostaw)$/, '|'); return k(a) === k(b); };
const wzorPliku = (p) => Object.values(WZORY).find((x) => x.nazwa === p.nazwa) ?? p, calyPlik = (x) => !x || x === 'pytanie' || x === 'calosc';
/** Wymiary jednego logo z pliku albo całego pliku. */
const ramkaZnaku = (p, co) => { const w = wzorPliku(p), grafika = calyPlik(co) ? w.grafika : w.znaki[co - 1].grafika; return { grafika, w: GRAFIKI[grafika].w, h: GRAFIKI[grafika].h, linia: calyPlik(co) ? w.linia : w.znaki[co - 1].linia }; };
const uklad = ({ cx, cy, szer, kat }) => ({ cx, cy, szer, kat }), takSamo = (a, b) => Object.keys(a).every((k) => Math.abs(a[k] - b[k]) < 1e-6);
/** Układ po zmianie logo z pliku: ten sam środek i obrót, największy rozmiar w ramce poprzedniej wersji. Gdy tamta miała największy rozmiar w tym miejscu, nowa też go dostaje. */
function wpiszZnak(u, ramka, p, m, t) {
  if (ramka.grafika === p.grafika) return { ...u };
  const stary = { ...p, w: ramka.w, h: ramka.h }, tyle = (szer) => Math.abs(szer - u.szer) < 0.05;
  const szer = tyle(wstaw(stary, m, u.kat, t).szer) ? wstaw(p, m, u.kat, t).szer : tyle(najwieksza(stary, m, u.kat)) ? najwieksza(p, m, u.kat) : Math.max(1, dol01(u.szer * Math.min(1, prop(p) / prop(stary))));
  return uklad(domiesc({ ...u, szer }, p, m));
}
/** Logo z pliku zmieniło się pod nadrukiem. `przedZnakiem` pamięta ustawienie klienta i liczymy zawsze od niego, więc klikanie tam i z powrotem niczego nie zmniejsza, a „Cały plik” oddaje je co do cyfry. Klient ruszył logo: liczymy od nowego miejsca. */
function przeniesZnak(n, p, m, t, ramka) {
  const z = n.przedZnakiem, od = z && z.plik === p.id && z.m === n.m && takSamo(z.po, n) ? z : { przed: uklad(n), ramka }, po = wpiszZnak(od.przed, od.ramka, p, m, t);
  delete n.wyjatek; delete n.ksztalt; delete n.biel; if (n.stan === 'gotowy') n.stan = 'auto';
  Object.assign(n, po, { przedZnakiem: { plik: p.id, m: n.m, przed: od.przed, ramka: od.ramka, po } });
}
/** Nadruk zapamiętany przy innej wersji pliku, przeliczony na logo wybrane w międzyczasie: wybór dotyczy całego pliku, więc cofnięcie zmian w jednym nadruku go nie rusza. null = to samo logo, nie ma czego liczyć. */
export function naObecneLogo(S, nr, n, wersja) {
  const p = S.pliki[n.plik], bylo = wersja?.split('|')[0], ramka = p?.oZnak && bylo ? ramkaZnaku(p, bylo) : null; if (!ramka || ramka.grafika === p.grafika) return null;
  const k = structuredClone(n), m = czesci(nr).poz.miejsca[k.m]; przeniesZnak(k, p, m, m.techniki.find((t) => t.id === k.t), ramka); return k;
}
/** Jedno logo z pliku, w którym jest ich kilka; numer od 1, bo 0 czytałoby się jak „brak wyboru”. „Cały plik” jako pierwsza odpowiedź zapisuje tylko wybór. */
export function zmienZnak(S, id, co) {
  const p = S.pliki[id], bylo = p.oZnak, ramka = ramkaZnaku(p, bylo), nowa = ramkaZnaku(p, co);
  p.oZnak = co; if (nowa.grafika === ramka.grafika) return;
  const g = GRAFIKI[nowa.grafika], stare = p.farby ?? {}; delete p.na;
  p.wybrane = Object.fromEntries([...Object.entries(p.wybrane ?? {}).filter(([h]) => !stare[h]), ...Object.entries(stare).filter(([, f]) => f.skad === 'klient')]); // farba wybrana przez klienta czeka, aż jej kolor wróci razem z drugim logo
  Object.assign(p, structuredClone({ ...nowa, ...(g.na ? { na: g.na } : {}), ...zCzesci(g.czesci) }));
  nadajFarby(S, id); // karta jak dla nowego pliku, a na nią decyzje klienta
  for (const h of Object.keys(p.farby)) if (p.wybrane[h]) { const kto = zajeta(p.farby, h, p.wybrane[h].kod); p.farby[h] = p.wybrane[h]; if (kto && p.farby[kto].skad === 'robot') ustapFarbe(p, kto, h); }
  for (const [nr, n] of Object.entries(S.nadruki)) if (n.plik === id) przeniesZnak(n, p, miejsceNr(S, nr), technikaNr(S, nr), ramka);
}
/** Nazwa pliku łamie się po myślniku, kropce albo podkreśleniu, a nie w środku słowa. */
export const nazwaPliku = (x) => esc(x).replace(/[-_.](?=.)/g, '$&<wbr>');
/** Inny kolor produktu: biel liczy się od nowa, a ustawienie z blokadą wraca do sprawdzenia. */
export function zmienKolor(S, i, nazwa) {
  S.kolory = { ...S.kolory, [i]: nazwa }; ubierz(S);
  for (const nr of numery(S)) if (czesci(nr).i === i && S.nadruki[nr].stan === 'gotowy' && wynik(S, nr).o.zle.length) S.nadruki[nr].stan = 'auto';
}
/** Wzornik wrócił: numery dopisują się same. */
export function wzornikWrocil(S) { S.zrodlo = 'jest'; BRAK = false; for (const id of S.kolejnosc) if (S.pliki[id].kolory) nadajFarby(S, id); }
/** Stan do „Cofnij”. Wzornik mógł w tym czasie wrócić; wtedy cofamy zmianę klienta, a nie numery farb. */
export function doCofniecia(S, kopia) { const k = ubierz(JSON.parse(kopia)); if (S.zrodlo === 'jest' && k.zrodlo === 'awaria') wzornikWrocil(k); return k; }
/** Najlepsza wersja w jednej farbie bez żadnego ostrzeżenia; null, gdy takiej nie ma. `takzeJeden` – także dla logo, które już ma jeden kolor (białe na białym). */
export function jednaFarba(p, t, m, n, takzeJeden = false) {
  if (!p?.czesci || (p.kolory.length < 2 && !takzeJeden) || najpierw(p) || zasada(t) !== 'numery') return null;
  const w = wersje(p, m).find((x) => !x.ostrzez), f = farbyWersji(p, m).find((x) => !x.slabo && !(BRAK && x.bezNumeru)); if (!w || !f) return null;
  const wyjatek = wyjatekZ(p, w, f), o = sprawdz(p, t, m, { ...n, wyjatek });
  return o.zle.length || o.ryzyko.length ? null : { wyjatek, wersja: w, farba: f };
}
/** Wyjście „druk w pełnym kolorze” dla tego nadruku, z różnicą ceny; najpierw po tej samej stronie produktu. */
export function pelnyKolor(S, nr) {
  const { i, poz } = czesci(nr), n = S.nadruki[nr], p = S.pliki[n.plik]; if (!p || poz.sloty.length > 1) return null;
  const strona = (m) => m.nazwa.split(/[ ,]/)[0], tu = poz.miejsca[n.m], w = poz.miejsca.flatMap((m, k) => m.techniki.filter((x) => zasada(x) === 'pelny').map((t) => ({ m, k, t }))).sort((a, b) => (strona(b.m) === strona(tu)) - (strona(a.m) === strona(tu)));
  for (const { m, k, t } of w) { const zmiana = { m: k, t: t.id, ...wstaw(p, m, 0, t) }; if (!sprawdz(p, t, m, { ...n, ...zmiana }).zle.length) return { zmiana, technika: t.nazwa, miejsce: k === n.m ? '' : m.nazwa[0].toLowerCase() + m.nazwa.slice(1), r: ceny(S, { [nr]: zmiana }).szt[i] - ceny(S).szt[i] }; }
  return null;
}
/** Kłopot, z którego wyjściem jest wybór wersji logo. Wybór stoi zawsze w sekcji „Farby”; ramka u góry tylko ostrzega i tam odsyła. */
export const klopotWersji = (o, p, t) => { const x = o.zle[0] ?? o.ryzyko[0], z = zasada(t); return Boolean(x && p?.czesci && ((['numery', 'folia'].includes(z) && ['kolory', 'bialy', 'nic'].includes(x.kod)) || (z === 'numery' && x.kod === 'kontrast') || x.kod === 'plama')); };
/** Techniki tego produktu, które z tym logo da się dziś zamówić. */
export const doZamowienia = (S, poz, p) => [...new Set(poz.miejsca.flatMap((m) => m.techniki.map((t) => ({ m, t }))).filter(({ m, t }) => zasada(t) !== 'niepewne' && !czekaTechnika(S, p, t, m) && !(p && sprawdz(p, t, m, { szer: 20 }).zle.some((z) => ['technika', 'plik'].includes(z.kod) || (z.kod === 'kolory' && p.farbaNie)))).map(({ t }) => t.nazwa))];
/** Inne nadruki tego logo z tym samym kłopotem, w których ta sama wersja i farba przejdą bez uwag. Tylko gdy ten nadruk sam miał kłopot: przy grawerze i przy zmianie dla urody nie ma o czym mówić. */
export function tezTu(S, nr) {
  const n = S.nadruki[nr], t0 = technikaNr(S, nr), w = n[poleWersji(t0)], klopot = (p, t, m, y) => sprawdz(p, t, m, { ...y, [poleWersji(t)]: null }).zle.some((z) => ['kolory', 'bialy', 'nic'].includes(z.kod));
  if (!w || w.plik !== n.plik || !['numery', 'folia'].includes(zasada(t0)) || !klopot(S.pliki[n.plik], t0, miejsceNr(S, nr), n)) return [];
  return numery(S).filter((x) => { const y = S.nadruki[x], t = technikaNr(S, x), m = miejsceNr(S, x), p = S.pliki[y.plik];
    if (x === nr || y.plik !== n.plik || !(zasada(t) === 'folia' || (zasada(t) === 'numery' && (w.zHex || w.kod)))) return false;
    if (!sprawdz(p, t, m, y).zle.some((z) => ['kolory', 'bialy', 'nic'].includes(z.kod))) return false;
    const po = sprawdz(p, t, m, { ...y, [poleWersji(t)]: w }); return !po.zle.length && !po.ryzyko.some((z) => z.kod === 'kontrast'); });
}
export const zapisz = (S) => { try { sessionStorage.setItem(PAMIEC, JSON.stringify(S)); return true; } catch { return false; } };

/** Notka, która ma się pokazać dopiero na następnej stronie (np. po „Zapisz i ustaw następny”). */
export const zostawNotke = (tekst) => { try { sessionStorage.setItem('pd-notka', tekst); } catch { /* bez notki */ } };
export function pokazNotke(tu = null, powiedz = notkaMakiety, zAkcja = (tekst, napis, fn) => notkaMakiety(tekst, null, [napis, fn])) {
  const t = sessionStorage.getItem('pd-notka'); if (t) { sessionStorage.removeItem('pd-notka'); powiedz(t); }
  let z = null; try { z = JSON.parse(sessionStorage.getItem('pd-zmiana')); } catch { /* bez cofania */ }
  if (!z || z.nr === tu) return; // ten sam nadruk otwarty jeszcze raz: zmiana dalej trwa
  sessionStorage.removeItem('pd-zmiana');
  const S = wczytaj(); if (!numery(S).includes(z.nr)) return;
  zAkcja(z.tekst, 'Cofnij zmianę', () => {
    const s = wczytaj(), n = s.nadruki[z.nr] = z.przed, { i } = czesci(z.nr);
    if (z.kolor && z.kolor !== D.pozycje[i].kolor) { s.kolory = { ...s.kolory, [i]: z.kolor }; for (const [nr, stan] of Object.entries(z.stany ?? {})) if (nr !== z.nr) s.nadruki[nr].stan = stan; }
    const p = s.pliki[n.plik], teraz = naObecneLogo(s, z.nr, n, z.tlo);
    if (teraz) s.nadruki[z.nr] = teraz;
    else if (!toSamoLogo(wersjaPliku(p), z.tlo)) { delete n.wyjatek; delete n.ksztalt; delete n.biel; if (n.stan === 'gotowy') n.stan = 'auto'; } // decyzja o pliku zostaje, a stara wersja mogła mieć części, których już nie ma
    zapisz(s); location.reload();
  });
}
/** Wyjście z edytora bez „Zapisz”: zmiana zostaje do sprawdzenia, ale następna strona mówi o niej i pozwala ją cofnąć. */
export const zostawZmiane = (z) => { try { if (z) sessionStorage.setItem('pd-zmiana', JSON.stringify(z)); else sessionStorage.removeItem('pd-zmiana'); } catch { /* bez cofania */ } };
export const poprzedniaZmiana = (nr) => { try { const z = JSON.parse(sessionStorage.getItem('pd-zmiana')); return z?.nr === nr ? z : null; } catch { return null; } };

export const czesci = (nr) => { const [i, s] = nr.split('-').map(Number); return { i, s, poz: D.pozycje[i] }; };
export const miejsceNr = (S, nr) => czesci(nr).poz.miejsca[S.nadruki[nr].m];
export const technikaNr = (S, nr) => miejsceNr(S, nr).techniki.find((t) => t.id === S.nadruki[nr].t);
export function wynik(S, nr) {
  const n = S.nadruki[nr], p = S.pliki[n.plik] ?? null, m = miejsceNr(S, nr), t = technikaNr(S, nr);
  const o = sprawdz(p, t, m, n);
  return { n, p, m, t, o, r: o.farby, stan: !p ? 'brak' : o.zle.length ? 'zle' : n.stan === 'gotowy' && o.ryzyko.length ? 'ryzyko' : n.stan };
}
/** Nowe logo samo wchodzi tam, gdzie jeszcze żadnego nie ma. */
export function wstawWszedzie(S, id) {
  let ile = 0;
  for (const nr of numery(S)) if (!S.nadruki[nr].plik) { Object.assign(S.nadruki[nr], { plik: id, stan: 'auto', ...wstaw(S.pliki[id], miejsceNr(S, nr), 0, technikaNr(S, nr)) }); ile++; }
  return ile;
}

// ── Ceny ────────────────────────────────────────────────
function wpis(t, naklad, kolory, cm2) {
  const k = t.ceny[naklad], w = k?.[Math.min(kolory, k.length) - 1];
  return (w?.find((x) => x.do === null || cm2 <= x.do + 1e-9) ?? w?.at(-1)) || null;
}
/** Wpis cennika dla nadruku; bez logo – jak na karcie produktu: 1 kolor, pełne pole. */
function wpisNr(S, nr, zmiana = {}) {
  const { i, poz } = czesci(nr), n = { ...S.nadruki[nr], ...zmiana }, m = poz.miejsca[n.m], t = m.techniki.find((x) => x.id === n.t), p = S.pliki[n.plik] ?? null;
  const o = sprawdz(p, t, m, n), b = p ? obrys(n, p) : { w: m.W, h: m.H };
  return wpis(t, nakladNr(S, i), o.kolory, b.w * b.h / 100);
}
/** Ceny całego koszyka w groszach. Każda pojedyncza zmiana to liczby z silnika (cały koszyk przeliczony);
    przy kilku zmianach naraz pozostałe pozycje dostają najmocniejszą z nich (uproszczenie makiety). */
export function ceny(S, nadpisz = {}) {
  const N = D.pozycje.length, r = { szt: [], sama: [], suma: 0, osobno: 0 }, wplyw = Array.from({ length: N }, () => [0]);
  for (let i = 0; i < N; i++) {
    if (S.usuniete.includes(i)) { D.bez[i].forEach((c, j) => { if (j !== i) wplyw[j].push(c - D.baza[j]); }); r.szt.push(0); r.sama.push(0); continue; }
    const w0 = D.pozycje[i].poNakladzie[nakladNr(S, i)], wpisy = D.pozycje[i].sloty.map((_, s) => wpisNr(S, `${i}-${s}`, nadpisz[`${i}-${s}`]) ?? w0);
    r.szt.push(wpisy.reduce((a, w) => a + w.c[i] - w0.c[i], w0.c[i])); r.sama.push(wpisy.reduce((a, w) => a + w.s - w0.s, w0.s));
    for (const w of wpisy) w.c.forEach((c, j) => { if (j !== i) wplyw[j].push(c - D.baza[j]); });
  }
  for (let i = 0; i < N; i++) if (!S.usuniete.includes(i)) {
    r.szt[i] = Math.min(r.sama[i], r.szt[i] + Math.min(...wplyw[i]) + Math.max(...wplyw[i]));
    r.suma += r.szt[i] * nakladNr(S, i); r.osobno += r.sama[i] * nakladNr(S, i);
  }
  return r;
}

/** Ten sam produkt z nadrukiem wypalanym (do zmywarki): miejsce i technika, w której plik przejdzie, z różnicą ceny. */
export function wypalany(S, nr) {
  const { i, poz } = czesci(nr), n = S.nadruki[nr], p = S.pliki[n.plik];
  if (poz.sloty.length > 1) return null;
  for (const [k, m] of poz.miejsca.entries()) for (const t of m.techniki) {
    if (!t.ostrz?.some((o) => o.poziom === 'info') || zasada(t) === 'niepewne') continue; // nie polecamy tego, czego jeszcze nie sprzedajemy
    const zmiana = { m: k, t: t.id, ...(p ? wstaw(p, m) : {}) };
    if (p && sprawdz(p, t, m, { ...n, ...zmiana }).zle.length) continue;
    const po = ceny(S, { [nr]: zmiana }), przed = ceny(S);
    return { zmiana, technika: t.nazwa, miejsce: m.nazwa, roznica: po.szt[i] - przed.szt[i], razem: po.suma - przed.suma };
  }
  return null;
}
/** Nadruk, który nie zniesie zmywarki: null, gdy nie ma o czym mówić. `recznie` = klient świadomie zostaje przy myciu ręcznym. */
export function zmywarka(S, nr) {
  const t = technikaNr(S, nr), x = t.ostrz?.find((o) => o.poziom === 'uwaga');
  return x ? { tekst: bezRady(x.tekst), inny: wypalany(S, nr), recznie: S.nadruki[nr].recznie === t.id } : null;
}
/** Ile mm logo widać naraz z jednej strony naczynia. null = całe logo się mieści. */
export function zJednejStrony(n, p, m) { return p && dookola(m) && obrys(n, p).w > jednaStrona(m) + 0.05 ? Math.floor(jednaStrona(m)) : null; }
/** „Do zmywarki” bez rady, którą i tak zastępuje przycisk. */
export const bezRady = (x) => x.replace(/ Jeśli produkty.*$/, '');

// ── Rysowanie ───────────────────────────────────────────
/** Logo w układzie pola (mm). */
export const logoWPolu = (n, p, t, m) => { const k = n.szer / p.w; return `<g transform="translate(${n.cx} ${n.cy}) rotate(${n.kat}) scale(${k}) translate(${-p.w / 2} ${-p.h / 2})">${wnetrze(p, rozpiska(p, t, m, n).mapa ?? (t.klasa === 'bezFarby' ? 'grawer' : null))}</g>`; };
let nrKlipu = 0;
/** Trzy sylwetki naczynia w mm pola: logo nie wisi w pustce między widokami. */
function klip(m, id) {
  const mmX = (x) => (x - m.px.x) * m.W / m.px.szer, mmY = (y) => (y - m.px.y) * m.H / m.px.wys, s = m.sylw;
  return `<clipPath id="${id}">${[1, 3, 5].map((k) => `<polygon points="${[...s.map((w) => [w[k], w[0]]), ...[...s].reverse().map((w) => [w[k + 1], w[0]])].map(([x, y]) => `${mmX(x).toFixed(2)},${mmY(y).toFixed(2)}`).join(' ')}"/>`).join('')}</clipPath>`;
}
/** Pole z logo na zdjęciu produktu, jedna skala (meet); `ramka` rysuje też obrys pola. */
function naklad(m, n, p, t, ramka) {
  const { W, H, obrot: r } = m, [iw, ih] = m.wym, q = m.px;
  const vb = r % 180 ? `0 0 ${H} ${W}` : `0 0 ${W} ${H}`;
  const rot = r === 90 ? `translate(${H} 0) rotate(90)` : r === 270 ? `translate(0 ${W}) rotate(270)` : r === 180 ? `translate(${W} ${H}) rotate(180)` : '';
  const ksztalt = m.ksztalt === 'elipsa' ? `<ellipse cx="${W / 2}" cy="${H / 2}" rx="${W / 2}" ry="${H / 2}"/>` : `<rect width="${W}" height="${H}"/>`;
  const o = n && p ? obrys(n, p) : null, id = o && m.sylw ? `nd-s${nrKlipu++}` : null;
  return `<svg class="wz-naklad${dookola(m) ? ' dookola' : ''}" viewBox="${vb}" style="left:${q.x / iw * 100}%;top:${q.y / ih * 100}%;width:${q.szer / iw * 100}%;height:${q.wys / ih * 100}%"><g transform="${rot}">${ramka ? `<g class="nd-ramka-zdj">${ksztalt}</g>` : ''}${id ? klip(m, id) : ''}${o ? `<g class="nd-naklad-logo"${id ? ` clip-path="url(#${id})"` : ''}>${logoWPolu(n, p, t, m)}<rect class="nd-lap" x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}"/></g>` : ''}</g></svg>`;
}
/** Kadr zdjęcia wokół pola (małe pole = zbliżenie), `aspekt` = szerokość / wysokość kadru. Zdjęcie zachowuje proporcje. */
export function kadr(poz, m, { n = null, p = null, t = null, ramka = false, zblizenie = 2.4, aspekt = 1, alt = '', trzyStrony = false } = {}) {
  if (!m.obraz || !m.px) return `<div class="nd-kadr" style="aspect-ratio:${aspekt}"><img class="nd-cale" src="${esc(poz.zdjecie)}" alt="${esc(alt)}"></div>`;
  const [w, H] = m.wym, h = m.dol ?? H, q = m.px;
  // miniatura naczynia z trzema widokami: tylko ta strona, na której stoi logo
  const gr = m.sylw && !trzyStrony ? [0, (m.sylw[0][2] + m.sylw[0][3]) / 2, (m.sylw[0][4] + m.sylw[0][5]) / 2, w] : null, sx = q.x + (n ? n.cx / m.W : 0.5) * q.szer, v = gr ? (sx < gr[1] ? 0 : sx < gr[2] ? 1 : 2) : 0;
  const bw = gr ? Math.max(gr[v + 1] - gr[v], Math.min(h, q.wys * 1.5) * aspekt) : Math.min(Math.max(q.szer, q.wys * aspekt) * zblizenie, Math.max(w, h * aspekt)), bh = bw / aspekt;
  const os = (srodek, dl, bok) => (dl <= bok ? (dl - bok) / 2 : Math.min(Math.max(srodek - bok / 2, 0), dl - bok));
  const x = gr ? (gr[v] + gr[v + 1] - bw) / 2 : os(q.x + q.szer / 2, w, bw), y = os(q.y + q.wys / 2, h, bh);
  return `<div class="nd-kadr" style="aspect-ratio:${aspekt}"><div class="nd-zdjecie" style="width:${w / bw * 100}%;aspect-ratio:${w}/${H};left:${-x / bw * 100}%;top:${-y / bh * 100}%${gr ? `;clip-path:inset(0 ${(w - gr[v + 1]) / w * 100}% 0 ${gr[v] / w * 100}%)` : ''}"><img src="${esc(m.obraz)}" alt="${esc(alt)}" draggable="false"${m.dol ? ` style="clip-path:inset(0 0 ${(1 - m.dol / H) * 100}% 0)"` : ''}>${naklad(m, n, p, t, ramka)}</div></div>`;
}
export const ZNAK = {
  ok: '<svg class="nd-znak ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  uwaga: '<svg class="nd-znak uw" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v8M12 17.6v.4"/></svg>',
  zle: '<svg class="nd-znak zle" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
  ryzyko: '<svg class="nd-znak ryz" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4L2.5 20.5h19zM12 10.5v4.5M12 17.6v.3"/></svg>',
  plus: '<svg class="nd-znak" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
};

// ── Plik z komputera (zostaje w przeglądarce) ───────────
export async function wczytajPlik(f) {
  const rozsz = /\.(svg|png|jpe?g)$/i.exec(f.name)?.[1]?.toLowerCase();
  if (!rozsz) throw new Error('Na razie przyjmujemy SVG, PNG i JPG. PDF i AI dojdą później.');
  if (f.size > 2.5e6) throw new Error('Makieta trzyma plik w przeglądarce, więc przyjmie do 2,5 MB. W sklepie limit będzie wyższy.');
  const adres = await new Promise((ok, zle) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => zle(new Error('Nie udało się odczytać pliku.')); r.readAsDataURL(f); });
  const img = new Image(); img.src = adres;
  try { await img.decode(); } catch { throw new Error('Przeglądarka nie umie otworzyć tego pliku. Zapisz go jeszcze raz i spróbuj ponownie.'); }
  const w = img.naturalWidth || 300, h = img.naturalHeight || 150;
  if (rozsz !== 'svg') return { nazwa: f.name, typ: rozsz === 'png' ? 'PNG' : 'JPG', rodzaj: 'raster', w, h, px: [w, h], kolory: null, tlo: rozsz !== 'png', adres };
  const t = await f.text(), s = ujednolicKolory(t), [W, H] = s.ramka ?? [w, h], baza = { nazwa: f.name, typ: 'SVG', px: [W, H], w: W, h: H, linia: null, tekst: /<text\b/i.test(t), adres: s.adres ?? adres };
  if (/<image\b/i.test(t)) return { ...baza, rodzaj: 'raster', osadzony: true, kolory: null, farbaNie: 'obrazek' };
  if (s.przejscie || s.przezrocze || s.kolory.length > 24) return { ...baza, rodzaj: 'wektor', kolory: null, farbaNie: s.przejscie ? 'przejscie' : s.przezrocze ? 'przezrocze' : 'duzo', ileKolorow: s.kolory.length };
  if (!s.kolory.length) throw new Error('W tym pliku nic nie widać. Wgraj inny albo poproś autora logo o poprawiony. Podpowiedz mu, że logo może leżeć na ukrytej warstwie.');
  return { ...baza, rodzaj: 'wektor', ...zCzesci(Object.fromEntries(s.kolory.map((x) => [x, x]))) };
}
/** Kolory tak, jak rysuje je przeglądarka (nazwy, rgb(), style, brak koloru = czarny), zapisane z powrotem jako #RRGGBB. Dzięki temu lista farb i podgląd mówią to samo. */
function ujednolicKolory(tekst) {
  const d = new DOMParser().parseFromString(tekst, 'image/svg+xml').documentElement; if (d.nodeName !== 'svg') return { kolory: ['#000000'] };
  d.querySelectorAll('script, foreignObject').forEach((x) => x.remove()); for (const x of [d, ...d.querySelectorAll('*')]) for (const a of [...x.attributes]) if (/^on/i.test(a.name)) x.removeAttribute(a.name);
  // powielone kształty (<use>) stają się zwykłymi: inaczej ich kolory by zginęły
  for (let k = 0; k < 500; k++) {
    const u = d.querySelector('use'); if (!u) break;
    const cel = d.querySelector(`[id="${CSS.escape((u.getAttribute('href') ?? u.getAttributeNS('http://www.w3.org/1999/xlink', 'href') ?? '').replace(/^#/, ''))}"]`); if (!cel || cel.contains(u)) { u.remove(); continue; }
    const g = document.createElementNS('http://www.w3.org/2000/svg', cel.nodeName === 'symbol' ? 'svg' : 'g'), kopia = cel.cloneNode(true); kopia.removeAttribute('id');
    for (const a of u.attributes) if (!/^(xlink:)?href$|^[xy]$|^width$|^height$/.test(a.name)) g.setAttribute(a.name, a.value);
    const w = document.createElementNS('http://www.w3.org/2000/svg', 'g'); w.setAttribute('transform', `${u.getAttribute('transform') ?? ''} translate(${parseFloat(u.getAttribute('x')) || 0} ${parseFloat(u.getAttribute('y')) || 0})`); g.removeAttribute('transform');
    if (cel.nodeName === 'symbol') { for (const a of ['viewBox', 'preserveAspectRatio']) if (cel.getAttribute(a)) g.setAttribute(a, cel.getAttribute(a)); for (const a of ['width', 'height']) g.setAttribute(a, u.getAttribute(a) ?? '100%'); g.append(...kopia.childNodes); } else g.append(kopia);
    w.append(g); u.replaceWith(w);
  }
  const pud = document.createElement('div'), kolory = new Map(); pud.style.cssText = 'position:absolute;left:-9999px;top:0;width:200px;height:200px;overflow:hidden'; pud.append(document.adoptNode(d)); document.body.append(pud);
  let przejscie = false, przezrocze = false, ramka = null; const naHex = (x) => { const m = /^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)$/.exec(x); return m && m[4] !== '0' ? '#' + m.slice(1, 4).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase() : null; };
  for (const x of d.querySelectorAll('path, rect, circle, ellipse, polygon, polyline, line, text')) {
    if (x.closest('clipPath, mask, pattern, defs, symbol')) continue;
    const s = getComputedStyle(x); if (!x.getClientRects().length || s.visibility === 'hidden') continue; // ukryta warstwa się nie drukuje
    for (let r = x; r && r !== pud; r = r.parentElement) if (parseFloat(getComputedStyle(r).opacity) < 0.99) przezrocze = true;
    const pole = (() => { try { const b = x.getBBox(); return b.width * b.height; } catch { return 0; } })();
    for (const co of ['fill', 'stroke']) { const v = s[co]; if (/url\(/.test(v)) { przejscie = true; continue; } const h = (co === 'fill' || parseFloat(s.strokeWidth) > 0) && naHex(v); if (h && (parseFloat(s[`${co}Opacity`]) < 0.99 || /, 0?\.\d+\)$/.test(v))) przezrocze = true; if (h) { x.style[co] = h; x.setAttribute(co, h); x.style.removeProperty(co); x.style.setProperty(co, h); kolory.set(h, (kolory.get(h) ?? 0) + (co === 'fill' ? pole : 0)); } }
  }
  // plik bez viewBox i bez wymiarów przeglądarka przycina do 300 × 150; ramkę liczymy wtedy z samych kształtów
  if (!d.getAttribute('viewBox') && !['width', 'height'].every((a) => parseFloat(d.getAttribute(a)) > 0 && !/%/.test(d.getAttribute(a)))) {
    const b = d.getBBox(), z = Math.max(0, ...[...d.querySelectorAll('*')].map((x) => (getComputedStyle(x).stroke !== 'none' ? parseFloat(getComputedStyle(x).strokeWidth) || 0 : 0))) / 2;
    if (b.width > 0 && b.height > 0) { ramka = [b.width + 2 * z, b.height + 2 * z]; d.setAttribute('viewBox', `${b.x - z} ${b.y - z} ${ramka.join(' ')}`); d.setAttribute('width', ramka[0]); d.setAttribute('height', ramka[1]); }
  }
  // przeglądarka zapisuje kolor w stylu jako rgb(), a podmiana farb szuka #RRGGBB
  const tresc = new XMLSerializer().serializeToString(d).replace(/rgb\((\d+), (\d+), (\d+)\)/g, (_, r, g, b) => '#' + [r, g, b].map((v) => Number(v).toString(16).padStart(2, '0')).join('').toUpperCase()); pud.remove();
  return { przejscie, przezrocze, ramka, kolory: [...kolory].sort((a, b) => b[1] - a[1]).map(([h]) => h), adres: `data:image/svg+xml;base64,${btoa(Array.from(new TextEncoder().encode(tresc), (b) => String.fromCharCode(b)).join(''))}` };
}

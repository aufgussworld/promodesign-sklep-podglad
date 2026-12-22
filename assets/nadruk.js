/* Nadruk w koszyku i w edytorze: pliki logo, geometria pola w mm, sprawdzenie pliku, cena i rysowanie.
   ZASADA: logo ma jedną skalę. Zapisujemy szerokość, wysokość zawsze wynika z proporcji pliku.
   Ceny: dane/koszyk-nadruki.json policzył silnik (każda zmiana jednego nadruku = cały koszyk przeliczony od nowa). */
import { dane, esc, odmiana, notkaMakiety } from './sklep.js';
import { GRAFIKI } from './grafiki-klienta.js';

export const D = await dane('koszyk-nadruki');
const PAMIEC = 'pd-nadruki-2';

// ── Liczby ──────────────────────────────────────────────
export const mm = (v) => (Math.round(v * 10) / 10).toFixed(1).replace('.', ',');
/** Rozmiar na etykiecie: „60 × 28 mm”, bez zbędnego „,0”. */
export const mmk = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
export const liczba = (t) => { const n = Number(String(t).replace(',', '.').replace(/[^\d.-]/g, '')); return Number.isFinite(n) ? n : null; };
const dol01 = (x) => Math.floor(x * 10 + 1e-6) / 10;
export const ileKolorow = (n) => `${n} ${odmiana(n, 'kolor', 'kolory', 'kolorów')}`;

// ── Pliki ───────────────────────────────────────────────
const ZIEL = { hex: '#046A38', nazwa: 'zielony' }, BRAZ = { hex: '#4A2F1D', nazwa: 'brązowy' }, BIAL = { hex: '#FFFFFF', nazwa: 'biały', bialy: true };
export const WZORY = {
  kolor: { nazwa: 'pod-lipa.svg', typ: 'SVG', rodzaj: 'wektor', w: 30, h: 14, kolory: [ZIEL, BRAZ], linia: 0.3, grafika: 'logo2' },
  biale: { nazwa: 'pod-lipa-biale.svg', typ: 'SVG', rodzaj: 'wektor', w: 30, h: 14, kolory: [BIAL], linia: null, grafika: 'logo', barwa: '#FFFFFF' },
  mail: { nazwa: 'logo-z-maila.jpg', typ: 'JPG', rodzaj: 'raster', w: 30, h: 14, px: [480, 224], kolory: null, tlo: true, grafika: 'logo2' },
  naglowek: { nazwa: 'podlipa.pl, logo z nagłówka', typ: 'SVG', rodzaj: 'wektor', w: 30, h: 14, kolory: [ZIEL, BRAZ], linia: 0.3, grafika: 'logo2' },
  podglad: { nazwa: 'podlipa.pl, obrazek dla Facebooka', typ: 'PNG', rodzaj: 'raster', w: 232, h: 100, px: [1200, 517], kolory: null, tlo: true, grafika: 'opaska' },
};
/** Wnętrze logo w jego własnych jednostkach (w × h). `plaski` = jeden kolor całego kształtu (grawer). */
function wnetrze(p, plaski) {
  const g = p.adres ? `<image href="${p.adres}" width="${p.w}" height="${p.h}" preserveAspectRatio="xMidYMid meet"/>`
    : `${p.tlo && p.grafika !== 'opaska' ? `<rect width="${p.w}" height="${p.h}" fill="#fff"/>` : ''}${GRAFIKI[p.grafika].svg(p.barwa ?? '#046A38')}`;
  if (p.jeden && !plaski) return `<filter id="nd-j${p.jeden.slice(1)}" color-interpolation-filters="sRGB"><feFlood flood-color="${p.jeden}"/><feComposite in2="SourceAlpha" operator="in"/></filter><g filter="url(#nd-j${p.jeden.slice(1)})">${g}</g>`;
  return plaski ? `<g filter="url(#nd-grawer)">${g}</g>` : g;
}
/** To samo logo w jednym wybranym kolorze; kształt i proporcje bez zmian. */
export const jednymKolorem = (p, k) => ({ ...p, nazwa: `${p.nazwa}, tylko ${k.nazwa}`, kolory: [k], ...(p.adres ? { jeden: k.hex } : { grafika: 'logo', barwa: k.hex }) });
/** Kolor graweru: ślad lasera w materiale, jaśniejszy albo ciemniejszy od produktu. */
export const FILTR = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="nd-grawer" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 .55  0 0 0 0 .55  0 0 0 0 .57  0 0 0 1 0"/></filter></svg>`;
export const miniatura = (p) => `<svg class="nd-mini-logo${p.kolory?.every((k) => k.bialy) ? ' ciemne' : ''}" viewBox="0 0 ${p.w} ${p.h}" role="img" aria-label="Logo z pliku ${esc(p.nazwa)}">${wnetrze(p)}</svg>`;
export const opisPliku = (p) => `${p.typ}, ${p.kolory ? ileKolorow(p.kolory.length) : `${p.px[0]}\u00A0×\u00A0${p.px[1]}\u00A0px`}`;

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
/** Kolory logo, które zleją się z produktem w miejscu nadruku. */
export const slabeKolory = (p, t, m) => (t.klasa === 'bezFarby' || !m.tlo ? [] : (p.kolory ?? []).filter((k) => kontrast(k.hex, m.tlo) < 2));
// ── Sprawdzenie pliku (reguły jak w silniku) ────────────
/** Cieńsza linia potrafi zniknąć w druku. Wartość do potwierdzenia z drukarnią. */
const MIN_LINIA = 0.15;
const mmk2 = (v) => String(Math.round(v * 100) / 100).replace('.', ',');
const lista = (a) => (a.length < 2 ? a[0] : `${a.slice(0, -1).join(', ')} i ${a.at(-1)}`);
/** zle – blokują zapis; ryzyko – wolno zapisać, ale klient ma o tym wiedzieć także w koszyku; uwagi – informacje. */
export function sprawdz(p, t, m, szer) {
  const zle = [], ryzyko = [], uwagi = [], dobrze = [];
  if (!p) return { zle, ryzyko, uwagi, dobrze, kolory: 1 };
  const wys = szer / prop(p), raster = p.rodzaj === 'raster', blad = (kod, tekst) => zle.push({ kod, tekst });
  const jaki = p.osadzony ? `W pliku ${p.nazwa} siedzi zwykły obrazek.` : `Plik ${p.nazwa} to zwykły obrazek.`;
  if (p.tekst) blad('plik', 'W pliku jest tekst zapisany czcionką. Bez niej wydruk wyglądałby inaczej niż podgląd. Zamień tekst na krzywe, czyli na zwykłe kształty, i wgraj plik jeszcze raz. W Illustratorze: „Tekst → Utwórz kontury”, w Inkscape: „Ścieżka → Obiekt w ścieżkę”, w CorelDRAW: „Obiekt → Konwertuj na krzywe”.');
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
    else wektor();
    if (p.kolory?.some((k) => k.bialy)) uwagi.push('W logo jest biały kolor. Liczymy go jako osobny kolor nadruku: biała farba kosztuje tyle, co każda inna.');
  } else if (t.klasa === 'bezFarby') {
    if (raster) blad('technika', `${jaki} Laser wycina kształt po liniach, więc potrzebuje pliku wektorowego (SVG). Zwykle ma go grafik, który projektował logo.`);
    else { if (p.kolory?.length > 1) uwagi.push('Ta technika nie nanosi kolorów: logo wyjdzie jako kształt w kolorze materiału.'); wektor(); }
  } else if (t.klasa === 'pelnyKolor') {
    if (raster) {
      const dpi = p.px[0] / (szer / 25.4), maks = p.px[0] / 300 * 25.4;
      if (dpi < 300 - 1e-6) blad('rozmiar', `Na ${mmk(szer)} × ${mmk(wys)} mm ten plik ma za mało pikseli. Ostro wydrukujemy go najwyżej w rozmiarze ${mmk(dol01(maks))} × ${mmk(dol01(maks / prop(p)))} mm.`);
      else dobrze.push(`Plik wystarczy na ostry wydruk w tym rozmiarze (${Math.floor(dpi)} dpi, potrzeba 300)`);
      if (p.tlo && m.tlo && kontrast('#FFFFFF', m.tlo) > 1.5) ryzyko.push({ kod: 'prostokat', krotko: 'logo w białym prostokącie', tekst: 'Plik nie ma przezroczystego tła, więc logo wyjdzie w białym prostokącie. Bez tła będzie w SVG albo w PNG z przezroczystością.' });
      else if (p.tlo) uwagi.push('Plik nie ma przezroczystego tła, więc na kolorowym produkcie logo wyjdzie w prostokącie. Bez tła będzie w SVG albo w PNG z przezroczystością.');
    } else dobrze.push('Plik wektorowy, ostry w każdym rozmiarze');
  } else uwagi.push('Przy tej technice plik sprawdza człowiek. Szczegóły potwierdzimy z Tobą przed realizacją.');
  const slabe = slabeKolory(p, t, m).map((k) => k.nazwa);
  if (slabe.length) {
    const anonim = slabe.some((x) => x.startsWith('#')), kto = anonim ? (slabe.length > 1 ? 'Niektóre kolory logo będą' : 'Jeden z kolorów logo będzie') : slabe.length > 1 ? `Kolory ${lista(slabe)} będą` : `Kolor ${slabe[0]} będzie`;
    ryzyko.unshift({ kod: 'kontrast', krotko: 'słabo widać logo na tym kolorze', tekst: `${kto} słabo widać na tym produkcie. Wybierz inną wersję logo.` });
  }
  if (!raster && wys >= 3 && wys < 10) uwagi.push(`Logo będzie miało ${mmk(wys)} mm wysokości. Jeśli jest w nim drobny napis, porównaj go z monetą na rysunku pola.`);
  const kolory = t.klasa === 'bezFarby' || t.maxKolory === 0 ? 1 : p.kolory?.length ?? 1;
  if (t.klasa !== 'bezFarby' && t.maxKolory > 0 && p.kolory) {
    if (p.kolory.length > t.maxKolory) blad('kolory', `Ta technika przyjmie najwyżej ${ileKolorow(t.maxKolory)}, a logo ma ${ileKolorow(p.kolory.length)}. ${t.maxKolory === 1 ? 'Możesz wydrukować je w jednym kolorze albo zmienić technikę.' : 'Wybierz wersję logo w mniejszej liczbie kolorów.'}`);
    else dobrze.push(`Kolory w logo: ${p.kolory.length}, limit tej techniki: ${t.maxKolory}`);
  }
  if (!zle.length) dobrze.push('Logo mieści się w polu, proporcje bez zmian');
  return { zle, ryzyko, uwagi, dobrze, kolory, dpiMaks: raster ? dol01(p.px[0] / 300 * 25.4) : null };
}
/** Czy technika w ogóle przyjmie ten plik (za mały rozmiar w pikselach da się naprawić zmniejszeniem). */
/** Krótki powód przy technice, która nie przyjmie pliku; null = przyjmie. */
export function czemuNie(p, t, m, szer) {
  const z = p && sprawdz(p, t, m, szer).zle.find((x) => x.kod !== 'rozmiar');
  return z ? { kolory: `najwyżej ${ileKolorow(t.maxKolory)}, a logo ma ${p.kolory?.length}`, plik: 'plik wymaga poprawki' }[z.kod] ?? 'potrzebny plik SVG' : null;
}
export const pasuje = (p, t, m, szer) => sprawdz(p, t, m, szer).zle.every((z) => z.kod === 'rozmiar');

// ── Stan makiety (pamięć karty przeglądarki) ────────────
const WSZYSTKIE = D.pozycje.flatMap((p, i) => p.sloty.map((_, s) => `${i}-${s}`));
/** Nadruki pozycji, które są w koszyku. */
export const numery = (S) => WSZYSTKIE.filter((n) => !S.usuniete.includes(Number(n.split('-')[0])));
export const nakladNr = (S, i) => S.naklady[i] ?? D.pozycje[i].naklad;
const start = (i, s) => ({ m: D.pozycje[i].sloty[s].m, t: D.pozycje[i].sloty[s].t, plik: null, stan: 'brak' });
export function stanPoczatkowy(tryb = 'praca') {
  const S = { tryb, pliki: {}, kolejnosc: [], naklady: {}, usuniete: [], nadruki: Object.fromEntries(WSZYSTKIE.map((n) => { const [i, s] = n.split('-').map(Number); return [n, start(i, s)]; })) };
  if (tryb === 'pierwszy') return S;
  for (const id of ['kolor', 'mail', 'biale']) { S.pliki[id] = { ...WZORY[id] }; S.kolejnosc.push(id); }
  const daj = (n, plik, stan) => Object.assign(S.nadruki[n], { plik, stan, ...wstaw(S.pliki[plik], miejsceNr(S, n)) });
  daj('0-0', 'kolor', 'gotowy'); daj('1-0', 'kolor', 'auto'); daj('2-0', 'kolor', 'auto'); daj('3-0', 'mail', 'auto'); daj('4-0', 'kolor', 'gotowy'); daj('4-1', 'kolor', 'auto');
  return S;
}
export function wczytaj() { try { const s = JSON.parse(sessionStorage.getItem(PAMIEC)); if (s && WSZYSTKIE.every((n) => s.nadruki[n])) return s; } catch { /* brak zapisu */ } return stanPoczatkowy(); }
export const zapisz = (S) => { try { sessionStorage.setItem(PAMIEC, JSON.stringify(S)); return true; } catch { return false; } };

/** Notka, która ma się pokazać dopiero na następnej stronie (np. po „Zapisz i ustaw następny”). */
export const zostawNotke = (tekst) => { try { sessionStorage.setItem('pd-notka', tekst); } catch { /* bez notki */ } };
export function pokazNotke(tu = null, powiedz = notkaMakiety) {
  const t = sessionStorage.getItem('pd-notka'); if (t) { sessionStorage.removeItem('pd-notka'); powiedz(t); }
  let z = null; try { z = JSON.parse(sessionStorage.getItem('pd-zmiana')); } catch { /* bez cofania */ }
  if (!z || z.nr === tu) return; // ten sam nadruk otwarty jeszcze raz: zmiana dalej trwa
  sessionStorage.removeItem('pd-zmiana');
  const S = wczytaj(); if (!numery(S).includes(z.nr)) return;
  notkaMakiety(z.tekst, null, ['Cofnij zmianę', () => { const s = wczytaj(); s.nadruki[z.nr] = z.przed; zapisz(s); location.reload(); }]);
}
/** Wyjście z edytora bez „Zapisz”: zmiana zostaje do sprawdzenia, ale następna strona mówi o niej i pozwala ją cofnąć. */
export const zostawZmiane = (z) => { try { if (z) sessionStorage.setItem('pd-zmiana', JSON.stringify(z)); else sessionStorage.removeItem('pd-zmiana'); } catch { /* bez cofania */ } };
export const poprzedniaZmiana = (nr) => { try { const z = JSON.parse(sessionStorage.getItem('pd-zmiana')); return z?.nr === nr ? z.przed : null; } catch { return null; } };

export const czesci = (nr) => { const [i, s] = nr.split('-').map(Number); return { i, s, poz: D.pozycje[i] }; };
export const miejsceNr = (S, nr) => czesci(nr).poz.miejsca[S.nadruki[nr].m];
export const technikaNr = (S, nr) => miejsceNr(S, nr).techniki.find((t) => t.id === S.nadruki[nr].t);
export function wynik(S, nr) {
  const n = S.nadruki[nr], p = S.pliki[n.plik] ?? null, m = miejsceNr(S, nr), t = technikaNr(S, nr);
  const o = sprawdz(p, t, m, n.szer);
  return { n, p, m, t, o, stan: !p ? 'brak' : o.zle.length ? 'zle' : n.stan === 'gotowy' && o.ryzyko.length ? 'ryzyko' : n.stan };
}
/** Nowe logo samo wchodzi tam, gdzie jeszcze żadnego nie ma. */
export function wstawWszedzie(S, id) {
  let ile = 0;
  for (const nr of numery(S)) if (!S.nadruki[nr].plik) { Object.assign(S.nadruki[nr], { plik: id, stan: 'auto', ...wstaw(S.pliki[id], miejsceNr(S, nr)) }); ile++; }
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
  const o = sprawdz(p, t, m, n.szer), b = p ? obrys(n, p) : { w: m.W, h: m.H };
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
    if (!t.ostrz?.some((o) => o.poziom === 'info')) continue;
    const zmiana = { m: k, t: t.id, ...(p ? wstaw(p, m) : {}) };
    if (p && sprawdz(p, t, m, zmiana.szer).zle.length) continue;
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
export const logoWPolu = (n, p, plaski) => { const k = n.szer / p.w; return `<g transform="translate(${n.cx} ${n.cy}) rotate(${n.kat}) scale(${k}) translate(${-p.w / 2} ${-p.h / 2})">${wnetrze(p, plaski)}</g>`; };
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
  return `<svg class="wz-naklad${dookola(m) ? ' dookola' : ''}" viewBox="${vb}" style="left:${q.x / iw * 100}%;top:${q.y / ih * 100}%;width:${q.szer / iw * 100}%;height:${q.wys / ih * 100}%"><g transform="${rot}">${ramka ? `<g class="nd-ramka-zdj">${ksztalt}</g>` : ''}${id ? klip(m, id) : ''}${o ? `<g class="nd-naklad-logo"${id ? ` clip-path="url(#${id})"` : ''}>${logoWPolu(n, p, t.klasa === 'bezFarby')}<rect class="nd-lap" x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}"/></g>` : ''}</g></svg>`;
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
  const t = await f.text(), hex = new Set((t.match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi) ?? []).map((x) => (x.length === 4 ? '#' + [...x.slice(1)].map((c) => c + c).join('') : x).toUpperCase()));
  const kolory = [...(hex.size ? hex : ['#000000'])].slice(0, 12).map((x) => ({ hex: x, nazwa: x, bialy: x === '#FFFFFF' }));
  return { nazwa: f.name, typ: 'SVG', rodzaj: /<image\b/i.test(t) ? 'raster' : 'wektor', osadzony: /<image\b/i.test(t), px: [w, h], w, h, kolory, linia: null, tekst: /<text\b/i.test(t), adres };
}

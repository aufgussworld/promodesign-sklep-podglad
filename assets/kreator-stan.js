/* Wspólny stan kreatora: gadżet, logo, branża i składanie projektu. Ekrany: kreator.js, kreator-dopracuj.js, kreator-koniec.js. */
import { gadzety, cena, cenaBlizniaka } from './kreator-gadzety.js';
import { KROJE, indeksy, zasoby } from './kreator-zasoby.js';
import { zloz, ciemna, oczysc } from './uklady.js';
import { FIRMY } from './kreator-firmy.js';
import { doObciecia, jakSzablon, ramkaZnaku } from './kreator-logo.js';
import { BRANZE } from './kreator-hasla.js';
import { zl } from './sklep.js';

export { KROJE, BRANZE, cena, cenaBlizniaka, ciemna };
const wez = (k) => { try { return sessionStorage.getItem(k); } catch { return null; } };
export const S = {
  G: {}, gadzet: null, naklad: 250, branza: 'gastronomia', wzornik: false, ai: false,
  logo: { typ: 'przyklad' },              // przyklad | brak | nazwa {tekst, kroj, kolor} | plik {logo}
  indeks: { rysunki: [], zdjecia: [] }, sceny: [], przepis: null, wiecej: false, pytanie: false, // pytanie: logo z koszyka czeka na odpowiedź klienta
  wersjeAi: [], probyAi: 2,               // rysunki na życzenie i darmowe próby, żyją do końca wizyty
  bezBlizniaka: wez('pd-bez-blizniaka') === '1',
};
/** Krzyżyk przy podpowiedzi drugiego kubka: do końca koszyka już jej nie pokazujemy. */
export function schowajBlizniaka() { S.bezBlizniaka = true; try { sessionStorage.setItem('pd-bez-blizniaka', '1'); } catch { /* zostaje do odświeżenia strony */ } }
export const gr = (x) => zl(x / 100);
export const roznica = (x) => (x > 0 ? `+${gr(x)}` : x < 0 ? `−${gr(-x)}` : '');
/** 12 barw sklepu dla logo czarnego, białego i samej nazwy firmy. */
export const PALETA = ['#C4312E', '#E2682A', '#F0B323', '#7A9A3A', '#2F6B45', '#1F7A78', '#2B6CA3', '#1F3A5F', '#6B4A8A', '#A34667', '#7A4A2B', '#4A4F57'];
export const NAZWY_BARW = { '#C4312E': 'czerwony', '#E2682A': 'pomarańczowy', '#F0B323': 'żółty', '#7A9A3A': 'oliwkowy', '#2F6B45': 'zielony', '#1F7A78': 'morski', '#2B6CA3': 'niebieski', '#1F3A5F': 'granatowy', '#6B4A8A': 'fioletowy', '#A34667': 'malinowy', '#7A4A2B': 'brązowy', '#4A4F57': 'grafitowy', '#141414': 'czarny', '#FFFFFF': 'biały' };

// ── Pamięć karty: projekty, historia, szkic i ustawienia ─
/* Logo i zdjęcie potrafią ważyć po megabajcie, a te same stoją w kilku projektach. W zapisie leżą więc raz, w słowniku `pliki`,
   a w projektach zostaje ich numer. Czytający dostają projekty z plikami już na miejscu. */
const KLUCZ = 'pd-kreator', PLIKI = ['src', 'svg', 'adres'];
const wstawPliki = (x, pliki) => { for (const k of Object.keys(x)) if (x[k] && typeof x[k] === 'object') wstawPliki(x[k], pliki); else if (PLIKI.includes(k) && Object.hasOwn(pliki, x[k])) x[k] = pliki[x[k]]; return x; };
/** { projekty, historia, szkic?, ustawienia? } */
export function magazyn() {
  domknijSzkic();
  try { const { pliki = {}, ...m } = JSON.parse(wez(KLUCZ)) ?? {}; return { projekty: [], historia: [], ...wstawPliki(m, pliki) }; } catch { return { projekty: [], historia: [] }; }
}
/** Zapisuje podane pola, a pominięte zostawia. Gdy brakuje miejsca, ustępują najstarsze wcześniejsze projekty. false = nawet to nie pomogło i w pamięci nic się nie zmieniło. */
export function zapisz(m) {
  const calosc = { ...magazyn(), ...m };
  for (let { historia } = calosc; ; historia = historia.slice(0, -1)) { if (wpisz({ ...calosc, historia })) return true; if (!historia.length) return false; }
}
function wpisz(calosc) {
  const numery = new Map();
  const naNumer = (k, v) => { if (!PLIKI.includes(k) || typeof v !== 'string' || v.length < 200) return v; if (!numery.has(v)) numery.set(v, `p${numery.size}`); return numery.get(v); };
  const bezPlikow = JSON.parse(JSON.stringify(calosc, naNumer));
  try { sessionStorage.setItem(KLUCZ, JSON.stringify({ ...bezPlikow, pliki: Object.fromEntries([...numery].map(([plik, nr]) => [nr, plik])) })); return true; } catch { return false; }
}
let szkic = null, zegar = 0;
function domknijSzkic() { clearTimeout(zegar); const s = szkic; szkic = null; if (!s) return; const ok = zapisz({ szkic: s.dane }); s.poZapisie?.(ok); }
globalThis.addEventListener?.('pagehide', domknijSzkic); // odświeżenie strony zaraz po wpisaniu litery
/** Robocza wersja projektu, żeby F5 i „wstecz” jej nie zabrały. Wołana przy każdej zmianie, zapisuje po 300 ms i mówi poZapisie(ok), czy się udało. */
export function zapiszSzkic(g, stan = '', poZapisie = null) {
  szkic = { poZapisie, dane: { g, stan, gadzet: S.gadzet.id, przepis: S.przepis, naklad: S.naklad, branza: S.branza, logo: logoDoZapisu(), idLogo: idLogo() } };
  clearTimeout(zegar); zegar = setTimeout(domknijSzkic, 300);
}
/** Szkic z tego samego adresu (gadżet i sytuacja) albo null; logo oddaje logoProjektu(szkic). */
export function wczytajSzkic(g, stan = '') { const s = magazyn().szkic; return s?.przepis && s.g === g && s.stan === stan ? s : null; }
export function usunSzkic() { clearTimeout(zegar); szkic = null; zapisz({ szkic: null }); }

const tu = { g: 'tomek', stan: '', logo: '', wyjscie: {}, zmienione: false }, znakLogo = () => JSON.stringify([logoDoZapisu(), idLogo()]); // tu.logo: z jakim logo strona się otworzyła, tu.wyjscie: jakie było wtedy zapisane
/** Zapamiętuje wybory z listy inspiracji: logo i branżę wspólnie dla wszystkich gadżetów, nakład każdego osobno. Logo tylko wtedy, gdy klient je tu zmienił,
    bo to z koszyka ma zmieniać się razem z koszykiem. Sytuacje z makiety (&stan=) mają własne dane, więc z nich zostają tylko rysunki na życzenie. */
export function zapiszUstawienia() {
  const { szkic: s, ustawienia: u = {} } = magazyn();
  if (tu.stan) return tu.stan !== 'ai' || zapisz({ ustawienia: { ...u, probyAi: S.probyAi, wersjeAi: { ...u.wersjeAi, [tu.g]: S.wersjeAi } } });
  const inne = S.logo.typ !== 'brak' && znakLogo() !== tu.logo, teraz = { logo: logoDoZapisu(), idLogo: idLogo() }; tu.zmienione ||= inne;
  const logo = inne ? teraz : tu.zmienione ? tu.wyjscie : {}; // klient wrócił do logo z początku, więc wgrane po drodze nie może zostać w pamięci
  return zapisz({ ustawienia: { ...u, branza: S.branza, naklady: { ...u.naklady, [tu.g]: S.naklad }, ...logo }, ...(s && !s.stan ? { szkic: { ...s, branza: S.branza, ...(s.g === tu.g ? { naklad: S.naklad } : {}), ...(tu.zmienione && S.logo.typ !== 'brak' ? teraz : {}) } } : {}) }); // zaczęty projekt otwiera się z tym, co stoi na liście
}

/** Nakład, który klient wybrał na tym gadżecie. Sytuacje z makiety mają zawsze startowy. */
export const nakladNa = (g) => { const n = tu.stan ? null : magazyn().ustawienia?.naklady?.[g.id]; return g.naklady.includes(n) ? n : g.naklad; };

let kroje = null;
export async function przygotuj(g, stan) {
  const u = magazyn().ustawienia ?? {};
  const [G, indeks, z, sceny, logo] = await Promise.all([gadzety(), indeksy(), zasoby({ rysunki: [], zdjecia: [] }), fetch(new URL('kreator/ai/sceny.json', import.meta.url)).then((r) => r.json()).catch(() => []), stan ? null : logoNaStart(new URLSearchParams(location.search).get('logo'), u).catch(() => null)]);
  kroje = z.kroje;
  S.sceny = sceny; if (logo) { S.logo = logo; S.pytanie = logo.pytanie ?? false; }
  S.G = G; S.indeks = indeks; S.gadzet = G[g] ?? G.tomek; S.naklad = S.gadzet.naklad;
  S.wzornik = stan === 'wzornik'; S.ai = stan === 'ai';
  if (S.wzornik && S.gadzet.id === 'tomek') S.naklad = 1000; // od tego nakładu bliźniaczy kubek z farbą wychodzi taniej
  if (!stan) { if (BRANZE.some((b) => b.id === u.branza)) S.branza = u.branza; if (S.gadzet.naklady.includes(u.naklady?.[S.gadzet.id])) S.naklad = u.naklady[S.gadzet.id]; }
  if (S.ai) { S.branza = 'budowa'; S.wersjeAi = u.wersjeAi?.[S.gadzet.id] ?? []; S.probyAi = u.probyAi ?? 2; } // przygotowane komiksy są o dekarzu
  if (stan === 'bez-logo') S.logo = { typ: 'brak' };
  if (stan === 'nazwa') S.logo = { typ: 'nazwa', tekst: 'Piekarnia Okruszek', kroj: S.gadzet.pole.W / S.gadzet.pole.H > 5 ? 'barlow' : 'alfa', kolor: PALETA[1] };
  Object.assign(tu, { g: S.gadzet.id, stan, logo: znakLogo(), wyjscie: { logo: u.logo, idLogo: u.idLogo }, zmienione: false });
}

/** Od którego logo zaczynamy: z nadruku, przy którym klient kliknął, potem to, które sam tu ustawił, na końcu pierwsze z koszyka. null = przykładowa firma. */
async function logoNaStart(id, { logo: l, idLogo: idL } = {}) {
  if (id) { const N = await import('./nadruk.js'), p = N.wczytaj().pliki[id]; if (p) return !p.adres ? { typ: 'przyklad' } : N.najpierw(p) ? { typ: 'brak', pytanie: true } : logoZKoszyka(id); }
  if (l && l.typ !== 'plik') return l;
  const logo = l && await logoProjektu({ logo: l, idLogo: idL }).catch(() => null);
  return logo ? { typ: 'plik', logo } : logoZKoszyka();
}
/** Plik, który klient sam dodał do koszyka, najlepiej ten o podanym id. Przykładowe loga zostają przykładowe, żeby w makiecie działała zmiana branży. */
async function logoZKoszyka(id) {
  if (!/"adres":/.test(wez('pd-nadruki-3') ?? '')) return null;
  const N = await import('./nadruk.js'), { logoKlienta, wlasneLoga, logoWKoszyku } = await import('./kreator-pasek.js'), k = N.wczytaj(), p = logoWKoszyku(k, id);
  return p ? { typ: 'plik', logo: await logoKlienta(p) } : wlasneLoga(k).length ? { typ: 'brak', pytanie: true } : null;
}

/** Nazwa firmy złożona naszym krojem: krzywe, więc dalej zachowuje się jak zwykłe logo wektorowe. */
const pamiecNazw = new Map();
export function logoZNazwy({ tekst, kroj, kolor }) {
  const k = `${tekst}|${kroj}|${kolor}`;
  if (!pamiecNazw.has(k)) {
    const f = kroje[kroj], sciezka = f.getPath(tekst || ' ', 0, 0, 10), b = sciezka.getBoundingBox(), w = Math.max(1, b.x2 - b.x1), h = Math.max(1, b.y2 - b.y1);
    const d = f.getPath(tekst || ' ', -b.x1, -b.y1, 10).toPathData(3);
    pamiecNazw.set(k, zKrzywych({ tekst, kroj, kolor }, w, h, d));
  }
  return pamiecNazw.get(k);
}
const zKrzywych = (nazwa, w, h, d) => ({ nazwa: nazwa.tekst, firma: nazwa.tekst, zNazwy: nazwa, w, h, raster: false, farbaNie: null, czesci: { napis: nazwa.kolor }, svg: (f) => `<path d="${d}" fill="${typeof f === 'function' ? f('napis') : f ?? nazwa.kolor}"/>` });
/** Ta sama nazwa w dwóch wierszach, wyśrodkowana. Dzielimy tak, żeby wyszła jak najwęższa, a „i”, „w”, „z” nie zostały na końcu wiersza. */
function wDwochWierszach({ tekst, kroj, kolor }) {
  const k = `${tekst}|${kroj}|${kolor}|2`;
  if (!pamiecNazw.has(k)) {
    const f = kroje[kroj], slowa = tekst.trim().split(/\s+/), szer = (t) => f.getAdvanceWidth(t, 10);
    const podzialy = slowa.slice(1).map((_, i) => [slowa.slice(0, i + 1).join(' '), slowa.slice(i + 1).join(' '), slowa[i].length === 1 ? 1000 : 0]);
    const [a, b] = podzialy.sort((x, y) => Math.max(szer(x[0]), szer(x[1])) + x[2] - Math.max(szer(y[0]), szer(y[1])) - y[2])[0], r = [a, b].map((t) => f.getPath(t, 0, 0, 10).getBoundingBox());
    const w = Math.max(...r.map((x) => x.x2 - x.x1)), dol = r[0].y2 - r[0].y1 + 1.6, x = r.map((q) => (w - q.x2 + q.x1) / 2 - q.x1);
    pamiecNazw.set(k, zKrzywych({ tekst, kroj, kolor }, w, dol + r[1].y2 - r[1].y1, f.getPath(a, x[0], -r[0].y1, 10).toPathData(3) + f.getPath(b, x[1], dol - r[1].y1, 10).toPathData(3)));
  }
  return pamiecNazw.get(k);
}
/** Logo w postaci, która na tym gadżecie wyjdzie. null = obrazek przy farbie albo grawerze: podgląd nie może go obiecywać. */
export function logoNaPole(logo, gadzet) {
  if (!logo || (logo.raster && gadzet.technika.klasa !== 'pelny')) return null;
  return logo.zNazwy && /\S\s+\S/.test(logo.nazwa) && logo.w / logo.h > 6 && gadzet.pole.W / gadzet.pole.H < 5 ? wDwochWierszach(logo.zNazwy) : logo;
}
/** Pierwszy znak, którego ten krój nie ma, i kroje, które napiszą cały tekst. null = wszystko w porządku. */
export function nieNapisze(tekst, kroj) {
  const brak = (id) => [...oczysc(tekst)].find((z) => z.trim() && kroje[id].charToGlyphIndex(z) === 0), znak = brak(kroj);
  return znak ? { znak, kroje: KROJE.map((k) => k.id).filter((id) => !brak(id)) } : null;
}

const czytaj = (p) => new Promise((ok, zle) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => zle(new Error('Nie udało się odczytać pliku. Spróbuj jeszcze raz.')); r.readAsDataURL(p); });
const obraz = (src) => new Promise((ok, zle) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => zle(new Error('Tego pliku nie da się otworzyć jako obrazu. Wgraj SVG, PNG albo JPG.')); i.src = src; });
const zSvg = async (p) => { const { logoKlienta } = await import('./kreator-pasek.js'); return { ...(await logoKlienta(p)), zapis: { p } }; };
/** Plik od klienta → logo. SVG czyta ten sam kod co w koszyku, więc oba miejsca oceniają go tak samo.
    `farbaNie` mówi, czemu farba go nie odda: 'przejscie', 'przezroczystosc', 'obrazek' albo null; `raster` = tylko pełny kolor. */
export async function logoZPliku(plik) {
  if (!plik) throw new Error('Nie wybrano pliku.');
  if (/\.svg$/i.test(plik.name) || /svg/.test(plik.type)) { const N = await import('./nadruk.js'); return zSvg(await N.wczytajPlik(/\.svg$/i.test(plik.name) ? plik : new File([plik], `${plik.name}.svg`, { type: plik.type }))); }
  const { src, bialy } = await bezBrzegow(await czytaj(plik)), i = await obraz(src), px = [i.naturalWidth, i.naturalHeight];
  return logoZZapisu({ nazwa: plik.name, w: px[0], h: px[1], px, barwy: await barwyObrazka(src), ...(bialy ? { bialy } : {}), src: pomniejszone(i, src, 'image/png', 1200) });
}
/** Obrazek przycięty do samego znaku: pusty brzeg pliku zabierałby logo miejsce na gadżecie. Bez utraty jakości i bez zmiany proporcji znaku. */
async function bezBrzegow(src) {
  const i = await obraz(src), s = Math.min(1, 1400 / Math.max(i.naturalWidth, i.naturalHeight)), W = Math.max(1, Math.round(i.naturalWidth * s)), H = Math.max(1, Math.round(i.naturalHeight * s)), c = document.createElement('canvas'), k = c.getContext('2d', { willReadFrequently: true });
  c.width = W; c.height = H; k.drawImage(i, 0, 0, W, H);
  const r = ramkaZnaku(k, W, H); if (!r) throw new Error('W tym pliku nic nie widać. Sprawdź go i wgraj jeszcze raz.');
  const o = doObciecia(r, W, H), { bialy } = r; if (!o) return { src, bialy };
  const x = Math.floor(o.x / s), y = Math.floor(o.y / s), w = Math.min(i.naturalWidth, Math.ceil((o.x + o.w) / s)) - x, h = Math.min(i.naturalHeight, Math.ceil((o.y + o.h) / s)) - y;
  c.width = w; c.height = h; c.getContext('2d').drawImage(i, -x, -y); return { src: c.toDataURL('image/png'), bialy };
}
const barwyPlikow = new Map();
/** Do dwóch najczęstszych żywych kolorów z obrazka, bez bieli, czerni i szarości. Liczymy raz na plik, bo koszyk składa to samo logo przy każdym odświeżeniu. */
export function barwyObrazka(src) { if (!barwyPlikow.has(src)) barwyPlikow.set(src, obraz(src).then(zyweBarwy).catch(() => [])); return barwyPlikow.get(src); }
function zyweBarwy(i) {
  const a = i.naturalWidth || 300, b = i.naturalHeight || 150, s = 160 / Math.max(a, b), c = document.createElement('canvas'), k = c.getContext('2d', { willReadFrequently: true });
  c.width = Math.max(1, Math.round(a * s)); c.height = Math.max(1, Math.round(b * s));
  k.imageSmoothingEnabled = false; k.drawImage(i, 0, 0, c.width, c.height); // bez wygładzania, bo brzegi liter dałyby kolory, których w logo nie ma
  const d = k.getImageData(0, 0, c.width, c.height).data, ile = new Map(), grupy = [];
  for (let n = 0; n < d.length; n += 4) { const t = [d[n], d[n + 1], d[n + 2]]; if (d[n + 3] > 200 && Math.max(...t) - Math.min(...t) > 40) { const x = t.join(); ile.set(x, (ile.get(x) ?? 0) + 1); } }
  for (const [x, n] of [...ile].sort((p, q) => q[1] - p[1]).slice(0, 4000)) { const t = x.split(',').map(Number), g = grupy.find((y) => Math.hypot(...y.t.map((v, j) => v - t[j])) < 70); if (g) g.n += n; else grupy.push({ t, n }); }
  const razem = grupy.reduce((w, g) => w + g.n, 0); if (razem < 20) return []; // kilka barwnych kropek to szum po kompresji
  return grupy.sort((p, q) => q.n - p.n).slice(0, 2).filter((g) => g.n > razem * .05).map((g) => `#${g.t.map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`);
}
/** Wgrany obrazek → logo; to samo pole `zapis` trafia do projektu, więc koszyk i powrót do kreatora złożą je od nowa. */
export function logoZZapisu(z) {
  const baza = { nazwa: z.nazwa, w: z.w, h: z.h, zapis: z };
  if (z.src) { const l = { ...baza, px: z.px, raster: true, farbaNie: 'obrazek', czesci: {}, barwy: z.barwy ?? [], svg: () => `<image href="${z.src}" width="${z.w}" height="${z.h}"/>` }; return z.bialy ? jakSzablon(l) : l; }
  const hex = [...new Set((z.svg.match(/#[0-9a-f]{6}\b/gi) ?? []).map((x) => x.toUpperCase()))];
  const adres = (f) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(z.svg.replace(/#[0-9a-f]{6}\b/gi, (x) => (typeof f === 'function' ? f(x.toUpperCase()) : f) ?? x))}`;
  return { ...baza, raster: !hex.length, farbaNie: hex.length ? null : 'obrazek', czesci: Object.fromEntries(hex.map((x) => [x, x])), svg: (f) => `<image href="${adres(f)}" width="${z.w}" height="${z.h}"/>` };
}
export const logoDoZapisu = () => (S.logo.typ === 'plik' ? { typ: 'plik', zapis: S.logo.logo.zapis ?? null } : { ...S.logo });
/** Logo z koszyka zapisujemy samym id: gdy klient je tam podmieni, koszyk pozna, że projekt trzeba obejrzeć jeszcze raz. */
export const idLogo = () => (S.logo.typ === 'plik' && !S.logo.logo.zapis ? S.logo.logo.id ?? null : null);
/** Logo, z którym klient złożył projekt: przykład, nazwa firmy, plik z kreatora albo plik z koszyka. Bierze wpis projektu albo szkic. */
export async function logoProjektu({ logo: l, branza, idLogo: id }) {
  kroje ??= (await zasoby({ rysunki: [], zdjecia: [] })).kroje;
  if (!l || l.typ === 'przyklad') return FIRMY[branza] ?? FIRMY.gastronomia;
  if (l.typ !== 'plik') return l.typ === 'nazwa' ? logoZNazwy(l) : null;
  if (l.zapis) return l.zapis.p ? zSvg(l.zapis.p) : logoZZapisu(l.zapis);
  return (await logoZKoszyka(id).catch(() => null))?.logo ?? null;
}
/** Zdjęcie zmniejszone do pamięci przeglądarki; w sklepie oryginał leży na serwerze. */
export function pomniejszone(i, src, typ = 'image/jpeg', maks = 1600) {
  const s = Math.min(1, maks / Math.max(i.naturalWidth, i.naturalHeight)); if (s === 1 && src.length < 6e5) return src;
  const c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * s); c.height = Math.round(i.naturalHeight * s);
  const k = c.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(i, 0, 0, c.width, c.height);
  return c.toDataURL(typ, .85);
}
export const firmaPrzykladowa = () => FIRMY[S.branza] ?? FIRMY.gastronomia;
export function logoTeraz() {
  const { typ } = S.logo;
  return typ === 'brak' ? null : typ === 'nazwa' ? logoZNazwy(S.logo) : typ === 'plik' ? S.logo.logo : firmaPrzykladowa();
}
/** Barwy do wyboru: z logo, a gdy logo jest czarne, białe, szare albo go brak – paleta sklepu. */
export function barwyLogo() {
  const szara = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return Math.max(r, g, b) - Math.min(r, g, b) < 24; };
  const l = logoTeraz(), z = [...new Set(Object.values(l?.czesci ?? {}))].filter((h) => /^#[0-9a-f]{6}$/i.test(h) && !szara(h));
  return z.length ? z : l?.barwy?.length ? l.barwy : PALETA;
}
/** Logo czarne, białe albo szare nie daje projektowi koloru, więc dobieramy go do branży i tak też trzeba o nim mówić. */
export const bezBarw = () => Boolean(logoTeraz()) && barwyLogo() === PALETA;

const ai = new Map();
const wczytajAi = (id) => { if (!ai.has(id)) ai.set(id, fetch(new URL(`kreator/ai/${id}.json`, import.meta.url)).then((r) => r.json())); return ai.get(id); };
/** Przepis → wynik gotowy do pokazania i wyceny; zwraca też zasoby, bo potrzebuje ich licznik znaków. */
export async function zlozony(przepis, gadzet = S.gadzet, { logo = logoTeraz(), ...opcje } = {}) {
  const nasz = przepis.rysunek && !przepis.rysunek.startsWith('ai-');
  const z = await zasoby({ rysunki: nasz ? [przepis.rysunek] : [], zdjecia: przepis.zdjecie?.id ? [przepis.zdjecie.id] : [] });
  if (przepis.rysunek && !nasz) z.rysunki[przepis.rysunek] = await wczytajAi(przepis.rysunek);
  return { zasoby: z, wynik: zloz(przepis, gadzet, logoNaPole(logo, gadzet), z, { wzornik: S.wzornik, ...opcje }) };
}
export const typUkladu = (u) => (u === 'komiks' || u === 'plakat' ? 'rysunek' : u === 'zdjecie' || u === 'ramka' ? 'zdjecie' : u === 'przejscie' ? 'przejscie' : null);
/** Krój jako podpis przycisku: nazwa narysowana samym sobą. */
export function probkaKroju(id, tekst) {
  const p = kroje[id].getPath(tekst, 0, 20, 20), b = p.getBoundingBox();
  return `<svg viewBox="${b.x1 - 1} 0 ${b.x2 - b.x1 + 2} 27" aria-hidden="true"><path d="${p.toPathData(2)}" fill="currentColor"/></svg>`;
}

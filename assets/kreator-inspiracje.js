/* Inspiracje kreatora: z układów, haseł, rysunków i zdjęć składa gotowe przepisy na wybrany gadżet.
   Kolejność i zasady: projekt kreatora, rozdział 6.2 („Kolejność”). Czysty moduł, bez DOM. */
import { dostepne, kolorFirmy, barwyLogo, kadrMotywu, oddech, przejscieFirmy } from './uklady.js';
import * as H from './kreator-hasla.js';
import { PRZEJSCIA } from './kreator-przejscia.js';

export const nowyPrzepis = (z = {}) => ({
  id: 'wlasny', uklad: 'pod', branza: null, wiersze: null, wierszeTekst: null, kroj: 'anton', rysunek: null, zdjecie: null, przejscie: null, logoSkala: 1, rysunekSkala: 1, zamien: false,
  ...z,
  teksty: { haslo: '', dopisek: '', uslugi: ['', '', '', ''], kontakt: '', ...z.teksty },
  swoje: { haslo: false, dopisek: false, ...z.swoje },
  kolory: { tlo: null, tekst: null, rysunek: null, ...z.kolory },
});

// Krój nadaje inspiracjom różny charakter; klient może go zmienić w dopracowaniu.
const KROJ = { komiks: 'patrick', pieczec: 'saira', kolory: 'alfa', wzor: 'barlow', tlo: 'barlow', obok: 'barlow', pod: 'barlow', ramka: 'patrick' };
export const krojUkladu = (uklad) => KROJ[uklad] ?? 'anton';
const KOLEJNE = { haslo: ['alfa', 'caveat'], pieczec: ['barlow', 'anton'] };
const PROSTE = ['obok', 'pod'];
const maly = (g) => Math.max(g.pole.W, g.pole.H) < 50 || Math.min(g.pole.W, g.pole.H) < 40;

const LISTY = ['rysunki', 'zdjecia', 'przejscia'], BEZ_DOPISKU = ['obok', 'pod', 'wzor'];
const pula = (branza, limit) => [...(H.HASLA[branza] ?? []), ...H.HASLA.ogolne].filter((h) => h.haslo.length <= limit);
const samo = (h) => !h.tylkoObraz && h.do.includes('obok');
/** Rozdaje hasła na gotowe karty. Najpierw wybierają obrazy, do których hasła napisano, potem układy bez dopisku, bo pasuje do nich najmniej haseł,
    na końcu reszta po kolei. Gdy nowe hasła się skończą, wraca to, którego użyliśmy najrzadziej. */
function rozdaj(karty, branza, limit) {
  const wszystkie = pula(branza, limit), ile = new Map(wszystkie.map((h) => [h, 0])), przydzial = new Map();
  const wez = (karta, ...grupy) => {
    const l = grupy.find((g) => g.some((h) => !ile.get(h))) ?? grupy.flat(), h = l.reduce((a, x) => (ile.get(x) < ile.get(a) ? x : a));
    ile.set(h, ile.get(h) + 1); przydzial.set(karta, h);
  };
  const obraz = (p) => p.rysunek ?? p.zdjecie?.id ?? p.przejscie?.id, wlasne = (p) => wszystkie.filter((h) => h.do.includes(p.uklad) && LISTY.some((l) => h[l]?.includes(obraz(p)))), same = wszystkie.filter(samo);
  for (const p of karty) { const l = obraz(p) ? wlasne(p) : []; if (l.length) wez(p, l, same); }
  for (const p of karty) if (!przydzial.has(p) && (obraz(p) || BEZ_DOPISKU.includes(p.uklad))) wez(p, same);
  for (const p of karty) if (!przydzial.has(p)) wez(p, wszystkie.filter((h) => !h.tylkoObraz && h.do.includes(p.uklad)), same);
  return karty.map((p) => { const h = przydzial.get(p); return nowyPrzepis({ ...p, wierszeTekst: h.wiersze ?? null, teksty: { haslo: h.haslo, dopisek: h.dopisek ?? '' } }); });
}

/** Czy rysunek będzie na tym polu dość duży, żeby kreski się nie zlały (projekt, 6.3). Liczymy z miejsca, które zostawia mu układ. */
export function miesciSie(r, g) {
  const m = 2 * oddech(g.pole), { W, H } = g.pole, [w, h] = g.naczynie?.ucho ? [g.widoczne * .98, H - 10] : g.naczynie && W > g.widoczne * 1.3 ? [g.widoczne * 1.06, H * .5] : W / H > 1.5 ? [(W - m) * .5, H - m] : [W - m, (H - m) * .52];
  return !r.minMm || Math.min(h, w * r.H / r.W) >= r.minMm * .96;
}
/** Układy do wyboru; komiks i plakat tylko wtedy, gdy jest rysunek, który się tu zmieści. */
export const ukladyNa = (g, opcje, rysunki) => { const l = dostepne(g, opcje).filter((u) => !['komiks', 'plakat'].includes(u) || rysunki.some((r) => r.typ === u && miesciSie(r, g))); return l.length ? l : dostepne(g, opcje); };

/** Wszystkie propozycje na gadżet: pierwsze sześć to ekran otwarcia, reszta czeka pod „Pokaż więcej”. */
export function inspiracje(gadzet, logo, branza, { rysunki = [], zdjecia = [], wzornik = false } = {}) {
  const b = branza && branza !== 'inna' ? branza : null;
  if (maly(gadzet)) return krotkie(gadzet, b);
  const uklady = ukladyNa(gadzet, { logo, haslo: true, wzornik }, rysunki);
  const prosty = uklady.find((u) => PROSTE.includes(u));
  const wybor = (lista, typ) => { const l = lista.filter((x) => (!typ || x.typ === typ) && !x.klienta); return [...l.filter((x) => x.branza === b), ...l.filter((x) => x.branza === 'ogolne')]; };
  // szeroki, niski rysunek wychodzi na stronie kubka drobny, więc go tam nie proponujemy; w panelu dalej jest do wyboru
  const min = (r) => miesciSie(r, gadzet) && !(r.typ === 'komiks' && gadzet.naczynie?.ucho && r.W / r.H > 1.8), ostre = (z) => { const [w, h] = pikseli(z); return 25.4 / Math.max(gadzet.pole.W / w, gadzet.pole.H / h) >= 220; };
  const jeden = (uklad, nr = 0) => {
    const p = { id: `${b ?? 'ogolne'}-${uklad}${nr ? `-${nr + 1}` : ''}`, uklad, branza: b, kroj: nr && KOLEJNE[uklad] ? KOLEJNE[uklad][(nr - 1) % 2] : krojUkladu(uklad) };
    if (uklad === 'komiks' || uklad === 'plakat') { const r = wybor(rysunki, uklad).filter(min)[nr]; if (!r) return null; p.rysunek = r.id; }
    // w ramce stoi pies szefa, bo to miejsce na zdjęcie klienta
    if (uklad === 'zdjecie' || uklad === 'ramka') { const z = uklad === 'ramka' ? zdjecia.find((x) => x.klienta) : wybor(zdjecia).filter(ostre)[nr]; if (!z) return null; p.zdjecie = { id: z.id, src: null, px: pikseli(z), kadr: kadrDla(z, gadzet, uklad), klienta: false, zostaw: false }; }
    // pierwsze przejście bierze kolory z logo, następne to gotowe pary
    if (uklad === 'przejscie') { const id = nr ? Object.keys(PRZEJSCIA)[nr - 1] : null; if (nr && !id) return null; p.przejscie = id ? { id } : zLogo(logo, b); }
    return p;
  };
  // bez zdjęcia z własnej branży zaczynają rysunki, bo to one są o niej; kawa pasuje na wejście tylko do gastronomii
  const zeZdjeciem = !b || b === 'gastronomia' || wybor(zdjecia).filter(ostre)[0]?.branza === b, NA_START = ['komiks', 'plakat', 'przejscie', 'zdjecie', 'ramka'];
  const wszystkie = uklady.filter((u) => !PROSTE.includes(u)), glowne = zeZdjeciem ? wszystkie : [...NA_START.filter((u) => wszystkie.includes(u)), ...wszystkie.filter((u) => !NA_START.includes(u))], rysowane = glowne.filter((u) => u === 'komiks' || u === 'plakat');
  // przy farbach i grawerze drugi rysunek stoi zaraz za pierwszym, bo to on wyróżnia projekt
  const kolejka = gadzet.technika.klasa === 'pelny' ? glowne.map((u) => [u, 0]) : [...rysowane.map((u) => [u, 0]), ...rysowane.slice(0, 1).map((u) => [u, 1]), ...glowne.filter((u) => !rysowane.includes(u)).map((u) => [u, 0])];
  const pierwsze = [], dalsze = [];
  let naprosty = null;
  for (const [u, n] of kolejka) {
    if (pierwsze.length === 5 && naprosty === null) naprosty = jeden(prosty) ?? false; // szóste miejsce na pierwszym ekranie
    const p = jeden(u, n); if (p) (pierwsze.length < 5 ? pierwsze : dalsze).push(p);
  }
  naprosty ??= jeden(prosty);
  const reszta = [];
  for (const n of [1, 2, 3]) for (const u of ['zdjecie', 'przejscie', 'komiks', 'plakat']) if (glowne.includes(u) && !kolejka.some(([x, y]) => x === u && y === n)) { const p = jeden(u, n); if (p) reszta.push(p); }
  // pole za małe na rysunki: szóstkę dopełniają kolejne hasła i pieczęcie
  for (const [u, n] of [['haslo', 1], ['pieczec', 1], ['haslo', 2], ['pieczec', 2]]) if (glowne.includes(u) && pierwsze.length < 5 && !rysowane.length) { const p = jeden(u, n); if (p) pierwsze.push(p); }
  return rozdaj([...pierwsze, naprosty, ...dalsze, ...reszta].filter(Boolean), b, 45);
}
/** Gęstość w druku liczymy z oryginału: w makiecie leży jego pomniejszona kopia. */
const pikseli = (z) => z.pxOryginalu ?? z.px;
/** Na butelce motyw zdjęcia staje jak najbliżej przodu; na kubku z uchem zdjęcie obiega obie strony, więc zostaje pośrodku. */
export const srodekKadru = (z, g) => (g.naczynie?.ucho ? .5 : kadrMotywu(z, g.pole.W, g.pole.H));
/** Startowy kadr zdjęcia ze spisu: motyw na przodzie albo w środku ramki. Wysokość ramki na butelce zależy od napisów, więc bierzemy typową. */
export function kadrDla(z, g, uklad) {
  const { W, H } = g.pole, naczynie = Boolean(g.naczynie), w = naczynie ? Math.min(W, g.widoczne) : W;
  return { x: !z ? .5 : uklad === 'ramka' ? kadrMotywu(z, w, g.naczynie?.ucho ? H - 10 : Math.min(H * .55, w * 1.1)) : srodekKadru(z, g), y: .5, skala: 1 };
}
/** Przejście w kolorach firmy: z jednego koloru logo w drugi albo w sąsiedni odcień. */
export const zLogo = (logo, branza) => { const od = kolorFirmy(logo, { branza }), drugi = barwyLogo(logo).find((k) => k !== od && zywy(k)); return { od, do: przejscieFirmy(od, drugi).at(-1)[1] }; };
const zywy = (h) => { const t = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return Math.max(...t) - Math.min(...t) > 40; };

/** Małe pole (długopis, rączka): układ jest jeden, różnią się hasła. Długopis bierze tylko hasła o pisaniu, bo żart o cieście na nim nie działa. */
function krotkie(gadzet, b) {
  const limit = Math.max(18, Math.round(gadzet.pole.W * .4)), uklad = gadzet.pole.W / gadzet.pole.H > 2.4 ? 'obok' : 'pod';
  const [pierwsze, ...oNim] = H.HASLA_DLUGOPIS, lista = (gadzet.typ === 'dlugopis' ? [pierwsze, ...(H.HASLA_DLUGOPIS_BRANZ[b] ?? []), ...oNim] : pula(b, limit).filter(samo)).filter((h) => h.haslo.length <= limit).slice(0, 12), kroje = ['barlow', 'patrick', 'saira', 'anton', 'caveat', 'barlow'];
  return lista.map((h, i) => nowyPrzepis({ id: `${b ?? 'ogolne'}-krotkie-${i + 1}`, uklad, branza: b, kroj: kroje[i % kroje.length], wierszeTekst: h.wiersze ?? null, teksty: { haslo: h.haslo, dopisek: '' } }));
}

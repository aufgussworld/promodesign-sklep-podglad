/* Podgląd projektu na zdjęciu gadżetu (canvas) i płaski, wiążący podgląd w milimetrach (SVG).
   Zdjęcia produktów są z obcych adresów, więc canvas zostaje „zabrudzony”: nigdy nie czytamy z niego pikseli,
   całe światło nakładają tryby mieszania i maski. */
import { adresZdjecia, wymiaryZdjecia, spisZdjec } from './kreator-zasoby.js';

const KUBEK = [{ id: 'A', nazwa: 'Lewa strona' }, { id: 'B', nazwa: 'Prawa strona' }];
const DOOKOLA = [{ id: 'przod', nazwa: 'Przód' }, { id: 'bok', nazwa: 'Bok' }, { id: 'tyl', nazwa: 'Tył' }];
export const widoki = (g) => (!g.naczynie ? [{ id: 'calosc', nazwa: 'Na gadżecie' }] : g.naczynie.ucho ? KUBEK
  : g.pole.W > g.naczynie.obwod / 2 ? DOOKOLA : DOOKOLA.slice(0, 1)); // mały nadruk z przodu: z boku i z tyłu nie ma czego oglądać
/** Szerokość do wysokości kadru: przydaje się do ustawienia proporcji canvasa, na którym gadżet nie ma pustych boków. */
export const proporcje = (g) => g.zdjecie.kadr[2] / g.zdjecie.kadr[3];

// ── Pamięć ──────────────────────────────────────────────
/** Pamięć na canvasy z limitem pikseli; wypada to, czego najdawniej nikt nie użył. */
class Pamiec {
  constructor(limit) { this.limit = limit; this.m = new Map(); }
  wez(k) { const v = this.m.get(k); if (v) { this.m.delete(k); this.m.set(k, v); } return v; }
  daj(k, v) {
    this.m.set(k, v);
    let suma = 0; for (const x of this.m.values()) suma += x.width ? x.width * x.height : 0;
    for (const [n, x] of this.m) { if (suma <= this.limit || n === k) break; if (x.width) { suma -= x.width * x.height; this.m.delete(n); } }
    return v;
  }
  /** Obietnica zostaje w pamięci tylko na czas liczenia; potem leży tam gotowy canvas. */
  licz(k, zrob) {
    const jest = this.wez(k); if (jest) return jest;
    const o = zrob().then((v) => { if (this.m.get(k) === o) this.m.delete(k); return this.daj(k, v); }, (e) => { this.m.delete(k); throw e; });
    this.m.set(k, o);
    return o;
  }
}
const GOTOWE = new Pamiec(24e6), PLASKIE = new Pamiec(24e6), TLA = new Pamiec(10e6);

const odciski = new WeakMap();
/** Skrót treści wyniku: ten sam projekt złożony drugi raz trafia w pamięć, choć jest nowym obiektem. */
function odcisk(w) {
  let o = odciski.get(w);
  if (!o) {
    let a = 0x811c9dc5, b = 0x1b873593;
    const dodaj = (s, krok = 1) => { for (let i = 0; i < s.length; i += krok) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b ^ c, 0x85ebca6b) + 1; } a = Math.imul(a ^ s.length, 0x01000193); };
    dodaj(`${w.W}|${w.H}|${w.spod ?? ''}|${w.svg ?? ''}`);
    for (const z of w.zdjecia ?? []) { dodaj(JSON.stringify([z.id, z.x, z.y, z.w, z.h, z.r, z.kadr])); dodaj(z.src ?? '', z.src?.length > 4e5 ? 7 : 1); } // zdjęcie klienta ma megabajty, wystarczy co siódmy znak
    odciski.set(w, o = `${(a >>> 0).toString(36)}${(b >>> 0).toString(36)}`);
  }
  return o;
}

/** Czekamy na zdarzenie „load”, bo decode() w karcie w tle potrafi nie odpowiedzieć aż do jej odsłonięcia. */
const wczytany = (url) => new Promise((ok, zle) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => zle(new Error(`Nie wczytał się obraz ${url.slice(0, 120)}`)); i.src = url; });
const obrazy = new Map();
function obraz(url) {
  if (!obrazy.has(url)) {
    const o = wczytany(url);
    o.catch(() => obrazy.delete(url));
    obrazy.set(url, o);
    if (url.startsWith('data:') && obrazy.size > 40) obrazy.delete(obrazy.keys().next().value);
  }
  return obrazy.get(url);
}
const plotno = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); const k = c.getContext('2d'); k.imageSmoothingQuality = 'high'; return [c, k]; };

// ── Płaski projekt ──────────────────────────────────────
/** Zdjęcie wypełnia prostokąt jedną skalą w obu osiach; kadr.x i kadr.y (0–1) wybierają, co zostaje po przycięciu. */
export function przyciecie(iw, ih, w, h, { x = .5, y = .5, skala = 1 } = {}) {
  const s = Math.max(w / iw, h / ih) * Math.max(1, skala), sw = w / s, sh = h / s;
  return { sx: (iw - sw) * x, sy: (ih - sh) * y, sw, sh };
}
/** z.r to obrót w stopniach (układ na wąskim polu pionowym stoi pod kątem −90); w i h opisują miejsce już po obrocie. */
const przedObrotem = (z) => (Math.abs(z.r ?? 0) % 180 === 90 ? [z.h, z.w] : [z.w, z.h]);
const adresZ = (z) => z.src ?? z.url ?? adresZdjecia(z.id);

async function svgObraz(wnetrze, W, H, px) {
  const url = URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W * px}" height="${H * px}" viewBox="0 0 ${W} ${H}">${wnetrze}</svg>`], { type: 'image/svg+xml' }));
  try { return await wczytany(url); } finally { setTimeout(() => URL.revokeObjectURL(url), 4000); }
}
/** Cały projekt na przezroczystym canvasie, px pikseli na milimetr. Kolejność: spód, zdjęcia, reszta. */
const plaski = (w, px) => PLASKIE.licz(`${odcisk(w)}|${px}`, async () => {
  if (w.zdjecia?.some((z) => z.id && !z.src)) await spisZdjec().catch(() => null);
  const [spod, svg, ...foto] = await Promise.all([w.spod ? svgObraz(w.spod, w.W, w.H, px) : null, w.svg ? svgObraz(w.svg, w.W, w.H, px) : null, ...(w.zdjecia ?? []).map((z) => obraz(adresZ(z)))]);
  const [c, k] = plotno(w.W * px, w.H * px);
  if (spod) k.drawImage(spod, 0, 0, c.width, c.height);
  (w.zdjecia ?? []).forEach((z, i) => {
    const f = foto[i], [a, b] = przedObrotem(z), { sx, sy, sw, sh } = przyciecie(f.naturalWidth, f.naturalHeight, a, b, z.kadr);
    k.save();
    k.translate((z.x + z.w / 2) * px, (z.y + z.h / 2) * px); if (z.r) k.rotate(z.r * Math.PI / 180);
    k.drawImage(f, sx, sy, sw, sh, -a / 2 * px, -b / 2 * px, a * px, b * px);
    k.restore();
  });
  if (svg) k.drawImage(svg, 0, 0, c.width, c.height);
  return c;
});
/** Gęstość płaskiego projektu: zawsze co najmniej 8 px/mm, a potem zmniejszanie o połowę, żeby cienkie linie nie migotały. */
async function projekt(w, potrzeba) {
  const limit = Math.sqrt(9e6 / (w.W * w.H)), px = Math.min([8, 12, 16, 24, 32, 48].find((v) => v >= potrzeba) ?? 48, Math.max(8, limit));
  let c = await plaski(w, px), g = px;
  while (g / 2 >= potrzeba * 1.2 && c.width > 64) { const [m, k] = plotno(c.width / 2, c.height / 2); k.drawImage(c, 0, 0, m.width, m.height); c = m; g /= 2; }
  return { c, px: c.width / w.W, py: c.height / w.H };
}

// ── Zdjęcie gadżetu ─────────────────────────────────────
const UCHO = 1.06; // na karcie inspiracji mieści się całe ucho i odrobina tła za nim
/** Jak zdjęcie leży na canvasie: X = ox + s·x, Y = oy + s·y. Kadr musi wejść cały, a w wolnym miejscu widać resztę gadżetu.
    Na karcie inspiracji liczy się nadruk, więc kubek stoi tak blisko, jak się da: widać go od brzegu po cień pod dnem i razem z uchem, bo ucięte wyglądało na zły kadr.
    Butelkę na życzenie pokazujemy całą, od zakrętki do dna. */
function ulozenie(g, pw, ph, lustro, ujecie) {
  const z = g.zdjecie, odbij = ([x, y, w, h]) => (lustro ? [z.wym[0] - x - w, y, w, h] : [x, y, w, h]);
  const B = odbij(z.calosc ?? z.kadr), M = ujecie === 'caly' ? B : odbij(z.kadr), s = Math.min(pw / M[2], ph / M[3]) * .97, okno = [pw / s, ph / s];
  const os = (i) => (B[i + 2] <= okno[i] ? B[i] + B[i + 2] / 2 : Math.min(Math.max(M[i] + M[i + 2] / 2, B[i] + okno[i] / 2), B[i] + B[i + 2] - okno[i] / 2)) - okno[i] / 2;
  if (ujecie === 'karta') {
    const korpus = z.x1 - z.x0, ucho = z.kadr[0] + z.kadr[2] - z.x1, luz = korpus * .004, S = Math.min(pw / (korpus + luz + ucho * UCHO), ph / M[3] / 1.03), w = pw / S, zapas = Math.max(0, w - korpus - ucho - 2 * luz) / 2;
    return { s: S, ox: -(lustro ? z.wym[0] - z.x0 + luz + zapas - w : z.x0 - luz - zapas) * S, oy: ph / 2 - (M[1] + M[3] / 2) * S };
  }
  return { s, ox: -os(0) * s, oy: -os(1) * s };
}
/** Długopis stoi na zdjęciu pionowo, a pokazujemy go leżącego, tak jak czyta się napis. Wszystkie wymiary w danych są już po obrocie. */
function obrocone(f, { obrot, wym: [w, h] }) {
  if (!obrot) return f;
  const [c, k] = plotno(w, h); k.fillStyle = '#fff'; k.fillRect(0, 0, w, h);
  k.translate(w / 2, h / 2); k.rotate(obrot * Math.PI / 180); k.drawImage(f, -f.naturalWidth / 2, -f.naturalHeight / 2);
  return c;
}
/** Samo zdjęcie w kadrze, w pikselach canvasa. Strona A kubka powstaje z lustrzanego odbicia. */
const tlo = (g, pw, ph, lustro, ujecie) => TLA.licz(`${g.zdjecie.url}|${g.zdjecie.kadr}|${pw}x${ph}|${lustro}|${ujecie}`, async () => {
  const z = g.zdjecie, f = obrocone(await obraz(z.url), z), { s, ox, oy } = ulozenie(g, pw, ph, lustro, ujecie), [c, k] = plotno(pw, ph);
  k.fillStyle = '#fff'; k.fillRect(0, 0, pw, ph);
  if (lustro) { k.translate(ox + z.wym[0] * s, oy); k.scale(-1, 1); } else k.translate(ox, oy);
  k.drawImage(f, 0, 0, z.wym[0] * s, z.wym[1] * s);
  k.setTransform(1, 0, 0, 1, 0, 0);
  // zdjęcia białych kubków wpadają w fiolet; butelka ma korek w swoim kolorze, więc jej nie odbarwiamy
  if (g.naczynie?.ucho && !g.ciemny) { k.globalCompositeOperation = 'saturation'; k.fillStyle = '#808080'; k.fillRect(0, 0, pw, ph); }
  k.globalCompositeOperation = 'lighter'; k.fillStyle = '#060606'; k.fillRect(0, 0, pw, ph); // tło zdjęcia bywa odrobinę szare, a kadr ma się zlać z białą stroną
  return c;
});

// ── Nadruk na walcu i na płaskim ────────────────────────
/** Milimetr pola pośrodku widoku. Z boku butelka obraca się o tyle, żeby logo i hasło z przodu schowały się całe, bo skrawek przy krawędzi wygląda jak błąd (4 mm to obręcz pieczęci i brzeg tabliczki). */
function srodekWidoku(g, w, widok) {
  const [a, b] = g.naczynie.ucho ? g.srodki : [w.przod ?? g.srodki[0]], o = g.naczynie.obwod; if (widok !== 'bok') return widok === 'B' ? b : widok === 'tyl' ? a + o / 2 : a;
  const r = Object.values(w.ramki ?? {}).flat(), lewo = Math.min(a - .36 * o, Math.min(...r.map((q) => q.x)) - 4 - o / 4), prawo = Math.max(a + .36 * o, Math.max(...r.map((q) => q.x + q.w)) + 4 + o / 4);
  return g.pole.W - prawo > lewo + 1 ? prawo : lewo; // z tej strony, z której szew jest dalej
}
/** Gdzie na canvasie leżą ścianki i środek pola. */
function walec(g, u, lustro) {
  const z = g.zdjecie, [a, b] = lustro ? [z.wym[0] - z.x1, z.wym[0] - z.x0] : [z.x0, z.x1], r = (b - a) / 2 * u.s;
  return { cx: u.ox + (a + b) / 2 * u.s, r, mm: 2 * r / g.naczynie.D, y: u.oy + z.y * u.s, luk: (z.luk ?? [0, 0]).map((v) => v * u.s), dno: u.oy + (z.dno ?? z.wym[1]) * u.s };
}
/** Kolumna po kolumnie: x na zdjęciu → kąt na walcu → milimetr pola. Góra i dół wyginają się tak jak brzegi naczynia. */
async function nadrukWalec(k, g, w, u, widok, lustro, zawijanie, styk = true) {
  const { cx, r, mm, y, luk, dno } = walec(g, u, lustro), D = g.naczynie.D, obw = g.naczynie.obwod, srodek = srodekWidoku(g, w, widok);
  const { c, px } = await projekt(w, mm), H = w.H * mm, y0 = y - H / 2, pol = (zawijanie ? .997 * r : Math.min(r, g.widoczne / 2 * mm));
  const naMm = zawijanie ? (x) => srodek + Math.asin(Math.max(-1, Math.min(1, (x - cx) / r))) * D / 2 : (x) => srodek + (x - cx) / mm;
  const ksztalt = [[], []]; // górny i dolny brzeg nadruku
  const petle = g.naczynie.ucho ? [0] : [0, obw, -obw]; // bez ucha nadruk obiega naczynie, więc za brzegiem pola zaczyna się jego drugi koniec
  for (let X = Math.floor(cx - pol); X < cx + pol; X++) {
    const lewo = Math.max(X, cx - pol), prawo = Math.min(X + 1, cx + pol); if (prawo <= lewo) continue;
    const m0 = naMm(lewo), m1 = naMm(prawo), uu = Math.min(1, Math.abs(((lewo + prawo) / 2 - cx) / r)), z = 1 - Math.sqrt(1 - uu * uu);
    const gora = zawijanie ? y0 - luk[0] * z : y0, dol = zawijanie ? y0 + H - luk[1] * z : y0 + H;
    ksztalt[0].push([(lewo + prawo) / 2, gora]); ksztalt[1].unshift([(lewo + prawo) / 2, Math.min(dol, dno - luk[1] * z)]); // na wprost przycinamy tylko to, co wystaje poza dno naczynia
    for (const o of petle) {
      const a = Math.max(0, m0 - o), b = Math.min(w.W, m1 - o); if (b <= a) continue;
      const pelna = b - a > (m1 - m0) * .999, X0 = pelna ? X : lewo + (a + o - m0) / (m1 - m0) * (prawo - lewo), szer = pelna && prawo - lewo > .999 ? 1 : (b - a) / (m1 - m0) * (prawo - lewo);
      const s0 = Math.min(a * px, c.width - .01);
      k.drawImage(c, s0, 0, Math.max(.01, Math.min((b - a) * px, c.width - s0)), c.height, X0, gora - .7, szer, dol - gora + 1.4);
    }
  }
  // kolumny kończą się skokami co piksel, więc brzeg wygładza maska z tych samych punktów
  const maska = new Path2D(), punkty = [[-9, ksztalt[0][0][1]], ...ksztalt[0], [k.canvas.width + 9, ksztalt[0].at(-1)[1]], [k.canvas.width + 9, ksztalt[1][0][1]], ...ksztalt[1], [-9, ksztalt[1].at(-1)[1]]];
  punkty.forEach(([a, b], i) => (i ? maska.lineTo(a, b) : maska.moveTo(a, b))); maska.closePath();
  k.save(); k.globalCompositeOperation = 'destination-in'; k.fill(maska); k.restore();
  // styk brzegów: cienka kreska tam, gdzie koniec nadruku spotyka początek
  if (styk && !g.naczynie.ucho && zawijanie && w.W > obw - 6) for (const m of [0, obw]) {
    const kat = (m - srodek) / (D / 2); if (Math.abs(kat) > 1.2) continue;
    const X = cx + Math.sin(kat) * r, z = 1 - Math.cos(kat), gr = Math.max(1, mm * .28);
    k.save(); k.globalCompositeOperation = 'source-atop';
    k.fillStyle = 'rgba(0,0,0,.38)'; k.fillRect(X - gr / 2, y0 - luk[0] * z, gr, H); k.fillStyle = 'rgba(255,255,255,.35)'; k.fillRect(X + gr / 2, y0 - luk[0] * z, gr, H); k.restore();
  }
}
async function nadrukPlaski(k, g, w, u) {
  const { x, y, szer, wys } = g.zdjecie.px, { c } = await projekt(w, szer * u.s / w.W);
  k.drawImage(c, u.ox + x * u.s, u.oy + y * u.s, szer * u.s, wys * u.s);
}

// ── Światło ─────────────────────────────────────────────
const przezNadruk = (k, styl, w, h) => { k.save(); k.globalCompositeOperation = 'source-atop'; k.fillStyle = styl; k.fillRect(0, 0, w, h); k.restore(); };
const przejscie = (k, x0, y0, x1, y1, stopnie) => { const p = k.createLinearGradient(x0, y0, x1, y1); for (const [o, b] of stopnie) p.addColorStop(o, b); return p; };
/** Kawałek zdjęcia w kształcie nadruku: tak odblaski wracają na wierzch farby. */
function wycinek(foto, warstwa, razy = 1) {
  const [c, k] = plotno(foto.width, foto.height);
  k.globalCompositeOperation = 'lighter'; for (let i = 0; i < razy; i++) k.drawImage(foto, 0, 0);
  k.globalCompositeOperation = 'destination-in'; k.drawImage(warstwa, 0, 0);
  return [c, k];
}
/** Sam pas odblasku z jasnego naczynia: zdjęcie pomnożone pięć razy przez siebie gasi wszystko, co nie jest prawie białe.
    Pas ma w zdjęciu ostre brzegi i przecinałby logo jak folia, więc rozmywamy go: w dół do małego plótna i z powrotem (filtra „blur” nie zna Safari). */
function odblask(foto, warstwa) {
  const [c, k] = plotno(foto.width, foto.height); k.drawImage(foto, 0, 0);
  k.globalCompositeOperation = 'multiply'; for (let i = 0; i < 5; i++) k.drawImage(c, 0, 0);
  const [m, mk] = plotno(foto.width / 28, foto.height / 28); mk.drawImage(c, 0, 0, m.width, m.height);
  k.globalCompositeOperation = 'copy'; k.drawImage(m, 0, 0, foto.width, foto.height);
  k.globalCompositeOperation = 'destination-in'; k.drawImage(warstwa, 0, 0);
  return c;
}
/** Ciemniejsze brzegi walca, jak w próbach na czarnym kubku. */
const brzegi = (k, cx, r) => przejscie(k, cx - r, 0, cx + r, 0, Array.from({ length: 21 }, (_, i) => { const u = i / 10 - 1; return [i / 20, `rgba(0,0,0,${(.38 * (1 - Math.sqrt(Math.max(0, 1 - u * u)))).toFixed(3)})`]; }));
const poloz = (k, co, tryb, moc = 1) => { k.save(); k.globalCompositeOperation = tryb; k.globalAlpha = moc; k.drawImage(co, 0, 0); k.restore(); };

/** Ślad lasera: metal pod farbą, z lekkim połyskiem i cienką krawędzią wgłębienia. */
function grawer(k, foto, warstwa, wk, metal, moc) {
  przezNadruk(wk, metal, foto.width, foto.height);
  const [cien, ck] = plotno(foto.width, foto.height), o = Math.max(.6, foto.width / 900);
  ck.drawImage(warstwa, 0, 0); ck.globalCompositeOperation = 'source-in'; ck.fillStyle = '#000'; ck.fillRect(0, 0, foto.width, foto.height);
  k.save(); k.globalAlpha = moc; k.drawImage(cien, 0, -o); k.restore();
  poloz(k, warstwa, 'source-over');
}

async function maluj(g, w, widok, zawijanie, pw, ph, ujecie) {
  const z = g.zdjecie, lustro = z.lustro === widok, u = ulozenie(g, pw, ph, lustro, ujecie), foto = await tlo(g, pw, ph, lustro, ujecie);
  const [warstwa, wk] = plotno(pw, ph);
  if (g.naczynie) await nadrukWalec(wk, g, w, u, widok, lustro, zawijanie, ujecie !== 'lista'); else await nadrukPlaski(wk, g, w, u);
  const [c, k] = plotno(pw, ph);
  k.drawImage(foto, 0, 0);
  if (g.naczynie) {
    const { cx, r } = walec(g, u, lustro);
    if (g.technika.klasa === 'grawer') {
      grawer(k, foto, warstwa, wk, przejscie(wk, cx - r, 0, cx + r, 0, [[0, 'rgba(0,0,0,.4)'], [.24, 'rgba(255,255,255,.1)'], [.42, 'rgba(0,0,0,.24)'], [.6, 'rgba(0,0,0,.08)'], [.8, 'rgba(0,0,0,.3)'], [1, 'rgba(0,0,0,.45)']]), .35);
    } else if (g.ciemny) {
      przezNadruk(wk, brzegi(wk, cx, r), pw, ph);
      poloz(k, warstwa, 'source-over'); poloz(k, wycinek(foto, warstwa)[0], 'lighter', .5);
    } else { poloz(k, warstwa, 'multiply'); poloz(k, odblask(foto, warstwa), 'screen', .07); }
  } else if (g.technika.klasa === 'grawer') {
    const { y, wys } = z.px, g0 = u.oy + y * u.s, g1 = g0 + wys * u.s;
    grawer(k, foto, warstwa, wk, przejscie(wk, 0, g0, 0, g1, [[0, 'rgba(0,0,0,.18)'], [.3, 'rgba(255,255,255,.35)'], [.55, 'rgba(255,255,255,.05)'], [1, 'rgba(0,0,0,.3)']]), .5);
  } else { // tkanina: farba przejmuje splot, bo rozjaśnione zdjęcie materiału lekko ją przyciemnia
    if (g.ciemny) { const [t, tk] = wycinek(foto, warstwa, 4); przezNadruk(tk, 'rgba(255,255,255,.55)', pw, ph); poloz(wk, t, 'multiply'); }
    poloz(k, warstwa, g.ciemny ? 'source-over' : 'multiply', .96);
  }
  return c;
}
/** Gdy zdjęcia produktu nie da się pobrać: płaski projekt na barwie gadżetu. */
async function zastepczy(g, w, pw, ph) {
  const [c, k] = plotno(pw, ph), s = Math.min(pw / w.W, ph / w.H) * .94, { c: p } = await projekt(w, s), a = w.W * s, b = w.H * s;
  k.fillStyle = '#fff'; k.fillRect(0, 0, pw, ph); k.fillStyle = g.technika.klasa === 'grawer' && g.ciemny ? '#2a2a2c' : g.barwa; k.fillRect((pw - a) / 2, (ph - b) / 2, a, b); k.drawImage(p, (pw - a) / 2, (ph - b) / 2, a, b);
  return c;
}

const kolejka = new WeakMap();
/** Rysuje projekt na gadżecie; karta: true zbliża kubek z uchem na małej karcie, caly: true pokazuje całą butelkę. Oddaje true, a false, gdy w międzyczasie na ten sam canvas trafił nowszy rysunek albo canvas nie ma rozmiaru. */
export async function rysuj(canvas, { gadzet: g, wynik: w, widok = widoki(g)[0].id, zawijanie = true, karta = false, caly = false }) {
  const bilet = {}; kolejka.set(canvas, bilet);
  const gestosc = Math.min(2, Math.max(1, globalThis.devicePixelRatio || 1)), pw = Math.round((canvas.clientWidth || (canvas.isConnected ? 0 : canvas.width)) * gestosc), ph = Math.round((canvas.clientHeight || (canvas.isConnected ? 0 : canvas.height)) * gestosc);
  if (!pw || !ph || !w) return false;
  const ujecie = caly && g.typ === 'butelka' ? 'caly' : karta ? (g.naczynie?.ucho ? 'karta' : 'lista') : '', klucz = `${g.id}|${g.technika.klasa}|${g.zdjecie.url}|${widok}|${zawijanie}|${ujecie}|${pw}x${ph}|${odcisk(w)}`;
  let c = GOTOWE.licz(klucz, () => maluj(g, w, widok, zawijanie, pw, ph, ujecie));
  if (c instanceof Promise) { try { c = await c; } catch (e) { console.warn('Podgląd bez zdjęcia produktu:', e); c = await zastepczy(g, w, pw, ph); } }
  if (kolejka.get(canvas) !== bilet) return false;
  canvas.width = pw; canvas.height = ph;
  canvas.getContext('2d').drawImage(c, 0, 0);
  return true;
}

// ── Płaski podgląd w SVG ────────────────────────────────
let nr = 0;
/** Kompletny <svg> w milimetrach pola. Identyfikatory dostają przedrostek, bo na stronie stoi obok siebie wiele projektów. */
export function plaskiSvg(w, g, { klasa = '' } = {}) {
  const P = `pp${++nr}-`, swoje = (s = '') => s.replace(/\bid="([^"]+)"/g, `id="${P}$1"`).replace(/url\((['"]?)#([^)'"]+)\1\)/g, `url(#${P}$2)`).replace(/href="#([^"]+)"/g, `href="#${P}$1"`);
  const foto = (w.zdjecia ?? []).map((z) => {
    const px = z.px ?? wymiaryZdjecia(z.id), url = adresZ(z).replace(/&/g, '&amp;').replace(/"/g, '&quot;'), [a, b] = przedObrotem(z), { x = .5, y = .5, skala = 1 } = z.kadr ?? {}, s = Math.max(1, skala);
    const miejsce = `x="${-a / 2}" y="${-b / 2}" width="${a}" height="${b}"`, ustaw = `<g transform="translate(${z.x + z.w / 2} ${z.y + z.h / 2})${z.r ? ` rotate(${z.r})` : ''}">`;
    if (px) { const k = przyciecie(px[0], px[1], a, b, z.kadr); return `${ustaw}<svg ${miejsce} viewBox="${k.sx} ${k.sy} ${k.sw} ${k.sh}" preserveAspectRatio="none"><image href="${url}" width="${px[0]}" height="${px[1]}" preserveAspectRatio="none"/></svg></g>`; }
    // zdjęcie klienta bez znanych wymiarów: object-position liczy procent nadmiaru dokładnie tak jak kadr; ×10, bo HTML zaokrągla do pełnych pikseli
    const A = a * 10, B = b * 10;
    return `${ustaw}<g transform="scale(.1)"><foreignObject x="${-A / 2}" y="${-B / 2}" width="${A}" height="${B}"><div xmlns="http://www.w3.org/1999/xhtml" style="width:${A}px;height:${B}px;overflow:hidden"><img src="${url}" alt="" style="display:block;max-width:none;width:${A * s}px;height:${B * s}px;margin:${-(s - 1) * B * y}px 0 0 ${-(s - 1) * A * x}px;object-fit:cover;object-position:${x * 100}% ${y * 100}%"/></div></foreignObject></g></g>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg"${klasa ? ` class="${klasa}"` : ''} viewBox="0 0 ${w.W} ${w.H}" role="img" aria-label="Projekt na płasko, ${w.W} × ${w.H} mm"><rect width="${w.W}" height="${w.H}" fill="${g.barwa}"/>${swoje(w.spod)}${foto}${swoje(w.svg)}</svg>`;
}

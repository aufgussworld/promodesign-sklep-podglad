/* Zasoby kreatora: kroje (krzywe z plików TTF), rysunki, zdjęcia i przejścia. Każdy plik pobieramy raz. */
const adres = (sciezka) => new URL(`kreator/${sciezka}`, import.meta.url).href;

export const KROJE = [
  { id: 'anton', nazwa: 'Anton', plik: 'Anton-Regular.ttf' },
  { id: 'barlow', nazwa: 'Barlow Condensed', plik: 'BarlowCondensed-SemiBold.ttf' },
  { id: 'alfa', nazwa: 'Alfa Slab One', plik: 'AlfaSlabOne-Regular.ttf' },
  { id: 'saira', nazwa: 'Saira Stencil One', plik: 'SairaStencilOne-Regular.ttf' },
  { id: 'patrick', nazwa: 'Patrick Hand', plik: 'PatrickHand-Regular.ttf' },
  { id: 'caveat', nazwa: 'Caveat Brush', plik: 'CaveatBrush-Regular.ttf' },
];

const pamiec = new Map();
/** Zapamiętana obietnica; nieudana znika, więc następne wywołanie próbuje od nowa. */
function raz(klucz, zrob) {
  if (!pamiec.has(klucz)) { const o = Promise.resolve().then(zrob); o.catch(() => pamiec.delete(klucz)); pamiec.set(klucz, o); }
  return pamiec.get(klucz);
}
const pobierz = async (sciezka, jak) => { const r = await fetch(adres(sciezka)); if (!r.ok) throw new Error(`Brak pliku ${sciezka} (${r.status})`); return r[jak](); };

const kroje = () => raz('kroje', async () => {
  const m = await import(adres('opentype.min.mjs')), ot = m.parse ? m : m.default;
  return Object.fromEntries(await Promise.all(KROJE.map(async (k) => [k.id, ot.parse(await pobierz(`kroje/${k.plik}`, 'arrayBuffer'))])));
});
const przejscia = () => raz('przejscia', async () => (await import(new URL('kreator-przejscia.js', import.meta.url).href)).PRZEJSCIA);

const spis = {}; // wczytany spis zdjęć, do pytań bez czekania (płaski podgląd w SVG)
/** Spisy rysunków i zdjęć (rysunki.json, zdjecia.json). */
export async function indeksy() {
  const [rysunki, zdjecia] = await Promise.all([raz('rysunki', () => pobierz('rysunki.json', 'json')), spisZdjec()]);
  return { rysunki, zdjecia };
}
export const spisZdjec = () => raz('zdjecia', async () => { const l = await pobierz('zdjecia.json', 'json'); for (const z of l) spis[z.id] = z; return l; });
export const adresZdjecia = (id) => adres(spis[id]?.plik ?? `zdjecia/${id}.jpg`);
export const wymiaryZdjecia = (id) => spis[id]?.px ?? null;

/** Zasoby do złożenia projektu. Oddaje za każdym razem nowy zestaw, więc można do niego dopisać np. rysunek z AI. */
export async function zasoby({ rysunki = [], zdjecia = [] } = {}) {
  const [k, p, r] = await Promise.all([
    kroje(), przejscia(),
    Promise.all(rysunki.map(async (id) => [id, await raz(`rysunek/${id}`, () => pobierz(`rysunki/${id}.json`, 'json'))])),
    zdjecia.length ? spisZdjec() : null,
  ]);
  const z = zdjecia.map((id) => { if (!spis[id]) throw new Error(`Nie ma zdjęcia „${id}”`); return [id, { ...spis[id], url: adresZdjecia(id) }]; });
  return { kroje: k, przejscia: p, rysunki: Object.fromEntries(r), zdjecia: Object.fromEntries(z) };
}

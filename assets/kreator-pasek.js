/* Most między koszykiem, edytorem a kreatorem: miejsce z koszyka jako Gadżet, logo klienta jako Logo, projekt położony na zdjęciu.
   Na końcu pasek „Można i tak” w edytorze nadruku. Moduły kreatora dociągamy dopiero wtedy, gdy są potrzebne. */
import { esc, zl } from './sklep.js';
import * as N from './nadruk.js';
import { obejrzyjLogo } from './kreator-logo.js';

/** Pozycja koszyka → gadżet pokazowy kreatora. W sklepie kreator otworzy się na tym samym produkcie. */
export const MAPA = ['tomek', 'tomek', 'dlugopis', 'torba', 'butelka-przod'];
export const BRANZA = 'gastronomia'; // z tą branżą otwiera się kreator, dopóki klient nie wybierze tam innej
/** Nakład i logo jadą z klientem, żeby kreator pokazał tę samą cenę i ten sam znak. `nr` = nadruk, z którego klient wychodzi. Przykładowe logo podajemy tylko przy pomyśle, bo tam klient widział je na obrazku. */
export function adresKreatora(S, i, nr, reszta = {}) {
  if (i == null) return 'kreator.html'; // pusty koszyk
  const n = S.nadruki[nr], logo = n?.plik && !czyProjekt(n) && (reszta.pomysl || S.pliki[n.plik]?.adres) ? { logo: n.plik } : {};
  return `kreator.html?${new URLSearchParams({ g: MAPA[i], naklad: N.nakladNr(S, i), z: 'koszyk', ...logo, ...reszta })}`;
}
export const gr = (x) => zl(x / 100);

// ── Pamięć karty przeglądarki ───────────────────────────
export const pamiec = { wez: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } }, daj: (k, v) => { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); return true; } catch { return false; } } };
export const SPOSOBY = { logo: 'Samo logo', kreator: 'Kreator zdobienia', projekt: 'Mam gotowy projekt' };
/** Sposób zdobienia całego koszyka; null = klient jeszcze nie wybrał, więc widzi kafelki. */
export const sposob = (S) => { const s = pamiec.wez('pd-sposob'); return SPOSOBY[s] ? s : S.tryb === 'jak' ? null : 'logo'; };
const osobne = () => { try { return JSON.parse(pamiec.wez('pd-sposoby')) ?? {}; } catch { return {}; } };
export const czyProjekt = (n) => Boolean(n?.plik?.startsWith('projekt-'));
/** Sposób jednego nadruku: gotowy projekt w polu, wybór przy tym nadruku, a na końcu wybór z góry koszyka. Dopóki nowego projektu nie ma, zostaje poprzedni nadruk. */
export const sposobNr = (S, nr) => { const n = S.nadruki[nr], s = osobne()[nr]; if (czyProjekt(n)) return 'projekt'; if (s === 'kreator') return s; return !n.plik && (s ?? sposob(S)) === 'projekt' ? 'projekt' : 'logo'; };
export const ustawSposobNr = (nr, s) => pamiec.daj('pd-sposoby', JSON.stringify({ ...osobne(), [nr]: s }));

// ── Moduły kreatora ─────────────────────────────────────
let moduly_ = null;
export function moduly() {
  moduly_ ??= Promise.all(['kreator-stan', 'uklady', 'kreator-zasoby', 'kreator-inspiracje', 'kreator-hasla', 'kreator-firmy', 'kreator-podglad', 'kreator-gadzety'].map((m) => import(`./${m}.js`))).then((t) => Object.assign({}, ...t));
  moduly_.catch(() => { moduly_ = null; });
  return moduly_;
}
export const spisy = async () => { const M = await moduly(); return M.indeksy().catch(async () => ({ rysunki: [], zdjecia: await M.spisZdjec().catch(() => []) })); };
/** opcje.wzornik: projekt złożony wtedy, gdy sklep miał numery farb, dalej ma swoje kolory. */
export async function zlozony(przepis, g, logo, opcje = {}) {
  const M = await moduly(), nasz = przepis.rysunek && !przepis.rysunek.startsWith('ai-');
  const z = await M.zasoby({ rysunki: nasz ? [przepis.rysunek] : [], zdjecia: przepis.zdjecie?.id ? [przepis.zdjecie.id] : [] });
  if (przepis.rysunek && !nasz) z.rysunki[przepis.rysunek] = await (await fetch(new URL(`kreator/ai/${przepis.rysunek}.json`, import.meta.url))).json();
  return M.zloz(przepis, g, M.logoNaPole(logo, g), z, opcje);
}

// ── Logo klienta w kształcie z kreatora ─────────────────
/** Pliki, które klient sam dodał do koszyka. */
export const wlasneLoga = (S) => S.kolejnosc.map((id) => S.pliki[id]).filter((p) => p?.adres);
/** Logo do kreatora: to samo co w zapisanym projekcie, a gdy go już nie ma – pierwsze, o które o nic nie pytamy. */
export const logoWKoszyku = (S, id = null) => { const l = wlasneLoga(S).filter((p) => !N.najpierw(p)); return l.find((p) => p.id === id) ?? l[0] ?? null; };
/** Czemu farba nie odda pliku, słowami kreatora. Ponad 24 odcienie to w druku to samo co przejście. */
const FARBA_NIE = { przezrocze: 'przezroczystosc', duzo: 'przejscie' };
/** Pliki makiety mają napisy czcionką, a kreator potrzebuje krzywych, więc bierzemy ten sam znak narysowany krzywymi. null = brak logo albo pytanie bez odpowiedzi. */
export async function logoKlienta(p) {
  if (!p || N.najpierw(p)) return null;
  const { FIRMY, barwyObrazka } = await moduly(), L = FIRMY.gastronomia, raster = p.rodzaj === 'raster' || !p.czesci, barwy = !raster ? [] : p.adres ? await barwyObrazka(p.adres) : Object.values(L.czesci);
  const baza = { nazwa: p.nazwa, firma: p.nazwa.replace(/\.[^.]+$/, ''), w: p.w, h: p.h, raster, farbaNie: raster ? FARBA_NIE[p.farbaNie] ?? p.farbaNie ?? 'obrazek' : null, czesci: p.czesci ?? {}, barwy, ...(p.id ? { id: p.id } : {}), ...(p.na ? { na: p.na } : {}), ...(p.rodzaj === 'raster' && !p.osadzony ? { px: p.px } : {}) }; // przy obrazku w środku SVG `px` to wymiar arkusza, a nie piksele
  if (p.adres) return obejrzyjLogo(p.adres, { ...baza, svg: (f) => { const c = p.czesci && f != null ? Object.fromEntries(Object.keys(p.czesci).map((id) => [id, (typeof f === 'function' ? f(id) : f) ?? null])) : null; return N.miniatura(p, c).replace(/^<svg[^>]*>|<\/svg>$/g, ''); } });
  const biel = `<rect width="${p.w}" height="${p.h}" fill="#FFFFFF"/>`;
  if (p.rodzaj === 'raster') return { ...baza, ...(p.grafika === 'opaska' ? { w: L.w, h: L.h } : {}), svg: () => `${p.tlo && p.grafika !== 'opaska' ? biel : ''}${L.svg()}` };
  const plyta = (k, a, b, c) => `${k(a) ? `<rect width="30" height="14" rx="1.6" fill="${k(a)}"/>` : ''}<g transform="translate(1.35 .95) scale(.88)">${L.svg((id) => k(id === 'napis' ? b : c))}</g>`;
  const RYS = { logo: (k) => L.svg(() => k('logo')), logo2: (k) => L.svg(k), logoTlo: (k) => `${k('tlo') ? `<rect width="30" height="14" fill="${k('tlo')}"/>` : ''}${L.svg(k)}`, szyld: (k) => plyta(k, 'tablica', 'napis', 'lisc'), dwa: (k) => `${plyta(k, 'tablica', 'napisB', 'liscJ')}<g transform="translate(0 17)">${L.svg(k)}</g>` };
  return { ...baza, firma: L.firma, svg: (f) => RYS[p.grafika]((id) => (typeof f === 'function' ? f(id) : f ?? p.czesci[id])) };
}

// ── Miejsce z koszyka jako Gadżet z umowy ───────────────
const NACZYNIA = { 0: { D: 80, ucho: true, walec: true }, 1: { D: 86, ucho: false, walec: false }, 4: { D: 68, ucho: false, walec: true } }; // średnice z wymiarów produktów
const KLASY = { pelny: 'pelny', bez: 'grawer', folia: 'folia', numery: 'farby', niepewne: 'farby' };
const ciemne = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.18; };
export function zMiejsca(S, nr, { m = S.nadruki[nr].m, t = S.nadruki[nr].t } = {}) {
  const { i, poz } = N.czesci(nr), M = poz.miejsca[m], T = M.techniki.find((x) => x.id === t) ?? M.techniki[0], klasa = KLASY[N.zasada(T)], z = NACZYNIA[i], obwod = z ? Math.round(z.D * Math.PI * 10) / 10 : 0, w = N.dookola(M) ? Math.min(M.W, N.jednaStrona(M)) : M.W, ciemny = ciemne(M.tlo);
  return {
    id: `koszyk-${i}-${m}-${T.id}-${poz.kolor}`, kod: poz.kod, nazwa: poz.nazwa, krotko: poz.nazwa, typ: ['kubek', 'kubek', 'dlugopis', 'torba', 'butelka'][i], kolor: poz.kolor, barwa: M.tlo, ciemny, miejsce: M.nazwa, pole: { W: M.W, H: M.H }, ksztalt: M.ksztalt,
    technika: { id: T.id, nazwa: T.nazwa, klasa, biel: M.biel !== 'bialy', maxKolory: klasa === 'pelny' ? 0 : T.maxKolory || 1, barwa: klasa === 'grawer' ? '#8C8C91' : klasa === 'folia' ? '#C3C7CC' : null, wypal: Boolean(T.ostrz?.some((o) => o.poziom === 'info')) },
    naczynie: z ? { ...z, obwod } : null, srodki: z?.ucho && w < M.W ? [M.W / 2 - obwod / 4, M.W / 2 + obwod / 4] : [M.W / 2], widoczne: w,
    zdjecie: { typ: 'plaskie', url: M.obraz, wym: M.wym, px: M.px, kadr: [0, 0, ...M.wym], calosc: [0, 0, ...M.wym] }, naklady: poz.naklady, naklad: N.nakladNr(S, i), ceny: {}, blizniak: null, wzornikZmienia: false,
  };
}

// ── Projekt na zdjęciu miejsca ──────────────────────────
const wPliku = new Map();
/** Zdjęcie w środku SVG musi być wklejone, bo obrazek z obrazkiem nie sięga po pliki z zewnątrz. */
const osadzone = (url) => { if (!wPliku.has(url)) wPliku.set(url, fetch(url).then((r) => r.blob()).then((b) => new Promise((ok) => { const c = new FileReader(); c.onload = () => ok(c.result); c.readAsDataURL(b); }))); return wPliku.get(url); };
/** Wynik z układów jako zwykły plik na całe pole: koszyk umie go narysować i wycenić. */
export async function plikZWyniku(wynik) {
  const { plaskiSvg } = await moduly(); let svg = plaskiSvg(wynik, { barwa: 'none' });
  for (const [, a] of svg.matchAll(/href="((?!data:|#)[^"]+)"/g)) svg = svg.replaceAll(`"${a}"`, `"${await osadzone(a.replaceAll('&amp;', '&'))}"`);
  return { nazwa: 'projekt', typ: 'SVG', rodzaj: 'wektor', w: wynik.W, h: wynik.H, adres: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace('<svg ', `<svg width="${wynik.W}" height="${wynik.H}" `))}` };
}
/** Jak kadr() z koszyka, tylko zamiast logo stoi projekt na całe pole. */
export const kadrWyniku = async (poz, m, t, wynik, opcje = {}) => N.kadr(poz, m, { n: { cx: m.W / 2, cy: m.H / 2, szer: m.W, kat: 0 }, p: await plikZWyniku(wynik), t, ...opcje });
/** Cena sztuki z takim projektem: liczba farb z układu i powierzchnia tego, co się drukuje. */
export async function cenaWyniku(S, nr, uklad, wynik) {
  const { UKLADY } = await moduly(), { i } = N.czesci(nr), r = Object.values(wynik.ramki ?? {}).flat(), x = Math.min(...r.map((a) => a.x)), y = Math.min(...r.map((a) => a.y)), cale = UKLADY[uklad].tlo || !r.length;
  const w = cale ? wynik.W : Math.max(...r.map((a) => a.x + a.w)) - x, h = cale ? wynik.H : Math.max(...r.map((a) => a.y + a.h)) - y, farby = (wynik.farby ?? []).map((f) => [f, f]);
  const p = { id: '_', nazwa: 'projekt', typ: 'SVG', rodzaj: 'wektor', w, h, linia: null, ...(farby.length ? { czesci: Object.fromEntries(farby), kolory: farby.map(([hex]) => ({ hex, nazwa: hex, bialy: /^#fff(fff)?$/i.test(hex) })) } : {}) };
  return N.ceny({ ...S, pliki: { ...S.pliki, _: p } }, { [nr]: { plik: '_', szer: w, kat: 0, cx: wynik.W / 2, cy: wynik.H / 2, wyjatek: null, ksztalt: null } }).szt[i];
}

// ── Pasek „Można i tak” w edytorze ──────────────────────
/** Trzy pomysły na tym samym miejscu. Małe pole (poniżej 50 × 40 mm) dostaje trzy hasła przy logo.
    Bierzemy tylko te, które kreator ma na swojej liście, z tym samym hasłem i obrazkiem: po kliknięciu ma się otworzyć to, co klient widział. */
export async function pomysly(S, nr, ile = 3) {
  const M = await moduly(), { poz } = N.czesci(nr), branza = M.magazyn().ustawienia?.branza ?? BRANZA, g = zMiejsca(S, nr), plik = S.pliki[S.nadruki[nr].plik], logo = await logoKlienta(plik), m = N.miejsceNr(S, nr), t = N.technikaNr(S, nr), w = [];
  const dlugi = m.W / m.H > 3 && !N.dookola(m), maly = Math.max(m.W, m.H) < 50 || Math.min(m.W, m.H) < 40;
  const spis = await spisy(), znak = plik.adres ? logo : M.FIRMY[branza] ?? M.FIRMY[BRANZA], tu = M.inspiracje(g, logo, branza, spis), wKreatorze = M.inspiracje((await M.gadzety())[MAPA[N.czesci(nr).i]], znak, branza, spis);
  const bezObrazka = new Set([...(M.HASLA[branza] ?? []), ...M.HASLA.ogolne, ...(M.HASLA_DLUGOPIS ?? [])].filter((h) => !h.tylkoObraz && h.do.includes('obok')).map((h) => h.haslo));
  const hasla = wKreatorze.filter((x, k) => bezObrazka.has(x.teksty.haslo) && wKreatorze.findIndex((y) => y.teksty.haslo === x.teksty.haslo) === k);
  const lista = maly ? hasla.map((x, k) => ({ ...tu[k % tu.length], id: x.id, wierszeTekst: x.wierszeTekst, teksty: { ...x.teksty, dopisek: '' } }))
    : tu.flatMap((p) => { const x = wKreatorze.find((y) => y.id === p.id && y.rysunek === p.rysunek && y.zdjecie?.id === p.zdjecie?.id); return x ? [{ ...p, wierszeTekst: x.wierszeTekst, teksty: x.teksty }] : []; });
  for (const p of lista) {
    if (w.length === ile) break;
    const x = await zlozony(p, g, logo).catch((e) => { console.warn('Pomysł pominięty:', p.id, e); return null; });
    if (!x || x.blad || x.brak?.some((b) => b !== 'logo')) continue;
    w.push({ id: p.id, uklad: p.uklad, kroj: p.kroj, nazwa: maly ? `„${p.teksty.haslo}”` : M.UKLADY[p.uklad].nazwa, cena: await cenaWyniku(S, nr, p.uklad, x), obraz: await kadrWyniku(poz, m, t, x, { aspekt: dlugi ? 2.4 : 1, zblizenie: dlugi ? 1.05 : maly && m.W / m.H > 0.7 ? 1.9 : 1.25 }) });
  }
  return w;
}
export function wepnijPasek(S, nr) {
  const el = document.createElement('section'), { i } = N.czesci(nr); let klucz = null, bilet = 0;
  el.id = 'pomysly'; el.className = 'kk-pomysly'; el.dataset.kreator = ''; el.hidden = true; document.getElementById('ster').after(el);
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-pomysly]'); if (!b) return; pamiec.daj('pd-pomysly', b.dataset.pomysly === 'chowaj' ? 'nie' : null); klucz = null; odswiez(); el.querySelector('button')?.focus({ preventScroll: true }); });
  async function odswiez() {
    const n = S.nadruki[nr], p = S.pliki[n.plik], tu = ++bilet;
    // bez logo, z pytaniem do klienta albo z plikiem, którego ta technika i tak nie przyjmie, nie ma czego pokazywać
    if (!p || czyProjekt(n) || N.pytanieNadruku(S, nr) || N.najpierw(p) || ((p.rodzaj === 'raster' || !p.czesci) && N.zasada(N.technikaNr(S, nr)) !== 'pelny')) { el.hidden = true; klucz = null; return; }
    if (pamiec.wez('pd-pomysly') === 'nie') { el.hidden = false; el.innerHTML = '<button type="button" class="link-przycisk" data-pomysly="pokaz">Pokaż pomysły</button>'; return; }
    const k = JSON.stringify([n.m, n.t, n.plik, N.wersjaPliku(p), N.czesci(nr).poz.kolor, S.naklady]); if (k === klucz) return;
    if (!klucz) { el.hidden = false; el.innerHTML = `${glowa()}<p class="meta" role="status">Przymierzamy pomysły do tego miejsca…</p>`; }
    try {
      const w = await pomysly(S, nr); if (tu !== bilet) return;
      if (!w.length) { el.hidden = true; return; }
      klucz = k;
      el.innerHTML = `${glowa()}<ul>${w.map((x) => `<li><a href="${adresKreatora(S, i, nr, { pomysl: x.id, uklad: x.uklad, kroj: x.kroj })}">${x.obraz}<span class="kk-podpis"><strong>${esc(x.nazwa)}</strong><span class="meta liczba">${gr(x.cena)} za szt.</span></span></a></li>`).join('')}</ul>`;
    } catch (e) { console.warn('Pomysły niedostępne:', e); if (tu === bilet) el.hidden = true; }
  }
  const glowa = () => '<header><h3 id="t-pomysly">Można i tak</h3><button type="button" class="kk-x" data-pomysly="chowaj" aria-label="Schowaj pomysły">×</button></header>';
  el.setAttribute('aria-label', 'Pomysły na ten nadruk');
  return { odswiez };
}

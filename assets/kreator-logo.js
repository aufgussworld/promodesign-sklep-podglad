/* Co w logo klienta leży na czym i gdzie kończy się sam znak. Plik SVG zna tylko kolory kształtów, a przy jednej farbie trzeba wiedzieć,
   że biały napis stoi na niebieskiej tablicy: tablicę wtedy drukujemy, a napis zostaje gołym gadżetem. */

const wczytany = (src) => new Promise((ok, zle) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => zle(new Error('Nie udało się obejrzeć logo.')); i.src = src; });
/** Umowny kolor części: różny dla każdej i nie do pomylenia z wygładzoną krawędzią między dwiema innymi. */
const kod = (i) => [(i * 67 + 41) % 251, (i * 131 + 97) % 251, (i * 29 + 203) % 251];
const hex = (t) => `#${t.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
const PUSTE = -1, BRZEG = -2, PROG = 0.6, LIMIT = 24;
const naPlotnie = (W, H) => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d', { willReadFrequently: true }); };
const arkuszSvg = (logo, W, H, tresc) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${logo.w} ${logo.h}" preserveAspectRatio="none">${tresc}</svg>`)}`;

// ── Puste brzegi pliku ──────────────────────────────────
/** Prostokąt samego znaku na obrazku: bez przezroczystych brzegów, a gdy tło jest pełne i białe, także bez nich. Oddaje piksele albo null, gdy nic nie widać.
    `bialy`: znak jest cały biały i stoi na przezroczystym tle. */
export function ramkaZnaku(k, W, H) {
  const d = k.getImageData(0, 0, W, H).data;
  const ramka = (jest) => { let x0 = W, y0 = H, x1 = -1, y1 = -1; for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++, o += 4) if (jest(o)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }; };
  const biel = (o) => d[o] > 243 && d[o + 1] > 243 && d[o + 2] > 243, r = ramka((o) => d[o + 3] > 20); if (!r) return null;
  // białe litery na przezroczystym tle to znak, a biała kartka pod całym plikiem to brzeg
  // sam brzeg pliku bywa wygładzony, więc patrzymy dwa piksele dalej
  const rog = (x, y) => { const o = (y * W + x) * 4; return d[o + 3] > 240 && biel(o); }, m = Math.min(2, (r.w - 1) >> 1, (r.h - 1) >> 1), a = r.x + m, b = r.y + m, c = r.x + r.w - 1 - m, e = r.y + r.h - 1 - m;
  if (rog(a, b) && rog(c, b) && rog(a, e) && rog(c, e)) { const znak = ramka((o) => d[o + 3] > 20 && !biel(o)); return znak && { ...znak, kartka: true }; }
  let widac = 0, jasne = 0; for (let o = 0; o < d.length; o += 4) if (d[o + 3] > 128) { widac++; if (Math.min(d[o], d[o + 1], d[o + 2]) > 225) jasne++; }
  return { ...r, kartka: false, bialy: widac > 0 && jasne >= widac * 0.98 };
}
/** Ile zostawić: sam znak, a na białej kartce wąski margines, żeby na kolorowym tle nie dotykał jej brzegu. null = nie ma czego obcinać. */
export function doObciecia(r, W, H) {
  if (!r) return null; const m = r.kartka ? Math.round(Math.min(r.w, r.h) * 0.08) : 0, x = Math.max(0, r.x - m), y = Math.max(0, r.y - m), w = Math.min(W, r.x + r.w + m) - x, h = Math.min(H, r.y + r.h + m) - y;
  return W - w > W * 0.015 || H - h > H * 0.015 ? { x, y, w, h } : null;
}
async function brzegi(logo) {
  const s = 1400 / Math.max(logo.w, logo.h), W = Math.max(1, Math.round(logo.w * s)), H = Math.max(1, Math.round(logo.h * s)), k = naPlotnie(W, H);
  k.drawImage(await wczytany(arkuszSvg(logo, W, H, logo.svg())), 0, 0, W, H);
  const r = ramkaZnaku(k, W, H), o = doObciecia(r, W, H); return { bialy: Boolean(r?.bialy), ramka: o && { x: o.x / W, y: o.y / H, w: o.w / W, h: o.h / H, kartka: r.kartka } };
}
let nrMaski = 0;
/** To samo logo przycięte do prostokąta `c` (ułamki szerokości i wysokości pliku). Proporcje znaku zostają. */
function przyciete(logo, c) {
  if (!c) return logo; const b = { x: c.x * logo.w, y: c.y * logo.h, w: c.w * logo.w, h: c.h * logo.h }, n = (v) => Math.round(v * 1e4) / 1e4;
  return { ...logo, w: b.w, h: b.h, ...(logo.px ? { px: [logo.px[0] * c.w, logo.px[1] * c.h] } : {}), svg: (f) => { const id = `lp${++nrMaski}`; return `<clipPath id="${id}"><rect width="${n(b.w)}" height="${n(b.h)}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${n(-b.x)} ${n(-b.y)})">${logo.svg(f)}</g></g>`; } }; // bez <svg> w środku, bo style strony zmieniałyby mu wymiary
}
/** Białe logo z obrazka działa jak szablon: umiemy je nadrukować w każdym kolorze, więc na białym gadżecie nie znika. */
export const jakSzablon = (logo) => ({ ...logo, jednolite: true, svg: (f) => { if (typeof f !== 'string') return logo.svg(f); const id = `ls${++nrMaski}`, pole = `width="${logo.w}" height="${logo.h}"`; return `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" ${pole}>${logo.svg()}</mask><rect ${pole} fill="${f}" mask="url(#${id})"/>`; } });

// ── Co leży na czym ─────────────────────────────────────
/** Osobne plamy jednej części: ten sam granat bywa napisem obok tablicy i literą na tablicy. */
function plamy(mapa, n, W, H) {
  const nr = new Int32Array(W * H), stos = []; let ile = 0;
  for (let p0 = 0; p0 < nr.length; p0++) { if (mapa[p0] !== n || nr[p0]) continue; nr[p0] = ++ile; stos.push(p0);
    while (stos.length) { const p = stos.pop(), x = p % W, y = (p - x) / W; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const X = x + a, Y = y + b, q = Y * W + X; if (X >= 0 && Y >= 0 && X < W && Y < H && mapa[q] === n && !nr[q]) { nr[q] = ile; stos.push(q); } } } }
  return { nr, ile };
}
/** Miejsce zajęte przez wybrane plamy jako ścieżka z prostokątów, w jednostkach logo. */
function sciezka(jest, W, H, s) {
  const ile = Math.max(0, Math.ceil(Math.log10(s)) + 2), f = (v) => Number((v / s).toFixed(ile)), otwarte = new Map(); let d = '';
  const zamknij = (k, do_) => { const [x, w] = k.split(','), y = otwarte.get(k); otwarte.delete(k); d += `M${f(x)} ${f(y)}h${f(w)}v${f(do_ - y + 0.05)}h${-f(w)}z`; };
  for (let y = 0; y <= H; y++) { const teraz = new Set(); if (y < H) for (let x = 0; x < W; x++) if (jest[y * W + x]) { let e = x; while (e < W && jest[y * W + e]) e++; teraz.add(`${x},${e - x}`); x = e; }
    for (const k of [...otwarte.keys()]) if (!teraz.has(k)) zamknij(k, y); for (const k of teraz) if (!otwarte.has(k)) otwarte.set(k, y); }
  return d;
}

/** Oddaje { lezy: { część: [{ na, od, odwrotnie, samo?, d? }] }, arkusz: część zamalowująca cały plik albo null, zlane: true, gdy jedna farba skleiłaby osobne części }.
    Ta sama barwa bywa napisem obok plakietki i literą na plakietce, więc część ma tyle wpisów, w ilu różnych miejscach leży: pierwszy to miejsce główne, a `d` to obrysy pozostałych.
    `na` = część tuż pod nią (null: goły gadżet), `od` = część na samym dole, `odwrotnie` = przy jednej farbie jest odwrotnie niż z tamtą, `samo` = drukowana zawsze, bo to napis albo znak, a nie tablica. */
async function obejrzyj(logo, wTle = false) { // `wTle`: plik miał przezroczysty brzeg, więc jasny prostokąt to tablica ze znaku, a nie kartka pod nim
  const ids = Object.keys(logo.czesci); if (ids.length < 2 || ids.length > LIMIT) return {};
  const s = Math.min(Math.sqrt(2e5 / (logo.w * logo.h)), 1600 / Math.max(logo.w, logo.h)), W = Math.max(1, Math.round(logo.w * s)), H = Math.max(1, Math.round(logo.h * s)), N = W * H, k = naPlotnie(W, H);
  /** Numer części w każdym pikselu; `widoczne` mówi, które części rysować. */
  const mapa = async (widoczne) => {
    const i = await wczytany(arkuszSvg(logo, W, H, logo.svg((id) => (widoczne(id) ? hex(kod(ids.indexOf(id))) : 'none'))));
    k.clearRect(0, 0, W, H); k.drawImage(i, 0, 0, W, H);
    const d = k.getImageData(0, 0, W, H).data, m = new Int8Array(N), kody = ids.map((_, n) => kod(n));
    for (let n = 0, o = 0; n < N; n++, o += 4) m[n] = d[o + 3] < 30 ? PUSTE : d[o + 3] < 250 ? BRZEG : kody.findIndex((t) => Math.abs(t[0] - d[o]) < 3 && Math.abs(t[1] - d[o + 1]) < 3 && Math.abs(t[2] - d[o + 2]) < 3);
    for (let n = 0, o = 0; n < N; n++, o += 4) if (m[n] === PUSTE && d[o + 3] >= 30) m[n] = BRZEG; // wygładzona krawędź między dwiema częściami
    return m;
  };
  const nowa = (n, id) => ({ n, id, pole: 0, x0: W, y0: H, x1: -1, y1: -1, widac: 0, nad: new Array(ids.length).fill(0), obok: new Array(ids.length).fill(0), obwod: 0 });
  const obejmij = (z, x, y) => { if (x < z.x0) z.x0 = x; if (x > z.x1) z.x1 = x; if (y < z.y0) z.y0 = y; if (y > z.y1) z.y1 = y; }, ramka = (z) => Math.max(0, z.x1 - z.x0 + 1) * Math.max(0, z.y1 - z.y0 + 1);
  const cale = await mapa(() => true), czesci = [], wPlamach = ids.map((_, n) => plamy(cale, n, W, H));
  for (const [n, id] of ids.entries()) {
    const sama = await mapa((x) => x === id), bez = await mapa((x) => x !== id), z = nowa(n, id), { nr, ile } = wPlamach[n], osobne = Array.from({ length: ile }, () => ({ ...nowa(n, id), sasiad: new Map() }));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const p = y * W + x;
      if (sama[p] === n) { z.pole++; obejmij(z, x, y); }
      if (cale[p] !== n) continue;
      const q0 = osobne[nr[p] - 1]; obejmij(q0, x, y);
      for (const c of [z, q0]) { c.widac++; if (bez[p] >= 0) c.nad[bez[p]]++; }
      // sąsiedzi: napis bywa wycięty w tablicy i wypełniony osobnym kształtem, wtedy nic na niczym nie leży, a i tak by się zlało
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        let q = PUSTE, r = 0; for (let i = 1; i <= 6; i++) { const X = x + a * i, Y = y + b * i; r = Y * W + X; q = X < 0 || Y < 0 || X >= W || Y >= H ? PUSTE : cale[r]; if (q !== BRZEG) break; }
        if (q === n || q === BRZEG) continue; for (const c of [z, q0]) { c.obwod++; if (q >= 0) c.obok[q]++; }
        if (q >= 0) { const s1 = `${q}:${wPlamach[q].nr[r]}`; q0.sasiad.set(s1, (q0.sasiad.get(s1) ?? 0) + 1); }
      }
    }
    z.ramka = ramka(z); osobne.forEach((q, i) => { q.nr = i + 1; q.ramka = ramka(q); }); czesci.push(Object.assign(z, { sama, plamy: nr, osobne: osobne.filter((q) => q.widac >= 8) }));
  }
  const kolejnosc = [...czesci].sort((a, b) => b.ramka - a.ramka || b.pole - a.pole || a.n - b.n), na = {}, styk = (a, b) => Math.max(a.widac ? a.nad[b.n] / a.widac : 0, a.obwod ? a.obok[b.n] / a.obwod : 0);
  const najblizszy = (z, l) => l.sort((a, b) => (z.obok[b.n] - z.obok[a.n]) || (z.nad[b.n] - z.nad[a.n]))[0]; // liczy się to, co widać naokoło, a nie to, co schowane pod spodem
  // pod spodem stoi zawsze część o większym obrysie, więc dwie części nie wskażą na siebie nawzajem
  kolejnosc.forEach((z, i) => { const pod = najblizszy(z, kolejnosc.slice(0, i).filter((x) => styk(z, x) >= PROG)); if (pod) na[z.id] = pod.id; });
  const klucz = (q) => `${q.n}:${q.nr}`, wszystkie = czesci.flatMap((z) => z.osobne), plama = new Map(wszystkie.map((q) => [klucz(q), q])), podInnymi = new Set(Object.values(na)), nosi = new Set();
  const suma = (l) => l.reduce((w, v) => w + v, 0), pusto = (q) => q.obwod - suma(q.obok), wSrodku = (a, b) => a.x0 >= b.x0 - 2 && a.x1 <= b.x1 + 2 && a.y0 >= b.y0 - 2 && a.y1 <= b.y1 + 2;

  // Włosowa obwódka to zapas na druk albo kontur: sama i tak nie wyjdzie, więc idzie razem z kształtem, który obrysowuje.
  // O grubości decyduje cały kolor naraz, żeby w jednym słowie „K” nie wyszło pełne, a „O” puste w środku.
  const cienka = Math.max(W, H) * 0.007;
  for (const z of czesci) {
    const l = z.osobne.filter((q) => q.obwod && 2 * q.widac / q.obwod < cienka * 2 && [...q.obok, pusto(q)].filter((v) => v >= q.obwod * 0.25).length > 1); // po obu stronach to samo = linia na tablicy, a nie obwódka
    if (l.length && 2 * suma(l.map((q) => q.widac)) / suma(l.map((q) => q.obwod)) < cienka) for (const q of l) q.wlos = true;
  }
  for (const q of wszystkie) {
    if (!q.wlos) continue;
    const doObwodek = (m) => suma([...m.sasiad].map(([k, v]) => (plama.get(k)?.n === q.n && plama.get(k).wlos ? v : 0))); // litera z okiem ma dwie obwódki: na zewnątrz i w środku
    const [m] = [...q.sasiad].map(([k, v]) => ({ m: plama.get(k), v })).filter(({ m, v }) => m && !m.wlos && v >= q.obwod * 0.2).map(({ m }) => ({ m, ile: doObwodek(m) }))
      .filter(({ m, ile }) => ile >= m.obwod * 0.35).sort((a, b) => Math.round((b.ile / b.m.obwod - a.ile / a.m.obwod) * 10) || b.ile - a.ile);
    if (m) { q.pan = m.m; (m.m.obwodki ??= []).push(q); }
  }
  const pan = (q) => q?.pan ?? q;
  /** Co jest naokoło kształtu: bez jego obwódek i bez tego, co leży w jego środku. Obwódka nad kształtem też się nie liczy. */
  const naokolo = (q) => {
    const swoje = [q, ...(q.obwodki ?? [])], nry = new Set(swoje.map(klucz)), w = { ...q, nad: [...q.nad], obok: new Array(ids.length).fill(0), obwod: 0, sasiad: new Map() };
    for (const x of swoje) { if (x !== q) w.nad[x.n] = 0; w.obwod += pusto(x); for (const [k, v] of x.sasiad) { const s1 = plama.get(k); if (nry.has(k) || (s1 && s1.ramka < q.ramka && wSrodku(s1, q))) continue; w.obwod += v; w.obok[Number(k.split(':')[0])] += v; w.sasiad.set(k, (w.sasiad.get(k) ?? 0) + v); } }
    return w;
  };
  for (const z of czesci) for (const q0 of z.osobne) {
    if (q0.pan) continue; const q = naokolo(q0), obce = (q0.obwodki ?? []).map((x) => ids[x.n]);
    // plama odstaje od reszty swojego koloru tylko przy wyraźnej różnicy, żeby napis zachodzący na brzeg tablicy nie zmienił barwy w połowie słowa
    const wyzej = najblizszy(q, czesci.filter((x) => x !== z && x.ramka > q.ramka && styk(q, x) >= 0.75)), golo = czesci.every((x) => x === z || styk(q, x) < 0.2), lezyNa = wyzej ? wyzej.id : golo || obce.includes(na[z.id]) ? null : na[z.id] ?? null;
    const pody = lezyNa ? [...q.sasiad].filter(([k]) => k.startsWith(`${ids.indexOf(lezyNa)}:`)).sort((a, b) => b[1] - a[1]) : [];
    Object.assign(q0, { lezyNa, pod: pan(plama.get(pody[0]?.[0])), razem: (q0.obwodki ?? []).map((x) => x.n) });
    if (lezyNa) { podInnymi.add(lezyNa); nosi.add(q0.pod); for (const [k, v] of q0.sasiad) if (plama.get(k)?.id === lezyNa && v >= q0.obwod * 0.15) nosi.add(pan(plama.get(k))); } // pas przecina koło na dwie połowy, więc leży na obu
  }
  for (const q of wszystkie) if (q.pan) Object.assign(q, { lezyNa: q.pan.lezyNa, razem: [q.pan.n, ...q.pan.obwodki.map((x) => x.n)] });
  /** Droga w dół aż do gadżetu: środek litery „D” leży na literze, a litera na krążku. Oddaje część na samym dole i to, czy po drodze farba zmienia się w goły gadżet. */
  const dno = (id, krok = 0) => (na[id] && krok < 8 ? { ...dno(na[id], krok + 1), odwrotnie: !dno(na[id], krok + 1).odwrotnie } : { od: id, odwrotnie: false });
  const wDol = (q, krok = 0) => { if (q.pan) return wDol(q.pan, krok); if (!q.lezyNa) return { od: q.id, odwrotnie: false }; const d = q.pod && q.pod !== q && krok < 8 ? wDol(q.pod, krok + 1) : dno(q.lezyNa); return { ...d, odwrotnie: !d.odwrotnie }; };
  // napis wprost na gadżecie drukujemy zawsze, a tablicy w jego kolorze nie; cienka ramka wokół takiej tablicy zostaje konturem
  const samo = (q) => !q.lezyNa && (q.pan ? pusto(q) >= q.obwod * 0.25 : podInnymi.has(q.id) && !nosi.has(q));

  const lezy = {}, miejsca = [], razemWidac = suma(czesci.map((z) => z.widac));
  for (const z of czesci) {
    const inne = new Map(); for (const q of z.osobne) { const jak = { na: q.lezyNa, ...wDol(q), ...(samo(q) ? { samo: true } : {}) }, k = JSON.stringify(jak); if (!inne.has(k)) inne.set(k, { jak, l: [] }); inne.get(k).l.push(q); }
    const [glowne, ...reszta] = [...inne.values()].sort((a, b) => suma(b.l.map((q) => q.widac)) - suma(a.l.map((q) => q.widac)));
    lezy[z.id] = glowne ? [glowne.jak, ...reszta.map(({ jak, l }) => ({ ...jak, d: obrys(z, l) }))] : [{ na: na[z.id] ?? null, ...dno(z.id) }];
    for (const { jak, l } of inne.values()) miejsca.push(l.reduce((w, q) => { w.widac += q.widac; for (const co of ['nad', 'obok']) q[co].forEach((v, i) => { if (!q.razem?.includes(i)) w[co][i] += v; }); w.obwod += q.obwod; return w; }, { ...nowa(z.n, z.id), farba: jak.samo || !jak.odwrotnie }));
  }
  /** Miejsce wybranych plam jako ścieżka. Sięga o piksel dalej, chyba że ten sam kolor jest schowany pod tablicą, bo wyszedłby spod niej. */
  function obrys(z, l) {
    const nry = new Set(l.map((q) => q.nr)), srodek = new Uint8Array(N), szerzej = new Uint8Array(N); let brzeg = 0, ukryte = 0;
    for (let p = 0; p < N; p++) if (nry.has(z.plamy[p])) { srodek[p] = 1; const x = p % W; for (const q of [p, x ? p - 1 : p, x < W - 1 ? p + 1 : p, p - W, p + W]) if (q >= 0 && q < N) szerzej[q] = 1; }
    for (let p = 0; p < N; p++) if (szerzej[p] && !srodek[p]) { brzeg++; if (z.sama[p] === z.n && cale[p] >= 0) ukryte++; }
    return sciezka(brzeg && ukryte > brzeg * 0.2 ? srodek : szerzej, W, H, s);
  }
  // sklejenie dwóch części widać dopiero po rozdzieleniu plam, więc liczymy je osobno dla każdego miejsca
  const drugi = (a, n) => miejsca.filter((b) => b.n === n).sort((x, y) => y.obok[a.n] + y.nad[a.n] - x.obok[a.n] - x.nad[a.n])[0];
  const zlane = miejsca.some((a) => a.widac > razemWidac * 0.02 && czesci.some((z) => { const b = z.n === a.n ? null : drugi(a, z.n); return b && b.widac > razemWidac * 0.02 && a.obok[b.n] >= a.obwod * 0.3 && a.farba === b.farba && Math.min(a.widac, b.widac) / Math.max(1, a.obok[b.n]) >= cienka; }));
  return { lezy, arkusz: wTle ? null : czesci.find((z) => z.pole >= N * 0.97 && jasna(logo.czesci[z.id]) && [W + 1, 2 * W - 2, N - 2 * W + 1, N - W - 2].every((p) => z.sama[p] === z.n))?.id ?? null, zlane };
}
const jasna = (h) => [1, 3, 5].every((i) => parseInt(h.slice(i, i + 2), 16) >= 240);

const obejrzane = new Map(), sprobuj = (p, inaczej) => p.catch((e) => { console.warn(e); return inaczej; });
/** Logo bez pustych brzegów, a przy pliku wektorowym także z tym, co na czym leży. Liczymy raz na plik, bo koszyk składa to samo logo przy każdym odświeżeniu.
    Gdy przeglądarka czegoś nie narysuje, logo zostaje takie jak dotąd. */
export async function obejrzyjLogo(klucz, logo) {
  const k = `${klucz}|${JSON.stringify(logo.czesci)}`;
  if (!obejrzane.has(k)) obejrzane.set(k, (async () => { const { ramka: c, bialy } = await sprobuj(brzegi(logo), { ramka: null }); return { c, bialy, warstwy: logo.raster || logo.na ? {} : await sprobuj(obejrzyj(przyciete(logo, c), Boolean(c) && !c.kartka), {}) }; })());
  const { c, bialy, warstwy } = await obejrzane.get(k), gotowe = { ...przyciete(logo, c), ...warstwy }; return logo.raster && bialy ? jakSzablon(gotowe) : gotowe;
}

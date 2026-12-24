/* Koszyk i trzy drogi zdobienia: kafelki „Jak zdobimy?”, projekty z kreatora, „Mam gotowy projekt” i „Zmień sposób” przy nadruku.
   koszyk.js woła tylko wepnij(): sekcje i dopiski w wierszach dokłada ten plik (wszystko, co dokłada, ma atrybut data-kreator). */
import { esc, szt, notkaMakiety } from './sklep.js';
import * as N from './nadruk.js';
import { MAPA, BRANZA, SPOSOBY, adresKreatora, gr, pamiec, sposob, sposobNr, ustawSposobNr, czyProjekt, moduly, spisy, zlozony, logoKlienta, wlasneLoga, logoWKoszyku, zMiejsca } from './kreator-pasek.js';

const { D, ZNAK, mmk } = N, $ = (q) => document.querySelector(q);
const szablony = () => import('./kreator-szablon.js'); // krzywe pisma są ciężkie, więc wczytujemy je dopiero przy szablonie
const wymiar = (m) => `${mmk(m.W)} × ${mmk(m.H)} mm`;
const mala = (x) => x[0].toLowerCase() + x.slice(1);

// ── Kafelki ─────────────────────────────────────────────
const OPISY = { logo: 'Dodajesz plik, my ustawiamy go na gadżecie.', kreator: 'Weź nasz pomysł i przerób go na swój.', projekt: 'Pobierz szablon, wgraj plik od grafika. Sprawdzimy wymiary.' };
const kafelki = (wybrany) => `<div class="kk-kafelki">${Object.entries(SPOSOBY).map(([k, t]) => `<button type="button" class="kk-kafelek" data-sposob="${k}" aria-pressed="${k === wybrany}"><span class="kk-mini kk-mini-${k}" aria-hidden="true"></span><span class="kk-tresc"><strong>${t}</strong><span>${esc(OPISY[k])}</span>${k === 'kreator' ? '<span class="meta liczba kk-cena"></span>' : ''}</span></button>`).join('')}</div>`;
/** Pierwsze logo z półki, o które o nic nie pytamy. */
const logoZPolki = (S) => S.kolejnosc.map((id) => S.pliki[id]).find((p) => !N.najpierw(p)) ?? null;
/** Miniatury rysujemy z prawdziwych danych: zdjęcie z koszyka, projekt z kreatora i szablon pola w milimetrach. */
async function miniatury(el, S) {
  const moje = logoZPolki(S), p = moje ?? { ...N.WZORY.kolor, id: 'wzor' }, nr = N.numery(S).find((x) => x === '0-0') ?? N.numery(S)[0] ?? '0-0', { i, s, poz } = N.czesci(nr), m = poz.miejsca[poz.sloty[s].m], t = m.techniki.find((x) => x.id === poz.sloty[s].t);
  el.querySelector('.kk-mini-logo').innerHTML = N.kadr(poz, m, { n: N.wstaw(p, m, 0, t), p, t, zblizenie: i === 2 ? 1 : 1.9, aspekt: 1.5 });
  const zadania = [
    async () => {
      const M = await moduly(), [G, spis, logo] = await Promise.all([M.gadzety(), spisy(), logoKlienta(p)]), g = G.tomek, znak = logo ?? M.FIRMY.gastronomia, lista = M.inspiracje(g, znak, BRANZA, spis);
      const przepis = lista.find((x) => x.uklad === 'komiks') ?? lista[0], wynik = await zlozony(przepis, g, znak), pud = el.querySelector('.kk-mini-kreator');
      pud.innerHTML = M.widoki(g).map((w) => `<canvas data-w="${w.id}"></canvas>`).join('');
      el.querySelector('.kk-cena').textContent = `${moje ? 'Kubek z Twoim logo' : 'Taki kubek'}: ${gr(M.cena(g, wynik, g.naklad))} za szt. przy ${szt(g.naklad)}`;
      await Promise.all([...pud.querySelectorAll('canvas')].map((c) => M.rysuj(c, { gadzet: g, wynik, widok: c.dataset.w, zawijanie: true })));
    },
    async () => {
      const Z = await szablony(), g = zMiejsca(S, nr, { m: poz.sloty[s].m, t: t.id }), { W, H } = g.pole, logo = await logoKlienta(p).catch(() => null), k = Math.min(W * 0.72 / (logo?.w ?? 1), H * 0.5 / (logo?.h ?? 1)), krok = W > 120 ? 50 : 10, z = Math.max(W, H) * 0.13;
      const kreski = (dl) => Array.from({ length: Math.floor(dl / krok * 5 + 0.01) + 1 }, (_, x) => x * krok / 5), kr = z * 0.03;
      el.querySelector('.kk-mini-projekt').innerHTML = `<svg viewBox="${-z} ${-z} ${W + z * 1.35} ${H + z * 1.35}"><rect width="${W}" height="${H}" fill="#fff"/>${logo ? `<g transform="translate(${(W - logo.w * k) / 2} ${(H - logo.h * k) / 2}) scale(${k})">${logo.svg()}</g>` : ''}${await Z.linieSzablonu(g)}
        <g stroke="var(--olowek)" stroke-width="${kr}">${kreski(W).map((x) => `<path d="M${x} ${-z * 0.12}v${-(x % krok ? z * 0.16 : z * 0.3)}"/>`).join('')}${kreski(H).map((y) => `<path d="M${-z * 0.12} ${y}h${-(y % krok ? z * 0.16 : z * 0.3)}"/>`).join('')}</g>
        <g fill="var(--olowek)" font-family="var(--open)" font-size="${z * 0.36}">${kreski(W).filter((x) => !(x % krok)).map((x) => `<text x="${x}" y="${-z * 0.52}" text-anchor="middle">${x}</text>`).join('')}${kreski(H).filter((y) => y && !(y % krok)).map((y) => `<text x="${-z * 0.5}" y="${y + z * 0.13}" text-anchor="end">${y}</text>`).join('')}</g></svg>`;
    },
  ];
  await Promise.all(zadania.map((z) => z().catch((e) => console.warn('Miniatura niedostępna:', e))));
}

// ── Przykładowe pliki (tylko w makiecie) ────────────────
const PRZYKLADY = { idealny: 'Idealny plik', spad: 'Ze spadem 3 mm', proporcje: 'Złe proporcje', linie: 'Zostawione linie szablonu', piksele: 'Za mało pikseli', grawer: 'Zdjęcie do graweru' };
async function przykladowy(id, S, nr) {
  const [M, Z] = await Promise.all([moduly(), szablony()]), g = zMiejsca(S, nr), { W, H } = g.pole, L = M.FIRMY.gastronomia, plotno = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const plik = (c, nazwa, typ) => new Promise((ok) => c.toBlob((b) => ok(new File([b], nazwa, { type: typ })), typ, 0.9));
  if (id === 'grawer') {
    const lista = (await spisy()).zdjecia, z = lista.find((x) => x.id === 'kawa') ?? lista[0], c = plotno(1420, Math.round(1420 * H / W)), k = c.getContext('2d'), i = new Image();
    if (z) { i.src = M.adresZdjecia(z.id); await i.decode(); const h = i.naturalWidth * H / W; k.drawImage(i, 0, (i.naturalHeight - h) / 2, i.naturalWidth, h, 0, 0, c.width, c.height); } else { const p = k.createLinearGradient(0, 0, c.width, c.height); p.addColorStop(0, '#4A2F1D'); p.addColorStop(1, '#E7C9A0'); k.fillStyle = p; k.fillRect(0, 0, c.width, c.height); }
    return plik(c, 'zdjecie-z-telefonu.jpg', 'image/jpeg');
  }
  const svg = async (w, h, dodaj = '') => { const gg = { ...g, id: `${g.id}-${w}`, pole: { W: w, H: h }, srodki: [w / 2], ...(id === 'proporcje' ? { naczynie: null, widoczne: w } : {}) }, l = M.inspiracje(gg, L, BRANZA), p = (id === 'proporcje' ? ['tlo', 'haslo'] : ['przejscie', 'tlo', 'haslo']).map((u) => l.find((x) => x.uklad === u)).find(Boolean) ?? l[0], x = await zlozony(p, gg, L); return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}mm" height="${h}mm" viewBox="0 0 ${w} ${h}">${x.spod}${x.svg}${dodaj}</svg>`; };
  const jako = (t, nazwa) => new File([t], nazwa, { type: 'image/svg+xml' });
  if (id === 'spad') return jako(await svg(W + 6, H + 6), 'projekt-spad-3mm.svg');
  if (id === 'proporcje') return jako(await svg(200, 150), 'projekt-200x150.svg');
  if (id === 'linie') return jako(await svg(W, H, await Z.linieSzablonu(g)), 'projekt-na-szablonie.svg');
  if (id === 'idealny') return jako(await svg(W, H), 'projekt-gotowy.svg');
  const c = plotno(900, Math.round(900 * H / W)), i = new Image(); i.src = URL.createObjectURL(new Blob([await svg(W, H)], { type: 'image/svg+xml' })); await i.decode(); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(i.src);
  return plik(c, 'projekt-z-maila.png', 'image/png');
}

export function wepnij({ S: stan, wszystko, zCofnieciem }) {
  const U = { rozwiniete: false, gadzet: null, panel: null, panelKreatora: null, pliki: {}, przyklad: null }, klucze = {};
  const dodaj = (id, klasa, gdzie, przed = true) => { const el = Object.assign(document.createElement('section'), { id, className: klasa }); el.dataset.kreator = ''; gdzie[przed ? 'before' : 'after'](el); return el; };
  const elSposob = dodaj('sposob', 'kk-sposob', $('#loga')), elProjekty = dodaj('gotowe-projekty', 'kk-gotowe', $('#loga'), false), elKreator = dodaj('z-kreatora', 'kk-zkreatora', $('#pozycje'));
  const S = () => stan(), wybrany = () => (wKoszyku().includes(U.gadzet) ? U.gadzet : wKoszyku()[0]), w = () => sposob(S()), listaOtwarta = () => w() === 'projekt', jestLogo = () => Object.values(S().nadruki).some((n) => n.plik && !czyProjekt(n));
  const wKoszyku = () => D.pozycje.map((_, i) => i).filter((i) => !S().usuniete.includes(i));
  const projekty = () => { try { return JSON.parse(pamiec.wez('pd-kreator'))?.projekty ?? []; } catch { return []; } };
  /** Przerysowuje tylko wtedy, gdy zmieniło się to, co widać. */
  const rysuj = (el, html, klucz = html) => { if (klucze[el.id] === klucz) return false; klucze[el.id] = klucz; el.innerHTML = html; return true; };

  // ── Góra koszyka: kafelki albo wiersz z wyborem ───────
  function gora() {
    const s = w(), pusto = !wKoszyku().length; elSposob.hidden = pusto; if (pusto) return;
    const zLogo = S().kolejnosc.length > 0;
    if (s === null || U.rozwiniete) {
      const p = logoZPolki(S());
      if (rysuj(elSposob, `<h2 class="h2" id="t-sposob" tabindex="-1">Jak zdobimy?</h2><p class="meta">Wybierz drogę dla całego koszyka. Przy każdym nadruku zmienisz ją jednym kliknięciem.</p>${kafelki(s ?? (zLogo ? 'logo' : null))}${U.rozwiniete && s ? '<button type="button" class="link-przycisk" data-kk="zwin">Zostaw jak jest</button>' : ''}`, `kafelki|${s}|${zLogo}|${p?.id}|${N.wersjaPliku(p)}|${wKoszyku()[0]}`)) miniatury(elSposob, S());
      return;
    }
    const i = wybrany();
    rysuj(elSposob, `<p class="kk-wybrane"><span>Zdobienie: <strong>${mala(SPOSOBY[s === 'projekt' ? 'projekt' : s]).replace('mam ', '')}</strong></span> <button type="button" class="link-przycisk" data-kk="zmien">Zmień</button></p>${s === 'kreator' ? `
      <fieldset class="kk-gadzety"><legend>Od którego gadżetu zaczynamy?</legend>${wKoszyku().map((k) => `<label><input type="radio" name="kk-gadzet" value="${k}"${k === i ? ' checked' : ''}><img src="${esc(D.pozycje[k].zdjecie)}" alt="" width="52" height="52"><span><strong>${esc(D.pozycje[k].nazwa)}</strong><span class="meta">${esc(D.pozycje[k].kolor)}, <span class="liczba">${szt(N.nakladNr(S(), k))}</span></span></span></label>`).join('')}</fieldset>
      <a class="nd-maly mocny kk-glowny" id="kk-otworz" href="${adresKreatora(S(), i, `${i}-0`)}">Otwórz kreator</a>
      <p class="fk-podpowiedz">W makiecie kreator działa na gadżetach pokazowych, więc otworzy się na najbardziej podobnym. W sklepie wejdzie tam dokładnie ten z koszyka.</p>` : ''}`);
  }
  function wybierz(s) {
    pamiec.daj('pd-sposob', s); U.rozwiniete = false; U.panel = null; U.przyklad = null; wszystko();
    $({ logo: S().kolejnosc.length ? '[data-kk="zmien"]' : '#t-loga', kreator: '[name="kk-gadzet"]:checked', projekt: '#t-gotowe-projekty' }[s])?.focus({ preventScroll: true });
    $('#sposob').scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }

  // ── Karta jednego projektu: szablon, plik, ocena ──────
  const ZNAKI = { zle: ZNAK.zle, uwaga: ZNAK.ryzyko, ok: ZNAK.ok };
  /** Na płasko, w milimetrach pola: puste pasy widać od razu. */
  function plasko(x, g, m) {
    const { W, H } = g.pole, { boki, gora: gg, szer, wys } = x.u, el = g.ksztalt === 'elipsa', kl = `kk-kl-${x.nr}`, gr_ = Math.max(W, H) / 260;
    const pole = el ? `<ellipse cx="${W / 2}" cy="${H / 2}" rx="${W / 2}" ry="${H / 2}"` : `<rect width="${W}" height="${H}"`;
    return `<svg class="kk-plasko" viewBox="${-gr_} ${-gr_} ${W + 2 * gr_} ${H + 2 * gr_}" role="img" aria-label="Projekt w polu ${wymiar(m)}"><defs><clipPath id="${kl}">${pole}/></clipPath><pattern id="${kl}-p" width="${gr_ * 5}" height="${gr_ * 5}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v${gr_ * 5}" stroke="var(--obrys)" stroke-width="${gr_ * 1.4}"/></pattern></defs>${pole} fill="${m.tlo}"/><g clip-path="url(#${kl})"><g fill="url(#${kl}-p)">${boki > 0.25 ? `<rect width="${boki}" height="${H}"/><rect x="${W - boki}" width="${boki}" height="${H}"/>` : ''}${gg > 0.25 ? `<rect width="${W}" height="${gg}"/><rect y="${H - gg}" width="${W}" height="${gg}"/>` : ''}</g>${x.zdjecie ? N.logoWPolu(zmiana(x), x.p, { ...x.t, klasa: 'pelnyKolor', nazwa: '' }, m) : N.logoWPolu(zmiana(x), x.p, x.t, m)}</g>${pole} fill="none" stroke="var(--obrys)" stroke-width="${gr_}"/><title>${mmk(szer)} × ${mmk(wys)} mm</title></svg>`;
  }
  const zmiana = (x) => { const { W, H } = x.g.pole; return { szer: x.u.szer, cx: W / 2, cy: H / 2, kat: 0 }; };
  function ocenaHtml(nr) {
    const x = U.pliki[nr]; if (!x) return '';
    if (x.trwa) return '<p class="kk-trwa" role="status">Mierzymy plik…</p>';
    if (x.blad) return `<p class="nd-blad">${ZNAK.zle}<span>${esc(x.blad)}</span></p>`;
    const { poz } = N.czesci(nr), m = N.miejsceNr(S(), nr), blokada = x.lista.some((y) => y.poziom === 'zle');
    return `<div class="kk-ocena"><div class="kk-obrazy">${x.zdjecie ? '' : N.kadr(poz, m, { n: zmiana(x), p: x.p, t: x.t, zblizenie: 1.3, aspekt: m.W / m.H > 5 ? 2.4 : 1.2, alt: `${poz.nazwa} z Twoim projektem` })}<figure>${plasko(x, x.g, m)}<figcaption class="meta">${x.zdjecie ? 'Twój plik w polu' : 'Pole nadruku na płasko'}, <span class="liczba">${wymiar(m)}</span></figcaption></figure></div>
      <div class="kk-lista"><p class="kk-nazwa"><strong>${esc(x.oryginal.nazwa)}</strong></p>
        <ul>${x.lista.map((y) => `<li class="kk-${y.poziom}">${ZNAKI[y.poziom] ?? '<span></span>'}<div><strong>${esc(y.tytul)}</strong><p>${esc(y.tekst)}</p>${y.akcja === 'pelny' ? pelneHtml(nr, x) : y.akcja === 'szablon' ? `<div class="kk-przyciski">${przyciskiSzablonu(nr)}</div>` : ''}</div></li>`).join('')}</ul>
        ${!x.zdjecie ? `<fieldset class="kk-spad"><legend>Czy plik ma zapas na przycięcie (spad)?</legend><label><input type="radio" name="spad-${nr}" value="0"${x.spad ? '' : ' checked'}> Nie, pokaż cały</label><span class="kk-przytnij"><label><input type="radio" name="spad-${nr}" value="1"${x.spad ? ' checked' : ''}> Tak, przytnij po</label><select data-spad="${nr}" aria-label="Ile milimetrów przyciąć z każdej strony">${[1, 2, 3, 5].map((s) => `<option value="${s}"${s === (x.spad || 3) ? ' selected' : ''}>${s} mm</option>`).join('')}</select><span>z każdej strony</span></span></fieldset>` : ''}
        ${blokada ? '' : `<p class="kk-suma">Z tym projektem: <strong class="liczba">${gr(cenaZ(nr, x))}</strong> za szt.</p><div class="kk-przyciski"><button type="button" class="nd-maly mocny" data-uzyj-projektu="${nr}">Użyj tego projektu</button></div>`}</div></div>`;
  }
  const cenaZ = (nr, x) => N.ceny({ ...S(), pliki: { ...S().pliki, _: { ...x.p, id: '_' } } }, { [nr]: { plik: '_', ...zmiana(x), wyjatek: null, ksztalt: null, biel: null } }).szt[N.czesci(nr).i];
  /** Techniki w pełnym kolorze na tym samym gadżecie; `tenSam` = takie samo pole, więc plik zostaje. */
  function pelne(nr) {
    const { poz } = N.czesci(nr), tu = N.miejsceNr(S(), nr);
    return poz.miejsca.flatMap((m, k) => m.techniki.filter((t) => N.zasada(t) === 'pelny').map((t) => ({ m, k, t, tenSam: m.W === tu.W && m.H === tu.H && m.ksztalt === tu.ksztalt }))).sort((a, b) => b.tenSam - a.tenSam).slice(0, 2);
  }
  const pelneHtml = (nr, x) => (x.pelny.length ? `<div class="kk-przyciski">${x.pelny.map(({ m, k, t, tenSam }) => `<button type="button" class="nd-maly" data-na-pelny="${nr}" data-m="${k}" data-t="${esc(t.id)}"><span>${tenSam ? 'Drukuj w pełnym kolorze' : 'Przejdź na'}: ${esc(mala(m.nazwa))}, <span class="liczba">${wymiar(m)}</span>, ${gr(N.ceny(S(), { [nr]: { m: k, t: t.id, plik: null } }).szt[N.czesci(nr).i])} za szt.</span></button>${tenSam ? '' : przyciskiSzablonu(nr, k, t.id)}`).join('')}</div>` : '');
  const przyciskiSzablonu = (nr, m = '', t = '') => ['svg', 'pdf'].map((r) => `<button type="button" class="nd-maly" data-szablon="${r}" data-nr="${nr}" data-m="${m}" data-t="${esc(t)}" aria-label="Pobierz szablon ${r.toUpperCase()}: ${esc(N.czesci(nr).poz.nazwa)}, ${esc((m === '' ? N.miejsceNr(S(), nr) : N.czesci(nr).poz.miejsca[m]).nazwa)}">Szablon ${r.toUpperCase()}</button>`).join('');
  function karta(nr) {
    const { poz } = N.czesci(nr), n = S().nadruki[nr], m = N.miejsceNr(S(), nr), t = N.technikaNr(S(), nr), p = S().pliki[n.plik], jest = czyProjekt(n), pelny = N.zasada(t) === 'pelny';
    return `<div class="kk-projekt" id="projekt-${nr}" tabindex="-1"><div class="kk-glowka">${N.kadr(poz, m, { n: jest ? n : null, p: jest ? p : null, t, ramka: !jest, zblizenie: 1.7 })}
      <div><h3>${esc(poz.nazwa)}</h3><p class="meta">${esc(m.nazwa)}, ${esc(mala(t.nazwa))}</p><p><strong class="liczba">${wymiar(m)}</strong>${m.ksztalt === 'elipsa' ? ' <span class="meta">w kole</span>' : ''} <span class="meta">${pelny ? 'SVG, PNG albo JPG' : 'tylko SVG'}</span></p>${jest ? `<p class="nd-stan">${ZNAK.ok}<span>W koszyku: ${esc(p.nazwa)}</span></p>` : ''}</div></div>
      <div class="kk-przyciski">${przyciskiSzablonu(nr)}<label class="nd-maly${!jest && !U.pliki[nr] && KR.naKolei()?.nr === nr ? ' mocny' : ''} kk-wgraj">${jest || U.pliki[nr] ? 'Wgraj inny projekt' : 'Wgraj projekt'}<input type="file" class="ukryte" data-wgraj="${nr}" accept=".svg,.png,.jpg,.jpeg,image/svg+xml,image/png,image/jpeg" aria-label="Wgraj projekt: ${esc(poz.nazwa)}, ${esc(m.nazwa)}"></label></div>
      <div class="kk-wynik" aria-live="polite">${ocenaHtml(nr)}</div></div>`;
  }
  async function sprawdzPlik(nr, plik) {
    if (!plik) return;
    U.pliki[nr] = { trwa: true }; odswiezKarty();
    try { const Z = await szablony(), g = zMiejsca(S(), nr), oryginal = await Z.wczytajProjekt(plik, g, N.wczytajPlik), spad = Z.spadPliku(oryginal, g); U.pliki[nr] = await policz(nr, { nr, oryginal, spad, spadSam: spad > 0 }); } catch (e) { U.pliki[nr] = { blad: e.message }; }
    odswiezKarty();
  }
  /** Ocena liczona od nowa: po zmianie spadu, miejsca albo techniki. */
  async function policz(nr, x) {
    const Z = await szablony(), g = zMiejsca(S(), nr), p = await Z.przygotuj(x.oryginal, g, x.spad), m = N.miejsceNr(S(), nr), t = N.technikaNr(S(), nr), u = Z.uloz(p, g), pelny = pelne(nr), y = { ...x, g, p, u, t, pelny, zdjecie: p.rodzaj === 'raster' && g.technika.klasa !== 'pelny' };
    const r = N.rozpiska({ ...p, id: '_' }, t, m), o = N.sprawdz({ ...p, id: '_' }, t, m, { szer: u.szer, cx: g.pole.W / 2, cy: g.pole.H / 2, kat: 0 });
    const znika = o.zle.filter((z) => ['bialy', 'nic'].includes(z.kod)).map((z) => ({ poziom: 'zle', tytul: 'Tego nadruku nie będzie widać', tekst: z.tekst }));
    y.lista = [...znika, ...Z.ocen(p, g, { spad: x.spad, spadSam: x.spadSam, farb: r.mapa ? r.farby.length : p.kolory?.length ?? null, pelny, odrzucony: znika.length > 0 })];
    return y;
  }
  async function przelicz(nr, zmien) { const x = U.pliki[nr]; if (!x?.oryginal) return; Object.assign(x, zmien); U.pliki[nr] = await policz(nr, x); odswiezKarty(); }
  function uzyj(nr) {
    const x = U.pliki[nr], id = `projekt-${Date.now()}`, { poz } = N.czesci(nr);
    if (!pamiec.daj('pd-proba', JSON.stringify(x.p))) { pamiec.daj('pd-proba', null); notkaMakiety('Makieta trzyma pliki w przeglądarce i zabrakło jej miejsca. Usuń inny plik z koszyka albo wgraj lżejszy.'); return; }
    pamiec.daj('pd-proba', null);
    delete U.pliki[nr]; if (U.panel?.nr === nr) U.panel = null; ustawSposobNr(nr, 'projekt');
    zCofnieciem(() => `${poz.nazwa}: projekt jest w koszyku.`, () => {
      const s = S(), n = s.nadruki[nr], stary = n.plik; s.pliki[id] = { ...x.p, id };
      if (x.p.kolory && N.zasada(x.t) === 'numery') { N.nadajFarby(s, id); for (const f of Object.values(s.pliki[id].farby)) { delete f.pytanie; if (f.d > 5) f.zgoda = { kiedy: new Date().toISOString(), opis: 'najbliższa farba do projektu', wzornik: 'testowy' }; } } // o farby projektu nie pytamy: zostają najbliższe
      Object.assign(n, { plik: id, stan: 'gotowy', ...zmiana(x) }); for (const k of ['wyjatek', 'ksztalt', 'biel', 'przedZnakiem']) delete n[k];
      if (stary?.startsWith('projekt-')) delete s.pliki[stary];
    }, listaOtwarta() ? `#projekt-${nr}` : `#n-${nr} .nd-maly`);
    if (listaOtwarta()) $(`#projekt-${nr}`)?.focus({ preventScroll: true });
  }

  // ── Lista „Mam gotowy projekt” ────────────────────────
  function gotowe() {
    const widac = listaOtwarta() && !U.rozwiniete && wKoszyku().length > 0; elProjekty.hidden = !widac; $('#loga').hidden = widac && !jestLogo();
    if (!widac) { klucze[elProjekty.id] = null; elProjekty.innerHTML = ''; return; }
    rysuj(elProjekty, `<h2 class="h2" id="t-gotowe-projekty" tabindex="-1">Szablony i Twoje projekty</h2>
      <p class="meta">Pobierz szablon, daj go grafikowi i wgraj gotowy plik. Arkusz ma dokładnie wymiary miejsca na nadruk. Format podajemy przy każdym produkcie: zwykle SVG, a przy druku w pełnym kolorze także PNG albo JPG.</p>
      <div class="kk-przyklady" role="group" aria-label="Przykładowe pliki (tylko w makiecie)"><span>Przykładowe pliki, tylko w makiecie:</span>${Object.entries(PRZYKLADY).map(([k, t]) => `<button type="button" class="nd-maly" data-przyklad="${k}" aria-pressed="${U.przyklad === k}">${t}</button>`).join('')}</div>
      <ul>${N.numery(S()).map((nr) => `<li>${karta(nr)}</li>`).join('')}</ul>`);
  }
  function odswiezKarty() { if (listaOtwarta()) gotowe(); else wiersze(); }

  // ── Projekty z kreatora ───────────────────────────────
  /** Projekt trzyma id logo z koszyka. Gdy klient je usunie albo podmieni, projekt składa się od nowa i czeka na jego oko. */
  const logoZKoszyka = (p) => p.logo?.typ === 'plik' && !p.logo.zapis && p.idLogo;
  function zmianaLogo(p) {
    if (!logoZKoszyka(p)) return null;
    const teraz = logoWKoszyku(S(), p.idLogo); return !teraz ? (wlasneLoga(S()).length ? 'pytanie' : 'brak') : teraz.id === p.idLogo ? null : 'inne';
  }
  const ZMIANY = { brak: '<button type="button" class="link-przycisk" data-kk="dodaj-logo">Dodaj logo</button>', pytanie: '<button type="button" class="link-przycisk" data-kk="dodaj-logo">Odpowiedz na pytanie o logo</button>', inne: 'Zmieniło się logo, rzuć okiem.' };
  /** Przy usuwaniu pliku koszyk liczy same nadruki, więc dopowiadamy projekty z kreatora. */
  function dopiszPytanie() {
    const el = $('.nd-pytanie .meta'), id = $('.nd-pytanie [data-tak]')?.dataset.tak, ile = projekty().filter((p) => logoZKoszyka(p) === id).length;
    if (el && ile && !el.querySelector('[data-kreator]')) el.insertAdjacentHTML('beforeend', `<span data-kreator> To samo logo jest też w ${ile} ${ile === 1 ? 'projekcie' : 'projektach'} z kreatora.</span>`);
  }
  async function zKreatora() {
    const l = projekty(), klucz = JSON.stringify([l.length && pamiec.wez('pd-kreator'), wlasneLoga(S()).map((p) => [p.id, N.najpierw(p), N.wersjaPliku(p)]), U.panelKreatora]); elKreator.hidden = !l.length; if (!l.length) { klucze[elKreator.id] = null; return; }
    if (klucze[elKreator.id] === klucz) return; klucze[elKreator.id] = klucz;
    try {
      const M = await moduly(), G = await M.gadzety(), widok = (g) => (g.naczynie?.ucho ? M.widoki(g) : M.widoki(g).slice(0, 1));
      const dobre = await Promise.all(M.magazyn().projekty.filter((p) => G[p.gadzet]).map(async (p) => {
        const g = G[p.gadzet], zmiana = zmianaLogo(p), wynik = await zlozony(p.przepis, g, await M.logoProjektu({ branza: BRANZA, ...p }), { wzornik: Boolean(p.wzornik) }), naklad = p.naklad ?? g.naklad;
        return { p, g, wynik, zmiana, naklad, cena: zmiana === 'inne' ? M.cena(g, wynik, naklad) : p.cena, gotowy: !zmiana && ['Ustawiony', 'moj'].includes(p.stan) };
      }));
      if (klucze[elKreator.id] !== klucz) return;
      elKreator.innerHTML = `<h2 class="h2" id="t-z-kreatora" tabindex="-1">Projekty z kreatora</h2><p class="meta">To gadżety pokazowe kreatora, więc w makiecie ich ceny nie wchodzą do sumy koszyka.</p><ul>${dobre.map(({ p, g, zmiana, naklad, cena, gotowy }) => `<li data-gadzet="${g.id}"><div class="kk-scena kk-${g.typ}${g.naczynie?.ucho ? ' para' : ''}">${widok(g).map((x) => `<canvas data-w="${x.id}" role="img" aria-label="${esc(g.krotko)}, ${esc(mala(x.nazwa))}"></canvas>`).join('')}</div>
        <div><strong>${esc(g.krotko)}</strong><span class="meta">${esc(g.technika.nazwa)}, ${esc(mala(M.UKLADY[p.przepis.uklad]?.nazwa ?? 'projekt'))}</span><span class="liczba"><strong>${gr(cena)}</strong> <span class="meta">za szt. przy ${szt(naklad)}</span></span><span class="nd-stan">${gotowy ? ZNAK.ok : ''}<span>${gotowy ? 'Ustawiony' : 'Do ustawienia'}${zmiana ? `. ${ZMIANY[zmiana]}` : !gotowy && G[p.z] ? `. Ułożony na wzór projektu z gadżetu „${esc(G[p.z].krotko)}”. Rzuć okiem, zanim zamówisz.` : ''}</span></span></div>
        <div class="kk-linki"><a class="nd-maly" href="kreator.html?g=${g.id}&popraw=1${p.wzornik ? '&stan=wzornik' : ''}">${gotowy || zmiana ? 'Popraw' : 'Obejrzyj'} w kreatorze</a><button type="button" class="link-przycisk" data-kk="sposob-kreatora" data-gadzet="${g.id}" aria-expanded="${U.panelKreatora === g.id}">Zmień sposób</button></div>
        ${U.panelKreatora === g.id ? `<div class="kk-wybor-kreatora"><p>Projekt zniknie dopiero, gdy wybierzesz coś innego.</p><div class="kk-przyciski"><button type="button" class="nd-maly" data-kk="bez-kreatora" data-gadzet="${g.id}" data-na="logo">Samo logo</button><button type="button" class="nd-maly" data-kk="bez-kreatora" data-gadzet="${g.id}" data-na="projekt">Mam gotowy projekt</button></div></div>` : ''}</li>`).join('')}</ul>`;
      await Promise.all([...elKreator.querySelectorAll('li')].flatMap((li, k) => [...li.querySelectorAll('canvas')].map((c) => M.rysuj(c, { gadzet: dobre[k].g, wynik: dobre[k].wynik, widok: c.dataset.w, zawijanie: true, caly: true }))));
    } catch (e) { console.warn('Projekty z kreatora niedostępne:', e); }
  }
  /** Projekt z kreatora znika dopiero po wyborze innej drogi i da się go odzyskać. */
  function bezKreatora(gadzet, na) {
    const przed = pamiec.wez('pd-kreator'), m = JSON.parse(przed), i = MAPA.findIndex((g, k) => g === gadzet && wKoszyku().includes(k)), nr = i < 0 ? null : `${i}-0`; U.panelKreatora = null;
    pamiec.daj('pd-kreator', JSON.stringify({ ...m, projekty: m.projekty.filter((p) => p.gadzet !== gadzet) })); wszystko();
    if (na === 'projekt' && nr) { ustawSposobNr(nr, 'projekt'); otworz(nr); }
    notkaMakiety(na === 'logo' ? 'Projekt z kreatora odłożony. Na tym gadżecie zostaje samo logo.' : 'Projekt z kreatora odłożony. Pobierz szablon i wgraj plik od grafika.', null, ['Cofnij', () => { pamiec.daj('pd-kreator', przed); wszystko(); $('#t-z-kreatora')?.focus(); }]);
  }

  // ── Wiersze nadruków: sposób zdobienia i jego zmiana ──
  function wiersze() {
    document.querySelectorAll('.kk-wiersz, .kk-panel').forEach((x) => x.remove());
    for (const li of document.querySelectorAll('#pozycje .nd-wiersz')) {
      const nr = li.id.slice(2), n = S().nadruki[nr], s = sposobNr(S(), nr), jest = czyProjekt(n), { poz } = N.czesci(nr), m = N.miejsceNr(S(), nr), otwarty = U.panel?.nr === nr;
      if (s === 'projekt') { // wiersz zostaje ten sam, zmienia się tylko to, na co czekamy
        const a = li.querySelector(':scope > .nd-maly'), napis = jest ? 'Zmień projekt' : 'Wgraj projekt', ma = KR.naKolei()?.nr === nr;
        a.textContent = napis; a.setAttribute('aria-label', `${napis}: ${poz.nazwa}, ${m.nazwa}`); a.classList.toggle('mocny', !jest && ma); for (const x of li.querySelectorAll('a[href^="edytor.html"]')) x.href = `#projekt-${nr}`;
        const meta = li.querySelector('div > .meta'); if (jest) meta.innerHTML = meta.innerHTML.replace(', logo <span', ', projekt <span'); else li.querySelector('.nd-stan > span').textContent = 'Czeka na Twój projekt';
      }
      li.querySelector(':scope > div').insertAdjacentHTML('beforeend', `<span class="kk-wiersz" data-kreator>${{ logo: 'Samo logo', kreator: 'Kreator zdobienia', projekt: 'Gotowy projekt' }[s]}. <button type="button" class="link-przycisk" data-kk="sposob" data-nr="${nr}" aria-expanded="${otwarty}" aria-label="Zmień sposób zdobienia: ${esc(poz.nazwa)}, ${esc(m.nazwa)}">Zmień sposób</button></span>`);
      if (otwarty) li.insertAdjacentHTML('afterend', panel(nr, s));
    }
  }
  function panel(nr, s) {
    const { co } = U.panel, { i } = N.czesci(nr), teraz = co ?? s, zPolki = logoZPolki(S());
    const tresc = { projekt: () => (listaOtwarta() ? `<p>Szablon i miejsce na plik czekają na górze, <a href="#projekt-${nr}">przy tym nadruku</a>.</p>` : karta(nr)),
      kreator: () => `<p>Obecny nadruk zostaje, dopóki nie zapiszesz w kreatorze nowego projektu.</p><div class="kk-przyciski"><a class="nd-maly" href="${adresKreatora(S(), i, nr)}" data-kk="do-kreatora" data-nr="${nr}">Otwórz kreator</a></div>`,
      logo: () => (czyProjekt(S().nadruki[nr]) && !zPolki ? '<p>Projekt zostaje w koszyku, dopóki nie dodasz logo. Potem wróć tu i wybierz „Samo logo”.</p><div class="kk-przyciski"><button type="button" class="nd-maly" data-kk="po-logo">Dodaj logo</button></div>' : '') }[teraz]();
    return `<li class="kk-panel" data-kreator><fieldset><legend>Jak zdobimy ten nadruk?</legend><div class="kk-przyciski">${Object.entries(SPOSOBY).map(([k, t]) => `<button type="button" class="nd-maly" data-kk="wybierz-nr" data-nr="${nr}" data-co="${k}" aria-pressed="${k === teraz}">${t}</button>`).join('')}<button type="button" class="link-przycisk" data-kk="zamknij-panel" data-nr="${nr}">Zwiń</button></div></fieldset>${tresc}</li>`;
  }
  /** Przełączenie pokazuje nową drogę, ale starego nadruku nie rusza; znika on dopiero, gdy jest go czym zastąpić. */
  function wybierzNr(nr, co) {
    const n = S().nadruki[nr], zPolki = logoZPolki(S());
    if (co === 'logo' && czyProjekt(n) && zPolki) {
      U.panel = null; ustawSposobNr(nr, 'logo');
      zCofnieciem(() => `${N.czesci(nr).poz.nazwa}: zamiast projektu jest samo logo.`, () => { const s = S(), stary = n.plik; Object.assign(n, { plik: zPolki.id, stan: 'auto', ...N.wstaw(zPolki, N.miejsceNr(s, nr), 0, N.technikaNr(s, nr)) }); delete s.pliki[stary]; }, `[data-kk="sposob"][data-nr="${nr}"]`);
      return;
    }
    if (co !== 'kreator') ustawSposobNr(nr, co);
    U.panel = co === 'logo' && !czyProjekt(n) ? null : { nr, co }; wszystko();
    $(U.panel ? `[data-kk="wybierz-nr"][data-nr="${nr}"][data-co="${co}"]` : `[data-kk="sposob"][data-nr="${nr}"]`)?.focus({ preventScroll: true });
  }
  /** Karta projektu dla nadruku: na liście u góry albo rozwinięta pod jego wierszem. */
  function otworz(nr) {
    if (!N.numery(S()).includes(nr)) return;
    if (!listaOtwarta()) { U.panel = { nr, co: 'projekt' }; wiersze(); } else if (U.rozwiniete) { U.rozwiniete = false; odswiez(); }
    const el = $(`#projekt-${nr}`); el?.scrollIntoView({ block: 'start', behavior: 'instant' }); el?.focus({ preventScroll: true });
  }

  /** Do półki z logo; przy gotowych projektach jest schowana, więc najpierw wracamy na drogę „Samo logo”. */
  function doLogo(schowana) {
    if (schowana) { pamiec.daj('pd-sposob', 'logo'); U.panel = null; wszystko(); }
    $('#loga').scrollIntoView({ block: 'start', behavior: 'instant' }); $('#t-loga').focus({ preventScroll: true });
  }

  document.addEventListener('click', async (e) => {
    const a = e.target.closest('a[href^="#projekt-"]'); if (a) { e.preventDefault(); otworz(a.hash.slice(9)); return; }
    const b = e.target.closest('button, a'); if (!b) return; const d = b.dataset;
    if (d.sposob && elSposob.contains(b)) wybierz(d.sposob);
    else if (d.szablon) { try { await (await szablony()).pobierzSzablon(zMiejsca(S(), d.nr, d.m === '' ? {} : { m: Number(d.m), t: d.t }), d.szablon); } catch (x) { console.error(x); notkaMakiety('Szablonu nie udało się przygotować. Spróbuj jeszcze raz.'); } }
    else if (d.uzyjProjektu) uzyj(d.uzyjProjektu);
    else if (d.przyklad) { U.przyklad = d.przyklad; const szukana = d.przyklad === 'grawer' ? 'bez' : 'pelny', nr = N.numery(S()).find((x) => N.zasada(N.technikaNr(S(), x)) === szukana); if (!nr) { notkaMakiety('Tego przykładu nie ma gdzie pokazać: w koszyku brakuje gadżetu z taką techniką.'); return; } U.pliki = { [nr]: { trwa: true } }; gotowe(); await sprawdzPlik(nr, await przykladowy(d.przyklad, S(), nr)); $(`#projekt-${nr}`)?.scrollIntoView({ block: 'start', behavior: 'instant' }); $(`#projekt-${nr}`)?.focus({ preventScroll: true }); }
    else if (d.naPelny) { const nr = d.naPelny, x = U.pliki[nr]; zCofnieciem(() => `Zmienione: ${mala(N.miejsceNr(S(), nr).nazwa)}, pełny kolor.`, () => { const n = S().nadruki[nr], m = N.czesci(nr).poz.miejsca[d.m], p = S().pliki[n.plik]; Object.assign(n, { m: Number(d.m), t: d.t }, p ? { ...N.wstaw(p, m, 0, m.techniki.find((t) => t.id === d.t)), stan: 'auto' } : {}); }); U.pliki[nr] = x; await przelicz(nr, { spad: 0, spadSam: false }); $(`#projekt-${nr}`)?.focus({ preventScroll: true }); }
    else ({
      zmien: () => { U.rozwiniete = true; odswiez(); $('#t-sposob').focus({ preventScroll: true }); }, zwin: () => { U.rozwiniete = false; odswiez(); $('[data-kk="zmien"]').focus({ preventScroll: true }); },
      sposob: () => { U.panel = U.panel?.nr === d.nr ? null : { nr: d.nr, co: null }; wiersze(); $(`[data-kk="sposob"][data-nr="${d.nr}"]`).focus({ preventScroll: true }); }, 'zamknij-panel': () => { U.panel = null; wiersze(); $(`[data-kk="sposob"][data-nr="${d.nr}"]`).focus({ preventScroll: true }); },
      'wybierz-nr': () => wybierzNr(d.nr, d.co), 'do-kreatora': () => ustawSposobNr(d.nr, 'kreator'), 'po-logo': () => doLogo(true), 'dodaj-logo': () => doLogo($('#loga').hidden),
      'sposob-kreatora': () => { U.panelKreatora = U.panelKreatora === d.gadzet ? null : d.gadzet; zKreatora().then(() => $('[data-kk="sposob-kreatora"][data-gadzet="' + d.gadzet + '"]')?.focus({ preventScroll: true })); }, 'bez-kreatora': () => bezKreatora(d.gadzet, d.na),
    })[d.kk]?.();
    if (d.usun) dopiszPytanie();
    if (b.id === 'kk-otworz') ustawSposobNr(`${$('[name="kk-gadzet"]:checked').value}-0`, 'kreator');
  });
  document.addEventListener('change', (e) => {
    const x = e.target;
    if (x.dataset.wgraj) { U.przyklad = null; sprawdzPlik(x.dataset.wgraj, x.files[0]); } else if (x.name === 'kk-gadzet') { U.gadzet = Number(x.value); document.querySelectorAll('#kk-otworz, :is(#suma, #pasek) a[href^="kreator.html"]').forEach((a) => { a.href = adresKreatora(S(), U.gadzet, `${U.gadzet}-0`); }); }
    else if (x.name?.startsWith('spad-') || x.dataset.spad) { const nr = x.dataset.spad ?? x.name.slice(5), ile = x.dataset.spad ? Number(x.value) : x.value === '1' ? Number($(`[data-spad="${nr}"]`).value) : 0; przelicz(nr, { spad: ile, spadSam: false }).then(() => $(x.dataset.spad ? `[data-spad="${nr}"]` : `[name="spad-${nr}"]:checked`)?.focus({ preventScroll: true })); }
  });

  function odswiez() { gora(); gotowe(); wiersze(); zKreatora(); dopiszPytanie(); }
  const KR = {
    odswiez, otworz,
    /** Następny krok na tej drodze; null = rządzi zwykła kolejka koszyka. */
    naKolei() { const nr = N.numery(S()).find((x) => !S().nadruki[x].plik); return w() === 'projekt' && nr ? { typ: 'projekt', nr } : w() === 'kreator' && !projekty().length ? { typ: 'kreator' } : null; },
    dalej: (k, klasa = 'nd-maly mocny') => ({ projekt: () => `<a class="${klasa}" href="#projekt-${k.nr}">${klasa ? 'Wgraj projekt' : 'wgraj projekt'}</a>`, kreator: () => `<a class="${klasa}" href="${adresKreatora(S(), wybrany(), `${wybrany()}-0`)}">${klasa ? 'Otwórz kreator' : 'otwórz kreator'}</a>` }),
    czekaNaProjekt: () => w() === 'projekt',
  };
  return KR;
}

/** Edytor otwarty na pustym nadruku, zanim klient wybrał drogę: te same kafelki co w koszyku. */
export function kafelkiWEdytorze(S, nr) {
  if (S.nadruki[nr].plik || sposob(S) !== null) return;
  const el = Object.assign(document.createElement('section'), { id: 'sposob', className: 'kk-sposob', innerHTML: `<h2 class="h2" id="t-sposob">Jak zdobimy?</h2>${kafelki(null)}` }); el.dataset.kreator = ''; $('.nd-uklad').before(el); miniatury(el, S);
  el.addEventListener('click', (e) => {
    const s = e.target.closest('[data-sposob]')?.dataset.sposob; if (!s) return;
    if (s === 'kreator') { ustawSposobNr(nr, s); location.href = adresKreatora(S, N.czesci(nr).i, nr); return; }
    pamiec.daj('pd-sposob', s); if (s === 'projekt') location.href = `koszyk.html#projekt-${nr}`; else { el.remove(); $('#nowy')?.focus(); }
  });
}

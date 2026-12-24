/* Makieta: edytor nadruku (projekt B1, etapy 3 i 4). Adres: edytor.html?n=<pozycja>-<nadruk>.
   Pole w milimetrach, jedna skala logo, przesuwanie palcem albo myszą (na polu i na zdjęciu), a każda czynność ma też przycisk i pole liczbowe.
   Każda zmiana zapisuje się od razu jako „do ustawienia”; „Zapisz” ją potwierdza.
   Farby, biel i wersje w jednej farbie rysuje assets/karta-farb.js, ten sam moduł co w koszyku.
   Akceptacja (etap 5) i PDF (etap 6) są tu tylko zapowiedziane notką makiety. */
import { osadz, esc, zl, szt, odmiana, notkaMakiety } from './sklep.js';
import {
  D, FILTR, ZNAK, mm, mmk, liczba, numery, nakladNr, wczytaj, zapisz, czesci, miejsceNr, wynik, wstaw, domiesc, najwieksza, obrys, rogi, skalujOdRogu,
  prop, sprawdz, pasuje, ceny, kadr, logoWPolu, miniatura, opisPliku, wczytajPlik, zostawNotke, pokazNotke, zostawZmiane, poprzedniaZmiana, zmywarka, zJednejStrony, naJednaStrone, graniceWidokow, czemuNie, zasada, dodajPlik, ubierz, zmienKolor, wzornikWrocil, pytanieNadruku, coZostalo, technikaNr, nazwaPliku, jednaFarba, klopotWersji, czekaTechnika, czekaNaNumer, bezDaty, doCofniecia, najpierw, wersjaPliku, naObecneLogo, ileLogo,
} from './nadruk.js';
import { kartaFarb, probkiKolorow, adresElementu, naKoszyk } from './karta-farb.js';
import { TECHNIKI } from './wiedza-techniki.js';
import { wepnijPasek, czyProjekt } from './kreator-pasek.js';
import { kafelkiWEdytorze } from './kreator-koszyk.js';

const S = wczytaj();
const NUMERY = numery(S);
if (!NUMERY.length) location.replace('koszyk.html');
const zadany = new URLSearchParams(location.search).get('n');
if (zadany && NUMERY.length && !NUMERY.includes(zadany)) { zostawNotke('Tego produktu nie ma już w koszyku.'); location.replace('koszyk.html'); await new Promise(() => {}); }
const NR = NUMERY.includes(zadany) ? zadany : NUMERY[0];
const { i: I, poz } = czesci(NR);
const N = S.nadruki[NR], NAKLAD = nakladNr(S, I);
if (czyProjekt(N)) { location.replace(`koszyk.html#projekt-${NR}`); await new Promise(() => {}); } // gotowy projekt wypełnia pole, więc nie ma tu czego przesuwać
const bylo = ceny(S).szt[I]; // cena, z którą klient tu wszedł
const telefon = matchMedia('(max-width: 767px)'), waski = matchMedia('(max-width: 1023px)'); // waski: jedna kolumna, podgląd przyklejony u góry
let widok = 'produkt', wzorzec = !telefon.matches || Math.max(miejsceNr(S, NR).W, miejsceNr(S, NR).H) <= 90, // na telefonie karta przy dużym polu zmniejszyłaby logo do kropki
  opisyTechnik = false, najpierwFarby = false, przyciaga = { x: false, y: false }, ciagnie = null;
const $ = (q) => document.querySelector(q);
const gr = (x) => zl(x / 100);
const plusMinus = (x) => `${x > 0 ? '+' : '−'}${gr(Math.abs(x))}`;
const naSztuce = (x) => `${x > 0 ? 'drożej' : 'taniej'} o ${gr(Math.abs(x))} za sztukę`;
const zmianaCeny = (x) => (x ? naSztuce(x) : 'w tej samej cenie');
const zdanieCeny = (x, bo = '') => (x ? ` ${x > 0 ? 'Drożej' : 'Taniej'} o ${gr(Math.abs(x))} za sztukę${bo}.` : '');

// Nadruk bez logo, a w koszyku jest już jakieś: wstawiamy je od razu.
if (!N.plik && S.kolejnosc.length) { Object.assign(N, { plik: S.kolejnosc[0], stan: 'auto', ...wstaw(S.pliki[S.kolejnosc[0]], miejsceNr(S, NR), 0, technikaNr(S, NR)) }); zapisz(S); }

// Stan sprzed zmian: do cofnięcia, gdy klient wyjdzie bez „Zapisz”.
const ZM = poprzedniaZmiana(NR), PRZED = ZM?.przed ?? structuredClone(N), KOLOR_PRZED = ZM?.kolor ?? poz.kolor ?? null, STANY = ZM?.stany ?? stanyProduktu(), TLO_PRZED = ZM ? ZM.tlo : wersjaPliku(S.pliki[N.plik]);
/** Kolor produktu zmienia wszystkie nadruki na nim, więc pamiętamy też stan pozostałych. */
function stanyProduktu() { return Object.fromEntries(poz.sloty.map((_, k) => [`${I}-${k}`, S.nadruki[`${I}-${k}`].stan])); }
/** Cena sztuki sprzed zmian, policzona także w poprzednim kolorze produktu. */
function cenaPrzed(przed = PRZED) { const k = structuredClone(S); k.nadruki[NR] = przed; if (KOLOR_PRZED !== (poz.kolor ?? null)) k.kolory = { ...k.kolory, [I]: KOLOR_PRZED }; ubierz(k); const c = ceny(k).szt[I]; ubierz(S); return c; }
let zapisane = false;
addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); }); // Wstecz i Dalej w przeglądarce: czytamy koszyk od nowa
addEventListener('pagehide', () => {
  const poWyborze = naObecneLogo(S, NR, PRZED, TLO_PRZED), PRZED_ = poWyborze ?? PRZED; // wybór logo z pliku to decyzja o wszystkich nadrukach, więc nie liczy się jako zmiana tego jednego
  const innyKolor = KOLOR_PRZED !== (poz.kolor ?? null), inne = innyKolor || ['m', 't', 'plik', 'szer', 'cx', 'cy', 'kat', 'wyjatek', 'ksztalt', 'biel'].some((k) => bezDaty(PRZED_[k]) !== bezDaty(N[k])); // mycie ręczne to od razu pełna decyzja, więc go tu nie ma
  if (zapisane || !inne) { zostawZmiane(null); return; }
  const r = ceny(S).szt[I] - cenaPrzed(PRZED_);
  zostawZmiane({ nr: NR, przed: PRZED_, kolor: KOLOR_PRZED, stany: poWyborze ? stanyProduktu() : STANY, tlo: poWyborze ? wersjaPliku(S.pliki[PRZED.plik]) : TLO_PRZED, tekst: `${poz.nazwa}: nadruk czeka na zapisanie.${r ? ` Cena w koszyku obejmuje już Twoją zmianę (${naSztuce(r)}).` : ''} ${pytanieNadruku(S, NR)?.typ === 'znak' ? 'Cofnij zmianę albo wybierz, które logo drukujemy, i zapisz nadruk.' : 'Otwórz go i zapisz albo cofnij zmianę.'}` });
});

document.getElementById('tresc').innerHTML = `${FILTR}<div class="kontener nd">
  <nav class="okruchy nd-okruchy" aria-label="Gdzie jesteś"><a href="koszyk.html#n-${NR}">Koszyk ofertowy</a><span aria-hidden="true">/</span><span aria-current="page">Nadruk ${NUMERY.indexOf(NR) + 1} z ${NUMERY.length}</span></nav>
  <header class="nd-glowa"><div><h1>${esc(poz.nazwa)}</h1><p class="meta"><span id="kolor-produktu">${esc(poz.kolor)}</span>, <span class="liczba">${szt(NAKLAD)}</span></p></div>
    <nav class="nd-skok" aria-label="Pozostałe nadruki">${skok(-1)}${skok(1)}</nav></header>
  <div class="nd-uklad">
    <section class="nd-stol" aria-labelledby="t-stol">
      <h2 class="ukryte" id="t-stol">Ustawienie logo</h2>
      <div class="nd-przelacz" role="group" aria-label="Widok"><button type="button" data-widok="produkt" aria-pressed="true">Na produkcie</button><button type="button" data-widok="pole" aria-pressed="false">Pole nadruku</button></div>
      <div class="nd-ekrany"><div class="nd-plotno" id="plotno"></div><figure class="nd-produkt" id="produkt"></figure></div>
      <p class="meta nd-podpis" id="podpis"></p>
      <div class="nd-ster" id="ster"></div>
      <details class="nd-dokladnie" id="dokladnie"${waski.matches ? '' : ' open'}></details>
    </section>
    <div class="nd-panel"><section id="alarm" aria-live="polite" tabindex="-1"></section><div class="nd-wybory" id="panel"></div><section id="kontrola"></section></div>
  </div>
</div>
<div class="nd-dol" id="pasek-dol"><p class="nd-powiedz" id="powiedz" role="status"></p><div id="dol"></div></div>`;
/** Krótka wiadomość nad ceną: nie zasłania logo, zostaje do następnej zmiany. */
function powiedz(tekst = '') { const el = $('#powiedz'); if (el.textContent !== tekst) el.textContent = tekst; }
/** „Cofnij” przy tej wiadomości; znika razem z nią. */
function cofnij(fn, napis = 'Cofnij') { const b = document.createElement('button'); b.type = 'button'; b.className = 'link-przycisk'; b.textContent = napis; b.addEventListener('click', fn); $('#powiedz').append(' ', b); }
document.body.classList.add('nd-strona');
const POMYSLY = wepnijPasek(S, NR); kafelkiWEdytorze(S, NR);
osadz('gadzety');

function skok(o) {
  const nr = NUMERY[NUMERY.indexOf(NR) + o];
  if (!nr) return `<span class="nd-strzalka" aria-hidden="true">${o < 0 ? '‹' : '›'}</span>`;
  const c = czesci(nr);
  return `<a class="nd-strzalka" href="edytor.html?n=${nr}" aria-label="${o < 0 ? 'Poprzedni' : 'Następny'} nadruk: ${esc(c.poz.nazwa)}, ${esc(miejsceNr(S, nr).nazwa)}">${o < 0 ? '‹' : '›'}</a>`;
}

// ── Farby: wspólny moduł z koszykiem ────────────────────
const FK = kartaFarb({
  S: () => S, nr: NR,
  zmien: (tekst, fn, skup, koszyk = false) => {
    const kopia = JSON.stringify(S), { szt: { [I]: bylo_ }, suma: suma_ } = ceny(S); fn(S); zapisz(S); bezSkoku(skup, () => wszystko(skup, true));
    const wKoszyku = koszyk && naKoszyk(ceny(S).suma - suma_);
    powiedz(`${tekst()}${zdanieCeny(ceny(S).szt[I] - bylo_)}${wKoszyku ? ` ${wKoszyku[0].toUpperCase()}${wKoszyku.slice(1)}.` : ''}`);
    if (!$(skup)) skupPoZmianie();
    cofnij(() => przywroc(kopia, skup));
  },
  odswiez: (skup, doNiej = false) => { const rysuj = () => { panel(); odswiez(); }; if (doNiej) rysuj(); else bezSkoku(skup, rysuj); const el = $(skup); if (doNiej && el) pokaz(el.closest('.fk-kolor') ?? el, true); if (el) el.focus({ preventScroll: true }); else skupPoZmianie(); },
});
/** „Cofnij”: cały koszyk wraca do stanu sprzed zmiany, a N dalej jest tym samym obiektem. */
function przywroc(kopia, skup) {
  const k = doCofniecia(S, kopia); FK.U.kod = null; for (const x of Object.keys(N)) delete N[x]; Object.assign(N, k.nadruki[NR]); k.nadruki[NR] = N; if (!k.kolory) delete S.kolory; Object.assign(S, k); ubierz(S); zapisz(S);
  if ($('#kolor-produktu')) $('#kolor-produktu').textContent = poz.kolor; bezSkoku(skup, () => wszystko(skup, true)); if (!$(skup)) skupPoZmianie(); powiedz('Cofnięte.');
}
/** Zmiana farby nie przesuwa strony pod palcem: to, co klient kliknął, zostaje na swojej wysokości, także gdy ramka u góry pojawia się albo znika. */
function bezSkoku(skup, rysuj) {
  const gora = (q) => $(q)?.getBoundingClientRect().top, przed = [adresElementu(document.activeElement), skup, '#farby-panel'].filter(Boolean).map((q) => [q, gora(q)]).filter(([, y]) => y !== undefined);
  rysuj();
  const x = przed.map(([q, y]) => [y, gora(q)]).find(([, y]) => y !== undefined); if (x && Math.abs(x[1] - x[0]) > 1) scrollBy({ top: x[1] - x[0], behavior: 'instant' });
}
/** Gdy miejsce, w którym stała klawiatura, zniknęło: nagłówek sekcji „Farby”, a bez niej ramka u góry. */
function skupPoZmianie() { const el = $('#farby-panel h2') ?? $('#alarm'); if (el) { el.tabIndex = -1; el.focus({ preventScroll: true }); } }
document.addEventListener('click', (e) => {
  const k = e.target.closest('[data-kolor]')?.dataset.kolor;
  if (k && k !== poz.kolor) { const kopia = JSON.stringify(S), bylKolor = poz.kolor, przed = ceny(S).szt[I]; zmienKolor(S, I, k); zapisz(S); $('#kolor-produktu').textContent = poz.kolor; wszystko(`[data-kolor="${CSS.escape(k)}"]`); powiedz(`Kolor produktu: ${malaLitera(k)}.${zdanieCeny(ceny(S).szt[I] - przed, ceny(S).szt[I] > przed ? ', bo trzeba więcej farb' : ', bo wystarczy mniej farb')}`); cofnij(() => przywroc(kopia, `[data-kolor="${CSS.escape(bylKolor)}"]`)); }
});
if (S.zrodlo === 'awaria') setTimeout(() => { const q = adresElementu(document.activeElement); wzornikWrocil(S); zapisz(S); bezSkoku(q, () => wszystko(q, true)); if (!$('#powiedz button')) powiedz('Farby już dobrane. Ceny bez zmian.'); }, 12000); // starsze „Cofnij” zostaje na ekranie

// ── Płótno: pole w mm z linijkami ───────────────────────
const LIN = 30, MAR = 14; // linijka i margines w px
const jasnosc = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return (r * 299 + g * 587 + b * 114) / 1000; };
let K = 1; // px na mm
function wzorzecDla(m) {
  return Math.max(m.W, m.H) <= 90 ? { w: 23, h: 23, opis: 'Moneta 1 zł' } : { w: 85.6, h: 54, opis: 'Karta płatnicza' };
}
function plotno() {
  const el = $('#plotno'), m = miejsceNr(S, NR), p = S.pliki[N.plik], { t } = wynik(S, NR);
  if (!el.clientWidth) { el.innerHTML = ''; return; } // na telefonie widać naraz jeden widok
  const wz = wzorzec ? wzorzecDla(m) : null, pod = Boolean(wz) && wz.w > 23 && m.W / m.H > 1.8 && !telefon.matches, obok = wz && !pod ? wz.w + 6 : 0; // przy szerokim polu karta stoi pod nim
  const cs = getComputedStyle(el), szer = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), wysMax = telefon.matches ? 215 : waski.matches ? 300 : Math.min(440, Math.max(260, innerHeight - (m.W / m.H > 1.8 ? 620 : 420)));
  K = Math.min((szer - LIN - MAR) / (m.W + obok), (wysMax - LIN - MAR - (pod ? 14 : 0)) / (pod ? m.H + wz.h : Math.max(m.H, wz?.h ?? 0)));
  const W = m.W * K, H = m.H * K, jasne = jasnosc(m.tlo) > 140;
  const kroki = [1, 2, 5, 10, 20, 50, 100], maly = kroki.find((k) => k * K >= 5) ?? 100, duzy = kroki.find((k) => k >= maly && k * K >= 38 && k % maly === 0) ?? 100;
  let lin = '', siatka = '';
  for (let v = 0; v <= m.W + 0.01; v += maly) { const d = v % duzy === 0; lin += `<path d="M${LIN + v * K} ${LIN - 4}v${d ? -9 : -5}"/>`; if (d) lin += `<text x="${LIN + v * K}" y="11" text-anchor="${v === 0 ? 'start' : 'middle'}">${v}</text>`; if (d && v > 0 && v < m.W) siatka += `<path d="M${v * K} 0v${H}"/>`; }
  for (let v = 0; v <= m.H + 0.01; v += maly) { const d = v % duzy === 0; lin += `<path d="M${LIN - 4} ${LIN + v * K}h${d ? -9 : -5}"/>`; if (d && v > 0) lin += `<text x="13" y="${LIN + v * K + 4}" text-anchor="end">${v}</text>`; if (d && v > 0 && v < m.H) siatka += `<path d="M0 ${v * K}h${W}"/>`; }
  const ksztalt = (a) => (m.ksztalt === 'elipsa' ? `<ellipse cx="${W / 2}" cy="${H / 2}" rx="${W / 2}" ry="${H / 2}" ${a}/>` : `<rect width="${W}" height="${H}" ${a}/>`);
  const suma = pod ? H + 14 + wz.h * K : Math.max(H, (wz?.h ?? 0) * K);
  const dy = pod ? 0 : (suma - H) / 2;
  const widoki = graniceWidokow(m).map((x) => `<path class="nd-widok-linia" d="M${x * K} 0v${H}"/>`).join('');
  el.innerHTML = `<svg id="svg" width="${Math.ceil(LIN + (m.W + obok) * K + MAR)}" height="${Math.ceil(LIN + suma + MAR)}" role="group" aria-label="Pole nadruku ${mmk(m.W)} × ${mmk(m.H)} mm">
    <defs><clipPath id="nd-klip">${ksztalt('')}</clipPath></defs>
    <g transform="translate(0 ${dy})"><g class="nd-linijka">${lin}</g>
    <g transform="translate(${LIN} ${LIN})">${ksztalt(`fill="${m.tlo}"`)}<g class="nd-siatka ${jasne ? '' : 'na-ciemnym'}" clip-path="url(#nd-klip)">${siatka}${widoki}</g>
      ${ksztalt(`class="nd-ramka ${jasne ? '' : 'na-ciemnym'}"`)}<g id="logo"></g></g></g>
    ${wz ? (pod ? wzorzecSvg(wz, LIN, LIN + H + 14 + wz.h * K / 2) : wzorzecSvg(wz, LIN + (m.W + 6) * K, LIN + suma / 2)) : ''}</svg>`;
  if (p) logo(p, t);
}
function wzorzecSvg(w, x, y) {
  const r = w.w / 2 * K;
  if (w.w === 23) return `<g class="nd-wzorzec" transform="translate(${x + r} ${y})"><circle r="${r}"/><circle r="${r * 0.86}" class="wew"/><text class="nominal" y="${r * 0.22}" font-size="${r * 0.95}">1</text><text y="${r * 0.58}" font-size="${Math.max(10, r * 0.26)}">złoty</text></g>`;
  const b = w.w * K, h = w.h * K;
  return `<g class="nd-wzorzec" transform="translate(${x} ${y - h / 2})"><rect width="${b}" height="${h}" rx="${3.2 * K}"/><rect class="pasek" y="${h * 0.14}" width="${b}" height="${h * 0.18}"/><text x="${b / 2}" y="${h * 0.68}" font-size="12">karta</text></g>`;
}
function logo(p, t) {
  const g = $('#logo');
  if (!g) return;
  const m = miejsceNr(S, NR), W = m.W * K, H = m.H * K, R = rogi(N, p).map((q) => [q.x * K, q.y * K]);
  const { zle, ryzyko } = sprawdz(p, t, m, N);
  // `focus` musi przetrwać przerysowanie, dlatego uchwyt logo jest stały, a zmienia się jego wnętrze
  if (!g.firstChild) {
    g.innerHTML = `<g id="tresc-logo"></g><g id="prowadnice"></g><polygon id="chwyt" tabindex="0" role="button" aria-label="Logo. Strzałki przesuwają o 1 milimetr, z klawiszem Shift o 0,1. Plus i minus zmieniają rozmiar."/><g id="rogi">${[0, 1, 2, 3].map((r) => `<g data-rog="${r}"><path class="nd-lacznik"/><circle class="cel" r="22"/><rect x="-6" y="-6" width="12" height="12"/></g>`).join('')}</g>`;
    podepnij();
  }
  $('#tresc-logo').innerHTML = `<g transform="scale(${K})">${logoWPolu(N, p, t, m)}</g>`;
  $('#prowadnice').innerHTML = `${przyciaga.x ? `<path d="M${W / 2} 0v${H}"/>` : ''}${przyciaga.y ? `<path d="M0 ${H / 2}h${W}"/>` : ''}`;
  $('#chwyt').setAttribute('points', R.map((q) => q.join(',')).join(' '));
  $('#logo').classList.toggle('zle', zle.length > 0); $('#logo').classList.toggle('ryzyko', !zle.length && ryzyko.length > 0);
  // przy małym logo uchwyty odsuwają się na zewnątrz, żeby go nie zasłaniać
  const a = Math.hypot(R[1][0] - R[0][0], R[1][1] - R[0][1]), b = Math.hypot(R[2][0] - R[1][0], R[2][1] - R[1][1]), dal = Math.min(14, Math.max(0, (64 - Math.min(a, b)) / 2));
  const u = [(R[1][0] - R[0][0]) / a, (R[1][1] - R[0][1]) / a], v = [(R[2][0] - R[1][0]) / b, (R[2][1] - R[1][1]) / b];
  $('#rogi').querySelectorAll('[data-rog]').forEach((el, i) => { const [s, w] = [[-1, -1], [1, -1], [1, 1], [-1, 1]][i], dx = (s * u[0] + w * v[0]) * dal, dy = (s * u[1] + w * v[1]) * dal; el.setAttribute('transform', `translate(${R[i][0] + dx},${R[i][1] + dy})`); el.firstChild.setAttribute('d', dal ? `M0 0L${-dx} ${-dy}` : ''); });
}
function podepnij() {
  const g = $('#logo'), svg = $('#svg');
  const naMm = (e) => { const r = $('#logo').getScreenCTM(); return { x: (e.clientX - r.e) / r.a / K, y: (e.clientY - r.f) / r.d / K }; };
  g.addEventListener('pointerdown', (e) => {
    const rog = e.target.closest('[data-rog]'); e.preventDefault(); e.stopPropagation();
    $('#chwyt').focus({ preventScroll: true });
    svg.setPointerCapture(e.pointerId);
    const nrRogu = rog ? Number(rog.dataset.rog) : null, od = naMm(e), R = nrRogu === null ? null : rogi(N, S.pliki[N.plik])[nrRogu];
    ciagnie = { rog: nrRogu, od, n: { ...N }, obok: R && { x: R.x - od.x, y: R.y - od.y } }; // palec rzadko trafia dokładnie w róg
  });
  svg.addEventListener('pointermove', (e) => {
    if (!ciagnie) return;
    const p = S.pliki[N.plik], m = miejsceNr(S, NR), q = naMm(e), prog = 6 / K;
    if (ciagnie.rog !== null) Object.assign(N, skalujOdRogu(ciagnie.n, p, m, ciagnie.rog, { x: q.x + ciagnie.obok.x, y: q.y + ciagnie.obok.y }));
    else przeciagnij(q, prog);
    odswiez();
  });
  svg.addEventListener('pointerup', koniec); svg.addEventListener('pointercancel', koniec);
  $('#chwyt').addEventListener('keydown', (e) => {
    const k = e.shiftKey ? 0.1 : 1, ruch = { ArrowLeft: [-k, 0], ArrowRight: [k, 0], ArrowUp: [0, -k], ArrowDown: [0, k] }[e.key];
    if (ruch) { e.preventDefault(); przesun(ruch[0], ruch[1]); } else if (e.key === '+' || e.key === '=') { e.preventDefault(); rozmiar(N.szer + k); } else if (e.key === '-') { e.preventDefault(); rozmiar(N.szer - k); }
  });
}

/** Przesunięcie logo do punktu q (mm), z przyciąganiem do środka pola. */
function przeciagnij(q, prog) {
  const p = S.pliki[N.plik], m = miejsceNr(S, NR);
  let cx = ciagnie.n.cx + q.x - ciagnie.od.x, cy = ciagnie.n.cy + q.y - ciagnie.od.y;
  przyciaga = { x: Math.abs(cx - m.W / 2) < prog, y: Math.abs(cy - m.H / 2) < prog };
  if (przyciaga.x) cx = m.W / 2; if (przyciaga.y) cy = m.H / 2;
  Object.assign(N, domiesc({ ...N, cx, cy }, p, m));
}
function koniec() { if (!ciagnie) return; const ruszone = ciagnie.n.cx !== N.cx || ciagnie.n.cy !== N.cy || ciagnie.n.szer !== N.szer; ciagnie = null; przyciaga = { x: false, y: false }; if (ruszone) { zaokraglij(); zmieniono(); } else odswiez(); }
/** To samo przeciąganie na zdjęciu produktu; układ współrzędnych (także obrócony) bierzemy z samego nadruku. */
{
  const el = $('#produkt');
  const naMm = (e) => { const g = el.querySelector('.nd-naklad-logo').parentNode, q = new DOMPoint(e.clientX, e.clientY).matrixTransform(g.getScreenCTM().inverse()); return { x: q.x, y: q.y }; };
  el.addEventListener('pointerdown', (e) => { if (!e.target.closest('.nd-naklad-logo')) return; e.preventDefault(); el.setPointerCapture(e.pointerId); ciagnie = { zdjecie: true, rog: null, od: naMm(e), n: { ...N } }; });
  el.addEventListener('pointermove', (e) => { if (!ciagnie?.zdjecie) return; const g = el.querySelector('.nd-naklad-logo').parentNode.getScreenCTM(); przeciagnij(naMm(e), 6 / Math.hypot(g.a, g.b)); odswiez(); });
  el.addEventListener('pointerup', koniec); el.addEventListener('pointercancel', koniec);
}

// ── Zmiany ──────────────────────────────────────────────
const dolG = (x) => Math.round(x * 10) / 10;
/** Po przeciągnięciu: szerokość i położenie obrysu do 0,1 mm, a środek pola zostaje dokładnie środkiem. */
function zaokraglij() {
  const p = S.pliki[N.plik], m = miejsceNr(S, NR), sx = Math.abs(N.cx - m.W / 2) < 0.05, sy = Math.abs(N.cy - m.H / 2) < 0.05;
  N.szer = dolG(N.szer);
  const o = obrys(N, p);
  N.cx = sx ? m.W / 2 : dolG(o.x) + o.w / 2; N.cy = sy ? m.H / 2 : dolG(o.y) + o.h / 2;
  Object.assign(N, domiesc(N, p, m));
}
/** Zmiana zapisuje się od razu, ale czeka na potwierdzenie przyciskiem „Zapisz”. */
function zmieniono() { N.stan = 'auto'; zapisz(S); powiedz(); odswiez(); }
function przesun(dx, dy) { Object.assign(N, domiesc({ ...N, cx: N.cx + dx, cy: N.cy + dy }, S.pliki[N.plik], miejsceNr(S, NR))); zmieniono(); }
function rozmiar(szer) { Object.assign(N, domiesc({ ...N, szer: dolG(Math.max(3, szer)) }, S.pliki[N.plik], miejsceNr(S, NR))); zmieniono(); }
function obroc(kat) { Object.assign(N, domiesc({ ...N, kat: ((Math.round(kat) % 360) + 360) % 360 }, S.pliki[N.plik], miejsceNr(S, NR))); zmieniono(); }
function polozenie(os, v) {
  const o = obrys(N, S.pliki[N.plik]);
  przesun(os === 'x' ? v - o.x : 0, os === 'y' ? v - o.y : 0);
}

// ── Sterowanie pod polem ────────────────────────────────
function ster() {
  const p = S.pliki[N.plik], m = miejsceNr(S, NR), wz = wzorzecDla(m);
  $('#dokladnie').hidden = !p;
  $('#ster').innerHTML = p ? `
    <div class="nd-skala"><button type="button" class="nd-kw" data-rob="mniej" aria-label="Mniejsze logo o 1 mm">−</button>
      <input type="range" id="suwak" min="0" max="1000" aria-label="Rozmiar logo"><button type="button" class="nd-kw" data-rob="wiecej" aria-label="Większe logo o 1 mm">+</button>
      <button type="button" class="nd-maly" data-rob="max">Powiększ do maksimum i wyśrodkuj</button></div>` : `<label class="nd-zrzut" for="nowy">${ZNAK.plus}<span><strong>Dodaj logo</strong><span class="meta">Ustawimy je na środku pola, a Ty zdecydujesz, co dalej. SVG, PNG lub JPG</span></span></label>`;
  $('#dokladnie').innerHTML = p ? `<summary>Ustaw dokładnie, w milimetrach</summary>
    <div class="nd-liczby">
      <fieldset><legend>Rozmiar w mm</legend><div class="nd-para"><label><span>szerokość</span><input data-l="szer" inputmode="decimal"></label><span class="nd-spiecie" aria-hidden="true"></span><label><span>wysokość</span><input data-l="wys" inputmode="decimal"></label></div></fieldset>
      <fieldset><legend>Od krawędzi pola w mm</legend><div class="nd-para"><label><span>od lewej</span><input data-l="x" inputmode="decimal"></label><label><span>od góry</span><input data-l="y" inputmode="decimal"></label></div></fieldset>
      <fieldset><legend>Obrót w stopniach</legend><div class="nd-para"><label><span class="ukryte">obrót</span><input data-l="kat" inputmode="numeric"></label><button type="button" class="nd-maly" data-rob="obrot">Obróć o 90°</button></div></fieldset>
      <fieldset><legend>Wyśrodkuj</legend><div class="nd-para"><button type="button" class="nd-maly" data-rob="sx">w poziomie</button><button type="button" class="nd-maly" data-rob="sy">w pionie</button></div></fieldset>
    </div>
    <div class="nd-podst"><p class="meta">Zmień szerokość albo wysokość, druga pójdzie za nią. Proporcje logo zostają bez zmian.</p>
      <label class="nd-ptaszek"><input type="checkbox" id="wzorzec"${wzorzec ? ' checked' : ''}><span>${wz.opis} dla porównania</span></label></div>` : '';
  if (!p) return;
  $('#suwak').addEventListener('input', (e) => { const mx = najwieksza(p, m, N.kat); rozmiar(3 + (mx - 3) * e.target.value / 1000); });
  $('#wzorzec').addEventListener('change', (e) => { wzorzec = e.target.checked; plotno(); });
  const wpisany = (v, wys) => { const mx = najwieksza(p, m, N.kat); rozmiar(v); if (v > mx + 0.05) powiedz(wys ? `Największa wysokość tutaj: ${mmk(mx / prop(p))} mm. Tyle ustawiliśmy.` : `Największa szerokość tutaj: ${mmk(mx)} mm. Tyle ustawiliśmy.`); };
  $('#dokladnie').querySelectorAll('[data-l]').forEach((x) => {
    const wez = () => { const v = liczba(x.value); if (v === null) { odswiez(); return; } ({ szer: () => wpisany(v), wys: () => wpisany(v * prop(p), true), x: () => polozenie('x', v), y: () => polozenie('y', v), kat: () => obroc(v) })[x.dataset.l](); };
    x.addEventListener('change', wez); x.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); x.blur(); } });
  });
}
const maksimum = () => { const m = miejsceNr(S, NR); Object.assign(N, { cx: m.W / 2, cy: m.H / 2, szer: najwieksza(S.pliki[N.plik], m, N.kat) }); zmieniono(); };
$('.nd-stol').addEventListener('click', (e) => {
  const r = e.target.closest('[data-rob]')?.dataset.rob, p = S.pliki[N.plik], m = miejsceNr(S, NR);
  if (!r) return;
  ({ mniej: () => rozmiar(N.szer - 1), wiecej: () => rozmiar(N.szer + 1), obrot: () => obroc(N.kat + 90),
    max: maksimum,
    sx: () => { Object.assign(N, domiesc({ ...N, cx: m.W / 2 }, p, m)); zmieniono(); }, sy: () => { Object.assign(N, domiesc({ ...N, cy: m.H / 2 }, p, m)); zmieniono(); } })[r]();
});

// ── Panel wyborów ───────────────────────────────────────
function cenaPo(zmiana) { return ceny(S, { [NR]: zmiana }).szt[I]; }
/** Do ilu mm trzeba zmniejszyć zwykły obrazek, żeby ta technika wydrukowała go ostro; null = nie trzeba. */
function doOstrosci(x, m, szer) { const p = S.pliki[N.plik]; if (!p || x.klasa !== 'pelnyKolor' || x.id === N.t && m === miejsceNr(S, NR)) return null; const d = sprawdz(p, x, m, { ...N, szer }).dpiMaks; return d && d < szer ? d : null; }
const cenaTu = (x, m) => { const d = doOstrosci(x, m, N.szer); return cenaPo({ t: x.id, ...(d ? { szer: d } : {}) }); };
/** Pod nazwą techniki: powód, dla którego plik nie przejdzie, albo rozmiar, którego dotyczy cena. */
const dopisek = (x, m, szer) => { const p = S.pliki[N.plik], nie = czemuNie(p, x, m, { ...N, szer }), d = !nie && doOstrosci(x, m, szer); return nie ? `<span class="nd-powod">${nie}</span>` : d ? `<span class="nd-powod">cena za logo ${mmk(d / 10)} cm, większe wyjdzie nieostro</span>` : zasada(x) === 'niepewne' || (S.zrodlo === 'brak' && czekaTechnika(S, p, x, m, N)) ? '<span class="nd-powod">jeszcze nie do zamówienia</span>' : ''; };
const przyjmie = (x) => ({ bez: 'ślad w materiale, bez koloru', pelny: 'pełny kolor', folia: 'jeden kolor: srebrna folia', niepewne: 'cena do porównania' })[zasada(x)] ?? (x.maxKolory === 1 ? 'jedna farba' : `do ${x.maxKolory} farb`);
function panel() {
  const { m, p, t } = wynik(S, NR), jedno = poz.sloty.length === 1;
  const miejsca = jedno ? poz.miejsca : poz.sloty.map((_, k) => poz.miejsca[S.nadruki[`${I}-${k}`].m]);
  const inne = jedno ? innePola(m) : [];
  const probki = probkiKolorow(I, 'Kolor produktu');
  $('#panel').innerHTML = `${najpierwFarby ? '<section id="farby-panel"></section>' : ''}
  ${probki ? `<section><h2 class="h3">Kolor produktu</h2>${probki}</section>` : ''}
  <section><h2 class="h3">${jedno ? 'Miejsce' : 'Nadruki na tym produkcie'}</h2><div class="nd-miejsca">${miejsca.map((x, k) => {
    const tu = x === m, w = jedno ? null : wynik(S, `${I}-${k}`), ust = tu ? N : jedno ? null : S.nadruki[`${I}-${k}`];
    return `<${jedno ? `button type="button" data-miejsce="${k}" aria-pressed="${tu}"` : `a href="edytor.html?n=${I}-${k}"${tu ? ' aria-current="true"' : ''}`} class="nd-miejsce">${kadr(poz, x, { ramka: true, aspekt: 1.25, n: !jedno && ust?.plik ? ust : null, p: !jedno && ust ? S.pliki[ust.plik] : null, t: w?.t })}<strong>${esc(x.nazwaWaska)}</strong><span class="liczba">${mmk(x.W)} × ${mmk(x.H)} mm</span></${jedno ? 'button' : 'a'}>`; }).join('')}</div></section>
  <section><h2 class="h3">Technika <span class="meta">Cena produktu z nadrukiem</span></h2><div class="nd-techniki" role="radiogroup" aria-label="Technika nadruku">${m.techniki.map((x) => {
    return `<label class="nd-technika"><input type="radio" name="technika" value="${esc(x.id)}" data-nazwa="${esc(x.nazwa)}"${x === t ? ' checked' : ''}><span><strong>${esc(x.nazwa)}</strong><small>${przyjmie(x)}${dopisek(x, m, N.szer)}</small></span><b class="liczba"><span data-cena="${esc(x.id)}">${gr(cenaTu(x, m))}</span><small>za szt.</small></b></label>`; }).join('')}
    ${inne.length ? `<p class="nd-inne">W innym miejscu tego produktu</p>${inne.map(({ k, x, mm_ }) => { const pelny = p ? wstaw(p, mm_) : null; return `<label class="nd-technika"><input type="radio" name="technika" value="${esc(x.id)}" data-nazwa="${esc(x.nazwa)}" data-pole="${k}"><span><strong>${esc(x.nazwa)}</strong><small>${esc(malaLitera(mm_.nazwa))}${dopisek(x, mm_, pelny?.szer ?? 20)}</small></span><b class="liczba">${gr(cenaPo({ m: k, t: x.id, ...(p ? wstaw(p, mm_, 0, x) : {}) }))}<small>za szt.</small></b></label>`; }).join('')}` : ''}</div>
    ${opisTechnik(m)}</section>
  <section id="logo-panel"><h2 class="h3">Logo</h2><div class="nd-pliki">${S.kolejnosc.map((id) => `<button type="button" class="nd-plik" data-plik="${id}" aria-pressed="${id === N.plik}">${miniatura(S.pliki[id])}<span>${nazwaPliku(S.pliki[id].nazwa)}</span><small>${opisPliku(S.pliki[id])}</small></button>`).join('')}
    <label class="nd-plik nd-dodaj">${ZNAK.plus}<span>${S.kolejnosc.length ? 'Dodaj inne' : 'Dodaj logo'}</span><small>SVG, PNG, JPG</small><input type="file" accept=".svg,.png,.jpg,.jpeg" class="ukryte" id="nowy"></label></div></section>
  ${najpierwFarby ? '' : '<section id="farby-panel"></section>'}`;
  farby();
  $('#opisy').addEventListener('toggle', (e) => { opisyTechnik = e.target.open; });
  $('#panel').querySelectorAll('[data-miejsce]').forEach((b) => b.addEventListener('click', () => {
    const nowe = poz.miejsca[b.dataset.miejsce];
    if (nowe === miejsceNr(S, NR)) return;
    N.m = Number(b.dataset.miejsce);
    const plik = S.pliki[N.plik];
    if (!nowe.techniki.some((x) => x.id === N.t)) N.t = (nowe.techniki.find((x) => plik && pasuje(plik, x, nowe, { ...N, szer: 20 })) ?? nowe.techniki.find((x) => x.klasa === t.klasa) ?? nowe.techniki[0]).id;
    if (plik) Object.assign(N, wstaw(plik, nowe, 0, technikaNr(S, NR)), { stan: 'auto' });
    zapisz(S); powiedz(); wszystko(`[data-miejsce="${b.dataset.miejsce}"]`);
  }));
  $('#panel').querySelectorAll('[name="technika"]').forEach((r) => r.addEventListener('change', () => { if (r.dataset.pole) { zmienPole(Number(r.dataset.pole), r.value); return; } const tu = miejsceNr(S, NR), d = doOstrosci(tu.techniki.find((x) => x.id === r.value), tu, N.szer); N.t = r.value; if (d) Object.assign(N, domiesc({ ...N, szer: d }, S.pliki[N.plik], tu)); if (N.plik) N.stan = 'auto'; zapisz(S); powiedz(d ? `Logo ma teraz ${mmk(d / 10)} cm szerokości, żeby wyszło ostro.` : ''); wszystko(`[name="technika"][value="${CSS.escape(r.value)}"]`); }));
  // strzałki idą po stałej liście: sama lista układa się od nowa po każdej zmianie i trzecia technika byłaby poza zasięgiem
  $('.nd-techniki').addEventListener('keydown', (e) => {
    const krok = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key], nazwy = [...new Set(poz.miejsca.flatMap((x) => x.techniki.map((y) => y.nazwa)))].filter((x) => radio(x)); if (!krok || nazwy.length < 2 || e.target.name !== 'technika') return;
    e.preventDefault(); radio(nazwy[(nazwy.indexOf(e.target.dataset.nazwa) + krok + nazwy.length) % nazwy.length]).click();
  });
  $('#panel').querySelectorAll('[data-plik]').forEach((b) => b.addEventListener('click', () => { if (b.dataset.plik !== N.plik) zmienPlik(b.dataset.plik); wszystko(`[data-plik="${b.dataset.plik}"]`); }));
  $('#nowy').addEventListener('change', async (e) => {
    if (!e.target.files[0]) return; // okno wyboru zamknięte bez pliku
    try {
      const f = await wczytajPlik(e.target.files[0]), id = `moj${Date.now()}`, kopia = { ...N };
      dodajPlik(S, id, f); zmienPlik(id);
      if (!zapisz(S)) { delete S.pliki[id]; S.kolejnosc.pop(); Object.assign(N, kopia); wszystko('#nowy'); throw new Error('Makieta nie ma już miejsca na kolejne pliki. Usuń któryś w koszyku.'); }
      wszystko(`[data-plik="${id}"]`);
    } catch (b) { notkaMakiety(b.message); }
  });
}
const radio = (nazwa) => $(`.nd-techniki [data-nazwa="${CSS.escape(nazwa)}"]`);
/** Przewija do miejsca w panelu; na telefonie zostawia je pod przyklejonym podglądem. */
function pokaz(el, odGory = false) { const podglad = $('.nd-ekrany'), przyklejony = getComputedStyle(podglad).position === 'sticky'; el.style.scrollMarginTop = przyklejony ? `${podglad.offsetHeight + 12}px` : ''; el.scrollIntoView({ block: odGory || przyklejony || el.offsetHeight > innerHeight * 0.6 ? 'start' : 'center' }); }
/** Farby, biel i wersje w jednej farbie; suwak rozmiaru ich nie rusza. */
function farby() { $('#farby-panel').innerHTML = FK.sekcja(NR); }
/** Techniki, których nie ma w tym polu, a są w innym polu tego samego produktu (najchętniej po tej samej stronie). */
function innePola(m) {
  const mam = new Set(m.techniki.map((x) => x.nazwa)), w = new Map(), strona = m.nazwa.split(/[ ,]/)[0];
  poz.miejsca.forEach((mm_, k) => { if (mm_ !== m) for (const x of mm_.techniki) if (!mam.has(x.nazwa)) { const tu = mm_.nazwa.startsWith(strona), byl = w.get(x.nazwa); if (!byl || (tu && !byl.tu)) w.set(x.nazwa, { k, x, mm_, tu }); } });
  return [...w.values()];
}
function zmienPole(k, t) {
  const m = poz.miejsca[k], plik = S.pliki[N.plik];
  const u = plik && wstaw(plik, m, 0, m.techniki.find((x) => x.id === t)), mniejsze = u && u.szer < wstaw(plik, m).szer;
  Object.assign(N, { m: k, t }, plik ? { ...u, stan: 'auto' } : {}); zapisz(S);
  powiedz(`Nowe miejsce: ${malaLitera(m.nazwa)}. ${mniejsze ? `Logo ma tu ${mmk(u.szer / 10)} cm szerokości, bo większe wyszłoby nieostro.` : 'Logo stoi na środku pola.'}`); wszystko(`[name="technika"][value="${CSS.escape(t)}"]`);
}
/** Inny plik w tym nadruku. Gdy zmienia się przez to cena, mówimy o ile i dlaczego. */
function zmienPlik(id) {
  const stary = S.pliki[N.plik], nowy = S.pliki[id], m = miejsceNr(S, NR), przed = ceny(S).szt[I], kol = wynik(S, NR).o.kolory;
  // to samo logo w innej wersji zostaje na swoim miejscu; inne proporcje – wstawiamy od nowa
  if (stary && Math.abs(prop(stary) - prop(nowy)) < 0.01) N.plik = id; else Object.assign(N, { plik: id, ...wstaw(nowy, m, N.kat ?? 0) });
  delete N.wyjatek; delete N.ksztalt; delete N.biel; N.stan = 'auto'; zapisz(S);
  const w = wynik(S, NR), r = ceny(S).szt[I] - przed;
  powiedz(r && w.o.kolory !== kol && !w.o.zle.length ? zdanieCeny(r, `, bo to logo potrzebuje ${w.o.kolory} ${odmiana(w.o.kolory, 'farby', 'farb', 'farb')}`).trim() : '');
}
const malaLitera = (x) => x[0].toLowerCase() + x.slice(1);
const OPISY = { 'Sitodruk na okrągło': 'sitodruk', 'Kalka ceramiczna': 'kalka', 'Nadruk cyfrowy dookoła': 'dookola', 'Grawer laserowy': 'grawer', Sitotransfer: 'transfer', 'Transfer cyfrowy': 'transfer', 'Transfer odblaskowy': 'transfer', Haft: 'haft', Tampodruk: 'tampodruk', Sitodruk: 'sitodruk' };
/** Krótko o technikach z tej listy, bez wychodzenia z edytora. */
function opisTechnik(m) {
  const grupy = Map.groupBy(m.techniki, (x) => OPISY[x.nazwa]);
  return `<details class="nd-opisy" id="opisy"${opisyTechnik ? ' open' : ''}><summary>${m.techniki.length > 1 ? 'Czym się różnią te techniki?' : 'Na czym polega ta technika?'}</summary>
    <dl>${[...grupy].map(([id, x]) => { const o = TECHNIKI.find((k) => k.id === id); return o ? `<dt>${esc(x.map((k) => k.nazwa).join(', '))}</dt><dd>${esc(o.krotko)}</dd>` : ''; }).join('')}</dl>
    <a href="wiedza-znakowanie.html" target="_blank" rel="noopener">Więcej w dziale Wiedza (nowa karta)</a></details>`;
}
/** Co zrobić z plikiem, którego ta technika nie przyjmie: inna technika tutaj, a jeśli żadna – inne miejsce. */
function rady(p, m, t) {
  const jedno = poz.sloty.length === 1, teraz = ceny(S).szt[I];
  const szukaj = (k) => { const mm_ = poz.miejsca[k]; return mm_.techniki.filter((x) => x.id !== t.id && zasada(x) !== 'niepewne' && !(S.zrodlo === 'brak' && czekaTechnika(S, p, x, mm_))).map((x) => { // ta sama technika po drugiej stronie niczego nie naprawi
    const w = mm_ === m ? { cx: N.cx, cy: N.cy, szer: N.szer, kat: N.kat } : wstaw(p, mm_), dpi = sprawdz(p, x, mm_, { ...N, ...w }).dpiMaks;
    if (dpi && x.klasa === 'pelnyKolor' && w.szer > dpi) w.szer = dpi;
    let o = sprawdz(p, x, mm_, { ...N, ...w }), jedna = null;
    if (o.zle.some((y) => ['kolory', 'bialy'].includes(y.kod)) && (jedna = jednaFarba(p, x, mm_, { ...N, ...w }, true))) { w.wyjatek = jedna.wyjatek; o = sprawdz(p, x, mm_, { ...N, ...w }); }
    if (o.zle.length || o.ryzyko.length || w.szer < 10) return null;
    const zmiana = { m: k, t: x.id, ...w };
    return { zmiana, jedna: jedna?.farba.nazwa, technika: x.nazwa, miejsce: mm_ === m ? '' : malaLitera(mm_.nazwa), szer: Math.abs(w.szer - N.szer) > 1 ? w.szer : null, r: cenaPo(zmiana) - teraz, mniejsze: w.szer < (mm_ === m ? N.szer : wstaw(p, mm_).szer) - 0.05 ? w.szer : null }; }).filter(Boolean); };
  const tu = szukaj(poz.miejsca.indexOf(m));
  const gdzie = tu.length || !jedno ? tu : poz.miejsca.flatMap((x, k) => (x === m ? [] : szukaj(k)));
  return gdzie.filter((x) => x.r <= teraz * 1.5).sort((a, b) => a.r - b.r).slice(0, 1); // technika kilka razy droższa to żadna rada
}
const NAGLOWKI = { kolory: 'Za dużo farb na tę technikę', bialy: 'Biały nadruk na białym produkcie', nic: 'W tej wersji nic się nie wydrukuje', drobne: 'Logo jest bardzo małe', prostokat: 'Logo wyjdzie w prostokącie', plik: 'Ten plik wymaga poprawki', technika: 'Ten plik nie pasuje do tej techniki', rozmiar: 'W tym rozmiarze wyjdzie nieostro', plama: 'Logo może zlać się w plamę', kontrast: 'Logo będzie słabo widać', linia: 'Najcieńsze linie mogą zniknąć', male: 'Logo jest bardzo małe' };
/** Ramka przy podglądzie: co jest nie tak i jednym kliknięciem wyjście z sytuacji. */
function alarm() {
  const { o, p, t, m } = wynik(S, NR), el = $('#alarm'), co = o.zle.length ? o.zle : o.ryzyko;
  const pytaOZnak = najpierw(p) === 'znak'; // dopóki nie wiadomo, które logo drukujemy, ramka tylko o to pyta; przy otwartej karcie znika
  const klasa = !p || pytaOZnak || !co.length ? '' : o.zle.length ? 'blad' : 'ryzyko';
  const czyste = (id) => { const w = sprawdz(S.pliki[id], t, m, { ...N, wyjatek: null, ksztalt: null, biel: null }); return !w.zle.length && !w.ryzyko.some((x) => ['kontrast', 'prostokat', 'plama'].includes(x.kod)) && !(S.pliki[id].rodzaj === 'raster' && co[0].kod === 'drobne'); };
  const jeden = Boolean(klasa) && klopotWersji(o, p, t) && !najpierw(p), folia = zasada(t) === 'folia';
  const pliki = klasa && ['plik', 'technika', 'kolory', 'rozmiar', 'kontrast', 'drobne', 'prostokat', 'bialy', 'plama'].includes(co[0].kod) ? S.kolejnosc.filter((id) => id !== N.plik && czyste(id)).slice(0, 1) : [];
  const R = klasa === 'blad' && co[0].kod !== 'plik' ? rady(p, m, t) : [], mx = p ? najwieksza(p, m, N.kat) : 0, glowny = jeden ? 'jeden' : pliki.length ? 'plik' : 'zmniejsz';
  const html = pytaOZnak ? (FK.U.plik === N.plik ? '' : `<h2 class="h3">${ZNAK.ryzyko}<span>W tym pliku są ${ileLogo(p)}</span></h2><p>Wybierz, które drukujemy. Od tego zależą farby, rozmiar i cena.</p><div class="nd-wyjscia"><button type="button" class="nd-maly mocny" data-fk="otworz" data-id="${N.plik}" data-hex="">Wybierz logo</button></div>`) : !klasa ? '' : `<h2 class="h3">${ZNAK[klasa === 'blad' ? 'zle' : 'ryzyko']}<span>${co[0].kod === 'kolory' && folia ? 'Folia ma jeden kolor' : co[0].kod === 'kolory' && p.farbaNie ? (m.maPelny ? 'To logo wejdzie tylko w pełnym kolorze' : { przejscie: 'Logo ma przejście kolorów', przezrocze: 'Logo ma półprzezroczyste części' }[p.farbaNie] ?? 'Logo ma za dużo kolorów') : NAGLOWKI[co[0].kod]}</span></h2>${co.map((x) => `<p>${esc(x.tekst)}</p>`).join('')}<div class="nd-wyjscia">${[
    ...(jeden ? [`${FK.odRazu(NR)}<button type="button" class="nd-maly${FK.odRazu(NR) ? '' : ' mocny'} fk-do-wersji" data-do-farb>${folia || zasada(t) === 'bez' ? 'Wybierz wersję logo' : N.wyjatek || p.kolory.length < 2 ? 'Wybierz inną farbę' : 'Wydrukuj jedną farbą'}</button>`] : []),
    ...(co[0]?.kod === 'bialy' && poz.kolor && probkiKolorow(I, '', true) ? [`<div class="nd-jeden"><strong>Inny kolor produktu</strong>${probkiKolorow(I, 'Inny kolor produktu', true)}</div>`] : []),
    ...(co[0]?.kod === 'prostokat' && p.oTlo ? [`<button type="button" class="nd-maly mocny" data-fk="${p.oTlo === 'pytanie' ? 'otworz' : 'tlo-zmien'}" data-id="${N.plik}">Usuń białe tło</button>`] : []),
    ...(glowny === 'plik' ? pliki : []).map((id) => `<button type="button" class="nd-maly mocny" data-uzyj="${id}">Użyj pliku ${esc(S.pliki[id].nazwa)}</button>`),
    ...(o.dpiMaks >= 10 && t.klasa === 'pelnyKolor' && N.szer > o.dpiMaks + 0.05 ? [`<button type="button" class="nd-maly${glowny === 'zmniejsz' ? ' mocny' : ''}" data-zmniejsz="${o.dpiMaks}">Zmniejsz do ${mmk(o.dpiMaks)} × ${mmk(o.dpiMaks / prop(p))} mm</button>`] : []),
    ...(glowny === 'plik' ? [] : pliki).map((id) => `<button type="button" class="nd-maly" data-uzyj="${id}">Użyj pliku ${esc(S.pliki[id].nazwa)}</button>`),
    ...(klasa === 'ryzyko' && p.rodzaj === 'wektor' && co.some((x) => ['linia', 'male', 'drobne'].includes(x.kod)) && mx > N.szer + 0.5 ? ['<button type="button" class="nd-maly" data-powieksz>Powiększ do maksimum</button>'] : []),
    ...(klasa === 'blad' && p.rodzaj === 'raster' ? ['<button type="button" class="nd-maly" data-makieta="W sklepie przerysujemy logo automatycznie i pokażemy Ci wynik do akceptacji. Gdyby się nie udało, zajmie się nim grafik.">Nie mam lepszego pliku, przerysujcie logo</button>'] : []),
    ...R.map((r, k) => { const co = [r.miejsce && `przy tej technice logo trafi w inne miejsce: ${r.miejsce}`, r.miejsce && r.szer && `będzie miało ${mmk(r.szer)} mm szerokości zamiast ${mmk(N.szer)}`, r.jedna && `wydrukujemy je jedną farbą: ${r.jedna}`, !(r.miejsce && r.szer) && r.mniejsze && `będzie miało najwyżej ${mmk(r.mniejsze / 10)} cm szerokości`].filter(Boolean).join(', '); return `<div class="nd-rada"><button type="button" class="nd-maly" data-rada="${k}">Zmień technikę: ${esc(malaLitera(r.technika))}, ${zmianaCeny(r.r)}</button>${co ? `<span>${esc(co[0].toUpperCase() + co.slice(1))}.</span>` : ''}</div>`; }),
  ].join('')}</div>`;
  if (el._html === html) return; // czytnik ekranu nie powtarza tego samego przy każdym ruchu suwaka
  el._html = html; el.className = html ? `nd-alarm s-${klasa || 'ryzyko'}` : ''; el.innerHTML = html;
  el.querySelector('[data-do-farb]')?.addEventListener('click', () => { pokaz($('#farby-panel'), true); skupPoZmianie(); });
  el.querySelector('[data-uzyj]')?.addEventListener('click', (e) => { zmienPlik(e.target.dataset.uzyj); wszystko(`[data-plik="${e.target.dataset.uzyj}"]`); });
  el.querySelector('[data-zmniejsz]')?.addEventListener('click', (e) => rozmiar(Number(e.target.dataset.zmniejsz)));
  el.querySelector('[data-powieksz]')?.addEventListener('click', maksimum);
  el.querySelector('[data-rada]')?.addEventListener('click', () => { const r = R[0]; Object.assign(N, r.zmiana, { stan: 'auto' }); zapisz(S); powiedz(r.mniejsze ? `Logo ma teraz ${mmk(r.mniejsze / 10)} cm szerokości, żeby wyszło ostro.` : ''); wszystko(`[name="technika"][value="${CSS.escape(N.t)}"]`); });
}
function kontrola() {
  const { o, p, t, m } = wynik(S, NR), z = zmywarka(S, NR), w = z?.inny, bok = zJednejStrony(N, p, m);
  const rada = (id, napis, opis) => `<span class="nd-rada"><button type="button" class="nd-maly" id="${id}">${napis}</button>${opis ? `<span>${opis}</span>` : ''}</span>`;
  const uwagi = [
    ...(bok ? [['uwaga', `Z jednej strony widać naraz ok. ${bok} mm nadruku, a logo jest szersze. Nikt nie zobaczy go w całości bez obracania.`, rada('zmiesc', 'Zmieść na jednej stronie')]] : []),
    ...(z ? [z.recznie ? ['ok', 'Wybrane: mycie ręczne.', rada('mycie-zmien', 'Zmień decyzję')] : ['uwaga', z.tekst, `${w ? rada('wypalany', 'Zmień na nadruk do zmywarki', `<strong>${esc(w.technika)}</strong>, ${esc(malaLitera(w.miejsce))}, ${zmianaCeny(w.roznica)}`) : ''}${rada('mycie', 'Zostawiam, będzie mycie ręczne')}`]] : []),
    ...(t.ostrz ?? []).filter((x) => x.poziom !== 'uwaga').map((x) => ['ok', x.tekst]), ...o.uwagi.map((x) => ['uwaga', x]), ...(o.zle.length ? [] : o.dobrze.map((x) => ['ok', x]))];
  $('#kontrola').innerHTML = !p || !uwagi.length ? '' : `<h2 class="h3">Sprawdzenie nadruku</h2><ul class="nd-spr">${uwagi.map(([k, x, w]) => `<li>${ZNAK[k]}<span>${esc(x)}${w ?? ''}</span></li>`).join('')}</ul>`;
  $('#zmiesc')?.addEventListener('click', () => { Object.assign(N, domiesc({ ...N, szer: naJednaStrone(p, m, N.kat), cx: m.W / 2 }, p, m)); zmieniono(); });
  for (const [id, v] of [['mycie', t.id], ['mycie-zmien', undefined]]) $(`#${id}`)?.addEventListener('click', () => { N.recznie = v; zapisz(S); powiedz(); odswiez(); $(v ? '#mycie-zmien' : '#mycie').focus({ preventScroll: true }); });
  $('#wypalany')?.addEventListener('click', () => { Object.assign(N, w.zmiana, { stan: 'auto' }); zapisz(S); powiedz('Zmienione na nadruk wypalany. Logo stoi teraz w nowym miejscu, więc sprawdź jego położenie.'); wszystko(`[name="technika"][value="${CSS.escape(N.t)}"]`); });
}

// ── Cena i zapis ────────────────────────────────────────
function dol() {
  const c = ceny(S).szt[I], r = c - bylo, w = wynik(S, NR), zle = w.o.zle.length > 0 || !N.plik, z = zmywarka(S, NR), q = pytanieNadruku(S, NR);
  const wazne = !N.plik ? ['Dodaj logo, żeby zapisać', '#logo-panel'] : q?.typ === 'znak' ? null : zle ? ['Zobacz, co poprawić, żeby zapisać', '#alarm'] : w.r.z === 'niepewne' || (S.zrodlo === 'brak' && czekaNaNumer(S, NR)) ? ['Uwaga: tego nadruku jeszcze nie zamówisz', '#farby-panel'] : q ? [`Potrzebna Twoja decyzja: ${FK.temat(q)}`, '#farby-panel'] : w.o.ryzyko.length ? [`Uwaga: ${w.o.ryzyko.slice(0, 2).map((x, k) => (k ? x.krotko.replace(/^logo /, '') : x.krotko)).join(' i ')}`, '#alarm'] : zJednejStrony(N, w.p, w.m) ? ['Uwaga: logo nie zmieści się na jednej stronie', '#kontrola'] : z && !z.recznie ? ['Uwaga: nadruk nie do zmywarki', '#kontrola'] : null;
  const doZrobienia = NUMERY.filter((x) => x !== NR && !['gotowy', 'ryzyko'].includes(wynik(S, x).stan)), k = NUMERY.indexOf(NR);
  const dalej = doZrobienia.find((x) => NUMERY.indexOf(x) > k) ?? doZrobienia[0] ?? null;
  $('#dol').innerHTML = `<div class="kontener"><div class="nd-cena"><strong class="cena liczba">${zle ? '<span class="nd-od">od</span> ' : ''}${gr(c)}</strong><span class="meta">za szt., razem <span class="liczba">${gr(c * NAKLAD)}</span> netto</span>${r ? `<span class="nd-roznica liczba">${plusMinus(r)} na sztuce</span>` : ''}${wazne ? `<button type="button" class="nd-czemu${zle ? ' s-zle' : ''}" data-cel="${wazne[1]}">${wazne[0]}</button>` : ''}</div>
    <div class="nd-akcje">
      ${q?.typ === 'znak' ? (FK.U.plik === N.plik ? '<p class="meta">Kliknij logo, które drukujemy.</p>' : `<button type="button" class="przycisk" data-fk="otworz" data-id="${N.plik}" data-hex="">Wybierz, które logo drukujemy</button>`) : dalej ? `<button type="button" class="przycisk drugi" data-zapis="koszyk"${zle ? ' disabled' : ''}>Zapisz i wróć</button><button type="button" class="przycisk" data-zapis="${dalej}"${zle ? ' disabled' : ''}>Zapisz i ustaw następny</button>` : `<button type="button" class="przycisk" data-zapis="koszyk"${zle ? ' disabled' : ''}>Zapisz i wróć do koszyka</button>`}</div></div>`;
  $('#dol')._zostalo = doZrobienia.length;
  document.body.style.setProperty('--wys-dol', `${$('#pasek-dol').offsetHeight}px`); // notka staje nad paskiem z ceną
}
$('#dol').addEventListener('click', (e) => {
  if (e.target.closest('.nd-czemu')) { const el = $(e.target.closest('.nd-czemu').dataset.cel); pokaz(el); if (N.plik) el.focus({ preventScroll: true }); else $('#nowy').focus({ preventScroll: true }); return; }
  const z = e.target.closest('[data-zapis]')?.dataset.zapis;
  if (!z) return;
  N.stan = 'gotowy'; zapisz(S); zapisane = true;
  const ile = $('#dol')._zostalo, y = coZostalo(S), pyt = y.pytania.length;
  zostawNotke(`Nadruk zapisany. ${ile ? `${odmiana(ile, 'Został', 'Zostały', 'Zostało')} jeszcze ${ile} do ustawienia.` : pyt ? `${odmiana(pyt, 'Zostało', 'Zostały', 'Zostało')} jeszcze ${pyt} ${odmiana(pyt, 'pytanie', 'pytania', 'pytań')} o logo.` : y.czeka.length ? (S.zrodlo === 'brak' ? 'Logo jest już ustawione wszędzie, brakuje tylko wzornika farb.' : 'Logo jest już ustawione wszędzie, dobieramy jeszcze farby.') : y.niepewne.length ? `Logo jest już ustawione wszędzie, ale ${y.niepewne.length} ${odmiana(y.niepewne.length, 'nadruku', 'nadruków', 'nadruków')} na razie nie zamówisz.` : 'To był ostatni, wszystkie są ustawione.'}`);
  location.href = z === 'koszyk' ? `koszyk.html#n-${NR}` : `edytor.html?n=${z}`;
});

// ── Odświeżanie ─────────────────────────────────────────
function odswiez() {
  const { p, t, m } = wynik(S, NR);
  if (p) {
    logo(p, t);
    const o = obrys(N, p), mx = najwieksza(p, m, N.kat), v = { szer: mm(N.szer), wys: mm(o.wys), x: mm(o.x), y: mm(o.y), kat: String(N.kat) };
    for (const x of document.querySelectorAll('#dokladnie [data-l]')) x.value = v[x.dataset.l];
    const s = $('#suwak'); if (s) { if (document.activeElement !== s || ciagnie) s.value = Math.round((N.szer - 3) / Math.max(0.1, mx - 3) * 1000); s.setAttribute('aria-valuetext', `${mm(N.szer)} na ${mm(o.wys)} mm`); s.style.setProperty('--ile', `${(N.szer - 3) / Math.max(0.1, mx - 3) * 100}%`); }
  }
  const naturalny = m.W / m.H > 1.8 && m.wym ? Math.min(6, Math.max(1, m.wym[0] / m.wym[1])) : 1, dlugi = naturalny > 3 && telefon.matches, aspekt = dlugi ? 2.6 : telefon.matches ? Math.max(1.8, naturalny) : waski.matches ? Math.max(2.6, naturalny) : naturalny, wym = p ? `${mmk(N.szer)} × ${mmk(obrys(N, p).wys)} mm. ` : '';
  // na telefonie podpis przewija się z treścią, przykleja się samo zdjęcie
  const podpis_ = `${m.sylw ? `Ten sam kubek z trzech stron${zJednejStrony(N, p, m) ? '. Między widokami nadruk biegnie dalej' : ''}. ` : ''}${waski.matches ? `${wym}${p ? `Logo przesuniesz ${telefon.matches ? 'palcem' : 'na zdjęciu'}. ` : ''}Kolor na żywo może się trochę różnić.` : `${p ? 'Logo ma ' : ''}${wym}Kolor na żywo może wyjść trochę inaczej.`}`;
  $('#produkt').classList.toggle('pas', aspekt > 3);
  $('#produkt').innerHTML = `${kadr(poz, m, { n: p ? N : null, p, t, ramka: true, aspekt, trzyStrony: true, zblizenie: dlugi ? 1.3 : 3.2, alt: `${poz.nazwa}, ${m.nazwa}, podgląd nadruku` })}${waski.matches ? '' : `<figcaption class="meta">${podpis_}</figcaption>`}`;
  $('#podpis').textContent = waski.matches ? podpis_ : '';
  // przy cenie liczonej od powierzchni każda zmiana rozmiaru zmienia też ceny pozostałych technik
  document.querySelectorAll('#panel [data-cena]').forEach((b) => { b.textContent = gr(cenaTu(m.techniki.find((x) => x.id === b.dataset.cena), m)); });
  alarm(); if (!ciagnie) kontrola(); dol();
}
function wszystko(skup = null, zFarb = false) {
  const m = miejsceNr(S, NR), { o, p, t } = wynik(S, NR);
  if (!zFarb) najpierwFarby = klopotWersji(o, p, t) || najpierw(p) === 'znak'; // wybór farby stoi pod ramką, dopóki klient nie zmieni techniki, miejsca albo pliku; sam wybór go nie przestawia
  $('.nd-ekrany').classList.toggle('szerokie', m.W / m.H > 1.8); panel(); ster(); plotno(); odswiez(); POMYSLY.odswiez(); if (skup) $(skup)?.focus({ preventScroll: true }); }
document.querySelectorAll('[data-widok]').forEach((b) => b.addEventListener('click', () => {
  widok = b.dataset.widok;
  document.querySelectorAll('[data-widok]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  $('.nd-ekrany').dataset.widok = widok; if (widok === 'pole') plotno();
}));
$('.nd-ekrany').dataset.widok = widok;
const odRazuWersje = new URLSearchParams(location.search).has('wersje'); // link z koszyka „Nie chcesz czekać?”
if (odRazuWersje) FK.U.wersje = true;
wszystko();
if (odRazuWersje) { pokaz($('#farby-panel'), true); skupPoZmianie(); }
pokazNotke(NR, powiedz, (tekst, napis, fn) => { powiedz(tekst); cofnij(fn, napis); });
let szerokosc = innerWidth;
addEventListener('resize', () => { if (innerWidth !== szerokosc) { szerokosc = innerWidth; plotno(); } });
document.fonts?.ready.then(() => { plotno(); });

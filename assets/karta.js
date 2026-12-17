import { osadz, dane, zl, szt, esc, kolor, ikona } from './sklep.js';
import { poleNadruku, farbaDla, odswiezNadruki } from './scena.js';

osadz('gadzety');
const k = await dane('karta-gadzet');
const stan = { w: k.warianty.findIndex((w) => w.kod === k.wariantCen), m: 0, t: null, kol: 1, n: 250 };

// domyślnie: miejsce i technika z najniższą ceną przy 250 szt., 1 kolor (ta sama co „od” na liście)
let best = Infinity;
k.miejsca.forEach((m, i) => m.techniki.forEach((t) => {
  const c = k.ceny[m.nazwa]?.[t.id]?.['1|250']?.cenaSzt;
  if (c != null && Number(c) < best) { best = Number(c); stan.m = i; stan.t = t.id; }
}));

const miejsce = () => k.miejsca[stan.m];
const technika = () => miejsce().techniki.find((t) => t.id === stan.t) ?? miejsce().techniki[0];
const cena = (n = stan.n, kol = stan.kol) => k.ceny[miejsce().nazwa]?.[technika().id]?.[`${kol}|${n}`];
const maxKol = () => (technika().pelnyKolor ? 1 : Math.min(technika().maxKolory, 4));

document.getElementById('tresc').innerHTML = `
<div class="kontener"><nav class="okruchy" aria-label="Ścieżka"><a href="index.html">Gadżety</a> / ${esc(k.kategoria)} / <span>${esc(k.nazwa)}</span></nav>
<div class="karta">
  <div>
    <div class="galeria-glowna"><img id="foto" alt="" width="700" height="700"><div class="pole-nadruku" id="pole" aria-hidden="true"><i></i><i></i><i></i><i></i><b id="wymiar"></b><span id="nadruk-karta" class="nadruk-karta"></span></div></div>
    <div class="wachlarz" role="group" aria-label="Kolor produktu">${k.warianty.map((w, i) => `
      <button type="button" data-w="${i}" aria-pressed="false"><div class="w-pole"><img src="${esc(w.zdjecia[0])}" alt="" loading="lazy" width="96" height="96"></div>
      <div class="w-etykieta"><span class="kod">${esc(w.kod.slice(-2))}</span> ${esc(kolor(w.kolor))}<br><span class="liczba">${w.stan == null ? 'stan do potwierdzenia' : szt(w.stan)}</span></div></button>`).join('')}
    </div>
  </div>
  <div class="panel">
    <span class="kod" id="kod"></span>
    <h1>${esc(k.nazwa)}</h1>
    <div class="meta">${esc(k.wymiary)}, ${esc(k.material)}</div>
    <div class="wybor"><span>Miejsce znakowania</span><div class="opcje" id="miejsca"></div></div>
    <div class="wybor"><span>Technika</span><div class="opcje" id="techniki"></div></div>
    <div class="wybor"><span>Liczba kolorów nadruku</span><div class="opcje" id="kolory"></div></div>
    <div class="wybor"><span>Nakład</span><div class="opcje" id="naklady"></div></div>
    <div class="kalkulacja" aria-live="polite">
      <div class="duza-cena liczba" id="cena"></div>
      <div class="meta">za sztukę netto, z nadrukiem i przygotowaniem</div>
      <div class="rozbicie liczba" id="rozbicie"></div>
      <div class="wartosc" id="wartosc"></div>
      <div id="uwagi"></div>
      <button class="przycisk glowny" type="button" data-makieta="W sklepie produkt trafi do koszyka ofertowego razem z wybranym znakowaniem i nakładem. W makiecie koszyk ma przykładową zawartość." data-link="koszyk.html|Zobacz koszyk">Dodaj do koszyka ofertowego</button>
    </div>
  </div>
</div>
<section class="opis">
  <div><h2 class="h2">Cena przy różnych nakładach</h2><p class="meta">Dla wybranej techniki i liczby kolorów. Przygotowanie (matryca, ustawienie maszyny) rozkłada się na więcej sztuk.</p>
    <table class="rozmiary" style="text-align:left"><thead><tr><th style="text-align:left">Nakład</th><th style="text-align:right">Cena za szt.</th><th style="text-align:right">Razem netto</th></tr></thead><tbody id="progi"></tbody></table></div>
  <div><h2 class="h2">O produkcie</h2><p>${esc(k.opis)}</p>
    <dl><dt>Wymiary</dt><dd>${esc(k.wymiary)}</dd><dt>Materiał</dt><dd>${esc(k.material)}</dd><dt>Kolory</dt><dd>${k.warianty.length}</dd><dt>Kod</dt><dd class="kod">${esc(k.kod)}</dd></dl></div>
</section></div>
<div class="dolny-pasek"><span class="cena liczba" id="cena-dol"></span><button class="przycisk" type="button" data-makieta="W sklepie produkt trafi do koszyka ofertowego razem z wybranym znakowaniem i nakładem. W makiecie koszyk ma przykładową zawartość." data-link="koszyk.html|Zobacz koszyk">Do koszyka</button></div>`;
document.body.classList.add('z-paskiem');

const opcja = (wart, akt, tekst, mala = '', wyl = false) => `<button type="button" class="opcja" data-v="${wart}" aria-pressed="${akt}"${wyl ? ' disabled' : ''}>${tekst}${mala ? `<small>${mala}</small>` : ''}</button>`;
const $ = (id) => document.getElementById(id);

/** „Ø8X14 CM” → najdłuższy wymiar i średnica w mm (null, gdy opisu nie da się odczytać). */
function wymiaryMm(t = '') {
  const mn = /CM/i.test(t) ? 10 : 1;
  const liczby = (t.match(/\d+(?:[.,]\d+)?/g) || []).map((x) => Number(x.replace(',', '.')) * mn);
  return { dl: liczby.length ? Math.max(...liczby) : null, srednica: /Ø/.test(t) && liczby.length ? liczby[0] : null };
}
function rysuj() {
  const w = k.warianty[stan.w];
  const foto = $('foto');
  if (foto.getAttribute('src') !== w.zdjecia[0]) { if (foto.getAttribute('src')) { foto.style.opacity = 0; foto.onload = () => (foto.style.opacity = 1); } foto.src = w.zdjecia[0]; }
  document.querySelectorAll('.wachlarz button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.w === stan.w)));
  $('kod').textContent = w.kod;
  const m = miejsce();
  $('miejsca').innerHTML = k.miejsca.map((x, i) => opcja(i, i === stan.m, esc(x.etykieta), `${x.szerMm}×${x.wysMm} mm`)).join('');
  if (!m.techniki.some((t) => t.id === stan.t)) stan.t = m.techniki[0].id;
  $('techniki').innerHTML = m.techniki.map((t) => opcja(t.id, t.id === stan.t, esc(t.nazwa), t.pelnyKolor ? 'pełny kolor' : `do ${t.maxKolory} ${t.maxKolory === 1 ? 'koloru' : 'kolorów'}`)).join('');
  stan.kol = Math.min(stan.kol, maxKol());
  $('kolory').innerHTML = technika().pelnyKolor ? opcja(1, true, 'Pełny kolor', 'cena jak za 1 kolor')
    : Array.from({ length: maxKol() }, (_, i) => opcja(i + 1, i + 1 === stan.kol, String(i + 1))).join('');
  $('naklady').innerHTML = k.naklady.map((n) => opcja(n, n === stan.n, SZT(n), '', !cena(n))).join('');
  const r = cena();
  $('wymiar').textContent = `${m.szerMm} × ${m.wysMm} mm`;
  // Pole w skali produktu: najdłuższy wymiar produktu zajmuje ok. 78% zdjęcia (zdjęcia dostawcy są kadrowane podobnie).
  const { dl, srednica } = wymiaryMm(k.wymiary);
  const pole = $('pole');
  const dookola = srednica && m.szerMm > srednica * 1.2; // nadruk dookoła: z przodu widać tylko część obwodu
  // z przodu kubka (stożek, uchwyt) płasko widać ok. 60% średnicy; reszta nadruku ucieka za krawędź
  const szer = dookola ? srednica * 0.6 : m.szerMm;
  const skala = dl ? 78 / dl : null;
  const proc = (mm, maks) => Math.max(6, Math.min(maks, mm * skala));
  if (skala) { pole.style.width = proc(szer, 72) + '%'; pole.style.height = proc(m.wysMm, 72) + '%'; }
  else { const prop = m.wysMm / m.szerMm; pole.style.width = (prop > 0.75 ? 34 : 50) + '%'; pole.style.height = Math.max(10, Math.min(56, (prop > 0.75 ? 34 : 50) * prop)) + '%'; }
  if (dookola) $('wymiar').textContent += ' dookoła';
  $('nadruk-karta').innerHTML = poleNadruku(farbaDla(w.barwa, w.kolor), 'inset:8%');
  $('nadruk-karta').classList.toggle('dookola', !!dookola);
  odswiezNadruki($('nadruk-karta'));
  $('cena').textContent = zl(r?.cenaSzt); $('cena-dol').textContent = zl(r?.cenaSzt);
  $('rozbicie').textContent = r ? `produkt ${zl(r.produktSzt)} + znakowanie ${zl(r.znakowanieSzt)}` : '';
  $('wartosc').innerHTML = r ? `${szt(stan.n)} × ${zl(r.cenaSzt)} = <strong>${zl(r.wartosc)}</strong> netto` : 'Tej kombinacji nie wyceniamy automatycznie – zapytaj asystenta.';
  const st = w.stan == null ? '<div class="uwaga">Stan tego koloru potwierdzimy w ofercie.</div>'
    : w.stan < stan.n ? `<div class="uwaga"><strong>Na stanie ${szt(w.stan)}.</strong> Resztę zamówimy u producenta – termin podamy w ofercie.</div>` : '';
  $('uwagi').innerHTML = st + (r?.uwagi ?? []).map((u) => `<div class="uwaga">${esc(u)}</div>`).join('');
  $('progi').innerHTML = k.naklady.map((n) => { const c = cena(n); return `<tr${n === stan.n ? ' style="font-weight:700"' : ''}><td style="text-align:left">${szt(n)}</td><td style="text-align:right" class="liczba">${zl(c?.cenaSzt)}</td><td style="text-align:right" class="liczba">${zl(c?.wartosc)}</td></tr>`; }).join('');
}
const SZT = (n) => new Intl.NumberFormat('pl-PL').format(n);

document.querySelector('.wachlarz').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { stan.w = +b.dataset.w; rysuj(); } });
$('miejsca').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { stan.m = +b.dataset.v; rysuj(); } });
$('techniki').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { stan.t = b.dataset.v; rysuj(); } });
$('kolory').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { stan.kol = +b.dataset.v; rysuj(); } });
$('naklady').addEventListener('click', (e) => { const b = e.target.closest('button:not(:disabled)'); if (b) { stan.n = +b.dataset.v; rysuj(); } });
rysuj();
void ikona;

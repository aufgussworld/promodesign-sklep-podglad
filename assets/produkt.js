// Karta dowolnego produktu z katalogu: dane/p/<kod>.json (eksport silnika). Jedno miejsce nadruku, technika, kolory, nakład.
// Pełny kalkulator wielu miejsc naraz mają w makiecie karty przykładowe (karta.html); sklep policzy go dla każdego produktu.
import { osadz, zl, szt, esc, kolor, odmiana } from './sklep.js';
import { modulWiedzy, blizniak, podpowiedzBlizniaka, odswiezCenyPar } from './wiedza-techniki.js';
import { etykietyPl } from './miejsca-pl.js';

osadz('gadzety');
const kod = new URLSearchParams(location.search).get('k') ?? '';
const $ = (id) => document.getElementById(id);
const odp = /^PD[A-Z0-9]+$/.test(kod) ? await fetch(`dane/p/${kod}.json`) : null;
if (!odp?.ok) {
  $('tresc').innerHTML = `<div class="kontener"><h1 class="h1">Nie ma takiego produktu</h1><p>Mógł zniknąć z katalogu producenta. <a href="index.html">Wróć do gadżetów</a>.</p></div>`;
  throw new Error('brak produktu');
}
const k = await odp.json();
document.title = `${k.nazwa} (makieta)`;
etykietyPl(k.miejsca);
// Bliźniak = ten sam kształt naczynia w wersji do innej techniki (kubek do sublimacji ↔ kubek z nadrukiem wypalanym).
const drugi = blizniak(k.kod);
const inny = drugi ? await fetch(`dane/p/${drugi.kod}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null) : null;

const zlGr = (g) => zl(g ? g / 100 : null);
const wymiary = String(k.wymiary ?? '').replace(/\s*[xX]\s*/g, ' × ').replace(/\s*CM$/i, ' cm').replace(/\s*MM$/i, ' mm');
const stan = { w: 0, m: 0, t: 0, kol: 1, n: 250 };
const naklady = k.naklady ?? [];
const PRZYCISKI = [50, 100, 250, 500, 1000, 2500].filter((n) => naklady.includes(n));
const atrapa = 'data-makieta="W sklepie produkt trafi do koszyka ofertowego razem z nadrukiem i nakładem. W makiecie koszyk ma przykładową zawartość." data-link="koszyk.html|Zobacz koszyk"';
const indyw = k.wycenaIndywidualna || !k.miejsca.length;

$('tresc').innerHTML = `
<div class="kontener"><nav class="okruchy" aria-label="Ścieżka"><a href="index.html">Gadżety</a> / ${esc(k.dzial)} / <span>${esc(k.nazwa)}</span></nav>
<div class="karta">
  <div>
    <div class="galeria-glowna" id="zdjecie"></div>
    ${k.warianty.length > 1 ? `<div class="wachlarz" role="group" aria-label="Kolor produktu">${k.warianty.map((w, i) => `
      <button type="button" data-w="${i}" aria-pressed="${i === 0}"><div class="w-pole">${w.zdjecia[0] ? `<img src="${esc(w.zdjecia[0])}" alt="" loading="lazy" width="96" height="96">` : ''}</div>
      <div class="w-etykieta"><span class="kod">${esc(w.kod.slice(-2))}</span> ${esc(kolor(w.kolor))}<br><span class="liczba">${szt(w.stan)}</span></div></button>`).join('')}</div>` : ''}
  </div>
  <div class="panel">
    <span class="kod" id="kod"></span>
    <h1>${esc(k.nazwa)}</h1>
    <div class="meta">${[wymiary, k.material].filter(Boolean).map(esc).join(', ')}</div>
    ${indyw ? `<div class="kalkulacja"><div class="duza-cena">Wycena indywidualna</div>
      <p class="meta">${k.minNaklad ? `Minimalny nakład: ${szt(k.minNaklad)}. ` : ''}Produkcja na zamówienie. Cenę z nadrukiem podamy w ofercie.</p>
      <button class="przycisk glowny" type="button" data-makieta="W sklepie zapytanie trafi do agencji razem z produktem. Odpowiedź z ceną przyjdzie w ofercie.">Zapytaj o wycenę</button></div>` : `
    <div class="wybor"><span>Miejsce nadruku</span><div class="opcje" id="miejsca"></div></div>
    <div class="wybor"><span>Technika</span><div class="opcje" id="techniki"></div>${inny ? '<p class="meta podpowiedz-blizniak" id="blizniak"></p>' : ''}</div>
    <div class="wybor"><span>Liczba kolorów w logo</span><div id="kolory"></div></div>
    <div class="wybor"><span>Nakład</span><div class="opcje" id="naklady"></div>
      <label class="pole inny-naklad"><span>Inny nakład (szt.)</span><input id="inny-naklad" type="number" inputmode="numeric" min="1" step="1" placeholder="np. 300"></label>
      <p class="meta" id="naklad-info" hidden></p></div>
    <div class="kalkulacja" aria-live="polite">
      <div class="duza-cena liczba" id="cena"></div>
      <div class="meta" id="opis-ceny"></div>
      <div class="wartosc" id="wartosc"></div>
      <button class="przycisk glowny" type="button" id="do-koszyka" ${atrapa}>Dodaj do koszyka ofertowego</button>
      <p class="meta">Logo w dwóch miejscach naraz policzy sklep w koszyku. W makiecie tak działają <a href="karta.html?p=parasol">karty przykładowe</a>.</p>
    </div>`}
  </div>
</div>
<section class="opis">
  ${indyw ? '' : `<div><h2 class="h2">Cena przy różnych nakładach</h2><p class="meta" id="progi-opis"></p>
    <table class="rozmiary" style="text-align:left"><thead><tr><th style="text-align:left">Nakład</th><th style="text-align:right">Cena za szt.</th><th style="text-align:right">Razem netto</th></tr></thead><tbody id="progi"></tbody></table></div>`}
  <div><h2 class="h2">O produkcie</h2><p>${esc(k.opis)}</p>
    <dl>${wymiary ? `<dt>Wymiary</dt><dd>${esc(wymiary)}</dd>` : ''}${k.material ? `<dt>Materiał</dt><dd>${esc(k.material)}</dd>` : ''}<dt>Kolory</dt><dd>${k.warianty.length}</dd><dt>Kod</dt><dd class="kod">${esc(k.kod)}</dd></dl></div>
</section>
${modulWiedzy(k.miejsca.flatMap((m) => m.techniki.map((t) => t.nazwa)), { produkt: k, inny, zCenami: !indyw })}</div>
${indyw ? '' : `<div class="dolny-pasek"><span class="cena liczba" id="cena-dol"></span><button class="przycisk" type="button" ${atrapa}>Do koszyka</button></div>`}`;
if (!indyw) document.body.classList.add('z-paskiem');

const technika = () => k.miejsca[stan.m].techniki[stan.t];
const cena = (n = stan.n) => { const i = naklady.indexOf(n); return i < 0 ? null : technika().ceny[stan.kol - 1]?.[i] || null; };

function rysuj() {
  const w = k.warianty[stan.w];
  $('zdjecie').innerHTML = w.zdjecia[0] ? `<img src="${esc(w.zdjecia[0])}" alt="${esc(`${k.nazwa}, kolor ${kolor(w.kolor)}`)}">` : '';
  $('kod').textContent = w.kod;
  document.querySelectorAll('[data-w]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.w) === stan.w)));
  if (indyw) return;
  const t = technika();
  $('miejsca').innerHTML = k.miejsca.map((m, i) => `<button type="button" class="opcja" data-m="${i}" aria-pressed="${i === stan.m}">${esc(m.etykieta)}${m.szerMm ? `<small>${m.szerMm}×${m.wysMm} mm</small>` : ''}</button>`).join('');
  $('techniki').innerHTML = k.miejsca[stan.m].techniki.map((x, i) => `<button type="button" class="opcja" data-t="${i}" aria-pressed="${i === stan.t}">${esc(x.nazwa)}</button>`).join('');
  const ile = t.ceny.length;
  $('kolory').innerHTML = t.pelnyKolor ? '<p class="meta">Pełny kolor, cena nie zależy od liczby kolorów.</p>'
    : ile > 1 ? `<div class="opcje" role="group" aria-label="Liczba kolorów logo">${t.ceny.map((_, i) => `<button type="button" class="opcja" data-kol="${i + 1}" aria-pressed="${i + 1 === stan.kol}">${i + 1} ${odmiana(i + 1, 'kolor', 'kolory', 'kolorów')}</button>`).join('')}</div>${t.maxKolory > ile ? `<p class="meta">Więcej kolorów (do ${t.maxKolory}) wyceni sklep w koszyku.</p>` : ''}`
    : `<p class="meta">${/graw|tłocz/i.test(t.nazwa) ? 'Bez koloru: znak w kolorze materiału.' : 'Logo w 1 kolorze.'}</p>`;
  $('naklady').innerHTML = PRZYCISKI.map((n) => `<button type="button" class="opcja" data-n="${n}" aria-pressed="${n === stan.n}">${n} szt.</button>`).join('');
  const c = cena();
  $('naklad-info').hidden = !!c;
  $('naklad-info').textContent = c ? '' : 'Cenę dla tego nakładu policzy gotowy sklep. W makiecie wybierz nakład z listy.';
  $('cena').textContent = c ? `${zlGr(c)} / szt.` : '–';
  $('cena-dol').textContent = c ? `${zlGr(c)} / szt.` : '–';
  $('opis-ceny').textContent = `Netto, z nadrukiem: ${t.nazwa.toLowerCase()}${t.pelnyKolor ? '' : `, ${stan.kol} ${odmiana(stan.kol, 'kolor', 'kolory', 'kolorów')}`}, ${k.miejsca[stan.m].etykieta.toLowerCase()}. Przygotowanie druku w cenie.`;
  $('wartosc').textContent = c ? `Razem ${zlGr(c * stan.n)} netto za ${szt(stan.n)}` : '';
  $('do-koszyka').disabled = !c;
  if (inny) $('blizniak').innerHTML = podpowiedzBlizniaka(k, inny, stan.n);
  odswiezCenyPar(k, inny, stan.n);
  $('progi-opis').textContent = `Dla wybranego nadruku. Przygotowanie druku rozkłada się na więcej sztuk.`;
  $('progi').innerHTML = naklady.map((n) => { const x = cena(n); return x ? `<tr${n === stan.n ? ' class="wybrany"' : ''}><td>${szt(n)}</td><td class="liczba" style="text-align:right">${zlGr(x)}</td><td class="liczba" style="text-align:right">${zlGr(x * n)}</td></tr>` : ''; }).join('');
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.w) stan.w = Number(b.dataset.w);
  else if (b.dataset.m) { stan.m = Number(b.dataset.m); stan.t = 0; stan.kol = 1; }
  else if (b.dataset.t) { stan.t = Number(b.dataset.t); stan.kol = 1; }
  else if (b.dataset.kol) stan.kol = Number(b.dataset.kol);
  else if (b.dataset.n) { stan.n = Number(b.dataset.n); if ($('inny-naklad')) $('inny-naklad').value = ''; }
  else return;
  rysuj();
});
$('inny-naklad')?.addEventListener('input', (e) => { const n = Number(e.target.value); if (n > 0) { stan.n = n; rysuj(); } });
rysuj();

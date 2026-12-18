import { osadz, dane, zl, szt, esc, kolor } from './sklep.js';
import { poleNadruku, farbaDla, odswiezNadruki } from './scena.js';
import { modulWiedzy } from './wiedza-techniki.js';
import { etykietyPl } from './miejsca-pl.js';

osadz('odziez');
const kodK = new URLSearchParams(location.search).get('k');
const k = /^PD[A-Z0-9]+$/.test(kodK ?? '') ? await fetch(`dane/p/${kodK}.json`).then((r) => r.json()) : await dane('karta-odziez');
const KOLEJNOSC = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'];
const stan = { k: Math.max(0, k.kolory.findIndex((x) => x.kod === k.kolorCen)), ilosci: { M: 20, L: 20, XL: 10 }, miejsca: new Set([0]) };
if (kodK) { document.title = `${k.nazwa} (makieta)`; const r = k.rozmiarCen ?? Object.keys(k.kolory[stan.k]?.rozmiary ?? {})[0]; stan.ilosci = r ? { [r]: 50 } : { szt: 50 }; if (!k.miejsca.length) stan.miejsca = new Set(); etykietyPl(k.miejsca); }
const bezCeny = !k.bezNadruku.some(Boolean);
const $ = (id) => document.getElementById(id);

document.getElementById('tresc').innerHTML = `
<div class="kontener"><nav class="okruchy" aria-label="Ścieżka"><a href="odziez.html">Odzież</a> / ${esc(k.kategoria ?? 'Koszulki')} / <span>${esc(k.nazwa)}</span></nav>
<div class="karta">
  <div>
    <div class="galeria-glowna"><img id="foto" alt="" width="700" height="700"><div id="nadruki-odziez" class="nadruki-odziez" aria-hidden="true"></div></div>
    <div class="wybor"><span id="nazwa-koloru"></span>
      <div class="kolory-odziez" id="kolory" role="group" aria-label="Kolor"></div>
      <button type="button" class="link-przycisk" id="kolory-wiecej" aria-expanded="false">Pokaż wszystkie kolory (${k.kolory.length})</button></div>
  </div>
  <div class="panel">
    <span class="kod" id="kod"></span>
    <h1>${esc(k.nazwa)}</h1>
    <div class="meta">${esc(k.material)}</div>
    <div class="wybor"><span>Ilości w rozmiarach <small class="meta" style="font-weight:400">(pod polem: sztuki na stanie)</small></span>
      <div class="siatka-rozmiarow" id="rozm-pola"></div></div>
    <div class="wybor"><span>Miejsca znakowania</span><div class="opcje" id="miejsca"></div></div>
    <div class="kalkulacja" aria-live="polite">
      <div class="duza-cena liczba" id="cena"></div>
      <div class="meta">${kodK ? 'za sztukę' : 'za koszulkę'} netto, bez znakowania</div>
      <div class="wartosc" id="wartosc"></div>
      <div class="uwaga" id="znak"></div>
      <div id="uwagi"></div>
      <button class="przycisk glowny" type="button" data-makieta="W sklepie produkt trafi do koszyka ofertowego razem z wybranym znakowaniem i nakładem. W makiecie koszyk ma przykładową zawartość." data-link="koszyk.html|Zobacz koszyk">Dodaj do koszyka ofertowego</button>
    </div>
  </div>
</div>
<section class="opis"><div><h2 class="h2">O produkcie</h2><p>${esc(k.opis.split(/(?<=\.)\s+/).filter((z) => !/tabel/i.test(z)).join(' '))}</p></div>
  <div><h2 class="h2">Jak obliczamy cenę odzieży</h2><p>Cena za sztukę zależy od łącznej liczby sztuk we wszystkich rozmiarach i kolorach. Nadruk albo haft wykonuje nasza drukarnia partnerska – jego koszt dopisujemy w ofercie, zanim cokolwiek zamówisz.</p></div></section>
${modulWiedzy(k.miejsca.flatMap((m) => (m.techniki ?? []).map((t) => t.nazwa)))}</div>
<div class="dolny-pasek"><span class="cena liczba" id="cena-dol"></span><button class="przycisk" type="button" data-makieta="W sklepie produkt trafi do koszyka ofertowego razem z wybranym znakowaniem i nakładem. W makiecie koszyk ma przykładową zawartość." data-link="koszyk.html|Zobacz koszyk">Do koszyka</button></div>`;
document.body.classList.add('z-paskiem');
document.getElementById('kolory-wiecej').addEventListener('click', (e) => {
  const roz = document.getElementById('kolory').classList.toggle('rozwiniete');
  e.currentTarget.setAttribute('aria-expanded', String(roz));
  e.currentTarget.textContent = roz ? 'Zwiń kolory' : `Pokaż wszystkie kolory (${k.kolory.length})`;
});

function rysuj() {
  const kol = k.kolory[stan.k];
  const foto = $('foto');
  if (foto.getAttribute('src') !== kol.zdjecie) { if (foto.getAttribute('src')) { foto.style.opacity = 0; foto.onload = () => (foto.style.opacity = 1); } foto.src = kol.zdjecie; }
  $('kod').textContent = kol.kod;
  $('nazwa-koloru').textContent = `Kolor: ${kolor(kol.kolor)} (${k.kolory.length} do wyboru)`;
  $('kolory').innerHTML = k.kolory.map((x, i) => `<button type="button" data-k="${i}" aria-pressed="${i === stan.k}" title="${esc(kolor(x.kolor))}" aria-label="${esc(kolor(x.kolor))}"
    class="probka-koloru" style="background-color:${x.barwa}${x.zdjecie ? `;background-image:url('${esc(x.zdjecie)}')` : ''}"></button>`).join('');
  $('kolory-wiecej').hidden = k.kolory.length <= 14;
  const rozm = [...KOLEJNOSC.filter((r) => r in kol.rozmiary), ...Object.keys(kol.rozmiary).filter((r) => !KOLEJNOSC.includes(r))];
  $('rozm-pola').innerHTML = !rozm.length ? `<label><b>Ilość</b><input inputmode="numeric" data-r="szt" value="${stan.ilosci.szt ?? ''}" placeholder="0"><span class="st">szt.</span></label>` : rozm.map((r) => `<label><b>${r}</b><input inputmode="numeric" data-r="${r}" value="${stan.ilosci[r] ?? ''}" placeholder="0"${!kol.rozmiary[r] ? ' disabled' : ''}>
    <span class="st liczba">${kol.rozmiary[r] ? new Intl.NumberFormat('pl-PL').format(kol.rozmiary[r]) : 'brak'}</span></label>`).join('');
  $('miejsca').innerHTML = k.miejsca.map((m, i) => `<button type="button" class="opcja" data-m="${i}" aria-pressed="${stan.miejsca.has(i)}">${esc(m.etykieta)}<small>${m.szerMm}×${m.wysMm} mm</small></button>`).join('');
  liczenie();
}
/* Miejsca nadruku na zdjęciu modela (procent zdjęcia); zdjęcie zajmuje 78% pola, wyśrodkowane. */
const NA_ZDJECIU = kodK ? {} : { FRONT: { l: 41, t: 35, w: 18, h: 9 }, CHEST: { l: 54, t: 33.5, w: 7, h: 3.6 } };
function nadrukiNaZdjeciu() {
  const kol = k.kolory[stan.k];
  const farba = farbaDla(kol.barwa, kol.kolor);
  $('nadruki-odziez').innerHTML = [...stan.miejsca].map((i) => NA_ZDJECIU[k.miejsca[i].nazwa]).filter(Boolean)
    .map((m) => poleNadruku(farba, `left:${11 + m.l * 0.78}%;top:${11 + m.t * 0.78}%;width:${m.w * 0.78}%;height:${m.h * 0.78}%`)).join('');
  odswiezNadruki($('nadruki-odziez'));
}
function liczenie() {
  nadrukiNaZdjeciu();
  const kol = k.kolory[stan.k];
  const n = Object.values(stan.ilosci).reduce((a, b) => a + (b || 0), 0);
  const c = n ? k.bezNadruku[Math.min(n, 300)] : null;
  if (bezCeny) { $('cena').textContent = 'Wycena indywidualna'; $('cena-dol').textContent = 'Wycena indywidualna'; $('wartosc').textContent = 'Produkcja na zamówienie. Cenę z nadrukiem podamy w ofercie.'; }
  else { $('cena').textContent = zl(c); $('cena-dol').textContent = zl(c); }
  if (!bezCeny) $('wartosc').innerHTML = n ? `${szt(n)} × ${zl(c)} = <strong>${zl((Number(c) * n).toFixed(2))}</strong> netto${n > 300 ? ' (powyżej 300 szt. cenę obniżymy w ofercie)' : ''}` : 'Wpisz ilości w rozmiarach.';
  const m = [...stan.miejsca].map((i) => k.miejsca[i].etykieta.toLowerCase());
  $('znak').innerHTML = m.length ? `<strong>Znakowanie: ${esc(m.join(', '))}</strong> – cenę nadruku lub haftu dopiszemy w ofercie.` : 'Bez znakowania.';
  const braki = Object.entries(stan.ilosci).filter(([r, q]) => r !== 'szt' && q > (kol.rozmiary[r] ?? 0));
  $('uwagi').innerHTML = braki.map(([r, q]) => `<div class="uwaga"><strong>Rozmiar ${r}: na stanie ${szt(kol.rozmiary[r] ?? 0)}</strong>, zamawiasz ${szt(q)}. Resztę domówimy – termin w ofercie.</div>`).join('');
}
$('kolory').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { stan.k = +b.dataset.k; rysuj(); } });
$('miejsca').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.m; stan.miejsca.has(i) ? stan.miejsca.delete(i) : stan.miejsca.add(i); b.setAttribute('aria-pressed', String(stan.miejsca.has(i))); liczenie(); });
$('rozm-pola').addEventListener('input', (e) => { const r = e.target.dataset.r; const v = parseInt(e.target.value.replace(/\D/g, ''), 10); if (v > 0) stan.ilosci[r] = v; else delete stan.ilosci[r]; liczenie(); });
rysuj();

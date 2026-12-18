/* Makieta: wzór wizualizacji do akceptacji w koszyku (projekt B1 konfiguratora). Logo klienta jest zmyślone.
   Ta sama strona = PDF dla klienta i wzorzec do porównania z makietą (proofem) z drukarni. */
import { osadz, esc } from './sklep.js';

const karta = await (await fetch('dane/karta-butelka.json')).json();
const wariant = karta.warianty.find((w) => w.kolor === 'Bialy') ?? karta.warianty[0];
const miejsce = karta.miejsca.find((m) => m.nazwa === 'FRONT');
const P = { szer: miejsce.szerMm, wys: miejsce.wysMm }; // pole zdobienia w mm
const L = { x: 2.5, y: 33, szer: 30, wys: 14 };          // logo w polu, mm (środek: 17,5 × 40)
const KOLOR = { nazwa: 'PANTONE 349 C', hex: '#046A38' }; // próbka ekranowa = przybliżenie
const projekt = { nr: 'PRJ-2026-00142', wersja: 1, data: '18.12.2026, 14:32' };

/** Zmyślone logo klienta, jednokolorowe (wersja po zmniejszeniu z 2 kolorów), w układzie 30 × 14 mm. */
const logo = (kolor) => `<g fill="${kolor}">
  <path d="M7 1.2c-3.6 2-5.6 5.3-5.6 8.6 0 1.7.6 3 1.6 3.6l1-2.2c.9-2 2-3.6 3.4-5-1 1.7-1.8 3.6-2.3 5.8 2.6-.3 4.6-2.6 4.6-5.7 0-1.9-.9-3.7-2.7-5.1z"/>
  <text x="11.5" y="7.2" font-family="Archivo, sans-serif" font-weight="800" font-size="5.4" textLength="18" lengthAdjust="spacingAndGlyphs">POD LIPĄ</text>
  <text x="11.6" y="11.6" font-family="Open Sans, sans-serif" font-weight="600" font-size="2.9" textLength="18" lengthAdjust="spacingAndGlyphs">KAWIARNIA · SŁUPSK</text></g>`;

/** Strzałka wymiarowa z opisem (mm). */
const wymiar = (x1, y1, x2, y2, opis, tx, ty, obrot = 0) => `<g class="wymiar">
  <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-start="url(#grot)" marker-end="url(#grot)"/>
  <text x="${tx}" y="${ty}" ${obrot ? `transform="rotate(${obrot} ${tx} ${ty})"` : ''}>${opis}</text></g>`;

const pole = `<svg class="wz-pole" viewBox="-15 -12 66 104" role="img" aria-label="Pole zdobienia ${P.szer} × ${P.wys} mm z logo ${L.szer} × ${L.wys} mm">
  <defs><marker id="grot" viewBox="0 0 6 6" refX="3" refY="3" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse"><path d="M0 0 6 3 0 6z" fill="currentColor"/></marker></defs>
  <rect class="wz-ramka" x="0" y="0" width="${P.szer}" height="${P.wys}"/>
  <g transform="translate(${L.x} ${L.y})"><rect class="wz-obrys-logo" width="${L.szer}" height="${L.wys}"/><g transform="translate(0 1)">${logo(KOLOR.hex)}</g></g>
  ${wymiar(0, -6, P.szer, -6, `pole ${P.szer} mm`, P.szer / 2, -7.6)}
  ${wymiar(-6, 0, -6, P.wys, `pole ${P.wys} mm`, -7.8, P.wys / 2, -90)}
  ${wymiar(L.x, L.y - 3, L.x + L.szer, L.y - 3, `logo ${L.szer} mm`, L.x + L.szer / 2, L.y - 4.4)}
  ${wymiar(P.szer + 5, L.y, P.szer + 5, L.y + L.wys, `${L.wys} mm`, P.szer + 7.2, L.y + L.wys / 2, 90)}
  ${wymiar(P.szer + 5, 0, P.szer + 5, L.y, `${L.y} mm`, P.szer + 7.2, L.y / 2, 90)}
</svg>`;

const [px, py, pw, ph] = miejsce.pole;
const podglad = `<figure class="wz-zdjecie">
  <div class="wz-scena" style="aspect-ratio:${miejsce.w}/${miejsce.h}">
    <img src="${miejsce.obraz.replace('{k}', wariant.k)}" alt="${esc(karta.nazwa)}, kolor biały, widok miejsca nadruku z przodu">
    <svg class="wz-naklad" viewBox="0 0 ${P.szer} ${P.wys}" preserveAspectRatio="none" style="left:${px}%;top:${py}%;width:${pw}%;height:${ph}%">
      <g transform="translate(${L.x} ${L.y + 1})">${logo(KOLOR.hex)}</g></svg>
  </div>
  <figcaption>Podgląd na produkcie. Wiążące są wymiary i kolory z rysunku technicznego.</figcaption></figure>`;

const ok = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const kontrole = [
  'Plik wektorowy (PDF), teksty zamienione na krzywe',
  'Logo mieści się w polu zdobienia',
  'Liczba kolorów: 1 – wersja jednokolorowa, zaakceptowana przez Ciebie (plik ma 2 kolory)',
  'Najcieńsza linia 0,35 mm – wystarczy dla tampodruku',
];

const wiersze = [
  ['Produkt', `${esc(karta.nazwa)} · ${karta.kod}`], ['Kolor produktu', 'Biały'], ['Miejsce', 'Przód (pole 35 × 80 mm)'],
  ['Technika', 'Tampodruk, 1 kolor'], ['Wymiar logo', `${L.szer} × ${L.wys} mm, wyśrodkowane w poziomie, ${L.y} mm od górnej krawędzi pola`],
  ['Nakład', '100 szt.'],
];

document.getElementById('tresc').innerHTML = `<div class="kontener wz">
  <p class="okruchy"><a href="koszyk.html">Koszyk ofertowy</a> / Wizualizacja</p>
  <header class="wz-glowa">
    <div><p class="wz-etykieta">Wizualizacja do akceptacji</p><h1>Ostatni rzut oka przed produkcją</h1></div>
    <dl class="wz-numer"><div><dt>Projekt</dt><dd class="liczba">${projekt.nr}</dd></div><div><dt>Wersja</dt><dd class="liczba">${projekt.wersja}</dd></div><div><dt>Utworzono</dt><dd class="liczba">${projekt.data}</dd></div></dl>
  </header>
  <section class="wz-rysunki" aria-label="Wizualizacja">${podglad}
    <figure class="wz-techniczny">${pole}<figcaption>Rysunek techniczny 1:1 w milimetrach. Ramka pola nie jest drukowana.</figcaption></figure>
  </section>
  <section class="wz-dane">
    <div><h2>Co drukujemy</h2><table class="wz-tabela"><tbody>${wiersze.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}
      <tr><th scope="row">Kolor nadruku</th><td><span class="wz-probka" style="background:${KOLOR.hex}"></span><strong>${KOLOR.nazwa}</strong> <span class="wz-szary">– dobrany do koloru z Twojego logo, różnica niewidoczna dla oka</span></td></tr></tbody></table></div>
    <div><h2>Sprawdzone przez robota</h2><ul class="wz-kontrole">${kontrole.map((k) => `<li>${ok}<span>${k}</span></li>`).join('')}</ul>
      <h2>Warto wiedzieć</h2><ul class="wz-uwagi"><li>Kolor na ekranie to przybliżenie. Wiążący jest numer Pantone.</li>
      <li>Na kolorowym produkcie ta sama farba wygląda inaczej niż na białym.</li>
      <li>Masz księgę znaku z innym numerem Pantone? <a href="#" data-makieta="W sklepie: pole na własny numer Pantone, nowa wersja wizualizacji.">Wpisz go</a>.</li><li class="wz-szary">PANTONE® jest znakiem towarowym Pantone LLC. Sklep nie jest powiązany z Pantone.</li></ul></div>
  </section>
  <section class="wz-akceptacja" aria-labelledby="wz-warunki">
    <h2 id="wz-warunki">Warunki akceptacji projektu</h2>
    <p>Sprawdź dokładnie cały projekt: treść i pisownię, logo, kolory, rozmiar i miejsce nadruku. Do złożenia zamówienia możesz go zmieniać bez opłat – każda zmiana to nowa wersja do akceptacji. Akceptacja oznacza zgodę na produkcję w tej postaci. Zmiany po złożeniu zamówienia są płatne, zależnie od etapu realizacji i nakładu pracy, a po rozpoczęciu produkcji mogą być niemożliwe. Za błędy widoczne w zaakceptowanym projekcie, których nie zgłoszono przed akceptacją, odpowiada zamawiający. Pełne zasady: <a href="#" data-makieta="W sklepie: regulamin sklepu.">regulamin</a>.</p>
    <label class="wz-zgoda"><input type="checkbox" id="wz-zgoda"><span>Sprawdziłem(-am) projekt i akceptuję go do produkcji zgodnie z warunkami akceptacji.</span></label>
    <div class="wz-przyciski"><button type="button" class="przycisk" id="wz-akceptuj" disabled>Akceptuję projekt</button>
      <a class="przycisk drugi" href="#" data-makieta="W sklepie: powrót do edytora, zmiany tworzą wersję 2.">Wróć do edycji</a>
      <a class="przycisk drugi" href="#" data-makieta="W sklepie: PDF tej strony (bez danych dostawcy).">Pobierz PDF</a></div>
    <p class="wz-stempel" id="wz-stempel" hidden></p>
  </section>
</div>`;

osadz('gadzety');
const zgoda = document.getElementById('wz-zgoda'), przycisk = document.getElementById('wz-akceptuj');
zgoda.addEventListener('change', () => { przycisk.disabled = !zgoda.checked; });
przycisk.addEventListener('click', () => {
  const s = document.getElementById('wz-stempel');
  s.innerHTML = `${ok}<span>Zaakceptowano: Jan Przykładowy, Kawiarnia Pod Lipą (przykład), jan@example.com · 18.12.2026, 14:41 · wersja 1. Ten zapis trafia do PDF i do zamówienia.</span>`;
  s.hidden = false; przycisk.disabled = true; zgoda.disabled = true;
});

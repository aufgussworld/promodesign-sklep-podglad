import { osadz, zl, szt, esc, kolor, odmiana, notkaMakiety, odswiezLicznik } from './sklep.js';
/** Makieta ma jedną kartę gadżetu – link tylko przy tym produkcie. */
const KARTA = 'PDJ58SJ7';

osadz(null);
/* Wariant przyjęty w asystencie kampanii (asystent.html → „Biorę ten wariant”): koszyk z grupami (pakiet, progi nagród).
   Bez niego – przykładowy koszyk z nadrukami. */
const zAsystenta = (() => { try { return JSON.parse(sessionStorage.getItem('pd-koszyk-asystent')); } catch { return null; } })();
if (zAsystenta) koszykAsystenta(zAsystenta); else await koszykZNadrukami();

function koszykAsystenta(a) {
  const PDF = 'W sklepie dostaniesz od razu ofertę PDF z cenami ważnymi przez określony czas. W ofercie będą grupy z wywiadu, Twój opis akcji i wszystkie uwagi z wariantu. Kopia trafi do opiekuna w agencji.';
  const doPotw = a.grupy.some((g) => g.pozycje.some((p) => p.cenaSzt == null || p.brak || p.imie || p.od));
  document.getElementById('tresc').innerHTML = `
<div class="kontener koszyk">
  <section aria-labelledby="t-koszyk">
    <h1 class="h1" id="t-koszyk" style="font-size:40px">Koszyk ofertowy</h1>
    <p class="meta" style="margin:8px 0 0">Wariant „${esc(a.wariant)}” z asystenta kampanii. Ceny za sztukę z nadrukiem 1 kolor, każda pozycja liczona osobno.</p>
    ${a.grupy.map((g) => `<section class="grupa-koszyka" aria-label="${esc(g.nazwa)}"><h2>${esc(g.nazwa)} <span class="meta liczba">${esc(g.opis)}</span></h2>
      ${g.pozycje.map((p) => `<article class="pozycja">
        <div class="mini">${p.zdjecie ? `<img src="${esc(p.zdjecie)}" alt="" width="112" height="112">` : ''}<span style="background:${p.barwa ?? 'transparent'}"></span></div>
        <div><span class="kod">${esc(p.kod)}</span><h3 style="font:600 16px/1.35 var(--open);margin:2px 0"><a href="produkt.html?k=${esc(p.kod)}" style="color:inherit">${esc(p.nazwa)}</a></h3>
          <div class="meta">${esc(p.znakowanie)}</div>
          <div class="meta liczba" style="margin-top:6px">${szt(p.ilosc)}</div>
          ${p.brak ? '<span class="flaga">Nie ma na stanie w całości: termin do potwierdzenia</span>' : ''}
          ${p.imie ? '<span class="flaga">Imię na każdej sztuce: cena do potwierdzenia</span>' : ''}
          ${p.od ? '<span class="flaga">Cena z progu 50 szt.: przy mniejszym nakładzie do potwierdzenia</span>' : ''}</div>
        <div class="ceny"><span class="cena liczba" style="margin:0">${p.cenaSzt != null ? `${p.od ? 'od ' : ''}${zl(p.cenaSzt)}` : 'do potwierdzenia'}</span>
          <span class="meta">za szt.${p.wartosc != null ? `, razem ${zl(p.wartosc)}` : ''}</span></div>
      </article>`).join('')}</section>`).join('')}
  </section>
  <aside class="podsumowanie" aria-labelledby="t-suma">
    <h2 id="t-suma" class="meta" style="font-weight:600;color:var(--grafit)">Razem netto</h2>
    <div class="suma liczba">${a.od ? 'od ' : ''}${zl(a.suma)}</div>
    <div class="meta">Dostawa i VAT 23% w ofercie.${doPotw ? ' Część pozycji ma flagę „do potwierdzenia”.' : ''}</div>
    <div class="uwaga" style="margin-top:16px">W ofercie przeliczymy ceny dla wartości całego koszyka. Suma może wtedy tylko spaść.</div>
    ${a.uwagi?.length ? `<h3 class="meta" style="font-weight:600;color:var(--grafit);margin:20px 0 6px">Uwagi do wariantu</h3><ul class="z-asystenta meta">${a.uwagi.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    <h3 class="meta" style="font-weight:600;color:var(--grafit);margin:20px 0 6px">Z wywiadu</h3>
    <ul class="z-asystenta meta">${a.podsumowanie.map((x) => `<li>${esc(x)}</li>`).join('')}${a.opis ? `<li>Opis: „${esc(a.opis)}”</li>` : ''}</ul>
    <button class="przycisk" type="button" style="width:100%;margin-top:8px" data-makieta="${esc(PDF)}">Poproś o ofertę PDF</button>
    <a class="przycisk drugi" style="width:100%;margin-top:8px" href="asystent.html#warianty">Wróć do wariantów</a>
    <button class="link-przycisk" type="button" id="przykladowy">Pokaż przykładowy koszyk</button>
    <div class="opiekun"><span class="awatar" aria-hidden="true" style="width:40px;height:40px"></span><span>Nietypowe zamówienie? Asystent przekaże je opiekunowi w agencji PromoDesign.</span></div>
  </aside>
</div>
<div class="dolny-pasek"><span class="cena liczba">${a.od ? 'od ' : ''}${zl(a.suma)}</span><a class="przycisk" href="#t-suma" data-makieta="${esc(PDF)}">Poproś o ofertę</a></div>`;
  document.body.classList.add('z-paskiem');
  document.getElementById('przykladowy').addEventListener('click', () => { sessionStorage.removeItem('pd-koszyk-asystent'); location.reload(); });
}

/* ── Koszyk z nadrukami (projekt B1, etap 3) ─────────────────────────────────────────────────────
   Dane: dane/koszyk-nadruki.json (ceny z silnika). Stan nadruków w pamięci karty, wspólny z edytorem (assets/nadruk.js).
   ?stan=pierwszy | strona | cudzy – pozostałe sytuacje do obejrzenia w makiecie. */
async function koszykZNadrukami() {
const N = await import('./nadruk.js');
const { D, ZNAK, WZORY, mmk, ileKolorow, numery, nakladNr, czesci, wynik, ceny, kadr, miniatura, opisPliku, wstawWszedzie, prop, wypalany } = N;
const STANY = [['praca', 'Koszyk w trakcie'], ['pierwszy', 'Pierwsze wejście, bez logo'], ['strona', 'Logo ze strony www'], ['cudzy', 'Link do cudzego koszyka']];
const zadany = new URLSearchParams(location.search).get('stan');
let S = N.wczytaj();
if (zadany && STANY.some(([k]) => k === zadany)) {
  S = N.stanPoczatkowy(zadany === 'strona' || zadany === 'pierwszy' ? 'pierwszy' : 'praca'); N.zapisz(S);
  if (zadany !== 'cudzy' && zadany !== 'strona') history.replaceState(null, '', 'koszyk.html');
}
const tryb = zadany ?? S.tryb;
const gr = (x) => zl(x / 100);
const plusMinus = (x) => `${x > 0 ? '+' : '−'}${gr(Math.abs(x))}`;
const malaLitera = (x) => x[0].toLowerCase() + x.slice(1);
const nadrukow = (n) => `${n} ${odmiana(n, 'nadruku', 'nadrukach', 'nadrukach')}`;
const PDF = 'W sklepie od razu dostaniesz ofertę PDF z datą, do której ceny są ważne. Znajdziesz w niej też wszystkie uwagi ze sprawdzenia koszyka. Kopia trafi do opiekuna w agencji.';
const wybor = `<nav class="wz-przypadki" aria-label="Sytuacje do obejrzenia (tylko w makiecie)">${STANY.map(([k, t]) => `<a href="koszyk.html?stan=${k}"${k === tryb ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
if (zadany === 'cudzy') { cudzyKoszyk(); return; }

// Progi wartości koszyka (sprzedaż netto), od których spada cena wszystkich pozycji. PRZYKŁADOWE – do decyzji, czy pokazywać kwoty.
const PROGI = [0, 1000, 3200, 7000, 13000];
const TINT = ['var(--tint-1)', 'var(--tint-2)', 'var(--tint-3)', 'var(--tint-4)', 'var(--tint-5)'];

document.getElementById('tresc').innerHTML = `${N.FILTR}<div class="kontener nd-chipy">${wybor}</div>
<div class="kontener koszyk nd-koszyk">
  <section aria-labelledby="t-koszyk">
    ${sessionStorage.getItem('pd-moj-koszyk') ? '<p class="nd-goscie">To koszyk z linku. Twój własny czeka. <button type="button" class="nd-maly" id="do-mojego">Wróć do mojego koszyka</button></p>' : ''}
    <h1 class="h1" id="t-koszyk" style="font-size:40px">Koszyk ofertowy</h1>
    <p class="meta nd-link-koszyka">Koszyk poczeka na Ciebie 90 dni od ostatniej wizyty. <button type="button" class="link-przycisk" id="kopiuj">Skopiuj link do koszyka</button></p>
    <section class="nd-loga" id="loga" aria-labelledby="t-loga"></section>
    <div id="pozycje"></div>
    <section class="sprawdzenie nd-sprawdzenie" id="sprawdzenie" aria-labelledby="t-sprawdzenie" hidden></section>
  </section>
  <aside class="podsumowanie" aria-labelledby="t-suma" id="suma"></aside>
</div>
<div class="dolny-pasek" id="pasek"></div>`;
document.body.classList.add('z-paskiem');
document.getElementById('do-mojego')?.addEventListener('click', () => { S = JSON.parse(sessionStorage.getItem('pd-moj-koszyk')); sessionStorage.removeItem('pd-moj-koszyk'); N.zapisz(S); N.zostawNotke('To znowu Twój koszyk. Tamten otworzysz z linku.'); location.href = 'koszyk.html'; });
document.getElementById('kopiuj').addEventListener('click', () => notkaMakiety('W sklepie link trafi do schowka. Kto go ma, może zmieniać ten koszyk, więc wysyłaj go tylko swoim.'));

// ── Półka z logo ────────────────────────────────────────
let szukanie = null; // { komunikat, propozycje } albo { trwa }
let pytanie = null;  // plik, o którego usunięcie pytamy
const uzyte = (id) => numery(S).filter((nr) => S.nadruki[nr].plik === id).length;
function polka(id) {
  const p = S.pliki[id], u = uzyte(id);
  if (pytanie === id) return `<li class="nd-pytanie">${miniatura(p)}<div><strong>Usunąć ten plik?</strong><span class="meta">Jest w ${nadrukow(u)}. Zostaną bez logo.</span><span class="nd-tak-nie"><button type="button" class="nd-maly mocny" data-tak="${id}">Usuń</button><button type="button" class="nd-maly" id="zostaw">Zostaw</button></span></div></li>`;
  return `<li>${miniatura(p)}<div><strong>${esc(p.nazwa)}</strong><span class="meta">${opisPliku(p)}</span><span class="meta">${u ? `w ${nadrukow(u)}` : 'jeszcze nieużyty'}</span></div><button type="button" class="nd-usun" data-usun="${id}" aria-label="Usuń plik ${esc(p.nazwa)}">${ZNAK.zle}</button></li>`;
}
function loga() {
  const pusto = !S.kolejnosc.length;
  document.getElementById('loga').innerHTML = `<h2 class="h2" id="t-loga">${pusto ? 'Zacznij od logo' : 'Twoje logo'}</h2>
    <p class="meta">${pusto ? 'Dodaj je raz. Samo wskoczy na wszystkie produkty w koszyku, na środek pola i w rozsądnym rozmiarze. Potem poprawisz, co zechcesz.' : 'Nowe logo dodamy od razu do produktów, które jeszcze żadnego nie mają.'}</p>
    ${pusto ? '' : `<ul class="nd-polka">${S.kolejnosc.map(polka).join('')}</ul>`}
    <div class="nd-dodawanie">
      <label class="nd-zrzut" id="zrzut">${ZNAK.plus}<span><strong>Wybierz plik z logo</strong><span class="meta"><span class="nd-mysz">albo upuść go tutaj. </span>SVG do 5 MB, PNG lub JPG do 25 MB. Masz PDF, AI albo CDR? Prześlij opiekunowi, pomoże.</span></span><input type="file" class="ukryte" accept=".svg,.png,.jpg,.jpeg" id="plik"></label>
      <form class="nd-adres" id="adres"><label for="url">Nie masz pliku? Podaj adres strony firmy</label><div><input id="url" type="text" inputmode="url" autocomplete="url" maxlength="2048" placeholder="np. twojafirma.pl"><button class="przycisk drugi" type="submit">Znajdź logo</button></div><span class="meta">Zajrzymy tam i pokażemy, co znajdziemy. Link prosto do pliku też zadziała.</span></form>
    </div>
    <div id="szukanie" aria-live="polite">${szukanieHtml()}</div>`;
  document.getElementById('plik').addEventListener('change', (e) => przyjmij(e.target.files[0]));
  const z = document.getElementById('zrzut');
  z.addEventListener('dragover', (e) => { e.preventDefault(); z.classList.add('nad'); }); z.addEventListener('dragleave', () => z.classList.remove('nad'));
  z.addEventListener('drop', (e) => { e.preventDefault(); z.classList.remove('nad'); if (e.dataTransfer.files[0]) przyjmij(e.dataTransfer.files[0]); });
  document.getElementById('adres').addEventListener('submit', (e) => { e.preventDefault(); szukaj(document.getElementById('url').value); });
  document.querySelectorAll('[data-usun]').forEach((b) => b.addEventListener('click', () => { const id = b.dataset.usun; if (uzyte(id)) { pytanie = id; loga(); document.querySelector('[data-tak]').focus(); } else usun(id); }));
  document.querySelector('[data-tak]')?.addEventListener('click', (e) => usun(e.target.dataset.tak));
  document.getElementById('zostaw')?.addEventListener('click', () => { const id = pytanie; pytanie = null; loga(); document.querySelector(`[data-usun="${id}"]`).focus(); });
  document.querySelectorAll('[data-propozycja]').forEach((b) => b.addEventListener('click', () => { const id = b.dataset.propozycja; szukanie = null; dodaj(id, { ...WZORY[id] }); }));
  document.getElementById('zamknij-szukanie')?.addEventListener('click', () => { szukanie = null; loga(); });
}
function szukanieHtml() {
  if (!szukanie) return '';
  if (szukanie.trwa) return `<div class="nd-szukanie"><progress></progress><p><strong>Zaglądamy na ${esc(szukanie.adres)}</strong><span class="meta">Zwykle kilka sekund, na dużych stronach do 45. Możesz dalej układać koszyk.</span></p></div>`;
  if (szukanie.blad) return `<p class="nd-blad">${ZNAK.zle}<span>${esc(szukanie.blad)}</span></p>`;
  return `<div class="nd-znalezione"><h3 class="h3">Na ${esc(szukanie.adres)} znaleźliśmy ${szukanie.propozycje.length} ${odmiana(szukanie.propozycje.length, 'grafikę', 'grafiki', 'grafik')}. Która to Twoje logo?</h3>
    ${szukanie.wpisany !== szukanie.adres ? '<p class="meta">Makieta zawsze pokazuje przykład podlipa.pl.</p>' : ''}
    <ul>${szukanie.propozycje.map(([id, uwaga]) => { const p = WZORY[id]; return `<li>${miniatura(p)}<div><strong>${opisPliku(p)}</strong><span class="meta">${esc(uwaga)}</span></div><button type="button" class="przycisk drugi" data-propozycja="${id}">To jest moje logo</button></li>`; }).join('')}</ul>
    <button type="button" class="link-przycisk" id="zamknij-szukanie">Żadna z nich, dodam własny plik</button></div>`;
}
function szukaj(adres) {
  const host = adres.trim().replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
  if (!/^[^\s.]+(\.[^\s.]+)+$/.test(host)) { szukanie = { blad: 'To nie wygląda na adres strony. Wpisz na przykład twojafirma.pl.' }; loga(); document.getElementById('url').value = adres; document.getElementById('url').focus(); return; }
  szukanie = { trwa: true, adres: host }; loga();
  setTimeout(() => { szukanie = { adres: 'podlipa.pl', wpisany: host, propozycje: [['naglowek', 'Z nagłówka strony. Plik wektorowy, ostry w każdym rozmiarze i dobry do większości technik.'], ['podglad', 'Obrazek, który widać po wklejeniu linku na Facebooku. Tylko do nadruku w pełnym kolorze, do ok. 10 cm szerokości.']] }; loga(); }, 1600);
}
async function przyjmij(f) {
  if (!f) return;
  try { const p = await N.wczytajPlik(f); dodaj(`moj${Date.now()}`, p); } catch (b) { szukanie = { blad: b.message }; loga(); }
}
function dodaj(id, p) {
  const bylo = ceny(S).suma;
  S.pliki[id] = p; if (!S.kolejnosc.includes(id)) S.kolejnosc.push(id);
  const ile = wstawWszedzie(S, id), roznica = ceny(S).suma - bylo;
  if (!N.zapisz(S)) { delete S.pliki[id]; S = N.wczytaj(); wszystko(); notkaMakiety('Makieta nie ma już miejsca na kolejne pliki. Usuń któryś i spróbuj ponownie.'); return; }
  wszystko();
  notkaMakiety(!ile ? 'Logo dodane. Wybierzesz je w edytorze nadruku.' : `Logo jest już w ${nadrukow(ile)}.${roznica ? ` Koszyk: ${plusMinus(roznica)} netto${p.kolory?.length > 1 ? `, bo logo ma ${ileKolorow(p.kolory.length)}` : ''}.` : ''} Zajrzyj do każdego przed zamówieniem.`);
}
/** Zmiana, którą da się cofnąć z notki. */
function zCofnieciem(tekst, zmien) {
  const kopia = JSON.stringify(S);
  zmien(); N.zapisz(S); wszystko();
  notkaMakiety(tekst(), null, ['Cofnij', () => { S = JSON.parse(kopia); N.zapisz(S); wszystko(); }]);
}
function usun(id) {
  const u = uzyte(id); pytanie = null;
  zCofnieciem(() => (u ? `Plik usunięty. Nadruki bez logo: ${u}.` : 'Plik usunięty.'), () => {
    S.kolejnosc = S.kolejnosc.filter((x) => x !== id);
    for (const n of Object.values(S.nadruki)) if (n.plik === id) Object.assign(n, { plik: null, stan: 'brak' });
    delete S.pliki[id];
  });
}

/** Bez logo albo z plikiem do poprawki cena jest „od”: liczymy ją na razie dla 1 koloru. */
const niepewna = (i) => D.pozycje[i].sloty.some((_, s) => ['brak', 'zle'].includes(wynik(S, `${i}-${s}`).stan));
/** Zmiana, po której element `q` zostaje na ekranie tam, gdzie był. */
function bezSkoku(q, zmien) { const g = () => document.querySelector(q)?.getBoundingClientRect().top, przed = g(); zmien(); const po = g(); if (przed !== undefined && po !== undefined) scrollBy({ top: po - przed, behavior: 'instant' }); }
/** Zmywarka: wyjaśnienie i obie decyzje przy samym produkcie. */
function zmywarkaHtml(nr, wLiscie = false) {
  const z = N.zmywarka(S, nr); if (!z) return '';
  const w = z.inny;
  if (z.recznie) return wLiscie ? '' : `<p class="znacznik-sprawdzenia">${ZNAK.ok}<span>Wybrane: mycie ręczne. <button type="button" class="link-przycisk" data-recznie="${nr}" data-wybor="nie">Zmień decyzję</button></span></p>`;
  const srodek = `<div class="nd-dalej">${w ? `<div class="nd-rada"><button type="button" class="nd-maly" data-wypalany="${nr}">Zmień na nadruk do zmywarki</button><span>${esc(w.technika)}, ${esc(malaLitera(w.miejsce))}: ${w.roznica ? `${plusMinus(w.roznica)}/szt., cały koszyk ${plusMinus(w.razem)}` : 'w tej samej cenie'}</span></div>` : ''}<button type="button" class="nd-maly" data-recznie="${nr}">Zostawiam, będzie mycie ręczne</button></div>`;
  return wLiscie ? srodek : `<details class="nd-zmywarka" id="zmywarka-${nr}"><summary>${ZNAK.ryzyko}<span>Nadruk nie do zmywarki. Zdecyduj</span></summary><p>${esc(z.tekst)}</p>${srodek}</details>`;
}
function podepnijZmywarke(el) {
  const lista = el.id === 'sprawdzenie'; // decyzja podjęta na liście zostawia klienta na liście
  el.querySelectorAll('[data-wypalany]').forEach((b) => b.addEventListener('click', () => { const nr = b.dataset.wypalany, w = wypalany(S, nr), cel = lista ? '#t-sprawdzenie' : `#n-${nr}`; bezSkoku(cel, () => zCofnieciem(() => `Zmienione: ${malaLitera(w.technika)}, ${malaLitera(w.miejsce)}.`, () => Object.assign(S.nadruki[nr], w.zmiana, S.nadruki[nr].plik ? { stan: 'auto' } : {}))); document.querySelector(lista ? cel : `${cel} .nd-maly`).focus({ preventScroll: true }); }));
  el.querySelectorAll('[data-recznie]').forEach((b) => b.addEventListener('click', () => { const nr = b.dataset.recznie; if (b.dataset.wybor) delete S.nadruki[nr].recznie; else S.nadruki[nr].recznie = S.nadruki[nr].t; N.zapisz(S); bezSkoku(lista ? `#sp-${nr}` : `#n-${nr}`, wszystko); if (lista) document.querySelector(`#sp-${nr} button`).focus({ preventScroll: true }); else if (b.dataset.wybor) { const d = document.getElementById(`zmywarka-${nr}`); d.open = true; d.querySelector('summary').focus({ preventScroll: true }); } else document.querySelector(`#pozycje [data-recznie="${nr}"]`)?.focus({ preventScroll: true }); }));
}
// ── Pozycje ─────────────────────────────────────────────
const OPIS = { gotowy: ['ok', 'Ustawiony'], ryzyko: ['ryzyko', 'Ustawiony, ale '], auto: ['', 'Do ustawienia'], zle: ['zle', ''], brak: ['', 'Bez logo'] };
function nadruk(nr) {
  const { n, p, m, t, o, stan } = wynik(S, nr), { poz } = czesci(nr), [znak, opis] = OPIS[stan];
  const farby = t.klasa === 'bezFarby' ? '' : t.maxKolory === 0 || t.klasa === 'pelnyKolor' ? ', pełny kolor' : `, ${ileKolorow(o.kolory)}`;
  const tekst = stan === 'zle' ? ({ technika: 'Ten plik to zwykły obrazek, a tu potrzebny jest SVG', kolory: 'Za dużo kolorów w logo na tę technikę', rozmiar: 'W tym rozmiarze wyjdzie nieostro', plik: 'Plik wymaga poprawki' })[o.zle[0].kod] : stan === 'ryzyko' ? opis + o.ryzyko[0].krotko : stan === 'auto' && o.ryzyko.length ? `${opis}: ${o.ryzyko[0].krotko}` : opis;
  const akcja = stan === 'gotowy' || stan === 'ryzyko' ? 'Zmień' : stan === 'zle' ? 'Popraw' : 'Ustaw nadruk';
  return `<li class="nd-wiersz s-${stan}" id="n-${nr}"><a class="nd-obraz" href="edytor.html?n=${nr}" tabindex="-1" aria-hidden="true">${kadr(poz, m, { n: p ? n : null, p, t, ramka: !p, zblizenie: 1.7 })}</a>
    <div><strong>${esc(m.nazwa)}</strong><span class="meta">${esc(t.nazwa)}${farby}${p ? `, logo <span class="liczba">${mmk(n.szer)} × ${mmk(n.szer / prop(p))} mm</span>` : ''}</span>
      <span class="nd-stan">${znak || o.ryzyko.length ? ZNAK[znak || 'ryzyko'] : ''}<span>${esc(tekst)}</span></span></div>
    <a class="nd-maly${akcja === 'Zmień' ? '' : ' mocny'}" href="edytor.html?n=${nr}" aria-label="${akcja === 'Ustaw nadruk' ? akcja : `${akcja} nadruk`}: ${esc(poz.nazwa)}, ${esc(m.nazwa)}">${akcja}</a></li>`;
}
function pozycje(c) {
  const el = document.getElementById('pozycje');
  if (S.usuniete.length === D.pozycje.length) { el.innerHTML = '<div class="nd-pusty"><h2 class="h2">Koszyk jest pusty</h2><p>Twoje logo zostaje. Dodamy je do pierwszego produktu, który tu trafi.</p><a class="przycisk" href="index.html">Wybierz produkty</a></div>'; return; }
  el.innerHTML = D.pozycje.map((p, i) => { if (S.usuniete.includes(i)) return ''; const q = nakladNr(S, i), r = c.sama[i] - c.szt[i]; return `<article class="pozycja nd-pozycja">
      <div class="mini"><img src="${esc(p.zdjecie)}" alt="" width="112" height="112"><span style="background:${p.barwa}"></span></div>
      <div><span class="kod">${esc(p.kod)}</span><h2>${p.kod.startsWith(KARTA) ? `<a href="karta.html?p=kubek">${esc(p.nazwa)}</a>` : esc(p.nazwa)}</h2>
        <div class="meta">${esc(p.kolor)}</div>
        <div class="nd-ilosc"><label for="ile-${i}">Liczba sztuk</label><select id="ile-${i}" data-ile="${i}">${p.naklady.map((x) => `<option value="${x}"${x === q ? ' selected' : ''}>${new Intl.NumberFormat('pl-PL').format(x)}</option>`).join('')}<option value="inna">inna…</option></select></div>
        </div>
      <div class="ceny">${r > 0 ? `<span class="stara">${gr(c.sama[i])}</span>` : ''}<span class="cena liczba" style="margin:0">${niepewna(i) ? '<span class="nd-od">od</span> ' : ''}${gr(c.szt[i])}</span><span class="meta">za szt., razem ${gr(c.szt[i] * q)}</span>${r > 0 ? `<span class="roznica">−${gr(r)}/szt. w koszyku</span>` : ''}</div>
      <ul class="nd-nadruki" aria-label="Nadruki: ${esc(p.nazwa)}">${p.sloty.map((_, s) => nadruk(`${i}-${s}`)).join('')}</ul>
      ${p.sloty.map((_, s) => zmywarkaHtml(`${i}-${s}`)).join('')}
      <div class="nd-czynnosci">${p.miejsca.length > p.sloty.length ? `<button type="button" class="link-przycisk" data-makieta="W sklepie wybierzesz tu drugie miejsce na tym samym produkcie, a cena od razu się przeliczy.">Dodaj nadruk w innym miejscu</button>` : ''}<button type="button" class="link-przycisk" data-zabierz="${i}" aria-label="Usuń z koszyka: ${esc(p.nazwa)}">Usuń z koszyka</button></div>
    </article>`; }).join('');
  el.querySelectorAll('[data-ile]').forEach((x) => x.addEventListener('change', () => {
    const i = Number(x.dataset.ile);
    if (x.value === 'inna') { x.value = nakladNr(S, i); notkaMakiety('W sklepie wpiszesz dowolną liczbę sztuk. Makieta ma ceny policzone dla czterech.'); return; }
    S.naklady[i] = Number(x.value); N.zapisz(S); wszystko(); document.getElementById(x.id).focus();
  }));
  podepnijZmywarke(el);
  el.querySelectorAll('[data-zabierz]').forEach((b) => b.addEventListener('click', () => { const i = Number(b.dataset.zabierz); zCofnieciem(() => `${D.pozycje[i].nazwa}: usunięte z koszyka.`, () => S.usuniete.push(i)); }));
}

// ── Podsumowanie ────────────────────────────────────────
const ustawiony = (x) => x === 'gotowy' || x === 'ryzyko';
function suma(c) {
  const pusty = S.usuniete.length === D.pozycje.length;
  document.getElementById('suma').hidden = document.getElementById('pasek').hidden = pusty; document.body.classList.toggle('z-paskiem', !pusty);
  if (pusty) { document.getElementById('sprawdzenie').hidden = true; return; }
  document.getElementById('pasek').classList.toggle('schowany', widacSume);
  const N_ = numery(S), zlote = c.suma / 100, poziom = PROGI.filter((p) => zlote >= p).length - 1, brakuje = PROGI[poziom + 1] ? PROGI[poziom + 1] - zlote : 0;
  const stany = N_.map((nr) => wynik(S, nr).stan), ile = (f) => stany.filter(f).length, gotowe = ile(ustawiony), zle = ile((x) => x === 'zle'), bez = ile((x) => x === 'brak'), od = bez || zle;
  const nast = N_.find((nr, k) => stany[k] === 'zle') ?? N_.find((nr, k) => !ustawiony(stany[k])), zostalo = N_.length - gotowe, mycie = N_.find((nr) => { const z = N.zmywarka(S, nr); return z && !z.recznie; });
  document.getElementById('suma').innerHTML = `<h2 id="t-suma" class="meta" style="font-weight:600;color:var(--grafit)">Razem netto</h2>
    <div class="suma liczba">${od ? '<span class="nd-od">od</span> ' : ''}${gr(c.suma)}</div>
    ${od ? `<p class="meta nd-dopoki">${bez ? 'Dopóki nie ma logo, liczymy nadruk w 1 kolorze. Po jego dodaniu cena może się zmienić.' : 'Nadruk do poprawki liczymy na razie w 1 kolorze. Z właściwym plikiem cena może się zmienić.'}</p>` : ''}
    <div class="meta">${D.transport ? `Dostawa: ${gr(D.transport)}. Przygotowanie druku jest w cenie.` : 'Dostawa i przygotowanie druku są w cenie.'} Z VAT 23%: ${od ? 'od ' : ''}<span class="liczba">${gr(Math.round(c.suma * 1.23))}</span>.</div>
    ${c.osobno > c.suma ? `<div class="uwaga" style="margin-top:16px"><strong>Razem taniej o ${gr(c.osobno - c.suma)}</strong> niż te same pozycje kupione osobno.</div>` : ''}
    <div class="skala" aria-label="Poziom cenowy koszyka">
      <div class="skala-pola">${PROGI.map((_, i) => `<span class="${i <= poziom ? 'pelne' : ''}" style="${i <= poziom ? `background:${TINT[i]}` : ''}"></span>`).join('')}
        <i class="kropla" style="left:calc(${(poziom + (PROGI[poziom + 1] ? Math.min(0.9, Math.max(0.1, (zlote - PROGI[poziom]) / (PROGI[poziom + 1] - PROGI[poziom]))) : 0.5)) * 20}% - 8px)" aria-hidden="true"></i></div>
      <div class="skala-podpisy liczba">${PROGI.map((p) => `<span>${p ? new Intl.NumberFormat('pl-PL').format(p / 1000) + ' tys.' : 'start'}</span>`).join('')}</div>
    </div>
    <p class="meta">${brakuje ? `Dołóż jeszcze <strong class="liczba" style="color:var(--grafit)">${zl(brakuje)}</strong>, a spadną ceny wszystkich pozycji.` : 'Masz już najniższe ceny.'}</p>
    ${N_.length ? `<div class="nd-postep"><div class="nd-kreski" aria-hidden="true">${stany.map((x) => `<i class="s-${x}"></i>`).join('')}</div>
      <p><strong>${zostalo ? `Nadruki ustawione: ${gotowe} z ${N_.length}` : 'Wszystkie nadruki ustawione'}</strong>${zle ? `<span class="nd-nie">${zle} ${odmiana(zle, 'wymaga', 'wymagają', 'wymaga')} poprawki</span>` : ''}${mycie ? `<a class="nd-decyzja" href="#zmywarka-${mycie}">Do decyzji: mycie w zmywarce</a>` : ''}</p>
      ${zostalo ? `<a class="nd-maly mocny" href="${S.kolejnosc.length ? `edytor.html?n=${nast}` : '#loga'}">${S.kolejnosc.length ? 'Ustaw następny' : 'Dodaj logo'}</a>` : '<button type="button" class="nd-maly" data-makieta="W sklepie zobaczysz tu swoje nadruki. Makieta pokazuje gotowy przykład na butelce." data-link="wizualizacja.html|Otwórz przykład">Zobacz wizualizację do akceptacji</button>'}</div>` : ''}
    <button class="przycisk" type="button" style="width:100%;margin-top:16px" data-makieta="${esc(PDF)}">Poproś o ofertę PDF</button>
    <p class="meta" style="margin:8px 0 0">To jeszcze nie zamówienie. ${zostalo ? 'Ofertę dostaniesz także teraz, a nadruki dokończysz później.' : 'Dostaniesz PDF z cenami, a zamówienie potwierdzisz osobno.'}</p>
    <button class="link-przycisk nd-sprawdz" type="button" id="sprawdz" aria-expanded="false" aria-controls="sprawdzenie">Sprawdź i zoptymalizuj mój koszyk</button>
    <div class="opiekun"><span class="awatar" aria-hidden="true" style="width:40px;height:40px"></span><span>Nietypowe zamówienie? <button type="button" class="link-przycisk" data-makieta="W sklepie otworzy się krótka wiadomość do opiekuna, z dołączonym tym koszykiem.">Napisz do opiekuna</button></span></div>`;
  document.getElementById('pasek').innerHTML = `<div class="nd-pasek"><span class="cena liczba">${od ? 'od ' : ''}${gr(c.suma)}</span><span class="meta">netto, ${zostalo ? `<a href="${S.kolejnosc.length ? `edytor.html?n=${nast}` : '#loga'}">${S.kolejnosc.length ? `ustawione ${gotowe} z ${N_.length}` : 'dodaj logo'}</a>` : 'nadruki ustawione'}</span></div><a class="przycisk" href="#t-suma" data-makieta="${esc(PDF)}">Poproś o ofertę</a>`;
  document.getElementById('sprawdz').addEventListener('click', () => pokazSprawdzenie(true));
}
/** Na telefonie pasek z ceną znika, gdy widać podsumowanie: dwa przyciski „Poproś o ofertę” naraz tylko mylą. */
let widacSume = false;
new IntersectionObserver(([e]) => { widacSume = e.isIntersecting; document.getElementById('pasek').classList.toggle('schowany', widacSume); }, { rootMargin: '0px 0px -72px 0px' }).observe(document.getElementById('suma'));
function wszystko() { const c = ceny(S); odswiezLicznik(); loga(); pozycje(c); suma(c); if (!document.getElementById('sprawdzenie').hidden) pokazSprawdzenie(false); }

/* ── Sprawdź i zoptymalizuj: wszystko, co klient powinien wiedzieć przed zamówieniem (to samo trafia do oferty PDF) ── */
const ikona = (poziom) => `<span class="znak-${poziom}" aria-hidden="true">${{ uwaga: '!', czeka: '?', info: '+', ok: '✓' }[poziom]}</span>`;
function sprawdzenie() {
  const pkt = [], zlote = ceny(S).suma / 100, prog = PROGI.find((x) => x > zlote), stan = (x) => numery(S).filter((nr) => wynik(S, nr).stan === x), bez = stan('brak'), auto = stan('auto');
  if (bez.length) pkt.push({ poziom: 'uwaga', tytul: `${bez.length} ${odmiana(bez.length, 'nadruk nie ma', 'nadruki nie mają', 'nadruków nie ma')} logo`, tresc: 'Bez niego nie ruszymy z drukiem, a cena jest orientacyjna.', dalej: `<a class="nd-maly mocny" href="${S.kolejnosc.length ? `edytor.html?n=${bez[0]}` : '#loga'}">${S.kolejnosc.length ? 'Wybierz logo' : 'Dodaj logo'}</a>` });
  if (auto.length) pkt.push({ poziom: 'czeka', tytul: `${auto.length} ${odmiana(auto.length, 'nadruk', 'nadruki', 'nadruków')} do ustawienia`, tresc: 'Logo ustawiliśmy na środku pola. Zobacz, czy stoi tam, gdzie chcesz, i zapisz.', dalej: `<a class="nd-maly" href="edytor.html?n=${auto[0]}">Ustaw po kolei</a>` });
  for (const nr of numery(S)) {
    const { i, poz } = czesci(nr), { o, t, m, stan } = wynik(S, nr), gdzie = `${poz.nazwa}, ${m.nazwa.toLowerCase()}`;
    if (stan === 'zle') pkt.push({ poziom: 'uwaga', tytul: gdzie, tresc: o.zle[0].tekst, dalej: `<a class="nd-maly mocny" href="edytor.html?n=${nr}">Popraw nadruk</a>` });
    else for (const x of o.ryzyko) pkt.push({ poziom: 'uwaga', tytul: gdzie, tresc: x.tekst, dalej: `<a class="nd-maly" href="edytor.html?n=${nr}">Otwórz nadruk</a>` });
    const z = N.zmywarka(S, nr);
    if (z) pkt.push(z.recznie ? { poziom: 'ok', id: nr, tytul: `${poz.nazwa}: mycie ręczne`, tresc: 'Taka jest Twoja decyzja. Dopiszemy ją do oferty.', dalej: `<button type="button" class="link-przycisk" data-recznie="${nr}" data-wybor="nie">Zmień decyzję</button>` } : { poziom: 'uwaga', id: nr, tytul: `${poz.nazwa}: nadruk nie do zmywarki`, tresc: z.tekst, dalej: zmywarkaHtml(nr, true) });
  }
  if (prog) pkt.push({ poziom: 'info', tytul: `Do niższych cen brakuje ${zl(prog - zlote)}`, tresc: 'Po dołożeniu tej kwoty stanieją wszystkie pozycje, także te, które już tu są.' });
  return pkt;
}
/** Najwyżej trzy konkretne oszczędności: większy nakład, gdy dodatkowe sztuki są dużo tańsze, albo tańsza technika, którą ten plik przejdzie bez uwag. */
function oszczednosci() {
  const c = ceny(S), wynikowe = [];
  D.pozycje.forEach((poz, i) => {
    if (S.usuniete.includes(i) || niepewna(i)) return;
    const q = nakladNr(S, i), wiecej = poz.naklady[poz.naklady.indexOf(q) + 1], naj = [];
    if (wiecej) {
      const doplata = ceny({ ...S, naklady: { ...S.naklady, [i]: wiecej } }).suma - c.suma, kazda = Math.round(doplata / (wiecej - q));
      if (doplata > 0 && kazda < c.szt[i] * 0.6) naj.push({ zysk: (c.szt[i] - kazda) * (wiecej - q), tytul: `${poz.nazwa}: ${szt(wiecej)} zamiast ${q}`, tresc: `Do całego koszyka dopłacasz ${gr(doplata)}. Wychodzi ${gr(kazda)} za każdą dodatkową sztukę, a teraz płacisz ${gr(c.szt[i])}.`, napis: `Zmień na ${szt(wiecej)}`, zmien: () => { S.naklady[i] = wiecej; } });
    }
    if (poz.sloty.length === 1) {
      const nr = `${i}-0`, { p, t } = wynik(S, nr), n = S.nadruki[nr];
      for (const [k, m] of poz.miejsca.entries()) for (const x of m.techniki) {
        if (x.nazwa === t.nazwa || (t.ostrz?.some((o) => o.poziom === 'info') && x.ostrz?.some((o) => o.poziom === 'uwaga'))) continue;
        const zaDuzo = p.kolory?.length > 1 && x.maxKolory === 1 && x.klasa === 'farby', kol = zaDuzo ? p.kolory.find((y) => !N.slabeKolory(p, x, m).includes(y)) : null, p2 = kol ? N.jednymKolorem(p, kol) : p, id = kol ? `${n.plik}-${kol.hex.slice(1)}` : n.plik;
        const zm = { m: k, t: x.id, plik: id, ...N.wstaw(p2, m, 0, x) }, o = N.sprawdz(p2, x, m, zm.szer); if (o.zle.length || o.ryzyko.length) continue;
        const zysk = c.suma - ceny({ ...S, pliki: { ...S.pliki, [id]: p2 } }, { [nr]: zm }).suma;
        if (zysk >= 5000 && zysk >= c.szt[i] * q * 0.1) naj.push({ zysk, tytul: `${poz.nazwa}: taniej o ${gr(zysk)}`, tresc: `${x.nazwa}, ${malaLitera(m.nazwa)}, zamiast: ${malaLitera(t.nazwa)}.${kol ? ` Logo wydrukujemy wtedy w jednym kolorze: ${kol.nazwa}.` : x.klasa === 'bezFarby' ? ' Logo będzie w kolorze materiału, bez farby.' : ''}${zm.szer < n.szer * 0.8 ? ` Będzie też mniejsze: ${mmk(zm.szer)} mm szerokości, a teraz ma ${mmk(n.szer)} mm.` : ''}`, napis: 'Zmień technikę', zmien: () => { if (!S.pliki[id]) { S.pliki[id] = p2; S.kolejnosc.push(id); } Object.assign(S.nadruki[nr], zm, { stan: 'auto' }); } });
      }
    }
    if (naj.length) wynikowe.push(naj.sort((a, b) => b.zysk - a.zysk)[0]);
  });
  return wynikowe.sort((a, b) => b.zysk - a.zysk).slice(0, 3);
}
function pokazSprawdzenie(skup) {
  const el = document.getElementById('sprawdzenie'), pkt = sprawdzenie(), taniej = oszczednosci(), uwag = pkt.filter((x) => ['uwaga', 'czeka'].includes(x.poziom)).length;
  el.innerHTML = `<h2 class="h2" id="t-sprawdzenie" tabindex="-1">Sprawdzenie koszyka</h2>
    <p class="meta">${uwag ? 'Zanim zamówisz, przejdź te punkty. Trafią też do oferty PDF.' : 'Wszystko gotowe. Te ustalenia dopiszemy do oferty PDF.'}</p>
    <ul class="sprawdzenie-lista">${pkt.map((x) => `<li class="punkt-${x.poziom}"${x.id ? ` id="sp-${x.id}"` : ''}>${ikona(x.poziom)}<div><strong>${esc(x.tytul)}</strong><p>${esc(x.tresc)}</p>${x.dalej ? `<div class="nd-dalej">${x.dalej}</div>` : ''}</div></li>`).join('')}</ul>
    ${taniej.length ? `<h3 class="h3 nd-taniej">Co może się opłacić</h3><ul class="sprawdzenie-lista">${taniej.map((x, k) => `<li class="punkt-info">${ikona('info')}<div><strong>${esc(x.tytul)}</strong><p>${esc(x.tresc)}</p><div class="nd-dalej"><button type="button" class="nd-maly" data-taniej="${k}">${x.napis}</button></div></div></li>`).join('')}</ul>` : ''}`;
  el.querySelectorAll('[data-taniej]').forEach((b) => b.addEventListener('click', () => { const x = taniej[b.dataset.taniej]; bezSkoku('#t-sprawdzenie', () => zCofnieciem(() => `${x.napis === 'Zmień technikę' ? 'Technika zmieniona' : 'Liczba sztuk zmieniona'}. Koszyk po zmianie: ${gr(ceny(S).suma)} netto.`, x.zmien)); document.getElementById('t-sprawdzenie').focus({ preventScroll: true }); }));
  el.hidden = false;
  document.getElementById('sprawdz').setAttribute('aria-expanded', 'true');
  podepnijZmywarke(el);
  if (skup) document.getElementById('t-sprawdzenie').focus();
}

/* Link do cudzego koszyka: krótkie pytanie, zanim zastąpi on koszyk z tej przeglądarki (silnik: GET /k/<token>). */
function cudzyKoszyk() {
  const razem = D.pozycje.length;
  document.getElementById('tresc').innerHTML = `<div class="kontener nd-chipy">${wybor}</div><div class="kontener nd-cudzy"><section aria-labelledby="t-cudzy">
    <h1 class="h1" id="t-cudzy">Ten link otwiera inny koszyk</h1>
    <p>Masz już swój koszyk w tej przeglądarce, a w nim ${razem} ${odmiana(razem, 'produkt', 'produkty', 'produktów')}. Nie zginie: w tej przeglądarce wrócisz do niego jednym przyciskiem. Na innym komputerze otworzy go tylko Twój link.</p>
    <p><button type="button" class="nd-maly" data-makieta="W sklepie link do Twojego koszyka trafi do schowka.">Skopiuj link do mojego koszyka</button></p>
    <p class="meta">W tamtym koszyku zobaczysz wgrane logo i możesz wszystko zmienić, tak samo jak jego autor.</p>
    <div class="nd-akcje"><a class="przycisk" href="koszyk.html?stan=praca" id="otworz-tamten">Otwórz tamten koszyk</a><a class="przycisk drugi" href="koszyk.html">Zostaję przy swoim</a></div></section></div>`;
  document.getElementById('otworz-tamten').addEventListener('click', () => { try { sessionStorage.setItem('pd-moj-koszyk', JSON.stringify(S)); } catch { /* bez powrotu */ } });
}
wszystko();
if (zadany === 'strona') { document.getElementById('url').value = 'podlipa.pl'; szukaj('podlipa.pl'); }
if (location.hash.startsWith('#n-')) {
  // kroje i zdjęcia dochodzą po chwili i przesuwają stronę, więc celujemy ponownie, dopóki klient sam nie ruszy
  history.scrollRestoration = 'manual';
  let ruszyl = false; for (const z of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(z, () => { ruszyl = true; }, { once: true, passive: true });
  const cel = () => { if (!ruszyl) document.querySelector(location.hash)?.scrollIntoView({ block: 'center', behavior: 'instant' }); };
  cel(); document.fonts?.ready.then(cel); addEventListener('load', () => { cel(); setTimeout(cel, 300); });
  const wysokosc = new ResizeObserver(cel); wysokosc.observe(document.getElementById('tresc')); setTimeout(() => wysokosc.disconnect(), 5000);
}
// otwarcie decyzji o zmywarce z podsumowania
document.addEventListener('click', (e) => { const a = e.target.closest('.nd-decyzja'); if (!a) return; e.preventDefault(); const d = document.querySelector(a.hash); d.open = true; d.scrollIntoView({ block: 'center' }); d.querySelector('summary').focus({ preventScroll: true }); });
N.pokazNotke();
}

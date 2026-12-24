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

/* ── Koszyk z nadrukami (projekt B1, etapy 3 i 4) ───────────────────────────────────────────────
   Dane: dane/koszyk-nadruki.json (ceny z silnika). Stan nadruków w pamięci karty, wspólny z edytorem (assets/nadruk.js).
   Farby przy pliku i pytania o kolor rysuje assets/karta-farb.js, ten sam moduł co w edytorze.
   ?stan=… – sytuacje do obejrzenia w makiecie, lista STANY niżej. */
async function koszykZNadrukami() {
const N = await import('./nadruk.js'), { kartaFarb, naKoszyk, adresElementu } = await import('./karta-farb.js'), { wepnij } = await import('./kreator-koszyk.js');
const { D, ZNAK, WZORY, nazwaPliku, mmk, numery, nakladNr, czesci, wynik, ceny, kadr, miniatura, opisPliku, wstawWszedzie, prop, wypalany } = N;
const STANY = [['praca', 'Koszyk w trakcie'], ['pierwszy', 'Pierwsze wejście, bez logo'], ['strona', 'Logo ze strony www'], ['cudzy', 'Link do cudzego koszyka'],
  ['jak', 'Jak zdobimy?', 'Trzy drogi do nadruku. Wybierz jedną, a potem cofnij się przez „Zmień”. Możesz też od razu dodać logo: kafelki zostaną, a w koszyku będzie samo logo.'],
  ['projekt', 'Mam gotowy projekt', 'Klikaj po kolei przykładowe pliki i czytaj, co sklep o nich mówi. Szablony naprawdę się pobierają, w skali 1:1.']];
/** Etap 4: sytuacje z kolorami i podpowiedź, co w nich obejrzeć (tylko w makiecie). */
const KOLORY = [
  ['roznica', 'Farba wyraźnie inna', 'Limonkowy liść nie ma dobrej farby. Kliknij „Zdecyduj” przy pliku i sprawdź, co można zrobić.'],
  ['para', 'Dwa kolory, jedna farba', 'Rdzawy i pomarańczowy mają tę samą najbliższą farbę. Kliknij „Zdecyduj” i zobacz, ile zostaje w koszyku.'],
  ['numer', 'Farba zapisana w pliku', 'W starym pliku została farba sprzed zmiany koloru. Kliknij „Zdecyduj” i wybierz, która ma rację.'],
  ['mniej', 'Za dużo farb', 'Logo ma trzy kolory, a kubek i folia przyjmą jeden. Otwórz „Popraw” przy kubku i wybierz wersję jedną farbą.'],
  ['biel', 'Białe logo i białe części', 'Białe logo na białej butelce ma blokadę. Otwórz „Popraw”: pomoże ciemniejsza farba albo inny kolor butelki.'],
  ['tlo', 'Logo z białym tłem', 'Oba pliki mają białe tło. Kliknij „Zdecyduj” i porównaj wersje na produkcie.'],
  ['dwa', 'Dwa logo w jednym pliku', 'W pliku są dwie wersje znaku. Kliknij „Wybierz logo” i porównaj je na produktach.'],
  ['brak', 'Bez wzornika farb', 'Tak wygląda sklep przed zakupem licencji. Logo i ceny działają, na farby z numerami trzeba poczekać.'],
  ['awaria', 'Wzornik chwilowo nie działa', 'Poczekaj ok. 12 sekund. Farby dopiszą się same, bez odświeżania strony.'],
];
const zadany = new URLSearchParams(location.search).get('stan');
let S = N.wczytaj();
if (zadany && [...STANY, ...KOLORY].some(([k]) => k === zadany)) {
  S = N.stanPoczatkowy({ strona: 'pierwszy', cudzy: 'praca', jak: 'pierwszy', projekt: 'pierwszy' }[zadany] ?? zadany); if (zadany === 'jak' || zadany === 'projekt') S.tryb = zadany; N.zapisz(S);
  for (const k of ['pd-sposoby', 'pd-pomysly', 'pd-sposob', ...(['jak', 'projekt', 'pierwszy'].includes(zadany) ? ['pd-kreator', 'pd-bez-blizniaka'] : [])]) sessionStorage.removeItem(k); if (zadany === 'projekt') sessionStorage.setItem('pd-sposob', 'projekt');
  if (zadany !== 'cudzy') history.replaceState(null, '', 'koszyk.html');
}
const tryb = zadany ?? S.tryb;
const gr = (x) => zl(x / 100);
const plusMinus = (x) => `${x > 0 ? '+' : '−'}${gr(Math.abs(x))}`;
const malaLitera = (x) => x[0].toLowerCase() + x.slice(1), wielka = (x) => x[0].toUpperCase() + x.slice(1);
const ileFarba = (n) => (n === 1 ? '1 farbą' : `najwyżej ${n} farbami`);
const nadrukow = (n) => `${n} ${odmiana(n, 'nadruku', 'nadrukach', 'nadrukach')}`;
const PDF = 'W sklepie od razu dostaniesz ofertę PDF z datą, do której ceny są ważne. Znajdziesz w niej też wszystkie uwagi ze sprawdzenia koszyka. Kopia trafi do opiekuna w agencji.';
const chipy = (lista) => lista.map(([k, t]) => `<a href="koszyk.html?stan=${k}"${k === tryb ? ' aria-current="page"' : ''}>${t}</a>`).join(''), podpowiedz = [...STANY, ...KOLORY].find(([k]) => k === tryb)?.[2];
const wybor = `<nav class="wz-przypadki" aria-label="Sytuacje do obejrzenia (tylko w makiecie)">${chipy(STANY)}</nav><nav class="wz-przypadki fk-przypadki" aria-label="Sytuacje z kolorami (tylko w makiecie)"><span>Kolory:</span>${chipy(KOLORY)}</nav>${podpowiedz ? `<p class="fk-podpowiedz"><strong>Co tu obejrzeć:</strong> ${podpowiedz}</p>` : ''}`;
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
const KR = wepnij({ S: () => S, wszystko, zCofnieciem }); // trzy drogi zdobienia: kafelki, kreator, gotowy projekt
document.getElementById('do-mojego')?.addEventListener('click', () => { S = N.ubierz(JSON.parse(sessionStorage.getItem('pd-moj-koszyk'))); sessionStorage.removeItem('pd-moj-koszyk'); N.zapisz(S); N.zostawNotke('To znowu Twój koszyk. Tamten otworzysz z linku.'); location.href = 'koszyk.html'; });
document.getElementById('kopiuj').addEventListener('click', () => notkaMakiety('W sklepie link trafi do schowka. Kto go ma, może zmieniać ten koszyk, więc wysyłaj go tylko swoim.'));

// ── Farby: wspólny moduł z edytorem ─────────────────────
const FK = kartaFarb({
  S: () => S, nr: null, naKolei: (id) => naKolei().q?.id === id,
  zmien: (tekst, fn, skup) => { const bylo = ceny(S).suma; bezSkoku(skup, () => zCofnieciem(() => { const r = ceny(S).suma - bylo; return `${tekst()}${r ? ` ${wielka(naKoszyk(r))}.` : ''}`; }, () => fn(S), skup)); skupNa(skup); },
  odswiez: (skup, doNiej = false) => { const g = () => (doNiej ? null : document.querySelector(skup)?.getBoundingClientRect().top), przed = g(); loga(); const po = g(), el = document.querySelector(skup); if (przed != null && po != null) scrollBy({ top: po - przed, behavior: 'instant' }); if (doNiej) (el?.closest('.fk-kolor') ?? el)?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); skupNa(skup); },
});
/** Najbliższa sprawa w koszyku. Tylko ona dostaje ciemny przycisk: przy samym nadruku albo pliku i drugi raz w podsumowaniu. Pytania o logo idą pierwsze, bo jedna odpowiedź załatwia kilka nadruków. */
function naKolei() {
  const w = numery(S), stan = (nr) => wynik(S, nr).stan, z = N.coZostalo(S), znajdz = (typ, nr) => (nr ? { typ, nr } : null);
  const droga = KR.naKolei(); if (droga) return droga;
  if (!S.kolejnosc.length && w.some((nr) => !S.nadruki[nr].plik)) return { typ: 'logo' };
  if (z.pytania.length) return { typ: 'pytanie', q: z.pytania[0], ile: z.pytania.length };
  return znajdz('nadruk', w.find((nr) => stan(nr) === 'zle') ?? w.find((nr) => !ustawiony(stan(nr)))) ?? znajdz('zmywarka', w.find((nr) => { const y = N.zmywarka(S, nr); return y && !y.recznie; })) ?? znajdz('niepewne', z.niepewne[0]) ?? (z.czeka.length ? { typ: 'wzornik' } : { typ: 'gotowe' });
}
/* Wzornik wrócił: dopisujemy farby, a klient nie traci wpisanego adresu, otwartych wyjaśnień, miejsca klawiatury ani „Cofnij”. */
if (S.zrodlo === 'awaria') setTimeout(() => {
  const url = document.getElementById('url').value, q = adresElementu(document.activeElement), otwarte = [...document.querySelectorAll('.nd-zmywarka[open]')].map((x) => x.id), notka = document.getElementById('notka-makiety');
  N.wzornikWrocil(S); N.zapisz(S);
  bezSkoku(q ?? '#pozycje', () => { wszystko(); document.getElementById('url').value = url; for (const x of otwarte) document.getElementById(x)?.setAttribute('open', ''); });
  if (q) document.querySelector(q)?.focus({ preventScroll: true });
  if (!(notka?.classList.contains('widoczna') && notka.querySelector('.toast-akcja'))) notkaMakiety('Farby już dobrane. Ceny bez zmian.');
}, 12000);

/** Klawiatura zostaje tam, gdzie klient pracował; gdy tego miejsca już nie ma – przy nagłówku półki. */
function skupNa(q) { (document.querySelector(q) ?? document.getElementById('t-loga'))?.focus({ preventScroll: true }); }
// Wstecz w przeglądarce odtwarza starą stronę z pamięci, a w edytorze mogło się już wszystko zmienić.
addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });

// ── Półka z logo ────────────────────────────────────────
let szukanie = null; // { komunikat, propozycje } albo { trwa }
let pytanie = null;  // plik, o którego usunięcie pytamy
const uzyte = (id) => numery(S).filter((nr) => S.nadruki[nr].plik === id).length;
function polka(id) {
  const p = S.pliki[id], u = uzyte(id);
  if (pytanie === id) return `<li class="nd-pytanie">${miniatura(p)}<div><strong>Usunąć ten plik?</strong><span class="meta">Jest w ${nadrukow(u)}. Zostaną bez logo.</span><span class="nd-tak-nie"><button type="button" class="nd-maly mocny" data-tak="${id}">Usuń</button><button type="button" class="nd-maly" id="zostaw">Zostaw</button></span></div></li>`;
  return `<li>${miniatura(p)}<div><strong>${nazwaPliku(p.nazwa)}</strong><span class="meta">${opisPliku(p)}</span><span class="meta">${u ? `w ${nadrukow(u)}` : 'jeszcze nieużyty'}</span></div>${FK.przyPliku(id)}<button type="button" class="nd-usun" data-usun="${id}" aria-label="Usuń plik ${esc(p.nazwa)}">${ZNAK.zle}</button></li>${FK.U.plik === id ? `<li class="nd-karta">${FK.karta()}</li>` : ''}`;
}
function loga() {
  const pusto = !S.kolejnosc.length;
  document.getElementById('loga').innerHTML = `<h2 class="h2" id="t-loga" tabindex="-1">${pusto ? 'Zacznij od logo' : 'Twoje logo'}</h2>
    <p class="meta">${pusto ? 'Dodaj je raz. Samo wskoczy na wszystkie produkty w koszyku, na środek pola i w rozsądnym rozmiarze. Potem poprawisz, co zechcesz.' : 'Nowe logo dodamy od razu do produktów, które jeszcze żadnego nie mają.'}</p>
    ${pusto ? '' : `<ul class="nd-polka">${S.kolejnosc.map(polka).join('')}</ul>${FK.brakWzornika()}${FK.stopka()}`}
    <div class="nd-dodawanie">
      <label class="nd-zrzut" id="zrzut">${ZNAK.plus}<span><strong>Wybierz plik z logo</strong><span class="meta"><span class="nd-mysz">albo upuść go tutaj. </span>SVG do 5 MB, PNG lub JPG do 25 MB. Masz logo w PDF, CDR albo w pliku z Illustratora? Poproś o SVG osobę, która je projektowała.</span></span><input type="file" class="ukryte" accept=".svg,.png,.jpg,.jpeg" id="plik"></label>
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
  document.querySelectorAll('[data-propozycja]').forEach((b) => b.addEventListener('click', () => { const id = b.dataset.propozycja; szukanie = null; if (S.pliki[id]) juzJest(id); else dodaj(id, { ...WZORY[id] }); }));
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
/** Ta sama grafika wybrana drugi raz: zostaje plik z półki razem z farbami klienta. */
function juzJest(id) { const ile = wstawWszedzie(S, id); N.zapisz(S); wszystko(); skupNa('#t-loga'); notkaMakiety(`To logo już masz, Twoje farby zostają.${ile ? ` Dodaliśmy je do ${ile} ${odmiana(ile, 'nadruku', 'nadruków', 'nadruków')}, które były bez logo.` : ''}`); }
function dodaj(id, p) {
  const bylo = ceny(S).suma;
  N.dodajPlik(S, id, p);
  const ile = wstawWszedzie(S, id), roznica = ceny(S).suma - bylo;
  if (!N.zapisz(S)) { delete S.pliki[id]; S = N.wczytaj(); wszystko(); notkaMakiety('Makieta nie ma już miejsca na kolejne pliki. Usuń któryś i spróbuj ponownie.'); return; }
  wszystko();
  notkaMakiety(!ile ? 'Logo dodane. Wybierzesz je w edytorze nadruku.' : `Logo jest już w ${nadrukow(ile)}.${roznica ? ` ${wielka(naKoszyk(roznica))} netto${p.kolory?.length > 1 ? `, bo logo ma ${N.ileKolorow(p.kolory.length)}` : ''}.` : ''} Zajrzyj do każdego przed zamówieniem.`);
}
/** Zmiana, którą da się cofnąć z notki. `wroc` – gdy zmiana zabiera miejsce, w którym stała klawiatura: staje ona na „Cofnij”, a potem wraca tam, gdzie wskaże `wroc`. */
function zCofnieciem(tekst, zmien, skup = null, wroc = null) {
  const kopia = JSON.stringify(S);
  zmien(); N.zapisz(S); wszystko();
  notkaMakiety(tekst(), null, ['Cofnij', () => { S = N.doCofniecia(S, kopia); N.zapisz(S); wszystko(); if (skup) skupNa(skup); else wroc?.(); }, ...(wroc ? [wroc] : [])]);
}
/** Zmiana bez „Cofnij”: starsza notka znika, bo cofnięcie zabrałoby i tę zmianę. */
function bezCofania() { N.zapisz(S); document.getElementById('notka-makiety')?.classList.remove('widoczna'); wszystko(); }
function usun(id) {
  const u = uzyte(id); pytanie = null;
  zCofnieciem(() => (u ? `Plik usunięty. Nadruki bez logo: ${u}.` : 'Plik usunięty.'), () => {
    S.kolejnosc = S.kolejnosc.filter((x) => x !== id);
    for (const n of Object.values(S.nadruki)) if (n.plik === id) { Object.assign(n, { plik: null, stan: 'brak' }); delete n.wyjatek; delete n.ksztalt; delete n.biel; }
    delete S.pliki[id]; if (FK.U.plik === id) FK.U.plik = null;
  }, '#t-loga'); skupNa('#t-loga');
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
  return wLiscie ? srodek : `<details class="nd-zmywarka" id="zmywarka-${nr}"><summary>${ZNAK.ryzyko}<span>Nadruk nie do zmywarki</span><b class="nd-maly">Zdecyduj</b></summary><p>${esc(z.tekst)}</p>${srodek}</details>`;
}
function podepnijZmywarke(el) {
  const lista = el.id === 'sprawdzenie'; // decyzja podjęta na liście zostawia klienta na liście
  el.querySelectorAll('[data-wypalany]').forEach((b) => b.addEventListener('click', () => { const nr = b.dataset.wypalany, w = wypalany(S, nr), cel = lista ? '#t-sprawdzenie' : `#n-${nr}`; bezSkoku(cel, () => zCofnieciem(() => `Zmienione: ${malaLitera(w.technika)}, ${malaLitera(w.miejsce)}.`, () => Object.assign(S.nadruki[nr], w.zmiana, S.nadruki[nr].plik ? { stan: 'auto' } : {}))); document.querySelector(lista ? cel : `${cel} .nd-maly`).focus({ preventScroll: true }); }));
  el.querySelectorAll('[data-recznie]').forEach((b) => b.addEventListener('click', () => { const nr = b.dataset.recznie; if (b.dataset.wybor) delete S.nadruki[nr].recznie; else S.nadruki[nr].recznie = S.nadruki[nr].t; bezSkoku(lista ? `#sp-${nr}` : `#n-${nr}`, bezCofania); if (lista) document.querySelector(`#sp-${nr} button`).focus({ preventScroll: true }); else if (b.dataset.wybor) { const d = document.getElementById(`zmywarka-${nr}`); d.open = true; d.querySelector('summary').focus({ preventScroll: true }); } else document.querySelector(`#pozycje [data-recznie="${nr}"]`)?.focus({ preventScroll: true }); }));
}
// ── Pozycje ─────────────────────────────────────────────
const OPIS = { gotowy: ['ok', 'Ustawiony'], ryzyko: ['ryzyko', 'Ustawiony, ale '], auto: ['', 'Do ustawienia'], zle: ['zle', ''], brak: ['', 'Bez logo'] };
function nadruk(nr) {
  const { n, p, m, t, o, r, stan } = wynik(S, nr), { poz } = czesci(nr), [znak, opis] = OPIS[stan], q = N.pytanieNadruku(S, nr);
  const farby = q?.typ === 'znak' || r.nic || (r.z === 'numery' && !r.mapa) ? '' : N.opisFarb(r, o.kolory), probki = r.farby.map((f) => `<i style="background:${f.hex}"></i>`).join('');
  const tekst = stan === 'zle' ? ({ technika: 'Ten plik to zwykły obrazek, a tu potrzebny jest SVG', kolory: r.z === 'folia' ? `Folia ma jeden kolor, a logo ${p?.kolory?.length}` : p?.farbaNie ? (m.maPelny ? 'To logo wejdzie tylko w pełnym kolorze' : { przejscie: 'Logo ma przejście kolorów, a farba go nie odda', przezrocze: 'Logo ma półprzezroczyste części, a farba kryje' }[p.farbaNie] ?? 'Logo ma za dużo kolorów na farbę') : `Ta technika drukuje ${ileFarba(t.maxKolory)}, a logo potrzebuje ${o.kolory}`, bialy: 'Biały nadruk na białym produkcie', nic: 'W tej wersji nic się nie wydrukuje', rozmiar: 'W tym rozmiarze wyjdzie nieostro', plik: 'Plik wymaga poprawki' })[o.zle[0].kod] : stan === 'ryzyko' ? opis + o.ryzyko[0].krotko : stan === 'auto' && o.ryzyko.length ? `${opis}: ${o.ryzyko[0].krotko}` : opis;
  // jeden stan na nadruk, od najważniejszego: błąd, decyzja klienta, brak sprzedaży, ryzyko; reszta jest w edytorze i w „Sprawdzeniu koszyka”
  const czeka = N.czekaNaNumer(S, nr), [ikonaStanu, slowo] = stan === 'zle' ? [ZNAK.zle, tekst] : q ? [ZNAK.ryzyko, 'Czeka na Twoją decyzję: '] : r.z === 'niepewne' ? [ZNAK.uwaga, 'Tego nadruku jeszcze nie zamówisz'] : czeka && S.zrodlo === 'brak' ? [ZNAK.uwaga, `${ustawiony(stan) ? 'Ustawiony, ale zamówisz go dopiero' : 'Zamówisz dopiero'}, gdy będzie wzornik farb`] : [znak || o.ryzyko.length ? ZNAK[znak || 'ryzyko'] : '', tekst];
  const akcja = stan === 'gotowy' || stan === 'ryzyko' ? 'Zmień' : stan === 'zle' ? 'Popraw' : 'Ustaw nadruk';
  return `<li class="nd-wiersz s-${stan}" id="n-${nr}"><a class="nd-obraz" href="edytor.html?n=${nr}" tabindex="-1" aria-hidden="true">${kadr(poz, m, { n: p ? n : null, p, t, ramka: !p, zblizenie: 1.7 })}</a>
    <div><strong>${esc(m.nazwa)}</strong><span class="meta">${esc(t.nazwa)}${p ? `, logo <span class="liczba">${mmk(n.szer)} × ${mmk(n.szer / prop(p))} mm</span>` : ''}</span>
      ${farby && p ? `<span class="fk-druk">${probki ? `<span class="fk-kropki" aria-hidden="true">${probki}</span>` : ''}<span class="liczba">${esc(farby)}</span></span>` : ''}
      <span class="nd-stan">${ikonaStanu}<span>${esc(slowo)}${stan !== 'zle' && q ? `<button type="button" class="link-przycisk" data-fk="otworz" data-id="${q.id}" data-hex="${q.hex ?? ''}">${esc(FK.temat(q))}</button>` : ''}</span></span>${czeka && S.zrodlo === 'brak' && stan !== 'zle' && !q && FK.dzisFarba(nr) ? `<a class="fk-dzis" href="edytor.html?n=${nr}&wersje=1" aria-label="Nie chcesz czekać? Wydrukuj logo jedną ${FK.dzisFarba(nr)}: ${esc(poz.nazwa)}, ${esc(m.nazwa)}">Nie chcesz czekać? Wydrukuj logo jedną ${FK.dzisFarba(nr)}</a>` : ''}
      ${czeka && S.zrodlo === 'awaria' ? '<span class="fk-czeka">Dobieramy farby</span>' : ''}</div>
    <a class="nd-maly${naKolei().nr === nr && akcja !== 'Zmień' ? ' mocny' : ''}" href="edytor.html?n=${nr}" aria-label="${akcja === 'Ustaw nadruk' ? akcja : `${akcja} nadruk`}: ${esc(poz.nazwa)}, ${esc(m.nazwa)}">${akcja}</a>${stan === 'zle' || q?.typ === 'znak' ? '' : FK.biel(nr)}</li>`;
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
    S.naklady[i] = Number(x.value); bezCofania(); document.getElementById(x.id).focus();
  }));
  podepnijZmywarke(el);
  el.querySelectorAll('[data-zabierz]').forEach((b) => b.addEventListener('click', () => { const i = Number(b.dataset.zabierz); zCofnieciem(() => `${D.pozycje[i].nazwa}: usunięte z koszyka.`, () => S.usuniete.push(i), null, () => { const x = document.querySelector(`[data-zabierz="${i}"]`) ?? document.querySelector('[data-zabierz], .nd-pusty a'); x?.focus({ preventScroll: true }); }); }));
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
  const zostalo = N_.length - gotowe, mycie = N_.find((nr) => { const z = N.zmywarka(S, nr); return z && !z.recznie; }), { pytania, niepewne, czeka } = N.coZostalo(S), kolej = naKolei(), oLogo = `${pytania.length} ${odmiana(pytania.length, 'pytanie', 'pytania', 'pytań')} o logo`;
  const otworz = (klasa, napis) => `<button type="button" class="${klasa}" data-fk="otworz" data-id="${kolej.q.id}" data-hex="${kolej.q.hex ?? ''}">${napis}</button>`;
  const dalej = { ...KR.dalej(kolej), logo: () => '<a class="nd-maly mocny" href="#loga">Dodaj logo</a>', pytanie: () => otworz('nd-maly mocny', kolej.q.typ === 'znak' ? 'Wybierz, które logo drukujemy' : `Zdecyduj: ${esc(FK.temat(kolej.q))}`), nadruk: () => `<a class="nd-maly mocny" href="edytor.html?n=${kolej.nr}">${wynik(S, kolej.nr).stan === 'zle' ? 'Popraw nadruk' : 'Ustaw następny'}</a>`, zmywarka: () => `<a class="nd-maly mocny nd-decyzja-p" href="#zmywarka-${kolej.nr}">Zdecyduj: mycie w zmywarce</a>`, niepewne: () => `<a class="nd-maly mocny" href="edytor.html?n=${kolej.nr}">Zmień technikę</a>`, wzornik: () => '', gotowe: () => '<button type="button" class="nd-maly mocny" data-makieta="W sklepie zobaczysz tu swoje nadruki. Makieta pokazuje gotowy przykład na butelce." data-link="wizualizacja.html|Otwórz przykład">Zobacz wizualizację do akceptacji</button>' }[kolej.typ]();
  // reszta spraw po tej, która ma przycisk: każda jest linkiem do swojego miejsca
  const zly = N_.filter((nr) => wynik(S, nr).stan === 'zle'), nieust = N_.filter((nr) => ['auto', 'brak'].includes(wynik(S, nr).stan)), poKolei = (a) => (kolej.typ === 'nadruk' && a.includes(kolej.nr) ? a.filter((x) => x !== kolej.nr) : a);
  const potem = ['logo', 'projekt', 'kreator'].includes(kolej.typ) ? [] : [
    ...pytania.slice(1).map((q) => `<button type="button" class="link-przycisk" data-fk="otworz" data-id="${q.id}" data-hex="${q.hex ?? ''}">${esc(FK.temat(q))}</button>`),
    ...[[poKolei(zly), 'do poprawki'], [poKolei(nieust), 'do ustawienia']].filter(([a]) => a.length).map(([a, co]) => `<a href="edytor.html?n=${a[0]}">${a.length} ${odmiana(a.length, 'nadruk', 'nadruki', 'nadruków')} ${co}</a>`),
    ...(mycie && kolej.typ !== 'zmywarka' ? [`<a class="nd-decyzja-p" href="#zmywarka-${mycie}">mycie w zmywarce</a>`] : [])];
  document.getElementById('suma').innerHTML = `<h2 id="t-suma" class="meta" style="font-weight:600;color:var(--grafit)">Razem netto</h2>
    <div class="suma liczba">${od ? '<span class="nd-od">od</span> ' : ''}${gr(c.suma)}</div>
    ${od ? `<p class="meta nd-dopoki">${bez ? `Dopóki nie ma ${KR.czekaNaProjekt() ? 'projektu' : 'logo'}, liczymy nadruk jedną farbą. Po jego dodaniu cena może się zmienić.` : 'Gdy poprawisz nadruk, cena może się jeszcze zmienić.'}</p>` : ''}${pytania.some((q) => q.typ === 'znak') ? '<p class="meta nd-dopoki">Gdy wybierzesz, które logo drukujemy, cena może się zmienić.</p>' : ''}
    <div class="meta">${D.transport ? `Dostawa: ${gr(D.transport)}. Przygotowanie druku jest w cenie.` : 'Dostawa i przygotowanie druku są w cenie.'} Z VAT 23%: ${od ? 'od ' : ''}<span class="liczba">${gr(Math.round(c.suma * 1.23))}</span>.</div>
    ${c.osobno > c.suma ? `<div class="uwaga" style="margin-top:16px"><strong>Razem taniej o ${gr(c.osobno - c.suma)}</strong> niż te same pozycje kupione osobno.</div>` : ''}
    <div class="skala" aria-label="Poziom cenowy koszyka">
      <div class="skala-pola">${PROGI.map((_, i) => `<span class="${i <= poziom ? 'pelne' : ''}" style="${i <= poziom ? `background:${TINT[i]}` : ''}"></span>`).join('')}
        <i class="kropla" style="left:calc(${(poziom + (PROGI[poziom + 1] ? Math.min(0.9, Math.max(0.1, (zlote - PROGI[poziom]) / (PROGI[poziom + 1] - PROGI[poziom]))) : 0.5)) * 20}% - 8px)" aria-hidden="true"></i></div>
      <div class="skala-podpisy liczba">${PROGI.map((p) => `<span>${p ? new Intl.NumberFormat('pl-PL').format(p / 1000) + ' tys.' : 'start'}</span>`).join('')}</div>
    </div>
    <p class="meta">${brakuje ? `Dołóż jeszcze <strong class="liczba" style="color:var(--grafit)">${zl(brakuje)}</strong>, a spadną ceny wszystkich pozycji.` : 'Masz już najniższe ceny.'}</p>
    ${N_.length ? `<div class="nd-postep"><div class="nd-kreski" aria-hidden="true">${stany.map((x) => `<i class="s-${x}"></i>`).join('')}</div>
      <p><strong>${zostalo ? `Nadruki ustawione: ${gotowe} z ${N_.length}` : kolej.typ === 'gotowe' ? 'Wszystkie nadruki ustawione' : 'Logo jest już ustawione na wszystkich produktach'}</strong>${kolej.typ === 'gotowe' || kolej.typ === 'wzornik' ? '' : '<span>Zanim zatwierdzisz projekt:</span>'}</p>
      ${dalej}
      <p>${potem.length ? `<span class="nd-potem">Potem: ${potem.join(', ')}</span>` : ''}${niepewne.length ? `<span>${niepewne.length} ${odmiana(niepewne.length, 'nadruku', 'nadruków', 'nadruków')} na razie nie zamówisz</span>` : ''}${czeka.length ? `<span class="fk-czeka">${S.zrodlo === 'brak' ? `${czeka.length} ${odmiana(czeka.length, 'nadruk', 'nadruki', 'nadruków')} zamówisz dopiero, gdy będzie wzornik farb` : 'Dobieramy farby'}</span>` : ''}</p></div>` : ''}
    <button class="przycisk" type="button" style="width:100%;margin-top:16px" data-makieta="${esc(PDF)}">Poproś o ofertę PDF</button>
    <p class="meta" style="margin:8px 0 0">To jeszcze nie zamówienie. ${zostalo ? 'Ofertę dostaniesz także teraz, a nadruki dokończysz później.' : 'Dostaniesz PDF z cenami, a zamówienie potwierdzisz osobno.'}</p>
    <button class="link-przycisk nd-sprawdz" type="button" id="sprawdz" aria-expanded="false" aria-controls="sprawdzenie">Sprawdź i zoptymalizuj mój koszyk</button>
    <div class="opiekun"><span class="awatar" aria-hidden="true" style="width:40px;height:40px"></span><span>Nietypowe zamówienie? <button type="button" class="link-przycisk" data-makieta="W sklepie otworzy się krótka wiadomość do opiekuna, z dołączonym tym koszykiem.">Napisz do opiekuna</button></span></div>`;
  document.getElementById('pasek').innerHTML = `<div class="nd-pasek"><span class="cena liczba">${od ? 'od ' : ''}${gr(c.suma)}</span><span class="meta">netto, ${kolej.typ === 'logo' ? '<a href="#loga">dodaj logo</a>' : ['projekt', 'kreator'].includes(kolej.typ) ? KR.dalej(kolej, '')[kolej.typ]() : kolej.typ === 'pytanie' ? otworz('link-przycisk', oLogo) : kolej.typ === 'nadruk' ? `<a href="edytor.html?n=${kolej.nr}">ustawione ${gotowe} z ${N_.length}</a>` : 'nadruki ustawione'}</span></div><a class="przycisk" href="#t-suma" data-makieta="${esc(PDF)}">Poproś o ofertę</a>`;
  document.getElementById('sprawdz').addEventListener('click', () => pokazSprawdzenie(true));
}
/** Na telefonie pasek z ceną znika, gdy widać podsumowanie: dwa przyciski „Poproś o ofertę” naraz tylko mylą. */
let widacSume = false;
new IntersectionObserver(([e]) => { widacSume = e.isIntersecting; document.getElementById('pasek').classList.toggle('schowany', widacSume); }, { rootMargin: '0px 0px -72px 0px' }).observe(document.getElementById('suma'));
function wszystko() { const c = ceny(S); odswiezLicznik(); loga(); pozycje(c); suma(c); if (!document.getElementById('sprawdzenie').hidden) pokazSprawdzenie(false); KR.odswiez(); }

/* ── Sprawdź i zoptymalizuj: wszystko, co klient powinien wiedzieć przed zamówieniem (to samo trafia do oferty PDF) ── */
/* uwaga – błąd, którego nie da się wydrukować (czerwień); decyzja – czeka na klienta albo wymaga jego zgody (pomarańczowy) */
const ikona = (poziom) => `<span class="znak-${poziom}" aria-hidden="true">${{ uwaga: '!', decyzja: '!', czeka: '?', info: '+', ok: '✓' }[poziom]}</span>`;
function sprawdzenie() {
  const pkt = [], stan = (x) => numery(S).filter((nr) => wynik(S, nr).stan === x), bez = stan('brak'), auto = stan('auto');
  for (const q of N.coZostalo(S).pytania) pkt.push({ poziom: 'decyzja', tytul: `Potrzebna Twoja decyzja: ${FK.temat(q)}`, tresc: `${FK.trescPytania(q)} ${FK.wyjscia(q)} Bez odpowiedzi nie zatwierdzisz projektu.`, dalej: `<button type="button" class="nd-maly mocny" data-fk="otworz" data-id="${q.id}" data-hex="${q.hex ?? ''}">${FK.napis(q)}</button>` });
  for (const nr of stan('zle')) pkt.push({ poziom: 'uwaga', tytul: `${czesci(nr).poz.nazwa}, ${wynik(S, nr).m.nazwa.toLowerCase()}`, tresc: `${wynik(S, nr).o.zle[0].kod === 'bialy' ? 'Biały nadruk na białym produkcie. ' : ''}${wynik(S, nr).o.zle[0].tekst}`, dalej: `<a class="nd-maly mocny" href="edytor.html?n=${nr}">Popraw nadruk</a>` });
  if (bez.length && KR.czekaNaProjekt()) pkt.push({ poziom: 'decyzja', tytul: `${bez.length} ${odmiana(bez.length, 'nadruk czeka', 'nadruki czekają', 'nadruków czeka')} na projekt`, tresc: 'Bez pliku nie ruszymy z drukiem, a cena jest orientacyjna.', dalej: `<a class="nd-maly mocny" href="#projekt-${bez[0]}">Wgraj projekt</a>` });
  else if (bez.length) pkt.push({ poziom: 'decyzja', tytul: `${bez.length} ${odmiana(bez.length, 'nadruk nie ma', 'nadruki nie mają', 'nadruków nie ma')} logo`, tresc: 'Bez niego nie ruszymy z drukiem, a cena jest orientacyjna.', dalej: `<a class="nd-maly mocny" href="${S.kolejnosc.length ? `edytor.html?n=${bez[0]}` : '#loga'}">${S.kolejnosc.length ? 'Wybierz logo' : 'Dodaj logo'}</a>` });
  if (auto.length) pkt.push({ poziom: 'czeka', tytul: `${auto.length} ${odmiana(auto.length, 'nadruk', 'nadruki', 'nadruków')} do ustawienia`, tresc: 'Logo ustawiliśmy na środku pola. Zobacz, czy stoi tam, gdzie chcesz, i zapisz.', dalej: `<a class="nd-maly mocny" href="edytor.html?n=${auto[0]}">Ustaw po kolei</a>` });
  for (const d of S.kolejnosc.filter(uzyte).flatMap((id) => N.decyzje(S, id))) pkt.push({ poziom: 'ok', tytul: d.typ === 'znak' ? `${S.pliki[d.id].nazwa}: ${S.pliki[d.id].oZnak === 'calosc' ? 'drukujemy cały plik' : `drukujemy ${S.pliki[d.id].znaki[S.pliki[d.id].oZnak - 1].nazwa}`}` : d.typ === 'tlo' ? `${S.pliki[d.id].nazwa}: ${{ zostaw: 'białe tło zostaje', bezTla: 'białe tło usunięte', samoTlo: 'białe tło usunięte', bezBieli: 'cała biel usunięta' }[S.pliki[d.id].oTlo]}` : `Kolor ${S.pliki[d.id].kolory.find((k) => k.hex === d.hex).nazwa}: farba ${N.farbaKodu(d.f.kod).nazwa}`, tresc: `Taka jest Twoja decyzja${d.typ === 'farba' && d.f.d >= 2 ? ` (${d.f.zgoda.opis})` : ''}. Dopiszemy ją do oferty.`, dalej: `<button type="button" class="link-przycisk" data-fk="${d.typ === 'farba' ? 'otworz' : `${d.typ}-zmien`}" data-id="${d.id}" data-hex="${d.hex ?? ''}">Zmień decyzję</button>` });
  if (numery(S).some((nr) => N.czekaNaNumer(S, nr))) pkt.push({ poziom: 'czeka', tytul: S.zrodlo === 'brak' ? 'Nadruki czekające na wzornik farb' : 'Dobieramy farby', tresc: S.zrodlo === 'brak' ? FK.CZEKAMY : FK.PRZERWA });
  for (const nr of numery(S)) {
    const { i, poz } = czesci(nr), { o, t, m, r, stan } = wynik(S, nr), gdzie = `${poz.nazwa}, ${m.nazwa.toLowerCase()}`;
    if (stan !== 'zle') for (const x of o.ryzyko) pkt.push({ poziom: 'decyzja', tytul: gdzie, tresc: x.tekst, dalej: `<a class="nd-maly" href="edytor.html?n=${nr}">Otwórz nadruk</a>` });
    if (r.z === 'niepewne') pkt.push({ poziom: 'decyzja', tytul: gdzie, tresc: FK.zdania(nr)[0], dalej: `<a class="nd-maly" href="edytor.html?n=${nr}">Zmień technikę</a>` });
    const z = N.zmywarka(S, nr);
    if (z) pkt.push(z.recznie ? { poziom: 'ok', id: nr, tytul: `${poz.nazwa}: mycie ręczne`, tresc: 'Taka jest Twoja decyzja. Dopiszemy ją do oferty.', dalej: `<button type="button" class="link-przycisk" data-recznie="${nr}" data-wybor="nie">Zmień decyzję</button>` } : { poziom: 'decyzja', id: nr, tytul: `${poz.nazwa}: nadruk nie do zmywarki`, tresc: z.tekst, dalej: zmywarkaHtml(nr, true) });
  }
  let pierwszy = true; for (const x of pkt) x.dalej = x.dalej?.replace(' mocny', () => { const y = pierwszy ? ' mocny' : ''; pierwszy = false; return y; }); // jeden ciemny przycisk na liście: pierwsza sprawa
  return pkt;
}
/** „farba T390”, „czarna farba”, a bez wzornika „farba brązowa”. */
const farbaSlowem = (f) => (/^T\d/.test(f.nazwa) ? `farba ${f.nazwa}` : `${f.nazwa.replace(/y$/, 'a').replace(/([kg])i$/, '$1a')} farba`);
/** Najwyżej trzy konkretne oszczędności: większy nakład, gdy dodatkowe sztuki są dużo tańsze, mniej farb albo tańsza technika, którą ten plik przejdzie bez uwag. */
function oszczednosci() {
  const c = ceny(S), wynikowe = [];
  D.pozycje.forEach((poz, i) => {
    if (S.usuniete.includes(i) || niepewna(i)) return;
    const q = nakladNr(S, i), wiecej = poz.naklady[poz.naklady.indexOf(q) + 1], naj = [];
    if (wiecej) {
      const doplata = ceny({ ...S, naklady: { ...S.naklady, [i]: wiecej } }).suma - c.suma, kazda = Math.round(doplata / (wiecej - q));
      if (doplata > 0 && kazda < c.szt[i] * 0.6) naj.push({ zysk: (c.szt[i] - kazda) * (wiecej - q), tytul: `${poz.nazwa}: ${szt(wiecej)} zamiast ${q}`, tresc: `Do całego koszyka dopłacasz ${gr(doplata)}. Wychodzi ${gr(kazda)} za każdą dodatkową sztukę, a teraz płacisz ${gr(c.szt[i])}.`, napis: `Zmień na ${szt(wiecej)}`, zmien: () => { S.naklady[i] = wiecej; } });
    }
    for (const [s] of poz.sloty.entries()) {
      const nr = `${i}-${s}`, { n, p, t, m, r } = wynik(S, nr), j = r.farby.length > 1 && !N.pytanieNadruku(S, nr) ? N.jednaFarba(p, t, m, n) : null, zysk = j ? c.suma - ceny({ ...S, nadruki: { ...S.nadruki, [nr]: { ...n, wyjatek: j.wyjatek } } }).suma : 0;
      if (zysk >= 2000) naj.push({ zysk: zysk * 0.9, tytul: `${poz.nazwa}: jedna farba, taniej o ${gr(zysk)}`, tresc: `${m.nazwa}: ${j.wersja.krotko}, ${farbaSlowem(j.farba)}. Teraz ${r.farby.length} farby.`, obraz: kadr(poz, m, { n: { ...n, wyjatek: j.wyjatek }, p, t, zblizenie: 1.4, aspekt: 1.2 }), napis: 'Wydrukuj jedną farbą', zmien: () => { S.nadruki[nr].wyjatek = j.wyjatek; if (n.stan === 'gotowy') n.stan = 'auto'; } });
    }
    if (poz.sloty.length === 1 && N.pytanieNadruku(S, `${i}-0`)?.typ !== 'znak') {
      const nr = `${i}-0`, { p, t } = wynik(S, nr), n = S.nadruki[nr];
      for (const [k, m] of poz.miejsca.entries()) for (const x of m.techniki) {
        if (x.nazwa === t.nazwa || N.zasada(x) === 'niepewne' || (S.zrodlo === 'brak' && N.czekaTechnika(S, p, x, m)) || (t.ostrz?.some((o) => o.poziom === 'info') && x.ostrz?.some((o) => o.poziom === 'uwaga'))) continue;
        const zm = { ...n, m: k, t: x.id, ...N.wstaw(p, m, 0, x) }, j = N.sprawdz(p, x, m, zm).zle.some((y) => y.kod === 'kolory') ? N.jednaFarba(p, x, m, zm) : null; if (j) zm.wyjatek = j.wyjatek;
        const o = N.sprawdz(p, x, m, zm); if (o.zle.length || o.ryzyko.length) continue;
        const zysk = c.suma - ceny(S, { [nr]: zm }).suma;
        if (zysk >= 5000 && zysk >= c.szt[i] * q * 0.1) naj.push({ zysk, tytul: `${poz.nazwa}: taniej o ${gr(zysk)}`, tresc: `${x.nazwa}, ${malaLitera(m.nazwa)}, zamiast: ${malaLitera(t.nazwa)}.${j ? ` Logo wydrukujemy wtedy jedną farbą (${farbaSlowem(j.farba)}, ${j.wersja.krotko}).` : x.klasa === 'bezFarby' ? ' Logo będzie w kolorze materiału, bez farby.' : ''}${zm.szer < n.szer * 0.8 ? ` Będzie też mniejsze: ${mmk(zm.szer)} mm szerokości, a teraz ma ${mmk(n.szer)} mm.` : ''}`, obraz: kadr(poz, m, { n: zm, p, t: x, zblizenie: 1.4, aspekt: 1.2 }), napis: 'Zmień technikę', zmien: () => { Object.assign(S.nadruki[nr], zm, { stan: 'auto' }); } });
      }
    }
    if (naj.length) wynikowe.push(naj.sort((a, b) => b.zysk - a.zysk)[0]);
  });
  return wynikowe.sort((a, b) => b.zysk - a.zysk).slice(0, 3);
}
function pokazSprawdzenie(skup) {
  const el = document.getElementById('sprawdzenie'), pkt = sprawdzenie(), taniej = oszczednosci(), zlote = ceny(S).suma / 100, prog = PROGI.find((x) => x > zlote), uwag = pkt.filter((x) => ['uwaga', 'decyzja', 'czeka'].includes(x.poziom)).length;
  el.innerHTML = `<h2 class="h2" id="t-sprawdzenie" tabindex="-1">Sprawdzenie koszyka</h2>
    <p class="meta">${uwag ? 'Zanim zamówisz, przejdź te punkty. Trafią też do oferty PDF.' : 'Wszystko gotowe. Te ustalenia dopiszemy do oferty PDF.'}</p>
    <ul class="sprawdzenie-lista">${pkt.map((x) => `<li class="punkt-${x.poziom}"${x.id ? ` id="sp-${x.id}"` : ''}>${ikona(x.poziom)}<div><strong>${esc(x.tytul)}</strong><p>${esc(x.tresc)}</p>${x.dalej ? `<div class="nd-dalej">${x.dalej}</div>` : ''}</div></li>`).join('')}</ul>
    ${taniej.length || prog ? `<h3 class="h3 nd-taniej">Co może się opłacić</h3><ul class="sprawdzenie-lista">${prog ? `<li class="punkt-info">${ikona('info')}<div><strong>Do niższych cen brakuje ${zl(prog - zlote)}</strong><p>Po dołożeniu tej kwoty stanieją wszystkie pozycje, także te, które już tu są.</p></div></li>` : ''}${taniej.map((x, k) => `<li class="punkt-info">${ikona('info')}<div${x.obraz ? ' class="fk-z-obrazem"' : ''}><strong>${esc(x.tytul)}</strong><p>${esc(x.tresc)}</p>${x.obraz ?? ''}<div class="nd-dalej"><button type="button" class="nd-maly" data-taniej="${k}">${x.napis}</button></div></div></li>`).join('')}</ul>` : ''}`;
  el.querySelectorAll('[data-taniej]').forEach((b) => b.addEventListener('click', () => { const x = taniej[b.dataset.taniej]; bezSkoku('#t-sprawdzenie', () => zCofnieciem(() => `${{ 'Zmień technikę': 'Technika zmieniona', 'Wydrukuj jedną farbą': 'Teraz jedna farba' }[x.napis] ?? 'Liczba sztuk zmieniona'}. Koszyk po zmianie: ${gr(ceny(S).suma)} netto.`, x.zmien)); document.getElementById('t-sprawdzenie').focus({ preventScroll: true }); }));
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
if (location.hash.startsWith('#projekt-')) KR.otworz(location.hash.slice(9));
if (location.hash.startsWith('#n-')) {
  // kroje i zdjęcia dochodzą po chwili i przesuwają stronę, więc celujemy ponownie, dopóki klient sam nie ruszy
  history.scrollRestoration = 'manual';
  let ruszyl = false; for (const z of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(z, () => { ruszyl = true; }, { once: true, passive: true });
  const cel = () => { if (!ruszyl) document.querySelector(location.hash)?.scrollIntoView({ block: 'center', behavior: 'instant' }); };
  cel(); document.fonts?.ready.then(cel); addEventListener('load', () => { cel(); setTimeout(cel, 300); });
  const wysokosc = new ResizeObserver(cel); wysokosc.observe(document.getElementById('tresc')); setTimeout(() => wysokosc.disconnect(), 5000);
}
// otwarcie decyzji o zmywarce z podsumowania
document.addEventListener('click', (e) => { const a = e.target.closest('.nd-decyzja, .nd-decyzja-p'); if (!a) return; e.preventDefault(); const d = document.querySelector(a.hash); d.open = true; d.scrollIntoView({ block: 'center' }); d.querySelector('summary').focus({ preventScroll: true }); });
N.pokazNotke();
}

import { osadz, dane, probka, odmiana, notkaMakiety, esc, zl } from './sklep.js';
import { scena } from './scena.js';
import { uruchomFiltry, napisWyniku, pustyWynik } from './filtry.js';
import { siatkaBranz, ozywPrzyciski } from './przyciski-branz.js';
import { rzadWyroznionych } from './wyroznione.js';

// Filtry światów (kolejność, nazwa działu, drzewo kategorii): ZESTAWY w assets/filtry.js.

const TRESC = {
  gadzety: {
    dane: 'katalog-gadzety', bloki: 'bloki-gadzety', karta: 'karta.html?p=parasol', wzor: '', tytul: 'Kolekcja gadżetów',
    promocje: 'Ceny obniżone do odwołania albo do wyczerpania zapasu. Stara i nowa cena zawierają ten sam nadruk.',
    nowosci: 'Ostatnio dodane do katalogu. Dla firm, które zwykłe gadżety już rozdały i szukają czegoś świeżego.',
    bestsellery: 'Produkty, które firmy zamawiają najczęściej.',
    most: ['Koszulki i czapki do tego samego koszyka', 'Odzież reklamową liczymy razem z gadżetami: rabat za wartość koszyka obejmuje całe zamówienie.', 'odziez.html', 'Przejdź do odzieży'],
  },
  odziez: {
    dane: 'katalog-odziez', bloki: 'bloki-odziez', karta: 'karta-odziez.html', wzor: 'PDJPJ2VU', tytul: 'Kolekcja odzieży',
    promocje: 'Końcówki kolekcji, dostępne do wyczerpania zapasu.',
    nowosci: 'Nowe fasony i kolory w katalogu. Dla tych, którym zwykła koszulka już się opatrzyła.',
    bestsellery: 'Modele, które firmy zamawiają najczęściej.',
    most: ['Do koszulek – gadżety na to samo wydarzenie', 'Kubki, smycze i torby trafiają do tego samego koszyka ofertowego. Jedna oferta, jedna faktura.', 'index.html', 'Przejdź do gadżetów'],
  },
};
const swiat = document.body.dataset.swiat;
const t = TRESC[swiat];
osadz(swiat);
const [produkty, bloki, ogolem] = await Promise.all([dane(t.dane), dane(t.bloki), dane('ogolem')]);
const liczba = produkty.length;
{ const przed = new Map(Object.values(bloki).flatMap((b) => b.produkty).filter((p) => p.cenaPrzed).map((p) => [p.kod, p.cenaPrzed]));
  for (const p of produkty) if (przed.has(p.kod) && !p.cenaPrzed) p.cenaPrzed = przed.get(p.kod); }
document.body.dataset.lista = '1';
let szukane = new URLSearchParams(location.search).get('q')?.trim() ?? '';
const bezOgonkow = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l');
const pasujeSzukane = (p) => !szukane || bezOgonkow(szukane).split(/\s+/).every((s) => bezOgonkow(`${p.nazwa} ${p.kod} ${p.kategoria} ${p.techniki?.join(' ')}`).includes(s));
const kafel = (p) => probka(p, t.karta, p.kod === t.wzor, cenaPrzy(p));
const produktow = (n) => `${n} ${odmiana(n, 'produkt', 'produkty', 'produktów')}`;

/* ── Nad katalogiem (Kamil 19.12): na stronie głównej siatka 15 branż, potem jeden rząd z zakładkami
   Bestsellery / Nowości / Promocje (assets/wyroznione.js). Pasek asystenta „Wiesz, komu i za ile…” wyłączony
   do czasu nowego planu Kamila. ───────────────────────────────────────────────────────────────────────── */
document.getElementById('tresc').innerHTML = `
<div id="scena"></div>
${swiat === 'gadzety' ? siatkaBranz() : ''}
<div id="wyroznione"></div>
<section class="kontener" id="katalog" aria-labelledby="h-katalog">
  <div class="pasek-listy"><div><h2 class="h2" id="h-katalog" tabindex="-1">${t.tytul}</h2><p class="meta" id="wynik" role="status"></p></div>
    <label class="kolejnosc">Kolejność<select id="kolejnosc"><option value="pop" selected>najpopularniejsze</option><option value="tanio">od najtańszych</option><option value="drogo">od najdroższych</option><option value="stan">najwięcej na stanie</option><option value="los">losowa, nowa każdego dnia</option></select></label></div>
  <div class="filtry" id="filtry"></div>
  <div class="filtr-panel" id="filtr-panel" hidden></div>
  <div class="wybrane-filtry" id="wybrane"></div>
  <div class="sciana" id="sciana"></div>
  <div class="stronicowanie" id="stronicowanie"></div>
</section>
<section class="kontener cisza"><div class="cisza-uklad">
  <div class="most"><h2 class="h2">${esc(t.most[0])}</h2><p>${esc(t.most[1])}</p></div>
  <div><a class="przycisk drugi" href="${t.most[2]}">${t.most[3]}</a></div>
</div></section>`;

/** Liczba kolumn ściany – „jeden wiersz” znaczy tyle kafli, ile mieści ekran (na telefonie dwa wiersze po dwa). */
const kolumny = () => { const n = getComputedStyle(document.getElementById('sciana')).gridTemplateColumns.split(' ').length; return n === 2 ? 4 : n; };
/* ── Filtry katalogu: wspólny silnik z assets/filtry.js (te same filtry mają bloki na stronach branż) ───── */
let ileWidac = 24;
/** Kody z rzędu zakładek po kliknięciu „Wszystkie…”: stoją na początku wyniku, dopóki klient nie zmieni kolejności. */
let przypiete = [];
const katalog = document.getElementById('katalog');
const F = uruchomFiltry({ swiat, produkty, korzen: katalog, pasek: document.getElementById('filtry'), panel: document.getElementById('filtr-panel'), zetony: document.getElementById('wybrane'),
  naZmiane: () => { ileWidac = 24; if (!F.filtrowane()) przypiete = []; rysujKatalog(); } });
const { pasuje, cenaPrzy } = F;
const naZamowienie = (p) => (p.wycenaIndywidualna || p.dzial === 'Produkcja na zamówienie' ? 1 : 0);
const PRZEGRODA = `<div class="przegroda-zamowienie" role="note"><h3 class="h3">Produkcja na zamówienie</h3><p class="meta">Te produkty powstają od zera pod Twoje logo. Cenę i minimalny nakład podajemy w wycenie, a termin jest wyraźnie dłuższy niż przy produktach z magazynu.</p></div>`;
function rysujKatalog() {
  const pas = produkty.filter((p) => pasuje(p) && pasujeSzukane(p)), c = (p) => { const x = cenaPrzy(p) ?? p.cenaOd; return x ? Number(x.cenaSzt) : Infinity; };
  const wg = { tanio: (a, b) => c(a) - c(b), drogo: (a, b) => (c(b) === Infinity ? -1 : c(b)) - (c(a) === Infinity ? -1 : c(a)), stan: (a, b) => b.stan - a.stan, pop: (a, b) => (b.pop ?? 0) - (a.pop ?? 0) }[document.getElementById('kolejnosc').value];
  // produkcja na zamówienie zawsze za produktami z magazynu, przy każdej kolejności
  pas.sort((a, b) => naZamowienie(a) - naZamowienie(b) || (wg ? wg(a, b) : 0));
  if (przypiete.length) {
    // po przejściu z zakładki: najpierw to, co klient właśnie widział, potem produkty od ręki, na końcu bez zapasu
    const nr = (p) => { const i = przypiete.indexOf(p.kod); return i < 0 ? Infinity : i; };
    pas.sort((a, b) => (nr(a) - nr(b)) || ((b.stan > 0) - (a.stan > 0)) || 0);
  }
  const filtrowane = F.filtrowane() || !!szukane, widac = Math.min(ileWidac, pas.length);
  document.getElementById('wynik').textContent = filtrowane ? `${napisWyniku(pas.length, produkty.length)}${szukane ? ` dla „${esc(szukane)}”` : ''}` : `${produktow(liczba)}, ceny od ${zl(ogolem[swiat].najtaniej)}`;
  document.getElementById('sciana').innerHTML = pas.slice(0, widac).map((p, i, l) => (naZamowienie(p) && (i === 0 || !naZamowienie(l[i - 1])) ? PRZEGRODA : '') + kafel(p)).join('') || pustyWynik('Usuń jeden z nich albo wpisz nazwę produktu w wyszukiwarkę u góry strony.');
  document.getElementById('stronicowanie').innerHTML = !pas.length ? '' : `<span class="meta">Pokazano ${widac} z ${filtrowane ? pas.length : liczba}</span>${widac < pas.length || !filtrowane ? `<button class="przycisk drugi" type="button" id="wiecej">Pokaż kolejne</button>` : ''}`;
}
const spokoj = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.addEventListener('szukaj', (e) => { szukane = e.detail; przypiete = []; history.replaceState(null, '', `?q=${encodeURIComponent(szukane)}#katalog`); F.odswiez(); document.getElementById('katalog').scrollIntoView({ behavior: spokoj ? 'auto' : 'smooth' }); });

katalog.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (b?.id !== 'wiecej') return;
  const pas = produkty.filter((p) => pasuje(p) && pasujeSzukane(p)).length;
  if (ileWidac < pas) { ileWidac += 24; rysujKatalog(); } else notkaMakiety(`Makieta ma wczytane ${pas} produktów. Kolejne dojdą po podłączeniu sklepu do silnika.`);
});
document.getElementById('kolejnosc').addEventListener('change', () => { ileWidac = 24; przypiete = []; rysujKatalog(); });

rysujKatalog();
/** Pierwszy rząd katalogu przy wejściu na stronę (najpopularniejsze) – rząd zakładek go nie powtarza. */
const pierwszyRzad = () => new Set([...produkty].sort((a, b) => naZamowienie(a) - naZamowienie(b) || (b.pop ?? 0) - (a.pop ?? 0)).slice(0, kolumny()).map((p) => p.kod));
const wyroznione = rzadWyroznionych(document.getElementById('wyroznione'), {
  bloki, kafel, kolumny, pomin: pierwszyRzad, opisy: { bestsellery: t.bestsellery, nowosci: t.nowosci, promocje: t.promocje },
  ileWKatalogu: (o) => produkty.filter((p) => p.oznaczenia?.includes(o)).length,
  // „Wszystkie bestsellery w katalogu”: sam filtr „Oznaczenie produktu” (inne filtry i szukane słowo zdejmujemy, żeby liczba
  // w linku się zgadzała), produkty z rzędu na początku listy, potem przewinięcie do katalogu
  doKatalogu: (o, kody) => {
    if (szukane) { szukane = ''; const pole = document.querySelector('.szukaj input'); if (pole) pole.value = ''; history.replaceState(null, '', location.pathname + '#katalog'); }
    przypiete = kody; ileWidac = 24; document.getElementById('kolejnosc').value = 'pop';
    F.ustaw('oznaczenia', [o], { tylko: true });
    katalog.scrollIntoView({ behavior: spokoj ? 'auto' : 'smooth' }); document.getElementById('h-katalog').focus({ preventScroll: true });
  },
});
let kol = kolumny();
addEventListener('resize', () => { if (kolumny() !== kol) { kol = kolumny(); wyroznione.rysuj(); } });
if (swiat === 'gadzety') ozywPrzyciski(document.querySelector('.branze-glowna'));

scena(document.getElementById('scena'), swiat);
if (szukane) { document.querySelector('.szukaj input').value = szukane; requestAnimationFrame(() => document.getElementById('katalog').scrollIntoView()); }

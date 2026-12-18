import { osadz, dane, probka, odmiana, notkaMakiety, esc, zl, porownajRozmiary } from './sklep.js';
import { scena } from './scena.js';
import { pasekAsystenta, uruchomAsystenta } from './asystent.js';

const TRESC = {
  gadzety: {
    dane: 'katalog-gadzety', bloki: 'bloki-gadzety', karta: 'karta.html?p=parasol', wzor: '', tytul: 'Wszystkie gadżety',
    filtry: ['dzial', 'branze', 'kolekcje', 'grupy', 'cena', 'stan', 'oznaczenia'], nazwaDzialu: 'Kategoria', drzewo: true,
    promocje: 'Ceny obniżone do odwołania albo do wyczerpania zapasu. Stara i nowa cena zawierają ten sam nadruk.',
    most: ['Koszulki i czapki do tego samego koszyka', 'Odzież reklamową liczymy razem z gadżetami: rabat za wartość koszyka obejmuje całe zamówienie.', 'odziez.html', 'Przejdź do odzieży'],
  },
  odziez: {
    dane: 'katalog-odziez', bloki: 'bloki-odziez', karta: 'karta-odziez.html', wzor: 'PDJPJ2VU', tytul: 'Cała odzież',
    filtry: ['marka', 'dzial', 'dlaKogo', 'cechy', 'grupy', 'rozmiary', 'sklad', 'eko', 'cena', 'stan', 'oznaczenia'], nazwaDzialu: 'Rodzaj',
    promocje: 'Końcówki kolekcji, dostępne do wyczerpania zapasu.',
    most: ['Do koszulek – gadżety na to samo wydarzenie', 'Kubki, smycze i torby trafiają do tego samego koszyka ofertowego. Jedna oferta, jedna faktura.', 'index.html', 'Przejdź do gadżetów'],
  },
};
const swiat = document.body.dataset.swiat;
const t = TRESC[swiat];
osadz(swiat);
const [produkty, bloki, ogolem] = await Promise.all([dane(t.dane), dane(t.bloki), dane('ogolem')]);
const liczba = produkty.length;
document.body.dataset.lista = '1';
let szukane = new URLSearchParams(location.search).get('q')?.trim() ?? '';
const bezOgonkow = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l');
const pasujeSzukane = (p) => !szukane || bezOgonkow(szukane).split(/\s+/).every((s) => bezOgonkow(`${p.nazwa} ${p.kod} ${p.kategoria} ${p.techniki?.join(' ')}`).includes(s));
const kafel = (p) => probka(p, t.karta, p.kod === t.wzor, cenaPrzy(p));
const produktow = (n) => `${n} ${odmiana(n, 'produkt', 'produkty', 'produktów')}`;

/* ── Bloki nad katalogiem ────────────────────────────────────────────────── */
const BLOKI = [
  ['promocje', 'Promocje', t.promocje, 'promocje'],
  ['nowosci', 'Nowości', 'Ostatnio dodane do katalogu. Dla firm, które zwykłe gadżety już rozdały i szukają czegoś świeżego.', 'nowości'],
  ['bestsellery', 'Bestsellery', 'Produkty, które firmy zamawiają najczęściej.', 'bestsellery'],
];
const strzalka = '<svg class="ikona" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
document.getElementById('tresc').innerHTML = `
<div id="scena"></div>
${pasekAsystenta()}
${BLOKI.filter(([id]) => bloki[id].produkty.length).map(([id, tytul, opis]) => `
<section class="kontener blok" id="${id}" aria-labelledby="h-${id}">
  <div class="blok-glowa"><div><h2 class="h2" id="h-${id}">${tytul}</h2><p class="meta">${esc(opis)}</p></div><div class="blok-akcja"></div></div>
  <div class="sciana"></div><div class="stronicowanie"></div>
</section>`).join('')}
<section class="kontener" id="katalog" aria-labelledby="h-katalog">
  <div class="pasek-listy"><div><h2 class="h2" id="h-katalog">${t.tytul}</h2><p class="meta" id="wynik" role="status"></p></div>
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
const wierszy = Object.fromEntries(BLOKI.map(([id]) => [id, 1]));
function rysujBlok(id) {
  const el = document.getElementById(id); if (!el) return;
  const b = bloki[id], w = kolumny(), widac = Math.min(b.produkty.length, w * wierszy[id]), nazwa = BLOKI.find((x) => x[0] === id)[3];
  el.querySelector('.sciana').innerHTML = b.produkty.slice(0, widac).map(kafel).join('');
  el.querySelector('.blok-akcja').innerHTML = b.produkty.length > w ? `<button type="button" class="link-przycisk" data-blok="${id}" data-co="${widac < b.produkty.length ? 'wszystkie' : 'zwin'}">${widac < b.produkty.length ? `Pokaż wszystkie ${nazwa} (${b.liczba})` : 'Zwiń do jednego wiersza'}</button>` : '';
  el.querySelector('.stronicowanie').innerHTML = widac < b.produkty.length ? `<button type="button" class="przycisk drugi" data-blok="${id}" data-co="wiecej">Pokaż kolejne</button>`
    : b.produkty.length > w && b.liczba > widac ? `<span class="meta">Makieta pokazuje ${widac} z ${b.liczba}.</span>` : '';
}
document.getElementById('tresc').addEventListener('click', (e) => {
  const b = e.target.closest('[data-blok]'); if (!b) return;
  const id = b.dataset.blok, co = b.dataset.co;
  wierszy[id] = co === 'wiecej' ? wierszy[id] + 1 : co === 'zwin' ? 1 : 99;
  rysujBlok(id);
  if (co === 'zwin') document.getElementById(id).scrollIntoView({ block: 'nearest' });
  document.querySelector(`[data-blok="${id}"]${co === 'wiecej' ? '[data-co="wiecej"]' : ''}`)?.focus({ preventScroll: true });
});

/* ── Filtry katalogu ─────────────────────────────────────────────────────── */
/* Rozmiar w grupach. Ten sam napis znaczy różne rzeczy („38” to rozmiar damski, but albo kołnierzyk koszuli),
   więc grupę ustalamy z produktu. Wartość filtra: „grupa|rozmiar”. */
const GRUPY_ROZMIAROW = ['Rozmiary klasyczne', 'Rozmiary damskie', 'Rozmiary męskie', 'Rozmiary dziecięce', 'Obuwie', 'Kołnierzyk koszuli', 'Spodnie: pas / długość', 'Jeden rozmiar'];
const LITEROWY = /^(XXS|XS|S|M|L|XL|XXL|[3-9]XL)$/;
function rozmiaryProduktu(p) {
  const dziecieca = (p.dlaKogo ?? []).includes('Dziecko') && !(p.dlaKogo ?? []).some((d) => d !== 'Dziecko');
  const damska = (p.dlaKogo ?? []).includes('Ona') && !(p.dlaKogo ?? []).includes('On');
  return [...new Set((p.rozmiary ?? []).map((r0) => {
    const r = ({ '2XL': 'XXL', XXXL: '3XL' })[r0.replace(/\s*\(original\)$/i, '')] ?? r0.replace(/\s*\(original\)$/i, '');
    if (/^(uni|nastawialna|one ?size)$/i.test(r)) return `Jeden rozmiar|${/nastaw/i.test(r) ? 'Regulowany' : 'Uniwersalny'}`;
    if (/cm|lat/.test(r) || (dziecieca && LITEROWY.test(r))) return `Rozmiary dziecięce|${r}`;
    if (LITEROWY.test(r)) return `Rozmiary klasyczne|${r}`;
    if (p.cechy?.Typ?.includes('Obuwie')) return `Obuwie|${r}`;
    const wl = r.match(/^(\d\d)\/(3[0-6])$/);
    if (wl && Number(wl[1]) < 44) return `Spodnie: pas / długość|${r}`;
    if (damska) return `Rozmiary damskie|${r}`;
    if (p.dzial === 'Koszule i marynarki' && /^\d\d$/.test(r)) return `Kołnierzyk koszuli|${r}`;
    return `Rozmiary męskie|${r.replace(/ long$/, ' (wydłużony)')}`;
  }))];
}
const grupaRozmiaru = (x) => x.split('|')[0], samRozmiar = (x) => x.split('|')[1];
const etykietaRozmiaru = (x) => ({ 'Kołnierzyk koszuli': `${samRozmiar(x)} cm`, 'Rozmiary dziecięce': samRozmiar(x) }[grupaRozmiaru(x)] ?? samRozmiar(x));
const zetonRozmiaru = (x) => `${samRozmiar(x)} (${{ 'Rozmiary klasyczne': 'rozmiar', 'Rozmiary damskie': 'damski', 'Rozmiary męskie': 'męski', 'Rozmiary dziecięce': 'dziecięcy', Obuwie: 'but', 'Kołnierzyk koszuli': 'kołnierzyk', 'Spodnie: pas / długość': 'pas/długość', 'Jeden rozmiar': 'rozmiar' }[grupaRozmiaru(x)]})`;
const BARWY_GRUP = { czarny: '#1F1F21', 'biały i naturalny': '#F7F7F5', granatowy: '#1E2A4A', niebieski: '#2F6FB5', czerwony: '#C8262C', zielony: '#3E8A4A', 'żółty i złoty': '#E8C21E', pomarańczowy: '#E56A1C', różowy: '#D9478B', 'fioletowy i bordowy': '#6B2E6E', szary: '#7A7A7E', srebrny: '#B9BBBE', 'brązowy i drewno': '#9A6B43', przezroczysty: '#D8DEE2' };
const FILTRY = {
  // gadżety: drzewo – dział (nagłówek, zaznacza cały dział) → kategorie; odzież: jedna lista rodzajów
  dzial: t.drzewo ? { nazwa: t.nazwaDzialu, lista: (p) => [p.kategoria], grupa: (p) => p.dzial } : { nazwa: t.nazwaDzialu, lista: (p) => [p.dzial] },
  branze: { nazwa: 'Branża', lista: (p) => p.branze ?? [], wstep: 'Gadżety, które firmy z danej branży zamawiają najczęściej – na inspirację. Jeden produkt pasuje zwykle do kilku branż.',
    kolejnosc: ['Szkoły i uczelnie', 'Medycyna i zdrowie', 'Budownictwo', 'Przemysł i produkcja', 'Transport i logistyka', 'Motoryzacja', 'Finanse i ubezpieczenia', 'Biuro i usługi dla firm', 'IT i nowe technologie', 'Konferencje i targi', 'Gastronomia i hotele', 'Sport i kluby', 'Urzędy i samorządy', 'Fundacje i NGO', 'Rolnictwo'] },
  kolekcje: { nazwa: 'Kolekcje', lista: (p) => p.kolekcje ?? [], wstep: 'Kolekcje naszych katalogów. YourChoice to produkcja na zamówienie: duże nakłady, długi termin, każdą ofertę przygotowujemy indywidualnie.' },
  marka: { nazwa: 'Marka', lista: (p) => (p.marka ? [p.marka] : []), grupa: (p) => (p.klasa === 'Robocza' ? 'Odzież robocza' : p.klasa ? `Klasa ${p.klasa.toLowerCase()}` : 'Pozostałe marki'),
    kolejnoscGrup: ['Klasa premium', 'Klasa standard', 'Klasa ekonomiczna', 'Odzież robocza', 'Pozostałe marki'],
    wstep: 'Marka mówi o koszulce więcej niż opis. Dzielimy marki na klasy: premium to najlepsze dzianiny i szycie, standard – solidna jakość na co dzień, ekonomiczna – gdy liczy się duży nakład w dobrej cenie. Marki odzieży roboczej mają osobną grupę. Nagłówek klasy zaznacza wszystkie jej marki.' },
  dlaKogo: { nazwa: 'Dla kogo', lista: (p) => p.dlaKogo ?? [], kolejnosc: ['On', 'Ona', 'Dziecko'], etykieta: (x) => x.toUpperCase(),
    wstep: 'Produkty unisex są i pod ON, i pod ONA.' },
  sklad: { nazwa: 'Skład', lista: (p) => p.sklad ?? [], kolejnosc: ['100% bawełna', 'Bawełna z domieszką', 'Poliester', 'Mieszanka', 'Z elastanem'], ukryjPuste: true },
  eko: { nazwa: 'Eko', lista: (p) => p.eko ?? [], ukryjPuste: true },
  grupy: { nazwa: 'Kolor', lista: (p) => p.grupy, probki: true },
  // dostawcy piszą 2XL albo XXL – w filtrze jedna wartość
  rozmiary: { nazwa: 'Rozmiar', lista: rozmiaryProduktu, grupaOpcji: grupaRozmiaru, rozwiniete: ['Rozmiary klasyczne'], etykieta: etykietaRozmiaru, zeton: zetonRozmiaru, kolejnoscGrup: GRUPY_ROZMIAROW,
    sortuj: (a, b) => porownajRozmiary(samRozmiar(a[0]), samRozmiar(b[0])), ukryjPuste: true,
    wstep: 'Rozmiary w grupach, bo „38” bywa rozmiarem damskim, butem albo kołnierzykiem. Dziecięce oznaczenia literowe (np. XL) to rozmiary dziecięce według tabeli producenta – podajemy ją na karcie produktu.' },
  cena: { nazwa: 'Cena', pola: ['naklad', 'max'] },
  stan: { nazwa: 'Stan magazynowy', pola: ['naklad'] },
  oznaczenia: { nazwa: 'Oznaczenie produktu', lista: (p) => p.oznaczenia ?? [], kolejnosc: ['Nowość', 'Promocja', 'Bestseller', 'Święta'] },
};
const pusty = (f) => (FILTRY[f].lista ? new Set() : Object.fromEntries(FILTRY[f].pola.map((x) => [x, ''])));
const wybrane = Object.fromEntries(t.filtry.filter((f) => f !== 'cechy').map((f) => [f, pusty(f)]));
/* Filtry rodzaju (odzież, wzór: Lynka): po wybraniu rodzaju dochodzą jego cechy – koszulki: rękaw i dekolt, bluzy: kaptur i zamek… */
const pierwszaLiczba = (x) => (/^do /.test(x) ? 0 : Number(/\d+/.exec(x)?.[0] ?? 0));
function cechyRodzaju() {
  if (!t.filtry.includes('cechy') || !wybrane.dzial.size) return [];
  const klucze = [];
  for (const p of produkty) if (wybrane.dzial.has(p.dzial)) for (const k of Object.keys(p.cechy ?? {})) if (!klucze.includes(k)) klucze.push(k);
  for (const k of klucze) {
    FILTRY['c:' + k] ??= { nazwa: k, rodzaju: true, lista: (p) => p.cechy?.[k] ?? [], ukryjPuste: true, ...(/Gramatura|Panele/.test(k) ? { sortuj: (a, b) => pierwszaLiczba(a[0]) - pierwszaLiczba(b[0]) } : {}) };
    wybrane['c:' + k] ??= new Set();
  }
  return klucze.map((k) => 'c:' + k);
}
let aktywne = [];
/** Lista filtrów na teraz; cechy rodzaju, który przestał być wybrany, zdejmujemy (nie mogą filtrować niewidocznie). */
function przelicz() {
  aktywne = t.filtry.flatMap((f) => (f === 'cechy' ? cechyRodzaju() : [f]));
  for (const id of Object.keys(wybrane)) if (id.startsWith('c:') && !aktywne.includes(id)) wybrane[id].clear();
  if (otwarty && !aktywne.includes(otwarty)) otwarty = null;
}
/** Ceny przy nakładach znane makiecie; sklep liczy dokładnie dla każdego nakładu (najtańsze zdobienie przy tym nakładzie). */
function cenaPrzy(p) {
  const n = liczbaZ(wybrane.cena?.naklad ?? '');
  if (n === null || !p.ceny) return null;
  const progi = Object.keys(p.ceny).map(Number).sort((a, b) => a - b);
  const prog = [...progi].reverse().find((x) => x <= n) ?? progi[0];
  return prog === undefined ? null : { cenaSzt: p.ceny[prog], naklad: prog };
}
let otwarty = null, ileWidac = 24;
const liczbaZ = (s) => { const n = Number(String(s).replace(',', '.')); return s === '' || !Number.isFinite(n) ? null : n; };
function pasuje(p, bez = null) {
  return aktywne.every((f) => {
    if (f === bez) return true;
    const d = FILTRY[f], w = wybrane[f];
    if (d.lista) return !w.size || d.lista(p).some((x) => w.has(x));
    if (f === 'cena') {
      const n = liczbaZ(w.naklad), max = liczbaZ(w.max);
      if (n === null) return true;
      const c = cenaPrzy(p); // produkty z wyceną indywidualną nie mają ceny – przy filtrze ceny odpadają
      return !!c && (max === null || Number(c.cenaSzt) <= max);
    }
    const n = liczbaZ(w.naklad); // stan: tyle sztuk od ręki w jednym kolorze
    return n === null || (!p.wycenaIndywidualna && (p.stanKolor ?? p.stan) >= n);
  });
}
const ileWybranych = (f) => (FILTRY[f].lista ? wybrane[f].size : Number(liczbaZ(wybrane[f].naklad) !== null));

function rysujFiltry() {
  document.getElementById('filtry').innerHTML = aktywne.map((f) => `<button class="filtr${FILTRY[f].rodzaju ? ' filtr-rodzaju' : ''}${ileWybranych(f) ? ' aktywny' : ''}" type="button" data-filtr="${f}" aria-expanded="${otwarty === f}" aria-controls="filtr-panel">${FILTRY[f].nazwa}${ileWybranych(f) ? `<span class="licznik" aria-label="aktywne: ${ileWybranych(f)}">${ileWybranych(f)}</span>` : ''}${strzalka}</button>`).join('');
  const zetony = aktywne.flatMap((f) => {
    const d = FILTRY[f], w = wybrane[f];
    if (d.lista) return [...w].map((x) => [f, x, d.zeton ? d.zeton(x) : x]);
    if (!ileWybranych(f)) return [];
    return [[f, '', f === 'cena' ? `${w.max !== '' ? `do ${w.max} zł/szt.` : 'cena'} przy ${w.naklad} szt.` : `${w.naklad} szt. od ręki`]];
  });
  document.getElementById('wybrane').innerHTML = zetony.map(([f, v, n]) => `<button type="button" class="zeton" data-zdejmij="${f}" data-v="${esc(v)}">${esc(n)}<span aria-hidden="true">×</span><span class="ukryte"> – usuń filtr</span></button>`).join('')
    + (zetony.length ? '<button type="button" class="link-przycisk" data-wyczysc>Wyczyść wszystkie</button>' : '');
}
function rysujPanel() {
  const el = document.getElementById('filtr-panel');
  el.hidden = !otwarty; if (!otwarty) return;
  queueMicrotask(oznaczPola);
  const d = FILTRY[otwarty], w = wybrane[otwarty];
  if (d.lista) {
    // przy każdej opcji: ile produktów zostanie przy pozostałych filtrach
    const ile = new Map(); for (const p of produkty) for (const x of d.lista(p)) if (x) ile.set(x, (ile.get(x) ?? 0) + (pasuje(p, otwarty) ? 1 : 0));
    const opcje = [...ile].filter(([x, n]) => n || !d.ukryjPuste || w.has(x)).sort((a, b) => (d.sortuj ? d.sortuj(a, b) : d.kolejnosc ? d.kolejnosc.indexOf(a[0]) - d.kolejnosc.indexOf(b[0]) : b[1] - a[1] || a[0].localeCompare(b[0], 'pl')));
    const opcja = ([x, n]) => `<label class="filtr-opcja${n ? '' : ' pusta'}"><input type="checkbox" value="${esc(x)}"${w.has(x) ? ' checked' : ''}>${d.probki ? `<span class="barwa" style="background:${BARWY_GRUP[x] ?? '#D4D4D6'}"></span>` : ''}<span>${esc(d.etykieta ? d.etykieta(x) : x)}</span><span class="meta liczba">${n}</span></label>`;
    if (d.grupa || d.grupaOpcji) {
      // drzewo: działy w kolejności liczby produktów, w każdym jego kategorie; nagłówek zaznacza cały dział
      const dzialy = new Map();
      if (d.grupaOpcji) for (const [x] of opcje) { const g = d.grupaOpcji(x); if (!dzialy.has(g)) dzialy.set(g, new Set()); dzialy.get(g).add(x); }
      else for (const p of produkty) { const g = d.grupa(p), x = d.lista(p)[0]; if (!x) continue; if (!dzialy.has(g)) dzialy.set(g, new Set()); dzialy.get(g).add(x); }
      const grupy = [...dzialy].map(([g, kat]) => [g, opcje.filter(([x]) => kat.has(x))]).filter(([, ops]) => ops.length).sort((a, b) => (d.kolejnoscGrup ? d.kolejnoscGrup.indexOf(a[0]) - d.kolejnoscGrup.indexOf(b[0]) : 0) || b[1].reduce((s, o) => s + o[1], 0) - a[1].reduce((s, o) => s + o[1], 0) || a[0].localeCompare(b[0], 'pl'));
      el.innerHTML = `${d.wstep ? `<p class="meta">${d.wstep}</p>` : ''}<div class="filtr-drzewo">${grupy.map(([g, ops]) => {
        const wszystkie = ops.every(([x]) => w.has(x)), czesc = !wszystkie && ops.some(([x]) => w.has(x));
        return `<fieldset class="filtr-dzial"><legend><label class="filtr-opcja filtr-dzial-glowa"><input type="checkbox" data-dzial="${esc(g)}"${wszystkie ? ' checked' : ''}${czesc ? ' data-czesc' : ''}><span>${esc(g)}</span><span class="meta liczba">${d.grupaOpcji ? produkty.filter((p) => pasuje(p, otwarty) && d.lista(p).some((x) => d.grupaOpcji(x) === g)).length : ops.reduce((s, o) => s + o[1], 0)}</span></label></legend>${!d.rozwiniete ? ops.map(opcja).join('')
          : `<details data-grupa="${esc(g)}"${rozwiniete.has(g) || (!zwiniete.has(g) && (d.rozwiniete.includes(g) || ops.some(([x]) => w.has(x)))) ? ' open' : ''}><summary><span class="gdy-zwiniete">Pokaż ${ops.length} ${odmiana(ops.length, 'rozmiar', 'rozmiary', 'rozmiarów')}${ops.some(([x]) => w.has(x)) ? ` · zaznaczone: ${ops.filter(([x]) => w.has(x)).length}` : ''}</span><span class="gdy-rozwiniete">Zwiń</span></summary>${ops.map(opcja).join('')}</details>`}</fieldset>`;
      }).join('')}</div>`;
      el.querySelectorAll('[data-czesc]').forEach((x) => { x.indeterminate = true; });
    } else el.innerHTML = `${d.wstep ? `<p class="meta">${d.wstep}</p>` : ''}<div class="filtr-opcje">${opcje.map(opcja).join('')}</div>`;
  } else if (otwarty === 'cena') {
    const inny = wybrane.stan?.naklad;
    el.innerHTML = `<p class="meta">${swiat === 'odziez' ? 'Cena netto za sztukę bez znakowania (cennik znakowania odzieży jest w przygotowaniu).' : 'Cena netto za sztukę z najtańszym nadrukiem 1 kolor przy tym nakładzie.'} Podaj nakład, a pokażemy produkty, które się zmieszczą.</p>
      <div class="zakres"><div class="pole"><label for="f-naklad">Nakład (szt.)</label><input id="f-naklad" data-pole="naklad" inputmode="numeric" placeholder="${esc(inny || 'np. 500')}" value="${esc(w.naklad)}"></div>
      <div class="pole"><label for="f-max">Cena maks. (zł/szt.)</label><input id="f-max" data-pole="max" inputmode="decimal" placeholder="np. 12" value="${esc(w.max)}"></div></div>
      <p class="meta podpowiedz" id="f-podpowiedz" hidden>Wpisz nakład – bez niego nie policzymy ceny ze zdobieniem.</p>`;
  } else {
    const inny = wybrane.cena?.naklad;
    el.innerHTML = `<p class="meta">Ile sztuk potrzebujesz? Pokażemy produkty, które mają tyle od ręki w jednym kolorze.</p>
      <div class="zakres"><div class="pole"><label for="f-stan">Nakład (szt.)</label><input id="f-stan" data-pole="naklad" inputmode="numeric" placeholder="${esc(inny || 'np. 500')}" value="${esc(w.naklad)}"></div></div>`;
  }
}
/** Pola filtra na czerwono, gdy naprawdę zawężają wyniki; cena maks. działa dopiero z nakładem. */
function oznaczPola() {
  const w = wybrane[otwarty]; if (!w || FILTRY[otwarty].lista) return;
  const n = liczbaZ(w.naklad ?? '') !== null;
  document.querySelector('#filtr-panel [data-pole="naklad"]')?.classList.toggle('aktywne', n);
  document.getElementById('f-max')?.classList.toggle('aktywne', n && liczbaZ(w.max ?? '') !== null);
  const pod = document.getElementById('f-podpowiedz');
  if (pod) pod.hidden = n || liczbaZ(w.max ?? '') === null;
}
const naZamowienie = (p) => (p.wycenaIndywidualna || p.dzial === 'Produkcja na zamówienie' ? 1 : 0);
const PRZEGRODA = `<div class="przegroda-zamowienie" role="note"><h3 class="h3">Produkcja na zamówienie</h3><p class="meta">Te produkty powstają od zera pod Twoje logo. Cenę i minimalny nakład podajemy w wycenie, a termin jest wyraźnie dłuższy niż przy produktach z magazynu.</p></div>`;
function rysujKatalog() {
  const pas = produkty.filter((p) => pasuje(p) && pasujeSzukane(p)), c = (p) => { const x = cenaPrzy(p) ?? p.cenaOd; return x ? Number(x.cenaSzt) : Infinity; };
  const wg = { tanio: (a, b) => c(a) - c(b), drogo: (a, b) => (c(b) === Infinity ? -1 : c(b)) - (c(a) === Infinity ? -1 : c(a)), stan: (a, b) => b.stan - a.stan, pop: (a, b) => (b.pop ?? 0) - (a.pop ?? 0) }[document.getElementById('kolejnosc').value];
  // produkcja na zamówienie zawsze za produktami z magazynu, przy każdej kolejności
  pas.sort((a, b) => naZamowienie(a) - naZamowienie(b) || (wg ? wg(a, b) : 0));
  const filtrowane = aktywne.some(ileWybranych) || !!szukane, widac = Math.min(ileWidac, pas.length);
  document.getElementById('wynik').textContent = filtrowane ? `${odmiana(pas.length, 'Pasuje', 'Pasują', 'Pasuje')} ${produktow(pas.length)} z ${produkty.length}${szukane ? ` dla „${esc(szukane)}”` : ''}` : `${produktow(liczba)}, ceny od ${zl(ogolem[swiat].najtaniej)}`;
  document.getElementById('sciana').innerHTML = pas.slice(0, widac).map((p, i, l) => (naZamowienie(p) && (i === 0 || !naZamowienie(l[i - 1])) ? PRZEGRODA : '') + kafel(p)).join('') || '<p class="brak">Nic nie pasuje do wszystkich filtrów naraz. Usuń jeden z nich albo opisz potrzebę asystentowi.</p>';
  document.getElementById('stronicowanie').innerHTML = !pas.length ? '' : `<span class="meta">Pokazano ${widac} z ${filtrowane ? pas.length : liczba}</span>${widac < pas.length || !filtrowane ? `<button class="przycisk drugi" type="button" id="wiecej">Pokaż kolejne</button>` : ''}`;
}
function odswiez() { przelicz(); ileWidac = 24; rysujFiltry(); rysujKatalog(); }
document.addEventListener('szukaj', (e) => { szukane = e.detail; history.replaceState(null, '', `?q=${encodeURIComponent(szukane)}#katalog`); odswiez(); document.getElementById('katalog').scrollIntoView({ behavior: 'smooth' }); });

const katalog = document.getElementById('katalog');
katalog.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.filtr) { const f = b.dataset.filtr; otwarty = otwarty === f ? null : f; rysujFiltry(); rysujPanel(); document.querySelector(`[data-filtr="${f}"]`).focus(); }
  else if (b.dataset.zdejmij) { const f = b.dataset.zdejmij, d = FILTRY[f]; if (d.lista) { for (const x of wybrane[f]) if (esc(x) === esc(b.dataset.v)) wybrane[f].delete(x); } else wybrane[f] = pusty(f); odswiez(); rysujPanel(); }
  else if ('wyczysc' in b.dataset) { for (const f of aktywne) wybrane[f] = pusty(f); odswiez(); rysujPanel(); }
  else if (b.id === 'wiecej') {
    const pas = produkty.filter((p) => pasuje(p) && pasujeSzukane(p)).length;
    if (ileWidac < pas) { ileWidac += 24; rysujKatalog(); } else notkaMakiety(`Makieta ma wczytane ${pas} produktów. Kolejne dojdą po podłączeniu sklepu do silnika.`);
  }
});
document.getElementById('filtr-panel').addEventListener('input', (e) => {
  if (!otwarty || !FILTRY[otwarty]) return; // panel zamknięty – pola zostają w DOM, ale nic nie filtrują
  const el = e.target;
  if (el.type === 'checkbox' && el.dataset.dzial !== undefined) {
    const d = FILTRY[otwarty];
    const kat = d.grupaOpcji ? new Set(produkty.flatMap(d.lista).filter((x) => esc(d.grupaOpcji(x)) === esc(el.dataset.dzial)))
      : new Set(produkty.filter((p) => esc(d.grupa(p)) === esc(el.dataset.dzial)).map((p) => d.lista(p)[0]).filter(Boolean));
    for (const x of kat) wybrane[otwarty][el.checked ? 'add' : 'delete'](x);
    odswiez(); rysujPanel(); document.querySelector(`[data-dzial="${CSS.escape(el.dataset.dzial)}"]`)?.focus(); return;
  }
  if (el.type === 'checkbox') { const x = [...new Set(produkty.flatMap(FILTRY[otwarty].lista))].find((y) => esc(y) === esc(el.value)); wybrane[otwarty][el.checked ? 'add' : 'delete'](x); }
  else if (el.dataset.pole) { wybrane[otwarty][el.dataset.pole] = el.value.trim(); oznaczPola(); }
  odswiez();
});
// zwinięte grupy (rozmiary): pamiętamy, co klient rozwinął, bo panel rysuje się od nowa po każdym kliknięciu
const rozwiniete = new Set(), zwiniete = new Set();
document.getElementById('filtr-panel').addEventListener('toggle', (e) => {
  const g = e.target.dataset?.grupa; if (!g) return;
  if (e.target.open) { rozwiniete.add(g); zwiniete.delete(g); } else { rozwiniete.delete(g); zwiniete.add(g); }
  // panel nie rysuje się od nowa po kliknięciu rozmiaru – licznik zaznaczonych odświeżamy przy zwijaniu
  const n = e.target.querySelectorAll('input:checked').length, opis = e.target.querySelector('.gdy-zwiniete');
  if (opis) opis.textContent = opis.textContent.replace(/ · zaznaczone: \d+$/, '') + (n ? ` · zaznaczone: ${n}` : '');
}, true);
document.getElementById('kolejnosc').addEventListener('change', () => { ileWidac = 24; rysujKatalog(); });

przelicz(); rysujFiltry(); rysujKatalog(); BLOKI.forEach(([id]) => rysujBlok(id));
let kol = kolumny();
addEventListener('resize', () => { if (kolumny() !== kol) { kol = kolumny(); BLOKI.forEach(([id]) => rysujBlok(id)); } });

uruchomAsystenta();
scena(document.getElementById('scena'), swiat);
if (szukane) { document.querySelector('.szukaj input').value = szukane; requestAnimationFrame(() => document.getElementById('katalog').scrollIntoView()); }

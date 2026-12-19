/* Filtry list produktów – jeden silnik dla katalogu (assets/lista.js: index.html, odziez.html) i bloków „Gadżety”
   i „Odzież” na stronach branż (assets/branza.js). Wygląd: klasy .filtry, .filtr, .filtr-panel, .wybrane-filtry, .zeton
   w style.css; na stronach branż te same klasy przebarwia motyw branży (branza.css, .sekcja-sklepu).

   Eksport:
   - ZESTAWY                filtry każdego świata w kolejności przycisków, nazwa filtra działu, drzewo kategorii
   - uruchomFiltry(o)       podpina filtry do listy produktów, zwraca { pasuje, cenaPrzy, filtrowane, odswiez }
       o.swiat              'gadzety' | 'odziez'
       o.produkty           wszystkie produkty listy (filtry liczą na nich, nie na tym, co akurat widać)
       o.korzen             element, który łapie kliknięcia w przyciski filtrów i żetony
       o.pasek, o.panel, o.zetony   kontenery: przyciski filtrów, panel opcji (id panelu: „<prefiks>filtr-panel”;
                            prefiks trafia też do id pól panelu, więc dwa bloki na jednej stronie się nie gryzą), żetony
       o.bez                filtry zestawu do pominięcia (strony branż: ['branze', 'oznaczenia'])
       o.naZmiane()         po każdej zmianie filtrów: lista rysuje się od nowa
       pasuje(p, bez?)      czy produkt przechodzi przez filtry (bez = jeden filtr pominięty, do liczników opcji)
       cenaPrzy(p)          { cenaSzt, naklad } przy nakładzie z filtra ceny albo null
       filtrowane()         czy któryś filtr zawęża listę
       odswiez()            przelicza i rysuje filtry, potem woła naZmiane (np. po zmianie wyszukiwanej frazy)
   - napisWyniku(n, z)      „Pasuje 12 produktów z 340”
   - pustyWynik(podpowiedz) akapit „Nic nie pasuje do wszystkich filtrów naraz.” z podpowiedzią, co dalej (HTML)
   - grupyZBarw(warianty)   grupy kolorów filtra z barw wariantów (migawki stron branż ich nie powtarzają)
   Filtr bez żadnej opcji w danej liście (np. Eko w bloku bez produktów eko) nie dostaje przycisku. */
import { esc, odmiana, porownajRozmiary } from './sklep.js';

export const ZESTAWY = {
  gadzety: { filtry: ['dzial', 'branze', 'kolekcje', 'grupy', 'cena', 'stan', 'oznaczenia'], nazwaDzialu: 'Kategoria', drzewo: true },
  odziez: { filtry: ['marka', 'dzial', 'dlaKogo', 'cechy', 'grupy', 'rozmiary', 'sklad', 'eko', 'cena', 'stan', 'oznaczenia'], nazwaDzialu: 'Rodzaj', drzewo: false },
};

const strzalka = '<svg class="ikona" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const produktow = (n) => `${n} ${odmiana(n, 'produkt', 'produkty', 'produktów')}`;
export const napisWyniku = (n, z) => `${odmiana(n, 'Pasuje', 'Pasują', 'Pasuje')} ${produktow(n)} z ${z}`;
export const pustyWynik = (podpowiedz) => `<p class="brak">Nic nie pasuje do wszystkich filtrów naraz. ${podpowiedz}</p>`;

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
const GRUPA_BARWY = Object.fromEntries(Object.entries(BARWY_GRUP).map(([g, b]) => [b, g]));
/** Katalog barwi warianty kolorem ich grupy, więc grupy da się odtworzyć z barw (generator stron branż sprawdza to przy każdej migawce). */
export const grupyZBarw = (warianty) => [...new Set((warianty ?? []).map((w) => GRUPA_BARWY[String(w.barwa).toUpperCase()]).filter(Boolean))];

/** Definicje filtrów jednej listy (cechy rodzaju odzieży dochodzą do nich w trakcie, „c:<cecha>”). */
function definicje({ nazwaDzialu, drzewo }) {
  return {
    // gadżety: drzewo – dział (nagłówek, zaznacza cały dział) → kategorie; odzież: jedna lista rodzajów
    dzial: drzewo ? { nazwa: nazwaDzialu, lista: (p) => [p.kategoria], grupa: (p) => p.dzial } : { nazwa: nazwaDzialu, lista: (p) => [p.dzial] },
    branze: { nazwa: 'Branża', lista: (p) => p.branze ?? [], wstep: 'Gadżety, które firmy z danej branży zamawiają najczęściej – na inspirację. Jeden produkt pasuje zwykle do kilku branż.',
      kolejnosc: ['Szkoły i uczelnie', 'Medycyna i zdrowie', 'Budownictwo', 'Przemysł i produkcja', 'Transport i logistyka', 'Motoryzacja', 'Finanse i ubezpieczenia', 'Biuro i usługi dla firm', 'IT i nowe technologie', 'Konferencje i targi', 'HoReCa', 'Sport i kluby', 'Urzędy i samorządy', 'Fundacje i wolontariat', 'Rolnictwo'] },
    kolekcje: { nazwa: 'Kolekcje', lista: (p) => p.kolekcje ?? [], wstep: 'Kolekcje naszych katalogów. YourChoice to produkcja na zamówienie: duże nakłady, długi termin, każdą ofertę przygotowujemy indywidualnie.' },
    marka: { nazwa: 'Marka', lista: (p) => (p.marka ? [p.marka] : []), grupa: (p) => (p.klasa === 'Robocza' ? 'Odzież robocza' : p.klasa ? `Klasa ${p.klasa.toLowerCase()}` : 'Pozostałe marki'),
      kolejnoscGrup: ['Klasa premium', 'Klasa standard', 'Klasa ekonomiczna', 'Odzież robocza', 'Pozostałe marki'],
      wstep: 'Marka mówi o koszulce więcej niż opis. Dzielimy marki na klasy: premium to najlepsze dzianiny i szycie, standard – solidna jakość na co dzień, ekonomiczna – gdy liczy się duży nakład w dobrej cenie. Marki odzieży roboczej mają osobną grupę. Nagłówek klasy zaznacza wszystkie jej marki.' },
    dlaKogo: { nazwa: 'Dla kogo', lista: (p) => p.dlaKogo ?? [], kolejnosc: ['On', 'Ona', 'Dziecko'], etykieta: (x) => x.toUpperCase(),
      wstep: 'Produkty unisex są i pod ON, i pod ONA.' },
    sklad: { nazwa: 'Skład', lista: (p) => p.sklad ?? [], kolejnosc: ['100% bawełna', 'Bawełna z domieszką', 'Poliester', 'Mieszanka', 'Z elastanem'], ukryjPuste: true },
    eko: { nazwa: 'Eko', lista: (p) => p.eko ?? [], ukryjPuste: true },
    grupy: { nazwa: 'Kolor', lista: (p) => p.grupy ?? [], probki: true },
    // dostawcy piszą 2XL albo XXL – w filtrze jedna wartość
    rozmiary: { nazwa: 'Rozmiar', lista: rozmiaryProduktu, grupaOpcji: grupaRozmiaru, rozwiniete: ['Rozmiary klasyczne'], etykieta: etykietaRozmiaru, zeton: zetonRozmiaru, kolejnoscGrup: GRUPY_ROZMIAROW,
      sortuj: (a, b) => porownajRozmiary(samRozmiar(a[0]), samRozmiar(b[0])), ukryjPuste: true,
      wstep: 'Rozmiary w grupach, bo „38” bywa rozmiarem damskim, butem albo kołnierzykiem. Dziecięce oznaczenia literowe (np. XL) to rozmiary dziecięce według tabeli producenta – podajemy ją na karcie produktu.' },
    cena: { nazwa: 'Cena', pola: ['naklad', 'max'] },
    stan: { nazwa: 'Stan magazynowy', pola: ['naklad'] },
    oznaczenia: { nazwa: 'Oznaczenie produktu', lista: (p) => p.oznaczenia ?? [], kolejnosc: ['Nowość', 'Promocja', 'Bestseller', 'Święta'] },
  };
}

const pierwszaLiczba = (x) => (/^do /.test(x) ? 0 : Number(/\d+/.exec(x)?.[0] ?? 0));
const liczbaZ = (s) => { const n = Number(String(s).replace(',', '.')); return s === '' || !Number.isFinite(n) ? null : n; };

export function uruchomFiltry({ swiat, produkty, korzen, pasek, panel, zetony, bez = [], naZmiane = () => {} }) {
  const zestaw = ZESTAWY[swiat], FILTRY = definicje(zestaw), P = panel.id.replace(/filtr-panel$/, '');
  // filtr bez żadnej opcji w tej liście nie dostaje przycisku (w katalogu każdy ma opcje)
  const lista = zestaw.filtry.filter((f) => !bez.includes(f) && (f === 'cechy' || !FILTRY[f].lista || produkty.some((p) => FILTRY[f].lista(p).some(Boolean))));
  const pusty = (f) => (FILTRY[f].lista ? new Set() : Object.fromEntries(FILTRY[f].pola.map((x) => [x, ''])));
  const wybrane = Object.fromEntries(lista.filter((f) => f !== 'cechy').map((f) => [f, pusty(f)]));
  // zwinięte grupy (rozmiary): pamiętamy, co klient rozwinął, bo panel rysuje się od nowa po każdym kliknięciu
  const rozwiniete = new Set(), zwiniete = new Set();
  let aktywne = [], otwarty = null;

  /* Filtry rodzaju (odzież, wzór: Lynka): po wybraniu rodzaju dochodzą jego cechy – koszulki: rękaw i dekolt, bluzy: kaptur i zamek… */
  function cechyRodzaju() {
    if (!lista.includes('cechy') || !wybrane.dzial?.size) return [];
    const klucze = [];
    for (const p of produkty) if (wybrane.dzial.has(p.dzial)) for (const k of Object.keys(p.cechy ?? {})) if (!klucze.includes(k)) klucze.push(k);
    for (const k of klucze) {
      FILTRY['c:' + k] ??= { nazwa: k, rodzaju: true, lista: (p) => p.cechy?.[k] ?? [], ukryjPuste: true, ...(/Gramatura|Panele/.test(k) ? { sortuj: (a, b) => pierwszaLiczba(a[0]) - pierwszaLiczba(b[0]) } : {}) };
      wybrane['c:' + k] ??= new Set();
    }
    return klucze.map((k) => 'c:' + k);
  }
  /** Lista filtrów na teraz; cechy rodzaju, który przestał być wybrany, zdejmujemy (nie mogą filtrować niewidocznie). */
  function przelicz() {
    aktywne = lista.flatMap((f) => (f === 'cechy' ? cechyRodzaju() : [f]));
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
    pasek.innerHTML = aktywne.map((f) => `<button class="filtr${FILTRY[f].rodzaju ? ' filtr-rodzaju' : ''}${ileWybranych(f) ? ' aktywny' : ''}" type="button" data-filtr="${f}" aria-expanded="${otwarty === f}" aria-controls="${panel.id}">${FILTRY[f].nazwa}${ileWybranych(f) ? `<span class="licznik" aria-label="aktywne: ${ileWybranych(f)}">${ileWybranych(f)}</span>` : ''}${strzalka}</button>`).join('');
    const lz = aktywne.flatMap((f) => {
      const d = FILTRY[f], w = wybrane[f];
      if (d.lista) return [...w].map((x) => [f, x, d.zeton ? d.zeton(x) : x]);
      if (!ileWybranych(f)) return [];
      return [[f, '', f === 'cena' ? `${w.max !== '' ? `do ${w.max} zł/szt.` : 'cena'} przy ${w.naklad} szt.` : `${w.naklad} szt. od ręki`]];
    });
    zetony.innerHTML = lz.map(([f, v, n]) => `<button type="button" class="zeton" data-zdejmij="${f}" data-v="${esc(v)}">${esc(n)}<span aria-hidden="true">×</span><span class="ukryte"> – usuń filtr</span></button>`).join('')
      + (lz.length ? '<button type="button" class="link-przycisk" data-wyczysc>Wyczyść wszystkie</button>' : '');
  }
  function rysujPanel() {
    const el = panel;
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
      <div class="zakres"><div class="pole"><label for="${P}f-naklad">Nakład (szt.)</label><input id="${P}f-naklad" data-pole="naklad" inputmode="numeric" placeholder="${esc(inny || 'np. 500')}" value="${esc(w.naklad)}"></div>
      <div class="pole"><label for="${P}f-max">Cena maks. (zł/szt.)</label><input id="${P}f-max" data-pole="max" inputmode="decimal" placeholder="np. 12" value="${esc(w.max)}"></div></div>
      <p class="meta podpowiedz" id="${P}f-podpowiedz" hidden>Wpisz nakład – bez niego nie policzymy ceny ze zdobieniem.</p>`;
    } else {
      const inny = wybrane.cena?.naklad;
      el.innerHTML = `<p class="meta">Ile sztuk potrzebujesz? Pokażemy produkty, które mają tyle od ręki w jednym kolorze.</p>
      <div class="zakres"><div class="pole"><label for="${P}f-stan">Nakład (szt.)</label><input id="${P}f-stan" data-pole="naklad" inputmode="numeric" placeholder="${esc(inny || 'np. 500')}" value="${esc(w.naklad)}"></div></div>`;
    }
  }
  /** Pola filtra wyróżnione, gdy naprawdę zawężają wyniki; cena maks. działa dopiero z nakładem. */
  function oznaczPola() {
    const w = wybrane[otwarty]; if (!w || FILTRY[otwarty].lista) return;
    const n = liczbaZ(w.naklad ?? '') !== null;
    panel.querySelector('[data-pole="naklad"]')?.classList.toggle('aktywne', n);
    document.getElementById(P + 'f-max')?.classList.toggle('aktywne', n && liczbaZ(w.max ?? '') !== null);
    const pod = document.getElementById(P + 'f-podpowiedz');
    if (pod) pod.hidden = n || liczbaZ(w.max ?? '') === null;
  }
  function odswiez() { przelicz(); rysujFiltry(); naZmiane(); }

  korzen.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || !(pasek.contains(b) || zetony.contains(b))) return;
    if (b.dataset.filtr) { const f = b.dataset.filtr; otwarty = otwarty === f ? null : f; rysujFiltry(); rysujPanel(); pasek.querySelector(`[data-filtr="${f}"]`).focus(); }
    else if (b.dataset.zdejmij) { const f = b.dataset.zdejmij, d = FILTRY[f]; if (d.lista) { for (const x of wybrane[f]) if (esc(x) === esc(b.dataset.v)) wybrane[f].delete(x); } else wybrane[f] = pusty(f); odswiez(); rysujPanel(); }
    else if ('wyczysc' in b.dataset) { for (const f of aktywne) wybrane[f] = pusty(f); odswiez(); rysujPanel(); }
  });
  panel.addEventListener('input', (e) => {
    if (!otwarty || !FILTRY[otwarty]) return; // panel zamknięty – pola zostają w DOM, ale nic nie filtrują
    const el = e.target;
    if (el.type === 'checkbox' && el.dataset.dzial !== undefined) {
      const d = FILTRY[otwarty];
      const kat = d.grupaOpcji ? new Set(produkty.flatMap(d.lista).filter((x) => esc(d.grupaOpcji(x)) === esc(el.dataset.dzial)))
        : new Set(produkty.filter((p) => esc(d.grupa(p)) === esc(el.dataset.dzial)).map((p) => d.lista(p)[0]).filter(Boolean));
      for (const x of kat) wybrane[otwarty][el.checked ? 'add' : 'delete'](x);
      odswiez(); rysujPanel(); panel.querySelector(`[data-dzial="${CSS.escape(el.dataset.dzial)}"]`)?.focus(); return;
    }
    if (el.type === 'checkbox') { const x = [...new Set(produkty.flatMap(FILTRY[otwarty].lista))].find((y) => esc(y) === esc(el.value)); wybrane[otwarty][el.checked ? 'add' : 'delete'](x); }
    else if (el.dataset.pole) { wybrane[otwarty][el.dataset.pole] = el.value.trim(); oznaczPola(); }
    odswiez();
  });
  panel.addEventListener('toggle', (e) => {
    const g = e.target.dataset?.grupa; if (!g) return;
    if (e.target.open) { rozwiniete.add(g); zwiniete.delete(g); } else { rozwiniete.delete(g); zwiniete.add(g); }
    // panel nie rysuje się od nowa po kliknięciu rozmiaru – licznik zaznaczonych odświeżamy przy zwijaniu
    const n = e.target.querySelectorAll('input:checked').length, opis = e.target.querySelector('.gdy-zwiniete');
    if (opis) opis.textContent = opis.textContent.replace(/ · zaznaczone: \d+$/, '') + (n ? ` · zaznaczone: ${n}` : '');
  }, true);

  /** Ustawia filtr z listą opcji z zewnątrz (np. „Wszystkie bestsellery w katalogu” na stronie głównej);
      z `tylko: true` zdejmuje wszystkie inne filtry. */
  function ustaw(f, wartosci, { tylko = false } = {}) {
    if (!FILTRY[f]?.lista || !wybrane[f]) return false;
    if (tylko) for (const x of Object.keys(wybrane)) wybrane[x] = x.startsWith('c:') ? new Set() : pusty(x);
    wybrane[f] = new Set(wartosci); odswiez(); rysujPanel(); return true;
  }

  przelicz(); rysujFiltry();
  return { pasuje, cenaPrzy, filtrowane: () => aktywne.some(ileWybranych), odswiez, ustaw };
}

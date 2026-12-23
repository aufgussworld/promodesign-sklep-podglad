/* Karta farb (projekt B1, etap 4): jeden moduł dla koszyka i edytora nadruku.
   Rysuje farby przy pliku, pytania do klienta, biel i wersje w jednej farbie. O zmianie i odświeżeniu decyduje strona (api).
   Słownik: kolor = to, co jest w pliku; farba = to, czym drukujemy; numer = tylko tam, gdzie klient go wpisuje.
   Numery T… są zmyślone, patrz assets/farby.js. */
import { esc, zl, odmiana } from './sklep.js';
import * as N from './nadruk.js';
import { farba, etykieta, standard, najblizsze, opisZgodnosci, opisFarby, opisyListy, roznica, bialy, czarny, lab, szukajNumeru } from './farby.js';

/** Próbki innych kolorów tego samego gadżetu (edytor i blokada „biały na białym”). */
export const probkiKolorow = (i, nazwa, tylkoInne = false) => { const teraz = N.D.pozycje[i].kolor, k = N.koloryProduktu(i).filter((x) => !tylkoInne || x.nazwa !== teraz); return k.length ? `<div class="fk-kolory" role="group" aria-label="${nazwa}">${k.map((x) => `<button type="button" data-kolor="${esc(x.nazwa)}" aria-pressed="${x.nazwa === teraz}"><i style="background:${x.barwa}"></i>${esc(x.nazwa)}</button>`).join('')}</div>` : ''; };
/** Selektor elementu, który po przerysowaniu strony wskaże to samo miejsce (dla klawiatury). */
export function adresElementu(el) {
  if (!el || el === document.body) return null; if (el.id) return `#${CSS.escape(el.id)}`;
  const d = Object.entries(el.dataset).map(([k, v]) => `[data-${k.replace(/[A-Z]/g, (x) => `-${x.toLowerCase()}`)}="${CSS.escape(v)}"]`).join(''), n = el.name ? `[name="${CSS.escape(el.name)}"][value="${CSS.escape(el.value)}"]` : '';
  return d || n ? `${el.tagName.toLowerCase()}${d}${n}` : null;
}

const { ZNAK } = N;
const gr = (x) => zl(x / 100);
/** Kwota zawsze ze słowem: sam minus nie mówi, czy to rabat, czy dopłata. */
export const taniej = (x) => `${x < 0 ? 'taniej' : 'drożej'} o ${gr(Math.abs(x))}`;
export const naKoszyk = (x) => (x ? `w koszyku ${taniej(x)}` : 'cena bez zmian');
/** Miejsce bez dopisku o technice, bo technika stoi tuż obok: „przód (transfer)” → „, przód”. */
const bezNawiasu = (m) => (m ? `, ${esc(m.replace(/ \([^)]*\)$/, ''))}` : '');
const wNawiasie = (x) => (x ? ` (${naKoszyk(x)})` : '');
/** Miejsce nadruku białe na oko, choć nazwa koloru produktu mówi „biały z czymś”. */
const bialePole = (m) => { const x = /^biał/i.test(m.produkt) && m.tlo && lab(m.tlo); return Boolean(x) && x.l > 86 && Math.hypot(x.a, x.b) < 5; };
const wielka = (x) => x[0].toUpperCase() + x.slice(1), mala = (x) => x[0].toLowerCase() + x.slice(1);
const nadrukow = (n) => `${n} ${n === 1 ? 'nadruku' : 'nadruków'}`;
const lista = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} i ${a.at(-1)}`);
/** „niebieski” → „niebieskiego”, „zielony 2” → „zielonego 2”. */
const kogo = (x) => x.replace(/([iy])(?=$| \d)/, (z) => (z === 'i' ? 'iego' : 'ego'));
const czym = (kod) => ({ czarna: 'czarną farbą', biala: 'białą farbą' }[kod] ?? `farbą ${kod}`);
const T = (kod) => `<b class="liczba">${kod}</b>`;
/** Kolor z pliku i farba obok siebie, bez przerwy: tak najłatwiej zobaczyć różnicę. */
const para = (a, b, klasa = '') => `<i class="fk-para${klasa}" style="--a:${a};--b:${b}" aria-hidden="true"></i>`;

/** api: S() – stan; zmien(tekst, fn, skup) – zmiana z „Cofnij”; odswiez(skup, doNiej) – samo przerysowanie; nr – nadruk w edytorze albo null; naKolei(id) – czy sprawa tego pliku jest teraz pierwsza (tylko ona ma ciemny przycisk). */
export function kartaFarb(api) {
  /* plik – otwarta karta; hex – otwarta lista farb; proba – farby zaznaczone w pytaniach, osobno dla każdego koloru; moje – numery wpisane przez klienta, zostają na liście farb; numerPrzy – otwarte pole numeru; odp i wpis – odpowiedź na numer przy kolorze odpHex; tlo, znak – ponownie otwarta decyzja o tle albo o tym, które logo z pliku drukujemy; kod, wlasna, wersje, odpW, wpisW – wersje w jednej farbie */
  const U = { plik: null, hex: null, proba: {}, moje: {}, numerPrzy: null, wpis: '', odp: null, odpHex: null, tlo: null, znak: null, kod: null, wlasna: null, wersje: false, odpW: null, wpisW: '' };
  const S = () => api.S(), P = (id) => S().pliki[id];
  /** O ile zmieni się cały koszyk, gdyby klient kliknął. */
  const skutek = (fn) => { const s = structuredClone(S()); fn(s); return N.ceny(s).suma - N.ceny(S()).suma; };
  const nazwa = (id, hex) => P(id).kolory.find((k) => k.hex === hex).nazwa;
  const maNumery = () => S().zrodlo === 'jest' && S().kolejnosc.some((id) => Object.values(P(id).farby ?? {}).some((f) => !standard(f.kod)));

  /** Wygląda jak przycisk, ale klika się w cały kafelek. */
  const WYBIERAM = '<span class="fk-wybieram" aria-hidden="true">Wybieram</span>';
  const CZEKAMY = 'Białą i czarną farbą drukujemy już teraz. Na pozostałe trzeba poczekać, bo nie mamy jeszcze wzornika, czyli próbnika farb. Terminu na razie nie znamy. Logo ustawisz i cenę sprawdzisz już dziś.';
  const PRZERWA = 'Dobieranie farb chwilowo nie działa. Gdy ruszy, farby do Twojego logo pojawią się tu same, a cena od tego nie wzrośnie.';

  // ── Przy pliku ────────────────────────────────────────
  const TRESC = { znak: (q) => `W pliku ${P(q.id).nazwa} są ${N.ileLogo(P(q.id))}.`, tlo: (q) => `Plik ${P(q.id).nazwa} ma białe tło.`, roznica: (q) => `${wielka(nazwa(q.id, q.hex))} wyjdzie wyraźnie inaczej niż w pliku.`, para: () => 'Dla dwóch kolorów z logo najbliższa jest ta sama farba.', nazwa: () => 'Farba zapisana w pliku nie pasuje do koloru logo.' };
  /** O czym jest pytanie, w dwóch słowach: do dopisku przy nadruku i do podsumowania. */
  const temat = (q) => (q.typ === 'znak' ? 'które logo drukujemy' : q.typ === 'tlo' ? 'białe tło w logo' : q.typ === 'para' ? `${nazwa(q.id, P(q.id).farby[q.hex].zKim)} i ${nazwa(q.id, q.hex)}` : `kolor ${nazwa(q.id, q.hex)}`);
  /** Co da się zrobić i ile to zmieni w cenie: do listy „Sprawdzenie koszyka”. */
  const napis = (q) => (q.typ === 'znak' ? 'Wybierz logo' : 'Zdecyduj');
  /** Co drukujemy z pliku, w którym jest kilka logo; stoi na stałe przy pliku i w edytorze. */
  const ktoreZnak = (p) => (p.oZnak === 'calosc' ? 'Drukujemy cały plik, z oboma logo.' : `Drukujemy ${p.znaki[p.oZnak - 1].nazwa}.`);
  const linijkaZnaku = (id) => { const p = P(id); return p.oZnak && p.oZnak !== 'pytanie' && U.plik !== id ? `<p class="fk-znak">${ktoreZnak(p)} <button type="button" class="link-przycisk" data-fk="znak-zmien" data-id="${id}" aria-label="Zmień logo z pliku ${esc(p.nazwa)}">Zmień</button></p>` : ''; };
  function wyjscia(q) {
    if (q.typ === 'znak') return 'Wybierz jedno albo zostaw oba. Teraz na produktach są oba.';
    if (q.typ === 'tlo') return `Możesz je usunąć (${naKoszyk(skutek((s) => N.zmienTlo(s, q.id, P(q.id).rodzaj === 'raster' ? 'samoTlo' : 'bezTla')))}) albo zostawić.`;
    if (q.typ === 'para') return `Możesz wydrukować oba tą samą farbą (${naKoszyk(skutek((s) => odpowiedz(s, q.id, q.hex, 'tak')))}) albo zostawić dwie.`;
    if (q.typ === 'nazwa') return 'Możesz użyć farby z pliku albo dobranej do koloru logo. Cena się nie zmieni.';
    return `Możesz wybrać jedną z trzech najbliższych farb albo podać numer z księgi znaku, bez zmiany ceny.${pelnyHtml(q.id, q.hex) ? ' Na części produktów jest też druk w pełnym kolorze.' : ''}`;
  }
  function wiersz(id, k) {
    const f = P(id).farby?.[k.hex], q = N.pytania(S(), id).find((x) => x.hex === k.hex);
    const co = !f ? (S().zrodlo === 'awaria' ? 'farba pojawi się tu sama' : 'farba pojawi się tu sama, gdy będzie wzornik') : standard(f.kod) ? `standardowa ${etykieta(f.kod)} farba` : q?.typ === 'para' ? `farba ${f.wspolna} albo ${f.kod}` : q?.typ === 'nazwa' ? `farba ${f.zPliku} albo ${f.kod}` : `farba ${f.kod}`, opis = !f ? '' : standard(f.kod) ? 'bez numeru' : q ? 'czeka na Twoją decyzję' : f.d > 5 && f.skad === 'klient' ? 'inny kolor niż w pliku, Twój wybór' : opisZgodnosci(f.d);
    return `<li>${para(k.hex, f ? proponowana(k, f, q) : 'var(--tint-1)')}<span><b>${esc(k.nazwa)}:</b> <span class="liczba">${co}</span>${opis ? `<small>${opis}</small>` : ''}</span></li>`;
  }
  /** Prawa połowa próbki przed decyzją: farba, którą proponujemy; przy dwóch równych propozycjach sam kolor logo. */
  const proponowana = (k, f, q) => (q?.typ === 'nazwa' ? k.hex : farba(q?.typ === 'para' ? f.wspolna : f.kod).hex);
  /** Pierwsze pytanie przy pliku. O logo pytamy też przy pliku, którego żaden nadruk jeszcze nie używa: od tego zależą jego farby. */
  const pierwsze = (id) => (N.najpierw(P(id)) === 'znak' ? { typ: 'znak', id } : N.pytania(S(), id)[0]);
  /** Farby pod plikiem na półce. */
  function przyPliku(id) {
    const p = P(id), q = pierwsze(id), ot = U.plik === id;
    const farby = q?.typ === 'znak' ? '' : p.kolory && p.rodzaj === 'wektor' ? `<ul class="fk-lista">${p.kolory.map((k) => wiersz(id, k)).join('')}</ul>` : `<p class="fk-bez">${p.farbaNie && p.farbaNie !== 'obrazek' ? 'Takie logo' : 'Zwykły obrazek'} drukujemy tylko w pełnym kolorze, a nie każdy produkt ma taki druk.</p>`;
    const przycisk = ((p.kolory?.some((k) => !k.bialy) && S().zrodlo === 'jest') || p.oTlo || (p.oZnak && ot)) && (ot || !['tlo', 'znak'].includes(q?.typ)); // przy pytaniu o tło albo o logo tę samą kartę otwiera „Zdecyduj”
    return `<div class="fk-przy">${linijkaZnaku(id) ? `<div>${linijkaZnaku(id)}${farby}</div>` : farby}${przycisk ? `<button type="button" class="nd-maly" data-fk="karta" data-id="${id}" aria-expanded="${ot}">${ot ? 'Zwiń' : p.kolory ? 'Zmień farby' : 'Zmień tło'}</button>` : ''}</div>
      ${q && !ot ? `<p class="fk-pyta">${ZNAK.ryzyko}<span>${esc(TRESC[q.typ](q))}</span><button type="button" class="nd-maly${api.naKolei?.(id) === false ? '' : ' mocny'}" data-fk="otworz" data-id="${id}" data-hex="${q.hex ?? ''}">${napis(q)}</button></p>` : ''}`;
  }
  /** Dlaczego nie ma numerów i co mimo to da się zamówić; mówimy o tym tylko tam, gdzie któryś nadruk naprawdę czeka. */
  function brakWzornika(nr = null) {
    if (S().zrodlo === 'jest' || !(nr ? [nr] : N.numery(S())).some((x) => N.czekaNaNumer(S(), x))) return '';
    let dzis = '';
    if (nr && S().zrodlo === 'brak') { const { p, m } = N.wynik(S(), nr), t = N.doZamowienia(S(), N.czesci(nr).poz, p), f = N.farbyWersji(p, m).find((x) => !x.bezNumeru && !x.slabo); dzis = t.length ? ` ${wielka(lista(t.map(mala)))} na tym produkcie zamówisz już dziś.` : f ? ` Logo wydrukowane jedną ${czym(f.kod)} zamówisz tu już dziś.` : ''; }
    return `<p class="fk-stan">${ZNAK.uwaga}<span>${S().zrodlo !== 'brak' ? `${PRZERWA} Projekt zatwierdzisz, gdy farby będą dobrane.` : nr ? `Tego nadruku jeszcze nie zamówisz, bo nie mamy jeszcze wzornika, czyli próbnika farb. Możesz za to ustawić logo i sprawdzić cenę.${dzis}` : CZEKAMY}</span></p>`;
  }
  /** Stoi raz na stronie, tam gdzie widać numery. */
  const stopka = () => (maNumery() ? '<p class="fk-stopka">Kolor na ekranie to przybliżenie. O kolorze nadruku decyduje farba o podanym numerze. PANTONE® jest znakiem towarowym Pantone LLC. <strong>Makieta: numery farb od T001 do T842 są zmyślone.</strong></p>' : '');

  // ── Karta ─────────────────────────────────────────────
  function karta(id = U.plik) {
    const p = id && P(id); if (!p) return ''; const pyta = Boolean(pierwsze(id));
    return `<section class="fk" id="karta-farb" aria-labelledby="t-karta"><header><h3 class="h3" id="t-karta" tabindex="-1">${{ znak: 'Logo w pliku', tlo: 'Tło w pliku' }[N.najpierw(p)] ?? (p.kolory ? 'Farby do pliku' : p.oTlo ? 'Tło w pliku' : 'Logo w pliku')} <span class="fk-plik">${N.nazwaPliku(p.nazwa)}</span></h3></header>
      ${p.oZnak ? znak(p, id) : ''}${p.oTlo && N.najpierw(p) !== 'znak' ? tlo(p, id) : ''}
      ${p.kolory && !N.najpierw(p) ? `<p class="meta">Po lewej kolor z Twojego pliku, po prawej ${pyta ? 'proponowana farba' : 'farba, której użyjemy'}. Kwoty są netto.${odcienie(p)}</p>${p.kolory.map((k) => kolor(p, id, k)).join('')}` : ''}<footer><button type="button" class="nd-maly" data-fk="zamknij">${pyta ? 'Zdecyduję później' : 'Gotowe'}</button></footer></section>`;
  }
  /** Dwie czernie w pliku to na produkcie jedna farba; bez tego zdania liczba farb by się nie zgadzała. */
  const odcienie = (p) => ['czarna', 'biala'].map((kod) => [kod, p.kolory.filter((k) => p.farby?.[k.hex]?.kod === kod).length]).filter(([, ile]) => ile > 1).map(([kod, ile]) => ` ${ile === 2 ? 'Dwa' : ile < 5 ? { 3: 'Trzy', 4: 'Cztery' }[ile] : 'Wszystkie'} odcienie ${kod === 'biala' ? 'bieli' : 'czerni'} z pliku wydrukujemy jedną ${czym(kod)}.`).join('');
  /** Ilu nadruków dotknie zmiana tej farby, także przez inne pliki z tym samym kolorem. */
  const ileNadrukow = (id, hex) => N.nadrukiKoloru(S(), id, hex).length + N.blizniaki(S(), id, hex).reduce((a, x) => a + N.nadrukiKoloru(S(), x.id, x.hex).length, 0);
  function zasieg(id, hex) {
    const b = N.blizniaki(S(), id, hex), ile = ileNadrukow(id, hex), inne = [...new Set(b.filter((x) => N.nadrukiKoloru(S(), x.id, x.hex).length).map((x) => P(x.id).nazwa))];
    return ile ? `<p class="meta">Twoja decyzja obejmie ${ile} ${odmiana(ile, 'nadruk robiony', 'nadruki robione', 'nadruków robionych')} farbą${inne.length ? `, także z ${inne.length > 1 ? 'plików' : 'pliku'} ${esc(lista(inne))}` : ''}.</p>` : '';
  }
  /** W drugim pliku ta farba może być już zajęta przez inny kolor; wtedy tam nic nie zmieniamy i mówimy o tym przed kliknięciem. */
  const zostaje = (id, hex, kod) => N.zlaneGdzieIndziej(S(), id, hex, kod).map((c) => `W pliku ${P(c.id).nazwa} zostaje farba ${etykieta(c.w.kod)}, bo ${etykieta(kod)} ma tam już ${nazwa(c.id, c.zKim)}.`).join(' ');
  function kolor(p, id, k) {
    const f = p.farby?.[k.hex]; if (!f) return '';
    const q = N.pytania(S(), id).find((x) => x.hex === k.hex), ot = U.hex === k.hex && !q, st = standard(f.kod), pokazana = q?.typ === 'roznica' ? wybrana(id, k, f) : q?.typ === 'para' ? f.wspolna : q?.typ === 'nazwa' ? null : f.kod;
    const opis = st ? `Standardowa ${etykieta(f.kod)} farba, bez numeru.` : `Farba ${T(f.kod)}${f.skad === 'plik' ? ', zapisana w Twoim pliku' : f.skad === 'klient' && f.d > 5 ? ', Twój wybór' : ''}: ${opisFarby(k.hex, f.kod)}.`;
    const rozne = q ? [] : N.inneNumery(S(), id, k.hex), r = rozne.length ? skutek((s) => N.wyrownaj(s, id, k.hex)) : 0, zlane = rozne.length ? N.zlaneGdzieIndziej(S(), id, k.hex, f.kod, true) : [];
    return `<article class="fk-kolor${q ? ' pyta' : ''}" id="fk-${id}-${k.hex.slice(1)}">
      <div class="fk-duza">${para(k.hex, pokazana ? farba(pokazana).hex : k.hex)}${pokazana ? `<span>z pliku</span><span>farba ${etykieta(pokazana)}</span>` : '<span class="cala">kolor logo</span>'}</div>
      <div class="fk-tresc"><h4 tabindex="-1">${esc(wielka(k.nazwa))}</h4>${q ? pytanie(p, id, k, f, q) : `<p>${opis}${f.wspolna ? ` Najbliższą farbę, ${T(f.wspolna)}, ma już ${esc(nazwa(id, f.zKim))}, więc ten kolor dostał następną.` : ''}</p>
        ${rozne.map((x) => `<p class="fk-rozne">${ZNAK.uwaga}<span>W pliku ${esc(P(x.id).nazwa)} ten sam kolor ma ${standard(x.w.kod) ? `standardową farbę: ${etykieta(x.w.kod)}` : `farbę ${T(x.w.kod)}`}.</span></p>`).join('')}${zlane.map((c) => `<p class="fk-rozne">${ZNAK.ryzyko}<span>Uwaga: w pliku ${esc(P(c.id).nazwa)} farbę ${etykieta(f.kod)} ma już ${esc(nazwa(c.id, c.zKim))}. Po zmianie oba kolory będą tam identyczne i mogą zlać się w plamę.</span></p>`).join('')}${rozne.length ? `<button type="button" class="nd-maly" data-fk="wyrownaj" data-id="${id}" data-hex="${k.hex}">Wszędzie farba ${etykieta(f.kod)}${wNawiasie(r)}</button>` : ''}
        ${bialy(k.hex) ? '' : `<button type="button" class="nd-maly" data-fk="kolor" data-id="${id}" data-hex="${k.hex}" aria-expanded="${ot}">${ot ? 'Zwiń' : f.skad === 'klient' ? 'Zmień decyzję' : 'Zmień farbę'}</button>`}
        ${ot ? `${wybor(id, k, f)}${numer(id, k)}` : ''}`}
        ${!bialy(k.hex) && (ot || (q && q.typ !== 'roznica')) ? zasieg(id, k.hex) : ''}</div></article>`;
  }
  /** Farby najbliżej tego koloru; zajęte przez inny kolor z logo pomijamy. */
  const najblizej = (id, hex) => najblizsze(hex, 3, Object.entries(P(id).farby).filter(([h]) => h !== hex).map(([, x]) => x.kod));
  /** Czego klient nie widzi po samej próbce: ta farba należy już do innego koloru z logo. */
  function zleje(id, hex, kod) {
    const inny = Object.entries(P(id).farby).find(([h, x]) => h !== hex && x.kod === kod)?.[0]; if (!inny) return '';
    const naSobie = Object.entries(P(id).na ?? {}).some(([a, b]) => [P(id).czesci[a], P(id).czesci[b]].sort().join() === [hex, inny].sort().join());
    return `Tą farbą drukujemy już kolor ${nazwa(id, inny)}, więc oba wyjdą tak samo.${naSobie ? ' W logo jeden leży na drugim, dlatego zleją się w jedną plamę.' : ''} ${wielka(naKoszyk(skutek((s) => N.ustawFarbe(s, id, hex, kod))))}.`;
  }
  /** Lista „Zmień farbę”: wybór działa od razu, z ceną, gdy zmienia się liczba farb. Numer wpisany przez klienta zostaje na niej, także gdy zaznaczy on inną farbę. */
  function wybor(id, k, f) {
    const n = [...(czarny(k.hex) ? [{ ...farba('czarna'), kod: 'czarna' }] : []), ...najblizej(id, k.hex)].slice(0, 3), moja = U.moje[`${id}|${k.hex}`], dolozone = [...new Set([moja, f.kod])].filter((x) => x && !n.some((y) => y.kod === x) && (x === f.kod || !Object.entries(P(id).farby).some(([h, y]) => h !== k.hex && y.kod === x))), w = [...dolozone.map((kod) => ({ ...farba(kod), kod })), ...n].slice(0, Math.max(3, dolozone.length + 2));
    const d = w.map((x) => (standard(x.kod) ? 0 : roznica(k.hex, x.hex))), podobne = w.every((x, i) => !standard(x.kod) && d[i] >= 2 && d[i] <= 5), opisy = podobne ? opisyListy(k.hex, w.map((x) => x.kod)).map((x) => `kolor ${x}`) : w.map((x) => opisFarby(k.hex, x.kod)), naj = najblizsze(k.hex, 1)[0].kod;
    return `<fieldset class="fk-wybor"><legend>Kolor ${esc(k.nazwa)}: wybierz farbę</legend>${podobne ? '<p class="meta">Wszystkie są podobne do koloru z pliku. Różnicę widać dopiero, gdy są obok siebie.</p>' : ''}${w.map((x, i) => { const r = x.kod === f.kod ? 0 : skutek((s) => N.ustawFarbe(s, id, k.hex, x.kod)), uw = [r ? `${wielka(naKoszyk(r))}.` : '', x.kod === f.kod ? '' : zostaje(id, k.hex, x.kod)].filter(Boolean).join(' '); return `<label><input type="radio" name="fk-${id}-${k.hex.slice(1)}" data-fk="farba" data-id="${id}" data-hex="${k.hex}" value="${x.kod}"${x.kod === f.kod ? ' checked' : ''}>${para(k.hex, x.hex)}<span>${standard(x.kod) ? `<b>${etykieta(x.kod)}</b>, standardowa farba bez numeru` : `${T(x.kod)}: ${x.kod === moja ? 'Twój numer, ' : ''}${x.kod === naj ? 'najbliższa, ' : ''}${opisy[i]}`}${uw ? `<small>${esc(uw)}</small>` : ''}</span></label>`; }).join('')}</fieldset>`;
  }
  /** Odpowiedź na wpisany numer: czerwony znak tylko wtedy, gdy numeru nie da się użyć. */
  const odpowiedzNumeru = (o) => (o.tekst ? `<p class="fk-blad">${o.kod ? ZNAK.uwaga : ZNAK.zle}<span>${esc(o.tekst)}</span></p>` : '');
  const KSIEGA = 'Masz księgę znaku, czyli instrukcję używania logo? Wpisz numer Pantone, który w niej stoi';
  function numer(id, k, napis = KSIEGA) {
    const moje = U.odpHex === k.hex, o = moje ? U.odp : null, pole = `nr-${id}-${k.hex.slice(1)}`;
    const uzyj = (kod) => {
      const r = skutek((s) => N.ustawFarbe(s, id, k.hex, kod)), uw = [zleje(id, k.hex, kod) || (r ? `${wielka(naKoszyk(r))}.` : ''), zostaje(id, k.hex, kod)].filter(Boolean).join(' ');
      return `<div class="fk-odp">${para(k.hex, farba(kod).hex)}<span>${T(kod)}: ${opisFarby(k.hex, kod)}${uw ? `<small>${esc(uw)}</small>` : ''}</span><button type="button" class="nd-maly mocny" data-fk="uzyj" data-wpisany="1" data-id="${id}" data-hex="${k.hex}" data-kod="${kod}">${roznica(k.hex, farba(kod).hex) > 5 ? `Akceptuję tę różnicę, drukujcie farbą ${kod}` : `Użyj farby ${kod}`}</button></div>`;
    };
    return `<form class="fk-numer" data-fk="szukaj" data-id="${id}" data-hex="${k.hex}" novalidate><label for="${pole}">${napis}</label><div><input id="${pole}" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="40" placeholder="np. T214 C" value="${esc(moje ? U.wpis : '')}"${o && !o.kod ? ' aria-invalid="true"' : ''}${o?.tekst ? ` aria-describedby="odp-${pole}"` : ''}><button type="submit" class="nd-maly">Sprawdź</button></div>
      <div id="odp-${pole}" aria-live="polite">${o ? `${odpowiedzNumeru(o)}${o.kod ? uzyj(o.kod) : ''}` : ''}</div></form>`;
  }
  const numerZwiniety = (id, k) => `<details class="fk-wiecej" data-numer="${k.hex}"${U.numerPrzy === k.hex ? ' open' : ''}><summary>${KSIEGA}</summary>${numer(id, k, 'Numer Pantone z księgi znaku')}</details>`;
  /** Trzy farby do pytania „wyraźnie inna”; dobrana przez robota jest wśród nich zawsze. */
  const trojka = (id, k, f) => { const n = najblizej(id, k.hex); return n.some((x) => x.kod === f.kod) ? n : [{ ...farba(f.kod), kod: f.kod }, ...n.slice(0, 2)]; };
  /** Farba zaznaczona w tym pytaniu; zanim klient coś kliknie, najbliższa. Próbka, którą w międzyczasie dostał inny kolor, już się nie liczy. */
  const wybrana = (id, k, f) => { const x = U.proba[`${id}|${k.hex}`]; return trojka(id, k, f).some((y) => y.kod === x) ? x : f.kod; };
  /** To logo na produkcie z koszyka, tak jak wyszłoby po decyzji `fn`; `zPliku` = w kolorach pliku, dla porównania. */
  function naProdukcie(id, hex, fn = () => {}, zPliku = false) {
    const s = structuredClone(S()), nr = api.nr && s.nadruki[api.nr].plik === id ? api.nr : N.nadrukiKoloru(s, id, hex)[0]; fn(s);
    const { n, p, m, t } = N.wynik(s, nr); return N.kadr(N.czesci(nr).poz, m, { n, p, t: zPliku ? { ...t, nazwa: 'kolory z pliku', klasa: 'pelnyKolor' } : t, zblizenie: 1.35, aspekt: 1.5 });
  }
  /** Kafelek z odpowiedzią: podgląd na produkcie, co się stanie i ile to kosztuje. Jeden wzór dla wszystkich pytań. */
  const kafelek = (dane, obraz, tytul, pod, tresc = '') => `<button type="button" class="fk-wersja" ${dane}>${obraz}<strong>${tytul}</strong><span class="liczba">${wielka(pod)}</span>${tresc}${WYBIERAM}</button>`;
  /** Pytania, bez których nie da się zatwierdzić projektu. */
  function pytanie(p, id, k, f, q) {
    const dane = `data-id="${id}" data-hex="${k.hex}"`;
    if (q.typ === 'para') {
      const z = nazwa(id, f.zKim), probka = (h, kod) => `<span class="fk-probka">${para(h, farba(kod).hex)}<small>${esc(nazwa(id, h))}, ${T(kod)}: ${opisFarby(h, kod)}</small></span>`;
      const odp = (co, tytul, kod) => { const fn = (s) => odpowiedz(s, id, k.hex, co); return kafelek(`data-fk="para" data-odp="${co}" ${dane}`, naProdukcie(id, k.hex, fn), tytul, naKoszyk(skutek(fn)), `<span class="fk-probki">${probka(f.zKim, f.wspolna)}${probka(k.hex, kod)}</span>`); };
      return `<p>Dla ${esc(kogo(z))} i ${esc(kogo(k.nazwa))} z Twojego logo najbliższa jest ta sama farba: ${T(f.wspolna)}. Wydrukować oba kolory jedną farbą? Na produkcie będą identyczne.</p>
        <p>${roznica(k.hex, farba(f.wspolna).hex) > 5 ? `<strong>${esc(wielka(k.nazwa))} w obu wersjach wyjdzie wyraźnie inaczej niż w pliku.</strong> Wybierając jedną farbę, zgadzasz się na ${T(f.wspolna)}. Przy dwóch zapytamy jeszcze o zgodę na ${T(f.kod)}.` : `Przy dwóch farbach zapytamy jeszcze o zgodę na ${T(f.kod)}, bo wyraźnie różni się od koloru z pliku.`}</p>
        <div class="fk-wersje dwie">${odp('tak', `Jedna farba: ${T(f.wspolna)}`, f.wspolna)}${odp('nie', `Dwie farby: ${T(f.wspolna)} i ${T(f.kod)}`, f.kod)}</div>`;
    }
    if (q.typ === 'nazwa') {
      const odp = (kod, tytul) => { const fn = (s) => N.ustawFarbe(s, id, k.hex, kod); return kafelek(`data-fk="uzyj" ${dane} data-kod="${kod}"`, naProdukcie(id, k.hex, fn), tytul, naKoszyk(skutek(fn)), `<span class="fk-probki"><span class="fk-probka">${para(k.hex, farba(kod).hex)}<small>${T(kod)}: ${opisFarby(k.hex, kod)}</small></span></span>`); };
      return `<p>W pliku zapisana jest farba ${T(f.zPliku)}, ale samo logo ma wyraźnie inny kolor. Której farby użyć?</p>
      <div class="fk-wersje dwie">${odp(f.zPliku, 'Użyj farby zapisanej w pliku')}${odp(f.kod, 'Użyj farby dobranej do koloru logo')}</div>
      <p class="meta">Nie wiemy, co jest aktualne: farba zapisana w pliku czy kolor logo. Nie masz pewności? Sprawdź w księdze znaku.</p>${numerZwiniety(id, k)}`;
    }
    const wyb = wybrana(id, k, f), n = trojka(id, k, f), opisy = opisyListy(k.hex, n.map((x) => x.kod)), pelne = pelneKolory(id, k.hex), uw = [zleje(id, k.hex, wyb), zostaje(id, k.hex, wyb)].filter(Boolean).join(' '), reszta = ileNadrukow(id, k.hex) - pelne.length;
    return `<p><strong>Ten kolor wyjdzie wyraźnie inaczej niż w Twoim pliku.</strong> ${f.wspolna ? `Najbliższą farbę, ${T(f.wspolna)}, ma już ${esc(nazwa(id, f.zKim))}. Te trzy są następne:` : 'Dokładnie takiej farby nie mamy. Te trzy są najbliżej:'}</p>
      <fieldset class="fk-trzy"><legend class="ukryte">Kolor ${esc(k.nazwa)}: wybierz farbę</legend>${n.map((x, i) => `<label><input type="radio" name="fk-proba-${id}-${k.hex.slice(1)}" data-fk="proba" ${dane} value="${x.kod}"${x.kod === wyb ? ' checked' : ''}>${para(k.hex, x.hex)}<span>${T(x.kod)}${i || f.wspolna ? '' : ', najbliższa'}</span><small>kolor ${opisy[i]}</small></label>`).join('')}</fieldset>
      <div class="fk-porownanie"><figure>${naProdukcie(id, k.hex, undefined, true)}<figcaption>Kolory z pliku</figcaption></figure><figure>${naProdukcie(id, k.hex, (s) => N.ustawFarbe(s, id, k.hex, wyb))}<figcaption>Podgląd z ${czym(wyb)}. Na żywo kolor może się trochę różnić.</figcaption></figure></div>
      ${uw ? `<p class="fk-rozne">${ZNAK.uwaga}<span>${esc(uw)}</span></p>` : ''}<button type="button" class="nd-maly mocny" data-fk="zgoda" ${dane} data-kod="${wyb}">Akceptuję tę różnicę, drukujcie farbą ${wyb}</button>${zasieg(id, k.hex)}
      ${numerZwiniety(id, k)}
      ${pelne.length ? `<div class="fk-pelny"><strong>${reszta > 0 ? `Przy ${pelne.length === 1 ? 'jednym produkcie' : `${pelne.length} produktach`} możesz wybrać druk w pełnym kolorze` : 'Albo wybierz druk w pełnym kolorze'}</strong><span>Kolory drukujemy wtedy prosto z pliku, bez dobierania farb.${Math.hypot(lab(k.hex).a, lab(k.hex).b) > 70 ? ' Tak jaskrawy kolor może jednak trochę przygasnąć.' : ''}${reszta > 0 ? ` Do ${reszta === 1 ? 'pozostałego nadruku' : `pozostałych ${reszta} nadruków`} i tak trzeba wybrać farbę.` : ''} Zmiana działa od razu, a cofniesz ją jednym kliknięciem.</span>${pelnyHtml(id, k.hex)}</div>` : ''}`;
  }
  /** „Druk w pełnym kolorze” przy produktach, które go mają: w koszyku lista produktów, w edytorze ten jeden. */
  const pelneKolory = (id, hex) => (api.nr ? [api.nr] : N.nadrukiKoloru(S(), id, hex)).map((nr) => ({ nr, x: N.pelnyKolor(S(), nr) })).filter((y) => y.x);
  /** Cena za sztukę i za koszyk; gdy te liczby się nie mnożą, mówi dlaczego (koszyk wszedł w niższy próg). */
  const pelnyHtml = (id, hex) => pelneKolory(id, hex).map(({ nr, x }) => { const c = skutek((s) => Object.assign(s.nadruki[nr], x.zmiana)), prog = x.r * N.nakladNr(S(), N.czesci(nr).i) - c > 100; return `<button type="button" class="nd-maly" data-fk="pelny" data-nr="${nr}">${esc(N.czesci(nr).poz.nazwa)}${bezNawiasu(x.miejsce)}: zmień na druk w pełnym kolorze (${x.r ? `${taniej(x.r)} za sztukę, ` : ''}${naKoszyk(c)}${prog ? ', bo inne produkty stanieją' : ''})</button>`; }).join('');
  const odpowiedz = (s, id, hex, co) => { const f = s.pliki[id].farby[hex]; if (co === 'tak') { N.ustawFarbe(s, id, f.zKim, f.wspolna); N.ustawFarbe(s, id, hex, f.wspolna); } else delete f.pytanie; };

  // ── Białe tło ─────────────────────────────────────────
  const gotowe = (s, id) => N.numery(s).filter((nr) => s.nadruki[nr].plik === id && s.nadruki[nr].stan === 'gotowy');
  /** Kafelki do wyboru wersji pliku na dwóch produktach z koszyka: najciemniejszym i najjaśniejszym. opcje: [co, napis, skutek]; zmien(stan, co) robi wersję na kopii stanu. */
  function kafelki(p, id, { akcja, opcje, teraz, pyta, zmien, calosc = null, obrazek = false }) {
    const s = S(), zFarba = N.numery(s).filter((nr) => N.zasada(N.technikaNr(s, nr)) !== 'bez'), wgJasnosci = (zFarba.length ? zFarba : N.numery(s)).sort((a, b) => lab(N.miejsceNr(s, a).tlo).l - lab(N.miejsceNr(s, b).tlo).l), ciemny = wgJasnosci[0], jasny = ciemny && wgJasnosci.filter((nr) => N.czesci(nr).i !== N.czesci(ciemny).i).at(-1); // pusty koszyk: samo logo, bez zdjęcia i bez ceny
    const ustawienie = (x, nr) => (x.nadruki[nr].plik === id ? x.nadruki[nr] : { ...x.nadruki[nr], plik: id, wyjatek: null, ksztalt: null, biel: null, ...N.wstaw(x.pliki[id], N.miejsceNr(x, nr)) });
    const zdjecie = (x, nr) => N.kadr(N.czesci(nr).poz, N.miejsceNr(x, nr), { n: ustawienie(x, nr), p: x.pliki[id], t: N.technikaNr(x, nr), zblizenie: 1.05, aspekt: 1.2 });
    const wariant = (co) => { const x = structuredClone(s); zmien(x, co); return x; }, ileFarb = (x) => N.numery(x).filter((nr) => x.nadruki[nr].plik === id).reduce((a, nr) => a + N.wynik(x, nr).r.farby.length, 0);
    /** Co klient straci z oczu po tym wyborze i co może z tym zrobić; stoi w kafelku, przed kliknięciem. */
    const slabo = (x, co) => {
      if (akcja === 'znak') return coZniknie(x);
      const y = co === calosc ? [] : N.numery(x).map((nr) => ({ nr, k: x.nadruki[nr].plik === id || nr === ciemny ? N.slabeKolory(x.pliki[id], N.technikaNr(x, nr), N.miejsceNr(x, nr), ustawienie(x, nr)) : [] })).filter((z) => z.k.length); if (!y.length) return '';
      return `${y.some(({ nr, k }) => k.some((c) => N.niewidoczna(c.hex, N.miejsceNr(s, nr)))) ? 'Część logo prawie zniknie' : 'Logo będzie słabo widać'} na ${y.length === 1 ? 'tym produkcie' : 'tych produktach'}: ${[...new Set(y.map(({ nr }) => mala(N.czesci(nr).poz.nazwa)))].join(', ')}. ${obrazek ? 'Użyj tam potem pliku z jaśniejszym logo.' : 'Możesz je tam potem wydrukować jedną jasną farbą.'}`;
    };
    /** Przy wyborze logo: który kolor zginie i na czym; tylko produkty z tym plikiem. Nazwy produktów w mianowniku, bo ze sklepu przychodzą nieodmienione. */
    function coZniknie(x) {
      const w = new Map();
      for (const nr of N.numery(x)) if (x.nadruki[nr].plik === id) {
        const t = N.technikaNr(x, nr), m = N.miejsceNr(x, nr), n = x.nadruki[nr], k = N.slabeKolory(x.pliki[id], t, m, n); if (!k.length) continue;
        const kto = (c, jeden, wiele) => (c.length ? `${lista(c.map((x) => x.nazwa))} ${c.length > 1 ? wiele : jeden}` : '');
        const zleja = kto(k.filter((c) => N.niewidoczna(c.hex, m)), 'zleje się z produktem', 'zleją się z produktem'), blade = kto(k.filter((c) => !N.niewidoczna(c.hex, m)), 'będzie słabo widoczny', 'będą słabo widoczne');
        const co = N.zasada(t) === 'folia' ? 'srebrna folia będzie słabo widoczna.' : N.oPlycie(x.pliki[id], t, m, n) || `${[zleja, blade].filter(Boolean).join(', a ')}.`;
        w.set(co, [...new Set([...(w.get(co) ?? []), N.czesci(nr).poz.nazwa])]);
      }
      return [...w].map(([co, gdzie]) => `${gdzie.map((g, i) => (i ? mala(g) : g)).join(', ')}: ${co}`).join(' ');
    }
    return `<div class="fk-wersje ${opcje.length === 2 ? 'dwie' : 'trzy'}">${opcje.map(([co, napis, skutekSlowem]) => { const x = wariant(co), r = N.ceny(x).suma - N.ceny(s).suma, tu = co === teraz, uw = slabo(x, co), mniej = r < 0 && ileFarb(x) < ileFarb(s); return `<button type="button" class="fk-wersja" data-fk="${akcja}" data-id="${id}" data-co="${co}"${pyta ? '' : ` aria-pressed="${tu}"`}>${!ciemny ? `<span class="fk-samo">${N.miniatura(x.pliki[id])}</span>` : `${zdjecie(x, ciemny)}${obrazek ? `<span class="fk-zbl">${N.zblizenie(x.pliki[id], N.miejsceNr(x, ciemny).tlo)}<i>zbliżenie liter</i></span>` : jasny ? zdjecie(x, jasny) : ''}`}<strong>${napis}</strong><span>${skutekSlowem}</span><span class="liczba">${tu ? 'Tak jest teraz' : !ciemny ? '' : `${wielka(naKoszyk(r))}${mniej ? (akcja === 'tlo' ? ', bo odpada biała farba' : ', bo jest mniej farb') : ''}`}</span>${uw ? `<small>${ZNAK.ryzyko}<span>${esc(uw)}</span></small>` : ''}${tu ? '' : WYBIERAM}</button>`; }).join('')}</div>`;
  }
  const nazwyProduktow = (nry) => [...new Set(nry.map((nr) => N.czesci(nr).poz.nazwa))].map(mala);
  const obejrzyj = (id, kiedy) => {
    const w = nazwyProduktow(gotowe(S(), id)), wersje = nazwyProduktow(N.numery(S()).filter((nr) => { const n = S().nadruki[nr]; return n.plik === id && (n.wyjatek || n.ksztalt); }));
    return `${w.length ? `<p class="meta">${kiedy} obejrzyj jeszcze raz gotowe nadruki: ${esc(w.join(', '))}.</p>` : ''}${wersje.length ? `<p class="meta">${wersje.length > 1 ? 'Po zmianie znikną wybrane wersje logo' : 'Po zmianie zniknie wybrana wersja logo'}: ${esc(wersje.join(', '))}. Wybierzesz ${wersje.length > 1 ? 'je' : 'ją'} jeszcze raz.</p>` : ''}`;
  };
  function tlo(p, id) {
    const pyta = p.oTlo === 'pytanie', obrazek = p.rodzaj === 'raster';
    if (!pyta && U.tlo !== id) return `<div class="fk-tlo"><p class="znacznik-sprawdzenia">${ZNAK.ok}<span>${{ zostaw: 'Białe tło zostaje.', bezTla: 'Białe tło usunięte. Oryginał mamy, więc możesz wrócić.', samoTlo: 'Usunięte samo tło, biel w literach została.', bezBieli: 'Usunięta cała biel, także w literach.' }[p.oTlo]} <button type="button" class="link-przycisk" data-fk="tlo-zmien" data-id="${id}">Zmień decyzję</button></span></p></div>`;
    const opcje = obrazek ? [['samoTlo', 'Usuń samo tło', 'Biel w środku liter zostaje.'], ['bezBieli', 'Usuń całą biel', 'Przez środek liter widać produkt.'], ['zostaw', 'Zostaw białe tło', 'Logo będzie na białym prostokącie.']] : [['bezTla', 'Usuń białe tło', 'Zostaje samo logo.'], ['zostaw', 'Zostaw białe tło', 'Logo będzie na białym prostokącie.']];
    return `<div class="fk-tlo pyta"><p><strong>Plik ${esc(p.nazwa)} ma białe tło.</strong> Jeśli je zostawisz, na produktach innych niż białe będzie widać biały prostokąt. Decyzja dotyczy wszystkich nadruków z tym plikiem.</p>
      ${kafelki(p, id, { akcja: 'tlo', opcje, teraz: p.oTlo, pyta, zmien: (x, co) => N.zmienTlo(x, id, co), calosc: 'zostaw', obrazek })}
      ${obejrzyj(id, `${pyta || p.oTlo === 'zostaw' ? 'Po usunięciu tła' : 'Po zmianie'} logo będzie wyglądało inaczej, więc`)}</div>`;
  }
  // ── Kilka logo w jednym pliku ─────────────────────────
  function znak(p, id) {
    const pyta = p.oZnak === 'pytanie';
    if (!pyta && U.znak !== id) return `<div class="fk-tlo"><p class="znacznik-sprawdzenia">${ZNAK.ok}<span>${ktoreZnak(p)}${p.oZnak === 'calosc' ? '' : ' Drugie zostaje w pliku, więc możesz zmienić zdanie.'} <button type="button" class="link-przycisk" data-fk="znak-zmien" data-id="${id}">Zmień decyzję</button></span></p></div>`;
    return `<div class="fk-tlo pyta"><p><strong>W tym pliku są ${N.ileLogo(p)}. Które drukujemy?</strong></p>
      ${kafelki(p, id, { akcja: 'znak', opcje: [...p.znaki.map((z, i) => [i + 1, wielka(z.nazwa), 'Drugiego nie drukujemy.']), ['calosc', 'Cały plik', 'Na produkcie będą oba logo, jedno pod drugim.']], teraz: p.oZnak, pyta, zmien: (x, co) => N.zmienZnak(x, id, co) })}
      <p class="meta">Wybór dotyczy wszystkich nadruków z tym plikiem. Chcesz różne logo na różnych produktach? Wgraj każde w osobnym pliku.</p>
      ${obejrzyj(id, pyta ? 'Po wyborze jednego logo' : 'Po zmianie logo')}</div>`;
  }

  // ── Przy nadruku ──────────────────────────────────────
  /** Co się dzieje z bielą i jednym kliknięciem odwrotnie. */
  function biel(nr) {
    const s = S(), { r, m, t } = N.wynik(s, nr); if (!r.biel?.mozna || r.nic === 'bialy' || (r.biel.druk && r.farby.length - 1 > t.maxKolory)) return ''; // gdy farb jest za dużo także bez białej, rezygnacja z niej niczego nie naprawi
    const c = skutek((x) => { x.nadruki[nr].biel = { kolor: m.produkt, druk: !r.biel.druk }; }), niebiale = m.biel === 'bialy' && m.tlo && lab(m.tlo).l < 78; // nazwa mówi jedno, a zdjęcie może pokazywać co innego
    const [zdanie, napis] = r.biel.druk ? [m.biel === 'bialy' ? 'Białe części logo drukujemy białą farbą.' : `Ten produkt nie jest cały biały, więc białe części logo drukujemy białą farbą. ${bialePole(m) ? 'Samo miejsce nadruku wygląda jednak na białe. Możesz zrezygnować z białej farby, wtedy w tych częściach zobaczysz kolor produktu.' : 'Bez niej w tych miejscach będzie widać kolor produktu.'}`, 'Zrezygnuj z białej farby']
      : niebiale ? ['To miejsce nie wygląda na białe. Wydrukować białe części logo?', 'Dodaj białą farbę'] : m.biel === 'bialy' ? ['Ten produkt jest biały, więc białych części logo tu nie drukujemy. Zobaczysz w nich kolor produktu.', 'Dodaj białą farbę'] : ['Białych części logo nie drukujemy. W tych miejscach będzie widać produkt.', 'Dodaj białą farbę'];
    return `<p class="fk-biel"><span>${zdanie}</span> <button type="button" class="link-przycisk" data-fk="biel" data-nr="${nr}" data-druk="${r.biel.druk ? '' : '1'}">${napis} (${naKoszyk(c)})</button></p>`;
  }
  /** Farby do wyboru przy wersji: z karty, biała, czarna i ta wpisana przez klienta. */
  function farbyDoWersji(nr) {
    const { p, m, r } = N.wynik(S(), nr), w = r.wyjatek, moja = (kod, zHex) => ({ ...(zHex ? { zHex } : {}), ...N.farbaKodu(kod), slabo: !N.widac(N.farbaKodu(kod).hex, m) });
    return [...N.farbyWersji(p, m), ...(w?.kod ? [moja(w.kod, w.zHex)] : []), ...(U.wlasna && !N.niewidoczna(farba(U.wlasna).hex, m) ? [moja(U.wlasna)] : [])].filter((x, i, a) => a.findIndex((y) => y.kod === x.kod) === i);
  }
  /** Zaznaczona jest zawsze ta farba, którą nadruk naprawdę dostanie; zapamiętany wybór liczy się dopiero, gdy wersji jeszcze nie ma. */
  const farbaTeraz = (nr) => { const w = farbyDoWersji(nr), kod = N.wynik(S(), nr).r.wyjatek?.kod ?? U.kod; return w.find((x) => x.kod === kod) ?? w[0]; };
  const wersjeTu = (nr) => { const { p, m, r } = N.wynik(S(), nr), w = N.wersje(p, m), x = r.wyjatek; return x && !w.some((y) => N.taSamaWersja(y, x)) ? [{ id: x.wersja, nazwa: wielka(x.krotko), krotko: x.krotko, czesci: x.czesci, ostrzez: '' }, ...w] : w; };
  function wersje(nr, tytul = '') {
    const s = S(), { n, p, m, t, r } = N.wynik(s, nr), { poz } = N.czesci(nr); if (!p?.czesci) return '';
    if (p.oTlo === 'pytanie') return `<p class="fk-najpierw">Najpierw zdecyduj, co z białym tłem. Inaczej jedną farbą wyszedłby zadrukowany prostokąt. <button type="button" class="nd-maly" data-fk="otworz" data-id="${p.id}" data-hex="">Zdecyduj o tle</button></p>`;
    const zFarba = r.z === 'numery', pole = N.poleWersji(t), farby = zFarba ? farbyDoWersji(nr) : [], f = zFarba ? farbaTeraz(nr) : undefined, w = wersjeTu(nr), teraz = r.wyjatek ?? r.domyslna, pelny = w.every((x) => x.ostrzez) ? pelnyHtml(p.id, null) : '';
    return `<div class="fk-jeden" role="group" aria-label="${zFarba ? 'Wersje jedną farbą' : 'Wersje logo'}">${tytul ? `<strong>${tytul}</strong>` : ''}
      ${zFarba ? `<fieldset class="fk-farby"><legend>Wybierz farbę</legend>${farby.map((x) => { const dop = x.slabo ? 'słabo widać' : x.bezNumeru && s.zrodlo === 'brak' ? 'czeka na wzornik' : ''; return `<label><input type="radio" name="fk-wersja" data-fk="wersja-farba" data-nr="${nr}" value="${x.kod}"${x.kod === f.kod ? ' checked' : ''}><i style="background:${x.hex}"></i><span class="liczba">${esc(x.nazwa)}${dop ? `<small>${dop}</small>` : ''}</span></label>`; }).join('')}${s.zrodlo === 'jest' ? `<form data-fk="wersja-numer" data-nr="${nr}" novalidate><label class="ukryte" for="fk-inny">Numer Pantone z księgi znaku</label><input id="fk-inny" type="text" placeholder="numer z księgi znaku" maxlength="40" autocomplete="off" value="${esc(U.odpW ? U.wpisW : '')}"${U.odpW && !U.odpW.kod ? ' aria-invalid="true"' : ''}><button type="submit" class="nd-maly">Użyj</button></form>${U.odpW ? `<div class="fk-odp-w" role="status">${odpowiedzNumeru(U.odpW)}${U.odpW.kod ? `<button type="button" class="nd-maly" data-fk="wersja-uzyj" data-nr="${nr}" data-kod="${U.odpW.kod}"><i style="background:${farba(U.odpW.kod).hex}"></i>Użyj farby ${U.odpW.kod}</button>` : ''}</div>` : ''}` : ''}</fieldset>` : ''}
      <div class="fk-wersje">${w.map((x, i) => { const wyj = N.wyjatekZ(p, x, f), c = skutek((q) => { q.nadruki[nr][pole] = wyj; }), tu = Boolean(teraz) && N.taSamaWersja(x, teraz); return `<button type="button" class="fk-wersja" data-fk="wersja" data-w="${i}" data-nr="${nr}" aria-pressed="${tu}">${N.kadr(poz, m, { n: { ...n, [pole]: wyj }, p, t, zblizenie: 1.35, aspekt: 1.1 })}<strong>${x.nazwa}</strong>${x.id === 'przeswity' ? '<span>W pustych miejscach widać produkt.</span>' : ''}${tu ? `<span class="fk-ta">${ZNAK.ok}wybrana</span>` : `<span class="liczba">${wielka(naKoszyk(c))}</span>`}${x.ostrzez ? `<small>${ZNAK.ryzyko}<span>${x.ostrzez} Obejrzyj dokładnie podgląd.</span></small>` : ''}${tu ? '' : WYBIERAM}</button>`; }).join('')}</div>
      ${w.every((x) => x.ostrzez) && w.length ? `<div class="fk-trudne"><p>To logo trudno pokazać w jednym kolorze. Poproś projektanta o wersję jednokolorową${pelny ? ' albo wybierz druk w pełnym kolorze' : ''}.</p>${pelny}</div>` : w.length === 1 ? '' : '<p class="meta">Kliknij, a od razu zobaczysz tę wersję na produkcie. Zawsze możesz wrócić.</p>'}</div>`;
  }
  /** Gdy jest tylko jedna wersja, ramka z ostrzeżeniem naprawia nadruk od razu, bez szukania kafelka niżej. */
  function odRazu(nr) {
    const { p, t, r } = N.wynik(S(), nr); if (r.z !== 'numery' || !p?.czesci || N.najpierw(p) || r.wyjatek) return '';
    const w = wersjeTu(nr), f = farbaTeraz(nr); if (w.length !== 1 || w[0].ostrzez || !f || f.slabo || f.bezNumeru) return '';
    return `<button type="button" class="nd-maly mocny" data-fk="wersja" data-w="0" data-nr="${nr}">Wydrukuj ${czym(f.kod)} (${naKoszyk(skutek((q) => { q.nadruki[nr][N.poleWersji(t)] = N.wyjatekZ(p, w[0], f); }))})</button>`;
  }
  /** Bez wzornika: farba, którą ten nadruk da się zamówić już dziś; '' = nie ma takiej. */
  const dzisFarba = (nr) => { const { p, m, r } = N.wynik(S(), nr); if (r.z !== 'numery' || !p?.czesci || N.najpierw(p) || r.wyjatek) return ''; const f = N.farbyWersji(p, m).find((x) => !x.bezNumeru && !x.slabo); return f && N.wersje(p, m).some((x) => !x.ostrzez) ? czym(f.kod) : ''; };
  /** „Zrób tam tak samo” po wybraniu wersji. */
  function tezTu(nr) {
    const s = S(), inne = N.tezTu(s, nr); if (!inne.length) return '';
    const w = s.nadruki[nr][N.poleWersji(N.technikaNr(s, nr))], c = skutek((x) => skopiuj(x, inne, w)), folie = inne.filter((k) => N.zasada(N.technikaNr(s, k)) === 'folia').length;
    const farbaTam = (k) => { const x = structuredClone(s); skopiuj(x, [k], w); const { r } = N.wynik(x, k); return r.z === 'folia' ? 'srebrna folia' : standard(r.farby[0].kod) ? `${r.farby[0].nazwa} farba` : r.farby[0].bezNumeru ? `kolor ${r.farby[0].nazwa}` : `farba ${r.farby[0].nazwa}`; };
    return `<div class="fk-tez"><p>Ten sam kłopot ${odmiana(inne.length, 'ma', 'mają', 'ma')} jeszcze ${inne.length} ${odmiana(inne.length, 'nadruk', 'nadruki', 'nadruków')} z tym logo:</p><ul>${inne.map((k) => { const m = N.miejsceNr(s, k), t = N.technikaNr(s, k), { poz } = N.czesci(k); return `<li>${N.kadr(poz, m, { n: { ...s.nadruki[k], [N.poleWersji(t)]: w }, p: s.pliki[s.nadruki[k].plik], t, zblizenie: 1.5 })}<span>${esc(poz.nazwa)}, <b class="liczba">${esc(farbaTam(k))}</b></span></li>`; }).join('')}</ul>${folie ? '<p>Folia odblaskowa jest srebrna, więc tam logo też będzie srebrne.</p>' : ''}<button type="button" class="nd-maly" data-fk="tez" data-nr="${nr}">Zrób tam tak samo (${naKoszyk(c)})</button></div>`;
  }
  const skopiuj = (s, dokad, w) => { for (const k of dokad) s.nadruki[k][N.poleWersji(N.technikaNr(s, k))] = structuredClone(w); };
  /** Zdania o kolorze przy technice: folia, pełny kolor, technika bez odpowiedzi drukarni. */
  function zdania(nr) {
    const s = S(), { r, m, p } = N.wynik(s, nr), { poz } = N.czesci(nr), w = [];
    if (r.z === 'folia') w.push(!r.mapa ? 'Folia jest srebrna i odbija światło, więc całe logo też będzie srebrne.' : Object.values(r.mapa).every(Boolean) ? 'Całe logo będzie srebrne, jak folia.' : 'Logo będzie srebrne, jak folia.');
    if (r.z === 'bez') w.push(`Ta technika nie nanosi koloru, zostawia sam kształt logo.${r.domyslna ? ' Wybraliśmy wersję z prześwitami, żeby nic się nie zlało.' : ''}`);
    if (r.z === 'pelny') w.push('Kolory drukujemy prosto z Twojego pliku, bez dobierania farb. Bardzo jaskrawe kolory mogą w druku trochę przygasnąć.');
    if (r.z === 'niepewne') { const t = N.doZamowienia(s, poz, p); w.push(`Tego nadruku jeszcze nie zamówisz. Cenę pokazujemy do porównania.${t.length ? ` Na tym produkcie możesz zamówić: ${lista(t.map(mala))}.` : ''}`); }
    if (r.z === 'numery' && m.biel !== 'bialy' && !bialePole(m) && r.farby.length) w.push('Ten produkt nie jest biały, więc farba może na nim wyglądać trochę inaczej niż na podglądzie.');
    return w;
  }
  /** Sekcja „Farby” w edytorze. Wybór farby i wersji jest zawsze tutaj, także wtedy, gdy ramka u góry o nim przypomina. */
  function sekcja(nr) {
    const s = S(), { p, m, t, r, o, n } = N.wynik(s, nr), q = N.pytanieNadruku(s, nr); if (!p) return '';
    const numeryTu = r.z === 'numery' && Boolean(p.kolory), klopot = N.klopotWersji(o, p, t), stoi = klopot && o.zle.length > 0, ksztalt = r.z === 'bez' && Boolean(r.wyjatek || r.domyslna || r.plama), jedna = numeryTu && (p.kolory.length > 1 || r.nic || N.czekaNaNumer(s, nr));
    const maWersje = Boolean(r.wyjatek) || ksztalt || jedna || (r.z === 'folia' && p.kolory?.length > 1), otwarte = maWersje && (U.wersje || klopot), otwartaKarta = U.plik === n.plik;
    if (N.najpierw(p) === 'znak') return otwartaKarta ? karta() : '';
    if (r.z === 'bez' && !ksztalt && !q && !otwartaKarta && !p.oZnak) return '';
    const f = numeryTu && r.wyjatek && N.farbaKodu(r.wyjatek.kod), wraca = numeryTu && r.wyjatek && p.kolory.length > 1 && !N.sprawdz(p, t, m, { ...n, wyjatek: null }).zle.length, zFarbami = numeryTu && !r.wyjatek && (!stoi || (r.nic !== 'bialy' && t.maxKolory > 1));
    const przyciski = [
      zFarbami && p.kolory.some((k) => !k.bialy) && s.zrodlo === 'jest' ? `<button type="button" class="nd-maly" data-fk="karta" data-id="${n.plik}" aria-expanded="${otwartaKarta}">${otwartaKarta ? 'Zwiń farby' : 'Zmień farby'}</button>` : '',
      maWersje && !klopot ? `<button type="button" class="nd-maly" data-fk="wersje" aria-expanded="${U.wersje}">${U.wersje ? 'Zwiń wersje' : r.wyjatek || ksztalt ? 'Zmień wersję' : 'Wydrukuj jedną farbą'}</button>` : '',
      wraca ? `<button type="button" class="nd-maly" data-fk="wroc" data-nr="${nr}">Wróć do wszystkich farb${wNawiasie(skutek((x) => { delete x.nadruki[nr].wyjatek; }))}</button>` : ''].join('');
    const tresc = `${linijkaZnaku(n.plik)}${f ? `<ul class="fk-lista"><li>${para(f.hex, f.hex)}<span><b>1 farba:</b> <span class="liczba">${esc(f.nazwa)}</span><small>${esc(r.wyjatek.krotko)}</small></span></li></ul>` : zFarbami ? `<ul class="fk-lista">${p.kolory.filter((k) => !(k.bialy && r.biel && !r.biel.druk)).map((k) => wiersz(n.plik, k)).join('')}</ul>` : ''}
      ${q ? `<p class="fk-pyta">${ZNAK.ryzyko}<span>${esc(TRESC[q.typ](q))}</span>${otwartaKarta ? '' : `<button type="button" class="nd-maly mocny" data-fk="otworz" data-id="${n.plik}" data-hex="${q.hex ?? ''}">Zdecyduj</button>`}</p>` : ''}
      ${biel(nr)}${zdania(nr).map((x) => `<p class="fk-zdanie">${esc(x)}</p>`).join('')}${numeryTu ? brakWzornika(nr) : ''}${przyciski ? `<div class="nd-dalej">${przyciski}</div>` : ''}
      ${otwarte && !(['tlo', 'znak'].includes(q?.typ) && otwartaKarta) ? wersje(nr, klopot && !r.wyjatek ? (!numeryTu ? 'Wybierz wersję logo' : p.kolory.length < 2 ? 'Wybierz inną farbę' : 'Wydrukuj jedną farbą') : '') : ''}${tezTu(nr)}${otwartaKarta ? karta() : ''}`.trim();
    return tresc ? `<h2 class="h3">${numeryTu ? 'Farby' : r.z === 'bez' || r.z === 'folia' ? 'Wersja logo' : 'Kolor nadruku'}</h2>${tresc}${numeryTu ? stopka() : ''}` : '';
  }

  // ── Kliknięcia ────────────────────────────────────────
  const wiersze = (id, hex) => `#fk-${id}-${hex.slice(1)}`;
  const zamknijWybor = () => Object.assign(U, { hex: null, numerPrzy: null, wpis: '', odp: null, odpHex: null, odpW: null });
  function otworz(id, hex = null) { zamknijWybor(); Object.assign(U, { plik: id, hex, tlo: null, znak: null }); for (const [h, f] of Object.entries(P(id).farby ?? {})) if (f.skad === 'klient' && !standard(f.kod) && !najblizej(id, h).some((x) => x.kod === f.kod)) U.moje[`${id}|${h}`] = f.kod; api.odswiez(hex ? `${wiersze(id, hex)} h4` : '#t-karta', true); }
  const doSprawdzenia = (n) => { if (n.stan === 'gotowy') n.stan = 'auto'; };
  /** Zapisuje wybraną wersję; `skup` – na czym zostaje klawiatura. Karta wszystkich farb się zamyka, bo drukuje się już tylko jedna. */
  function ustawWersje(nr, x, f, skup) {
    const { r, t, n } = N.wynik(S(), nr); Object.assign(U, { wersje: true, odpW: null }); if (U.plik === n.plik) { U.plik = null; zamknijWybor(); }
    api.zmien(() => `${x.nazwa ?? wielka(x.krotko)}${r.z === 'folia' ? ', w kolorze folii' : r.z === 'bez' ? '' : `, jedna farba: ${N.farbaKodu(f.kod).nazwa}`}.`, (s) => { s.nadruki[nr][N.poleWersji(t)] = N.wyjatekZ(s.pliki[s.nadruki[nr].plik], x, r.z === 'numery' ? f : undefined); doSprawdzenia(s.nadruki[nr]); }, skup);
  }
  /** Inna farba przy wybranej już wersji od razu maluje produkt. */
  function farbaWersji(nr, kod) {
    const skup = `[data-fk="wersja-farba"][value="${CSS.escape(kod)}"]`, { r } = N.wynik(S(), nr); U.odpW = null;
    if (r.wyjatek) ustawWersje(nr, { ...r.wyjatek, id: r.wyjatek.wersja }, farbyDoWersji(nr).find((x) => x.kod === kod), skup); else { U.kod = kod; api.odswiez(skup); }
  }
  const zapisane = (id, hex, kod) => `Zapisane. Kolor ${nazwa(id, hex)} wydrukujemy ${czym(kod)}.`;
  const AKCJE = {
    karta: ({ id }) => { if (U.plik === id) AKCJE.zamknij(); else otworz(id); },
    otworz: ({ id, hex }) => otworz(id, hex || null),
    zamknij: () => { const id = U.plik; U.plik = null; U.tlo = null; U.znak = null; zamknijWybor(); api.odswiez(`[data-fk="karta"][data-id="${id}"], [data-fk="otworz"][data-id="${id}"]`); },
    kolor: ({ id, hex }) => { const byl = U.hex === hex; zamknijWybor(); U.hex = byl ? null : hex; api.odswiez(`[data-fk="kolor"][data-hex="${hex}"]`); },
    uzyj: ({ id, hex, kod, zostaw, wpisany }) => { if (wpisany) U.moje[`${id}|${hex}`] = kod; const byloPytanie = N.pytania(S(), id).some((q) => q.hex === hex), uw = zostaje(id, hex, kod); zamknijWybor(); if (zostaw && !byloPytanie) U.hex = hex; api.zmien(() => `${zapisane(id, hex, kod)}${uw ? ` ${uw}` : ''}`, (s) => N.ustawFarbe(s, id, hex, kod), U.hex === hex ? `${wiersze(id, hex)} input[value="${kod}"]` : `${wiersze(id, hex)} h4`); },
    zgoda: (d) => AKCJE.uzyj(d),
    wyrownaj: ({ id, hex }) => { zamknijWybor(); api.zmien(() => `Kolor ${nazwa(id, hex)} ma teraz wszędzie tę samą farbę: ${etykieta(P(id).farby[hex].kod)}.`, (s) => N.wyrownaj(s, id, hex), `${wiersze(id, hex)} h4`); },
    para: ({ id, hex, odp }) => { const f = P(id).farby[hex], z = nazwa(id, f.zKim); zamknijWybor(); api.zmien(() => (odp === 'tak' ? `Zapisane. ${wielka(z)} i ${nazwa(id, hex)} wydrukujemy jedną farbą: ${f.wspolna}.` : 'Zostają dwie farby. Została jeszcze decyzja o drugiej.'), (s) => odpowiedz(s, id, hex, odp), `${wiersze(id, hex)} h4`); },
    pelny: ({ nr }) => { const x = N.pelnyKolor(S(), nr); zamknijWybor(); if (api.nr) U.plik = null; api.zmien(() => `${N.czesci(nr).poz.nazwa}: teraz druk w pełnym kolorze${bezNawiasu(x.miejsce)}. Sprawdź położenie logo.`, (s) => Object.assign(s.nadruki[nr], x.zmiana, { stan: 'auto' }), api.nr ? '[name="technika"]:checked' : '#t-karta'); },
    tlo: ({ id, co }) => { const s = S(), bylo = s.pliki[id].oTlo, przed = gotowe(s, id).length; U.tlo = null; if (co === bylo) { api.odswiez('#t-karta'); return; } api.zmien(() => { const ile = przed - gotowe(S(), id).length; return `${co !== 'zostaw' ? 'Tło usunięte.' : bylo === 'pytanie' ? 'Białe tło zostaje.' : 'Białe tło wróciło.'}${ile ? ` Sprawdź jeszcze raz ${ile} ${odmiana(ile, 'nadruk', 'nadruki', 'nadruków')}.` : ''}`; }, (x) => N.zmienTlo(x, id, co), '#t-karta'); },
    'tlo-zmien': ({ id }) => { zamknijWybor(); Object.assign(U, { plik: id, tlo: id, znak: null }); api.odswiez('#t-karta', true); },
    znak: ({ id, co }) => { const s = S(), bylo = s.pliki[id].oZnak, wybor = co === 'calosc' ? co : Number(co), przed = gotowe(s, id).length; U.znak = null; if (wybor === bylo) { api.odswiez('#t-karta'); return; } api.zmien(() => { const ile = przed - gotowe(S(), id).length; return `${wybor === 'calosc' ? 'Drukujemy cały plik, z oboma logo.' : `Drukujemy ${s.pliki[id].znaki[wybor - 1].nazwa}.`}${ile ? ` Sprawdź jeszcze raz ${ile} ${odmiana(ile, 'nadruk', 'nadruki', 'nadruków')}.` : ''}`; }, (x) => N.zmienZnak(x, id, wybor), '#t-karta', true); if (document.querySelector('#t-karta')?.getBoundingClientRect().top < 210) api.odswiez('#t-karta', true); }, // zmienia kilka produktów naraz, więc edytor podaje też kwotę dla koszyka; karta robi się krótsza, więc na telefonie wracamy na jej początek
    'znak-zmien': ({ id }) => { zamknijWybor(); Object.assign(U, { plik: id, znak: id, tlo: null }); api.odswiez('#t-karta', true); },
    biel: ({ nr, druk }) => api.zmien(() => (druk ? 'Białe części wydrukujemy białą farbą.' : 'Białych części nie drukujemy.'), (s) => { s.nadruki[nr].biel = { kolor: N.miejsceNr(s, nr).produkt, druk: Boolean(druk) }; if (api.nr) doSprawdzenia(s.nadruki[nr]); }, `[data-fk="biel"][data-nr="${nr}"]`), // w koszyku to pełna decyzja, w edytorze czeka na „Zapisz”
    wersje: () => { U.wersje = !U.wersje; U.odpW = null; api.odswiez('[data-fk="wersje"]'); },
    wersja: ({ nr, w }) => ustawWersje(nr, wersjeTu(nr)[w], N.wynik(S(), nr).r.z === 'numery' ? farbaTeraz(nr) : undefined, '[data-fk="wersja"][aria-pressed="true"]'),
    'wersja-uzyj': ({ nr, kod }) => { U.wlasna = kod; farbaWersji(nr, kod); },
    wroc: ({ nr }) => { U.wersje = false; U.kod = null; api.zmien(() => 'Wracają wszystkie farby z logo.', (s) => { delete s.nadruki[nr].wyjatek; doSprawdzenia(s.nadruki[nr]); }, '[data-fk="wersje"], [data-fk="wersja"]'); },
    tez: ({ nr }) => { const inne = N.tezTu(S(), nr), pole = N.poleWersji(N.technikaNr(S(), nr)); api.zmien(() => `Ta sama wersja jest teraz w ${inne.length + 1} nadrukach.`, (s) => skopiuj(s, inne, s.nadruki[nr][pole]), '[data-fk="wersje"]'); },
  };
  document.addEventListener('click', (e) => { const b = e.target.closest('button[data-fk]'); if (b && AKCJE[b.dataset.fk]) { e.preventDefault(); AKCJE[b.dataset.fk](b.dataset); } });
  document.addEventListener('toggle', (e) => { const h = e.target.dataset?.numer; if (h) U.numerPrzy = e.target.open ? h : U.numerPrzy === h ? null : U.numerPrzy; }, true);
  document.addEventListener('change', (e) => {
    const x = e.target; if (x.dataset?.fk === 'farba') AKCJE.uzyj({ ...x.dataset, kod: x.value, zostaw: true });
    if (x.dataset?.fk === 'proba') { const { id, hex } = x.dataset; U.proba[`${id}|${hex}`] = x.value; api.odswiez(`${wiersze(id, hex)} [data-fk="proba"][value="${x.value}"]`); }
    if (x.dataset?.fk === 'wersja-farba') farbaWersji(x.dataset.nr, x.value);
  });
  document.addEventListener('submit', (e) => {
    const f = e.target; if (!f.dataset.fk) return; e.preventDefault();
    const pole = f.querySelector('input');
    if (f.dataset.fk === 'szukaj') { const { id, hex } = f.dataset; Object.assign(U, { wpis: pole.value, odp: szukajNumeru(pole.value, hex), odpHex: hex }); api.odswiez(U.odp.kod ? `${wiersze(id, hex)} .fk-odp button` : `#${pole.id}`); }
    if (f.dataset.fk === 'wersja-numer') {
      const { nr } = f.dataset, { m, p } = N.wynik(S(), nr), o = szukajNumeru(pole.value, farbaTeraz(nr).zHex ?? p.kolory[0].hex); U.wpisW = pole.value;
      if (o.kod && N.niewidoczna(farba(o.kod).hex, m)) o.tekst = `${o.tekst ? `${o.tekst} ` : ''}Farba ${o.kod} zleje się z tym produktem i nikt jej nie zobaczy.`, delete o.kod;
      if (o.typ === 'jest' && o.kod) { U.wlasna = o.kod; farbaWersji(nr, o.kod); } else { U.odpW = o; api.odswiez(o.kod ? '[data-fk="wersja-uzyj"]' : '#fk-inny'); }
    }
  });
  return { U, odRazu, dzisFarba, przyPliku, karta, biel, zdania, sekcja, brakWzornika, stopka, otworz, temat, napis, wyjscia, CZEKAMY, PRZERWA, trescPytania: (q) => TRESC[q.typ](q) };
}

/* Asystent kampanii (makieta): warianty policzone z góry dla przykładowych akcji.
   Projekt: promodesign-sklep/docs/superpowers/specs/2026-12-18-asystent-wywiad-design.md (§5, §9 „Rozstrzygnięcia”).

   Podgląd nie woła silnika, więc warianty liczy ten skrypt z eksportu silnika w dane/:
   – dane/katalog-gadzety.json (kategorie, oznaczenia, stany, zdjęcia),
   – dane/p/<kod>.json (ceny za sztukę z nadrukiem przy każdym nakładzie, w groszach, osobno dla każdej techniki).
   Niczego nie zgadujemy: cena = najtańsze zdobienie w 1 kolorze przy danym nakładzie (albo grawer, gdy akcja go chce),
   stan = sztuki od ręki w jednym kolorze. Terminów realizacji w danych nie ma – strona pisze „do potwierdzenia”.

   Uruchom z katalogu repozytorium:  node narzedzia/warianty-asystenta.mjs
   Wynik: dane/asystent-warianty.json (czyta go assets/asystent.js). */
import { readFileSync, writeFileSync } from 'node:fs';

const KORZEN = new URL('../', import.meta.url);
const czytaj = (sciezka) => JSON.parse(readFileSync(new URL(sciezka, KORZEN), 'utf8'));
const katalog = czytaj('dane/katalog-gadzety.json');

/* ── Produkty, które w ogóle mogą trafić do propozycji ─────────────────────────────────────────────── */
// Promocje odpadają, bo cena obowiązuje do wyczerpania zapasu, a wariant policzony z góry by ją zamroził.
// Święta – sezonowe. Odzież – poza v1 (czeka na cennik znakowania, §9). Akcesoria do wina – „kwestia gustu” (research §4).
const ODZIEZ = /kamizelk|spodnie|kurtk|bluz|koszul|polar\b|czapk|rękawiczk|skarpet/i;
function dopuszczalny(p) {
  return !p.wycenaIndywidualna && p.ceny && !p.oznaczenia.includes('Promocja') && !p.oznaczenia.includes('Święta')
    && !/Produkcja na zamówienie|Odzież i tekstylia/.test(p.dzial) && !/Wino, bar|Ozdoby świąteczne/.test(p.kategoria)
    && !ODZIEZ.test(p.nazwa);
}

/** Cennik produktu z eksportu silnika: progi nakładu i cena za sztukę w groszach (najtańsza technika / grawer). */
function cennik(d) {
  const techniki = d.miejsca.flatMap((m) => m.techniki).filter((t) => t.ceny?.[0]);
  const najtaniej = (lista) => d.naklady.map((_, i) => {
    let best = null;
    for (const t of lista) { const c = t.ceny[0][i]; if (c > 0 && (!best || c < best.c)) best = { c, t: t.nazwa }; }
    return best;
  });
  const min = najtaniej(techniki), gr = najtaniej(techniki.filter((t) => /grawer/i.test(t.nazwa)));
  return {
    naklady: d.naklady,
    ceny: min.map((x) => x?.c ?? null),
    techniki: min.map((x) => x?.t ?? null),
    cenyGrawer: gr.some(Boolean) ? gr.map((x) => x?.c ?? null) : null,
  };
}

const PRODUKTY = new Map();
for (const p of katalog) {
  if (!dopuszczalny(p)) continue;
  const d = czytaj(`dane/p/${p.kod}.json`);
  const c = cennik(d);
  if (!c.ceny.some(Boolean)) continue;
  PRODUKTY.set(p.kod, {
    kod: p.kod, nazwa: p.nazwa, kategoria: p.kategoria, dzial: p.dzial, kolekcje: p.kolekcje, oznaczenia: p.oznaczenia,
    pop: (p.oznaczenia.includes('Bestseller') ? 500 : 0) + (p.pop ?? 0),
    stan: p.stan, stanKolor: p.stanKolor ?? p.stan,
    zdjecie: p.warianty.find((w) => w.zdjecie)?.zdjecie ?? null, barwa: p.warianty[0]?.barwa ?? null,
    material: d.material ?? '', wymiary: d.wymiary ?? '', tekst: `${d.nazwa} ${d.opis ?? ''} ${d.material ?? ''}`, ...c,
  });
}

/** Cena za sztukę (grosze) przy nakładzie n: próg cennika najbliższy od dołu. Poniżej najmniejszego progu – brak ceny. */
function cena(p, n, grawer = false) {
  const tab = grawer && p.cenyGrawer ? p.cenyGrawer : p.ceny;
  let c = null;
  p.naklady.forEach((prog, i) => { if (prog <= n && tab[i]) c = tab[i]; });
  return c;
}
const zl = (g) => (g / 100).toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' zł';
const szt = (n) => n.toLocaleString('pl-PL') + ' szt.';

/* ── Pule produktów („sloty”) ──────────────────────────────────────────────────────────────────────── */
const kat = (re) => (p) => re.test(p.kategoria);
const naz = (re) => (p) => re.test(p.nazwa);
const tekst = (re) => (p) => re.test(p.tekst);
const nie = (f) => (p) => !f(p);
const i = (...f) => (p) => f.every((x) => x(p));
// Dzieci: bez elektroniki, magnesów, baterii, ostrych narzędzi i szkła (§5.2; research §4). To filtr na opisie dostawcy –
// wiek i zgodność z normą zabawek potwierdza opiekun oferty, zanim produkt trafi do oferty.
// dla dzieci: bez elektroniki, magnesów, szkła i metalu (np. opaski zatrzaskowe mają w środku stalową sprężynę)
const DLA_DZIECI_ZAKAZ = /magnes|bateri|\bLED\b|USB|elektron|światł|lampk|latark|nóż|noż|ostrz|temperówk|szkł|szklan|ceramik|porcelan|zapalnicz|świec|metal|\bstal|aluminium|zatrzask/i;

const SLOTY = {
  // masowe (targi, konferencje)
  dlugopis: { nazwa: 'Długopis', f: kat(/^Długopisy (plastikowe|ekologiczne)$/) },
  torba: { nazwa: 'Torba', f: i(kat(/Torby na zakupy/), nie(naz(/papier/i))) },
  smycz: { nazwa: 'Smycz', f: kat(/^Smycze$/) },
  odblask: { nazwa: 'Odblask', f: i(kat(/Odblaski/), nie(tekst(/światł|LED|bateri/i))) },
  notes: { nazwa: 'Notes', f: i(kat(/Notesy i notatniki/), nie(naz(/zdrapyw/i))) },
  bidon: { nazwa: 'Bidon', f: i(kat(/Butelki i bidony/), nie(tekst(/szkł|szklan/i))) },
  worek: { nazwa: 'Worek', f: kat(/Worki ze sznurkiem/) },
  // dzieci 3–7
  dz_worek: { nazwa: 'Worek', f: i(kat(/Worki ze sznurkiem/), nie(tekst(DLA_DZIECI_ZAKAZ))) },
  dz_odblask: { nazwa: 'Odblask', f: i(kat(/Odblaski/), nie(tekst(DLA_DZIECI_ZAKAZ))) },
  dz_rysowanie: { nazwa: 'Kredki', f: i(kat(/Kolorowanki, zabawki i szkoła|Ołówki, kredki/), naz(/kred|kolorow|rysow|flamast|malow/i), nie(tekst(DLA_DZIECI_ZAKAZ))) },
  dz_bidon: { nazwa: 'Bidon', f: i(kat(/Butelki i bidony/), nie(tekst(DLA_DZIECI_ZAKAZ))) },
  dz_sniadaniowka: { nazwa: 'Śniadaniówka', f: i(kat(/Lunchboxy/), naz(/lunch|śniadan/i), nie(tekst(/sztućc|nóż|noż|łyżk|widel|stal|szkł|szklan|podgrzew|elektr/i)), nie(tekst(DLA_DZIECI_ZAKAZ))) },
  // szkolenie premium
  sz_notes: { nazwa: 'Notes', f: i(kat(/Notesy i notatniki/), tekst(/tward/i), nie(naz(/długopis/i))) },
  sz_dlugopis: { nazwa: 'Długopis', f: kat(/Długopisy metalowe/) },
  sz_termos: { nazwa: 'Butelka termiczna', f: kat(/Butelki termiczne i termosy|Kubki termiczne/) },
  sz_powerbank: { nazwa: 'Powerbank', f: i(kat(/Powerbanki/), nie(naz(/solar/i))) },
  sz_torba: { nazwa: 'Torba na laptopa', f: i(kat(/Torby na laptopa|Plecaki/), naz(/laptop/i)) },
  // VIP i bogatszy zestaw
  vip_glowny: { nazwa: 'Upominek', f: kat(/Zestawy upominkowe|Pióra i zestawy piśmiennicze|Głośniki|Ładowarki|Koce i termofory|Butelki termiczne i termosy|Deski, podkładki i zestawy do serów|Torby na laptopa|Teczki i organizery|Lampki i oświetlenie|Zegary i stacje pogody/) },
  vip_dodatek: { nazwa: 'Dodatek', f: kat(/Długopisy metalowe|Pióra i zestawy piśmiennicze|Notesy i notatniki|Kubki termiczne|Butelki termiczne i termosy/) },
  premium: { nazwa: 'Upominek', f: kat(/Zestawy upominkowe|Pióra i zestawy piśmiennicze|Głośniki|Ładowarki|Teczki i organizery|Torby na laptopa|Koce i termofory/) },
  opakowanie: { nazwa: 'Opakowanie', f: i(kat(/Opakowania i torby prezentowe/), naz(/pudełko/i), nie(naz(/wino|długopis|kubki|karty/i))) },
  // nagrody progowe – pojedyncze produkty
  nagroda: { nazwa: 'Nagroda', f: nie(kat(/Opakowania|Kolorowanki|Pluszaki|Gry, łamigłówki|Karteczki|Smycze|Identyfikatory|Statuetki|Odblaski|Worki|Długopisy (plastikowe|ekologiczne)|Breloki|Etui i wkłady/)) },
  // nagrody progowe – zestawy, gdy jednej rzeczy o tej wartości katalog nie ma
  z_walizka: { nazwa: 'Walizka', f: i(kat(/Torby sportowe i podróżne/), naz(/walizk/i)) },
  z_plecak: { nazwa: 'Plecak', f: kat(/^Plecaki$/) },
  z_kosmetyczka: { nazwa: 'Kosmetyczka', f: kat(/Kosmetyczki|Akcesoria podróżne/) },
  z_powerbank: { nazwa: 'Powerbank', f: kat(/Powerbanki/) },
  z_termos: { nazwa: 'Butelka termiczna', f: kat(/Butelki termiczne i termosy/) },
  z_piknik: { nazwa: 'Kosz piknikowy', f: i(kat(/Piknik i grill/), naz(/kosz|plecak/i)) },
  z_koc: { nazwa: 'Koc', f: kat(/Koce i termofory/) },
  z_torba_term: { nazwa: 'Torba termiczna', f: kat(/Torby i kosze termiczne/) },
  z_glosnik: { nazwa: 'Głośnik', f: kat(/Głośniki/) },
  z_grill: { nazwa: 'Grill', f: i(kat(/Piknik i grill/), naz(/grill/i)) },
  z_laptop: { nazwa: 'Plecak na laptopa', f: i(kat(/Plecaki|Torby na laptopa/), naz(/laptop/i)) },
  z_ladowarka: { nazwa: 'Ładowarka', f: kat(/Ładowarki/) },
  z_pismo: { nazwa: 'Zestaw piśmienniczy', f: kat(/Pióra i zestawy piśmiennicze/) },
  z_lampka: { nazwa: 'Lampka', f: i(kat(/Lampki i oświetlenie/), naz(/biurk|lamp/i)) },
};
const MOTYWY = {
  podroz: { nazwa: 'Zestaw podróżny', sloty: ['z_walizka', 'z_plecak', 'z_kosmetyczka', 'z_powerbank', 'z_termos'] },
  piknik: { nazwa: 'Zestaw na weekend za miastem', sloty: ['z_piknik', 'z_koc', 'z_torba_term', 'z_glosnik', 'z_grill'] },
  biuro: { nazwa: 'Zestaw do pracy', sloty: ['z_laptop', 'z_ladowarka', 'z_glosnik', 'z_pismo', 'z_lampka', 'z_termos'] },
};

const DZIECIECE = /dziec|szkoln|kids|junior|przedszkol/i;
const pula = (slot, { min = 0, max = Infinity, n, grawer = false } = {}) => [...PRODUKTY.values()].filter((p) => {
  if (!SLOTY[slot].f(p)) return false;
  if (!slot.startsWith('dz_') && DZIECIECE.test(p.nazwa)) return false;
  if (grawer && !p.cenyGrawer) return false;
  const c = cena(p, n, grawer);
  return c && c >= min && c <= max;
});
const naStanie = (p, n) => p.stanKolor >= n;

/* ── Wybór wariantu: przegląd wszystkich kombinacji (pule są małe) ──────────────────────────────────── */
// Te same rzeczy w dwóch pozycjach pakietu („trzy kubki”) odpadają – także gdy jedna siedzi w zestawie upominkowym.
const RODZINY = [
  [/Długopisy|Pióra/, /długopis|pióro|pióra/i],
  [/Notesy/, /notes|notatnik/i],
  [/Kubki|Butelki/, /kubek|kubk|termos|butel/i],
  [/Powerbanki|Ładowarki/, /power ?bank|ładowar/i],
];
const zawartosc = (p) => (/Zestawy upominkowe|Pióra i zestawy|Teczki/.test(p.kategoria) || /zestaw/i.test(p.nazwa) ? p.tekst : p.nazwa);
function powtorka(akt) {
  return RODZINY.some(([katRe, txtRe]) => akt.filter((x) => katRe.test(x.p.kategoria) || txtRe.test(zawartosc(x.p))).length > 1);
}
/** Z `sloty` bierze każdy podzbiór o `ile` elementach (+ sloty stałe, np. opakowanie), z każdego slotu jeden produkt.
 *  ocena(kombinacja) → liczba (większa = lepsza) albo null (odpada). `limit` przycina kombinacje droższe niż budżet. */
function najlepsza(sloty, ile, ocena, { n, grawer = () => false, limit = Infinity, stale = [] } = {}) {
  let best = null, bestWynik = -Infinity;
  const podzbiory = [];
  (function wybierz(start, akt) {
    if (akt.length === ile) { podzbiory.push([...akt, ...stale]); return; }
    for (let j = start; j < sloty.length; j++) { akt.push(sloty[j]); wybierz(j + 1, akt); akt.pop(); }
  })(0, []);
  for (const pod of podzbiory) {
    (function rek(k, akt, koszt) {
      if (koszt > limit) return;
      if (k === pod.length) {
        if (new Set(akt.map((x) => x.p.kod)).size < akt.length) return;
        if (new Set(akt.map((x) => x.p.kategoria)).size < akt.length) return; // nie dwa kubki w pakiecie
        if (powtorka(akt)) return;
        const w = ocena(akt);
        if (w != null && w > bestWynik) { bestWynik = w; best = [...akt]; }
        return;
      }
      for (const p of pod[k].kandydaci) { akt.push({ slot: pod[k].slot, p }); rek(k + 1, akt, koszt + (cena(p, n, grawer(pod[k].slot)) ?? Infinity)); akt.pop(); }
    })(0, [], 0);
  }
  return best;
}
/** Kandydaci slotu: najtańsze, najpopularniejsze i rozrzut po cenach (żeby było z czego złożyć każdy wariant),
 *  bez produktów użytych już w innym wariancie, najpierw te ze stanem na cały nakład. */
function kandydaci(lista, n, uzyte, grawer, [ileTanich, ilePop, ileRozrzut] = [5, 5, 8]) {
  const c = (p) => cena(p, n, grawer);
  const wolne = lista.filter((p) => !uzyte.has(p.kod));
  const zrodlo = wolne.length ? wolne : lista;
  const pelne = zrodlo.filter((p) => naStanie(p, n));
  const baza = pelne.length ? pelne : zrodlo;
  const poCenie = [...baza].sort((a, b) => c(a) - c(b));
  const w = new Map();
  for (const p of poCenie.slice(0, ileTanich)) w.set(p.kod, p);
  for (const p of [...baza].sort((a, b) => b.pop - a.pop).slice(0, ilePop)) w.set(p.kod, p);
  for (let q = 1; q <= ileRozrzut; q++) { const p = poCenie[Math.max(0, Math.ceil((q * poCenie.length) / ileRozrzut) - 1)]; if (p) w.set(p.kod, p); }
  return [...w.values()];
}
const suma = (akt, n, grawer) => akt.reduce((s, x) => s + cena(x.p, x.n ?? n, x.grawer ?? grawer), 0);

/* ── Teksty „dlaczego to” (szablony z tabeli §5.2; liczby wstawia skrypt z katalogu) ─────────────────── */
const DLACZEGO = {
  dlugopis: 'Długopis trafia do kieszeni, a potem na biurko. Najkrótsza droga od stoiska do codziennego użytku.',
  torba: 'Torba nosi logo po całej hali, a po targach – po osiedlowym sklepie. Duże pole nadruku.',
  smycz: 'Smycz wisi na szyi cały dzień. Logo widzi każdy, z kim gość rozmawia.',
  odblask: 'Waży tyle co nic, a od października do marca naprawdę się przydaje.',
  notes: 'Notes zbiera kontakty z targów, a potem listy zakupów. Logo na okładce przy każdym otwarciu.',
  bidon: 'Bidon wraca codziennie: na siłownię, do auta, na biurko.',
  worek: 'Worek zbiera ulotki i próbki z całych targów, więc nikt go nie wyrzuca w połowie hali.',
  dz_worek: 'Worek pomieści resztę pakietu. Potem pojedzie na basen albo z kapciami do przedszkola.',
  dz_odblask: 'Odblask przyda się w drodze do przedszkola po zmroku. Bez baterii i magnesów (wg opisu producenta).',
  dz_rysowanie: 'Kredki zajmą dziecko na dłużej niż jedna przerwa. Rodzic też zauważy logo.',
  dz_bidon: 'Bidon jeździ codziennie w plecaku, a z nim logo.',
  dz_sniadaniowka: 'Śniadaniówka wraca do domu codziennie. Z logo, które rodzic widzi przy pakowaniu kanapek.',
  sz_notes: 'Notes w twardej oprawie przeżyje cały kurs i wróci na biurko. Z jednorazówką z recepcji to nie wygra nikt.',
  sz_dlugopis: 'Metalowy długopis pasuje do ceny szkolenia. Plastikowy z targów by się tu tłumaczył.',
  sz_termos: 'Kawa z przerwy wchodzi na salę z Twoim logo. Papierowy kubek z automatu zostaje w koszu.',
  sz_powerbank: 'Telefon pada zwykle w drugim dniu szkolenia. Powerbank z logo ratuje sytuację – i zostaje w torbie.',
  sz_torba: 'Torba na laptopa zabierze do domu cały zestaw. I będzie jeździć z uczestnikiem do pracy.',
  vip_glowny: 'Rzecz, którą trudno nazwać gadżetem. Dla kogoś, kto gadżetów dostał już setki.',
  vip_dodatek: 'Drugi element podnosi prezent o półkę, ale nie rozbija budżetu.',
  opakowanie: 'Pudełko zamienia kilka rzeczy w jeden prezent. Pierwsze wrażenie robi, zanim ktoś zobaczy logo.',
  nagroda: 'Rzecz do używania, nie do szafy. Nagroda ma przypominać o Tobie także po akcji.',
  premium: 'Ten sam pakiet co wszyscy plus rzecz z wyższej półki. Różnicę widać, ale nikt nie czuje się gorszy.',
  zestaw: 'Rzeczy z jednej bajki, więc nagroda wygląda na przemyślaną, a nie na składaną z resztek magazynu.',
};
const powod = (slot) => DLACZEGO[slot] ?? (slot.startsWith('z_') ? DLACZEGO.zestaw : DLACZEGO.nagroda);

/* ── Budowanie wariantów dla akcji ─────────────────────────────────────────────────────────────────── */
const RODZAJE = ['najtaniej', 'pewniak', 'wow']; // kolejność liczenia: najtaniej pierwszy, żeby był naprawdę najtańszy
const pozycja = (x, grupa, n, grawer, alternatywy) => ({ grupa, slot: x.slot, kod: x.p.kod, ilosc: n, grawer: !!grawer && !!x.p.cenyGrawer, dlaczego: powod(x.slot), inne: alternatywy });
/** Do 3 zamienników z tego samego slotu, które mieszczą się w warunku (budżet albo przedział nagrody).
 *  Gdy wybrany produkt sam nie ma stanu na cały nakład, zamienniki też nie muszą go mieć (wtedy wg stanu). */
function zamienniki(x, akt, lista, n, miesci) {
  const zeStanem = naStanie(x.p, n);
  return lista.filter((p) => p.kod !== x.p.kod && !akt.some((y) => y.p.kod === p.kod) && (!zeStanem || naStanie(p, n)))
    .filter((p) => { const nowa = akt.map((y) => (y === x ? { ...y, p } : y)); return new Set(nowa.map((y) => y.p.kategoria)).size === nowa.length && !powtorka(nowa) && miesci(nowa); })
    .sort((a, b) => (zeStanem ? b.pop - a.pop : b.stanKolor - a.stanKolor)).slice(0, 3).map((p) => p.kod);
}
const wynikWg = (rodzaj, s, akt) => (rodzaj === 'najtaniej' ? -s : rodzaj === 'pewniak' ? akt.reduce((t, x) => t + x.p.pop, 0) - s / 1e6 : s);

/** Pakiety i upominek VIP: `ile` pozycji ze slotów (+ stałe, np. opakowanie), suma cen za sztukę ≤ budżet na osobę. */
function pakiet({ sloty, ile, n, budzet, grawer = false, stale = [], minimum = {} }) {
  const gr = (s) => grawer && s !== 'opakowanie';
  const pule = Object.fromEntries([...sloty, ...stale].map((s) => [s, pula(s, { n, max: budzet, min: minimum[s] ?? 0, grawer: gr(s) })]));
  const warianty = {}, uzyte = new Set();
  const koszt = (akt) => akt.reduce((s, x) => s + cena(x.p, n, gr(x.slot)), 0);
  for (const rodzaj of RODZAJE) {
    const sl = (lista) => lista.map((s) => ({ slot: s, kandydaci: kandydaci(pule[s], n, uzyte, gr(s)) }));
    const wynik = najlepsza(sl(sloty), ile, (akt) => {
      if (!akt.every((x) => naStanie(x.p, n))) return null;
      const s = koszt(akt);
      return s > budzet ? null : wynikWg(rodzaj, s, akt);
    }, { n, grawer: gr, limit: budzet, stale: sl(stale) });
    if (!wynik) { warianty[rodzaj] = null; continue; }
    for (const x of wynik) uzyte.add(x.p.kod);
    warianty[rodzaj] = wynik.map((x) => pozycja(x, 'pakiet', n, gr(x.slot), zamienniki(x, wynik, pule[x.slot], n, (a) => koszt(a) <= budzet)));
  }
  return warianty;
}

/** Jeden gadżet: jedna pozycja; każdy wariant z innej kategorii. */
function jedenGadzet({ sloty, n, budzet }) {
  const pule = Object.fromEntries(sloty.map((s) => [s, pula(s, { n, max: budzet })]));
  const warianty = {}, uzyteKat = new Set();
  for (const rodzaj of RODZAJE) {
    const sl = sloty.map((s) => ({ slot: s, kandydaci: kandydaci(pule[s].filter((p) => !uzyteKat.has(p.kategoria)), n, new Set(), false) }));
    const wynik = najlepsza(sl, 1, (akt) => {
      const s = suma(akt, n);
      return s > budzet || !naStanie(akt[0].p, n) ? null : wynikWg(rodzaj, s, akt);
    }, { n, limit: budzet });
    if (!wynik) { warianty[rodzaj] = null; continue; }
    uzyteKat.add(wynik[0].p.kategoria);
    const x = wynik[0];
    warianty[rodzaj] = [pozycja(x, 'gadzet', n, false, zamienniki(x, wynik, pule[x.slot], n, (a) => suma(a, n) <= budzet))];
  }
  return warianty;
}

/** Nagrody progowe (§5.3): na każdy próg produkt o cenie 80–100% wartości (Pewniak może zejść do 70%, gdy inaczej brak
 *  stanu); gdy katalog nie ma jednej rzeczy tej wartości – zestaw z jednego motywu. Każdy próg z innej kategorii. */
function nagrodyProgowe(progi) {
  const warianty = { najtaniej: [], pewniak: [], wow: [] }, uwagiProgow = {};
  const uzyteKody = new Set();
  for (const [ip, prog] of progi.entries()) {
    const v = prog.wartosc * 100, n = prog.ile, gid = `prog-${ip + 1}`;
    const wszystkie = pula('nagroda', { n, max: v });
    const najdrozszy = Math.max(...[...PRODUKTY.values()].map((p) => cena(p, n) ?? 0));
    const wPasmie = (od) => wszystkie.filter((p) => cena(p, n) >= od * v);
    const zestawy = wPasmie(0.8).length < 3; // za mało pojedynczych produktów – budujemy zestawy
    if (zestawy) uwagiProgow[gid] = { najdrozszy }; // strona pisze wprost: jednej rzeczy tej wartości w katalogu nie ma
    const motywyUzyte = new Set();
    for (const rodzaj of RODZAJE) {
      const kategorieWariantu = new Set(warianty[rodzaj].map((x) => PRODUKTY.get(x.kod).kategoria));
      if (!zestawy) {
        const wybierzZ = (od, stan) => wPasmie(od).filter((p) => !kategorieWariantu.has(p.kategoria) && (!stan || naStanie(p, n)));
        let lista = wybierzZ(0.8, true);
        if (!lista.length && rodzaj === 'pewniak') lista = wybierzZ(0.7, true);
        if (!lista.length) lista = wybierzZ(0.8, false).sort((a, b) => b.stanKolor - a.stanKolor).slice(0, 5);
        const wolne = lista.filter((p) => !uzyteKody.has(p.kod));
        const z = wolne.length ? wolne : lista;
        const c = (p) => cena(p, n);
        const p = [...z].sort({ najtaniej: (a, b) => c(a) - c(b), pewniak: (a, b) => b.pop - a.pop, wow: (a, b) => c(b) - c(a) || b.pop - a.pop }[rodzaj])[0];
        if (!p) continue;
        uzyteKody.add(p.kod);
        const x = { slot: 'nagroda', p };
        warianty[rodzaj].push(pozycja(x, gid, n, false, zamienniki(x, [x], wPasmie(0.7).filter((q) => !kategorieWariantu.has(q.kategoria)), n, (a) => suma(a, n) <= v)));
        continue;
      }
      // zestaw: każdy wariant z innego motywu; każda rzecz w zestawie warta co najmniej 5% progu (bez „kosmetyczki za 8 zł” w nagrodzie za 500 zł)
      let best = null;
      const kolejnosc = [...Object.keys(MOTYWY).filter((m) => !motywyUzyte.has(m)), ...Object.keys(MOTYWY).filter((m) => motywyUzyte.has(m))];
      // produkty z innych wariantów omijamy, chyba że bez nich zestawu nie da się złożyć
      for (const [dol, wyklucz] of [[0.8, uzyteKody], [0.8, new Set()], [0.65, uzyteKody], [0.65, new Set()]]) {
      for (const mid of kolejnosc) {
        const m = MOTYWY[mid];
        if (best && (!motywyUzyte.has(best.mid) || motywyUzyte.has(mid))) continue; // nieużyty motyw wygrywa, jeśli w ogóle się da
        const pm = Object.fromEntries(m.sloty.map((s) => [s, pula(s, { n, min: 0.05 * v, max: v }).filter((p) => !kategorieWariantu.has(p.kategoria))]));
        const sl = m.sloty.map((s) => ({ slot: s, kandydaci: kandydaci(pm[s], n, wyklucz, false, [3, 4, 6]) }));
        for (let ile = 2; ile <= 5; ile++) {
          const wynik = najlepsza(sl, ile, (akt) => {
            const s = suma(akt, n);
            if (s > v || s < dol * v || !akt.every((x) => naStanie(x.p, n))) return null;
            return rodzaj === 'pewniak' ? akt.reduce((t, x) => t + x.p.pop, 0) / akt.length : wynikWg(rodzaj, s, akt);
          }, { n, limit: v });
          if (!wynik) continue;
          const s = suma(wynik, n);
          const w = rodzaj === 'pewniak' ? wynik.reduce((t, x) => t + x.p.pop, 0) / wynik.length - ile : wynikWg(rodzaj, s, wynik) - (rodzaj === 'wow' ? ile : 0);
          const lepszyMotyw = best && motywyUzyte.has(best.mid) && !motywyUzyte.has(mid);
          if (!best || lepszyMotyw || w > best.w) best = { w, wynik, mid, pm, dol };
        }
      }
      if (best) break;
      }
      if (!best) continue;
      motywyUzyte.add(best.mid);
      for (const x of best.wynik) uzyteKody.add(x.p.kod);
      const miesci = (a) => { const s = suma(a, n); return s <= v && s >= best.dol * v; };
      for (const x of best.wynik) warianty[rodzaj].push({ ...pozycja(x, gid, n, false, zamienniki(x, best.wynik, best.pm[x.slot], n, miesci)), motyw: MOTYWY[best.mid].nazwa });
    }
  }
  return { warianty, uwagiProgow };
}

/** Bogatszy zestaw (§4 krok 3): ten sam pakiet + 1 rzecz z wyższej półki dla kluczowych osób, z różnicy budżetów. */
function bogatszyZestaw(warianty, { nTrzonu, n, budzet }) {
  const bogatszy = {}, uzyte = new Set();
  for (const rodzaj of RODZAJE) {
    const poz = warianty[rodzaj];
    if (!poz) continue;
    const trzon = poz.map((x) => ({ slot: x.slot, p: PRODUKTY.get(x.kod) }));
    const zostaje = budzet - trzon.reduce((s, x) => s + cena(x.p, nTrzonu), 0);
    const p1 = pula('premium', { n, min: 6000, max: zostaje }).filter((p) => !trzon.some((x) => x.p.kategoria === p.kategoria) && !powtorka([...trzon, { p }]));
    const w = najlepsza([{ slot: 'premium', kandydaci: kandydaci(p1, n, uzyte, false) }], 1, (akt) => {
      const s = suma(akt, n);
      return s > zostaje || !naStanie(akt[0].p, n) ? null : wynikWg(rodzaj, s, akt);
    }, { n, limit: zostaje });
    if (!w) { bogatszy[rodzaj] = []; continue; }
    uzyte.add(w[0].p.kod);
    bogatszy[rodzaj] = w.map((x) => pozycja(x, 'bogatszy', n, false, zamienniki(x, w, p1, n, (a) => suma(a, n) <= zostaje)));
  }
  return bogatszy;
}

/* ── Przykładowe akcje makiety (odpowiedzi z wywiadu, dla których liczymy warianty) ─────────────────── */
// Kwoty w odpowiedziach w złotych netto, budżet „na sztukę” = na osobę albo na sztukę gadżetu.
const SCIEZKI = {
  targi: {
    tytul: 'Targi: jeden gadżet dla 3000 gości',
    odpowiedzi: { odbiorca: 'targi', akcja: 'jeden', cel: 'marka', sztuki: 3000, budzet: 5, budzetNa: 'sztuka', dostawa: 'stoisko' },
    licz: () => ({ warianty: jedenGadzet({ sloty: ['dlugopis', 'torba', 'smycz', 'odblask', 'notes', 'bidon', 'worek'], n: 3000, budzet: 500 }), grupy: [{ id: 'gadzet', nazwa: 'Gadżet dla gościa', ilosc: 3000 }] }),
  },
  konferencja: {
    tytul: 'Konferencja: pakiet dla 500 uczestników',
    odpowiedzi: { odbiorca: 'targi', akcja: 'pakiety', cel: 'marka', osoby: 500, wPakiecie: 4, budzet: 25, budzetNa: 'sztuka', dostawa: 'osobiscie' },
    licz: () => ({ warianty: pakiet({ sloty: ['torba', 'notes', 'dlugopis', 'smycz', 'bidon'], ile: 4, n: 500, budzet: 2500 }), grupy: [{ id: 'pakiet', nazwa: 'Pakiet uczestnika', ilosc: 500 }] }),
  },
  dzieci: {
    tytul: 'Przedszkola: pakiet dla 400 dzieci (3–7 lat)',
    odpowiedzi: { odbiorca: 'dzieci', wiek: '3-7', akcja: 'pakiety', cel: 'marka', osoby: 400, wPakiecie: 3, budzet: 20, budzetNa: 'sztuka', dostawa: 'osobiscie' },
    licz: () => ({ warianty: pakiet({ sloty: ['dz_worek', 'dz_odblask', 'dz_rysowanie', 'dz_bidon', 'dz_sniadaniowka'], ile: 3, n: 400, budzet: 2000 }), grupy: [{ id: 'pakiet', nazwa: 'Pakiet dla dziecka', ilosc: 400 }] }),
  },
  vip: {
    tytul: 'Kluczowi kontrahenci: upominek dla 50 osób',
    odpowiedzi: { odbiorca: 'kontrahenci', akcja: 'vip', cel: 'podziekowanie', osoby: 50, budzet: 350, budzetNa: 'sztuka', opakowanie: true, grawer: true, imie: true, dostawa: 'wysylka' },
    licz: () => ({ warianty: pakiet({ sloty: ['vip_glowny', 'vip_dodatek'], ile: 2, stale: ['opakowanie'], n: 50, budzet: 35000, grawer: true, minimum: { vip_glowny: 10500, vip_dodatek: 2500 } }), grupy: [{ id: 'pakiet', nazwa: 'Upominek', ilosc: 50 }] }),
  },
  progi: {
    tytul: 'Program lojalnościowy: 4 progi nagród',
    odpowiedzi: { odbiorca: 'klienci', akcja: 'progi', rodzajProgow: 'lojalnosc', cel: 'nagroda', dostawa: 'wysylka',
      progi: [{ nazwa: 'Nagroda główna', ile: 100, wartosc: 1000 }, { nazwa: 'Nagroda II stopnia', ile: 500, wartosc: 500 }, { nazwa: 'Nagroda III stopnia', ile: 5000, wartosc: 100 }, { nazwa: 'Nagroda za udział', ile: 10000, wartosc: 30 }] },
    licz(odp) {
      const { warianty, uwagiProgow } = nagrodyProgowe(odp.progi);
      return { warianty, uwagiProgow, grupy: odp.progi.map((p, ix) => ({ id: `prog-${ix + 1}`, nazwa: p.nazwa, ilosc: p.ile, wartosc: p.wartosc })) };
    },
  },
  szkolenie: {
    tytul: 'Szkolenie premium: pakiet dla 120 uczestników',
    odpowiedzi: { odbiorca: 'szkolenie', akcja: 'pakiety', cel: 'powitanie', osoby: 120, wPakiecie: 4, budzet: 250, budzetNa: 'sztuka', opakowanie: true, dostawa: 'osobiscie' },
    // bogatszy zestaw liczymy osobno: klient włącza go w kroku 3 (domyślnie 50 osób po 450 zł – najmniejszy nakład w cenniku to 50 szt.)
    bogatszyDomyslnie: { osoby: 50, budzet: 450 },
    licz(odp) {
      const warianty = pakiet({ sloty: ['sz_notes', 'sz_dlugopis', 'sz_termos', 'sz_powerbank', 'sz_torba'], ile: 4, stale: ['opakowanie'], n: odp.osoby, budzet: odp.budzet * 100,
        minimum: { sz_notes: 1200, sz_dlugopis: 800, sz_termos: 2500, sz_powerbank: 4000, sz_torba: 5000 } });
      const b = this.bogatszyDomyslnie;
      const bogatszy = bogatszyZestaw(warianty, { nTrzonu: odp.osoby + b.osoby, n: b.osoby, budzet: b.budzet * 100 });
      return { warianty, bogatszy, grupy: [{ id: 'pakiet', nazwa: 'Pakiet uczestnika', ilosc: odp.osoby }, { id: 'bogatszy', nazwa: 'Dodatek dla najważniejszych osób', ilosc: b.osoby, opcjonalna: true }] };
    },
  },
};

/* ── Zapis ─────────────────────────────────────────────────────────────────────────────────────────── */
const wynik = { opis: 'Warianty asystenta kampanii policzone z góry z eksportu silnika (dane z 17.12.2026). Generuje: narzedzia/warianty-asystenta.mjs', sciezki: {}, produkty: {} };
const potrzebne = new Set();
for (const [id, s] of Object.entries(SCIEZKI)) {
  const r = s.licz(s.odpowiedzi);
  wynik.sciezki[id] = { tytul: s.tytul, odpowiedzi: s.odpowiedzi, grupy: r.grupy, warianty: r.warianty, ...(r.bogatszy ? { bogatszy: r.bogatszy, bogatszyDomyslnie: s.bogatszyDomyslnie } : {}), ...(r.uwagiProgow ? { uwagiProgow: r.uwagiProgow } : {}) };
  for (const lista of [...Object.values(r.warianty), ...Object.values(r.bogatszy ?? {})]) for (const x of lista ?? []) { potrzebne.add(x.kod); x.inne.forEach((k) => potrzebne.add(k)); }
}
for (const kod of potrzebne) {
  const p = PRODUKTY.get(kod);
  wynik.produkty[kod] = { nazwa: p.nazwa, kategoria: p.kategoria, zdjecie: p.zdjecie, barwa: p.barwa, material: p.material, stan: p.stan, stanKolor: p.stanKolor,
    naklady: p.naklady, ceny: p.ceny, techniki: p.techniki, cenyGrawer: p.cenyGrawer };
}
writeFileSync(new URL('dane/asystent-warianty.json', KORZEN), JSON.stringify(wynik));

/* Raport w konsoli – do sprawdzenia przez człowieka */
for (const [id, s] of Object.entries(wynik.sciezki)) {
  console.log(`\n=== ${id}: ${s.tytul}`);
  for (const [rodzaj, poz] of Object.entries(s.warianty)) {
    if (!poz) { console.log(`  ${rodzaj}: BRAK`); continue; }
    let razem = 0;
    console.log(`  ${rodzaj}:`);
    for (const x of poz) {
      const p = PRODUKTY.get(x.kod), c = cena(p, x.ilosc, x.grawer); razem += c * x.ilosc;
      console.log(`    [${x.grupa}${x.motyw ? '/' + x.motyw : ''}] ${x.kod} ${p.nazwa.slice(0, 50)} | ${p.kategoria} | ${zl(c)}${x.grawer ? ' (grawer)' : ''} × ${x.ilosc} | stan ${p.stanKolor} | inne: ${x.inne.length}`);
    }
    console.log(`    razem ${zl(razem)}`);
    for (const x of s.bogatszy?.[rodzaj] ?? []) { const p = PRODUKTY.get(x.kod); console.log(`    + bogatszy: ${x.kod} ${p.nazwa.slice(0, 50)} ${zl(cena(p, x.ilosc))} × ${x.ilosc}`); }
  }
}
console.log(`\nProduktów w pliku: ${potrzebne.size}`);

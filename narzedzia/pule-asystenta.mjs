/* Asystent kampanii (makieta): pule produktów, z których przeglądarka składa trzy warianty.
   Projekt: promodesign-sklep/docs/superpowers/specs/2026-12-18-asystent-wywiad-design.md (§5, §9 „Rozstrzygnięcia”).

   Podgląd nie woła silnika. Ten skrypt przygotowuje z eksportu silnika (dane/katalog-gadzety.json, dane/p/<kod>.json)
   pule kandydatów na każde „miejsce” w pakiecie (torba, notes, coś do picia, elektronika…), a assets/asystent-dobor.js
   składa z nich warianty dla nakładu, budżetu, pudełka i sposobu dostarczenia z wywiadu.
   Niczego nie zgadujemy: cena = najtańsze zdobienie w 1 kolorze przy danym nakładzie (osobno grawer), stan = sztuki od ręki
   w jednym kolorze. Terminów realizacji w danych nie ma.

   Uruchom z katalogu repozytorium:  node narzedzia/pule-asystenta.mjs
   Wynik: dane/asystent-pule.json */
import { readFileSync, writeFileSync } from 'node:fs';

const KORZEN = new URL('../', import.meta.url);
const czytaj = (sciezka) => JSON.parse(readFileSync(new URL(sciezka, KORZEN), 'utf8'));
const katalog = czytaj('dane/katalog-gadzety.json');

/* ── Produkty, które w ogóle mogą trafić do propozycji ─────────────────────────────────────────────── */
// Promocje odpadają (cena do wyczerpania zapasu), Święta są sezonowe, odzież czeka na cennik znakowania (§9),
// akcesoria do wina to „kwestia gustu” (research §4).
const ODZIEZ = /kamizelk|spodnie|kurtk|bluz|koszul|polar\b|czapk|rękawiczk|skarpet/i;
function dopuszczalny(p) {
  return !p.wycenaIndywidualna && p.ceny && !p.oznaczenia.includes('Promocja') && !p.oznaczenia.includes('Święta')
    && !/Produkcja na zamówienie|Odzież i tekstylia/.test(p.dzial) && !/Wino, bar|Ozdoby świąteczne/.test(p.kategoria)
    && !ODZIEZ.test(p.nazwa);
}

/* ── Nazwy i materiały dla klienta ─────────────────────────────────────────────────────────────────── */
// Nazwy z hurtowni bywają zapisem magazynowym („2x10 wodoodporny głośnik”, „Skross® muv usb ac 30w pd”).
// Reguły porządkują jednostki, skróty i wielkość liter; resztę poprawia słownik POPRAWKI_NAZW (kod → nazwa).
const POPRAWKI_NAZW = {
  PDGT77H6: 'Notatnik A5 w okładce ze skóry z recyklingu',
  PDENUKHR: 'Torba izotermiczna z poliestru',
  PDUHVMNH: 'Zestaw ołówków z temperówką w papierowym pudełku',
  PDWP6F9C: 'Metalowy długopis wielofunkcyjny z latarką LED',
  PDYQAURZ: 'Torba na laptopa 14″ z filcu z RPET',
  PD5Y2MZA: 'Torba na laptopa 15″ z RPET',
  PDHWJVS3: 'Notatnik A5 w twardej okładce, papier z recyklingu',
  PDFS2CDS: 'Notatnik A5 z RPET z podstawką pod telefon',
  PDPBYQSK: 'Parasol składany 23″ z RPET',
  PDYDYE4G: 'Worek ze sznurkiem z RPET',
  PDD6SSZE: 'Plecak na laptopa z RPET',
  PD7NQNZ8: 'Ręcznik z mikrofibry z elastycznym uchwytem',
  PDCQAYN8: 'Ręcznik z mikrofibry z elastycznym uchwytem',
  PDM46T8J: 'Zestaw 3 narzędzi do grilla ze stali nierdzewnej',
  PD6BGP8D: 'Ładowarka bezprzewodowa 4 w 1 z głośnikiem i budzikiem',
  PD926RGH: 'Zestaw do pielęgnacji butów w metalowym pudełku',
  PDWTUVGW: 'Głośnik wodoodporny 2×10 W',
  PDE96ZNP: 'Butelka stalowa z recyklingu 500 ml',
  PDFRCAAA: 'Butelka stalowa z recyklingu 750 ml',
  PD2UQ587: 'Zestaw: notes A5 w twardej okładce i metalowy długopis',
  PDBJSMAD: 'Stacja ładująca 3 w 1 w bambusowym etui',
  PDX5NA2F: 'Ładowarka podróżna SKROSS Pro Light USB 30 W',
  PDTMN4H3: 'Adapter podróżny SKROSS PRO',
  PDJ7CMKW: 'Głośnik bezprzewodowy LED 2×5 W, odporny na zachlapania',
  PDX4YX6S: 'Głośnik bezprzewodowy w bambusowej obudowie',
  PDNMKD2M: 'Opaska na oczy',
  PD7WSUS4: 'Głośnik bezprzewodowy z ładowarką indukcyjną 15 W',
  PDGNFHFH: 'Lampa biurkowa z ładowarką bezprzewodową i głośnikiem',
  PDK3YHSA: 'Ładowarka bezprzewodowa 3 w 1, 15 W',
  PDJYJYFQ: 'Koc polarowy 240 g/m²',
};
const KOLORY = /^(biał|czarn|czerwon|niebiesk|granatow|zielon|żółt|pomarańczow|szar|srebrn|złot|różow|fioletow|brązow|beżow|błękitn|transparentn|naturaln|limonkow|turkusow|grafitow|ciemnoniebiesk|jasnoniebiesk|bordow|kremow|oliwkow)/i;
const SKROTY = [[/\bz PP\b/g, 'z polipropylenu'], [/\bz PS\b/g, 'z polistyrenu'], [/\bAntybakt\./g, 'Antybakteryjny'], [/\btermoizol\./gi, 'termoizolacyjna'], [/\bwielofunkc\./gi, 'wielofunkcyjny'], [/\bpower ?bank/gi, 'powerbank']];
// „bezprzew.” / „bezp.” – końcówka zależy od rzeczownika na początku nazwy
const bezprzewodowy = (n) => n.replace(/\bbezprzew\b\.?|\bbezp\./gi, /słuchawk/i.test(n) ? 'bezprzewodowe' : /głośnik|powerbank|zestaw|uchwyt/i.test(n) ? 'bezprzewodowy' : 'bezprzewodowa');
// Słowo, na którym nazwa nie może się kończyć: przyimek, spójnik albo imiesłów bez dopełnienia („…z kartonu pochodzącego”).
const WISZACE = /[\s,]+(z|ze|w|we|i|a|na|do|o|od|dla|oraz|lub|typu|mocy|pojemności|\S*(pochodząc|wykonan|zawierając|zapinan|zamykan|otwieran|wyścieła|dopasowan|kontrastując|przetworzon|recyklingowan|ozdobn|odbijając|kolorow|dekoracyjn|naturaln|błyszcząc|chromowan|przedni|zewnętrzn|specjaln|materiał)\S*)$/i;
const bezWiszacych = (n) => { let x = n.replace(/[,\s]+$/, ''); while (WISZACE.test(x)) x = x.replace(WISZACE, ''); return x; };
/** Hurtownia ucina nazwy na ~55 znakach („…z kartonu pochodzącego”, „…o mocy 15”). Gdy opis zaczyna się od tej samej nazwy,
 *  dokładamy z opisu najwyżej trzy słowa (do kropki), a potem obcinamy to, co zostało „w powietrzu”. */
function dokonczona(nazwa, opis) {
  const urwana = WISZACE.test(nazwa) || /\s\d+$/.test(nazwa);
  if (!urwana || !opis || !opis.startsWith(nazwa)) return nazwa;
  const dalej = opis.slice(nazwa.length).split(/[.(;:]\s|[.(;:]$/)[0].trim().split(/\s+/).slice(0, 3).join(' ');
  return bezWiszacych(`${nazwa} ${dalej}`);
}
/** Długie nazwy-zdania („Długopis BONITO to elegancki długopis…”) tniemy przed orzeczeniem, a całość do ~58 znaków. */
function krotka(n) {
  let x = n.replace(/\s(to|łączy|mieszczą|jest|posiada|wyróżnia|zawierając\S*|składając\S*)\s.*$/i, '').replace(/,\s*dzięki\s.*$/i, '');
  x = x.replace(/,\s*(z\s+)?\S+(ą|ej|ym|ych|ymi)$/i, ''); // „…50C, z górną” – urwany przymiotnik po przecinku
  if (x.length > 58) { const c = x.lastIndexOf(',', 58); x = c > 25 ? x.slice(0, c) : x.slice(0, x.lastIndexOf(' ', 58)); }
  return bezWiszacych(x);
}
const AKRONIMY = /^(usb|led|rpet|pet|pu|pp|abs|pvc|tpu|eva|rfid|pd|ac|dc|ipx\d|uv|gps|lcd|a\d|b\d|nfc|qi|tws|mdf|pla|mfi)$/i;
function czystaNazwa(kod, nazwa, opis) {
  if (POPRAWKI_NAZW[kod]) return POPRAWKI_NAZW[kod];
  let n = krotka(dokonczona(nazwa, opis).replace(/[®™©]/g, '').replace(/\s+/g, ' ').trim());
  // wersja Bluetooth („5.1 Głośnik…”, „Słuchawki 5.3”) i liczba urwana na końcu („…o mocy 15”, „Ręcznik Island 70”)
  n = n.replace(/^\d\.\d\s+/, '').replace(/\s\d\.\d(?=\s|$)/g, '');
  if (!/\d w \d+$/.test(n)) n = bezWiszacych(n.replace(/\s\d+$/, ''));
  n = n.replace(/"([^"]+)"/g, '„$1”').replace(/\s-\s/g, ' – ');
  n = n.replace(/(\d)\s*gr?\s*\/\s*m(²|2)/g, '$1 g/m²');
  n = n.replace(/(\d+)\s*(''+|"|”)/g, '$1″');
  for (const [re, na] of SKROTY) n = n.replace(re, na);
  n = bezprzewodowy(n);
  // kolor na końcu nazwy („Długopis Easy, niebieski/biały”) – kolor wybiera się osobno
  n = n.replace(/,\s*([^,]+)$/, (m, ogon) => (ogon.split(/[\s/-]+/).every((w) => KOLORY.test(w) || !w) ? '' : m));
  n = n.replace(/(\d)\s*x\s*(\d)/gi, '$1×$2');
  // pojemność: 10.000 / 10000 mAh → 10 000 mAh (spacja dopiero od pięciu cyfr), 4000mAh → 4000 mAh
  n = n.replace(/(\d{1,3})[.\s]?(\d{3})\s*mah\b/gi, (m, a, b) => (a.length >= 2 ? `${a} ${b} mAh` : `${a}${b} mAh`)).replace(/(\d)\s*mah\b/gi, '$1 mAh');
  // jednostka przyklejona do liczby (15W, 500ml, 20L); „3 w 1” i „A5 w linie” to przyimek, więc tylko bez spacji
  n = n.replace(/(\d)(w|ml|l|cm|mm|gb|v)\b/gi, (m, d, j) => `${d} ${({ w: 'W', ml: 'ml', l: 'l', cm: 'cm', mm: 'mm', gb: 'GB', v: 'V' })[j.toLowerCase()]}`);
  n = n.split(' ').map((w) => (AKRONIMY.test(w) ? w.toUpperCase() : w)).join(' ');
  // gramatura tkaniny (600D, 300D) nic klientowi nie mówi; „Plecak RPET” → „Plecak z RPET”
  n = n.replace(/\s?\b\d{3,4}[DT]\b/g, '').replace(/(\S+)\s+RPET\b/g, (m, w) => (/^(z|ze|poliestru)$/i.test(w) ? m : `${w} z RPET`));
  // ucięte w pół zdania: dwukropek na końcu, „wykonany w 90% z poliestru i 10%”
  n = n.replace(/\s+(?:wykonan\w*\s+)?w\s+\d+%.*$/, '').replace(/\s+z możliwością\s+\S+$/, '');
  if ((n.match(/\(/g) ?? []).length > (n.match(/\)/g) ?? []).length) n = n.replace(/\s*\([^)]*$/, ''); // urwany nawias
  n = n.replace(/[:;,]$/, '').replace(/\s\d{2,3}C$/, ''); // „tarpaulin 50C” – kod tkaniny
  // nazwa zapisana w całości małymi literami („skross muv usb ac”) – zostawiamy, ale od wielkiej litery
  n = n.charAt(0).toUpperCase() + n.slice(1);
  return n.replace(/\s+,/g, ',').trim();
}
const MATERIAL_SKROT = { pp: 'polipropylen', pet: 'poliester', pu: 'poliuretan', abs: 'tworzywo ABS', ps: 'polistyren', as: 'tworzywo AS', pe: 'polietylen', pvc: 'PVC', eva: 'pianka EVA', tpu: 'TPU', rpet: 'RPET (butelki z recyklingu)' };
// Gdy nazwa sama mówi, z czego jest produkt, materiału nie powtarzamy – także dlatego, że w danych hurtowni bywa sprzeczny
// z nazwą (długopis „z korpusem ze stali” z materiałem „papier”).
const MATERIAL_W_NAZWIE = /stal|alumin|bambus|bawełn|RPET|kork|drewn|szkł|szklan|ceramik|porcelan|filc|jut|papier|skór|neopren|poliester|nylon|tritan|metal|kamionk|plastik|tworzyw|silikon|akryl|PU\b|ABS\b/i;
function czystyMaterial(m, nazwa) {
  if (!m || MATERIAL_W_NAZWIE.test(nazwa)) return null;
  const t = m.trim();
  if (/^(bateria|elektronika|inne|różne|mix)$/i.test(t)) return null; // to nie materiał obudowy
  const jeden = (x) => MATERIAL_SKROT[x.toLowerCase()] ?? x.split(/(\s+)/).map((w) => (AKRONIMY.test(w) || /^\d+D$/.test(w) ? w.toUpperCase() : w.toLowerCase())).join('');
  return t.split(/\s*[-,]\s*/).filter(Boolean).map(jeden).join(', ');
}

/** Cennik produktu z eksportu silnika: progi nakładu i cena za sztukę w groszach (najtańsza technika / grawer). */
const TECHNIKI = [];
const nrTechniki = (t) => { if (t == null) return null; let i = TECHNIKI.indexOf(t); if (i < 0) { TECHNIKI.push(t); i = TECHNIKI.length - 1; } return i; };
function cennik(d) {
  const techniki = d.miejsca.flatMap((m) => m.techniki).filter((t) => t.ceny?.[0]);
  const najtaniej = (lista) => d.naklady.map((_, i) => {
    let best = null;
    for (const t of lista) { const c = t.ceny[0][i]; if (c > 0 && (!best || c < best.c)) best = { c, t: t.nazwa }; }
    return best;
  });
  const min = najtaniej(techniki), gr = najtaniej(techniki.filter((t) => /grawer/i.test(t.nazwa)));
  return { naklady: d.naklady, ceny: min.map((x) => x?.c ?? null), techniki: min.map((x) => x?.t ?? null), cenyGrawer: gr.some(Boolean) ? gr.map((x) => x?.c ?? null) : null };
}

const PRODUKTY = new Map();
for (const p of katalog) {
  if (!dopuszczalny(p)) continue;
  const d = czytaj(`dane/p/${p.kod}.json`);
  const c = cennik(d);
  if (!c.ceny.some(Boolean)) continue;
  const tekst = `${d.nazwa} ${d.opis ?? ''} ${d.material ?? ''}`;
  PRODUKTY.set(p.kod, {
    kod: p.kod, nazwaKatalog: p.nazwa, wymiarySurowe: d.wymiary ?? '', nazwa: czystaNazwa(p.kod, p.nazwa, d.opis), kategoria: p.kategoria, dzial: p.dzial,
    bestseller: p.oznaczenia.includes('Bestseller'), pop: p.pop ?? 0, stanKolor: p.stanKolor ?? p.stan ?? 0,
    zdjecie: p.warianty.find((w) => w.zdjecie)?.zdjecie ?? null, barwa: p.warianty[0]?.barwa ?? null,
    material: null, materialSurowy: d.material, tekst, ...c,
  });
}
for (const p of PRODUKTY.values()) p.material = czystyMaterial(p.materialSurowy, p.nazwa);
const cena = (p, n, grawer = false) => {
  const tab = grawer && p.cenyGrawer ? p.cenyGrawer : p.ceny;
  let c = null; p.naklady.forEach((prog, i) => { if (prog <= n && tab[i]) c = tab[i]; }); return c;
};

/* ── Cechy produktu potrzebne przeglądarce ─────────────────────────────────────────────────────────── */
// k – kruche (szkło, ceramika, porcelana): nie do paczki kurierskiej; d – duże (plecak, walizka, koc, kosz): nie na stoisko;
// e – materiał z recyklingu albo naturalny wg opisu producenta (nie „eko” – tego słowa bez certyfikatu nie używamy);
// m – metal (do szablonów zdań, np. metalowy długopis); x – elektronika z baterią;
// u – nie dla dzieci: przeglądarka odrzuca takie produkty przy dzieciach w każdej puli (także w „Pokaż inne”),
// żeby notka nad wariantami („odpadło wszystko, co ma…”) mówiła prawdę.
// Dzieci: bez elektroniki, magnesów, baterii, ostrych narzędzi, szkła, ceramiki i metalu (np. opaski zatrzaskowe mają w środku
// stalową sprężynę). To filtr na opisie dostawcy – wiek i zgodność z normą zabawek potwierdza opiekun oferty.
const DLA_DZIECI_ZAKAZ = /magnes|magnety|bateri|\bLED\b|USB|elektron|światł|lampk|latark|nóż|noż|ostrz|temperówk|szkł|szklan|ceramik|porcelan|zapalnicz|świec|metal|\bstal|aluminium|zatrzask/i;
const cechy = (p) => [
  DLA_DZIECI_ZAKAZ.test(p.tekst) || /ceramiczne|stalowe|metalowe|Szklanki/.test(p.kategoria) || /Powerbanki|Ładowarki|Głośniki|Słuchawki|Lampki/.test(p.kategoria) ? 'u' : '',
  /ceramik|porcelan|szkł|szklan|kieliszk|kufl/i.test(p.tekst) || /ceramiczne|Szklanki/.test(p.kategoria) ? 'k' : '',
  /Plecaki|Torby sportowe i podróżne|Koce|Piknik i grill|Torby na laptopa/.test(p.kategoria) || /walizk|kosz piknik|grill/i.test(p.nazwa) ? 'd' : '',
  /recykl|RPET|bambus|bawełn|korek|korkow|drewn|juta|jut\b|słom|len\b|lnian|filc|papier z rec/i.test(`${p.nazwa} ${p.material ?? ''}`) ? 'e' : '',
  /metal|stal|aluminium|mosiądz/i.test(p.material ?? '') ? 'm' : '',
  /Powerbanki|Ładowarki|Głośniki|Słuchawki|Lampki/.test(p.kategoria) ? 'x' : '',
].join('');

/** Wymiary do pudełka: trzy boki w mm, od największego (miękkie rzeczy – po złożeniu). null = brak danych.
 *  Formaty z eksportu: „38X9X42 CM”, „230.00 x 185.00 x 35.00” (mm), „Ø7X1 CM”, „Ø90 × 148 mm, 280 ml”, „280 ml”. */
const ZLOZONE = { torba: [200, 150, 20], worek: [200, 150, 15], recznik: [250, 150, 60], koc: [300, 250, 60], kosmetyczka: [220, 120, 60] };
function wymiary(p, r) {
  if (ZLOZONE[r]) return ZLOZONE[r];
  const t = String(p.wymiarySurowe).toUpperCase().replace(/,/g, '.');
  const cm = /CM/.test(t) && !/MM/.test(t);
  const liczby = [...t.matchAll(/(Ø|DIA|Φ)?\s*(\d+(?:\.\d+)?)(?!\s*ML)/g)].map((m) => ({ v: Number(m[2]) * (cm ? 10 : 1), sr: !!m[1] }));
  const boki = liczby.filter((x) => x.v > 0).slice(0, 3);
  if (!boki.length) return null;
  // średnica liczy się podwójnie (szerokość i głębokość walca)
  const w = boki.flatMap((x) => (x.sr && boki.length < 3 ? [x.v, x.v] : [x.v])).slice(0, 3);
  while (w.length < 3) w.push(Math.min(...w));
  return w.map(Math.round).sort((a, b) => b - a);
}

/** Rodzaj produktu: klucz do zdań „dlaczego to” w assets/asystent-teksty.js. */
function rodzaj(p) {
  const k = p.kategoria, n = p.nazwa;
  // pojedyncze ołówki (także stolarski z działu miarek) to nie długopisy: mają własne zdania
  if (/ołów/i.test(n) && !/długopis|kolorow|kred/i.test(n)) return 'olowki';
  const r = [
    [/Długopisy metalowe/, 'dl_metal'], [/Długopisy/, 'dl'], [/Pióra i zestawy/, 'pioro'], [/Ołówki, kredki/, /kred|kolorow/i.test(n) ? 'kredki' : 'dl'],
    [/Notesy/, 'notes'], [/Teczki i organizery/, 'teczka'], [/Karteczki/, 'karteczki'],
    [/Torby na zakupy/, 'torba'], [/Worki ze sznurkiem/, 'worek'], [/Torby na laptopa|Plecaki/, /laptop/i.test(n) ? 'laptop' : 'plecak'],
    [/Torby sportowe i podróżne/, 'podroz'], [/Torby i kosze termiczne/, 'termotorba'], [/Kosmetyczki/, 'kosmetyczka'],
    [/Butelki i bidony/, 'bidon'], [/Butelki termiczne i termosy/, 'termos'], [/Kubki termiczne/, 'kubek_term'], [/Kubki/, 'kubek'], [/Lunchboxy/, 'lunchbox'],
    [/Powerbanki/, 'powerbank'], [/Ładowarki/, 'ladowarka'], [/Głośniki/, 'glosnik'], [/Słuchawki/, 'sluchawki'], [/Lampki/, 'lampka'],
    [/Akcesoria do telefonu|Kable, huby|Akcesoria komputerowe|Pamięci USB/, 'tel'],
    [/Smycze|Identyfikatory/, 'smycz'], [/Odblaski/, 'odblask'], [/Parasole/, 'parasol'], [/Koce i termofory/, 'koc'], [/Ręczniki/, 'recznik'],
    [/Deski, podkładki/, 'deska'], [/Zestawy upominkowe/, 'zestaw'], [/Zegary/, 'zegar'], [/Opakowania/, 'pudelko'],
    [/Piknik i grill/, /grill/i.test(n) ? 'grill' : 'piknik'], [/Narzędzia warsztatowe|Scyzoryki/, 'narzedzia'], [/Latarki/, 'latarka'],
    [/Breloki/, 'brelok'], [/Gry, łamigłówki/, 'gra'], [/Pluszaki/, 'pluszak'], [/Kolorowanki, zabawki/, /kred|kolorow|malow|rysow/i.test(n) ? 'kredki' : 'zabawka'],
    [/Akcesoria podróżne/, 'podroz_akc'], [/Okulary przeciwsłoneczne/, 'okulary'], [/Szklanki, kufle/, 'szklanka'], [/Akcesoria samochodowe/, 'auto'], [/Kemping|Sport i fitness|Akcesoria rowerowe|Plaża/, 'sport'],
  ].find(([re]) => re.test(k));
  return r ? r[1] : 'inne';
}

/* ── Pule („miejsca” w pakiecie) ───────────────────────────────────────────────────────────────────── */
const kat = (re) => (p) => re.test(p.kategoria);
const naz = (re) => (p) => re.test(p.nazwa);
const tekst = (re) => (p) => re.test(p.tekst);
const nie = (f) => (p) => !f(p);
const i = (...f) => (p) => f.every((x) => x(p));
const DZIECIECE = /dziec|szkoln|kids|junior|przedszkol/i;
const dorosly = nie(naz(DZIECIECE));
const dlaDzieci = nie(tekst(DLA_DZIECI_ZAKAZ));

const PULE = {
  torba: i(dorosly, kat(/Torby na zakupy|Worki ze sznurkiem|Torby na laptopa i dokumenty|^Plecaki$|Torby i kosze termiczne/), nie(naz(/papier/i))),
  notes: i(dorosly, kat(/Notesy i notatniki/), nie(naz(/zdrapyw|długopis/i))),
  pisanie: i(dorosly, kat(/^Długopisy|Pióra i zestawy piśmiennicze/), nie(naz(/notes|notatnik/i))),
  napoj: i(dorosly, kat(/Butelki i bidony|Butelki termiczne i termosy|Kubki termiczne|Kubki ceramiczne|Kubki stalowe/)),
  tech: i(dorosly, kat(/Powerbanki|Ładowarki|Głośniki|Słuchawki|Lampki i oświetlenie/), nie(naz(/solar/i))),
  smycz: kat(/^Smycze$/),
  odblask: i(kat(/Odblaski/), nie(tekst(/światł|LED|bateri/i))),
  parasol: kat(/Parasole/),
  dom: i(dorosly, kat(/Koce i termofory|Ręczniki|Deski, podkładki/)),
  premium: i(dorosly, kat(/Zestawy upominkowe|Pióra i zestawy piśmiennicze|Głośniki|Ładowarki|Teczki i organizery|Torby na laptopa|Koce i termofory|Zegary|Deski, podkładki|Butelki termiczne i termosy|Słuchawki|^Plecaki$|Torby sportowe i podróżne|Piknik i grill/)),
  dodatek: i(dorosly, kat(/Długopisy metalowe|Pióra i zestawy|Notesy i notatniki|Kubki termiczne|Butelki termiczne/), nie(naz(/zdrapyw/i))),
  // KAJERO ma piankę wyciętą pod notes A5 i długopis, więc do dowolnego zestawu się nie nadaje
  opakowanie: i(kat(/Opakowania i torby prezentowe/), naz(/pudełko/i), nie(naz(/wino|długopis|kubki|karty|KAJERO/i))),
  jeden: i(dorosly, kat(/^Długopisy|Torby na zakupy|Worki ze sznurkiem|^Smycze$|Odblaski|Notesy|Butelki i bidony|Kubki|Breloki|Parasole|Powerbanki|Ładowarki|Głośniki|Akcesoria do telefonu|Karteczki i bloczki|Miarki|Latarki|Okulary przeciwsłoneczne/), nie(naz(/zdrapyw/i))),
  nagroda: i(dorosly, nie(kat(/Opakowania|Kolorowanki|Pluszaki|Gry, łamigłówki|Karteczki|Smycze|Identyfikatory|Statuetki|Odblaski|Worki|Długopisy (plastikowe|ekologiczne)|Breloki|Etui i wkłady|Pielęgnacja|Świece|Herbata/))),
  // dzieci
  dz_worek: i(kat(/Worki ze sznurkiem/), dlaDzieci),
  dz_rysowanie: i(kat(/Kolorowanki, zabawki i szkoła|Ołówki, kredki/), naz(/kred|kolorow|rysow|flamast|malow/i), dlaDzieci),
  dz_bidon: i(kat(/Butelki i bidony/), dlaDzieci),
  dz_odblask: i(kat(/Odblaski/), dlaDzieci),
  dz_sniadaniowka: i(kat(/Lunchboxy/), naz(/lunch|śniadan/i), nie(tekst(/sztućc|łyżk|widel|podgrzew/i)), dlaDzieci),
  dz_pisanie: i(kat(/Długopisy plastikowe|Długopisy ekologiczne|Ołówki, kredki/), dlaDzieci),
  dz_notes: i(kat(/Notesy i notatniki|Karteczki i bloczki/), nie(naz(/zdrapyw|długopis/i)), dlaDzieci),
  // jeden gadżet albo nagroda dla dzieci: tylko kategorie z pul dziecięcych, po tym samym filtrze
  dz_jeden: i(kat(/Worki ze sznurkiem|Kolorowanki, zabawki i szkoła|Ołówki, kredki|Odblaski|Butelki i bidony|Lunchboxy|Notesy i notatniki|Długopisy plastikowe|Długopisy ekologiczne|Gry, łamigłówki|Pluszaki/), nie(naz(/zdrapyw/i)), dlaDzieci),
  // zestawy nagród, gdy jednej rzeczy o wartości progu katalog nie ma
  z_walizka: i(kat(/Torby sportowe i podróżne/), naz(/walizk/i)),
  z_plecak: i(dorosly, kat(/^Plecaki$/)),
  z_kosmetyczka: kat(/Kosmetyczki|Akcesoria podróżne/),
  z_powerbank: kat(/Powerbanki/),
  z_termos: kat(/Butelki termiczne i termosy/),
  z_piknik: i(kat(/Piknik i grill/), naz(/kosz|plecak/i)),
  z_koc: kat(/Koce i termofory/),
  z_torba_term: kat(/Torby i kosze termiczne/),
  z_glosnik: kat(/Głośniki/),
  z_grill: i(kat(/Piknik i grill/), naz(/grill/i)),
  z_laptop: i(kat(/Plecaki|Torby na laptopa/), naz(/laptop/i)),
  z_ladowarka: kat(/Ładowarki/),
  z_pismo: kat(/Pióra i zestawy piśmiennicze/),
  z_lampka: i(kat(/Lampki i oświetlenie/), naz(/biurk|lamp/i)),
};
// Ile kandydatów zostawić w puli: rozrzut po cenach (każdy próg cenowy reprezentowany), w każdym przedziale najpierw
// bestsellery i produkty z dużym stanem. Szerokie pule (jeden gadżet, nagrody) dostają więcej miejsc.
const ROZMIAR = { jeden: 120, dz_jeden: 120, nagroda: 150, premium: 72, napoj: 72, tech: 72, torba: 72, pisanie: 72, notes: 48, dz_pisanie: 36, dz_notes: 36 };
const ocena = (p) => (p.bestseller ? 3 : 0) + Math.log10(1 + p.pop) + Math.log10(1 + p.stanKolor) / 2;
function pula(id) {
  const lista = [...PRODUKTY.values()].filter((p) => PULE[id](p) && cena(p, 500));
  const ile = ROZMIAR[id] ?? (id.startsWith('z_') ? 24 : 40);
  if (lista.length <= ile) return lista;
  lista.sort((a, b) => cena(a, 500) - cena(b, 500));
  const przedzialy = 12, wynik = [];
  for (let q = 0; q < przedzialy; q++) {
    const kawalek = lista.slice(Math.floor((q * lista.length) / przedzialy), Math.floor(((q + 1) * lista.length) / przedzialy));
    // w przedziale po kolei z każdego rodzaju (kubek, długopis, torba…), żeby szerokie pule nie były w połowie kubkami
    const wgRodzaju = new Map();
    for (const p of kawalek.sort((a, b) => ocena(b) - ocena(a))) { const r = rodzaj(p); if (!wgRodzaju.has(r)) wgRodzaju.set(r, []); wgRodzaju.get(r).push(p); }
    const kolejka = [...wgRodzaju.values()], ile1 = Math.ceil(ile / przedzialy), wybrane = [];
    while (wybrane.length < ile1 && kolejka.some((l) => l.length)) for (const l of kolejka) if (l.length && wybrane.length < ile1) wybrane.push(l.shift());
    wynik.push(...wybrane);
  }
  return wynik;
}

/* ── Zapis ─────────────────────────────────────────────────────────────────────────────────────────── */
const wynik = { opis: 'Pule produktów asystenta kampanii z eksportu silnika (dane z 17.12.2026). Generuje: narzedzia/pule-asystenta.mjs', techniki: TECHNIKI, pule: {}, produkty: {} };
for (const id of Object.keys(PULE)) wynik.pule[id] = pula(id).map((p) => p.kod);
for (const kod of new Set(Object.values(wynik.pule).flat())) {
  const p = PRODUKTY.get(kod);
  wynik.produkty[kod] = {
    n: p.nazwa, k: p.kategoria, r: rodzaj(p), f: cechy(p), w: wymiary(p, rodzaj(p)), m: p.material, z: p.zdjecie, b: p.barwa,
    s: p.stanKolor, p: Math.round(ocena(p) * 10) / 10, bs: p.bestseller ? 1 : 0,
    nk: p.naklady, c: p.ceny, t: p.techniki.map(nrTechniki), g: p.cenyGrawer,
  };
}
writeFileSync(new URL('dane/asystent-pule.json', KORZEN), JSON.stringify(wynik));

/* Raport w konsoli – do przejrzenia przez człowieka */
console.log('Pule:', Object.entries(wynik.pule).map(([k, v]) => `${k} ${v.length}`).join(', '));
console.log('Produktów:', Object.keys(wynik.produkty).length, '· rozmiar:', Math.round(JSON.stringify(wynik).length / 1024), 'KB');
if (process.argv.includes('--nazwy')) for (const [kod, p] of Object.entries(wynik.produkty)) {
  const kat = PRODUKTY.get(kod).nazwaKatalog;
  if (kat !== p.n) console.log(`${kod} | ${kat}  →  ${p.n}`);
}
if (process.argv.includes('--podejrzane')) for (const [kod, p] of Object.entries(wynik.produkty)) {
  if (p.n.length > 56 || /\s\d+$|\.|\/|''|"/.test(p.n) || /^[a-z]/.test(PRODUKTY.get(kod).nazwaKatalog)) console.log(`${kod} | ${p.n} | ${p.m ?? '–'}`);
}

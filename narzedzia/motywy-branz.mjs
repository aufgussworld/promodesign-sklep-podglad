/* Motywy stron branżowych („Shop in Shop”): przejście między scenami, kroje, kolory według ról
   i nazwy narzędzi z pola „interakcje” scenariusza. Branża bez wpisu dostaje motyw domyślny:
   przenikanie scen, kroje sklepu, kolory z palety dobrane po słowach w polu „rola”.
   Jak dodać motyw nowej branży: docs/marketing/sklepy-branzowe/szablon-raport.md („Jak dodać motyw”).

   przejscie:   'ekg' (linia EKG + maska w kształcie załamka) | 'winda' (sceny jadą w pionie, między nimi pas stropu)
                | 'datownik' (taśmy z datą, datownik przybija, scena wyłania się z odcisku-arkady)
                | 'identyfikator' (karta na smyczy obraca się, jej okienko rośnie do pełnego ekranu)
                | 'przenikanie' (domyślne). Kod przejść: PRZEJSCIA w assets/branza.js.
   punkt:       'puls' | 'geodezja' | 'pieczatka' (czerwony okrąg ze znakiem) | 'oczko' (pierścień z otworem)
                | 'kropka' (domyślne). Wygląd: [data-punkt="…"] w assets/branza.css.
   licznik:     'godzina' („07:00”) | 'kota' („+3,20”) | 'data' („12 stycznia”, krótko „12 STY”) | null.
                Tytuł sceny to „licznik · tytuł” albo „tytuł · licznik” – generator bierze tę stronę, która pasuje do typu.
   dla:         dopełniacz do nagłówka poradnika („Poradnik: gadżety i odzież reklamowa dla …”)
   fonty:       parametry family=… do Google Fonts (sprawdzić, że rodzina istnieje i ma latin-ext – inaczej pada cały arkusz)
   krojNaglowka, krojLicznika, krojAkcentu, krojTekstu: font-family dla nagłówków, licznika, zajawek, opisów scen
   kolory:      role (tlo, karta, linia, akcent, naAkcencie, lista, tekst, deck, deckTekst, licznikTlo, licznikTekst,
                tryb, drugi); czego motyw nie poda, to generator dobiera z palety scenariusza po słowach w „rola”
   akcentSceny: { '<id sceny>': '#hex' } – inny kolor hotspotów jednej sceny (np. złoto VIP na gali)
   kolorySceny: ['#hex', …] po jednym na scenę (przepustki, smycze). Gdy pole „przejscie” scenariusza wymienia
                dokładnie tyle kodów #hex, ile jest scen, generator bierze je stamtąd, a ta lista jest zapasem.
   tryb:        { typ: 'negatyw' | 'skaner', nazwa, opis } – przełącznik podglądu nad sceną
   lista:       nazwy listy produktów; znak może być pusty (wtedy na przycisku stoi sama nazwa) */

export const MOTYWY = {
  medycyna: {
    przejscie: 'ekg',
    punkt: 'puls',
    licznik: 'godzina',
    dla: 'branży medycznej',
    fonty: 'family=Onest:wght@500;700&family=Caveat:wght@600',
    krojNaglowka: '"Onest", "Open Sans", system-ui, sans-serif',
    krojLicznika: '"Onest", "Open Sans", system-ui, sans-serif',
    krojAkcentu: '"Caveat", "Onest", cursive',
    kolory: {
      tlo: '#DCEFFA', karta: '#D6F2E7', linia: '#8FCFD6', akcent: '#0E5A66', naAkcencie: '#FFFFFF',
      lista: '#F7FBFC', tekst: '#1F2D33', deck: '#F7FBFC', deckTekst: '#1F2D33',
      licznikTlo: '#1F2D33', licznikTekst: '#D6F2E7', tryb: '#0E5A66',
    },
    tryb: { nazwa: 'Tryb RTG', opis: 'Scena jak na prześwietleniu, a przy każdym produkcie jego nazwa.' },
    lista: { nazwa: 'Recepta', znak: 'Rp.', dopisz: 'Dopisz do recepty', usun: 'Skreśl z recepty', cta: 'Zrealizuj receptę',
      pusta: 'Plusik przy produkcie dopisuje go do recepty.' },
  },
  budownictwo: {
    przejscie: 'winda',
    punkt: 'geodezja',
    licznik: 'kota',
    dla: 'budownictwa',
    fonty: 'family=Big+Shoulders+Stencil+Display:wght@800',
    krojNaglowka: 'var(--archivo)',
    krojLicznika: '"Big Shoulders Stencil Display", "Archivo", system-ui, sans-serif',
    krojAkcentu: '"Big Shoulders Stencil Display", "Archivo", system-ui, sans-serif',
    kolory: {
      tlo: '#CBC6BC', karta: '#CBC6BC', linia: '#1C1C1A', akcent: '#FF5A1F', naAkcencie: '#1C1C1A',
      lista: '#F3F0E8', tekst: '#1C1C1A', deck: '#1C1C1A', deckTekst: '#F3F0E8',
      licznikTlo: '#1C1C1A', licznikTekst: '#FF5A1F', tryb: '#2346C8', drugi: '#FFC629',
    },
    tryb: { nazwa: 'Wymiarowanie', opis: 'Scena jak niebieska kalka, a przy każdym produkcie linia wymiarowa z nazwą.' },
    lista: { nazwa: 'Skrzynka', znak: 'Skrzynka', dopisz: 'Wrzuć do skrzynki', usun: 'Wyjmij ze skrzynki', cta: 'Zapytaj o wycenę skrzynki',
      pusta: 'Plusik przy produkcie wrzuca go do skrzynki.' },
  },
  urzedy: {
    przejscie: 'datownik',
    punkt: 'pieczatka',
    licznik: 'data',
    dla: 'urzędów i samorządów',
    fonty: 'family=Atkinson+Hyperlegible+Next:wght@400;700&family=Barlow+Condensed:wght@600',
    krojNaglowka: '"Atkinson Hyperlegible Next", "Open Sans", system-ui, sans-serif',
    krojLicznika: '"Barlow Condensed", "Archivo", system-ui, sans-serif',
    krojAkcentu: '"Atkinson Hyperlegible Next", "Open Sans", system-ui, sans-serif',
    krojTekstu: '"Atkinson Hyperlegible Next", "Open Sans", system-ui, sans-serif',
    kolory: {
      // karta: Róż kamienicy rozbielony Bielą tynku – pod zdjęciami produktów czysty róż byłby za mocny
      tlo: '#F4C6B8', karta: '#F7E5DD', linia: '#E7AE9D', akcent: '#C8102E', naAkcencie: '#FFFFFF',
      lista: '#F8F6F1', tekst: '#1B2A4A', deck: '#F8F6F1', deckTekst: '#1B2A4A',
      licznikTlo: '#1B2A4A', licznikTekst: '#F8F6F1', tryb: '#1B2A4A', drugi: '#1B2A4A',
    },
    tryb: { typ: 'negatyw', nazwa: 'Same produkty', opis: 'Scena przygaszona, a przy każdym produkcie jego nazwa.' },
    lista: { nazwa: 'Paszport', znak: '', dopisz: 'Wpisz do paszportu', usun: 'Wykreśl z paszportu', cta: 'Złóż wniosek o wycenę',
      pusta: 'Plusik przy produkcie wpisuje go do paszportu.' },
  },
  konferencje: {
    przejscie: 'identyfikator',
    punkt: 'oczko',
    licznik: 'godzina',
    dla: 'konferencji i targów',
    fonty: 'family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600..800&family=Instrument+Sans:wght@400;600',
    krojNaglowka: '"Bricolage Grotesque", "Archivo", system-ui, sans-serif',
    krojLicznika: '"Bricolage Grotesque", "Archivo", system-ui, sans-serif',
    krojAkcentu: '"Bricolage Grotesque", "Archivo", system-ui, sans-serif',
    krojTekstu: '"Instrument Sans", "Open Sans", system-ui, sans-serif',
    kolory: {
      // karta: Aluminium rozbielone Bielą lightboxa (pole pod zdjęciami produktów)
      tlo: '#C9CED6', karta: '#E3E5EA', linia: '#C9CED6', akcent: '#D7265E', naAkcencie: '#FFFFFF',
      lista: '#F4F5F7', tekst: '#15172B', deck: '#15172B', deckTekst: '#F4F5F7',
      licznikTlo: '#15172B', licznikTekst: '#F4F5F7', tryb: '#087A5B', drugi: '#087A5B',
    },
    akcentSceny: { gala: '#E3B341' },
    // zapas, gdyby pole „przejscie” przestało wymieniać kolory przepustek po kolei
    kolorySceny: ['#1F1F21', '#3E8A4A', '#D9478B', '#2F6FB5', '#1E2A4A', '#F7F7F5', '#C8262C', '#E3B341'],
    tryb: { typ: 'skaner', nazwa: 'Skaner', opis: 'Linia czytnika przesuwa się po scenie, a przy każdym produkcie stoi jego nazwa.' },
    lista: { nazwa: 'Pakiet powitalny', znak: '', dopisz: 'Wrzuć do pakietu', usun: 'Wyjmij z pakietu', cta: 'Zapytaj o wycenę pakietu',
      pusta: 'Plusik przy produkcie wrzuca go do pakietu powitalnego.' },
  },
};

const DOMYSLNY = {
  przejscie: 'przenikanie',
  punkt: 'kropka',
  licznik: null,
  dla: null,
  fonty: '',
  krojNaglowka: 'var(--archivo)',
  krojLicznika: 'var(--archivo)',
  krojAkcentu: 'var(--archivo)',
  krojTekstu: 'var(--open)',
  tryb: { typ: 'negatyw', nazwa: 'Same produkty', opis: 'Scena przygaszona, a przy każdym produkcie jego nazwa.' },
  lista: { nazwa: 'Lista', znak: 'Lista', dopisz: 'Dodaj do listy', usun: 'Usuń z listy', cta: 'Zapytaj o wycenę listy',
    pusta: 'Plusik przy produkcie dodaje go do listy.' },
};

/* ── Kontrast (WCAG 2.x) ─────────────────────────────────────────────── */
const kanal = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
export function luminancja(hex) {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return 0.2126 * kanal(r) + 0.7152 * kanal(g) + 0.0722 * kanal(b);
}
export function kontrast(a, b) {
  const [x, y] = [luminancja(a), luminancja(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

/** Kolory według ról z palety scenariusza (gdy motyw ich nie podaje): szukamy słów w polu „rola”
    (bez nawiasów z kontrastami i bez zastrzeżeń po średniku, np. „nigdy pod drobnym tekstem”). */
function koloryZPalety(paleta) {
  const rola = (k) => (k.rola ?? '').replace(/\([^)]*\)/g, '').split(';')[0];
  const po = (re) => paleta.find((k) => re.test(rola(k)))?.hex;
  const wgJasnosci = [...paleta].sort((a, b) => luminancja(a.hex) - luminancja(b.hex));
  const tekst = po(/(^|[\s,:])tekst($|[\s,:])/i) ?? wgJasnosci[0].hex;
  const lista = po(/tło listy|tło kart|biel/i) ?? wgJasnosci.at(-1).hex;
  const tlo = po(/tło strony|tło sekcji|tła sekcji/i) ?? wgJasnosci.at(-2)?.hex ?? lista;
  const akcent = po(/hotspot|przycisk/i) ?? po(/akcent/i) ?? wgJasnosci[1]?.hex ?? tekst;
  const naAkcencie = kontrast(akcent, '#FFFFFF') >= kontrast(akcent, tekst) ? '#FFFFFF' : tekst;
  return {
    tlo, karta: po(/kart/i) ?? tlo, linia: po(/ramk|linia|podziałk/i) ?? akcent, akcent, naAkcencie, lista, tekst,
    deck: lista, deckTekst: tekst, licznikTlo: tekst, licznikTekst: lista, tryb: akcent,
  };
}

export function motywDla(id, paleta) {
  const m = { ...DOMYSLNY, ...(MOTYWY[id] ?? {}) };
  m.tryb = { ...DOMYSLNY.tryb, ...m.tryb };
  m.kolory = { ...koloryZPalety(paleta), ...(MOTYWY[id]?.kolory ?? {}) };
  return m;
}

/* Motywy stron branżowych („Shop in Shop”): przejście między scenami, kroje, kolory według ról
   i nazwy narzędzi z pola „interakcje” scenariusza. Branża bez wpisu dostaje motyw domyślny:
   przenikanie scen, kroje sklepu, kolory z palety dobrane po słowach w polu „rola”.

   przejscie: 'ekg' (linia EKG + maska w kształcie załamka) | 'winda' (sceny jadą w pionie, między nimi pas stropu)
              | 'przenikanie' (domyślne)
   punkt:     'puls' (pulsujący pierścień) | 'geodezja' (trójkąt w okręgu) | 'kropka' (domyślne)
   licznik:   'godzina' („07:00 · Tytuł”) | 'kota' („+3,20 · Tytuł”) | null – co stoi przed „ · ” w tytule sceny
   dla:       dopełniacz do nagłówka poradnika („Poradnik: gadżety i odzież reklamowa dla …”) */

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
  tryb: { nazwa: 'Same produkty', opis: 'Scena przygaszona, a przy każdym produkcie jego nazwa.' },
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

/** Kolory według ról z palety scenariusza (gdy motyw ich nie podaje): szukamy słów w polu „rola”. */
function koloryZPalety(paleta) {
  const po = (re) => paleta.find((k) => re.test(k.rola ?? ''))?.hex;
  const wgJasnosci = [...paleta].sort((a, b) => luminancja(a.hex) - luminancja(b.hex));
  const tekst = po(/\btekst/i) ?? wgJasnosci[0].hex;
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
  m.kolory = { ...koloryZPalety(paleta), ...(MOTYWY[id]?.kolory ?? {}) };
  return m;
}

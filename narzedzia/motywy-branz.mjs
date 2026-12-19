/* Motywy stron branżowych („Shop in Shop”): przejście między scenami, kroje, kolory według ról
   i nazwy narzędzi z pola „interakcje” scenariusza. Branża bez wpisu dostaje motyw domyślny:
   przenikanie scen, kroje sklepu, kolory z palety dobrane po słowach w polu „rola”.
   Jak dodać motyw nowej branży: docs/marketing/sklepy-branzowe/szablon-raport.md („Jak dodać motyw”).

   przejscie:   'ekg' (linia EKG + maska w kształcie załamka) | 'winda' (sceny jadą w pionie, między nimi pas stropu)
                | 'datownik' (taśmy z datą, datownik przybija, scena wyłania się z odcisku-arkady)
                | 'identyfikator' (karta na smyczy obraca się, jej okienko rośnie do pełnego ekranu)
                | 'kartka' (scena odrywa się jak kartka z kołonotatnika, pod nią liniatura następnego zeszytu)
                | 'bon' (z drukarki wysuwa się bon jak kurtyna, odrywa się i wpina na stalową szynę = postęp)
                | 'szyfr' (pokrętło sejfu obraca się, scena chowa się do skrytki, następna wychodzi z kolejnej)
                | 'proporczyk' (wstawka realizatora: proporczyk klubu przelatuje i na moment zakrywa kadr; tablica wyników)
                | 'przenikanie' (domyślne). Kod przejść: PRZEJSCIA w assets/branza.js.
   punkt:       'puls' | 'geodezja' | 'pieczatka' (czerwony okrąg ze znakiem) | 'oczko' (pierścień z otworem)
                | 'kolko' (kółko zakreślane długopisem) | 'pierscien' (kropka w pierścieniu) | 'pokretlo' (małe pokrętło)
                | 'proporczyk' (mały proporczyk: odzież w kolorze „drugi”, gadżety w akcencie; data-typ ustawia branza.js)
                | 'kropka' (domyślne). Wygląd: [data-punkt="…"] w assets/branza.css.
   licznik:     'godzina' („07:00”) | 'kota' („+3,20”) | 'data' („12 stycznia”, krótko „12 STY”)
                | 'numer' („Skrytka 7”, krótko „7”) | 'etykieta' (lewa część tytułu to podpis, np. „Kratka”; licznik = numer sceny) | null.
                Tytuł sceny to „licznik · tytuł” albo „tytuł · licznik” – generator bierze tę stronę, która pasuje do typu.
   dla:         dopełniacz do nagłówka poradnika („Poradnik: gadżety i odzież reklamowa dla …”)
   fonty:       parametry family=… do Google Fonts (sprawdzić, że rodzina istnieje i ma latin-ext – inaczej pada cały arkusz)
   archivo:     inny zakres osi Archivo niż sklepowy ('Archivo:wdth,wght@62..125,100..900') – zamiast, nie obok (dwa wpisy tej samej rodziny się gryzą)
   krojNaglowka, krojLicznika, krojAkcentu, krojTekstu: font-family dla nagłówków, licznika, zajawek, opisów scen
   kolory:      role (tlo, karta, linia, akcent, naAkcencie, lista, tekst, deck, deckTekst, licznikTlo, licznikTekst,
                tryb, drugi, zajawka). Wartość: NAZWA z palety scenariusza („Granat wieczoru” – zmiana palety w JSON
                przechodzi sama), mieszanka [nazwa, nazwa, udział pierwszej 0…1] albo '#hex' (tylko kolory spoza palety).
                Nazwy, której nie ma w palecie, generator nie zgaduje: ostrzega i bierze kolor z palety po roli.
                Czego motyw nie poda, to generator dobiera z palety po słowach w „rola”.
   akcentSceny: { '<id sceny>': nazwa | '#hex' } – inny kolor hotspotów jednej sceny (np. Złoto VIP na gali)
   kolorySceny: ['#hex', …] po jednym na scenę (przepustki, smycze). Gdy pole „przejscie” scenariusza wymienia
                dokładnie tyle kodów #hex, ile jest scen, generator bierze je stamtąd, a ta lista jest zapasem.
   tryb:        { typ: 'negatyw' | 'skaner' | 'kalka' | 'analiza', nazwa, opis, skrot?, ikona? } – przełącznik podglądu nad sceną;
                skrot: jedna litera (działa, gdy fokus jest w scenach albo nigdzie), ikona: 'flamaster'
   pasek:       { prefiks, wszystko } – „W tej scenie: ” i „Pokaż wszystko ze sceny” pod sceną po swojemu
   wynik:       true – w opisie sceny „Odzież n : m Gadżety” (galeria bez ruchu; z ruchem pokazuje to tablica przejścia)
   lista:       nazwy listy produktów; znak może być pusty (wtedy na przycisku stoi sama nazwa).
                cta: ze słowem „wycen…”, najwyżej 28 znaków (generator ostrzega); pusta: własne zdanie branży – jak dodać i że na końcu jest wycena z logo
                (bez obietnic, których nie potwierdził Kamil, np. „bezpłatna”); „Zapytaj o wycenę …” najwyżej na jednej stronie */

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
      tlo: 'Błękit poranka', karta: 'Mięta opatrunkowa', linia: 'Turkus pośredni', akcent: 'Głęboki morski', naAkcencie: '#FFFFFF',
      lista: 'Biel fartucha', tekst: 'Grafit', deck: 'Biel fartucha', deckTekst: 'Grafit',
      licznikTlo: 'Grafit', licznikTekst: 'Mięta opatrunkowa', tryb: 'Głęboki morski',
    },
    tryb: { nazwa: 'Tryb RTG', opis: 'Prześwietlamy scenę. Tło znika, produkty świecą z podpisami.' },
    lista: { nazwa: 'Recepta', znak: 'Rp.', dopisz: 'Dopisz do recepty', usun: 'Skreśl z recepty', cta: 'Wyślij receptę do wyceny',
      pusta: 'Dopisz plusikiem produkty pod nadruk logo, a wypiszemy na nie cenę razem ze znakowaniem.' },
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
      tlo: 'Beton', karta: 'Beton', linia: 'Asfalt', akcent: 'Pomarańcz sygnałowy', naAkcencie: 'Asfalt',
      lista: 'Kreda', tekst: 'Asfalt', deck: 'Asfalt', deckTekst: 'Kreda',
      licznikTlo: 'Asfalt', licznikTekst: 'Pomarańcz sygnałowy', tryb: 'Niebieski kalki', drugi: 'Żółć kasku',
    },
    tryb: { nazwa: 'Rysunek techniczny', opis: 'Scena blaknie do niebieskiej kopii planu. Każdy produkt opisuje linia wymiarowa z nazwą.' },
    lista: { nazwa: 'Skrzynka', znak: 'Skrzynka', dopisz: 'Wrzuć do skrzynki', usun: 'Wyjmij ze skrzynki', cta: 'Zapytaj o wycenę skrzynki',
      pusta: 'Pusto jak na budowie w niedzielę. Kosztorys z logo firmy zaczniemy od pierwszej rzeczy w skrzynce.' },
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
      // karta: Róż kamienicy rozbielony Bielą tynku – pod zdjęciami produktów czysty róż byłby za mocny;
      // linia: siatka kadru zastępczego, róż z odrobiną czerwieni; zajawki na Maślanej kamienicy (rola z palety)
      tlo: 'Róż kamienicy', karta: ['Róż kamienicy', 'Biel tynku', 0.4], linia: ['Róż kamienicy', 'Czerwień pieczęci', 0.88],
      akcent: 'Czerwień pieczęci', naAkcencie: '#FFFFFF', lista: 'Biel tynku', tekst: 'Granat wieczoru',
      deck: 'Biel tynku', deckTekst: 'Granat wieczoru', licznikTlo: 'Granat wieczoru', licznikTekst: 'Biel tynku',
      tryb: 'Granat wieczoru', drugi: 'Granat wieczoru', zajawka: 'Maślana kamienica',
    },
    tryb: { typ: 'negatyw', nazwa: 'Kserokopia', opis: 'Scena jak trzecia kserokopia z rzędu. Na wierzchu tylko produkty z nazwami.' },
    // lista to „Wniosek”, bo „paszport gminy” to już postęp scen (odciski datownika)
    lista: { nazwa: 'Wniosek', znak: '', dopisz: 'Dołącz do wniosku', usun: 'Wycofaj z wniosku', cta: 'Złóż wniosek o wycenę',
      pusta: 'Wniosek bez załączników nie przejdzie. Wycenę z herbem lub logo odeślemy, gdy dołączysz produkty plusikiem.' },
  },
  konferencje: {
    przejscie: 'identyfikator',
    punkt: 'oczko',
    licznik: 'godzina',
    dla: 'organizatorów konferencji i targów',
    fonty: 'family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600..800&family=Instrument+Sans:wght@400;600',
    krojNaglowka: '"Bricolage Grotesque", "Archivo", system-ui, sans-serif',
    krojLicznika: '"Bricolage Grotesque", "Archivo", system-ui, sans-serif',
    krojAkcentu: '"Bricolage Grotesque", "Archivo", system-ui, sans-serif',
    krojTekstu: '"Instrument Sans", "Open Sans", system-ui, sans-serif',
    kolory: {
      // karta: Aluminium rozbielone Bielą lightboxa (pole pod zdjęciami produktów);
      // drugi = linia skanera: Aluminium („linie” w palecie) – Malina zostaje dla znaku, hotspotów i przycisków
      tlo: 'Aluminium', karta: ['Aluminium', 'Biel lightboxa', 0.45], linia: 'Aluminium', akcent: 'Malina', naAkcencie: '#FFFFFF',
      lista: 'Biel lightboxa', tekst: 'Czerń sceny', deck: 'Czerń sceny', deckTekst: 'Biel lightboxa',
      licznikTlo: 'Czerń sceny', licznikTekst: 'Biel lightboxa', tryb: 'Czerń sceny', drugi: 'Aluminium',
    },
    akcentSceny: { gala: 'Złoto VIP' },
    // kolory przepustek = barwy smyczy i ubrań z katalogu w danej scenie (nie paleta strony); zapas, gdyby pole
    // „przejscie” przestało je wymieniać po kolei
    kolorySceny: ['#1F1F21', '#3E8A4A', '#D9478B', '#2F6FB5', '#1E2A4A', '#F7F7F5', '#C8262C', '#E3B341'],
    tryb: { typ: 'skaner', nazwa: 'Skaner', opis: 'Czytnik z bramki jedzie po scenie i odczytuje każdy produkt po nazwie.' },
    lista: { nazwa: 'Pakiet powitalny', znak: '', dopisz: 'Dorzuć do pakietu', usun: 'Wyjmij z pakietu', cta: 'Wyceń mi ten pakiet',
      pusta: 'Goście się rejestrują, a w pakiecie nic. Wycenę z logo wydarzenia zrobimy ze wszystkiego, co dorzucisz plusikiem.' },
  },
  'szkoly-uczelnie': {
    przejscie: 'kartka',
    punkt: 'kolko',
    licznik: 'etykieta', // „Kratka · 14 października”: rodzaj kartki to podpis i liniatura, licznik to numer kartki
    dla: 'szkół i uczelni',
    fonty: 'family=Atkinson+Hyperlegible+Next:wght@400;700&family=Playwrite+PL:wght@400',
    krojNaglowka: '"Atkinson Hyperlegible Next", "Open Sans", system-ui, sans-serif',
    krojLicznika: '"Playwrite PL", "Atkinson Hyperlegible Next", cursive', // numery kartek
    krojAkcentu: '"Playwrite PL", "Atkinson Hyperlegible Next", cursive', // zajawki jako uwagi na marginesie
    krojTekstu: '"Atkinson Hyperlegible Next", "Open Sans", system-ui, sans-serif',
    kolory: {
      // pasek pod sceną na Zieleni tablicy z tekstem jak kreda (rola z palety); karta: Kratka rozbielona Papierem
      tlo: 'Papier zeszytu', karta: ['Kratka', 'Papier zeszytu', 0.3], linia: 'Kratka', akcent: 'Zieleń tablicy', naAkcencie: '#FFFFFF',
      lista: 'Papier zeszytu', tekst: 'Grafit ołówka', deck: 'Zieleń tablicy', deckTekst: 'Papier zeszytu',
      licznikTlo: 'Grafit ołówka', licznikTekst: 'Papier zeszytu', tryb: 'Grafit ołówka', drugi: 'Kratka', zajawka: 'Papier zeszytu',
    },
    tryb: { typ: 'kalka', nazwa: 'Kalka', opis: 'Pod kalką widać tylko produkty, każdy podpisany jak w zeszycie.' },
    // „Zeszyt”, nie „Piórnik”: lista musi pomieścić bluzę, a piórniki są w katalogu tej branży
    lista: { nazwa: 'Zeszyt', znak: '', dopisz: 'Zapisz w zeszycie', usun: 'Wykreśl z zeszytu', cta: 'Podnieś rękę po wycenę',
      pusta: 'Czysta kartka. Zapisz w zeszycie, co ma dostać logo szkoły. Wycenę odrobimy my.' },
  },
  gastronomia: {
    przejscie: 'bon',
    punkt: 'pierscien',
    licznik: null, // adres bonu („Stolik 7”) jest tytułem; cyfry tylko w adresach, więc bez godzin
    dla: 'gastronomii i hoteli',
    fonty: 'family=Sofia+Sans+Extra+Condensed:wght@700;800&family=Hanken+Grotesk:wght@400;600',
    krojNaglowka: '"Sofia Sans Extra Condensed", "Archivo", system-ui, sans-serif',
    krojLicznika: '"Sofia Sans Extra Condensed", "Archivo", system-ui, sans-serif',
    krojAkcentu: '"Hanken Grotesk", "Open Sans", system-ui, sans-serif',
    krojTekstu: '"Hanken Grotesk", "Open Sans", system-ui, sans-serif',
    kolory: {
      // kadr zastępczy jak blat ze stali: Nierdzewka rozbielona Papierem bonu; na Szafranie tylko śliwkowy tekst
      tlo: ['Nierdzewka', 'Papier bonu', 0.45], karta: ['Nierdzewka', 'Papier bonu', 0.25], linia: 'Nierdzewka', akcent: 'Szafran', naAkcencie: 'Śliwka',
      lista: 'Papier bonu', tekst: 'Śliwka', deck: 'Śliwka', deckTekst: 'Papier bonu',
      licznikTlo: 'Śliwka', licznikTekst: 'Papier bonu', tryb: 'Śliwka', drugi: 'Oliwka', zajawka: 'Papier bonu',
    },
    tryb: { typ: 'kalka', nazwa: 'Przebitka', opis: 'Scena blednie jak przebitka spod kalki, a produkty wychodzą wyraźne i podpisane.' },
    // „Bon na kuchnię”, nie „Mój bon” (to brzmiało jak bon rabatowy)
    lista: { nazwa: 'Bon na kuchnię', znak: '', dopisz: 'Wpisz na bon', usun: 'Zdejmij z bonu', cta: 'Oddaj bon do wyceny',
      pusta: 'Długopis zawisł nad pustym bonem. Nasza kuchnia wyda wycenę z logo lokalu, gdy wpiszesz pierwszą pozycję.' },
  },
  finanse: {
    przejscie: 'szyfr',
    punkt: 'pokretlo',
    licznik: 'numer', // „Skrytka 7 · Pierwsza skarbonka” → 7 na pokrętle i tabliczce drzwiczek
    dla: 'banków i ubezpieczycieli',
    fonty: 'family=Bodoni+Moda:opsz,wght@6..96,500..700&family=Schibsted+Grotesk:wght@400;600',
    krojNaglowka: '"Bodoni Moda", Georgia, serif',
    krojLicznika: '"Bodoni Moda", Georgia, serif',
    krojAkcentu: '"Bodoni Moda", Georgia, serif',
    krojTekstu: '"Schibsted Grotesk", "Open Sans", system-ui, sans-serif',
    kolory: {
      // kadr zastępczy jasny (Stal rozbielona Papierem); ściana skrytek między scenami w Graficie (CSS przejścia)
      tlo: ['Stal sejfu', 'Papier banknotowy', 0.5], karta: ['Stal sejfu', 'Papier banknotowy', 0.3], linia: 'Stal sejfu', akcent: 'Miedź grosza', naAkcencie: '#FFFFFF',
      lista: 'Papier banknotowy', tekst: 'Grafit skarbca', deck: 'Grafit skarbca', deckTekst: 'Papier banknotowy',
      licznikTlo: 'Grafit skarbca', licznikTekst: 'Mosiądz tarczy', tryb: 'Mosiądz tarczy', drugi: 'Mosiądz tarczy', zajawka: 'Papier banknotowy',
    },
    tryb: { typ: 'negatyw', nazwa: 'Znak wodny', opis: 'Podnieś scenę pod światło jak banknot. W miejscu znaku wodnego pojawią się produkty i ich nazwy.' },
    // CTA bez „Złóż depozyt” – to brzmiało jak wpłata pieniędzy
    lista: { nazwa: 'Depozyt', znak: '', dopisz: 'Odłóż do depozytu', usun: 'Wyjmij z depozytu', cta: 'Poproś o wycenę depozytu',
      pusta: 'Saldo: zero produktów. Odkładaj plusikiem, co ma nosić Twoje logo, a depozyt wycenimy na koniec.' },
  },
  transport: {
    // Bez własnego przejścia (przenikanie z domyślnego). Kolory według ról palety: „Karton” to tło,
    // tekst i przyciski w Czerni opony, pola etykiet w Bieli; Turkus taśmy tylko na punktach (akcentSceny),
    // bo paleta zabrania go na przyciskach i tekście.
    dla: 'transportu i logistyki',
    kolory: {
      tlo: 'Karton', karta: ['Karton', 'Biel etykiety', 0.35], linia: ['Karton', 'Czerń opony', 0.6],
      akcent: 'Czerń opony', naAkcencie: 'Biel etykiety', lista: 'Biel etykiety', tekst: 'Czerń opony',
      deck: 'Czerń opony', deckTekst: 'Biel etykiety', licznikTlo: 'Czerń opony', licznikTekst: 'Biel etykiety',
      tryb: 'Czerń opony', drugi: 'Czerń opony', zajawka: 'Biel etykiety',
    },
    akcentSceny: Object.fromEntries(['nabrzeze', 'bocznica', 'rampa', 'mop', 'dyspozytornia', 'sortownia', 'ostatnia-mila', 'baza']
      .map((s) => [s, 'Turkus taśmy'])),
    tryb: { typ: 'negatyw', nazwa: 'Spis ładunku', opis: 'Na produktach lądują etykiety z nazwami, reszta sceny przygasa.' },
    // dla firmy TSL „wycena paczki” to wycena przewozu – CTA mówi o zawartości
    lista: { nazwa: 'Paczka', znak: '', dopisz: 'Dopakuj do paczki', usun: 'Wypakuj z paczki', cta: 'Wyceń zawartość paczki',
      pusta: 'Zawartość z Twoim logo wycenimy, gdy coś dopakujesz plusikiem. Na razie kurier wiózłby sam wypełniacz.' },
  },
  it: {
    dla: 'firm IT', // bez tego generator pisał „dla branży „IT i nowe technologie””
    lista: { nazwa: 'Lista do wyceny', znak: '', dopisz: 'Dodaj do listy', usun: 'Usuń z listy', cta: 'Poproś o wycenę z logo',
      pusta: 'Dodaj produkty plusikiem i poproś o wycenę z logo. Ticketu zakładać nie trzeba.' },
  },
  sport: {
    przejscie: 'proporczyk',
    punkt: 'proporczyk',
    licznik: 'etykieta', // „Żaki · Rozgrzewka”: sekcja klubu to podpis (pasek tablicy wyników), licznik to numer akcji
    dla: 'klubów sportowych',
    // jedna rodzina z osią szerokości: nagłówki wąsko (wdth 62–75), tekst w normalnej szerokości
    archivo: 'Archivo:wdth,wght@62..125,100..900',
    krojNaglowka: 'var(--archivo)',
    krojLicznika: 'var(--archivo)',
    krojAkcentu: 'var(--archivo)',
    krojTekstu: 'var(--archivo)',
    kolory: {
      // pas pod sceną (karty „Skład”) i kadr zastępczy na Parkiecie hali; tablica wyników i tryb Analiza na Nocy
      tlo: 'Parkiet hali', karta: 'Kreda linii', linia: 'Kreda linii', akcent: 'Bordo klubowe', naAkcencie: '#FFFFFF',
      lista: 'Kreda linii', tekst: 'Noc pod jupiterami', deck: 'Parkiet hali', deckTekst: 'Noc pod jupiterami',
      licznikTlo: 'Noc pod jupiterami', licznikTekst: 'Kreda linii', tryb: 'Noc pod jupiterami', drugi: 'Błękit klubowy', zajawka: 'Kreda linii',
    },
    tryb: { typ: 'analiza', nazwa: 'Analiza', skrot: 'a', ikona: 'flamaster',
      opis: 'Jak w studiu po meczu: elipsy pod produktami. Odzież w błękicie, gadżety w bordo.' },
    pasek: { prefiks: 'W składzie: ', wszystko: 'Pokaż cały skład' },
    wynik: true, // tablica „Odzież n : m Gadżety” (liczona ze scenariusza) także w galerii bez ruchu
    lista: { nazwa: 'Kadra', znak: '', dopisz: 'Powołaj do kadry', usun: 'Skreśl z kadry', cta: 'Zgłoś kadrę do wyceny',
      pusta: 'Ławka pusta. Powołania rozdaje plusik, a wycenę z logo klubu dostaje cała kadra naraz.' },
  },
  /* Pięć branż poniżej ma na razie tylko kolory i „dla”: przenikanie, kropki i teksty listy oraz trybu z motywu domyślnego
     (nowe mikroteksty pisze copywriter z recenzją). Kolory ściśle według pól „rola” palet; uzasadnienia i kontrasty:
     docs/marketing/sklepy-branzowe/raport-motywy-5-branz.md. */
  ngo: {
    // Strona w Bieli, kadr i pas kart pod sceną w Surowym płótnie, przyciski i hotspoty w Zieleni liścia z białym napisem.
    // Mech nocą tylko jako tekst i cienkie linie (nie wypełnia płaszczyzn), więc podpisy hotspotów w trybie stoją na zieleni.
    // Róż waty cukrowej (przypinki, licznik torby, stan „dorzucone”) czeka na własne przejście i style.
    dla: 'fundacji i organizacji pozarządowych',
    kolory: {
      tlo: 'Surowe płótno', karta: ['Surowe płótno', 'Biel', 0.6], linia: ['Surowe płótno', 'Mech nocą', 0.6],
      akcent: 'Zieleń liścia', naAkcencie: 'Biel', lista: 'Biel', tekst: 'Mech nocą',
      deck: 'Surowe płótno', deckTekst: 'Mech nocą', licznikTlo: 'Zieleń liścia', licznikTekst: 'Biel',
      tryb: 'Zieleń liścia', zajawka: 'Surowe płótno',
    },
  },
  biuro: {
    // Fuksja zakreślacza nigdy nie jest tekstem ani tłem przycisku z białym napisem, więc stoi tylko na hotspotach
    // (akcentSceny, jak Turkus w transporcie). Przyciski grafitowe z białym napisem, kadr i pola zdjęć na Przekładce,
    // linie w Szarym filcu, tryb w Grafit tonera (szara odbitka).
    dla: 'biur i firm usługowych',
    kolory: {
      tlo: 'Przekładka', karta: 'Przekładka', linia: 'Szary filc',
      akcent: 'Grafit tonera', naAkcencie: '#FFFFFF', lista: 'Biel ksero', tekst: 'Grafit tonera',
      deck: 'Biel ksero', deckTekst: 'Grafit tonera', licznikTlo: 'Grafit tonera', licznikTekst: 'Biel ksero',
      tryb: 'Grafit tonera', zajawka: 'Biel ksero',
    },
    akcentSceny: Object.fromEntries(['recepcja', 'kadry', 'kancelaria', 'magazynek', 'serwis-roslin', 'kuchnia', 'coworking', 'po-godzinach']
      .map((s) => [s, 'Fuksja zakreślacza'])),
  },
  rolnictwo: {
    // Ozimina nigdy nie jest tekstem (2,5:1 na Mleku), więc zostaje na hotspotach (akcentSceny; kropka ma białą obwódkę
    // i cień, jak chce paleta). Przyciski w Chmurze burzowej z napisem w Mleku. Kadr na Mleku, bo figury hotspotów nie stoją
    // na Mgle; Mgła to pola zdjęć produktów i pas kart pod sceną. Chaber (trójkąty gadżetów) wymaga własnego kształtu punktu.
    dla: 'rolnictwa',
    kolory: {
      tlo: 'Mleko', karta: 'Mgła', linia: ['Mgła', 'Chmura burzowa', 0.5],
      akcent: 'Chmura burzowa', naAkcencie: 'Mleko', lista: 'Mleko', tekst: 'Chmura burzowa',
      deck: 'Mgła', deckTekst: 'Chmura burzowa', licznikTlo: 'Chmura burzowa', licznikTekst: 'Mleko',
      tryb: 'Chmura burzowa', zajawka: 'Mleko',
    },
    akcentSceny: Object.fromEntries(['rosa', 'spiekota', 'burza-idzie', 'ulewa', 'babie-lato', 'tecza', 'mroz', 'sypie']
      .map((s) => [s, 'Ozimina'])),
  },
  przemysl: {
    // Niebieski drelichowy: przyciski z białym napisem i hotspoty. Seledyn obrabiarki tylko jako płaszczyzny: kadr i pas kart
    // pod sceną („Tablica cieni”), na nim karty w Bieli hali z nutą Seledynu (pole zdjęcia w kolorze strony gubiło białe produkty).
    // Linie rysunkowe i tryb w Granacie kombinezonu. Lazur lasera
    // (głowica, kropki odbioru, fokus) nie bywa białym napisem ani drobnym tekstem; czeka na własne przejście.
    dla: 'zakładów przemysłowych',
    kolory: {
      tlo: 'Seledyn obrabiarki', karta: ['Biel hali', 'Seledyn obrabiarki', 0.8], linia: 'Granat kombinezonu',
      akcent: 'Niebieski drelichowy', naAkcencie: '#FFFFFF', lista: 'Biel hali', tekst: 'Granat kombinezonu',
      deck: 'Seledyn obrabiarki', deckTekst: 'Granat kombinezonu', licznikTlo: 'Granat kombinezonu', licznikTekst: 'Biel hali',
      tryb: 'Granat kombinezonu', zajawka: 'Biel hali',
    },
  },
  motoryzacja: {
    // Purpura lakieru: przyciski z białym napisem i hotspoty. Skóra fotela to tekst i ciemne tła, więc pas pod sceną jest ciemny
    // jak deska rozdzielcza, a tryb ma jej odcień (karta w trybie „Sprzęgło”); purpurowy tryb zlewałby się z hotspotami.
    // Pole zdjęć produktów: Szyba przyciemniona Skórą (sama Szyba = tło strony, białe produkty znikały).
    // Zieleń, Bursztyn i Czerwień kontrolki występują wyłącznie na pasku kontrolek, którego bez własnego przejścia nie ma.
    dla: 'branży motoryzacyjnej',
    kolory: {
      tlo: 'Szyba przednia', karta: ['Szyba przednia', 'Skóra fotela', 0.92], linia: ['Szyba przednia', 'Skóra fotela', 0.6],
      akcent: 'Purpura lakieru', naAkcencie: '#FFFFFF', lista: 'Szyba przednia', tekst: 'Skóra fotela',
      deck: 'Skóra fotela', deckTekst: 'Szyba przednia', licznikTlo: 'Skóra fotela', licznikTekst: 'Szyba przednia',
      tryb: 'Skóra fotela', zajawka: 'Szyba przednia',
    },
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
  pasek: { prefiks: 'W tej scenie: ', wszystko: 'Pokaż wszystko ze sceny' },
  lista: { nazwa: 'Lista do wyceny', znak: '', dopisz: 'Dodaj do listy', usun: 'Usuń z listy', cta: 'Poproś o wycenę z logo',
    pusta: 'Dodaj produkty plusikiem, a przycisk niżej poprosi o wycenę z logo.' },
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

const HEX = /^#[0-9a-f]{6}$/i;
const szesnastkowo = (n) => Math.round(n).toString(16).padStart(2, '0').toUpperCase();
/** Kolor motywu → #hex: nazwa z palety, '#hex' albo [a, b, udział a] (mieszanka w sRGB). null, gdy nazwy nie ma w palecie. */
function kolorZ(v, paleta) {
  const jeden = (n) => (HEX.test(n) ? n.toUpperCase() : paleta.find((k) => k.nazwa?.trim().toLowerCase() === String(n).trim().toLowerCase())?.hex ?? null);
  if (!Array.isArray(v)) return jeden(v);
  const [a, b, t = 0.5] = v, A = jeden(a), B = jeden(b);
  if (!A || !B) return null;
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [rgb(A), rgb(B)];
  return '#' + x.map((c, i) => szesnastkowo(c * t + y[i] * (1 - t))).join('');
}

/** Motyw branży z kolorami rozwiązanymi względem palety scenariusza. `braki` – wartości, których nie było w palecie
    (generator je wypisuje; rola dostaje wtedy kolor dobrany z palety po słowach w „rola”). */
const MAKS_CTA = 28;
export function motywDla(id, paleta) {
  const m = { ...DOMYSLNY, ...(MOTYWY[id] ?? {}) }, zPalety = koloryZPalety(paleta), braki = [];
  m.tryb = { ...DOMYSLNY.tryb, ...m.tryb };
  m.pasek = { ...DOMYSLNY.pasek, ...m.pasek };
  const rozwiaz = (rola, v, zapas) => { const h = kolorZ(v, paleta); if (!h) braki.push(`${rola}: ${JSON.stringify(v)}`); return h ?? zapas; };
  m.kolory = { ...zPalety };
  for (const [rola, v] of Object.entries(MOTYWY[id]?.kolory ?? {})) m.kolory[rola] = rozwiaz(rola, v, zPalety[rola] ?? zPalety.lista);
  if (m.akcentSceny) m.akcentSceny = Object.fromEntries(Object.entries(m.akcentSceny).map(([sc, v]) => [sc, rozwiaz(`akcentSceny.${sc}`, v, m.kolory.akcent)]));
  m.braki = braki;
  // CTA listy: słowo „wycen…” (klient B2B ma wiedzieć, że to nie zakup) i najwyżej 28 znaków (jedna linia przycisku przy 320 px)
  if (!/wyce[nń]/i.test(m.lista.cta) || m.lista.cta.length > MAKS_CTA) console.warn(`  ! ${id}: CTA listy „${m.lista.cta}” – musi mieć „wycen…” i najwyżej ${MAKS_CTA} znaków`);
  return m;
}

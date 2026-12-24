/* Krótkie teksty kreatora: opisy układów, ściągi technik i zdania z ekranów. Czyste dane, bez DOM.
   Fakty o technikach pochodzą z wiedza-techniki.js, teksty na przyciski i komunikaty z projektu (rozdz. 5, 6 i 7.6). */

/** krotko = co to jest; czemu[klasa techniki] = co klient dostanie. null: tego układu przy tej technice nie ma.
    O cenie kolorów mówi tylko ściąga, tu ani słowa.
    Dokładniejsze zdania, gdy pasują: `sublimacja` (druk na kubku dookoła) i `ciemny` (biały druk na ciemnym gadżecie). */
export const UKLADY_OPIS = {
  obok: {
    krotko: 'Logo, cienka kreska i hasło w jednym rzędzie',
    czemu: { pelny: 'Logo w swoich kolorach, hasło tuż obok', farby: 'Hasło obok logo, w jednym z jego kolorów', grawer: 'Logo i hasło w jednym rzędzie, na stałe', ciemny: 'Logo i hasło na biało, w jednym rzędzie' },
  },
  pod: {
    krotko: 'Logo na górze, hasło pod spodem',
    czemu: { pelny: 'Logo w swoich kolorach, pod nim jedno zdanie', farby: 'Logo na górze, pod nim hasło w jednym z jego kolorów', grawer: 'Logo i hasło w jednym odcieniu, jedno pod drugim', ciemny: 'Logo i hasło na biało, jedno pod drugim' },
    bezBarw: 'Logo, a pod nim jedno zdanie',
  },
  haslo: {
    krotko: 'Wielkie hasło, przy nim małe logo',
    czemu: { pelny: 'Wielkie litery w kolorze z logo', farby: 'Wielkie litery w kolorze z logo', grawer: 'Wielkie litery, które przeczyta też sąsiad z biurka obok', ciemny: 'Wielkie białe litery, widać je z drugiego końca biura' },
    bezBarw: 'Wielkie litery, widać je z drugiego końca biura',
  },
  pieczec: {
    krotko: 'Logo w okrągłej ramce, hasło po łuku',
    czemu: { pelny: 'Logo w środku, hasło dookoła', farby: 'Logo w środku, hasło dookoła, jak na pieczątce', grawer: 'Logo w środku, hasło dookoła, jak na pieczątce', ciemny: 'Biała pieczątka: logo w środku, hasło dookoła' },
  },
  komiks: {
    krotko: 'Scenka rysowana kreską',
    czemu: { pelny: 'Rysunek kreską i jeden kolor z Twojego logo', farby: 'Rysunek kreską i jeden kolor z Twojego logo', grawer: 'Sama kreska, jak szkic cienkopisem', ciemny: 'Rysunek białą kreską' },
    bezBarw: 'Rysunek kreską i jeden kolor dobrany do branży',
  },
  plakat: {
    krotko: 'Sylwetka wycięta w polu koloru i hasło',
    czemu: { pelny: 'Ostra sylwetka na tle w kolorze z logo', farby: 'Ostra sylwetka na tle w kolorze z logo', grawer: null, ciemny: 'Białe tło, a w nim sylwetka z gołego kubka', ciemnaTorba: 'Białe tło, a w nim sylwetka z czarnej bawełny' },
    bezBarw: 'Ostra sylwetka na tle w kolorze dobranym do branży',
  },
  zdjecie: {
    krotko: 'Zdjęcie na całym polu, na nim hasło i logo',
    czemu: { pelny: 'Jedno zdjęcie od brzegu do brzegu, na nim hasło i logo', farby: null, grawer: null, sublimacja: 'Zdjęcie od ucha do ucha, na nim hasło i logo' },
  },
  ramka: {
    krotko: 'Twoje zdjęcie w ramce, obok hasło i logo',
    czemu: { pelny: 'Miejsce na ekipę, budynek albo psa szefa', farby: null, grawer: null },
  },
  przejscie: {
    krotko: 'Jeden kolor płynnie przechodzi w drugi',
    czemu: { pelny: 'Kolor z logo płynnie przechodzi w następny', farby: null, grawer: null },
    bezBarw: 'Kolor dobrany do branży płynnie przechodzi w następny',
  },
  wzor: {
    krotko: 'Tło z powtórzonego logo, na środku tabliczka ze znakiem',
    czemu: { pelny: 'Logo powtórzone jak na tapecie, pośrodku tabliczka ze znakiem', farby: null, grawer: null },
  },
  kolory: {
    krotko: 'Dół w kolorze firmy, góra jasna, między nimi fala',
    czemu: { pelny: 'Kolor firmy od dołu, biel od góry, a między nimi fala', farby: null, grawer: null },
    bezBarw: 'Dwa pola i fala między nimi, kolor dobrany do branży',
  },
  tlo: {
    krotko: 'Całe pole w kolorze firmy, na nim logo',
    czemu: { pelny: 'Jeden kolor firmy, równo po samą krawędź', farby: null, grawer: null, sublimacja: 'Cały kubek w kolorze firmy, wolne zostaje tylko miejsce przy uchu' },
    bezBarw: 'Całe pole w kolorze dobranym do branży',
  },
};

/** Ściąga nad inspiracjami: do 300 znaków i link „Porównaj techniki” do właściwej pary w poradniku.
    tekstBiel = dopóki nie ma wzornika farb, projekty w kreatorze są na ciemnym gadżecie białe; tekst = stan z wzornikiem. */
/** Wchodzi w {mycie}, gdy przy gadżecie nie ma zdania od producenta (pole `mycie` w danych gadżetu). */
export const MYCIE = 'Nie wiemy, ile myć w zmywarce wytrzyma ten nadruk, więc myj ręcznie.';
export const SCIAGI = {
  sublimacja: {
    tekst: 'Na tym kubku wydrukujesz zdjęcie, akwarelę i tło, które płynnie zmienia kolor. Dziesięć kolorów kosztuje tyle co jeden. Bieli nie drukujemy, więc białe litery to po prostu kubek. Firmowy kolor wyjdzie podobny, ale nie identyczny. {mycie}',
    link: 'wiedza-znakowanie.html#para-kubek',
  },
  wypal: {
    tekst: 'Farba stapia się w piecu ze szkliwem i zostaje na stałe, więc zmywarka jej nie szkodzi. Tylko błyszczące złoto i srebro myj ręcznie. Drukujemy do czterech jednolitych kolorów, także na czarnym kubku. Zdjęć i cieniowania tak nie robimy. Hasło po drugiej stronie, w tych samych kolorach, jest w cenie.',
    tekstBiel: 'Drukujemy na nim białą farbą, która stapia się w piecu ze szkliwem i zostaje na stałe, więc zmywarka jej nie szkodzi. Zdjęć i cieniowania tak nie drukujemy. Hasło po drugiej stronie kubka jest w cenie.',
    link: 'wiedza-znakowanie.html#para-kubek',
  },
  uv: {
    tekst: 'Butelka obraca się pod głowicą drukarki i obraz obiega ją dookoła. Za zdjęcie płacisz tyle co za logo, bo liczba kolorów nie zmienia ceny. Bardzo jaskrawe barwy wyjdą spokojniej niż na ekranie. {mycie}',
    link: 'wiedza-znakowanie.html#para-termos',
  },
  grawer: {
    tekst: 'Laser zdejmuje wierzchnią warstwę i odsłania materiał pod spodem. Napis się nie zetrze, ale ma jeden kolor, taki jak ten materiał, więc firmowego koloru tu nie zobaczysz. Logo może mieć choćby pięć barw, cena się od tego nie zmieni. Zdjęć w ten sposób nie robimy.',
    link: 'wiedza-znakowanie.html#para-dlugopis',
    linkNaczynie: 'wiedza-znakowanie.html#para-termos', // grawer na butelce albo termosie
    // gdy sklep wie, co laser odsłoni, mówi to wprost; w sklepie to pole przy produkcie
    na: {
      butelka: 'Laser zdejmuje biały lakier i odsłania stal. Logo i hasło wyjdą w jej kolorze, nawet jeśli Twoje logo ma pięć barw. Cena jest ta sama, a napis się nie zetrze. Zdjęć tak nie robimy.',
      dlugopis: 'Laser zdejmuje czarną powłokę i odsłania aluminium. Logo i hasło wyjdą srebrne, nawet jeśli Twoje logo ma pięć barw. Cena jest ta sama, a napis się nie zetrze. Zdjęć tak nie robimy.',
    },
  },
  sitodruk: {
    tekst: 'Farbę przeciskamy przez sito prosto na materiał, więc leży grubo i dobrze kryje. Kolor mieszamy pod numer Pantone. Każda barwa wymaga osobnego sita, dlatego przy małej serii najtaniej wypada jedna. Zdjęć i cieniowania tak nie drukujemy. Złota, srebra i neonów na razie też nie.',
    tekstBiel: 'Farbę przeciskamy przez sito prosto na materiał, więc leży grubo i dobrze kryje. Projekty z kreatora drukujemy na czarnej torbie na biało, jedną farbą. Zdjęć i cieniowania tak nie drukujemy.',
    link: 'wiedza-znakowanie.html#para-torba',
  },
};

export const TEKSTY = {
  wybor: {
    pytanie: 'Jak zdobimy?',
    kafelki: {
      logo: { tytul: 'Samo logo', opis: 'Dodajesz plik, my ustawiamy go na gadżecie.' },
      kreator: { tytul: 'Kreator zdobienia', opis: 'Weź nasz pomysł i przerób go na swój.' },
      projekt: { tytul: 'Mam gotowy projekt', opis: 'Pobierz szablon, wgraj plik od grafika. Sprawdzimy wymiary.' },
    },
    wybrano: { logo: 'Zdobienie: samo logo.', kreator: 'Zdobienie: kreator.', projekt: 'Zdobienie: gotowy projekt.' },
    zmien: 'Zmień', zmienSposob: 'Zmień sposób',
    pasek: 'Można i tak', pokazPomysly: 'Pokaż pomysły',
  },
  kreator: {
    przerob: 'Przerób na swój', wiecej: 'Pokaż więcej', uzyj: 'Użyj tego projektu',
    lista: 'Na gadżecie będzie napisane:',
    naszTekst: 'To nasz tekst. Zostaw albo wpisz swój.',
    naszRysunek: 'To nasz gotowy rysunek. Może trafić też na gadżety innej firmy.',
    zdjecieAi: 'Zdjęcie z AI',
    twojeLogo: 'Twoje logo', tuWejdzie: 'Tu wejdzie Twoje', zostawZdjecie: 'Zostaw to zdjęcie',
    innaTechnika: 'inna technika',
  },
  technika: {
    piec: 'Farby do wypału nie mają numerów Pantone, więc drukarnia dobiera najbliższy odcień. Piec może go jeszcze lekko zmienić.',
    grawer: 'Grawer ma kolor materiału',
    // co odsłania laser, zależy od gadżetu; w sklepie to pole przy produkcie
    grawerNa: { dlugopis: 'Grawer wyjdzie srebrny, bo pod czarną powłoką jest aluminium. Koloru nie wybierasz.', butelka: 'Grawer wyjdzie w kolorze stali, bo to ona kryje się pod białym lakierem. Koloru nie wybierasz.' },
    kubekBezKoloru: 'Kolorowego druku na tym kubku jeszcze nie zamówisz.',
    brak: 'Na tym gadżecie nadruku jeszcze nie zamówisz',
    porownaj: 'Porównaj techniki',
  },
  ai: {
    google: 'Rysuje AI od Google, więc Twój opis tam trafi. Nie wpisuj nazwisk ani danych osobowych.',
    koniecProb: 'Obie darmowe próby za Tobą. Twoje rysunki zostają w koszyku, a nasze gotowe dalej możesz przerabiać.',
    limitKoszyka: 'Próbowaliśmy kilka razy i nie wyszło tak, jak powinno. W tym koszyku nowych rysunków już nie zrobimy, ale gotowe czekają. Wybierz jeden i przerób na swój.',
    limitDnia: 'Na dziś odkładamy ołówki. Wróć jutro, Twoja próba czeka. Gotowy rysunek możesz wziąć od razu.',
  },
  // gotowa wiadomość do osoby, która robiła logo; klient kopiuje ją jednym przyciskiem
  grafik: 'Cześć! Potrzebuję naszego logo do nadruku na gadżetach. Przyślij mi je, proszę, jako plik SVG w płaskich kolorach, bez cieni i przejść, z napisami zamienionymi na krzywe. Dziękuję!',
};

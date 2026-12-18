// Wiedza o technikach znakowania – jedno źródło dla przewodnika (wiedza-znakowanie.html) i modułu „Zanim zamówisz” na kartach.
// Treść pisana od zera na podstawie faktów z docs/research/2026-12-18-techniki-zdobienia-fakty.md (repo silnika).
// Fakty sporne opisane ostrożnie („sprawdzamy dla konkretnego produktu”), bez obietnic.

/** Kolejność = kolejność w przewodniku i w tabeli porównania. */
export const TECHNIKI = [
  {
    id: 'tampodruk', nazwa: 'Tampodruk',
    krotko: 'Silikonowy tampon przenosi farbę z matrycy na przedmiot, więc dobrze radzi sobie z wypukłymi i nierównymi powierzchniami. Najczęstsza technika na długopisach i drobnych gadżetach.',
    naCzym: 'Małe przedmioty z tworzyw, metalu, szkła, gumy', kolory: 'Zwykle 1–4 kolory Pantone', przygotowanie: 'Matryca na każdy kolor', trwalosc: 'Dobra odporność na ścieranie',
    tresc: [
      'Wzór jest wytrawiony w metalowej płytce – matrycy. Miękki tampon zbiera z niej farbę i odbija ją na przedmiocie, dopasowując się do jego kształtu. Dzięki temu można znakować trzon długopisu, brelok czy piłkę.',
      'Każdy kolor logo to osobna matryca i osobne przejście maszyny, dlatego koszt przygotowania rośnie z liczbą kolorów. Kolory miesza się według wzornika Pantone, więc łatwo trafić w kolor firmowy.',
    ],
    uwaga: 'Pole nadruku jest małe i zależy od produktu. Zdjęć i przejść tonalnych tampodruk nie odda – do nich wybierz druk cyfrowy.',
  },
  {
    id: 'sitodruk', nazwa: 'Sitodruk',
    krotko: 'Farba przechodzi przez sito z szablonem logo – jedno sito na każdy kolor. Daje mocny, kryjący kolor i opłaca się przy większych nakładach.',
    naCzym: 'Płaskie i walcowe: torby, parasole, kubki, butelki, długopisy', kolory: 'Kolory Pantone, jedno sito na kolor', przygotowanie: 'Sito na każdy kolor', trwalosc: 'Odporny na ścieranie, wilgoć i słońce',
    tresc: [
      'Na drobnej siatce rozpiętej na ramie powstaje szablon wzoru. Farba przechodzi przez siatkę tylko tam, gdzie jest logo. Na walcach – kubkach, butelkach, długopisach – stosuje się sitodruk na okrągło: przedmiot obraca się pod sitem.',
      'Sitodruk daje grubą, kryjącą warstwę jednolitego koloru i pozwala na efekty specjalne, np. farby fluorescencyjne lub złocenie. Przygotowanie sit kosztuje tyle samo przy 50 i przy 5000 sztuk, więc cena za sztukę wyraźnie spada z nakładem.',
      'Na kubkach ceramicznych trwałość w zmywarce daje dopiero wypalenie nadruku w piecu – przy każdym kubku podajemy, czy nadruk jest wypalany.',
    ],
    uwaga: 'Każdy kolor logo to osobne sito, więc przy wielokolorowym logo i małym nakładzie tańszy bywa druk cyfrowy albo transfer.',
  },
  {
    id: 'cyfrowy', nazwa: 'Druk cyfrowy UV',
    krotko: 'Drukarka nanosi farbę w pełnym kolorze, którą od razu utwardza światło UV. Bez kosztów sit i matryc – zdjęcia i przejścia kolorów w cenie.',
    naCzym: 'Tworzywa, metal lakierowany, drewno, szkło', kolory: 'Pełny kolor (CMYK), także zdjęcia', przygotowanie: 'Brak matryc i sit', trwalosc: 'Odporny na ścieranie i słońce',
    tresc: [
      'Farbę natryskuje się w drobnych kroplach i natychmiast utwardza lampą UV. Kolory powstają z mieszania czterech farb (CMYK), więc liczba kolorów logo nie zmienia ceny. Na ciemnych i przezroczystych powierzchniach drukuje się najpierw biały podkład.',
      'Nie ma kosztów sit i matryc, więc druk cyfrowy dobrze sprawdza się przy małych nakładach i kolorowych projektach.',
    ],
    uwaga: 'Kolory firmowe z wzornika Pantone odda w przybliżeniu – przy bardzo jaskrawych i metalicznych barwach lepszy jest tampodruk albo sitodruk.',
  },
  {
    id: 'dookola', nazwa: 'Nadruk cyfrowy dookoła',
    krotko: 'Druk cyfrowy na obracanym przedmiocie – pełnokolorowy wzór bez łączenia na całym obwodzie butelki albo kubka.',
    naCzym: 'Butelki, kubki termiczne, kubki', kolory: 'Pełny kolor z przejściami', przygotowanie: 'Brak matryc i sit', trwalosc: 'Odporność w zmywarce – sprawdzamy dla produktu',
    tresc: [
      'Przedmiot obraca się pod głowicą drukującą, więc nadruk obiega cały obwód bez szwu. To technika do grafik pełnych koloru, wzorów i zdjęć, które w sitodruku byłyby drogie albo niemożliwe.',
    ],
    uwaga: 'Nie zakładaj, że nadruk dookoła przetrwa zmywarkę. Przy każdym produkcie podajemy, co deklaruje producent.',
  },
  {
    id: 'grawer', nazwa: 'Grawer laserowy',
    krotko: 'Laser odsłania lub przekształca wierzchnią warstwę materiału – bez farby. Najtrwalsze znakowanie, ale w jednym odcieniu, który zależy od materiału.',
    naCzym: 'Metal, stal, drewno, bambus, szkło, ceramika szkliwiona', kolory: 'Jeden odcień zależny od materiału', przygotowanie: 'Brak matryc', trwalosc: 'Najwyższa, także w zmywarce (ceramika, szkło)',
    tresc: [
      'Laser nie nakłada farby, tylko zdejmuje albo przyciemnia wierzchnią warstwę. Na stali logo jest jasne i metaliczne, na szkle matowe jak szron, na kolorowym szkliwie kubka odsłania jasny spód. Na drewnie i bambusie efekt wygląda naturalnie, ale różni się między sztukami – każdy kawałek drewna przyjmuje laser trochę inaczej.',
      'Grawer nie ma kosztu matryc, więc opłaca się już przy małych seriach. Ścieraniem i zmywarką się nie przejmuje.',
    ],
    uwaga: 'Logo nie zachowa kolorów firmowych. Odcień graweru może się lekko różnić między partiami produktu.',
  },
  {
    id: 'kalka', nazwa: 'Kalka wypalana',
    krotko: 'Wzór drukowany farbami ceramicznymi na kalce nakłada się na kubek i wypala w piecu – nadruk staje się częścią szkliwa i znosi zmywarkę.',
    naCzym: 'Ceramika, porcelana, szkło', kolory: 'Pantone albo pełny kolor, imitacja złota i srebra', przygotowanie: 'Druk arkuszy kalek', trwalosc: 'Na ceramice odporna na zmywarkę',
    tresc: [
      'Kalkę z nadrukiem zwilża się i ręcznie nakłada na przedmiot, a potem wypala w piecu. Farba łączy się z powierzchnią na stałe. Tak można zdobić także ucho, rant i wnętrze kubka.',
      'Wypał wydłuża realizację w porównaniu z drukiem cyfrowym, ale na ceramice daje najtrwalszy kolorowy nadruk.',
    ],
    uwaga: 'Odporność w zmywarce dotyczy ceramiki. Szkło z kalką sprawdzamy dla konkretnego produktu.',
  },
  {
    id: 'sublimacja', nazwa: 'Sublimacja',
    krotko: 'Barwnik pod wpływem temperatury wnika w poliester albo w specjalną powłokę – nadruk jest niewyczuwalny i w pełnym kolorze.',
    naCzym: 'Jasny poliester, kubki z powłoką', kolory: 'Pełny kolor, zdjęcia', przygotowanie: 'Brak matryc i sit', trwalosc: 'Bardzo wysoka',
    tresc: [
      'Obraz drukuje się na papierze, a w prasie barwnik przechodzi w tkaninę albo w powłokę kubka i staje się ich częścią. Nie tworzy warstwy na wierzchu, dlatego odzież sportowa z sublimacją dalej oddycha.',
      'Działa tylko na jasnym poliestrze (najlepiej 100%) i na kubkach z fabryczną powłoką do sublimacji. Na bawełnie i ciemnych tkaninach nie zadziała.',
    ],
    uwaga: 'Na czarną bawełnianą koszulkę wybierz sitodruk, transfer DTF albo haft.',
  },
  {
    id: 'tloczenie', nazwa: 'Tłoczenie',
    krotko: 'Rozgrzana matryca wgniata logo w materiał – na ślepo albo z kolorową lub metaliczną folią. Elegancko wygląda na notesach i skórze.',
    naCzym: 'Skóra, ekoskóra, okładki notesów, tektura', kolory: 'Bez koloru albo jeden kolor folii', przygotowanie: 'Matryca na logo', trwalosc: 'Wzór jest częścią materiału',
    tresc: [
      'Tłoczenie na ślepo zostawia bezbarwne wgłębienie. Tłoczenie z folią przenosi na materiał złotą, srebrną albo kolorową folię tylko tam, gdzie dociska matryca. Matrycę robi się raz dla logo.',
    ],
    uwaga: 'Drobne detale i cienkie linie wychodzą słabiej – proste logo daje ostrzejszy efekt. Przy nowym materiale zalecamy próbę.',
  },
  {
    id: 'doming', nazwa: 'Naklejka wypukła (doming)',
    krotko: 'Pełnokolorowa naklejka pokryta przezroczystą żywicą, która tworzy wypukłą soczewkę. Daje efekt 3D i chroni nadruk.',
    naCzym: 'Breloki, parasole, gadżety z płaskim polem', kolory: 'Pełny kolor', przygotowanie: 'Wykrojnik naklejki', trwalosc: 'Odporna na wodę i zarysowania',
    tresc: [
      'Na wyciętą naklejkę wylewa się żywicę, która sama układa się w wypukłą kroplę. Naklejka może mieć dowolny kształt i pełny kolor.',
    ],
    uwaga: 'Odporność na żółknięcie na słońcu zależy od rodzaju żywicy – przy produktach na zewnątrz pytaj o nią w ofercie.',
  },
  {
    id: 'transfer', nazwa: 'Transfer (DTF, sitotransfer, odblaskowy)',
    krotko: 'Wzór drukuje się najpierw na folii, a prasa termiczna przenosi go na wyrób. Pozwala znakować miejsca, do których sito nie dojdzie.',
    naCzym: 'Tkaniny, parasole, torby, czapki', kolory: 'DTF: pełny kolor; sitotransfer: Pantone', przygotowanie: 'DTF bez matryc; sitotransfer: sita', trwalosc: 'Dobra, przy praniu zgodnie z metką',
    tresc: [
      'W transferze cyfrowym (DTF) pełnokolorowy wzór drukuje się na folii, pokrywa klejem i wprasowuje w materiał. Nie ma kosztów sit, więc to dobra droga do kolorowego logo w małej serii. Sitotransfer drukuje się sitodrukiem na nośniku – lepiej oddaje drobne detale niż sitodruk bezpośredni. Transfer odblaskowy odbija światło reflektorów.',
      'Transfer leży na tkaninie jak cienka warstwa, więc pod dużym nadrukiem materiał słabiej oddycha.',
    ],
    uwaga: 'Na ciemnym poliestrze barwnik tkaniny może przebarwić biały podkład – przy takiej odzieży zalecamy próbny nadruk.',
  },
  {
    id: 'haft', nazwa: 'Haft',
    krotko: 'Maszyna wyszywa logo nićmi według programu przygotowanego raz dla wzoru. Najtrwalsze i najbardziej prestiżowe znakowanie odzieży.',
    naCzym: 'Polo, bluzy, polary, kurtki, czapki, torby', kolory: 'Kolory nici najbliższe Pantone', przygotowanie: 'Program haftu (raz dla wzoru)', trwalosc: 'Bardzo wysoka, znosi częste pranie',
    tresc: [
      'Cena haftu zależy głównie od liczby ściegów, czyli od wielkości i gęstości logo, a mniej od liczby kolorów. Program haftu przygotowuje się raz i używa przy kolejnych zamówieniach.',
      'Haft najlepiej wygląda na grubszych tkaninach. Na bardzo cienkiej dzianinie może ściągać materiał.',
    ],
    uwaga: 'Haft nie odda zdjęć, przejść kolorów ani bardzo drobnych detali. Litery powinny mieć co najmniej ok. 6–7 mm wysokości.',
  },
  {
    id: 'flex', nazwa: 'Flex i flock',
    krotko: 'Wzór wycięty z kolorowej folii i wprasowany w tkaninę – gładki (flex) albo aksamitny (flock). Do nazwisk, numerów i prostych napisów.',
    naCzym: 'Koszulki, odzież sportowa i robocza', kolory: 'Zwykle do 3 kolorów folii', przygotowanie: 'Brak matryc, praca ręczna', trwalosc: 'Dobra, po wielu praniach krawędzie mogą odchodzić',
    tresc: [
      'Ploter wycina wzór z jednobarwnej folii, nadmiar usuwa się ręcznie, a wzór wprasowuje w tkaninę. To prosty sposób na personalizację – każda koszulka może mieć inne nazwisko.',
    ],
    uwaga: 'Zdjęć i przejść kolorów nie da się wykonać. Przy wielu drobnych elementach koszt rośnie, bo każdy wymaga pracy ręcznej.',
  },
];

/** Nazwa techniki z karty produktu → id w przewodniku (np. „Sitodruk na okrągło” → sitodruk). */
export function rodzajTechniki(nazwa) {
  const n = nazwa.toLowerCase();
  if (/haft/.test(n)) return 'haft';
  if (/grawer/.test(n)) return 'grawer';
  if (/tampo/.test(n)) return 'tampodruk';
  if (/naklejka|doming/.test(n)) return 'doming';
  if (/transfer|dtf/.test(n)) return 'transfer';
  if (/flex|flock/.test(n)) return 'flex';
  if (/sublim/.test(n)) return 'sublimacja';
  if (/kalk/.test(n)) return 'kalka';
  if (/tłocz/.test(n)) return 'tloczenie';
  if (/cyfrow.*dooko|360/.test(n)) return 'dookola';
  if (/cyfrow|uv/.test(n)) return 'cyfrowy';
  if (/sito/.test(n)) return 'sitodruk';
  return null;
}

/** Moduł „Zanim zamówisz” na karcie produktu: krótko o technikach dostępnych dla tego produktu + linki do przewodnika. */
export function modulWiedzy(nazwyTechnik) {
  const ids = [...new Set(nazwyTechnik.map(rodzajTechniki).filter(Boolean))];
  const t = TECHNIKI.filter((x) => ids.includes(x.id));
  if (!t.length) return '';
  return `<section class="zanim" aria-labelledby="zanim-tytul">
  <h2 class="h2" id="zanim-tytul">Zanim zamówisz: znakowanie tego produktu</h2>
  <div class="zanim-siatka">${t.map((x) => `<div class="zanim-technika"><h3 class="h3">${x.nazwa}</h3><p>${x.krotko}</p><p class="meta">${x.uwaga}</p><a href="wiedza-znakowanie.html#${x.id}">Więcej o tej technice</a></div>`).join('')}</div>
  <p class="zanim-dalej"><a href="wiedza-znakowanie.html">Porównanie wszystkich technik</a><a href="wiedza-ceny.html">Ile kosztują gadżety z logo</a></p>
</section>`;
}

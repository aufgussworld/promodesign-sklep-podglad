// Wiedza o technikach znakowania – jedno źródło dla przewodnika (wiedza-znakowanie.html) i modułu „Zanim zamówisz” na kartach.
// Treść pisana od zera na podstawie faktów z docs/research/2026-12-18-techniki-zdobienia-fakty.md (repo silnika).
// Fakty sporne opisane ostrożnie („sprawdzamy dla konkretnego produktu”), bez obietnic.

/** Kolejność = kolejność w przewodniku i w tabeli porównania. */
export const TECHNIKI = [
  {
    id: "tampodruk",
    nazwa: "Tampodruk",
    krotko: "Długopisy, breloki i pendrive’y znakuje się zwykle tampodrukiem. Silikonowy tampon zbiera farbę z metalowej płytki z logo i odbija ją na przedmiocie, układając się na jego krzywiźnie.",
    naCzym: "Drobne gadżety z tworzyw, metalu, szkła, gumy",
    kolory: "Zwykle 1–4 kolory Pantone",
    przygotowanie: "Płytka na każdy kolor",
    trwalosc: "Dobra odporność na ścieranie",
    tresc: [
      "Tampodruk to pieczątka, tylko z miękkiego silikonu. Dlatego trafia w okrągły trzon długopisu i w piłeczkę antystresową, na których płaskie sito by się nie ułożyło.",
      "Farbę miesza się według numeru Pantone. Każdy kolor logo ma własną płytkę i osobne przejście maszyny, więc logo czterokolorowe kosztuje wyraźnie więcej niż jednokolorowe."
    ],
    uwaga: "Pole nadruku na długopisie jest wąskie. Logo i adres strony się zmieszczą, hasło w trzech linijkach już nie."
  },
  {
    id: "sitodruk",
    nazwa: "Sitodruk",
    krotko: "Sito to drobna siatka z szablonem logo. Farba przechodzi tylko przez otwarte oczka, więc kolor wychodzi gruby, równy i mocno kryjący. Tak znakuje się koszulki, bluzy, torby bawełniane i parasole.",
    naCzym: "Koszulki, bluzy, torby bawełniane, parasole; na okrągło także butelki",
    kolory: "Kolory Pantone, także fluo, złoto i srebro",
    przygotowanie: "Sito na każdy kolor",
    trwalosc: "Znosi pranie zgodne z metką, wilgoć i słońce",
    tresc: [
      "Sitodruk to farba przeciśnięta przez siatkę prosto w materiał. Bawełniana torba, koszulka, bluza i czasza parasola przyjmują ją najlepiej, dlatego do tekstyliów sięgamy po niego najczęściej.",
      "Na ciemnej tkaninie kolory kładzie się na białym podkładzie. Bez niego firmowa czerwień na granatowej koszulce wyjdzie jak wiśnia w kompocie.",
      "Przy 5000 torbach koszt sita prawie znika, a przy 50 każda torba płaci za nie solidny kawałek. W zamian sitodruk daje farby, których drukarka nie zrobi: fluo, złoto i srebro.",
      "Parasol drukuje się klin po klinie. Logo na dwóch klinach to dwa osobne nadruki.",
      "Butelkę albo kubek termiczny sito też obejmie, bo przedmiot obraca się pod nim. Ta odmiana to sitodruk na okrągło. Czy jest dostępna, zobaczysz na karcie produktu."
    ],
    uwaga: "Logo w pięciu kolorach to pięć sit. Przy małej serii policz też wariant z drukiem cyfrowym albo transferem, bo często wychodzi taniej."
  },
  {
    id: "cyfrowy",
    nazwa: "Druk cyfrowy UV",
    krotko: "Druk UV nie używa sit ani płytek. Drukarka nanosi kolor kropla po kropli, a lampa UV od razu go utwardza, więc logo w siedmiu kolorach kosztuje tyle samo co w jednym.",
    naCzym: "Tworzywa, metal lakierowany, drewno, szkło",
    kolory: "Pełny kolor (CMYK), także zdjęcia",
    przygotowanie: "Bez płytek i sit",
    trwalosc: "Dobra na sztywnych gadżetach. Na szkle i gładkim metalu sprawdzamy przyczepność",
    tresc: [
      "W środku to zwykła drukarka atramentowa, tylko zamiast kartki ma pod głowicą długopis, brelok albo pendrive’a. Wszystkie kolory składa z czterech farb, więc gradient i zdjęcie drukuje tak samo jak napis.",
      "Na ciemnych i przezroczystych przedmiotach najpierw kładzie biały podkład. Bez niego kolory zlałyby się z tłem."
    ],
    uwaga: "Cztery farby nie odtworzą każdego odcienia. Bardzo jaskrawe i metaliczne kolory wychodzą w przybliżeniu, więc gdy numer Pantone jest nienaruszalny, lepszy będzie tampodruk albo sitodruk."
  },
  {
    id: "dookola",
    nazwa: "Nadruk cyfrowy (UV) dookoła",
    krotko: "Butelka albo kubek obraca się pod głowicą, a grafika obiega go w całości, w pełnym kolorze i bez szwu.",
    naCzym: "Butelki, kubki termiczne, kubki",
    kolory: "Pełny kolor z przejściami",
    przygotowanie: "Bez płytek i sit",
    trwalosc: "Zmywarka: sprawdzamy dla produktu",
    tresc: [
      "Mapa miasta na całym obwodzie albo zdjęcie całego zespołu w sitodruku kosztowałyby majątek, o ile w ogóle dałoby się je zrobić. Tą techniką drukuje się je tak samo jak zwykłe logo."
    ],
    uwaga: "Odporność na zmywarkę zależy od modelu butelki i farby. Przy każdym produkcie podajemy to, co deklaruje producent, i nic ponad to."
  },
  {
    id: "grawer",
    nazwa: "Grawer laserowy",
    krotko: "Laser wypala albo zdejmuje wierzchnią warstwę materiału. Farby nie ma, więc nie ma czego zetrzeć, ale logo ma jeden odcień: ten, który da materiał.",
    naCzym: "Stal, metal, drewno, bambus, szkło, szkliwiona ceramika, ekoskóra",
    kolory: "Jeden odcień, zależny od materiału",
    przygotowanie: "Bez płytek",
    trwalosc: "Najwyższa, znak nie schodzi. O zmywarce decyduje produkt",
    tresc: [
      "Z lakierowanego termosu laser zdejmuje farbę i odsłania jasną, błyszczącą stal. Na gołej stali logo wychodzi ciemniejsze, a na szkle matowe jak szron. Z kolorowego kubka laser zdejmuje szkliwo i odsłania biały spód. Sam znak nie boi się ani ścierania, ani zmywarki. Czy zmywarkę zniesie termos, mówi już jego producent.",
      "Na obrotowym uchwycie laser obejdzie termos dookoła, bez szwu i bez farby.",
      "Drewno i bambus to materiał naturalny, więc dwa długopisy z jednej partii mogą mieć logo w odrobinę innym odcieniu brązu.",
      "Płytek ani sit tu nie ma, więc koszt startowy jest niewielki: zostaje ustawienie lasera pod twoje logo."
    ],
    uwaga: "Kolor firmowy? To robota dla nadruku."
  },
  {
    id: "kalka",
    nazwa: "Kalka i nadruk wypalany",
    krotko: "Logo drukuje się na kalce ceramicznej, nakłada na kubek i wypala w piecu. Farba stapia się ze szkliwem i zostaje na nim na stałe. Nadruk wypalany to ta sama farba położona prosto na kubek, bez kalki.",
    naCzym: "Ceramika, porcelana, szkło",
    kolory: "Pantone albo pełny kolor, imitacja złota i srebra",
    przygotowanie: "Druk arkuszy kalek",
    trwalosc: "Na ceramice zmywarka jej nie szkodzi",
    tresc: [
      "Kalkę nakłada się ręcznie, więc da się ozdobić także ucho, rant i wnętrze kubka. Do wyboru są kolory Pantone, pełny kolor i imitacja złota albo srebra.",
      "Nadruk wypalany to farba ceramiczna położona prosto na kubek, bez kalki. Potem też idzie do pieca, więc ze zmywarką radzi sobie tak samo dobrze.",
      "Piec swoje trwa, więc to nie jest technika na „pilne, na wczoraj”. Za to na ceramice daje najtrwalszy kolorowy nadruk, jaki znamy.",
      "Przy każdym kubku w sklepie piszemy, czy jego nadruk jest wypalany. Nadruk bez wypału oznaczamy na karcie jako nie do zmywarki.",
      "Kalka organiczna nie idzie do pieca. Jej odporność na zmywarkę podajemy przy produkcie."
    ],
    uwaga: "Na ceramice zmywarka kalce nie szkodzi. Na szkle sprawdzamy deklarację producenta konkretnego modelu."
  },
  {
    id: "sublimacja",
    nazwa: "Sublimacja",
    krotko: "W gorącej prasie barwnik zamienia się w gaz i wnika w poliester albo w powłokę kubka. Nadruk jest w materiale, a nie na nim, więc nie czuć go pod palcami.",
    naCzym: "Jasny poliester (koszulki, smycze), kubki z powłoką",
    kolory: "Pełny kolor, zdjęcia",
    przygotowanie: "Bez płytek i sit",
    trwalosc: "Bardzo wysoka. Zmywarka: sprawdzamy dla produktu",
    tresc: [
      "Sportowa koszulka z sublimacją dalej oddycha, bo na tkaninie nie ma dodatkowej warstwy. Zdjęcie wychodzi z wszystkimi przejściami tonów.",
      "Działa tylko na jasnym poliestrze, najlepiej stuprocentowym, i na kubkach z fabryczną powłoką do sublimacji."
    ],
    uwaga: "Bawełna i ciemne kolory odpadają. Na czarną bawełnianą koszulkę lepszy będzie sitodruk albo transfer DTF, a na gruby t-shirt także haft."
  },
  {
    id: "tloczenie",
    nazwa: "Tłoczenie",
    krotko: "Rozgrzana płytka z logo wgniata wzór w okładkę notesu albo w skórę. Wzór staje się częścią materiału, więc nie ma czego zetrzeć.",
    naCzym: "Skóra, ekoskóra, okładki notesów, tektura",
    kolory: "Bez koloru albo jeden kolor folii",
    przygotowanie: "Płytka z logo",
    trwalosc: "Wzór jest częścią materiału",
    tresc: [
      "Tłoczenie na ślepo zostawia samo wgłębienie, bez grama farby. Tłoczenie z folią przenosi złoto, srebro albo kolor tylko tam, gdzie docisnęła płytka. Płytkę robi się raz i wytrzymuje tysiące odbić."
    ],
    uwaga: "Włoskowate linie i drobne literki w tłoczeniu się zacierają. Przy nowym materiale zaczynamy od próby."
  },
  {
    id: "doming",
    nazwa: "Naklejka wypukła (doming)",
    krotko: "Kolorowa naklejka zalana przezroczystą żywicą, która zastyga w wypukłą soczewkę. Żywica chroni nadruk przed wodą i zarysowaniami.",
    naCzym: "Breloki, rączki parasoli, gadżety z płaskim polem",
    kolory: "Pełny kolor",
    przygotowanie: "Wykrojnik naklejki",
    trwalosc: "Odporna na wodę i zarysowania",
    tresc: [
      "Żywicę wylewa się na wyciętą naklejkę. Krawędź zatrzymuje kroplę, a ta zastyga gładko i równo. Naklejka może mieć dowolny kształt i wszystkie kolory projektu."
    ],
    uwaga: "Niektóre żywice na słońcu z czasem żółkną. Jeśli brelok ma wisieć przy plecaku przez całe lato, zapytaj o to w ofercie."
  },
  {
    id: "transfer",
    nazwa: "Transfer (DTF, sitotransfer, odblaskowy)",
    krotko: "Wzór drukuje się najpierw na folii, a gorąca prasa przenosi go na materiał. Tak logo trafia na kaptur, kieszeń albo rękaw, gdzie sito się nie ułoży.",
    naCzym: "Tkaniny, parasole, torby, czapki",
    kolory: "DTF: pełny kolor. Sitotransfer: Pantone",
    przygotowanie: "DTF bez sit, sitotransfer z sitami",
    trwalosc: "Dobra, przy praniu zgodnie z metką",
    tresc: [
      "DTF, czyli transfer cyfrowy, drukuje pełnokolorowy wzór na folii, pokrywa go klejem i wprasowuje w tkaninę. Kolorowe logo na 30 koszulek nie zrujnuje budżetu integracji.",
      "Sitotransfer drukuje się sitodrukiem na nośniku i dopiero potem przenosi. Drobne detale trzyma lepiej niż sitodruk prosto na tkaninie. Transfer odblaskowy wieczorem świeci w światłach samochodu.",
      "Mały nadruk transferowy jest prawie niewyczuwalny. Duży na plecach tworzy cienką warstwę, pod którą materiał słabiej oddycha."
    ],
    uwaga: "Na ciemnym poliestrze barwnik tkaniny potrafi przebić przez biały podkład i zabarwić go na różowo. Taką odzież najpierw sprawdzamy na jednej sztuce."
  },
  {
    id: "haft",
    nazwa: "Haft",
    krotko: "Maszyna wyszywa logo nićmi według programu. Haft wygląda porządnie po latach prania, dlatego trafia na polo, bluzy i czapki.",
    naCzym: "Polo, bluzy, polary, kurtki, czapki, torby",
    kolory: "Nici najbliższe kolorom Pantone",
    przygotowanie: "Program haftu, robiony raz",
    trwalosc: "Bardzo wysoka, znosi częste pranie",
    tresc: [
      "Program haftu przygotowuje się raz i trzyma na kolejne zamówienia. Cena zależy głównie od liczby ściegów, czyli od wielkości i gęstości logo, a mniej od liczby kolorów nici.",
      "Haft potrzebuje grubej tkaniny. Na cienkiej koszulce potrafi ściągnąć materiał w harmonijkę."
    ],
    uwaga: "Litery niższe niż 6–7 mm zamieniają się w nieczytelne supełki."
  },
  {
    id: "flex",
    nazwa: "Flex i flock",
    krotko: "Ploter wycina wzór z kolorowej folii, a prasa wtapia go w tkaninę. Folia gładka to flex, aksamitna to flock.",
    naCzym: "Koszulki, odzież sportowa i robocza",
    kolory: "Zwykle do 3 kolorów folii",
    przygotowanie: "Bez płytek, praca ręczna",
    trwalosc: "Dobra, po wielu praniach krawędzie mogą odchodzić",
    tresc: [
      "Ploter wycina wzór z kolorowej folii, a prasa wtapia go w tkaninę. Folia gładka to flex, aksamitna to flock.",
      "Każda koszulka może dostać inne nazwisko i numer, dlatego tak robi się stroje na firmowe turnieje. Nadmiar folii wybiera się ręcznie, litera po literze."
    ],
    uwaga: "Z folii wycina się tylko jednolite kolory. Dużo drobnych elementów to dużo ręcznej pracy i wyższa cena."
  }
];

/** Nazwa techniki z karty produktu → id w przewodniku (np. „Sitodruk na okrągło” → sitodruk). */
export function rodzajTechniki(nazwa) {
  const n = nazwa.toLowerCase();
  if (/haft/.test(n)) return 'haft';
  if (/grawer/.test(n)) return 'grawer';
  if (/tampo/.test(n)) return 'tampodruk';
  if (/naklejka|doming/.test(n)) return 'doming';
  // Etykieta cyfrowa to płaska naklejka: ani druk UV na przedmiocie, ani żywiczny doming – bez sekcji w przewodniku.
  if (/etykiet/.test(n)) return null;
  if (/transfer|dtf/.test(n)) return 'transfer';
  if (/flex|flock/.test(n)) return 'flex';
  if (/sublim/.test(n)) return 'sublimacja';
  // „Kalkomania organiczna” zostaje w kalce (sekcja ma o niej osobne zdanie); „Druk bezpośredni z wypałem” = nadruk wypalany.
  if (/kalk|wypa[łl]/.test(n)) return 'kalka';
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
  // Nazwa w linku bez dopisku w nawiasie na końcu („Transfer (DTF…)” → „transfer”), ale „Nadruk cyfrowy (UV) dookoła” zostaje cała.
  const nazwaLinku = (s) => { const k = s.replace(/ \([^)]*\)$/, ''); return k.charAt(0).toLowerCase() + k.slice(1); };
  return `<section class="zanim" aria-labelledby="zanim-tytul">
  <h2 class="h2" id="zanim-tytul">Jak oznakujemy ten produkt</h2>
  <div class="zanim-siatka">${t.map((x) => `<div class="zanim-technika"><h3 class="h3">${x.nazwa}</h3><p>${x.krotko}</p><p class="meta">${x.uwaga}</p><a href="wiedza-znakowanie.html#${x.id}">Więcej o technice: ${nazwaLinku(x.nazwa)}</a></div>`).join('')}</div>
  <p class="zanim-dalej"><a href="wiedza-znakowanie.html">Wszystkie techniki w jednym miejscu</a><a href="wiedza-ceny.html">Ile kosztują gadżety z logo</a></p>
</section>`;
}

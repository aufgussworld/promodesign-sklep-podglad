// Wiedza o technikach znakowania – jedno źródło dla przewodnika (wiedza-znakowanie.html) i kart produktów.
// W przewodniku z tego pliku powstają: tabela „Wszystkie techniki obok siebie”, sekcje „Każda technika z bliska” i porównania par.
// Treść pisana od zera na podstawie faktów z docs/research/2026-12-18-techniki-zdobienia-fakty.md (repo silnika) i uzupełnień z 23.12.2026.
// Fakty sporne opisane ostrożnie („sprawdzamy dla konkretnego produktu”), bez obietnic.

/**
 * Kolejność = kolejność w przewodniku i w tabeli porównania.
 * Karta produktu pokazuje `krotko` i `uwaga`; gdy zdanie z przewodnika nie pasuje do każdego produktu, używa `krotkoKarta` i `uwagaKarta`
 * (tekst albo funkcja od kontekstu karty: { ma(re), wParze(id), kolorow(re), tekstylia, naczynie, szklo, poliester, kolorowy, uvZaKolor }).
 */
export const TECHNIKI = [
  {
    id: "tampodruk",
    nazwa: "Tampodruk",
    krotko: "Tampodruk działa jak pieczątka z miękkiego silikonu. Tampon zbiera farbę z metalowej płytki z logo i odbija ją na przedmiocie, także na wypukłym.",
    naCzym: "Drobne gadżety z tworzyw, metalu, szkła, gumy",
    kolory: "Zwykle 1–4 kolory Pantone",
    przygotowanie: "Płytka na każdy kolor",
    trwalosc: "Dobra odporność na ścieranie",
    tresc: [
      "Tampodruk to pieczątka, tylko z miękkiego silikonu. Dlatego trafia w okrągły trzon długopisu i w piłeczkę antystresową, na których płaskie sito by się nie ułożyło.",
      "Farbę miesza się według numeru Pantone. Każdy kolor logo ma własną płytkę i osobne przejście maszyny, więc logo czterokolorowe kosztuje wyraźnie więcej niż jednokolorowe."
    ],
    uwaga: "Pole nadruku na długopisie jest wąskie. Logo i adres strony się zmieszczą, hasło w trzech linijkach już nie.",
    uwagaKarta: (k) => `Pole nadruku bywa małe. Logo i adres strony się zmieszczą, długie hasło już nie.${k.naczynie ? ' Naczynie z tym nadrukiem myj ręcznie, chyba że producent podaje inaczej.' : ''}`
  },
  {
    id: "sitodruk",
    nazwa: "Sitodruk",
    krotko: "Sito to drobna siatka z szablonem logo. Farba przechodzi tylko przez otwarte oczka, więc kolor wychodzi gruby, równy i mocno kryjący.",
    naCzym: "Koszulki, bluzy, torby bawełniane, parasole; na okrągło także butelki",
    kolory: "Kolory Pantone",
    przygotowanie: "Sito na każdy kolor",
    trwalosc: "Na bawełnie najwięcej prań spośród nadruków. Na butelce decyduje deklaracja producenta",
    tresc: [
      "Sitodruk to farba przeciśnięta przez siatkę prosto w materiał. Bawełniana torba, koszulka, bluza i czasza parasola przyjmują ją najlepiej.",
      "Na ciemnej tkaninie kolory kładzie się na białym podkładzie. Bez niego firmowa czerwień na granatowej koszulce wyjdzie jak wiśnia w kompocie.",
      "Przy 5000 toreb sito ginie w cenie, przy 50 widać je od razu. W zamian dostajesz farbę zmieszaną pod twój numer Pantone. Złota, srebra i neonów na razie nie drukujemy.",
      "Parasol drukuje się klin po klinie. Logo na dwóch klinach to dwa osobne nadruki.",
      "Butelkę albo kubek termiczny sito też obejmie, bo przedmiot obraca się pod nim. Ta odmiana to sitodruk na okrągło. Czy jest dostępna, zobaczysz na karcie produktu."
    ],
    uwaga: "Przy małej serii i wielu kolorach policz też transfer DTF, bo tam za kolory się nie dopłaca.",
    uwagaKarta: (k) => (k.ma(PELNY_TRANSFER) && k.ma(SITO) ? "Każdy kolor to osobne sito. Przy małej serii i wielu kolorach policz też transfer cyfrowy (DTF), bo tam za kolory się nie dopłaca." : k.ma(/okrągł/i) && !k.ma(SITO) ? `Na okrągło drukujemy tu w jednym kolorze.${k.naczynie ? " Myj ręcznie, chyba że producent podaje inaczej." : ""}` : k.kolorow(SITO) === 1 ? "Na tym produkcie sitodruk przyjmuje jeden kolor." : "Każdy kolor to osobne sito, więc w małej serii najtaniej wychodzi logo w jednym kolorze.")
  },
  {
    id: "dtg",
    nazwa: "Nadruk cyfrowy na odzieży (DTG)",
    krotko: "Drukarka kładzie tusz prosto na bawełnę, bez sit i bez folii. Zdjęcie i dwadzieścia kolorów to dla niej zwykły wtorek, a koszulka zostaje miękka.",
    naCzym: "Odzież z bawełny, także z domieszką do 30%",
    kolory: "Pełny kolor, zdjęcia",
    przygotowanie: "Bez sit",
    trwalosc: "Dobra. Pranie do 40°C, na lewej stronie",
    tresc: [
      "Skrót pochodzi od angielskiego „direct to garment”, czyli prosto na ubranie. Przemysłowa drukarka najpierw zwilża bawełnę specjalnym płynem, na ciemnej koszulce kładzie biały podkład, a dopiero na nim kolory. Oprócz czterech zwykłych farb ma jeszcze czerwoną i zieloną, dzięki czemu miesza szerszą paletę.",
      "Tusz wsiąka we włókna, dlatego nawet ilustracja na pół koszulki nie zamienia się w sztywną blachę. Podkład na czarnej bawełnie trochę tę miękkość psuje.",
      "Praniem zajęli się nawet naukowcy z Uniwersytetu w Zagrzebiu. Po <a href=\"https://hrcak.srce.hr/en/329949\" rel=\"noopener\">pięciu praniach bawełny z niebieskim nadrukiem cyfrowym</a> najgorzej wypadły proszki z rozjaśniaczami optycznymi. Badacze zalecają 40 stopni i środek bez rozjaśniaczy, a my dorzucamy: pierz na lewej stronie.",
      "Tę technikę dopiero wprowadzamy do sklepu, więc na kartach odzieży jeszcze jej nie znajdziesz."
    ],
    uwaga: "Sportowy poliester odpada, bo farby tej drukarki są zrobione pod bawełnę. Nie ma też złota, brokatu ani neonów."
  },
  {
    id: "cyfrowy",
    nazwa: "Druk cyfrowy UV",
    krotko: "Druk UV nie używa sit ani płytek. Drukarka nanosi kolor kropla po kropli, a lampa UV od razu go utwardza, więc logo w siedmiu kolorach kosztuje tyle samo co w jednym.",
    krotkoKarta: (k) => (k.uvZaKolor ? "Druk UV nie używa sit ani płytek. Drukarka nanosi kolor kropla po kropli, a lampa UV od razu go utwardza. Na tym produkcie zmieści do trzech kolorów, a cena zależy od ich liczby." : ""),
    naCzym: "Tworzywa, metal lakierowany, drewno, szkło",
    kolory: "Pełny kolor (CMYK), także zdjęcia",
    przygotowanie: "Bez płytek i sit",
    trwalosc: "Dobra na sztywnych gadżetach. Na szkle i gładkim metalu sprawdzamy przyczepność",
    tresc: [
      "Pod głowicą leży długopis, brelok albo pendrive, a drukarka nanosi kolor prosto na niego. Wszystkie barwy składa z czterech farb, więc gradient i zdjęcie idą jej równie gładko jak napis.",
      "Na ciemnych i przezroczystych przedmiotach najpierw kładzie biały podkład. Bez niego kolory zlałyby się z tłem.",
      "Na kilku naczyniach działa prostsza odmiana: do trzech jednolitych kolorów, a cena zależy od ich liczby. Którą ma twój produkt, przeczytasz na jego karcie."
    ],
    uwaga: "Cztery farby nie odtworzą każdego odcienia. Bardzo jaskrawe kolory wychodzą w przybliżeniu, więc gdy numer Pantone jest nienaruszalny, lepszy będzie tampodruk albo sitodruk.",
    uwagaKarta: (k) => (k.uvZaKolor ? "Ten nadruk nie idzie do pieca, dlatego naczynie z nim myj ręcznie. Zdjęć i przejść ta odmiana nie odda." : k.ma(/bezpo.*wypa/i) ? "Ten nadruk nie idzie do pieca, dlatego naczynie z nim myj ręcznie. Bardzo jaskrawe kolory wychodzą w przybliżeniu." : k.naczynie ? "Naczynie z tym nadrukiem myj ręcznie, chyba że producent podaje inaczej. Bardzo jaskrawe kolory wychodzą w przybliżeniu." : "Cztery farby nie odtworzą każdego odcienia. Bardzo jaskrawe kolory wychodzą w przybliżeniu.")
  },
  {
    id: "dookola",
    nazwa: "Nadruk cyfrowy (UV) dookoła",
    krotko: "Butelka albo kubek obraca się pod głowicą, a grafika obiega go w całości, w pełnym kolorze.",
    krotkoKarta: "Produkt obraca się pod głowicą, a grafika obiega go w całości, w pełnym kolorze.",
    naCzym: "Butelki, kubki termiczne, kubki",
    kolory: "Pełny kolor z przejściami",
    przygotowanie: "Bez płytek i sit",
    trwalosc: "Zmywarka: sprawdzamy dla produktu",
    tresc: [
      "Sitodrukiem mapa miasta na całym obwodzie albo zdjęcie zespołu kosztowałyby majątek, o ile dałoby się je w ogóle zrobić. Tutaj drukuje się je tak samo jak zwykłe logo.",
      "Na stalowym termosie nadruk dookoła dobrze łączy się z grawerem: kolorowy motyw na całym obwodzie, a w nim logo, które laser wypala aż do gołej stali. Zadrukować można też kartonik, z tym samym motywem co termos. Drukujemy go osobno, jak poligrafię, więc dopisz go w zapytaniu."
    ],
    uwaga: "Czy nadruk zniesie zmywarkę, zależy od modelu butelki i farby. Bez wyraźnej deklaracji producenta myj ręcznie.",
    uwagaKarta: "Czy nadruk zniesie zmywarkę, zależy od modelu i farby. Bez wyraźnej deklaracji producenta myj ręcznie."
  },
  {
    id: "grawer",
    nazwa: "Grawer laserowy",
    krotko: "Laser wypala albo zdejmuje wierzchnią warstwę, a logo dostaje odcień tego, co było pod spodem. Farby tu nie ma, więc nie ma też czego zetrzeć.",
    naCzym: "Stal, metal, drewno, bambus, szkło, szkliwiona ceramika, ekoskóra bez PVC",
    kolory: "Jeden odcień, zależny od materiału",
    przygotowanie: "Bez płytek",
    trwalosc: "Najwyższa, znak nie schodzi. O zmywarce decyduje produkt",
    tresc: [
      "Laser wypala albo zdejmuje wierzchnią warstwę, a logo dostaje odcień tego, co było pod spodem. Na lakierowanym termosie jest to jasna, srebrna stal, na kolorowym kubku biały spód. Goła stal ciemnieje, a szkło matowieje jak zaszronione.",
      "Sam znak nie boi się ani ścierania, ani zmywarki. Czy zmywarkę zniesie termos, mówi już jego producent.",
      "Na obrotowym uchwycie laser obejdzie termos dookoła.",
      "Drewno i bambus to materiał naturalny, więc dwa długopisy z jednej partii mogą mieć logo w odrobinę innym odcieniu brązu.",
      "Laser nie potrzebuje płytek ani sit. Całe przygotowanie to ustawienie lasera pod twoje logo, dlatego kosztuje niewiele."
    ],
    krotkoKarta: (k) => (k.szklo ? "Na szkle laser zostawia matowy ślad, jakby logo pokrył szron. Nie ma tu farby, więc nie ma też czego zetrzeć." : "Laser wypala albo zdejmuje wierzchnią warstwę, a logo dostaje odcień tego, co było pod spodem. Nie ma tu farby, więc nie ma też czego zetrzeć."),
    uwaga: "Laser nie odda koloru firmowego. Od tego jest nadruk.",
    uwagaKarta: (k) => (k.wParze("grawer") ? "Nie potrzebuje płytek ani sit, dlatego przygotowanie kosztuje niewiele." : "Laser nie odda koloru firmowego. Od tego jest nadruk.")
  },
  {
    id: "kalka",
    nazwa: "Kalka i nadruk wypalany",
    krotko: "Logo drukuje się na kalce ceramicznej, nakłada na kubek i wypala w piecu. Farba stapia się ze szkliwem i zostaje na nim na stałe. Nadruk wypalany to ta sama farba położona prosto na kubek, bez kalki.",
    krotkoKarta: "Logo drukuje się na kalce ceramicznej, nakłada na naczynie i wypala w piecu. Farba stapia się z powierzchnią i zostaje na niej na stałe. Nadruk wypalany to ta sama farba położona od razu na naczyniu, bez kalki.",
    naCzym: "Ceramika, porcelana, szkło",
    kolory: "Jednolite kolory zbliżone do Pantone. Kalka także w pełnym kolorze",
    przygotowanie: "Arkusze kalek albo sito na każdy kolor",
    trwalosc: "Po wypale na ceramice znosi zmywarkę, poza błyszczącym złotem i srebrem",
    tresc: [
      "Kubek z nadrukiem trafia do pieca rozgrzanego do ponad 800 stopni i farba stapia się ze szkliwem. Trwalszego kolorowego nadruku na ceramice nie znamy.",
      "Farbę można położyć prosto na kubku (na karcie produktu: druk bezpośredni z wypałem) albo najpierw wydrukować na kalce (kalkomania z wypałem). Kalkę nakłada się ręcznie, dlatego ozdobi także ucho, rant i wnętrze.",
      "Farby ceramiczne nie mają numerów Pantone, więc drukarnia dobiera najbliższy odcień. W pełnym kolorze najtrudniej o czystą czerwień i róż.",
      "Wypalonemu nadrukowi na ceramice zmywarka nie szkodzi. Wyjątek to błyszczące złoto i srebro: te myj ręcznie. Na szkle sprawdzamy deklarację producenta konkretnego modelu.",
      "Kalka organiczna też trafia do pieca, ale tylko na jakieś 200 stopni. Potrafi za to oddać dowolny kolor Pantone. Taki kubek myj ręcznie."
    ],
    uwaga: "Na karcie kubka sprawdzisz, czy nadruk idzie do pieca. Jeśli nie idzie, a producent nie podał liczby myć, zostań przy gąbce.",
    uwagaKarta: (k) => `${k.szklo ? 'O zmywarce decyduje deklaracja producenta. Gdy jej nie ma, myj ręcznie.' : 'Po wypale na ceramice zmywarka nadrukowi nie szkodzi. Błyszczące złoto i srebro myj ręcznie.'}${k.ma(/organiczn/i) ? ' Ręcznego mycia potrzebuje też kalkomania organiczna, bo utrwala się ją w dużo niższej temperaturze.' : ''}`
  },
  {
    id: "sublimacja",
    nazwa: "Sublimacja",
    krotko: "W gorącej prasie barwnik zamienia się w gaz i wnika w poliester albo w powłokę kubka. Nadruk jest w materiale, a nie na nim, więc nie czuć go pod palcami.",
    krotkoKarta: "W gorącej prasie barwnik zamienia się w gaz i wnika w poliester albo w fabryczną powłokę produktu. Nadruk jest w materiale, a nie na nim, więc nie czuć go pod palcami.",
    naCzym: "Jasny poliester (koszulki, smycze), kubki z powłoką",
    kolory: "Pełny kolor, zdjęcia",
    przygotowanie: "Bez płytek i sit",
    trwalosc: "Na poliestrze bardzo wysoka. Na kubku kolory mogą z czasem zblednąć",
    tresc: [
      "W gorącej prasie barwnik zamienia się w gaz i wnika w poliester albo w powłokę kubka. Na tkaninie nie zostaje żadna warstwa, dlatego sportowa koszulka dalej oddycha.",
      "Działa tylko na jasnym poliestrze, najlepiej stuprocentowym, i na kubkach z fabryczną powłoką. Tam zdjęcie wychodzi ze wszystkimi przejściami kolorów."
    ],
    uwaga: "Bawełna i ciemne kolory odpadają. Na czarną bawełnianą koszulkę lepszy będzie sitodruk albo transfer DTF.",
    uwagaKarta: (k) => (k.naczynie ? "Działa tylko na powłoce nałożonej fabrycznie pod sublimację. Jeśli producent nie podał, ile myć wytrzyma, zostań przy gąbce." : "Działa tylko na jasnym poliestrze i na powłoce nałożonej fabrycznie pod sublimację.")
  },
  {
    id: "tloczenie",
    nazwa: "Tłoczenie",
    krotko: "Rozgrzana płytka z logo wgniata wzór w okładkę notesu albo w skórę. Wzór staje się częścią materiału, więc nie ma czego zetrzeć.",
    krotkoKarta: "Rozgrzana płytka z logo wgniata wzór w materiał. Bez folii nie ma tu czego zetrzeć.",
    naCzym: "Skóra, ekoskóra, okładki notesów, tektura",
    kolory: "Bez koloru albo jeden kolor folii",
    przygotowanie: "Płytka z logo",
    trwalosc: "Bez folii nie ma się co zetrzeć. Folia z czasem może się przecierać",
    tresc: [
      "Rozgrzana płytka z logo wgniata wzór w okładkę. Tłoczenie na ślepo zostawia samo wgłębienie, bez grama farby. Tłoczenie z folią przenosi złoto, srebro albo kolor tylko tam, gdzie docisnęła płytka. Płytkę robi się raz i wytrzymuje tysiące odbić."
    ],
    uwaga: "Włoskowate linie i drobne literki w tłoczeniu się zacierają. Przy nowym materiale zaczynamy od próby."
  },
  {
    id: "doming",
    nazwa: "Naklejka wypukła (doming)",
    krotko: "Kolorowa naklejka zalana przezroczystą żywicą, która zastyga w wypukłą soczewkę. Żywica osłania nadruk.",
    naCzym: "Breloki, rączki parasoli, gadżety z płaskim polem",
    kolory: "Pełny kolor",
    przygotowanie: "Wykrojnik naklejki",
    trwalosc: "Dobra, żywica osłania nadruk. Na słońcu niektóre żywice z czasem żółkną",
    tresc: [
      "Wyciętą naklejkę zalewa się przezroczystą żywicą. Krawędź zatrzymuje kroplę, a ta zastyga w gładką, wypukłą soczewkę. Naklejka może mieć dowolny kształt i wszystkie kolory projektu."
    ],
    uwaga: "Niektóre żywice na słońcu z czasem żółkną. Jeśli brelok ma wisieć przy plecaku przez całe lato, napisz nam o tym w zapytaniu.",
    uwagaKarta: "Niektóre żywice na słońcu z czasem żółkną, więc nie zostawiaj gadżetu na całe lato na parapecie."
  },
  {
    id: "transfer",
    nazwa: "Transfer (DTF, sitotransfer, odblaskowy)",
    krotko: "Wzór drukuje się najpierw na folii, a gorąca prasa przenosi go na materiał. Tak logo trafia na kaptur, kieszeń albo rękaw, gdzie sito się nie ułoży.",
    krotkoKarta: "Wzór drukuje się najpierw na folii, a gorąca prasa przenosi go na materiał. Tak logo trafia w miejsca, w których sito się nie ułoży.",
    naCzym: "Tkaniny, parasole, torby, czapki",
    kolory: "DTF: pełny kolor. Sitotransfer: Pantone",
    przygotowanie: "DTF bez sit, sitotransfer z sitami",
    trwalosc: "Dobra. DTF najbezpieczniej prać w 30°C, na lewej stronie",
    tresc: [
      "DTF, czyli transfer cyfrowy, drukuje pełnokolorowy wzór na folii, pokrywa go klejem i wprasowuje w tkaninę. Kolorowe logo na 30 koszulkach nie zrujnuje budżetu integracji.",
      "Sitotransfer drukuje się sitodrukiem na nośniku i dopiero potem przenosi. Drobne detale trzyma lepiej niż sitodruk prosto na tkaninie, ale tak samo płaci się w nim za każdy kolor. Transfer odblaskowy w dzień jest szary i nudny. Wieczorem, w światłach samochodu, widać go z daleka.",
      "Mały nadruk transferowy wyczujesz najwyżej palcem. Duży na plecach tworzy cienką warstwę, pod którą materiał gorzej przepuszcza powietrze."
    ],
    uwaga: "Na ciemnym poliestrze barwnik tkaniny potrafi przebić przez biały podkład i zabarwić go na różowo. Taką odzież najpierw sprawdzamy na jednej sztuce.",
    uwagaKarta: (k) => (k.tekstylia && k.poliester ? "Na ciemnym poliestrze barwnik tkaniny potrafi przebić przez biały podkład i zabarwić go na różowo, więc najpierw sprawdzamy jedną sztukę." : "Przy nowym materiale zaczynamy od próby.")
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
      "Haft potrzebuje grubszej tkaniny, bo cienką koszulkę potrafi ściągnąć w harmonijkę."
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
    uwaga: "Z folii wycina się tylko jednolite kolory. Dużo drobnych elementów to dużo ręcznej pracy i wyższa cena. Flexu ani flocku na kartach produktów jeszcze nie znajdziesz."
  }
];

/** Kalka organiczna na karcie, gdy produkt nie ma kalki wypalanej: inny piec, inne mycie, więc osobny opis (w przewodniku siedzi w sekcji o kalce). */
const KALKA_ORGANICZNA = {
  id: "kalka",
  nazwa: "Kalkomania organiczna",
  krotko: "Logo drukuje się na kalce, nakłada ręcznie na produkt i utrwala w około 200 stopniach. Zwykłą kalkę na szkle wypala się w około 600.",
  uwaga: "Myj ręcznie. Ta kalka odda za to dowolny kolor Pantone."
};

/** Nazwa techniki z karty produktu → id w przewodniku (np. „Sitodruk na okrągło” → sitodruk). */
export function rodzajTechniki(nazwa) {
  const n = nazwa.toLowerCase();
  // „Nadruk cyfrowy na odzieży (DTG)” ma w nazwie „cyfrowy”, więc musi wyprzedzić druk UV.
  if (/dtg|cyfrow.*odzie/.test(n)) return 'dtg';
  if (/haft/.test(n)) return 'haft';
  if (/grawer/.test(n)) return 'grawer';
  if (/tampo/.test(n)) return 'tampodruk';
  if (/naklejka|doming/.test(n)) return 'doming';
  // Etykieta cyfrowa to płaska naklejka: ani druk UV na przedmiocie, ani żywiczny doming – bez sekcji w przewodniku.
  if (/etykiet/.test(n)) return null;
  if (/transfer|dtf/.test(n)) return 'transfer';
  if (/flex|flock/.test(n)) return 'flex';
  if (/sublim/.test(n)) return 'sublimacja';
  // Kalkomania organiczna utrwala się w ok. 200 °C i nie wolno jej obiecywać trwałości wypału; „Druk bezpośredni z wypałem” = nadruk wypalany.
  if (/organiczn/.test(n)) return 'kalka-organiczna';
  if (/kalk|wypa[łl]/.test(n)) return 'kalka';
  if (/tłocz/.test(n)) return 'tloczenie';
  if (/cyfrow.*dooko|360/.test(n)) return 'dookola';
  if (/cyfrow|uv/.test(n)) return 'cyfrowy';
  if (/sito/.test(n)) return 'sitodruk';
  return null;
}

/**
 * Dwie techniki obok siebie: plusy, minusy i werdykt. Jedno źródło dla poradnika (sekcja „Dwie pasują. Którą wziąć?”), kart produktów i kreatora.
 * `re` = nazwy techniki na karcie produktu. `wstep` i `liczby` pokazuje tylko poradnik; karta liczy ceny swojego produktu.
 * Zdanie jako [poradnik, karta]: poradnik mówi o konkretnej rzeczy (długopis, polo), karta o samej technice, bo para trafia na różne produkty.
 * Wersja karty może być pusta (zdanie znika) albo być funkcją od kontekstu karty { ma(re), wParze(id), kolorow(re), tekstylia, naczynie, szklo, poliester, kolorowy, uvZaKolor }.
 * Liczby policzone 23.12.2026 z dane/p/*.json, czyli z katalogu z 17.12.2026: najtańszy wariant każdej techniki na tym samym produkcie, „typowo” = mediana.
 */
const WYPAL = /bezpo.*wypa/i;
const KALKA = /kalkomania z wyp|kalka cer/i;
const SITO = /^(?!.*(transfer|okrągł)).*sitodruk/i;
const UV = /^(?!.*(transfer|dooko|360|etykiet|odzie)).*(cyfrow|\buv\b)/i;
const TRANSFER = /^(?!.*odblask).*(transfer|dtf)/i;
const PELNY_TRANSFER = /dtf|transfer cyfrowy/i;
export const PARY = [
  {
    id: 'para-kubek', skrot: 'Kubek: sublimacja, wypał', tytul: 'Kubek: sublimacja czy nadruk wypalany',
    wstep: 'Kubek Tomek Classic ma bliźniaka, Tomka Art Solid. Kształt ten sam, tylko pierwszy czeka na farbę i piec, a drugi na sublimację, czyli barwnik wprasowany na gorąco w powłokę kubka. Takich par mamy siedem i na zdjęciach łatwo wziąć jeden kubek za drugi.',
    a: { id: 'sublimacja', nazwa: 'Sublimacja', re: /sublim/i,
      plus: ['Odda akwarelę i zdjęcie ekipy z rajdu, razem z zachodem słońca w tle.', 'Dziesięć kolorów kosztuje tyle co jeden.', 'Nadruk jest gładki jak sam kubek.'],
      minus: [['Potrzebuje kubka z fabryczną powłoką, najlepiej białego. Białej farby tu nie ma, więc biel w projekcie to po prostu kubek.', 'Potrzebuje kubka z fabryczną powłoką, a na ciemnym kubku także białego pola pod nadruk. Białej farby tu nie ma, więc biel w projekcie to po prostu kolor kubka.'],
        ['Co do zmywarki producenci się kłócą: jedni podają od pięciuset do tysiąca myć, inni proszą o gąbkę. Kolory z czasem mogą zblednąć.', 'Ze zmywarką bywa różnie, decyduje powłoka kubka. Gdy producent nie podał liczby myć, zostań przy gąbce.']] },
    b: { id: 'kalka', nazwa: 'Druk bezpośredni z wypałem', re: WYPAL,
      plus: ['Farba stapia się ze szkliwem w ponad 800 stopniach. Po czymś takim zmywarka nie robi na niej wrażenia.',
        ['Kubek może być żółty, czerwony, a nawet czarny.', 'Kolorowy, a nawet czarny kubek mu nie przeszkadza.'],
        'Hasło po drugiej stronie dostajesz w cenie logo, byle w tych samych kolorach.'],
      minus: ['Najwyżej cztery kolory, a przy krótkiej serii bywa, że tylko jeden. Każdy jest jednolity, więc zdjęcia ani cieniowania nie odda.'] },
    wspolne: 'Żadna z nich nie trafi idealnie w numer Pantone. Dostaniesz najbliższy kolor.',
    liczby: 'Tomek z logo w jednym kolorze do 200 sztuk wychodzi taniej w sublimacji: przy setce 15,17 zł wobec 16,96 zł. Od 250 sztuk wygrywa piec, przy pięciuset 11,19 zł wobec 11,75 zł. W pozostałych sześciu parach piec był tańszy już od 50 sztuk. Cztery kolory w logo to na Tomku znów punkt dla sublimacji, i to aż do 2500 sztuk.',
    werdykt: ['Logo w jednym kolorze, także z hasłem, daj do pieca. Przy krótkiej serii Tomków dopłacisz złotówkę czy dwie, za to farba zostanie w szkliwie na stałe. Sublimacja do takiego znaku to przerost formy nad treścią. Jej miejsce jest tam, gdzie na kubek idzie zdjęcie albo malowana ilustracja. Od dwóch kolorów w górę porównaj obie ceny.',
      'Logo w jednym kolorze, także z hasłem, daj do pieca, czyli na druk z wypałem, nawet gdy sublimacja wychodzi trochę taniej. Wypalona farba zostaje w szkliwie na stałe, a sublimacja do takiego znaku to przerost formy nad treścią. Weź ją na zdjęcie albo malowaną ilustrację. Od dwóch kolorów w górę porównaj obie ceny.'],
  },
  {
    id: 'para-ceramika', skrot: 'Kubek: druk, kalka', tytul: 'Kubek do zmywarki: druk prosto na kubek czy kalka',
    wstep: 'Oba kubki trafiają do pieca i oba zniosą zmywarkę, chyba że logo ma błyszczące złoto albo srebro. Różnią się tym, co dzieje się przed piecem: w druku farba idzie od razu na kubek, a kalkę najpierw drukuje się na arkuszu i dopiero z niego przenosi.',
    a: { id: 'kalka', nazwa: 'Druk bezpośredni z wypałem', re: WYPAL,
      plus: ['Gruba warstwa farby daje mocne, kryjące kolory.', ['', (k) => (k.ma(/bezpo.*wypa.*2 stron/i) ? 'Druga strona nie podnosi ceny, dopóki kolory są te same.' : '')]],
      minus: ['Do czterech kolorów i tylko na zewnętrznej ściance.', ['Całego kubka jednym kolorem równo nie pokryje.', 'Całej powierzchni jednym kolorem równo nie pokryje.']] },
    b: { id: 'kalka', nazwa: 'Kalkomania z wypałem', re: KALKA,
      plus: [['Wchodzi na ucho, na rant, do środka i na dno. Na kartach produktów takich miejsc jeszcze nie ma.', 'Zmieści więcej kolorów niż cztery.'], ['Potrafi oddać nawet zdjęcie.', '']],
      minus: [['Zdjęcie na kalce ma uboższe kolory niż na papierze. Najsłabiej wypadają czerwienie i róże, a z bliska widać drobne kropki.', ''], 'Każdą sztukę ktoś okleja ręcznie i zwykle widać to w cenie.'] },
    liczby: 'Mamy w katalogu 133 naczynia i ozdoby z ceramiki albo szkła, które można ozdobić obiema metodami. Przy 500 sztukach i jednym kolorze druk za każdym razem wychodził taniej, na połowie z nich o 2,28 zł albo więcej.',
    werdykt: ['Logo na ściance, do czterech kolorów, drukuj. Kalkę weź od piątego koloru w górę albo na niespodziankę, na przykład napis na dnie, który widać dopiero po dopiciu kawy.',
      (k) => `Do czterech kolorów zacznij od druku bezpośredniego. Od piątego zostaje kalkomania.${k.ma(/graw/i) && k.kolorowy ? ' Na kolorowym szkliwie sprawdź też grawer: ma jeden odcień, za to małe logo wychodzi nim najtaniej.' : ''}`],
  },
  {
    id: 'para-kolorowy-kubek', tylkoPoradnik: true, skrot: 'Kolorowy kubek: grawer, wypał', tytul: 'Kolorowy kubek: grawer czy nadruk wypalany',
    wstep: 'Laser obywa się bez farby. Zdejmuje z czerwonego kubka szkliwo, odsłania biały spód i logo gotowe.',
    a: { id: 'grawer', nazwa: 'Grawer', re: /graw/i,
      plus: ['Małe logo wychodzi nim najtaniej.', 'Zmywarka nie ma tu czego zmyć.'],
      minus: ['Jeden jasny odcień. Na białym kubku jest bardzo dyskretny.'] },
    b: { id: 'kalka', nazwa: 'Druk bezpośredni z wypałem', re: WYPAL,
      plus: ['Do czterech kolorów, na białym kubku i na kolorowym.', 'Duże logo kosztuje tyle co małe.'],
      minus: ['Farba ceramiczna nie ma numeru Pantone, dostajesz najbliższy odcień.'] },
    liczby: 'Sprawdziliśmy to na 30 kolorowych kubkach i filiżankach. Przy 300 sztukach małe logo z grawera było tańsze na wszystkich, typowo o 2,83 zł. Znak w największym rozmiarze przyjmą 22 z nich i tam laser jest już droższy od druku, typowo o 43 grosze.',
    werdykt: 'Nieduży znak na granatowym albo czarnym kubku wygraweruj. Przy trzystu sztukach zostanie ci w kasie jakieś 850 zł, akurat na kawę do tych kubków. Duży albo kolorowy daj do pieca.',
  },
  {
    id: 'para-koszulka', skrot: 'Koszulka: sitodruk, DTG', tytul: 'Koszulka: sitodruk czy nadruk cyfrowy',
    wstep: 'Nadruk cyfrowy na odzieży (DTG) robi duża drukarka atramentowa, do której zamiast kartki wjeżdża koszulka. Od razu uprzedzamy: DTG dopiero wprowadzamy do sklepu.',
    a: { id: 'sitodruk', nazwa: 'Sitodruk', re: SITO,
      plus: ['Na bawełnie wytrzymuje najwięcej prań.', 'Farbę miesza się pod numer Pantone, więc kolor zgadza się z księgą znaku.', 'Przy tysiącu sztuk koszt sit prawie znika.'],
      minus: ['Pięć kolorów to pięć sit, a na ciemnej koszulce zwykle jeszcze szóste, pod biały podkład. Gdy koszulek jest 40, każda dokłada się do nich solidnie.', 'Duży nadruk czuć na plecach.'] },
    b: { id: 'dtg', nazwa: 'Nadruk cyfrowy (DTG)', re: /dtg|cyfrow.*odzie/i,
      plus: ['Kolorów może być, ile chcesz. Zdjęcie też przejdzie, a sit nie ma wcale.', 'Tusz wsiąka w bawełnę i koszulka dalej oddycha.'],
      minus: ['Potrzebuje co najmniej 70% bawełny w składzie. Koszulka na maraton odpada.', 'Kolor firmowy wychodzi w przybliżeniu.', 'Na czarnej koszulce pod kolorami leży biały podkład i wtedy nadruk czuć mocniej.', 'W praniu ustępuje sitodrukowi. Pierz do 40 stopni, na lewej stronie.'] },
    liczby: 'Granicę podpowiada producent jednej z przemysłowych drukarek do koszulek: poleca ją do jakichś 500 nadruków, a dłuższe serie sam odsyła do sitodruku. Skoro mówi to ktoś, kto żyje ze sprzedaży drukarek, to mu wierzymy.',
    werdykt: 'Na sto koszulek z kolorową ilustracją na piknik szkoda sit. Puść je cyfrowo, a dopóki DTG nie ma w sklepie, transferem DTF. Dwa tysiące z logo w jednym kolorze to robota dla sitodruku.',
  },
  {
    id: 'para-grafika', skrot: 'Odzież: DTG, DTF', tytul: 'Kolorowa grafika na odzieży: DTG czy DTF',
    wstep: 'Skróty różnią się jedną literą, a obie techniki drukują wszystkie kolory bez sit. DTG kładzie tusz prosto na bawełnę. DTF drukuje na folii, z której gorąca prasa przenosi wzór na ubranie. DTF zamówisz już dziś, DTG jeszcze nie.',
    a: { id: 'dtg', nazwa: 'Nadruk cyfrowy (DTG)', re: /dtg|cyfrow.*odzie/i,
      plus: ['Ilustracja na pół koszulki zostaje miękka i przewiewna, najbardziej na jasnej bawełnie.'],
      minus: ['Domieszkę do 30% wybaczy, czystego poliestru już nie.', 'Pod sam kołnierzyk nie podjedzie, a z czapką ma kłopot.'] },
    b: { id: 'transfer', nazwa: 'Transfer DTF', re: PELNY_TRANSFER,
      plus: ['Trzyma się bawełny, poliestru, nylonu i mieszanek.', 'Mieści się na kieszonce, rękawie i czapce.'],
      minus: ['Duży, pełny wzór zachowuje się jak cienka naklejka: usztywnia materiał i słabiej przepuszcza powietrze.', 'Barwnik z ciemnego poliestru potrafi przebić przez biel, więc zaczynamy od próby.'] },
    liczby: 'Co wytrzyma więcej prań? Szukaliśmy odpowiedzi, ale źródła przeczą sobie nawzajem, więc nie będziemy zgadywać.',
    werdykt: 'Obraz na pół bawełnianej koszulki aż się prosi o DTG. Czapki, kieszonki i nylonowe torby bierze DTF. Kurtkę z powłoką od deszczu najpierw sprawdzamy na próbce, bo to, co odpycha wodę, lubi odepchnąć i nadruk.',
  },
  {
    id: 'para-polo', skrot: 'Polo: haft, nadruk', tytul: 'Polo dla zespołu: haft czy nadruk',
    a: { id: 'haft', nazwa: 'Haft', re: /haft/i,
      plus: [['Zwykle wytrzymuje tyle co samo polo.', 'Zwykle wytrzymuje tyle co sam materiał.'], 'Płacisz głównie za ściegi, więc szósty kolor w logo nie wywróci ceny.'],
      minus: ['Cena rośnie razem ze wzorem, więc duży haft szybko robi się droższy od nadruku.', 'Adres strony małym drukiem odpada, bo litera musi mieć 6–7 mm.', 'Zdjęcia i cieniowania nicią się nie wyszyje.', ['Cienki T-shirt marszczy się pod igłą.', 'Cienka tkanina marszczy się pod igłą.']] },
    b: { id: 'transfer', nazwa: ['Nadruk (sitodruk albo transfer)', 'Nadruk'], re: /sitodruk|transfer|dtf/i,
      plus: [['Zmieści drobniejszy tekst niż haft, a transfer DTF także zdjęcie.', (k) => (k.ma(PELNY_TRANSFER) ? 'Zmieści drobniejszy tekst niż haft, a transfer cyfrowy (DTF) także zdjęcie.' : 'Zmieści drobniejszy tekst niż haft.')],
        ['Przy dużym napisie na plecach nikt nie liczy ci ściegów.', 'Przy dużym wzorze nikt nie liczy ci ściegów.']],
      minus: ['Zużyje się wcześniej niż nici.', 'Pod dużym nadrukiem materiał słabiej oddycha.'] },
    werdykt: ['Logo na piersi wyszyj, napis na plecach wydrukuj. Na jednym polo spokojnie zmieszczą się obie techniki.', 'Małe logo na grubszym materiale wyszyj. Duży wzór i drobny tekst wydrukuj.'],
  },
  {
    id: 'para-nazwiska', skrot: 'Nazwiska: flex, DTF', tytul: 'Nazwiska i numery: flex czy DTF',
    wstep: 'Firmowy turniej, piętnaście koszulek i na każdej ktoś inny. Uprzedzamy, że flexu na kartach produktów jeszcze nie ma.',
    a: { id: 'flex', nazwa: 'Flex', re: /flex|flock/i,
      plus: ['Równa, czysta litera w jednym kolorze.', 'Przy kilku sztukach bywa szybszy i tańszy.'],
      minus: ['Zwykle do trzech kolorów i żadnych przejść.', 'Litery od 5 mm w górę, bo nadmiar folii ktoś wybiera palcami.', 'Koszulka z poliestru potrzebuje folii z blokadą barwnika, inaczej białe numery mogą zmienić kolor.'] },
    b: { id: 'transfer', nazwa: 'Transfer DTF', re: PELNY_TRANSFER,
      plus: ['Herb z piłką, wieńcem i datą założenia wydrukuje za jednym razem.', 'Im więcej sztuk i kolorów, tym bardziej się opłaca.'],
      minus: ['Duża grafika dokłada koszulce drugą warstwę.'] },
    werdykt: 'Nazwisko i numer z flexu, herb na piersi z DTF.',
  },
  {
    id: 'para-dlugopis', skrot: 'Metalowy długopis: grawer, tampodruk', tytul: 'Metalowy długopis: grawer czy tampodruk',
    wstep: 'Laser zdejmuje z długopisu lakier, a tampodruk kładzie na nim farbę.',
    a: { id: 'grawer', nazwa: 'Grawer', re: /graw/i,
      plus: [['Przeżyje wkład, a pewnie i trzy następne.', 'Nie zetrze się, bo to ślad w samym materiale.'], 'Liczba kolorów w logo nie zmienia ceny.'],
      minus: [['Firmowy pomarańczowy przepada. Zostaje kolor tego, co było pod lakierem.', 'Firmowy pomarańczowy przepada. Zostaje jeden odcień, zależny od materiału.']] },
    b: { id: 'tampodruk', nazwa: 'Tampodruk', re: /tampo/i,
      plus: ['Kolor prosto ze wzornika Pantone.'],
      minus: ['Każdy kolor to osobna płytka i osobne przejście maszyny.', ['Farba leży na wierzchu i klucze w kieszeni w końcu ją zdrapią.', 'Farba leży na wierzchu, więc zużyje się wcześniej niż grawer.']] },
    liczby: 'Przy 500 sztukach i jednym kolorze to prawie remis: grawer wypadł taniej na 54 z 91 metalowych długopisów. Zamów sto i dołóż drugi kolor, a remis się kończy. Grawer wygrał wtedy na wszystkich 90 długopisach, które taki nadruk przyjmą, typowo o 3,28 zł.',
    werdykt: ['Na prezent bierz grawer. Na targi, gdy rozdajesz tysiąc sztuk i liczy się firmowy kolor, bierz tampodruk.', 'Znak, który ma przeżyć niejedną przeprowadzkę biura, wygraweruj. Gdy ważniejszy jest firmowy kolor, bierz tampodruk.'],
  },
  {
    id: 'para-drobiazg', skrot: 'Długopis i brelok: tampodruk, UV', tytul: 'Kolorowe logo na drobiazgu: tampodruk czy druk UV',
    a: { id: 'tampodruk', nazwa: 'Tampodruk', re: /tampo/i,
      plus: ['Trafia w numer Pantone.', 'Miękki tampon dopasuje się i do wypukłości, i do wgłębień.'],
      minus: ['Płytka na każdy kolor.', 'Zdjęcia i gradienty wychodzą słabo.'] },
    b: { id: 'cyfrowy', nazwa: 'Druk UV', re: UV,
      plus: [['Za dodatkowe kolory i gradienty nic nie dopłacasz.', (k) => (k.uvZaKolor ? '' : 'Za dodatkowe kolory i gradienty nic nie dopłacasz.')], 'Bez płytek, więc krótka seria mniej boli.'],
      minus: ['Kolor firmowy tylko zbliżony.', 'Najlepiej wychodzi na płaskim albo lekko wygiętym.'] },
    liczby: 'Policzyliśmy to na 142 długopisach i 13 brelokach. Pięćset sztuk, jeden kolor: tampodruk tańszy na 135 z nich, typowo o 49 groszy. Sto sztuk, dwa kolory: wszędzie, gdzie drugi kolor się zmieści, taniej wychodzi UV, typowo o 2,54 zł.',
    werdykt: 'Jeden kolor i co najmniej sto sztuk: bierz tampodruk. Przy pięćdziesięciu sztukach albo drugim kolorze najpierw sprawdź cenę UV.',
  },
  {
    id: 'para-termos', skrot: 'Termos: grawer, nadruk dookoła', tytul: 'Termos: grawer czy nadruk dookoła',
    a: { id: 'grawer', nazwa: 'Grawer', re: /graw/i,
      plus: [['Odsłania gołą stal i zostaje na niej na zawsze.', 'Zostaje na zawsze, bo to ślad w samym materiale.']],
      minus: ['Jeden odcień i żadnych zdjęć.'] },
    b: { id: 'dookola', nazwa: 'Nadruk dookoła', re: /(cyfrow|uv).*dooko|360/i,
      plus: ['Mapa szlaku albo panorama miasta na całym obwodzie, w pełnym kolorze i zwykle bez widocznego łączenia.', 'Przygotowanie kosztuje tyle samo przy małym znaczku i przy panoramie w pełnym kolorze.'],
      minus: ['Lepiej myć ręcznie, chyba że producent danego modelu napisał inaczej.'] },
    liczby: 'Na 38 termosach i butelkach termicznych małe logo z grawera było przy 500 sztukach za każdym razem tańsze od nadruku dookoła, typowo o 2,08 zł. Gdy grawer miał obiec cały termos, taniej wychodził nadruk: na 26 modelach z 35, typowo o 1,80 zł.',
    werdykt: ['Dwa złote na termosie to za mało, żeby z ich powodu chować dobry projekt do szuflady. Mapy szlaku szkoda na jeden odcień, więc puść ją na cały obwód. Samo logo wygraweruj.', 'Samo logo wygraweruj. Grafikę, która potrzebuje miejsca albo kolorów, puść na cały obwód.'],
  },
  {
    id: 'para-torba', skrot: 'Torba: sitodruk, transfer', tytul: 'Torba na zakupy: sitodruk czy transfer',
    wstep: 'Transfer najpierw drukuje się na folii, a potem wprasowuje w torbę. DTF robi to cyfrowo, sitotransfer farbą przez sito.',
    a: { id: 'sitodruk', nazwa: 'Sitodruk', re: SITO,
      plus: ['Gruba, równa warstwa koloru zmieszanego według Pantone.'],
      minus: ['Sito na każdy kolor.', 'Zdjęcia i przejścia wychodzą słabo.'] },
    b: { id: 'transfer', nazwa: 'Transfer', re: TRANSFER,
      plus: [['DTF drukuje dowolną liczbę kolorów w jednej cenie.', (k) => (k.ma(PELNY_TRANSFER) ? 'Transfer cyfrowy (DTF) drukuje dowolną liczbę kolorów.' : '')],
        ['Sitotransfer lepiej trzyma drobne detale.', (k) => (k.ma(/transfer (sitodr|na tekst)/i) ? 'Transfer drukowany sitem lepiej trzyma drobne detale niż sitodruk prosto na materiale.' : '')],
        'Wejdzie w małe i nierówne miejsca, na których sito się nie ułoży.'],
      minus: [['W sitotransferze za każdy kolor płacisz tak samo jak w sitodruku.', (k) => (k.ma(PELNY_TRANSFER) ? '' : 'Na tym produkcie każdy kolor podnosi cenę, tak samo jak w sitodruku.')],
        ['', 'Duży nadruk to dodatkowa warstwa na materiale.']] },
    liczby: 'Sprawdziliśmy 135 toreb na zakupy, które przyjmą jedno i drugie. Pięćset toreb z logo w jednym kolorze taniej zadrukujesz sitem: tak wyszło przy 132 modelach, typowo o 2,23 zł. Sto sztuk w czterech kolorach to już teren DTF: był tańszy na 93 z 94 toreb, które zmieszczą tyle kolorów, typowo o 6,67 zł.',
    werdykt: ['Przy jednym albo dwóch kolorach i kilkuset sztukach nie kombinuj, bierz sitodruk. DTF ma sens, gdy ilustracja jest kolorowa.',
      (k) => (k.ma(PELNY_TRANSFER) ? 'Logo w jednym kolorze przy kilkuset sztukach daj na sitodruk. Im więcej kolorów, tym bardziej opłaca się transfer cyfrowy, a wielobarwną ilustrację puść nim od razu.' : 'Prostą grafikę daj na sitodruk. Transfer przydaje się przy drobnych detalach i tam, gdzie sito się nie ułoży.')],
  },
  {
    id: 'para-notes', skrot: 'Notes: tłoczenie, grawer', tytul: 'Notes: tłoczenie czy grawer',
    a: { id: 'tloczenie', nazwa: 'Tłoczenie', re: /tłocz/i,
      plus: [['Logo wciśnięte w okładkę znajdziesz nawet po ciemku.', 'Wciśnięte logo znajdziesz nawet po ciemku.'], ['Można dołożyć folię, choćby złotą.', '']],
      minus: ['Płytkę z logo trzeba zrobić przed pierwszą sztuką.', 'Drobne litery się zacierają.'] },
    b: { id: 'grawer', nazwa: 'Grawer', re: /graw/i,
      plus: ['Mały tekst i cienkie linie wychodzą ostro.', 'Startuje bez płytki.'],
      minus: [['Odcień dyktuje okładka i trudno go zgadnąć bez próby.', 'Odcień dyktuje materiał i trudno go zgadnąć bez próby.'], ['Ekoskóry z PVC laserem się nie znakuje.', '']] },
    liczby: 'Na 59 notesach z katalogu tłoczenie przy stu sztukach kosztowało typowo o 2,40 zł więcej niż grawer. Przy pięciuset zostają z tego 53 grosze.',
    werdykt: ['Przy kilkuset notesach dopłata do tłoczenia to drobne, więc prosty znak śmiało wciśnij w okładkę. Do cienkich linii i krótkich serii lepszy jest laser.', 'Prosty znak przy kilkuset sztukach śmiało wytłocz. Do cienkich linii i krótkich serii lepszy jest laser.'],
  },
  {
    id: 'para-grawer-uv', tylkoKarta: true, tytul: 'Grawer czy druk UV',
    a: { id: 'grawer', nazwa: 'Grawer', re: /graw/i,
      plus: ['Nie zetrze się, bo to ślad w samym materiale.'],
      minus: ['Jeden odcień, zależny od materiału. Kolor firmowy odpada.'] },
    b: { id: 'cyfrowy', nazwa: 'Druk UV', re: UV,
      plus: [['', (k) => (k.uvZaKolor ? 'Do trzech jednolitych kolorów zamiast jednego odcienia.' : 'Pełny kolor, gradient, a nawet zdjęcie.')], ['', (k) => (k.uvZaKolor ? '' : 'Liczba kolorów nie zmienia ceny.')]],
      minus: [['', (k) => (k.uvZaKolor ? 'Zdjęć i przejść ta odmiana nie odda.' : 'Kolor firmowy tylko zbliżony.')], 'Farba leży na wierzchu, więc można ją porysować.'] },
    werdykt: ['', (k) => (k.ma(WYPAL) ? 'Kolorowe logo zacznij od druku z wypałem, a UV policz do porównania. Znak na lata wygraweruj.' : 'Kolorowe logo drukuj, znak na lata wygraweruj.')],
  },
];
/** Kolejność par na karcie: najpierw napisane dla konkretnego rodzaju produktu, na końcu ogólne. */
const NA_KARCIE = ['para-kubek', 'para-ceramika', 'para-termos', 'para-notes', 'para-torba', 'para-polo', 'para-koszulka', 'para-grafika', 'para-nazwiska', 'para-dlugopis', 'para-drobiazg', 'para-grawer-uv'];

/**
 * Bliźniaki: ten sam kształt naczynia w wersji do sublimacji i do nadruku wypalanego (kształty porównane na zdjęciach 23.12.2026).
 * Klucz = wersja do sublimacji, wartość = wersja do wypału.
 */
const BLIZNIAKI = { PDCQSGV4: 'PDWBZ49Y', PDVRQ4RJ: 'PDKY6N6E', PDGBCXGB: 'PDMWCNNY', PD5PPQDW: 'PDNFYFWN', PDH98JCC: 'PDGJKF38', PDZRNZ6P: 'PDYUU3Z6', PDJNTRCE: 'PDYUU3Z6', PDF4Y5YJ: 'PDRUXMPG' };

/** Bliźniak dla kodu produktu: { kod, jest: 'sublimacja' | 'wypal' } (jest = technika TEGO produktu) albo null. */
export function blizniak(kod) {
  if (BLIZNIAKI[kod]) return { kod: BLIZNIAKI[kod], jest: 'sublimacja' };
  const s = Object.keys(BLIZNIAKI).find((x) => BLIZNIAKI[x] === kod);
  return s ? { kod: s, jest: 'wypal' } : null;
}

const bezHtml = (x) => String(x).replace(/[&<>"]/g, '');
const zlGr = (g) => `${(g / 100).toFixed(2).replace('.', ',')} zł`;
const mala = (x) => x.charAt(0).toLowerCase() + x.slice(1);
const nazwy = (p) => (p?.miejsca ?? []).flatMap((m) => (m.techniki ?? []).map((t) => t.nazwa));
const jedenOdcien = (nazwa) => /graw|tłocz/i.test(nazwa);

const TEKSTYLIA = /torb|plecak|work|koszul|czap|polo|bluz|polar|swetr|kurt|kamizel|spodni|spódnic|fartuch|odzie|skarpet|szalik|ręcznik|koc|parasol|peleryn|nerk|kosmetycz|smycz|pluszak/i;
/** Kontekst karty dla zdań zależnych od produktu. Druk UV z ceną za każdy kolor ma w danych pelnyKolor: false; kolorowy = ma wariant inny niż biały i przezroczysty. */
const kontekst = (lista, produkt = null, pary = []) => ({
  ma: (re) => lista.some((n) => re.test(n)),
  wParze: (id) => pary.some((p) => p.a.id === id || p.b.id === id),
  // Karty bez danych produktu to odzież.
  tekstylia: !produkt || TEKSTYLIA.test(produkt.kategoria ?? ''),
  naczynie: /kub|szklan|butel|termos|bidon/i.test(produkt?.kategoria ?? ''),
  szklo: /^szkło[^,]*$/i.test((produkt?.material ?? '').trim()),
  poliester: !produkt?.material || /poli|pet\b|mikrofib|pong|nylon|softsh/i.test(produkt.material),
  // Najwięcej kolorów, jakie przyjmie technika; bez danych zakładamy, że więcej niż jeden.
  kolorow: (re) => Math.max(0, ...(produkt?.miejsca ?? []).flatMap((m) => m.techniki ?? []).filter((t) => re.test(t.nazwa)).map((t) => t.maxKolory ?? 9)) || 9,
  kolorowy: (produkt?.warianty ?? []).some((w) => !/bia|bezbarw|przezrocz|transpar|brak/i.test(w.kolor ?? 'biały')),
  uvZaKolor: (produkt?.miejsca ?? []).flatMap((m) => m.techniki ?? []).some((t) => UV.test(t.nazwa) && t.pelnyKolor === false),
});
const BEZ_KONTEKSTU = kontekst([]);
/** Zdanie dla poradnika (gdzie = 0) albo karty (gdzie = 1). */
const wersja = (x, gdzie, k = BEZ_KONTEKSTU) => { const w = Array.isArray(x) ? x[gdzie] : x; return typeof w === 'function' ? w(k) : w; };

/** Najniższa cena za sztukę (grosze) dla techniki na produkcie przy nakładzie n i liczbie kolorów; null, gdy katalog jej nie ma. */
export function najtaniej(produkt, re, n, kol = 1) {
  const i = (produkt?.naklady ?? []).indexOf(n);
  if (i < 0) return null;
  const ceny = produkt.miejsca.flatMap((m) => m.techniki ?? []).filter((t) => re.test(t.nazwa) && Array.isArray(t.ceny))
    .map((t) => (t.pelnyKolor || jedenOdcien(t.nazwa) ? t.ceny[0] : t.ceny[kol - 1])?.[i]).filter(Boolean);
  return ceny.length ? Math.min(...ceny) : null;
}

/** Pary technik, które da się porównać na tym produkcie (przy bliźniaku druga strona pochodzi z drugiego naczynia). Najwyżej dwie. */
export function paryProduktu(listaNazw, inny = null) {
  const ma = (re, lista) => lista.some((n) => re.test(n));
  const drugie = nazwy(inny);
  return PARY.filter((p) => !p.tylkoPoradnik && ((ma(p.a.re, listaNazw) && ma(p.b.re, listaNazw))
    || (p.id === 'para-kubek' && inny && ma(p.a.re, [...listaNazw, ...drugie]) && ma(p.b.re, [...listaNazw, ...drugie]))))
    .sort((x, y) => NA_KARCIE.indexOf(x.id) - NA_KARCIE.indexOf(y.id)).slice(0, 2);
}

/** Ceny do pary na karcie: tekst dla obu stron i zdanie o liczbie kolorów, przy której zmienia się tańsza technika. */
export function cenyPary(para, produkt, inny, n) {
  const cena = (s, kol) => najtaniej(produkt, s.re, n, kol) ?? (para.id === 'para-kubek' ? najtaniej(inny, s.re, n, kol) : null);
  const a = cena(para.a, 1); const b = cena(para.b, 1);
  if (!a || !b) return { a: '', b: '', zdanie: 'Ceny obu technik dla tego nakładu policzy sklep.' };
  const na = mala(wersja(para.a.nazwa, 1)); const nb = mala(wersja(para.b.nazwa, 1));
  const wiecej = [2, 3, 4].map((kol) => ({ kol, a: cena(para.a, kol), b: cena(para.b, kol) })).filter((x) => x.a && x.b && x.a >= a && x.b >= b && (x.a !== a || x.b !== b));
  const stale = [2, 3, 4].every((kol) => cena(para.a, kol) === a && cena(para.b, kol) === b);
  // Najciekawsza jest liczba kolorów, przy której wygrywa druga technika; gdy taka się nie trafia, pokazujemy największą.
  const x = wiecej.find((w) => Math.sign(w.a - w.b) === -Math.sign(a - b) && a !== b) ?? wiecej.at(-1);
  const druga = x && (jedenOdcien(na) ? ` Przy ${x.kol} kolorach ${nb} kosztuje ${zlGr(x.b)}, a ${na} dalej ${zlGr(x.a)}, bo i tak ma jeden odcień.` : ` Logo w ${x.kol} kolorach: ${na} ${zlGr(x.a)}, ${nb} ${zlGr(x.b)}.`);
  return { a: `od ${zlGr(a)} / szt.`, b: `od ${zlGr(b)} / szt.`, zdanie: stale ? `Najniższe ceny przy ${n} szt. Liczba kolorów w logo ich nie zmienia.` : `Najniższe ceny przy ${n} szt. i logo w 1 kolorze.${druga ?? ''}` };
}

/** Podpowiedź pod wyborem techniki: ten sam kształt w drugiej wersji. HTML z linkiem; '' gdy nie ma bliźniaka. */
export function podpowiedzBlizniaka(produkt, inny, n) {
  const d = blizniak(produkt.kod);
  if (!d || !inny) return '';
  const { a: subl, b: wypal } = PARY[0];
  const link = `<a href="produkt.html?k=${encodeURIComponent(inny.kod)}">${bezHtml(inny.nazwa)}</a>`;
  if (d.jest === 'wypal') {
    const s = najtaniej(inny, subl.re, n);
    return `Na zdjęcie albo malowaną ilustrację mamy ten sam kształt w wersji do sublimacji: ${link}.${s ? ` Przy ${n} szt. kosztuje od ${zlGr(s)}, bez względu na liczbę kolorów.` : ''}`;
  }
  const tu = najtaniej(produkt, subl.re, n); const tam = najtaniej(inny, wypal.re, n);
  const ceny = !tu || !tam ? 'Farba stapia się tam ze szkliwem, więc zmywarka jej nie szkodzi.'
    : tam <= tu ? `Przy ${n} szt. kosztuje od ${zlGr(tam)}, a sublimacja tutaj od ${zlGr(tu)}. Farba stapia się tam ze szkliwem, więc zmywarka jej nie szkodzi.`
      : `Przy ${n} szt. zapłacisz więcej, od ${zlGr(tam)}, a za sublimację tutaj od ${zlGr(tu)}. W zamian farba stapia się ze szkliwem na stałe.`;
  return `Zdjęcie albo kolorową ilustrację drukuj właśnie tutaj. Na logo w jednym kolorze mamy ten sam kształt z nadrukiem wypalanym w piecu: ${link}. ${ceny}`;
}

const strona = (s, gdzie) => `<h4>${wersja(s.nazwa, gdzie)}</h4>`;
const lista = (s, gdzie, k) => {
  const li = (zdania, klasa, slowo) => zdania.map((x) => wersja(x, gdzie, k)).filter(Boolean).map((x) => `<li class="${klasa}"><span class="ukryte">${slowo}: </span>${x}</li>`).join('');
  return `<ul class="ktora-lista">${li(s.plus, 'za', 'Plus')}${li(s.minus, 'przeciw', 'Minus')}</ul>`;
};
const werdykt = (p, gdzie, k) => `<p class="ktora-werdykt"><strong>Nasz typ</strong> ${wersja(p.werdykt, gdzie, k)}</p>`;

/** Para w poradniku: wstęp, dwie kolumny, liczby z katalogu i werdykt. Ten HTML jest wklejony na stałe w wiedza-znakowanie.html. */
export function paraPoradnik(p) {
  return `<section class="ktora" id="${p.id}" aria-labelledby="h-${p.id}">
<h3 class="h3" id="h-${p.id}">${p.tytul}</h3>
${p.wstep ? `<p>${p.wstep}</p>\n` : ''}<div class="ktora-strony">
<div>${strona(p.a, 0)}${lista(p.a, 0)}</div>
<div>${strona(p.b, 0)}${lista(p.b, 0)}</div>
</div>
${p.wspolne ? `<p>${p.wspolne}</p>\n` : ''}${p.liczby ? `<p>${p.liczby}</p>\n` : ''}${werdykt(p, 0)}
</section>`;
}

// Przy bliźniaku jedna z kolumn dotyczy drugiego naczynia: mówimy to wprost, z linkiem.
const drugiModel = (p, jest, inny) => (p.id === 'para-kubek' && inny && jest ? `<p>${jest === 'sublimacja' ? 'Druk bezpośredni z wypałem' : 'Sublimację'} robimy na bliźniaczym modelu o tym samym kształcie: <a href="produkt.html?k=${encodeURIComponent(inny.kod)}">${bezHtml(inny.nazwa)}</a>.</p>` : '');
const paraKarta = (p, zCenami, jest, inny, k) => `<div class="ktora"><h3 class="h3">${wersja(p.a.nazwa, 1)} czy ${mala(wersja(p.b.nazwa, 1))}?</h3>${drugiModel(p, jest, inny)}
<div class="ktora-strony">${[['a', p.a], ['b', p.b]].map(([x, s]) => `<div>${strona(s, 1)}${zCenami ? `<p class="ktora-cena liczba" data-cena-pary="${p.id}-${x}"></p>` : ''}${lista(s, 1, k)}</div>`).join('')}</div>
${p.wspolne ? `<p>${p.wspolne}</p>` : ''}${zCenami ? `<p class="meta" data-cena-pary="${p.id}-zdanie"></p>` : ''}${werdykt(p, 1, k)}</div>`;

/** Wstawia ceny do par na karcie; wołać po każdej zmianie nakładu. */
export function odswiezCenyPar(produkt, inny, n) {
  for (const p of paryProduktu(nazwy(produkt), inny)) {
    const c = cenyPary(p, produkt, inny, n);
    for (const x of ['a', 'b', 'zdanie']) { const el = document.querySelector(`[data-cena-pary="${p.id}-${x}"]`); if (el) el.textContent = c[x]; }
  }
}

/** Moduł na karcie produktu: najpierw dwie techniki obok siebie (gdy jest z czego wybierać), potem krótko o każdej i linki do poradnika. */
export function modulWiedzy(nazwyTechnik, { produkt = null, inny = null, zCenami = false } = {}) {
  const pary = paryProduktu(nazwyTechnik, inny);
  const k = kontekst(nazwyTechnik, produkt, pary);
  const ids = [...new Set(nazwyTechnik.map(rodzajTechniki).filter(Boolean))];
  const t = TECHNIKI.filter((x) => ids.includes(x.id));
  if (ids.includes('kalka-organiczna') && !ids.includes('kalka')) t.push(KALKA_ORGANICZNA);
  if (!t.length) return '';
  // Nazwa w linku bez dopisku w nawiasie na końcu („Transfer (DTF…)” → „transfer”), ale „Nadruk cyfrowy (UV) dookoła” zostaje cała.
  const nazwaLinku = (s) => mala(s.replace(/ \([^)]*\)$/, ''));
  const naKarte = (x, pole) => wersja(x[`${pole}Karta`] ?? '', 1, k) || x[pole];
  return `${pary.length ? `<section class="zanim" aria-labelledby="ktora-tytul">
  <h2 class="h2" id="ktora-tytul">Którą technikę wybrać</h2>
  ${pary.map((p) => paraKarta(p, zCenami, inny && blizniak(produkt?.kod)?.jest, inny, k)).join('')}
</section>` : ''}<section class="zanim" aria-labelledby="zanim-tytul">
  <h2 class="h2" id="zanim-tytul">Jak oznakujemy ten produkt</h2>
  <div class="zanim-siatka">${t.map((x) => `<div class="zanim-technika"><h3 class="h3">${x.nazwa}</h3><p>${naKarte(x, 'krotko')}</p><p class="meta">${naKarte(x, 'uwaga')}</p><a href="wiedza-znakowanie.html#${x.id}">Więcej o technice: ${nazwaLinku(x.nazwa)}</a></div>`).join('')}</div>
  <p class="zanim-dalej">${pary.length ? '<a href="wiedza-znakowanie.html#dwie-pasuja">Więcej porównań w poradniku</a>' : ''}<a href="wiedza-znakowanie.html">Wszystkie techniki w jednym miejscu</a><a href="wiedza-ceny.html">Ile kosztują gadżety z logo</a></p>
</section>`;
}

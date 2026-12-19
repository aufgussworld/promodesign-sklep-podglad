/* Asystent kampanii: zdania „dlaczego to” przy produktach w wariantach.
   Klucz = rodzaj produktu (narzedzia/pule-asystenta.mjs, funkcja rodzaj()). Przy każdym rodzaju jest kilka zdań, a ekran
   wyników nie powtarza żadnego (zbiór „uzyte”). Zdanie z polem „gdy” pasuje tylko do jednej sytuacji, żeby tekst o hali
   targowej nie trafił do upominku dla klienta. Głos marki: docs/marketing/glos-marki.md. W sklepie te zdania napisze model
   językowy pod konkretny produkt (spec §9); w makiecie to ręcznie napisany słownik. */

// gdy: targi (goście targów, konferencji, stoisko) · szkolenie · dzieci · praca (pracownicy, sprzedawcy) · prezent (VIP, kontrahenci)
const Z = {
  dl: [
    { gdy: 'targi', t: 'Długopis bierze prawie każdy, kto zatrzyma się przy stoisku. Wraca z nim do biura w kieszeni marynarki.' },
    { gdy: 'dzieci', t: 'Ląduje w piórniku obok gumki i linijki.' },
    { gdy: 'dzieci', t: 'Pierwsze literki piszą się nim tak samo dobrze jak drogim piórem.' },
    { t: 'Leży przy telefonie i podpisuje protokoły odbioru. Logo jest wtedy w ręku kogoś, kto akurat coś zamawia.' },
    { t: 'Najtańsza rzecz w pakiecie. Sięga się po nią kilka razy dziennie.' },
    { t: 'Przy telefonie z klientem zawsze trzeba coś zanotować. Ten długopis będzie wtedy najbliżej.' },
  ],
  dl_metal: [
    { t: 'Metalowy korpus czuć w dłoni. Takiego długopisu nikt nie wrzuca do kubka z reklamówkami.' },
    { t: 'Ma ciężar, który pasuje do podpisu pod umową.' },
    { t: 'Wyjmuje się go z marynarki przy klientach, więc dobrze, żeby wyglądał.' },
  ],
  pioro: [
    { t: 'Etui otwiera się jak pudełko z zegarkiem. Logo na wieczku widać od razu.' },
    { t: 'Pasuje na biurko w gabinecie, gdzie zwykłe długopisy nie mają wstępu.' },
  ],
  olowki: [{ t: 'Ołówek do szkiców na marginesie. Pudełko z logo zostaje na biurku po ostatniej kresce.' }],
  kredki: [
    { t: 'Kolorowanie zajmie dziecko na dłużej niż jedna bajka.' },
    { t: 'Kredki idą z dzieckiem do domu, a pudełko z logo zostaje na kuchennym stole.' },
    { t: 'Rysunek zrobiony tymi kredkami zawiśnie na lodówce. Pudełko leży tuż obok.' },
  ],
  notes: [
    { gdy: 'szkolenie', t: 'Przydaje się od pierwszej minuty szkolenia. Potem wraca do biura z notatkami.' },
    { gdy: 'szkolenie', t: 'Na konferencji leży na kolanach przez wszystkie prelekcje.' },
    { gdy: 'dzieci', t: 'Na pierwsze szlaczki i rysunki. Okładka z logo trafi do tornistra.' },
    { gdy: 'dzieci', t: 'Zeszyt idzie do szkoły w tornistrze i wraca z niego codziennie.' },
    { t: 'Zapisuje się w nim rzeczy, których szkoda wyrzucić. Notes zostaje razem z nimi.' },
    { t: 'Okładka to duże, płaskie pole. Logo wychodzi na niej wyraźnie.' },
    { t: 'Leży na stole przy każdym zebraniu, obok laptopa i kawy.' },
  ],
  teczka: [{ t: 'Jedzie z dokumentami na każde spotkanie i leży na stole obok cudzych teczek.' }],
  karteczki: [{ t: 'Karteczki przykleja się na monitor. Logo ma wtedy uwagę właściciela przez cały dzień.' }],
  torba: [
    { gdy: 'targi', t: 'Do torby goście wrzucają ulotki z całej hali, a Twoje logo nosi je po wszystkich stoiskach.' },
    { gdy: 'szkolenie', t: 'Zbiera materiały ze szkolenia, a potem jeździ na zakupy.' },
    { t: 'Wychodzi z domu na każde zakupy. Logo ogląda kolejka do kasy.' },
    { t: 'Duże pole nadruku na rzeczy, którą się nosi po mieście.' },
    { t: 'Wisi w przedpokoju na haczyku i wychodzi z domu przy każdych zakupach.' },
  ],
  worek: [
    { gdy: 'dzieci', t: 'Na kapcie i zapasowe skarpetki do przedszkola w sam raz.' },
    { gdy: 'dzieci', t: 'Wisi na wieszaku w szatni, obok worków całej grupy.' },
    { t: 'Nosi się go na plecach, więc logo widzi każdy, kto idzie z tyłu.' },
  ],
  laptop: [{ t: 'Jeździ do biura pięć dni w tygodniu. Logo ma więcej dojazdów niż niejeden handlowiec.' }],
  plecak: [{ t: 'Wychodzi z domu w każdy weekend, a logo razem z nim.' }],
  podroz: [{ t: 'Jedzie na urlop. Na taśmie bagażowej logo widzi pół lotniska.' }],
  termotorba: [{ t: 'Latem wozi napoje na działkę, zimą zakupy z mrożonkami.' }],
  kosmetyczka: [{ t: 'Jedzie w każdą podróż, w walizce obok szczoteczki.' }],
  bidon: [
    { gdy: 'targi', t: 'Po godzinie w hali wszyscy szukają wody. Butelka z logo jest wtedy pod ręką.' },
    { gdy: 'dzieci', t: 'Wraca codziennie w plecaku. Wieczorem rodzic myje go i ogląda logo.' },
    { gdy: 'dzieci', t: 'Po zabawie na dworze każde dziecko szuka swojego bidonu. Ten łatwo poznać.' },
    { t: 'Stoi na biurku przez cały dzień pracy, w zasięgu wzroku.' },
    { t: 'Na siłowni każdy ma swoją butelkę. Ta będzie miała Twoje logo.' },
    { t: 'Jeździ w uchwycie roweru albo w drzwiach samochodu.' },
  ],
  termos: [
    { t: 'Jedzie w samochodzie na każdą dłuższą trasę.' },
    { t: 'Zimą trafia do plecaka na spacer i na sanki.' },
  ],
  kubek_term: [
    { t: 'Rano jedzie w uchwycie samochodu i dociera do biura z ciepłą kawą.' },
    { t: 'Towarzyszy w dojazdach. W korku logo ma czas się opatrzyć.' },
  ],
  kubek: [
    { gdy: 'praca', t: 'Firmowa kuchnia ma swoje kubki. Ten z nowej akcji szybko znajduje właściciela.' },
    { t: 'Stoi przy klawiaturze. Logo ogląda się przy każdej kawie.' },
    { t: 'Pierwsza rzecz, po którą ktoś sięga rano w pracy.' },
    { t: 'Kubek ma się swój i nikomu się go nie pożycza. Logo zostaje przy jednej osobie na lata.' },
  ],
  lunchbox: [
    { gdy: 'dzieci', t: 'Śniadaniówka otwiera się na każdej przerwie, przy całym stoliku.' },
    { gdy: 'dzieci', t: 'Kanapka w środku, logo na wieczku. Rano pakuje ją rodzic.' },
    { t: 'Wychodzi na stół w porze obiadu, przy kolegach z pracy.' },
  ],
  powerbank: [
    { t: 'Pod koniec długiego dnia telefon ma kilka procent baterii. Wtedy wszyscy szukają ładowarki, a osoba z Twoim pakietem ma ją w kieszeni.' },
    { t: 'Jeździ w torbie na każdy wyjazd służbowy.' },
  ],
  ladowarka: [
    { t: 'Stoi na biurku na stałe. Telefon ląduje na niej kilka razy dziennie.' },
    { t: 'Leży przy łóżku i pracuje każdej nocy.' },
    { t: 'Kabel z ładowarki pożycza się całemu biuru, a logo idzie razem z nim.' },
  ],
  glosnik: [
    { t: 'Gra na działce i na balkonie, tam gdzie spędza się wolne popołudnia.' },
    { t: 'Stoi na półce w kuchni i gra przy gotowaniu.' },
  ],
  sluchawki: [{ t: 'Jadą w kieszeni do pracy i z powrotem.' }],
  lampka: [{ t: 'Świeci nad biurkiem każdego wieczoru, przy raporcie albo przy lekcjach.' }],
  tel: [{ t: 'Telefon jest w ręku kilkadziesiąt razy dziennie, a z nim wszystko, co do niego przypięte.' }],
  smycz: [
    { gdy: 'targi', t: 'Z identyfikatorem wisi na szyi przez całe wydarzenie. Logo widzi każdy rozmówca.' },
    { t: 'Wiszą na niej klucze do biura. Wyjmuje się je codziennie rano.' },
    { t: 'Na smyczy wisi identyfikator albo klucze. Tak czy inaczej, logo jest na widoku.' },
  ],
  odblask: [
    { gdy: 'dzieci', t: 'Przy plecaku przydaje się w każdy listopadowy poranek.' },
    { gdy: 'dzieci', t: 'Zawiesza się go przy tornistrze i zapomina, że tam jest. Kierowcy pamiętają.' },
    { t: 'Od października do marca naprawdę się przydaje. Kierowca widzi go z daleka.' },
  ],
  parasol: [
    { t: 'Otwiera się nad głową, w najbardziej widocznym miejscu na ulicy.' },
    { t: 'W deszczowy dzień idzie z logo przez całe miasto.' },
  ],
  koc: [{ t: 'Ląduje na kanapie albo w bagażniku na piknik. W obu miejscach spędza się dużo czasu.' }],
  recznik: [{ t: 'Jedzie na basen i na urlop. Logo opala się razem z właścicielem.' }],
  deska: [{ t: 'Wyjmuje się ją, kiedy przychodzą goście. Logo stoi wtedy na środku stołu.' }],
  zestaw: [
    { gdy: 'prezent', t: 'Kilka rzeczy w jednym opakowaniu wygląda na prezent przemyślany od początku.' },
    { t: 'Rozpakowuje się go jak prezent, przegródka po przegródce.' },
  ],
  zegar: [{ t: 'Wisi w biurze albo w poczekalni. Ludzie patrzą na niego kilka razy dziennie.' }],
  pudelko: [
    { t: 'Zamienia kilka rzeczy w jeden prezent. Robi wrażenie, zanim ktoś zdejmie wieczko.' },
    { t: 'Jedzie do odbiorcy w całości i otwiera się dopiero na jego biurku.' },
    { t: 'Po rozpakowaniu zostaje na półce jako schowek. Z logo na wieczku.' },
  ],
  grill: [{ t: 'Jedzie na działkę w każdy ciepły weekend. Przy nim zbiera się całe towarzystwo.' }],
  piknik: [{ t: 'Wychodzi z szafy w pierwszy ciepły weekend i wraca do niej dopiero jesienią.' }],
  narzedzia: [{ t: 'Leży w schowku samochodu i wychodzi przy pierwszej awarii.' }],
  latarka: [{ t: 'Czeka w szufladzie na awarię prądu. Wtedy jest najważniejszą rzeczą w domu.' }],
  brelok: [{ t: 'Wisi przy kluczach. Bierze się go do ręki kilka razy dziennie.' }],
  gra: [{ t: 'Wychodzi na stół w długie wieczory. Logo ogląda wtedy cała rodzina.' }],
  zabawka: [{ t: 'Idzie z dzieckiem do domu i zostaje w pokoju na długo.' }],
  podroz_akc: [{ t: 'Pakuje się je przed każdym wyjazdem, razem z dokumentami.' }],
  auto: [{ t: 'Jest pod ręką kierowcy przy każdym wyjeździe z garażu.' }],
  okulary: [{ t: 'Na plenerowym wydarzeniu zakłada się je od razu. Potem jadą na wakacje.' }],
  szklanka: [{ t: 'Wychodzi z szafki, kiedy przychodzą goście. Logo stoi wtedy na stole.' }],
  sport: [{ t: 'Na trening zabiera się to, co się przydaje. Ta rzecz trafi do torby sportowej.' }],
};
// Gdy zdania rodzaju się wyczerpią (np. trzy powerbanki w trzech wariantach), zostaje zdanie ogólne – każde najwyżej raz.
const ZAPAS = {
  nagroda: 'Po tę nagrodę sięga się w zwykły wtorek, kiedy o akcji mało kto już pamięta.',
  // Gdy słownik dla rodzaju się wyczerpie, lepiej nie pisać nic niż zdanie-wypełniacz („Dobrane pod budżet…”).
  inne: [],
};

/** Zdanie „dlaczego to” dla produktu; `uzyte` (Set) pilnuje, żeby żadne nie padło na ekranie dwa razy. */
export function dlaczego(rodzaj, sytuacje, uzyte, nagroda = false) {
  const dla = (z) => (sytuacje.has('dzieci') ? z.gdy === 'dzieci' || ['kredki', 'zabawka', 'gra'].includes(rodzaj) : !z.gdy || sytuacje.has(z.gdy));
  const lista = (Z[rodzaj] ?? []).filter(dla).sort((a, b) => !!b.gdy - !!a.gdy);
  const z = lista.find((x) => !uzyte.has(x.t));
  const t = z?.t ?? (nagroda && !uzyte.has(ZAPAS.nagroda) ? ZAPAS.nagroda : ZAPAS.inne.find((x) => !uzyte.has(x)) ?? '');
  if (t) uzyte.add(t);
  return t;
}

/** Zestawy nagród, gdy katalog nie ma jednej rzeczy o wartości progu. */
export const MOTYWY = {
  podroz: { nazwa: 'Zestaw „W podróż”', sloty: ['z_walizka', 'z_plecak', 'z_kosmetyczka', 'z_powerbank', 'z_termos'], zdanie: 'Wszystko, co pakuje się przed urlopem, z jednym logo.' },
  biuro: { nazwa: 'Zestaw „Na biurko”', sloty: ['z_laptop', 'z_ladowarka', 'z_pismo', 'z_lampka', 'z_glosnik'], zdanie: 'Rzeczy do pracy, które stoją na biurku przez cały rok.' },
  piknik: { nazwa: 'Zestaw „Na działkę”', sloty: ['z_piknik', 'z_koc', 'z_torba_term', 'z_glosnik', 'z_grill'], zdanie: 'Komplet na ciepły weekend za miastem.' },
};

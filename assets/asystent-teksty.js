/* Asystent kampanii: zdania „dlaczego to” przy produktach w wariantach.
   Klucz = rodzaj produktu (narzedzia/pule-asystenta.mjs, funkcja rodzaj()). Przy każdym rodzaju jest kilka zdań. Na ekranie
   wyników żadne zdanie nie pada dwa razy i żadne dwa nie zaczynają się tym samym słowem (zbiór „uzyte”). Gdy nic nie
   pasuje, zdania nie ma: lepiej pusto niż zdanie pożyczone od innego produktu. Głos marki: docs/marketing/glos-marki.md.
   W sklepie te zdania napisze model językowy pod konkretny produkt (spec §9); w makiecie to ręcznie napisany słownik.

   Pola zdania:
     gdy      – tylko w tej sytuacji: targi · szkolenie · dzieci · przedszkole (3–7 lat) · szkola (8–14) · praca · prezent
     nie      – nigdy w tej sytuacji (np. „rozpakowuje się jak prezent” przy upominku, który jest prezentem)
     pakiet   – tylko gdy rzecz jest częścią pakietu albo upominku (nie przy jednym gadżecie ani nagrodzie)
     najtansza – tylko gdy rzecz naprawdę jest najtańsza w pakiecie
     idea     – ten sam pomysł w różnych słowach (np. „zakupy”): na ekranie najwyżej raz
     warunek  – sprawdzenie produktu (p: n nazwa, m materiał, w wymiary) – np. rodzaj gramatyczny nazwy */

const ml = (p) => Number(/(\d[\d ]*)\s*ml/i.exec(p.n)?.[1]?.replace(/\s/g, '') ?? 0);
const plastik = (p) => /\bPP\b|polipropylen|plastik|tworzyw|polistyren|\bPS\b/i.test(`${p.n} ${p.m ?? ''}`);

const Z = {
  dl: [
    { gdy: 'targi', t: 'Prawie każdy, kto zatrzyma się przy stoisku, bierze długopis. Ręka sięga po niego sama, jak po cukierek z miski.' },
    { gdy: 'szkolenie', t: 'Pierwsza prelekcja, pierwsza notatka. Zawsze ktoś zapomniał długopisu i właśnie dostaje Twój.' },
    { gdy: 'szkola', t: 'W piórniku ma ciężkie życie: gryziony, pożyczany, szukany pod ławką. Za to pisze codziennie.' },
    { najtansza: true, t: 'Najtańsza rzecz w pakiecie, a sięga się po nią najczęściej.' },
    { t: 'Leży przy telefonie i podpisuje zamówienia. Logo jest wtedy w ręku kogoś, kto właśnie wydaje pieniądze.' },
    { t: 'Długopisy znikają z biurek szybciej niż ciastka z firmowej kuchni. Ten zniknie w czyjejś kieszeni.' },
  ],
  dl_metal: [
    { t: 'Metalowy korpus czuć w dłoni. Takiego długopisu nikt nie wrzuca do kubka z reklamówkami.' },
    { t: 'Podpis pod umową wygląda poważniej, kiedy długopis coś waży.' },
    { t: 'Z marynarki wyjmuje się go przy klientach. Dobrze, żeby wtedy wyglądał.' },
  ],
  pioro: [
    { t: 'Etui otwiera się jak pudełko z zegarkiem. Logo na wieczku widać od razu.' },
    { t: 'W gabinecie, do którego zwykłe długopisy nie mają wstępu, pióro dostaje miejsce na blacie.' },
  ],
  olowki: [
    { gdy: 'przedszkole', warunek: (p) => /gumk/i.test(p.n), t: 'Pierwsze szlaczki rysuje się ołówkiem. Gumka na końcu wybacza każde krzywe kółko.' },
    { gdy: 'szkola', t: 'W piórniku ołówek przeżyje cały semestr. Długopis rzadko dociąga do ferii.' },
    { nie: 'dzieci', warunek: (p) => /stolar/i.test(p.n), t: 'Ołówek stolarski siedzi w skrzynce z narzędziami i wychodzi przy każdym pomiarze.' },
    { nie: 'dzieci', warunek: (p) => /pudełk|zestaw|etui/i.test(p.n), t: 'Szkic na marginesie, notatka na planie. Pudełko z logo zostaje na biurku po ostatniej kresce.' },
    { nie: 'dzieci', t: 'Leży przy kalendarzu i zapisuje to, co jeszcze może się zmienić.' },
  ],
  kredki: [
    { t: 'Kolorowanie zajmie dziecko na dłużej niż jedna bajka.' },
    { t: 'Rysunek zrobiony tymi kredkami zawiśnie na lodówce. Pudełko leży tuż obok.' },
    { t: 'Kredki wracają z dzieckiem do domu, a pudełko z logo zostaje na kuchennym stole.' },
  ],
  notes: [
    { gdy: 'szkolenie', t: 'Od pierwszej minuty szkolenia jest w użyciu. Potem wraca do biura z notatkami, których nikt nie wyrzuci.' },
    { gdy: 'szkolenie', t: 'Na konferencji leży na kolanach przez wszystkie prelekcje.' },
    { gdy: 'przedszkole', t: 'Pierwsze szlaczki i bazgroły mieszczą się w nim bez problemu. Takich zeszytów rodzice nie wyrzucają.' },
    { gdy: 'szkola', t: 'Zeszyt jedzie do szkoły w plecaku i wraca z kartkówką do podpisu.' },
    { t: 'Notesu z notatkami nikt nie wyrzuca, bo a nuż się przyda. Ten z logo trafi na półkę razem z resztą.' },
    { t: 'Płaska okładka to wdzięczne pole: logo nie walczy tu z żadnym zaokrągleniem.' },
    { t: 'Przy każdym zebraniu leży na stole, obok laptopa i kawy.' },
  ],
  teczka: [{ t: 'Teczka jedzie z dokumentami na każde spotkanie i leży na stole obok cudzych teczek.' }],
  karteczki: [{ t: 'Karteczka na monitorze wisi tam, dopóki sprawa nie zostanie załatwiona. Czasem miesiącami.' }],
  torba: [
    { gdy: 'targi', t: 'Do torby goście wrzucają ulotki z całej hali. Twoje logo nosi je potem po wszystkich stoiskach.' },
    { gdy: 'szkolenie', idea: 'zakupy', t: 'Najpierw zbiera materiały ze szkolenia, potem jeździ na zakupy.' },
    { t: 'Pole nadruku jak mały billboard, tyle że ten billboard sam chodzi po mieście.' },
    { idea: 'zakupy', t: 'Torba wisi w przedpokoju na haczyku i wychodzi przy każdych zakupach. Kolejka do kasy ogląda ją co tydzień.' },
  ],
  worek: [
    { gdy: 'przedszkole', t: 'Kapcie i zapasowe skarpetki do przedszkola mieszczą się w sam raz.' },
    { gdy: 'szkola', t: 'Strój na WF jeździ w nim dwa razy w tygodniu. Wraca, niestety, w tym samym stanie.' },
    { gdy: 'dzieci', t: 'W szatni wisi na wieszaku obok worków całej grupy.' },
    { gdy: 'dzieci', t: 'Lekki worek dziecko zarzuci na plecy samo, bez pomocy dorosłych.' },
    { t: 'Kto idzie z tyłu, ten ogląda logo. Worek nosi się na plecach.' },
  ],
  laptop: [{ t: 'Jeździ do biura pięć dni w tygodniu. Logo ma więcej dojazdów niż niejeden handlowiec.' }],
  plecak: [{ t: 'Plecak wychodzi z domu w każdy weekend, na szlak albo na działkę.' }],
  podroz: [{ t: 'Taśma bagażowa na lotnisku to najdłuższy wybieg dla logo, jaki znamy.' }],
  termotorba: [{ idea: 'zakupy', t: 'Latem wozi napoje na działkę, zimą zakupy z mrożonkami.' }],
  kosmetyczka: [{ t: 'Kosmetyczka jedzie w każdą podróż, w walizce obok szczoteczki.' }],
  bidon: [
    { gdy: 'targi', t: 'Po godzinie w hali wszyscy szukają wody. Kto ma własną z logo, szukać nie musi.' },
    { gdy: 'dzieci', t: 'Po zabawie na dworze picie staje się najważniejszą rzeczą w plecaku.' },
    { gdy: 'dzieci', t: 'Rano woda, po południu zlew i suszarka. Ten obieg zna każdy rodzic.' },
    { warunek: (p) => /^butelk/i.test(p.n), t: 'Na siłowni każdy ma swoją butelkę. Ta będzie miała Twoje logo.' },
    { warunek: (p) => /^bidon/i.test(p.n), t: 'Na siłowni każdy ma swój bidon. Ten będzie miał Twoje logo.' },
    { t: 'Woda jeździ tam, gdzie właściciel: w uchwycie roweru albo w drzwiach samochodu.' },
  ],
  termos: [
    { warunek: (p) => /termos/i.test(p.n), t: 'Termos jedzie w samochodzie na każdą dłuższą trasę.' },
    { warunek: (p) => /butelk/i.test(p.n), t: 'Latem woda z lodem, zimą herbata. Stalowa butelka ma robotę przez cały rok.' },
    { t: 'Zimą trafia do plecaka na spacer i na sanki. Herbata z niego smakuje lepiej niż z bufetu na stoku.' },
  ],
  kubek_term: [
    { warunek: (p) => !ml(p) || ml(p) <= 600, t: 'Rano jedzie w uchwycie samochodu i dociera do biura z ciepłą kawą.' },
    { t: 'Korek na obwodnicy to dobry moment, żeby przyjrzeć się kubkowi. Logo ma wtedy pełną uwagę.' },
    { t: 'Kawa stygnie w nim wolniej niż zapał na poniedziałkowym zebraniu.' },
  ],
  kubek: [
    { gdy: 'praca', warunek: (p) => !plastik(p), t: 'Firmowa kuchnia ma swoje kubki. Ten z nowej akcji szybko znajduje właściciela.' },
    { warunek: (p) => !plastik(p), t: 'Kubek ma się swój i nikomu się go nie pożycza. Logo zostaje przy jednej osobie na lata.' },
    { warunek: (p) => !plastik(p), t: 'Pierwsza rzecz, po którą ktoś sięga rano w pracy. Zaraz po kluczach do biura.' },
    { warunek: plastik, t: 'Lemoniada na festynie smakuje tak samo, ale kubek z logo nie ląduje w koszu po pięciu minutach.' },
  ],
  lunchbox: [
    { gdy: 'dzieci', t: 'Śniadaniówka otwiera się na każdej przerwie, przy całym stoliku.' },
    { gdy: 'dzieci', t: 'Kanapka w środku, logo na wieczku. Rano pakuje ją rodzic.' },
    { t: 'Obiad z domu wychodzi na stół w porze lunchu, przy kolegach z pracy.' },
  ],
  powerbank: [
    { pakiet: true, t: 'Pod koniec długiego dnia telefon ma kilka procent baterii. Wszyscy szukają ładowarki, a osoba z Twoim pakietem ma ją w kieszeni.' },
    { t: 'Bateria w telefonie zawsze kończy się w najgorszym momencie. Powerbank jest od tego, żeby ten moment nie nadszedł.' },
    { t: 'Służbowy wyjazd bez powerbanka to wyjazd z telefonem na 9%.' },
  ],
  ladowarka: [
    { warunek: (p) => !/kab(el|l)/i.test(p.n), t: 'Ładowarka stoi na biurku na stałe, a telefon ląduje na niej kilka razy dziennie.' },
    { warunek: (p) => /kab(el|l)/i.test(p.n), t: 'Kabla do ładowania szuka się zawsze wtedy, gdy telefon ma 3%. Ten leży w szufladzie biurka.' },
    { t: 'Przy łóżku pracuje każdej nocy, kiedy wszyscy śpią.' },
    { t: 'Kabel z ładowarki pożycza całe biuro. Wraca zwykle po tygodniu.' },
  ],
  glosnik: [
    { t: 'Gra na działce i na balkonie, tam, gdzie spędza się wolne popołudnia.' },
    { t: 'Sobotnie gotowanie idzie lepiej przy muzyce. Głośnik stoi wtedy na półce nad kuchenką.' },
  ],
  sluchawki: [{ t: 'Słuchawki jadą w kieszeni do pracy i z powrotem.' }],
  lampka: [{ t: 'Świeci nad biurkiem każdego wieczoru, przy raporcie albo przy lekcjach.' }],
  tel: [{ t: 'Telefon jest w ręku kilkadziesiąt razy dziennie, a z nim wszystko, co do niego przypięte.' }],
  smycz: [
    { gdy: 'targi', t: 'Z identyfikatorem wisi na szyi przez całe wydarzenie. Logo widzi każdy rozmówca.' },
    { t: 'Klucze do biura wiszą na niej i wychodzą z kieszeni codziennie rano.' },
    { t: 'Identyfikator albo klucze, wszystko jedno. Smycz i tak jest na widoku.' },
  ],
  odblask: [
    { gdy: 'dzieci', t: 'Dziecko szybko zapomina, że odblask wisi przy kurtce. Kierowca widzi go z daleka.' },
    { gdy: 'dzieci', t: 'Przy plecaku przydaje się w każdy listopadowy poranek.' },
    { t: 'Od października do marca o piątej po południu jest już ciemno. Wtedy odblask pracuje na pełen etat.' },
  ],
  parasol: [
    { t: 'Otwiera się nad głową, w najbardziej widocznym miejscu na ulicy.' },
    { t: 'Deszczowy dzień to dla parasola z logo dzień pracy. Idzie wtedy przez całe miasto.' },
  ],
  koc: [{ t: 'Zimą leży na kanapie, latem czeka w bagażniku na pierwszy piknik.' }],
  recznik: [
    { t: 'Jedzie na basen i na urlop. Logo opala się razem z właścicielem.' },
    { t: 'Hotelowe ręczniki zostają w hotelu. Ten wraca z urlopu do domu.' },
    { t: 'W szafce na basenie albo na leżaku nad morzem. Ręcznik jest tam, gdzie się odpoczywa.' },
  ],
  deska: [{ t: 'Kiedy przychodzą goście, deska wychodzi na środek stołu. Razem z serami.' }],
  zestaw: [
    { nie: 'prezent', t: 'Rozpakowuje się go jak prezent, przegródka po przegródce.' },
    { gdy: 'prezent', t: 'Każdą rzecz wyjmuje się osobno, więc prezent trwa dłużej niż jedno otwarcie.' },
  ],
  zegar: [{ t: 'Zegar w poczekalni ogląda każdy, kto czeka. A czeka każdy.' }],
  pudelko: [
    { t: 'Luzem to byłaby paczka. W pudełku te same rzeczy wyglądają na prezent.' },
    { t: 'Do odbiorcy dociera w całości i otwiera się dopiero na jego biurku.' },
    { t: 'Po rozpakowaniu zostaje na półce jako schowek na drobiazgi.' },
  ],
  grill: [{ t: 'Grill jedzie na działkę w każdy ciepły weekend i zbiera wokół siebie całe towarzystwo.' }],
  piknik: [{ t: 'Z szafy wychodzi w pierwszy ciepły weekend, wraca do niej jesienią.' }],
  narzedzia: [{ t: 'Schowek w samochodzie to jego miejsce aż do pierwszej awarii.' }],
  latarka: [{ t: 'Czeka w szufladzie na awarię prądu. Wtedy jest najważniejszą rzeczą w domu.' }],
  brelok: [{ t: 'Brelok wisi przy kluczach, a klucze bierze się do ręki kilka razy dziennie.' }],
  gra: [{ t: 'Długi wieczór z grą przy stole mija szybciej. Logo ogląda wtedy cała rodzina.' }],
  zabawka: [{ t: 'Zabawka idzie z dzieckiem do domu i zostaje w pokoju na długo.' }],
  pluszak: [{ t: 'Miś zasypia z dzieckiem każdego wieczoru. Mało który gadżet ma takie wejścia.' }],
  podroz_akc: [{ t: 'Pakuje się je przed każdym wyjazdem, razem z dokumentami.' }],
  auto: [{ t: 'Kierowca ma tę rzecz pod ręką przy każdym wyjeździe z garażu.' }],
  okulary: [{ t: 'Okulary przeciwsłoneczne jadą na każdy urlop i trafiają na wszystkie zdjęcia z plaży.' }],
  szklanka: [{ t: 'Szklanki wychodzą z szafki, kiedy przychodzą goście. Logo stoi wtedy na stole.' }],
  sport: [
    { warunek: (p) => /bul/i.test(p.n), t: 'Bule rozkłada się na trawie przy pierwszym grillu w sezonie. Gra trwa do zmroku.' },
    { warunek: (p) => !/bul/i.test(p.n), t: 'Torba sportowa ma mało miejsca i surową selekcję. Ta rzecz ją przechodzi.' },
  ],
};
// Przy dzieciach zdanie musi być napisane dla dzieci (pole gdy), poza rzeczami, które i tak są dla nich.
const DLA_DZIECI_ZAWSZE = ['kredki', 'zabawka', 'gra', 'pluszak', 'olowki'];
const ZAPAS_NAGRODA = 'Po tę nagrodę sięga się w zwykły wtorek, kiedy o akcji mało kto już pamięta.';
const pierwsze = (t) => `^${t.split(/\s/)[0].toLowerCase()}`;

/** Zdanie „dlaczego to” dla produktu p (wpis z dane/asystent-pule.json). `uzyte` (Set) pilnuje, żeby na ekranie
 *  nie powtórzyło się ani zdanie, ani pierwsze słowo zdania. */
export function dlaczego(p, sytuacje, uzyte, { tryb = 'pakiety', najtansza = false, nagroda = false, wiek } = {}) {
  const syt = new Set(sytuacje), dzieci = syt.has('dzieci');
  if (dzieci) syt.add(wiek === '8-14' ? 'szkola' : 'przedszkole');
  const pasuje = (z) => {
    if (z.gdy ? !syt.has(z.gdy) : dzieci && !DLA_DZIECI_ZAWSZE.includes(p.r)) return false;
    if (z.nie && syt.has(z.nie)) return false;
    if (z.pakiet && !['pakiety', 'vip'].includes(tryb)) return false;
    if (z.najtansza && !najtansza) return false;
    return !z.warunek || z.warunek(p);
  };
  const wolne = (t, idea) => !uzyte.has(t) && !uzyte.has(pierwsze(t)) && !(idea && uzyte.has(`#${idea}`));
  const z = (Z[p.r] ?? []).filter(pasuje).sort((a, b) => !!b.gdy - !!a.gdy).find((x) => wolne(x.t, x.idea));
  const t = z?.t ?? (nagroda && wolne(ZAPAS_NAGRODA) ? ZAPAS_NAGRODA : '');
  if (t) { uzyte.add(t); uzyte.add(pierwsze(t)); if (z?.idea) uzyte.add(`#${z.idea}`); }
  return t;
}

/** Zestawy nagród, gdy katalog nie ma jednej rzeczy o wartości progu. */
export const MOTYWY = {
  podroz: { nazwa: 'Zestaw „W podróż”', sloty: ['z_walizka', 'z_plecak', 'z_kosmetyczka', 'z_powerbank', 'z_termos'], zdanie: 'Wszystko, co pakuje się przed urlopem, z jednym logo.' },
  biuro: { nazwa: 'Zestaw „Na biurko”', sloty: ['z_laptop', 'z_ladowarka', 'z_pismo', 'z_lampka', 'z_glosnik'], zdanie: 'Każda z tych rzeczy ląduje na biurku i pracuje tam cały rok.' },
  piknik: { nazwa: 'Zestaw „Na działkę”', sloty: ['z_piknik', 'z_koc', 'z_torba_term', 'z_glosnik', 'z_grill'], zdanie: 'Komplet na ciepły weekend za miastem.' },
};

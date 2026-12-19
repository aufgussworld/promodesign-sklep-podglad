/* Asystent kampanii – wywiad na kafelkach i trzy gotowe warianty (makieta).
   Projekt: promodesign-sklep/docs/superpowers/specs/2026-12-18-asystent-wywiad-design.md (§4–§7, §9 „Rozstrzygnięcia”).
   Makieta nie woła silnika. Warianty składa w przeglądarce assets/asystent-dobor.js z pul produktów przygotowanych
   przez narzedzia/pule-asystenta.mjs (dane/asystent-pule.json): pod nakład, budżet, pudełko, sposób dostarczenia,
   grawer, materiały i listę „czego unikać” z odpowiedzi. Modelu językowego nie ma: „dlaczego to” pochodzi ze słownika
   zdań (assets/asystent-teksty.js), a opis „po swojemu” czyta prosty słownik słów (w sklepie zrobi to model, §9). */
import { osadz, zl, esc, odmiana, notkaMakiety } from './sklep.js';
import { WYWIAD, PRZYKLADY, koloryLogo } from './asystent.js';
import { zapiszLogo, LOGO } from './logo.js';
import { dobor, RODZAJE, MIN_NAKLAD, NAZWY_RODZIN } from './asystent-dobor.js';

osadz('gadzety');
const D = await fetch('dane/asystent-pule.json').then((r) => r.json());
const DOB = dobor(D);
const P = D.produkty;
const KOSZYK = 'pd-koszyk-asystent';
const PROG_ANI = 50000; // zł netto: od tej kwoty ofertę prowadzi Ania (§6; kwota do decyzji Kamila, §9 pkt 1)
const $ = (s, el = document) => el.querySelector(s);
const tresc = document.getElementById('tresc');
const SZT = new Intl.NumberFormat('pl-PL');
const liczbaTxt = (n) => SZT.format(n);
const kwota = (zlote) => new Intl.NumberFormat('pl-PL', { maximumFractionDigits: zlote % 1 ? 2 : 0, minimumFractionDigits: zlote % 1 ? 2 : 0 }).format(zlote) + ' zł';
const zlg = (g) => (g == null ? 'do potwierdzenia' : zl(g / 100));
const sztuk = (n) => `${liczbaTxt(n)} szt.`;
const dzieci = () => stan.odbiorca === 'dzieci';
const osob = (n) => `${liczbaTxt(n)} ${dzieci() ? odmiana(n, 'dziecko', 'dzieci', 'dzieci') : odmiana(n, 'osoba', 'osoby', 'osób')}`;
const naGlowe = () => (dzieci() ? 'na dziecko' : 'na osobę');
const wyliczenie = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} i ${l.at(-1)}`);

/* ── Słowniki kafelków ─────────────────────────────────────────────────────────────────────────────── */
const ODBIORCY = [
  ['klienci', 'Klienci firmy', 'Ci, którzy już u Ciebie kupują'],
  ['kontrahenci', 'Kontrahenci i partnerzy', 'Firmy, z którymi robisz interesy i wymieniasz życzenia na święta'],
  ['vip', 'Zarząd i VIP', 'Szuflady pełne gadżetów, cierpliwość na wyczerpaniu'],
  ['pracownicy', 'Pracownicy', 'Twój zespół. Znają już wszystkie firmowe kubki'],
  ['sprzedawcy', 'Sprzedawcy i pracownicy partnerów', 'Stoją za ladą partnera i polecają klientom Twój produkt'],
  ['szkolenie', 'Uczestnicy szkolenia lub konferencji', 'Na sali od dziewiątej do siedemnastej'],
  ['targi', 'Goście targów i eventów', 'Mijają stoisko w drodze do kawy'],
  ['dzieci', 'Dzieci', 'Do 14 lat. Tu obowiązują twarde zasady'],
  ['mlodziez', 'Młodzież i studenci', 'Juwenalia, dni otwarte, rekrutacja'],
];
const WIEK = [['do3', 'Do 3 lat'], ['3-7', '3–7 lat'], ['8-14', '8–14 lat']];
const BRANZE = ['Szkoły i uczelnie', 'Medycyna i zdrowie', 'Budownictwo', 'Przemysł i produkcja', 'Transport i logistyka', 'Motoryzacja', 'Finanse i ubezpieczenia', 'Biuro i usługi dla firm', 'IT i nowe technologie', 'Konferencje i targi', 'Gastronomia i hotele', 'Sport i kluby', 'Urzędy i samorządy', 'Fundacje i NGO', 'Rolnictwo'];
const AKCJE = [
  ['pakiety', 'Pakiety', 'Kilka różnych rzeczy dla każdej osoby'],
  ['jeden', 'Rozdajemy jeden gadżet', 'Jedna rzecz, dużo sztuk'],
  ['progi', 'Nagrody progowe', 'Kilka poziomów nagród, np. 100 po 1000 zł i 10 000 po 30 zł'],
  ['vip', 'Upominek VIP', 'Mało osób, droższe rzeczy, porządne pudełko'],
];
const CELE = [['marka', 'Żeby zapamiętali markę'], ['podziekowanie', 'Podziękowanie'], ['nagroda', 'Nagroda'], ['powitanie', 'Powitanie nowych osób'], ['integracja', 'Integracja']];
const RODZAJE_PROGOW = [
  ['loteria', 'Loteria', 'Decyduje los'], ['konkurs', 'Konkurs', 'Wygrywa najlepszy, nie najszczęśliwszy'],
  ['zakupy', 'Nagrody za zakupy', 'Klient kupuje za tyle, dostaje to'], ['lojalnosc', 'Program lojalnościowy', 'Klient zbiera punkty i odbiera nagrodę'],
  ['motywacja', 'Program motywacyjny dla sprzedawców', 'Kto sprzeda więcej, wybiera z wyższego progu'],
];
const DOSTAWA = [['osobiscie', 'Wręczamy osobiście'], ['stoisko', 'Rozdajemy na stoisku'], ['wysylka', 'Wysyłka pocztą lub kurierem'], ['paczka', 'W paczce z innym produktem']];
const OPCJE = [['eko', 'Materiały z recyklingu albo naturalne'], ['imie', 'Imię na każdej sztuce'], ['grawer', 'Grawer zamiast nadruku']];
const KROKI = ['Dla kogo?', 'Jaka akcja?', 'Liczby', 'Termin i szczegóły'];
const NAZWY = { pewniak: 'Pewniak', wow: 'Efekt wow', najtaniej: 'Najtaniej' };
// Gdy budżet na sztukę nie kupi niczego efektownego, nie nazywamy wariantu „Efekt wow” (asystent-dobor.js, WOW_MIN).
// Za mały budżet na efekt wow (asystent-dobor.js, WOW_MIN) – ale nie wtedy, gdy budżet nie starcza na nic: to mówi osobny komunikat
const slaby = (W) => (W?.wowSlaby && !W.sygnaly?.some((x) => x.typ === 'zaMalo') ? W.wowSlaby : null);
const nazwaWariantu = (rd, W) => (rd === 'wow' && slaby(W) ? 'Najwięcej za tę kwotę' : NAZWY[rd]);
// Ania na jednym ekranie: raz przedstawiona, potem po imieniu, a od trzeciej wzmianki „opiekun oferty”.
let ileAni = 0;
function ania(przyp = 'm') {
  ileAni += 1;
  const imie = { m: 'Ania', d: 'Ani', b: 'Anię' }[przyp];
  if (ileAni === 1) return `${imie}, która zajmuje się u nas dużymi akcjami`;
  return ileAni === 2 ? imie : { m: 'opiekun oferty', d: 'opiekuna oferty', b: 'opiekuna oferty' }[przyp];
}
// Wpisane w pola liczbowe teksty, także błędne („abc”, „-80”): w stanie zostaje liczba albo nic, a komunikat mówi, co jest nie tak.
let surowe = {};
const PRZYKLAD_PROGOW = PRZYKLADY.find((p) => p.id === 'progi').odpowiedzi.progi;
const malaLitera = (t) => (t ? t.charAt(0).toLowerCase() + t.slice(1) : t);
const etykieta = (lista, v) => lista.find((x) => x[0] === v)?.[1] ?? '';

/* ── Stan wywiadu: pamięć karty (Wstecz, odświeżenie, powrót z koszyka), jak logo ───────────────────── */
let zapis = {};
try { zapis = JSON.parse(sessionStorage.getItem(WYWIAD) || '{}'); } catch { /* uszkodzony zapis – od zera */ }
let stan = zapis.stan ?? {};
let komunikatOpisu = null;
const zapisz = () => sessionStorage.setItem(WYWIAD, JSON.stringify({ stan }));
const przyklad = PRZYKLADY.find((p) => p.id === new URLSearchParams(location.search).get('przyklad'));
const POMOCNICZE = ['zamiany', 'zamianyDla', 'przyklad', 'opis', 'budzetZOpisu'];
// Powrót do zaczętego wywiadu (np. po odświeżeniu albo z innej strony sklepu): pokazujemy pasek z „Zacznij od nowa”.
let wznowiony = !przyklad && !zapis.czytajOpis && Object.keys(stan).some((k) => !POMOCNICZE.includes(k) && stan[k] !== undefined && stan[k] !== '');
if (przyklad) {
  stan = { ...structuredClone(przyklad.odpowiedzi), przyklad: przyklad.id };
  zapisz();
  history.replaceState(null, '', 'asystent.html#warianty');
} else if (zapis.czytajOpis && stan.opis) {
  komunikatOpisu = zastosujOpis(stan.opis);
  zapisz();
}

/* ── Opis „po swojemu” → kafelki (słownik słów; liczb, których nie ma w opisie, nie zgadujemy) ─────── */
function czytajOpis(t) {
  const s = ` ${t.toLowerCase().replace(/\u00a0/g, ' ')} `;
  const z = {};
  const liczba = (x) => Number(String(x).replace(/[\s.]/g, '').replace(',', '.'));
  const progi = [...s.matchAll(/(\d[\d ]*)\s*(?:szt\.?|sztuk|nagr[óo]d|nagrody|nagroda|x|×)?\s*po\s*(\d[\d ]*(?:,\d+)?)\s*(?:zł|pln)/g)]
    .map((m) => ({ nazwa: '', ile: liczba(m[1]), wartosc: liczba(m[2]) })).filter((p) => p.ile > 0 && p.wartosc > 0);
  const odb = [[/przedszkol|dzieci|dziecka|maluch|żłob/, 'dzieci'], [/\bvip\b|zarząd|prezes/, 'vip'], [/kontrahent|partner/, 'kontrahenci'],
    [/sprzedaw|dystrybut|handlowc/, 'sprzedawcy'], [/pracownik|zespoł|załog|onboard/, 'pracownicy'], [/szkoleni|konferencj|kurs|warsztat/, 'szkolenie'],
    [/targ|stoisk|event|festyn|piknik/, 'targi'], [/student|juwenal|młodzież|uczni/, 'mlodziez'], [/klient/, 'klienci']];
  z.odbiorca = odb.find(([re]) => re.test(s))?.[1];
  const wiek = /(\d{1,2})\s*[-–]\s*(\d{1,2})\s*lat/.exec(s);
  if (z.odbiorca === 'dzieci') z.wiek = wiek ? (Number(wiek[2]) <= 3 ? 'do3' : Number(wiek[2]) <= 7 ? '3-7' : '8-14') : /żłob/.test(s) ? 'do3' : /przedszkol/.test(s) ? '3-7' : undefined;
  const rodzaj = [[/loteri|losowa|losuj/, 'loteria'], [/konkurs/, 'konkurs'], [/lojalno/, 'lojalnosc'], [/za zakupy|sprzedaż premiow/, 'zakupy'], [/motywacyj/, 'motywacja']].find(([re]) => re.test(s))?.[1];
  if (progi.length >= 2 || rodzaj) { z.akcja = 'progi'; z.rodzajProgow = rodzaj; if (progi.length) z.progi = progi; }
  else if (/pakiet|zestaw/.test(s)) z.akcja = 'pakiety';
  else if (/upomin|prezent/.test(s) && ['vip', 'kontrahenci'].includes(z.odbiorca)) z.akcja = 'vip';
  else if (/rozda|jeden gadżet|po jednym/.test(s)) z.akcja = 'jeden';
  if (z.akcja !== 'progi') {
    // liczba osób: do dwóch słów między liczbą a rzeczownikiem („40 nowych pracowników”, „120 naszych stałych klientów”)
    const ile = /(\d{1,3}(?:[ \u00a0]\d{3})+|\d+)\s+(?:[\p{L}-]+\s+){0,2}?(?:os[óo]b|osoby|dzieci|dziecka|uczestnik|go[śs]ci|pracownik|kontrahent|pakiet|sztuk|szt\.?|przedszkolak|klient|student|partner|handlowc|sprzedawc)/u.exec(s);
    if (ile) z[z.akcja === 'jeden' ? 'sztuki' : 'osoby'] = liczba(ile[1]);
    const nasz = /(\d[\d ]*(?:,\d+)?)\s*zł\s*(?:netto\s*)?(?:na|za|\/)\s*(?:osob|głow|dzieck|sztuk|szt|pakiet|uczestnik|gości|pracownik|klient)/.exec(s);
    const lacznie = /budżet[^\d]{0,20}(\d[\d ]*(?:,\d+)?)\s*(tys\.?|tysięcy)?\s*zł/.exec(s);
    if (nasz) { z.budzet = liczba(nasz[1]); z.budzetNa = 'sztuka'; }
    else if (lacznie) { z.budzet = liczba(lacznie[1]) * (lacznie[2] ? 1000 : 1); z.budzetNa = 'lacznie'; }
    const wPak = /(\d)\s*(?:gadżet|rzecz|element|produkt)\w*\s*w\s*pakiecie/.exec(s);
    if (wPak) z.wPakiecie = Number(wPak[1]);
  }
  const cel = [[/podzięk/, 'podziekowanie'], [/powitan|onboard|nowych pracownik/, 'powitanie'], [/integrac/, 'integracja'], [/zapamięta|rozpozna|marki/, 'marka']].find(([re]) => re.test(s))?.[1];
  if (cel) z.cel = cel;
  if (/wysył|kurier|poczt/.test(s)) z.dostawa = 'wysylka'; else if (/stoisk/.test(s)) z.dostawa = 'stoisko'; else if (/wręcz|osobiście/.test(s)) z.dostawa = 'osobiscie';
  if (/pudeł|pudełk/.test(s)) z.opakowanie = true;
  if (/grawer/.test(s)) z.grawer = true;
  if (/imien|imię|imie /.test(s)) z.imie = true;
  if (/recykl|bez plastiku|ekolog|\beko\b/.test(s)) z.eko = true;
  if (/bez plastiku/.test(s)) z.unikac = 'plastik';
  return Object.fromEntries(Object.entries(z).filter(([, v]) => v !== undefined));
}
function zastosujOpis(t) {
  const z = czytajOpis(t);
  if (!Object.keys(z).length) return 'W opisie nie znaleźliśmy nic do kafelków. Nic straconego: opis trafi do oferty i przeczyta go Ania z naszego zespołu.';
  Object.assign(stan, z);
  if (z.budzet) stan.budzetZOpisu = { budzet: z.budzet, budzetNa: z.budzetNa };
  const co = [];
  if (z.odbiorca) co.push(etykieta(ODBIORCY, z.odbiorca).toLowerCase() + (z.wiek ? ` (${etykieta(WIEK, z.wiek).toLowerCase()})` : ''));
  if (z.akcja) co.push(etykieta(AKCJE, z.akcja).toLowerCase() + (z.rodzajProgow ? `: ${etykieta(RODZAJE_PROGOW, z.rodzajProgow).toLowerCase()}` : ''));
  if (z.progi) co.push(`${z.progi.length} ${odmiana(z.progi.length, 'próg', 'progi', 'progów')} nagród`);
  if (z.osoby) co.push(osob(z.osoby));
  if (z.sztuki) co.push(sztuk(z.sztuki));
  if (z.budzet) co.push(z.budzetNa === 'lacznie' ? `budżet ${kwota(z.budzet)}` : `${kwota(z.budzet)} ${naGlowe()}`);
  if (z.opakowanie) co.push('pudełko');
  for (const [k, t2] of OPCJE) if (z[k]) co.push(t2.toLowerCase());
  return `Z opisu zaznaczyliśmy: ${co.join(', ') || 'kilka szczegółów'}. Sprawdź kafelki i popraw, co trzeba. Liczb, których w opisie nie było, nie zgadujemy.`;
}

/* ── Liczby z odpowiedzi ───────────────────────────────────────────────────────────────────────────── */
const akcja = () => stan.akcja ?? 'pakiety';
const ilosc = (s = stan) => ((s.akcja ?? 'pakiety') === 'jeden' ? s.sztuki : s.osoby);
const budzetNaSzt = (s = stan) => (!s.budzet ? null : s.budzetNa === 'lacznie' ? (ilosc(s) ? s.budzet / ilosc(s) : null) : s.budzet);
const pulaProgow = (s = stan) => (s.progi ?? []).reduce((t, p) => t + (p.ile || 0) * (p.wartosc || 0), 0);
const do3 = () => stan.odbiorca === 'dzieci' && stan.wiek === 'do3';
function budzetLacznie(s = stan) {
  if ((s.akcja ?? 'pakiety') === 'progi') return pulaProgow(s) || null;
  const b = budzetNaSzt(s), n = ilosc(s);
  if (!b || !n) return null;
  return b * n + (s.bogatszy && s.bogatszyOsoby && s.bogatszyBudzet ? s.bogatszyOsoby * Math.max(0, s.bogatszyBudzet - b) : 0);
}
const liczbaZPola = (v) => Number(String(v).replace(/\s|zł/g, '').replace(',', '.'));
/** Komunikat dla pola liczbowego: co dokładnie jest nie tak z tym, co wpisano. */
function bladPola(pole) {
  const v = (surowe[pole] ?? '').trim();
  const jeden = pole === 'sztuki', czego = jeden ? 'sztuk' : dzieci() ? 'dzieci' : 'osób';
  if (pole === 'budzet') {
    if (!v) return stan.budzet ? null : 'Wpisz budżet na osobę albo łącznie, np. 80.';
    const n = liczbaZPola(v);
    if (!Number.isFinite(n)) return `„${v}” to nie kwota. Wpisz liczbę złotych, np. 80 albo 80,50.`;
    if (n < 0) return 'Budżet nie może być ujemny. Wpisz kwotę większą od zera.';
    if (n === 0) return 'Za 0 zł nic nie policzymy. Wpisz kwotę większą od zera.';
    return null;
  }
  if (!v) return ilosc() ? null : jeden ? 'Wpisz, ile sztuk rozdajemy, np. 3000.' : `Wpisz liczbę ${czego}, np. 120.`;
  const n = liczbaZPola(v);
  if (!Number.isFinite(n)) return `„${v}” to nie liczba. Wpisz liczbę ${czego} cyframi, np. 120.`;
  if (n < 0) return `Liczba ${czego} nie może być ujemna.`;
  if (n === 0) return `Liczba ${czego} musi być większa od zera.`;
  if (!Number.isInteger(n)) return `Liczba ${czego} musi być całkowita, bez przecinka.`;
  return null;
}
/** Co brakuje, żeby policzyć warianty (krok 3 nie da się pominąć). */
function braki() {
  const b = [];
  if (akcja() === 'progi') {
    if (!(stan.progi ?? []).some((p) => p.ile > 0 && p.wartosc > 0)) b.push(['progi', 'Dodaj co najmniej jeden próg z liczbą sztuk i wartością nagrody większą od zera.']);
    return b;
  }
  const pole = akcja() === 'jeden' ? 'sztuki' : 'osoby';
  const bl = bladPola(pole) ?? (ilosc() ? null : 'Wpisz liczbę cyframi, np. 120.');
  if (bl) b.push([pole, bl]);
  const bb = bladPola('budzet') ?? (stan.budzet ? null : 'Wpisz budżet na osobę albo łącznie, np. 80.');
  if (bb) b.push(['budzet', bb]);
  return b;
}
/** Budżet z opisu („budżet 3000 zł”) a budżet w polu: obie kwoty łącznie, null gdy się zgadzają albo nie ma czego porównać. */
function rozbieznoscBudzetu() {
  const z = stan.budzetZOpisu, n = ilosc();
  if (!z || !stan.budzet || !n || akcja() === 'progi') return null;
  const zOpisu = z.budzetNa === 'lacznie' ? z.budzet : z.budzet * n, wPolu = stan.budzetNa === 'lacznie' ? stan.budzet : stan.budzet * n;
  return Math.abs(zOpisu - wPolu) < 1 ? null : { zOpisu, wPolu };
}
const pytanieOBudzet = () => `<div id="rozbieznosc-budzetu" aria-live="polite">${trescRozbieznosci()}</div>`;
function trescRozbieznosci() {
  const r = rozbieznoscBudzetu(); if (!r) return '';
  return `<div class="rozbieznosc"><p><strong>W opisie budżet to ${kwota(r.zOpisu)}, w polu ${kwota(r.wPolu)} łącznie.</strong> Którą kwotę liczymy?</p>
    <div class="rozbieznosc-przyciski"><button type="button" class="przycisk drugi maly" data-akcja="budzet-pole">Liczymy ${kwota(r.wPolu)}</button><button type="button" class="przycisk drugi maly" data-akcja="budzet-opis">Wracamy do ${kwota(r.zOpisu)} z opisu</button></div></div>`;
}

/* ── Termin: dni robocze do wręczenia (weekendy i święta ustawowe, z Wigilią od 2025 r.) ─────────────── */
function wielkanoc(rok) { // algorytm Meeusa/Jonesa/Butchera
  const a = rok % 19, b = Math.floor(rok / 100), c = rok % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  return new Date(rok, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1);
}
function swieto(d) {
  const md = `${d.getMonth() + 1}-${d.getDate()}`;
  if (['1-1', '1-6', '5-1', '5-3', '8-15', '11-1', '11-11', '12-24', '12-25', '12-26'].includes(md)) return true;
  const w = wielkanoc(d.getFullYear()), dni = Math.round((d - w) / 864e5);
  return dni === 1 || dni === 60; // poniedziałek wielkanocny, Boże Ciało
}
/** Dni robocze od jutra do dnia wręczenia włącznie. */
function dniRobocze(kiedy) {
  const cel = new Date(`${kiedy}T00:00`), d = new Date(); d.setHours(0, 0, 0, 0);
  let n = 0;
  for (d.setDate(d.getDate() + 1); d <= cel && n < 99; d.setDate(d.getDate() + 1)) if (d.getDay() % 6 && !swieto(d)) n += 1;
  return n;
}
const MIN_DNI = 10; // próg ostrzeżenia, gdy są imiona albo wysyłka (do decyzji Kamila)
function ostrzezenieTerminu(s = stan) {
  if (!s.kiedy) return '';
  const imie = s.imie && !ukryjImie(), wysylka = ['wysylka', 'paczka'].includes(s.dostawa);
  if (!imie && !wysylka) return '';
  const n = dniRobocze(s.kiedy);
  if (n >= MIN_DNI) return '';
  const data = new Date(`${s.kiedy}T00:00`).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' });
  const co = imie && wysylka ? 'Imiona na każdej sztuce i wysyłka potrzebują' : imie ? 'Imiona na każdej sztuce potrzebują' : 'Wysyłka potrzebuje';
  return `Do ${data} ${n === 1 ? 'został' : 'zostały'} ${n} ${odmiana(n, 'dzień roboczy', 'dni robocze', 'dni roboczych')}. ${co} czasu na przygotowanie, więc ten termin jest zagrożony. Zanim zamówisz, zadzwoń do nas, a powiemy, co da się zrobić.`;
}

/* ── Podsumowanie „Szukam: …” ──────────────────────────────────────────────────────────────────────── */
function podsumowanie() {
  const w = [];
  if (stan.odbiorca) w.push(['Dla kogo', etykieta(ODBIORCY, stan.odbiorca) + (stan.odbiorca === 'dzieci' && stan.wiek ? `, ${etykieta(WIEK, stan.wiek)}` : '') + (stan.branza ? ` · ${stan.branza}` : '')]);
  if (stan.akcja) w.push(['Akcja', etykieta(AKCJE, stan.akcja) + (stan.akcja === 'progi' && stan.rodzajProgow ? `: ${etykieta(RODZAJE_PROGOW, stan.rodzajProgow).toLowerCase()}` : '') + (stan.cel ? ` · cel: ${etykieta(CELE, stan.cel).toLowerCase()}` : '')]);
  const a = akcja(), b = budzetNaSzt(), n = ilosc();
  if (a === 'progi' && stan.progi?.length) {
    const ile = stan.progi.reduce((t, p) => t + (p.ile || 0), 0);
    w.push(['Liczby', `${stan.progi.length} ${odmiana(stan.progi.length, 'próg', 'progi', 'progów')}, ${liczbaTxt(ile)} ${odmiana(ile, 'nagroda', 'nagrody', 'nagród')}, pula ${kwota(pulaProgow())} netto`]);
  } else if (a !== 'progi' && (n || b)) {
    const cz = [];
    if (n) cz.push(a === 'jeden' ? sztuk(n) : osob(n));
    if (a === 'pakiety' && stan.wPakiecie) cz.push(stan.wPakiecie === 'dobierz' ? 'liczbę rzeczy w pakiecie dobierzemy sami' : `${stan.wPakiecie} ${odmiana(stan.wPakiecie, 'gadżet', 'gadżety', 'gadżetów')} w pakiecie`);
    const bogatsze = a === 'pakiety' && stan.bogatszy && stan.bogatszyOsoby && stan.bogatszyBudzet > b;
    if (b) cz.push(`do ${kwota(Math.round(b * 100) / 100)} ${a === 'jeden' ? 'za sztukę' : naGlowe()}${n ? ` (łącznie ${kwota(Math.round(budzetLacznie()))}${bogatsze ? ' z bogatszymi zestawami' : ''})` : ''}`);
    if (a === 'vip' ? stan.opakowanie !== false : stan.opakowanie) cz.push('w pudełku');
    if (stan.bogatszy && stan.bogatszyOsoby) cz.push(`bogatszy zestaw dla ${osob(stan.bogatszyOsoby)}`);
    w.push(['Liczby', cz.join(', ')]);
  }
  const szcz = [];
  if (stan.kiedy) szcz.push(`na ${new Date(stan.kiedy).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' })}`);
  if (stan.dostawa) szcz.push(etykieta(DOSTAWA, stan.dostawa).toLowerCase());
  for (const [k, t] of OPCJE) if (stan[k] && !(k === 'imie' && ukryjImie())) szcz.push(t.toLowerCase());
  if (stan.unikac) szcz.push(`do pominięcia: ${stan.unikac}`);
  if (szcz.length) w.push(['Szczegóły', szcz.join(', ')]);
  return w;
}
const ukryjImie = () => (akcja() === 'progi' ? (stan.progi ?? []).some((p) => p.ile > 1000) : (ilosc() ?? 0) > 1000);
function rysujPodsumowanie() {
  const el = $('#szukam'); if (!el) return;
  const w = podsumowanie();
  el.innerHTML = `<h2 class="h3">Szukam</h2>${w.length ? `<dl>${w.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : '<p class="meta">Na razie pusto. Zaznacz pierwszy kafelek, a tu zobaczysz, co już wiemy o akcji.</p>'}
    ${stan.opis ? `<p class="szukam-opis"><span class="meta">Twój opis:</span> „${esc(stan.opis)}”</p>` : ''}`;
}

/* ── Elementy formularza ───────────────────────────────────────────────────────────────────────────── */
const kafle = (klucz, lista, klasa = '') => `<div class="kafle ${klasa}">${lista.map(([v, t, o]) => `<button type="button" class="kafel" data-k="${klucz}" data-v="${v}" aria-pressed="${stan[klucz] === v}"><span class="kafel-tytul">${esc(t)}</span>${o ? `<span class="kafel-opis">${esc(o)}</span>` : ''}</button>`).join('')}</div>`;
const chipy = (klucz, lista) => `<div class="opcje">${lista.map(([v, t]) => `<button type="button" class="opcja" data-k="${klucz}" data-v="${v}" aria-pressed="${String(stan[klucz]) === String(v)}">${esc(t)}</button>`).join('')}</div>`;
const przelacznik = (klucz, t, opis = '') => `<button type="button" class="opcja" data-przelacz="${klucz}" aria-pressed="${!!stan[klucz]}">${esc(t)}${opis ? `<small>${esc(opis)}</small>` : ''}</button>`;
const pytanie = (id, tytul, srodek, opis = '') => `<fieldset class="pytanie" id="${id}"><legend>${tytul}</legend>${opis ? `<p class="meta pytanie-opis">${opis}</p>` : ''}${srodek}</fieldset>`;
const pole = (id, etyk, { wartosc = '', placeholder = '', typ = 'text', tryb = 'numeric', opis = '' } = {}) => `<div class="pole"><label for="p-${id}">${etyk}</label>
  <input id="p-${id}" data-pole="${id}" type="${typ}" inputmode="${tryb}" value="${esc(surowe[id] ?? wartosc ?? '')}" placeholder="${esc(placeholder)}"${opis ? ` aria-describedby="o-${id}"` : ''} autocomplete="off">
  ${opis ? `<p class="meta" id="o-${id}">${opis}</p>` : ''}<p class="blad" id="b-${id}" aria-live="polite"></p></div>`;
function poleBudzetu(naCo) {
  return `<div class="pole"><label for="p-budzet">Budżet netto</label>
    <div class="pole-z-jednostka"><input id="p-budzet" data-pole="budzet" inputmode="decimal" value="${esc(surowe.budzet ?? stan.budzet ?? '')}" placeholder="np. ${naCo === 'za sztukę' ? '5' : '250'}" aria-describedby="o-budzet" autocomplete="off">
    <select data-pole="budzetNa" aria-label="Jak liczony jest budżet"><option value="sztuka"${stan.budzetNa !== 'lacznie' ? ' selected' : ''}>zł ${naCo}</option><option value="lacznie"${stan.budzetNa === 'lacznie' ? ' selected' : ''}>zł łącznie</option></select></div>
    <p class="meta" id="o-budzet" aria-live="polite">${przeliczBudzet()}</p><p class="blad" id="b-budzet" aria-live="polite"></p></div>`;
}
function przeliczBudzet() {
  const n = ilosc(), b = stan.budzet;
  if (!b || !n) return 'Wpisz jedną kwotę, drugą policzymy sami.';
  return stan.budzetNa === 'lacznie' ? `To ok. ${kwota(Math.round((b / n) * 100) / 100)} ${akcja() === 'jeden' ? 'za sztukę' : naGlowe()}.` : `To ${kwota(Math.round(b * n * 100) / 100)} łącznie.`;
}

/* ── Notki o formalnościach (§7: sygnalizujemy, nie doradzamy) ──────────────────────────────────────── */
const ZASTRZEZENIE = 'To sygnał, nie porada prawna ani podatkowa. Decyzję podejmij z prawnikiem albo księgowym.';
// Przepisy sprawdzone 19.12.2026 w tekstach jednolitych z api.sejm.gov.pl (ELI): ustawa o grach hazardowych Dz.U. 2025 poz. 595
// (art. 40 ust. 2, art. 69 ust. 1 pkt 5, art. 71 ust. 1), ustawa o PIT Dz.U. 2026 poz. 592 (art. 12 ust. 1, art. 21 ust. 1
// pkt 6a, 68 i 68a, art. 30 ust. 1 pkt 2), ustawa o VAT Dz.U. 2026 poz. 1263 (art. 7 ust. 2–4).
const ileProgowPonad = (s, prog) => (s.progi ?? []).filter((p) => Number(p.wartosc) > prog).length;
const ponadTxt = (n, prog) => (!n ? '' : n === 1 ? ` Jeden z Twoich progów przekracza ${kwota(prog)}.` : ` ${n} z Twoich progów ${odmiana(n, 'przekracza', 'przekraczają', 'przekracza')} ${kwota(prog)}.`);
/** Notki o formalnościach. `tylkoForma` – w kroku 2 bez notek podatkowych (te zależą od wartości nagród z kroku 3). */
function notkiFormalne(s = stan, { tylkoForma = false } = {}) {
  const n = [];
  const a = s.akcja ?? 'pakiety';
  if (a === 'progi') {
    const r = s.rodzajProgow;
    if (r === 'loteria') {
      n.push(['Loteria promocyjna wymaga zezwolenia', 'Loterię promocyjną urządza się na podstawie zezwolenia (ustawa o grach hazardowych). Urząd ma na decyzję do 2 miesięcy (art. 40 ust. 2), więc start akcji ustaw z zapasem. Samo zezwolenie co do zasady kosztuje 10% wartości puli nagród, ale nie mniej niż połowę kwoty bazowej (art. 69 ust. 1 pkt 5). To opłata za zezwolenie, nie podatek od gier: loterie promocyjne ustawa z tego podatku wyłącza (art. 71 ust. 1). Wysokość opłaty potwierdź z prawnikiem.']);
      if (!tylkoForma) n.push(['Wygrana w loterii ma własny próg zwolnienia z PIT', `Wygrane w loterii promocyjnej są co do zasady zwolnione z PIT, jeśli jednorazowa wartość wygranej nie przekracza 2280 zł (art. 21 ust. 1 pkt 6a ustawy o PIT).${ponadTxt(ileProgowPonad(s, 2280), 2280)} Od wyższej wygranej płatnik co do zasady pobiera 10% zryczałtowanego podatku (art. 30 ust. 1 pkt 2). Obowiązki płatnika sprawdź z księgowym.`]);
    }
    if (r === 'konkurs') n.push(['Konkurs bez losowania zwykle nie wymaga zezwolenia', 'Konkurs, w którym wygrywa najlepsza odpowiedź, co do zasady nie wymaga zezwolenia. Uwaga na losowanie na dowolnym etapie: może zrobić z konkursu loterię.']);
    if (r === 'zakupy' || r === 'lojalnosc') n.push(['Nagrody za zakupy to zwykle sprzedaż premiowa', 'Sprzedaż premiowa (nagroda za zakup) co do zasady nie wymaga zezwolenia. Jeśli nagrody zaczniesz losować, akcja może stać się loterią promocyjną, a wtedy zezwolenie jest potrzebne.']);
    if (r === 'motywacja') n.push(['Nagrody dla sprzedawców partnera', 'Opodatkowanie nagród dla pracowników partnera zależy od tego, kto i na jakiej podstawie je wydaje. Zanim ustalisz progi, porozmawiaj z księgowym.']);
    if (!tylkoForma && r !== 'loteria' && r !== 'motywacja') {
      n.push(['Nagroda do 2000 zł może być zwolniona z PIT', `Co do zasady zwolnione są nagrody ze sprzedaży premiowej oraz wygrane w konkursach organizowanych przez media i w konkursach z dziedziny nauki, kultury, sztuki, dziennikarstwa i sportu, jeśli jednorazowa wartość nagrody nie przekracza 2000 zł (art. 21 ust. 1 pkt 68 ustawy o PIT). Nagroda ze sprzedaży premiowej, którą zwycięzca dostaje w związku ze swoją działalnością gospodarczą, tego zwolnienia nie ma.${ponadTxt(ileProgowPonad(s, 2000), 2000)} Czy zwolnienie obejmie Twoją akcję, sprawdź z księgowym.`]);
    }
  }
  if (tylkoForma) return n;
  if (s.odbiorca === 'pracownicy' && a !== 'progi') n.push(['Prezent od pracodawcy to przychód pracownika', 'Co do zasady wartość prezentu od pracodawcy jest przychodem pracownika ze stosunku pracy, bez względu na to, z czego firma go finansuje (art. 12 ust. 1 ustawy o PIT). Wyjątki zależą m.in. od źródła i wartości, np. przy zakładowym funduszu świadczeń socjalnych. Zapytaj księgowego, zanim zamówisz.']);
  if (s.odbiorca === 'sprzedawcy' && a !== 'progi') n.push(['Upominki dla sprzedawców partnera', 'To nie Twoi pracownicy, więc reguły dla upominków pracowniczych ich nie dotyczą. Upominek reklamowy o jednorazowej wartości do 200 zł może być u nich zwolniony z PIT, o ile nie łączy ich z Twoją firmą umowa o pracę ani umowa cywilnoprawna (art. 21 ust. 1 pkt 68a ustawy o PIT). Droższe upominki i sposób rozliczenia sprawdź z księgowym.']);
  // upominek dla osób spoza firmy (nie dla własnych pracowników i nie dla sprzedawców partnera – oni mają swoje notki)
  if ((a === 'vip' && !['pracownicy', 'sprzedawcy', 'dzieci'].includes(s.odbiorca)) || (['vip', 'kontrahenci'].includes(s.odbiorca) && a !== 'progi')) {
    const b = budzetNaSzt(s);
    n.push(['Upominek dla kontrahenta a VAT i PIT', `${s.odbiorca === 'vip' ? 'Dotyczy gości spoza firmy. ' : ''}Przekazanie prezentu co do zasady podlega VAT. Wyjątek to prezenty o małej wartości: do 100 zł netto łącznie dla jednej osoby w roku, jeśli prowadzisz ewidencję obdarowanych, albo do 20 zł netto za sztukę bez ewidencji (art. 7 ust. 3 i 4 ustawy o VAT). U obdarowanego upominek reklamowy do 200 zł może być zwolniony z PIT (art. 21 ust. 1 pkt 68a ustawy o PIT).${b ? ` Przy ${kwota(Math.round(b * 100) / 100)} na osobę oba progi są do sprawdzenia z księgową.` : ' Oba progi są do sprawdzenia z księgową.'}`]);
  }
  return n;
}
const rysujNotki = (n) => (n.length ? `<aside class="notki-formalne" aria-labelledby="h-formalne"><h2 class="h3" id="h-formalne">Formalności do sprawdzenia</h2>
  ${n.map(([t, x]) => `<div class="notka-formalna"><strong>${esc(t)}</strong><p>${esc(x)}</p></div>`).join('')}<p class="meta">${ZASTRZEZENIE}</p></aside>` : '');

/* ── Kroki ─────────────────────────────────────────────────────────────────────────────────────────── */
const pasekWznowienia = () => (wznowiony ? `<div class="wznowienie" role="status"><p>Wracasz do rozpoczętego wywiadu. Odpowiedzi zostały na swoich miejscach.</p>
  <button type="button" class="przycisk drugi" data-akcja="od-nowa">Zacznij od nowa</button></div>` : '');
function krok1() {
  return `${pytanie('q-opis', 'Opisz akcję po swojemu <span class="meta">(nieobowiązkowo)</span>', `
    <textarea id="p-opis" data-pole="opis" rows="3" placeholder="np. Loteria dla klientów stacji paliw: 100 nagród po 1000 zł, 500 po 500 zł, 5000 po 100 zł i 10 000 po 30 zł">${esc(stan.opis ?? '')}</textarea>
    <div class="opis-akcje"><button type="button" class="przycisk drugi" data-akcja="czytaj-opis">Zaznacz kafelki z opisu</button>
    <span class="meta">Opis i tak trafi do oferty. Kafelki wystarczą, pisać nie trzeba.</span></div>
    <p class="komunikat-opisu" id="komunikat-opisu" role="status">${komunikatOpisu ? esc(komunikatOpisu) : ''}</p>
    <p class="przyklady przyklady-wywiad"><span class="meta">Albo zobacz gotowy przykład:</span> ${PRZYKLADY.map((p) => `<a class="zeton" href="asystent.html?przyklad=${p.id}">${esc(p.etykieta)}</a>`).join('')}</p>`)}
  ${pytanie('q-odbiorca', 'Dla kogo jest ta akcja?', kafle('odbiorca', ODBIORCY), 'Najważniejsze pytanie. Dzieciom proponujemy co innego niż zarządowi, a gościom targów co innego niż uczestnikom szkolenia za 10 tysięcy.')}
  ${stan.odbiorca === 'dzieci' ? pytanie('q-wiek', 'Ile lat mają dzieci?', kafle('wiek', WIEK, 'kafle-waskie'), 'Od wieku zależy, co w ogóle pokażemy. Dla dzieci do 3 lat warianty układa Ania z naszego zespołu.') : ''}
  <details class="pytanie-dodatkowe"${stan.branza ? ' open' : ''}><summary>Branża odbiorcy <span class="meta">(nieobowiązkowo${stan.branza ? `: ${esc(stan.branza)}` : ''})</span></summary>
    ${chipy('branza', BRANZE.map((b) => [b, b]))}<p class="meta">Trafi do oferty, żeby opiekun wiedział, z kim rozmawia.</p></details>`;
}
function krok2() {
  return `${pytanie('q-akcja', 'Jaka to akcja?', kafle('akcja', AKCJE))}
  ${stan.akcja === 'progi' ? pytanie('q-rodzaj', 'Jak przyznajesz nagrody?', kafle('rodzajProgow', RODZAJE_PROGOW), 'Od formy akcji zależą formalności. Po wyborze pokażemy krótką notkę.') + rysujNotki(notkiFormalne(stan, { tylkoForma: true })) : ''}
  ${pytanie('q-cel', 'Po co ta akcja? <span class="meta">(nieobowiązkowo)</span>', chipy('cel', CELE))}`;
}
function krok3() {
  const a = akcja();
  const uwaga = (stan.akcja ? '' : '<p class="uwaga">Krok 2 został bez odpowiedzi, więc liczymy pakiety. Wrócisz tam jednym kliknięciem w pasku kroków.</p>') + pytanieOBudzet();
  if (a === 'progi') {
    const progi = stan.progi?.length ? stan.progi : [{ nazwa: '', ile: '', wartosc: '' }];
    return `${uwaga}${pytanie('q-progi', 'Progi nagród', `
      <div class="tabela-progow" role="table" aria-label="Progi nagród">
        <div class="tp-wiersz tp-glowa" role="row"><span role="columnheader">Nazwa <span class="meta">(nieobowiązkowo)</span></span><span role="columnheader">Ile sztuk</span><span role="columnheader">Wartość 1 szt. netto</span><span role="columnheader">Razem</span><span role="columnheader"><span class="ukryte">Usuń</span></span></div>
        ${progi.map((p, i) => `<div class="tp-wiersz" role="row">
          <span role="cell"><span class="tp-etykieta" aria-hidden="true">Nazwa progu</span><input data-prog="${i}" data-pp="nazwa" value="${esc(p.nazwa ?? '')}" aria-label="Próg ${i + 1}: nazwa" placeholder="np. Nagroda główna" autocomplete="off"></span>
          <span role="cell"><span class="tp-etykieta" aria-hidden="true">Ile sztuk</span><input data-prog="${i}" data-pp="ile" inputmode="numeric" value="${esc(p.ile ?? '')}" aria-label="Próg ${i + 1}: ile sztuk" placeholder="szt." autocomplete="off"></span>
          <span role="cell"><span class="tp-etykieta" aria-hidden="true">Wartość 1 szt. (zł)</span><input data-prog="${i}" data-pp="wartosc" inputmode="decimal" value="${esc(p.wartosc ?? '')}" aria-label="Próg ${i + 1}: wartość jednej sztuki w zł netto" placeholder="zł" autocomplete="off"></span>
          <span role="cell" class="tp-razem liczba" data-razem="${i}">${p.ile && p.wartosc ? kwota(p.ile * p.wartosc) : '–'}</span>
          <span role="cell"><button type="button" class="tp-usun" data-akcja="usun-prog" data-i="${i}" aria-label="Usuń próg ${i + 1}"${progi.length < 2 ? ' disabled' : ''}>×</button></span></div>`).join('')}
      </div>
      <div class="tp-akcje"><button type="button" class="przycisk drugi" data-akcja="dodaj-prog">Dodaj próg</button>
        <button type="button" class="link-przycisk" data-akcja="przyklad-progow">Wstaw przykład: 4 progi, 15 600 nagród</button></div>
      <p class="suma-progow liczba" id="suma-progow" aria-live="polite">${sumaProgowTxt()}</p><p class="blad" id="b-progi" aria-live="polite"></p>`, 'Wpisz dowolne wartości. Każdy próg dostanie nagrodę z innej kategorii.')}`;
  }
  if (a === 'jeden') return `${uwaga}${pytanie('q-liczby', 'Ile sztuk i za ile?', `<div class="pola-liczb">${pole('sztuki', 'Ile sztuk', { wartosc: stan.sztuki, placeholder: 'np. 3000' })}${poleBudzetu('za sztukę')}</div>`)}`;
  if (a === 'vip') return `${uwaga}${pytanie('q-liczby', 'Dla ilu osób i za ile?', `<div class="pola-liczb">${pole('osoby', 'Ile osób', { wartosc: stan.osoby, placeholder: 'np. 50' })}${poleBudzetu('na osobę')}</div>`)}
    ${pytanie('q-pudelko', 'Opakowanie prezentowe', chipy('opakowanie', [[true, 'Tak, w pudełku'], [false, 'Nie trzeba']]), 'Pudełko z nadrukiem liczymy w budżecie na osobę.')}`;
  return `${uwaga}${pytanie('q-liczby', dzieci() ? 'Ile dzieci, ile rzeczy, jaki budżet?' : 'Ile osób, ile rzeczy, jaki budżet?', `<div class="pola-liczb">${pole('osoby', dzieci() ? 'Ile dzieci' : 'Ile osób', { wartosc: stan.osoby, placeholder: 'np. 120' })}${poleBudzetu(naGlowe())}</div>
      <div class="wybor"><span id="l-wpak">Ile gadżetów w pakiecie</span><div role="group" aria-labelledby="l-wpak">${chipy('wPakiecie', [[2, '2'], [3, '3'], [4, '4'], [5, '5'], ['dobierz', 'Dobierzcie za mnie']])}</div></div>
      <div class="wybor"><span>Dodatki</span><div class="opcje">${przelacznik('opakowanie', 'W pudełku prezentowym', 'Pudełko z nadrukiem, liczone w budżecie')}${przelacznik('bogatszy', 'Bogatszy zestaw dla najważniejszych osób', 'Ten sam pakiet plus jedna albo dwie droższe rzeczy')}</div></div>
      ${stan.bogatszy ? `<div class="pola-liczb">${pole('bogatszyOsoby', 'Ile najważniejszych osób', { wartosc: stan.bogatszyOsoby, placeholder: 'np. 50', opis: 'Wliczone w liczbę osób wyżej.' })}${pole('bogatszyBudzet', 'Budżet na ich pakiet (zł netto)', { wartosc: stan.bogatszyBudzet, placeholder: 'np. 450', tryb: 'decimal' })}</div>` : ''}`)}`;
}
const sumaProgowTxt = () => { const p = pulaProgow(), n = (stan.progi ?? []).reduce((t, x) => t + (Number(x.ile) || 0), 0); return p ? `Pula nagród: <strong>${kwota(p)} netto</strong> · ${liczbaTxt(n)} ${odmiana(n, 'nagroda', 'nagrody', 'nagród')}` : 'Pula nagród policzy się sama, gdy wpiszesz liczby.'; };
function krok4() {
  const loteria = akcja() === 'progi' && stan.rodzajProgow === 'loteria';
  const dzis = new Date().toISOString().slice(0, 10);
  return `${pytanie('q-kiedy', 'Na kiedy?', `<div class="pole pole-data"><label for="p-kiedy">Data wręczenia</label><input id="p-kiedy" type="date" data-pole="kiedy" min="${dzis}" value="${esc(stan.kiedy ?? '')}"></div>
      ${loteria ? '<p class="uwaga"><strong>Przy loterii termin dyktuje urząd.</strong> Według ustawy na decyzję o zezwoleniu ma do 2 miesięcy od złożenia wniosku.</p>' : ''}
      <p class="uwaga ostrzezenie-terminu" id="ostrzezenie-terminu" role="status">${esc(ostrzezenieTerminu())}</p>`, 'Z datą sprawdzimy u producentów, czy nadruk zdąży. Odpowiedź dostaniesz razem z ofertą.')}
  ${pytanie('q-dostawa', 'Jak trafi do odbiorcy?', kafle('dostawa', DOSTAWA, 'kafle-waskie'), 'Do paczki nie dobieramy szkła ani ceramiki, a na stoisko nic dużego.')}
  ${pytanie('q-opcje', 'Coś jeszcze? <span class="meta">(nieobowiązkowo)</span>', `<div class="opcje">${OPCJE.filter(([k]) => !(k === 'imie' && ukryjImie())).map(([k, t]) => przelacznik(k, t)).join('')}</div>
      ${ukryjImie() ? '<p class="meta">Przy ponad 1000 sztuk imion nie proponujemy: każda sztuka to osobny projekt do druku i osobna paczka do posortowania.</p>' : ''}`)}
  ${pytanie('q-logo', 'Logo', `<div id="logo-pole" class="logo-pole"></div><div id="logo-pytanie"></div>`, 'Od liczby kolorów zależy technika i cena nadruku. Plik zostaje w Twojej przeglądarce.')}
  <div class="pole"><label for="p-unikac">Czego unikać? <span class="meta">(nieobowiązkowo)</span></label><input id="p-unikac" data-pole="unikac" value="${esc(stan.unikac ?? '')}" placeholder="np. plastik, kubki" autocomplete="off"></div>`;
}

/* ── Logo w kroku 4 (wspólne ze sceną i kartami: sessionStorage „pd-logo”) ──────────────────────────── */
const ikonaWgraj = '<svg class="ikona" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0-4 4m4-4 4 4M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3"/></svg>';
let analiza = null;
async function rysujLogo() {
  const el = $('#logo-pole'); if (!el) return;
  const src = sessionStorage.getItem(LOGO);
  el.innerHTML = src
    ? `<div class="logo-wgrane"><img src="${src}" alt="Wgrane logo"><span class="meta" id="logo-kolory">Sprawdzamy kolory…</span><label class="link-przycisk">Zmień<input type="file" accept="image/png,image/svg+xml,image/jpeg,image/webp" class="ukryte"></label></div>`
    : `<label class="przycisk drugi wgraj" tabindex="0">${ikonaWgraj}<span>Wgraj logo</span><input type="file" accept="image/png,image/svg+xml,image/jpeg,image/webp" class="ukryte" tabindex="-1"></label><p class="meta">Bez logo policzymy nadruk w 1 kolorze.</p>`;
  if (!src) { analiza = null; rysujPytanieLogo(); return; }
  try { analiza = await koloryLogo(src); } catch { analiza = null; }
  const k = $('#logo-kolory'); if (!k) return;
  k.innerHTML = !analiza ? 'Kolory sprawdzi nasz grafik.' : analiza.wiele ? 'Wiele kolorów lub przejścia tonalne'
    : `${analiza.kolory.map((c) => `<span class="barwa" style="background:${c}"></span>`).join('')} ${analiza.kolory.length} ${odmiana(analiza.kolory.length, 'kolor', 'kolory', 'kolorów')}`;
  rysujPytanieLogo();
}
function rysujPytanieLogo() {
  const el = $('#logo-pytanie'); if (!el) return;
  const n = analiza?.kolory.length ?? 0;
  el.innerHTML = analiza && (analiza.wiele || n > 1) ? `<div class="wybor"><span id="l-kolory">Jak ma wyglądać nadruk logo?</span><div role="group" aria-labelledby="l-kolory">${chipy('kolory', [['pelne', analiza.wiele ? 'W pełnych kolorach' : `We wszystkich kolorach logo (${n})`], ['jeden', 'Wersja jednokolorowa jest OK'], ['doradzcie', 'Nie wiem, doradźcie']])}</div>
    <p class="meta">Warianty liczymy z nadrukiem w 1 kolorze. Pełne kolory wycenimy w ofercie, zwykle wychodzą drożej.</p></div>` : '';
}
tresc.addEventListener('change', (e) => {
  if (e.target.type !== 'file') return;
  const f = e.target.files?.[0]; if (!f) return;
  if (f.size > 2_000_000) { notkaMakiety('Plik ma ponad 2 MB. Wgraj mniejszy albo dołącz logo do zapytania.'); return; }
  const r = new FileReader();
  r.onload = () => zapiszLogo(r.result);
  r.readAsDataURL(f);
});
tresc.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.wgraj')) { e.preventDefault(); e.target.querySelector('input').click(); } });
addEventListener('pd-logo', () => rysujLogo());

/* ── Warianty: składane z odpowiedzi (assets/asystent-dobor.js) ────────────────────────────────────── */
// Zamiany z „Pokaż inne” pamiętamy w stanie, ale tylko dla tych samych odpowiedzi: zmiana odpowiedzi = nowe warianty.
const podpis = () => JSON.stringify(Object.fromEntries(Object.entries(stan).filter(([k]) => !POMOCNICZE.includes(k)).sort()));
function wyniki() {
  if (stan.zamianyDla !== podpis()) { stan.zamiany = {}; stan.zamianyDla = podpis(); zapisz(); }
  return DOB.warianty(stan, { n: ilosc(), budzetNaOsobe: budzetNaSzt() });
}
const procent = (w) => (w.budzet ? Math.round((w.suma / w.budzet) * 100) : null);
const pozycjeW = (w) => w.grupy.flatMap((g) => g.pozycje);
const glowna = (w) => w.grupy[0];
/** Ile kosztuje główna grupa na osobę (pakiet, upominek) albo sztuka (jeden gadżet). */
const naJednostke = (w) => (glowna(w)?.pozycje ?? []).reduce((t, x) => t + x.c, 0);
const jednostka = () => (akcja() === 'jeden' ? 'za sztukę' : naGlowe());
const ponizejMin = (w) => pozycjeW(w).some((x) => x.ilosc < MIN_NAKLAD);
const odTxt = (w) => (ponizejMin(w) ? 'od ' : '');

const LICZEBNIKI = { 2: 'Dwie', 3: 'Trzy', 4: 'Cztery', 5: 'Pięć' };
const NAZWY_RODZIN_B = { ...NAZWY_RODZIN, pudelko: 'pudełka', deska: 'deski', zegar: 'zegary', zestaw: 'zestawy upominkowe', kosmetyczka: 'kosmetyczki', podroz_akc: 'akcesoria podróżne',
  auto: 'akcesoria samochodowe', narzedzia: 'narzędzia', grill: 'grille', piknik: 'zestawy piknikowe', pluszak: 'maskotki', karteczki: 'karteczki' };
const nazwaRodziny = (r) => (r === 'pisanie' && dzieci() && stan.wiek !== '8-14' ? 'ołówki' : NAZWY_RODZIN_B[r] ?? 'drobiazgi'); // r – rodzina z asystent-dobor.js (DOB.rodzina)
const duza = (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : t);
let zamianaTeraz = null; // ostatnia podmiana z „Pokaż inne”: komunikat w karcie, przy podmienionej rzeczy
let dublNazwy = new Set(); // nazwy, które na ekranie mają dwa różne produkty – przy nich pokazujemy kod

/** Uczciwe zdanie, gdy na „efekt wow” nie starcza (asystent-dobor.js, WOW_MIN). */
function wowSlabyTxt(W, jest) {
  const s = slaby(W), k = kwota(Math.round(s.B) / 100);
  const gdzie = s.jednostka === 'sztuka' ? `Przy ${k} za sztukę` : s.jednostka === 'pakiet' ? `Przy ${k} ${naGlowe()}` : `Przy nagrodach do ${k}`;
  let t = `${gdzie} efektu wow nie będzie.`;
  if (s.teraz?.length && s.teraz.length <= 3) t += ` W tej kwocie katalog ma ${wyliczenie(s.teraz.map(nazwaRodziny))}${jest ? '' : ', a te są już w Pewniaku i w Najtaniej'}.`;
  if (jest && W.warianty.wow.suma <= W.warianty.wow.budzet) t += s.jednostka === 'pakiet' ? ' Tu jest najbogatszy pakiet, który mieści się w budżecie.' : ' Tu jest najdroższa rzecz, która mieści się w budżecie.';
  if (s.dalej) t += ` Od ${kwota(s.dalej.cena / 100)} za sztukę dochodzą ${wyliczenie(s.dalej.rodziny.map(nazwaRodziny))}.`;
  return t;
}

/** Opis pod sumą wariantu. Stany i termin mówi raz nagłówek wyników, więc tu ich nie powtarzamy. */
function opisWariantu(rd, W) {
  const w = W.warianty[rd], p = W.warianty.pewniak, uz = procent(w), progi = akcja() === 'progi';
  if (rd === 'wow' && slaby(W)) return wowSlabyTxt(W, pozycjeW(w).length > 0);
  const czego = progi ? 'puli' : 'budżetu', zostaje = w.budzet - w.suma;
  const ponad = zostaje < 0 ? ` Przekracza ${progi ? 'pulę' : 'budżet'} o ${zl(-zostaje / 100)}.` : '';
  const roznica = progi ? Math.abs(w.suma - p.suma) : Math.abs(naJednostke(w) - naJednostke(p));
  const roznicaTxt = progi ? zl(roznica / 100) : `${zl(roznica / 100)} ${jednostka()}`;
  const rzeczy = pozycjeW(w).filter((x) => x.slot !== 'opakowanie'); // „rzeczy” liczymy jak w pytaniu, bez pudełka
  if (rd === 'pewniak') {
    const best = rzeczy.filter((x) => P[x.kod].bs).length, n = rzeczy.length;
    const ile = (x) => ({ 2: 'dwie', 3: 'trzy', 4: 'cztery', 5: 'pięć' })[x] ?? x, zIlu = (x) => ({ 2: 'dwóch', 3: 'trzech', 4: 'czterech', 5: 'pięciu' })[x] ?? x;
    const bestTxt = !best ? '' : n === 1 ? ' To bestseller katalogu.' : best === n ? ` Wszystkie ${ile(n)} rzeczy to bestsellery katalogu.`
      : best === 1 ? ` Jedna z ${zIlu(n)} rzeczy to bestseller katalogu.` : ` ${duza(String(ile(best)))} z ${zIlu(n)} rzeczy to bestsellery katalogu.`;
    return `${uz}% ${czego}.${ponad}${bestTxt}`;
  }
  if (rd === 'wow') {
    // „prawie wszystko” tylko przy małej reszcie: do 3% i do 500 zł (próg do decyzji Kamila)
    const malo = zostaje >= 0 && zostaje <= Math.min(0.03 * w.budzet, 50000);
    const glowne = rzeczy, hero = [...glowne].sort((a, b) => b.wartosc - a.wartosc)[0];
    return [`${uz}% ${czego}${malo && zostaje > 0 ? `, zostaje tylko ${zl(zostaje / 100)}` : ''}.${ponad}`,
      roznica > 0 && w.suma > p.suma ? `O ${roznicaTxt} więcej niż Pewniak.` : '',
      hero && !progi && glowne.length > 1 ? `Najwięcej z tej kwoty idzie na „${P[hero.kod].n}”.` : ''].filter(Boolean).join(' ');
  }
  return [`${uz}% ${czego}.${ponad}`, roznica === 0 ? 'Tyle co Pewniak.' : `O ${roznicaTxt} ${w.suma < p.suma ? 'mniej' : 'więcej'} niż Pewniak.`,
    zostaje > 0 ? `W ${progi ? 'puli' : 'budżecie'} zostaje ${zl(zostaje / 100)}.` : ''].filter(Boolean).join(' ');
}

function zdjecie(kod, w = 88) { const p = P[kod]; return `<span class="miniatura" style="--barwa:${p.b ?? 'transparent'}">${p.z ? `<img src="${esc(p.z)}" alt="" loading="lazy" width="${w}" height="${w}">` : ''}</span>`; }
const opisZnakowania = (x) => (x.grawerUzyty ? 'grawer' : !x.t ? 'nadruk, 1 kolor' : /grawer/i.test(x.t) ? malaLitera(x.t) : `${malaLitera(x.t)}, 1 kolor`);
const naglowekGrupy = (g, w) => (g.wartosc ? `${sztuk(g.ilosc)} po ${kwota(g.wartosc)}` : g.naOsobe ? `${osob(g.ilosc)} · ${odTxt(w)}${zlg(g.pozycje.reduce((t, x) => t + x.c, 0))} ${naGlowe()}` : sztuk(g.ilosc));

function pozycjaHtml(x, w) {
  const p = P[x.kod];
  return `<li class="poz-wariantu">${zdjecie(x.kod)}
    <div class="poz-tresc"><a class="poz-nazwa" href="produkt.html?k=${esc(x.kod)}">${esc(p.n)}</a>${dublNazwy.has(p.n) ? `<span class="meta">kod ${esc(x.kod)}</span>` : ''}
      <span class="poz-liczby liczba">${sztuk(x.ilosc)} × ${odTxt(w)}${zlg(x.c)}</span></div>
    <span class="poz-wartosc liczba">${odTxt(w)}${zl(x.wartosc / 100)}</span></li>`;
}
function szczegolHtml(rd, g, x, w) {
  const p = P[x.kod], brak = p.s < x.ilosc;
  const inne = (x.inne ?? []).filter((k) => P[k]);
  const idInne = `inne-${rd}-${g.id}-${x.slot}`;
  const teraz = zamianaTeraz && zamianaTeraz.wariant === rd && zamianaTeraz.grupa === g.id && zamianaTeraz.slot === x.slot;
  return `<li class="szczegol">
    <strong class="szczegol-nazwa">${esc(p.n)}</strong>
    ${teraz ? `<p class="status-zamiany" role="status" tabindex="-1">Podmienione. Suma wariantu to teraz ${odTxt(w)}${zl(w.suma / 100)}.</p>` : ''}
    ${x.dlaczego ? `<p class="dlaczego">${esc(x.dlaczego)}</p>` : ''}
    <p class="meta">${opisZnakowania(x)}${p.m ? ` · ${esc(p.m)}` : ''}${x.grawerBrak ? ' · grawerować się nie da, będzie nadruk' : ''}</p>
    <p class="${brak ? 'stan-brak' : 'stan-ok'}">${brak ? `Na stanie ${liczbaTxt(p.s)} z ${sztuk(x.ilosc)} w jednym wariancie kolorystycznym.` : `Na stanie ${sztuk(p.s)} w jednym wariancie kolorystycznym.`}</p>
    ${inne.length ? `<button type="button" class="link-przycisk" aria-expanded="false" aria-controls="${idInne}" data-akcja="pokaz-inne">Pokaż inne (${inne.length})</button>
      <ul class="inne-lista" id="${idInne}" hidden>${inne.map((k) => {
        const c = DOB.cena(k, x.ilosc, x.grawerUzyty);
        const roznica = c ? c.c - x.c : null, nowaSuma = c ? w.suma - x.wartosc + c.c * x.ilosc : null;
        const roznicaTxt = roznica == null ? '' : roznica === 0 ? ' · ta sama cena' : ` · ${roznica > 0 ? '+' : '−'}${zl(Math.abs(roznica) / 100)}`;
        return `<li>${zdjecie(k, 48)}<span><span class="inne-nazwa">${esc(P[k].n)}</span><span class="meta liczba">${zlg(c?.c)} za szt.${roznicaTxt}${nowaSuma != null && nowaSuma > w.budzet && w.suma <= w.budzet ? ' · ponad budżet' : ''}</span></span>
        <button type="button" class="przycisk drugi maly" data-akcja="zamien" data-wariant="${rd}" data-grupa="${g.id}" data-slot="${x.slot}" data-kod="${esc(k)}" aria-label="Wybierz: ${esc(P[k].n)}">Wybierz</button></li>`;
      }).join('')}</ul>` : ''}
  </li>`;
}
/** Stopka karty: tylko to, co dotyczy tego wariantu (braki na magazynie, pudełko). Wspólne rzeczy mówi raz nagłówek. */
function stopkaWariantu(rd, w, W) {
  const poz = pozycjeW(w), braki2 = poz.filter((x) => P[x.kod].s < x.ilosc).length;
  const zdania = [];
  if (braki2) zdania.push(`${braki2 === 1 ? 'Jednej rzeczy' : `${braki2} z ${poz.length} rzeczy`} nie ma na magazynie w pełnym nakładzie. Dostawę brakujących sztuk potwierdzimy w ofercie.`);
  if (W.pudelko && W.pudelkoNiepewne?.[rd]) zdania.push('Czy wszystko zmieści się w pudełku, sprawdzimy przed ofertą: przy części rzeczy brakuje wymiarów.');
  return zdania.length ? `<p class="termin">${esc(zdania.join(' '))}</p>` : '';
}
const pustaGrupa = '<div class="wariant-grupa wariant-grupa-pusta" aria-hidden="true"></div>';
function wariantHtml(rd, W, G) {
  const w = W.warianty[rd], nazwa = nazwaWariantu(rd, W), uz = procent(w);
  const dopelnienie = (od) => pustaGrupa.repeat(Math.max(0, G - od));
  if (!pozycjeW(w).length) {
    const txt = rd === 'wow' && slaby(W) ? opisWariantu(rd, W) : 'Przy tych warunkach katalog nie ma z czego złożyć tego wariantu. Zmień budżet albo listę „czego unikać”.';
    return `<article class="wariant wariant-${rd} wariant-pusty" id="w-${rd}" aria-labelledby="h-${rd}">
      <header class="wariant-glowa"><h3 class="wariant-nazwa" id="h-${rd}" tabindex="-1">${nazwa}</h3><p class="wariant-opis">${esc(txt)}</p></header>
      ${dopelnienie(0)}<div class="wariant-dol"></div></article>`;
  }
  return `<article class="wariant wariant-${rd}" id="w-${rd}" aria-labelledby="h-${rd}">
    <header class="wariant-glowa">
      <h3 class="wariant-nazwa" id="h-${rd}" tabindex="-1">${nazwa}${rd === 'pewniak' ? ' <span class="znacznik">Polecamy</span>' : ''}</h3>
      <p class="wariant-suma liczba">${odTxt(w)}${zl(w.suma / 100)} <span class="meta">netto</span></p>
      ${uz != null ? `<div class="budzet-pasek${uz > 100 ? ' ponad' : ''}" aria-hidden="true"><span style="width:${Math.min(100, uz)}%"></span></div>` : ''}
      <p class="wariant-opis">${esc(opisWariantu(rd, W))}</p>
    </header>
    ${w.grupy.map((g) => `<section class="wariant-grupa" aria-label="${esc(g.nazwa)}">
      <h4 class="grupa-tytul">${esc(g.nazwa)} <span class="meta liczba">${naglowekGrupy(g, w)}</span></h4>
      ${g.zestaw ? `<p class="zestaw-glowa"><strong>${esc(g.zestaw.nazwa)}</strong>, ${g.pozycje.length} ${odmiana(g.pozycje.length, 'rzecz', 'rzeczy', 'rzeczy')} za ${zlg(g.pozycje.reduce((t, x) => t + x.c, 0))}. ${esc(g.zestaw.zdanie)}</p>` : ''}
      ${g.pozycje.length ? `<ul class="pozycje-wariantu">${g.pozycje.map((x) => pozycjaHtml(x, w)).join('')}</ul>` : '<p class="meta">Na ten próg katalog nie ma nic w tych warunkach. Nagrodę dobierzemy poza katalogiem.</p>'}
    </section>`).join('')}${dopelnienie(w.grupy.length)}
    <div class="wariant-dol">
      <details class="szczegoly-wariantu" data-szczegoly="${rd}"${zamianaTeraz?.wariant === rd ? ' open' : ''}>
        <summary>Dlaczego te rzeczy, znakowanie i stany</summary>
        ${w.grupy.map((g) => `${w.grupy.length > 1 ? `<p class="szczegoly-grupa">${esc(g.nazwa)}</p>` : ''}
          <ul class="szczegoly-lista">${g.pozycje.map((x) => szczegolHtml(rd, g, x, w)).join('')}</ul>`).join('')}
      </details>
      <div class="wariant-stopka">
        ${stopkaWariantu(rd, w, W)}
        <button type="button" class="przycisk" data-akcja="biore" data-wariant="${rd}">Biorę wariant ${nazwa} – ${odTxt(w)}${zl(w.suma / 100)}</button>
      </div>
    </div>
  </article>`;
}
function porownanie(W) {
  const progi = akcja() === 'progi';
  return `<nav class="porownanie-wariantow" aria-label="Porównanie wariantów"><div class="pw-wnetrze">${RODZAJE.map((rd) => {
    const w = W.warianty[rd], uz = procent(w), pusty = !pozycjeW(w).length;
    return `<a class="pw-wariant" href="#w-${rd}" data-do-wariantu="${rd}"><span class="pw-nazwa">${nazwaWariantu(rd, W)}</span><span class="pw-suma liczba">${pusty ? '–' : `${odTxt(w)}${zl(w.suma / 100)}`}</span>
      <span class="pw-meta liczba">${pusty ? 'nie w tej kwocie' : `${progi ? '' : `<span class="pw-jednostka">${zl(naJednostke(w) / 100)} ${jednostka()} · </span>`}${uz}% ${progi ? 'puli' : 'budżetu'}`}</span></a>`;
  }).join('')}</div></nav>`;
}
/** Uwagi wspólne dla wszystkich wariantów: raz nad wariantami, a nie trzy razy w każdej karcie. */
function uwagiWspolne(W) {
  const u = [], poz = RODZAJE.flatMap((rd) => pozycjeW(W.warianty[rd]));
  const b = budzetNaSzt();
  const termin = ostrzezenieTerminu();
  if (termin) u.push(termin);
  for (const s of W.sygnaly) {
    if (s.typ === 'zaMalo') {
      const ceny = RODZAJE.map((rd) => W.warianty[rd]).filter((w) => pozycjeW(w).length).map(naJednostke);
      const najtanszy = Math.min(...ceny);
      u.push(`Przy ${kwota(Math.round(b * 100) / 100)} ${jednostka()} katalog nie ma ${s.k === 1 ? 'żadnego gadżetu z nadrukiem' : `pakietu z ${s.k} rzeczy${s.pudelko ? ' w pudełku' : ''}`}. Najtańszy wariant kosztuje ${zl(najtanszy / 100)} ${jednostka()}, więc wszystkie przekraczają budżet. ${s.k === 1 ? 'Zwiększ budżet w kroku 3.' : 'Zwiększ budżet albo zmniejsz liczbę rzeczy w kroku 3.'}`);
    }
    if (s.typ === 'zaDuzo') u.push(`${LICZEBNIKI[s.k] ?? s.k} ${odmiana(s.k, 'rzecz', 'rzeczy', 'rzeczy')} z katalogu nie ${s.k >= 5 ? 'wykorzysta' : 'wykorzystają'} ${kwota(Math.round(b * 100) / 100)} ${jednostka()}, bo najbogatszy pakiet kosztuje ${zl(s.max / 100)}. Dołóż rzecz w kroku 3 albo poproś o produkty spoza katalogu ${ania('b')}.`);
  }
  // zestawy zamiast jednej nagrody: jeden akapit na cały ekran
  const zestawy = new Map();
  for (const rd of RODZAJE) for (const g of W.warianty[rd].grupy) if (g.zestaw && !zestawy.has(g.id)) zestawy.set(g.id, g);
  if (zestawy.size) {
    const gr = [...zestawy.values()].sort((a, b) => a.kolejnosc - b.kolejnosc);
    const najdrozsza = Math.max(...gr.map((g) => g.zestaw.najdrozsza)), maleZestawy = gr.filter((g) => g.zestaw.maxZestawu && g.zestaw.maxZestawu < 0.9 * g.wartosc * 100);
    u.push(`${gr.length === 1 ? 'Przy progu' : 'Przy progach'} ${wyliczenie(gr.map((g) => `„${g.nazwa}” (${kwota(g.wartosc)})`))} katalog nie ma jednej rzeczy tej wartości, więc składamy zestawy. Najdroższa pojedyncza rzecz kosztuje przy tym nakładzie ${zlg(najdrozsza)}.${maleZestawy.length ? ` Najbogatszy zestaw z katalogu kosztuje ${zlg(Math.max(...maleZestawy.map((g) => g.zestaw.maxZestawu)))}, więc ${maleZestawy.length === 1 ? 'ten próg zostaje' : 'te progi zostają'} poniżej wartości.` : ''} Wolisz jedną nagrodę? Poszuka jej poza katalogiem ${ania('m')}.`);
  }
  if (poz.some((x) => x.grawerUzyty)) {
    const bez = [...new Set(poz.filter((x) => !x.grawerUzyty).map((x) => nazwaRodziny(DOB.rodzina(x.kod))))];
    u.push(`Grawer ma jeden kolor, który wynika z materiału.${bez.length ? ` ${duza(wyliczenie(bez))} grawerować się nie da, więc dostaną zwykły nadruk. Przy każdej rzeczy piszemy to w szczegółach.` : ''}`);
  }
  if (poz.some((x) => x.ilosc > 5000)) u.push('Powyżej 5000 szt. liczymy cenę z progu 5000 szt. Przy większym nakładzie bywa niższa.');
  if (poz.some((x) => x.ilosc < MIN_NAKLAD)) u.push(`Cennik zaczyna się od ${MIN_NAKLAD} szt. Przy mniejszym nakładzie pokazujemy ceny z progu ${MIN_NAKLAD} szt. z dopiskiem „od”.`);
  if (stan.eko) u.push(W.ekoBrak ? 'Materiał podajemy za producentem. Na części miejsc w pakiecie zabrakło rzeczy z recyklingu albo naturalnych, więc są tam zwykłe.' : 'Materiał każdej rzeczy podajemy za producentem. Słowa „eko” bez certyfikatu nie używamy.');
  if (dzieci()) u.push(`Z puli dla dzieci odpadło wszystko, co według opisu producenta ma elektronikę, magnes, metal, szkło albo ceramikę${stan.wiek !== '8-14' ? '. Przedszkolakom nie proponujemy też długopisów' : ''}. Wiek i normę zabawek sprawdzimy u producenta przed wysłaniem oferty.`);
  if (W.koloryUnikac.length) u.push(`Kolory do pominięcia: ${W.koloryUnikac.join(', ')}. Po zdjęciach ich nie odsiejemy, bo produkty mają po kilka barw. Wykreślimy je przy wyborze kolorów w ofercie.`);
  if (poz.some((x) => /ceramiczne/.test(P[x.kod].k) && /tampo/i.test(x.t ?? ''))) u.push('Tampodruk na ceramice nie lubi zmywarki. Jeśli kubki pójdą do zmywarki, poproś o nadruk wypalany.');
  return u.length ? `<ul class="uwagi-wspolne">${u.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
}
/** Nagłówek wyników: jak liczymy ceny, stany i termin – raz na ekran zamiast w każdej karcie. */
function glowaWynikow(W) {
  const poz = RODZAJE.flatMap((rd) => pozycjeW(W.warianty[rd]));
  const znak = poz.some((x) => x.grawerUzyty) ? 'z grawerem, a gdzie grawer się nie da, z nadrukiem 1 kolor' : 'z nadrukiem 1 kolor';
  const wszystkoJest = poz.length && poz.every((x) => P[x.kod].s >= x.ilosc);
  const data = stan.kiedy ? new Date(`${stan.kiedy}T00:00`).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' }) : null;
  const potw = [];
  if (stan.imie && !ukryjImie()) potw.push('imiona na każdej sztuce');
  if (stan.kolory === 'pelne') potw.push('nadruk w pełnych kolorach');
  return `<p class="meta">Ceny netto za sztukę ${znak} w jednym miejscu, najtańszą techniką przy tym nakładzie. Katalog z 17.12.2026.</p>
    <p class="meta">${wszystkoJest ? '17.12.2026 wszystko z trzech wariantów było na magazynie w pełnym nakładzie. ' : ''}${data ? `Czy zdążymy z nadrukiem na ${data}, napiszemy w ofercie.` : 'Termin realizacji z nadrukiem podamy w ofercie.'}${potw.length ? ` Wycenimy w niej też ${wyliczenie(potw)}.` : ''}</p>`;
}
function ekranWynikow() {
  if (do3()) {
    return `<section class="wyniki" aria-labelledby="h-do3"><h2 class="h2" id="h-do3">Dla dzieci do 3 lat nie układamy wariantów automatycznie</h2>
      <div class="karta-ani"><span class="awatar" aria-hidden="true"></span><div><p>Dla najmłodszych proponujemy wyłącznie produkty, które producent oznacza jako przeznaczone dla tego wieku, z deklaracją zgodności dla zabawek. W danych katalogu takich oznaczeń jeszcze nie ma.</p>
      <p>Sprawdzimy dokumenty u producentów i odezwiemy się z propozycją. Twoje odpowiedzi i opis trafią razem z zapytaniem.</p>
      <button type="button" class="przycisk" data-makieta="W sklepie zapytanie z odpowiedziami z wywiadu trafi do Ani. W makiecie nic nie wysyłamy.">Przekaż akcję Ani</button>
      <button type="button" class="link-przycisk" data-idz="1">Zmień wiek dzieci</button></div></div></section>`;
  }
  const W = wyniki();
  const najwiekszy = Math.max(...RODZAJE.map((rd) => W.warianty[rd].suma / 100));
  const karta = Math.max(budzetLacznie() ?? 0, najwiekszy) > PROG_ANI
    ? `<div class="karta-ani"><span class="awatar" aria-hidden="true"></span><p><strong>Akcja na ponad ${kwota(PROG_ANI)} netto.</strong> Warianty widzisz od razu, a ofertę poprowadzi ${ania('m')}. Przy takiej kwocie złotówka na sztuce, pomnożona przez cały nakład, przestaje być drobnymi.</p></div>` : '';
  // nazwy, pod którymi na ekranie stoją dwa różne produkty
  const kody = new Map();
  for (const x of RODZAJE.flatMap((rd) => pozycjeW(W.warianty[rd]))) { const n = P[x.kod].n; if (!kody.has(n)) kody.set(n, new Set()); kody.get(n).add(x.kod); }
  dublNazwy = new Set([...kody].filter(([, k]) => k.size > 1).map(([n]) => n));
  const G = Math.max(1, ...RODZAJE.map((rd) => W.warianty[rd].grupy.length));
  const uwagi = uwagiWspolne(W);
  return `<section class="wyniki" aria-label="Warianty">
    <div class="wyniki-glowa">
      <p class="odpowiedzi-wyniki">${podsumowanie().map(([k, v]) => `<span><strong>${k}:</strong> ${esc(v)}</span>`).join('')}</p>
      ${glowaWynikow(W)}
    </div>
    ${pytanieOBudzet()}
    ${karta}
    ${porownanie(W)}
    ${uwagi}
    ${rysujNotki(notkiFormalne())}
    <div class="warianty" style="--wiersze:${G + 2}">${RODZAJE.map((rd) => wariantHtml(rd, W, G)).join('')}</div>
    <div class="wyniki-akcje"><button type="button" class="przycisk drugi" data-idz="1">Zmień odpowiedzi</button><button type="button" class="link-przycisk" data-akcja="od-nowa">Zacznij od nowa</button></div>
  </section>`;
}
// Szczegóły wariantów („Dlaczego te rzeczy…”) są zwinięte na każdej szerokości: na wierzchu zostaje lista rzeczy i suma.
// Pasek porównania przykleja się pod nagłówkiem sklepu, jeśli ten zostaje na ekranie (na telefonie ma dwa–trzy rzędy,
// więc wysokość mierzymy). W makiecie nagłówek siedzi w krótkim opakowaniu i odjeżdża, wtedy pasek trzyma się samej góry.
const wysokoscNaglowka = () => {
  const h = $('.naglowek'); if (!h) return;
  const zostaje = getComputedStyle(h).position === 'sticky' && h.parentElement.offsetHeight > innerHeight * 1.5;
  document.documentElement.style.setProperty('--wys-naglowka', `${zostaje ? h.offsetHeight : 0}px`);
};
addEventListener('resize', wysokoscNaglowka);

/* ── Rysowanie i nawigacja ─────────────────────────────────────────────────────────────────────────── */
const krokTeraz = () => { const m = /^#krok-([1-4])$/.exec(location.hash); return m ? Number(m[1]) : location.hash === '#warianty' || /^#w-/.test(location.hash) ? 5 : 1; };
function postep(k) {
  return `<ol class="postep" aria-label="Postęp wywiadu">${KROKI.map((t, i) => {
    const nr = i + 1, stanK = nr < k ? 'zrobiony' : nr === k ? 'teraz' : 'dalej';
    const wnetrze = `<span class="postep-nr">${nr}</span><span class="postep-nazwa">${t}</span>`;
    return `<li class="postep-${stanK}"${nr === k ? ' aria-current="step"' : ''}>${nr === k ? `<span class="postep-pole">${wnetrze}</span>` : `<button type="button" class="postep-pole" data-idz="${nr}">${wnetrze}${nr < k ? '<span class="ukryte"> (zrobione)</span>' : ''}</button>`}</li>`;
  }).join('')}</ol>`;
}
let ostatniKrok = null;
function rysuj(przewin = true) {
  const k = krokTeraz();
  ileAni = 0;
  if (k === 5 && !do3() && braki().length) { pokazBledy = true; location.hash = 'krok-3'; return; }
  const tytul = KROKI[k - 1], wejscie = k !== ostatniKrok;
  ostatniKrok = k;
  tresc.innerHTML = `<div class="kontener wywiad${k === 5 ? ' wywiad-wyniki' : ''}">
    <header class="wywiad-glowa">
      <p class="nadtytul">Asystent kampanii${k < 5 ? ` · krok ${k} z 4` : ''}</p>
      <h1 class="h1 wywiad-tytul" id="${k < 5 ? 'h-krok' : 'h-wyniki'}" tabindex="-1">${k < 5 ? tytul : do3() ? 'Tę akcję poprowadzi Ania' : 'Trzy warianty z Twoich odpowiedzi'}</h1>
      ${postep(k)}
    </header>
    <div class="wywiad-uklad">
      <div class="wywiad-krok${wejscie ? ' krok-wejscie' : ''}">${k < 5 ? pasekWznowienia() : ''}${k === 1 ? krok1() : k === 2 ? krok2() : k === 3 ? krok3() : k === 4 ? krok4() : ekranWynikow()}
        ${k < 5 ? `<div class="wywiad-nawigacja">
          ${k > 1 ? '<button type="button" class="przycisk drugi" data-nawig="-1">Wstecz</button>' : '<a class="przycisk drugi" href="index.html">Wróć do sklepu</a>'}
          <button type="button" class="przycisk" data-nawig="1">${k === 4 ? 'Pokaż 3 warianty' : 'Dalej'}</button>
          <span class="meta">${k === 3 ? 'Liczb nie da się pominąć, bez nich nie policzymy cen.' : 'Każde pytanie poza liczbami możesz pominąć.'}</span></div>` : ''}
      </div>
      ${k < 5 ? '<aside class="szukam" id="szukam" aria-label="Twoje odpowiedzi"></aside>' : ''}
    </div></div>`;
  rysujPodsumowanie();
  if (k === 4) rysujLogo();
  if (k === 3 && pokazBledy) pokazBraki();
  if (k === 5) wysokoscNaglowka();
  zamianaTeraz = null;
  if (przewin) {
    const h = $('#h-krok') ?? $('#h-wyniki');
    window.scrollTo({ top: 0, behavior: 'instant' });
    h?.focus({ preventScroll: true });
  }
}
let pokazBledy = false;
function pokazBraki() {
  const b = braki();
  for (const [pole2, txt] of b) { const el = $(`#b-${pole2}`); if (el) el.textContent = txt; $(`#p-${pole2}`)?.setAttribute('aria-invalid', 'true'); }
  return b;
}
function idz(k) {
  if (k === 5 || (k === 4 && krokTeraz() === 3)) {
    pokazBledy = true;
    if (krokTeraz() === 3 && braki().length && !do3()) { pokazBraki(); const pierwszy = braki()[0][0]; ($(`#p-${pierwszy}`) ?? $('[data-prog]'))?.focus(); return; }
  }
  if (k === 5 && !do3() && braki().length) { location.hash = 'krok-3'; return; }
  location.hash = k === 5 ? 'warianty' : `krok-${k}`;
}
addEventListener('hashchange', () => rysuj());

/* ── Zdarzenia ─────────────────────────────────────────────────────────────────────────────────────── */
const wartoscZ = (v) => (v === 'true' ? true : v === 'false' ? false : /^\d+$/.test(v) ? Number(v) : v);
const zmiana = () => { wznowiony = false; };
function odNowa() { stan = {}; surowe = {}; komunikatOpisu = null; wznowiony = false; pokazBledy = false; zapisz(); history.replaceState(null, '', 'asystent.html#krok-1'); rysuj(); }
tresc.addEventListener('click', (e) => {
  const doWariantu = e.target.closest('a[data-do-wariantu]');
  if (doWariantu) {
    e.preventDefault();
    const karta = document.getElementById(`w-${doWariantu.dataset.doWariantu}`);
    karta?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    karta?.querySelector('.wariant-nazwa')?.focus({ preventScroll: true });
    return;
  }
  const b = e.target.closest('button, a[data-idz]'); if (!b) return;
  const d = b.dataset;
  if (d.k) {
    const v = wartoscZ(d.v);
    stan[d.k] = stan[d.k] === v ? undefined : v; // drugi klik zdejmuje wybór – każde pytanie można pominąć
    if (d.k === 'odbiorca' && v !== 'dzieci') delete stan.wiek;
    if (d.k === 'akcja' && v === 'progi' && !stan.progi?.length) stan.progi = [];
    zmiana(); zapisz();
    const fokus = `[data-k="${d.k}"][data-v="${CSS.escape(d.v)}"]`;
    rysuj(false); $(fokus)?.focus();
    return;
  }
  if (d.przelacz) {
    stan[d.przelacz] = !stan[d.przelacz];
    if (d.przelacz === 'bogatszy' && stan.bogatszy) { stan.bogatszyOsoby ??= ''; stan.bogatszyBudzet ??= ''; }
    zmiana(); zapisz(); rysuj(false); $(`[data-przelacz="${d.przelacz}"]`)?.focus(); return;
  }
  if (d.nawig) { idz(krokTeraz() + Number(d.nawig)); return; }
  if (d.idz) { e.preventDefault(); idz(Number(d.idz)); return; }
  const a = d.akcja;
  if (a === 'czytaj-opis') {
    stan.opis = $('#p-opis').value.trim();
    komunikatOpisu = stan.opis ? zastosujOpis(stan.opis) : 'Najpierw wpisz kilka słów o akcji.';
    zmiana(); zapisz(); rysuj(false); $('[data-akcja="czytaj-opis"]')?.focus(); return;
  }
  if (a === 'dodaj-prog') { stan.progi = [...(stan.progi?.length ? stan.progi : [{ nazwa: '', ile: '', wartosc: '' }]), { nazwa: '', ile: '', wartosc: '' }]; zmiana(); zapisz(); rysuj(false); $(`[data-prog="${stan.progi.length - 1}"][data-pp="nazwa"]`)?.focus(); return; }
  if (a === 'usun-prog') { stan.progi.splice(Number(d.i), 1); zmiana(); zapisz(); rysuj(false); $('[data-akcja="dodaj-prog"]')?.focus(); return; }
  if (a === 'przyklad-progow') { stan.progi = structuredClone(PRZYKLAD_PROGOW); zmiana(); zapisz(); rysuj(false); $('#suma-progow')?.focus(); return; }
  if (a === 'pokaz-inne') { const l = document.getElementById(b.getAttribute('aria-controls')); l.hidden = !l.hidden; b.setAttribute('aria-expanded', String(!l.hidden)); return; }
  if (a === 'zamien') {
    stan.zamiany = { ...(stan.zamiany ?? {}), [`${d.wariant}|${d.grupa}|${d.slot}`]: d.kod };
    zapisz();
    const y = scrollY;
    zamianaTeraz = { wariant: d.wariant, grupa: d.grupa, slot: d.slot };
    rysuj(false);
    scrollTo({ top: y, behavior: 'instant' });
    $(`#w-${d.wariant} .status-zamiany`)?.focus({ preventScroll: true });
    return;
  }
  if (a === 'budzet-pole') { delete stan.budzetZOpisu; zapisz(); rysuj(false); return; }
  if (a === 'budzet-opis') {
    Object.assign(stan, { budzet: stan.budzetZOpisu.budzet, budzetNa: stan.budzetZOpisu.budzetNa }); delete stan.budzetZOpisu; delete surowe.budzet;
    zapisz(); rysuj(false); $('#p-budzet')?.focus(); return;
  }
  if (a === 'biore') { doKoszyka(d.wariant); return; }
  if (a === 'od-nowa') odNowa();
});
tresc.addEventListener('input', (e) => {
  const el = e.target, d = el.dataset;
  if (d.pole) {
    const tekstowe = ['opis', 'unikac', 'kiedy', 'budzetNa'];
    const n = liczbaZPola(el.value);
    if (!tekstowe.includes(d.pole)) surowe[d.pole] = el.value;
    stan[d.pole] = tekstowe.includes(d.pole) ? el.value : Number.isFinite(n) && n > 0 ? n : '';
    if (d.pole === 'kiedy') { const o = $('#ostrzezenie-terminu'); if (o) o.textContent = ostrzezenieTerminu(); }
    zmiana(); zapisz();
    el.removeAttribute('aria-invalid'); const bl = $(`#b-${d.pole}`); if (bl) bl.textContent = '';
    const ob = $('#o-budzet'); if (ob) ob.textContent = przeliczBudzet();
    rysujPodsumowanie();
    return;
  }
  if (d.prog !== undefined) {
    stan.progi = stan.progi?.length ? stan.progi : [{ nazwa: '', ile: '', wartosc: '' }];
    const p = stan.progi[Number(d.prog)];
    p[d.pp] = d.pp === 'nazwa' ? el.value : Number(el.value.replace(/\s|zł/g, '').replace(',', '.')) || '';
    zmiana(); zapisz();
    const r = $(`[data-razem="${d.prog}"]`); if (r) r.textContent = p.ile && p.wartosc ? kwota(p.ile * p.wartosc) : '–';
    $('#suma-progow').innerHTML = sumaProgowTxt();
    const bl = $('#b-progi'); if (bl) bl.textContent = '';
    rysujPodsumowanie();
  }
});
tresc.addEventListener('change', (e) => {
  const pole = e.target.dataset.pole;
  if (pole === 'budzetNa') { stan.budzetNa = e.target.value; zmiana(); zapisz(); $('#o-budzet').textContent = przeliczBudzet(); rysujPodsumowanie(); }
});
// Pytanie „którą kwotę liczymy?” odświeżamy po wyjściu z pola, nie przy każdym znaku. Gdy fokus idzie na przycisk („Dalej”),
// nie ruszamy układu: przycisk przesunięty w trakcie kliknięcia nie dostałby kliknięcia. Pytanie i tak stoi na kolejnych ekranach.
tresc.addEventListener('focusout', (e) => {
  if (!['budzet', 'budzetNa', 'sztuki', 'osoby'].includes(e.target.dataset?.pole) || e.relatedTarget?.closest?.('button, a')) return;
  const r = $('#rozbieznosc-budzetu'); if (r) r.innerHTML = trescRozbieznosci();
});

/* ── „Biorę wariant …” → koszyk z grupami (§6; w makiecie w pamięci karty) ─────────────────────────── */
function doKoszyka(rd) {
  const W = wyniki(), w = W.warianty[rd];
  const uwagi = [...document.querySelectorAll('.uwagi-wspolne li')].map((li) => li.textContent);
  const koszyk = {
    wariant: nazwaWariantu(rd, W), akcja: [etykieta(AKCJE, akcja()), etykieta(ODBIORCY, stan.odbiorca)].filter(Boolean).join(' · '),
    podsumowanie: podsumowanie().map(([k, v]) => `${k}: ${v}`), opis: stan.opis ?? '', uwagi,
    suma: (w.suma / 100).toFixed(2), od: ponizejMin(w),
    grupy: w.grupy.map((g) => ({
      nazwa: g.nazwa, opis: g.wartosc ? `${sztuk(g.ilosc)} po ${kwota(g.wartosc)}` : g.naOsobe ? osob(g.ilosc) : sztuk(g.ilosc),
      pozycje: g.pozycje.map((x) => ({ kod: x.kod, nazwa: P[x.kod].n, zdjecie: P[x.kod].z, barwa: P[x.kod].b, ilosc: x.ilosc,
        znakowanie: opisZnakowania(x), cenaSzt: (x.c / 100).toFixed(2), wartosc: (x.wartosc / 100).toFixed(2), od: x.ilosc < MIN_NAKLAD,
        brak: P[x.kod].s < x.ilosc, imie: !!stan.imie && !ukryjImie() && x.slot !== 'opakowanie' })),
    })),
  };
  sessionStorage.setItem(KOSZYK, JSON.stringify(koszyk));
  location.href = 'koszyk.html';
}

if (!location.hash) history.replaceState(null, '', '#krok-1');
rysuj(false);

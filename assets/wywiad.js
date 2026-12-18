/* Asystent kampanii – wywiad na kafelkach i trzy gotowe warianty (makieta).
   Projekt: promodesign-sklep/docs/superpowers/specs/2026-12-18-asystent-wywiad-design.md (§4–§7, §9 „Rozstrzygnięcia”).
   Makieta nie woła silnika: warianty policzył z góry narzedzia/warianty-asystenta.mjs (dane/asystent-warianty.json)
   dla sześciu przykładowych akcji. Odpowiedzi klienta dopasowujemy do najbliższej z nich i mówimy wprost, czym się różnią.
   Ceny przeliczamy dla nakładu klienta z cennika produktu (progi nakładu z silnika). Modelu językowego nie ma:
   „dlaczego to” to szablony, a opis „po swojemu” czyta prosty słownik słów (w sklepie zrobi to model, §9). */
import { osadz, zl, esc, odmiana, notkaMakiety } from './sklep.js';
import { WYWIAD, koloryLogo } from './asystent.js';
import { zapiszLogo, LOGO } from './logo.js';

osadz('gadzety');
const DANE = await fetch('dane/asystent-warianty.json').then((r) => r.json());
const P = DANE.produkty, SC = DANE.sciezki;
for (const p of Object.values(P)) p.nazwa = p.nazwa.charAt(0).toUpperCase() + p.nazwa.slice(1); // część nazw u dostawcy zaczyna się małą literą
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

/* ── Słowniki kafelków ─────────────────────────────────────────────────────────────────────────────── */
const ODBIORCY = [
  ['klienci', 'Klienci firmy', 'Ci, którzy już u Ciebie kupują'],
  ['kontrahenci', 'Kontrahenci i partnerzy', 'Firmy, z którymi robisz interesy'],
  ['vip', 'Zarząd i VIP', 'Szuflady pełne gadżetów, cierpliwość na wyczerpaniu'],
  ['pracownicy', 'Pracownicy', 'Twój własny zespół'],
  ['sprzedawcy', 'Sprzedawcy i pracownicy partnerów', 'Ci, którzy sprzedają Twoje produkty'],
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
  ['vip', 'Upominek VIP', 'Mało osób, wyższa półka, porządne pudełko'],
];
const CELE = [['marka', 'Żeby zapamiętali markę'], ['podziekowanie', 'Podziękowanie'], ['nagroda', 'Nagroda'], ['powitanie', 'Powitanie nowych osób'], ['integracja', 'Integracja']];
const RODZAJE_PROGOW = [
  ['loteria', 'Loteria', 'Nagrody losujemy'], ['konkurs', 'Konkurs', 'Wygrywa najlepszy, nie najszczęśliwszy'],
  ['zakupy', 'Nagrody za zakupy', 'Kupujesz za tyle, dostajesz to'], ['lojalnosc', 'Program lojalnościowy', 'Punkty wymieniane na nagrody'],
  ['motywacja', 'Program motywacyjny dla sprzedawców', 'Nagrody za wyniki sprzedaży'],
];
const DOSTAWA = [['osobiscie', 'Wręczamy osobiście'], ['stoisko', 'Rozdajemy na stoisku'], ['wysylka', 'Wysyłka pocztą lub kurierem'], ['paczka', 'W paczce z innym produktem']];
const OPCJE = [['eko', 'Materiały z recyklingu albo naturalne'], ['imie', 'Imię na każdej sztuce'], ['grawer', 'Grawer zamiast nadruku']];
const KROKI = ['Dla kogo?', 'Jaka akcja?', 'Liczby', 'Termin i szczegóły'];
const WARIANTY = [
  ['pewniak', 'Pewniak', 'Rzeczy, które firmy zamawiają najczęściej, z zapasem na magazynie. Najmniej niespodzianek.'],
  ['wow', 'Efekt wow', 'Wyższa półka w tym samym budżecie. Tu wydajemy prawie wszystko, co dajesz.'],
  ['najtaniej', 'Najtaniej', 'Najniższa łączna cena, która spełnia Twoje warunki. Reszta budżetu zostaje w firmie.'],
];
const PRZYKLAD_PROGOW = SC.progi.odpowiedzi.progi;
const malaLitera = (t) => (t ? t.charAt(0).toLowerCase() + t.slice(1) : t);
const etykieta = (lista, v) => lista.find((x) => x[0] === v)?.[1] ?? '';

/* ── Stan wywiadu: pamięć karty (Wstecz, odświeżenie), jak logo ─────────────────────────────────────── */
let zapis = {};
try { zapis = JSON.parse(sessionStorage.getItem(WYWIAD) || '{}'); } catch { /* uszkodzony zapis – od zera */ }
let stan = zapis.stan ?? {};
let komunikatOpisu = null;
const zapisz = () => sessionStorage.setItem(WYWIAD, JSON.stringify({ stan }));
const przyklad = new URLSearchParams(location.search).get('przyklad');
if (przyklad && SC[przyklad]) {
  stan = { ...structuredClone(SC[przyklad].odpowiedzi), przyklad };
  const bd = SC[przyklad].bogatszyDomyslnie; // przykład szkolenia pokazuje też bogatszy zestaw dla najważniejszych osób
  if (bd) Object.assign(stan, { bogatszy: true, bogatszyOsoby: bd.osoby, bogatszyBudzet: bd.budzet });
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
    const ile = /(\d[\d ]*)\s*(?:os[óo]b|osoby|dzieci|dziecka|uczestnik|go[śs]ci|pracownik|kontrahent|pakiet|sztuk|szt\.?|przedszkolak|klient)/.exec(s);
    if (ile) z[z.akcja === 'jeden' ? 'sztuki' : 'osoby'] = liczba(ile[1]);
    const nasz = /(\d[\d ]*(?:,\d+)?)\s*zł\s*(?:netto\s*)?(?:na|za|\/)\s*(?:osob|głow|dzieck|sztuk|szt|pakiet|uczestnik|gości|pracownik)/.exec(s);
    const lacznie = /budżet[^\d]{0,20}(\d[\d ]*(?:,\d+)?)\s*(tys\.?|tysięcy)?\s*zł/.exec(s);
    if (nasz) { z.budzet = liczba(nasz[1]); z.budzetNa = 'sztuka'; }
    else if (lacznie) { z.budzet = liczba(lacznie[1]) * (lacznie[2] ? 1000 : 1); z.budzetNa = 'lacznie'; }
    const wPak = /(\d)\s*(?:gadżet|rzecz|element|produkt)\w*\s*w\s*pakiecie/.exec(s);
    if (wPak) z.wPakiecie = Number(wPak[1]);
  }
  const cel = [[/podzięk/, 'podziekowanie'], [/powitan|onboard|nowych pracownik/, 'powitanie'], [/integrac/, 'integracja'], [/zapamięta|rozpozna|marki/, 'marka']].find(([re]) => re.test(s))?.[1];
  if (cel) z.cel = cel;
  if (/wysył|kurier|poczt/.test(s)) z.dostawa = 'wysylka'; else if (/stoisk/.test(s)) z.dostawa = 'stoisko';
  if (/grawer/.test(s)) z.grawer = true;
  if (/imien|imię|imie /.test(s)) z.imie = true;
  if (/recykl|bez plastiku|ekolog|\beko\b/.test(s)) z.eko = true;
  if (/bez plastiku/.test(s)) z.unikac = 'plastik';
  return Object.fromEntries(Object.entries(z).filter(([, v]) => v !== undefined));
}
function zastosujOpis(t) {
  const z = czytajOpis(t);
  if (!Object.keys(z).length) return 'W opisie nie znalazłem nic, co pasuje do kafelków. Nic straconego: opis trafi do oferty i przeczyta go Ania.';
  Object.assign(stan, z);
  const co = [];
  if (z.odbiorca) co.push(etykieta(ODBIORCY, z.odbiorca).toLowerCase() + (z.wiek ? ` (${etykieta(WIEK, z.wiek).toLowerCase()})` : ''));
  if (z.akcja) co.push(etykieta(AKCJE, z.akcja).toLowerCase() + (z.rodzajProgow ? `: ${etykieta(RODZAJE_PROGOW, z.rodzajProgow).toLowerCase()}` : ''));
  if (z.progi) co.push(`${z.progi.length} ${odmiana(z.progi.length, 'próg', 'progi', 'progów')} nagród`);
  if (z.osoby) co.push(osob(z.osoby));
  if (z.sztuki) co.push(sztuk(z.sztuki));
  if (z.budzet) co.push(z.budzetNa === 'lacznie' ? `budżet ${kwota(z.budzet)}` : `${kwota(z.budzet)} na osobę`);
  for (const [k, t2] of OPCJE) if (z[k]) co.push(t2.toLowerCase());
  return `Z opisu zaznaczyłem: ${co.join(', ') || 'kilka szczegółów'}. Sprawdź kafelki i popraw, co trzeba. Liczb, których w opisie nie było, nie zgaduję.`;
}

/* ── Liczby z odpowiedzi ───────────────────────────────────────────────────────────────────────────── */
const akcja = () => stan.akcja ?? 'pakiety';
const ilosc = (s = stan) => ((s.akcja ?? 'pakiety') === 'jeden' ? s.sztuki : s.osoby);
const budzetNaSzt = (s = stan) => (!s.budzet ? null : s.budzetNa === 'lacznie' ? (ilosc(s) ? s.budzet / ilosc(s) : null) : s.budzet);
const pulaProgow = (s = stan) => (s.progi ?? []).reduce((t, p) => t + (p.ile || 0) * (p.wartosc || 0), 0);
function budzetLacznie(s = stan) {
  if ((s.akcja ?? 'pakiety') === 'progi') return pulaProgow(s) || null;
  const b = budzetNaSzt(s), n = ilosc(s);
  if (!b || !n) return null;
  return b * n + (s.bogatszy && s.bogatszyOsoby && s.bogatszyBudzet ? s.bogatszyOsoby * Math.max(0, s.bogatszyBudzet - b) : 0);
}
/** Co brakuje, żeby policzyć warianty (krok 3 nie da się pominąć). */
function braki() {
  const b = [];
  if (akcja() === 'progi') {
    if (!(stan.progi ?? []).some((p) => p.ile > 0 && p.wartosc > 0)) b.push(['progi', 'Dodaj co najmniej jeden próg z liczbą sztuk i wartością nagrody.']);
    return b;
  }
  if (!ilosc()) b.push([akcja() === 'jeden' ? 'sztuki' : 'osoby', akcja() === 'jeden' ? 'Ile sztuk rozdajemy?' : 'Dla ilu osób?']);
  if (!stan.budzet) b.push(['budzet', 'Podaj budżet – na osobę albo łącznie.']);
  return b;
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
    if (a === 'pakiety' && stan.wPakiecie) cz.push(stan.wPakiecie === 'dobierz' ? 'liczbę gadżetów dobierze asystent' : `${stan.wPakiecie} ${odmiana(stan.wPakiecie, 'gadżet', 'gadżety', 'gadżetów')} w pakiecie`);
    if (b) cz.push(`do ${kwota(Math.round(b * 100) / 100)} ${a === 'jeden' ? 'za sztukę' : naGlowe()}${n ? ` (łącznie ${kwota(Math.round(b * n))})` : ''}`);
    if (stan.opakowanie) cz.push('w pudełku');
    if (stan.bogatszy && stan.bogatszyOsoby) cz.push(`bogatszy zestaw dla ${osob(stan.bogatszyOsoby)}`);
    w.push(['Liczby', cz.join(', ')]);
  }
  const szcz = [];
  if (stan.kiedy) szcz.push(`na ${new Date(stan.kiedy).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' })}`);
  if (stan.dostawa) szcz.push(etykieta(DOSTAWA, stan.dostawa).toLowerCase());
  for (const [k, t] of OPCJE) if (stan[k] && !(k === 'imie' && ukryjImie())) szcz.push(t.toLowerCase());
  if (stan.unikac) szcz.push(`bez: ${stan.unikac}`);
  if (szcz.length) w.push(['Szczegóły', szcz.join(', ')]);
  return w;
}
const ukryjImie = () => (akcja() === 'progi' ? (stan.progi ?? []).some((p) => p.ile > 1000) : (ilosc() ?? 0) > 1000);
function rysujPodsumowanie() {
  const el = $('#szukam'); if (!el) return;
  const w = podsumowanie();
  el.innerHTML = `<h2 class="h3">Szukam</h2>${w.length ? `<dl>${w.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : '<p class="meta">Jeszcze nic. Zaznacz pierwszy kafelek, a tu zacznie się układać obraz akcji.</p>'}
    ${stan.opis ? `<p class="szukam-opis"><span class="meta">Twój opis:</span> „${esc(stan.opis)}”</p>` : ''}`;
}

/* ── Elementy formularza ───────────────────────────────────────────────────────────────────────────── */
const kafle = (klucz, lista, klasa = '') => `<div class="kafle ${klasa}">${lista.map(([v, t, o]) => `<button type="button" class="kafel" data-k="${klucz}" data-v="${v}" aria-pressed="${stan[klucz] === v}"><span class="kafel-tytul">${esc(t)}</span>${o ? `<span class="kafel-opis">${esc(o)}</span>` : ''}</button>`).join('')}</div>`;
const chipy = (klucz, lista) => `<div class="opcje">${lista.map(([v, t]) => `<button type="button" class="opcja" data-k="${klucz}" data-v="${v}" aria-pressed="${String(stan[klucz]) === String(v)}">${esc(t)}</button>`).join('')}</div>`;
const przelacznik = (klucz, t, opis = '') => `<button type="button" class="opcja" data-przelacz="${klucz}" aria-pressed="${!!stan[klucz]}">${esc(t)}${opis ? `<small>${esc(opis)}</small>` : ''}</button>`;
const pytanie = (id, tytul, srodek, opis = '') => `<fieldset class="pytanie" id="${id}"><legend>${tytul}</legend>${opis ? `<p class="meta pytanie-opis">${opis}</p>` : ''}${srodek}</fieldset>`;
const pole = (id, etyk, { wartosc = '', placeholder = '', typ = 'text', tryb = 'numeric', opis = '' } = {}) => `<div class="pole"><label for="p-${id}">${etyk}</label>
  <input id="p-${id}" data-pole="${id}" type="${typ}" inputmode="${tryb}" value="${esc(wartosc ?? '')}" placeholder="${esc(placeholder)}"${opis ? ` aria-describedby="o-${id}"` : ''} autocomplete="off">
  ${opis ? `<p class="meta" id="o-${id}">${opis}</p>` : ''}<p class="blad" id="b-${id}" hidden></p></div>`;
function poleBudzetu(naCo) {
  return `<div class="pole"><label for="p-budzet">Budżet netto</label>
    <div class="pole-z-jednostka"><input id="p-budzet" data-pole="budzet" inputmode="decimal" value="${esc(stan.budzet ?? '')}" placeholder="np. ${naCo === 'za sztukę' ? '5' : '250'}" aria-describedby="o-budzet" autocomplete="off">
    <select data-pole="budzetNa" aria-label="Jak liczony jest budżet"><option value="sztuka"${stan.budzetNa !== 'lacznie' ? ' selected' : ''}>zł ${naCo}</option><option value="lacznie"${stan.budzetNa === 'lacznie' ? ' selected' : ''}>zł łącznie</option></select></div>
    <p class="meta" id="o-budzet" aria-live="polite">${przeliczBudzet()}</p><p class="blad" id="b-budzet" hidden></p></div>`;
}
function przeliczBudzet() {
  const n = ilosc(), b = stan.budzet;
  if (!b || !n) return 'Wpisz jedną liczbę – drugą postać policzymy sami.';
  return stan.budzetNa === 'lacznie' ? `To ok. ${kwota(Math.round((b / n) * 100) / 100)} ${akcja() === 'jeden' ? 'za sztukę' : naGlowe()}.` : `To ${kwota(Math.round(b * n * 100) / 100)} łącznie.`;
}

/* ── Notki o formalnościach (§7: sygnalizujemy, nie doradzamy) ──────────────────────────────────────── */
const ZASTRZEZENIE = 'To nie jest porada prawna ani podatkowa. Treść notek sprawdzi prawnik przed startem sklepu.';
function notkiFormalne(s = stan) {
  const n = [];
  const pula = pulaProgow(s);
  if ((s.akcja ?? 'pakiety') === 'progi') {
    const r = s.rodzajProgow;
    if (r === 'loteria') n.push(['Loteria wymaga zezwolenia', `Loterię promocyjną urządza się na podstawie zezwolenia (ustawa o grach hazardowych, art. 7 ust. 1). Na decyzję urząd ma do 2 miesięcy, więc start akcji ustawiaj z zapasem. Opłata za zezwolenie to 10% wartości puli nagród (art. 69 ust. 1 pkt 5)${pula ? `: przy Twojej puli ok. ${kwota(Math.round(pula * 0.1))}` : ''}. Ten koszt wpisz do budżetu od pierwszego dnia.`]);
    if (r === 'konkurs') n.push(['Konkurs bez zezwolenia, ale bez losowania', 'Konkurs, w którym wygrywa najlepsza odpowiedź, nie wymaga zezwolenia. Uwaga na losowanie na dowolnym etapie: może zrobić z konkursu loterię.']);
    if (r === 'zakupy' || r === 'lojalnosc') n.push(['Nagrody za zakupy to zwykle sprzedaż premiowa', 'Sprzedaż premiowa (nagroda za zakup) nie wymaga zezwolenia. Gdy nagrody zaczyna się losować, akcja staje się loterią i zezwolenie jest potrzebne.']);
    if (r === 'motywacja') n.push(['Nagrody dla sprzedawców partnera', 'Opodatkowanie nagród dla pracowników partnera zależy od sytuacji. Zanim ustalisz progi, zapytaj księgowego.']);
    const ponad = (s.progi ?? []).filter((p) => p.wartosc > 2000).length;
    n.push(['Podatek liczy się od jednej nagrody, nie od puli', `O zwolnieniu z podatku decyduje wartość jednej nagrody. Próg 2000 zł dotyczy m.in. sprzedaży premiowej i części konkursów (art. 21 ust. 1 pkt 68 ustawy o PIT). ${ponad ? `${ponad} z Twoich progów ${odmiana(ponad, 'jest', 'są', 'jest')} powyżej 2000 zł.` : 'Wszystkie Twoje progi są poniżej 2000 zł'}${ponad ? '' : ', ale zwolnienie zależy też od formy akcji.'} Stawkę podatku i obowiązki płatnika sprawdź z księgowym.`]);
  }
  if (['pracownicy', 'sprzedawcy'].includes(s.odbiorca) && (s.akcja ?? '') !== 'progi') n.push(['Upominki dla pracowników', 'Prezent od firmy bywa dla pracownika przychodem do opodatkowania. To zależy od sytuacji, więc zapytaj księgowego.']);
  return n;
}
const rysujNotki = (n) => (n.length ? `<aside class="notki-formalne" aria-labelledby="h-formalne"><h2 class="h3" id="h-formalne">Formalności: sygnał, nie porada</h2>
  ${n.map(([t, x]) => `<div class="notka-formalna"><strong>${esc(t)}</strong><p>${esc(x)}</p></div>`).join('')}<p class="meta">${ZASTRZEZENIE}</p></aside>` : '');

/* ── Kroki ─────────────────────────────────────────────────────────────────────────────────────────── */
function krok1() {
  return `${pytanie('q-opis', 'Opisz akcję po swojemu <span class="meta">(nieobowiązkowo)</span>', `
    <textarea id="p-opis" data-pole="opis" rows="3" placeholder="np. Loteria dla klientów stacji paliw: 100 nagród po 1000 zł, 500 po 500 zł, 5000 po 100 zł i 10 000 po 30 zł">${esc(stan.opis ?? '')}</textarea>
    <div class="opis-akcje"><button type="button" class="przycisk drugi" data-akcja="czytaj-opis">Zaznacz kafelki z opisu</button>
    <span class="meta">Opis i tak trafi do oferty. Kafelki wystarczą, pisać nie trzeba.</span></div>
    <p class="komunikat-opisu" id="komunikat-opisu" role="status">${komunikatOpisu ? esc(komunikatOpisu) : ''}</p>`)}
  ${pytanie('q-odbiorca', 'Dla kogo jest ta akcja?', kafle('odbiorca', ODBIORCY), 'Najważniejsze pytanie. Dzieciom proponujemy co innego niż zarządowi, a gościom targów co innego niż uczestnikom szkolenia za 10 tysięcy.')}
  ${stan.odbiorca === 'dzieci' ? pytanie('q-wiek', 'Ile lat mają dzieci?', kafle('wiek', WIEK, 'kafle-waskie'), 'Od wieku zależy, co w ogóle pokażemy. Dla młodszych dzieci odpadają drobne elementy, magnesy i elektronika.') : ''}
  <details class="pytanie-dodatkowe"${stan.branza ? ' open' : ''}><summary>Branża odbiorcy <span class="meta">(nieobowiązkowo${stan.branza ? `: ${esc(stan.branza)}` : ''})</span></summary>
    ${chipy('branza', BRANZE.map((b) => [b, b]))}<p class="meta">Podpowie kategorie. W makiecie zapisujemy ją tylko do oferty.</p></details>`;
}
function krok2() {
  return `${pytanie('q-akcja', 'Jaka to akcja?', kafle('akcja', AKCJE))}
  ${stan.akcja === 'progi' ? pytanie('q-rodzaj', 'Jak przyznajecie nagrody?', kafle('rodzajProgow', RODZAJE_PROGOW), 'Od formy akcji zależą formalności. Po wyborze pokażemy krótką notkę.') + rysujNotki(notkiFormalne().filter(([t]) => !t.startsWith('Podatek'))) : ''}
  ${pytanie('q-cel', 'Po co ta akcja? <span class="meta">(nieobowiązkowo)</span>', chipy('cel', CELE))}`;
}
function krok3() {
  const a = akcja();
  const uwaga = stan.akcja ? '' : '<p class="uwaga">Nie wybrałeś rodzaju akcji, więc liczymy jak pakiety. Zmienisz to w kroku 2.</p>';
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
      <p class="suma-progow liczba" id="suma-progow" aria-live="polite">${sumaProgowTxt()}</p><p class="blad" id="b-progi" hidden></p>`, 'Wpisz dowolne wartości. Każdy próg dostanie nagrodę z innej kategorii.')}`;
  }
  if (a === 'jeden') return `${uwaga}${pytanie('q-liczby', 'Ile sztuk i za ile?', `<div class="pola-liczb">${pole('sztuki', 'Ile sztuk', { wartosc: stan.sztuki, placeholder: 'np. 3000' })}${poleBudzetu('za sztukę')}</div>`)}`;
  if (a === 'vip') return `${uwaga}${pytanie('q-liczby', 'Dla ilu osób i za ile?', `<div class="pola-liczb">${pole('osoby', 'Ile osób', { wartosc: stan.osoby, placeholder: 'np. 50' })}${poleBudzetu('na osobę')}</div>`)}
    ${pytanie('q-pudelko', 'Opakowanie prezentowe', chipy('opakowanie', [[true, 'Tak, w pudełku'], [false, 'Nie trzeba']]), 'Pudełko liczymy w budżecie na osobę.')}`;
  return `${uwaga}${pytanie('q-liczby', dzieci() ? 'Ile dzieci, ile rzeczy, jaki budżet?' : 'Ile osób, ile rzeczy, jaki budżet?', `<div class="pola-liczb">${pole('osoby', dzieci() ? 'Ile dzieci' : 'Ile osób', { wartosc: stan.osoby, placeholder: 'np. 120' })}${poleBudzetu(naGlowe())}</div>
      <div class="wybor"><span id="l-wpak">Ile gadżetów w pakiecie</span><div role="group" aria-labelledby="l-wpak">${chipy('wPakiecie', [[2, '2'], [3, '3'], [4, '4'], [5, '5'], ['dobierz', 'Dobierz za mnie']])}</div></div>
      <div class="wybor"><span>Dodatki</span><div class="opcje">${przelacznik('opakowanie', 'W pudełku prezentowym', 'Cały pakiet w jednym opakowaniu')}${przelacznik('bogatszy', 'Bogatszy zestaw dla najważniejszych osób', 'Ten sam pakiet plus coś z wyższej półki')}</div></div>
      ${stan.bogatszy ? `<div class="pola-liczb">${pole('bogatszyOsoby', 'Ile najważniejszych osób', { wartosc: stan.bogatszyOsoby, placeholder: 'np. 50', opis: 'Wliczone w liczbę osób wyżej.' })}${pole('bogatszyBudzet', 'Budżet na ich pakiet (zł netto)', { wartosc: stan.bogatszyBudzet, placeholder: 'np. 450', tryb: 'decimal' })}</div>` : ''}`)}`;
}
const sumaProgowTxt = () => { const p = pulaProgow(), n = (stan.progi ?? []).reduce((t, x) => t + (Number(x.ile) || 0), 0); return p ? `Pula nagród: <strong>${kwota(p)} netto</strong> · ${liczbaTxt(n)} ${odmiana(n, 'nagroda', 'nagrody', 'nagród')}` : 'Pula nagród policzy się sama, gdy wpiszesz liczby.'; };
function krok4() {
  const loteria = akcja() === 'progi' && stan.rodzajProgow === 'loteria';
  const dzis = new Date().toISOString().slice(0, 10);
  return `${pytanie('q-kiedy', 'Na kiedy?', `<div class="pole pole-data"><label for="p-kiedy">Data wręczenia</label><input id="p-kiedy" type="date" data-pole="kiedy" min="${dzis}" value="${esc(stan.kiedy ?? '')}"></div>
      ${loteria ? '<p class="uwaga"><strong>Przy loterii termin dyktuje urząd.</strong> Decyzja o zezwoleniu może zapaść nawet 2 miesiące po złożeniu wniosku.</p>' : ''}`, 'W sklepie odpadną produkty, których nie zrobimy na ten dzień. Makieta terminów jeszcze nie zna, więc każdy potwierdzimy w ofercie.')}
  ${pytanie('q-dostawa', 'Jak trafi do odbiorcy?', kafle('dostawa', DOSTAWA, 'kafle-waskie'), 'Od tego zależy waga, gabaryt i opakowanie.')}
  ${pytanie('q-opcje', 'Coś jeszcze? <span class="meta">(nieobowiązkowo)</span>', `<div class="opcje">${OPCJE.filter(([k]) => !(k === 'imie' && ukryjImie())).map(([k, t]) => przelacznik(k, t)).join('')}</div>
      ${ukryjImie() ? '<p class="meta">Przy ponad 1000 sztuk imion nie proponujemy: każda sztuka to osobny projekt do druku i osobna paczka do posortowania.</p>' : ''}`)}
  ${pytanie('q-logo', 'Logo', `<div id="logo-pole" class="logo-pole"></div><div id="logo-pytanie"></div>`, 'Od liczby kolorów zależy technika i cena nadruku. Plik zostaje w Twojej przeglądarce.')}
  <div class="pole"><label for="p-unikac">Czego unikać? <span class="meta">(nieobowiązkowo)</span></label><input id="p-unikac" data-pole="unikac" value="${esc(stan.unikac ?? '')}" placeholder="np. plastik, kolor zielony, kubki" autocomplete="off"></div>`;
}

/* ── Logo w kroku 4 (wspólne ze sceną i kartami: sessionStorage „pd-logo”) ──────────────────────────── */
const ikonaWgraj = '<svg class="ikona" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0-4 4m4-4 4 4M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3"/></svg>';
let analiza = null;
async function rysujLogo() {
  const el = $('#logo-pole'); if (!el) return;
  const src = sessionStorage.getItem(LOGO);
  el.innerHTML = src
    ? `<div class="logo-wgrane"><img src="${src}" alt="Wgrane logo"><span class="meta" id="logo-kolory">Sprawdzam kolory…</span><label class="link-przycisk">Zmień<input type="file" accept="image/png,image/svg+xml,image/jpeg,image/webp" class="ukryte"></label></div>`
    : `<label class="przycisk drugi wgraj" tabindex="0">${ikonaWgraj}<span>Wgraj logo</span><input type="file" accept="image/png,image/svg+xml,image/jpeg,image/webp" class="ukryte" tabindex="-1"></label><p class="meta">Bez logo policzymy nadruk w 1 kolorze i zaznaczymy to w ofercie.</p>`;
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
    <p class="meta">Warianty liczymy z nadrukiem w 1 kolorze. Pełne kolory policzy sklep w koszyku – zwykle drożej.</p></div>` : '';
}
tresc.addEventListener('change', (e) => {
  if (e.target.type !== 'file') return;
  const f = e.target.files?.[0]; if (!f) return;
  if (f.size > 2_000_000) { notkaMakiety('Plik jest większy niż 2 MB. Wgraj mniejszy albo prześlij logo razem z ofertą.'); return; }
  const r = new FileReader();
  r.onload = () => zapiszLogo(r.result);
  r.readAsDataURL(f);
});
tresc.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.wgraj')) { e.preventDefault(); e.target.querySelector('input').click(); } });
addEventListener('pd-logo', () => rysujLogo());

/* ── Dopasowanie do policzonej akcji ───────────────────────────────────────────────────────────────── */
function dopasuj(s = stan) {
  const a = s.akcja ?? 'pakiety';
  if (s.odbiorca === 'dzieci' && s.wiek === 'do3') return null;
  if (a === 'progi') return 'progi';
  if (s.odbiorca === 'dzieci') return 'dzieci';
  if (a === 'vip') return 'vip';
  if (a === 'jeden') return 'targi';
  const b = budzetNaSzt(s) ?? 0;
  if (b >= 150 && ['vip', 'kontrahenci'].includes(s.odbiorca)) return 'vip';
  return b >= 100 ? 'szkolenie' : 'konferencja';
}
function roznice(id, s = stan) {
  const w = SC[id].odpowiedzi, r = [];
  if (s.odbiorca && s.odbiorca !== w.odbiorca) r.push(`odbiorca: u Ciebie „${etykieta(ODBIORCY, s.odbiorca)}”, w przykładzie „${etykieta(ODBIORCY, w.odbiorca)}”`);
  if ((s.akcja ?? 'pakiety') !== w.akcja) r.push(`rodzaj akcji: u Ciebie „${etykieta(AKCJE, s.akcja ?? 'pakiety')}”, w przykładzie „${etykieta(AKCJE, w.akcja)}”`);
  if (id === 'dzieci' && s.wiek === '8-14') r.push('wiek: przykład liczyliśmy dla dzieci 3–7 lat; starszym pasuje, ale dla nich sklep dobierze też np. zeszyty i długopisy');
  if (w.akcja === 'pakiety' && s.wPakiecie && s.wPakiecie !== 'dobierz' && Number(s.wPakiecie) !== w.wPakiecie) r.push(`liczba gadżetów w pakiecie: u Ciebie ${s.wPakiecie}, w przykładzie ${w.wPakiecie}`);
  const b = budzetNaSzt(s);
  if (w.akcja !== 'progi' && b && Math.abs(b - w.budzet) / w.budzet > 0.2) r.push(`budżet: u Ciebie ${kwota(Math.round(b * 100) / 100)} ${w.akcja === 'jeden' ? 'za sztukę' : 'na osobę'}, w przykładzie ${kwota(w.budzet)}`);
  return r;
}

/* ── Wariant dla odpowiedzi klienta: ceny przeliczone dla jego nakładu ─────────────────────────────── */
function cenaSzt(kod, n, grawer) {
  const p = P[kod]; if (!n) return null;
  const tab = grawer && p.cenyGrawer ? p.cenyGrawer : p.ceny;
  let c = null, t = null;
  p.naklady.forEach((prog, i) => { if (prog <= n && tab[i]) { c = tab[i]; t = grawer && p.cenyGrawer ? 'grawer' : p.techniki[i]; } });
  return c == null ? null : { g: c, technika: t };
}
const zamiany = {}; // `${sciezka}|${wariant}|${indeks}` → kod wybrany przez „pokaż inne”
function policz(id, rodzaj) {
  const sc = SC[id], s = stan, w = sc.odpowiedzi;
  const grupy = [], pozycje = [], uwagi = [];
  const grawerChce = !!s.grawer;
  const dodaj = (x, i, n, grupa) => {
    const kod = zamiany[`${id}|${rodzaj}|${i}`] ?? x.kod;
    const grawer = grawerChce && x.slot !== 'opakowanie'; // pudełko dostaje nadruk, grawer idzie na upominek
    const c = cenaSzt(kod, n, grawer);
    pozycje.push({ ...x, i, kod, kodOryg: x.kod, ilosc: n, grupa, cena: c?.g ?? null, technika: c?.technika ?? null, wartosc: c ? c.g * n : null, grawerUzyty: grawer && !!P[kod].cenyGrawer, grawerBrak: grawer && !P[kod].cenyGrawer });
  };
  const lista = sc.warianty[rodzaj] ?? [];
  if (id === 'progi') {
    const mojeProgi = (s.progi ?? []).filter((p) => p.ile > 0 && p.wartosc > 0);
    const brakDopasowania = [];
    mojeProgi.forEach((p, ip) => {
      const g = sc.grupy.find((x) => x.wartosc === Number(p.wartosc));
      const gid = `moj-${ip}`;
      grupy.push({ id: gid, nazwa: p.nazwa || `Próg ${ip + 1}`, ilosc: Number(p.ile), wartosc: Number(p.wartosc), zestaw: g && sc.uwagiProgow?.[g.id], liczony: !!g });
      if (!g) { brakDopasowania.push(p.wartosc); return; }
      lista.forEach((x, i) => { if (x.grupa === g.id) dodaj(x, i, Number(p.ile), gid); });
    });
    if (brakDopasowania.length) uwagi.push(`Progów za ${brakDopasowania.map((v) => kwota(Number(v))).join(', ')} makieta nie ma policzonych (gotowe są progi ${sc.grupy.map((g) => kwota(g.wartosc)).join(', ')}). W sklepie policzy je silnik.`);
  } else {
    const n = ilosc(s) ?? (w.akcja === 'jeden' ? w.sztuki : w.osoby);
    const bog = id === 'szkolenie' && s.bogatszy && s.bogatszyOsoby > 0;
    const innyOdbiorca = s.odbiorca && s.odbiorca !== w.odbiorca; // nazwa grupy z przykładu („Pakiet uczestnika”) pasuje tylko do jego odbiorcy
    grupy.push({ id: 'g', nazwa: innyOdbiorca ? (w.akcja === 'jeden' ? 'Gadżet' : 'Pakiet') : sc.grupy[0].nazwa, ilosc: n, naOsobe: w.akcja !== 'jeden' });
    // pudełko: przy upominku VIP domyślnie tak (chyba że klient powie „nie trzeba”), w pakietach tylko na życzenie
    const pudelko = id === 'vip' ? s.opakowanie !== false : !!s.opakowanie;
    lista.forEach((x, i) => { if (x.slot === 'opakowanie' && !pudelko) return; dodaj(x, i, n, 'g'); });
    if (bog) {
      const nb = Math.max(Number(s.bogatszyOsoby), 50);
      grupy.push({ id: 'b', nazwa: sc.grupy[1].nazwa, ilosc: Number(s.bogatszyOsoby), naOsobe: true });
      (sc.bogatszy[rodzaj] ?? []).forEach((x, i) => dodaj(x, 100 + i, nb, 'b'));
      if (s.bogatszyOsoby < 50) uwagi.push(`Dodatek liczymy przy 50 szt., bo tyle wynosi najmniejszy nakład w cenniku. Przy ${osob(Number(s.bogatszyOsoby))} cenę podamy w ofercie.`);
    }
    if (s.bogatszy && id !== 'szkolenie') uwagi.push('Bogatszy zestaw makieta ma policzony tylko w przykładzie szkolenia. Tutaj dołoży go sklep.');
    if (s.opakowanie && !lista.some((x) => x.slot === 'opakowanie')) uwagi.push('Pudełka w tym przykładzie nie liczyliśmy. Dobierze je sklep, a cena wejdzie do budżetu na osobę.');
  }
  const suma = pozycje.reduce((t, x) => t + (x.wartosc ?? 0), 0);
  if (pozycje.some((x) => x.cena == null)) uwagi.push('Przy nakładzie poniżej 50 szt. cennik milczy. Cenę tych pozycji podamy w ofercie.');
  if (pozycje.some((x) => x.ilosc > 5000)) uwagi.push('Powyżej 5000 szt. liczymy cenę z progu 5000 szt. Przy większym nakładzie bywa niższa – potwierdzimy w ofercie.');
  if (pozycje.some((x) => x.grawerUzyty || /grawer/i.test(x.technika ?? ''))) uwagi.push('Grawer ma jeden kolor i ten kolor wynika z materiału, nie z księgi znaku. Za to nie schodzi.');
  if (pozycje.some((x) => x.grawerBrak)) uwagi.push('Części pozycji nie da się grawerować. Tam liczymy najtańszy nadruk.');
  if (pozycje.some((x) => /ceramiczne/.test(P[x.kod].kategoria) && /tampo/i.test(x.technika ?? ''))) uwagi.push('Tampodruk na ceramice nie lubi zmywarki. Jeśli kubki pójdą do zmywarki, wybierz nadruk wypalany.');
  if (s.imie && !ukryjImie()) uwagi.push('Imię na każdej sztuce: tej wyceny sklep jeszcze nie liczy. Cenę dopisze Ania, pozycja ma flagę „do potwierdzenia”.');
  if (s.kolory === 'pelne') uwagi.push('Ceny są dla nadruku w 1 kolorze. Logo w pełnych kolorach policzy sklep w koszyku.');
  if (s.eko) uwagi.push('Materiał każdej pozycji podajemy za producentem. Słowa „eko” bez certyfikatu nie używamy.');
  if (id === 'dzieci') uwagi.push('Dobraliśmy rzeczy bez elektroniki, magnesów i ostrych elementów (według opisu producenta). Wiek i zgodność z normą zabawek potwierdzimy u producenta, zanim wyślemy ofertę. Do tego czasu nie piszemy, że coś jest bezpieczne dla dzieci.');
  return { grupy, pozycje, suma, uwagi };
}

/* ── Ekran wyników ─────────────────────────────────────────────────────────────────────────────────── */
function zdjecie(kod, w = 64) { const p = P[kod]; return `<span class="miniatura" style="--barwa:${p.barwa ?? 'transparent'}">${p.zdjecie ? `<img src="${esc(p.zdjecie)}" alt="" loading="lazy" width="${w}" height="${w}">` : ''}</span>`; }
const jestGrawer = (x) => x.grawerUzyty || /grawer/i.test(x.technika ?? '');
const opisZnakowania = (x) => (x.grawerUzyty ? 'grawer' : !x.technika ? 'nadruk, 1 kolor' : jestGrawer(x) ? malaLitera(x.technika) : `${malaLitera(x.technika)}, 1 kolor`);
function pozycjaHtml(id, rodzaj, x, bezDlaczego = false) {
  const p = P[x.kod], brak = p.stanKolor < x.ilosc;
  const inne = [...new Set([x.kodOryg, ...(x.inne ?? [])])].filter((k) => k && k !== x.kod && P[k]); // z oryginałem: da się wrócić
  const idInne = `inne-${rodzaj}-${x.i}`;
  return `<li class="poz-wariantu">
    ${zdjecie(x.kod)}
    <div class="poz-tresc">
      <a class="poz-nazwa" href="produkt.html?k=${esc(x.kod)}">${esc(p.nazwa)}</a>
      <span class="poz-liczby liczba">${sztuk(x.ilosc)} × ${zlg(x.cena)} <strong>${x.wartosc != null ? zl(x.wartosc / 100) : ''}</strong></span>
      <span class="meta">${opisZnakowania(x)}${p.material ? ` · ${esc(p.material)}` : ''}</span>
      ${bezDlaczego ? '' : `<p class="dlaczego">${esc(x.dlaczego)}</p>`}
      <p class="${brak ? 'stan-brak' : 'stan-ok'}">${brak ? `Na stanie ${liczbaTxt(p.stanKolor)} z ${sztuk(x.ilosc)} w jednym kolorze. Resztę domówimy, termin w ofercie.` : `Na stanie: ${sztuk(p.stanKolor)} w jednym kolorze.`}</p>
      ${inne.length ? `<button type="button" class="link-przycisk" aria-expanded="false" aria-controls="${idInne}" data-akcja="pokaz-inne">Pokaż inne (${inne.length})</button>
        <ul class="inne-lista" id="${idInne}" hidden>${inne.map((k) => { const c = cenaSzt(k, x.ilosc, x.grawerUzyty); return `<li>${zdjecie(k, 48)}<span><span class="inne-nazwa">${esc(P[k].nazwa)}</span><span class="meta liczba">${zlg(c?.g)} za szt.</span></span>
          <button type="button" class="przycisk drugi maly" data-akcja="zamien" data-sciezka="${id}" data-wariant="${rodzaj}" data-i="${x.i}" data-kod="${esc(k)}" aria-label="Wybierz: ${esc(P[k].nazwa)}">Wybierz</button></li>`; }).join('')}</ul>` : ''}
    </div></li>`;
}
function wariantHtml(id, [rodzaj, nazwa, opis]) {
  const w = policz(id, rodzaj);
  if (!w.pozycje.length) return `<article class="wariant" id="w-${rodzaj}" aria-labelledby="h-${rodzaj}"><h3 class="wariant-nazwa" id="h-${rodzaj}">${nazwa}</h3><p>Tego wariantu nie dało się złożyć z katalogu przy tych warunkach.</p></article>`;
  const budzet = budzetLacznie() ?? budzetLacznie(SC[id].odpowiedzi);
  const uzycie = budzet ? Math.round((w.suma / 100 / budzet) * 100) : null;
  const braki = w.pozycje.filter((x) => P[x.kod].stanKolor < x.ilosc).length;
  const kiedy = stan.kiedy ? `Na ${new Date(stan.kiedy).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' })}: ` : '';
  const termin = braki ? `${kiedy}${braki} z ${w.pozycje.length} ${odmiana(w.pozycje.length, 'pozycji', 'pozycji', 'pozycji')} nie ma na stanie w całości. Czy producent zdąży, potwierdzimy w ofercie.`
    : `${kiedy}${kiedy ? 'wszystko' : 'Wszystko'} leży na magazynie (stan z 17.12.2026). Termin z nadrukiem potwierdzimy w ofercie.`;
  return `<article class="wariant wariant-${rodzaj}" id="w-${rodzaj}" aria-labelledby="h-${rodzaj}">
    <header class="wariant-glowa">
      <h3 class="wariant-nazwa" id="h-${rodzaj}">${nazwa}</h3>
      <p class="meta">${opis}</p>
      <p class="wariant-suma liczba">${zl(w.suma / 100)} <span class="meta">netto</span></p>
      ${uzycie != null ? `<div class="budzet-pasek${uzycie > 100 ? ' ponad' : ''}" aria-hidden="true"><span style="width:${Math.min(100, uzycie)}%"></span></div>
        <p class="meta liczba">${uzycie > 100 ? `Przekracza budżet o ${zl(w.suma / 100 - budzet)}` : `${uzycie}% ${id === 'progi' ? 'puli nagród' : 'budżetu'} · zostaje ${zl(budzet - w.suma / 100)}`}</p>` : ''}
    </header>
    ${w.grupy.map((g) => {
      const poz = w.pozycje.filter((x) => x.grupa === g.id);
      const naSzt = poz.reduce((t, x) => t + (x.cena ?? 0), 0);
      const zestaw = !!g.wartosc && poz.length > 1;
      return `<section class="wariant-grupa" aria-label="${esc(g.nazwa)}">
        <h4 class="grupa-tytul">${esc(g.nazwa)} <span class="meta liczba">${g.wartosc ? `${sztuk(g.ilosc)} po ${kwota(g.wartosc)}` : g.naOsobe ? `${osob(g.ilosc)} · ${zlg(naSzt)} ${naGlowe()}` : sztuk(g.ilosc)}</span></h4>
        ${zestaw ? `<p class="dlaczego"><strong>${esc(poz[0].motyw ?? 'Zestaw')}</strong>: ${poz.length} ${odmiana(poz.length, 'rzecz', 'rzeczy', 'rzeczy')}, razem ${zlg(naSzt)} za komplet. ${esc(poz[0].dlaczego)}</p>` : ''}
        ${g.zestaw ? `<p class="uwaga-zestawu">Katalog nie ma jednej rzeczy za ${kwota(g.wartosc)}. Najdroższy produkt przy ${sztuk(g.ilosc)} kosztuje ${zlg(g.zestaw.najdrozszy)}, więc ułożyliśmy zestaw. Wolisz jedną nagrodę tej wartości? Ania poszuka jej poza katalogiem.</p>` : ''}
        ${g.liczony === false ? '<p class="uwaga-zestawu">Ten próg policzy sklep.</p>' : ''}
        <ul class="pozycje-wariantu">${poz.map((x) => pozycjaHtml(id, rodzaj, x, zestaw)).join('')}</ul></section>`;
    }).join('')}
    <div class="wariant-stopka">
      <p class="termin">${esc(termin)}</p>
      ${w.uwagi.length ? `<ul class="uwagi-wariantu">${w.uwagi.map((u) => `<li>${esc(u)}</li>`).join('')}</ul>` : ''}
      <button type="button" class="przycisk" data-akcja="biore" data-wariant="${rodzaj}">Biorę ten wariant</button>
    </div>
  </article>`;
}
function ekranWynikow() {
  const id = dopasuj();
  if (!id) {
    return `<section class="wyniki" aria-labelledby="h-do3"><h2 class="h2" id="h-do3">Dla dzieci do 3 lat nie układamy wariantów automatycznie</h2>
      <div class="karta-ani"><span class="awatar" aria-hidden="true"></span><div><p>Dla najmłodszych proponujemy wyłącznie produkty, które producent oznacza jako przeznaczone dla tego wieku, z deklaracją zgodności dla zabawek. W danych katalogu takich oznaczeń jeszcze nie ma.</p>
      <p>Tę akcję poprowadzi Ania z naszego zespołu: sprawdzi dokumenty u producentów i odezwie się z propozycją. Twoje odpowiedzi i opis trafią do niej razem z zapytaniem.</p>
      <button type="button" class="przycisk" data-makieta="W sklepie zapytanie z odpowiedziami z wywiadu trafi do Ani. W makiecie nic nie wysyłamy.">Przekaż akcję Ani</button>
      <button type="button" class="link-przycisk" data-idz="1">Zmień wiek dzieci</button></div></div></section>`;
  }
  const r = roznice(id);
  const lacznie = budzetLacznie() ?? 0;
  const najwiekszy = Math.max(...WARIANTY.map(([rodzaj]) => policz(id, rodzaj).suma / 100));
  const ania = Math.max(lacznie, najwiekszy) > PROG_ANI;
  return `<section class="wyniki" aria-label="Warianty">
    <div class="wyniki-glowa">
      <p class="odpowiedzi-wyniki">${podsumowanie().map(([k, v]) => `<span><strong>${k}:</strong> ${esc(v)}</span>`).join('')}</p>
      <p class="meta">Ceny netto za sztukę z nadrukiem w jednym miejscu (najtańsza technika przy tym nakładzie, 1 kolor). Dane katalogu z 17.12.2026.</p>
      <nav class="skok-wariantow" aria-label="Przejdź do wariantu">${WARIANTY.map(([rodzaj, nazwa]) => `<a href="#w-${rodzaj}">${nazwa}</a>`).join('')}</nav>
    </div>
    ${r.length ? `<div class="notka-dopasowania"><p><strong>Najbliżej Twojej akcji jest przykład „${esc(SC[id].tytul)}”.</strong> Makieta ma policzone z góry sześć takich przykładów. Różnice: ${esc(r.join('; '))}.</p>
      <p class="meta">Ilości i ceny przeliczyliśmy dla Twojego nakładu, a produkty dobrał przykład. W sklepie silnik dobierze je dokładnie pod Twoje odpowiedzi.</p></div>` : ''}
    ${ania ? `<div class="karta-ani"><span class="awatar" aria-hidden="true"></span><p><strong>Akcja na ponad ${kwota(PROG_ANI)} netto.</strong> Warianty widzisz od razu, ale ofertę poprowadzi Ania z naszego zespołu. Przy takiej skali każdy grosz na sztuce to tysiące złotych na fakturze.</p></div>` : ''}
    ${rysujNotki(notkiFormalne())}
    <div class="warianty">${WARIANTY.map((w) => wariantHtml(id, w)).join('')}</div>
    <div class="wyniki-akcje"><button type="button" class="przycisk drugi" data-idz="1">Zmień odpowiedzi</button><button type="button" class="link-przycisk" data-akcja="od-nowa">Zacznij od nowa</button></div>
  </section>`;
}

/* ── Rysowanie i nawigacja ─────────────────────────────────────────────────────────────────────────── */
const krokTeraz = () => { const m = /^#krok-([1-4])$/.exec(location.hash); return m ? Number(m[1]) : location.hash === '#warianty' ? 5 : 1; };
function postep(k) {
  return `<ol class="postep" aria-label="Postęp wywiadu">${KROKI.map((t, i) => {
    const nr = i + 1, stanK = nr < k ? 'zrobiony' : nr === k ? 'teraz' : 'dalej';
    const wnetrze = `<span class="postep-nr">${nr}</span><span class="postep-nazwa">${t}</span>`;
    return `<li class="postep-${stanK}"${nr === k ? ' aria-current="step"' : ''}>${nr === k ? `<span class="postep-pole">${wnetrze}</span>` : `<button type="button" class="postep-pole" data-idz="${nr}">${wnetrze}${nr < k ? '<span class="ukryte"> (zrobione)</span>' : ''}</button>`}</li>`;
  }).join('')}</ol>`;
}
function rysuj(przewin = true) {
  let k = krokTeraz();
  if (k === 5 && dopasuj() && braki().length) { pokazBledy = true; location.hash = 'krok-3'; return; }
  const tytul = KROKI[k - 1];
  tresc.innerHTML = `<div class="kontener wywiad${k === 5 ? ' wywiad-wyniki' : ''}">
    <header class="wywiad-glowa">
      <p class="nadtytul">Asystent kampanii${k < 5 ? ` · krok ${k} z 4` : ''}</p>
      <h1 class="h1 wywiad-tytul" id="${k < 5 ? 'h-krok' : 'h-wyniki'}" tabindex="-1">${k < 5 ? tytul : dopasuj() ? 'Trzy warianty dla Twojej akcji' : 'Tę akcję poprowadzi Ania'}</h1>
      ${postep(k)}
    </header>
    <div class="wywiad-uklad">
      <div class="wywiad-krok krok-wejscie">${k === 1 ? krok1() : k === 2 ? krok2() : k === 3 ? krok3() : k === 4 ? krok4() : ekranWynikow()}
        ${k < 5 ? `<div class="wywiad-nawigacja">
          ${k > 1 ? '<button type="button" class="przycisk drugi" data-nawig="-1">Wstecz</button>' : '<a class="przycisk drugi" href="index.html">Wróć do sklepu</a>'}
          <button type="button" class="przycisk" data-nawig="1">${k === 4 ? 'Pokaż 3 warianty' : 'Dalej'}</button>
          <span class="meta">${k === 3 ? 'Liczb nie da się pominąć – bez nich nie policzymy cen.' : 'Każde pytanie poza liczbami możesz pominąć.'}</span></div>` : ''}
      </div>
      ${k < 5 ? '<aside class="szukam" id="szukam" aria-label="Twoje odpowiedzi"></aside>' : ''}
    </div></div>`;
  rysujPodsumowanie();
  if (k === 4) rysujLogo();
  if (k === 3 && pokazBledy) pokazBraki();
  if (przewin) {
    const h = $('#h-krok') ?? $('#h-wyniki');
    window.scrollTo({ top: 0, behavior: 'instant' });
    h?.focus({ preventScroll: true });
  }
}
let pokazBledy = false;
function pokazBraki() {
  const b = braki();
  for (const [pole2, txt] of b) { const el = $(`#b-${pole2}`); if (el) { el.textContent = txt; el.hidden = false; } $(`#p-${pole2}`)?.setAttribute('aria-invalid', 'true'); }
  return b;
}
function idz(k) {
  if (k === 5 || (k === 4 && krokTeraz() === 3)) {
    pokazBledy = true;
    if (krokTeraz() === 3 && braki().length && dopasuj() !== null) { pokazBraki(); const pierwszy = braki()[0][0]; ($(`#p-${pierwszy}`) ?? $('[data-prog]'))?.focus(); return; }
  }
  if (k === 5 && dopasuj() && braki().length) { location.hash = 'krok-3'; return; }
  location.hash = k === 5 ? 'warianty' : `krok-${k}`;
}
addEventListener('hashchange', () => rysuj());

/* ── Zdarzenia ─────────────────────────────────────────────────────────────────────────────────────── */
const wartoscZ = (v) => (v === 'true' ? true : v === 'false' ? false : /^\d+$/.test(v) ? Number(v) : v);
tresc.addEventListener('click', (e) => {
  const b = e.target.closest('button, a[data-idz]'); if (!b) return;
  const d = b.dataset;
  if (d.k) {
    const v = wartoscZ(d.v);
    stan[d.k] = stan[d.k] === v ? undefined : v; // drugi klik zdejmuje wybór – każde pytanie można pominąć
    if (d.k === 'odbiorca' && v !== 'dzieci') delete stan.wiek;
    if (d.k === 'akcja' && v === 'progi' && !stan.progi?.length) stan.progi = [];
    zapisz();
    const fokus = `[data-k="${d.k}"][data-v="${CSS.escape(d.v)}"]`;
    rysuj(false); $(fokus)?.focus();
    return;
  }
  if (d.przelacz) {
    stan[d.przelacz] = !stan[d.przelacz];
    if (d.przelacz === 'bogatszy' && stan.bogatszy) { stan.bogatszyOsoby ??= ''; stan.bogatszyBudzet ??= ''; }
    zapisz(); rysuj(false); $(`[data-przelacz="${d.przelacz}"]`)?.focus(); return;
  }
  if (d.nawig) { idz(krokTeraz() + Number(d.nawig)); return; }
  if (d.idz) { e.preventDefault(); idz(Number(d.idz)); return; }
  const a = d.akcja;
  if (a === 'czytaj-opis') {
    stan.opis = $('#p-opis').value.trim();
    komunikatOpisu = stan.opis ? zastosujOpis(stan.opis) : 'Najpierw wpisz kilka słów o akcji.';
    zapisz(); rysuj(false); $('[data-akcja="czytaj-opis"]')?.focus(); return;
  }
  if (a === 'dodaj-prog') { stan.progi = [...(stan.progi?.length ? stan.progi : [{ nazwa: '', ile: '', wartosc: '' }]), { nazwa: '', ile: '', wartosc: '' }]; zapisz(); rysuj(false); $(`[data-prog="${stan.progi.length - 1}"][data-pp="nazwa"]`)?.focus(); return; }
  if (a === 'usun-prog') { stan.progi.splice(Number(d.i), 1); zapisz(); rysuj(false); $('[data-akcja="dodaj-prog"]')?.focus(); return; }
  if (a === 'przyklad-progow') { stan.progi = structuredClone(PRZYKLAD_PROGOW); zapisz(); rysuj(false); $('#suma-progow')?.focus(); return; }
  if (a === 'pokaz-inne') { const l = document.getElementById(b.getAttribute('aria-controls')); l.hidden = !l.hidden; b.setAttribute('aria-expanded', String(!l.hidden)); return; }
  if (a === 'zamien') {
    zamiany[`${d.sciezka}|${d.wariant}|${d.i}`] = d.kod;
    const art = $(`#w-${d.wariant}`), id = d.sciezka;
    art.outerHTML = wariantHtml(id, WARIANTY.find(([r]) => r === d.wariant));
    $(`#w-${d.wariant} .poz-wariantu a[href$="${CSS.escape(d.kod)}"]`)?.focus();
    notkaMakiety(`Podmienione na: ${P[d.kod].nazwa}. Suma wariantu przeliczona.`);
    return;
  }
  if (a === 'biore') { doKoszyka(d.wariant); return; }
  if (a === 'od-nowa') { stan = {}; komunikatOpisu = null; Object.keys(zamiany).forEach((k) => delete zamiany[k]); zapisz(); history.replaceState(null, '', 'asystent.html'); idz(1); rysuj(); }
});
tresc.addEventListener('input', (e) => {
  const el = e.target, d = el.dataset;
  if (d.pole) {
    const tekstowe = ['opis', 'unikac', 'kiedy', 'budzetNa'];
    const n = Number(el.value.replace(/\s|zł/g, '').replace(',', '.'));
    stan[d.pole] = tekstowe.includes(d.pole) ? el.value : Number.isFinite(n) && n > 0 ? n : '';
    zapisz();
    el.removeAttribute('aria-invalid'); const bl = $(`#b-${d.pole}`); if (bl) bl.hidden = true;
    const ob = $('#o-budzet'); if (ob) ob.textContent = przeliczBudzet();
    rysujPodsumowanie();
    return;
  }
  if (d.prog !== undefined) {
    stan.progi = stan.progi?.length ? stan.progi : [{ nazwa: '', ile: '', wartosc: '' }];
    const p = stan.progi[Number(d.prog)];
    p[d.pp] = d.pp === 'nazwa' ? el.value : Number(el.value.replace(/\s|zł/g, '').replace(',', '.')) || '';
    zapisz();
    const r = $(`[data-razem="${d.prog}"]`); if (r) r.textContent = p.ile && p.wartosc ? kwota(p.ile * p.wartosc) : '–';
    $('#suma-progow').innerHTML = sumaProgowTxt();
    const bl = $('#b-progi'); if (bl) bl.hidden = true;
    rysujPodsumowanie();
  }
});
tresc.addEventListener('change', (e) => { if (e.target.dataset.pole === 'budzetNa') { stan.budzetNa = e.target.value; zapisz(); $('#o-budzet').textContent = przeliczBudzet(); rysujPodsumowanie(); } });

/* ── „Biorę ten wariant” → koszyk z grupami (§6; w makiecie w pamięci karty) ────────────────────────── */
function doKoszyka(rodzaj) {
  const id = dopasuj(), w = policz(id, rodzaj), nazwa = WARIANTY.find(([r]) => r === rodzaj)[1];
  const koszyk = {
    wariant: nazwa, akcja: SC[id].tytul, podsumowanie: podsumowanie().map(([k, v]) => `${k}: ${v}`), opis: stan.opis ?? '', uwagi: w.uwagi,
    suma: (w.suma / 100).toFixed(2),
    grupy: w.grupy.map((g) => ({
      nazwa: g.nazwa, opis: g.wartosc ? `${sztuk(g.ilosc)} po ${kwota(g.wartosc)}` : g.naOsobe ? osob(g.ilosc) : sztuk(g.ilosc),
      pozycje: w.pozycje.filter((x) => x.grupa === g.id).map((x) => ({ kod: x.kod, nazwa: P[x.kod].nazwa, zdjecie: P[x.kod].zdjecie, barwa: P[x.kod].barwa, ilosc: x.ilosc,
        znakowanie: opisZnakowania(x), cenaSzt: x.cena != null ? (x.cena / 100).toFixed(2) : null, wartosc: x.wartosc != null ? (x.wartosc / 100).toFixed(2) : null,
        brak: P[x.kod].stanKolor < x.ilosc, imie: !!stan.imie && !ukryjImie() })),
    })),
  };
  sessionStorage.setItem(KOSZYK, JSON.stringify(koszyk));
  location.href = 'koszyk.html';
}

if (!location.hash) history.replaceState(null, '', '#krok-1');
rysuj(false);

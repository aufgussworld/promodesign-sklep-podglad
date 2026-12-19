/* Asystent kampanii – wywiad na kafelkach i trzy gotowe warianty (makieta).
   Projekt: promodesign-sklep/docs/superpowers/specs/2026-12-18-asystent-wywiad-design.md (§4–§7, §9 „Rozstrzygnięcia”).
   Makieta nie woła silnika. Warianty składa w przeglądarce assets/asystent-dobor.js z pul produktów przygotowanych
   przez narzedzia/pule-asystenta.mjs (dane/asystent-pule.json): pod nakład, budżet, pudełko, sposób dostarczenia,
   grawer, materiały i listę „czego unikać” z odpowiedzi. Modelu językowego nie ma: „dlaczego to” pochodzi ze słownika
   zdań (assets/asystent-teksty.js), a opis „po swojemu” czyta prosty słownik słów (w sklepie zrobi to model, §9). */
import { osadz, zl, esc, odmiana, notkaMakiety } from './sklep.js';
import { WYWIAD, PRZYKLADY, koloryLogo } from './asystent.js';
import { zapiszLogo, LOGO } from './logo.js';
import { dobor, RODZAJE, MIN_NAKLAD } from './asystent-dobor.js';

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
  ['zakupy', 'Nagrody za zakupy', 'Kupujesz za tyle, dostajesz to'], ['lojalnosc', 'Program lojalnościowy', 'Zbierasz punkty, odbierasz nagrodę'],
  ['motywacja', 'Program motywacyjny dla sprzedawców', 'Kto sprzeda więcej, wybiera z wyższego progu'],
];
const DOSTAWA = [['osobiscie', 'Wręczamy osobiście'], ['stoisko', 'Rozdajemy na stoisku'], ['wysylka', 'Wysyłka pocztą lub kurierem'], ['paczka', 'W paczce z innym produktem']];
const OPCJE = [['eko', 'Materiały z recyklingu albo naturalne'], ['imie', 'Imię na każdej sztuce'], ['grawer', 'Grawer zamiast nadruku']];
const KROKI = ['Dla kogo?', 'Jaka akcja?', 'Liczby', 'Termin i szczegóły'];
const NAZWY = { pewniak: 'Pewniak', wow: 'Efekt wow', najtaniej: 'Najtaniej' };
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
const POMOCNICZE = ['zamiany', 'zamianyDla', 'przyklad', 'opis'];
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
/** Co brakuje, żeby policzyć warianty (krok 3 nie da się pominąć). */
function braki() {
  const b = [];
  if (akcja() === 'progi') {
    if (!(stan.progi ?? []).some((p) => p.ile > 0 && p.wartosc > 0)) b.push(['progi', 'Dodaj co najmniej jeden próg z liczbą sztuk i wartością nagrody.']);
    return b;
  }
  if (!ilosc()) b.push([akcja() === 'jeden' ? 'sztuki' : 'osoby', akcja() === 'jeden' ? 'Ile sztuk rozdajemy?' : 'Dla ilu osób?']);
  if (!stan.budzet) b.push(['budzet', 'Podaj budżet: na osobę albo łącznie.']);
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
    if (a === 'pakiety' && stan.wPakiecie) cz.push(stan.wPakiecie === 'dobierz' ? 'liczbę rzeczy w pakiecie dobierzemy sami' : `${stan.wPakiecie} ${odmiana(stan.wPakiecie, 'gadżet', 'gadżety', 'gadżetów')} w pakiecie`);
    if (b) cz.push(`do ${kwota(Math.round(b * 100) / 100)} ${a === 'jeden' ? 'za sztukę' : naGlowe()}${n ? ` (łącznie ${kwota(Math.round(b * n))})` : ''}`);
    if (a === 'vip' ? stan.opakowanie !== false : stan.opakowanie) cz.push('w pudełku');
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
  el.innerHTML = `<h2 class="h3">Szukam</h2>${w.length ? `<dl>${w.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : '<p class="meta">Na razie pusto. Zaznacz pierwszy kafelek, a tu zobaczysz, co już wiemy o akcji.</p>'}
    ${stan.opis ? `<p class="szukam-opis"><span class="meta">Twój opis:</span> „${esc(stan.opis)}”</p>` : ''}`;
}

/* ── Elementy formularza ───────────────────────────────────────────────────────────────────────────── */
const kafle = (klucz, lista, klasa = '') => `<div class="kafle ${klasa}">${lista.map(([v, t, o]) => `<button type="button" class="kafel" data-k="${klucz}" data-v="${v}" aria-pressed="${stan[klucz] === v}"><span class="kafel-tytul">${esc(t)}</span>${o ? `<span class="kafel-opis">${esc(o)}</span>` : ''}</button>`).join('')}</div>`;
const chipy = (klucz, lista) => `<div class="opcje">${lista.map(([v, t]) => `<button type="button" class="opcja" data-k="${klucz}" data-v="${v}" aria-pressed="${String(stan[klucz]) === String(v)}">${esc(t)}</button>`).join('')}</div>`;
const przelacznik = (klucz, t, opis = '') => `<button type="button" class="opcja" data-przelacz="${klucz}" aria-pressed="${!!stan[klucz]}">${esc(t)}${opis ? `<small>${esc(opis)}</small>` : ''}</button>`;
const pytanie = (id, tytul, srodek, opis = '') => `<fieldset class="pytanie" id="${id}"><legend>${tytul}</legend>${opis ? `<p class="meta pytanie-opis">${opis}</p>` : ''}${srodek}</fieldset>`;
const pole = (id, etyk, { wartosc = '', placeholder = '', typ = 'text', tryb = 'numeric', opis = '' } = {}) => `<div class="pole"><label for="p-${id}">${etyk}</label>
  <input id="p-${id}" data-pole="${id}" type="${typ}" inputmode="${tryb}" value="${esc(wartosc ?? '')}" placeholder="${esc(placeholder)}"${opis ? ` aria-describedby="o-${id}"` : ''} autocomplete="off">
  ${opis ? `<p class="meta" id="o-${id}">${opis}</p>` : ''}<p class="blad" id="b-${id}" aria-live="polite"></p></div>`;
function poleBudzetu(naCo) {
  return `<div class="pole"><label for="p-budzet">Budżet netto</label>
    <div class="pole-z-jednostka"><input id="p-budzet" data-pole="budzet" inputmode="decimal" value="${esc(stan.budzet ?? '')}" placeholder="np. ${naCo === 'za sztukę' ? '5' : '250'}" aria-describedby="o-budzet" autocomplete="off">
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
function notkiFormalne(s = stan) {
  const n = [];
  if ((s.akcja ?? 'pakiety') === 'progi') {
    const r = s.rodzajProgow;
    if (r === 'loteria') n.push(['Loteria wymaga zezwolenia', 'Loterię promocyjną urządza się na podstawie zezwolenia (ustawa o grach hazardowych). Według ustawy urząd ma na decyzję do 2 miesięcy, więc start akcji ustaw z zapasem. Według ustawy opłata wynosi 10% puli nagród. Kwotę i podstawę sprawdź z prawnikiem.']);
    if (r === 'konkurs') n.push(['Konkurs: zwykle bez zezwolenia, jeśli nic nie losujesz', 'Konkurs, w którym wygrywa najlepsza odpowiedź, co do zasady nie wymaga zezwolenia. Uwaga na losowanie na dowolnym etapie: może zrobić z konkursu loterię.']);
    if (r === 'zakupy' || r === 'lojalnosc') n.push(['Nagrody za zakupy to zwykle sprzedaż premiowa', 'Sprzedaż premiowa (nagroda za zakup) co do zasady nie wymaga zezwolenia. Jeśli nagrody zaczniesz losować, akcja może stać się loterią promocyjną, a wtedy zezwolenie jest potrzebne.']);
    if (r === 'motywacja') n.push(['Nagrody dla sprzedawców partnera', 'Opodatkowanie nagród dla pracowników partnera zależy od tego, kto i na jakiej podstawie je wydaje. Zanim ustalisz progi, porozmawiaj z księgowym.']);
    const ponad = (s.progi ?? []).filter((p) => p.wartosc > 2000).length;
    n.push(['Próg 2000 zł: liczy się zwykle jedna nagroda', `Zwolnienie z art. 21 ust. 1 pkt 68 ustawy o PIT dotyczy m.in. sprzedaży premiowej i części konkursów. Próg 2000 zł odnosi się do jednej nagrody. ${ponad ? `${ponad} z Twoich progów ${odmiana(ponad, 'przekracza', 'przekraczają', 'przekracza')} tę kwotę.` : 'Twoje progi są poniżej tej kwoty, ale czy zwolnienie obejmie akcję, zależy od jej formy.'} Stawkę i obowiązki płatnika sprawdź z księgowym.`]);
  }
  if (['pracownicy', 'sprzedawcy'].includes(s.odbiorca) && (s.akcja ?? '') !== 'progi') n.push(['Upominki dla pracowników', 'Prezent od firmy bywa dla pracownika przychodem. Czy trzeba od niego odprowadzić podatek, zależy od okazji i wartości, więc zapytaj księgowego.']);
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
  ${stan.akcja === 'progi' ? pytanie('q-rodzaj', 'Jak przyznajesz nagrody?', kafle('rodzajProgow', RODZAJE_PROGOW), 'Od formy akcji zależą formalności. Po wyborze pokażemy krótką notkę.') + rysujNotki(notkiFormalne().filter(([t]) => !t.startsWith('Próg 2000'))) : ''}
  ${pytanie('q-cel', 'Po co ta akcja? <span class="meta">(nieobowiązkowo)</span>', chipy('cel', CELE))}`;
}
function krok3() {
  const a = akcja();
  const uwaga = stan.akcja ? '' : '<p class="uwaga">Rodzaj akcji został pusty, więc liczymy jak pakiety. Zmienisz to w kroku 2.</p>';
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
      <div class="wybor"><span>Dodatki</span><div class="opcje">${przelacznik('opakowanie', 'W pudełku prezentowym', 'Pudełko z nadrukiem, liczone w budżecie')}${przelacznik('bogatszy', 'Bogatszy zestaw dla najważniejszych osób', 'Ten sam pakiet i jedna droższa rzecz')}</div></div>
      ${stan.bogatszy ? `<div class="pola-liczb">${pole('bogatszyOsoby', 'Ile najważniejszych osób', { wartosc: stan.bogatszyOsoby, placeholder: 'np. 50', opis: 'Wliczone w liczbę osób wyżej.' })}${pole('bogatszyBudzet', 'Budżet na ich pakiet (zł netto)', { wartosc: stan.bogatszyBudzet, placeholder: 'np. 450', tryb: 'decimal' })}</div>` : ''}`)}`;
}
const sumaProgowTxt = () => { const p = pulaProgow(), n = (stan.progi ?? []).reduce((t, x) => t + (Number(x.ile) || 0), 0); return p ? `Pula nagród: <strong>${kwota(p)} netto</strong> · ${liczbaTxt(n)} ${odmiana(n, 'nagroda', 'nagrody', 'nagród')}` : 'Pula nagród policzy się sama, gdy wpiszesz liczby.'; };
function krok4() {
  const loteria = akcja() === 'progi' && stan.rodzajProgow === 'loteria';
  const dzis = new Date().toISOString().slice(0, 10);
  return `${pytanie('q-kiedy', 'Na kiedy?', `<div class="pole pole-data"><label for="p-kiedy">Data wręczenia</label><input id="p-kiedy" type="date" data-pole="kiedy" min="${dzis}" value="${esc(stan.kiedy ?? '')}"></div>
      ${loteria ? '<p class="uwaga"><strong>Przy loterii termin dyktuje urząd.</strong> Według ustawy na decyzję o zezwoleniu ma do 2 miesięcy od złożenia wniosku.</p>' : ''}`, 'Z datą sprawdzimy u producentów, czy nadruk zdąży. Odpowiedź dostaniesz razem z ofertą.')}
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

function opisWariantu(rd, W) {
  const w = W.warianty[rd], p = W.warianty.pewniak, uz = procent(w), progi = akcja() === 'progi';
  const czego = progi ? 'puli nagród' : 'budżetu';
  const ponad = w.suma > w.budzet ? ` Przekracza ${progi ? 'pulę' : 'budżet'} o ${zl((w.suma - w.budzet) / 100)}.` : '';
  const roznica = progi ? Math.abs(w.suma - p.suma) : Math.abs(naJednostke(w) - naJednostke(p));
  const roznicaTxt = progi ? zl(roznica / 100) : `${zl(roznica / 100)} ${jednostka()}`;
  const poz = pozycjeW(w), naStanie = poz.filter((x) => P[x.kod].s >= x.ilosc).length, best = poz.filter((x) => P[x.kod].bs).length;
  const rzeczy = (n) => `${n} z ${poz.length} ${odmiana(poz.length, 'rzeczy', 'rzeczy', 'rzeczy')}`;
  if (rd === 'pewniak') return `${uz}% ${czego}.${ponad} ${naStanie === poz.length ? 'Wszystko jest na magazynie w pełnym nakładzie' : `Na magazynie w pełnym nakładzie: ${rzeczy(naStanie)}`}${!best ? '' : poz.length === 1 ? '. To bestseller katalogu' : `. Bestsellery katalogu: ${rzeczy(best)}`}.`;
  if (rd === 'wow') {
    const glowne = poz.filter((x) => x.slot !== 'opakowanie'), hero = [...glowne].sort((a, b) => b.c - a.c)[0];
    const gdzie = akcja() === 'vip' ? 'w upominku' : 'w pakiecie';
    return `${uz >= 95 && uz <= 100 ? `Wydajemy budżet prawie do ostatniej złotówki: ${uz}%.` : `${uz}% ${czego}.`}${ponad} ${roznica > 0 && w.suma > p.suma ? `O ${roznicaTxt} więcej niż Pewniak.` : ''}${hero && !progi && glowne.length > 1 ? ` Najdroższa rzecz ${gdzie} to ${P[hero.kod].n}.` : ''}`.replace(/\s+/g, ' ').trim();
  }
  const zostaje = w.budzet - w.suma;
  return `${uz}% ${czego}.${ponad} ${roznica > 0 && w.suma < p.suma ? `O ${roznicaTxt} mniej niż Pewniak` : 'Tyle co Pewniak'}${zostaje > 0 ? `, w firmie zostaje ${zl(zostaje / 100)}` : ''}.`;
}

function zdjecie(kod, w = 88) { const p = P[kod]; return `<span class="miniatura" style="--barwa:${p.b ?? 'transparent'}">${p.z ? `<img src="${esc(p.z)}" alt="" loading="lazy" width="${w}" height="${w}">` : ''}</span>`; }
const opisZnakowania = (x) => (x.grawerUzyty ? 'grawer' : !x.t ? 'nadruk, 1 kolor' : /grawer/i.test(x.t) ? malaLitera(x.t) : `${malaLitera(x.t)}, 1 kolor`);
const naglowekGrupy = (g, w) => (g.wartosc ? `${sztuk(g.ilosc)} po ${kwota(g.wartosc)}` : g.naOsobe ? `${osob(g.ilosc)} · ${odTxt(w)}${zlg(g.pozycje.reduce((t, x) => t + x.c, 0))} ${naGlowe()}` : sztuk(g.ilosc));

function pozycjaHtml(x, w) {
  const p = P[x.kod];
  return `<li class="poz-wariantu">${zdjecie(x.kod)}
    <div class="poz-tresc"><a class="poz-nazwa" href="produkt.html?k=${esc(x.kod)}">${esc(p.n)}</a>
      <span class="poz-liczby liczba">${sztuk(x.ilosc)} × ${odTxt(w)}${zlg(x.c)}</span></div>
    <span class="poz-wartosc liczba">${odTxt(w)}${zl(x.wartosc / 100)}</span></li>`;
}
function szczegolHtml(rd, g, x) {
  const p = P[x.kod], brak = p.s < x.ilosc;
  const inne = (x.inne ?? []).filter((k) => P[k]);
  const idInne = `inne-${rd}-${g.id}-${x.slot}`;
  return `<li class="szczegol">
    <strong class="szczegol-nazwa">${esc(p.n)}</strong>
    ${x.dlaczego ? `<p class="dlaczego">${esc(x.dlaczego)}</p>` : ''}
    <p class="meta">${opisZnakowania(x)}${p.m ? ` · ${esc(p.m)}` : ''}${x.grawerBrak ? ' · tego nie da się grawerować' : ''}</p>
    <p class="${brak ? 'stan-brak' : 'stan-ok'}">${brak ? `Na stanie ${liczbaTxt(p.s)} z ${sztuk(x.ilosc)} w jednym kolorze.` : `Na stanie ${sztuk(p.s)} w jednym kolorze.`}</p>
    ${inne.length ? `<button type="button" class="link-przycisk" aria-expanded="false" aria-controls="${idInne}" data-akcja="pokaz-inne">Pokaż inne (${inne.length})</button>
      <ul class="inne-lista" id="${idInne}" hidden>${inne.map((k) => { const c = DOB.cena(k, x.ilosc, x.grawerUzyty); return `<li>${zdjecie(k, 48)}<span><span class="inne-nazwa">${esc(P[k].n)}</span><span class="meta liczba">${zlg(c?.c)} za szt.</span></span>
        <button type="button" class="przycisk drugi maly" data-akcja="zamien" data-wariant="${rd}" data-grupa="${g.id}" data-slot="${x.slot}" data-kod="${esc(k)}" aria-label="Wybierz: ${esc(P[k].n)}">Wybierz</button></li>`; }).join('')}</ul>` : ''}
  </li>`;
}
/** Jedna linia o tym, co jeszcze potwierdzimy, zamiast „potwierdzimy w ofercie” przy każdej pozycji. */
function stopkaWariantu(w, W) {
  const poz = pozycjeW(w), braki2 = poz.filter((x) => P[x.kod].s < x.ilosc).length;
  const kiedy = stan.kiedy ? `Na ${new Date(stan.kiedy).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' })}: ` : '';
  const stanTxt = braki2 ? `${kiedy}${braki2} z ${poz.length} ${odmiana(poz.length, 'pozycji', 'pozycji', 'pozycji')} nie ma na stanie w całym nakładzie.` : `${kiedy}${kiedy ? 'wszystko' : 'Wszystko'} jest na magazynie (stan z 17.12.2026).`;
  const potw = ['termin z nadrukiem'];
  if (braki2) potw.push('dostawę brakujących sztuk');
  if (ponizejMin(w)) potw.push('ceny dla nakładu poniżej 50 sztuk');
  if (stan.imie && !ukryjImie()) potw.push('cenę imion na każdej sztuce');
  if (stan.kolory === 'pelne') potw.push('nadruk w pełnych kolorach');
  if (W.pudelko) potw.push('czy wszystko zmieści się w pudełku');
  return `<p class="termin">${esc(stanTxt)}</p><p class="meta">W ofercie potwierdzimy ${esc(wyliczenie(potw))}.</p>`;
}
function wariantHtml(rd, W) {
  const w = W.warianty[rd], nazwa = NAZWY[rd], uz = procent(w);
  if (!pozycjeW(w).length) return `<article class="wariant" id="w-${rd}" aria-labelledby="h-${rd}"><h3 class="wariant-nazwa" id="h-${rd}">${nazwa}</h3><p>Przy tych warunkach katalog nie ma z czego złożyć tego wariantu. Zmień budżet albo listę „czego unikać”.</p></article>`;
  return `<article class="wariant wariant-${rd}" id="w-${rd}" aria-labelledby="h-${rd}">
    <header class="wariant-glowa">
      <h3 class="wariant-nazwa" id="h-${rd}">${nazwa}${rd === 'pewniak' ? ' <span class="znacznik">Polecamy</span>' : ''}</h3>
      <p class="wariant-suma liczba">${odTxt(w)}${zl(w.suma / 100)} <span class="meta">netto</span></p>
      ${uz != null ? `<div class="budzet-pasek${uz > 100 ? ' ponad' : ''}" aria-hidden="true"><span style="width:${Math.min(100, uz)}%"></span></div>` : ''}
      <p class="wariant-opis">${esc(opisWariantu(rd, W))}</p>
    </header>
    ${w.grupy.map((g) => `<section class="wariant-grupa" aria-label="${esc(g.nazwa)}">
      <h4 class="grupa-tytul">${esc(g.nazwa)} <span class="meta liczba">${naglowekGrupy(g, w)}</span></h4>
      ${g.zestaw ? `<p class="zestaw-glowa"><strong>${esc(g.zestaw.nazwa)}</strong>: ${g.pozycje.length} ${odmiana(g.pozycje.length, 'rzecz', 'rzeczy', 'rzeczy')}, ${zlg(g.pozycje.reduce((t, x) => t + x.c, 0))} za komplet. ${esc(g.zestaw.zdanie)}</p>` : ''}
      ${g.pozycje.length ? `<ul class="pozycje-wariantu">${g.pozycje.map((x) => pozycjaHtml(x, w)).join('')}</ul>` : '<p class="meta">Na ten próg katalog nie ma nic w tych warunkach. Nagrodę dobierze Ania.</p>'}
    </section>`).join('')}
    <details class="szczegoly-wariantu" data-szczegoly="${rd}">
      <summary>Dlaczego te rzeczy, znakowanie i stany</summary>
      ${w.grupy.map((g) => `${w.grupy.length > 1 ? `<p class="szczegoly-grupa">${esc(g.nazwa)}</p>` : ''}
        ${g.zestaw ? `<p class="uwaga-zestawu">W katalogu nie ma jednej rzeczy za ${kwota(g.wartosc)}: przy ${sztuk(g.ilosc)} najdroższa kosztuje ${zlg(g.zestaw.najdrozsza)}, więc składamy zestaw.${g.zestaw.maxZestawu && g.zestaw.maxZestawu < 0.9 * g.wartosc * 100 ? ` Najbogatszy zestaw z katalogu kosztuje ${zlg(g.zestaw.maxZestawu)}.` : ''} Wolisz jedną nagrodę tej wartości? Ania poszuka jej poza katalogiem.</p>` : ''}
        <ul class="szczegoly-lista">${g.pozycje.map((x) => szczegolHtml(rd, g, x)).join('')}</ul>`).join('')}
    </details>
    <div class="wariant-stopka">
      ${stopkaWariantu(w, W)}
      <button type="button" class="przycisk" data-akcja="biore" data-wariant="${rd}">Biorę wariant ${nazwa} – ${odTxt(w)}${zl(w.suma / 100)}</button>
    </div>
  </article>`;
}
function porownanie(W) {
  const progi = akcja() === 'progi';
  return `<nav class="porownanie-wariantow" aria-label="Porównanie wariantów"><div class="pw-wnetrze">${RODZAJE.map((rd) => {
    const w = W.warianty[rd], uz = procent(w);
    return `<a class="pw-wariant" href="#w-${rd}"><span class="pw-nazwa">${NAZWY[rd]}</span><span class="pw-suma liczba">${odTxt(w)}${zl(w.suma / 100)}</span>
      <span class="pw-meta liczba">${progi ? '' : `<span class="pw-jednostka">${zl(naJednostke(w) / 100)} ${jednostka()} · </span>`}${uz}% ${progi ? 'puli' : 'budżetu'}</span></a>`;
  }).join('')}</div></nav>`;
}
/** Uwagi wspólne dla wszystkich wariantów: raz nad wariantami, a nie trzy razy w każdej karcie. */
function uwagiWspolne(W) {
  const u = [], poz = RODZAJE.flatMap((rd) => pozycjeW(W.warianty[rd]));
  const b = budzetNaSzt();
  for (const s of W.sygnaly) {
    if (s.typ === 'zaMalo') u.push(`Za ${kwota(Math.round(b * 100) / 100)} ${jednostka()} nie złożymy ${s.k === 1 ? 'gadżetu' : `pakietu z ${s.k} rzeczy`}${s.pudelko ? ' w pudełku' : ''}: najtańszy kosztuje ${zl(s.min / 100)}. Dlatego wszystkie warianty przekraczają budżet. Zmniejsz liczbę rzeczy albo budżet w kroku 3.`);
    if (s.typ === 'zaDuzo') u.push(`Z ${s.k} rzeczy z katalogu nie wydamy ${kwota(Math.round(b * 100) / 100)} ${jednostka()}: najbogatszy pakiet kosztuje ${zl(s.max / 100)}. Dołóż rzecz w kroku 3 albo poproś Anię z naszego zespołu o produkty spoza katalogu.`);
  }
  if (poz.some((x) => x.grawerUzyty)) u.push('Grawer ma jeden kolor, który wynika z materiału. Pudełko dostaje zwykły nadruk.');
  if (poz.some((x) => x.ilosc > 5000)) u.push('Powyżej 5000 szt. liczymy cenę z progu 5000 szt. Przy większym nakładzie bywa niższa.');
  if (poz.some((x) => x.ilosc < MIN_NAKLAD)) u.push(`Cennik zaczyna się od ${MIN_NAKLAD} szt. Przy mniejszym nakładzie pokazujemy ceny z progu ${MIN_NAKLAD} szt. z dopiskiem „od”.`);
  if (stan.eko) u.push(W.ekoBrak ? 'Materiał podajemy za producentem. Na części miejsc w pakiecie zabrakło rzeczy z recyklingu albo naturalnych, więc są tam zwykłe.' : 'Materiał każdej rzeczy podajemy za producentem. Słowa „eko” bez certyfikatu nie używamy.');
  if (dzieci()) u.push('Z puli dla dzieci odpadło wszystko, co według opisu producenta ma elektronikę, magnes, metal albo szkło. Wiek i normę zabawek sprawdzimy u producenta przed wysłaniem oferty.');
  if (W.koloryUnikac.length) u.push(`Kolorów (${W.koloryUnikac.join(', ')}) nie filtrujemy po zdjęciach. Wykluczymy je przy wyborze barw w ofercie.`);
  if (poz.some((x) => /ceramiczne/.test(P[x.kod].k) && /tampo/i.test(x.t ?? ''))) u.push('Tampodruk na ceramice nie lubi zmywarki. Jeśli kubki pójdą do zmywarki, poproś o nadruk wypalany.');
  return u.length ? `<ul class="uwagi-wspolne">${u.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
}
function ekranWynikow() {
  if (do3()) {
    return `<section class="wyniki" aria-labelledby="h-do3"><h2 class="h2" id="h-do3">Dla dzieci do 3 lat nie układamy wariantów automatycznie</h2>
      <div class="karta-ani"><span class="awatar" aria-hidden="true"></span><div><p>Dla najmłodszych proponujemy wyłącznie produkty, które producent oznacza jako przeznaczone dla tego wieku, z deklaracją zgodności dla zabawek. W danych katalogu takich oznaczeń jeszcze nie ma.</p>
      <p>Tę akcję poprowadzi Ania z naszego zespołu: sprawdzi dokumenty u producentów i odezwie się z propozycją. Twoje odpowiedzi i opis trafią do niej razem z zapytaniem.</p>
      <button type="button" class="przycisk" data-makieta="W sklepie zapytanie z odpowiedziami z wywiadu trafi do Ani. W makiecie nic nie wysyłamy.">Przekaż akcję Ani</button>
      <button type="button" class="link-przycisk" data-idz="1">Zmień wiek dzieci</button></div></div></section>`;
  }
  const W = wyniki();
  const najwiekszy = Math.max(...RODZAJE.map((rd) => W.warianty[rd].suma / 100));
  const ania = Math.max(budzetLacznie() ?? 0, najwiekszy) > PROG_ANI;
  return `<section class="wyniki" aria-label="Warianty">
    <div class="wyniki-glowa">
      <p class="odpowiedzi-wyniki">${podsumowanie().map(([k, v]) => `<span><strong>${k}:</strong> ${esc(v)}</span>`).join('')}</p>
      <p class="meta">Ceny netto za sztukę z nadrukiem 1 kolor w jednym miejscu, najtańszą techniką przy tym nakładzie. Katalog z 17.12.2026.</p>
    </div>
    ${porownanie(W)}
    ${uwagiWspolne(W)}
    ${ania ? `<div class="karta-ani"><span class="awatar" aria-hidden="true"></span><p><strong>Akcja na ponad ${kwota(PROG_ANI)} netto.</strong> Warianty widzisz od razu, a ofertę poprowadzi Ania z naszego zespołu. Przy takiej kwocie złotówka na sztuce, pomnożona przez cały nakład, przestaje być drobnymi.</p></div>` : ''}
    ${rysujNotki(notkiFormalne())}
    <div class="warianty">${RODZAJE.map((rd) => wariantHtml(rd, W)).join('')}</div>
    <div class="wyniki-akcje"><button type="button" class="przycisk drugi" data-idz="1">Zmień odpowiedzi</button><button type="button" class="link-przycisk" data-akcja="od-nowa">Zacznij od nowa</button></div>
  </section>`;
}
// Szczegóły wariantów: na dużym ekranie rozwinięte, na telefonie zwinięte (lista rzeczy i suma zostają na wierzchu).
// Pasek porównania przykleja się pod nagłówkiem sklepu, jeśli ten zostaje na ekranie (na telefonie ma dwa–trzy rzędy,
// więc wysokość mierzymy). W makiecie nagłówek siedzi w krótkim opakowaniu i odjeżdża, wtedy pasek trzyma się samej góry.
const wysokoscNaglowka = () => {
  const h = $('.naglowek'); if (!h) return;
  const zostaje = getComputedStyle(h).position === 'sticky' && h.parentElement.offsetHeight > innerHeight * 1.5;
  document.documentElement.style.setProperty('--wys-naglowka', `${zostaje ? h.offsetHeight : 0}px`);
};
addEventListener('resize', wysokoscNaglowka);
const SZEROKI = matchMedia('(min-width: 1200px)');
const ustawSzczegoly = () => document.querySelectorAll('.szczegoly-wariantu').forEach((d) => { d.open = SZEROKI.matches; });
SZEROKI.addEventListener('change', ustawSzczegoly);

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
  const k = krokTeraz();
  if (k === 5 && !do3() && braki().length) { pokazBledy = true; location.hash = 'krok-3'; return; }
  const tytul = KROKI[k - 1];
  tresc.innerHTML = `<div class="kontener wywiad${k === 5 ? ' wywiad-wyniki' : ''}">
    <header class="wywiad-glowa">
      <p class="nadtytul">Asystent kampanii${k < 5 ? ` · krok ${k} z 4` : ''}</p>
      <h1 class="h1 wywiad-tytul" id="${k < 5 ? 'h-krok' : 'h-wyniki'}" tabindex="-1">${k < 5 ? tytul : do3() ? 'Tę akcję poprowadzi Ania' : 'Trzy warianty z Twoich odpowiedzi'}</h1>
      ${postep(k)}
    </header>
    <div class="wywiad-uklad">
      <div class="wywiad-krok krok-wejscie">${k < 5 ? pasekWznowienia() : ''}${k === 1 ? krok1() : k === 2 ? krok2() : k === 3 ? krok3() : k === 4 ? krok4() : ekranWynikow()}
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
  if (k === 5) { ustawSzczegoly(); wysokoscNaglowka(); }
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
function odNowa() { stan = {}; komunikatOpisu = null; wznowiony = false; pokazBledy = false; zapisz(); history.replaceState(null, '', 'asystent.html#krok-1'); rysuj(); }
tresc.addEventListener('click', (e) => {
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
    rysuj(false);
    scrollTo({ top: y, behavior: 'instant' });
    const det = $(`[data-szczegoly="${d.wariant}"]`); if (det) det.open = true;
    $(`#w-${d.wariant} .poz-wariantu a[href$="${CSS.escape(d.kod)}"]`)?.focus({ preventScroll: true });
    notkaMakiety(`Podmienione na: ${P[d.kod].n}. Suma wariantu przeliczona.`);
    return;
  }
  if (a === 'biore') { doKoszyka(d.wariant); return; }
  if (a === 'od-nowa') odNowa();
});
tresc.addEventListener('input', (e) => {
  const el = e.target, d = el.dataset;
  if (d.pole) {
    const tekstowe = ['opis', 'unikac', 'kiedy', 'budzetNa'];
    const n = Number(el.value.replace(/\s|zł/g, '').replace(',', '.'));
    stan[d.pole] = tekstowe.includes(d.pole) ? el.value : Number.isFinite(n) && n > 0 ? n : '';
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
tresc.addEventListener('change', (e) => { if (e.target.dataset.pole === 'budzetNa') { stan.budzetNa = e.target.value; zmiana(); zapisz(); $('#o-budzet').textContent = przeliczBudzet(); rysujPodsumowanie(); } });

/* ── „Biorę wariant …” → koszyk z grupami (§6; w makiecie w pamięci karty) ─────────────────────────── */
function doKoszyka(rd) {
  const W = wyniki(), w = W.warianty[rd];
  const uwagi = [...document.querySelectorAll('.uwagi-wspolne li')].map((li) => li.textContent);
  const koszyk = {
    wariant: NAZWY[rd], akcja: [etykieta(AKCJE, akcja()), etykieta(ODBIORCY, stan.odbiorca)].filter(Boolean).join(' · '),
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

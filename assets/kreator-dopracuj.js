/* Kreator: dopracowanie jednego projektu. Podgląd zmienia się od razu, pola tekstowe nie tracą kursora. */
import { esc, szt, odmiana } from './sklep.js';
import { widoki, rysuj, plaskiSvg } from './kreator-podglad.js';
import { inspiracje, kadrDla, krojUkladu, miesciSie, nowyPrzepis, ukladyNa, zLogo } from './kreator-inspiracje.js';
import { BRANZE, HASLA, HASLA_DLUGOPIS, HASLA_DLUGOPIS_BRANZ, HASLO_DO_ZDJECIA } from './kreator-hasla.js';
import { PRZEJSCIA } from './kreator-przejscia.js';
import { TEKSTY } from './kreator-opisy.js';
import { ODCINA, UKLADY, kontrast, krojDopisku, licznik, oczysc, polaTekstow, sylwetkaPlakatu, przejscieFirmy, widacLogo, zloz } from './uklady.js';
import { S, KROJE, NAZWY_BARW, gr, roznica, cena, zlozony, logoTeraz, logoNaPole, nieNapisze, barwyLogo, pomniejszone, typUkladu, probkaKroju, zapiszSzkic, schowajBlizniaka, bezBarw } from './kreator-stan.js';
import { pokazKoniec } from './kreator-koniec.js';

const $ = (s, w = document) => w.querySelector(s), kopia = (x) => structuredClone(x), logoTu = (g = S.gadzet) => logoNaPole(logoTeraz(), g);
let ost = null, api = null, tura = 0, zegarKafelkow = 0, zawijanie = true, widokButelki = 'przod', limity = {}, ostCena = null, bezHasla = false, pelna = false;
const komputer = matchMedia('(min-width: 1024px)'); // od tej szerokości butelka i torba stoją obok pliku do druku
komputer.addEventListener('change', () => { if (ost && $('#scena')) rysujScene(); });
export const zMalej = (t) => t && t[0].toLocaleLowerCase('pl') + t.slice(1);

/* ── Zdania wspólne z listą inspiracji ─────────────────────── */
/** Białe logo na białej stronie wyglądałoby jak nieudane wgranie, więc stoi na ciemnym tle, tak jak w koszyku. */
const biale = (l) => { const k = Object.values(l.czesci ?? {}); return Boolean(l.jednolite) || k.length > 0 && k.every((h) => kontrast('#FFFFFF', h) < 1.25); };
export const logoSvg = (l) => `<svg class="kr-logo${biale(l) ? ' ciemne' : ''}" viewBox="0 0 ${l.w} ${l.h}" role="img" aria-label="${esc(l.firma ?? l.nazwa)}">${l.svg()}</svg>`;
export const logoWiersz = (l, przycisk) => `<div class="kr-logo-wiersz">${l ? `${logoSvg(l)}<span class="kr-nazwa">${esc(l.nazwa)}</span>` : '<span class="kr-nazwa">Jeszcze go nie ma</span>'}${przycisk}</div>`;
/** Zanim klient zapyta, czemu jego białe albo żółte logo wyszło czarne. Przy jednej czarnej farbie pytania nie ma, chyba że całe logo jest białe. */
export function uwagaBieli(l, G) {
  if (!l || (l.raster && !l.jednolite) || G.ciemny || G.technika.klasa === 'grawer' || widacLogo(l, G.barwa) || (G.technika.klasa !== 'pelny' && !S.wzornik && !biale(l))) return '';
  const jasne = Object.values(l.czesci).every((c) => kontrast(c, G.barwa) < 1.9), co = biale(l) ? 'Białe logo na białym by zniknęło' : jasne ? 'Tak jasne logo na białym by zniknęło' : 'Jasne części Twojego logo na białym by zniknęły';
  return `${co}, więc tam, gdzie nie ma tła, drukujemy ${jasne ? 'je' : 'całe logo'} na czarno.`;
}
/** Czemu farba albo laser nie odda tego logo. */
export const czemuNie = (l, G) => { const laser = G.technika.klasa === 'grawer', plamy = laser ? 'laser ma jeden odcień' : 'farba kładzie tylko równe plamy';
  return l.farbaNie === 'przejscie' ? `To logo ma przejścia kolorów, a ${plamy}.` : l.farbaNie === 'przezroczystosc' ? `To logo ma półprzezroczyste części, a ${plamy}.` : `To obrazek z pikseli, a ${laser ? 'laser' : 'farba'} potrzebuje pliku wektorowego, np. SVG.`; };
/** Rada „zmień krój” działa tylko wtedy, gdy inny krój ten znak ma. Cyrylicy nie ma żaden. */
export function brakZnaku(tekst, kroj, { stalyKroj = false, wyjscie = '' } = {}) {
  const b = nieNapisze(tekst, kroj); if (!b) return '';
  const inne = stalyKroj ? [] : b.kroje.slice(0, 2).map((id) => KROJE.find((k) => k.id === id).nazwa);
  return inne.length ? `Ten krój nie ma znaku „${b.znak}”. Wybierz ${inne.join(' albo ')}.` : `Naszymi krojami nie napiszemy „${b.znak}”. ${/\p{L}/u.test(b.znak) ? 'Wpisz to literami łacińskimi' : 'Usuń ten znak'}${wyjscie}.`;
}

/** Dwa kubki obok siebie wyglądają jak komplet, więc podpisujemy, że to dwie strony jednego. */
export const podpisyStron = (w) => w.map((x) => `<span class="kr-ktora meta" aria-hidden="true">${esc(x.nazwa)}</span>`).join('');

export async function pokazDopracowanie(el, opcje) {
  api = opcje; zawijanie = true; widokButelki = 'przod'; ostCena = null; ost = null; // wynik poprzedniego projektu nie może trafić pod przycisk „Użyj”
  const G = S.gadzet, w = widoki(G), pary = G.naczynie?.ucho;
  el.innerHTML = `<div class="kontener kr kr-edycja">
    <nav class="okruchy" aria-label="Gdzie jesteś"><a href="koszyk.html">Koszyk ofertowy</a> <span aria-hidden="true">/</span> <button type="button" class="link-przycisk" id="wroc">Inspiracje</button> <span aria-hidden="true">/</span> <span aria-current="page">Twój projekt</span></nav>
    ${api.zKoszyka ? `<p class="fk-podpowiedz kr-z-koszyka">${S.logo.typ === 'przyklad' ? 'W makiecie kreator otwiera podobny gadżet pokazowy z przykładowym logo, więc cena i logo mogą być inne niż w koszyku. W sklepie otworzy ten sam produkt z tym samym logo.' : 'W makiecie kreator otwiera podobny gadżet pokazowy, więc cena jest inna niż w koszyku. W sklepie otworzy ten sam produkt.'} <span class="kr-mk">tylko w makiecie</span></p>` : ''}
    <header class="kr-glowa"><h1 id="t-projekt" tabindex="-1">Teraz po Twojemu</h1><p class="kr-co"><strong>${esc(G.krotko)}</strong><span>${esc(G.technika.nazwa)}, ${G.pole.W} × ${G.pole.H} mm</span><span class="liczba">${szt(S.naklad)}</span></p></header>
    <p class="ukryte" role="status" id="nowe"></p>
    <div class="kr-uklad">
      <section class="kr-stol${['butelka', 'torba'].includes(G.typ) ? ` kr-obok kr-obok-${G.typ}` : ''}" aria-label="Podgląd">
        <div class="kr-scena kr-${G.typ}${pary ? ' para' : ''}" id="scena">${(pary ? w : w.slice(0, 1)).map((x) => `<canvas data-w="${x.id}" role="img"></canvas>`).join('')}${pary ? podpisyStron(w) : ''}</div>
        <p class="meta kr-rozn-tel" id="rozn-tel"></p>
        ${!pary && w.length > 1 ? `<div class="kr-widoki" role="group" aria-label="Strona naczynia">${w.map((x) => `<button type="button" class="nd-maly" data-widok="${x.id}" aria-pressed="${x.id === widokButelki}">${esc(x.nazwa)}</button>`).join('')}</div>` : ''}
        ${G.naczynie ? `<p class="meta kr-zawija">${G.typ === 'butelka' ? 'Butelka jest okrągła' : 'Kubek jest okrągły'}, więc na podglądzie logo wydaje się węższe. ${G.technika.klasa === 'grawer' ? 'Grawerujemy' : 'Drukujemy'} je we właściwych proporcjach. <button type="button" class="link-przycisk" id="zawin" aria-pressed="true">Pokaż na wprost</button> <span class="kr-mk">tylko w makiecie</span><span id="styk" hidden> Z tyłu schodzą się oba brzegi nadruku. Zwykle tego nie widać, czasem zostaje cienka linia.</span></p>` : ''}
        <figure class="kr-plasko"><figcaption><strong>${G.technika.klasa === 'grawer' ? 'Plik do graweru' : 'Plik do druku'}</strong> <span class="meta liczba">${G.pole.W} × ${G.pole.H} mm</span></figcaption><div id="plasko"></div><p class="meta" id="plasko-op"></p></figure>
      </section>
      <div class="kr-prawa"><div id="blizniak" aria-live="polite"></div><div class="kr-panel" id="panel"></div></div>
    </div></div>
    <div class="nd-dol"><p class="nd-powiedz" id="powiedz" role="status"></p><div class="kontener"><div class="nd-cena"><strong class="cena liczba" id="cena">…</strong><span class="meta" id="razem"></span><span class="nd-roznica meta" id="rozn"></span></div><div class="nd-akcje"><button type="button" class="przycisk" id="uzyj" disabled>Użyj tego projektu</button></div></div></div>`;
  document.body.classList.add('nd-strona');
  $('#wroc').onclick = api.wroc;
  $('#uzyj').onclick = uzyj;
  $('.kr-widoki')?.addEventListener('click', (e) => { const b = e.target.closest('[data-widok]'); if (!b) return; widokButelki = b.dataset.widok; zaznacz('[data-widok]', b); $('#scena canvas').dataset.w = widokButelki; opiszScene(); rysujScene(); });
  $('#zawin')?.addEventListener('click', (e) => { zawijanie = !zawijanie; e.currentTarget.textContent = zawijanie ? 'Pokaż na wprost' : 'Pokaż zawinięty'; e.currentTarget.setAttribute('aria-pressed', zawijanie); rysujScene(); });
  $('#blizniak').addEventListener('click', (e) => { if (!e.target.closest('[data-schowaj]')) return; schowajBlizniaka(); $('#blizniak').innerHTML = $('#blizniak').dataset.tresc = ''; ($('#zawin') ?? $('#t-projekt')).focus({ preventScroll: true }); });
  $('#panel').addEventListener('input', naZmiane); $('#panel').addEventListener('click', naKlik); $('#panel').addEventListener('change', naWybor);
  przeciaganie(); koloryZLogo(S.przepis);
  await odswiez({ zmiana: false }); if (!$('#panel')) return; panel(); // „Użyj” kliknięte zaraz po wejściu otwiera już następny ekran
  $('#t-projekt')?.focus({ preventScroll: true });
}
const rysujScene = () => ost && Promise.all([...document.querySelectorAll('#scena canvas')].map((c) => rysuj(c, { gadzet: S.gadzet, wynik: ost.wynik, widok: c.dataset.w, zawijanie, caly: komputer.matches })));
function opiszScene() {
  const p = S.przepis, haslo = p.teksty.haslo.trim();
  document.querySelectorAll('#scena canvas').forEach((c) => c.setAttribute('aria-label', `Podgląd: ${widoki(S.gadzet).find((x) => x.id === c.dataset.w).nazwa}. ${UKLADY[p.uklad].nazwa}${haslo ? `, hasło „${haslo}”` : ''}`));
  if ($('#styk')) $('#styk').hidden = widokButelki !== 'tyl' || ost?.wynik.strony !== 'dookola';
}

/** Nieudany zapis zaznaczamy też przy wpisie historii, bo tylko on przetrwa F5: w pamięci mogła zostać starsza wersja i udawałaby właściwą. */
function poZapisie(ok, nr) {
  pelna = !ok; if ($('#uzyj')) blokada();
  if (history.state?.nr === nr && Boolean(history.state.przepadl) === ok) history.replaceState({ ...history.state, przepadl: !ok }, '');
}
/** Składa projekt od nowa i odświeża podgląd, cenę, liczniki i listę napisów. */
async function odswiez({ zmiana = true } = {}) {
  const t = ++tura, p = S.przepis;
  if (zmiana) { p.ruszony = true; clearTimeout(zegarKafelkow); zegarKafelkow = setTimeout(() => podgladyUkladow([...document.querySelectorAll('[data-mu]')].map((x) => x.dataset.mu)), 600); } // miniatury układów mają pokazywać to samo hasło i te same kolory
  zapiszSzkic(api.g, api.stan, (ok) => poZapisie(ok, p.nr));
  const z = await zlozony(p);
  if (t !== tura || !$('#uzyj')) return;
  ost = z; $('#uzyj').disabled = false;
  const naj = Math.max(1, zapas() / 100);
  if (p.zdjecie?.kadr?.skala > naj + .001) { p.zdjecie.kadr.skala = naj; return odswiez({ zmiana }); } // po zmianie układu to samo przybliżenie mogłoby już rozmyć zdjęcie
  $('#plasko').innerHTML = plaskiSvg(z.wynik, S.gadzet, { klasa: 'kr-pole-druku' });
  const c = cena(S.gadzet, z.wynik, S.naklad), baza = api.baza ?? S.gadzet, r = c - cena(baza, null, S.naklad), bezLogo = !logoTeraz() && S.gadzet.technika.klasa === 'farby';
  $('#cena').textContent = gr(c); $('#razem').innerHTML = `za szt., <br>razem ${gr(c * S.naklad)} netto`;
  const opis = bezLogo ? `${r ? `${roznica(r)}, ` : ''}przy logo w jednym kolorze` : r ? `${roznica(r)} względem samego logo${baza.id !== S.gadzet.id && baza.technika.klasa === 'grawer' ? ' w grawerze' : ''}` : 'tyle samo co z samym logo';
  $('#rozn').textContent = opis; $('#rozn-tel').textContent = r ? `Cena za sztukę: ${opis}.` : bezLogo ? 'Cena przy logo w jednym kolorze.' : 'Projekt masz w cenie: z samym logo zapłacisz tyle samo.';
  if (ostCena !== null && ostCena !== c) $('#nowe').textContent = `${gr(c)} za sztukę`;
  ostCena = c;
  $('#plasko-op').textContent = [...z.wynik.uwagi ?? [], ...(S.gadzet.technika.wypal && z.wynik.farby.some((f) => f !== '#FFFFFF') ? [TEKSTY.technika.piec] : [])].join(' ');
  $('#plasko').classList.toggle('kr-kadruj', !!z.wynik.zdjecia?.length);
  limity = Object.fromEntries(polaProjektu(p).map((id) => [id, licz(id)]));
  liczniki(); napisy(); suwaki(); blokada(); opiszScene(); const bl = barwnyBlizniak() ? '' : blizniakHtml(p, z); if ($('#blizniak').dataset.tresc !== bl) { $('#blizniak').dataset.tresc = bl; $('#blizniak').innerHTML = bl; } // ta sama podpowiedź wpisana drugi raz czytnik ekranu powtórzyłby na głos
 
  await rysujScene();
}

/* ── Panel ustawień ────────────────────────────────────────── */
const sekcja = (t, tresc, id = '') => `<section class="kr-sekcja"${id ? ` id="${id}"` : ''}><h2>${t}</h2>${tresc}</section>`;
const pole = (id, et, v, podp = '') => `<label class="kr-pole"><span class="kr-et">${et}<span class="meta liczba" data-licz="${id}"></span></span><input data-t="${id}" value="${esc(v)}" placeholder="${esc(podp)}" autocomplete="off"></label>`;
const suwak = (et, dane, v, min, max, krok = 5, ukryj = false) => `<label class="kr-pole nd-skala"${ukryj ? ' hidden' : ''}><span class="kr-et">${et}</span><input type="range" min="${min}" max="${max}" step="${krok}" value="${Math.round(v)}" ${dane} style="--ile:${(v - min) / (max - min) * 100}%"></label>`;
const nazwaBarwy = (c) => NAZWY_BARW[c.toUpperCase()] ?? `${barwyLogo().findIndex((x) => x.toUpperCase() === c.toUpperCase()) + 1}. kolor z logo`;
const barwy = (nazwa, wybrany, lista, wart = lista.find((c) => c.toUpperCase() === wybrany?.toUpperCase())) => `<fieldset class="kr-barwy"><legend class="kr-et">${nazwa.et}</legend><label class="kr-auto"><input type="radio" name="${nazwa.id}" value=""${wart ? '' : ' checked'}><span>Automatyczny</span></label>${lista.map((c) => `<label title="${nazwaBarwy(c)}"><input type="radio" name="${nazwa.id}" value="${c}"${wart?.toUpperCase() === c.toUpperCase() ? ' checked' : ''}><span style="background:${c}"><span class="ukryte">${nazwaBarwy(c)}</span></span></label>`).join('')}</fieldset>`;
/** Kolor wybrany z poprzedniego logo nie może zostać pod nowym, bo klient nie widziałby, skąd się wziął. */
function koloryZLogo(p) { const l = [...barwyLogo(), '#141414', '#FFFFFF'].map((c) => c.toUpperCase()); for (const [k, v] of Object.entries(p.kolory)) if (v && !l.includes(v.toUpperCase())) p.kolory[k] = null; }
export function panel() {
  const p = S.przepis, G = S.gadzet, l = logoTeraz(), t = typUkladu(p.uklad), dwieStrony = G.naczynie?.ucho, tresc = [], T = polaTekstow(p.uklad, G), podp = (BRANZE.find((b) => b.id === S.branza) ?? BRANZE.at(-1)).uslugi;
  tresc.push(sekcja('Logo', logoWiersz(l, `<button type="button" class="nd-maly" data-a="logo">${l ? 'Zmień' : 'Dodaj logo'}</button>`) + (uwagaBieli(l, G) && `<p class="meta">${uwagaBieli(l, G)}</p>`)));
  tresc.push(sekcja('Teksty', `${T.includes('haslo') ? `${pole('haslo', 'Hasło', p.teksty.haslo)}<p class="meta">Bez hasła zostaje ${{ rysunek: 'rysunek i logo', zdjecie: 'zdjęcie i logo' }[t] ?? 'samo logo'}.</p><div class="nd-akcje kr-podp"><button type="button" class="nd-maly" data-a="inne-haslo">Podpowiedz inne</button>${p.mojTekst ? '<button type="button" class="nd-maly" data-a="moj-tekst">Wróć do mojego tekstu</button>' : ''}<span id="podzial">${ileWierszy(p)}</span></div>` : ''}
    ${T.includes('dopisek') ? pole('dopisek', 'Dopisek', p.teksty.dopisek, 'krótkie zdanie na drugi plan') : ''}
    ${T.includes('uslugi') ? `<details class="kr-wiecej-pol"${p.teksty.uslugi.some(Boolean) || p.teksty.kontakt ? ' open' : ''}><summary>Usługi i kontakt na drugą stronę</summary>${p.teksty.uslugi.map((u, i) => pole(`u${i}`, `Usługa ${i + 1}`, u, podp[i] ? `np. ${podp[i]}` : '')).join('')}${pole('kontakt', 'Strona albo telefon', p.teksty.kontakt, 'np. twojafirma.pl')}</details>` : ''}`));
  if (t === 'rysunek') tresc.push(sekcja('Rysunek', rysunekPanel(p, G)));
  if (t === 'zdjecie') tresc.push(sekcja('Zdjęcie', zdjeciePanel(p)));
  if (t === 'przejscie') tresc.push(sekcja('Przejście kolorów', `<div class="kr-przejscia">${przejscia().map((x) => `<button type="button" data-prz='${esc(JSON.stringify(x.v))}' aria-pressed="${JSON.stringify(x.v) === JSON.stringify(p.przejscie)}"><span style="background:linear-gradient(90deg,${x.css})"></span>${esc(x.nazwa)}</button>`).join('')}</div>`));
  const uk = ukladyTu();
  if (uk.length > 1) tresc.push(sekcja('Układ', `<div class="kr-uklady${G.pole.W < G.pole.H * .8 ? ' waskie' : ''}" id="uklady">${kafelki(uk)}</div>`));
  tresc.push(sekcja('Krój pisma', `<fieldset class="kr-kroje"><legend class="ukryte">Krój pisma</legend>${KROJE.map((k) => `<label title="${esc(k.nazwa)}"><input type="radio" name="kroj" value="${k.id}"${k.id === p.kroj ? ' checked' : ''}><span>${probkaKroju(k.id, 'Hasło')}<span class="ukryte">${esc(k.nazwa)}</span></span></label>`).join('')}</fieldset>`));
  tresc.push(sekcja('Kolory', `${koloryPanel(p, G)}<p class="nd-nie" id="kolor-blad"></p>${barwnyBlizniak() && ost ? blizniakHtml(p, ost) : ''}`));
  const zmieniaStrony = dwieStrony && !['obok', 'pod', 'wzor', 'kolory', 'tlo'].includes(p.uklad);
  tresc.push(sekcja(zmieniaStrony ? 'Rozmiar i strony' : 'Rozmiar', `${suwak('Wielkość logo', 'data-s="logoSkala"', p.logoSkala * 100, 60, 140)}${t === 'rysunek' ? suwak('Wielkość rysunku', 'data-s="rysunekSkala"', p.rysunekSkala * 100, 60, 120) : ''}${zmieniaStrony ? '<button type="button" class="nd-maly" data-a="zamien">Zamień strony kubka</button>' : ''}`));
  tresc.push(sekcja('Na gadżecie będzie napisane', '<ul class="kr-napisy" id="napisy"></ul><p class="nd-nie" id="blokada"></p>'));
  $('#panel').innerHTML = tresc.join('');
  liczniki(); napisy(); suwaki(); blokada(); miniatury(); podgladyUkladow(uk);
}
const wybor = (l) => [...l.filter((x) => x.branza === S.branza), ...l.filter((x) => x.branza === 'ogolne'), ...l.filter((x) => x.branza !== S.branza && x.branza !== 'ogolne')];
const ileSlow = (p) => p.teksty.haslo.trim().split(/\s+/).length;
const ileWierszy = (p) => { const s = ileSlow(p); return s > 1 && S.gadzet.pole.H >= 30 ? `<label class="kr-wiersze"><span class="meta">Podział hasła</span><select data-w="wiersze"><option value="">Automatyczny</option>${[1, 2, 3].filter((n) => n <= s).map((n) => `<option value="${n}"${p.wiersze === n ? ' selected' : ''}>${n} ${odmiana(n, 'wiersz', 'wiersze', 'wierszy')}</option>`).join('')}</select></label>` : ''; };
/** Rysunek zrobiony na życzenie stoi pierwszy także wtedy, gdy klient przymierza nasze gotowe. */
function rysunekPanel(p, G) {
  if (p.rysunek?.startsWith('ai-')) p.rysunekAi = p.rysunek;
  const lista = [...(p.rysunekAi && p.uklad === 'komiks' ? [{ id: p.rysunekAi, opis: 'Twój rysunek z AI' }] : []), ...wybor(S.indeks.rysunki.filter((r) => r.typ === p.uklad && miesciSie(r, G)))];
  return `<div class="kr-miniatury" id="miniatury">${lista.map((r) => `<button type="button" data-rys="${r.id}" aria-pressed="${r.id === p.rysunek}" title="${esc(r.opis)}"><canvas data-mini="${r.id}"></canvas><span class="ukryte">${esc(r.opis)}</span></button>`).join('')}</div><p class="meta" id="skad-rysunek">${skadRysunek(p)}</p>`;
}
const skadRysunek = (p) => (p.rysunek?.startsWith('ai-') ? 'Ten rysunek zrobiło AI na Twoje życzenie.' : TEKSTY.kreator.naszRysunek);
function koloryPanel(p, G) {
  const k = G.technika.klasa, l = [...new Set([...barwyLogo(), '#141414', '#FFFFFF'])], przeswit = { komiks: 'Ciemne kreski to miejsca', plakat: 'Ciemna sylwetka to miejsce' }[p.uklad];
  if (k === 'grawer') return `<p class="meta">${TEKSTY.technika.grawerNa[G.typ] ?? 'Grawer ma kolor materiału, więc koloru nie wybierasz.'}</p>`;
  if (k !== 'pelny' && !S.wzornik) return `<p class="meta">Ten projekt drukujemy na ${G.ciemny ? 'biało' : 'czarno'}.${G.ciemny && przeswit ? ` ${przeswit} bez farby, widać przez nie ${G.typ === 'torba' ? 'torbę' : 'kubek'}.` : ''}</p>`;
  const biel = G.technika.biel === false ? '<p class="meta">Białej farby tu nie ma. Białe litery to goły kubek.</p>' : '';
  return `${typUkladu(p.uklad) === 'rysunek' ? barwy({ id: 'c-rysunek', et: 'Rysunek' }, p.kolory.rysunek, l.filter((c) => c !== '#FFFFFF' && (p.uklad !== 'plakat' || kontrast(c, sylwetkaPlakatu(G)) >= ODCINA))) : ''}${['wzor', 'kolory', 'tlo'].includes(p.uklad) ? barwy({ id: 'c-tlo', et: 'Tło' }, p.kolory.tlo, l) : ''}${barwy({ id: 'c-tekst', et: 'Teksty' }, p.kolory.tekst, l)}${biel}`;
}
const przejscia = () => { const { od: a, do: b } = zLogo(logoTu(), S.branza), css = (k) => k.map(([o, c]) => `${c} ${o * 100}%`).join(','); return [{ nazwa: bezBarw() ? 'Dobrane do branży' : 'Z Twojego logo', v: { od: a, do: b }, css: css(przejscieFirmy(a, b)) }, ...Object.entries(PRZEJSCIA).map(([id, x]) => ({ nazwa: x.nazwa, v: { id }, css: css(x.kolory) }))]; };
function zdjeciePanel(p) {
  const z = p.zdjecie ?? {}, k = kadr(), naj = zapas(), lista = [...S.indeks.zdjecia.filter((x) => x.klienta && p.uklad === 'ramka'), ...wybor(S.indeks.zdjecia.filter((x) => !x.klienta))];
  return `<div class="kr-miniatury zdj">${lista.map((x) => `<button type="button" data-zdj="${x.id}" aria-pressed="${x.id === z.id && !z.klienta}" title="${esc(x.opis)}"><img src="assets/kreator/${x.plik}" alt="${esc(x.opis)}" loading="lazy"></button>`).join('')}</div>
    <p class="meta">${z.klienta ? `Twoje zdjęcie${k ? `, w druku ${k.dpi} dpi` : ''}. Dostanie je tylko drukarnia. Nie trafi do AI ani na gadżety innej firmy.` : 'Zdjęcie z AI. Może trafić też na gadżety innej firmy.'}</p>
    <div class="nd-akcje"><label class="nd-maly kr-plik">Wgraj swoje zdjęcie<input type="file" id="plik-zdj" accept="image/png,image/jpeg"></label><button type="button" class="nd-maly" data-a="zdj-przyklad">Przykład: pies szefa</button>${p.uklad === 'ramka' && !z.klienta && !z.zostaw ? '<button type="button" class="nd-maly" data-a="zostaw">Zostaw to zdjęcie</button>' : ''}</div>
    ${z.klienta ? `<label class="kr-zgoda"><input type="checkbox" id="zgoda-zdj"${z.zgoda ? ' checked' : ''}><span>Mogę użyć tego zdjęcia, a osoby na nim się na to zgadzają.</span></label>` : ''}
    ${naj < 110 ? '<p class="meta">Bliżej się nie da, bo zdjęcie straciłoby ostrość w druku.</p>' : suwak('Przybliżenie', 'data-kadr="skala"', (z.kadr?.skala ?? 1) * 100, 100, naj)}
    ${suwak('W pionie', 'data-kadr="y"', (z.kadr?.y ?? .5) * 100, 0, 100, 1, true)}${suwak('W poziomie', 'data-kadr="x"', (z.kadr?.x ?? .5) * 100, 0, 100, 1, true)}
    <p class="meta" id="kadr-op" hidden>Kadr ustawisz suwakiem albo przesuwając zdjęcie na pliku do druku.</p>`;
}
/** Zdjęcie w druku: piksele oryginału na cal i ile milimetrów wystaje poza pole w każdym kierunku. */
function kadr(skala = S.przepis.zdjecie?.kadr?.skala ?? 1) {
  const z = S.przepis.zdjecie, w = ost?.wynik.zdjecia?.[0]; if (!z?.px || !w) return null;
  const s = Math.max(w.w / z.px[0], w.h / z.px[1]) * skala;
  return { dpi: Math.round(25.4 / s), x: z.px[0] * s - w.w, y: z.px[1] * s - w.h };
}
/** Do ilu procent wolno przybliżyć, żeby w druku zostało 220 dpi, a przy zdjęciu klienta 300. */
function zapas() { const k = kadr(1); return k ? Math.min(250, Math.floor(k.dpi / (S.przepis.zdjecie.klienta ? 300 : 220) * 20) * 5) : 250; }
const wypelnij = (x) => x.style.setProperty('--ile', `${(x.value - x.min) / (x.max - x.min) * 100}%`);
/** Suwak kierunku widać tylko wtedy, gdy zdjęcie ma w nim luz. */
function suwaki() {
  const k = kadr(), z = S.przepis.zdjecie;
  for (const o of ['x', 'y']) { const el = $(`[data-kadr="${o}"]`); if (!el) return; el.closest('label').hidden = !(k?.[o] > .5); el.value = Math.round(z.kadr[o] * 100); wypelnij(el); }
  $('#kadr-op').hidden = !(k?.x > .5 || k?.y > .5);
}

/* Miniatury rysunków i układów składa ten sam moduł co projekt. */
function miniatury() {
  const el = $('#miniatury'); if (!el) return;
  const jedna = async (cv) => {
    const { zasoby } = await zlozony(nowyPrzepis({ uklad: S.przepis.uklad, rysunek: cv.dataset.mini, teksty: { haslo: 'A' } })), r = zasoby.rysunki[cv.dataset.mini];
    const c = cv.getContext('2d'), n = 160, sk = (n * .9) / Math.max(r.W, r.H); cv.width = cv.height = n;
    c.translate((n - r.W * sk) / 2, (n - r.H * sk) / 2); c.scale(sk, sk);
    const rys = (d, k) => { if (d) { c.fillStyle = k; c.fill(new Path2D(d), 'evenodd'); } };
    if (r.typ === 'plakat' || r.sylwetka) rys(r.sylwetka, '#3C3C3E'); else { rys(r.kolor, '#D4D4D6'); rys(r.kreska, '#3C3C3E'); }
    cv.classList.add('gotowa');
  };
  // pilnujemy całej listy, a nie kafelków: ma własne przewijanie, więc dolne rzędy czekałyby puste
  const o = new IntersectionObserver((e) => { if (!e.some((x) => x.isIntersecting)) return; o.disconnect(); el.querySelectorAll('canvas').forEach((cv) => jedna(cv).catch(console.error)); }, { rootMargin: '600px' });
  o.observe(el);
}
/** Układy na ten gadżet. Bez hasła znikają te, które żyją z hasła, ale bieżący zostaje klientowi pod ręką. */
function ukladyTu() {
  bezHasla = !S.przepis.teksty.haslo.trim();
  const uk = ukladyNa(S.gadzet, { logo: logoTu(), haslo: !bezHasla, wzornik: S.wzornik }, S.indeks.rysunki);
  return uk.includes(S.przepis.uklad) ? uk : [S.przepis.uklad, ...uk];
}
const kafelki = (uk) => uk.map((u) => `<button type="button" data-uk="${u}" aria-pressed="${u === S.przepis.uklad}"><span class="kr-mini" data-mu="${u}" aria-hidden="true"></span>${esc(UKLADY[u].nazwa)}</button>`).join('');
async function podgladyUkladow(uk) {
  const p = S.przepis;
  for (const u of uk) { const el = $(`[data-mu="${u}"]`); if (!el || S.przepis !== p) return; try { const { wynik } = await zlozony(innyUklad(S.przepis, u)); el.innerHTML = plaskiSvg(wynik, S.gadzet); } catch (e) { console.error(u, e); } }
}
/** Ten sam pomysł w innym układzie: teksty zostają, brakujący rysunek, zdjęcie albo przejście dobiera sklep. */
export function naUklad(p, u, gadzet = S.gadzet) {
  const n = nowyPrzepis({ ...kopia(p), uklad: u }), t = typUkladu(u), wz = inspiracje(gadzet, logoTu(gadzet), S.branza, { ...S.indeks, wzornik: S.wzornik }).find((x) => x.uklad === u), spis = (id) => S.indeks.zdjecia.find((x) => x.id === id);
  if (typUkladu(p.uklad) === 'rysunek' && p.rysunek) n.ostatni = { ...p.ostatni, [p.uklad]: p.rysunek }; // komiks i plakat pamiętają każdy swój rysunek
  const pasuje = (id) => id && (id.startsWith('ai-') ? u === 'komiks' : S.indeks.rysunki.some((r) => r.id === id && r.typ === u && miesciSie(r, gadzet)));
  if (t === 'rysunek') n.rysunek = [n.ostatni?.[u], n.rysunek].find(pasuje) ?? wz?.rysunek ?? wybor(S.indeks.rysunki.filter((r) => r.typ === u))[0]?.id ?? null;
  // pies szefa tylko trzyma w ramce miejsce na zdjęcie klienta, na całe pole nie pasuje
  if (t === 'zdjecie' && (!n.zdjecie || (u === 'zdjecie' && wz?.zdjecie && !n.zdjecie.klienta && spis(n.zdjecie.id)?.klienta))) n.zdjecie = kopia(wz?.zdjecie ?? null);
  // kadr wybrany na całe pole w ramce pokazałby sam brzeg zdjęcia, dlatego nasze zdjęcia kadrujemy od nowa, a kadr klienta zostaje
  const nasze = t === 'zdjecie' && !n.zdjecie?.klienta && spis(n.zdjecie?.id);
  if (nasze && (u !== p.uklad || gadzet.id !== S.gadzet.id)) n.zdjecie.kadr = kadrDla(nasze, gadzet, u);
  if (t === 'przejscie' && !n.przejscie) n.przejscie = kopia(wz?.przejscie ?? { id: Object.keys(PRZEJSCIA)[0] });
  return n;
}
/** Układ kliknięty w panelu. Krój zmienia się razem z układem, tak jak w inspiracjach, dopóki klient nie wybrał swojego.
    Do rysunku bierzemy hasło, które do niego napisaliśmy, a po wyjściu z rysunku wraca poprzednie. Własny tekst klienta zostaje. */
function innyUklad(p, u) {
  const n = naUklad(p, u); if (u === p.uklad) return n;
  if (!p.swojKroj) { n.kroje = { ...p.kroje, [p.uklad]: p.kroj }; n.kroj = n.kroje[u] ?? krojUkladu(u); }
  if (p.swoje.haslo || p.swoje.dopisek) return n;
  if (typUkladu(u) === 'rysunek') {
    const doRysunku = doObrazu(n);
    if (doRysunku.length && !doRysunku.some((h) => h.haslo === p.teksty.haslo)) { n.przedRys ??= { haslo: p.teksty.haslo, dopisek: p.teksty.dopisek, wiersze: p.wierszeTekst }; naszeHaslo(n, doRysunku[0]); }
  } else if (n.przedRys) { naszeHaslo(n, n.przedRys); n.przedRys = null; }
  hasloDoObrazu(n); // zniknął pies, więc i żart o psie
  return n;
}

/* ── Zdarzenia panelu ──────────────────────────────────────── */
function naZmiane(e) {
  const p = S.przepis, x = e.target;
  if (x.dataset.t) {
    const k = x.dataset.t, v = oczysc(x.value);
    if (/^u\d$/.test(k)) p.teksty.uslugi[k[1]] = v; else { p.teksty[k] = v; if (k in p.swoje) p.swoje[k] = true; }
    if (k === 'haslo') { if (p.wiersze > ileSlow(p)) p.wiersze = null; const w = ileWierszy(p); if ($('#podzial').innerHTML !== w) $('#podzial').innerHTML = w; naszDopisek(p); }
    odswiez();
  }
  if (x.type === 'range') { wypelnij(x); if (x.dataset.kadr) p.zdjecie.kadr[x.dataset.kadr] = x.value / 100; else p[x.dataset.s] = x.value / 100; odswiez(); }
}
/** Nasz dopisek jest puentą do naszego hasła. Gdy klient wpisze swoje albo skasuje nasze, dopisek znika, a jego miejsce czeka na tekst klienta. */
function naszDopisek(p) {
  if (p.swoje.dopisek) return;
  p.teksty.dopisek = '';
  const el = $('[data-t="dopisek"]'); if (el) el.value = p.teksty.dopisek;
}
async function naWybor(e) {
  const p = S.przepis, x = e.target;
  if (x.dataset.t === 'haslo') { if (bezHasla !== !p.teksty.haslo.trim() && $('#uklady')) { const uk = ukladyTu(); $('#uklady').innerHTML = kafelki(uk); podgladyUkladow(uk); } return; }
  if (x.name === 'kroj') { p.kroj = x.value; p.swojKroj = true; }
  else if (x.name?.startsWith('c-')) p.kolory[x.name.slice(2)] = x.value || null;
  else if (x.dataset.w === 'wiersze') p.wiersze = x.value ? Number(x.value) : null;
  else if (x.id === 'zgoda-zdj') p.zdjecie.zgoda = x.checked; // zgoda jest przypisana do zdjęcia, więc jedzie z nim na podobne gadżety
  else if (x.id === 'plik-zdj' && x.files[0]) { try { await wstawZdjecie(x.files[0]); } catch { $('#blokada').textContent = 'Tego pliku nie da się otworzyć. Wgraj JPG albo PNG.'; } return; }
  else return;
  odswiez();
}
const rozne = (l) => { const maks = Math.max(limity.haslo?.max ?? 45, 18); return [...new Map(l.filter((h) => h.haslo.length <= maks).map((h) => [h.haslo, h])).values()]; };
/** Hasła napisane pod rysunek, zdjęcie albo przejście z tego projektu: najpierw z branży klienta, potem ogólne, na końcu z pozostałych. */
function doObrazu(p) {
  const t = typUkladu(p.uklad), [obraz, lista] = t === 'rysunek' ? [p.rysunek, 'rysunki'] : t === 'zdjecie' ? [p.zdjecie?.id, 'zdjecia'] : t === 'przejscie' ? [p.przejscie?.id, 'przejscia'] : [];
  return obraz ? rozne([...(HASLA[S.branza] ?? []), ...HASLA.ogolne, ...Object.values(HASLA).flat()].filter((h) => h[lista]?.includes(obraz))) : [];
}
/** Do rysunku i zdjęcia tylko hasła napisane pod ten obraz, bo z innym żart się rozpada. Poza tym te, które działają same. */
function podpowiedzi(p) {
  const jego = doObrazu(p), oNim = S.gadzet.typ === 'dlugopis' ? [...(HASLA_DLUGOPIS_BRANZ[S.branza] ?? []), ...HASLA_DLUGOPIS] : [], same = rozne([...oNim, ...(HASLA[S.branza] ?? []), ...HASLA.ogolne].filter((h) => !h.tylkoObraz && h.do.includes('obok')));
  return typUkladu(p.uklad) === 'przejscie' ? rozne([...jego, ...same]) : jego.length ? jego : same;
}
const naszeHaslo = (p, h) => { Object.assign(p.teksty, { haslo: h.haslo, dopisek: h.dopisek ?? '' }); Object.assign(p, { swoje: { haslo: false, dopisek: false }, wiersze: null, wierszeTekst: h.wiersze ?? null }); };
/** Żart napisany pod inny obraz traci sens razem z nim. Gdy klient wybrał nowy rysunek albo zdjęcie i mamy do niego własne hasło, bierzemy je zawsze.
    Tekst klienta zostaje. Oddaje true, gdy hasło się zmieniło. */
function hasloDoObrazu(p, nowyObraz = false) {
  const jest = p.teksty.haslo, klienta = typUkladu(p.uklad) === 'zdjecie' && p.zdjecie?.klienta && !p.zdjecie.id, pula = podpowiedzi(p), wlasne = nowyObraz && typUkladu(p.uklad) !== 'przejscie' && doObrazu(p).length > 0;
  if (p.swoje.haslo || p.swoje.dopisek || !jest) return false;
  const obce = jest === HASLO_DO_ZDJECIA.haslo ? !klienta : !pula.some((h) => h.haslo === jest) && Object.values(HASLA).flat().some((h) => h.haslo === jest && (h.tylkoObraz || wlasne)), n = klienta ? HASLO_DO_ZDJECIA : pula[0];
  if (!obce || !n) return false;
  naszeHaslo(p, n); return true;
}
/** Panel budujemy od nowa, a kliknięty kafelek ma zostać w tym samym miejscu ekranu, bo klient porównuje kolejne. */
async function wMiejscu(wybrany, zmien) {
  const gdzie = () => $(wybrany)?.getBoundingClientRect().top, y = gdzie(); await zmien(); const teraz = gdzie();
  if (y !== undefined && teraz !== undefined) scrollBy({ top: teraz - y, behavior: 'instant' });
}
/** Po zmianie rysunku albo przejścia; panel budujemy od nowa tylko wtedy, gdy razem z obrazem zmieniło się hasło. */
async function poObrazie(p, wybrany) {
  if (!hasloDoObrazu(p, true)) return odswiez();
  const lista = $('#miniatury')?.scrollTop ?? 0;
  await wMiejscu(wybrany, async () => { await odswiez(); panel(); if ($('#miniatury')) $('#miniatury').scrollTop = lista; });
  oglos(p); $(wybrany)?.focus({ preventScroll: true });
}
const oglos = (p) => { $('#nowe').textContent = `Nowe hasło: ${p.teksty.haslo}. ${p.teksty.dopisek && polaTekstow(p.uklad, S.gadzet).includes('dopisek') ? `Dopisek: ${p.teksty.dopisek}. ` : ''}${gr(ostCena)} za sztukę`; };
const zmianaTekstu = async (p) => { await odswiez(); panel(); oglos(p); $('[data-a="inne-haslo"]')?.focus({ preventScroll: true }); };
const poZdjeciu = async (nowyObraz = true) => { const nowe = hasloDoObrazu(S.przepis, nowyObraz); await odswiez(); panel(); if (nowe) oglos(S.przepis); ($('[data-zdj][aria-pressed="true"]') ?? $('[data-a="zdj-przyklad"]'))?.focus({ preventScroll: true }); };
async function naKlik(e) {
  const b = e.target.closest('button'), p = S.przepis; if (!b) return;
  const D = b.dataset;
  if (D.uk) {
    const n = S.przepis = innyUklad(p, D.uk);
    await wMiejscu(`[data-uk="${D.uk}"]`, async () => {
      await odswiez(); if (ost.wynik.blad && n.kroj !== p.kroj) { n.kroj = p.kroj; await odswiez(); } // długie hasło mieściło się w poprzednim kroju
      panel();
    });
    if (n.teksty.haslo !== p.teksty.haslo) oglos(n); $(`[data-uk="${D.uk}"]`)?.focus({ preventScroll: true }); return;
  }
  if (D.rys) { p.rysunek = D.rys; zaznacz('[data-rys]', b); $('#skad-rysunek').textContent = skadRysunek(p); return poObrazie(p, '[data-rys][aria-pressed="true"]'); }
  if (D.zdj) { const x = S.indeks.zdjecia.find((y) => y.id === D.zdj); p.zdjecie = { id: x.id, src: null, px: x.pxOryginalu ?? x.px, kadr: kadrDla(x, S.gadzet, p.uklad), klienta: false, zostaw: !x.klienta && (p.uklad !== 'ramka' || Boolean(p.zdjecie?.zostaw)) }; return poZdjeciu(); }
  if (D.prz) { p.przejscie = JSON.parse(D.prz); zaznacz('[data-prz]', b); return poObrazie(p, '[data-prz][aria-pressed="true"]'); }
  if (D.a === 'logo') return zmienLogo();
  if (D.a === 'zamien') { p.zamien = !p.zamien; return odswiez(); }
  if (D.a === 'zostaw') { p.zdjecie.zostaw = true; return poZdjeciu(false); }
  if ('schowaj' in D) { schowajBlizniaka(); b.closest('.kr-blizniak').remove(); return $('#t-projekt').focus({ preventScroll: true }); }
  if (D.a === 'zdj-przyklad') { const x = S.indeks.zdjecia.find((y) => y.klienta); p.zdjecie = { id: x.id, src: null, px: x.pxOryginalu ?? x.px, kadr: { x: .5, y: .3, skala: 1 }, klienta: true, zostaw: true, zgoda: false }; return poZdjeciu(); }
  if (D.a === 'inne-haslo') {
    const pula = podpowiedzi(p), h = pula[(pula.findIndex((x) => x.haslo === p.teksty.haslo) + 1) % pula.length]; if (!h) return;
    if ((p.swoje.haslo || p.swoje.dopisek) && (p.teksty.haslo + p.teksty.dopisek).trim()) p.mojTekst = kopia({ haslo: p.teksty.haslo, dopisek: p.teksty.dopisek, swoje: p.swoje, wiersze: p.wiersze, wierszeTekst: p.wierszeTekst });
    naszeHaslo(p, h);
    return zmianaTekstu(p);
  }
  if (D.a === 'moj-tekst') { const { haslo, dopisek, ...reszta } = p.mojTekst; Object.assign(p.teksty, { haslo, dopisek }); Object.assign(p, reszta, { mojTekst: null }); return zmianaTekstu(p); }
}
const zaznacz = (s, b) => document.querySelectorAll(s).forEach((x) => x.setAttribute('aria-pressed', x === b));
/** Logo zmienia się na liście inspiracji; projekt czeka i otwiera się sam, gdy tylko nowe logo jest gotowe. */
function zmienLogo() { S.oczekuje = S.gadzet.id; api.wroc(); }
/** Średnia barwa lewego i prawego brzegu: na butelce schodzą się w niej oba końce zdjęcia i z niej wiadomo, czy zdjęcie jest jasne. */
function barwaBrzegu(i) {
  const c = document.createElement('canvas'), k = c.getContext('2d'); c.width = c.height = 16; k.fillStyle = '#fff'; k.fillRect(0, 0, 16, 16); k.drawImage(i, 0, 0, 16, 16);
  const d = [0, 15].flatMap((x) => [...k.getImageData(x, 0, 1, 16).data]);
  return `#${[0, 1, 2].map((n) => Math.round(d.filter((_, j) => j % 4 === n).reduce((a, b) => a + b, 0) / 32).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}
async function wstawZdjecie(plik) {
  const src = await new Promise((ok, zle) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = zle; r.readAsDataURL(plik); });
  const i = await new Promise((ok, zle) => { const x = new Image(); x.onload = () => ok(x); x.onerror = zle; x.src = src; });
  S.przepis.zdjecie = { id: null, src: pomniejszone(i, src), px: [i.naturalWidth, i.naturalHeight], brzeg: barwaBrzegu(i), kadr: { x: .5, y: .5, skala: 1 }, klienta: true, zostaw: true, zgoda: false };
  return poZdjeciu();
}
function przeciaganie() {
  const el = $('#plasko'); let od = null;
  el.addEventListener('pointerdown', (e) => { if (!ost?.wynik.zdjecia?.length) return; od = { x: e.clientX, y: e.clientY, k: { ...S.przepis.zdjecie.kadr } }; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', (e) => {
    const luz = od && kadr(); if (!luz) return;
    const mm = S.gadzet.pole.W / el.firstElementChild.getBoundingClientRect().width, z = (v) => Math.min(1, Math.max(0, v));
    Object.assign(S.przepis.zdjecie.kadr, { x: luz.x > .1 ? z(od.k.x - (e.clientX - od.x) * mm / luz.x) : od.k.x, y: luz.y > .1 ? z(od.k.y - (e.clientY - od.y) * mm / luz.y) : od.k.y });
    odswiez();
  });
  for (const k of ['pointerup', 'pointercancel']) el.addEventListener(k, () => { od = null; });
}

/* ── Liczniki, lista napisów i blokada przycisku ───────────── */
const usluga = (id) => /^u\d$/.test(id);
const polaProjektu = (p) => polaTekstow(p.uklad, S.gadzet).flatMap((k) => (k === 'uslugi' ? p.teksty.uslugi.map((_, i) => `u${i}`) : k));
const tekstPola = (p, id) => (usluga(id) ? p.teksty.uslugi[id[1]] : p.teksty[id]);
function licz(id) { try { return licznik(S.przepis, S.gadzet, logoTu(), ost.zasoby, usluga(id) ? 'usluga' : id, { wzornik: S.wzornik, nr: usluga(id) ? Number(id[1]) : 0 }); } catch { return null; } }
const znaki = (n) => `${n} ${odmiana(n, 'znak', 'znaki', 'znaków')}`;
function liczniki() {
  document.querySelectorAll('[data-licz]').forEach((el) => { const l = limity[el.dataset.licz]; el.textContent = l?.slowo ? znaki(l.jest) : l?.max > 2 ? `${l.jest} z ${l.max} znaków` : ''; el.classList.toggle('nd-nie', Boolean(l?.slowo) || (l?.max > 2 && l.jest > l.max)); });
}
const NAZWA_POLA = { haslo: 'Hasło', dopisek: 'Dopisek', usluga: 'Usługa', kontakt: 'Kontakt' };
function napisy() {
  const el = $('#napisy'); if (!el || !ost) return;
  const l = logoTeraz(), widziane = new Set(), lista = ost.wynik.napisy.filter((n) => { const k = `${n.pole}|${n.tekst}`; return n.tekst && !widziane.has(k) && widziane.add(k); });
  el.innerHTML = `<li><span class="meta">Logo</span><span>${!l ? 'Twoje logo' : S.logo.typ === 'plik' ? `z pliku ${esc(l.nazwa)}` : esc(l.firma ?? l.nazwa)}</span></li>${lista.map((n) => `<li><span class="meta">${NAZWA_POLA[n.pole] ?? 'Napis'}</span><span>${esc(n.tekst)}${n.pole in S.przepis.swoje && !S.przepis.swoje[n.pole] ? ` <em>${TEKSTY.kreator.naszTekst}</em>` : ''}</span></li>`).join('')}`;
}
const PELNA = 'Pamięć przeglądarki jest pełna. Nie odświeżaj strony, bo stracisz ten projekt.';
/** Skracanie po jednym znaku nic tu nie da: za szerokie jest jedno słowo, na przykład adres strony. */
const zaDlugie = (id, s) => `Słowo „${s.length > 40 ? `${s.slice(0, 40)}…` : s}” jest na to pole za długie. Wpisz krótsze${id === 'haslo' ? `${$('#uklady') ? ', zmień krój na węższy albo wybierz inny układ' : ' albo zmień krój na węższy'}` : ''}.`;
const RAMKA = 'W ramce jest na razie nasze zdjęcie. Wgraj swoje albo kliknij „Zostaw to zdjęcie”.', NIEWIDOCZNY = 'Tego napisu na gadżecie nie będzie widać. Wybierz inny kolor.';
const logoNieWyjdzie = () => Boolean(logoTeraz()) && !logoTu();
/** Pierwszy powód, dla którego projektu nie można jeszcze użyć. Teksty sprawdzamy przed silnikiem, bo umiemy powiedzieć, co dokładnie poprawić. */
function powod() {
  const w = ost?.wynik, p = S.przepis, z = p.zdjecie; if (!w) return '';
  for (const id of polaProjektu(p)) {
    const t = brakZnaku(tekstPola(p, id), id === 'haslo' ? p.kroj : id === 'dopisek' ? krojDopisku(p.uklad) : 'barlow', { stalyKroj: id !== 'haslo' }), l = limity[id];
    if (t) return t;
    if (l?.slowo) return zaDlugie(id, l.slowo);
    if (l?.max > 2 && l.jest > l.max) return `${usluga(id) ? `Usługa ${Number(id[1]) + 1}` : NAZWA_POLA[id]} ma ${znaki(l.jest)}, a zmieści się ${l.max}. Skróć ${usluga(id) ? 'ją' : id === 'haslo' ? 'je' : 'go'}.`;
  }
  if (w.blad) return w.blad;
  if (logoNieWyjdzie()) return `${czemuNie(logoTeraz(), S.gadzet)} Wgraj ${logoTeraz().farbaNie === 'obrazek' ? 'taki plik' : 'wersję w płaskich kolorach'} albo złóż samą nazwę firmy.`;
  if (w.brak?.includes('logo')) return 'Dodaj logo albo nazwę firmy. Wrócisz tu z tym samym projektem.';
  if (w.brak?.includes('zdjecie')) return RAMKA;
  if (w.niewidoczne?.length) return NIEWIDOCZNY;
  if (z?.klienta && w.zdjecia?.length) { const d = kadr()?.dpi; if (d && d < 300) return `Zdjęcie ma w druku ${d} dpi, a potrzeba 300. ${p.uklad === 'zdjecie' ? 'Wybierz układ „Zdjęcie w ramce” albo większy plik.' : 'Wgraj większy plik.'}`; if (!z.zgoda) return 'Potwierdź pod zdjęciem, że możesz go użyć.'; }
  return '';
}
const wpisz = (el, t) => { if (el && el.textContent !== t) el.textContent = t; }; // ten sam tekst wpisany drugi raz czytnik ekranu powtórzyłby na głos
/** Zdjęcie w ramce trzyma miejsce na zdjęcie klienta. Oba wyjścia stoją przy komunikacie, bo panel ze zdjęciem bywa poza ekranem. */
function powiedzRamka() {
  const el = $('#powiedz'), kto = S.indeks.zdjecia.find((x) => x.id === S.przepis.zdjecie?.id)?.klienta ? 'pies' : 'inne'; if ($(`[data-ramka="${kto}"]`, el)) return;
  el.innerHTML = `${kto === 'pies' ? 'W ramce siedzi na razie nasz jamnik.' : 'W ramce jest na razie nasze zdjęcie.'} <button type="button" class="link-przycisk" data-ramka="${kto}">Wgraj swoje zdjęcie</button> albo <button type="button" class="link-przycisk">${kto === 'pies' ? 'zostaw jamnika' : 'zostaw to'}</button>.`;
  const [wgraj, zostaw] = el.querySelectorAll('button');
  wgraj.onclick = () => $('#plik-zdj')?.click();
  zostaw.onclick = async () => { S.przepis.zdjecie.zostaw = true; await poZdjeciu(false); $('#uzyj')?.focus({ preventScroll: true }); };
}
/** Powód stoi przy przycisku od razu, bo panel z polem do poprawienia bywa poza ekranem. */
function powiedz(t) {
  const el = $('#powiedz'); if (el.textContent.startsWith(t) && t) return;
  el.textContent = t; if (!t || !(t.startsWith('Dodaj logo') || (logoNieWyjdzie() && t.startsWith(czemuNie(logoTeraz(), S.gadzet))))) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'link-przycisk'; b.textContent = logoTeraz() ? 'Zmień logo' : 'Dodaj logo'; b.onclick = zmienLogo; el.append(' ', b);
}
function blokada() { const t = powod(); wpisz($('#blokada'), t); wpisz($('#kolor-blad'), t === NIEWIDOCZNY ? t : ''); $('#uzyj').classList.toggle('kr-czeka', !!t); if (t === RAMKA) powiedzRamka(); else powiedz(t || (pelna ? PELNA : '')); }
function uzyj() {
  if (!ost) return;
  const t = powod();
  if (t === RAMKA) { powiedzRamka(); return $('#powiedz button').focus(); }
  if (t) { const el = $('#powiedz'); el.textContent = ''; powiedz(t); el.animate?.([{ opacity: .2 }, { opacity: 1 }], 300); return; } // powód już tu stoi, więc po kliknięciu tylko mrugnie i czytnik powie go jeszcze raz
  S.przepis.ruszony = false; document.body.classList.remove('nd-strona');
  pokazKoniec($('#tresc'), { wynik: ost.wynik, wroc: api.wroc, popraw: () => pokazDopracowanie($('#tresc'), api) });
}

/* ── Bliźniaczy kubek ──────────────────────────────────────── */
/** Biały kubek do pełnego koloru proponujemy tam, gdzie klient szuka koloru, a trwalszy nad całym panelem, bo dotyczy projektu, a nie jednego ustawienia. */
const barwnyBlizniak = () => S.gadzet.blizniak?.kierunek === 'sublimacja';
/** Podpowiedź tylko wtedy, gdy projekt da się przenieść, a technikę da się zamówić (projekt, 6.7). */
export function blizniakHtml(p, { zasoby } = {}) {
  const G = S.gadzet, B = G.blizniak, l = logoTeraz();
  if (!B || !l || !zasoby || S.bezBlizniaka) return '';
  const pola = `Pole nadruku: tam ${B.pole.W} × ${B.pole.H} mm, tu ${G.pole.W} × ${G.pole.H} mm.`;
  const ramka = (t, meta) => `<aside class="kr-blizniak"><img src="${B.zdjecie ?? ''}" alt="" loading="lazy"><div><p>${t}</p><p class="meta">${meta} ${pola}</p><div class="nd-akcje"><button type="button" class="nd-maly" data-makieta="Sklep zamieni kubek w koszyku, przeniesie projekt i da przycisk „Cofnij”.">Zamień na ${B.kierunek === 'sublimacja' ? 'biały kubek' : esc(zMalej(B.nazwa))}</button><a href="produkt.html?k=${encodeURIComponent(B.kod)}">Zobacz kubek</a></div></div><button type="button" class="kr-zamknij" data-schowaj aria-label="Schowaj podpowiedź"><span aria-hidden="true">×</span></button></aside>`;
  if (B.kierunek === 'sublimacja') {
    const c = B.ceny.pelny?.[G.naklady.indexOf(S.naklad)], tuteraz = cena(G, null, S.naklad), barwne = Object.values(l.czesci ?? {}).some((h) => !['#FFFFFF', '#000000', '#141414'].includes(h.toUpperCase()));
    return c && (l.raster || (barwne && !S.wzornik)) ? ramka(`Wolisz kolory? Ten sam kształt mamy w bieli, z drukiem w pełnym kolorze. Zmieści się na nim nawet zdjęcie. <strong>${gr(c)}</strong> za szt.${c > tuteraz ? ` (+${gr(c - tuteraz)})` : ''}`, '') : '';
  }
  if (l.raster || typUkladu(p.uklad) === 'zdjecie' || ['przejscie', 'wzor', 'kolory', 'tlo'].includes(p.uklad)) return '';
  const farby = zloz(p, { ...G, technika: { ...G.technika, klasa: 'farby', biel: true, maxKolory: 4 } }, l, zasoby, { wzornik: true }).farby.filter((f) => f.toUpperCase() !== '#FFFFFF');
  const czarno = farby.every((f) => ['#000000', '#141414'].includes(f.toUpperCase()));
  if (!farby.length || farby.length > 4 || (!czarno && !S.wzornik) || (farby.length > 1 && S.naklad < 108)) return '';
  const i = G.naklady.indexOf(S.naklad), tam = B.ceny[farby.length]?.[i], tu = cena(G, null, S.naklad);
  if (!tam || (farby.length > 1 && tam >= tu)) return '';
  // kilka groszy różnicy to jeszcze nie „taniej”
  const korzysc = tam < tu * .97 ? 'Taniej i trwalej: farba stapia się ze szkliwem.' : tam <= tu * 1.03 ? 'Cena prawie ta sama, a nadruk trwalszy: farba stapia się ze szkliwem.' : 'Drożej, za to na stałe: farba stapia się ze szkliwem.';
  return ramka(`Ten projekt da się też wydrukować farbą wypalaną w piecu, na tym samym kształcie: <strong>${esc(B.nazwa)}</strong>, ${gr(tam)} za sztukę zamiast ${gr(tu)}.`, `${korzysc} ${farby.length} ${odmiana(farby.length, 'kolor', 'kolory', 'kolorów')}, ${szt(S.naklad)} Hasło po drugiej stronie, w tych samych kolorach, jest w cenie.`);
}

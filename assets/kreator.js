/* Kreator zdobienia (makieta): ekran inspiracji, logo, branża, ściąga techniki i pokaz rysunków na życzenie.
   Adres: kreator.html?g=<gadżet>&stan=<sytuacja>, z koszyka także &popraw=1 (ostatni projekt), &pomysl=<id inspiracji>&uklad=…&kroj=…, &logo=<id pliku>, &naklad=<sztuki> i &z=koszyk.
   Edycja ma w adresie #projekt, a w historii przeglądarki numer projektu, więc odświeżenie i „wstecz” trafiają tam, gdzie trzeba. */
import { osadz, esc, szt, notkaMakiety } from './sklep.js';
import { widoki, rysuj, plaskiSvg } from './kreator-podglad.js';
import { inspiracje, miesciSie, nowyPrzepis, zLogo } from './kreator-inspiracje.js';
import { UKLADY, oczysc } from './uklady.js';
import { PRZEJSCIA } from './kreator-przejscia.js';
import { UKLADY_OPIS, SCIAGI, MYCIE, TEKSTY } from './kreator-opisy.js';
import { S, KROJE, BRANZE, PALETA, NAZWY_BARW, gr, roznica, cena, przygotuj, zlozony, logoTeraz, logoNaPole, logoProjektu, logoZPliku, magazyn, zapisz, wczytajSzkic, zapiszUstawienia, probkaKroju, bezBarw } from './kreator-stan.js';
import { pokazDopracowanie, naUklad, logoWiersz, czemuNie, uwagaBieli, brakZnaku, zMalej } from './kreator-dopracuj.js';

const Q = new URLSearchParams(location.search), $ = (s, w = document) => w.querySelector(s);
const GADZETY = [['tomek', 'Biały kubek do zdjęć'], ['nevada', 'Czarny kubek, druk z pieca'], ['butelka', 'Butelka, druk dookoła'], ['butelka-przod', 'Butelka, grawer'], ['dlugopis', 'Długopis, grawer'], ['torba', 'Torba, sitodruk']];
const STANY = [['', 'Logo już jest'], ['bez-logo', 'Bez logo'], ['nazwa', 'Mam tylko nazwę'], ['wzornik', 'Gdy kupimy wzornik farb'], ['ai', 'Własny pomysł na rysunek'], ['zawijanie', 'Do decyzji: zawijanie']];
const CO_TU = {
  '': 'W makiecie są 3 z 18 gotowych zdjęć: budowa, instalacje i kawa. Pozostałe branże pokazują na razie kawę.',
  'bez-logo': 'Inspiracje mają napis „Twoje logo”, a cena liczy logo w jednym kolorze. Wejdź w dowolny projekt i kliknij „Użyj tego projektu”: sklep poprosi o logo albo nazwę firmy.',
  nazwa: 'Sklep składa nazwę firmy jednym z sześciu krojów i dalej traktuje ją jak zwykłe logo. Kliknij „Zmień” przy logo.',
  wzornik: 'Tak zmienią się czarny kubek i torba, gdy będą numery farb: kilka kolorów zamiast samej bieli. Dostają je karty z rysunkiem. Pozostałe zostają białe, bo jedna farba jest tańsza, a kolor włączysz w nich po kliknięciu „Przerób na swój”. Na białym kubku przy 1000 sztuk wejdź w „Komiks” albo „Logo nad hasłem”: nad logo zobaczysz podpowiedź trwalszego kubka.',
  ai: 'Rysowanie na życzenie włączysz sam, na końcu, po prawniku i próbnym nadruku. Makieta ma trzy przygotowane komiksy i pokaże je przy każdym opisie i stylu. Obrazu w pełnym kolorze dookoła butelki jeszcze tu nie ma. Obejrzysz go osobno, zanim włączysz rysowanie.',
  zawijanie: 'Ten sam projekt pokazany na dwa sposoby. Plik do druku jest w obu identyczny.',
};
const BEZ_ZDJEC = 'Zmień branżę i wejdź w dowolny projekt. Zdjęć ta technika nie drukuje, obejrzysz je na białym kubku i na butelce z drukiem dookoła.';
const BEZ_WZORNIKA = 'Bez wzornika farb projekty są tu białe. Kolory zobaczysz w sytuacji „Gdy kupimy wzornik farb”.';
const stan = Q.get('stan') ?? '', g = GADZETY.some(([k]) => k === Q.get('g')) ? Q.get('g') : 'tomek';
const adres = (gg, s) => `kreator.html?g=${gg}${s ? `&stan=${s}` : ''}`;
const chipy = (nazwa, lista, akt, href) => `<nav class="wz-przypadki" aria-label="${nazwa} (tylko w makiecie)">${lista.map(([k, t]) => `<a href="${href(k)}"${k === akt ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;

const sciagaKlucz = (t) => (t.wypal ? 'wypal' : t.id === 'sublimacja' ? 'sublimacja' : t.klasa === 'grawer' ? 'grawer' : t.klasa === 'pelny' ? 'uv' : 'sitodruk');
let lista = [], ekran = 0;

osadz('gadzety');
document.body.classList.add('kr-strona');
$('#tresc').innerHTML = `<div class="kontener kr"><p class="kr-czekaj" role="status">Składamy projekty na Twoim gadżecie…</p></div>`;
await przygotuj(g, stan);

/** Zapisany projekt o tym numerze: najświeższy jest szkic, potem koszyk, na końcu wcześniejsze wersje. */
const poNumerze = ({ nr, gadzet } = {}) => { const m = magazyn(); return nr && [m.szkic, ...m.projekty, ...m.historia].find((x) => x?.przepis?.nr === nr && x.gadzet === gadzet); };
/** Nakład, branża i logo z zapisanego projektu. */
async function odtworz(z, logoTez = true) {
  S.naklad = z.naklad ?? S.naklad; if (z.branza) S.branza = z.branza;
  if (logoTez && z.logo) { S.logo = z.logo.typ === 'plik' ? { typ: 'plik', logo: await logoProjektu(z) } : z.logo; if (S.logo.typ === 'plik' && !S.logo.logo) S.logo = { typ: 'brak' }; S.pytanie = S.pytanie && S.logo.typ === 'brak'; }
  return z;
}
const adresuj = (koniec = location.hash, stanHistorii = history.state) => history.replaceState(stanHistorii, '', `${location.pathname}${`${Q}` && `?${Q}`}${koniec}`);
async function start() {
  const wprost = location.hash === '#projekt', { nr, przepadl } = history.state ?? {}, szkic = wczytajSzkic(g, stan), [id, uklad, kroj] = ['pomysl', 'uklad', 'kroj'].map((k) => Q.get(k)), sztuk = Number(Q.get('naklad'));
  // po F5 w edycji wraca ten sam projekt albo żaden, bo szkic o innym numerze i wersja sprzed nieudanego zapisu to już inny projekt
  const zapisany = wprost ? (nr ? !przepadl && poNumerze(history.state) : szkic) : Q.get('popraw') && magazyn().projekty.findLast((x) => x.gadzet === g);
  // logo świeżo dodane w koszyku ma pierwszeństwo przed tym ze szkicu
  if (zapisany) await odtworz(zapisany); else if (szkic && !id) await odtworz(szkic, S.logo.typ !== 'plik' && !S.pytanie);
  if (!zapisany && S.G[g].naklady.includes(sztuk)) S.naklad = sztuk;
  for (const k of ['popraw', 'pomysl', 'uklad', 'kroj']) Q.delete(k); // jednorazowe: po „wstecz” i F5 liczy się już to, co klient zmienił
  if (Q.has('naklad')) Q.set('naklad', S.naklad);
  if (wprost && zapisany && nr) adresuj('#projekt'); else adresuj('', null);
  await ulozListe();
  let p = zapisany?.przepis ?? (id && lista.find((x) => x.id === id));
  if (p && !zapisany) { if (UKLADY[uklad]) p = naUklad(p, uklad); if (KROJE.some((k) => k.id === kroj)) p = { ...p, kroj }; } // projekt ma wyglądać jak miniatura kliknięta w edytorze
  if (p) dopracuj(p, { gadzet: zapisany?.gadzet, jak: wprost && nr ? 'replace' : 'push' }); else ekranInspiracji({ zgubiony: wprost ? nr : null });
  addEventListener('popstate', () => {
    const z = location.hash === '#projekt' && (S.przepis?.nr === history.state?.nr ? { przepis: S.przepis, gadzet: history.state.gadzet } : !history.state?.przepadl && poNumerze(history.state ?? {}));
    if (z) return dopracuj(z.przepis, { gadzet: z.gadzet, jak: null });
    const zgubiony = location.hash === '#projekt' ? history.state?.nr : null; if (zgubiony) adresuj('', null);
    ekranInspiracji({ zgubiony });
  });
}
/** Gdy gadżet ma też druk w pełnym kolorze, druga karta pokazuje go z podpisem „inna technika” (projekt, 6.2).
    Logo-obrazek laser odrzuci, więc wtedy cała lista stoi w druku, który je przyjmie. */
async function ulozListe() {
  const G = S.G[g], z = (x) => inspiracje(x, logoNaPole(logoTeraz(), x), S.branza, { ...S.indeks, wzornik: S.wzornik }), inne = () => z(S.G.butelka).map((p) => ({ ...p, id: `${p.id}-inna`, inny: 'butelka' }));
  if (g === 'butelka-przod' && logoTeraz()?.raster) { lista = inne(); return; }
  lista = z(G);
  if (S.wzornik && G.technika.klasa === 'farby') { // rysunki od tego, który najmniej podnosi cenę
    const ile = lista.findIndex((p) => !['komiks', 'plakat'].includes(p.uklad)), rys = lista.slice(0, Math.max(0, ile)), ceny = new Map();
    for (const p of rys) ceny.set(p, cena(G, (await zlozony(p, G)).wynik, S.naklad) ?? Infinity);
    lista.splice(0, rys.length, ...rys.sort((a, b) => ceny.get(a) - ceny.get(b)));
  }
  if (g === 'butelka-przod') { lista.splice(1, 0, ...inne().slice(0, 1)); const i = lista.findIndex((p) => p.uklad === 'pod' || p.uklad === 'obok'); if (i > 5) lista.splice(5, 0, ...lista.splice(i, 1)); }
}

const telefon = matchMedia('(max-width: 767px)');
/** Na telefonie ściąga stoi pod kartami, żeby pierwszy projekt było widać od razu. */
function ustawSciage() { const s = $('.kr-sciaga'); if (s) (telefon.matches ? $('#inspiracje') : $('#ustawienia')).after(s); }
telefon.addEventListener('change', ustawSciage);

function ekranInspiracji({ zgubiony = null } = {}) {
  const szkic = S.przepis && (S.przepis.ruszony || S.oczekuje) ? { przepis: S.przepis, gadzet: S.gadzet.id } : wczytajSzkic(g, stan); // przy pełnej pamięci najnowsza wersja jest tylko tutaj
  ekran++; S.gadzet = S.G[g]; document.body.classList.remove('nd-strona');
  const G = S.gadzet, sc = SCIAGI[sciagaKlucz(G.technika)], m = magazyn(), his = m.historia.filter((h) => h.gadzet === G.id && Boolean(h.wzornik) === S.wzornik);
  const coTu = [!stan && G.technika.klasa !== 'pelny' ? BEZ_ZDJEC : CO_TU[stan], G.wzornikZmienia && !S.wzornik ? BEZ_WZORNIKA : ''].filter(Boolean).join(' ');
  $('#tresc').innerHTML = `<div class="kontener kr">
    <div class="kr-makieta">${chipy('Gadżet', GADZETY, g, (k) => adres(k, stan))}${chipy('Sytuacja', STANY, stan, (k) => adres(g, k))}${coTu ? `<p class="fk-podpowiedz"><strong>Co tu obejrzeć:</strong> ${coTu}</p>` : ''}</div>
    <nav class="okruchy" aria-label="Gdzie jesteś"><a href="koszyk.html">Koszyk ofertowy</a> <span aria-hidden="true">/</span> <span aria-current="page">Kreator zdobienia</span></nav>
    <header class="kr-glowa"><h1>Weź nasz pomysł i&nbsp;przerób go na swój</h1>
      <p class="kr-co"><strong>${esc(G.krotko)}</strong><span>${esc(G.technika.nazwa)}, ${G.pole.W} × ${G.pole.H} mm</span><span class="liczba">${szt(S.naklad)}</span></p></header>
    ${zgubiony ? '<p class="kr-klopot" role="alert">Tego projektu przeglądarka nie zapamiętała. Zacznij go od nowa.</p>' : ''}
    <div class="kr-ustawienia" id="ustawienia"></div>
    ${sc ? `<p class="kr-sciaga">${esc((sc.na?.[G.typ] ?? (S.wzornik || !G.ciemny ? sc.tekst : sc.tekstBiel ?? sc.tekst)).replace('{mycie}', G.mycie ?? MYCIE))} ${sc.link ? `<a href="${G.naczynie && sc.linkNaczynie ? sc.linkNaczynie : sc.link}">Porównaj techniki</a>` : ''}</p>` : ''}
    <div id="klopot"></div>
    ${stan === 'zawijanie' ? '<section class="kr-decyzja" id="decyzja" aria-labelledby="t-decyzja"></section>' : ''}
    <div id="powrot"></div>
    ${his.length ? `<section class="kr-historia" aria-labelledby="t-his"><h2 class="h2" id="t-his">Twoje wcześniejsze projekty</h2><div class="kr-siatka" id="historia"></div></section>` : ''}
    <section id="inspiracje" aria-labelledby="t-insp"><h2 class="ukryte" id="t-insp">Inspiracje</h2>${G.naczynie?.ucho ? '<p class="meta kr-dwie-strony">Na zdjęciach dwie strony tego samego kubka.</p>' : ''}<div class="kr-siatka" id="siatka" tabindex="0" aria-label="Inspiracje na Twoim gadżecie"></div><p class="kr-licznik meta" id="licznik" aria-hidden="true"></p>
    <div class="kr-wiecej" id="wiecej"></div></section>
    <section class="kr-ai" id="ai" aria-labelledby="t-ai" hidden></section>
  </div>`;
  ustawienia(); ustawSciage(); siatka(); if (stan === 'zawijanie') decyzja(); if (S.ai) pokazAi();
  if (szkic?.przepis.ruszony || (szkic && S.oczekuje)) powrot(szkic, szkic.przepis.nr === zgubiony ? 'Wcześniejsza wersja projektu' : 'Zaczęty projekt');
  if (his.length) karty($('#historia'), his.map((h) => h.przepis), { historia: true });
  if (S.oczekuje) return otworzLogo();
  const k = S.karta && $(`#${S.karta.gdzie}`)?.children[S.karta.nr]; if (!k) return; // z edycji wracamy do tej samej karty
  k.parentElement.scrollTo({ left: S.karta.left, behavior: 'instant' }); k.querySelector('.nd-maly').focus({ preventScroll: true });
  if (S.karta.zAi) requestAnimationFrame(() => k.scrollIntoView({ block: 'center' })); // rysunek na życzenie stał na dole strony, a czeka na początku listy
}
/** Zaczęty projekt czeka nad inspiracjami. */
async function powrot(szkic, tytul) {
  const nr = ekran, G = S.G[szkic.gadzet], p = szkic.przepis, haslo = p.teksty.haslo.trim(), { wynik } = await zlozony(p, G);
  if (nr !== ekran) return;
  $('#powrot').innerHTML = `<section class="kr-powrot" aria-labelledby="t-powrot"><div class="kr-powrot-obraz" aria-hidden="true">${plaskiSvg(wynik, G)}</div><div><h2 id="t-powrot">${tytul}</h2><p>${esc(UKLADY[p.uklad].nazwa)}${haslo ? `, ${esc(`„${haslo}”`)}` : ''}</p></div><button type="button" class="nd-maly mocny">Wróć do swojego projektu</button></section>`;
  $('#powrot button').onclick = () => dopracuj(p, { gadzet: szkic.gadzet });
}

/* ── Logo i branża ─────────────────────────────────────────── */
function ustawienia() {
  const l = logoTeraz(), kub = S.gadzet;
  $('#ustawienia').innerHTML = `<div class="kr-pole kr-pole-logo"><span class="kr-et">Logo</span>${logoWiersz(l, `<button type="button" class="nd-maly" id="zmien-logo" aria-expanded="false" aria-controls="panel-logo">${l ? 'Zmień' : 'Dodaj logo'}</button>`)}</div>
    <label class="kr-pole"><span class="kr-et">Branża</span><select id="branza">${BRANZE.map((b) => `<option value="${b.id}"${b.id === S.branza ? ' selected' : ''}>${esc(b.nazwa)}</option>`).join('')}</select></label>
    <label class="kr-pole"><span class="kr-et">Nakład</span><select id="naklad">${kub.naklady.map((n) => `<option value="${n}"${n === S.naklad ? ' selected' : ''}>${szt(n)}</option>`).join('')}</select></label>
    ${uwagaBieli(l, kub) && `<p class="meta kr-uwaga-logo">${uwagaBieli(l, kub)}</p>`}<div class="kr-panel-logo" id="panel-logo" hidden></div>`;
  $('#branza').onchange = (e) => { S.branza = e.target.value; zapiszUstawienia(); odNowa(); if (S.logo.typ === 'przyklad') notkaMakiety('W makiecie razem z branżą zmienia się przykładowa firma. W sklepie logo klienta zostaje.'); };
  $('#naklad').onchange = (e) => { S.naklad = Number(e.target.value); if (Q.has('naklad')) { Q.set('naklad', S.naklad); adresuj(); } zapiszUstawienia(); S.karta = null; $('.kr-co .liczba').textContent = szt(S.naklad); siatka(); };
  $('#zmien-logo').onclick = (e) => { const p = $('#panel-logo'), o = p.hidden; p.hidden = !o; e.currentTarget.setAttribute('aria-expanded', o); if (o) panelLogo(); };
}
function otworzLogo(pole = '#zmien-logo') { if ($('#panel-logo').hidden) $('#zmien-logo').click(); $(pole)?.focus(); }
async function odNowa() {
  const id = document.activeElement?.id, bylFokus = document.activeElement !== document.body; // przed czekaniem, bo potem pola już nie ma
  S.karta = null; await ulozListe();
  if ($('#ai-wynik')) $('#ai-wynik').innerHTML = ''; // narysowane wersje stoją teraz na początku listy
  ustawienia(); siatka(); $('#siatka').scrollTo({ left: 0, behavior: 'instant' }); if (stan === 'zawijanie') decyzja();
  if (bylFokus) ((id && document.getElementById(id)) || $('#zmien-logo')).focus({ preventScroll: true });
}
async function noweLogo(logo) {
  const zLogaBylo = zLogo(logoTeraz(), S.branza).od;
  S.logo = logo; S.pytanie = false; Q.delete('logo'); adresuj();
  if (!zapiszUstawienia()) notkaMakiety('Pamięć przeglądarki jest pełna, więc po odświeżeniu strony wróci poprzednie logo. Pomoże lżejszy plik.');
  if (!S.oczekuje || !logoTeraz()) return odNowa();
  const p = S.przepis; if (p.przejscie?.od === zLogaBylo) p.przejscie = zLogo(logoTeraz(), S.branza); // przejście „Z Twojego logo” bierze kolory z nowego
  await ulozListe(); dopracuj(p, { gadzet: S.oczekuje });
}
let czytanie = 0;
function panelLogo() {
  const n = S.logo.typ === 'nazwa' ? S.logo : { tekst: '', kroj: S.gadzet.pole.W / S.gadzet.pole.H > 5 ? 'barlow' : 'alfa', kolor: PALETA[1] }; // na długopisie szerokim krojem dłuższa nazwa wyszłaby za mała
  $('#panel-logo').innerHTML = `<div class="kr-dwa"><div><h3>Wgraj plik</h3><p class="meta">SVG, PNG albo JPG. Nic nie wysyłamy, makieta czyta plik na Twoim komputerze.</p><label class="nd-maly kr-plik">Wybierz plik<input type="file" id="plik-logo" accept=".svg,.png,.jpg,.jpeg,image/svg+xml,image/png,image/jpeg"></label>
      <p><button type="button" class="link-przycisk" id="logo-przyklad">Wróć do przykładowej firmy</button></p><p class="meta" id="logo-czytam" role="status"></p><p class="nd-nie" id="logo-blad" role="alert"></p></div>
    <form id="nazwa-form"><h3>Mam tylko nazwę</h3><label class="kr-pole"><span class="kr-et">Nazwa firmy</span><input id="nazwa-tekst" maxlength="40" value="${esc(n.tekst)}" placeholder="np. Piekarnia Okruszek" aria-describedby="nazwa-blad"></label>
      <fieldset class="kr-kroje"><legend class="kr-et">Krój pisma</legend>${KROJE.map((k) => `<label title="${esc(k.nazwa)}"><input type="radio" name="nk" value="${k.id}"${k.id === n.kroj ? ' checked' : ''}><span>${probkaKroju(k.id, 'Nazwa')}<span class="ukryte">${esc(k.nazwa)}</span></span></label>`).join('')}</fieldset>
      <fieldset class="kr-barwy"><legend class="kr-et">Kolor</legend>${PALETA.map((c) => `<label title="${NAZWY_BARW[c]}"><input type="radio" name="nc" value="${c}"${c === n.kolor ? ' checked' : ''}><span style="background:${c}"><span class="ukryte">${NAZWY_BARW[c]}</span></span></label>`).join('')}</fieldset>
      <p class="nd-nie" id="nazwa-blad" role="alert"></p><button class="nd-maly mocny">Złóż nazwę</button></form></div>`;
  $('#logo-przyklad').onclick = () => noweLogo({ typ: 'przyklad' });
  $('#nazwa-form').onsubmit = (e) => {
    e.preventDefault();
    const tekst = oczysc($('#nazwa-tekst').value).replace(/\s+/g, ' ').trim(), kroj = $('[name=nk]:checked').value, zle = tekst ? brakZnaku(tekst, kroj, { wyjscie: ' albo wgraj logo' }) : 'Wpisz nazwę firmy.';
    $('#nazwa-blad').textContent = zle; if (zle) return $('#nazwa-tekst').focus();
    noweLogo({ typ: 'nazwa', tekst, kroj, kolor: $('[name=nc]:checked').value });
  };
  $('#plik-logo').onchange = async (e) => {
    const nr = ++czytanie, pole = e.target, plik = pole.files[0]; if (!plik) return;
    $('#logo-blad').textContent = ''; $('#logo-czytam').textContent = 'Czytam plik…'; await new Promise((ok) => setTimeout(ok, 40)); // duży plik zajmuje przeglądarkę na kilka sekund, więc napis musi zdążyć się pokazać
    try { const logo = await logoZPliku(plik); if (nr === czytanie) await noweLogo({ typ: 'plik', logo }); } // liczy się ostatnio wybrany plik, a nie ten, który dłużej się czytał
    catch (x) { if (nr === czytanie && $('#logo-blad')) { $('#logo-blad').textContent = x.message; pole.value = ''; } }
    if (nr === czytanie && $('#logo-czytam')) $('#logo-czytam').textContent = '';
  };
}

/* ── Karty inspiracji ──────────────────────────────────────── */
function siatka() {
  klopot();
  karty($('#siatka'), [...S.wersjeAi, ...(S.wiecej ? lista : lista.slice(0, 6))]);
  $('#wiecej').innerHTML = lista.length > 6 && !S.wiecej ? `<button type="button" class="przycisk drugi">Pokaż jeszcze ${lista.length - 6}</button>` : '';
  $('#wiecej button')?.addEventListener('click', () => {
    S.wiecej = true; siatka();
    const s = $('#siatka'), k = s.children[S.wersjeAi.length + 6]; k.querySelector('button.nd-maly').focus({ preventScroll: true });
    s.scrollTo({ left: k.offsetLeft - s.firstElementChild.offsetLeft, behavior: 'smooth' }); // na telefonie nowe karty stoją z boku i bez tego nic by się na oko nie zmieniło
  });
  if (!lista.length) $('#siatka').innerHTML = '<p>Na tym gadżecie nadruku jeszcze nie zamówisz.</p>';
  $('#siatka').onscroll = () => { const s = $('#siatka'), k = s.firstElementChild; if (k) $('#licznik').textContent = `${Math.min(s.children.length, Math.round(s.scrollLeft / (k.offsetWidth + 12)) + 1)} z ${s.children.length}`; };
  $('#siatka').onscroll();
}
/** Logo, którego ta technika nie wydrukuje, i pytanie z koszyka stoją nad inspiracjami. */
function klopot() {
  const l = logoTeraz(), G = S.gadzet, B = G.blizniak, tam = B?.ceny?.pelny?.[G.naklady.indexOf(S.naklad)], laser = G.technika.klasa === 'grawer';
  $('#klopot').innerHTML = S.pytanie ? '<p class="kr-klopot"><strong>Twoje logo czeka na odpowiedź.</strong> Do tego czasu jest tu napis „Twoje logo”. <a href="koszyk.html#t-loga">Odpowiedz w koszyku</a></p>'
    : l && !logoNaPole(l, G) ? `<div class="kr-klopot"><p><strong>${laser ? 'Laser tego pliku nie odtworzy.' : 'Tego pliku nie wydrukujemy farbą.'}</strong> ${czemuNie(l, G)} ${lista[0]?.inny ? 'Pokazujemy więc druk w pełnym kolorze na tej samej butelce, przyjmie go bez zmian.' : tam ? `Ten sam kształt w wersji do zdjęć, ${esc(zMalej(B.nazwa))}, kosztuje ${gr(tam)} za sztukę przy ${szt(S.naklad)} i przyjmie go bez zmian.` : ''}</p>
      <div class="nd-akcje">${tam ? `<a class="nd-maly" href="${esc(B.url)}">Zobacz kubek do zdjęć</a>` : ''}<button type="button" class="nd-maly" data-klopot="plik">Wgraj inny plik</button><button type="button" class="nd-maly" data-klopot="nazwa">Mam tylko nazwę</button><button type="button" class="nd-maly" data-klopot="grafik">Skopiuj wiadomość do grafika</button></div></div>` : '';
  $('#klopot').onclick = async (e) => {
    const b = e.target.closest('[data-klopot]'), co = b?.dataset.klopot; if (!b) return;
    if (co === 'nazwa') otworzLogo('#nazwa-tekst');
    if (co === 'plik') { otworzLogo('#plik-logo'); $('#plik-logo').click(); }
    if (co === 'grafik') { try { await navigator.clipboard.writeText(TEKSTY.grafik); b.textContent = 'Skopiowane'; } catch { b.insertAdjacentHTML('afterend', `<p class="kr-do-skopiowania">${esc(TEKSTY.grafik)}</p>`); b.remove(); } } // bez zgody na schowek pokazujemy tekst do zaznaczenia
  };
}
const czemu = (p, G = S.gadzet, bialo = !S.wzornik) => { const o = UKLADY_OPIS[p.uklad], k = G.technika.klasa, c = o?.czemu ?? {}; if (['obok', 'pod'].includes(p.uklad) && uwagaBieli(logoTeraz(), G)) return o.krotko; return (!(bezBarw() && o?.bezBarw) && G.technika.id === 'sublimacja' && c.sublimacja) || (k === 'farby' && G.ciemny && bialo && ((G.typ === 'torba' && c.ciemnaTorba) || c.ciemny)) || (bezBarw() && (k === 'pelny' || (k === 'farby' && !bialo)) && o?.bezBarw) || c[k === 'folia' ? 'farby' : k] || o?.krotko || ''; };
const LITERY = { anton: 'wielkie litery jak na plakacie', barlow: 'wąskie, proste litery', alfa: 'grube litery jak ze starego szyldu', saira: 'litery jak odbite z szablonu', patrick: 'pismo jak z notesu', caveat: 'szybkie pismo odręczne' };
/** Kolejna karta z tym samym układem mówi, czym się różni, zamiast powtarzać uzasadnienie. */
const czymInna = (p) => `${UKLADY[p.uklad].nazwa}: ${zMalej(S.indeks.rysunki.find((r) => r.id === p.rysunek)?.opis ?? S.indeks.zdjecia.find((z) => z.id === p.zdjecie?.id)?.opis ?? PRZEJSCIA[p.przejscie?.id]?.nazwa) ?? LITERY[p.kroj]}`;
function karty(el, przepisy, { historia = false } = {}) {
  const nr = ekran, bezLogo = !logoTeraz(), baza = cena(S.gadzet, null, S.naklad), gadzetKarty = (p) => (p.inny ? S.G[p.inny] : S.gadzet), wszystkieInne = lista.every((p) => p.inny);
  const opisy = przepisy.map((p, i) => {
    const G = gadzetKarty(p), drugi = przepisy.slice(0, i).some((x) => x.uklad === p.uklad && !x.tytul && x.inny === p.inny), haslo = p.teksty.haslo.trim();
    return { G, drugi, tytul: p.tytul ?? (haslo && (drugi || historia || G.pole.H < 20) ? `„${haslo}”` : UKLADY[p.uklad].nazwa),
      opis: historia ? `${UKLADY[p.uklad].nazwa}. Do tego projektu możesz wrócić.` : p.inny && !wszystkieInne ? `Inna technika: ${zMalej(G.technika.nazwa)}. ${czemu(p, G)}` : drugi && !p.tytul ? czymInna(p) : czemu(p, G) };
  });
  el.innerHTML = przepisy.map((p, i) => { const { G, tytul, opis } = opisy[i], w = widoki(G), pary = G.naczynie?.ucho || (w.length > 1 && ['wzor', 'splyw'].includes(p.uklad)), plaski = G.typ === 'butelka' && !pary, id = `${el.id}-${i}`; return `<article class="kr-karta" data-i="${i}">
    <button type="button" class="kr-obraz${pary ? ' para' : ''}${plaski ? ' z-plaskim' : ''} kr-${G.typ}" aria-label="${esc(`Przerób: ${tytul}`)}">${w.slice(0, pary ? 2 : 1).map((x, nr) => (nr && !G.naczynie.ucho ? `<span class="kr-obok-obraz"><canvas data-w="${x.id}"></canvas><span class="kr-podpis">Ta sama butelka z boku</span></span>` : `<canvas data-w="${x.id}"></canvas>`)).join('')}${plaski ? `<span class="kr-obok-obraz"><span class="kr-plaski"></span><span class="kr-podpis">${G.technika.klasa === 'grawer' ? `Powiększenie.<br>Na butelce ${G.pole.W / 10}\u00A0×\u00A0${G.pole.H / 10}\u00A0cm` : 'Przód z bliska'}</span></span>` : ''}</button>
    <div class="kr-opis"><h3 id="${id}-t">${esc(tytul)}</h3><p class="kr-cena"><strong class="liczba" data-cena>…</strong> <span class="meta">za szt.</span> <span class="meta liczba" data-rozn></span></p></div>
    <p class="meta kr-czemu">${esc(opis)}</p>
    <button type="button" class="nd-maly" id="${id}-b" aria-labelledby="${id}-b ${id}-t">Przerób na swój</button></article>`; }).join('');
  const pokaz = async (karta) => {
    const i = karta.dataset.i, p = przepisy[i], { G, drugi, opis } = opisy[i], { wynik } = await zlozony(p, G), farby = G.technika.klasa === 'farby';
    if (nr !== ekran || !karta.isConnected) return;
    const c = cena(G, wynik, S.naklad), r = roznica(c - baza), ile = farby ? wynik.farby.length : 0;
    karta.querySelector('[data-cena]').textContent = gr(c); karta.querySelector('[data-rozn]').textContent = bezLogo && farby ? `(${r ? `${r}, ` : ''}przy logo w jednym kolorze)` : r && `(${r})`;
    if (ile > 1 && !historia) { const zdanie = `${['', '', 'Dwie farby', 'Trzy farby', 'Cztery farby'][ile]} ${c > baza ? 'zamiast jednej, stąd dopłata' : c === baza ? 'w tej samej cenie' : 'przy tym nakładzie taniej niż jedna'}`; karta.querySelector('.kr-czemu').textContent = drugi ? `${opis}. ${zdanie}` : zdanie; }
    if (ile === 1 && G.ciemny && wynik.farby[0] === '#FFFFFF' && opis === czemu(p, G)) karta.querySelector('.kr-czemu').textContent = czemu(p, G, true); // ze wzornikiem też bywa samo białe, a opis mówiłby o kolorze z logo
    if (wynik.blad) karta.querySelector('.kr-czemu').textContent = wynik.blad;
    const el = karta.querySelector('.kr-plaski'), szer = Math.min(G.pole.W, G.widoczne * 1.2), m = G.technika.klasa === 'grawer' ? Math.min(szer, G.pole.H) * .08 : 0; // wielkie litery przy samej krawędzi wyglądałyby na źle dopasowane
    if (el) { el.innerHTML = plaskiSvg(wynik, G); el.firstElementChild.style.background = G.barwa; el.firstElementChild.setAttribute('viewBox', `${Math.min(G.pole.W - szer, Math.max(0, (G.pole.W > szer ? wynik.przod : G.srodki[0]) - szer / 2)) - m} ${-m} ${szer + 2 * m} ${G.pole.H + 2 * m}`); } // z nadruku dookoła tylko przód, bo w całości napisy wyszłyby mniejsze niż na butelce
    await Promise.all([...karta.querySelectorAll('canvas')].map((cv) => rysuj(cv, { gadzet: G, wynik, widok: cv.dataset.w, zawijanie: true, karta: true })));
    karta.classList.add('gotowa');
  };
  const o = new IntersectionObserver((e) => e.forEach((x) => { if (x.isIntersecting) { o.unobserve(x.target); pokaz(x.target).catch((err) => { console.error(err); x.target.querySelector('.kr-czemu').textContent = 'Tego projektu nie udało się złożyć.'; }); } }), { rootMargin: '400px' });
  [...el.children].forEach((k) => o.observe(k));
  el.onclick = (e) => { const k = e.target.closest('button') && e.target.closest('.kr-karta'); if (!k) return; const zAi = el.id === 'ai-siatka'; S.karta = { gdzie: zAi ? 'siatka' : el.id, zAi, nr: Number(k.dataset.i), left: el.scrollLeft }; dopracuj(structuredClone(przepisy[k.dataset.i])); };
}
/** Otwiera projekt. Zaczęty i niedokończony nie ginie, gdy klient bierze następny: przechodzi do „Twoich wcześniejszych projektów”. */
function dopracuj(p, { gadzet = p.inny ?? g, jak = 'push' } = {}) {
  const m = magazyn(), s = m.szkic, ten = Boolean(s) && s.przepis?.nr === p.nr && s.gadzet === gadzet;
  if (s?.przepis?.ruszony && !ten) zapisz({ szkic: null, historia: [{ ...s, stan: 'moj', wzornik: s.stan === 'wzornik', cena: null }, ...m.historia.filter((h) => h.przepis.nr !== s.przepis.nr || h.gadzet !== s.gadzet)].slice(0, 6) });
  S.gadzet = S.G[gadzet]; S.oczekuje = null; S.przepis = nowyPrzepis({ ...p, nr: p.nr ?? Date.now(), ruszony: Boolean(p.ruszony) && (ten || p === S.przepis) }); ekran++;
  if (jak) history[`${jak}State`]({ nr: S.przepis.nr, gadzet }, '', '#projekt');
  pokazDopracowanie($('#tresc'), { wroc: () => history.back(), stan, g, baza: S.G[g], zKoszyka: Q.get('z') === 'koszyk' });
  scrollTo(0, 0);
}

/* ── Decyzja o zawijaniu (tylko w makiecie) ────────────────── */
async function decyzja() {
  const G = S.G[lista[0]?.inny ?? g], el = $('#decyzja'), w = widoki(G)[G.naczynie?.ucho ? 1 : 0];
  if (!G.naczynie) { el.innerHTML = '<h2 class="h2" id="t-decyzja">Zawijanie dotyczy naczyń</h2><p>Wybierz u góry butelkę albo kubek.</p>'; return; }
  const D = G.naczynie.D, naWprost = Math.min(68, D * 1.2), widac = Math.round(D * Math.sin(naWprost / D));
  const pokazowe = ['obok', 'pod', 'zdjecie', 'haslo'].map((u) => lista.find((p) => p.uklad === u)).filter(Boolean).slice(0, 2).map((p) => ({ ...p, logoSkala: 1.4 }));
  el.innerHTML = `<h2 class="h2" id="t-decyzja">Jak pokazywać nadruk na ${G.typ === 'butelka' ? 'butelce' : 'kubku'}?</h2>
    <p>Na prawdziwym naczyniu szeroki nadruk ucieka na boki: ${Math.round(naWprost)} mm z przodu widać jak ok. ${widac} mm. Po lewej tak to wygląda na półce, po prawej tak, jak w pliku.</p>
    <div class="kr-porownanie">${pokazowe.map((p, i) => `<figure><canvas data-i="${i}" data-z="1"></canvas><figcaption><strong>Zawinięty</strong><span class="meta">Jak na prawdziwym naczyniu. Logo przy brzegach węższe.</span></figcaption></figure><figure><canvas data-i="${i}" data-z="0"></canvas><figcaption><strong>Na wprost</strong><span class="meta">Logo zachowuje proporcje z pliku, ale wygląda jak naklejka.</span></figcaption></figure>`).join('')}</div>`;
  for (const cv of el.querySelectorAll('canvas')) { const { wynik } = await zlozony(pokazowe[cv.dataset.i], G); await rysuj(cv, { gadzet: G, wynik, widok: w.id, zawijanie: cv.dataset.z === '1' }); }
}

/* ── Własny pomysł: pokaz na przygotowanych obrazach ───────── */
const AI = { zgoda: false };
function pokazAi() {
  const el = $('#ai'), G = S.gadzet, scena = G.id === 'butelka' && S.sceny.length > 0, dlugi = !S.indeks.rysunki.some((r) => r.typ === 'komiks' && miesciSie(r, G));
  el.hidden = false;
  const zdanie = scena ? 'spływ kajakiem o świcie' : 'dekarz przybija gwóźdź w deszczu', T = TEKSTY.ai ?? {};
  if (dlugi) { el.innerHTML = '<h2 class="h2" id="t-ai">Masz własny pomysł na rysunek?</h2><p>Na tak małym polu rysunek by się zlał. Tu działa hasło, a rysunek zmieścisz na kubku albo torbie.</p>'; return; }
  el.innerHTML = `<h2 class="h2" id="t-ai">Masz własny pomysł na rysunek?</h2><p>Opisz go jednym zdaniem. AI narysuje trzy wersje, a hasło i logo dołożysz po swojemu.</p>
    <form id="ai-form"><label class="kr-pole"><span class="kr-et">Co ma być na rysunku</span><input id="ai-opis" maxlength="200" value="${zdanie}"></label>
    <div class="kr-ai-podp">${['w ruchu', 'zimowy klimat', 'z humorem'].map((x) => `<button type="button" class="nd-maly" data-dopisz="${x}">+ ${x}</button>`).join('')}</div>
    <fieldset class="kr-wybor"><legend class="kr-et">Styl</legend>${(scena ? [['scena', 'Pełny kolor dookoła'], ['komiks', 'Komiks']] : [['komiks', 'Komiks'], ['plakat', 'Plakat']]).map(([k, t], i) => `<label><input type="radio" name="ai-styl" value="${k}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('')}</fieldset>
    <label class="kr-zgoda"><input type="checkbox" id="ai-zgoda"${AI.zgoda ? ' checked' : ''}><span>Mam co najmniej 18 lat i prawo do treści, którą wpisuję.</span></label>
    <p class="nd-nie" id="ai-blad" role="alert"></p>
    <div class="nd-akcje"><button class="przycisk drugi"${S.probyAi ? '' : ' disabled'}>Narysuj 3 wersje</button><span class="meta" id="ai-proby">${S.probyAi ? (S.probyAi === 2 ? 'Zostały 2 darmowe próby.' : 'Została 1 darmowa próba.') : esc(T.koniecProb ?? 'Obie darmowe próby za Tobą. Twoje rysunki zostają w koszyku, a nasze gotowe dalej możesz przerabiać.')}</span></div>
    <p class="meta">Ten opis wysyłamy do Google. Nie wpisuj nazwisk ani danych osobowych.</p></form><div id="ai-wynik" aria-live="polite"></div>`;
  el.querySelectorAll('[data-dopisz]').forEach((b) => { b.onclick = () => { const i = $('#ai-opis'); if (!i.value.includes(b.dataset.dopisz)) i.value = `${i.value}, ${b.dataset.dopisz}`; i.focus(); }; });
  $('#ai-form').onsubmit = (e) => {
    e.preventDefault();
    if (!$('#ai-opis').value.trim()) { $('#ai-blad').textContent = 'Napisz jednym zdaniem, co narysować.'; return $('#ai-opis').focus(); }
    if (!$('#ai-zgoda').checked) { $('#ai-blad').textContent = 'Zaznacz zgodę, wtedy ruszymy z rysowaniem.'; return $('#ai-zgoda').focus(); }
    AI.zgoda = true; $('#ai-blad').textContent = '';
    const styl = $('[name=ai-styl]:checked').value;
    const opis = styl === 'scena' ? 'obraz w pełnym kolorze: rzeka o świcie, kajaki przy brzegu, mgła nad wodą. Bez ludzi, bo na takich obrazach nie wychodzą dobrze' : `${styl === 'plakat' ? 'sylwetkę' : 'komiks'}: dekarz na dachu w deszczu przybija gwóźdź`;
    $('#ai-wynik').innerHTML = `<div class="kr-ai-opis"><p>Narysujemy ${opis}.</p><div class="nd-akcje"><button type="button" class="nd-maly mocny" id="ai-rysuj">Rysuj</button><button type="button" class="nd-maly" id="ai-popraw">Popraw</button></div></div>`;
    $('#ai-popraw').onclick = () => { $('#ai-wynik').innerHTML = ''; $('#ai-opis').focus(); };
    $('#ai-rysuj').onclick = () => rysujAi(styl);
    $('#ai-rysuj').focus();
  };
}
async function rysujAi(styl) {
  const scena = styl === 'scena', w = $('#ai-wynik'), czekaj = (ms) => new Promise((r) => setTimeout(r, ms));
  const sceny = scena ? S.sceny : null; S.probyAi--;
  w.innerHTML = '<p role="status" id="ai-stan">Rysujemy pierwszą wersję…</p><div class="kr-siatka" id="ai-siatka"></div>';
  const haslo = scena ? ['Świt bez budzika', 'Pierwszy na wodzie'] : ['Deszcz to nasz tester', 'Listopad zaliczony na sucho'], zrobione = [], dawne = S.wersjeAi;
  for (let i = 0; i < 3; i++) {
    await czekaj(900);
    if (!w.isConnected) return;
    const s = sceny?.[i];
    zrobione.push(nowyPrzepis({ id: `ai-${dawne.length + i + 1}`, tytul: `Wersja ${dawne.length + i + 1}`, uklad: scena ? 'zdjecie' : 'komiks', kroj: scena ? 'barlow' : 'patrick', rysunek: scena ? null : `ai-dekarz-${i + 1}`, zdjecie: scena ? { id: null, src: new URL(`kreator/ai/${s.plik.split('/').pop()}`, import.meta.url).href, px: s.px, ciemne: s.ciemne, kadr: { x: .5, y: .5, skala: 1 }, klienta: false, zostaw: true, zAi: true } : null, teksty: { haslo: haslo[0], dopisek: haslo[1] } }));
    S.wersjeAi = [...zrobione, ...dawne]; zapiszUstawienia();
    karty($('#ai-siatka'), zrobione);
    $('#ai-stan').textContent = i < 2 ? `Gotowe ${i + 1} z 3. Rysujemy dalej…` : 'Trzy wersje gotowe. Hasło i logo zmienisz bez nowej próby.';
  }
  pokazProby();
}
function pokazProby() {
  $('#ai-proby').textContent = S.probyAi === 1 ? 'Została 1 darmowa próba.' : TEKSTY.ai?.koniecProb ?? 'Obie darmowe próby za Tobą. Twoje rysunki zostają w koszyku, a nasze gotowe dalej możesz przerabiać.';
  if (!S.probyAi) $('#ai-form .przycisk').disabled = true;
}

// na końcu pliku, bo ekran korzysta ze stałych zdefiniowanych wyżej
await start();

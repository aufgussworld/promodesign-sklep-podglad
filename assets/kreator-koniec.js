/* Kreator: po „Użyj tego projektu”. Potwierdzenie i propozycja podobnych projektów na pozostałych gadżetach. */
import { esc, szt } from './sklep.js';
import { widoki, rysuj } from './kreator-podglad.js';
import { inspiracje, ukladyNa } from './kreator-inspiracje.js';
import { licznik, oczysc, UKLADY } from './uklady.js';
import { S, gr, roznica, cena, zlozony, logoDoZapisu, idLogo, logoProjektu, logoTeraz, logoNaPole, magazyn, zapisz, usunSzkic, typUkladu, nakladNa } from './kreator-stan.js';
import { naUklad, podpisyStron } from './kreator-dopracuj.js';
import { HASLA, HASLA_DLUGOPIS, HASLA_DLUGOPIS_BRANZ } from './kreator-hasla.js';

const $ = (s) => document.querySelector(s), kopia = (x) => JSON.parse(JSON.stringify(x));
// W makiecie „pozostałe gadżety” to nasze gadżety pokazowe; butelka występuje raz, w technice, na którą patrzy klient.
const zestaw = () => Object.keys(S.G).filter((id) => id !== S.gadzet.id && id !== (S.gadzet.id === 'butelka-przod' ? 'butelka' : 'butelka-przod'));
/** Kubek pokazujemy z obu stron, bo na jednej bywa sam rysunek, a na drugiej hasło i logo. Gdy obok siebie jest za ciasno (telefon), stają jedna nad drugą. */
const miniatura = (g, i) => (g.naczynie?.ucho ? `<span style="display: grid; min-width: 0; grid-template-columns: repeat(auto-fit, minmax(min(100%, 70px), 1fr)); align-content: center; aspect-ratio: 1; border: 1px solid var(--linia); border-radius: 4px">${widoki(g).map((w) => `<canvas data-i="${i}" data-w="${w.id}" style="border: 0"></canvas>`).join('')}</span>` : `<canvas data-i="${i}" data-w="${widoki(g)[0].id}"></canvas>`);
/** Obrazek, na którym stoi pomysł; ma pojechać na inny gadżet ten sam albo wcale. */
const obraz = (p) => ({ rysunek: p.rysunek, zdjecie: p.zdjecie?.id ?? p.zdjecie?.src, przejscie: JSON.stringify(p.przejscie) })[typUkladu(p.uklad)] ?? null;
/** Ten sam projekt zapisany drugi raz nie jest wcześniejszą wersją. Numer i znacznik zmian nic w nim nie zmieniają. */
const odcisk = (x) => JSON.stringify([x.gadzet, x.przepis, x.naklad, x.branza, x.logo, x.idLogo, Boolean(x.wzornik)], (k, v) => (['nr', 'ruszony', 'kroje', 'przedRys', 'mojTekst', 'ostatni', 'rysunekAi'].includes(k) || v == null ? undefined : typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v));
const ileGadzetow = (n) => ['', 'Jeden gadżet', 'Dwa gadżety', 'Trzy gadżety', 'Cztery gadżety', 'Pięć gadżetów'][n] ?? `${n} gadżetów`;
const obokLogo = (d) => (d ? `Z samym logo wyszłoby o <span class="liczba">${gr(Math.abs(d))}</span> ${d > 0 ? 'mniej' : 'więcej'}.` : 'Projekt masz w cenie: z samym logo zapłacisz tyle samo.');

/** „Podpisz i oddaj” bawi tylko na długopisie. Gdy to nasze hasło, na pozostałych gadżetach dajemy inne, z branży klienta. Tekst klienta idzie wszędzie bez zmian. */
const tylkoDlugopis = new Set([...HASLA_DLUGOPIS, ...Object.values(HASLA_DLUGOPIS_BRANZ).flat()].map((h) => h.haslo));
function bezDlugopisu(przepis, g) {
  if (g.typ === 'dlugopis' || przepis.swoje?.haslo || !tylkoDlugopis.has(przepis.teksty.haslo)) return null;
  const h = [...(HASLA[S.branza] ?? []), ...HASLA.ogolne].find((x) => !x.tylkoObraz && x.do.includes('obok') && x.haslo.length <= 28);
  return h ? { ...kopia(przepis), teksty: { ...przepis.teksty, haslo: h.haslo, dopisek: h.dopisek ?? '' }, wiersze: null, wierszeTekst: h.wiersze ?? null } : null;
}
/** Ten sam pomysł na innym polu: układ zostaje, jeśli się da i ma ten sam obrazek, inaczej „Mocne hasło” albo logo z hasłem. Za długie hasło: samo logo, dopóki klient nie poda krótszego (projekt, 6.5). */
export async function przenies(przepis0, g, krotkie = '') {
  const inne = bezDlugopisu(przepis0, g), przepis = inne ?? przepis0;
  const logo = logoNaPole(logoTeraz(), g), lista = inspiracje(g, logo, S.branza, { ...S.indeks, wzornik: S.wzornik }), uk = ukladyNa(g, { logo, haslo: true, wzornik: S.wzornik }, S.indeks.rysunki);
  const typ = typUkladu(przepis.uklad), proste = ['pod', 'obok'], kolejka = [...new Set([przepis.uklad, ...(typ ? lista.map((x) => x.uklad).filter((u) => typUkladu(u) === typ) : []), ...(proste.includes(przepis.uklad) || lista.every((x) => proste.includes(x.uklad)) ? [...proste, 'haslo'] : ['haslo', ...proste]), ...lista.map((x) => x.uklad)])].filter((u) => uk.includes(u));
  for (const [haslo, uklady] of [[przepis.teksty.haslo, kolejka], ...(krotkie ? [[krotkie, kolejka]] : []), ['', ['obok', 'pod']]]) for (const u of uklady) {
    const baza = naUklad(przepis, u, g); if (typUkladu(u) && (typUkladu(u) !== typ || obraz(baza) !== obraz(przepis))) continue;
    baza.teksty.haslo = haslo; baza.zamien = false; if (haslo !== przepis.teksty.haslo) { baza.teksty.dopisek = ''; baza.wiersze = null; }
    const { wynik, zasoby } = await zlozony(baza, g);
    if (!wynik.blad && !wynik.brak?.includes('zdjecie')) return { przepis: baza, wynik, inneHaslo: Boolean(inne) && haslo === przepis.teksty.haslo, krotkie: Boolean(krotkie) && haslo === krotkie, samoLogo: haslo !== przepis.teksty.haslo && !haslo, max: haslo || !przepis.teksty.haslo ? 0 : licznik({ ...baza, teksty: przepis.teksty }, g, logo, zasoby, 'haslo', { wzornik: S.wzornik }).max };
  }
  return null;
}

export async function pokazKoniec(el, { wynik, wroc, popraw }) {
  const G = S.gadzet, przedtem = magazyn(), ile = (g) => (g.id === G.id ? S.naklad : przedtem.projekty.find((p) => p.gadzet === g.id)?.naklad ?? nakladNa(g)), // nakład wybrany dla projektu z koszyka zostaje, choć zmienia się sam projekt
     c = cena(G, wynik, S.naklad), stary = przedtem.projekty.find((p) => p.gadzet === G.id);
  const wpis = (g, przepis, ce, stan) => ({ gadzet: g.id, przepis: kopia(przepis), naklad: ile(g), cena: ce, stan, branza: S.branza, wzornik: S.wzornik, logo: logoDoZapisu(), idLogo: idLogo() });
  const nowy = wpis(G, S.przepis, c, 'moj'), rozne = [nowy, stary, ...przedtem.historia].filter(Boolean), odciski = rozne.map(odcisk);
  const zapisane = zapisz({ projekty: [...przedtem.projekty.filter((p) => p.gadzet !== G.id), nowy], historia: rozne.filter((_, i) => i && odciski.indexOf(odciski[i]) === i).slice(0, 6) });
  if (zapisane) usunSzkic();
  const w = widoki(G), pary = G.naczynie?.ucho;
  el.innerHTML = `<div class="kontener kr">
    <nav class="okruchy" aria-label="Gdzie jesteś"><a href="koszyk.html">Koszyk ofertowy</a> <span aria-hidden="true">/</span> <button type="button" class="link-przycisk" id="k-wroc">Inspiracje</button> <span aria-hidden="true">/</span> <span aria-current="page">Gotowe</span></nav>
    <div class="kr-gotowe"><div class="kr-scena kr-${G.typ}${pary ? ' para' : ''}">${(pary ? w : w.slice(0, 1)).map((x) => `<canvas data-w="${x.id}" role="img" aria-label="${esc(x.nazwa)}"></canvas>`).join('')}${pary ? podpisyStron(w) : ''}</div>
      <div><h1 id="t-gotowe" tabindex="-1">${zapisane ? 'Projekt jest w koszyku' : 'Projekt gotowy, ale nie zapisany'}</h1><p id="gotowe-opis">${esc(G.krotko)}, ${szt(S.naklad)}, <strong class="liczba">${gr(c)}</strong> za sztukę ze zdobieniem.</p>${zapisane ? '' : '<p class="meta">Pamięć przeglądarki jest pełna, więc makieta pokaże projekt tylko tutaj. Pomoże lżejsze logo albo zdjęcie.</p>'}
        <div class="nd-akcje">${zapisane ? '<a class="przycisk" href="koszyk.html">Przejdź do koszyka</a><button type="button" class="przycisk drugi" id="k-popraw">Popraw</button><button type="button" class="link-przycisk" id="k-cofnij">Cofnij</button>' : '<button type="button" class="przycisk" id="k-popraw">Popraw</button><a class="link-przycisk" style="display: inline-flex; align-items: center" href="koszyk.html">Wróć do koszyka bez tego projektu</a>'}</div></div></div>
    ${zapisane ? `<section class="kr-podobne" aria-labelledby="t-pod"><h2 class="h2" id="t-pod" tabindex="-1">Zrobić podobny projekt na pozostałych gadżetach?</h2><p id="pod-opis">To samo hasło i logo, ułożone osobno na każdym gadżecie. Odznacz to, czego nie chcesz.</p><p class="fk-podpowiedz" style="margin: 12px 0 0"><strong>Tylko w makiecie:</strong> W sklepie będą tu gadżety z koszyka klienta.</p>
      <div class="kr-lista" id="podobne" aria-live="polite"><p class="meta">Przymierzamy…</p></div>
      <p class="meta" id="bez-miejsca"></p><div id="krotsze"></div><p role="status" id="krotsze-ok"></p><div id="podobne-akcje"></div></section>` : ''}</div>`;
  scrollTo(0, 0); $('#t-gotowe').focus({ preventScroll: true });
  $('#k-wroc').onclick = wroc; $('#k-popraw').onclick = popraw;
  if (zapisane) $('#k-cofnij').onclick = () => { // wraca wszystko sprzed „Użyj”, razem z projektami zrobionymi na tym ekranie
    zapisz(przedtem); $('.kr-podobne').remove(); $('#k-cofnij').remove();
    $('#t-gotowe').textContent = 'Cofnięte'; $('#gotowe-opis').textContent = 'W koszyku zostaje to, co było.'; $('#t-gotowe').focus({ preventScroll: true });
  };
  await Promise.all([...el.querySelectorAll('.kr-gotowe canvas')].map((cv) => rysuj(cv, { gadzet: G, wynik, widok: cv.dataset.w, zawijanie: true, caly: true })));

  if (!$('#podobne')) return;
  let lista = [], krotkie = '', zrobione = false;
  const zaDlugie = (x) => x.max < S.przepis.teksty.haslo.trim().length; // gdy hasło się mieści, a za małe wychodzi logo, krótsze hasło nic nie da
  /** Gadżet, na którym nie mieści się nawet samo logo, nie znika bez słowa. */
  const zaMale = (g) => { const l = logoTeraz(), nazwa = esc(g.krotko.split(',')[0]); return l?.zNazwy ? `${nazwa}: Twoja nazwa wyszłaby tam za mała. Wpisz krótszą albo wgraj logo.` : `${nazwa}: Twoje logo wyszłoby tam za małe. Wgraj ${l && l.w / l.h > g.pole.W / g.pole.H ? 'bardziej zwartą' : 'poziomą'} wersję.`; };
  /** Karta pokazuje to, co będzie w koszyku: zaznaczona nowy projekt, odznaczona ten, który już tam leży. */
  const pokazKarte = (i) => {
    const x = lista[i], nowy = $(`#podobne input[data-i="${i}"]`).checked || !x.teraz, p = nowy ? x.przepis : x.jest.przepis, c = nowy ? x.c : x.jest.cena ?? cena(x.g, x.teraz, x.jest.naklad), n = nowy ? ile(x.g) : x.jest.naklad;
    const uwaga = x.bezLogo ? (nowy ? '' : 'W koszyku zostaje projekt z poprzednim logo. ') + (logoTeraz().farbaNie === 'obrazek' ? 'Tu potrzebujemy logo w pliku wektorowym, np. SVG, albo samej nazwy firmy.' : 'Tu potrzebujemy logo bez przejść i półprzezroczystych części albo samej nazwy firmy.')
      : x.jest && !nowy ? (x.tenSam ? 'Ten projekt masz już w koszyku.' : x.poprzedni ? 'W koszyku zostaje poprzednia wersja.' : 'W koszyku zostaje Twój obecny projekt.')
      : [x.jest && !x.tenSam && !zrobione ? 'Zastąpi projekt, który masz w koszyku.' : '', x.inneHaslo ? 'Hasło z długopisu tu nie pasuje, więc daliśmy inne.' : '', x.samoLogo ? (zaDlugie(x) ? 'Samo logo, bo hasło się nie mieści.' : logoTeraz()?.zNazwy ? 'Sama nazwa, bo obok hasła byłaby za mała.' : 'Samo logo, bo obok hasła byłoby za małe.') : ''].filter(Boolean).join(' ');
    $(`[data-opis="${i}"]`).innerHTML = `<strong>${esc(x.g.krotko)}</strong><span class="meta">${esc(x.g.technika.nazwa)}, ${esc(UKLADY[p.uklad].nazwa.toLowerCase())}</span><span class="liczba">${szt(n)} × ${gr(c)} = <strong>${gr(c * n)}</strong></span>${nowy && roznica(x.c - x.logo) ? `<span class="meta liczba">${roznica(x.c - x.logo)} za szt. względem samego logo</span>` : ''}${uwaga ? `<span class="meta">${uwaga}</span>` : ''}`;
    return Promise.all([...$('#podobne').querySelectorAll(`canvas[data-i="${i}"]`)].map((cv) => rysuj(cv, { gadzet: x.g, wynik: nowy ? x.wynik : x.teraz, widok: cv.dataset.w, zawijanie: true, caly: true })));
  };
  const przymierz = async () => {
  lista = []; const odpadly = [];
  const zapisaneJuz = magazyn().projekty;
  for (const id of zestaw()) {
    const g = S.G[id], wKoszyku = zapisaneJuz.find((p) => p.gadzet === id), x = await przenies(S.przepis, g, krotkie || wKoszyku?.krotkie || '').catch((e) => { console.error(id, e); return undefined; }); if (x === null) odpadly.push(g); if (!x) continue;
    const c = cena(g, x.wynik, ile(g)), bezLogo = Boolean(logoTeraz()) && !logoNaPole(logoTeraz(), g);
    const teraz = wKoszyku && await zlozony(wKoszyku.przepis, g, { logo: await logoProjektu(wKoszyku), wzornik: Boolean(wKoszyku.wzornik) }).then((z) => z.wynik).catch((e) => { console.error(id, e); return null; });
    // projekt z „Zrób podobne” pamięta gadżet i numer projektu, z którego powstał, więc po poprawce wiemy, gdzie została stara wersja
    lista.push({ g, ...x, c, logo: cena(g, null, ile(g)), bezLogo, jest: wKoszyku, teraz, tenSam: Boolean(wKoszyku) && odcisk(wpis(g, x.przepis, c)) === odcisk(wKoszyku), poprzedni: wKoszyku?.z === G.id && wKoszyku.przepis.nr === S.przepis.nr && !wKoszyku.osobno });
  }
  if (!$('#podobne')) return;
  $('#bez-miejsca').innerHTML = odpadly.map(zaMale).join(' ');
  const stare = lista.filter((x) => x.poprzedni && !x.tenSam && !x.bezLogo);
  if (stare.length) { $('#t-pod').textContent = 'Zmienić też na pozostałych gadżetach?'; $('#pod-opis').textContent = 'W koszyku mają jeszcze poprzednią wersję tego projektu. Odznacz te, na których ma zostać.'; }
  else if (lista.length && lista.every((x) => x.jest || x.bezLogo)) $('#pod-opis').textContent = 'To samo hasło i logo, ułożone osobno na każdym gadżecie. Zaznacz te, na których ma zastąpić obecny projekt.';
  $('#podobne').innerHTML = lista.map((x, i) => `<label class="kr-podobny"><input type="checkbox" data-i="${i}"${x.bezLogo ? ' disabled' : x.jest && !stare.includes(x) ? '' : ' checked'}>${miniatura(x.g, i)}<span data-opis="${i}"></span></label>`).join('');
  lista.forEach((_, i) => pokazKarte(i));
  const mieszcza = lista.filter((x) => x.samoLogo && !x.bezLogo && zaDlugie(x));
  $('#krotsze').innerHTML = mieszcza.length ? `<p>${mieszcza.map((x) => esc(x.g.krotko.split(',')[0])).join(', ')}: zmieści się ok. ${Math.min(...mieszcza.map((x) => x.max))} znaków, a Twoje hasło ma ${S.przepis.teksty.haslo.length}. Wpisz krótszą wersję na małe gadżety albo zostaw na nich tylko logo.</p><form class="nd-akcje"><label class="kr-pole"><span class="ukryte">Krótsza wersja hasła</span><input maxlength="60" value="${esc(krotkie)}" placeholder="Krótsze hasło"></label><button class="nd-maly">Przymierz</button></form>` : '';
  $('#krotsze form')?.addEventListener('submit', async (e) => { e.preventDefault(); krotkie = oczysc(e.target.querySelector('input').value).trim(); await przymierz(); if (!$('#podobne')) return; przycisk();
    const nowe = krotkie ? lista.filter((x) => x.przepis.teksty.haslo === krotkie).map((x) => x.g.krotko.split(',')[0]) : []; $('#krotsze-ok').textContent = nowe.length > 1 ? `Krótsze hasło mają teraz: ${nowe.join(', ')}.` : nowe.length ? `${nowe[0]} ma teraz krótsze hasło.` : '';
    ($('#krotsze input') ?? $('#zrob') ?? $('#t-pod'))?.focus(); }); // pole po przymierzeniu znika, więc fokus idzie do następnego kroku
  };
  await przymierz();
  if (!$('#podobne')) return;
  const akcje = $('#podobne-akcje'), zazn = () => [...$('#podobne').querySelectorAll('input:checked')].map((i) => lista[i.dataset.i]);
  const doKoszyka = '<a class="nd-maly mocny" href="koszyk.html">Do koszyka</a>', nieTeraz = '<a class="link-przycisk" style="display: inline-flex; align-items: center" href="koszyk.html">Nie teraz</a>';
  const przycisk = () => {
    const nowe = zazn(), n = nowe.length, suma = nowe.reduce((s, x) => s + x.c * ile(x.g), 0), wolne = lista.filter((x) => !x.bezLogo);
    akcje.innerHTML = n ? `<p>${ileGadzetow(n)}${n > 1 ? ' razem' : ''}: <strong class="liczba">${gr(suma)}</strong> netto. ${obokLogo(suma - nowe.reduce((s, x) => s + x.logo * ile(x.g), 0))}</p><div class="nd-akcje"><button type="button" class="nd-maly mocny" id="zrob">${nowe.every((x) => x.poprzedni) ? 'Zmień też na nich' : 'Zrób podobne'} (${n})</button>${nieTeraz}</div>`
      : !wolne.length ? `<div class="nd-akcje">${doKoszyka}</div>`
      : wolne.every((x) => x.jest) ? `<p>Każdy gadżet z koszyka ma już projekt. Zaznacz te, na które mamy przenieść ten nowy.</p><div class="nd-akcje">${doKoszyka}</div>`
      : `<div class="nd-akcje"><button type="button" class="nd-maly" disabled>Zaznacz gadżet</button>${nieTeraz}</div>`;
    if (n) $('#zrob').onclick = () => zrob(nowe);
  };
  const zrob = (nowe) => {
    const przed = magazyn(), pola = [...$('#podobne').querySelectorAll('input')];
    const zostaja = przed.projekty.filter((p) => !nowe.some((x) => x.g.id === p.gadzet)), wlasne = nowe.filter((x) => x.jest && !x.poprzedni && !x.tenSam).map((x) => x.jest); // projekt zrobiony osobno wraca do „Twoich wcześniejszych projektów”
    // gadżet odznaczony przy poprawce ma już swój projekt i następnym razem o niego nie pytamy
    const projekty = [...zostaja.map((p) => (lista.some((x) => x.poprzedni && x.g.id === p.gadzet) ? { ...p, osobno: true } : p)), ...nowe.map((x) => ({ ...wpis(x.g, x.przepis, x.c, 'podobny'), z: G.id, ...(x.krotkie ? { krotkie: x.przepis.teksty.haslo } : {}) }))];
    if (!zapisz({ projekty, historia: [...wlasne, ...przed.historia].slice(0, 6) })) {
      akcje.innerHTML = `<p role="alert"><strong>Pamięć przeglądarki jest pełna, tych projektów makieta nie zapisze.</strong> W koszyku zostaje to, co było. Zaznacz mniej gadżetów albo wgraj lżejsze logo.</p><div class="nd-akcje">${doKoszyka}</div>`; return;
    }
    const tytuly = ['#t-pod', '#pod-opis'].map((s) => [$(s), $(s).textContent]), odswiez = () => lista.forEach((_, i) => pokazKarte(i));
    pola.forEach((i) => { i.disabled = true; }); zrobione = true; odswiez();
    $('#t-pod').textContent = nowe.every((x) => x.poprzedni) ? 'Zmienione także na pozostałych gadżetach' : 'Podobne projekty gotowe'; $('#pod-opis').textContent = 'Ułożyliśmy je automatycznie, więc zanim zamówisz, obejrzyj każdy.';
    akcje.innerHTML = `<p role="status">${nowe.length > 1 ? `Projekty czekają w koszyku (${nowe.length}).` : 'Projekt czeka w koszyku.'}</p><div class="nd-akcje">${doKoszyka}<button type="button" class="link-przycisk" id="cofnij">Cofnij</button></div>`;
    $('#cofnij').onclick = () => { zapisz(przed); zrobione = false; tytuly.forEach(([x, s]) => { x.textContent = s; }); odswiez(); pola.forEach((i) => { i.disabled = lista[i.dataset.i].bezLogo; }); przycisk(); $('#zrob')?.focus(); };
    $('#cofnij').focus();
  };
  $('#podobne').onchange = (e) => { if (e.target.dataset.i) pokazKarte(e.target.dataset.i); przycisk(); }; przycisk();
}

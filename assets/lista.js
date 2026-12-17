import { osadz, dane, probka, odmiana, notkaMakiety, esc, zl } from './sklep.js';
import { scena } from './scena.js';

const TRESC = {
  gadzety: {
    dane: 'lista-gadzety', bloki: 'bloki-gadzety', karta: 'karta.html?p=parasol', wzor: '', tytul: 'Wszystkie gadżety',
    filtry: ['dzial', 'kolekcje', 'grupy', 'techniki', 'cena', 'stan', 'miejsc'], nazwaDzialu: 'Kategoria', drzewo: true,
    promocje: 'Ceny obniżone do odwołania albo do wyczerpania zapasu. Stara i nowa cena zawierają ten sam nadruk.',
    most: ['Koszulki i czapki do tego samego koszyka', 'Odzież reklamową liczymy razem z gadżetami: rabat za wartość koszyka obejmuje całe zamówienie.', 'odziez.html', 'Przejdź do odzieży'],
  },
  odziez: {
    dane: 'lista-odziez', bloki: 'bloki-odziez', karta: 'karta-odziez.html', wzor: 'PDJPJ2VU', tytul: 'Cała odzież',
    filtry: ['dzial', 'grupy', 'rozmiary', 'techniki', 'cena', 'stan'], nazwaDzialu: 'Rodzaj',
    promocje: 'Końcówki kolekcji, dostępne do wyczerpania zapasu.',
    most: ['Do koszulek – gadżety na to samo wydarzenie', 'Kubki, smycze i torby trafiają do tego samego koszyka ofertowego. Jedna oferta, jedna faktura.', 'index.html', 'Przejdź do gadżetów'],
  },
};
const swiat = document.body.dataset.swiat;
const t = TRESC[swiat];
osadz(swiat);
const [produkty, bloki, ogolem] = await Promise.all([dane(t.dane), dane(t.bloki), dane('ogolem')]);
const liczba = ogolem[swiat].liczba;
const kafel = (p) => probka(p, t.karta, p.kod === t.wzor);
const produktow = (n) => `${n} ${odmiana(n, 'produkt', 'produkty', 'produktów')}`;

/* ── Bloki nad katalogiem ────────────────────────────────────────────────── */
const BLOKI = [
  ['promocje', 'Promocje', t.promocje, 'promocje'],
  ['nowosci', 'Nowości', 'Ostatnio dodane do katalogu. Dla firm, które zwykłe gadżety już rozdały i szukają czegoś świeżego.', 'nowości'],
  ['bestsellery', 'Bestsellery', 'Produkty, które firmy zamawiają najczęściej.', 'bestsellery'],
];
const strzalka = '<svg class="ikona" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
document.getElementById('tresc').innerHTML = `
<div id="scena"></div>
<section class="kontener"><form class="pasek-asystenta" onsubmit="return false">
  <div class="asystent-glowa" style="margin:0"><span class="awatar" aria-hidden="true"></span><div><strong>Nie wiesz, od czego zacząć?</strong><span class="meta">Opisz okazję, a asystent ułoży koszyk i przygotuje ofertę.</span></div></div>
  <div class="pola">
      <div class="pole"><label for="okazja">Na jaką okazję</label><input id="okazja" placeholder="np. targi"></div>
      <div class="pole"><label for="ile">Ile osób</label><input id="ile" inputmode="numeric" placeholder="np. 300"></div>
      <div class="pole"><label for="budzet">Budżet netto</label><input id="budzet" inputmode="numeric" placeholder="np. 5000 zł"></div>
      <div class="pole"><label for="kiedy">Na kiedy</label><input id="kiedy" placeholder="np. 15 marca"></div>
    <button class="przycisk">Ułóż propozycję</button></div>
</form></section>
${BLOKI.filter(([id]) => bloki[id].produkty.length).map(([id, tytul, opis]) => `
<section class="kontener blok" id="${id}" aria-labelledby="h-${id}">
  <div class="blok-glowa"><div><h2 class="h2" id="h-${id}">${tytul}</h2><p class="meta">${esc(opis)}</p></div><div class="blok-akcja"></div></div>
  <div class="sciana"></div><div class="stronicowanie"></div>
</section>`).join('')}
<section class="kontener" id="katalog" aria-labelledby="h-katalog">
  <div class="pasek-listy"><div><h2 class="h2" id="h-katalog">${t.tytul}</h2><p class="meta" id="wynik" role="status"></p></div>
    <label class="kolejnosc">Kolejność<select id="kolejnosc"><option value="los">losowa, nowa każdego dnia</option><option value="tanio">od najtańszych</option><option value="drogo">od najdroższych</option><option value="stan">najwięcej na stanie</option></select></label></div>
  <div class="filtry" id="filtry"></div>
  <div class="filtr-panel" id="filtr-panel" hidden></div>
  <div class="wybrane-filtry" id="wybrane"></div>
  <div class="sciana" id="sciana"></div>
  <div class="stronicowanie" id="stronicowanie"></div>
</section>
<section class="kontener cisza"><div class="cisza-uklad">
  <div class="most"><h2 class="h2">${esc(t.most[0])}</h2><p>${esc(t.most[1])}</p></div>
  <div><a class="przycisk drugi" href="${t.most[2]}">${t.most[3]}</a></div>
</div></section>`;

/** Liczba kolumn ściany – „jeden wiersz” znaczy tyle kafli, ile mieści ekran (na telefonie dwa wiersze po dwa). */
const kolumny = () => { const n = getComputedStyle(document.getElementById('sciana')).gridTemplateColumns.split(' ').length; return n === 2 ? 4 : n; };
const wierszy = Object.fromEntries(BLOKI.map(([id]) => [id, 1]));
function rysujBlok(id) {
  const el = document.getElementById(id); if (!el) return;
  const b = bloki[id], w = kolumny(), widac = Math.min(b.produkty.length, w * wierszy[id]), nazwa = BLOKI.find((x) => x[0] === id)[3];
  el.querySelector('.sciana').innerHTML = b.produkty.slice(0, widac).map(kafel).join('');
  el.querySelector('.blok-akcja').innerHTML = b.produkty.length > w ? `<button type="button" class="link-przycisk" data-blok="${id}" data-co="${widac < b.produkty.length ? 'wszystkie' : 'zwin'}">${widac < b.produkty.length ? `Pokaż wszystkie ${nazwa} (${b.liczba})` : 'Zwiń do jednego wiersza'}</button>` : '';
  el.querySelector('.stronicowanie').innerHTML = widac < b.produkty.length ? `<button type="button" class="przycisk drugi" data-blok="${id}" data-co="wiecej">Pokaż kolejne</button>`
    : b.produkty.length > w && b.liczba > widac ? `<span class="meta">Makieta pokazuje ${widac} z ${b.liczba}.</span>` : '';
}
document.getElementById('tresc').addEventListener('click', (e) => {
  const b = e.target.closest('[data-blok]'); if (!b) return;
  const id = b.dataset.blok, co = b.dataset.co;
  wierszy[id] = co === 'wiecej' ? wierszy[id] + 1 : co === 'zwin' ? 1 : 99;
  rysujBlok(id);
  if (co === 'zwin') document.getElementById(id).scrollIntoView({ block: 'nearest' });
  document.querySelector(`[data-blok="${id}"]${co === 'wiecej' ? '[data-co="wiecej"]' : ''}`)?.focus({ preventScroll: true });
});

/* ── Filtry katalogu ─────────────────────────────────────────────────────── */
const ROZMIARY = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'];
const BARWY_GRUP = { czarny: '#1F1F21', 'biały i naturalny': '#F7F7F5', granatowy: '#1E2A4A', niebieski: '#2F6FB5', czerwony: '#C8262C', zielony: '#3E8A4A', 'żółty i złoty': '#E8C21E', pomarańczowy: '#E56A1C', różowy: '#D9478B', 'fioletowy i bordowy': '#6B2E6E', szary: '#7A7A7E', srebrny: '#B9BBBE', 'brązowy i drewno': '#9A6B43', przezroczysty: '#D8DEE2' };
const FILTRY = {
  // gadżety: drzewo – dział (nagłówek, zaznacza cały dział) → kategorie; odzież: jedna lista rodzajów
  dzial: t.drzewo ? { nazwa: t.nazwaDzialu, lista: (p) => [p.kategoria], grupa: (p) => p.dzial } : { nazwa: t.nazwaDzialu, lista: (p) => [p.dzial] },
  kolekcje: { nazwa: 'Kolekcje', lista: (p) => p.kolekcje ?? [], wstep: 'Kolekcje katalogów oraz zestawienia tematyczne, np. ceramika z nadrukiem wypalanym, którą można myć w zmywarce.' },
  grupy: { nazwa: 'Kolor', lista: (p) => p.grupy, probki: true },
  techniki: { nazwa: 'Znakowanie', lista: (p) => p.techniki },
  rozmiary: { nazwa: 'Rozmiar', lista: (p) => p.rozmiary ?? [], kolejnosc: ROZMIARY },
  cena: { nazwa: 'Cena za sztukę', zakres: true },
  stan: { nazwa: 'Na stanie od', progi: [100, 250, 500, 1000, 5000], opis: (n) => `${n} szt.`, wart: (p) => p.stan, wstep: 'Tyle sztuk dostępnych od ręki, łącznie we wszystkich kolorach.' },
  miejsc: { nazwa: 'Miejsca zdobienia', progi: [2, 3, 4, 5], opis: (n) => `${n} lub więcej`, wart: (p) => p.miejsc, wstep: 'W tylu miejscach można jednocześnie umieścić nadruk.' },
};
const wybrane = Object.fromEntries(t.filtry.map((f) => [f, FILTRY[f].lista ? new Set() : FILTRY[f].zakres ? { od: '', do: '' } : null]));
let otwarty = null, ileWidac = 24;
const liczbaZ = (s) => { const n = Number(String(s).replace(',', '.')); return s === '' || !Number.isFinite(n) ? null : n; };
function pasuje(p, bez = null) {
  return t.filtry.every((f) => {
    if (f === bez) return true;
    const d = FILTRY[f], w = wybrane[f];
    if (d.lista) return !w.size || d.lista(p).some((x) => w.has(x));
    if (d.zakres) { const od = liczbaZ(w.od), doo = liczbaZ(w.do), c = Number(p.cenaOd.cenaSzt); return (od === null || c >= od) && (doo === null || c <= doo); }
    return w === null || d.wart(p) >= w;
  });
}
const ileWybranych = (f) => (FILTRY[f].lista ? wybrane[f].size : FILTRY[f].zakres ? Number(wybrane[f].od !== '' || wybrane[f].do !== '') : Number(wybrane[f] !== null));

function rysujFiltry() {
  document.getElementById('filtry').innerHTML = t.filtry.map((f) => `<button class="filtr" type="button" data-filtr="${f}" aria-expanded="${otwarty === f}" aria-controls="filtr-panel">${FILTRY[f].nazwa}${ileWybranych(f) && FILTRY[f].lista ? ` (${ileWybranych(f)})` : ''}${strzalka}</button>`).join('');
  const zetony = t.filtry.flatMap((f) => {
    const d = FILTRY[f], w = wybrane[f];
    if (d.lista) return [...w].map((x) => [f, x, x]);
    if (d.zakres) return ileWybranych(f) ? [[f, '', `${w.od !== '' ? `od ${w.od} zł` : ''}${w.od !== '' && w.do !== '' ? ' ' : ''}${w.do !== '' ? `do ${w.do} zł` : ''}`]] : [];
    return w === null ? [] : [[f, '', f === 'stan' ? `od ${d.opis(w)} na stanie` : `${d.opis(w)} miejsc zdobienia`]];
  });
  document.getElementById('wybrane').innerHTML = zetony.map(([f, v, n]) => `<button type="button" class="zeton" data-zdejmij="${f}" data-v="${esc(v)}">${esc(n)}<span aria-hidden="true">×</span><span class="ukryte"> – usuń filtr</span></button>`).join('')
    + (zetony.length ? '<button type="button" class="link-przycisk" data-wyczysc>Wyczyść wszystkie</button>' : '');
}
function rysujPanel() {
  const el = document.getElementById('filtr-panel');
  el.hidden = !otwarty; if (!otwarty) return;
  const d = FILTRY[otwarty], w = wybrane[otwarty];
  if (d.lista) {
    // przy każdej opcji: ile produktów zostanie przy pozostałych filtrach
    const ile = new Map(); for (const p of produkty) for (const x of d.lista(p)) if (x) ile.set(x, (ile.get(x) ?? 0) + (pasuje(p, otwarty) ? 1 : 0));
    const opcje = [...ile].sort((a, b) => (d.kolejnosc ? d.kolejnosc.indexOf(a[0]) - d.kolejnosc.indexOf(b[0]) : b[1] - a[1] || a[0].localeCompare(b[0], 'pl')));
    const opcja = ([x, n]) => `<label class="filtr-opcja${n ? '' : ' pusta'}"><input type="checkbox" value="${esc(x)}"${w.has(x) ? ' checked' : ''}>${d.probki ? `<span class="barwa" style="background:${BARWY_GRUP[x] ?? '#D4D4D6'}"></span>` : ''}<span>${esc(x)}</span><span class="meta liczba">${n}</span></label>`;
    if (d.grupa) {
      // drzewo: działy w kolejności liczby produktów, w każdym jego kategorie; nagłówek zaznacza cały dział
      const dzialy = new Map();
      for (const p of produkty) { const g = d.grupa(p), x = d.lista(p)[0]; if (!dzialy.has(g)) dzialy.set(g, new Set()); dzialy.get(g).add(x); }
      const grupy = [...dzialy].map(([g, kat]) => [g, opcje.filter(([x]) => kat.has(x))]).sort((a, b) => b[1].reduce((s, o) => s + o[1], 0) - a[1].reduce((s, o) => s + o[1], 0) || a[0].localeCompare(b[0], 'pl'));
      el.innerHTML = `<div class="filtr-drzewo">${grupy.map(([g, ops]) => {
        const wszystkie = ops.every(([x]) => w.has(x)), czesc = !wszystkie && ops.some(([x]) => w.has(x));
        return `<fieldset class="filtr-dzial"><legend><label class="filtr-opcja filtr-dzial-glowa"><input type="checkbox" data-dzial="${esc(g)}"${wszystkie ? ' checked' : ''}${czesc ? ' data-czesc' : ''}><span>${esc(g)}</span><span class="meta liczba">${ops.reduce((s, o) => s + o[1], 0)}</span></label></legend>${ops.map(opcja).join('')}</fieldset>`;
      }).join('')}</div>`;
      el.querySelectorAll('[data-czesc]').forEach((x) => { x.indeterminate = true; });
    } else el.innerHTML = `${d.wstep ? `<p class="meta">${d.wstep}</p>` : ''}<div class="filtr-opcje">${opcje.map(opcja).join('')}</div>`;
  } else if (d.zakres) {
    el.innerHTML = `<p class="meta">${swiat === 'odziez' ? 'Cena netto bez znakowania' : 'Cena netto z nadrukiem 1 kolor'}, przy 250 szt.</p><div class="zakres"><div class="pole"><label for="cena-od">Od (zł)</label><input id="cena-od" inputmode="decimal" value="${esc(w.od)}"></div><div class="pole"><label for="cena-do">Do (zł)</label><input id="cena-do" inputmode="decimal" value="${esc(w.do)}"></div></div>`;
  } else {
    el.innerHTML = `<p class="meta">${d.wstep}</p><div class="opcje">${d.progi.map((n) => `<button type="button" class="opcja" data-prog="${n}" aria-pressed="${w === n}">${d.opis(n)}</button>`).join('')}</div>`;
  }
}
function rysujKatalog() {
  const pas = produkty.filter((p) => pasuje(p)), c = (p) => Number(p.cenaOd.cenaSzt);
  const wg = { tanio: (a, b) => c(a) - c(b), drogo: (a, b) => c(b) - c(a), stan: (a, b) => b.stan - a.stan }[document.getElementById('kolejnosc').value];
  if (wg) pas.sort(wg);
  const filtrowane = t.filtry.some(ileWybranych), widac = Math.min(ileWidac, pas.length);
  document.getElementById('wynik').textContent = filtrowane ? `${odmiana(pas.length, 'Pasuje', 'Pasują', 'Pasuje')} ${produktow(pas.length)} z ${produkty.length} wczytanych do makiety` : `${produktow(liczba)}, ceny od ${zl(ogolem[swiat].najtaniej)}`;
  document.getElementById('sciana').innerHTML = pas.slice(0, widac).map(kafel).join('') || '<p class="brak">Nic nie pasuje do wszystkich filtrów naraz. Usuń jeden z nich albo opisz potrzebę asystentowi.</p>';
  document.getElementById('stronicowanie').innerHTML = !pas.length ? '' : `<span class="meta">Pokazano ${widac} z ${filtrowane ? pas.length : liczba}</span>${widac < pas.length || !filtrowane ? `<button class="przycisk drugi" type="button" id="wiecej">Pokaż kolejne</button>` : ''}`;
}
function odswiez() { ileWidac = 24; rysujFiltry(); rysujKatalog(); }

const katalog = document.getElementById('katalog');
katalog.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.filtr) { const f = b.dataset.filtr; otwarty = otwarty === f ? null : f; rysujFiltry(); rysujPanel(); document.querySelector(`[data-filtr="${f}"]`).focus(); }
  else if (b.dataset.prog) { const n = +b.dataset.prog; wybrane[otwarty] = wybrane[otwarty] === n ? null : n; odswiez(); rysujPanel(); document.querySelector(`[data-prog="${n}"]`).focus(); }
  else if (b.dataset.zdejmij) { const f = b.dataset.zdejmij, d = FILTRY[f]; if (d.lista) { for (const x of wybrane[f]) if (esc(x) === esc(b.dataset.v)) wybrane[f].delete(x); } else wybrane[f] = d.zakres ? { od: '', do: '' } : null; odswiez(); rysujPanel(); }
  else if ('wyczysc' in b.dataset) { for (const f of t.filtry) wybrane[f] = FILTRY[f].lista ? new Set() : FILTRY[f].zakres ? { od: '', do: '' } : null; odswiez(); rysujPanel(); }
  else if (b.id === 'wiecej') {
    const pas = produkty.filter((p) => pasuje(p)).length;
    if (ileWidac < pas) { ileWidac += 24; rysujKatalog(); } else notkaMakiety(`Makieta ma wczytane ${pas} produktów. Kolejne dojdą po podłączeniu sklepu do silnika.`);
  }
});
document.getElementById('filtr-panel').addEventListener('input', (e) => {
  const el = e.target;
  if (el.type === 'checkbox' && el.dataset.dzial !== undefined) {
    const d = FILTRY[otwarty];
    const kat = new Set(produkty.filter((p) => esc(d.grupa(p)) === esc(el.dataset.dzial)).map((p) => d.lista(p)[0]));
    for (const x of kat) wybrane[otwarty][el.checked ? 'add' : 'delete'](x);
    odswiez(); rysujPanel(); document.querySelector(`[data-dzial="${CSS.escape(el.dataset.dzial)}"]`)?.focus(); return;
  }
  if (el.type === 'checkbox') { const x = [...new Set(produkty.flatMap(FILTRY[otwarty].lista))].find((y) => esc(y) === esc(el.value)); wybrane[otwarty][el.checked ? 'add' : 'delete'](x); }
  else wybrane.cena[el.id === 'cena-od' ? 'od' : 'do'] = el.value.trim();
  odswiez();
});
document.getElementById('kolejnosc').addEventListener('change', () => { ileWidac = 24; rysujKatalog(); });

rysujFiltry(); rysujKatalog(); BLOKI.forEach(([id]) => rysujBlok(id));
let kol = kolumny();
addEventListener('resize', () => { if (kolumny() !== kol) { kol = kolumny(); BLOKI.forEach(([id]) => rysujBlok(id)); } });

/* Makieta: pokazujemy, co zrobi sklep, zamiast martwych przycisków */
document.querySelector('.pasek-asystenta').addEventListener('submit', () => notkaMakiety(
  'W sklepie asystent ułoży tu koszyk z cenami i przygotuje ofertę. W makiecie ta część jeszcze nie działa.'));
scena(document.getElementById('scena'), swiat);

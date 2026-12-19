/* Makieta sklepu PromoDesign – wspólne elementy wszystkich widoków (nagłówek, stopka, formaty). */
const ZL = new Intl.NumberFormat('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const SZT = new Intl.NumberFormat('pl-PL');
export const zl = (x) => (x == null ? '–' : ZL.format(Number(x)) + ' zł');
export const szt = (x) => SZT.format(x) + ' szt.';
/** Liczba mnoga po polsku: odmiana(5, 'kolor', 'kolory', 'kolorów'). */
export function odmiana(n, jeden, kilka, wiele) {
  if (n === 1) return jeden;
  const j = n % 10, d = n % 100;
  return j >= 2 && j <= 4 && (d < 12 || d > 14) ? kilka : wiele;
}
/** Polska typografia: jednoliterowe spójniki i przyimki nie zostają na końcu wiersza, liczba trzyma się jednostki. */
export const bezSierotek = (t) => t.replace(/(^|[\s(„])([aiouwzAIOUWZ]) /g, '$1$2\u00a0').replace(/(\d) (ml|l|cm|mm|m|g|kg|szt\.|zł|%)(?=[\s,.;:)]|$)/g, '$1\u00a0$2');
export const esc = (s) => bezSierotek(String(s ?? '')).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// Kolejność rozmiarów odzieży: najpierw dziecięce (w cm), potem literowe (2XL = XXL), na końcu reszta.
const LITEROWE = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL', '6XL'];
const rangaRozmiaru = (r) => {
  const cm = /^(\d+)\s*cm/i.exec(r);
  if (cm) return Number(cm[1]);
  const l = String(r).replace(/\s*\(.*\)\s*$/, '').trim().toUpperCase().replace(/^2XL$/, 'XXL').replace(/^XXXL$/, '3XL');
  const i = LITEROWE.indexOf(l);
  return i >= 0 ? 1000 + i : 5000;
};
export const porownajRozmiary = (a, b) => rangaRozmiaru(a) - rangaRozmiaru(b) || String(a).localeCompare(String(b), 'pl', { numeric: true });
export const dane = (n) => fetch(`dane/${n}.json`).then((r) => r.json());

const POLSKIE = { Bialy: 'biały', Zolty: 'żółty', Pomaranczowy: 'pomarańczowy', Rozowy: 'różowy', Brazowy: 'brązowy', Bezowy: 'beżowy', Zloty: 'złoty', Blekitny: 'błękitny', Fioletowy: 'fioletowy' };
/** Nazwa koloru po polsku, małą literą po pierwszym słowie („Przezroczysty Bialy” → „Przezroczysty biały”). */
export function kolor(n) {
  if (!n) return '';
  const s = n.split(/\s+/).map((w, i) => { const p = POLSKIE[w] ?? w; return i ? p.toLowerCase() : p.charAt(0).toUpperCase() + p.slice(1); }).join(' ');
  return s;
}

const IKONA = {
  ksiazka: '<svg class="ikona" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H10a2 2 0 0 1 2 2v14a1.5 1.5 0 0 0-1.5-1.5h-5A1.5 1.5 0 0 1 4 17z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H14a2 2 0 0 0-2 2v14a1.5 1.5 0 0 1 1.5-1.5h5a1.5 1.5 0 0 0 1.5-1.5z"/></svg>',
  szukaj: '<svg class="ikona" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>',
  koszyk: '<svg class="ikona" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/></svg>',
};
export const ikona = (n) => IKONA[n];

const STRONY = [['index.html', 'Gadżety'], ['odziez.html', 'Odzież'], ['karta.html?p=parasol', 'Karta: parasol'], ['karta.html?p=butelka', 'Karta: butelka'], ['karta.html?p=parasol-raczka', 'Karta: parasol z rączką'], ['karta-odziez.html', 'Karta odzieży'], ['asystent.html', 'Asystent'], ['koszyk.html', 'Koszyk ofertowy'], ['wizualizacja.html', 'Wizualizacja'], ['wiedza.html', 'Wiedza']];

// Sklepy branżowe (strony inspiracji): w pasku makiety jeden link, między branżami przełącza lista na dole każdej z nich.
STRONY.splice(STRONY.findIndex(([h]) => h === 'odziez.html') + 1, 0, ['branza-medycyna.html', 'Branże']);

/** Licznik przy koszyku: pozycje wariantu z asystenta (pamięć karty) albo przykładowego koszyka makiety (dane/koszyk.json: 4). */
function licznikKoszyka() {
  try { const a = JSON.parse(sessionStorage.getItem('pd-koszyk-asystent') || 'null'); if (a?.grupy) return a.grupy.reduce((t, g) => t + g.pozycje.length, 0); } catch { /* uszkodzony zapis */ }
  return 4;
}

/** Nagłówek z przełącznikiem światów. swiat: 'gadzety' | 'odziez' | null */
export function naglowek(swiat) {
  const tu = (location.pathname.split('/').pop() || 'index.html') + location.search;
  const pasek = `<div class="makieta"><div class="kontener"><span>Makieta sklepu, kierunek „Wzornik”. Ceny netto z silnika, dane z 17.12.2026.</span>
    <nav aria-label="Widoki makiety">${STRONY.map(([h, t]) => `<a href="${h}"${h === tu || (h.startsWith('branza-') && tu.startsWith('branza-')) ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav></div></div>`;
  const s = (k, h, t) => `<a href="${h}"${swiat === k ? ' aria-current="page"' : ''}>${t}</a>`;
  return `${pasek}<header class="naglowek"><div class="kontener">
    <a class="logo" href="index.html"><img src="assets/logo.svg" alt="PromoDesign – strona główna sklepu" width="120" height="30"></a>
    <nav class="swiaty" aria-label="Dział sklepu">${s('gadzety', 'index.html', 'Gadżety')}${s('odziez', 'odziez.html', 'Odzież')}</nav>
    <label class="szukaj">${ikona('szukaj')}<span class="ukryte">Szukaj produktu</span><input type="search" placeholder="Szukaj: kubek, długopis, kod PD…"></label>
    <a class="link-wiedzy" href="wiedza.html"${tu.startsWith('wiedza') ? ' aria-current="page"' : ''}>${ikona('ksiazka')}<span>Wiedza</span></a>
    <a class="do-koszyka" href="koszyk.html">${ikona('koszyk')}<span>Koszyk ofertowy</span><span class="licznik liczba">${licznikKoszyka()}</span></a>
  </div></header>`;
}

export function stopka() {
  return `<footer class="stopka"><div class="kontener">
    <div><strong>Agencja Reklamowa PromoDesign</strong><br>Słupsk, <a href="https://promodesign.pl">promodesign.pl</a></div>
    <div>Sprzedaż wyłącznie dla firm. Ceny netto, faktura VAT.<br>Makieta – nie składa zamówień.</div>
  </div></footer>`;
}

/** Notka makiety przy przycisku, który w sklepie coś zrobi: zawsze na dole ekranu, przy miejscu kliknięcia. */
export function notkaMakiety(tekst, link = null) {
  let n = document.getElementById('notka-makiety');
  if (!n) {
    n = document.createElement('div');
    n.id = 'notka-makiety'; n.className = 'toast'; n.setAttribute('role', 'status');
    document.body.append(n);
  }
  n.innerHTML = `<span>${esc(tekst)}</span>${link ? `<a href="${link[0]}">${esc(link[1])}</a>` : ''}<button type="button" aria-label="Zamknij">×</button>`;
  n.querySelector('button').onclick = () => n.classList.remove('widoczna');
  n.classList.add('widoczna');
  clearTimeout(n._t); n._t = setTimeout(() => n.classList.remove('widoczna'), 7000);
}

export function osadz(swiat) {
  document.getElementById('naglowek').innerHTML = naglowek(swiat);
  document.getElementById('stopka').innerHTML = stopka();
  // przyciski-atrapy: data-makieta="co zrobi sklep" (+ opcjonalnie data-link="adres|tekst")
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-makieta]');
    if (!el) return;
    e.preventDefault();
    notkaMakiety(el.dataset.makieta, el.dataset.link?.split('|'));
  });
  document.querySelector('.szukaj input').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const q = e.target.value.trim();
    if (!q) return;
    if (document.body.dataset.lista) document.dispatchEvent(new CustomEvent('szukaj', { detail: q }));
    else location.href = `${swiat === 'odziez' ? 'odziez.html' : 'index.html'}?q=${encodeURIComponent(q)}#katalog`;
  });
}

/** Kafel ściany próbek. Przy promocji: cena sprzed obniżki (też z nadrukiem) i różnica. */
/** `przy` – cena przy nakładzie z filtra ceny: { cenaSzt, naklad } zamiast ceny „od”. */
export function probka(p, href, wzor = true, przy = null) {
  const wlasna = p.rozmiary ? `karta-odziez.html?k=${p.kod}` : `produkt.html?k=${p.kod}`;
  if (p.karta) { href = p.karta.startsWith('produkt.html') ? wlasna : p.karta.includes('.html') ? p.karta : `karta.html?p=${p.karta}`; wzor = true; }
  else if (p.kod) { href = wlasna; wzor = true; }
  const z = p.warianty[0]?.zdjecie;
  const pasek = p.warianty.map((w) => `<span style="background:${w.barwa}"></span>`).join('');
  const nadruk = p.cenaOd?.technika ? 'z nadrukiem 1 kolor' : 'bez znakowania';
  const atrapa = wzor ? '' : ` data-makieta="W makiecie własną kartę mają tylko przykładowe produkty. W sklepie będzie ją miał każdy." data-link="${href}|Zobacz przykładową kartę"`;
  return `<a class="probka" href="${href}"${atrapa}>
    <div class="probka-pole">${z ? `<img src="${esc(z)}" alt="" loading="lazy" width="700" height="700">` : ''}<div class="warianty-pasek" aria-hidden="true">${pasek}</div></div>
    <div class="etykieta"><span class="kod">${esc(p.kod)}${p.marka ? ` · ${esc(p.marka)}` : ''}</span><span class="nazwa">${esc(p.nazwa)}</span>
      ${p.wycenaIndywidualna ? `<span class="cena wycena">Wycena indywidualna</span>
      <span class="warunek">${p.minNaklad ? `Minimalny nakład: ${szt(p.minNaklad)}` : 'Minimalny nakład podamy w wycenie'}</span>
      <span class="stan zamowienie">Produkcja na zamówienie, długi termin</span></div>`
      : `<span class="cena liczba">${przy ? '' : 'od '}${zl((przy ?? p.cenaOd).cenaSzt)}</span>${p.cenaPrzed && !przy ? `<span class="obnizka"><span class="ukryte">Cena przed obniżką:</span><span class="stara">${zl(p.cenaPrzed)}</span><span class="roznica">−${zl((p.cenaPrzed - p.cenaOd.cenaSzt).toFixed(2))}</span></span>` : ''}
      <span class="warunek">za szt. ${nadruk}, przy ${(przy ?? p.cenaOd).naklad} szt.</span>
      <span class="stan">${p.warianty.length} ${odmiana(p.warianty.length, 'kolor', 'kolory', 'kolorów')}, ${szt(p.stan)} od ręki</span></div>`}
  </a>`;
}

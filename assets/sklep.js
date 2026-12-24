/* Makieta sklepu PromoDesign – wspólne elementy wszystkich widoków (nagłówek, stopka, formaty). */
import './zdjecia.js';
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

/** Nazwa koloru wariantu do pokazania (wspólna mapa wszystkich widoków): „Pomaranczowy” → „pomarańczowy”, „French Navy” → „granatowy”. */
export { nazwaKoloru as kolor } from './kolory.js';

const IKONA = {
  ksiazka: '<svg class="ikona" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H10a2 2 0 0 1 2 2v14a1.5 1.5 0 0 0-1.5-1.5h-5A1.5 1.5 0 0 1 4 17z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H14a2 2 0 0 0-2 2v14a1.5 1.5 0 0 1 1.5-1.5h5a1.5 1.5 0 0 0 1.5-1.5z"/></svg>',
  szukaj: '<svg class="ikona" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>',
  koszyk: '<svg class="ikona" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/></svg>',
};
export const ikona = (n) => IKONA[n];

const STRONY = [['index.html', 'Gadżety'], ['odziez.html', 'Odzież'], ['karta.html?p=parasol', 'Karta: parasol'], ['karta.html?p=butelka', 'Karta: butelka'], ['karta.html?p=parasol-raczka', 'Karta: parasol z rączką'], ['karta-odziez.html', 'Karta odzieży'], ['koszyk.html', 'Koszyk ofertowy'], ['edytor.html', 'Edytor nadruku'], ['kreator.html', 'Kreator zdobienia'], ['wizualizacja.html', 'Wizualizacja'], ['wiedza.html', 'Wiedza']];

// Sklepy branżowe (strony inspiracji): w pasku makiety jeden link do spisu branż (branze.html, generuje narzedzia/buduj-branze.mjs).
STRONY.splice(STRONY.findIndex(([h]) => h === 'odziez.html') + 1, 0, ['branze.html', 'Branże']);

/** Licznik przy koszyku: pozycje wariantu z asystenta (pamięć karty) albo przykładowego koszyka makiety (dane/koszyk-nadruki.json: 5). */
function licznikKoszyka() {
  try { const a = JSON.parse(sessionStorage.getItem('pd-koszyk-asystent') || 'null'); if (a?.grupy) return a.grupy.reduce((t, g) => t + g.pozycje.length, 0); } catch { /* uszkodzony zapis */ }
  try { return 5 - (JSON.parse(sessionStorage.getItem('pd-nadruki-3'))?.usuniete?.length ?? 0); } catch { return 5; }
}
/** Po dodaniu albo usunięciu produktu; przy pustym koszyku licznik znika. */
export function odswiezLicznik() { const el = document.querySelector('.do-koszyka .licznik'), n = licznikKoszyka(); if (el) { el.textContent = n; el.hidden = !n; } }

/** Nagłówek z przełącznikiem światów. swiat: 'gadzety' | 'odziez' | null */
export function naglowek(swiat) {
  const tu = (location.pathname.split('/').pop() || 'index.html') + location.search;
  const pasek = `<div class="makieta"><div class="kontener"><span>Makieta sklepu, kierunek „Wzornik”. Ceny netto z silnika, dane z 17.12.2026.</span>
    <nav aria-label="Widoki makiety">${STRONY.map(([h, t]) => `<a href="${h}"${h === tu || (h === 'branze.html' && tu.startsWith('branza-')) ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav></div></div>`;
  const s = (k, h, t) => `<a href="${h}"${swiat === k ? ' aria-current="page"' : ''}>${t}</a>`;
  return `${pasek}<header class="naglowek"><div class="kontener">
    <a class="logo" href="index.html"><img src="assets/logo.svg" alt="PromoDesign – strona główna sklepu" width="120" height="30"></a>
    <nav class="swiaty" aria-label="Dział sklepu">${s('gadzety', 'index.html', 'Gadżety')}${s('odziez', 'odziez.html', 'Odzież')}</nav>
    <label class="szukaj">${ikona('szukaj')}<span class="ukryte">Szukaj produktu</span><input type="search" placeholder="Szukaj: kubek, długopis, kod PD…"></label>
    <a class="link-wiedzy" href="wiedza.html"${tu.startsWith('wiedza') ? ' aria-current="page"' : ''}>${ikona('ksiazka')}<span>Wiedza</span></a>
    <a class="do-koszyka" href="koszyk.html">${ikona('koszyk')}<span>Koszyk ofertowy</span><span class="licznik liczba"${licznikKoszyka() ? '' : ' hidden'}>${licznikKoszyka()}</span></a>
  </div></header>`;
}

export function stopka() {
  return `<footer class="stopka"><div class="kontener">
    <div><strong>Agencja Reklamowa PromoDesign</strong><br>Słupsk, <a href="https://promodesign.pl">promodesign.pl</a></div>
    <div>Sprzedaż wyłącznie dla firm. Ceny netto, faktura&nbsp;VAT.<br>Makieta – nie składa zamówień.</div>
  </div></footer>`;
}

/** Notka makiety przy przycisku, który w sklepie coś zrobi: zawsze na dole ekranu, przy miejscu kliknięcia.
    akcja: [napis, fn, wroc?]. Z `wroc` klawiatura staje od razu na przycisku akcji (np. „Cofnij” po usunięciu), a gdy notka znika, idzie tam, gdzie wskaże `wroc`. */
export function notkaMakiety(tekst, link = null, akcja = null) {
  let n = document.getElementById('notka-makiety');
  if (!n) {
    n = document.createElement('div');
    n.id = 'notka-makiety'; n.className = 'toast'; n.setAttribute('role', 'status');
    document.body.append(n);
  }
  n.innerHTML = `<span>${esc(tekst)}</span>${link ? `<a href="${link[0]}">${esc(link[1])}</a>` : ''}${akcja ? `<button type="button" class="toast-akcja">${esc(akcja[0])}</button>` : ''}<button type="button" aria-label="Zamknij">×</button>`;
  const schowaj = () => { const tu = n.contains(document.activeElement); n.classList.remove('widoczna'); if (tu) akcja?.[2]?.(); };
  n.querySelector('[aria-label="Zamknij"]').onclick = schowaj;
  if (akcja) n.querySelector('.toast-akcja').onclick = () => { n.classList.remove('widoczna'); akcja[1](); };
  n.classList.add('widoczna');
  if (akcja?.[2]) n.querySelector('.toast-akcja').focus({ preventScroll: true });
  // zwykła wiadomość schodzi z drogi przy następnej czynności; ta z cofnięciem czeka
  if (!akcja) setTimeout(() => document.addEventListener('pointerdown', (e) => { if (!n.contains(e.target)) n.classList.remove('widoczna'); }, { once: true, capture: true }), 0);
  // na cofnięcie dajemy więcej czasu, a dopóki klawiatura stoi na notce, notka nie znika
  const pora = () => { if (n.querySelector(':focus-visible')) n._t = setTimeout(pora, 2000); else schowaj(); };
  clearTimeout(n._t); n._t = setTimeout(pora, akcja ? 12000 : 7000);
}

export function osadz(swiat) {
  // Nagłówek trafia wprost do <body>: w krótkim opakowaniu #naglowek position: sticky kończyło się razem z nim
  // i menu odjeżdżało (prośba Kamila 19.12: menu ma być zawsze na górze). Na komputerze przypięty jest cały.
  // Na tablecie i telefonie ma 2–3 rzędy (do 168 px): przy przewijaniu dolne rzędy (Gadżety/Odzież, wyszukiwarka)
  // chowają się pod dolną krawędzią (clip-path, bez przesuwania strony), na górze zostaje rząd z logo, Wiedzą
  // i Koszykiem. --wys-naglowka = to, co zostaje; czytają ją skoki do kotwic, sceny stron branż i paski
  // przyklejane pod nagłówkiem.
  document.getElementById('naglowek').outerHTML = naglowek(swiat);
  const nag = document.querySelector('.naglowek'), makieta = document.querySelector('.makieta');
  let h = 0, rzad1 = 0, start = 0, zaplanowany = false;
  const zwin = () => {
    zaplanowany = false;
    const u = h > rzad1 ? Math.min(Math.max(0, scrollY - start), h - rzad1) : 0;
    nag.style.clipPath = u > 0 ? `inset(0 0 ${u}px 0)` : '';
    nag.classList.toggle('zwiniety', u > 0 && u >= h - rzad1);
  };
  const wys = () => {
    h = nag.offsetHeight; start = makieta ? makieta.getBoundingClientRect().bottom + scrollY : 0;
    const g = nag.getBoundingClientRect().top;
    const r1 = nag.querySelector('.do-koszyka').getBoundingClientRect().bottom - g, r2 = nag.querySelector('.swiaty').getBoundingClientRect().top - g;
    rzad1 = r2 > r1 ? Math.round((r1 + r2) / 2) : h;
    nag.style.setProperty('--rzad1', `${rzad1}px`);
    document.documentElement.style.setProperty('--wys-naglowka', `${rzad1}px`);
    zwin();
  };
  wys(); new ResizeObserver(wys).observe(nag);
  addEventListener('scroll', () => { if (!zaplanowany) { zaplanowany = true; requestAnimationFrame(zwin); } }, { passive: true });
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

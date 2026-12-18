/* Scena wejściowa sklepu: prawdziwe produkty z katalogu + podgląd nadruku nazwy firmy albo logo, na żywo.
   Gadżety: „chmura” produktów (nawiązanie do slidera z promodesign.pl). Odzież: zespół w koszulkach.
   Nazwa i logo zostają w przeglądarce (localStorage / sessionStorage) – nic nie jest wysyłane. */
import { dane, zl, esc, odmiana } from './sklep.js';
import { zapiszLogo, poprawZapisane } from './logo.js';

const CDN = (f) => `https://cdn1.midocean.com/image/700X700/${f}.jpg`;
const NAZWA = 'pd-nazwa-firmy';
const LOGO = 'pd-logo';

/* Miejsce nadruku na zdjęciu (procent kadru 700×700): l, t, w, h, obrót, farba (jasna na ciemnym / ciemna na jasnym). */
const NADRUK = {
  'mo9846-05': { l: 22, t: 61, w: 50, h: 15, f: 'jasna' },
  'mo9268-65': { l: 25, t: 60, w: 46, h: 16, f: 'ciemna' },
  'mo9907-03': { l: 34, t: 40, w: 30, h: 16, f: 'jasna' },
  'ar1804-05': { l: 30, t: 37, w: 28, h: 14, f: 'jasna' },
  'mo7208-37': { l: 34, t: 42, w: 34, h: 14, f: 'jasna' },
  'mo9910-23': { l: 39, t: 56, w: 21, h: 9, f: 'jasna' },
  'it1332-08': { l: 34, t: 38, w: 32, h: 13, f: 'ciemna' },
  'mo6173-13': { l: 30, t: 56, w: 28, h: 12, f: 'ciemna' },
  'mo9614-09': { l: 35, t: 51, w: 30, h: 4, r: -90, f: 'ciemna' },
  'mo8893-05': { l: 35, t: 44, w: 26, h: 4, r: -90, f: 'jasna' },
  'it2698-12': { l: 30, t: 46, w: 40, h: 9, r: -90, f: 'jasna' },
  // nadruk na piersi: pole ok. A4 w poziomie – napis może przejść do drugiego wiersza
  's11380-rd': { l: 40.5, t: 31, w: 19, h: 10, f: 'jasna' },
  's11380-ny': { l: 40.5, t: 31, w: 19, h: 10, f: 'jasna' },
  's11380-wh': { l: 40.5, t: 31, w: 19, h: 10, f: 'ciemna' },
  's11380-or': { l: 40.5, t: 31, w: 19, h: 10, f: 'jasna' },
  's11500-ap': { l: 42, t: 31, w: 17, h: 10, f: 'jasna' },
  's03564-rb': { l: 39.5, t: 29.5, w: 19, h: 10, f: 'jasna' },
};

/* Kompozycja chmury gadżetów: x, y, s (rozmiar) w % szerokości sceny; g = głębia 0 (blisko) … 2 (daleko); r = obrót. */
const CHMURA = {
  szeroka: [
    ['mo9268-65', -3, 30, 25, 0, -5], ['mo9614-09', 19, 2, 12, 1, 32], ['it1332-08', 4, 0, 11, 2, 0],
    ['mo7455-38', 16, 70, 13, 1, -9], ['mo6923-04', 30, 86, 9, 2, 14], ['it2698-12', 33, -6, 8, 2, 24],
    ['ar1804-05', 64, -2, 14, 1, 11], ['mo9910-23', 86, 0, 13, 1, -8], ['mo9907-03', 79, 22, 18, 0, 6],
    ['mo7208-37', 73, 60, 15, 0, -5], ['mo8893-05', 52, 80, 10, 2, 58], ['mo8913-10', 89, 74, 10, 2, -12],
  ],
  waska: [
    ['mo9268-65', -7, 10, 50, 0, -6], ['mo9907-03', 60, 4, 36, 0, 7], ['mo9614-09', 38, 0, 22, 1, 34],
    ['ar1804-05', 66, 54, 26, 1, 12], ['it1332-08', 38, 60, 18, 2, 0], ['mo8893-05', 44, 30, 16, 2, 60],
  ],
};
/* Zespół w koszulkach. */
const ZESPOL = { szeroka: ['s11380-rd', 's03564-rb', 's11380-wh', 's11500-ap', 's11380-ny'], waska: ['s11380-rd', 's03564-rb', 's11380-wh'] };

const GLEBIA = [{ p: 26, z: 3 }, { p: 14, z: 2 }, { p: 7, z: 1 }, { p: 0, z: 0 }];

function wpasuj(el) {
  // największy rozmiar pisma, przy którym napis mieści się w polu nadruku
  const pole = el.parentElement;
  const W = pole.clientWidth, H = pole.clientHeight;
  if (!W || !H) return;
  let lo = 4, hi = H * 0.95;
  for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; el.style.fontSize = m + 'px'; (el.scrollWidth <= W && el.offsetHeight <= H * 1.05) ? (lo = m) : (hi = m); }
  el.style.fontSize = lo + 'px';
}

function nadruk(f) {
  const n = NADRUK[f];
  if (!n) return '';
  const [w, h] = n.r ? [n.h, n.w] : [n.w, n.h]; // pole przed obrotem
  return `<span class="nadruk nadruk-${n.f}${Math.abs(n.r || 0) === 90 ? ' obrot90' : ''}" style="left:${n.l + n.w / 2 - w / 2}%;top:${n.t + n.h / 2 - h / 2}%;width:${w}%;height:${h}%;${n.r ? `--r:${n.r}deg` : ''}">
    <span class="nadruk-tresc"><span class="nadruk-tekst"></span><img class="nadruk-logo" alt=""></span></span>`;
}

/** Pole nadruku do wstawienia w dowolne miejsce (karta produktu): wypełnia rodzica. */
export function poleNadruku(farba, styl = 'inset:0') {
  return `<span class="nadruk nadruk-${farba}${farba === 'ciemna' ? ' mnoz' : ''}" style="${styl}"><span class="nadruk-tresc"><span class="nadruk-tekst"></span><img class="nadruk-logo" alt=""></span></span>`;
}
/** Farba nadruku dla koloru produktu: jasna na ciemnym, ciemna na jasnym. */
export function farbaDla(hex, nazwa = '') {
  // nazwa koloru rozstrzyga pewniej niż przybliżona barwa (np. „Apple Green” jest jasny)
  if (/white|biał|bial|natural|off|sand|lemon|lime|apple|sky|błęk|blek|pale|light|jasn|aqua|pink|róż|roz|ash|popi|zinc|melan|yellow|żółt|zolt|apricot|rope|dorado/i.test(nazwa)) return 'ciemna';
  if (/navy|granat|black|czarn|deep|dark|ciemn|burgund|chocolate|army|khaki|emerald|denim|purple|fiolet|red|czerw|tango|atol|niebiesk|zielon|pomara|orange|fuchsia|earth/i.test(nazwa)) return 'jasna';
  const n = parseInt((hex || '#ffffff').slice(1), 16);
  const l = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return l < 0.55 ? 'jasna' : 'ciemna';
}

/** Odświeża wszystkie nadruki na stronie (nazwa albo logo). */
export function odswiezNadruki(korzen = document) {
  const nazwa = localStorage.getItem(NAZWA) || '';
  const wlasne = sessionStorage.getItem(LOGO);
  // bez nazwy i logo klienta: prawdziwe logo agencji (gadżety PromoDesign), nie makieta „Twoje logo”
  const logo = wlasne || (nazwa ? null : new URL('logo.svg', import.meta.url).href);
  korzen.querySelectorAll('.nadruk').forEach((p) => {
    const t = p.querySelector('.nadruk-tekst'), l = p.querySelector('.nadruk-logo');
    p.classList.toggle('z-logo', !!logo);
    if (logo) { if (l.getAttribute('src') !== logo) l.src = logo; }
    t.textContent = nazwa;
    p.classList.toggle('przyklad', !nazwa && !wlasne);
    // obrócone pola: treść ma szerokość dłuższego boku
    const tr = p.querySelector('.nadruk-tresc');
    if (p.style.getPropertyValue('--r')) { tr.style.width = p.clientHeight + 'px'; tr.style.height = p.clientWidth + 'px'; } else { tr.style.width = ''; tr.style.height = ''; }
    if (!logo) wpasuj(t);
  });
}

/** Jeden przedmiot w dwóch warstwach: zdjęcie (mnożone z tłem – białe tło znika) i nadruk (bez mnożenia, żeby biała farba była widać). */
function przedmiot(f, x, y, s, g, r, i, warstwa, metka, href, klasa = '') {
  const styl = `left:${x}%;top:${y}%;width:${s}%;--obrot:${r}deg;--n:${i};z-index:${GLEBIA[g].z}`;
  const unos = `animation-delay:${-((i * 1.7) % 6).toFixed(1)}s;animation-duration:${6 + (i % 4)}s`;
  if (warstwa === 'zdjecie') return `<span class="przedmiot ${klasa}" data-i="${i}" data-g="${g}" style="${styl}"><span class="paralaksa"><span class="unos" style="${unos}"><img src="${CDN(f)}" alt="" width="700" height="700" draggable="false"></span></span></span>`;
  const mnoz = NADRUK[f]?.f === 'ciemna' ? ' mnoz' : '';
  return `<a class="przedmiot ${klasa}${mnoz}" href="${href}" tabindex="-1" data-i="${i}" data-g="${g}" style="${styl}"><span class="paralaksa"><span class="unos" style="${unos}">${nadruk(f)}</span></span>${metka ? `<span class="metka">${metka}</span>` : ''}</a>`;
}

function formularz(swiat) {
  return `<form class="nazwa-firmy" onsubmit="return false">
    <label for="nazwa" class="ukryte">Nazwa firmy</label>
    <input id="nazwa" maxlength="28" autocomplete="organization" placeholder="Wpisz nazwę firmy">
    <label class="przycisk drugi wgraj" tabindex="0">
      <svg class="ikona" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0-4 4m4-4 4 4M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3"/></svg>
      <span>Wgraj logo</span><input type="file" accept="image/png,image/svg+xml,image/jpeg,image/webp" class="ukryte"></label>
    <button type="button" class="przycisk drugi wyczysc">Wyczyść</button>
  </form>
  <p class="meta prywatnosc">Podgląd powstaje w Twojej przeglądarce – nazwa ani logo nigdzie nie trafiają.${swiat === 'odziez' ? '' : ''}</p>`;
}

/** Krótkie „odbicie” nadruków przy każdej zmianie – widać, że nadruk powstaje teraz. */
function puls(el) {
  el.querySelectorAll('.nadruk').forEach((n) => { n.classList.remove('swiezy'); void n.offsetWidth; n.classList.add('swiezy'); });
}

export async function scena(el, swiat) {
  const waska = matchMedia('(max-width: 1199px)').matches;
  const [lista, ogolem] = await Promise.all([dane('scena'), dane('ogolem')]);
  const info = (f) => {
    for (const p of lista) { const w = p.warianty.find((v) => v.zdjecie?.endsWith(`/${f}.jpg`)); if (p.warianty.some((v) => v.zdjecie?.includes(f.split('-')[0] + '-'))) return { p, w }; }
    return null;
  };
  const href = swiat === 'odziez' ? 'karta-odziez.html' : 'karta.html?p=parasol';
  const metka = (f) => { const i = info(f); return i ? `${esc(i.p.nazwa)}, od ${zl(i.p.cenaOd.cenaSzt)}` : ''; };

  let uklad;
  if (swiat === 'odziez') {
    const ludzie = ZESPOL[waska ? 'waska' : 'szeroka'];
    const [S, start, krok] = waska ? [66, -4, 30] : [36, 36, 15.5];
    uklad = ludzie.map((f, i) => [f, start + i * krok, 0, S, 0, 0]);
  } else uklad = CHMURA[waska ? 'waska' : 'szeroka'];
  const klasa = swiat === 'odziez' ? 'osoba' : '';
  const warstwa = (w) => uklad.map(([f, x, y, s2, g, r], i) => przedmiot(f, x, y, s2, g, r, i, w, metka(f), href, klasa)).join('');
  const figury = `<div class="warstwa warstwa-zdjec">${warstwa('zdjecie')}</div><div class="warstwa warstwa-nadrukow">${warstwa('nadruk')}</div>`;
  const tytul = swiat === 'odziez'
    ? ['Ubierz zespół w&nbsp;swoją nazwę.', `${ogolem.odziez.liczba} ${odmiana(ogolem.odziez.liczba, 'model', 'modele', 'modeli')} koszulek, polo, bluz i czapek. Ilości rozpisujesz na rozmiary, stany widzisz od razu.`]
    : ['Wpisz nazwę firmy. Nadrukujemy ją na wszystkim.', `${ogolem.gadzety.liczba} ${odmiana(ogolem.gadzety.liczba, 'gadżet', 'gadżety', 'gadżetów')} z ceną z nadrukiem, od ${zl(ogolem.gadzety.najtaniej)} za sztukę. Stany odświeżane co godzinę.`];

  el.innerHTML = `<section class="scena scena-${swiat}" aria-labelledby="scena-h1">
    <div class="scena-figury" aria-hidden="true">${figury}</div>
    <div class="scena-tekst"><h1 class="h1" id="scena-h1">${tytul[0]}</h1><p class="scena-lead">${tytul[1]}</p>${formularz(swiat)}</div>
  </section>`;

  // najechanie na przedmiot podnosi obie jego warstwy
  el.querySelectorAll('.warstwa-nadrukow .przedmiot').forEach((a) => {
    const para = el.querySelector(`.warstwa-zdjec .przedmiot[data-i="${a.dataset.i}"]`);
    a.addEventListener('pointerenter', () => { a.classList.add('uniesiony'); para.classList.add('uniesiony'); });
    a.addEventListener('pointerleave', () => { a.classList.remove('uniesiony'); para.classList.remove('uniesiony'); });
  });

  const pole = el.querySelector('#nazwa');
  const czysc = el.querySelector('.wyczysc');
  const plik = el.querySelector('input[type=file]');
  pole.value = localStorage.getItem(NAZWA) || '';
  // „Wyczyść” ma stałe miejsce (bez przesuwania pola), widać go tylko, gdy jest co czyścić
  const stanPrzyciskow = () => { const puste = !pole.value && !sessionStorage.getItem(LOGO); czysc.style.visibility = puste ? 'hidden' : ''; czysc.tabIndex = puste ? -1 : 0; };
  pole.addEventListener('input', () => { localStorage.setItem(NAZWA, pole.value.trim()); odswiezNadruki(el); stanPrzyciskow(); puls(el); });
  plik.addEventListener('change', () => {
    const f = plik.files?.[0];
    if (!f || f.size > 2_000_000) return;
    const r = new FileReader();
    r.onload = async () => { const src = await zapiszLogo(r.result); el.querySelectorAll('.nadruk-logo').forEach((i) => (i.src = src)); odswiezNadruki(el); stanPrzyciskow(); puls(el); };
    r.readAsDataURL(f);
  });
  el.querySelector('.wgraj').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); plik.click(); } });
  czysc.addEventListener('click', () => { localStorage.removeItem(NAZWA); sessionStorage.removeItem(LOGO); pole.value = ''; odswiezNadruki(el); stanPrzyciskow(); pole.focus(); dispatchEvent(new Event('pd-logo')); });
  // logo wgrane w pasku asystenta – ten sam podgląd na gadżetach
  addEventListener('pd-logo', () => { const s = sessionStorage.getItem(LOGO); if (s) el.querySelectorAll('.nadruk-logo').forEach((i) => { if (i.getAttribute('src') !== s) i.src = s; }); odswiezNadruki(el); stanPrzyciskow(); });
  poprawZapisane(); // logo wgrane przed usuwaniem tła
  stanPrzyciskow();

  // obrazy wczytane → dopasuj nadruki i uruchom wejście
  const obrazy = [...el.querySelectorAll('.unos > img')];
  await Promise.all(obrazy.map((i) => (i.complete ? null : new Promise((ok) => { i.onload = i.onerror = ok; }))));
  await document.fonts?.ready;
  odswiezNadruki(el);
  const sc = el.querySelector('.scena');
  const spokoj = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!spokoj) {
    const r0 = sc.getBoundingClientRect();
    el.querySelectorAll('.przedmiot:not(.osoba)').forEach((p) => {
      const r = p.getBoundingClientRect();
      p.style.setProperty('--dx', `${r0.left + r0.width / 2 - (r.left + r.width / 2)}px`);
      p.style.setProperty('--dy', `${r0.top + r0.height / 2 - (r.top + r.height / 2)}px`);
    });
  }
  requestAnimationFrame(() => sc.classList.add('wejscie-gotowe'));
  if (spokoj) return;

  // paralaksa od myszy i przewijania
  // osoby stoją na krawędzi sceny – przewijanie ich nie unosi (inaczej widać ucięte zdjęcie)
  const figs = [...el.querySelectorAll('.przedmiot')].map((p) => ({ el: p.querySelector('.paralaksa'), k: GLEBIA[+p.dataset.g].p, ks: p.classList.contains('osoba') ? 0 : GLEBIA[+p.dataset.g].p }));
  let mx = 0, my = 0, cx = 0, cy = 0;
  sc.addEventListener('pointermove', (e) => { const r = sc.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - 0.5; my = (e.clientY - r.top) / r.height - 0.5; });
  sc.addEventListener('pointerleave', () => { mx = 0; my = 0; });
  const klatka = () => {
    cx += (mx - cx) * 0.07; cy += (my - cy) * 0.07;
    const sy = Math.min(Math.max(0, -sc.getBoundingClientRect().top), 800); // paralaksa od chwili, gdy scena zaczyna znikać
    for (const f of figs) f.el.style.transform = `translate3d(${(-cx * f.k * 2).toFixed(2)}px, ${(-cy * f.k * 2 - sy * f.ks / 60).toFixed(2)}px, 0)`;
    requestAnimationFrame(klatka);
  };
  requestAnimationFrame(klatka);
  addEventListener('resize', () => odswiezNadruki(el));
}

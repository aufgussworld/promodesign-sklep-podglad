/* Strony branżowe („Shop in Shop”) – jeden silnik dla wszystkich branż; wygląd i przejście z motywu branży.
   Treść stoi w HTML (narzedzia/buduj-branze.mjs), skrypt ją tylko ożywia:
   - przypięta scena sterowana rolką (html.ruch; przy prefers-reduced-motion zostaje pionowa galeria scen),
   - hotspoty z kartą produktu, pasek produktów sceny i „Pokaż wszystko ze sceny”,
   - tryb podglądu (RTG / Wymiarowanie), lista (recepta / skrzynka) zapisana w tej przeglądarce,
   - filtry i „Pokaż więcej” w sekcjach sklepu (silnik filtrów wspólny z katalogiem: assets/filtry.js),
   - tryb ?punkty=1 do ustawiania hotspotów na gotowych zdjęciach.
   Animacje tylko przez transform i opacity (poza maskami odsłaniającymi kolejną scenę, które z definicji są clip-path).
   Przejście branży to obiekt w PRZEJSCIA (klucz = motyw.przejscie); haki opisane nad PRZEJSCIA. */
import { osadz, probka, esc, notkaMakiety, kolor } from './sklep.js';
import { uruchomFiltry, napisWyniku, pustyWynik, grupyZBarw } from './filtry.js';

osadz(null);
const D = JSON.parse(document.getElementById('dane-branzy').textContent);
const M = D.motyw;
const RUCH = document.documentElement.classList.contains('ruch');
const EDYCJA = /[?&]punkty\b/.test(location.search);
const sekcja = document.getElementById('sceny');
const przyp = sekcja.querySelector('.przypiecie');
const sceny = [...sekcja.querySelectorAll('.odslona')];
const N = sceny.length;
const ogranicz = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const gladko = (u) => u * u * (3 - 2 * u);
const produkt = (i, j) => D.sceny[i].produkty[j];
// typ produktu na hotspotach i kartach paska: motywy, które rozróżniają odzież i gadżety (sport: dwie „drużyny”)
sceny.forEach((s, i) => {
  s.querySelectorAll('.punkt').forEach((b) => { b.dataset.typ = produkt(i, +b.dataset.p).typ; });
  s.querySelectorAll('.mini').forEach((li, j) => { li.dataset.typ = produkt(i, j).typ; });
});
const telefon = matchMedia('(max-width: 767px)');
const najazd = matchMedia('(hover: hover) and (pointer: fine)');
const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const cenaHtml = (p) => (p.cena ? `<span class="cena liczba">od ${p.cena}</span><span class="warunek">${esc(p.warunek)}</span>` : '<span class="cena wycena">Wycena indywidualna</span>');

/* ── Lista (recepta / skrzynka) ──────────────────────────────────────── */
const KLUCZ = `pd-branza-${D.id}-lista`;
const gdzieKod = new Map();
D.sceny.forEach((s, i) => s.produkty.forEach((p, j) => { if (!gdzieKod.has(p.kod)) gdzieKod.set(p.kod, [i, j]); }));
let lista = (() => { try { return (JSON.parse(localStorage.getItem(KLUCZ)) ?? []).filter((k) => gdzieKod.has(k)); } catch { return []; } })();
const naLiscie = (kod) => lista.includes(kod);
const widzet = document.createElement('div');
widzet.className = 'lista-branzy'; widzet.hidden = true;
const znakListy = M.lista.znak && M.lista.znak !== M.lista.nazwa ? M.lista.znak : '';
widzet.innerHTML = `<button type="button" class="lista-otworz" aria-expanded="false" aria-controls="lista-panel">${znakListy ? `<span class="lista-znak" aria-hidden="true">${esc(znakListy)}</span><span class="lista-nazwa">${esc(M.lista.nazwa)}</span>` : `<span class="lista-znak lista-znak-nazwa" aria-hidden="true">${esc(M.lista.nazwa)}</span>`}<span class="lista-licznik liczba"></span></button>
  <section class="lista-panel" id="lista-panel" aria-labelledby="lista-tytul" hidden>
    <div class="lista-panel-glowa"><h2 id="lista-tytul">${esc(znakListy || M.lista.nazwa)}</h2><button type="button" aria-label="Zamknij">×</button></div>
    <ul class="lista-pozycje"></ul>
    <button type="button" class="przycisk lista-cta">${esc(M.lista.cta)}</button>
    <p class="meta lista-uwaga">Pytasz o cenę, nic nie zamawiasz.</p>
    <p class="meta">${esc(M.lista.nazwa)} zostaje w tej przeglądarce. Makieta niczego nie wysyła.</p>
  </section>`;
document.body.append(widzet);
const panelListy = widzet.querySelector('.lista-panel'), otworzListe = widzet.querySelector('.lista-otworz');
function rysujListe() {
  widzet.hidden = !lista.length && panelListy.hidden;
  widzet.querySelector('.lista-licznik').textContent = lista.length;
  otworzListe.setAttribute('aria-label', `${M.lista.nazwa}${/wycen/i.test(M.lista.nazwa) ? '' : ' do wyceny'}: ${lista.length}`);
  widzet.querySelector('.lista-pozycje').innerHTML = lista.length ? lista.map((kod) => {
    const p = produkt(...gdzieKod.get(kod));
    return `<li><img src="${esc(p.zdjecie)}" alt="" width="48" height="48" loading="lazy"><a href="${p.link}">${esc(p.nazwa)}<span class="meta">${p.cena ? `od ${p.cena}` : 'Wycena indywidualna'}</span></a><button type="button" data-usun="${p.kod}" aria-label="${esc(M.lista.usun)}: ${esc(p.nazwa)}">×</button></li>`;
  }).join('') : `<li class="meta">${esc(M.lista.pusta)}</li>`;
  document.querySelectorAll('.dopisz[data-p], .dopisz-duzy').forEach((b) => {
    const p = produkt(b.dataset.i !== undefined ? +b.dataset.i : +b.closest('.odslona').dataset.i, +b.dataset.p), na = naLiscie(p.kod);
    b.setAttribute('aria-pressed', String(na));
    if (b.classList.contains('dopisz-duzy')) b.textContent = na ? M.lista.usun : M.lista.dopisz;
  });
}
function przelacz(i, j) {
  const kod = produkt(i, j).kod, bylo = !lista.length;
  lista = naLiscie(kod) ? lista.filter((k) => k !== kod) : [...lista, kod];
  try { localStorage.setItem(KLUCZ, JSON.stringify(lista)); } catch { /* tryb prywatny – lista żyje do zamknięcia karty */ }
  rysujListe();
  if (bylo && lista.length && RUCH) otworzListe.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
}
function pokazPanel(otworz) {
  panelListy.hidden = !otworz; otworzListe.setAttribute('aria-expanded', String(otworz));
  if (otworz) panelListy.querySelector('.lista-panel-glowa button').focus(); else rysujListe();
}
widzet.addEventListener('click', (e) => {
  if (e.target.closest('.lista-otworz')) return pokazPanel(panelListy.hidden);
  if (e.target.closest('.lista-panel-glowa button')) { pokazPanel(false); return otworzListe.focus(); }
  const u = e.target.closest('[data-usun]');
  if (u) { const [i, j] = gdzieKod.get(u.dataset.usun); przelacz(i, j); return panelListy.querySelector('.lista-panel-glowa button').focus(); }
  if (e.target.closest('.lista-cta')) notkaMakiety('W sklepie ta lista trafi do koszyka ofertowego jako zapytanie o wycenę.', ['koszyk.html', 'Zobacz koszyk ofertowy']);
});

/* ── Karta hotspotu ──────────────────────────────────────────────────── */
const karta = document.createElement('div');
karta.className = 'karta-punktu'; karta.hidden = true; karta.tabIndex = -1;
karta.setAttribute('role', 'dialog'); karta.setAttribute('aria-labelledby', 'kp-nazwa');
document.body.append(karta);
let zrodlo = null, przypieta = false, kartaY = 0, zegarNajazdu = 0;
function otworzKarte(btn, przypnij, klawiatura = false) {
  const i = +btn.closest('.odslona').dataset.i, j = +btn.dataset.p, p = produkt(i, j), na = naLiscie(p.kod);
  if (zrodlo && zrodlo !== btn) zrodlo.setAttribute('aria-expanded', 'false');
  karta.innerHTML = `<button type="button" class="kp-zamknij" aria-label="Zamknij">×</button>
    <span class="kp-foto"><img src="${esc(p.zdjecie)}" alt="" width="700" height="700"></span>
    <div class="kp-glowa"><span class="kp-typ">${p.typ === 'odziez' ? 'Odzież' : 'Gadżet'}${p.kolor ? ` · ${esc(kolor(p.kolor))}` : ''}</span><h3 class="kp-nazwa" id="kp-nazwa">${esc(p.nazwa)}</h3></div>
    ${p.rola ? `<p class="kp-rola">${esc(p.rola)}</p>` : ''}
    <p class="kp-cena">${cenaHtml(p)}</p>
    <div class="kp-akcje"><a class="przycisk" href="${p.link}">Zobacz produkt</a><button type="button" class="przycisk drugi dopisz-duzy" data-i="${i}" data-p="${j}" aria-pressed="${na}">${esc(na ? M.lista.usun : M.lista.dopisz)}</button></div>`;
  karta.dataset.typ = p.typ;
  karta.hidden = false; zrodlo = btn; przypieta = przypnij; kartaY = scrollY;
  btn.setAttribute('aria-expanded', 'true');
  ustawKarte();
  if (klawiatura) karta.querySelector('.przycisk').focus();
}
function ustawKarte() {
  if (!zrodlo || telefon.matches) { karta.style.left = karta.style.top = ''; return; }
  const r = zrodlo.getBoundingClientRect(), w = karta.offsetWidth, h = karta.offsetHeight;
  const naPrawo = r.left + r.width / 2 < innerWidth * 0.58;
  karta.style.left = ogranicz(naPrawo ? r.right + 6 : r.left - 6 - w, 12, innerWidth - w - 12) + 'px';
  karta.style.top = ogranicz(r.top + r.height / 2 - h / 2, 12, innerHeight - h - 12) + 'px';
}
function zamknijKarte(wroc = false) {
  if (karta.hidden) return;
  karta.hidden = true; zrodlo?.setAttribute('aria-expanded', 'false');
  if (wroc) zrodlo?.focus({ preventScroll: true });
  zrodlo = null;
}
karta.addEventListener('click', (e) => {
  if (e.target.closest('.kp-zamknij')) return zamknijKarte(true);
  const d = e.target.closest('.dopisz-duzy'); if (d) przelacz(+d.dataset.i, +d.dataset.p);
});
karta.addEventListener('pointerenter', () => clearTimeout(zegarNajazdu));
karta.addEventListener('pointerleave', () => { if (!przypieta) zegarNajazdu = setTimeout(() => zamknijKarte(), 220); });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!karta.hidden) zamknijKarte(true);
  else if (!panelListy.hidden) { pokazPanel(false); otworzListe.focus(); }
});
document.addEventListener('click', (e) => {
  if (!karta.hidden && !karta.contains(e.target) && !e.target.closest('.punkt')) zamknijKarte();
  if (!panelListy.hidden && !widzet.contains(e.target)) pokazPanel(false);
});
addEventListener('scroll', () => { if (!karta.hidden && Math.abs(scrollY - kartaY) > 60) zamknijKarte(); }, { passive: true });

if (!EDYCJA && najazd.matches) {
  sekcja.addEventListener('pointerover', (e) => {
    const b = e.target.closest('.punkt'); if (!b || b === zrodlo) return;
    clearTimeout(zegarNajazdu);
    zegarNajazdu = setTimeout(() => { if (!przypieta || karta.hidden) otworzKarte(b, false); }, 90);
  });
  sekcja.addEventListener('pointerout', (e) => {
    const b = e.target.closest('.punkt'); if (!b || b.contains(e.relatedTarget)) return;
    clearTimeout(zegarNajazdu);
    if (!przypieta) zegarNajazdu = setTimeout(() => zamknijKarte(), 220);
  });
}

/* ── „Pokaż wszystko ze sceny” ───────────────────────────────────────── */
const okno = document.createElement('dialog');
okno.className = 'wszystko'; okno.setAttribute('aria-labelledby', 'ws-tytul');
document.body.append(okno);
let oknoScena = 0;
function pokazWszystko(i) {
  oknoScena = i;
  const s = D.sceny[i], ile = (t) => s.produkty.filter((p) => !t || p.typ === t).length;
  okno.innerHTML = `<div class="ws-glowa"><h2 id="ws-tytul">${esc(s.licznik ? `${s.licznik} · ${s.tytul}` : s.tytul)}</h2>
    <div class="ws-filtr" role="group" aria-label="Pokaż">${[['', 'Wszystko'], ['gadzet', 'Gadżety'], ['odziez', 'Odzież']].map(([t, n]) => `<button type="button" data-filtr="${t}" aria-pressed="${!t}">${n} (${ile(t)})</button>`).join('')}</div>
    <button type="button" class="ws-zamknij" aria-label="Zamknij">×</button></div>
    <ul class="ws-karty">${s.produkty.map((p, j) => `<li class="ws-karta" data-typ="${p.typ}"><a class="ws-link" href="${p.link}"><span class="ws-foto"><img src="${esc(p.zdjecie)}" alt="" width="700" height="700" loading="lazy"></span><span class="ws-typ">${p.typ === 'odziez' ? 'Odzież' : 'Gadżet'}${p.kolor ? ` · ${esc(kolor(p.kolor))}` : ''}</span><span class="ws-nazwa">${esc(p.nazwa)}</span></a>${p.rola ? `<p class="ws-rola">${esc(p.rola)}</p>` : ''}<p class="ws-cena">${cenaHtml(p)}</p><button type="button" class="dopisz" data-i="${i}" data-p="${j}" aria-pressed="${naLiscie(p.kod)}" aria-label="${esc(M.lista.dopisz)}: ${esc(p.nazwa)}">${PLUS}</button></li>`).join('')}</ul>`;
  przejscie.wszystko?.(okno, i);
  zamknijKarte();
  okno.showModal();
  okno.scrollTop = 0;
  rozsyp();
}
/** Karty w oknie „Pokaż wszystko” wchodzą po swojemu (hak rozsyp przejścia); domyślnie wachlarzem ze środka okna. */
function rozsyp() {
  if (!RUCH) return;
  const karty = [...okno.querySelectorAll('.ws-karta:not([hidden])')], r0 = okno.getBoundingClientRect();
  const cx = r0.left + r0.width / 2, cy = r0.top + Math.min(r0.height, innerHeight) / 2;
  karty.forEach((k, n) => {
    const r = k.getBoundingClientRect(); if (r.top > innerHeight) return;
    const c = { n, ile: karty.length, dx: cx - r.left - r.width / 2, dy: cy - r.top - r.height / 2, doDolu: r0.top + Math.min(r0.height, innerHeight) - r.top - r.height / 2 };
    k.animate(...(przejscie.rozsyp ?? ROZSYP_WACHLARZ)(c));
  });
}
const ROZSYP_WACHLARZ = ({ n, ile, dx, dy }) => [[{ transform: `translate(${dx}px, ${dy}px) scale(.45) rotate(${(n - ile / 2) * 3}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }],
  { duration: 560, delay: n * 26, easing: 'cubic-bezier(.2, .9, .25, 1)', fill: 'backwards' }];
const WLOT_Z_GLEBI = (n) => [[{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 460, delay: 80 + n * 50, easing: 'cubic-bezier(.2, .9, .25, 1)', fill: 'backwards' }];
okno.addEventListener('click', (e) => {
  if (e.target === okno || e.target.closest('.ws-zamknij')) return okno.close();
  const f = e.target.closest('[data-filtr]');
  if (f) {
    okno.querySelectorAll('[data-filtr]').forEach((b) => b.setAttribute('aria-pressed', String(b === f)));
    okno.querySelectorAll('.ws-karta').forEach((k) => { k.hidden = !!f.dataset.filtr && k.dataset.typ !== f.dataset.filtr; });
    return rozsyp();
  }
  const d = e.target.closest('.dopisz'); if (d) przelacz(+d.dataset.i, +d.dataset.p);
});

/* ── Zdarzenia w scenach ─────────────────────────────────────────────── */
sekcja.addEventListener('click', (e) => {
  const b = e.target.closest('.punkt');
  if (b) { e.preventDefault(); if (zrodlo === b && przypieta) return zamknijKarte(); return otworzKarte(b, true, e.detail === 0); }
  const d = e.target.closest('.dopisz');
  if (d) return przelacz(+d.closest('.odslona').dataset.i, +d.dataset.p);
  const w = e.target.closest('.pokaz-wszystko');
  if (w) return pokazWszystko(+w.dataset.i);
  const t = e.target.closest('.przelacznik-trybu');
  if (t) { const on = sekcja.classList.toggle('tryb'); t.setAttribute('aria-pressed', String(on)); return; }
  const s = e.target.closest('[data-do]');
  if (s) przewinDo(+s.dataset.do);
});

/* Skrót trybu (np. A = Analiza): działa, gdy fokus jest w scenach albo nigdzie, więc nie łapie liter pisanych gdzie indziej. */
if (M.tryb.skrot) document.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() !== M.tryb.skrot || e.ctrlKey || e.metaKey || e.altKey || e.repeat || okno.open) return;
  const a = document.activeElement;
  if (a && a !== document.body && !sekcja.contains(a)) return;
  sekcja.querySelector('.przelacznik-trybu')?.click();
});

/** Hotspoty, które wypadły poza przycięty kadr (telefon, bardzo szeroki ekran) albo leżą pod stałym elementem interfejsu
    sceny (postęp, przyciski, datownik, identyfikator…), chowamy – ich produkty są w pasku pod sceną. */
function ukryjPozaKadrem() {
  const kd = sceny[0].querySelector('.kadr'), ob = sceny[0].querySelector('.obraz');
  const cw = kd.offsetWidth, ch = kd.offsetHeight, iw = ob.offsetWidth, ih = ob.offsetHeight;
  if (!cw || !iw) return;
  const zajete = RUCH ? [...przyp.querySelectorAll('.odslony-ui > :not(.efekt):not(.deck-tlo):not(.odcisk-lot), .akcje-scen')]
    .filter((el) => !el.hidden && el.offsetWidth).map((el) => [el.offsetLeft - 10, el.offsetTop - 10, el.offsetLeft + el.offsetWidth + 10, el.offsetTop + el.offsetHeight + 10]) : [];
  sceny.forEach((s, i) => s.querySelectorAll('.punkt').forEach((b) => {
    const p = produkt(i, +b.dataset.p), x = (p.x / 100 - 0.5) * iw, y = (p.y / 100 - 0.5) * ih, px = cw / 2 + x, py = ch / 2 + y;
    b.classList.toggle('poza', Math.abs(x) > cw / 2 - 14 || Math.abs(y) > ch / 2 - 14 || zajete.some(([l, t, r, d]) => px > l && px < r && py > t && py < d));
  }));
}

/* ── Przypięta scena sterowana rolką ─────────────────────────────────── */
const OKNO = [0.36, 0.84]; // w każdym odcinku przewijania: postój na scenie, przejście w tym przedziale, postój na następnej
const KOLEJNE_ZE_ZDJECIEM = 2; // tyle scen naprzód trzymamy w DOM, żeby zdjęcie zdążyło się wczytać
let geo = { top: 0, zakres: 1, vh: innerHeight, vw: innerWidth }, aktywna = -1, para = '', zaplanowane = false;
let ostatnieY = scrollY, przechyl = 0, wstepWidac = true;
const ui = sekcja.querySelector('.odslony-ui'), licznikDuzy = ui.querySelector('.licznik-duzy'), postep = ui.querySelector('.postep-scen');
const wstep = sekcja.querySelector('.wstep'), efektEl = ui.querySelector('.efekt');

/** Wartości licznika: godzina → minuty (doba przechodzi przez północ), kota → metry. */
const wartosci = D.sceny.map((s) => s.licznik);
const liczby = (() => {
  if (M.licznik === 'godzina') {
    let dzien = 0, poprz = -1;
    return wartosci.map((w) => { const m = /^(\d{1,2}):(\d{2})$/.exec(w ?? ''); if (!m) return null; let v = +m[1] * 60 + +m[2] + dzien; if (v < poprz) { dzien += 1440; v += 1440; } poprz = v; return v; });
  }
  if (M.licznik === 'kota') return wartosci.map((w) => { const m = /^([±+−-]?)(\d+),(\d{2})$/.exec(w ?? ''); return m ? (m[1] === '−' || m[1] === '-' ? -1 : 1) * Number(`${m[2]}.${m[3]}`) : null; });
  return wartosci.map(() => null);
})();
function napisLicznika(b, n, e) {
  const a = liczby[b], z = n >= 0 ? liczby[n] : a;
  if (a == null || z == null) return wartosci[e >= 0.5 && n >= 0 ? n : b] ?? '';
  const v = a + (z - a) * e;
  if (M.licznik === 'godzina') { const m = Math.round(v) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }
  const r = Math.round(v * 100) / 100;
  return Math.abs(r) < 0.005 ? '±0,00' : `${r > 0 ? '+' : '−'}${Math.abs(r).toFixed(2).replace('.', ',')}`;
}

/** Znak-arkada (urzędy) w jednostkach: 100 szerokości, 70 wysokości, środek w (0, 0); dwa łuki w dolnej krawędzi. */
const ARKADA = 'M -50 -25 Q -50 -35 -40 -35 L 40 -35 Q 50 -35 50 -25 L 50 35 L 36 35 A 14.5 14.5 0 0 0 7 35 L -7 35 A 14.5 14.5 0 0 0 -36 35 L -50 35 Z';
function arkada(cx, cy, s) {
  const p = (x, y) => `${(cx + x * s).toFixed(1)} ${(cy + y * s).toFixed(1)}`, r = (14.5 * s).toFixed(1);
  return `path('M ${p(-50, -25)} Q ${p(-50, -35)} ${p(-40, -35)} L ${p(40, -35)} Q ${p(50, -35)} ${p(50, -25)} L ${p(50, 35)} L ${p(36, 35)} A ${r} ${r} 0 0 0 ${p(7, 35)} L ${p(-7, 35)} A ${r} ${r} 0 0 0 ${p(-36, 35)} L ${p(-50, 35)} Z')`;
}
/** Maska „załamka” EKG: wielokąt rośnie od szczytu na boki, przy r = 1 kryje cały kadr. */
function zalamek(r) {
  const w = r * 165, h = r * 270, p = (x, y) => `${(50 + x).toFixed(2)}% ${(100 - y).toFixed(2)}%`;
  return `polygon(${p(-w, -1)}, ${p(-w * 0.28, h * 0.55)}, ${p(-w * 0.12, h * 0.42)}, ${p(0, h)}, ${p(w * 0.12, h * 0.45)}, ${p(w * 0.3, h * 0.55)}, ${p(w, -1)})`;
}
/* Przejście branży (motyw.przejscie) – obiekt z hakami, wszystkie poza klatka opcjonalne:
   init()                      raz na starcie: dokłada swoje elementy (efektEl, ui) – tylko w trybie z ruchem
   mierz()                     po zmianie rozmiaru: zapamiętuje wymiary (geo, efektEl.offsetWidth…)
   para(baza, nast)            gdy zmienia się para scen (nast = -1 na postoju): podmiana treści, stan startowy masek
   klatka(A, B, e, f, n)       co klatkę: A/B = { el, kadr, zajawka } sceny bieżącej i następnej (B = null na postoju),
                               e = 0…1 postęp przejścia (wygładzony), f = pozycja w scenach (0…N−1), n = indeks B
   ruch(kat)                   prędkość przewijania jako „przechył” (−9…9), wygasa po zatrzymaniu
   wlot(n) → [klatki, opcje]   jak n-ta karta paska wchodzi z nową sceną (WAAPI)
   rozsyp(c) → [klatki, opcje] jak karta wchodzi do okna „Pokaż wszystko” (c: n, ile, dx/dy do środka, doDolu)
   wszystko(okno, i)           po wypełnieniu okna „Pokaż wszystko” sceny i: własny układ kart (działa też bez ruchu)
   wlasnyLicznik: true         przejście samo pokazuje licznik (wtedy duży licznik w rogu znika)
   Animujemy transform i opacity; clip-path tylko na masce sceny B. */
const PRZEJSCIA = {
  ekg: {
    para(baza, nast) { if (nast >= 0) warstwy[nast].kadr.style.clipPath = zalamek(0.0001); },
    init() {
      const SEG = 1000, B = 52;
      let d = `M 0 ${B}`;
      for (let k = 0; k < N - 1; k++) {
        // załamek k mija środek ekranu, gdy przejście k ma e ≈ 0,2 – wtedy scena robi „skurcz”
        const c = (k + OKNO[0] + (OKNO[1] - OKNO[0]) * 0.29 + 0.5) * SEG;
        d += ` L ${c - 200} ${B} Q ${c - 165} ${B - 10} ${c - 130} ${B} L ${c - 32} ${B} L ${c - 18} ${B + 8} L ${c} 4 L ${c + 17} ${B + 22} L ${c + 32} ${B} L ${c + 110} ${B} Q ${c + 155} ${B - 14} ${c + 200} ${B}`;
      }
      d += ` L ${(N + 1) * SEG} ${B}`;
      efektEl.innerHTML = `<svg class="ekg-svg" viewBox="0 0 ${(N + 1) * SEG} 80" preserveAspectRatio="none" aria-hidden="true"><path class="halo" d="${d}"/><path class="linia" d="${d}"/></svg>`;
      this.svg = efektEl.firstElementChild;
    },
    mierz() { this.svg.style.width = (N + 1) * geo.vw + 'px'; },
    klatka(A, B, e, f) {
      this.svg.style.transform = `translate3d(${(-f * geo.vw).toFixed(1)}px, 0, 0)`;
      const s = e > 0 && e < 0.4 ? 1 + 0.035 * Math.sin((Math.PI * e) / 0.4) : 1;
      A.kadr.style.transform = s === 1 ? '' : `scale(${s.toFixed(4)})`;
      if (B) { const r = gladko(ogranicz((e - 0.12) / 0.88)); B.kadr.style.clipPath = r >= 1 ? '' : zalamek(r); }
    },
  },
  winda: {
    init() {
      efektEl.innerHTML = '<div class="strop"><span class="strop-kota liczba"></span></div>';
      this.strop = efektEl.firstElementChild; this.kota = this.strop.firstElementChild;
      const p = document.createElement('div');
      p.className = 'poziomica'; p.setAttribute('aria-hidden', 'true');
      p.innerHTML = '<span class="poziomica-fiolka"><span class="poziomica-babel"></span></span>';
      ui.append(p); this.poz = p; this.babel = p.querySelector('.poziomica-babel');
    },
    mierz() { this.hk = efektEl.offsetHeight; this.hs = this.strop.offsetHeight; },
    /** produkty spadają jak z palety, w oknie zsypują się z góry jak z taczki */
    wlot: (n) => [[{ transform: `translateY(-80px) rotate(${n % 2 ? 6 : -6}deg)`, opacity: 0 }, { transform: 'translateY(5px)', opacity: 1, offset: 0.75 }, { transform: 'none', opacity: 1 }],
      { duration: 520, delay: 80 + n * 50, easing: 'cubic-bezier(.5, 0, .7, 1)', fill: 'backwards' }],
    rozsyp: ({ n }) => [[{ transform: `translateY(${-innerHeight * 0.55}px) rotate(${n % 2 ? 7 : -7}deg)`, opacity: 0 }, { transform: 'translateY(8px) rotate(0)', opacity: 1, offset: 0.78 }, { transform: 'none', opacity: 1 }],
      { duration: 640, delay: n * 26, easing: 'cubic-bezier(.5, 0, .7, 1)', fill: 'backwards' }],
    klatka(A, B, e, f, n) {
      if (!B) { A.kadr.style.transform = ''; this.strop.style.opacity = '0'; return; }
      A.kadr.style.transform = `translate3d(0, ${(e * 100).toFixed(3)}%, 0)`;
      B.kadr.style.transform = `translate3d(0, ${((e - 1) * 100).toFixed(3)}%, 0)`;
      this.strop.style.opacity = '1';
      this.strop.style.transform = `translate3d(0, ${(e * this.hk - this.hs / 2).toFixed(1)}px, 0)`;
      const t = D.sceny[n].licznik ?? ''; if (this.kota.textContent !== t) this.kota.textContent = t;
    },
    /** Poziomica: przy szybkim przewijaniu przechyla się, a bąbel ucieka w górę pochylenia; po zatrzymaniu wraca. */
    ruch(kat) {
      this.poz.style.transform = Math.abs(kat) < 0.05 ? '' : `rotate(${kat.toFixed(2)}deg)`;
      this.babel.style.transform = Math.abs(kat) < 0.05 ? '' : `translateX(${(-kat * 2.6).toFixed(1)}px)`;
    },
  },
  /* Urzędy: datownik nad sceną kręci taśmami z datą, opada na środek kadru i przybija; scena ugina się, a następna
     wyłania się z odcisku w kształcie znaku-arkady z postrzępionym brzegiem tuszu. Mały odcisk leci do paszportu. */
  datownik: {
    wlasnyLicznik: true,
    init() {
      const czesci = D.sceny.map((s) => String(s.krotko ?? s.licznik ?? '').split(' '));
      const tasma = (k) => `<span class="tasma"><span class="tasma-rolka">${czesci.map((c) => `<span>${esc(c[k] ?? '')}</span>`).join('')}</span></span>`;
      const d = document.createElement('div');
      d.className = 'datownik'; d.setAttribute('aria-hidden', 'true');
      d.innerHTML = `<span class="datownik-raczka"></span><span class="datownik-korpus">${tasma(0)}${tasma(1)}</span><span class="datownik-guma"></span>`;
      ui.append(d);
      efektEl.innerHTML = `<div class="ugniecie"></div>
        <svg class="tusz" viewBox="-60 -45 120 90" aria-hidden="true"><defs><filter id="tusz-brzeg" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter></defs><path d="${ARKADA}" filter="url(#tusz-brzeg)"/></svg>`;
      // mały odcisk leci nad paszportem, więc mieszka w warstwie interfejsu, nie w efekcie pod nim
      const lot = document.createElement('span');
      lot.className = 'odcisk-lot'; lot.setAttribute('aria-hidden', 'true');
      lot.innerHTML = '<span class="odcisk-znak"></span><span class="odcisk-data"></span>';
      ui.append(lot);
      Object.assign(this, { d, rolki: [...d.querySelectorAll('.tasma-rolka')], ugn: efektEl.querySelector('.ugniecie'), tusz: efektEl.querySelector('.tusz'),
        lot, lotData: lot.querySelector('.odcisk-data') });
    },
    mierz() {
      this.kw = efektEl.offsetWidth; this.kh = efektEl.offsetHeight;
      this.lh = this.rolki[0].firstElementChild.offsetHeight;
      // pozycje z układu (offset*), nie z getBoundingClientRect – te uwzględniają bieżące przesunięcie datownika
      this.dy = this.kh / 2 - (this.d.offsetTop + this.d.offsetHeight) + 6; // gumą w środek kadru
      this.s0 = (this.d.offsetWidth * 1.3) / 100; // odcisk wielkości stopki datownika (arkada ma 100 jednostek szerokości)
      this.smax = Math.max(this.kw / 100, this.kh / 2 / 20.5) * 1.12;
      const rp = przyp.getBoundingClientRect();
      this.cele = [...postep.querySelectorAll('[data-do]')].map((b) => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2 - rp.left, r.top + r.height / 2 - rp.top]; });
    },
    para(baza, nast) {
      if (nast >= 0) { warstwy[nast].kadr.style.clipPath = 'inset(50%)'; this.lotData.textContent = D.sceny[nast].krotko ?? D.sceny[nast].licznik ?? ''; }
      this.tusz.style.opacity = '0'; this.lot.style.opacity = '0'; this.ugn.style.opacity = '0';
    },
    klatka(A, B, e) {
      const baza = +A.el.dataset.i, rolka = B ? gladko(ogranicz(e / 0.3)) : 0;
      for (const x of this.rolki) x.style.transform = `translate3d(0, ${(-(baza + rolka) * this.lh).toFixed(1)}px, 0)`;
      if (!B) { this.d.style.transform = ''; A.kadr.style.transform = ''; return; }
      // datownik opada (0,22–0,48), przybija, wraca na miejsce (0,5–0,74)
      const dol = e < 0.48 ? ogranicz((e - 0.22) / 0.26) ** 2 : 1 - gladko(ogranicz((e - 0.5) / 0.24));
      this.d.style.transform = dol ? `translate3d(0, ${(dol * this.dy).toFixed(1)}px, 0) scale(${(1 + 0.3 * dol).toFixed(3)})` : '';
      const uderz = e > 0.47 && e < 0.63 ? Math.sin((Math.PI * (e - 0.47)) / 0.16) : 0;
      A.kadr.style.transform = uderz ? `scaleY(${(1 - 0.015 * uderz).toFixed(4)})` : '';
      this.ugn.style.opacity = (0.18 * uderz).toFixed(3);
      // następna scena wyłania się z odcisku: arkada rośnie od środka do pełnego kadru
      const u = ogranicz((e - 0.47) / 0.53), s = this.s0 + (this.smax - this.s0) * gladko(u) ** 1.7;
      B.kadr.style.clipPath = u >= 1 ? '' : u <= 0 ? 'inset(50%)' : arkada(this.kw / 2, this.kh / 2, s);
      const t = ogranicz((e - 0.47) / 0.25);
      this.tusz.style.opacity = u > 0 && t < 1 ? (0.6 * (1 - t)).toFixed(3) : '0';
      if (u > 0) this.tusz.style.transform = `translate(-50%, -50%) scale(${(s / 2).toFixed(4)})`; // .tusz: 240 px na 120 jednostek
      // mały odcisk z datą leci do pola paszportu następnej sceny
      const l = ogranicz((e - 0.56) / 0.34), cel = this.cele[+B.el.dataset.i];
      this.lot.style.opacity = l > 0 && l < 1 ? (l < 0.85 ? 1 : (1 - l) / 0.15).toFixed(3) : '0';
      if (l > 0 && cel) { const g = gladko(l); this.lot.style.transform = `translate(-50%, -50%) translate(${((cel[0] - this.kw / 2) * g).toFixed(1)}px, ${((cel[1] - this.kh / 2) * g).toFixed(1)}px) scale(${(1.2 - 0.75 * g).toFixed(3)}) rotate(${(-8 * g).toFixed(1)}deg)`; }
    },
    /** karty wysuwają się spod datownika; w oknie „Pokaż wszystko” obracają się jak pocztówki na stojaku */
    wlot: (n) => [[{ transform: 'translateY(-44px) scale(.92)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 440, delay: 60 + n * 45, easing: 'cubic-bezier(.2, .9, .25, 1)', fill: 'backwards' }],
    rozsyp: ({ n }) => [[{ transform: 'perspective(900px) rotateY(-80deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, delay: n * 40, easing: 'cubic-bezier(.2, .9, .25, 1)', fill: 'backwards' }],
  },
  /* Konferencje: identyfikator na smyczy obraca się (rotateY), na odwrocie czeka rola następnej sceny; okienko karty
     rośnie do pełnego ekranu i odsłania scenę. Smycz zmienia kolor na kolor przepustki, przy szybkim przewijaniu się buja. */
  identyfikator: {
    wlasnyLicznik: true,
    init() {
      const s = document.createElement('div');
      s.className = 'smycz'; s.setAttribute('aria-hidden', 'true');
      s.innerHTML = '<span class="smycz-tasma"></span><span class="smycz-tasma smycz-nast"></span><span class="smycz-zaczep"></span><span class="id-obrot"><span class="id-strona id-przod"></span><span class="id-strona id-tyl"></span></span>';
      ui.append(s);
      Object.assign(this, { s, tasma: s.querySelector('.smycz-tasma'), nastT: s.querySelector('.smycz-nast'), obrot: s.querySelector('.id-obrot'), przod: s.querySelector('.id-przod'), tyl: s.querySelector('.id-tyl') });
    },
    strona(el, k) {
      const sc = D.sceny[k];
      el.style.setProperty('--s-kolor', sc.kolor ?? 'var(--b-akcent)');
      el.innerHTML = `<span class="id-pasek"><span class="id-otwor"></span></span><span class="id-znak"></span><span class="id-rola">${esc(sc.tytul)}</span><span class="id-godzina liczba">${esc(sc.licznik ?? '')}</span>`;
    },
    mierz() {
      // przycinamy kadr następnej sceny, więc liczymy w jego układzie: kadr widocznej sceny ma te same wymiary i położenie
      const kd = przyp.querySelector('.odslona.widoczna .kadr') ?? warstwy[0].kadr, rk = kd.getBoundingClientRect(), ru = ui.getBoundingClientRect();
      this.kw = kd.offsetWidth; this.kh = kd.offsetHeight;
      // okienko karty: offset* (bez obrotu i bujania) + przesunięcie warstwy interfejsu względem kadru
      this.okno = { l: ru.left - rk.left + this.s.offsetLeft + this.obrot.offsetLeft, t: ru.top - rk.top + this.s.offsetTop + this.obrot.offsetTop, w: this.obrot.offsetWidth, h: this.obrot.offsetHeight };
    },
    para(baza, nast) {
      this.strona(this.przod, baza);
      this.tasma.style.setProperty('--s-kolor', D.sceny[baza].kolor ?? 'var(--b-akcent)');
      if (nast >= 0) { this.strona(this.tyl, nast); this.nastT.style.setProperty('--s-kolor', D.sceny[nast].kolor ?? 'var(--b-akcent)'); warstwy[nast].kadr.style.clipPath = 'inset(50%)'; }
      this.nastT.style.opacity = '0';
    },
    klatka(A, B, e) {
      const k = B ? gladko(ogranicz(e / 0.5)) * 180 : 0;
      this.obrot.style.transform = k ? `rotateY(${k.toFixed(1)}deg)` : '';
      if (!B) return;
      this.nastT.style.opacity = ogranicz((e - 0.1) / 0.35).toFixed(3);
      // okienko karty rośnie do pełnego kadru
      const u = gladko(ogranicz((e - 0.4) / 0.6)), o = this.okno, z = 1 - u;
      B.kadr.style.clipPath = u >= 1 ? '' : u <= 0 ? 'inset(50%)'
        : `inset(${(o.t * z).toFixed(1)}px ${((this.kw - o.l - o.w) * z).toFixed(1)}px ${((this.kh - o.t - o.h) * z).toFixed(1)}px ${(o.l * z).toFixed(1)}px round ${(10 * z).toFixed(1)}px)`;
    },
    ruch(kat) { this.s.style.transform = Math.abs(kat) < 0.05 ? '' : `rotate(${(-kat * 0.9).toFixed(2)}deg)`; },
    /** karty paska wysuwają się jak z drukarki identyfikatorów; w oknie wysypują się z dołu, z torby */
    wlot: (n) => [[{ transform: 'translateY(-22px)', clipPath: 'inset(0 0 100% 0)', opacity: 0 }, { transform: 'none', clipPath: 'inset(0 0 0 0)', opacity: 1 }],
      { duration: 480, delay: 60 + n * 55, easing: 'cubic-bezier(.2, .9, .25, 1)', fill: 'backwards' }],
    rozsyp: ({ n, ile, doDolu }) => [[{ transform: `translateY(${doDolu}px) scale(.4) rotate(${(n - ile / 2) * 4}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }],
      { duration: 600, delay: n * 30, easing: 'cubic-bezier(.2, .9, .25, 1)', fill: 'backwards' }],
  },
  /* Szkoły: kartka odrywa się od perforacji po lewej i odlatuje w górę w prawo (telefon: w górę); pod nią następna
     scena przykryta liniaturą swojego zeszytu, która blednie. Postęp = czerwony margines z numerami kartek (CSS). */
  kartka: {
    wlasnyLicznik: true,
    init() {
      warstwy.forEach((w) => {
        const l = document.createElement('span');
        l.className = 'liniatura'; l.setAttribute('aria-hidden', 'true');
        w.kadr.append(l); w.lin = l;
      });
      // poszarpana lewa krawędź: ząbki co 2,5% wysokości, głębokość 3–11 px (stałe, bez losowania w każdej klatce)
      const p = ['100% 0', '100% 100%'];
      for (let k = 40; k >= 0; k--) p.push(`${3 + ((k * 7) % 9)}px ${(k * 2.5).toFixed(1)}%`);
      this.brzeg = `polygon(${p.join(', ')})`;
    },
    mierz() { this.tel = telefon.matches; },
    para(baza, nast) {
      warstwy.forEach((w) => { w.lin.style.opacity = ''; w.kadr.style.transformOrigin = ''; });
      if (nast >= 0) { warstwy[nast].lin.style.opacity = '1'; warstwy[baza].kadr.style.transformOrigin = this.tel ? '50% 0' : '100% 0'; }
    },
    klatka(A, B, e) {
      if (!B) return;
      const u = gladko(ogranicz(e / 0.8)), { vw, vh } = geo;
      A.kadr.style.clipPath = this.brzeg;
      A.kadr.style.transform = this.tel
        ? `translate3d(${(u * 0.08 * vw).toFixed(1)}px, ${(-u * 1.05 * vh).toFixed(1)}px, 0) rotate(${(u * 7).toFixed(2)}deg)`
        : `perspective(1600px) translate3d(${(u * 0.5 * vw).toFixed(1)}px, ${(-u * 0.95 * vh).toFixed(1)}px, 0) rotateZ(${(-u * 12).toFixed(2)}deg) rotateY(${(-u * 32).toFixed(2)}deg)`;
      A.kadr.style.opacity = (1 - ogranicz((e - 0.62) / 0.2)).toFixed(3);
      B.lin.style.opacity = (1 - ogranicz((e - 0.5) / 0.3)).toFixed(3); // liniatura blednie, gdy kartka już zeszła
    },
    /** karty paska przyklejają się jak karteczki: spadają z góry z lekkim odbiciem (kąt ±3° daje CSS) */
    wlot: (n) => [[{ transform: 'translateY(-26px) scale(1.06)', opacity: 0 }, { transform: 'translateY(3px)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }],
      { duration: 460, delay: 60 + n * 50, easing: 'cubic-bezier(.3, .8, .3, 1)', fill: 'backwards' }],
  },

  /* Gastronomia: z drukarki u góry drukuje się bon następnej sceny (adres + pozycje), a scena odsłania się od góry
     razem z nim; potem bon się odrywa i leci na swój zaczep na stalowej szynie (postęp scen, CSS). */
  bon: {
    wlasnyLicznik: true,
    init() {
      const d = document.createElement('div');
      d.className = 'drukarka'; d.setAttribute('aria-hidden', 'true');
      d.innerHTML = '<span class="drukarka-obudowa"></span><span class="bon"><span class="bon-glowa"></span><span class="bon-pozycje"></span></span>';
      ui.append(d);
      Object.assign(this, { bon: d.querySelector('.bon'), glowa: d.querySelector('.bon-glowa'), poz: d.querySelector('.bon-pozycje'), zaczepy: [...postep.querySelectorAll('[data-do]')] });
    },
    mierz() { this.h = this.bon.offsetHeight; },
    para(baza, nast) {
      this.zaczepy.forEach((x) => { x.style.opacity = ''; });
      Object.assign(this.bon.style, { transform: '', clipPath: 'inset(0 0 100% 0)', opacity: '' });
      if (nast < 0) return;
      const sc = D.sceny[nast];
      this.glowa.textContent = sc.tytul;
      this.poz.innerHTML = sc.produkty.slice(0, 6).map((p) => `<span>1 × ${esc(p.nazwa)}</span>`).join('') + (sc.produkty.length > 6 ? `<span class="bon-wiecej">i jeszcze ${sc.produkty.length - 6}</span>` : '');
      this.h = this.bon.offsetHeight;
      warstwy[nast].kadr.style.clipPath = 'inset(0 0 100% 0)';
      // cel lotu: zaczep tej sceny na szynie; bon zawieszony za górną krawędź (transform-origin 50% 0)
      const t = this.zaczepy[nast], rb = this.bon.getBoundingClientRect(), rt = t?.getBoundingClientRect();
      this.cel = rt?.width ? { x: rt.left + rt.width / 2 - (rb.left + rb.width / 2), y: rt.top - rb.top, s: Math.min(1, rt.width / rb.width) } : null;
      if (this.cel) t.style.opacity = '0';
    },
    klatka(A, B, e) {
      if (!B) return;
      // druk: bon wysuwa się wiersz po wierszu, scena odsłania się od góry w tym samym tempie
      const druk = gladko(ogranicz(e / 0.62)), lot = gladko(ogranicz((e - 0.7) / 0.3)), h = this.h;
      B.kadr.style.clipPath = druk >= 1 ? '' : `inset(0 0 ${((1 - druk) * 100).toFixed(2)}% 0)`;
      if (!lot) {
        this.bon.style.clipPath = `inset(0 0 ${((1 - druk) * h).toFixed(1)}px 0)`;
        this.bon.style.transform = '';
        this.bon.style.opacity = '';
        this.bon.style.zIndex = ''; // drukuje się spod obudowy drukarki
        return;
      }
      // oderwany: podskok i lot na zaczep szyny; na końcu bon gaśnie, a zaczep pokazuje jego miniaturę
      const c = this.cel ?? { x: 0, y: -h, s: 0.3 }, luk = Math.sin(Math.PI * lot);
      this.bon.style.clipPath = '';
      this.bon.style.zIndex = '2'; // oderwany leci nad drukarką
      this.bon.style.transform = `translate3d(${(c.x * lot).toFixed(1)}px, ${(c.y * lot - 36 * luk).toFixed(1)}px, 0) scale(${(1 + (c.s - 1) * lot).toFixed(3)}) rotate(${(-7 * luk).toFixed(2)}deg)`;
      this.bon.style.opacity = (1 - ogranicz((lot - 0.85) / 0.15)).toFixed(3);
      const t = this.cel && this.zaczepy[warstwy.indexOf(B)]; if (t) t.style.opacity = ogranicz((lot - 0.85) / 0.15).toFixed(3);
    },
    ruch(kat) { postep.style.setProperty('--kolys', `${(-kat * 0.8).toFixed(2)}deg`); },
    /** karty paska dopisują się jak pozycje bonu: wiersz po wierszu, skokami drukarki */
    wlot: (n) => [[{ clipPath: 'inset(0 0 100% 0)', opacity: 0 }, { clipPath: 'inset(0 0 0 0)', opacity: 1 }],
      { duration: 360, delay: 80 + n * 70, easing: 'steps(5, end)', fill: 'backwards' }],
  },

  /* Finanse: pokrętło szyfru obraca się z rolką i z „kliknięciem” staje na numerze skrytki; scena cofa się do skrytki
     w ścianie depozytowej, drzwiczki się zamykają, kamera jedzie wzdłuż ściany, drzwiczki następnej skrytki się
     otwierają i scena rośnie do pełnego kadru. Pod sceną, nad sklepem: okrągłe drzwi skarbca otwierają się raz. */
  szyfr: {
    wlasnyLicznik: true,
    S: 0.3, // skrytka = 30% kadru
    init() {
      const t = document.createElement('div');
      t.className = 'tarcza'; t.setAttribute('aria-hidden', 'true');
      t.innerHTML = '<span class="tarcza-pokretlo"><span class="tarcza-galka"></span></span><span class="tarcza-znacznik"></span><span class="tarcza-okienko liczba"></span>';
      ui.append(t);
      const s = document.createElement('div');
      s.className = 'sciana-skrytek'; s.setAttribute('aria-hidden', 'true');
      przyp.prepend(s);
      Object.assign(this, { pok: t.querySelector('.tarcza-pokretlo'), okn: t.querySelector('.tarcza-okienko'), sciana: s });
      warstwy.forEach((w, k) => {
        const d = document.createElement('span');
        d.className = 'drzwiczki'; d.setAttribute('aria-hidden', 'true');
        d.innerHTML = `<span class="drzwiczki-tabliczka liczba">${esc(D.sceny[k].krotko ?? D.sceny[k].licznik ?? String(k + 1))}</span><span class="drzwiczki-zamek"></span>`;
        w.kadr.append(d); w.drz = d;
      });
      // kąty pokrętła na postojach: numer skrytki pod znacznikiem (60 działek), kierunek na zmianę jak przy szyfrze
      const nr = D.sceny.map((sc, k) => Number(/\d+/.exec(sc.krotko ?? sc.licznik ?? '')?.[0] ?? k * 7) % 60);
      this.kat = [-nr[0] * 6];
      for (let k = 1; k < N; k++) {
        const kier = k % 2 ? 1 : -1, prev = this.kat[k - 1];
        const krok = (((((-nr[k] * 6) - prev) * kier) % 360) + 360) % 360 || 360;
        this.kat.push(prev + kier * krok);
      }
      const sklep = document.querySelector('.sklep-branzy');
      if (sklep) {
        const sk = document.createElement('div');
        sk.className = 'skarbiec'; sk.setAttribute('aria-hidden', 'true');
        sk.innerHTML = '<span class="skarbiec-wnetrze"><span class="skarbiec-znak"></span></span><span class="skarbiec-drzwi">'
          + Array.from({ length: 8 }, (_, k) => `<span class="rygiel" style="--r:${k}"></span>`).join('') + '<span class="skarbiec-kolo"></span></span>';
        sklep.prepend(sk);
        new IntersectionObserver(([w], o) => { if (w.isIntersecting) { sk.classList.add('otwarty'); o.disconnect(); } }, { threshold: 0.55 }).observe(sk);
      }
    },
    mierz() {
      const kd = przyp.querySelector('.odslona.widoczna .kadr') ?? warstwy[0].kadr;
      const kw = kd.offsetWidth, kh = kd.offsetHeight, S = this.S, bw = kw * S, bh = kh * S, przerwa = Math.max(14, kw * 0.025);
      this.dx = bw + przerwa;
      const dy = bh + przerwa, st = this.sciana.style;
      // ściana skrytek: skrytka na środku kadru wypada dokładnie w siatce (ściana jest szersza o jedną skrytkę z każdej strony)
      st.setProperty('--skr-dx', `${this.dx.toFixed(1)}px`); st.setProperty('--skr-dy', `${dy.toFixed(1)}px`);
      st.setProperty('--skr-bw', `${bw.toFixed(1)}px`); st.setProperty('--skr-bh', `${bh.toFixed(1)}px`);
      st.setProperty('--skr-x', `${((this.dx + kw / 2 - bw / 2) % this.dx).toFixed(1)}px`);
      st.setProperty('--skr-y', `${((kh / 2 - bh / 2) % dy).toFixed(1)}px`);
    },
    para(baza, nast) {
      warstwy.forEach((w) => { w.drz.style.transform = ''; w.drz.style.visibility = ''; w.kadr.style.transformOrigin = ''; });
      this.sciana.style.transform = '';
      if (nast < 0) return;
      for (const k of [baza, nast]) { warstwy[k].kadr.style.transformOrigin = '50% 50%'; warstwy[k].drz.style.visibility = 'visible'; }
    },
    klatka(A, B, e) {
      const b = warstwy.indexOf(A), S = this.S;
      // pokrętło: obrót do 0,8 przejścia, potem odbicie o 3° i powrót („kliknięcie” zapadki)
      let kat = this.kat[b];
      if (B) {
        const k1 = this.kat[b + 1], kier = Math.sign(k1 - kat) || 1;
        kat += (k1 - kat) * gladko(ogranicz(e / 0.8)) + kier * 3 * Math.sin(Math.PI * ogranicz((e - 0.8) / 0.2));
      }
      this.pok.style.transform = `rotate(${kat.toFixed(2)}deg)`;
      const pod = String((((Math.round(-kat / 6) % 60) + 60) % 60));
      if (this.okn.textContent !== pod) this.okn.textContent = pod;
      if (!B) return;
      const out = gladko(ogranicz(e / 0.28)), jazda = gladko(ogranicz((e - 0.3) / 0.3)), wejscie = gladko(ogranicz((e - 0.7) / 0.3));
      A.kadr.style.transform = `translate3d(${(-this.dx * jazda).toFixed(1)}px, 0, 0) scale(${(1 + (S - 1) * out).toFixed(4)})`;
      B.kadr.style.transform = `translate3d(${(this.dx * (1 - jazda)).toFixed(1)}px, 0, 0) scale(${(S + (1 - S) * wejscie).toFixed(4)})`;
      B.kadr.style.opacity = ogranicz((e - 0.2) / 0.08).toFixed(3); // następna skrytka pojawia się, gdy bieżąca już się cofnęła
      this.sciana.style.transform = `translate3d(${(-this.dx * jazda).toFixed(1)}px, 0, 0)`;
      // drzwiczki: bieżąca skrytka zamyka się, gdy już jest w ścianie; następna otwiera się przed wyjściem sceny
      const zamkniecie = gladko(ogranicz((e - 0.16) / 0.14)), otwarcie = gladko(ogranicz((e - 0.6) / 0.12));
      A.drz.style.transform = `perspective(1800px) rotateY(${(-100 * (1 - zamkniecie)).toFixed(1)}deg)`;
      B.drz.style.transform = `perspective(1800px) rotateY(${(-100 * otwarcie).toFixed(1)}deg)`;
    },
    /** karty paska wysuwają się z boku jak szuflady skrytek; w oknie „Pokaż wszystko” idą z dołu jak wyciąg z drukarki */
    wlot: (n) => [[{ transform: 'translateX(28px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: 60 + n * 45, easing: 'cubic-bezier(.2, .9, .25, 1)', fill: 'backwards' }],
    rozsyp: ({ n, doDolu }) => [[{ transform: `translateY(${doDolu}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }],
      { duration: 520, delay: n * 26, easing: 'cubic-bezier(.2, .9, .25, 1)', fill: 'backwards' }],
  },

  /* Sport: wstawka realizatora. Proporczyk klubu wjeżdża z lewej, rośnie i skręca się na drążku, na moment zakrywa kadr
     bordową płachtą (wtedy podmiana scen), a odjeżdżając w prawo odsłania następną. Tablica wyników w rogu
     („Odzież n : m Gadżety”, ze scenariusza; na ostatniej scenie cały sezon) przestawia cyfry jak klapki.
     Powtórka: przycisk albo dwuklik na kadrze – wolny najazd 1 → 1,25 i powrót. */
  proporczyk: {
    wlasnyLicznik: true,
    init() {
      efektEl.innerHTML = '<div class="wstawka"><span class="wstawka-drazek"></span><span class="wstawka-plachta"><span class="wstawka-cien"></span></span></div>';
      this.w = efektEl.firstElementChild; this.cien = this.w.querySelector('.wstawka-cien');
      const ile = (l) => { const o = l.filter((p) => p.typ === 'odziez').length; return [o, l.length - o]; };
      this.wyniki = D.sceny.map((s, k) => ile(k === N - 1 ? D.sceny.flatMap((x) => x.produkty) : s.produkty));
      this.podpisy = D.sceny.map((s, k) => (k === N - 1 ? 'Cały sezon' : s.licznik ?? ''));
      const t = document.createElement('div');
      t.className = 'tablica'; t.setAttribute('aria-hidden', 'true');
      t.title = 'Ile ubrań i ile gadżetów gra w tej scenie. Na ostatniej scenie: cały sezon.';
      t.innerHTML = '<span class="tablica-druzyna" data-typ="odziez"><span class="tablica-barwa"></span><span class="tablica-nazwa">Odzież</span></span>'
        + '<span class="tablica-wynik"><span class="klapka liczba"></span><span class="tablica-dwukropek">:</span><span class="klapka liczba"></span></span>'
        + '<span class="tablica-druzyna" data-typ="gadzet"><span class="tablica-nazwa">Gadżety</span><span class="tablica-barwa"></span></span>'
        + '<span class="tablica-sekcja"></span><span class="tablica-powtorka">Powtórka</span>';
      ui.append(t);
      Object.assign(this, { tab: t, klapki: [...t.querySelectorAll('.klapka')], etyk: t.querySelector('.tablica-sekcja'), powt: t.querySelector('.tablica-powtorka'), pokazana: -1 });
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'powtorka'; b.setAttribute('aria-label', 'Powtórka: wolny najazd na scenę');
      b.innerHTML = '<svg class="ikona" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 3.5v4h4"/></svg><span class="powtorka-napis">Powtórka</span>';
      sekcja.querySelector('.akcje-scen').prepend(b);
      b.addEventListener('click', () => this.powtorka());
      przyp.addEventListener('dblclick', (e) => { if (e.target.closest('.kadr') && !e.target.closest('.punkt')) this.powtorka(); });
    },
    mierz() {
      // wymiary kadru (efekt ma jego wielkość); płachta na szczycie: trójkąt 1 : 1,4 z wierzchołkiem w dół zakrywa cały kadr
      const kw = efektEl.offsetWidth, kh = efektEl.offsetHeight, w0 = Math.max(56, 0.2 * kh), Wc = 1.1 * kw + 0.8 * kh;
      Object.assign(this, { kw, kh, w0, S: Wc / w0, yS: -0.05 * Wc - 0.04 * kh });
      this.w.style.width = w0 + 'px'; this.w.style.marginLeft = -w0 / 2 + 'px';
    },
    para(baza, nast) { this.w.style.visibility = 'hidden'; this.w.style.transform = ''; },
    tablica(k) {
      if (k === this.pokazana) return;
      const zmiana = this.pokazana >= 0;
      this.wyniki[k].forEach((v, j) => {
        const el = this.klapki[j]; if (el.textContent === String(v)) return;
        el.textContent = v;
        if (zmiana) el.animate([{ transform: 'perspective(160px) rotateX(-90deg)' }, { transform: 'perspective(160px) rotateX(14deg)', offset: 0.7 }, { transform: 'none' }], { duration: 340, delay: j * 70, easing: 'ease-out', fill: 'backwards' });
      });
      const p = this.podpisy[k];
      if (this.etyk.textContent !== p) {
        this.etyk.textContent = p;
        if (zmiana) this.etyk.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 320, easing: 'cubic-bezier(.2, .9, .25, 1)' });
      }
      this.tab.classList.toggle('sezon', k === N - 1);
      this.pokazana = k;
    },
    klatka(A, B, e, f, n) {
      this.tablica(B && e >= 0.5 ? n : warstwy.indexOf(A));
      if (!B) return;
      const { kw, kh, w0, S, yS } = this;
      let x, y, s, ry, rz;
      if (e < 0.5) { // wjazd z lewej: rośnie wykładniczo, skręt na drążku wygasa przy zakryciu kadru
        const u = gladko(e / 0.5);
        x = -w0 + (kw / 2 + w0) * u; y = 0.18 * kh + (yS - 0.18 * kh) * u; s = S ** u;
        ry = 52 * (1 - u) * Math.sin(u * 3 * Math.PI); rz = -10 * (1 - u);
      } else { // odjazd w prawo: lewa krawędź płachty odsłania nową scenę po skosie
        const v = gladko((e - 0.5) / 0.5);
        s = S * (1 - 0.3 * v); x = kw / 2 + v * (kw / 2 + 0.6 * w0 * s + 24); y = yS;
        ry = -18 * Math.sin(Math.PI * v); rz = 4 * v;
      }
      this.w.style.visibility = e > 0.01 && e < 0.995 ? 'visible' : 'hidden';
      this.w.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) perspective(${(4 * w0 * s).toFixed(0)}px) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${s.toFixed(4)})`;
      this.cien.style.opacity = Math.min(0.6, Math.abs(ry) / 70).toFixed(3);
      // przy e = 0,5 kadr jest zakryty: wtedy podmiana scen; stara scena lekko najeżdża, nowa osiada
      const pod = e >= 0.5;
      B.kadr.style.opacity = pod ? '1' : '0';
      A.kadr.style.transform = pod ? '' : `scale(${(1 + 0.05 * gladko(e / 0.5)).toFixed(4)})`;
      B.kadr.style.transform = pod ? `scale(${(1 + 0.06 * (1 - gladko((e - 0.5) / 0.5))).toFixed(4)})` : '';
    },
    powtorka() {
      const ob = przyp.querySelector('.odslona.aktywna .obraz'); if (!ob || this.gra) return;
      this.gra = true; zamknijKarte();
      const t = (k) => ({ transform: `translate(-50%, -50%) scale(${k})`, easing: 'ease-in-out' });
      ob.animate([t(1), t(1.25), t(1)], { duration: 2400 }).finished.finally(() => { this.gra = false; });
      this.powt.animate([{ opacity: 0, transform: 'translateX(-8px)' }, { opacity: 1, transform: 'none', offset: 0.08 }, { opacity: 1, transform: 'none', offset: 0.92 }, { opacity: 0, transform: 'none' }], { duration: 2400 });
    },
    /** karty paska wchodzą jak grafika telewizyjna: wycięcie od lewej, jedna po drugiej */
    wlot: (n) => [[{ clipPath: 'inset(0 100% 0 0)', transform: 'translateX(-14px)' }, { clipPath: 'inset(0 0 0 0)', transform: 'none' }],
      { duration: 360, delay: 60 + n * 45, easing: 'cubic-bezier(.2, .9, .25, 1)', fill: 'backwards' }],
    /** w oknie składu karty wybiegają na boisko po kolei, jak drużyna z tunelu (linie kart przewijają się w bok, więc krótki skok) */
    rozsyp: ({ n }) => [[{ transform: 'translateY(36px) scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }],
      { duration: 420, delay: n * 45, easing: 'cubic-bezier(.2, .9, .25, 1)', fill: 'backwards' }],
    /** „Rozstaw skład”: karty w dwóch liniach na boisku – odzież i gadżety – z numerami jak na planszy wyjściowej jedenastki */
    wszystko(o) {
      const ul = o.querySelector('.ws-karty'), karty = [...ul.children], boisko = document.createElement('div');
      boisko.className = 'boisko';
      karty.forEach((k, j) => k.insertAdjacentHTML('afterbegin', `<span class="sklad-numer liczba" aria-hidden="true">${j + 1}</span>`));
      for (const [t, nazwa] of [['odziez', 'Odzież'], ['gadzet', 'Gadżety']]) {
        const moje = karty.filter((k) => k.dataset.typ === t); if (!moje.length) continue;
        const sl = document.createElement('section');
        sl.className = 'boisko-linia'; sl.dataset.typ = t;
        sl.innerHTML = `<h3 class="boisko-nazwa">${nazwa} <span class="liczba">${moje.length}</span></h3><ul class="ws-karty"></ul>`;
        sl.lastElementChild.append(...moje); boisko.append(sl);
      }
      ul.replaceWith(boisko);
    },
  },

  przenikanie: {
    init() {}, mierz() {},
    klatka(A, B, e) {
      A.kadr.style.transform = B ? `scale(${(1 + 0.04 * e).toFixed(4)})` : '';
      if (B) B.kadr.style.opacity = e.toFixed(3);
    },
  },
};
const przejscie = PRZEJSCIA[M.przejscie] ?? PRZEJSCIA.przenikanie;
const warstwy = sceny.map((el) => ({ el, kadr: el.querySelector('.kadr'), zajawka: el.querySelector('.zajawka') }));

function mierz() {
  // opis sceny: najwyższy ze wszystkich, żeby pas pod sceną nie skakał przy zmianie sceny
  przyp.classList.add('mierz');
  const h = Math.max(...sceny.map((s) => s.querySelector('.odslona-opis').offsetHeight));
  przyp.classList.remove('mierz');
  przyp.style.setProperty('--opis-h', Math.ceil(h) + 'px');
  const r = sekcja.getBoundingClientRect();
  geo = { top: r.top + scrollY, zakres: Math.max(1, sekcja.offsetHeight - przyp.offsetHeight), vh: przyp.offsetHeight, vw: przyp.offsetWidth };
  przyp.classList.add('mierz');
  document.documentElement.style.setProperty('--deck-h-strony', `${przyp.offsetHeight - sceny[0].querySelector('.kadr').offsetHeight}px`);
  ukryjPozaKadrem();
  przyp.classList.remove('mierz');
  przejscie.mierz?.();
}

function klatka() {
  zaplanowane = false;
  const y = scrollY, f = ogranicz((y - geo.top) / geo.zakres) * (N - 1);
  const i = Math.min(Math.floor(f), N - 2), t = f - i;
  let e = gladko(ogranicz((t - OKNO[0]) / (OKNO[1] - OKNO[0]))), baza = i, nast = -1;
  if (e >= 1) { baza = i + 1; e = 0; } else if (e > 0) nast = i + 1;
  const akt = nast >= 0 && e >= 0.5 ? nast : baza;

  const klucz = `${baza}|${nast}`;
  if (klucz !== para) {
    warstwy.forEach((w, k) => {
      const widac = k === baza || k === nast;
      w.el.classList.toggle('widoczna', widac);
      w.el.classList.toggle('nastepna', k === nast);
      w.el.classList.toggle('daleko', !widac && (k < baza - 1 || k > baza + KOLEJNE_ZE_ZDJECIEM));
      w.kadr.style.transform = ''; w.kadr.style.clipPath = ''; w.kadr.style.opacity = ''; // stan warstw ustawia od nowa przejscie.klatka
      if (w.zajawka && k !== baza) w.zajawka.style.opacity = '';
    });
    przejscie.para?.(baza, nast);
    para = klucz;
  }
  if (akt !== aktywna) {
    warstwy.forEach((w, k) => w.el.classList.toggle('aktywna', k === akt));
    postep.querySelectorAll('[data-do]').forEach((b, k) => { b.toggleAttribute('aria-current', k === akt); if (k === akt) b.setAttribute('aria-current', 'step'); b.classList.toggle('minieta', k <= akt); });
    if (aktywna >= 0) wlot(warstwy[akt].el);
    aktywna = akt;
    zamknijKarte();
  }
  przejscie.klatka(warstwy[baza], nast >= 0 ? warstwy[nast] : null, e, f, nast);
  const zaj = warstwy[baza].zajawka; if (zaj) zaj.style.opacity = nast >= 0 ? Math.sin(Math.PI * e).toFixed(3) : '0';
  if (!przejscie.wlasnyLicznik) { const napis = napisLicznika(baza, nast, e); if (licznikDuzy.textContent !== napis) licznikDuzy.textContent = napis; }
  postep.style.setProperty('--p', (f / Math.max(1, N - 1)).toFixed(4));

  const w = ogranicz(f / 0.28);
  if (w < 1 || wstepWidac) {
    wstep.style.opacity = (1 - w).toFixed(3);
    wstep.style.transform = w ? `translate3d(0, ${(-28 * w).toFixed(1)}px, 0)` : '';
    wstep.classList.toggle('zniknal', w >= 1); wstepWidac = w < 1;
  }

  if (przejscie.ruch) {
    const v = y - ostatnieY; ostatnieY = y;
    przechyl += (ogranicz(v * 0.09, -9, 9) - przechyl) * 0.22;
    przejscie.ruch(przechyl);
    if (Math.abs(przechyl) > 0.05) plan();
  }
}
const plan = () => { if (!zaplanowane) { zaplanowane = true; requestAnimationFrame(klatka); } };

/** Gdy scena przychodzi: opis wjeżdża, karty paska wchodzą po swojemu (hak wlot przejścia, domyślnie z głębi). */
function wlot(el) {
  el.querySelector('.odslona-opis').animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'ease-out' });
  [...el.querySelectorAll('.mini')].slice(0, 8).forEach((k, n) => k.animate(...(przejscie.wlot ?? WLOT_Z_GLEBI)(n)));
}

/** Skok do sceny k (przyciski postępu): na środek postoju tej sceny, potem fokus na jej tytule. */
function przewinDo(k) {
  const tytul = sceny[k].querySelector('.opis-tytul');
  if (!RUCH) { sceny[k].scrollIntoView(); tytul.focus({ preventScroll: true }); return; }
  const fk = k === 0 ? 0 : k === N - 1 ? N - 1 : k + (OKNO[0] + OKNO[1] - 1) / 2;
  scrollTo({ top: geo.top + (fk / Math.max(1, N - 1)) * geo.zakres, behavior: 'smooth' });
  const fokus = () => tytul.focus({ preventScroll: true });
  if ('onscrollend' in window) addEventListener('scrollend', fokus, { once: true }); else setTimeout(fokus, 900);
}

if (RUCH && N > 1) {
  przejscie.init?.();
  if (przejscie.wlasnyLicznik) licznikDuzy.hidden = true;
  mierz();
  klatka();
  addEventListener('scroll', plan, { passive: true });
  new ResizeObserver(() => { mierz(); zamknijKarte(); plan(); }).observe(przyp);
  document.fonts?.ready.then(() => { mierz(); plan(); });
  // widżet listy nad pasem produktów, póki scena jest na ekranie
  new IntersectionObserver(([w]) => widzet.classList.toggle('nad-scena', w.isIntersecting && w.intersectionRatio > 0.9), { threshold: [0, 0.9, 1] }).observe(przyp);
} else {
  ukryjPozaKadrem();
  addEventListener('resize', ukryjPozaKadrem);
}
rysujListe();

/* ── Sekcje sklepu: filtry i „Pokaż więcej” ──────────────────────────────
   Pierwsze karty stoją w HTML (treść dla wyszukiwarek). Pełna lista bloku z polami filtrów przychodzi
   z dane/branze/<id>-produkty.json; filtry to ten sam silnik i te same klasy co w katalogu (assets/filtry.js),
   bez „Branża” i „Oznaczenie produktu”. Filtry liczą na wszystkich produktach bloku, wynik zastępuje ścianę,
   „Pokaż więcej” dokłada kolejne z wyniku. Gadżety i odzież mają niezależne filtry. */
const KROK = 24;
let migawki = null;
/** Plik migawek jest odchudzony (generator): ceny przy progach jako lista, grupy kolorów z barw wariantów – tu wracają do postaci z katalogu. */
function rozwin(j) {
  for (const k of ['gadzety', 'odziez']) for (const p of j[k] ?? []) {
    if (Array.isArray(p.ceny)) p.ceny = Object.fromEntries(j.progi.map((n, i) => [n, p.ceny[i]]));
    p.grupy ??= grupyZBarw(p.warianty);
  }
  return j;
}
const wczytajMigawki = () => (migawki ??= fetch(`dane/branze/${D.id}-produkty.json`).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(rozwin)
  .catch((e) => { migawki = null; throw e; }));
const bloki = {};
const kafel = (b) => (p) => probka(p, undefined, true, b.F.cenaPrzy(p));
const pustyBlok = (k) => pustyWynik(`Usuń jeden z nich albo poszukaj w <a href="${k === 'odziez' ? 'odziez.html' : 'index.html'}#katalog">${k === 'odziez' ? 'całej odzieży' : 'całym katalogu gadżetów'}</a>.`);
/** Ściana bloku od nowa po zmianie filtrów: pierwsza strona wyniku, licznik nad ścianą, „Pokazano” i „Pokaż więcej”. */
function rysujBlok(b) {
  const filtrowane = b.F.filtrowane(), strona = D.sklep[b.k].statycznie;
  b.widac = Math.min(strona, b.wynik.length);
  b.sciana.innerHTML = b.wynik.slice(0, b.widac).map(kafel(b)).join('') || pustyBlok(b.k);
  b.meta.textContent = filtrowane ? napisWyniku(b.wynik.length, b.produkty.length) : b.napis;
  b.stron.innerHTML = b.wynik.length > strona ? `<span class="meta" role="status">Pokazano ${b.widac} z ${b.wynik.length}</span><button type="button" class="przycisk drugi" data-wiecej="${b.k}">Pokaż więcej</button>` : '';
}
function filtryBloku(k, produkty) {
  const sekcja = document.getElementById(k);
  if (bloki[k] || !sekcja?.classList.contains('sekcja-sklepu') || !produkty?.length) return;
  const glowa = sekcja.querySelector('.blok-glowa'), meta = glowa.querySelector('.meta');
  glowa.insertAdjacentHTML('afterend', `<div class="filtry" id="${k}-filtry"></div><div class="filtr-panel" id="${k}-filtr-panel" hidden></div><div class="wybrane-filtry" id="${k}-wybrane"></div>`);
  meta.setAttribute('role', 'status');
  const b = bloki[k] = { k, produkty, wynik: produkty, meta, napis: meta.textContent, sciana: sekcja.querySelector('.sciana'), stron: sekcja.querySelector('.stronicowanie') };
  b.widac = b.sciana.children.length;
  b.F = uruchomFiltry({ swiat: k, produkty, korzen: sekcja, pasek: document.getElementById(`${k}-filtry`), panel: document.getElementById(`${k}-filtr-panel`),
    zetony: document.getElementById(`${k}-wybrane`), bez: ['branze', 'oznaczenia'], naZmiane: () => { b.wynik = produkty.filter((p) => b.F.pasuje(p)); rysujBlok(b); } });
}
const startFiltrow = () => wczytajMigawki().then((m) => ['gadzety', 'odziez'].forEach((k) => filtryBloku(k, m[k]))).catch(() => { /* filtry dojdą przy „Pokaż więcej” albo po odświeżeniu */ });
// plik bloków wczytujemy, gdy sceny już stoją: po załadowaniu strony albo wcześniej, gdy sklep zbliża się do ekranu
addEventListener('load', () => (window.requestIdleCallback ?? setTimeout)(startFiltrow), { once: true });
new IntersectionObserver(([w], o) => { if (w.isIntersecting) { o.disconnect(); startFiltrow(); } }, { rootMargin: '1500px 0px' }).observe(document.getElementById('sklep'));

document.getElementById('sklep').addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-wiecej]'); if (!btn) return;
  const k = btn.dataset.wiecej; btn.disabled = true;
  try { filtryBloku(k, (await wczytajMigawki())[k]); } catch { btn.disabled = false; return notkaMakiety('Nie udało się wczytać listy produktów. Spróbuj jeszcze raz.'); }
  const b = bloki[k], ile = b.widac, nowe = b.wynik.slice(ile, ile + KROK);
  b.sciana.insertAdjacentHTML('beforeend', nowe.map(kafel(b)).join(''));
  b.widac += nowe.length;
  btn.parentElement.querySelector('[role="status"]').textContent = `Pokazano ${b.widac} z ${b.wynik.length}`;
  b.sciana.children[ile]?.focus({ preventScroll: true });
  if (b.widac >= b.wynik.length) btn.remove(); else btn.disabled = false;
});

/* ── Ustawianie hotspotów na gotowych zdjęciach: branza-<id>.html?punkty=1 ── */
if (EDYCJA) {
  document.body.classList.add('edycja-punktow');
  const zmiany = {}; let wybrany = null;
  const panel = document.createElement('div');
  panel.className = 'panel-punktow';
  panel.innerHTML = `<p><strong>Ustawianie hotspotów.</strong> Kliknij punkt, potem miejsce produktu na zdjęciu. Gotowy wynik zapisz do pliku i uruchom <code>node narzedzia/buduj-branze.mjs --punkty &lt;plik&gt;</code>.</p><textarea readonly rows="7" aria-label="Zmienione współrzędne"></textarea><button type="button" class="przycisk">Kopiuj</button>`;
  document.body.append(panel);
  const pole = panel.querySelector('textarea');
  panel.querySelector('button').onclick = () => navigator.clipboard?.writeText(pole.value).then(() => notkaMakiety('Skopiowano współrzędne.'));
  sekcja.addEventListener('click', (e) => {
    const b = e.target.closest('.punkt');
    if (b) { e.stopPropagation(); e.preventDefault(); wybrany?.classList.remove('wybrany'); wybrany = b; b.classList.add('wybrany'); return; }
    const ob = e.target.closest('.obraz');
    if (!ob || !wybrany || !ob.contains(wybrany)) return;
    e.stopPropagation();
    const r = ob.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 100, y = ((e.clientY - r.top) / r.height) * 100;
    wybrany.style.setProperty('--x', x.toFixed(1) + '%'); wybrany.style.setProperty('--y', y.toFixed(1) + '%');
    const s = D.sceny[+ob.closest('.odslona').dataset.i], p = s.produkty[+wybrany.dataset.p];
    ((zmiany[D.id] ??= {})[s.id] ??= {})[p.kod] = [+x.toFixed(1), +y.toFixed(1)];
    pole.value = JSON.stringify(zmiany, null, 1);
  }, true);
}

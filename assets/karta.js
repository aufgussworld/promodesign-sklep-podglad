import { osadz, dane, zl, szt, esc, kolor, odmiana } from './sklep.js';
import { poleNadruku, farbaDla, odswiezNadruki } from './scena.js';
import { konfiguracje, klucz } from './konfiguracje.js';
import { modulWiedzy } from './wiedza-techniki.js';

osadz('gadzety');
const KARTY = ['parasol', 'butelka', 'parasol-raczka', 'kubek'];
const p = new URLSearchParams(location.search).get('p');
const k = await dane(`karta-${KARTY.includes(p) ? p : 'parasol'}`);
const ceny = new Uint16Array(await (await fetch(`dane/${k.plikCen}`)).arrayBuffer());
document.title = `${k.nazwa} – sklep PromoDesign (makieta)`;

/* ── Cennik: konfiguracja wszystkich miejsc → cena za sztukę ─────────────── */
const grupaMiejsca = k.miejsca.map((_, i) => k.grupy.findIndex((g) => g.miejsca.includes(i)));
const indeksy = k.grupy.map((g) => new Map(konfiguracje(g.opcje.length + g.powiazane.length, g.miejsca.length, g.wspolna).map((x, i) => [klucz(x), i])));
const opcjaId = (m, t, kol) => k.grupy[grupaMiejsca[m]].opcje.findIndex((o) => o[0] === t && o[1] === kol);

const stan = {
  w: Math.max(0, k.warianty.findIndex((w) => w.kod === k.wariantStart)), n: 250, widok: 0,
  // na każde miejsce: technika (null = bez nadruku), liczba kolorów, numer logo, czy rozmiar jak w powiązanym miejscu
  z: k.miejsca.map(() => ({ t: null, kol: 1, logo: 1, tenSam: false })),
};
for (const s of k.start ?? []) Object.assign(stan.z[k.miejsca.findIndex((m) => m.nazwa === s.m)], { t: s.t, kol: s.k, logo: s.logo, tenSam: !!s.tenSam });

const PRZYCISKI = [50, 100, 250, 500, 1000, 2500].filter((n) => k.naklady.includes(n));
const technika = (m, z = stan.z) => k.miejsca[m].techniki.find((t) => t.id === z[m].t);
const czynne = (z = stan.z) => z.flatMap((x, i) => (x.t ? [i] : []));
/** Miejsce o innym polu, w którym może być ten sam nadruk (ta sama technika, liczba kolorów i logo). */
function powiazanie(m, z = stan.z) {
  const g = k.grupy[grupaMiejsca[m]];
  if (!z[m].t) return null;
  const i = g.powiazane.findIndex(([t, kol, wi]) => {
    const inne = z[k.grupy[wi].miejsca[0]];
    return t === z[m].t && kol === z[m].kol && inne.t === t && inne.kol === kol && inne.logo === z[m].logo;
  });
  return i < 0 ? null : { i, zMiejscem: k.grupy[g.powiazane[i][2]].miejsca[0] };
}
function cena(z = stan.z, n = stan.n) {
  let idx = 0;
  k.grupy.forEach((g, gi) => {
    const opcje = new Map();
    for (const m of g.miejsca) if (z[m].t) {
      const pow = z[m].tenSam && powiazanie(m, z);
      const o = pow ? g.opcje.length + pow.i : opcjaId(m, z[m].t, z[m].kol);
      const x = opcje.get(o) ?? { ile: 0, logo: new Set() };
      x.ile++; x.logo.add(z[m].logo); opcje.set(o, x);
    }
    const konf = [...opcje].sort((a, b) => a[0] - b[0]).map(([o, x]) => [o, x.ile, g.wspolna ? x.logo.size : 0]);
    idx = idx * indeksy[gi].size + indeksy[gi].get(klucz(konf));
  });
  const i = k.naklady.indexOf(n);
  return i < 0 ? null : ceny[idx * k.naklady.length + i] || null; // grosze; nakład spoza przeliczonych – w makiecie bez ceny
}
const zmien = (m, zm, z = stan.z) => z.map((x, i) => (i === m ? { ...x, ...zm } : x));
const zlGr = (gr) => zl(gr == null ? null : gr / 100);

/* ── Szkielet strony ─────────────────────────────────────────────────────── */
/** „Ø97X56,7CM” → „Ø97 × 56,7 cm”, „1220 x 930” → „1220 × 930 mm”. */
const wymiary = String(k.wymiary ?? '').replace(/\s*[xX]\s*/g, ' × ').replace(/\s*CM$/i, ' cm').replace(/\s*MM$/i, ' mm').replace(/\d$/, '$& mm');
const widoki = [];
k.miejsca.forEach((m, i) => { const w = widoki.find((x) => x.obraz === m.obraz); if (w) w.miejsca.push(i); else widoki.push({ obraz: m.obraz, w: m.w, h: m.h, przytnij: m.przytnij, miejsca: [i] }); });
for (const w of widoki) w.nazwa = w.miejsca.length > 1 && /\d$/.test(k.miejsca[w.miejsca[0]].etykieta) ? 'Wszystkie panele' : k.miejsca[w.miejsca[0]].etykieta.replace(/,.*/, '');
stan.widok = Math.max(0, widoki.findIndex((w) => w.miejsca.includes(czynne()[0])));
const SLOWNIE = { 2: 'Dwa jednakowe pola', 3: 'Trzy jednakowe pola', 4: 'Cztery jednakowe pola' };
const atrapa = 'data-makieta="W sklepie produkt trafi do koszyka ofertowego razem ze wszystkimi nadrukami i nakładem. W makiecie koszyk ma przykładową zawartość." data-link="koszyk.html|Zobacz koszyk"';

document.getElementById('tresc').innerHTML = `
<div class="kontener"><nav class="okruchy" aria-label="Ścieżka"><a href="index.html">Gadżety</a> / ${esc(k.kategoria)} / <span>${esc(k.nazwa)}</span></nav>
<div class="karta">
  <div>
    <div class="galeria-glowna podglad" id="podglad"></div>
    <div class="widoki" id="widoki" role="group" aria-label="Widok produktu"></div>
    ${k.warianty.length > 1 ? `<div class="wachlarz" role="group" aria-label="Kolor produktu">${k.warianty.map((w, i) => `
      <button type="button" data-w="${i}" aria-pressed="false"><div class="w-pole"><img src="${esc(w.zdjecia[0])}" alt="" loading="lazy" width="96" height="96"></div>
      <div class="w-etykieta"><span class="kod">${esc(w.kod.slice(-2))}</span> ${esc(kolor(w.kolor))}<br><span class="liczba">${w.stan == null ? 'stan do potwierdzenia' : szt(w.stan)}</span></div></button>`).join('')}</div>` : ''}
  </div>
  <div class="panel">
    <span class="kod" id="kod"></span>
    <h1>${esc(k.nazwa)}</h1>
    <div class="meta">${esc(wymiary)}, ${esc(k.material)}</div>
    <div class="wybor"><h2 class="h3">Zdobienie: ${k.miejsca.length} ${odmiana(k.miejsca.length, 'miejsce', 'miejsca', 'miejsc')}</h2>
      <p class="meta">W każdym miejscu wybierz osobną technikę, liczbę kolorów i logo.</p>
      <div id="miejsca"></div>
      <button type="button" class="link-przycisk" data-makieta="W sklepie to pytanie trafi do agencji razem z wybranym produktem. Odpowiedź z ceną przyjdzie w ofercie.">Inne miejsce albo technika? Zapytaj o wycenę</button></div>
    <div class="wybor"><span>Nakład</span><div class="opcje" id="naklady"></div>
      <label class="pole inny-naklad"><span>Inny nakład (szt.)</span><input id="inny-naklad" type="number" inputmode="numeric" min="1" step="1" placeholder="np. 300"></label>
      <p class="meta" id="naklad-info" hidden></p></div>
    <div class="kalkulacja" aria-live="polite">
      <div class="duza-cena liczba" id="cena"></div>
      <div class="meta" id="opis-ceny"></div>
      <div class="wartosc" id="wartosc"></div>
      <div id="uwagi"></div>
      <button class="przycisk glowny" type="button" ${atrapa}>Dodaj do koszyka ofertowego</button>
    </div>
  </div>
</div>
<section class="opis">
  <div><h2 class="h2">Cena przy różnych nakładach</h2><p class="meta">Dla wybranych nadruków. Przygotowanie druku rozkłada się na więcej sztuk.</p>
    <table class="rozmiary" style="text-align:left"><thead><tr><th style="text-align:left">Nakład</th><th style="text-align:right">Cena za szt.</th><th style="text-align:right">Razem netto</th></tr></thead><tbody id="progi"></tbody></table></div>
  <div><h2 class="h2">O produkcie</h2><p>${esc(k.opis)}</p>
    <dl><dt>Wymiary</dt><dd>${esc(wymiary)}</dd><dt>Materiał</dt><dd>${esc(k.material)}</dd><dt>Kolory</dt><dd>${k.warianty.length}</dd><dt>Kod</dt><dd class="kod">${esc(k.kod)}</dd></dl></div>
</section>
${modulWiedzy(k.miejsca.flatMap((m) => m.techniki.map((t) => t.nazwa)))}</div>
<div class="dolny-pasek"><span class="cena liczba" id="cena-dol"></span><button class="przycisk" type="button" ${atrapa}>Do koszyka</button></div>`;
document.body.classList.add('z-paskiem');

const $ = (id) => document.getElementById(id);
const SZT = (n) => new Intl.NumberFormat('pl-PL').format(n);
const koloryTxt = (n) => `${n} ${odmiana(n, 'kolor', 'kolory', 'kolorów')}`;
const adres = (o) => o.replace('{k}', k.warianty[stan.w].k);

/* ── Podgląd: wszystkie nadruki na jednym zdjęciu ────────────────────────── */
function rysujPodglad() {
  const v = widoki[stan.widok], w = k.warianty[stan.w], farba = farbaDla(w.barwa, w.kolor);
  const proporcje = v.w / v.h, szer = proporcje >= 1 ? 92 : 92 * proporcje;
  $('podglad').innerHTML = `<div class="podglad-zdjecie" style="width:${szer}%;aspect-ratio:${v.w}/${v.h}">
    <img src="${esc(adres(v.obraz))}" alt="${esc(`${k.nazwa}, ${v.nazwa.toLowerCase()}`)}"${v.przytnij ? ` style="clip-path:${v.przytnij}"` : ''}>
    ${v.miejsca.map((i) => {
      const m = k.miejsca[i], z = stan.z[i], [l, g, sz, wy] = m.pole, r = m.obrot ? `;--r:${m.obrot}deg` : '';
      const tresc = !z.t ? '' : z.logo === 1 ? poleNadruku(farba, `inset:6%${r}`) : `<span class="inne-logo inne-${farba}" style="transform:rotate(${m.obrot}deg)">Logo ${z.logo}</span>`;
      return `<button type="button" class="pole-miejsca${z.t ? ' czynne' : ''}${m.kolo ? ' kolo' : ''} pole-${farba}" data-pole="${i}" style="left:${l}%;top:${g}%;width:${sz}%;height:${wy}%" aria-label="${esc(m.etykieta)}: ${z.t ? 'z nadrukiem, usuń' : 'dodaj nadruk'}" title="${esc(m.etykieta)}">${tresc}</button>`;
    }).join('')}</div>`;
  odswiezNadruki($('podglad'));
  $('widoki').innerHTML = widoki.length < 2 ? '' : widoki.map((x, i) => {
    const ile = x.miejsca.filter((m) => stan.z[m].t).length;
    return `<button type="button" class="widok" data-widok="${i}" aria-pressed="${i === stan.widok}"><span class="w-pole"><img src="${esc(adres(x.obraz))}" alt="" loading="lazy"${x.przytnij ? ` style="clip-path:${x.przytnij}"` : ''}></span><span>${esc(x.nazwa)}</span><small>${ile ? `${ile} ${odmiana(ile, 'nadruk', 'nadruki', 'nadruków')}` : 'bez nadruku'}</small></button>`;
  }).join('');
}

/* ── Lista miejsc ────────────────────────────────────────────────────────── */
function wiersz(i) {
  const m = k.miejsca[i], z = stan.z[i], t = technika(i), ile = czynne().length;
  const rozmiar = t?.rozmiar ?? (m.szerMm ? `${m.szerMm}×${m.wysMm} mm` : m.techniki[0].rozmiar);
  const wybor = (pole, etykieta, opcje, akt) => `<select id="s-${pole}-${i}" data-m="${i}" data-pole-wyboru="${pole}" aria-label="${esc(`${m.etykieta}: ${etykieta}`)}">${opcje.map(([v, n]) => `<option value="${esc(v)}"${String(v) === String(akt) ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>`;
  const powt = (x) => m.techniki.filter((y) => y.nazwa === x.nazwa).length > 1;
  let dop = '';
  if (z.t) { const d = cena() - cena(zmien(i, { t: null })); dop = d > 0 ? `+${zlGr(d)}` : 'w tej cenie'; }
  const pow = powiazanie(i);
  const maxLogo = Math.min(k.miejsca.length, Math.max(2, ...stan.z.filter((x) => x.t).map((x) => x.logo + 1)));
  return `<div class="miejsce${z.t ? ' wybrane' : ''}">
    <div class="miejsce-nazwa"><strong>${esc(m.etykieta)}</strong><span class="meta">${esc(rozmiar)}</span></div>
    <div class="miejsce-wybor">${wybor('t', 'technika', [['', 'Bez nadruku'], ...m.techniki.map((x) => [x.id, powt(x) && x.rozmiar ? `${x.nazwa} ${x.rozmiar}` : x.nazwa])], z.t ?? '')}
      ${t ? (t.pelnyKolor ? '<span class="pelny">pełny kolor</span>' : t.maxKolory === 1 ? `<span class="pelny">${/graw/i.test(t.nazwa) ? 'bez koloru' : '1 kolor'}</span>` : wybor('kol', 'liczba kolorów', Array.from({ length: t.maxKolory }, (_, x) => [x + 1, koloryTxt(x + 1)]), z.kol)) : ''}
      ${t && (ile > 1 || z.logo > 1) ? wybor('logo', 'które logo', Array.from({ length: maxLogo }, (_, x) => [x + 1, `Logo ${x + 1}`]), z.logo) : ''}</div>
    <span class="doplata liczba">${dop}</span>
    ${pow ? `<label class="ten-sam"><input type="checkbox" id="s-ts-${i}" data-ten-sam="${i}"${z.tenSam ? ' checked' : ''}> Identyczny nadruk jak: ${esc(k.miejsca[pow.zMiejscem].etykieta.toLowerCase())}, w tym samym rozmiarze do ${Math.min(m.szerMm, k.miejsca[pow.zMiejscem].szerMm)}×${Math.min(m.wysMm, k.miejsca[pow.zMiejscem].wysMm)} mm. Jedno przygotowanie druku.</label>` : ''}
  </div>`;
}
function rysujMiejsca() {
  $('miejsca').innerHTML = k.grupy.map((g, gi) => {
    const akt = g.miejsca.filter((m) => stan.z[m].t);
    const glowa = g.miejsca.length > 1 ? `<div class="grupa-glowa"><span>${SLOWNIE[g.miejsca.length] ?? `${g.miejsca.length} jednakowych pól`}</span>
      <div><button type="button" class="link-przycisk" data-powtorz="${gi}">To samo logo na wszystkich</button><button type="button" class="link-przycisk" data-rozne="${gi}">Na każdym inne</button>${akt.length ? `<button type="button" class="link-przycisk" data-usun="${gi}">Usuń</button>` : ''}</div></div>` : '';
    return `<div class="grupa-miejsc">${glowa}${g.miejsca.map(wiersz).join('')}</div>`;
  }).join('');
}

/* ── Przygotowanie druku: jedno na identyczny nadruk ─────────────────────── */
function przygotowania() {
  const grupy = new Map();
  for (const i of czynne()) {
    const z = stan.z[i], t = technika(i), pow = z.tenSam && powiazanie(i);
    const pole = pow ? pow.zMiejscem : i;
    const r = t.rozmiar ?? `${k.miejsca[pole].szerMm}×${k.miejsca[pole].wysMm}`;
    const kl = [t.nazwa, z.kol, z.logo, r].join('|');
    (grupy.get(kl) ?? grupy.set(kl, []).get(kl)).push(i);
  }
  return [...grupy.values()];
}
function uwagi() {
  const out = [], w = k.warianty[stan.w], akt = czynne(), gr = przygotowania();
  const nazwy = (ms) => ms.map((m) => k.miejsca[m].etykieta).join(', ').replace(/Panel (\d)(?:, Panel \d)*, Panel (\d)/, 'Panel $1–$2');
  const wspolne = gr.filter((x) => x.length > 1);
  if (wspolne.length && k.grupy[0].wspolna) {
    // ile kosztowałoby osobne przygotowanie za każde miejsce
    const osobno = cena(stan.z.map((x, i) => ({ ...x, logo: i + 1, tenSam: false })));
    const zysk = (osobno - cena()) * stan.n;
    out.push(`<strong>Identyczny nadruk: ${esc(wspolne.map(nazwy).join('; '))}.</strong> Przygotowanie druku liczymy raz${zysk > 0 ? `, to ${zlGr(zysk)} mniej niż przy różnych wzorach` : ''}.`);
  } else if (wspolne.length) {
    out.push(`<strong>Identyczny nadruk: ${esc(wspolne.map(nazwy).join('; '))}.</strong> Cena zawiera przygotowanie druku za każde miejsce. W ofercie sprawdzimy, czy da się je policzyć raz.`);
  }
  const rozne = akt.length > 1 && gr.length > 1;
  if (rozne && k.grupy[0].wspolna) out.push(`Osobnych przygotowań druku: ${gr.length}. Inne logo, liczba kolorów albo rozmiar to nowa matryca.`);
  const dookola = akt.filter((i) => /^Dookoła/.test(k.miejsca[i].etykieta));
  if (dookola.length && akt.some((i) => i !== dookola[0] && k.miejsca[i].etykieta !== 'Pokrywka')) out.push('Nadruk dookoła zachodzi na inne wybrane miejsce. Układ ustalimy w projekcie.');
  for (const u of new Set(akt.flatMap((i) => technika(i).uwagi))) out.push(esc(u));
  if (w.stan == null) out.push('Stan tego koloru potwierdzimy w ofercie.');
  else if (w.stan < stan.n) out.push(`<strong>Na stanie ${szt(w.stan)}.</strong> Resztę zamówimy u producenta, termin podamy w ofercie.`);
  return out.map((u) => `<div class="uwaga">${u}</div>`).join('');
}

function rysuj() {
  const focus = document.activeElement?.id;
  document.querySelectorAll('.wachlarz button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.w === stan.w)));
  $('kod').textContent = k.warianty[stan.w].kod;
  rysujPodglad(); rysujMiejsca();
  if (focus?.startsWith('s-')) $(focus)?.focus();
  // przyciski z najczęstszymi nakładami, każdy inny – w polu obok (Kamil 18.12: „jak zamówić 300 parasoli?”)
  const inny = $('inny-naklad');
  if (document.activeElement !== inny) inny.value = PRZYCISKI.includes(stan.n) ? '' : String(stan.n);
  inny.classList.toggle('aktywne', !PRZYCISKI.includes(stan.n));
  const znany = k.naklady.includes(stan.n);
  $('naklad-info').hidden = znany;
  $('naklad-info').textContent = znany ? '' : `W sklepie cenę dla ${szt(stan.n)} policzymy od razu. W makiecie ceny są przeliczone dla nakładów: ${k.naklady.join(', ')} szt.`;
  $('naklady').innerHTML = PRZYCISKI.map((n) => `<button type="button" class="opcja" data-v="${n}" aria-pressed="${n === stan.n}">${SZT(n)}</button>`).join('');
  // gadżetów bez zdobienia nie sprzedajemy (Kamil 18.12) – bez nadruku nie ma ceny
  const c = cena(), ile = c != null ? czynne().length : 0;
  $('cena').textContent = $('cena-dol').textContent = ile ? zlGr(c) : '–';
  $('opis-ceny').textContent = czynne().length && c == null ? 'Cenę dla tego nakładu policzy gotowy sklep – w makiecie wybierz nakład z listy.' : ile ? `za sztukę netto, z nadrukiem w ${ile} ${ile === 1 ? 'miejscu' : 'miejscach'} i przygotowaniem` : 'Wybierz nadruk w co najmniej jednym miejscu – gadżety sprzedajemy wyłącznie ze zdobieniem.';
  document.querySelectorAll('[data-link^="koszyk.html"]').forEach((b) => { b.disabled = !ile; });
  $('wartosc').innerHTML = ile ? `${szt(stan.n)} × ${zlGr(c)} = <strong>${zlGr(c * stan.n)}</strong> netto` : '';
  $('uwagi').innerHTML = uwagi();
  $('progi').innerHTML = !ile ? '' : k.naklady.map((n) => { const x = cena(stan.z, n); return `<tr${n === stan.n ? ' style="font-weight:700"' : ''}><td style="text-align:left">${szt(n)}</td><td style="text-align:right" class="liczba">${zlGr(x)}</td><td style="text-align:right" class="liczba">${zlGr(x * n)}</td></tr>`; }).join('');
}

/* ── Zdarzenia ───────────────────────────────────────────────────────────── */
/** Nowy nadruk: jak w pierwszym czynnym miejscu tej samej grupy, inaczej pierwsza technika z listy. */
function domyslny(m) {
  const wzor = k.grupy[grupaMiejsca[m]].miejsca.map((i) => stan.z[i]).find((x) => x.t);
  return wzor ? { ...wzor } : { t: k.miejsca[m].techniki[0].id, kol: 1, logo: 1, tenSam: false };
}
const pokaz = (m) => { const v = widoki.findIndex((x) => x.miejsca.includes(m)); if (v >= 0) stan.widok = v; };
function ustawGrupe(gi, fn) {
  const g = k.grupy[gi], wzor = domyslny(g.miejsca[0]);
  g.miejsca.forEach((m, nr) => { stan.z[m] = fn(wzor, nr); });
  pokaz(g.miejsca[0]); rysuj();
}
document.querySelector('.karta').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.w) { stan.w = +d.w; rysuj(); } else if (d.widok) { stan.widok = +d.widok; rysuj(); } else if (d.v) { stan.n = +d.v; rysuj(); }
  else if (d.pole) { const m = +d.pole; stan.z[m] = stan.z[m].t ? { ...stan.z[m], t: null } : domyslny(m); rysuj(); document.querySelector(`[data-pole="${m}"]`)?.focus(); }
  else if (d.powtorz) ustawGrupe(+d.powtorz, (w) => ({ ...w }));
  else if (d.rozne) ustawGrupe(+d.rozne, (w, nr) => ({ ...w, logo: nr + 1 }));
  else if (d.usun) ustawGrupe(+d.usun, (w) => ({ ...w, t: null }));
});
$('miejsca').addEventListener('change', (e) => {
  const el = e.target;
  if (el.dataset.tenSam) { stan.z[+el.dataset.tenSam].tenSam = el.checked; rysuj(); return; }
  const m = +el.dataset.m, pole = el.dataset.poleWyboru;
  const z = stan.z[m];
  if (pole === 't') { const t = k.miejsca[m].techniki.find((x) => x.id === el.value); z.t = t?.id ?? null; if (t) z.kol = t.pelnyKolor ? 1 : Math.min(z.kol, t.maxKolory); } else z[pole] = +el.value;
  pokaz(m); rysuj();
});
$('inny-naklad').addEventListener('input', (e) => { const n = Math.round(+e.target.value); if (n >= 1) { stan.n = n; rysuj(); } });
rysuj();

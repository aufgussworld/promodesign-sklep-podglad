/* Pasek „Nie wiesz, od czego zacząć?” – brief dla asystenta: okazja, pakiety, liczba gadżetów w pakiecie, budżet,
   termin i logo. Logo jest wspólne ze sceną (sessionStorage „pd-logo”) i nie opuszcza przeglądarki.
   Zanim asystent poda ceny, patrzy na logo: liczy jego kolory i dopytuje o nadruk jednokolorowy oraz grawer laserowy
   (Kamil 18.12: cennik bez obejrzenia logo jest ryzykowny). */
import { esc, notkaMakiety, odmiana } from './sklep.js';

const LOGO = 'pd-logo';
const ikonaWgraj = '<svg class="ikona" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0-4 4m4-4 4 4M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3"/></svg>';

export function pasekAsystenta() {
  return `<section class="kontener" aria-labelledby="h-asystent"><form class="pasek-asystenta" id="asystent" novalidate>
  <div class="asystent-glowa" style="margin:0"><span class="awatar" aria-hidden="true"></span><div><strong id="h-asystent">Nie wiesz, od czego zacząć?</strong><span class="meta">Opisz okazję i wgraj logo. Asystent ułoży pakiety i przygotuje ofertę.</span></div></div>
  <div class="pola">
    <div class="pole"><label for="okazja">Na jaką okazję</label><input id="okazja" placeholder="np. targi"></div>
    <div class="pole"><label for="ile">Ile pakietów (osób)</label><input id="ile" inputmode="numeric" placeholder="np. 300"></div>
    <div class="pole"><label for="rodzaje">Gadżetów w pakiecie</label><input id="rodzaje" inputmode="numeric" placeholder="np. 4–5"></div>
    <div class="pole"><label for="budzet">Budżet netto</label><div class="pole-z-jednostka"><input id="budzet" inputmode="decimal" placeholder="np. 200 zł"><select id="budzet-na" aria-label="Budżet liczony"><option value="pakiet">na pakiet</option><option value="calosc">łącznie</option></select></div></div>
    <div class="pole"><label for="kiedy">Na kiedy</label><input id="kiedy" placeholder="np. 15 marca"></div>
    <div class="pole pole-logo"><span class="etykieta-pola" id="l-logo">Logo</span><div id="logo-pole"></div></div>
    <button class="przycisk">Ułóż propozycję</button>
  </div>
</form>
<div class="dopytanie" id="dopytanie" hidden tabindex="-1"></div></section>`;
}

/* ── Kolory logo: liczone w przeglądarce, bez wysyłania pliku ─────────────────────────────────────── */
const odl = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const hex = (c) => '#' + c.map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
/** Kolory nadruku w logo: bez tła (przezroczystość albo kolor narożników) i bez krawędzi wygładzania (< 3% pikseli). */
export async function koloryLogo(src) {
  const img = new Image();
  img.src = src;
  await img.decode();
  const s = Math.min(1, 240 / Math.max(img.naturalWidth || 240, img.naturalHeight || 240));
  const w = Math.max(1, Math.round((img.naturalWidth || 240) * s)), h = Math.max(1, Math.round((img.naturalHeight || 240) * s));
  const cv = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const cx = cv.getContext('2d', { willReadFrequently: true });
  cx.drawImage(img, 0, 0, w, h);
  const d = cx.getImageData(0, 0, w, h).data;
  const px = (i) => [d[i], d[i + 1], d[i + 2], d[i + 3]];
  const narozniki = [0, (w - 1) * 4, (h - 1) * w * 4, (h * w - 1) * 4].map(px);
  const tlo = narozniki.every((c) => c[3] > 200) && narozniki.every((c) => odl(c, narozniki[0]) < 30) ? narozniki[0] : null;
  const grupy = []; let razem = 0;
  for (let i = 0; i < d.length; i += 4) {
    const c = px(i);
    if (c[3] < 128 || (tlo && odl(c, tlo) < 40)) continue;
    razem++;
    const g = grupy.find((x) => odl(x.c, c) < 56);
    if (g) { g.n++; g.c = g.c.map((v, k) => v + (c[k] - v) / g.n); } else grupy.push({ c: c.slice(0, 3), n: 1 });
  }
  // krawędzie wygładzania to mieszanka dwóch kolorów (albo koloru z tłem) – leżą na odcinku między nimi, pomijamy je
  const podloze = tlo ? tlo.slice(0, 3) : [255, 255, 255];
  const naOdcinku = (c, a, b) => { const ab = a.map((v, k) => b[k] - v), l = ab.reduce((s, v) => s + v * v, 0) || 1;
    const u = Math.max(0, Math.min(1, ab.reduce((s, v, k) => s + v * (c[k] - a[k]), 0) / l)); return odl(c, a.map((v, k) => v + u * ab[k])) < 28 && u > 0.08 && u < 0.92; };
  const kolory = [];
  for (const g of grupy.filter((x) => x.n / razem >= 0.03).sort((a, b) => b.n - a.n)) {
    const konce = [podloze, ...kolory.map((k) => k.c)];
    if (kolory.length && konce.some((a, i) => konce.some((b, j) => j > i && naOdcinku(g.c, a, b)))) continue;
    kolory.push(g);
  }
  return { kolory: kolory.map((g) => hex(g.c)), wiele: kolory.length > 4 };
}

/* ── Zachowanie paska ─────────────────────────────────────────────────────────────────────────────── */
export function uruchomAsystenta() {
  const form = document.getElementById('asystent'), dop = document.getElementById('dopytanie'), pole = document.getElementById('logo-pole');
  let analiza = null;
  const odpowiedzi = {};

  async function rysujLogo() {
    const src = sessionStorage.getItem(LOGO);
    analiza = null;
    pole.innerHTML = src
      ? `<div class="logo-wgrane"><img src="${src}" alt="Wgrane logo"><span class="meta" id="logo-kolory">Sprawdzam kolory…</span><label class="link-przycisk">Zmień<input type="file" accept="image/png,image/svg+xml,image/jpeg,image/webp" class="ukryte"></label></div>`
      : `<label class="przycisk drugi wgraj" tabindex="0" aria-describedby="l-logo">${ikonaWgraj}<span>Wgraj logo</span><input type="file" accept="image/png,image/svg+xml,image/jpeg,image/webp" class="ukryte"></label>`;
    if (!src) return;
    try { analiza = await koloryLogo(src); } catch { analiza = null; }
    const el = document.getElementById('logo-kolory'); if (!el) return;
    el.innerHTML = !analiza ? 'Kolory sprawdzi nasz grafik.'
      : analiza.wiele ? 'Wiele kolorów lub przejścia tonalne'
      : `${analiza.kolory.map((k) => `<span class="barwa" style="background:${k}"></span>`).join('')} ${analiza.kolory.length} ${odmiana(analiza.kolory.length, 'kolor', 'kolory', 'kolorów')}`;
  }
  pole.addEventListener('change', (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 2_000_000) { notkaMakiety('Plik jest większy niż 2 MB. Wgraj mniejszy albo prześlij logo w ofercie.'); return; }
    const r = new FileReader();
    r.onload = () => { try { sessionStorage.setItem(LOGO, r.result); } catch { /* za duże do pamięci karty */ } dispatchEvent(new Event('pd-logo')); };
    r.readAsDataURL(f);
  });
  pole.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.wgraj')) { e.preventDefault(); e.target.querySelector('input').click(); } });
  // logo wgrane w scenie albo tutaj – jedno, wspólne; otwarte dopytanie odświeża się po policzeniu kolorów
  addEventListener('pd-logo', async () => { await rysujLogo(); if (!dop.hidden) rysujDopytanie(); });
  rysujLogo();

  const liczba = (id) => { const n = Number(String(document.getElementById(id).value).replace(/\s|zł/g, '').replace(',', '.')); return Number.isFinite(n) && n > 0 ? n : null; };
  function podsumowanie() {
    const ile = liczba('ile'), budzet = liczba('budzet'), naPakiet = document.getElementById('budzet-na').value === 'pakiet';
    const rodzaje = document.getElementById('rodzaje').value.trim();
    const czesci = [];
    if (ile) czesci.push(`${ile} ${odmiana(ile, 'pakiet', 'pakiety', 'pakietów')}`);
    if (rodzaje) czesci.push(`po ${esc(rodzaje)} ${/^1$/.test(rodzaje) ? 'gadżecie' : 'gadżetów'}`);
    if (budzet) czesci.push(naPakiet ? `do ${budzet} zł netto za pakiet${ile ? ` (łącznie do ${(budzet * ile).toLocaleString('pl-PL')} zł netto)` : ''}` : `do ${budzet.toLocaleString('pl-PL')} zł netto łącznie${ile ? ` (ok. ${Math.floor(budzet / ile)} zł na pakiet)` : ''}`);
    return czesci.join(', ');
  }
  const opcje = (klucz, lista) => `<div class="opcje" role="group">${lista.map(([v, t, opis]) => `<button type="button" class="opcja" data-pyt="${klucz}" data-v="${v}" aria-pressed="${odpowiedzi[klucz] === v}">${t}${opis ? `<small>${opis}</small>` : ''}</button>`).join('')}</div>`;
  function rysujDopytanie() {
    const src = sessionStorage.getItem(LOGO), n = analiza?.kolory.length ?? 0, wiele = analiza?.wiele;
    const plan = podsumowanie();
    const pytania = [];
    if (src && (wiele || n > 1)) pytania.push(['Jak ma wyglądać nadruk logo?', opcje('kolory', [
      ['pelne', wiele ? 'W pełnych kolorach' : `We wszystkich kolorach logo (${n})`, 'Wybierzemy techniki, które to umożliwiają – zwykle drożej.'],
      ['jeden', 'Wersja jednokolorowa jest w porządku', 'Taniej i więcej gadżetów do wyboru.'],
      ['doradzcie', 'Nie wiem – doradźcie', 'Przy każdym gadżecie podamy obie ceny.']])]);
    pytania.push(['Czy możemy proponować gadżety z grawerem laserowym?', opcje('laser', [
      ['tak', 'Tak', 'Grawer jest trwały i elegancki, ale zawsze jednokolorowy – jego kolor wynika z materiału. Na drewnie i bambusie każda sztuka może wyglądać nieco inaczej.'],
      ['nie', 'Nie', 'Tylko nadruk w kolorach, które wybierzesz.']])]);
    dop.innerHTML = `<div class="asystent-glowa"><span class="awatar" aria-hidden="true"></span><div><strong>${src ? 'Zanim przygotuję ofertę – krótko o nadruku' : 'Zanim przygotuję ofertę – brakuje logo'}</strong>${plan ? `<span class="meta">Szukam: ${plan}.</span>` : ''}</div></div>
      ${src ? '' : `<p>Bez logo nie podam pewnych cen: od liczby kolorów zależy technika i cena nadruku. <strong>Wgraj logo w polu powyżej</strong> albo przejdź dalej – policzę nadruk w 1 kolorze i zaznaczę to w ofercie.</p>`}
      ${pytania.map(([p, o]) => `<fieldset class="pytanie"><legend>${p}</legend>${o}</fieldset>`).join('')}
      <div class="dopytanie-akcje"><button type="button" class="przycisk" data-dalej>Przygotuj propozycję</button><span class="meta">Logo i odpowiedzi trafią do oferty. Nasz grafik sprawdzi je przed realizacją.</span></div>`;
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    rysujDopytanie(); dop.hidden = false; dop.focus({ preventScroll: true });
    dop.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  dop.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.pyt) { odpowiedzi[b.dataset.pyt] = b.dataset.v; rysujDopytanie(); dop.querySelector(`[data-pyt="${b.dataset.pyt}"][data-v="${b.dataset.v}"]`)?.focus(); return; }
    if ('dalej' in b.dataset) notkaMakiety('W sklepie asystent ułoży teraz pakiety w budżecie – z cenami dla wybranego nadruku – i przygotuje ofertę PDF. W makiecie ta część jeszcze nie działa.');
  });
}

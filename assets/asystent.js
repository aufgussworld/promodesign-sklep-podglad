/* Pasek „Wiesz, komu i za ile, ale nie wiesz co?” na stronie głównej: start wywiadu asystenta kampanii (asystent.html).
   Projekt: promodesign-sklep/docs/superpowers/specs/2026-12-18-asystent-wywiad-design.md §4 – pasek zostaje miejscem
   startu, ale zamiast sześciu pól otwiera wywiad na kafelkach. Opis „po swojemu” jedzie do wywiadu w pamięci karty. */
import { esc } from './sklep.js';

export const WYWIAD = 'pd-wywiad';
/** Gotowe przykłady: odpowiedzi wywiadu, z których asystent od razu składa warianty (asystent.html?przyklad=…). */
export const PRZYKLADY = [
  { id: 'targi', etykieta: 'Targi: 3000 gości', odpowiedzi: { odbiorca: 'targi', akcja: 'jeden', cel: 'marka', sztuki: 3000, budzet: 5, budzetNa: 'sztuka', dostawa: 'stoisko' } },
  { id: 'konferencja', etykieta: 'Konferencja: 500 pakietów', odpowiedzi: { odbiorca: 'szkolenie', akcja: 'pakiety', cel: 'marka', osoby: 500, wPakiecie: 4, budzet: 25, budzetNa: 'sztuka', dostawa: 'osobiscie' } },
  { id: 'dzieci', etykieta: 'Przedszkola: 400 dzieci', odpowiedzi: { odbiorca: 'dzieci', wiek: '3-7', akcja: 'pakiety', cel: 'marka', osoby: 400, wPakiecie: 3, budzet: 20, budzetNa: 'sztuka', dostawa: 'osobiscie' } },
  { id: 'vip', etykieta: 'Upominek VIP: 50 kontrahentów', odpowiedzi: { odbiorca: 'kontrahenci', akcja: 'vip', cel: 'podziekowanie', osoby: 50, budzet: 350, budzetNa: 'sztuka', opakowanie: true, grawer: true, imie: true, dostawa: 'wysylka' } },
  { id: 'progi', etykieta: 'Program lojalnościowy z progami', odpowiedzi: { odbiorca: 'klienci', akcja: 'progi', rodzajProgow: 'lojalnosc', cel: 'nagroda', dostawa: 'wysylka',
    progi: [{ nazwa: 'Nagroda główna', ile: 100, wartosc: 1000 }, { nazwa: 'Nagroda II stopnia', ile: 500, wartosc: 500 }, { nazwa: 'Nagroda III stopnia', ile: 5000, wartosc: 100 }, { nazwa: 'Nagroda za udział', ile: 10000, wartosc: 30 }] } },
  { id: 'szkolenie', etykieta: 'Szkolenie premium: 120 pakietów', odpowiedzi: { odbiorca: 'szkolenie', akcja: 'pakiety', cel: 'powitanie', osoby: 120, wPakiecie: 4, budzet: 250, budzetNa: 'sztuka', opakowanie: true, dostawa: 'osobiscie', bogatszy: true, bogatszyOsoby: 50, bogatszyBudzet: 450 } },
];

export function pasekAsystenta() {
  return `<section class="kontener" aria-labelledby="h-asystent"><form class="pasek-asystenta" id="asystent" action="asystent.html">
  <div class="asystent-glowa"><span class="awatar" aria-hidden="true"></span><div><strong id="h-asystent">Wiesz, komu i za ile, ale nie wiesz co?</strong>
    <span class="meta">Cztery kroki na kafelkach, mniej więcej minuta. Na końcu trzy gotowe warianty z cenami i jeden przycisk do koszyka.</span></div></div>
  <div class="pasek-start">
    <div class="pole"><label for="opis-akcji">Opisz akcję po swojemu <span class="meta">(nieobowiązkowo)</span></label>
      <input id="opis-akcji" name="opis" autocomplete="off" placeholder="np. 400 pakietów dla przedszkolaków"></div>
    <button class="przycisk">Zacznij wywiad</button>
  </div>
  <p class="przyklady"><span class="meta">Albo podejrzyj gotowy przykład:</span> ${PRZYKLADY.map((p) => `<a class="zeton" href="asystent.html?przyklad=${p.id}">${esc(p.etykieta)}</a>`).join('')}</p>
</form></section>`;
}

export function uruchomAsystenta() {
  const form = document.getElementById('asystent');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const opis = form.querySelector('#opis-akcji').value.trim();
    let zapis = {};
    try { zapis = JSON.parse(sessionStorage.getItem(WYWIAD) || '{}'); } catch { /* uszkodzony zapis – zaczynamy od zera */ }
    // nowy opis = nowa akcja: stare odpowiedzi nie mogą udawać, że pochodzą z tego opisu
    if (opis) zapis = { stan: { opis }, czytajOpis: true };
    sessionStorage.setItem(WYWIAD, JSON.stringify(zapis));
    location.href = 'asystent.html#krok-1';
  });
}

/* ── Kolory logo: liczone w przeglądarce, bez wysyłania pliku (używa ich krok 4 wywiadu) ─────────────── */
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

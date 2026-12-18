/* Logo klienta do podglądu nadruku. Podgląd rysuje logo jako jednokolorową sylwetkę (filtr CSS), więc pełne tło
   (JPG, PNG na białym) dawało czarny albo biały prostokąt zamiast logo. Tu usuwamy tło: jeśli cztery narożniki są
   kryjące i w jednym kolorze, piksele w tym kolorze stają się przezroczyste (z miękką krawędzią). Wszystko w przeglądarce. */
const odl = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const LOGO = 'pd-logo';
const OBROBIONE = 'pd-logo-bez-tla';

export async function bezTla(src) {
  const img = new Image();
  img.src = src;
  await img.decode();
  const nw = img.naturalWidth || 600, nh = img.naturalHeight || 300;
  const s = Math.min(1, 800 / Math.max(nw, nh));
  const w = Math.max(1, Math.round(nw * s)), h = Math.max(1, Math.round(nh * s));
  const cv = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const cx = cv.getContext('2d', { willReadFrequently: true });
  cx.drawImage(img, 0, 0, w, h);
  const obraz = cx.getImageData(0, 0, w, h), d = obraz.data;
  const px = (i) => [d[i], d[i + 1], d[i + 2], d[i + 3]];
  const narozniki = [0, (w - 1) * 4, (h - 1) * w * 4, (h * w - 1) * 4].map(px);
  const kryjace = narozniki.every((c) => c[3] > 200) && narozniki.every((c) => odl(c, narozniki[0]) < 30);
  if (!kryjace) return src; // tło już przezroczyste – zostawiamy oryginał (np. SVG w wektorze)
  const tlo = narozniki[0];
  for (let i = 0; i < d.length; i += 4) {
    const r = odl(px(i), tlo);
    if (r < 60) d[i + 3] = Math.round(d[i + 3] * Math.max(0, (r - 20) / 40)); // 0–20: tło, 20–60: krawędź wygładzania
  }
  cx.putImageData(obraz, 0, 0);
  return cv.toDataURL('image/png');
}

/** Zapisuje logo (już bez tła) we wspólnej pamięci karty i powiadamia scenę i asystenta. */
export async function zapiszLogo(src) {
  let gotowe = src;
  try { gotowe = await bezTla(src); } catch { /* nie dało się odczytać – zostaje oryginał */ }
  try { sessionStorage.setItem(LOGO, gotowe); sessionStorage.setItem(OBROBIONE, '1'); } catch { /* za duże do pamięci karty */ }
  dispatchEvent(new Event('pd-logo'));
  return gotowe;
}

/** Logo zapisane przed tą poprawką (z tłem) – obrabiamy raz przy wejściu na stronę. */
export async function poprawZapisane() {
  const s = sessionStorage.getItem(LOGO);
  if (s && sessionStorage.getItem(OBROBIONE) !== '1') await zapiszLogo(s);
}

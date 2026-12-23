/* Zmyślony klient makiety: Kawiarnia Pod Lipą. Te same grafiki w koszyku, edytorze nadruku i na stronie akceptacji.
   Wymiary = naturalne proporcje pliku; skalujemy zawsze jedną skalą.
   svg(f): f = jeden kolor całości albo funkcja „część logo → kolor” (tak podgląd pokazuje farby); bez f – kolory z pliku. */
const kol = (f, z = {}) => (typeof f === 'function' ? f : /* brak funkcji: jeden kolor albo kolory z pliku */ (id) => f ?? z[id] ?? '#046A38');
const LISC = 'M7 .9c-3.6 2-5.6 5.3-5.6 8.6 0 1.7.6 3 1.6 3.6l1-2.2c.9-2 2-3.6 3.4-5-1 1.7-1.8 3.6-2.3 5.8 2.6-.3 4.6-2.6 4.6-5.7 0-1.9-.9-3.7-2.7-5.1z';
const NAPISY = (k) => `<g text-rendering="geometricPrecision"><text x="11.5" y="8.2" fill="${k}" font-family="Archivo, sans-serif" font-weight="800" font-size="5.4" textLength="18" lengthAdjust="spacingAndGlyphs">POD LIPĄ</text>
    <text x="11.6" y="12.6" fill="${k}" font-family="Open Sans, sans-serif" font-weight="600" font-size="2.9" textLength="18" lengthAdjust="spacingAndGlyphs">KAWIARNIA · SŁUPSK</text></g>`;

export const GRAFIKI = {
  logo: { w: 30, h: 14, czesci: { logo: '#046A38' }, svg: (f) => { const k = kol(f)('logo'); return `<g fill="${k}">
    <path d="${LISC}"/>
    ${NAPISY(k)}</g>`; } },
  // wersja dwukolorowa: zielony liść, brązowy napis z cienką linią (najcieńszy element pliku: 0,3 z 30)
  logo2: { w: 30, h: 14, czesci: { napis: '#4A2F1D', lisc: '#046A38' }, svg: (f) => { const k = kol(f, GRAFIKI.logo2.czesci); return `<path d="${LISC}" fill="${k('lisc')}"/>${NAPISY(k('napis'))}<path d="M11.6 9.35h17.9" stroke="${k('napis')}" stroke-width=".3" fill="none"/>`; },
    // światło w środku liter P, O, D i Ą: w JPG zostaje białe, gdy zniknie samo tło
    swiatla: '<g fill="#fff"><path d="M12.1 4.9h1.3v1.6h-1.3zM17.7 4.9h1.6v2.9h-1.6zM24.7 4.9h1.3v1.6h-1.3zM27.6 7l.5-1.6.5 1.6z"/><ellipse cx="15.6" cy="6.3" rx=".95" ry="1.45"/></g>' },
  // to samo logo na białej płycie wyrysowanej w pliku
  logoTlo: { w: 30, h: 14, czesci: { tlo: '#FFFFFF', napis: '#4A2F1D', lisc: '#046A38' }, na: { napis: 'tlo', lisc: 'tlo' }, svg: (f) => { const k = kol(f, GRAFIKI.logoTlo.czesci); return `${k('tlo') ? `<rect width="30" height="14" fill="${k('tlo')}"/>` : ''}${GRAFIKI.logo2.svg(k)}`; } },
  // szyld: brązowa tablica, na niej zielony liść i biały napis (dwie części leżą na trzeciej)
  szyld: { w: 30, h: 14, czesci: { tablica: '#4A2F1D', napis: '#FFFFFF', lisc: '#8CC63F' }, na: { napis: 'tablica', lisc: 'tablica' }, svg: (f) => { const k = kol(f, GRAFIKI.szyld.czesci); return `<rect width="30" height="14" rx="1.6" fill="${k('tablica')}"/><g transform="translate(1.35 .95) scale(.88)"><path d="${LISC}" fill="${k('lisc')}"/>${NAPISY(k('napis'))}</g>`; } },
  // dwie wersje znaku w jednym pliku: szyld u góry, znak bez tablicy pod spodem
  dwa: { w: 30, h: 31, czesci: { tablica: '#4A2F1D', napisB: '#FFFFFF', liscJ: '#8CC63F', napis: '#4A2F1D', lisc: '#046A38' }, na: { napisB: 'tablica', liscJ: 'tablica' }, svg: (f) => { const k = kol(f, GRAFIKI.dwa.czesci); return `${GRAFIKI.szyld.svg((id) => k({ tablica: 'tablica', napis: 'napisB', lisc: 'liscJ' }[id]))}<g transform="translate(0 17)">${GRAFIKI.logo2.svg(k)}</g>`; } },
  www: { w: 40, h: 6, svg: (k) => `<text x="20" y="4.9" fill="${k}" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="700" font-size="5.6" textLength="39" lengthAdjust="spacingAndGlyphs">podlipa.pl</text>` },
  opaska: { w: 232, h: 100, pelnyKolor: true, svg: () => `<defs><linearGradient id="g-op" x1="0" x2="1"><stop offset="0" stop-color="#cfe6d4"/><stop offset=".5" stop-color="#eef6ef"/><stop offset="1" stop-color="#cfe6d4"/></linearGradient></defs>
    <rect width="232" height="100" fill="url(#g-op)"/>
    ${[[12, 18, 20], [40, 70, -30], [64, 22, 40], [168, 24, -20], [190, 72, 30], [214, 30, 10], [100, 86, 15], [138, 12, -40]].map(([x, y, r]) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(1.4)" fill="#7fb38a" d="M0-6c-3 1.7-4.7 4.4-4.7 7.2 0 1.4.5 2.5 1.3 3l.9-1.8c.7-1.7 1.7-3 2.8-4.2-.8 1.4-1.5 3-1.9 4.9 2.2-.3 3.8-2.2 3.8-4.8 0-1.6-.8-3.1-2.2-4.3z"/>`).join('')}
    <g transform="translate(86 30) scale(2)">${GRAFIKI.logo.svg('#046A38')}</g>
    <text x="38" y="50" fill="#046A38" font-family="Archivo, sans-serif" font-weight="800" font-size="8" text-anchor="middle">Kawa, która</text>
    <text x="38" y="60" fill="#046A38" font-family="Archivo, sans-serif" font-weight="800" font-size="8" text-anchor="middle">pachnie lipą</text>
    <text x="194" y="54" fill="#046A38" font-family="Open Sans, sans-serif" font-weight="700" font-size="6.5" text-anchor="middle">podlipa.pl</text>` },
};

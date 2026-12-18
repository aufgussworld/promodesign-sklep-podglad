/* Makieta: wzór wizualizacji do akceptacji (projekt B1 konfiguratora). Logo klienta jest zmyślone.
   Trzy przypadki: ?p=prosty (1 nadruk), ?p=parasol (4 nadruki, 2 techniki), ?p=dookola (pełny kolor dookoła).
   ZASADA: logo i zdjęcia produktów nigdy nie zmieniają proporcji – grafiki mają stały stosunek boków, skalujemy jedną skalą. */
import { osadz, esc } from './sklep.js';

// ---------- Grafiki klienta (wektor, naturalne proporcje w mm) ----------
const GRAFIKI = {
  logo: { w: 30, h: 14, svg: (k) => `<g fill="${k}">
    <path d="M7 .9c-3.6 2-5.6 5.3-5.6 8.6 0 1.7.6 3 1.6 3.6l1-2.2c.9-2 2-3.6 3.4-5-1 1.7-1.8 3.6-2.3 5.8 2.6-.3 4.6-2.6 4.6-5.7 0-1.9-.9-3.7-2.7-5.1z"/>
    <text x="11.5" y="8.2" font-family="Archivo, sans-serif" font-weight="800" font-size="5.4" textLength="18" lengthAdjust="spacingAndGlyphs">POD LIPĄ</text>
    <text x="11.6" y="12.6" font-family="Open Sans, sans-serif" font-weight="600" font-size="2.9" textLength="18" lengthAdjust="spacingAndGlyphs">KAWIARNIA · SŁUPSK</text></g>` },
  www: { w: 40, h: 6, svg: (k) => `<text x="20" y="4.9" fill="${k}" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="700" font-size="5.6" textLength="39" lengthAdjust="spacingAndGlyphs">podlipa.pl</text>` },
  opaska: { w: 232, h: 100, pelnyKolor: true, svg: () => `<defs><linearGradient id="g-op" x1="0" x2="1"><stop offset="0" stop-color="#cfe6d4"/><stop offset=".5" stop-color="#eef6ef"/><stop offset="1" stop-color="#cfe6d4"/></linearGradient></defs>
    <rect width="232" height="100" fill="url(#g-op)"/>
    ${[[12, 18, 20], [40, 70, -30], [64, 22, 40], [168, 24, -20], [190, 72, 30], [214, 30, 10], [100, 86, 15], [138, 12, -40]].map(([x, y, r]) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(1.4)" fill="#7fb38a" d="M0-6c-3 1.7-4.7 4.4-4.7 7.2 0 1.4.5 2.5 1.3 3l.9-1.8c.7-1.7 1.7-3 2.8-4.2-.8 1.4-1.5 3-1.9 4.9 2.2-.3 3.8-2.2 3.8-4.8 0-1.6-.8-3.1-2.2-4.3z"/>`).join('')}
    <g transform="translate(86 30) scale(2)">${GRAFIKI.logo.svg('#046A38')}</g>
    <text x="38" y="50" fill="#046A38" font-family="Archivo, sans-serif" font-weight="800" font-size="8" text-anchor="middle">Kawa, która</text>
    <text x="38" y="60" fill="#046A38" font-family="Archivo, sans-serif" font-weight="800" font-size="8" text-anchor="middle">pachnie lipą</text>
    <text x="194" y="54" fill="#046A38" font-family="Open Sans, sans-serif" font-weight="700" font-size="6.5" text-anchor="middle">podlipa.pl</text>` },
};

const ZIELEN = { nazwa: 'PANTONE 349 C', hex: '#046A38', opis: 'dobrany do koloru z Twojego logo, różnica niewidoczna dla oka' };
const BIEL = { nazwa: 'Biały kryjący', hex: '#FFFFFF', opis: 'na czarnym materiale' };
const CMYK = { nazwa: 'Pełny kolor (CMYK)', hex: 'linear-gradient(90deg,#00a0e0,#e6007e,#ffe500,#1d1d1b)', opis: 'kolory jak w Twoim pliku, bez numerów Pantone' };

// ---------- Przypadki ----------
const PRZYPADKI = {
  prosty: { karta: 'butelka', kolor: 'Bialy', tytul: 'Butelka – jedno logo z przodu', naklad: 100, nadruki: [
    { miejsce: 'FRONT', technika: 'Tampodruk', kolory: [ZIELEN], grafika: 'logo', x: 2.5, y: 33, szer: 30, obrot: 0, uwaga: 'Wersja jednokolorowa logo (plik ma 2 kolory) – zaakceptowana przez Ciebie.' }] },
  parasol: { karta: 'parasol-raczka', kolor: null, tytul: 'Parasol – trzy panele i rączka', naklad: 50, nadruki: [
    { miejsce: 'Panel 1', technika: 'Sitodruk', kolory: [BIEL], grafika: 'logo', x: 25, y: 40, szer: 150, obrot: 0 },
    { miejsce: 'Panel 2', technika: 'Sitodruk', kolory: [BIEL], grafika: 'logo', x: 25, y: 40, szer: 150, obrot: 0, takSamoJak: 1 },
    { miejsce: 'Panel 3', technika: 'Sitodruk', kolory: [BIEL], grafika: 'logo', x: 25, y: 40, szer: 150, obrot: 0, takSamoJak: 1 },
    { miejsce: 'Rączka', technika: 'Tampodruk', kolory: [BIEL], grafika: 'www', x: 0.775, y: 8.5, szer: 43, obrot: 270, uwaga: 'Napis biegnie wzdłuż rączki, czytany od dołu.' }] },
  dookola: { karta: 'butelka', kolor: 'Bialy', tytul: 'Butelka – nadruk dookoła w pełnym kolorze', naklad: 100, nadruki: [
    { miejsce: '360', technika: 'Nadruk cyfrowy dookoła', kolory: [CMYK], grafika: 'opaska', x: 0, y: 0, szer: 232, obrot: 0, dookola: true, widoczne: [[0, 72], [80, 152], [160, 232]], nazwyWidokow: ['lewy bok', 'przód', 'prawy bok'], logo: { x: 86, y: 30, w: 60, h: 28 },
      uwaga: 'Projekt przygotowany z Twojego logo. Krawędzie lewa i prawa stykają się na produkcie – w tym miejscu jest łączenie.' }] },
};

const p = new URLSearchParams(location.search).get('p');
const P = PRZYPADKI[p] ?? PRZYPADKI.prosty;
const karta = await (await fetch(`dane/karta-${P.karta}.json`)).json();
const wariant = (P.kolor && karta.warianty.find((w) => w.kolor === P.kolor)) || karta.warianty[0];
const mm = (v) => String(Math.round(v * 10) / 10).replace('.', ',');

// geometria każdego nadruku: wymiary logo liczone z JEDNEJ skali (proporcje grafiki nienaruszalne)
const nadruki = P.nadruki.map((n, i) => {
  const m = karta.miejsca.find((x) => x.nazwa === n.miejsce);
  const g = GRAFIKI[n.grafika];
  const skala = n.szer / g.w, w = n.szer, h = g.h * skala;
  const [bw, bh] = n.obrot % 180 ? [h, w] : [w, h]; // obrys po obrocie
  return { ...n, nr: i + 1, m, g, skala, w, h, bw, bh };
});

/** Grafika w polu (współrzędne mm pola). */
function wPolu(n) {
  const rot = n.obrot === 90 ? `translate(${n.bw} 0) rotate(90)` : n.obrot === 270 ? `translate(0 ${n.bh}) rotate(270)` : n.obrot === 180 ? `translate(${n.bw} ${n.bh}) rotate(180)` : '';
  return `<g transform="translate(${n.x} ${n.y})"><g transform="${rot}"><g transform="scale(${n.skala})">${n.g.svg(n.kolory[0].hex)}</g></g></g>`;
}

/** Nakładka nadruku na zdjęcie: pole zdobienia w % zdjęcia, obrót pola wg dostawcy. Bez rozciągania (meet). */
function naklad(n) {
  const { m } = n, [l, t, w, h] = m.pole, W = m.szerMm, H = m.wysMm;
  // obrót pola u dostawcy bywa opisem kierunku, a nie obrotem ramki: rozstrzygamy po proporcjach ramki na zdjęciu
  const asp = (w * m.w) / (h * m.h), ramkaObrocona = Math.abs(Math.log(asp / (H / W))) < Math.abs(Math.log(asp / (W / H)));
  const r = ramkaObrocona ? (m.obrot || 0) : 0, vb = r % 180 ? `0 0 ${H} ${W}` : `0 0 ${W} ${H}`;
  const rot = r === 90 ? `translate(${H} 0) rotate(90)` : r === 270 ? `translate(0 ${W}) rotate(270)` : r === 180 ? `translate(${W} ${H}) rotate(180)` : '';
  // nadruk dookoła: zdjęcie pokazuje produkt z trzech stron – każda trzecia część projektu na swoim widoku, tło między widokami bez nadruku
  const klip = n.widoczne ? `<clipPath id="klip-${n.nr}">${n.widoczne.map(([a, b]) => `<rect x="${a}" y="0" width="${b - a}" height="${H}" rx="4"/>`).join('')}</clipPath>` : '';
  return `<svg class="wz-naklad${n.widoczne ? ' dookola' : ''}" viewBox="${vb}" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%">${klip}<g transform="${rot}"${klip ? ` clip-path="url(#klip-${n.nr})"` : ''}>${wPolu(n)}</g></svg>`;
}

const znaczniki = (tu) => nadruki.length > 1 ? tu.map((n) => `<span class="wz-nr wz-znacznik" style="left:${n.m.pole[0]}%;top:${n.m.pole[1]}%">${n.nr}</span>`).join('') : '';
const podpisyWidokow = (n) => n.nazwyWidokow ? n.nazwyWidokow.map((nazwa, i) => { const [a, b] = n.widoczne[i]; return `<span class="wz-podpis-widoku" style="left:${n.m.pole[0] + ((a + b) / 2 / n.m.szerMm) * n.m.pole[2]}%">${nazwa}</span>`; }).join('') : '';
const widoki = [...new Set(nadruki.map((n) => n.m.obraz))].map((obraz) => {
  const tu = nadruki.filter((n) => n.m.obraz === obraz);
  const src = obraz.replace('{k}', wariant.k ?? ''), alt = `${esc(karta.nazwa)} – widok: ${tu.map((n) => n.m.etykieta).join(', ')}`;
  if (tu.every((n) => n.m.pole[2] < 6)) { // małe pole (np. rączka): kadr powiększony wokół pola, bez zmiany proporcji
    const n = tu[0], [l, tp, w, h] = n.m.pole, W = n.m.w, H = n.m.h;
    const ch = Math.min(100, h * 1.6), cw = Math.min(100, (ch * H / W) / 1.6);
    const l0 = Math.min(Math.max(l + w / 2 - cw / 2, 0), 100 - cw), t0 = Math.min(Math.max(tp + h / 2 - ch / 2, 0), 100 - ch);
    return `<figure class="wz-widok"><div class="wz-kadr" style="aspect-ratio:${cw * W}/${ch * H}"><div class="wz-scena wz-scena-kadr" style="width:${100 / cw * 100}%;left:${-l0 / cw * 100}%;top:${-t0 / ch * 100}%"><img src="${src}" alt="${alt} (powiększenie)">${tu.map(naklad).join('')}</div></div>
    <figcaption>Powiększenie: ${tu.map((n) => `<span class="wz-nr">${n.nr}</span>${esc(n.m.etykieta)}`).join(' ')}</figcaption></figure>`;
  }
  return `<figure class="wz-widok"><div class="wz-scena"><img src="${src}" alt="${alt}">${tu.map(naklad).join('')}${znaczniki(tu)}${tu.map(podpisyWidokow).join('')}</div>
    <figcaption>${tu.map((n) => `<span class="wz-nr">${n.nr}</span>${esc(n.m.etykieta)}`).join(' ')}</figcaption></figure>`;
}).join('');

/** Opis wymiaru: tekst odsunięty od linii (mx,my) w stronę (nx,ny) o 0,75 wysokości tekstu; JS powiększa go do min. 12 px. */
function opisWymiaru(opis, mx, my, nx, ny, o, t, klasa = '') {
  const x = mx + nx * t * 0.75, y = my + ny * t * 0.75;
  return `<text${klasa ? ` class="${klasa}"` : ''} data-m="${mx} ${my} ${nx} ${ny} ${o} ${t}" x="${x}" y="${y}" font-size="${t}" ${o ? `transform="rotate(${o} ${x} ${y})"` : ''}>${opis}</text>`;
}
function czytelneOpisy() {
  for (const svg of document.querySelectorAll('.wz-pole')) {
    const k = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
    for (const el of svg.querySelectorAll('text[data-m]')) {
      const [mx, my, nx, ny, o, t] = el.dataset.m.split(' ').map(Number), fs = Math.max(t, 12 / k);
      const x = mx + nx * fs * 0.75, y = my + ny * fs * 0.75;
      el.setAttribute('font-size', fs); el.setAttribute('x', x); el.setAttribute('y', y);
      if (o) el.setAttribute('transform', `rotate(${o} ${x} ${y})`);
    }
  }
}

/** Rysunek techniczny jednego nadruku 1:1 (w mm), z wymiarami. */
function rysunek(n) {
  const W = n.m.szerMm, H = n.m.wysMm, s = Math.max(W, H) / 80; // skala opisów
  const t = 3.2 * s, odst = 6 * s, pad = 16 * s;
  const strz = (x1, y1, x2, y2, opis, tx, ty, o = 0) => { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, nx = Math.sign(tx - mx), ny = Math.sign(ty - my);
    return `<g class="wymiar"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${0.22 * s}" marker-start="url(#grot)" marker-end="url(#grot)"/>${opisWymiaru(opis, mx, my, nx, ny, o, t)}</g>`; };
  const szwy = n.dookola ? `<line class="wz-szew" x1="0" y1="${-2 * s}" x2="0" y2="${H + 2 * s}"/><line class="wz-szew" x1="${W}" y1="${-2 * s}" x2="${W}" y2="${H + 2 * s}"/>
    ${opisWymiaru('krawędzie lewa i prawa stykają się na produkcie (łączenie)', W / 2, H + odst + 8 * s, 0, 1, 0, t, 'wz-opis-szwu')}
    ${n.nazwyWidokow ? n.nazwyWidokow.map((nazwa, i) => opisWymiaru(nazwa, (n.widoczne[i][0] + n.widoczne[i][1]) / 2, 0, 0, -1, 0, t, 'wz-opis-widoku')).join('') : ''}` : '';
  return `<svg class="wz-pole${n.dookola ? ' szerokie' : ''}" viewBox="${-pad} ${-pad} ${W + 2 * pad + 4 * s} ${H + 2 * pad + (n.dookola ? 10 * s : 0)}" role="img" aria-label="Pole ${W} × ${H} mm, grafika ${mm(n.bw)} × ${mm(n.bh)} mm">
    <defs><marker id="grot" viewBox="0 0 6 6" refX="3" refY="3" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse"><path d="M0 0 6 3 0 6z" fill="currentColor"/></marker></defs>
    <rect class="wz-ramka" fill="${wariant.barwa || "#fff"}" x="0" y="0" width="${W}" height="${H}" stroke-width="${0.35 * s}" stroke-dasharray="${1.4 * s} ${0.9 * s}"/>
    ${wPolu(n)}${n.dookola ? `<rect class="wz-obrys-logo" x="${n.logo.x}" y="${n.logo.y}" width="${n.logo.w}" height="${n.logo.h}" stroke-width="${0.15 * s}" stroke-dasharray="${0.6 * s} ${0.5 * s}"/>` : `<rect class="wz-obrys-logo" x="${n.x}" y="${n.y}" width="${n.bw}" height="${n.bh}" stroke-width="${0.15 * s}" stroke-dasharray="${0.6 * s} ${0.5 * s}"/>`}${szwy}
    ${strz(0, -odst, W, -odst, `pole ${mm(W)} mm`, W / 2, -odst - 1.6 * s)}
    ${strz(-odst, 0, -odst, H, `pole ${mm(H)} mm`, -odst - 1.8 * s, H / 2, -90)}
    ${n.dookola ? `${strz(n.logo.x, H + odst, n.logo.x + n.logo.w, H + odst, `logo ${mm(n.logo.w)} mm`, n.logo.x + n.logo.w / 2, H + odst + 1.8 * s)}
    ${strz(n.logo.x + n.logo.w + 4 * s, n.logo.y, n.logo.x + n.logo.w + 4 * s, n.logo.y + n.logo.h, `${mm(n.logo.h)} mm`, n.logo.x + n.logo.w + 6 * s, n.logo.y + n.logo.h / 2, 90)}
    ${strz(W + odst, 0, W + odst, n.logo.y, `${mm(n.logo.y)} mm`, W + odst + 2 * s, n.logo.y / 2, 90)}` : `${strz(n.x, H + odst, n.x + n.bw, H + odst, `logo ${mm(n.bw)} mm`, n.x + n.bw / 2, H + odst + 1.8 * s)}
    ${strz(W + odst, n.y, W + odst, n.y + n.bh, `${mm(n.bh)} mm`, W + odst + 2 * s, n.y + n.bh / 2, 90)}
    ${strz(W + odst, 0, W + odst, n.y, `${mm(n.y)} mm`, W + odst + 2 * s, n.y / 2, 90)}`}
  </svg>`;
}

const ok = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const probka = (k) => `<span class="wz-probka" style="background:${k.hex}"></span><strong>${k.nazwa}</strong>`;
const wymiarLogo = (n) => n.dookola ? `projekt ${mm(n.w)} × ${mm(n.h)} mm (całe pole), logo w nim ${mm(n.logo.w)} × ${mm(n.logo.h)} mm, proporcje oryginału` : `${mm(n.bw)} × ${mm(n.bh)} mm, proporcje oryginału${n.obrot ? `, obrót ${n.obrot === 270 ? 90 : n.obrot}°` : ''}`;
const polozenie = (n) => n.dookola ? `logo na środku przodu, ${mm(n.logo.y)} mm od górnej krawędzi pola` : `${mm(n.y)} mm od górnej krawędzi pola, ${Math.abs(n.x + n.bw / 2 - n.m.szerMm / 2) < 0.1 ? 'wyśrodkowane w poziomie' : `${mm(n.x)} mm od lewej`}`;

function kontrole(n) {
  const k = [n.g.pelnyKolor ? 'Grafika 300 dpi w rozmiarze nadruku (nadruk pełnokolorowy)' : 'Plik wektorowy, teksty zamienione na krzywe',
    'Grafika mieści się w polu zdobienia', 'Proporcje logo zgodne z oryginałem'];
  if (!n.g.pelnyKolor) k.push(`Liczba kolorów: ${n.kolory.length} – mieści się w limicie techniki (${n.m.techniki.find((t) => t.nazwa === n.technika)?.maxKolory ?? '?'})`);
  return `<ul class="wz-kontrole">${k.map((x) => `<li>${ok}<span>${x}</span></li>`).join('')}</ul>`;
}

const karty = nadruki.map((n) => n.takSamoJak ? `<section class="wz-karta zwinieta" id="nadruk-${n.nr}" aria-labelledby="wz-k${n.nr}">
  <h2 id="wz-k${n.nr}"><span class="wz-nr duzy">${n.nr}</span>Nadruk ${n.nr} z ${nadruki.length}: ${esc(n.m.etykieta)} <span class="wz-plakietka">${esc(n.technika)}</span></h2>
  <p class="wz-takie-samo">Ten sam projekt co <a href="#nadruk-${n.takSamoJak}">nadruk ${n.takSamoJak}</a>: to samo logo, rozmiar ${mm(n.bw)} × ${mm(n.bh)} mm, położenie i kolor. Jedna matryca, bez dodatkowej przygotowalni.</p>
</section>` : `<section class="wz-karta" id="nadruk-${n.nr}" aria-labelledby="wz-k${n.nr}">
  <h2 id="wz-k${n.nr}"><span class="wz-nr duzy">${n.nr}</span>Nadruk ${n.nr} z ${nadruki.length}: ${esc(n.m.etykieta)} <span class="wz-plakietka">${esc(n.technika)}</span></h2>
  ${n.takSamoJak ? `<p class="wz-takie-samo">Ten sam projekt co nadruk ${n.takSamoJak} – to samo logo, rozmiar i kolor. Jedna matryca, bez dodatkowej przygotowalni.</p>` : ''}
  <div class="wz-karta-uklad${n.dookola ? ' szeroki' : ''}"><figure class="wz-techniczny">${rysunek(n)}<figcaption>Rysunek techniczny w milimetrach. Tło = kolor produktu. Ramka pola nie jest drukowana.</figcaption></figure>
    <div><table class="wz-tabela"><tbody>
      <tr><th scope="row">Miejsce</th><td>${esc(n.m.etykieta)} (pole ${mm(n.m.szerMm)} × ${mm(n.m.wysMm)} mm)</td></tr>
      <tr><th scope="row">Technika</th><td>${esc(n.technika)}${n.g.pelnyKolor ? '' : `, ${n.kolory.length} kolor`}</td></tr>
      <tr><th scope="row">Wymiar</th><td>${wymiarLogo(n)}</td></tr>
      <tr><th scope="row">Położenie</th><td>${polozenie(n)}</td></tr>
      <tr><th scope="row">Kolor</th><td>${n.kolory.map((k) => `${probka(k)} <span class="wz-szary">– ${k.opis}</span>`).join('<br>')}</td></tr>
      ${n.uwaga ? `<tr><th scope="row">Uwaga</th><td>${n.uwaga}</td></tr>` : ''}</tbody></table>
      <h3>Sprawdzone przez robota</h3>${kontrole(n)}</div></div>
</section>`).join('');

const zestawienie = `<table class="wz-tabela wz-zestaw"><thead><tr><th scope="col">#</th><th scope="col">Miejsce</th><th scope="col" class="kol-technika">Technika</th><th scope="col" class="kol-kolor">Kolor</th><th scope="col">Wymiar</th></tr></thead><tbody>
  ${nadruki.map((n) => `<tr><td><a class="wz-nr" href="#nadruk-${n.nr}">${n.nr}</a></td><td>${esc(n.m.etykieta)}<span class="technika-pod">${esc(n.technika)}</span></td><td class="kol-technika">${esc(n.technika)}</td><td class="kol-kolor">${n.kolory.map((k) => `<span class="bez-lamania">${probka(k)}</span>`).join(' ')}</td><td><span class="bez-lamania">${n.dookola ? `${mm(n.w)} × ${mm(n.h)} mm` : `${mm(n.bw)} × ${mm(n.bh)} mm`}</span>${n.takSamoJak ? ` <span class="wz-szary bez-lamania">jak nr ${n.takSamoJak}</span>` : ''}</td></tr>`).join('')}
</tbody></table>`;

const projekt = { nr: 'PRJ-2026-00142', wersja: 1, data: '18.12.2026, 14:32' };
const wiele = nadruki.length > 1;
document.getElementById('tresc').innerHTML = `<div class="kontener wz">
  <nav class="wz-przypadki" aria-label="Przykłady (tylko w makiecie)">${Object.entries(PRZYPADKI).map(([k, v]) => `<a href="?p=${k}"${P === v ? ' aria-current="page"' : ''}>${v.tytul}</a>`).join('')}</nav>
  <header class="wz-glowa">
    <div><p class="wz-etykieta">Wizualizacja do akceptacji</p><h1>Ostatni rzut oka przed produkcją</h1></div>
    <dl class="wz-numer"><div><dt>Projekt</dt><dd class="liczba">${projekt.nr}</dd></div><div><dt>Wersja</dt><dd class="liczba">${projekt.wersja}</dd></div><div><dt>Utworzono</dt><dd class="liczba">${projekt.data}</dd></div></dl>
  </header>
  <section class="wz-przeglad" aria-labelledby="wz-przeglad">
    <h2 id="wz-przeglad">${esc(karta.nazwa)}${wariant.kolor ? `, ${esc(wariant.kolor.toLowerCase().replace('bialy', 'biały'))}` : ''}&nbsp;· ${P.naklad}&nbsp;szt.&nbsp;· ${nadruki.length}&nbsp;${nadruki.length === 1 ? 'nadruk' : 'nadruki'}</h2>
    <div class="wz-widoki">${widoki}</div>
    <p class="wz-szary wz-maly">Podgląd na zdjęciu pokazuje miejsce i proporcje. Wiążące są wymiary i kolory z rysunków technicznych poniżej.</p>
    ${wiele ? zestawienie : ''}
  </section>
  ${karty}
  <section class="wz-akceptacja" aria-labelledby="wz-warunki">
    <h2 id="wz-warunki">Warunki akceptacji projektu</h2>
    <p>Sprawdź dokładnie cały projekt: treść i pisownię, logo, kolory, rozmiar i miejsce każdego nadruku. Do złożenia zamówienia możesz go zmieniać bez opłat – każda zmiana to nowa wersja do akceptacji. Akceptacja oznacza zgodę na produkcję w tej postaci. Zmiany po złożeniu zamówienia są płatne, zależnie od etapu realizacji i nakładu pracy, a po rozpoczęciu produkcji mogą być niemożliwe. Za błędy widoczne w zaakceptowanym projekcie, których nie zgłoszono przed akceptacją, odpowiada zamawiający. Pełne zasady: <a href="#" data-makieta="W sklepie: regulamin sklepu.">regulamin</a>.</p>
    <ul class="wz-uwagi"><li>Kolor na ekranie to przybliżenie. Wiążący jest numer Pantone, a przy pełnym kolorze – kolory z pliku.</li><li>Na kolorowym produkcie ta sama farba wygląda inaczej niż na białym.</li><li class="wz-szary">PANTONE® jest znakiem towarowym Pantone LLC. Sklep nie jest powiązany z Pantone.</li></ul>
    <label class="wz-zgoda"><input type="checkbox" id="wz-zgoda"><span>Sprawdziłem(-am) ${wiele ? `wszystkie nadruki (${nadruki.length})` : 'projekt'} i akceptuję ${wiele ? 'je' : 'go'} do produkcji zgodnie z warunkami akceptacji.</span></label>
    <p class="wz-podsumowanie">Akceptujesz: projekt ${projekt.nr}, wersja ${projekt.wersja} · ${nadruki.length}&nbsp;${nadruki.length === 1 ? 'nadruk' : 'nadruki'} · kolory: ${[...new Set(nadruki.flatMap((n) => n.kolory.map((k) => k.nazwa)))].join(', ')}</p>
    <div class="wz-przyciski"><button type="button" class="przycisk" id="wz-akceptuj" disabled>Akceptuję projekt</button>
      <a class="przycisk drugi" href="#" data-makieta="W sklepie: powrót do edytora, zmiany tworzą wersję 2.">Wróć do edycji</a>
      <a class="przycisk drugi" href="#" data-makieta="W sklepie: PDF tej strony (bez danych dostawcy).">Pobierz PDF</a></div>
    <p class="wz-stempel" id="wz-stempel" hidden></p>
  </section>
</div>`;

osadz('gadzety');
czytelneOpisy();
addEventListener('resize', czytelneOpisy);
const zgoda = document.getElementById('wz-zgoda'), przycisk = document.getElementById('wz-akceptuj');
zgoda.addEventListener('change', () => { przycisk.disabled = !zgoda.checked; });
przycisk.addEventListener('click', () => {
  const s = document.getElementById('wz-stempel');
  s.innerHTML = `${ok}<span>Zaakceptowano: Jan Przykładowy, Kawiarnia Pod Lipą (przykład), jan@example.com · 18.12.2026, 14:41 · wersja 1${wiele ? `, nadruki 1–${nadruki.length}` : ''}. Ten zapis trafia do PDF i do zamówienia.</span>`;
  s.hidden = false; przycisk.disabled = true; zgoda.disabled = true;
});

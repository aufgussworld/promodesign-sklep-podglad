/* „Mam gotowy projekt”: szablon do pobrania (SVG i PDF w skali 1:1) i sprawdzenie pliku od grafika.
   ZASADA: arkusz szablonu ma dokładnie wymiary pola. Grafik, który zapisze cały arkusz, od razu ma dobre proporcje i milimetry.
   Napisy szablonu to krzywe, więc wyglądają tak samo w każdym programie, a PDF nie potrzebuje czcionki z polskimi literami. */
import { parse } from './kreator/opentype.min.mjs';

/** Kolor linii szablonu; po nim (i po nazwie warstwy) sklep poznaje linie zostawione w pliku. */
export const KOLOR_LINII = '#E6007E';
export const SPADY = [1, 2, 3, 5];
const MM = 72 / 25.4; // punkty PDF na milimetr
export const mmk = (v, m = 1) => String(Math.round(v * 10 ** m) / 10 ** m).replace('.', ',');
const obie = (a, b) => `${mmk(a)} × ${mmk(b)} mm`;
const esc = (x) => String(x ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Gadżet z umowy albo samo miejsce z koszyka ({ W, H, ksztalt, nazwa }). */
function pole(g) {
  const { W, H } = g.pole ?? g, widoczne = g.widoczne ?? W, n = g.naczynie ?? null;
  return { W, H, elipsa: g.ksztalt === 'elipsa' || g.ksztalt === 'kolo', ucho: Boolean(n?.ucho), dookola: Boolean(n) && W > widoczne + 1, zwezane: Boolean(n) && n.walec === false, widoczne, srodki: g.srodki ?? [W / 2], technika: g.technika ?? null, nazwa: g.pole ? g.nazwa : '', miejsce: g.pole ? g.miejsce : g.nazwa ?? '' };
}
/** Te same marginesy, których trzymają się układy kreatora (projekt, 6.3 p. 5). */
export function marginesy(g) {
  const p = pole(g);
  if (p.dookola) return { x: 10, y: p.H < 50 ? p.H * 0.1 : 5 };
  const m = Math.max(1, Math.min(p.W, p.H) * 0.05); return { x: m, y: m };
}
/** Ile pikseli trzeba na ostry druk całego pola. */
export const potrzebnePx = (W, H) => [Math.ceil(W / 25.4 * 300 - 1e-6), Math.ceil(H / 25.4 * 300 - 1e-6)];

// ── Rysunek szablonu ────────────────────────────────────
const kroje = new Map();
const kroj = (plik) => { if (!kroje.has(plik)) kroje.set(plik, fetch(new URL(`kreator/kroje/${plik}`, import.meta.url)).then((r) => r.arrayBuffer()).then((b) => parse(b))); return kroje.get(plik); };
const gruby = () => kroj('BarlowCondensed-SemiBold.ttf'), zwykly = () => kroj('BarlowCondensed-Medium.ttf');
/** Napis jako krzywe: x, y = punkt zaczepienia na linii pisma, `obrot` w stopniach. */
function napis(f, t, x, y, r, { kotwica = 'srodek', obrot = 0 } = {}) {
  const szer = f.getAdvanceWidth(t, r), dx = { start: 0, srodek: -szer / 2, koniec: -szer }[kotwica], a = obrot * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  const P = (px, py) => [x + (px + dx) * c - py * s, y + (px + dx) * s + py * c];
  return { typ: 'napis', szer, d: f.getPath(t, 0, 0, r).commands.map((k) => ({ M: () => ['M', P(k.x, k.y)], L: () => ['L', P(k.x, k.y)], Q: () => ['Q', P(k.x1, k.y1), P(k.x, k.y)], C: () => ['C', P(k.x1, k.y1), P(k.x2, k.y2), P(k.x, k.y)], Z: () => ['Z'] })[k.type]()) };
}
const linia = (punkty, { zamk = false, kreski = null, g = 0.25 } = {}) => ({ typ: 'linia', punkty, zamk, kreski, g });
const prostokat = (x, y, w, h, o) => linia([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { zamk: true, ...o });
const elipsa = (cx, cy, rx, ry, o) => ({ typ: 'elipsa', cx, cy, rx, ry, kreski: null, g: 0.25, ...o });
async function rysunek(g) {
  const p = pole(g), { W, H } = p, m = marginesy(g), f = await gruby(), w = [], cienko = H < 14;
  const G = Math.min(0.3, Math.max(0.12, Math.min(W, H) * 0.012)), kr = [G * 8, G * 4], kropki = [G * 1.6, G * 5];
  w.push(p.elipsa ? elipsa(W / 2, H / 2, W / 2, H / 2, { g: G }) : prostokat(0, 0, W, H, { g: G }));
  w.push(p.elipsa ? elipsa(W / 2, H / 2, W / 2 - m.x, H / 2 - m.y, { g: G, kreski: kr }) : prostokat(m.x, m.y, W - 2 * m.x, H - 2 * m.y, { g: G, kreski: kr }));
  const r = Math.min(4.2, Math.max(1.3, Math.min(W, H) * 0.045)), opis = [`Pole ${obie(W, H)}`, p.dookola ? `Margines: ${mmk(m.x)} mm z boków, ${mmk(m.y)} mm u góry i u dołu` : `Margines ${mmk(m.x)} mm`];
  if (p.dookola) {
    const strony = p.ucho ? [['Ucho z lewej', p.srodki[0]], ['Ucho z prawej', p.srodki[1] ?? W - p.srodki[0]]] : [['Przód', W / 2]];
    for (const [t, x] of strony) {
      for (const k of [-1, 1]) { const xx = x + k * p.widoczne / 2; if (xx > m.x + 0.5 && xx < W - m.x - 0.5) w.push(linia([[xx, m.y], [xx, H - m.y]], { g: G, kreski: kropki })); }
      const [a, b] = [Math.max(m.x, x - p.widoczne / 2), Math.min(W - m.x, x + p.widoczne / 2)]; w.push(napis(f, t, (a + b) / 2, m.y + r * 1.35, r)); // środek tego, co z tej strony widać na polu
    }
    const brzeg = p.ucho ? 'tu jest ucho' : 'styk brzegów'; // po bokach arkusza, w pasie, w którym i tak nic nie stoi
    w.push(napis(f, brzeg, m.x / 2 + r * 0.35, H / 2, r, { obrot: -90 }), napis(f, brzeg, W - m.x / 2 - r * 0.35, H / 2, r, { obrot: 90 }));
    if (p.ucho) { w.push(linia([[W / 2, m.y], [W / 2, H - m.y]], { g: G, kreski: kropki })); w.push(napis(f, 'naprzeciw ucha', W / 2 - r * 0.6, H / 2, r, { obrot: -90 })); }
    w.push(napis(f, opis.join('. '), p.ucho ? Math.max(m.x, p.srodki[0] - p.widoczne / 2) + r * 0.6 : W / 2, H - m.y - r * 0.7, r * 0.82, { kotwica: p.ucho ? 'start' : 'srodek' }));
  } else if (cienko) w.push(napis(f, opis.join(', ').toLowerCase().replace(/^p/, 'P'), W / 2, H / 2 + r * 0.35, r));
  else {
    const k = Math.min(W, H) * 0.05;
    w.push(linia([[W / 2 - k, H / 2], [W / 2 + k, H / 2]], { g: G }), linia([[W / 2, H / 2 - k], [W / 2, H / 2 + k]], { g: G }));
    const y = p.elipsa ? H - m.y - H * 0.16 : H - m.y - r * 2, x = p.elipsa || W < 60 ? W / 2 : m.x + r * 0.7, kot = p.elipsa || W < 60 ? 'srodek' : 'start';
    opis.forEach((t, i) => w.push(napis(f, t, x, y + i * r * 1.2, r, { kotwica: kot })));
  }
  return { ...p, m, w };
}
const L = (v) => String(Math.round(v * 1000) / 1000);
const dSvg = (d) => d.map(([k, ...pk]) => k + pk.map(([x, y]) => `${L(x)} ${L(y)}`).join(' ')).join('');
const naSvg = (e) => (e.typ === 'napis' ? `<path d="${dSvg(e.d)}" fill="${KOLOR_LINII}" stroke="none"/>`
  : e.typ === 'elipsa' ? `<ellipse cx="${L(e.cx)}" cy="${L(e.cy)}" rx="${L(e.rx)}" ry="${L(e.ry)}" stroke-width="${L(e.g)}"${e.kreski ? ` stroke-dasharray="${e.kreski.map(L).join(' ')}"` : ''}/>`
    : `<path d="${e.punkty.map(([x, y], i) => `${i ? 'L' : 'M'}${L(x)} ${L(y)}`).join('')}${e.zamk ? 'Z' : ''}" stroke-width="${L(e.g)}"${e.kreski ? ` stroke-dasharray="${e.kreski.map(L).join(' ')}"` : ''}/>`);
/** Same linie szablonu (warstwa „szablon”), do położenia na projekcie albo na miniaturze. */
export async function linieSzablonu(g) { const r = await rysunek(g); return `<g id="szablon" fill="none" stroke="${KOLOR_LINII}">${r.w.map(naSvg).join('')}</g>`; }
/** Szablon SVG: arkusz = pole nadruku, w milimetrach. */
export async function szablonSvg(g) {
  const p = pole(g), tytul = [p.nazwa, p.miejsce, obie(p.W, p.H)].filter(Boolean).join(', ');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${L(p.W)}mm" height="${L(p.H)}mm" viewBox="0 0 ${L(p.W)} ${L(p.H)}">
<title>${esc(`Szablon nadruku: ${tytul}`)}</title>
<desc>Arkusz ma dokładnie wymiary pola nadruku. Rysuj w warstwie „projekt”, a warstwę „szablon” usuń przed zapisem.</desc>
<g id="projekt"></g>
${await linieSzablonu(g)}
</svg>`;
}

// ── PDF bez bibliotek: linie i krzywe ───────────────────
const n2 = (v) => (Math.round(v * 10000) / 10000).toString();
const kolorPdf = (hex) => [1, 3, 5].map((i) => n2(parseInt(hex.slice(i, i + 2), 16) / 255)).join(' ');
function naPdf(e) {
  if (e.typ === 'napis') {
    let t = [0, 0]; // PDF nie zna krzywych drugiego stopnia, więc zamieniamy je na sześcienne
    const o = e.d.map(([k, ...q]) => {
      if (k === 'Z') return 'h';
      const z = q.at(-1), pkt = k === 'Q' ? [[t[0] + 2 / 3 * (q[0][0] - t[0]), t[1] + 2 / 3 * (q[0][1] - t[1])], [z[0] + 2 / 3 * (q[0][0] - z[0]), z[1] + 2 / 3 * (q[0][1] - z[1])], z] : q; t = z;
      return `${pkt.flat().map(n2).join(' ')} ${{ M: 'm', L: 'l', Q: 'c', C: 'c' }[k]}`;
    });
    return `${o.join('\n')}\nf`;
  }
  const kreska = `${n2(e.g)} w [${(e.kreski ?? []).map(n2).join(' ')}] 0 d`;
  if (e.typ === 'linia') return `${kreska}\n${e.punkty.map(([x, y], i) => `${n2(x)} ${n2(y)} ${i ? 'l' : 'm'}`).join('\n')}\n${e.zamk ? 's' : 'S'}`;
  const c = 0.5522847498, { cx, cy, rx, ry } = e, P = (a, b) => `${n2(cx + a * rx)} ${n2(cy + b * ry)}`;
  return `${kreska}\n${P(1, 0)} m\n${P(1, c)} ${P(c, 1)} ${P(0, 1)} c\n${P(-c, 1)} ${P(-1, c)} ${P(-1, 0)} c\n${P(-1, -c)} ${P(-c, -1)} ${P(0, -1)} c\n${P(c, -1)} ${P(1, -c)} ${P(1, 0)} c\ns`;
}
/** Strona w mm, y w dół, jak w SVG; `barwa` = kolor linii i napisów. */
const strona = (H, grupy) => `${n2(MM)} 0 0 ${n2(-MM)} 0 ${n2(H * MM)} cm\n${grupy.map(({ barwa, macierz, w }) => `q ${macierz ? `${macierz.map(n2).join(' ')} cm ` : ''}${kolorPdf(barwa)} RG ${kolorPdf(barwa)} rg\n${w.map(naPdf).join('\n')}\nQ`).join('\n')}`;
/** Napisy w krzywych ważą ponad megabajt, więc treść stron idzie spakowana (zlib, czyli FlateDecode). */
async function spakuj(t) { const b = new Uint8Array(await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return s; }
async function zlozPdf(strony, tytul) {
  const obj = ['<< /Type /Catalog /Pages 2 0 R >>', `<< /Type /Pages /Kids [${strony.map((_, i) => `${4 + i * 2} 0 R`).join(' ')}] /Count ${strony.length} >>`, `<< /Title <FEFF${[...tytul].map((z) => z.charCodeAt(0).toString(16).padStart(4, '0')).join('').toUpperCase()}> >>`];
  const paczki = await Promise.all(strony.map((x) => spakuj(x.tresc)));
  strony.forEach(({ W, H }, i) => {
    const pudlo = `[0 0 ${n2(W * MM)} ${n2(H * MM)}]`;
    obj.push(`<< /Type /Page /Parent 2 0 R /MediaBox ${pudlo} /TrimBox ${pudlo} /Resources << >> /Contents ${5 + i * 2} 0 R >>`, `<< /Filter /FlateDecode /Length ${paczki[i].length} >>\nstream\n${paczki[i]}\nendstream`);
  });
  let s = '%PDF-1.4\n'; const gdzie = [];
  obj.forEach((o, i) => { gdzie.push(s.length); s += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = s.length;
  s += `xref\n0 ${obj.length + 1}\n0000000000 65535 f \n${gdzie.map((x) => `${String(x).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${obj.length + 1} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
}
/** Co powiedzieć grafikowi: druga strona PDF. */
export function wskazowki(g) {
  const p = pole(g), m = marginesy(g), t = p.technika, px = potrzebnePx(p.W, p.H);
  return [
    `Pierwsza strona to arkusz w skali 1:1. Ma dokładnie ${obie(p.W, p.H)}, tyle samo co pole nadruku.`,
    `Linia ciągła to krawędź pola, a przerywana to bezpieczny margines${p.dookola ? `: ${mmk(m.x)} mm z boków, ${mmk(m.y)} mm u góry i u dołu` : `: ${mmk(m.x)} mm`}. Logo i teksty trzymaj w środku.`,
    ...(p.dookola ? [`Z jednej strony widać ok. ${mmk(p.widoczne, 0)} mm nadruku. Granice pokazują linie kropkowane.`, p.ucho ? 'Ucho stoi przy lewej i prawej krawędzi arkusza, dlatego kubek ma dwa przody.' : 'Lewa i prawa krawędź spotykają się z tyłu, więc postaraj się, żeby do siebie pasowały.'] : []),
    ...(p.zwezane ? ['Naczynie zwęża się ku dołowi. Długie proste linie wyjdą na nim lekkim łukiem.'] : []),
    ...(p.elipsa ? ['Wszystko, co wystaje poza owal, zostanie przycięte.'] : []),
    ...(t ? [{ pelny: `Technika: ${t.nazwa.toLowerCase()}. Możesz użyć zdjęć i przejść kolorów.${t.biel ? '' : ' Bieli nie drukujemy, w tych miejscach zostaje goły gadżet.'}`, farby: `Technika: ${t.nazwa.toLowerCase()}, ${t.maxKolory === 1 ? 'jedna farba' : `najwyżej ${t.maxKolory} farb${t.maxKolory < 5 ? 'y' : ''}`}. Same płaskie kolory, bez zdjęć, przejść i półprzezroczystości.`, folia: `Technika: ${t.nazwa.toLowerCase()}. Płaskie kształty, bez zdjęć i przejść.`, grawer: `Technika: ${t.nazwa.toLowerCase()}. Liczy się sam kształt, koloru nie ma.` }[t.klasa]] : []),
    t && t.klasa !== 'pelny' ? 'Zapisz plik jako SVG. PNG i JPG tej technice nie wystarczą.' : `Zapisz plik jako SVG, PNG albo JPG. PNG i JPG potrzebują co najmniej ${px[0]} × ${px[1]} pikseli.`,
    'Teksty zamień na krzywe. Ukryj warstwę z liniami szablonu, zanim zapiszesz plik.',
    'Spad nie jest potrzebny. Jeśli go dodasz, to równo z każdej strony: 1, 2, 3 albo 5 mm. Sklep go przytnie.',
  ];
}
function lam(f, t, r, szer) { const w = []; let x = ''; for (const s of t.split(' ')) { if (x && f.getAdvanceWidth(`${x} ${s}`, r) > szer) { w.push(x); x = s; } else x = x ? `${x} ${s}` : s; } return [...w, x]; }
/** Szablon PDF: strona 1 = arkusz 1:1, strona 2 (A4) = opis dla grafika. */
export async function szablonPdf(g) {
  const r = await rysunek(g), B = await gruby(), Z = await zwykly(), G = '#3C3C3E', w2 = [], x0 = 20, szer = 170;
  w2.push(napis(B, 'Szablon nadruku', x0, 32, 11, { kotwica: 'start' }));
  let y = 41; for (const t of [r.nazwa, [r.miejsce, obie(r.W, r.H)].filter(Boolean).join(', ')].filter(Boolean)) { w2.push(napis(Z, t, x0, y, 5.4, { kotwica: 'start' })); y += 7; }
  const k = Math.min(1, szer / r.W, 90 / r.H), yr = y + 3; y = yr + r.H * k + 13;
  for (const t of wskazowki(g)) { lam(Z, t, 5, szer - 6).forEach((x, i) => { if (!i) w2.push(linia([[x0, y - 1.6], [x0 + 2.4, y - 1.6]], { g: 0.5 })); w2.push(napis(Z, x, x0 + 6, y, 5, { kotwica: 'start' })); y += 6.4; }); y += 1.8; }
  return zlozPdf([{ W: r.W, H: r.H, tresc: strona(r.H, [{ barwa: KOLOR_LINII, w: r.w }]) }, { W: 210, H: 297, tresc: strona(297, [{ barwa: G, w: w2 }, { barwa: KOLOR_LINII, macierz: [k, 0, 0, k, x0, yr], w: r.w }]) }], `Szablon nadruku: ${[r.nazwa, r.miejsce].filter(Boolean).join(', ')}`);
}
const bezOgonkow = (x) => x.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const nazwaSzablonu = (g, rozsz) => { const p = pole(g); return `szablon-${bezOgonkow([p.nazwa, p.miejsce].filter(Boolean).join(' '))}-${mmk(p.W).replace(',', '-')}x${mmk(p.H).replace(',', '-')}mm.${rozsz}`; };
export async function pobierzSzablon(g, rozsz) {
  const tresc = rozsz === 'pdf' ? await szablonPdf(g) : await szablonSvg(g), a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([tresc], { type: rozsz === 'pdf' ? 'application/pdf' : 'image/svg+xml' })); a.download = nazwaSzablonu(g, rozsz);
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

// ── Plik od grafika ─────────────────────────────────────
const JEDN = { mm: 1, cm: 10, in: 25.4, pt: 25.4 / 72, pc: 25.4 / 6 };
const wMm = (x) => { const k = /^\s*([\d.]+)\s*(mm|cm|in|pt|pc)\s*$/i.exec(x ?? ''); return k ? Number(k[1]) * JEDN[k[2].toLowerCase()] : null; };
const tekstPliku = (adres) => new TextDecoder().decode(Uint8Array.from(atob(adres.split(',')[1]), (c) => c.charCodeAt(0)));
const adresSvg = (t) => `data:image/svg+xml;base64,${btoa(String.fromCharCode(...new TextEncoder().encode(t)))}`;
const czytajSvg = (t) => { const d = new DOMParser().parseFromString(t, 'image/svg+xml').documentElement; if (d.nodeName !== 'svg') throw new Error('To nie jest poprawny plik SVG. Zapisz go jeszcze raz i spróbuj ponownie.'); return d; };
const wczytajObraz = async (adres) => { const i = new Image(); i.src = adres; await i.decode(); return i; };
const naPlotno = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
/** Milimetry zapisane w obrazku: PNG trzyma je w pHYs, JPG w nagłówku JFIF albo w EXIF. */
function mmObrazka(b, [w, h]) {
  const v = new DataView(b);
  if (v.byteLength > 40 && v.getUint32(0) === 0x89504E47) { for (let i = 8; i + 21 < v.byteLength;) { const dl = v.getUint32(i), typ = v.getUint32(i + 4); if (typ === 0x70485973 && v.getUint8(i + 16) === 1) return [w / v.getUint32(i + 8) * 1000, h / v.getUint32(i + 12) * 1000]; if (typ === 0x49444154) break; i += dl + 12; } return null; }
  if (v.byteLength < 4 || v.getUint16(0) !== 0xFFD8) return null;
  const naMm = (j, x, y) => { const k = { 1: 25.4, 2: 10 }[j]; return k && x > 1 && y > 1 ? [w / x * k, h / y * k] : null; };
  try {
    for (let i = 2; i + 20 < v.byteLength && v.getUint8(i) === 0xFF && v.getUint8(i + 1) !== 0xDA; i += 2 + v.getUint16(i + 2)) {
      const typ = v.getUint16(i), znak = v.getUint32(i + 4);
      if (typ === 0xFFE0 && znak === 0x4A464946) { const mm = naMm(v.getUint8(i + 11), v.getUint16(i + 12), v.getUint16(i + 14)); if (mm) return mm; }
      if (typ !== 0xFFE1 || znak !== 0x45786966) continue;
      const o = i + 10, le = v.getUint16(o) === 0x4949, ifd = o + v.getUint32(o + 4, le), r = {}; // rozdzielczość leży w pierwszym katalogu: 0x11A, 0x11B, jednostka 0x128
      for (let n = 0; n < v.getUint16(ifd, le); n++) { const e = ifd + 2 + n * 12, id = v.getUint16(e, le); if (id === 0x128) r[id] = v.getUint16(e + 8, le); else if (id === 0x11A || id === 0x11B) { const q = o + v.getUint32(e + 8, le); r[id] = v.getUint32(q, le) / v.getUint32(q + 4, le); } }
      const mm = naMm((r[0x128] ?? 2) - 1, r[0x11A], r[0x11B]); if (mm) return mm;
    }
  } catch { /* ucięty nagłówek: plik po prostu nie podaje milimetrów */ }
  return null;
}
/** Zostawione linie: w SVG po nazwie warstwy albo po kolorze. Znikają tylko one. */
function usunLinie(d) {
  const linie = new Set(d.querySelectorAll('[id^="szablon" i]')), rgb = 'rgb(230, 0, 126)';
  for (const x of d.querySelectorAll('path, rect, ellipse, circle, line, polyline, polygon')) if ([x.getAttribute('stroke'), x.style?.stroke].some((k) => k && (k.toUpperCase() === KOLOR_LINII || k === rgb))) linie.add(x);
  const ile = [...linie].reduce((s, x) => s + (x.children.length || 1), 0); linie.forEach((x) => x.remove()); return ile;
}
/** W obrazku linii nie usuniemy, ale poznamy je: różowy ślad tam, gdzie szablon ma margines. */
function widacLinie(img, g) {
  const p = pole(g), m = marginesy(g), [c, k] = naPlotno(img.naturalWidth, img.naturalHeight), { width: w, height: h } = c; k.drawImage(img, 0, 0);
  const rozowy = (d, i) => d[i + 3] > 100 && d[i] > 190 && d[i + 1] < 110 && Math.abs(d[i + 2] - 126) < 60, zapas = Math.max(2, Math.round(h * 0.004));
  if (p.elipsa) { let ile = 0; for (let a = 0; a < 360; a++) { const r = a * Math.PI / 180, x = Math.round(w / 2 + Math.cos(r) * (p.W / 2 - m.x) * w / p.W), y = Math.round(h / 2 + Math.sin(r) * (p.H / 2 - m.y) * h / p.H), d = k.getImageData(Math.max(0, x - 1), Math.max(0, y - 1), 3, 3).data; for (let i = 0; i < d.length; i += 4) if (rozowy(d, i)) { ile++; break; } } return ile > 90; }
  return [m.y, p.H - m.y].some((y) => { const y0 = Math.max(0, Math.round(y / p.H * h) - zapas), d = k.getImageData(0, y0, w, Math.min(h - y0, 2 * zapas + 1)).data; let ile = 0; for (let x = 0; x < w; x++) for (let j = 0; j < d.length / 4 / w; j++) if (rozowy(d, (j * w + x) * 4)) { ile++; break; } return ile > w * 0.25; });
}
/** Zdjęcia wklejone do SVG liczą się w pikselach: bierzemy najsłabsze z nich. */
async function pikseleWSvg(d) {
  const obrazy = [...d.querySelectorAll('image')].map((x) => x.getAttribute('href') ?? x.getAttributeNS('http://www.w3.org/1999/xlink', 'href') ?? '');
  if (obrazy.some((h) => !h.startsWith('data:'))) throw new Error('W pliku jest zdjęcie podpięte z dysku grafika, a nie wklejone. Poproś o plik z osadzonymi zdjęciami.');
  const pud = document.createElement('div'); pud.style.cssText = 'position:absolute;left:-9999px;top:0;width:1000px'; const k = document.importNode(d, true); k.setAttribute('width', '1000'); k.removeAttribute('height'); pud.append(k); document.body.append(pud);
  const szer = [...k.querySelectorAll('image')].map((x) => x.getBoundingClientRect().width), px = await Promise.all(obrazy.map((h) => wczytajObraz(h).then((i) => i.naturalWidth))); pud.remove();
  return Math.round(Math.min(...px.map((x, i) => x / Math.max(1, szer[i]) * 1000)));
}
/** Czyta plik i zapisuje fakty, bez oceny. `wczytaj` = wspólne czytanie plików sklepu (wczytajPlik z nadruk.js: kolory, tekst, przejścia). */
export async function wczytajProjekt(plik, g, wczytaj) {
  let usuniete = 0, d = null, mm = null, w, h;
  if (/\.svg$/i.test(plik.name)) {
    d = czytajSvg(await plik.text()); usuniete = usunLinie(d);
    const vb = d.getAttribute('viewBox')?.trim().split(/[\s,]+/).map(Number), a = wMm(d.getAttribute('width')), b = wMm(d.getAttribute('height')), sx = parseFloat(d.getAttribute('width')), sy = parseFloat(d.getAttribute('height'));
    if (a && b) mm = [a, b];
    [w, h] = vb?.length === 4 ? [vb[2], vb[3]] : [sx, sy];
    if (!vb && w > 0 && h > 0) d.setAttribute('viewBox', `0 0 ${w} ${h}`);
    plik = new File([new XMLSerializer().serializeToString(d)], plik.name, { type: 'image/svg+xml' });
  }
  const p = await wczytaj(plik), x = { ...p, id: 'proba', rola: 'kompozycja', mm, usuniete, widacLinie: false, linia: null };
  if (d) { if (w > 0 && h > 0) Object.assign(x, { w, h }); if (p.osadzony) { const px = await pikseleWSvg(d); x.px = [px, Math.round(px * x.h / x.w)]; } } else {
    x.mm = mmObrazka(await plik.arrayBuffer(), p.px); x.tlo = false;
    x.widacLinie = widacLinie(await wczytajObraz(p.adres), g);
  }
  return x;
}
/** Spad, który robot pozna sam: plik podaje milimetry i jest większy od pola o równy pas. */
export function spadPliku(p, g) {
  if (!p.mm) return 0;
  const { W, H } = pole(g), dx = (p.mm[0] - W) / 2, dy = (p.mm[1] - H) / 2;
  return SPADY.find((s) => Math.abs(dx - s) <= 0.25 && Math.abs(dy - s) <= 0.25) ?? 0;
}
/** Plik po obcięciu spadu, a w polu owalnym przycięty do owalu. Oryginał zostaje bez zmian. */
export async function przygotuj(p, g, spad = 0) {
  const { W, H, elipsa: owal } = pole(g); if (!spad && !owal) return p;
  const c = spad * p.w / (W + 2 * spad), w = p.w - 2 * c, h = p.h - 2 * c, k = Math.min(W / w, H / h), rx = W / 2 / k, ry = H / 2 / k;
  if (p.typ === 'SVG') {
    const d = czytajSvg(tekstPliku(p.adres)), [x, y] = d.getAttribute('viewBox')?.trim().split(/[\s,]+/).map(Number) ?? [0, 0];
    if (owal) { const NS = 'http://www.w3.org/2000/svg', gr = document.createElementNS(NS, 'g'), kl = document.createElementNS(NS, 'clipPath'), el = document.createElementNS(NS, 'ellipse'); for (const [a, v] of [['cx', x + p.w / 2], ['cy', y + p.h / 2], ['rx', rx], ['ry', ry]]) el.setAttribute(a, v); kl.id = 'pole-owal'; kl.append(el); gr.setAttribute('clip-path', 'url(#pole-owal)'); gr.append(...d.childNodes); d.append(kl, gr); }
    d.setAttribute('viewBox', `${x + c} ${y + c} ${w} ${h}`); d.setAttribute('width', w); d.setAttribute('height', h);
    return { ...p, w, h, px: p.osadzony ? [Math.round(p.px[0] * w / p.w), Math.round(p.px[1] * h / p.h)] : p.px, adres: adresSvg(new XMLSerializer().serializeToString(d)) };
  }
  const img = await wczytajObraz(p.adres), [pl, q] = naPlotno(Math.round(w), Math.round(h));
  if (owal) { q.beginPath(); q.ellipse(pl.width / 2, pl.height / 2, rx, ry, 0, 0, 7); q.clip(); }
  q.drawImage(img, -c, -c, p.w, p.h);
  return { ...p, w: pl.width, h: pl.height, px: [pl.width, pl.height], adres: pl.toDataURL(owal || p.typ === 'PNG' ? 'image/png' : 'image/jpeg', 0.92) };
}
/** Największe położenie w polu bez rozciągania i puste pasy z każdej strony (mm). */
export function uloz(p, g) { const { W, H } = pole(g), k = Math.min(W / p.w, H / p.h), szer = p.w * k, wys = p.h * k; return { szer, wys, boki: (W - szer) / 2, gora: (H - wys) / 2, rowne: Math.abs(p.w / p.h / (W / H) - 1) <= 0.01 }; }

/** Ocena według tabeli z projektu (rozdz. 8). `p` po przygotuj(); poziom: zle = blokada, uwaga = decyduje klient, ok, info = bez pochwały.
    `odrzucony`: plik odpadł już w innym sprawdzeniu, więc tu też go nie chwalimy. */
export function ocen(p, g, { spad = 0, spadSam = false, farb = null, pelny = [], odrzucony = false } = {}) {
  const f = pole(g), t = g.technika, u = uloz(p, g), w = [], daj = (poziom, tytul, tekst, akcja) => w.push({ poziom, tytul, tekst, akcja });
  const obrazek = p.rodzaj === 'raster', nazwa = t.nazwa, klasa = t.klasa, zdjecie = obrazek && klasa !== 'pelny';
  if (zdjecie) {
    const tu = pelny.filter((x) => x.tenSam), wyjscie = tu.length ? ' W tym samym polu wydrukujemy go w pełnym kolorze, inną techniką.' : pelny.length ? ' Pełny kolor jest na tym gadżecie w innym polu, więc grafik potrzebuje drugiego szablonu.' : ' Na tym gadżecie nie ma druku w pełnym kolorze, więc poproś o plik SVG w płaskich kolorach.';
    if (klasa === 'grawer') daj('zle', 'Zdjęcia tu nie wygrawerujemy', `Grawer ma jeden odcień i lubi ostre krawędzie, więc ze zdjęcia na tak małym polu zostałaby szara plama. Potrzebujemy pliku SVG z samym kształtem.${tu.length ? ' Zdjęcie wydrukujemy w tym samym polu w pełnym kolorze, inną techniką.' : pelny.length ? ' Zdjęcie wydrukujemy w innym polu tego gadżetu, z drugiego szablonu.' : ''}`, 'pelny');
    else daj('zle', 'Ta technika nie wydrukuje zdjęcia', `${nazwa} kładzie każdy kolor osobną farbą, a w tym pliku są same piksele.${wyjscie}`, 'pelny');
  } else if (obrazek) {
    const px = potrzebnePx(u.szer, u.wys), dpi = p.px[0] / (u.szer / 25.4);
    if (dpi < 299.5) daj('zle', 'Za mało pikseli na to pole', `Potrzebujemy co najmniej ${px[0]} × ${px[1]} px, a plik ma ${p.px[0]} × ${p.px[1]} px. Wydruk byłby rozmyty, więc poproś grafika o większy plik albo o SVG.`);
    else daj('ok', 'Pikseli wystarczy', `Plik ma ${Math.floor(dpi)} dpi, a do ostrego druku potrzeba 300.`);
  }
  if (p.tekst) daj('zle', 'W pliku jest tekst zapisany czcionką', 'Poproś grafika, żeby zamienił napisy na krzywe (będzie wiedział, o co chodzi) i przysłał plik jeszcze raz. Inaczej litery na wydruku mogą wyglądać inaczej niż na podglądzie.');
  if (!obrazek && klasa !== 'pelny') {
    if (p.farbaNie && klasa !== 'grawer') daj('zle', { przejscie: 'Projekt ma przejście kolorów, a farba go nie odda', przezrocze: 'Projekt ma półprzezroczyste części, a farba kryje' }[p.farbaNie] ?? 'Projekt ma za dużo kolorów na farbę', pelny.length ? 'Poproś o wersję w płaskich kolorach albo wybierz druk w pełnym kolorze.' : 'Poproś grafika o wersję w płaskich kolorach.', 'pelny');
    else if (klasa === 'farby' && farb > t.maxKolory) daj('zle', `Projekt potrzebuje ${farb} farb, a wejdzie ${t.maxKolory}`, `${nazwa} przyjmuje tu ${t.maxKolory === 1 ? 'jedną farbę' : `najwyżej ${t.maxKolory}`}. Poproś o wersję w mniejszej liczbie kolorów.`, 'pelny');
    else if (klasa === 'farby' && farb) daj('ok', `Farb w projekcie: ${farb}`, `${nazwa} przyjmie tu ${t.maxKolory === 1 ? 'jedną' : `do ${t.maxKolory}`}.`);
    else if (klasa === 'grawer' && (p.kolory?.length > 1 || p.farbaNie)) daj('uwaga', 'Grawer nie ma kolorów', 'Laser wypali jednym odcieniem wszystko, co jest w pliku. Jeśli na podglądzie wyszła plama, poproś o plik z samymi kształtami do wypalenia.');
  }
  if (p.usuniete) daj('uwaga', 'W pliku zostały linie szablonu', 'Usunęliśmy je, a projektu nie ruszaliśmy. Rzuć okiem na podgląd.');
  if (p.widacLinie) daj('uwaga', 'Na obrazku widać linie szablonu', 'Z PNG i JPG sami ich nie usuniemy. Sprawdź podgląd i poproś o plik zapisany bez warstwy „szablon”.');
  if (spad) daj(spadSam ? 'uwaga' : 'ok', `Przycięliśmy ${mmk(spad)} mm spadu`, spadSam ? `Plik był większy od pola o ${mmk(spad)} mm z każdej strony. Oryginał zostaje bez zmian.` : 'Z każdej strony tyle samo. Oryginał zostaje bez zmian.');
  const pasy = [u.boki > 0.25 && `po ${mmk(u.boki)} mm z lewej i z prawej`, u.gora > 0.25 && `po ${mmk(u.gora)} mm u góry i u dołu`].filter(Boolean).join(' oraz ');
  const zle = odrzucony || w.some((x) => x.poziom === 'zle');
  if (u.rowne && zle) daj('info', 'Wymiary się zgadzają, ale tego pliku nie wydrukujemy', `Miejsce na nadruk ma ${obie(f.W, f.H)} i plik do niego pasuje.`);
  else if (u.rowne) daj('ok', pasy ? 'Proporcje się zgadzają' : 'Pasuje co do milimetra', pasy ? `Projekt jest największy, jaki się mieści. Zostanie cienki pusty pasek, ${pasy}.` : `Projekt wypełnia całe pole ${obie(f.W, f.H)}.`);
  else daj('uwaga', 'Plik ma inne proporcje niż pole', `Projektu nie rozciągamy, więc stanął na środku. Puste zostanie ${pasy}. ${zle ? 'Pełne' : 'Tak też można drukować, a pełne'} pole da plik z szablonu.`, 'szablon');
  if (f.elipsa && !zle) daj('ok', 'Podgląd jest przycięty do koła', 'Dokładnie tak wyjdzie nadruk.');
  const waga = { zle: 0, uwaga: 1, ok: 2, info: 3 }; return w.sort((a, b) => waga[a.poziom] - waga[b.poziom]);
}

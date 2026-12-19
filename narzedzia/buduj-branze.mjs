#!/usr/bin/env node
/* Strony branżowe „Shop in Shop” – generator.

   node narzedzia/buduj-branze.mjs                      przebudowuje wszystkie strony z dane/branze/*.json
   node narzedzia/buduj-branze.mjs medycyna budownictwo  najpierw wczytuje scenariusze tych branż, potem buduje wszystko
     --zrodlo <folder>   gdzie leżą scenariusze <id>.json (domyślnie ../promodesign-sklep/docs/marketing/sklepy-branzowe)
     --punkty <plik>     wkleja współrzędne hotspotów skopiowane z trybu ?punkty=1 (oznacza je jako ustawione)

   Co powstaje:
   - dane/branze/<id>.json           dane strony bez promptów i wzorców (tu poprawia się hotspoty: x, y, "ustawiony": true)
   - dane/branze/<id>-produkty.json  migawka kart produktów z dane/katalog-*.json (filtry bloków i „Pokaż więcej”; nie edytować)
   - branza-<id>.html                strona z całą treścią w HTML (roboty AI nie wykonują JS)
   Zdjęcia scen: assets/branze/<id>/<scena>.webp – gdy pliku nie ma, strona pokazuje zastępczy kadr z palety.
   Scenariusze w schemacie 1 i 2 (v2: kolor = nazwa wariantu z katalogu; prompty i wzorce nigdy nie trafiają na stronę).
   Poradnik: <zrodlo>/poradnik-<id>.json (kopia bez notatek recenzenta ląduje w dane/branze/<id>-poradnik.json i z niej
   powstaje statyczny HTML: pytania jako <details>, przypisy [n] jako linki do źródeł, tabela, data, FAQPage w JSON-LD);
   bez niego dane/branze/<id>-poradnik.html (fragment HTML) albo to, co już stoi między znacznikami PORADNIK. */
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { motywDla, kontrast } from './motywy-branz.mjs';
import { siatkaBranz, BRANZE } from '../assets/przyciski-branz.js';
const BRANZE_SIATKI = new Set(BRANZE.map(([id]) => id));

// assets/sklep.js to moduł przeglądarki bez package.json – Node ostrzega przy imporcie; to ostrzeżenie wyciszamy
const ostrzez = process.emitWarning;
process.emitWarning = (w, ...r) => (String(w).includes('Module type of') || r.some((x) => x?.code === 'MODULE_TYPELESS_PACKAGE_JSON') ? undefined : ostrzez.call(process, w, ...r));
const { esc, zl, probka, odmiana, kolor: nazwaKoloru } = await import('../assets/sklep.js');
const { grupyZBarw } = await import('../assets/filtry.js');

const KORZEN = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DANE = join(KORZEN, 'dane', 'branze');
const STATYCZNIE = 12; // tyle kart w każdej sekcji sklepu stoi w HTML; resztę dokłada „Pokaż więcej”

const arg = process.argv.slice(2);
const opcja = (n) => { const i = arg.indexOf(n); if (i < 0) return null; const v = arg[i + 1]; arg.splice(i, 2); return v; };
const ZRODLO = resolve(opcja('--zrodlo') ?? join(KORZEN, '..', 'promodesign-sklep', 'docs', 'marketing', 'sklepy-branzowe'));
const PUNKTY = opcja('--punkty');
const DO_WCZYTANIA = arg.filter((a) => !a.startsWith('--'));

const czytaj = (p) => JSON.parse(readFileSync(p, 'utf8'));
const ostrzezenia = [];
const uwaga = (t) => { ostrzezenia.push(t); console.warn('  ! ' + t); };

/* ── Katalog ─────────────────────────────────────────────────────────── */
const gadzety = new Map(czytaj(join(KORZEN, 'dane', 'katalog-gadzety.json')).map((p) => [p.kod, p]));
const odziez = new Map(czytaj(join(KORZEN, 'dane', 'katalog-odziez.json')).map((p) => [p.kod, p]));
const zKatalogu = (kod) => odziez.get(kod) ?? gadzety.get(kod);
/** Karta produktu jak w probka(): odzież → karta-odziez.html, gadżet → produkt.html. */
const linkDo = (kod) => (odziez.has(kod) ? `karta-odziez.html?k=${kod}` : `produkt.html?k=${kod}`);

/** Migawka karty: pola kafla (probka()) i filtrów bloku (assets/filtry.js – te same filtry co w katalogu, bez „Branża”
    i „Oznaczenie produktu”). Bez oznaczeń (Nowość, Promocja…) i bez ceny przed obniżką – na stronach inspiracji nie ma
    żadnych akcji. Oszczędnie, bo strona branży wczytuje cały plik: puste listy i stan w kolorze równy stanowi pomijamy
    (filtry czytają je jako „brak”); grupy kolorów tylko wtedy, gdy nie wynikają z barw wariantów (grupyZBarw); ceny przy
    nakładach z PROGI jako sama lista liczb (assets/branza.js rozwija ją z powrotem do { nakład: cena }); link karty składa
    probka() z kodu (odzież – po polu rozmiary, dlatego odzież ma je zawsze). */
const PROGI = [50, 100, 250, 500, 1000, 2500, 5000];
function migawka(kod) {
  const p = zKatalogu(kod);
  if (!p) return null;
  const k = { kod: p.kod, nazwa: p.nazwa, cenaOd: p.cenaOd, stan: p.stan,
    warianty: p.warianty.map((w, i) => (i === 0 && w.zdjecie ? { barwa: w.barwa, zdjecie: w.zdjecie } : { barwa: w.barwa })) };
  const lista = (pole) => { if (p[pole]?.length) k[pole] = p[pole]; };
  if (odziez.has(kod)) {
    k.rozmiary = p.rozmiary ?? [];
    if (p.marka) { k.marka = p.marka; if (p.klasa) k.klasa = p.klasa; }
    k.dzial = p.dzial;
    ['dlaKogo', 'sklad', 'eko'].forEach(lista);
    if (Object.keys(p.cechy ?? {}).length) k.cechy = p.cechy;
  } else {
    k.kategoria = p.kategoria; k.dzial = p.dzial;
    lista('kolekcje');
  }
  const posortowane = (l) => [...(l ?? [])].sort().join('|');
  if (posortowane(p.grupy) !== posortowane(grupyZBarw(p.warianty))) k.grupy = p.grupy ?? [];
  const progi = Object.keys(p.ceny ?? {});
  if (progi.length) k.ceny = progi.join() === PROGI.join() ? PROGI.map((n) => Number(p.ceny[n])) : Object.fromEntries(progi.map((n) => [n, Number(p.ceny[n])]));
  if (p.stanKolor != null && p.stanKolor !== p.stan) k.stanKolor = p.stanKolor;
  if (p.wycenaIndywidualna) { k.wycenaIndywidualna = true; k.minNaklad = p.minNaklad ?? null; }
  return k;
}
const warunek = (c) => (c ? `za szt. ${c.technika ? 'z nadrukiem 1 kolor' : 'bez znakowania'}, przy ${c.naklad} szt.` : '');

/* ── Wczytanie scenariusza ───────────────────────────────────────────── */
const ogranicz = (v, a, b) => Math.min(b, Math.max(a, v));
/** „x≈43%, y≈45–80% · kurtka…” → [43, 62.5] (środek przedziału). */
function zGdzie(gdzie) {
  const w = { x: 50, y: 50 };
  for (const m of String(gdzie ?? '').matchAll(/([xy])≈\s*(\d+(?:[.,]\d+)?)\s*(?:[–-]\s*(\d+(?:[.,]\d+)?))?\s*%/g)) {
    const a = Number(m[2].replace(',', '.')), b = m[3] ? Number(m[3].replace(',', '.')) : a;
    w[m[1]] = (a + b) / 2;
  }
  return w;
}
/** Rozsuwa punkty, które na siebie nachodzą (min. 5,2% szerokości kadru 16:9 ≈ 75 px przy 1440 px). Ustawione ręcznie stoją. */
function rozsun(pkt) {
  const MIN = 5.2, SY = 9 / 16;
  for (let it = 0; it < 80; it++) {
    let zmiana = false;
    for (let a = 0; a < pkt.length; a++) for (let b = a + 1; b < pkt.length; b++) {
      const A = pkt[a], B = pkt[b];
      if (A.staly && B.staly) continue;
      let dx = B.x - A.x, dy = (B.y - A.y) * SY, d = Math.hypot(dx, dy);
      if (d >= MIN) continue;
      if (d < 0.01) { const kat = b * 2.39996; dx = Math.cos(kat); dy = Math.sin(kat); d = 1; }
      const o = (MIN - d) / 2, ux = dx / d, uy = dy / d;
      const wa = A.staly ? 0 : B.staly ? 2 : 1, wb = B.staly ? 0 : A.staly ? 2 : 1;
      A.x -= ux * o * wa; A.y -= (uy * o * wa) / SY; B.x += ux * o * wb; B.y += (uy * o * wb) / SY;
      zmiana = true;
    }
    for (const p of pkt) if (!p.staly) { p.x = ogranicz(p.x, 4, 96); p.y = ogranicz(p.y, 6, 94); }
    if (!zmiana) break;
  }
  for (const p of pkt) { p.x = Math.round(p.x * 10) / 10; p.y = Math.round(p.y * 10) / 10; }
}

function wczytajScenariusz(id) {
  const plik = join(ZRODLO, `${id}.json`);
  if (!existsSync(plik)) throw new Error(`Brak scenariusza ${plik}`);
  const s = czytaj(plik);
  const stary = existsSync(join(DANE, `${id}.json`)) ? czytaj(join(DANE, `${id}.json`)) : null;
  // hotspoty ustawione ręcznie po wygenerowaniu zdjęć przeżywają ponowne wczytanie scenariusza
  const ustawione = new Map();
  for (const sc of stary?.sceny ?? []) for (const p of sc.produkty) if (p.ustawiony) ustawione.set(`${sc.id}|${p.kod}`, p);
  const sceny = [...s.sceny].sort((a, b) => a.kolejnosc - b.kolejnosc).map((sc) => {
    const produkty = sc.produkty.filter((p) => {
      if (zKatalogu(p.kod)) return true;
      uwaga(`${id}/${sc.id}: kodu ${p.kod} nie ma w katalogu – pomijam`); return false;
    }).map((p) => {
      const u = ustawione.get(`${sc.id}|${p.kod}`), g = zGdzie(p.gdzie);
      const typ = odziez.has(p.kod) ? 'odziez' : 'gadzet';
      if (typ !== p.typ) uwaga(`${id}/${sc.id}: ${p.kod} w scenariuszu to „${p.typ}”, w katalogu „${typ}” – liczy się katalog`);
      // schemat 2: kolor = nazwa wariantu ze zdjęcia; schemat 1: barwaNazwa to kolor PO przebarwieniu w scenie
      // (zmianaKoloru), więc przy przebarwieniu nazwa nie pasuje do zdjęcia z katalogu i jej nie pokazujemy
      const kolor = 'wariant' in p || 'refLekki' in p ? p.kolor ?? null : p.zmianaKoloru ? null : p.kolor ?? p.barwaNazwa ?? null;
      return { kod: p.kod, x: u?.x ?? g.x, y: u?.y ?? g.y, ustawiony: !!u, typ, nazwa: p.nazwa, rola: p.rola, gdzie: p.gdzie, karta: linkDo(p.kod), zdjecie: p.zdjecie,
        ...(kolor ? { kolor } : {}), ...(p.barwa ? { barwa: p.barwa } : {}), ...(u?.ukryty ? { ukryty: true } : {}), staly: !!u };
    });
    rozsun(produkty);
    produkty.forEach((p) => delete p.staly);
    const godzina = /\b(\d{1,2}):(\d{2})\b/.exec(sc.miejsce ?? '')?.slice(1).join(':');
    return { id: sc.id, kolejnosc: sc.kolejnosc, tytul: sc.tytul, podpis: sc.podpis, bohater: sc.bohater, opis: sc.akcja ?? '', ...(godzina && { godzina }), produkty };
  });
  const lista = (kody, nazwa) => [...new Set(kody)].filter((k) => {
    const p = zKatalogu(k);
    if (!p) { uwaga(`${id}/sklep.${nazwa}: kodu ${k} nie ma w katalogu – pomijam`); return false; }
    if ((nazwa === 'odziez') !== odziez.has(k)) uwaga(`${id}/sklep.${nazwa}: ${k} jest w katalogu ${odziez.has(k) ? 'odzieży' : 'gadżetów'}`);
    return true;
  });
  // kolory scen (przepustki, smycze): gdy pole „przejscie” wymienia dokładnie tyle kodów #hex, ile jest scen
  const hexy = (s.przejscie ?? '').match(/#[0-9A-Fa-f]{6}\b/g) ?? [];
  const d = {
    id: s.id, nazwa: s.nazwa, idea: s.idea, wersja: s.wersja, schemat: s.sceny.some((sc) => sc.produkty?.some((p) => 'wariant' in p || 'refLekki' in p)) ? 2 : 1, data: s.data,
    naglowek: s.naglowek, podtytul: s.podtytul, wstepListy: s.wstepListy, zajawki: s.zajawki ?? [],
    paleta: s.paleta, ...(hexy.length === sceny.length ? { kolorySceny: hexy.map((h) => h.toUpperCase()) } : {}), sceny,
    sklep: { gadzety: lista(s.sklep?.gadzety ?? [], 'gadzety'), odziez: lista(s.sklep?.odziez ?? [], 'odziez') },
  };
  mkdirSync(DANE, { recursive: true });
  writeFileSync(join(DANE, `${id}.json`), doJson(d));
  console.log(`Wczytano scenariusz ${id} v${s.wersja} (schemat ${d.schemat}): ${sceny.length} scen, ${sceny.reduce((n, x) => n + x.produkty.length, 0)} punktów, sklep ${d.sklep.gadzety.length} + ${d.sklep.odziez.length}`);
}

/** JSON do ręcznej edycji: każdy produkt sceny w jednej linii (x, y, ustawiony na początku), kody sklepu po dziesięć. */
function doJson(d) {
  const j = (v) => JSON.stringify(v), l = ['{'], pola = Object.entries(d);
  pola.forEach(([k, v], n) => {
    const p = n < pola.length - 1 ? ',' : '';
    if (k === 'sceny') {
      l.push('  "sceny": [');
      v.forEach((s, si) => {
        const { produkty, ...reszta } = s;
        l.push('    {');
        for (const [a, b] of Object.entries(reszta)) l.push(`      ${j(a)}: ${j(b)},`);
        l.push('      "produkty": [');
        produkty.forEach((x, xi) => l.push(`        ${j(x)}${xi < produkty.length - 1 ? ',' : ''}`));
        l.push('      ]', `    }${si < v.length - 1 ? ',' : ''}`);
      });
      l.push(`  ]${p}`);
    } else if (k === 'sklep') {
      l.push('  "sklep": {');
      Object.entries(v).forEach(([a, kody], ai, e) => {
        l.push(`    ${j(a)}: [`);
        for (let x = 0; x < kody.length; x += 10) l.push(`      ${kody.slice(x, x + 10).map(j).join(', ')}${x + 10 < kody.length ? ',' : ''}`);
        l.push(`    ]${ai < e.length - 1 ? ',' : ''}`);
      });
      l.push(`  }${p}`);
    } else l.push(`  ${j(k)}: ${JSON.stringify(v, null, 2).replace(/\n/g, '\n  ')}${p}`);
  });
  l.push('}');
  return l.join('\n') + '\n';
}

/** Współrzędne z trybu ?punkty=1: { "<id>": { "<scena>": { "<kod>": [x, y] } } }. */
function wklejPunkty(plik) {
  const p = czytaj(resolve(plik));
  for (const [id, sceny] of Object.entries(p)) {
    const f = join(DANE, `${id}.json`);
    if (!existsSync(f)) { uwaga(`--punkty: nie ma ${f}`); continue; }
    const d = czytaj(f);
    let n = 0;
    for (const [sid, kody] of Object.entries(sceny)) {
      const sc = d.sceny.find((s) => s.id === sid);
      for (const [kod, xy] of Object.entries(kody)) {
        const pr = sc?.produkty.find((q) => q.kod === kod);
        if (!pr) { uwaga(`--punkty: ${id}/${sid}/${kod} nie istnieje`); continue; }
        // null = produktu nie widać na zdjęciu (np. zasłonięty): bez hotspotu, ale zostaje w pasku i oknie sceny
        if (xy === null) { Object.assign(pr, { ukryty: true, ustawiony: true }); n++; continue; }
        const [x, y] = xy;
        delete pr.ukryty;
        Object.assign(pr, { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, ustawiony: true }); n++;
      }
    }
    writeFileSync(f, doJson(d));
    console.log(`Wklejono ${n} punktów do ${id}`);
  }
}

/* ── Strona ──────────────────────────────────────────────────────────── */
/** Wymiary pliku WebP (VP8, VP8L, VP8X) – do width/height i proporcji kadru. */
function wymiaryWebp(plik) {
  const b = readFileSync(plik);
  if (b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WEBP') return null;
  const t = b.toString('ascii', 12, 16);
  if (t === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  if (t === 'VP8 ') return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
  if (t === 'VP8L') { const x = b.readUInt32LE(21); return { w: (x & 0x3fff) + 1, h: ((x >> 14) & 0x3fff) + 1 }; }
  return null;
}
const WZOR_LICZNIKA = { godzina: /^\d{1,2}:\d{2}$/, kota: /^[±+−-]?\d+,\d{2}$/, data: /^\d{1,2}\s+\p{L}+$/u, numer: /^\p{L}+\s+\d+$/u };
/** Tytuł sceny: „licznik · tytuł” albo „tytuł · licznik” – licznikiem jest ta strona, która pasuje do typu licznika motywu. */
function podziel(tytul, typ) {
  const i = tytul.indexOf(' · ');
  if (i < 0) return [null, tytul];
  const a = tytul.slice(0, i), b = tytul.slice(i + 3), w = WZOR_LICZNIKA[typ];
  return w && !w.test(a) && w.test(b) ? [b, a] : [a, b];
}
/** Liczniki i tytuły wszystkich scen. Gdy tytuły nie niosą licznika (schemat 2 konferencji: „Montaż”), a motyw liczy godziny,
    bierzemy pierwszą godzinę z pola `miejsce` scenariusza („…o 23:40…”, zapisaną przy wczytaniu jako `godzina`) – tylko jeśli ma ją każda scena, inaczej zostaje numer sceny. */
function podzielWszystkie(sceny, typ) {
  const pary = sceny.map((s) => podziel(s.tytul, typ));
  if (typ === 'godzina' && pary.every(([l]) => !l)) {
    const godz = sceny.map((s) => s.godzina);
    if (godz.every(Boolean)) return pary.map(([, t], i) => [godz[i], t]);
  }
  return pary;
}
const MIESIACE = { stycznia: 'STY', lutego: 'LUT', marca: 'MAR', kwietnia: 'KWI', maja: 'MAJ', czerwca: 'CZE', lipca: 'LIP', sierpnia: 'SIE', września: 'WRZ', października: 'PAŹ', listopada: 'LIS', grudnia: 'GRU' };
/** Krótka postać licznika na taśmy datownika i pola paszportu: „12 stycznia” → „12 STY”; inne typy bez zmian. */
function krotko(licznik, typ) {
  if (licznik && typ === 'numer') return /\d+$/.exec(licznik)?.[0] ?? licznik; // „Skrytka 7” → „7”
  if (!licznik || typ !== 'data') return licznik;
  const m = /^(\d{1,2})\s+(\p{L}+)$/u.exec(licznik), mc = m && MIESIACE[m[2].toLowerCase()];
  return mc ? `${m[1].padStart(2, '0')} ${mc}` : licznik;
}
const produktow = (n) => `${n} ${odmiana(n, 'produkt', 'produkty', 'produktów')}`;
const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
/** Tekst z motywu (kod, nie treść scenariusza): tylko znaki HTML, bez twardych spacji, jakie dokłada esc(). */
const html = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const IKONY_TRYBU = { flamaster: '<svg class="ikona" viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 3.5 6 6L11 19H5v-6z"/><path d="m12 6 6 6"/><path d="M3 22h10"/></svg>' };
/** „Odzież 5 : 6 Gadżety” (sport); z sezonem: „… · cały sezon 44 : 43”. */
function wynikSceny(karty, sezon) {
  const o = (l) => l.filter((p) => p.typ === 'odziez').length, g = (l) => l.length - o(l);
  return `Odzież ${o(karty)} : ${g(karty)} Gadżety${sezon ? ` · cały sezon ${o(sezon)} : ${g(sezon)}` : ''}`;
}

function kartaSceny(p) {
  const k = zKatalogu(p.kod);
  return { kod: p.kod, nazwa: k.nazwa, rola: p.rola, typ: p.typ, zdjecie: p.zdjecie || k.warianty.find((w) => w.zdjecie)?.zdjecie || '',
    link: linkDo(p.kod), cena: k.cenaOd ? zl(k.cenaOd.cenaSzt) : null, warunek: warunek(k.cenaOd), x: p.x, y: p.y, ...(p.kolor ? { kolor: nazwaKoloru(p.kolor) } : {}), ...(p.ukryty ? { ukryty: true } : {}) };
}

const MIESIACE_DOP = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
const dataPl = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? ''); return m ? `${+m[3]} ${MIESIACE_DOP[+m[2] - 1]} ${m[1]}` : iso; };
const bezpiecznyUrl = (u) => (/^https?:\/\//i.test(u ?? '') ? u : null);

/** Poradnik z <zrodlo>/poradnik-<id>.json: kopia bez notatek (co_potwierdza) w dane/branze/<id>-poradnik.json. */
function wczytajPoradnik(id) {
  const zrodlo = join(ZRODLO, `poradnik-${id}.json`), kopia = join(DANE, `${id}-poradnik.json`);
  if (existsSync(zrodlo)) {
    const p = czytaj(zrodlo);
    const czysty = {
      id: p.id ?? id, tytul: p.tytul, dataAktualizacji: p.dataAktualizacji, odpowiedz: p.odpowiedz ?? '',
      pytania: (p.pytania ?? []).map((q) => ({ pytanie: q.pytanie, odpowiedz: q.odpowiedz, zrodla: q.zrodla ?? [] })),
      ...(p.tabela?.naglowki?.length ? { tabela: { naglowki: p.tabela.naglowki, wiersze: p.tabela.wiersze ?? [] } } : {}),
      zrodla: (p.zrodla ?? []).map((z) => ({ nr: z.nr, tytul: z.tytul, wydawca: z.wydawca, url: z.url, dostep: z.dostep })),
    };
    const nry = new Set(czysty.zrodla.map((z) => z.nr));
    for (const t of [czysty.odpowiedz, ...czysty.pytania.map((q) => q.odpowiedz)]) for (const [, n] of String(t).matchAll(/\[(\d+)\]/g)) if (!nry.has(+n)) uwaga(`poradnik-${id}: przypis [${n}] bez źródła`);
    for (const z of czysty.zrodla) if (!bezpiecznyUrl(z.url)) uwaga(`poradnik-${id}: źródło ${z.nr} bez adresu http(s)`);
    mkdirSync(DANE, { recursive: true });
    writeFileSync(kopia, JSON.stringify(czysty, null, 1) + '\n');
    return czysty;
  }
  return existsSync(kopia) ? czytaj(kopia) : null;
}

/** Linki w tekście poradnika, zapis jak w Markdownie: [tekst linku](wiedza-znakowanie.html) albo [tekst](https://…).
    Cel: względna strona .html tego sklepu (z ?parametrami i #kotwicą) albo adres http(s); inny cel → sam tekst i uwaga. */
const LINK_MD = /\[([^\]\n]+)\]\(([^)\s]+)\)/g;
const STRONA_SKLEPU = /^[a-z0-9][a-z0-9-]*\.html(\?[a-z0-9=&%_.-]*)?(#[a-z0-9_-]*)?$/i;
function celLinku(cel, gdzie) {
  if (STRONA_SKLEPU.test(cel)) {
    if (!existsSync(join(KORZEN, cel.replace(/[?#].*$/, '')))) uwaga(`${gdzie}: link do ${cel} – takiej strony nie ma w podglądzie`);
    return { href: cel, zewn: false };
  }
  if (bezpiecznyUrl(cel)) return { href: cel, zewn: true };
  uwaga(`${gdzie}: link „${cel}” pominięty (dozwolone: strona .html sklepu albo adres http/https)`);
  return null;
}

/** Wspólne zastrzeżenie pod źródłami każdego poradnika (z szablonu, nie z JSON) – autorzy nie powtarzają go w odpowiedziach. */
const ZASTRZEZENIE_PORADNIKA = 'Poradnik ma charakter informacyjny i nie jest poradą prawną ani podatkową. Stan prawny i ceny – na dzień podany wyżej.';

/** Tabela pod pytaniami jest wyłączona (Kamil, 2026-12-19: nic nie wnosi). Dane zostają w JSON – true przywraca ją na stronach. */
const POKAZ_TABELE_PORADNIKA = false;

/** Poradnik jako statyczny HTML (czytają go też roboty AI): odpowiedź, pytania w <details>, źródła, zastrzeżenie, FAQPage.
    Źródła: tylko te, do których prowadzi przypis w pokazanym tekście, ponumerowane od 1 w kolejności listy. */
function poradnikHtml(p, id) {
  const t = POKAZ_TABELE_PORADNIKA ? p.tabela : null;
  const widoczne = [p.odpowiedz, ...(p.pytania ?? []).map((q) => q.odpowiedz), ...(t?.wiersze ?? []).flat()].join(' ');
  const cytowane = new Set([...String(widoczne).matchAll(/\[(\d+)\]/g)].map((m) => +m[1]));
  const zrodlaWidoczne = (p.zrodla ?? []).filter((z) => cytowane.has(z.nr));
  const nowyNr = new Map(zrodlaWidoczne.map((z, i) => [z.nr, i + 1]));
  const przypisyTylko = (t) => esc(t).replace(/\[(\d+)\]/g, (w, n) => { const k = nowyNr.get(+n); return k ? `<a class="przypis" href="#zr-${id}-${k}" aria-label="Źródło ${k}">[${k}]</a>` : w; });
  // tekst → HTML: najpierw wycinamy linki [tekst](cel), resztę escapujemy i zamieniamy przypisy [n] na odnośniki do źródeł
  const przypisy = (t) => {
    const s = String(t ?? ''); let html = '', od = 0;
    for (const m of s.matchAll(LINK_MD)) {
      const c = celLinku(m[2], `poradnik-${id}`);
      html += przypisyTylko(s.slice(od, m.index)) + (c ? `<a href="${esc(c.href)}"${c.zewn ? ' rel="noopener" target="_blank"' : ''}>${esc(m[1])}</a>` : esc(m[1]));
      od = m.index + m[0].length;
    }
    return html + przypisyTylko(s.slice(od));
  };
  const akapity = (t) => String(t ?? '').split(/\n\s*\n/).filter((x) => x.trim()).map((x) => `<p>${przypisy(x.trim())}</p>`).join('');
  const bezPrzypisow = (t) => String(t ?? '').replace(LINK_MD, '$1').replace(/\s?\[\d+\]/g, '').replace(/\s+/g, ' ').trim();
  const pytania = (p.pytania ?? []).map((q, n) => `
  <details class="poradnik-pytanie" id="pyt-${id}-${n + 1}"><summary><h3>${esc(q.pytanie)}</h3></summary><div class="poradnik-tresc">${akapity(q.odpowiedz)}</div></details>`).join('');
  const tabela = t?.naglowki?.length ? `
  <div class="poradnik-tabela"><table>
    <thead><tr>${t.naglowki.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
    <tbody>${t.wiersze.map((w) => `<tr>${w.map((c, j) => (j ? `<td data-etykieta="${esc(t.naglowki[j] ?? '')}">${przypisy(c)}</td>` : `<th scope="row">${przypisy(c)}</th>`)).join('')}</tr>`).join('')}</tbody>
  </table></div>` : '';
  const zrodla = zrodlaWidoczne.length ? `
  <h3 class="poradnik-zrodla-tytul">Źródła</h3>
  <ol class="poradnik-zrodla">${zrodlaWidoczne.map((z) => { const u = bezpiecznyUrl(z.url), k = nowyNr.get(z.nr);
    return `<li id="zr-${id}-${k}" value="${k}">${esc(z.tytul)}${z.wydawca ? `, ${esc(z.wydawca)}` : ''}.${u ? ` <a href="${esc(u)}" rel="noopener" target="_blank">${esc(new URL(u).hostname.replace(/^www\./, ''))}</a>` : ''}${z.dostep ? ` Dostęp: ${esc(dataPl(z.dostep))}.` : ''}</li>`; }).join('')}</ol>` : '';
  const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', ...(p.dataAktualizacji ? { dateModified: p.dataAktualizacji } : {}),
    mainEntity: (p.pytania ?? []).map((q) => ({ '@type': 'Question', name: q.pytanie, acceptedAnswer: { '@type': 'Answer', text: bezPrzypisow(q.odpowiedz) } })) };
  return `<h2 class="h2" id="h-poradnik">${esc(p.tytul)}</h2>
${p.dataAktualizacji ? `<p class="meta poradnik-data">Aktualizacja: <time datetime="${esc(p.dataAktualizacji)}">${esc(dataPl(p.dataAktualizacji))}</time></p>` : ''}
<div class="poradnik-odpowiedz">${akapity(p.odpowiedz)}</div>
<div class="poradnik-pytania">${pytania}
</div>${tabela}${zrodla}
<p class="meta poradnik-zastrzezenie">${esc(ZASTRZEZENIE_PORADNIKA)}</p>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`;
}

function poradnikTeraz(id, nazwaDla) {
  const z = wczytajPoradnik(id);
  if (z) return poradnikHtml(z, id);
  const fragment = join(DANE, `${id}-poradnik.html`);
  if (existsSync(fragment)) return readFileSync(fragment, 'utf8').trim();
  const strona = join(KORZEN, `branza-${id}.html`);
  if (existsSync(strona)) {
    const m = /<!-- PORADNIK:START[^>]*-->\n?([\s\S]*?)\n?<!-- PORADNIK:KONIEC -->/.exec(readFileSync(strona, 'utf8'));
    if (m && !m[1].includes('data-poradnik="zastepczy"')) return m[1].trim();
  }
  return `<h2 class="h2" id="h-poradnik">Poradnik: gadżety i odzież reklamowa ${esc(nazwaDla)}</h2>
<div class="poradnik-pytania" data-poradnik="zastepczy">
  <!-- Tu wchodzą pytania klientów jako <details><summary><h3>…</h3></summary>…</details>, tabela technik, „Źródła”
       z datą dostępu i widoczna data aktualizacji; FAQPage w JSON-LD obok. Źródło: poradnik-${id}.json w folderze scenariuszy (format w zlecenie-poradnik.md). -->
  <p class="meta">Poradnik w przygotowaniu.</p>
</div>`;
}

function strona(d, wszystkie) {
  const m = motywDla(d.id, d.paleta), k = m.kolory, N = d.sceny.length;
  for (const b of m.braki) uwaga(`${d.id}: motyw – koloru ${b} nie ma w palecie scenariusza, biorę kolor dobrany po roli`);
  const kolorySceny = d.kolorySceny?.length === N ? d.kolorySceny : m.kolorySceny?.length === N ? m.kolorySceny : [];
  const nazwaDla = m.dla ? `dla ${m.dla}` : `dla branży „${d.nazwa}”`;
  for (const [a, b, min, co] of [[k.tekst, k.lista, 4.5, 'tekst / tło listy'], [k.tekst, k.tlo, 4.5, 'tekst / tło'], [k.naAkcencie, k.akcent, 4.5, 'przycisk'],
    [k.deckTekst, k.deck, 4.5, 'tekst pod sceną'], [k.licznikTekst, k.licznikTlo, 3, 'licznik (duży)'], [k.tekst, k.karta, 4.5, 'tekst / karta']])
    if (kontrast(a, b) < min) uwaga(`${d.id}: kontrast ${co} ${kontrast(a, b).toFixed(2)} < ${min}`);

  // Zajawki (żarty w dymku przy zmianie sceny) usunięte 19.12 na prośbę Kamila: „nic nie wnoszą”. Pole `zajawki` w danych jest pomijane.

  const pary = podzielWszystkie(d.sceny, m.licznik);
  // tablica wyników (sport): ile odzieży i ile gadżetów gra w scenie, na ostatniej także cały sezon
  const sezon = d.sceny.flatMap((s) => s.produkty);
  // skrót licznika (kadr zastępczy, postęp, pokrętło): przy etykiecie („Kratka”) to numer sceny
  const skrotSceny = (i) => (m.licznik === 'etykieta' ? String(i + 1) : krotko(pary[i][0], m.licznik));
  const sceny = d.sceny.map((s, i) => {
    const [licznik, tytul] = pary[i], skrot = skrotSceny(i);
    // etykieta (rodzaj kartki) → data-liniatura: wzór papieru w kadrze zastępczym i w przejściu „kartka”
    const liniatura = m.licznik === 'etykieta' && licznik ? licznik.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : null;
    const kolor = kolorySceny[i], kolorTekst = kolor ? (kontrast(kolor, '#FFFFFF') >= kontrast(kolor, k.tekst) ? '#FFFFFF' : k.tekst) : null;
    const styl = [kolor && `--s-kolor:${kolor};--s-kolor-tekst:${kolorTekst}`, m.akcentSceny?.[s.id] && `--b-punkt:${m.akcentSceny[s.id]}`].filter(Boolean).join(';');
    const plik = `assets/branze/${d.id}/${s.id}.webp`, jest = existsSync(join(KORZEN, plik));
    const wym = jest ? wymiaryWebp(join(KORZEN, plik)) : null;
    const prop = wym ? (wym.w / wym.h).toFixed(4) : '1.7778';
    if (jest && !wym) uwaga(`${plik}: nie umiem odczytać wymiarów, przyjmuję 16:9`);
    const karty = s.produkty.map(kartaSceny);
    const obraz = jest
      ? `<img src="${plik}" alt="${esc(s.opis)}" width="${wym?.w ?? 1920}" height="${wym?.h ?? 1080}"${i === 0 ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`
      : `<div class="zastepczy" style="--z:${i}" aria-hidden="true"><span class="zastepczy-licznik" style="--zl:${(skrot ?? String(i + 1)).length}">${esc(skrot ?? String(i + 1))}</span><span class="zastepczy-tytul">${esc(tytul)}</span><span class="zastepczy-notka">Zdjęcie sceny w przygotowaniu</span></div>`;
    const punkty = karty.map((p, j) => p.ukryty ? '' : `<button type="button" class="punkt${p.x > 66 ? ' punkt-l' : ''}" style="--x:${p.x}%;--y:${p.y}%" data-p="${j}" aria-haspopup="dialog" aria-expanded="false" aria-label="${esc(p.nazwa)} – pokaż produkt"><span class="punkt-podpis" aria-hidden="true">${esc(p.nazwa)}</span></button>`).filter(Boolean).join('\n          ');
    const mini = karty.map((p, j) => `<li class="mini" style="--n:${j}"><a class="mini-link" href="${p.link}"><span class="mini-foto"><img src="${esc(p.zdjecie)}" alt="" loading="lazy" width="700" height="700"></span><span class="mini-tekst"><span class="mini-nazwa">${esc(p.nazwa)}</span><span class="mini-cena liczba">${p.cena ? `od ${p.cena}` : 'Wycena indywidualna'}</span></span></a><button type="button" class="dopisz" data-p="${j}" aria-pressed="false" aria-label="${esc(m.lista.dopisz)}: ${esc(p.nazwa)}">${PLUS}</button></li>`).join('\n          ');
    return { html: `
    <li class="odslona" id="scena-${s.id}" data-i="${i}"${liniatura ? ` data-liniatura="${liniatura}"` : ''}${styl ? ` style="${styl}"` : ''}>
      <figure class="kadr" style="--p:${prop}">
        <div class="obraz">
          ${obraz}
          ${punkty}
        </div>
      </figure>
      <div class="odslona-opis">
        <p class="opis-meta"><span>Scena ${i + 1} z ${N}</span>${licznik ? `<span class="opis-licznik liczba">${esc(licznik)}</span>` : ''}${m.wynik ? `<span class="opis-wynik liczba">${wynikSceny(karty, i === N - 1 ? sezon : null)}</span>` : ''}</p>
        <h2 class="opis-tytul" id="t-${s.id}" tabindex="-1">${esc(tytul)}</h2>
        <p class="opis-podpis">${esc(s.podpis)}</p>
      </div>
      <div class="pasek">
        <div class="pasek-glowa"><h3 class="pasek-tytul"><span class="pasek-prefiks">${html(m.pasek.prefiks)}</span>${produktow(karty.length)}</h3><button type="button" class="link-przycisk pokaz-wszystko" data-i="${i}" aria-haspopup="dialog">${html(m.pasek.wszystko)}</button></div>
        <ul class="mini-karty" aria-label="Produkty ze sceny ${esc(tytul)}">
          ${mini}
        </ul>
      </div>
    </li>`, dane: { id: s.id, licznik, ...(skrot !== licznik ? { krotko: skrot } : {}), tytul, ...(kolor ? { kolor, kolorTekst } : {}), produkty: karty } };
  });

  const sekcja = (klucz, tytul) => {
    const kody = d.sklep[klucz], karty = kody.map(migawka).filter(Boolean);
    const ceny = karty.map((p) => Number(p.cenaOd?.cenaSzt)).filter(Number.isFinite);
    const od = ceny.length ? `, ceny od ${zl(Math.min(...ceny))} za sztukę` : '';
    return `
  <section class="sekcja-sklepu" id="${klucz}" aria-labelledby="h-${klucz}">
    <div class="blok-glowa"><div><h2 class="h2" id="h-${klucz}">${tytul}</h2><p class="meta">${produktow(karty.length)} wybranych ${esc(nazwaDla)}${od}</p></div></div>
    <div class="sciana" data-sekcja="${klucz}">
      ${karty.slice(0, STATYCZNIE).map((p) => probka(p)).join('\n      ')}
    </div>
    <div class="stronicowanie" data-sekcja="${klucz}">${karty.length > STATYCZNIE ? `<span class="meta" role="status">Pokazano ${STATYCZNIE} z ${karty.length}</span><button type="button" class="przycisk drugi" data-wiecej="${klucz}">Pokaż więcej</button>` : ''}</div>
  </section>`;
  };

  const postep = d.sceny.map((s, i) => {
    const [, t] = pary[i];
    return `<li${kolorySceny[i] ? ` style="--s-kolor:${kolorySceny[i]}"` : ''}><button type="button" data-do="${i}" aria-label="Scena ${i + 1}: ${esc(s.tytul)}"><span class="postep-etykieta liczba">${esc(skrotSceny(i) ?? String(i + 1))}</span><span class="postep-tytul">${esc(t)}</span></button></li>`;
  }).join('');
  const daneStrony = {
    id: d.id, nazwa: d.nazwa,
    motyw: { przejscie: m.przejscie, punkt: m.punkt, licznik: m.licznik, tryb: m.tryb, lista: m.lista },
    sceny: sceny.map((s) => s.dane),
    sklep: Object.fromEntries(['gadzety', 'odziez'].map((x) => [x, { liczba: d.sklep[x].length, statycznie: Math.min(STATYCZNIE, d.sklep[x].length) }])),
  };
  const zmienne = Object.entries({ tlo: k.tlo, karta: k.karta, linia: k.linia, akcent: k.akcent, 'na-akcencie': k.naAkcencie, lista: k.lista, tekst: k.tekst,
    deck: k.deck, 'deck-tekst': k.deckTekst, 'licznik-tlo': k.licznikTlo, 'licznik-tekst': k.licznikTekst, tryb: k.tryb, drugi: k.drugi ?? k.linia,
    'akcent-tekst': kontrast(k.akcent, k.lista) >= 4.5 && kontrast(k.akcent, k.tlo) >= 4.5 ? k.akcent : k.tekst, punkt: k.akcent,
    'akcent-deck': kontrast(k.akcent, k.deck) >= 4.5 ? k.akcent : k.deckTekst, // licznik w opisie na pasie pod sceną
    mini: kontrast(k.deck, '#FFFFFF') >= 4.5 ? `color-mix(in srgb, ${k.deckTekst} 9%, transparent)` : `color-mix(in srgb, ${k.karta} 50%, transparent)`,
    'kroj-naglowka': m.krojNaglowka, 'kroj-licznika': m.krojLicznika, 'kroj-akcentu': m.krojAkcentu, 'kroj-tekstu': m.krojTekstu })
    .map(([a, b]) => `--b-${a}:${b}`).join(';');
  const inne = wszystkie.map((x) => `<li><a href="branza-${x.id}.html"${x.id === d.id ? ' aria-current="page"' : ''}>${esc(x.nazwa)}</a></li>`).join('');

  return `<!doctype html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<!-- Wygenerowane przez narzedzia/buduj-branze.mjs z dane/branze/${d.id}.json – nie edytować ręcznie (poza poradnikiem między znacznikami). -->
<title>${esc(d.nazwa)}: gadżety i odzież reklamowa z logo – inspiracje (makieta)</title>
<meta name="description" content="${esc(d.podtytul)}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=${m.archivo ?? 'Archivo:wdth,wght@100..125,600..800'}&family=Open+Sans:wght@400;600;700${m.fonty ? '&' + m.fonty : ''}&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/style.css">
<link rel="stylesheet" href="assets/branza.css">
<style>:root{${zmienne}}</style>
<script>(function(){if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!/[?&](punkty|galeria)\\b/.test(location.search))document.documentElement.classList.add('ruch')})()</script>
<script type="module" src="assets/branza.js"></script>
</head>
<body class="strona-branzy" data-branza="${d.id}" data-przejscie="${m.przejscie}" data-punkt="${m.punkt}" data-tryb="${m.tryb.typ}"${m.licznik ? ` data-licznik="${m.licznik}"` : ''}>
<div id="naglowek"></div>
<main id="tresc">
<a class="pomin" href="#sklep">Pomiń sceny i przejdź do produktów</a>
<section class="sceny" id="sceny" aria-labelledby="h-branza" style="--sceny:${N}">
  <div class="przypiecie">
    <header class="wstep">
      <nav class="okruchy" aria-label="Ścieżka"><a href="index.html">Gadżety</a> / <a href="branze.html">Branżowe inspiracje i porady</a> / <span>${esc(d.nazwa)}</span></nav>
      <h1 class="h1" id="h-branza">${esc(d.naglowek)}</h1>
      <p class="wstep-lead">${esc(d.podtytul)}</p>
    </header>
    <div class="akcje-scen">
      <button type="button" class="przelacznik-trybu" aria-pressed="false" title="${esc(m.tryb.opis)}${m.tryb.skrot ? ` (klawisz ${m.tryb.skrot.toUpperCase()})` : ''}"${m.tryb.skrot ? ` aria-keyshortcuts="${esc(m.tryb.skrot.toUpperCase())}"` : ''}>${IKONY_TRYBU[m.tryb.ikona] ?? ''}${esc(m.tryb.nazwa)}</button>
      <a class="do-sklepu" href="#sklep">Do produktów<svg class="ikona" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></a>
    </div>
    <ol class="lista-scen">${sceny.map((s) => s.html).join('')}
    </ol>
    <div class="odslony-ui" aria-hidden="false">
      <div class="deck-tlo" aria-hidden="true"></div>
      <div class="licznik-duzy liczba" aria-hidden="true"></div>
      <div class="efekt" aria-hidden="true"></div>
      <nav class="postep-scen" aria-label="Sceny"><ol>${postep}</ol><span class="postep-tor" aria-hidden="true"><span class="postep-wypelnienie"></span></span></nav>
    </div>
  </div>
</section>

<div class="sklep-branzy" id="sklep">
  <div class="kontener">
  <p class="sklep-wstep">${esc(d.wstepListy)}</p>
${sekcja('gadzety', 'Gadżety')}
${sekcja('odziez', 'Odzież')}
  </div>
</div>

<section class="kontener poradnik" id="poradnik" aria-labelledby="h-poradnik">
<!-- PORADNIK:START – treść z poradnik-${d.id}.json (kopia: dane/branze/${d.id}-poradnik.json) albo dane/branze/${d.id}-poradnik.html; bez nich generator zostawia to, co tu stoi -->
${poradnikTeraz(d.id, nazwaDla, d.nazwa)}
<!-- PORADNIK:KONIEC -->
</section>

<nav class="kontener inne-branze" aria-labelledby="h-inne-branze"><h2 class="h3" id="h-inne-branze"><a href="branze.html">Branżowe inspiracje i porady</a></h2><ul>${inne}</ul></nav>
</main>
<div id="stopka"></div>
<script type="application/json" id="dane-branzy">${JSON.stringify(daneStrony).replace(/</g, '\\u003c')}</script>
</body>
</html>
`;
}

/* ── Spis branż (branze.html) ─────────────────────────────────────────── */
/** Spis branż: ta sama siatka przycisków „zaczarowany ołówek” co na stronie głównej (assets/przyciski-branz.js),
    wstawiona statycznie, żeby linki do 15 branż były w HTML także bez JavaScriptu. */
function spisBranz(wszystkie) {
  const brakujace = wszystkie.filter((d) => !BRANZE_SIATKI.has(d.id)).map((d) => d.id);
  if (brakujace.length) console.warn(`Uwaga: branże bez przycisku w assets/przyciski-branz.js: ${brakujace.join(', ')}`);
  return `<!doctype html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<!-- Wygenerowane przez narzedzia/buduj-branze.mjs ze wszystkich dane/branze/<id>.json – nie edytować ręcznie. -->
<title>Branżowe inspiracje i porady: gadżety i odzież reklamowa z logo dla branż (makieta)</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,600..800&family=Open+Sans:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/style.css">
<link rel="stylesheet" href="assets/branza.css">
<link rel="stylesheet" href="assets/przyciski-branz.css">
<script type="module">import { osadz } from './assets/sklep.js'; import { ozywPrzyciski } from './assets/przyciski-branz.js'; osadz(null); ozywPrzyciski();</script>
</head>
<body class="spis-branz-strona">
<div id="naglowek"></div>
<main id="tresc" class="kontener spis-branz">
  <nav class="okruchy" aria-label="Ścieżka"><a href="index.html">Gadżety</a> / <span>Branżowe inspiracje i porady</span></nav>
  <h1 class="h1">Branżowe inspiracje i porady</h1>
  <p class="spis-wstep">Do każdej branży pokazujemy ludzi przy pracy i gadżety z logo, których w tej pracy używają. Niżej produkty dla tej branży, a na końcu porady: co się sprawdza, na co uważać i co mówią przepisy.</p>
  ${siatkaBranz({ naglowek: false, wKontenerze: false })}
</main>
<div id="stopka"></div>
</body>
</html>
`;
}

/* ── Start ───────────────────────────────────────────────────────────── */
for (const id of DO_WCZYTANIA) wczytajScenariusz(id);
if (PUNKTY) wklejPunkty(PUNKTY);
mkdirSync(DANE, { recursive: true });
const wszystkie = readdirSync(DANE).filter((f) => /^[a-z0-9-]+\.json$/.test(f) && !/-(produkty|poradnik)\.json$/.test(f))
  .map((f) => czytaj(join(DANE, f))).sort((a, b) => a.nazwa.localeCompare(b.nazwa, 'pl'));
if (!wszystkie.length) console.log('Brak danych w dane/branze – podaj id branży, np. node narzedzia/buduj-branze.mjs medycyna');
for (const d of wszystkie) {
  const migawki = Object.fromEntries(['gadzety', 'odziez'].map((x) => [x, d.sklep[x].map(migawka).filter(Boolean)]));
  writeFileSync(join(DANE, `${d.id}-produkty.json`), JSON.stringify({ progi: PROGI, ...migawki }));
  writeFileSync(join(KORZEN, `branza-${d.id}.html`), strona(d, wszystkie));
  const brak = d.sceny.filter((s) => !existsSync(join(KORZEN, `assets/branze/${d.id}/${s.id}.webp`))).length;
  console.log(`branza-${d.id}.html: ${d.sceny.length} scen (${brak ? `${brak} bez zdjęcia – kadr zastępczy` : 'wszystkie ze zdjęciami'}), sklep ${migawki.gadzety.length} + ${migawki.odziez.length}`);
}
if (wszystkie.length) { writeFileSync(join(KORZEN, 'branze.html'), spisBranz(wszystkie)); console.log(`branze.html: spis ${wszystkie.length} branż`); }
if (ostrzezenia.length) console.log(`Uwagi: ${ostrzezenia.length}`);

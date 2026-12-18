#!/usr/bin/env node
/* Strony branżowe „Shop in Shop” – generator.

   node narzedzia/buduj-branze.mjs                      przebudowuje wszystkie strony z dane/branze/*.json
   node narzedzia/buduj-branze.mjs medycyna budownictwo  najpierw wczytuje scenariusze tych branż, potem buduje wszystko
     --zrodlo <folder>   gdzie leżą scenariusze <id>.json (domyślnie ../promodesign-sklep/docs/marketing/sklepy-branzowe)
     --punkty <plik>     wkleja współrzędne hotspotów skopiowane z trybu ?punkty=1 (oznacza je jako ustawione)

   Co powstaje:
   - dane/branze/<id>.json           dane strony bez promptów i wzorców (tu poprawia się hotspoty: x, y, "ustawiony": true)
   - dane/branze/<id>-produkty.json  migawka kart produktów z dane/katalog-*.json (dla „Pokaż więcej”; nie edytować)
   - branza-<id>.html                strona z całą treścią w HTML (roboty AI nie wykonują JS)
   Zdjęcia scen: assets/branze/<id>/<scena>.webp – gdy pliku nie ma, strona pokazuje zastępczy kadr z palety.
   Poradnik: dane/branze/<id>-poradnik.html (fragment HTML) albo to, co już stoi między znacznikami PORADNIK w stronie. */
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { motywDla, kontrast } from './motywy-branz.mjs';

// assets/sklep.js to moduł przeglądarki bez package.json – Node ostrzega przy imporcie; to ostrzeżenie wyciszamy
const ostrzez = process.emitWarning;
process.emitWarning = (w, ...r) => (String(w).includes('Module type of') || r.some((x) => x?.code === 'MODULE_TYPELESS_PACKAGE_JSON') ? undefined : ostrzez.call(process, w, ...r));
const { esc, zl, probka, odmiana } = await import('../assets/sklep.js');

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

/** Migawka karty dla probka(): tylko pola potrzebne do kafla. Bez oznaczeń (Nowość, Promocja…) i bez ceny przed obniżką –
    na stronach inspiracji nie ma żadnych akcji. */
function migawka(kod) {
  const p = zKatalogu(kod);
  if (!p) return null;
  const k = { kod: p.kod, nazwa: p.nazwa, karta: `produkt.html?k=${p.kod}`, cenaOd: p.cenaOd, stan: p.stan,
    warianty: p.warianty.map((w, i) => (i === 0 && w.zdjecie ? { barwa: w.barwa, zdjecie: w.zdjecie } : { barwa: w.barwa })) };
  if (odziez.has(kod)) { k.rozmiary = []; if (p.marka) k.marka = p.marka; }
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
      return { kod: p.kod, x: u?.x ?? g.x, y: u?.y ?? g.y, ustawiony: !!u, typ, nazwa: p.nazwa, rola: p.rola, gdzie: p.gdzie, karta: linkDo(p.kod), zdjecie: p.zdjecie, staly: !!u };
    });
    rozsun(produkty);
    produkty.forEach((p) => delete p.staly);
    return { id: sc.id, kolejnosc: sc.kolejnosc, tytul: sc.tytul, podpis: sc.podpis, bohater: sc.bohater, opis: sc.akcja ?? '', produkty };
  });
  const lista = (kody, nazwa) => [...new Set(kody)].filter((k) => {
    const p = zKatalogu(k);
    if (!p) { uwaga(`${id}/sklep.${nazwa}: kodu ${k} nie ma w katalogu – pomijam`); return false; }
    if ((nazwa === 'odziez') !== odziez.has(k)) uwaga(`${id}/sklep.${nazwa}: ${k} jest w katalogu ${odziez.has(k) ? 'odzieży' : 'gadżetów'}`);
    return true;
  });
  const d = {
    id: s.id, nazwa: s.nazwa, wersja: s.wersja, data: s.data,
    naglowek: s.naglowek, podtytul: s.podtytul, wstepListy: s.wstepListy, zajawki: s.zajawki ?? [],
    paleta: s.paleta, sceny,
    sklep: { gadzety: lista(s.sklep?.gadzety ?? [], 'gadzety'), odziez: lista(s.sklep?.odziez ?? [], 'odziez') },
  };
  mkdirSync(DANE, { recursive: true });
  writeFileSync(join(DANE, `${id}.json`), doJson(d));
  console.log(`Wczytano scenariusz ${id} v${s.wersja}: ${sceny.length} scen, ${sceny.reduce((n, x) => n + x.produkty.length, 0)} punktów, sklep ${d.sklep.gadzety.length} + ${d.sklep.odziez.length}`);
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
      for (const [kod, [x, y]] of Object.entries(kody)) {
        const pr = sc?.produkty.find((q) => q.kod === kod);
        if (!pr) { uwaga(`--punkty: ${id}/${sid}/${kod} nie istnieje`); continue; }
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
const podziel = (tytul) => { const i = tytul.indexOf(' · '); return i < 0 ? [null, tytul] : [tytul.slice(0, i), tytul.slice(i + 3)]; };
const produktow = (n) => `${n} ${odmiana(n, 'produkt', 'produkty', 'produktów')}`;
const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

function kartaSceny(p) {
  const k = zKatalogu(p.kod);
  return { kod: p.kod, nazwa: k.nazwa, rola: p.rola, typ: p.typ, zdjecie: p.zdjecie || k.warianty.find((w) => w.zdjecie)?.zdjecie || '',
    link: linkDo(p.kod), cena: k.cenaOd ? zl(k.cenaOd.cenaSzt) : null, warunek: warunek(k.cenaOd), x: p.x, y: p.y };
}

function poradnikTeraz(id, nazwaDla) {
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
       z datą dostępu i widoczna data aktualizacji; FAQPage w JSON-LD obok. Najlepiej jako dane/branze/${id}-poradnik.html. -->
  <p class="meta">Poradnik w przygotowaniu.</p>
</div>`;
}

function strona(d, wszystkie) {
  const m = motywDla(d.id, d.paleta), k = m.kolory, N = d.sceny.length;
  const nazwaDla = m.dla ? `dla ${m.dla}` : `dla branży „${d.nazwa}”`;
  for (const [a, b, min, co] of [[k.tekst, k.lista, 4.5, 'tekst / tło listy'], [k.tekst, k.tlo, 4.5, 'tekst / tło'], [k.naAkcencie, k.akcent, 4.5, 'przycisk'],
    [k.deckTekst, k.deck, 4.5, 'tekst pod sceną'], [k.licznikTekst, k.licznikTlo, 3, 'licznik (duży)'], [k.tekst, k.karta, 4.5, 'tekst / karta']])
    if (kontrast(a, b) < min) uwaga(`${d.id}: kontrast ${co} ${kontrast(a, b).toFixed(2)} < ${min}`);

  // zajawki między scenami: rozkładamy je równo na przejścia (po scenie i)
  const przejsc = Math.max(1, N - 1), zajawkaPo = new Map();
  d.zajawki.forEach((z, j) => {
    let i = d.zajawki.length > 1 ? Math.round((j * (przejsc - 1)) / (d.zajawki.length - 1)) : 0;
    while (zajawkaPo.has(i) && i < przejsc - 1) i++;
    if (!zajawkaPo.has(i)) zajawkaPo.set(i, z);
  });

  const sceny = d.sceny.map((s, i) => {
    const [licznik, tytul] = podziel(s.tytul);
    const plik = `assets/branze/${d.id}/${s.id}.webp`, jest = existsSync(join(KORZEN, plik));
    const wym = jest ? wymiaryWebp(join(KORZEN, plik)) : null;
    const prop = wym ? (wym.w / wym.h).toFixed(4) : '1.7778';
    if (jest && !wym) uwaga(`${plik}: nie umiem odczytać wymiarów, przyjmuję 16:9`);
    const karty = s.produkty.map(kartaSceny);
    const obraz = jest
      ? `<img src="${plik}" alt="${esc(s.opis)}" width="${wym?.w ?? 1920}" height="${wym?.h ?? 1080}"${i === 0 ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`
      : `<div class="zastepczy" style="--z:${i}" aria-hidden="true"><span class="zastepczy-licznik">${esc(licznik ?? String(i + 1))}</span><span class="zastepczy-tytul">${esc(tytul)}</span><span class="zastepczy-notka">Zdjęcie sceny w przygotowaniu</span></div>`;
    const punkty = karty.map((p, j) => `<button type="button" class="punkt${p.x > 66 ? ' punkt-l' : ''}" style="--x:${p.x}%;--y:${p.y}%" data-p="${j}" aria-haspopup="dialog" aria-expanded="false" aria-label="${esc(p.nazwa)} – pokaż produkt"><span class="punkt-podpis" aria-hidden="true">${esc(p.nazwa)}</span></button>`).join('\n          ');
    const mini = karty.map((p, j) => `<li class="mini" style="--n:${j}"><a class="mini-link" href="${p.link}"><span class="mini-foto"><img src="${esc(p.zdjecie)}" alt="" loading="lazy" width="700" height="700"></span><span class="mini-tekst"><span class="mini-nazwa">${esc(p.nazwa)}</span><span class="mini-cena liczba">${p.cena ? `od ${p.cena}` : 'Wycena indywidualna'}</span></span></a><button type="button" class="dopisz" data-p="${j}" aria-pressed="false" aria-label="${esc(m.lista.dopisz)}: ${esc(p.nazwa)}">${PLUS}</button></li>`).join('\n          ');
    return { html: `
    <li class="odslona" id="scena-${s.id}" data-i="${i}">
      <figure class="kadr" style="--p:${prop}">
        <div class="obraz">
          ${obraz}
          ${punkty}
        </div>
      </figure>
      <div class="odslona-opis">
        <p class="opis-meta"><span>Scena ${i + 1} z ${N}</span>${licznik ? `<span class="opis-licznik liczba">${esc(licznik)}</span>` : ''}</p>
        <h2 class="opis-tytul" id="t-${s.id}" tabindex="-1">${esc(tytul)}</h2>
        <p class="opis-podpis">${esc(s.podpis)}</p>
      </div>
      <div class="pasek">
        <div class="pasek-glowa"><h3 class="pasek-tytul"><span class="pasek-prefiks">W tej scenie: </span>${produktow(karty.length)}</h3><button type="button" class="link-przycisk pokaz-wszystko" data-i="${i}" aria-haspopup="dialog">Pokaż wszystko ze sceny</button></div>
        <ul class="mini-karty" aria-label="Produkty ze sceny ${esc(tytul)}">
          ${mini}
        </ul>
      </div>${zajawkaPo.has(i) && i < N - 1 ? `\n      <p class="zajawka">${esc(zajawkaPo.get(i))}</p>` : ''}
    </li>`, dane: { id: s.id, licznik, tytul, produkty: karty } };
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

  const postep = d.sceny.map((s, i) => { const [l, t] = podziel(s.tytul); return `<li><button type="button" data-do="${i}" aria-label="Scena ${i + 1}: ${esc(s.tytul)}"><span class="postep-etykieta liczba">${esc(l ?? String(i + 1))}</span><span class="postep-tytul">${esc(t)}</span></button></li>`; }).join('');
  const daneStrony = {
    id: d.id, nazwa: d.nazwa,
    motyw: { przejscie: m.przejscie, punkt: m.punkt, licznik: m.licznik, tryb: m.tryb, lista: m.lista },
    sceny: sceny.map((s) => s.dane),
    sklep: Object.fromEntries(['gadzety', 'odziez'].map((x) => [x, { liczba: d.sklep[x].length, statycznie: Math.min(STATYCZNIE, d.sklep[x].length) }])),
  };
  const zmienne = Object.entries({ tlo: k.tlo, karta: k.karta, linia: k.linia, akcent: k.akcent, 'na-akcencie': k.naAkcencie, lista: k.lista, tekst: k.tekst,
    deck: k.deck, 'deck-tekst': k.deckTekst, 'licznik-tlo': k.licznikTlo, 'licznik-tekst': k.licznikTekst, tryb: k.tryb, drugi: k.drugi ?? k.linia,
    'akcent-tekst': kontrast(k.akcent, k.lista) >= 4.5 && kontrast(k.akcent, k.tlo) >= 4.5 ? k.akcent : k.tekst,
    'kroj-naglowka': m.krojNaglowka, 'kroj-licznika': m.krojLicznika, 'kroj-akcentu': m.krojAkcentu })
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
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,600..800&family=Open+Sans:wght@400;600;700${m.fonty ? '&' + m.fonty : ''}&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/style.css">
<link rel="stylesheet" href="assets/branza.css">
<style>:root{${zmienne}}</style>
<script>(function(){if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!/[?&](punkty|galeria)\\b/.test(location.search))document.documentElement.classList.add('ruch')})()</script>
<script type="module" src="assets/branza.js"></script>
</head>
<body class="strona-branzy" data-branza="${d.id}" data-przejscie="${m.przejscie}" data-punkt="${m.punkt}">
<div id="naglowek"></div>
<main id="tresc">
<a class="pomin" href="#sklep">Pomiń sceny i przejdź do produktów</a>
<section class="sceny" id="sceny" aria-labelledby="h-branza" style="--sceny:${N}">
  <div class="przypiecie">
    <header class="wstep">
      <nav class="okruchy" aria-label="Ścieżka"><a href="index.html">Gadżety</a> / <span>Sklepy branżowe</span> / <span>${esc(d.nazwa)}</span></nav>
      <h1 class="h1" id="h-branza">${esc(d.naglowek)}</h1>
      <p class="wstep-lead">${esc(d.podtytul)}</p>
    </header>
    <div class="akcje-scen">
      <button type="button" class="przelacznik-trybu" aria-pressed="false" title="${esc(m.tryb.opis)}">${esc(m.tryb.nazwa)}</button>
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
<!-- PORADNIK:START – treść z dane/branze/${d.id}-poradnik.html; bez tego pliku generator zostawia to, co tu stoi -->
${poradnikTeraz(d.id, nazwaDla)}
<!-- PORADNIK:KONIEC -->
</section>

<nav class="kontener inne-branze" aria-labelledby="h-inne-branze"><h2 class="h3" id="h-inne-branze">Sklepy branżowe</h2><ul>${inne}</ul></nav>
</main>
<div id="stopka"></div>
<script type="application/json" id="dane-branzy">${JSON.stringify(daneStrony).replace(/</g, '\\u003c')}</script>
</body>
</html>
`;
}

/* ── Start ───────────────────────────────────────────────────────────── */
for (const id of DO_WCZYTANIA) wczytajScenariusz(id);
if (PUNKTY) wklejPunkty(PUNKTY);
mkdirSync(DANE, { recursive: true });
const wszystkie = readdirSync(DANE).filter((f) => /^[a-z0-9-]+\.json$/.test(f) && !f.endsWith('-produkty.json'))
  .map((f) => czytaj(join(DANE, f))).sort((a, b) => a.nazwa.localeCompare(b.nazwa, 'pl'));
if (!wszystkie.length) console.log('Brak danych w dane/branze – podaj id branży, np. node narzedzia/buduj-branze.mjs medycyna');
for (const d of wszystkie) {
  const migawki = Object.fromEntries(['gadzety', 'odziez'].map((x) => [x, d.sklep[x].map(migawka).filter(Boolean)]));
  writeFileSync(join(DANE, `${d.id}-produkty.json`), JSON.stringify(migawki));
  writeFileSync(join(KORZEN, `branza-${d.id}.html`), strona(d, wszystkie));
  const brak = d.sceny.filter((s) => !existsSync(join(KORZEN, `assets/branze/${d.id}/${s.id}.webp`))).length;
  console.log(`branza-${d.id}.html: ${d.sceny.length} scen (${brak ? `${brak} bez zdjęcia – kadr zastępczy` : 'wszystkie ze zdjęciami'}), sklep ${migawki.gadzety.length} + ${migawki.odziez.length}`);
}
if (ostrzezenia.length) console.log(`Uwagi: ${ostrzezenia.length}`);

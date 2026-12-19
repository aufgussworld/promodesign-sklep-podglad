/* Asystent kampanii: trzy warianty składane w przeglądarce z odpowiedzi wywiadu.
   Projekt: promodesign-sklep/docs/superpowers/specs/2026-12-18-asystent-wywiad-design.md (§5).
   Podgląd nie woła silnika. Pule kandydatów na każde miejsce w pakiecie przygotował narzedzia/pule-asystenta.mjs
   (dane/asystent-pule.json), a tutaj z tych pul składamy warianty pod nakład, budżet, pudełko, sposób dostarczenia,
   grawer, materiały i listę „czego unikać”. Wybór to przegląd kombinacji z sumą w przedziale budżetu
   (programowanie dynamiczne po kubełkach ceny), osobno dla każdego wariantu:
     Efekt wow  88–100% budżetu (cel 96%),  Pewniak 74–90% (cel 82%),  Najtaniej 48–66% (cel 57%).
   Ceny w groszach za sztukę z najtańszym znakowaniem 1 kolor przy danym nakładzie (osobno grawer). */
import { dlaczego, MOTYWY } from './asystent-teksty.js';

export const RODZAJE = ['pewniak', 'wow', 'najtaniej'];
const PASMA = { pewniak: [0.74, 0.9, 0.82], wow: [0.88, 1, 0.96], najtaniej: [0.48, 0.66, 0.57] };
const PONAD = { najtaniej: 1, pewniak: 1.2, wow: 1.45 }; // gdy nawet najtańszy pakiet przekracza budżet: cel × najtańszy
export const MIN_NAKLAD = 50; // poniżej cennik milczy: dobieramy po cenie z progu 50 szt., klient widzi „od”

// Miejsca w pakiecie po kolei dla odbiorcy. Z pierwszych k+2 bierzemy k (każdy wariant może wybrać inne k).
const PRZEPISY = {
  targi: ['torba', 'notes', 'pisanie', 'napoj', 'tech', 'smycz'],
  szkolenie: ['notes', 'pisanie', 'napoj', 'torba', 'tech', 'smycz'],
  klienci: ['napoj', 'notes', 'pisanie', 'tech', 'dom', 'torba'],
  kontrahenci: ['premium', 'napoj', 'notes', 'pisanie', 'dom'],
  vip: ['premium', 'dodatek', 'dom', 'tech'],
  pracownicy: ['torba', 'napoj', 'notes', 'pisanie', 'tech', 'dom'],
  sprzedawcy: ['napoj', 'pisanie', 'notes', 'tech', 'parasol', 'torba'],
  mlodziez: ['torba', 'napoj', 'tech', 'odblask', 'pisanie', 'notes'],
  dzieci: ['dz_worek', 'dz_rysowanie', 'dz_bidon', 'dz_odblask', 'dz_sniadaniowka'],
  dzieci_starsze: ['dz_worek', 'dz_notes', 'dz_pisanie', 'dz_bidon', 'dz_odblask', 'dz_sniadaniowka'],
  domyslny: ['napoj', 'notes', 'pisanie', 'torba', 'tech', 'dom'],
};
const UPOMINEK = ['premium', 'dodatek', 'dom'];
const DODATEK_DLA_NAJWAZNIEJSZYCH = ['premium', 'tech', 'dom'];

const KOLORY = /^(biał|czarn|czerwon|niebiesk|granat|zielon|żółt|pomarańcz|szar|srebrn|złot|różow|fiolet|brąz|beż|błękit|bordo|turkus)/;
const escRe = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** „plastik, kolor zielony, kubki” → wyrażenie na nazwę, kategorię i materiał. Kolorów nie filtrujemy (zdjęcia mają kilka barw). */
export function unikanie(tekst) {
  const czesci = [], kolory = [];
  for (const tok of (tekst ?? '').toLowerCase().split(/[,;]|\s+i\s+|\s+oraz\s+/).map((x) => x.trim().replace(/^(bez|nie|kolor)\s+/, '')).filter((x) => x.length > 2)) {
    if (/plasti|tworzyw/.test(tok)) czesci.push('plastik|tworzyw|\\bPP\\b|polipropylen|polistyren|\\bABS\\b|PVC|akryl|polietylen|R?PET\\b|tritan|poliester|nylon|silikon');
    else if (KOLORY.test(tok)) kolory.push(tok);
    else czesci.push(escRe(tok.slice(0, Math.max(3, tok.length - 2))));
  }
  return { re: czesci.length ? new RegExp(czesci.join('|'), 'i') : null, kolory };
}

export function dobor(D) {
  const P = D.produkty;
  const kategoriePuli = Object.fromEntries(Object.entries(D.pule).map(([id, l]) => [id, new Set(l.map((k) => P[k].k))]));

  /** Cena za sztukę przy nakładzie n (próg ≤ n; poniżej 50 szt. – cena z progu 50). */
  function cena(kod, n, grawer = false) {
    const p = P[kod], tab = grawer && p.g ? p.g : p.c, nn = Math.max(n, MIN_NAKLAD);
    let c = null, t = null;
    p.nk.forEach((prog, i) => { if (prog <= nn && tab[i]) { c = tab[i]; t = grawer && p.g ? 'Grawer' : D.techniki[p.t[i]] ?? null; } });
    return c == null ? null : { c, t, grawerUzyty: grawer && !!p.g, grawerBrak: grawer && !p.g };
  }

  /** Kandydaci na miejsce: pula po filtrach z wywiadu, z ceną przy nakładzie. `bezKat` – kategorie zajęte przez wcześniejsze miejsca. */
  function kandydaci(slot, ctx, n, bezKat = new Set()) {
    let l = (D.pule[slot] ?? []).filter((kod) => {
      const p = P[kod];
      if (bezKat.has(p.k)) return false;
      if (ctx.bezKruchych && p.f.includes('k')) return false;
      if (ctx.bezDuzych && p.f.includes('d')) return false;
      if (ctx.unikac && ctx.unikac.test(`${p.n} ${p.k} ${p.m ?? ''}`)) return false;
      return true;
    });
    if (ctx.eko && slot !== 'opakowanie') { const e = l.filter((kod) => P[kod].f.includes('e')); if (e.length >= 3) l = e; else ctx.ekoBrak.add(slot); }
    return l.map((kod) => ({ kod, slot, ...cena(kod, n, ctx.grawer && slot !== 'opakowanie') })).filter((x) => x.c != null).sort((a, b) => a.c - b.c);
  }

  function ocena(x, rodzaj, n, poprz, wagaKat, B) {
    const p = P[x.kod], naStanie = p.s >= n;
    let o = rodzaj === 'pewniak' ? p.p + (p.bs ? 1 : 0) + (naStanie ? 1.5 : -1.5)
      : rodzaj === 'wow' ? 0.4 * p.p + (naStanie ? 0.5 : -0.5) + (x.slot === 'opakowanie' ? 0 : 10 * (x.c / B) ** 2) + (['tech', 'premium'].includes(x.slot) ? 1 : 0) // jedna wyraźnie droższa rzecz robi efekt
        : 0.6 * p.p + (naStanie ? 1 : -1);
    if (poprz) {
      if (poprz.kody.has(x.kod)) o -= 4;
      const cp = poprz.ceny.get(x.slot);
      if (cp != null && (rodzaj === 'wow' ? x.c < cp : x.c > cp)) o -= 2;
      if (poprz.kategorie.has(p.k)) o -= wagaKat;
    }
    return o;
  }

  /** Najlepsza kombinacja (po jednym z każdego miejsca; miejsce opcjonalne może zostać puste) z sumą w [od, doo]. */
  function dp(miejsca, od, doo, cel, mnoznikKary = 3) {
    const krok = Math.max(1, Math.ceil(doo / 300));
    let warstwa = new Map([[0, { w: 0, suma: 0, wybor: [] }]]);
    for (const m of miejsca) {
      const nowa = new Map();
      for (const st of warstwa.values()) {
        if (m.opcjonalne) { const b = Math.floor(st.suma / krok), cur = nowa.get(b); if (!cur || st.w > cur.w) nowa.set(b, { w: st.w, suma: st.suma, wybor: [...st.wybor, null] }); }
        for (const x of m.kand) {
          const suma = st.suma + x.c;
          if (suma > doo) break; // kandydaci posortowani po cenie
          const b = Math.floor(suma / krok), w = st.w + x.o, cur = nowa.get(b);
          if (!cur || w > cur.w) nowa.set(b, { w, suma, wybor: [...st.wybor, x] });
        }
      }
      warstwa = nowa;
    }
    let best = null, bestObj = -Infinity;
    const kara = mnoznikKary * miejsca.length;
    for (const st of warstwa.values()) {
      if (st.suma < od || st.wybor.every((x) => !x)) continue;
      const obj = st.w - (kara * Math.abs(st.suma - cel)) / Math.max(cel, 1);
      if (obj > bestObj) { bestObj = obj; best = { ...st, obj }; }
    }
    return best;
  }

  /** Wybór wariantu z listy układów (każdy układ = lista miejsc) pod budżet B (grosze na osobę lub nagrodę). */
  const KARA = { pewniak: 3, wow: 5, najtaniej: 3 };
  function wybierz(uklady, rodzaj, B, zakres) {
    const [od, doo, cel] = PASMA[rodzaj];
    const E = zakres.max < 0.9 * B ? zakres.max : B; // budżet większy niż katalog: liczymy od najbogatszego możliwego
    const proby = [[od * E, doo * E, cel * E], [0, doo * E, cel * E], [0, E, cel * E], [zakres.min, 1.7 * zakres.min, PONAD[rodzaj] * zakres.min]];
    for (const [a, b, c] of proby) {
      let best = null;
      for (const u of uklady) { const r = dp(u, a, b, c, KARA[rodzaj]); if (r && (!best || r.obj > best.obj)) best = { ...r, uklad: u }; }
      if (best) return best;
    }
    return null;
  }
  const zakresUkladow = (uklady) => ({
    min: Math.min(...uklady.map((u) => u.reduce((t, m) => t + (m.opcjonalne ? 0 : m.kand[0]?.c ?? Infinity), 0))),
    max: Math.max(...uklady.map((u) => u.reduce((t, m) => t + (m.kand.at(-1)?.c ?? 0), 0))),
  });

  /** Układy miejsc: k z pierwszych k+2 w kolejności przepisu, plus miejsca stałe (pudełko). Kategorie się nie powtarzają. */
  function uklady(przepis, k, stale, ctx, n) {
    const m = Math.min(przepis.length, k + 2), wynik = [];
    (function komb(start, akt) {
      if (akt.length === Math.min(k, m)) {
        const zajete = new Set(), miejsca = [];
        for (const slot of [...akt, ...stale]) {
          const kand = kandydaci(slot, ctx, n, zajete);
          for (const kat of kategoriePuli[slot] ?? []) zajete.add(kat);
          if (!kand.length) return;
          miejsca.push({ slot, kand });
        }
        wynik.push(miejsca);
        return;
      }
      for (let j = start; j < m; j++) komb(j + 1, [...akt, przepis[j]]);
    })(0, []);
    return wynik;
  }
  const zOcena = (u, rodzaj, n, poprz, wagaKat, B) => u.map((m) => ({ ...m, kand: m.kand.map((x) => ({ ...x, o: ocena(x, rodzaj, n, poprz, wagaKat, B) })) }));
  /** Twarde granice względem Pewniaka na tych samych miejscach: wow nie tańszy, Najtaniej nie droższy (o ile jest z czego wybrać). */
  function wzgledemPewniaka(u, rodzaj, ceny) {
    return u.map((m) => {
      const cp = ceny.get(m.slot);
      if (cp == null) return m;
      const k = m.kand.filter((x) => (rodzaj === 'wow' ? x.c >= cp : x.c <= cp));
      return k.length ? { ...m, kand: k } : m;
    });
  }

  /** Jedna grupa (pakiet, gadżet, upominek, dodatek) we wszystkich trzech wariantach. */
  function grupaWariantow(ukl, B, n, wagaKat = 1) {
    const wynik = {}, zakres = zakresUkladow(ukl);
    if (!ukl.length) return { wynik, zakres };
    const poprz = { kody: new Set(), ceny: new Map(), kategorie: new Set() };
    let skladPewniaka = null;
    for (const rodzaj of RODZAJE) {
      const ocenione = (lista) => lista.map((u) => zOcena(rodzaj === 'pewniak' ? u : wzgledemPewniaka(u, rodzaj, poprz.ceny), rodzaj, n, rodzaj === 'pewniak' ? null : poprz, wagaKat, B));
      let r = null;
      // Najtaniej = ten sam pomysł co Pewniak, tylko taniej: najpierw te same miejsca w pakiecie
      if (rodzaj === 'najtaniej' && skladPewniaka) r = wybierz(ocenione(ukl.filter((u) => u.map((m) => m.slot).join() === skladPewniaka)), rodzaj, B, zakres);
      r ??= wybierz(ocenione(ukl), rodzaj, B, zakres);
      if (rodzaj === 'pewniak' && r) skladPewniaka = r.uklad.map((m) => m.slot).join();
      wynik[rodzaj] = r ? r.wybor.filter(Boolean) : [];
      for (const x of wynik[rodzaj]) {
        poprz.kody.add(x.kod); poprz.kategorie.add(P[x.kod].k);
        if (rodzaj === 'pewniak') poprz.ceny.set(x.slot, x.c);
      }
    }
    // „Pokaż inne”: inni kandydaci z tego samego miejsca, najbliżsi ceną
    for (const rodzaj of RODZAJE) for (const x of wynik[rodzaj]) {
      const m = ukl.flat().find((mm) => mm.slot === x.slot && mm.kand.some((y) => y.kod === x.kod));
      x.inne = (m?.kand ?? []).filter((y) => y.kod !== x.kod).sort((a, b) => Math.abs(a.c - x.c) - Math.abs(b.c - x.c)).slice(0, 5).map((y) => y.kod);
    }
    return { wynik, zakres };
  }

  /* ── Rodzaje akcji ───────────────────────────────────────────────────────────────────────────────── */
  function kontekst(s) {
    const sytuacje = new Set();
    if (s.odbiorca === 'targi' || s.dostawa === 'stoisko') sytuacje.add('targi');
    if (s.odbiorca === 'szkolenie') sytuacje.add('szkolenie');
    if (s.odbiorca === 'dzieci') sytuacje.add('dzieci');
    if (['pracownicy', 'sprzedawcy'].includes(s.odbiorca)) sytuacje.add('praca');
    if (s.akcja === 'vip' || ['vip', 'kontrahenci'].includes(s.odbiorca)) sytuacje.add('prezent');
    const u = unikanie(s.unikac);
    return {
      sytuacje, grawer: !!s.grawer, eko: !!s.eko, ekoBrak: new Set(), unikac: u.re, koloryUnikac: u.kolory,
      bezKruchych: ['wysylka', 'paczka'].includes(s.dostawa), bezDuzych: ['stoisko', 'paczka'].includes(s.dostawa),
    };
  }
  const przepisDla = (s) => (s.odbiorca === 'dzieci' ? PRZEPISY[s.wiek === '8-14' ? 'dzieci_starsze' : 'dzieci'] : PRZEPISY[s.odbiorca] ?? PRZEPISY.domyslny);
  function ileRzeczy(s, b) {
    if (s.akcja === 'vip') return b >= 300 ? 3 : 2;
    const w = Number(s.wPakiecie);
    if (w >= 2 && w <= 5) return w;
    return b < 12 ? 2 : b < 60 ? 3 : 4;
  }

  function pakiety(s, ctx, n, bZl) {
    const vip = s.akcja === 'vip';
    let przepis = vip ? UPOMINEK : przepisDla(s);
    if (!vip && s.odbiorca !== 'dzieci' && bZl >= 120 && !przepis.includes('premium')) przepis = ['premium', ...przepis];
    const pudelko = vip ? s.opakowanie !== false : !!s.opakowanie;
    const k = ileRzeczy(s, bZl), B = Math.round(bZl * 100);
    const ukl = uklady(przepis, k, pudelko ? ['opakowanie'] : [], ctx, n);
    const { wynik, zakres } = grupaWariantow(ukl, B, n);
    const grupy = { [RODZAJE[0]]: [], [RODZAJE[1]]: [], [RODZAJE[2]]: [] };
    const nazwa = vip ? 'Upominek' : s.odbiorca === 'dzieci' ? 'Pakiet dla dziecka' : s.odbiorca === 'szkolenie' ? 'Pakiet uczestnika' : 'Pakiet';
    for (const r of RODZAJE) grupy[r].push({ id: 'g', nazwa, ilosc: n, naOsobe: true, budzet: B * n, pozycje: wynik[r].map((x) => ({ ...x, ilosc: n })) });
    const sygnaly = [];
    if (zakres.min > B) sygnaly.push({ typ: 'zaMalo', k, min: zakres.min, pudelko });
    else if (zakres.max < 0.88 * B) sygnaly.push({ typ: 'zaDuzo', k, max: zakres.max });
    // bogatszy zestaw dla najważniejszych osób: dodatek z wyższej półki ponad pakiet
    const nb = Number(s.bogatszyOsoby) || 0, bb = Number(s.bogatszyBudzet) || 0;
    if (!vip && s.bogatszy && nb > 0 && bb > bZl) {
      const Bx = Math.round((bb - bZl) * 100);
      const zajete = new Set(ukl.flat().map((m) => m.slot));
      const ukl2 = uklady(DODATEK_DLA_NAJWAZNIEJSZYCH.filter((x) => !zajete.has(x) || x === 'premium'), Bx >= 15000 ? 2 : 1, [], ctx, nb);
      const kategorie = new Set(RODZAJE.flatMap((r) => wynik[r].map((x) => P[x.kod].k)));
      for (const u of ukl2) for (const m of u) m.kand = m.kand.filter((x) => !kategorie.has(P[x.kod].k));
      const dod = grupaWariantow(ukl2.filter((u) => u.every((m) => m.kand.length)), Bx, nb);
      for (const r of RODZAJE) if (dod.wynik[r]?.length) grupy[r].push({ id: 'b', nazwa: 'Dodatek dla najważniejszych osób', ilosc: nb, naOsobe: true, budzet: Bx * nb, pozycje: dod.wynik[r].map((x) => ({ ...x, ilosc: nb })) });
    }
    return { grupy, sygnaly, k, pudelko };
  }

  function jedenGadzet(s, ctx, n, bZl) {
    const B = Math.round(bZl * 100);
    const ukl = [[{ slot: 'jeden', kand: kandydaci('jeden', ctx, n) }]].filter((u) => u[0].kand.length);
    const { wynik, zakres } = grupaWariantow(ukl, B, n, 6); // każdy wariant z innej kategorii
    const grupy = Object.fromEntries(RODZAJE.map((r) => [r, [{ id: 'g', nazwa: 'Gadżet', ilosc: n, naOsobe: false, budzet: B * n, pozycje: (wynik[r] ?? []).map((x) => ({ ...x, ilosc: n })) }]]));
    const sygnaly = zakres.min > B ? [{ typ: 'zaMalo', k: 1, min: zakres.min }] : [];
    return { grupy, sygnaly, k: 1 };
  }

  function nagrody(s, ctx) {
    const progi = (s.progi ?? []).map((p, i) => ({ ...p, i, ile: Number(p.ile), wartosc: Number(p.wartosc) })).filter((p) => p.ile > 0 && p.wartosc > 0);
    const grupy = Object.fromEntries(RODZAJE.map((r) => [r, []]));
    const uzyteKat = Object.fromEntries(RODZAJE.map((r) => [r, new Set()]));
    // od najwyższego progu: drogie nagrody mają najmniej kandydatów, więc wybierają pierwsze
    for (const p of [...progi].sort((a, b) => b.wartosc - a.wartosc)) {
      const V = Math.round(p.wartosc * 100), n = p.ile;
      const pojedyncze = kandydaci('nagroda', ctx, n);
      const najdrozsza = pojedyncze.at(-1)?.c ?? 0;
      const poprz = { kody: new Set(), ceny: new Map(), kategorie: new Set() };
      const uzyteMotywy = new Set();
      let maxZestawu = null;
      for (const rodzaj of RODZAJE) {
        const [od] = PASMA[rodzaj];
        const kat = uzyteKat[rodzaj];
        let wybor = null, motyw = null;
        if (najdrozsza >= od * V) {
          const ukl = [[{ slot: 'nagroda', kand: pojedyncze.filter((x) => !kat.has(P[x.kod].k)) }]].filter((u) => u[0].kand.length);
          const r = ukl.length ? wybierz(ukl.map((u) => zOcena(u, rodzaj, n, rodzaj === 'pewniak' ? null : poprz, 3, V)), rodzaj, V, zakresUkladow(ukl)) : null;
          wybor = r?.wybor.filter(Boolean);
        }
        if (!wybor?.length) {
          // zestaw: wszystkie miejsca motywu opcjonalne, inny motyw w każdym wariancie tego progu
          const zestawy = Object.keys(MOTYWY).map((mid) => [mid, MOTYWY[mid].sloty.map((slot) => ({ slot, opcjonalne: true, kand: kandydaci(slot, ctx, n).filter((x) => !kat.has(P[x.kod].k)) })).filter((m) => m.kand.length)]).filter(([, u]) => u.length >= 2);
          const zakres = zakresUkladow(zestawy.map(([, u]) => u));
          maxZestawu = zakres.max;
          let best = null;
          for (const [mid, u] of zestawy) {
            const r = wybierz([zOcena(u, rodzaj, n, rodzaj === 'pewniak' ? null : poprz, 3, V)], rodzaj, V, zakres);
            if (r) r.obj -= uzyteMotywy.has(mid) ? 3 : 0;
            if (r && (!best || r.obj > best.r.obj)) best = { r, mid };
          }
          if (best) { wybor = best.r.wybor.filter(Boolean); motyw = best.mid; uzyteMotywy.add(best.mid); }
        }
        wybor ??= [];
        for (const x of wybor) { poprz.kody.add(x.kod); poprz.kategorie.add(P[x.kod].k); kat.add(P[x.kod].k); if (rodzaj === 'pewniak') poprz.ceny.set(x.slot, x.c); }
        for (const x of wybor) {
          const m = motyw ? MOTYWY[motyw].sloty.includes(x.slot) && kandydaci(x.slot, ctx, n) : pojedyncze;
          x.inne = (m || []).filter((y) => y.kod !== x.kod).sort((a, b) => Math.abs(a.c - x.c) - Math.abs(b.c - x.c)).slice(0, 5).map((y) => y.kod);
        }
        grupy[rodzaj].push({ id: `p${p.i}`, kolejnosc: p.i, nazwa: p.nazwa || `Próg ${p.i + 1}`, ilosc: n, wartosc: p.wartosc, naOsobe: false, budzet: V * n,
          zestaw: motyw ? { nazwa: MOTYWY[motyw].nazwa, zdanie: MOTYWY[motyw].zdanie, najdrozsza, maxZestawu } : null,
          pozycje: wybor.map((x) => ({ ...x, ilosc: n })) });
      }
    }
    for (const r of RODZAJE) grupy[r].sort((a, b) => a.kolejnosc - b.kolejnosc);
    return { grupy, sygnaly: [], k: null };
  }

  /** Trzy warianty dla odpowiedzi z wywiadu. `n` i budżet liczy wywiad (osoby/sztuki, budżet na osobę w zł). */
  function warianty(s, { n, budzetNaOsobe }) {
    const ctx = kontekst(s);
    const a = s.akcja ?? 'pakiety';
    const r = a === 'progi' ? nagrody(s, ctx) : a === 'jeden' ? jedenGadzet(s, ctx, n, budzetNaOsobe) : pakiety(s, ctx, n, budzetNaOsobe);
    // zamiany z „Pokaż inne” (pamiętane w stanie wywiadu)
    const zam = s.zamiany ?? {};
    for (const rodzaj of RODZAJE) for (const g of r.grupy[rodzaj]) g.pozycje = g.pozycje.map((x) => {
      const kod = zam[`${rodzaj}|${g.id}|${x.slot}`];
      if (!kod || kod === x.kod || !P[kod]) return x;
      const c = cena(kod, x.ilosc, ctx.grawer && x.slot !== 'opakowanie');
      return c ? { ...x, ...c, kod, kodOryg: x.kodOryg ?? x.kod, inne: [x.kod, ...x.inne.filter((k) => k !== kod)] } : x;
    });
    // „dlaczego to”: na całym ekranie żadne zdanie dwa razy
    const uzyte = new Set();
    for (const rodzaj of RODZAJE) for (const g of r.grupy[rodzaj]) for (const x of g.pozycje) x.dlaczego = g.zestaw ? '' : dlaczego(P[x.kod].r, ctx.sytuacje, uzyte, a === 'progi');
    const wynik = {};
    for (const rodzaj of RODZAJE) {
      const grupy = r.grupy[rodzaj];
      for (const g of grupy) for (const x of g.pozycje) x.wartosc = x.c * x.ilosc;
      wynik[rodzaj] = { grupy, suma: grupy.reduce((t, g) => t + g.pozycje.reduce((u, x) => u + x.wartosc, 0), 0), budzet: grupy.reduce((t, g) => t + g.budzet, 0) };
    }
    return { warianty: wynik, sygnaly: r.sygnaly, k: r.k, pudelko: r.pudelko, ekoBrak: ctx.ekoBrak.size > 0, koloryUnikac: ctx.koloryUnikac };
  }

  return { cena, warianty, produkt: (kod) => P[kod] };
}

/* Przyciski 15 branż („Branżowe inspiracje i porady”): szkic ołówkiem, który po najechaniu zamienia się w kolorową scenę.
   Kierunek D2 „zaczarowany ołówek”, zaakceptowany przez Kamila 19.12 (szkic: szkic-przyciski-branz.html, poza repo).
   Grafiki: assets/przyciski-branz/szkic-<id>.webp (Nano Banana ze sceny branży) i foto-<id>.webp (ta sama scena),
   ołówek olowek.webp. Na telefonie nie ma kursora: przyciski ożywają falą, gdy wjadą na ekran. */

const KATALOG = 'assets/przyciski-branz/';
/** [id strony branży, nazwa na tabliczce, pełna nazwa branży] – alfabetycznie po nazwie na tabliczce (sortuje niżej,
    więc zmiana nazwy sama przestawia przycisk; tak trafił na koniec „Wolontariat” po zmianie z „NGO” 19.12). */
export const BRANZE = [
  ['biuro', 'Biuro', 'Biuro i usługi dla firm'],
  ['budownictwo', 'Budownictwo', 'Budownictwo'],
  ['finanse', 'Finanse', 'Finanse i ubezpieczenia'],
  ['gastronomia', 'HoReCa', 'HoReCa'],
  ['it', 'IT', 'IT i nowe technologie'],
  ['konferencje', 'Konferencje', 'Konferencje i targi'],
  ['medycyna', 'Medycyna', 'Medycyna i zdrowie'],
  ['motoryzacja', 'Motoryzacja', 'Motoryzacja'],
  ['przemysl', 'Przemysł', 'Przemysł i produkcja'],
  ['rolnictwo', 'Rolnictwo', 'Rolnictwo'],
  ['sport', 'Sport', 'Sport i kluby'],
  ['szkoly-uczelnie', 'Szkoły', 'Szkoły i uczelnie'],
  ['transport', 'Transport', 'Transport i logistyka'],
  ['urzedy', 'Urzędy', 'Urzędy i samorządy'],
  ['ngo', 'Wolontariat', 'Fundacje i wolontariat'],
].sort((a, b) => a[1].localeCompare(b[1], 'pl'));

const STRZALKA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

/** Sekcja z siatką 15 przycisków (5 × 3 na komputerze, 3 kolumny na tablecie, 2 na telefonie).
    Działa też w Node: generator spisu branż (narzedzia/buduj-branze.mjs) wstawia ją do branze.html statycznie. */
export function siatkaBranz({ naglowek = true, wKontenerze = true } = {}) {
  // pełna nazwa w aria-label zawiera napis z tabliczki (czytnik i sterowanie głosem trafiają w ten sam link)
  const przyciski = BRANZE.map(([id, krotka, pelna]) => `
    <a class="przycisk-branzy" href="branza-${id}.html" aria-label="${pelna}: inspiracje i porady" data-szkic="${KATALOG}szkic-${id}.webp" data-foto="${KATALOG}foto-${id}.webp">
      <span class="okno"></span>
      <span class="tabliczka">${krotka}${STRZALKA}</span>
    </a>`).join('');
  return `<section class="${wKontenerze ? 'kontener blok ' : ''}branze-glowna"${naglowek ? ' aria-labelledby="h-branze"' : ' aria-label="Branże"'}>
  ${naglowek ? `<div class="blok-glowa"><div><h2 class="h2" id="h-branze">Branżowe inspiracje i porady</h2>
    <p class="meta">Nie lubisz szukać wśród tysięcy produktów, wolisz wyselekcjonowaną grupę rzeczy, które już sprawdziły się u innych? Odwiedź nasze katalogi inspiracji i wybieraj spośród najlepiej wyselekcjonowanych produktów dla Twojej branży.</p></div></div>` : ''}
  <div class="siatka-branz">${przyciski}
  </div>
</section>`;
}

/** Ożywia przyciski w `korzen` (wywołać raz, po wstawieniu siatki do strony). */
export function ozywPrzyciski(korzen = document) {
  const NS = 'http://www.w3.org/2000/svg';
  const W = 1600, H = 900;                                        // układ rysunku (16:9)
  const OLOWEK = { w: 420, h: 433, czubekX: 4, czubekY: 431 };    // czubek grafiki w lewym dolnym rogu
  const spokoj = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dotyk = matchMedia('(hover: none)').matches;

  // Ślad ołówka: 8 kresek zygzakiem od lewego górnego rogu. Najpierw cienka kolorowa kreska, a 220 ms za ołówkiem
  // kolor zamalowuje resztę rysunku, z poszarpanym brzegiem jak kredka na papierze.
  const zygzak = (x0, krok, gora, dol) => { const p = []; for (let x = x0, g = true; x < W + krok; x += krok, g = !g) p.push([x, g ? gora : dol]); return 'M' + p.map((q) => q.join(' ')).join(' L'); };
  const K = { d: zygzak(0, 200, 110, H - 110), grubosc: 480, czas: 1150, cienka: 26, opoznienie: 220, poszarp: 40 };
  const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const wygladz = (t) => 0.5 - Math.cos(Math.PI * t) / 2;
  const doJeden = (x) => Math.max(0, Math.min(1, x));
  const filtr = (id, skala, ziarno, czestosc) => {
    // Obszar filtra w jednostkach kadru: domyślny (obrys ścieżki + 5%) ucinałby zamalowanie przy krawędziach.
    const f = el('filter', { id, filterUnits: 'userSpaceOnUse', x: -200, y: -200, width: W + 400, height: H + 400 });
    f.append(el('feTurbulence', { type: 'fractalNoise', baseFrequency: czestosc, numOctaves: 2, seed: ziarno, result: 'szum' }),
      el('feDisplacementMap', { in: 'SourceGraphic', in2: 'szum', scale: skala, xChannelSelector: 'R', yChannelSelector: 'G' }));
    return f;
  };

  // Szkice ładują się dopiero, gdy siatka zbliża się do ekranu (jest pod sliderem).
  const leniwe = new IntersectionObserver((wpisy) => {
    for (const w of wpisy) if (w.isIntersecting) { w.target._szkic(); leniwe.unobserve(w.target); }
  }, { rootMargin: '300px 0px' });

  korzen.querySelectorAll('.przycisk-branzy').forEach((a, i) => {
    const id = 'slad-branzy-' + i;
    const svg = el('svg', { class: 'rysunek', viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true', focusable: 'false' });
    const defs = el('defs', {});
    const maska = el('mask', { id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: H });
    const wspolne = { d: K.d, fill: 'none', stroke: '#fff', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    const zamal = el('path', { ...wspolne, 'stroke-width': K.grubosc, filter: `url(#${id}-f)` });
    const kreska = el('path', { ...wspolne, 'stroke-width': K.cienka, filter: `url(#${id}-k)` });
    defs.append(filtr(id + '-f', K.poszarp, i + 3, '0.045'), filtr(id + '-k', 9, i + 7, '0.08'));
    maska.append(zamal, kreska);
    const blask = el('radialGradient', { id: id + '-b' });
    blask.append(el('stop', { offset: '0', 'stop-color': '#FFE7A3', 'stop-opacity': '.9' }), el('stop', { offset: '1', 'stop-color': '#FFE7A3', 'stop-opacity': '0' }));
    defs.append(maska, blask); svg.append(defs);
    const szkic = el('image', { width: W, height: H, preserveAspectRatio: 'xMidYMid slice' });
    // Kolorowe zdjęcie bez href: pobiera się, gdy kursor wjedzie w siatkę (albo gdy przycisk wjedzie na ekran telefonu).
    const kolorMaska = el('image', { class: 'kolor-maska', width: W, height: H, preserveAspectRatio: 'xMidYMid slice', mask: `url(#${id})` });
    const kolorPelny = el('image', { class: 'kolor-pelny', width: W, height: H, preserveAspectRatio: 'xMidYMid slice' });
    let foto = null;
    const pobierzFoto = () => foto || (foto = new Promise((ok) => {
      const img = new Image(); img.src = a.dataset.foto;
      const gotowe = () => { kolorMaska.setAttribute('href', a.dataset.foto); kolorPelny.setAttribute('href', a.dataset.foto); ok(); };
      (img.decode ? img.decode() : Promise.resolve()).then(gotowe, gotowe);
    }));
    a._szkic = () => { if (!szkic.getAttribute('href')) szkic.setAttribute('href', a.dataset.szkic); };
    a._pobierz = pobierzFoto;
    leniwe.observe(a);
    const g = el('g', { class: 'olowek-g' });
    g.append(el('circle', { r: 70, fill: `url(#${id}-b)` }),
      el('image', { href: KATALOG + 'olowek.webp', x: -OLOWEK.czubekX, y: -OLOWEK.czubekY, width: OLOWEK.w, height: OLOWEK.h }));
    svg.append(szkic, kolorMaska, kolorPelny, g);
    a.querySelector('.okno').append(svg);

    const L = zamal.getTotalLength();
    for (const s of [zamal, kreska]) { s.style.strokeDasharray = L; s.style.strokeDashoffset = L; }
    const KONIEC = K.czas + K.opoznienie;
    let t = 0, raf = 0, ostatni = 0, kat = 0;

    const ustaw = () => {
      const dl = L * wygladz(doJeden(t / K.czas));                       // ołówek i cienka kreska
      const dz = L * wygladz(doJeden((t - K.opoznienie) / K.czas));      // zamalowanie idzie za ołówkiem
      kreska.style.strokeDashoffset = L - dl;
      zamal.style.strokeDashoffset = L - dz;
      const pt = zamal.getPointAtLength(dl), dalej = zamal.getPointAtLength(Math.min(L, dl + 30));
      kat += ((dalej.y < pt.y ? -7 : 7) - kat) * 0.25;                   // ołówek przechyla się z kierunkiem kreski
      g.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${kat.toFixed(1)})`);
      g.style.opacity = t < K.czas ? '' : '0';
    };
    const klatka = (czas) => {
      if (!ostatni) ostatni = czas;
      t = Math.min(KONIEC, t + (czas - ostatni)); ostatni = czas; ustaw();
      if (t < KONIEC) raf = requestAnimationFrame(klatka);
      else { a.classList.remove('rysuje'); a.classList.add('gotowe'); raf = 0; }
    };
    let chce = false;
    const start = async () => {
      chce = true;
      a.classList.remove('gasnie');
      a._szkic();
      await pobierzFoto();
      if (!chce) return;                                                 // kursor zjechał, zanim zdjęcie doszło
      if (spokoj) { a.classList.add('gotowe'); return; }
      if (t >= KONIEC || raf) return;
      a.classList.add('rysuje'); ostatni = 0; raf = requestAnimationFrame(klatka);
    };
    const stop = () => {
      chce = false;
      if (raf) cancelAnimationFrame(raf); raf = 0;
      a.classList.remove('rysuje'); a.classList.add('gasnie');
      setTimeout(() => { if (!a.classList.contains('gasnie')) return; a.classList.remove('gasnie', 'gotowe'); t = 0; ustaw(); }, 320);
    };
    a._start = start;
    // Animacja rusza po 180 ms trzymania kursora, żeby przelot myszką przez siatkę nie odpalał po kolei wszystkich przycisków.
    let zwloka = 0;
    if (!dotyk) {
      a.addEventListener('pointerenter', () => { clearTimeout(zwloka); zwloka = setTimeout(start, 180); });
      a.addEventListener('pointerleave', () => { clearTimeout(zwloka); stop(); });
    }
    a.addEventListener('focus', start);
    // na telefonie przycisk ożywiony falą zostaje w kolorze – zdjęcie fokusu (np. po powrocie Wstecz) go nie gasi
    a.addEventListener('blur', () => { if (!a.classList.contains('zywy')) stop(); });
  });

  // Kursor w siatce: zdjęcia wszystkich przycisków pobierają się w tle, zanim ktoś zatrzyma się na jednym.
  korzen.querySelectorAll('.siatka-branz').forEach((r) => {
    const pobierz = () => r.querySelectorAll('.przycisk-branzy').forEach((a) => a._pobierz && a._pobierz());
    r.addEventListener('pointerenter', pobierz, { once: true });
    r.addEventListener('focusin', pobierz, { once: true });
  });

  // Telefon: przyciski ożywają falą, gdy wjadą na ekran, i zostają w kolorze (czytelniejsze w małym rozmiarze).
  if (dotyk) {
    const io = new IntersectionObserver((wpisy) => {
      // Opóźnienie liczone tylko wśród przycisków, które weszły na ekran razem, najwyżej 4 kroki po 140 ms.
      wpisy.filter((w) => w.isIntersecting).forEach((w, k) => {
        setTimeout(() => { w.target.classList.add('zywy'); w.target._start(); }, spokoj ? 0 : Math.min(k, 4) * 140);
        io.unobserve(w.target);
      });
    }, { threshold: 0.6 });
    korzen.querySelectorAll('.przycisk-branzy').forEach((x) => io.observe(x));
  }
}

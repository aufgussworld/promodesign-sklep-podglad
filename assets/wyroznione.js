/* Jeden rząd produktów z przełącznikiem Bestsellery / Nowości / Promocje (strona główna i odzież).
   Zastępuje trzy osobne bloki nad katalogiem (prośba Kamila 19.12: „jeden rząd gadżetów z opcją przełączenia pomiędzy
   kategoriami BESTSELLER, NOWOŚĆ, PROMOCJA”). „Wszystkie…” nie rozwija rzędu, tylko włącza ten sam filtr
   „Oznaczenie produktu” w katalogu poniżej – pełna lista ma wtedy pod ręką resztę filtrów, a produkty z rzędu
   stoją na jej początku. */
import { esc } from './sklep.js';

/** [id bloku w dane/bloki-*.json, napis na zakładce, wartość filtra „Oznaczenie produktu”] – kolejność Kamila. */
export const ZAKLADKI = [
  ['bestsellery', 'Bestsellery', 'Bestseller'],
  ['nowosci', 'Nowości', 'Nowość'],
  ['promocje', 'Promocje', 'Promocja'],
];
const NAJMNIEJ = 4;   // zakładka z mniejszą liczbą produktów niż pół rzędu wyglądałaby na pustą – nie pokazujemy jej

/**
 * Wstawia rząd do `miejsce` i obsługuje przełączanie.
 * @param {HTMLElement} miejsce – pusty element na stronie
 * @param {{ bloki: object, kafel: (p) => string, kolumny: () => number, opisy: Record<string, string>,
 *           pomin: () => Set<string>, ileWKatalogu: (oznaczenie: string) => number,
 *           doKatalogu: (oznaczenie: string, kody: string[]) => void }} o
 *   `opisy` – opis pod zakładkami dla każdego bloku (inny w gadżetach, inny w odzieży);
 *   `pomin` – kody, które klient i tak zobaczy w pierwszym rzędzie katalogu (żeby rząd nie był jego powtórką).
 * @returns {{ rysuj: () => void }} – `rysuj` wołać po zmianie szerokości okna (inna liczba kolumn)
 */
export function rzadWyroznionych(miejsce, { bloki, kafel, kolumny, opisy, pomin = () => new Set(), ileWKatalogu, doKatalogu }) {
  const zakladki = ZAKLADKI.filter(([id]) => (bloki[id]?.produkty.length ?? 0) >= NAJMNIEJ);
  if (!zakladki.length) { miejsce.hidden = true; return { rysuj() {} }; }
  let aktywna = zakladki[0][0];

  miejsce.innerHTML = `<section class="kontener blok wyroznione" aria-labelledby="h-wyroznione">
  <h2 class="ukryte" id="h-wyroznione">Wyróżnione produkty</h2>
  <div class="blok-glowa">
    <div class="zakladki" role="tablist" aria-label="Rodzaj wyróżnienia">${zakladki.map(([id, napis]) => `
      <button type="button" role="tab" class="zakladka" id="zakladka-${id}" data-zakladka="${id}" aria-controls="panel-wyroznione"
        aria-selected="${id === aktywna}" tabindex="${id === aktywna ? 0 : -1}">${napis}</button>`).join('')}
    </div>
    <div class="blok-akcja"></div>
  </div>
  <div role="tabpanel" id="panel-wyroznione" aria-labelledby="zakladka-${aktywna}">
    <p class="meta opis-zakladki"></p>
    <div class="sciana"></div>
    <div class="akcja-dol blok-akcja"></div>
  </div>
</section>`;
  const sekcja = miejsce.querySelector('.wyroznione'), panel = sekcja.querySelector('[role="tabpanel"]');

  /** Produkty do rzędu: bez dwóch o tej samej nazwie i – w miarę możliwości – bez tych z pierwszego rzędu katalogu. */
  function doRzedu(id) {
    const n = kolumny(), juz = new Set(), unikalne = [];
    for (const p of bloki[id].produkty) {
      const nazwa = p.nazwa.toLowerCase().replace(/\s+/g, ' ').trim();
      if (!juz.has(nazwa)) { juz.add(nazwa); unikalne.push(p); }
    }
    // najpierw te spoza pierwszego rzędu katalogu; powtórki tylko, gdy innych zabraknie
    const bez = pomin();
    return [...unikalne.filter((p) => !bez.has(p.kod)), ...unikalne.filter((p) => bez.has(p.kod))].slice(0, n);
  }

  let widoczne = [];
  function rysuj() {
    const z = zakladki.find((x) => x[0] === aktywna);
    for (const t of sekcja.querySelectorAll('[role="tab"]')) {
      const tak = t.dataset.zakladka === aktywna;
      t.setAttribute('aria-selected', tak); t.tabIndex = tak ? 0 : -1;
    }
    panel.setAttribute('aria-labelledby', `zakladka-${aktywna}`);
    panel.querySelector('.opis-zakladki').textContent = opisy[aktywna] ?? '';
    widoczne = doRzedu(aktywna);
    panel.querySelector('.sciana').innerHTML = widoczne.map(kafel).join('');
    const ile = ileWKatalogu(z[2]);
    // link stoi obok zakładek na komputerze i pod produktami na telefonie (CSS pokazuje jeden z dwóch)
    for (const el of sekcja.querySelectorAll('.blok-akcja')) el.innerHTML = ile
      ? `<button type="button" class="link-przycisk" data-do-katalogu="${esc(z[2])}">Wszystkie ${z[1].toLowerCase()} w katalogu (${ile})</button>` : '';
  }

  sekcja.addEventListener('click', (e) => {
    const t = e.target.closest('[data-zakladka]');
    if (t) { aktywna = t.dataset.zakladka; rysuj(); return; }
    const k = e.target.closest('[data-do-katalogu]');
    if (k) doKatalogu(k.dataset.doKatalogu, widoczne.map((p) => p.kod));
  });
  // Klawiatura jak w zwykłych zakładkach: strzałki, Home i End przełączają i przenoszą fokus.
  sekcja.querySelector('[role="tablist"]').addEventListener('keydown', (e) => {
    const i = zakladki.findIndex((x) => x[0] === aktywna), n = zakladki.length;
    const nowy = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (nowy === undefined) return;
    e.preventDefault();
    aktywna = zakladki[nowy][0]; rysuj();
    sekcja.querySelector(`#zakladka-${aktywna}`).focus();
  });
  rysuj();
  // Zdjęcia pozostałych zakładek pobieramy w wolnej chwili, żeby po przełączeniu nie było pustych pól.
  const potem = window.requestIdleCallback ?? ((f) => setTimeout(f, 1500));
  potem(() => {
    for (const [id] of zakladki) if (id !== aktywna) {
      for (const [, src] of doRzedu(id).map(kafel).join('').matchAll(/<img src="([^"]+)"/g)) new Image().src = src.replace(/&amp;/g, '&');
    }
  });
  return { rysuj };
}

/* Zapas dla zdjęć. Makieta bierze je wprost z serwerów hurtowni, a te potrafią podmienić plik na pusty
   (24.12.2026 zniknęło tak kilkaset zdjęć odzieży). Gdy zdjęcie nie przyjdzie, próbujemy po kolei:
   1. większej wersji tego samego zdjęcia,
   2. w kaflach i na listach: zdjęcia tego samego produktu w innym kolorze,
   3. spokojnego pustego pola. Przedmiot w scenie znika razem ze swoim nadrukiem.
   Moduł ładuje sklep.js, więc działa na każdej stronie. */
const NIC = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const LISTY = '.probka, .ws-karta, .mini-karty, .kp-foto, .mini-foto';
/** Obraz → adres, który wstawił ten moduł. Inny adres znaczy, że strona wybrała nowe zdjęcie. */
const nasze = new WeakMap();

const wczyta = (adres) => new Promise((ok) => {
  const i = new Image();
  i.onload = () => ok(true);
  i.onerror = () => ok(false);
  i.src = adres;
});
const wieksze = (adres) => (adres.includes('/image/700X700/') ? adres.replace('/image/700X700/', '/image/original/') : null);

/** Zdjęcia innych kolorów produktu, do którego prowadzi kafel. */
async function inneKolory(img) {
  const kafel = img.closest('a[href*="k=PD"]') ?? img.closest('li, article')?.querySelector('a[href*="k=PD"]');
  const kod = /[?&]k=(PD[A-Z0-9]+)/.exec(kafel?.getAttribute('href') ?? '')?.[1]
    ?? /\bPD[A-Z0-9]{6}\b/.exec(img.closest('.probka')?.querySelector('.kod')?.textContent ?? '')?.[0]; // kafel przykładowej karty nie ma kodu w adresie
  if (!kod) return [];
  const p = await fetch(`dane/p/${kod}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  return [...new Set((p?.kolory ?? p?.warianty ?? []).map((w) => w.zdjecie ?? w.zdjecia?.[0]).filter(Boolean))];
}

/** Pierwszy adres z listy, który się wczytuje; po sześć naraz. */
async function pierwszyDobry(adresy, dalej) {
  for (let i = 0; i < adresy.length && dalej(); i += 6) {
    const paczka = adresy.slice(i, i + 6);
    const nr = (await Promise.all(paczka.map(wczyta))).indexOf(true);
    if (nr >= 0) return paczka[nr];
  }
  return null;
}

function wstaw(img, adres, zamiennik) {
  nasze.set(img, adres);
  img.dataset.zamiennik = zamiennik;
  img.classList.toggle('bez-zdjecia', adres === NIC);
  img.src = adres;
}

async function napraw(img) {
  const adres = img.getAttribute('src');
  if (!adres || adres === NIC || nasze.get(img) === adres) return;
  nasze.set(img, adres);
  const aktualne = () => img.getAttribute('src') === adres;
  const duze = wieksze(adres);
  if (duze && await wczyta(duze)) { if (aktualne()) wstaw(img, duze, 'rozmiar'); return; }
  if (img.closest(LISTY)) {
    const inne = (await inneKolory(img)).filter((a) => a !== adres);
    const dobry = await pierwszyDobry(inne, aktualne) ?? await pierwszyDobry(inne.map(wieksze).filter(Boolean), aktualne);
    if (dobry) { if (aktualne()) wstaw(img, dobry, 'kolor'); return; }
  }
  if (!aktualne()) return;
  const rzecz = img.closest('.scena .przedmiot');
  if (rzecz) for (const x of rzecz.closest('.scena').querySelectorAll(`.przedmiot[data-i="${rzecz.dataset.i}"]`)) x.style.visibility = 'hidden';
  wstaw(img, NIC, 'brak');
}

document.addEventListener('error', (e) => { if (e.target instanceof HTMLImageElement) napraw(e.target); }, true);
document.addEventListener('load', (e) => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || !img.dataset.zamiennik || nasze.get(img) === img.getAttribute('src')) return;
  delete img.dataset.zamiennik; // strona wstawiła nowe, dobre zdjęcie
  img.classList.remove('bez-zdjecia');
}, true);
// Zdjęcia wpisane w HTML mogły się nie wczytać, zanim ten moduł zaczął nasłuchiwać.
for (const img of document.images) if (img.complete && !img.naturalWidth && /^https?:/.test(img.src)) img.src = img.getAttribute('src');

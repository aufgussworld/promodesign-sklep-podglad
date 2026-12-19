import { osadz, dane, zl, szt, esc, kolor } from './sklep.js';
/** Makieta ma jedną kartę gadżetu – link tylko przy tym produkcie. */
const KARTA = 'PDJ58SJ7';

osadz(null);
/* Wariant przyjęty w asystencie kampanii (asystent.html → „Biorę ten wariant”): koszyk z grupami (pakiet, progi nagród).
   Bez niego – przykładowy koszyk z dane/koszyk.json. */
const zAsystenta = (() => { try { return JSON.parse(sessionStorage.getItem('pd-koszyk-asystent')); } catch { return null; } })();
if (zAsystenta) koszykAsystenta(zAsystenta); else await koszykPrzykladowy();

function koszykAsystenta(a) {
  const PDF = 'W sklepie dostaniesz od razu ofertę PDF z cenami ważnymi przez określony czas. W ofercie będą grupy z wywiadu, Twój opis akcji i wszystkie uwagi z wariantu. Kopia trafi do opiekuna w agencji.';
  const doPotw = a.grupy.some((g) => g.pozycje.some((p) => p.cenaSzt == null || p.brak || p.imie || p.od));
  document.getElementById('tresc').innerHTML = `
<div class="kontener koszyk">
  <section aria-labelledby="t-koszyk">
    <h1 class="h1" id="t-koszyk" style="font-size:40px">Koszyk ofertowy</h1>
    <p class="meta" style="margin:8px 0 0">Wariant „${esc(a.wariant)}” z asystenta kampanii. Ceny za sztukę z nadrukiem 1 kolor, każda pozycja liczona osobno.</p>
    ${a.grupy.map((g) => `<section class="grupa-koszyka" aria-label="${esc(g.nazwa)}"><h2>${esc(g.nazwa)} <span class="meta liczba">${esc(g.opis)}</span></h2>
      ${g.pozycje.map((p) => `<article class="pozycja">
        <div class="mini">${p.zdjecie ? `<img src="${esc(p.zdjecie)}" alt="" width="112" height="112">` : ''}<span style="background:${p.barwa ?? 'transparent'}"></span></div>
        <div><span class="kod">${esc(p.kod)}</span><h3 style="font:600 16px/1.35 var(--open);margin:2px 0"><a href="produkt.html?k=${esc(p.kod)}" style="color:inherit">${esc(p.nazwa)}</a></h3>
          <div class="meta">${esc(p.znakowanie)}</div>
          <div class="meta liczba" style="margin-top:6px">${szt(p.ilosc)}</div>
          ${p.brak ? '<span class="flaga">Nie ma na stanie w całości: termin do potwierdzenia</span>' : ''}
          ${p.imie ? '<span class="flaga">Imię na każdej sztuce: cena do potwierdzenia</span>' : ''}
          ${p.od ? '<span class="flaga">Cena z progu 50 szt.: przy mniejszym nakładzie do potwierdzenia</span>' : ''}</div>
        <div class="ceny"><span class="cena liczba" style="margin:0">${p.cenaSzt != null ? `${p.od ? 'od ' : ''}${zl(p.cenaSzt)}` : 'do potwierdzenia'}</span>
          <span class="meta">za szt.${p.wartosc != null ? `, razem ${zl(p.wartosc)}` : ''}</span></div>
      </article>`).join('')}</section>`).join('')}
  </section>
  <aside class="podsumowanie" aria-labelledby="t-suma">
    <h2 id="t-suma" class="meta" style="font-weight:600;color:var(--grafit)">Razem netto</h2>
    <div class="suma liczba">${a.od ? 'od ' : ''}${zl(a.suma)}</div>
    <div class="meta">Dostawa i VAT 23% w ofercie.${doPotw ? ' Część pozycji ma flagę „do potwierdzenia”.' : ''}</div>
    <div class="uwaga" style="margin-top:16px">W ofercie przeliczymy ceny dla wartości całego koszyka. Suma może wtedy tylko spaść.</div>
    ${a.uwagi?.length ? `<h3 class="meta" style="font-weight:600;color:var(--grafit);margin:20px 0 6px">Uwagi do wariantu</h3><ul class="z-asystenta meta">${a.uwagi.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    <h3 class="meta" style="font-weight:600;color:var(--grafit);margin:20px 0 6px">Z wywiadu</h3>
    <ul class="z-asystenta meta">${a.podsumowanie.map((x) => `<li>${esc(x)}</li>`).join('')}${a.opis ? `<li>Opis: „${esc(a.opis)}”</li>` : ''}</ul>
    <button class="przycisk" type="button" style="width:100%;margin-top:8px" data-makieta="${esc(PDF)}">Poproś o ofertę PDF</button>
    <a class="przycisk drugi" style="width:100%;margin-top:8px" href="asystent.html#warianty">Wróć do wariantów</a>
    <button class="link-przycisk" type="button" id="przykladowy">Pokaż przykładowy koszyk</button>
    <div class="opiekun"><span class="awatar" aria-hidden="true" style="width:40px;height:40px"></span><span>Nietypowe zamówienie? Asystent przekaże je opiekunowi w agencji PromoDesign.</span></div>
  </aside>
</div>
<div class="dolny-pasek"><span class="cena liczba">${a.od ? 'od ' : ''}${zl(a.suma)}</span><a class="przycisk" href="#t-suma" data-makieta="${esc(PDF)}">Poproś o ofertę</a></div>`;
  document.body.classList.add('z-paskiem');
  document.getElementById('przykladowy').addEventListener('click', () => { sessionStorage.removeItem('pd-koszyk-asystent'); location.reload(); });
}

/* Przykładowy koszyk: dawny kod modułu, zamknięty w funkcji bez zmiany wcięć. */
async function koszykPrzykladowy() {
const k = await dane('koszyk');
// Progi wartości koszyka (sprzedaż netto), od których spada cena wszystkich pozycji. PRZYKŁADOWE – do decyzji, czy pokazywać kwoty.
const PROGI = [0, 1000, 3200, 7000, 13000];
const suma = Number(k.sumaNetto);
const poziom = PROGI.filter((p) => suma >= p).length - 1;
const brakuje = PROGI[poziom + 1] ? PROGI[poziom + 1] - suma : 0;
const PDF = 'W sklepie dostaniesz od razu ofertę PDF z cenami ważnymi przez określony czas, a kopia trafi do opiekuna w agencji. Oferta zawsze zawiera w treści wszystkie uwagi ze sprawdzenia koszyka – m.in. o trwałości nadruku na ceramice.';
const TINT = ['var(--tint-1)', 'var(--tint-2)', 'var(--tint-3)', 'var(--tint-4)', 'var(--tint-5)'];

document.getElementById('tresc').innerHTML = `
<div class="kontener koszyk">
  <section aria-labelledby="t-koszyk">
    <h1 class="h1" id="t-koszyk" style="font-size:40px">Koszyk ofertowy</h1>
    <p class="meta" style="margin:8px 0 16px">${esc('Ceny liczymy dla całego koszyka. Każda dołożona pozycja może obniżyć cenę pozostałych – nigdy jej nie podnosi.')}</p>
    ${k.pozycje.map((p) => {
      const r = Number(p.cenaSama) - Number(p.cenaSzt);
      return `<article class="pozycja">
        <div class="mini"><img src="${esc(p.zdjecie)}" alt="" width="112" height="112"><span style="background:${p.barwa}"></span></div>
        <div><span class="kod">${esc(p.kod)}</span><h2 style="font:600 16px/1.35 var(--open);margin:2px 0">${p.kod.startsWith(KARTA) ? `<a href="karta.html?p=kubek" style="color:inherit">${esc(p.nazwa)}</a>` : esc(p.nazwa)}</h2>
          <div class="meta">${esc(kolor(p.kolor))}, ${esc(p.znakowanie)}</div>
          <div class="meta liczba" style="margin-top:6px">${szt(p.naklad)}</div>
          <div class="znacznik-sprawdzenia" data-poz="${esc(p.kod)}" hidden></div></div>
        <div class="ceny"><span class="stara">${zl(p.cenaSama)}</span><span class="cena liczba" style="margin:0">${zl(p.cenaSzt)}</span>
          <span class="meta">za szt., razem ${zl(p.wartosc)}</span>${r > 0 ? `<span class="roznica">−${zl(r.toFixed(2))}/szt. w koszyku</span>` : ''}</div>
      </article>`; }).join('')}
  </section>
  <aside class="podsumowanie" aria-labelledby="t-suma">
    <h2 id="t-suma" class="meta" style="font-weight:600;color:var(--grafit)">Razem netto</h2>
    <div class="suma liczba">${zl(k.sumaNetto)}</div>
    <div class="meta">Dostawa: ${Number(k.transport) ? zl(k.transport) : 'w cenie'}. VAT 23% doliczamy na fakturze.</div>
    <div class="uwaga" style="margin-top:16px"><strong>Razem taniej o ${zl(k.oszczednosc)}</strong> niż te same pozycje kupione osobno.</div>
    <div class="skala" aria-label="Poziom cenowy koszyka">
      <div class="skala-pola">${PROGI.map((_, i) => `<span class="${i <= poziom ? 'pelne' : ''}" style="${i <= poziom ? `background:${TINT[i]}` : ''}"></span>`).join('')}
        <i class="kropla" style="left:calc(${(poziom + 0.5) * 20}% - 8px)" aria-hidden="true"></i></div>
      <div class="skala-podpisy liczba">${PROGI.map((p) => `<span>${p ? 'od ' + new Intl.NumberFormat('pl-PL').format(p / 1000) + ' tys.' : 'start'}</span>`).join('')}</div>
    </div>
    <p class="meta">${brakuje ? `Do kolejnego poziomu brakuje <strong class="liczba" style="color:var(--grafit)">${zl(brakuje)}</strong> – wtedy spadną ceny wszystkich pozycji.` : 'Najniższy poziom cen.'}</p>
    <button class="przycisk" type="button" style="width:100%;margin-top:8px" data-makieta="${esc(PDF)}">Poproś o ofertę PDF</button>
    <button class="przycisk drugi" type="button" style="width:100%;margin-top:8px" id="sprawdz" aria-expanded="false" aria-controls="sprawdzenie">Sprawdź i zoptymalizuj mój koszyk</button>
    <div class="opiekun"><span class="awatar" aria-hidden="true" style="width:40px;height:40px"></span><span>Nietypowe zamówienie? Asystent przekaże je opiekunowi w agencji PromoDesign.</span></div>
  </aside>
  <section class="sprawdzenie" id="sprawdzenie" aria-labelledby="t-sprawdzenie" hidden></section>
</div>
<div class="dolny-pasek"><span class="cena liczba">${zl(k.sumaNetto)}</span><a class="przycisk" href="#t-suma" data-makieta="W sklepie dostaniesz od razu ofertę PDF z cenami ważnymi przez określony czas, a kopia trafi do opiekuna w agencji.">Poproś o ofertę</a></div>`;
document.body.classList.add('z-paskiem');
document.querySelector('.dolny-pasek [data-makieta]').dataset.makieta = PDF;

/* ── Sprawdź i zoptymalizuj: wszystko, co klient powinien wiedzieć przed zamówieniem (to samo trafia do oferty PDF) ── */
const ikona = (poziom) => `<span class="znak-${poziom}" aria-hidden="true">${poziom === 'uwaga' ? '!' : '✓'}</span>`;
function sprawdzenie() {
  const pkt = [];
  for (const p of k.pozycje) for (const o of p.ostrzezenia ?? []) {
    if (o.poziom !== 'uwaga') continue;
    const alt = p.alternatywa;
    pkt.push({ poziom: 'uwaga', tytul: `Trwałość nadruku: ${p.nazwa}`, tresc: o.tekst.replace(/ Jeśli produkty.*$/, ''),
      dalej: alt ? `Ten sam produkt z nadrukiem wypalanym (${alt.opis}): <strong class="liczba">${zl(alt.cenaSzt)}</strong> za szt., czyli ${zl(alt.doplata)} więcej na sztuce. Taki nadruk można myć w zmywarce.` : '',
      poz: p.kod });
  }
  pkt.push(brakuje
    ? { poziom: 'info', tytul: 'Cena całego koszyka', tresc: `Do kolejnego poziomu cen brakuje ${zl(brakuje)} netto. Po jego przekroczeniu spadną ceny wszystkich pozycji, także tych, które już są w koszyku.` }
    : { poziom: 'ok', tytul: 'Cena całego koszyka', tresc: 'Koszyk jest na najniższym poziomie cen.' });
  pkt.push({ poziom: 'ok', tytul: 'Przygotowalnia', tresc: 'Każdy nadruk w koszyku jest inny, więc każdy ma własną przygotowalnię. Gdy ten sam nadruk (logo, technika, liczba kolorów, rozmiar) pojawi się na kilku produktach albo kolorach, policzymy ją raz.' });
  pkt.push({ poziom: 'info', tytul: 'Odpowiedniki z innych katalogów', tresc: 'W sklepie asystent sprawdzi, czy podobny produkt z innego katalogu nie wyjdzie taniej albo nie jest szybciej dostępny. Wybór zawsze należy do Ciebie.' });
  return pkt;
}
document.getElementById('sprawdz').addEventListener('click', (e) => {
  const el = document.getElementById('sprawdzenie'), pkt = sprawdzenie(), uwag = pkt.filter((x) => x.poziom === 'uwaga').length;
  el.innerHTML = `<h2 class="h2" id="t-sprawdzenie" tabindex="-1">Sprawdzenie koszyka</h2>
    <p class="meta">${uwag ? `${uwag} ${uwag === 1 ? 'sprawa wymaga' : 'sprawy wymagają'} Twojej decyzji przed zamówieniem.` : 'Nic nie wymaga Twojej decyzji.'} Wszystkie te uwagi trafią też do oferty PDF.</p>
    <ul class="sprawdzenie-lista">${pkt.map((x) => `<li class="punkt-${x.poziom}">${ikona(x.poziom === 'uwaga' ? 'uwaga' : 'ok')}<div><strong>${esc(x.tytul)}</strong><p>${esc(x.tresc)}</p>${x.dalej ? `<p>${x.dalej}</p>` : ''}</div></li>`).join('')}</ul>`;
  el.hidden = false;
  e.currentTarget.setAttribute('aria-expanded', 'true');
  for (const x of pkt) if (x.poz) { const z = document.querySelector(`[data-poz="${CSS.escape(x.poz)}"]`); z.hidden = false; z.innerHTML = `${ikona('uwaga')}<a href="#sprawdzenie">Nadruk nie do zmywarki – zobacz uwagę</a>`; }
  document.getElementById('t-sprawdzenie').focus();
});
}

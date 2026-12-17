import { osadz, dane, zl, szt, esc, kolor } from './sklep.js';
/** Makieta ma jedną kartę gadżetu – link tylko przy tym produkcie. */
const KARTA = 'PDQ2YNR7';

osadz(null);
const k = await dane('koszyk');
// Progi wartości koszyka (sprzedaż netto), od których spada cena wszystkich pozycji. PRZYKŁADOWE – do decyzji, czy pokazywać kwoty.
const PROGI = [0, 1000, 3200, 7000, 13000];
const suma = Number(k.sumaNetto);
const poziom = PROGI.filter((p) => suma >= p).length - 1;
const brakuje = PROGI[poziom + 1] ? PROGI[poziom + 1] - suma : 0;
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
          <div class="meta liczba" style="margin-top:6px">${szt(p.naklad)}</div></div>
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
    <button class="przycisk" type="button" style="width:100%;margin-top:8px" data-makieta="W sklepie dostaniesz od razu ofertę PDF z cenami ważnymi przez określony czas, a kopia trafi do opiekuna w agencji.">Poproś o ofertę PDF</button>
    <button class="przycisk drugi" type="button" style="width:100%;margin-top:8px" data-makieta="W sklepie asystent podpowie tańsze odpowiedniki z innych katalogów – wybór zawsze należy do Ciebie.">Zapytaj asystenta o tańsze odpowiedniki</button>
    <div class="opiekun"><span class="awatar" aria-hidden="true" style="width:40px;height:40px"></span><span>Nietypowe zamówienie? Asystent przekaże je opiekunowi w agencji PromoDesign.</span></div>
  </aside>
</div>
<div class="dolny-pasek"><span class="cena liczba">${zl(k.sumaNetto)}</span><a class="przycisk" href="#t-suma" data-makieta="W sklepie dostaniesz od razu ofertę PDF z cenami ważnymi przez określony czas, a kopia trafi do opiekuna w agencji.">Poproś o ofertę</a></div>`;
document.body.classList.add('z-paskiem');

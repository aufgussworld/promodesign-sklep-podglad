import { osadz, dane, probka, odmiana } from './sklep.js';
import { scena } from './scena.js';

const TRESC = {
  gadzety: {
    h1: 'Gadżety z logo, z ceną od razu',
    lead: 'Każda cena zawiera nadruk i przygotowanie. Stany magazynowe odświeżamy co godzinę. Im więcej dołożysz do koszyka, tym taniej wychodzi każda pozycja.',
    liczba: 2254, dane: 'lista-gadzety', karta: 'karta.html',
    filtry: ['Kategoria', 'Kolor', 'Znakowanie', 'Cena za sztukę', 'Na stanie od'],
    most: ['Koszulki i czapki do tego samego koszyka', 'Odzież reklamową liczymy razem z gadżetami: rabat za wartość koszyka obejmuje całe zamówienie.', 'odziez.html', 'Przejdź do odzieży'],
  },
  odziez: {
    h1: 'Odzież reklamowa w rozmiarach, które masz w zespole',
    lead: 'Rozpisz ilości na rozmiary, a zobaczysz cenę i stan każdego z nich. Znakowanie – nadruk albo haft – dopisujemy w ofercie.',
    liczba: 512, dane: 'lista-odziez', karta: 'karta-odziez.html',
    filtry: ['Rodzaj', 'Kolor', 'Rozmiar', 'Gramatura', 'Krój'],
    most: ['Do koszulek – gadżety na to samo wydarzenie', 'Kubki, smycze i torby trafiają do tego samego koszyka ofertowego. Jedna oferta, jedna faktura.', 'index.html', 'Przejdź do gadżetów'],
  },
};

const swiat = document.body.dataset.swiat;
const t = TRESC[swiat];
osadz(swiat);
const produkty = await dane(t.dane);
document.getElementById('tresc').innerHTML = `
<div id="scena"></div>
<section class="kontener"><form class="pasek-asystenta" onsubmit="return false">
  <div class="asystent-glowa" style="margin:0"><span class="awatar" aria-hidden="true"></span><div><strong>Nie wiesz, od czego zacząć?</strong><span class="meta">Opisz okazję, a asystent ułoży koszyk i przygotuje ofertę.</span></div></div>
  <div class="pola">
      <div class="pole"><label for="okazja">Na jaką okazję</label><input id="okazja" placeholder="np. targi"></div>
      <div class="pole"><label for="ile">Ile osób</label><input id="ile" inputmode="numeric" placeholder="np. 300"></div>
      <div class="pole"><label for="budzet">Budżet netto</label><input id="budzet" inputmode="numeric" placeholder="np. 5000 zł"></div>
      <div class="pole"><label for="kiedy">Na kiedy</label><input id="kiedy" placeholder="np. 15 marca"></div>
    <button class="przycisk">Ułóż propozycję</button></div>
  <p class="notka-makiety" id="notka-asystenta" role="status" hidden></p>
</form></section>
<section class="kontener" id="katalog">
  <div class="pasek-listy"><h2 class="h2">${t.liczba} ${odmiana(t.liczba, 'produkt', 'produkty', 'produktów')}</h2>
    <div class="filtry">${t.filtry.map((f) => `<button class="filtr" type="button">${f}<svg class="ikona" style="width:16px;height:16px" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>`).join('')}</div></div>
  <div class="sciana">${produkty.map((p) => probka(p, t.karta)).join('')}</div>
  <div class="stronicowanie"><span class="meta">Pokazano ${produkty.length} z ${t.liczba}</span><button class="przycisk drugi" type="button" id="wiecej">Pokaż kolejne 48</button></div>
  <p class="notka-makiety" id="notka-katalogu" role="status" style="text-align:center" hidden></p>
</section>
<section class="kontener cisza"><div class="cisza-uklad">
  <div class="most"><h2 class="h2">${t.most[0]}</h2><p>${t.most[1]}</p></div>
  <div><a class="przycisk drugi" href="${t.most[2]}">${t.most[3]}</a></div>
</div></section>`;

/* Makieta: pokazujemy, co zrobi sklep, zamiast martwych przycisków */
const notka = (id, tekst) => { const n = document.getElementById(id); n.textContent = tekst; n.hidden = false; };
document.querySelector('.pasek-asystenta').addEventListener('submit', () => notka('notka-asystenta',
  'W sklepie asystent ułoży tu koszyk z cenami i przygotuje ofertę. W makiecie ta część jeszcze nie działa.'));
document.querySelectorAll('.filtr').forEach((b) => b.addEventListener('click', () => notka('notka-katalogu',
  `Filtr „${b.textContent.trim()}” zadziała po podłączeniu katalogu do silnika – makieta pokazuje próbkę produktów.`)));
document.getElementById('wiecej').addEventListener('click', () => notka('notka-katalogu',
  'Kolejne produkty dojdą z silnika katalogu – makieta pokazuje próbkę.'));

scena(document.getElementById('scena'), swiat);

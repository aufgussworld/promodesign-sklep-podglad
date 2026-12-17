/*
 * Wspólna kolejność konfiguracji zdobienia: używa jej karta produktu (odczyt ceny) i generator danych (zapis cen).
 * Grupa = miejsca o tych samych technikach i polu, np. cztery panele parasola.
 * Konfiguracja grupy = lista [opcja, liczba miejsc, liczba różnych logo]; opcja = technika + liczba kolorów.
 * Liczba logo ma znaczenie tylko tam, gdzie przygotowanie druku jest osobnym kosztem (`wspolna`); w innym razie 0.
 */
export function konfiguracje(opcji, miejsc, wspolna) {
  const out = [];
  const dalej = (od, wolne, dotad) => {
    out.push(dotad);
    for (let o = od; o < opcji; o++) for (let ile = 1; ile <= wolne; ile++) {
      for (let logo = wspolna ? 1 : 0; logo <= (wspolna ? ile : 0); logo++) dalej(o + 1, wolne - ile, [...dotad, [o, ile, logo]]);
    }
  };
  dalej(0, miejsc, []);
  return out;
}
export const klucz = (k) => k.map((x) => x.join(':')).join(',');

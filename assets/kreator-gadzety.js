/* Gadżety pokazowe kreatora i ich ceny. Dane: dane/kreator-gadzety.json (grosze netto za sztukę z nadrukiem). */
let pamiec = null;
/** Wszystkie gadżety naraz: { tomek, nevada, butelka, 'butelka-przod', dlugopis, torba }. */
export function gadzety() {
  pamiec ??= fetch(new URL('../dane/kreator-gadzety.json', import.meta.url)).then((r) => { if (!r.ok) throw new Error(`Brak danych gadżetów (${r.status})`); return r.json(); });
  pamiec.catch(() => { pamiec = null; }); // nieudane pobranie można powtórzyć
  return pamiec;
}

/** Próg cennika dla nakładu: największy, który się w nim mieści; poniżej najmniejszego bierzemy najmniejszy. */
const prog = (naklady, n) => Math.max(0, naklady.findLastIndex((x) => x <= n));
const biala = (hex) => /^#(fff|ffffff)$/i.test(hex);

/** Cena sztuki z nadrukiem w groszach. Bez wyniku: samo logo w jednej farbie. null = technika tylu farb nie przyjmie. */
export function cena(gadzet, wynik, naklad) {
  const { ceny, naklady } = gadzet, i = prog(naklady, naklad);
  if (!wynik) return ceny.logo[i];
  if (ceny.pelny) return ceny.pelny[i];
  const ile = Math.max(1, wynik.farby?.length ?? 1), cennik = (wynik.strony === 1 && ceny.jednaStrona) || ceny.farby;
  return cennik[ile]?.[i] ?? null;
}

/** Cena tego samego projektu na bliźniaczym kubku; null, gdy bliźniaka nie ma albo farba projektu nie wydrukuje. */
export function cenaBlizniaka(gadzet, wynik, naklad) {
  const b = gadzet.blizniak;
  if (!b) return null;
  const i = prog(b.naklady ?? gadzet.naklady, naklad);
  if (b.kierunek === 'sublimacja') return b.ceny.pelny[i];
  if (!wynik) return b.ceny[1][i];
  const farby = (wynik.farby ?? []).filter((f) => !biala(f)); // na białym kubku biel to goły kubek
  if (!farby.length || (farby.length > 1 && naklad < 108)) return null; // zdjęcia i przejścia nie mają farb; kilku kolorów poniżej 108 sztuk nie podpowiadamy
  return b.ceny[farby.length]?.[i] ?? null;
}

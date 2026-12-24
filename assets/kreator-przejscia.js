/* Sześć gotowych przejść tonalnych. kolory: [miejsce 0–1, barwa] od lewej do prawej (kubek) albo z góry na dół (butelka).
   tekstA stoi na początku przejścia, tekstB na końcu; slonce = jasna poświata pod tekstem B. */
export const PRZEJSCIA = {
  tydzien: { nazwa: 'Od poniedziałku do piątku', slonce: true, tekstA: '#FFFFFF', tekstB: '#1B2440',
    kolory: [[0, '#1B2440'], [.22, '#2F3A63'], [.45, '#8A4A78'], [.64, '#E5683F'], [.82, '#FFB02E'], [1, '#FFD873']] },
  ognisko: { nazwa: 'Ostatni przy ognisku', slonce: true, tekstA: '#FFFFFF', tekstB: '#2A120C',
    kolory: [[0, '#15211E'], [.26, '#2E2B25'], [.45, '#8E2F1B'], [.6, '#E25B22'], [.78, '#F9962F'], [1, '#FFC861']] },
  laguna: { nazwa: 'Woda po kolana', slonce: false, tekstA: '#FFFFFF', tekstB: '#07363F',
    kolory: [[0, '#07363F'], [.25, '#0B5A62'], [.48, '#178783'], [.65, '#6CC9B4'], [.83, '#CDE8C4'], [1, '#FBE9BE']] },
  jagody: { nazwa: 'Jagody ze śmietaną', slonce: false, tekstA: '#FFFFFF', tekstB: '#2A1230',
    kolory: [[0, '#2A1230'], [.24, '#4E1B47'], [.46, '#98305F'], [.63, '#E07A8B'], [.81, '#F7BFB4'], [1, '#FFF0DC']] },
  swit: { nazwa: 'Pierwszy na szlaku', slonce: false, tekstA: '#FFFFFF', tekstB: '#21353F',
    kolory: [[0, '#21353F'], [.25, '#3C5963'], [.47, '#857A74'], [.63, '#E3A688'], [.81, '#F9CBA0'], [1, '#FFE9C7']] },
  grafit: { nazwa: 'Ołówek 2B', slonce: false, tekstA: '#FFFFFF', tekstB: '#17191B',
    kolory: [[0, '#17191B'], [.3, '#2B2F33'], [.52, '#5A6066'], [.68, '#A4A9AC'], [.85, '#D9DBD9'], [1, '#F4F3EF']] },
};

/* =====================================================================
 * rules-field.js — Baralho, campo 4×3 e renovação.
 * Índice do campo: i = linha * colunas + coluna; linha 0 = topo, última = base.
 * ===================================================================== */
(function (PNP) {
  'use strict';
  const G = () => PNP.G;

  PNP.draw = function (n) {
    const g = G(), out = [];
    for (let i = 0; i < n; i++) {
      if (!g.deck.length) {
        if (!g.discard.length) break;
        PNP.shuffle(g.discard, PNP.rng(g.round * 31 + g.discard.length));
        g.deck = g.discard; g.discard = [];
        PNP.log('O baralho acabou: o descarte foi embaralhado e virou o novo baralho.');
      }
      out.push(g.deck.shift());
    }
    return out;
  };
  const padTo = (arr, n) => { while (arr.length < n) arr.push(null); return arr; };

  /* Renovação no início da rodada r. */
  PNP.renewField = function (round) {
    const g = G(), C = g.cfg.fieldCols, N = C * g.cfg.fieldRows;
    if (round === 1) { g.field = padTo(PNP.draw(N), N); return; }
    if (PNP.isSeasonStart(round)) {                                   // troca de estação: campo inteiro novo
      const prev = PNP.seasonOf(round - 1);
      const rest = g.deck.filter(c => c.layer === prev);               // sobras da camada anterior → monte do Ah-Rimã
      g.deck = g.deck.filter(c => c.layer !== prev);
      g.ahrima.push(...rest);
      g.discard.push(...g.field.filter(Boolean));
      if (PNP.seasonOf(round) === 4) {
        const r = PNP.rng(g.cfg.seed + 913); PNP.shuffle(g.ahrima, r);
        const open = g.ahrima.splice(0, N); g.box.push(...g.ahrima); g.ahrima = [];
        g.field = padTo(open, N);
        PNP.log(`Ah-Rimã: o campo abre com ${open.length} cartas do monte do Ah-Rimã.`);
      } else {
        g.field = padTo(PNP.draw(N), N);
        PNP.log(`Troca de estação: campo novo. ${rest.length} cartas não reveladas foram para o monte do Ah-Rimã.`);
      }
      return;
    }
    const out = g.field.slice(N - C).filter(Boolean);                 // renovação natural: sai a fileira de baixo
    g.discard.push(...out);
    g.field = [...padTo(PNP.draw(C), C), ...g.field.slice(0, N - C)]; // fileiras descem (espaços vazios descem junto)
  };

  /* Lure: troca as 4 cartas de uma fileira. */
  PNP.replaceRow = function (row) {
    const g = G(), C = g.cfg.fieldCols;
    g.discard.push(...g.field.slice(row * C, row * C + C).filter(Boolean));
    const nw = padTo(PNP.draw(C), C);
    for (let c = 0; c < C; c++) g.field[row * C + c] = nw[c];
  };
})(window.PNP);

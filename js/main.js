/* main.js — Ponto de entrada: carrega o jogo salvo (ou começa um novo) e liga os cliques. */
(function (PNP) {
  'use strict';
  function start() {
    document.addEventListener('click', e => {
      const el = e.target.closest('[data-a]'); if (!el) return;
      if (el.tagName === 'INPUT') return;                  // checkboxes tratados no 'change'
      PNP.onAction(el);
    });
    document.addEventListener('change', e => { const el = e.target.closest('input[data-a],select[data-a]'); if (el) PNP.onAction(el); });
    if (!PNP.load()) PNP.newGame({ players: 4 });
    PNP.render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(window.PNP);

/* =====================================================================
 * ajustes.js — Ajustes de reservas, custos e parâmetros, sem mexer em código.
 *
 * Três camadas, da mais fraca para a mais forte:
 *   1) valores padrão do jogo (js/config.js);
 *   2) o arquivo js/ajustes-padrao.js (o que ficar nele vale para todo mundo que abrir o site);
 *   3) o que você salva na aba Jogo → Ajustes (vale neste navegador).
 * O botão "Copiar ajustes" gera o texto para colar em js/ajustes-padrao.js e assim
 * publicar os ajustes no GitHub para todos.
 * ===================================================================== */
(function (PNP) {
  'use strict';
  const LS = 'panapana-ajustes';
  const clone = o => JSON.parse(JSON.stringify(o));
  const BASE = { cfg: clone(PNP.DEFAULTS), catalog: Object.fromEntries(PNP.CATALOG.map(i => [i.id, clone(i.cost)])) };
  const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
  function merge(a, b) { for (const k of Object.keys(b || {})) { if (isObj(b[k]) && isObj(a[k])) merge(a[k], b[k]); else a[k] = clone(b[k]); } return a; }
  function readLocal() { try { const s = localStorage.getItem(LS); return s ? JSON.parse(s) : {}; } catch (e) { return {}; } }

  const A = PNP.ajustes = {
    repo: () => window.PNP_AJUSTES_PADRAO || {},
    local: readLocal(),
    /* Ajustes em vigor (padrão do repositório + os salvos no navegador). */
    efetivos() { return merge(merge({}, A.repo()), A.local); },
    /* Aplica nos valores padrão e no catálogo (valem para a próxima partida; o catálogo vale já). */
    aplicar() {
      const e = A.efetivos();
      PNP.DEFAULTS = merge(clone(BASE.cfg), e.cfg || {});
      for (const it of PNP.CATALOG) {
        const c = e.catalog && e.catalog[it.id] ? e.catalog[it.id] : BASE.catalog[it.id];
        it.cost = {}; for (const k of PNP.RES) if ((c[k] | 0) > 0) it.cost[k] = c[k] | 0;
      }
    },
    salvar(obj) { A.local = obj || {}; try { localStorage.setItem(LS, JSON.stringify(A.local)); } catch (e) { } A.aplicar(); },
    limpar() { A.local = {}; try { localStorage.removeItem(LS); } catch (e) { } A.aplicar(); },
    /* Copia para a partida em andamento o que pode mudar no meio do jogo. */
    aplicarNaPartida() {
      const g = PNP.G; if (!g) return;
      for (const k of ['storage', 'heatNeed', 'coolNeed', 'summerLossPct', 'cargo', 'gardenPollen', 'terrainBonus', 'expressCost', 'mythLiberation', 'auriaLiberation', 'transportCost'])
        g.cfg[k] = clone(PNP.DEFAULTS[k]);
    },
    texto() { return JSON.stringify(A.efetivos(), null, 1); }
  };
  A.aplicar();
})(window.PNP);

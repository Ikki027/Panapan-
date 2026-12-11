/* =====================================================================
 * rules-upgrades.js — Estação de controle: catálogo, compra, itens.
 * Custos do catálogo são [EXPERIMENTAIS] (ver config.js).
 * ===================================================================== */
(function (PNP) {
  'use strict';
  PNP.catalogItem = id => PNP.CATALOG.find(x => x.id === id);

  /* Retorna {ok, why} para a compra de um item do catálogo pelo jogador da vez. */
  PNP.canBuy = function (p, id) {
    const it = PNP.catalogItem(id); if (!it) return { ok: false, why: 'Item desconhecido.' };
    if (PNP.G.over) return { ok: false, why: 'A partida acabou.' };
    if (it.kind !== 'item' && p.up[id]) return { ok: false, why: 'Você já possui este equipamento.' };
    if (it.requires && !p.up[it.requires]) return { ok: false, why: `Exige antes: ${PNP.catalogItem(it.requires).name}.` };
    if (it.kind === 'item' && p.items.length >= PNP.ITEM_SLOTS) return { ok: false, why: `Inventário cheio (${PNP.ITEM_SLOTS} espaços).` };
    if (!PNP.canPay(p, it.cost)) { const lack = PNP.RES.filter(k => (it.cost[k] || 0) > p.res[k]).map(k => `${it.cost[k] - p.res[k]} ${PNP.RES_SHORT[k]}`).join(', '); return { ok: false, why: `Faltam recursos: ${lack}.` }; }
    return { ok: true };
  };
  PNP.buy = function (id) {
    const p = PNP.curPlayer(), chk = PNP.canBuy(p, id); if (!chk.ok) { PNP.toast(chk.why); return false; }
    const it = PNP.catalogItem(id);
    for (const k of PNP.RES) p.res[k] -= it.cost[k] || 0;
    if (it.kind === 'item') p.items.push(id);
    else {
      p.up[id] = true;
      if (id === 'expansao') {                                   // jardim 6×6 com fileira de terrenos especiais
        p.farm.push(Array(6).fill(null)); p.terrain = PNP.TERRAINS.map(t => ({ ...t }));
      }
    }
    PNP.log(`${p.name} comprou ${it.name}.`); PNP.save(); return true;
  };
  PNP.consumeItem = function (p, id) { const k = p.items.indexOf(id); if (k >= 0) { p.items.splice(k, 1); PNP.log(`${p.name} usou ${PNP.catalogItem(id).name}.`); } };
  PNP.hasItem = (p, id) => p.items.includes(id);

  /* Lure: troca uma fileira do campo. */
  PNP.useLure = function (row) {
    const p = PNP.curPlayer(); if (!PNP.hasItem(p, 'lure')) { PNP.toast('Você não tem Lure.'); return false; }
    PNP.replaceRow(row); PNP.consumeItem(p, 'lure'); PNP.save(); return true;
  };
  /* Matriz de Realocação: move uma comum/rara da fazenda para um espaço vazio. */
  PNP.useMatrix = function (r1, c1, r2, c2) {
    const p = PNP.curPlayer(); if (!PNP.hasItem(p, 'matriz')) { PNP.toast('Você não tem Matriz de Realocação.'); return false; }
    const card = p.farm[r1][c1];
    if (!card) { PNP.toast('Escolha uma borboleta da fazenda.'); return false; }
    if (card.rar === 'exotica') { PNP.toast('A Matriz só move comuns e raras.'); return false; }
    if (p.farm[r2][c2]) { PNP.toast('O destino precisa estar vazio.'); return false; }
    p.farm[r1][c1] = null;
    if (PNP.brasaConflict(p.farm, r2, c2, card)) { p.farm[r1][c1] = card; PNP.toast('Posição bloqueada: Brasa não pode ficar ao lado de Maré ou Seiva.'); return false; }
    p.farm[r2][c2] = card; PNP.consumeItem(p, 'matriz'); PNP.save(); return true;
  };
})(window.PNP);

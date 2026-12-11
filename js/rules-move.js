/* =====================================================================
 * rules-move.js — Movimento do pesquisador, captura, transporte e
 * instalação na fazenda.
 * Posição: p.pos = {r,c} no campo, ou null = zona neutra (fora do campo).
 * Custo de andar: 1 Energia por espaço (distância Manhattan). Botas: metade
 * (arredondando para cima). Entrar do zona neutra: 1 + distância à borda.
 * Alcance de captura: 1 com a Rede curta inicial (mesmo espaço e adjacentes ortogonais), 2 com a Rede ampliada + Binóculos + carta sazonal.
 * ===================================================================== */
(function (PNP) {
  'use strict';
  const G = () => PNP.G;
  const periodNow = () => G().period;

  PNP.cellRC = i => ({ r: Math.floor(i / G().cfg.fieldCols), c: i % G().cfg.fieldCols });
  PNP.cellIdx = (r, c) => r * G().cfg.fieldCols + c;
  PNP.baseReach = p => (p.up.rede ? 2 : 1);          // Rede curta inicial: 1 (adjacentes ortogonais); Rede ampliada: 2
  PNP.reachOf = (p, useBin) => PNP.baseReach(p) + PNP.modReach() + (useBin ? 1 : 0);

  /* passos brutos entre a posição atual e o espaço i */
  PNP.rawSteps = function (p, i) {
    const t = PNP.cellRC(i), g = G().cfg;
    if (!p.pos) return 1 + Math.min(t.r, g.fieldRows - 1 - t.r, t.c, g.fieldCols - 1 - t.c);
    return Math.abs(p.pos.r - t.r) + Math.abs(p.pos.c - t.c);
  };
  /* custo em Energia depois de Botas e passos grátis da carta sazonal */
  PNP.moveCost = function (p, i) {
    let steps = PNP.rawSteps(p, i);
    if (p.up.botas1) steps = Math.ceil(steps / 2);
    return Math.max(0, steps - (p.freeLeft || 0));
  };
  PNP.canPay = (p, cost) => PNP.RES.every(k => (p.res[k] || 0) >= (cost[k] || 0));

  PNP.moveTo = function (i) {
    const g = G(), p = PNP.curPlayer(); if (g.over) return false;
    if (p.pos && PNP.cellIdx(p.pos.r, p.pos.c) === i) { PNP.toast('Você já está nesse espaço.'); return false; }
    const cost = PNP.moveCost(p, i);
    if (p.res.E < cost) { PNP.toast(`Faltam ${cost - p.res.E} de Energia para chegar lá (custo ${cost}).`); return false; }
    let steps = PNP.rawSteps(p, i); if (p.up.botas1) steps = Math.ceil(steps / 2);
    p.freeLeft = Math.max(0, (p.freeLeft || 0) - steps);
    p.res.E -= cost; p.pos = PNP.cellRC(i);
    PNP.log(`${p.name} andou até o espaço ${i + 1} (custo ${cost} de Energia).`); PNP.save(); return true;
  };
  PNP.leaveField = function () { const p = PNP.curPlayer(); p.pos = null; PNP.log(`${p.name} voltou à zona neutra.`); PNP.save(); };

  /* Plano de captura da carta no espaço i. opts: {bin, vent, adapt, useQ}.
   * Escolhe o ponto de parada mais barato dentro do alcance. */
  PNP.capturePlan = function (p, i, opts) {
    opts = opts || {}; const g = G(), card = g.field[i];
    if (!card) return { ok: false, why: 'Espaço vazio: não há borboleta aqui.' };
    if (!opts.adapt && card.period !== 'misto' && card.period !== periodNow()) return { ok: false, why: `Só pode ser capturada de ${card.period === 'dia' ? 'dia' : 'noite'}. Agora é ${periodNow()}.` };
    if (!opts.express && p.cargo.length >= g.cfg.cargo) return { ok: false, why: `Transporte cheio (${g.cfg.cargo}). Envie as borboletas para a base.` };
    const reach = PNP.reachOf(p, opts.bin), t = PNP.cellRC(i), C = g.cfg.fieldCols, R = g.cfg.fieldRows;
    // melhor ponto de parada
    let best = null;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      if (Math.abs(r - t.r) + Math.abs(c - t.c) > reach) continue;
      const here = p.pos && p.pos.r === r && p.pos.c === c, ix = PNP.cellIdx(r, c);
      const cost = here ? 0 : PNP.moveCost(p, ix);
      if (!best || cost < best.mv) best = { mv: cost, at: ix, here };
    }
    // custo de captura
    const need = { ...card.cost };
    for (const k of PNP.RES) if (need[k]) need[k] = Math.max(0, need[k] - PNP.modCostMinus(k));
    if (opts.bin) for (const k of PNP.RES) if (need[k]) need[k] = Math.ceil(need[k] / 2);
    if (opts.vent && need.P) need.P = Math.ceil(need.P / 2);
    if (opts.express) { const ec = g.cfg.expressCost || { M: 1 }; for (const k of PNP.RES) if (ec[k]) need[k] = (need[k] || 0) + ec[k]; }   // envio expresso: paga Minério e a borboleta vai direto à base
    const res = { ...p.res }; if (res.E < best.mv) return { ok: false, why: `Faltam ${best.mv - res.E} de Energia para chegar (custo de andar ${best.mv}).`, mv: best.mv, need };
    res.E -= best.mv;
    const pay = {}; let miss = 0;
    for (const k of PNP.RES) { const n = need[k] || 0; if (!n) continue; const h = Math.min(res[k], n); pay[k] = h; miss += n - h; }
    if (miss > 0 && (!opts.useQ || p.q < miss)) {
      const lack = PNP.RES.filter(k => (need[k] || 0) > (res[k] || 0)).map(k => `${need[k] - res[k]} ${PNP.RES_SHORT[k]}`).join(', ');
      return { ok: false, why: `Faltam recursos: ${lack}${opts.useQ ? ' (a Quintessência não cobre tudo)' : ''}.`, mv: best.mv, need, miss };
    }
    return { ok: true, mv: best.mv, at: best.at, here: best.here, need, pay, miss, card };
  };

  PNP.capture = function (i, opts) {
    const g = G(), p = PNP.curPlayer(); if (g.over) return false;
    const plan = PNP.capturePlan(p, i, opts); if (!plan.ok) { PNP.toast(plan.why); return false; }
    if (!plan.here) { let st = PNP.rawSteps(p, plan.at); if (p.up.botas1) st = Math.ceil(st / 2); p.freeLeft = Math.max(0, (p.freeLeft || 0) - st); p.res.E -= plan.mv; p.pos = PNP.cellRC(plan.at); }
    for (const k of PNP.RES) p.res[k] -= plan.pay[k] || 0;
    p.q -= plan.miss;
    let card = plan.card; g.field[i] = null;
    if (card.rar === 'crisalida' && card.kind === 'comum') {                 // comum: vira a carta na hora
      const real = PNP.mythCard(card.myth); PNP.log(`${p.name} virou a Crisálida comum: nasceu ${real.name}!`); card = real; p.myth++;
    }
    if (card.rar === 'crisalida' && card.kind === 'sazonal' && (PNP.seasonOf(g.round) === card.color || PNP.seasonOf(g.round) === 4)) {
      // sazonal capturada na própria estação da cor: desabrocha na mesma hora (decisão do Henrique)
      p.queue.push({ ...card, viaCapture: true }); PNP.log(`${p.name} capturou uma Crisálida sazonal na estação da cor: ela desabrocha na hora! Escolha a mítica.`);
    } else if (opts && opts.express) { PNP.receive(p, [card]); PNP.log(`${p.name} pagou o envio expresso: ${card.name} foi direto para a base, sem ocupar o transporte.`); }
    else p.cargo.push(card);
    ['bin', 'vent', 'adapt'].forEach(k => { if (opts && opts[k]) PNP.consumeItem(p, { bin: 'binoculos', vent: 'ventilador', adapt: 'adaptador' }[k]); });
    let msg = `${p.name} capturou ${card.name}`;
    if (plan.mv) msg += ` (andou ${plan.mv})`; if (plan.miss) msg += `, usando ${plan.miss} Quintessência`;
    if (card.rar === 'crisalida' || card.rar === 'mitica') { /* sem bônus de espécie nova (provisório) */ }
    else if (!p.species[card.name]) { p.species[card.name] = 1; p.q += 1; msg += ', espécie nova: +1 Quintessência'; } else p.species[card.name]++;
    PNP.log(msg + '.'); PNP.save(); return true;
  };

  /* Transporte: leva as capturadas para a base. */
  PNP.transportCostFor = (p, n) => p.up.transporte ? 0 : n * G().cfg.transportCost;
  PNP.sendToBase = function (payWith) {
    const g = G(), p = PNP.curPlayer(), n = p.cargo.length; if (!n) { PNP.toast('Não há borboletas para transportar.'); return false; }
    let rest = PNP.transportCostFor(p, n); const take = { E: 0, M: 0 };
    for (const k of (payWith === 'M' ? ['M', 'E'] : ['E', 'M'])) { const t = Math.min(rest, p.res[k]); take[k] = t; rest -= t; }
    if (rest > 0) { PNP.toast(`Faltam ${rest} de Energia ou Minério para transportar.`); return false; }
    p.res.E -= take.E; p.res.M -= take.M;
    if (p.up.transporte) { PNP.receive(p, p.cargo); PNP.log(`${p.name} enviou ${n} borboleta(s) com o Transporte aprimorado: já estão na base.`); }
    else { p.arriving.push(...p.cargo); PNP.log(`${p.name} enviou ${n} borboleta(s) à base. Chegam ${g.period === 'dia' ? 'à noite' : 'no início da próxima rodada'}.`); }
    p.cargo = []; PNP.save(); return true;
  };

  /* Instalação na fazenda a partir do que já chegou à base. */
  PNP.canInstall = function (p, handIdx, r, c) {
    const card = p.base[handIdx]; if (!card) return { ok: false, why: 'Escolha uma borboleta da base.' };
    if (p.farm[r][c]) return { ok: false, why: 'Espaço ocupado.' };
    if (PNP.brasaConflict(p.farm, r, c, card)) return { ok: false, why: 'Posição bloqueada: Brasa não pode ficar ao lado de Maré ou Seiva.' };
    return { ok: true };
  };
  PNP.install = function (handIdx, r, c) {
    const p = PNP.curPlayer(), chk = PNP.canInstall(p, handIdx, r, c); if (!chk.ok) { PNP.toast(chk.why); return false; }
    const card = p.base.splice(handIdx, 1)[0]; p.farm[r][c] = card;
    PNP.log(`${p.name} instalou ${card.name} na fazenda.`); PNP.save(); return true;
  };
  PNP.freeCell = function (r, c) {
    const p = PNP.curPlayer(), card = p.farm[r][c]; if (!card) return false;
    const q = PNP.liberate(p, card); p.farm[r][c] = null;
    PNP.log(`${p.name} libertou ${card.name}${q ? ` e ganhou ${q} Quintessência` : ''}.`); PNP.save(); return true;
  };
})(window.PNP);

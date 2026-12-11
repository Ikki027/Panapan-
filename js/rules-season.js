/* =====================================================================
 * rules-season.js — Modificadores sazonais, produção por rodada e
 * efeitos de fim de rodada (verão). Efeitos dos modificadores são
 * [EXPERIMENTAIS]: o manual ainda não os define.
 * ===================================================================== */
(function (PNP) {
  'use strict';
  const G = () => PNP.G;

  /* Sorteia o modificador da rodada (um por rodada da estação). */
  PNP.drawModifier = function () {
    const g = G(), s = PNP.seasonOf(g.round);
    if (s === 4) { g.modCurrent = null; return; }
    const deck = g.modDecks[s], card = deck.length ? deck.shift() : null;
    g.modCurrent = card ? { ...card, season: s, round: g.round } : null;
    if (g.modCurrent) { g.modHistory.push(g.modCurrent); PNP.log(`Carta sazonal: ${card.name} — ${card.text}`); }
  };
  const fx = () => (G().modCurrent && G().modCurrent.fx) || {};
  PNP.freeStepsFor = () => fx().freeSteps || 0;
  PNP.modReach = () => fx().reach || 0;
  PNP.modCostMinus = k => (fx().costMinus && fx().costMinus[k]) || 0;

  /* Produção de um jogador na coleta da rodada. */
  PNP.production = function (p) {
    const g = G(), a = PNP.analyzeFarm(p), gain = { ...a.gain }, lines = [...a.lines];
    gain.P += g.cfg.gardenPollen; lines.push(`Jardim: +${g.cfg.gardenPollen} Pólen`);
    const s = PNP.seasonOf(g.round);
    if (s === 0) { gain.P += 1; lines.push('Primavera: +1 Pólen'); }
    if (s === 1 && gain.E > 0) { gain.E += 1; lines.push('Verão: +1 Energia'); }
    if (s === 2 && gain.M > 0) { gain.M += 1; lines.push('Outono: +1 Minério'); }
    if (s === 3) {
      if (a.heat >= g.cfg.heatNeed) lines.push(`Inverno: protegido (Aquecimento ${a.heat} ≥ ${g.cfg.heatNeed})`);
      else { for (const k of PNP.RES) gain[k] = Math.floor(gain[k] / 2); lines.push(`Inverno: produção pela metade (Aquecimento ${a.heat}, precisa de ${g.cfg.heatNeed})`); }
    }
    if (a.vesp) for (const k of PNP.RES) gain[k] += a.vesp;          // Véspera não sofre queda no inverno
    const mp = fx().prod;
    if (mp) for (const k of Object.keys(mp)) { gain[k] += mp[k]; lines.push(`Carta sazonal: +${mp[k]} ${PNP.RES_SHORT[k]}`); }
    return { gain, lines, heat: a.heat, cool: a.cool };
  };
  /* Prévia da próxima coleta (usa a estação/modificador atuais, sem modificador futuro). */
  PNP.collect = function (p) {
    const g = G(), pr = PNP.production(p), got = [];
    for (const k of PNP.RES) { const before = p.res[k]; p.res[k] = Math.min(PNP.limit(p, k), before + pr.gain[k]); got.push(`${p.res[k] - before} ${PNP.RES_SHORT[k]}`); }
    p.pollenTotal += pr.gain.P; p.lastGain = pr;
    PNP.log(`${p.name} coletou: ${got.join(', ')}.`);
  };

  /* Fim da rodada: no verão, quem não está resfriado perde parte do estoque. */
  PNP.seasonEndEffects = function () {
    const g = G();
    if (PNP.seasonOf(g.round) !== 1) return;
    g.players.forEach(p => {
      const a = PNP.analyzeFarm(p);
      if (a.cool < g.cfg.coolNeed) {
        const lost = [];
        for (const k of PNP.RES) { const l = Math.floor(p.res[k] * g.cfg.summerLossPct / 100); p.res[k] -= l; if (l) lost.push(`${l} ${PNP.RES_SHORT[k]}`); }
        PNP.log(`Verão: ${p.name} sem Resfriamento suficiente (${a.cool}/${g.cfg.coolNeed}) e perdeu ${lost.join(', ') || 'nada'}.`);
      } else PNP.log(`Verão: ${p.name} está resfriado (${a.cool}/${g.cfg.coolNeed}).`);
    });
  };
  /* Indicadores passivos do jogador (para a interface). */
  PNP.gauges = p => { const a = PNP.analyzeFarm(p), c = PNP.G.cfg; return { heat: a.heat, heatNeed: c.heatNeed, cool: a.cool, coolNeed: c.coolNeed }; };
})(window.PNP);

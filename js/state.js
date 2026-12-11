/* =====================================================================
 * state.js — Estado do jogo, jogadores, calendário e fluxo de rodadas.
 * Rodada = estação/modificador → coleta → renovação do campo → período
 * do dia (cada jogador joga) → período da noite → próxima rodada.
 * ===================================================================== */
(function (PNP) {
  'use strict';
  PNP.G = null;                       // partida em andamento
  PNP.UI = { tab: 'campo', view: 0, sel: null, hand: null, mode: null, useQ: true, payTransport: 'E', items: {}, farmSel: null };

  const G = () => PNP.G;
  PNP.log = t => { const g = G(); g.log.unshift(t); if (g.log.length > 300) g.log.pop(); };
  PNP.toast = t => { PNP.UI.toastMsg = t; if (PNP.toastHook) PNP.toastHook(t); };
  const sum = a => a.reduce((x, y) => x + y, 0);

  /* ---------- calendário ---------- */
  PNP.totalRounds = () => sum(G().cfg.seasonLengths) + 1;                    // + Ah-Rimã
  PNP.seasonOf = round => {                                                   // 0..3 estações, 4 = Ah-Rimã
    let acc = 0; const L = G().cfg.seasonLengths;
    for (let s = 0; s < L.length; s++) { acc += L[s]; if (round <= acc) return s; }
    return 4;
  };
  PNP.seasonName = round => { const s = PNP.seasonOf(round); return s === 4 ? 'Ah-Rimã' : PNP.SEASON_NAMES[s]; };
  PNP.monthName = round => round >= PNP.totalRounds() ? PNP.MONTHS[12] : PNP.MONTHS[(round - 1) % 12];
  PNP.isSeasonStart = round => round > 1 && PNP.seasonOf(round) !== PNP.seasonOf(round - 1);
  PNP.roundInSeason = round => { let k = 0; while (round - k - 1 >= 1 && PNP.seasonOf(round - k - 1) === PNP.seasonOf(round)) k++; return k + 1; };

  /* ---------- jogadores ---------- */
  PNP.COLORS = ['#c0392b', '#2471a3', '#1e8449', '#b7950b'];
  PNP.farmRows = p => p.farm.length;
  PNP.farmCols = () => 6;
  PNP.limit = (p, k) => {                                                      // limite de estoque efetivo
    let v = G().cfg.storage[k];
    if (p.up.bau && k !== 'E') v += 5;
    if (p.up['arm' + k]) v += PNP.STORAGE_STEP;
    return v;
  };
  function newPlayer(i, cfg) {
    return {
      id: i, name: 'Jogador ' + (i + 1), color: PNP.COLORS[i], pos: null, res: { ...cfg.start }, q: 0, frac: { c: 0, r: 0 },
      farm: Array.from({ length: 5 }, () => Array(6).fill(null)), terrain: null,
      cargo: [], arriving: [], base: [], items: [], up: {}, species: {}, freed: [], freeLeft: 0, lastGain: null, pollenTotal: 0
    };
  }

  /* ---------- nova partida ---------- */
  PNP.newGame = function (opts) {
    const cfg = JSON.parse(JSON.stringify(Object.assign({}, PNP.DEFAULTS, opts || {})));
    cfg.players = Math.max(2, Math.min(4, cfg.players | 0));
    const seed = cfg.seed || Math.floor(Math.random() * 1e9); cfg.seed = seed;
    const layers = PNP.buildLayers(seed), rr = PNP.rng(seed + 5), box = [], deck = [];
    for (const layer of layers) { PNP.shuffle(layer, rr); box.push(...layer.splice(0, cfg.boxPerLayer)); }
    for (const layer of layers) deck.push(...layer);                           // primavera no topo, inverno no fundo
    const mr = PNP.rng(seed + 9);
    const decks = PNP.MODIFIERS.map(m => PNP.shuffle(m.map((x, i) => ({ ...x, id: i })), mr));
    PNP.G = {
      cfg, round: 0, period: 'dia', k: 0, order: [], deck, box, discard: [], ahrima: [],
      field: Array(cfg.fieldCols * cfg.fieldRows).fill(null),
      players: Array.from({ length: cfg.players }, (_, i) => newPlayer(i, cfg)),
      modDecks: decks, modHistory: [], modCurrent: null, log: [], over: false, final: null
    };
    Object.assign(PNP.UI, { tab: 'campo', view: 0, sel: null, hand: null, mode: null, items: {}, farmSel: null });
    PNP.startRound(1);
  };

  /* ---------- salvar/carregar ---------- */
  PNP.save = () => { try { localStorage.setItem('panapana-v2', JSON.stringify(G())); } catch (e) { /* sem armazenamento: ok */ } };
  PNP.load = () => {
    try { const s = localStorage.getItem('panapana-v2'); if (!s) return false; const g = JSON.parse(s); if (!g || !g.players || !g.cfg) return false; PNP.G = g; return true; }
    catch (e) { return false; }
  };
  PNP.clearSave = () => { try { localStorage.removeItem('panapana-v2'); } catch (e) { } };

  /* ---------- fluxo ---------- */
  PNP.curPlayer = () => G().players[G().order[G().k]];

  PNP.startRound = function (r) {
    const g = G(); g.round = r; g.period = 'dia'; g.k = 0;
    g.order = g.players.map((p, i) => i).sort((a, b) => (g.players[a].q - g.players[b].q) || (a - b));  // menor Quintessência joga primeiro
    PNP.log(`— Rodada ${r}/${PNP.totalRounds()}: ${PNP.seasonName(r)}, mês ${PNP.monthName(r)}. Ordem: ${g.order.map(i => g.players[i].name.replace('Jogador ', 'J')).join(' → ')} —`);
    PNP.drawModifier();                                                         // 1) carta sazonal
    for (const p of g.players) { if (p.arriving.length) { p.base.push(...p.arriving); p.arriving = []; } }  // chegada do transporte
    for (const p of g.players) PNP.collect(p);                                  // 2) produção
    PNP.renewField(r);                                                          // 3) renovação do campo
    g.players.forEach(p => { p.freeLeft = PNP.freeStepsFor(); });
    PNP.UI.sel = null; PNP.UI.mode = null; PNP.UI.hand = null; PNP.UI.view = g.order[0];
  };
  PNP.endTurn = function () {
    const g = G(); PNP.UI.sel = null; PNP.UI.mode = null; PNP.UI.items = {};
    g.k++;
    if (g.k >= g.order.length) {
      if (g.period === 'dia') { g.period = 'noite'; g.k = 0; PNP.log('A noite começa.'); }
      else { PNP.endRound(); return; }
    }
    PNP.curPlayer().freeLeft = PNP.freeStepsFor();
    PNP.UI.view = g.order[g.k]; PNP.save();
  };
  PNP.endRound = function () {
    const g = G();
    PNP.seasonEndEffects();
    if (g.round >= PNP.totalRounds()) { PNP.finish(); return; }
    PNP.startRound(g.round + 1); PNP.save();
  };

  /* ---------- Quintessência: libertação ---------- */
  PNP.liberate = function (p, card) {
    let q = 0;
    if (card.rar === 'comum') { p.frac.c++; if (p.frac.c >= 3) { p.frac.c = 0; q = 1; } }
    else if (card.rar === 'rara') { p.frac.r++; if (p.frac.r >= 2) { p.frac.r = 0; q = 1; } }
    else q = 1;
    p.q += q; p.freed.push(card); return q;
  };
  PNP.finish = function () {
    const g = G(); g.over = true;
    g.players.forEach(p => {
      let q = 0; p.farm.forEach((row, r) => row.forEach((c, k) => { if (c) { q += PNP.liberate(p, c); p.farm[r][k] = null; } }));
      PNP.log(`Libertações finais: ${p.name} ganhou ${q} Quintessência.`);
    });
    g.final = g.players.map(p => ({ id: p.id, name: p.name, q: p.q, div: Object.keys(p.species).length, exo: p.freed.filter(c => c.rar === 'exotica').length }))
      .sort((a, b) => b.q - a.q || b.div - a.div || b.exo - a.exo);
    PNP.save();
  };
})(window.PNP);

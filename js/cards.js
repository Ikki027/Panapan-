/* =====================================================================
 * cards.js — Geração do baralho de borboletas (120 cartas, 4 camadas).
 * Sem casulos nem míticas nesta versão.
 * ===================================================================== */
(function (PNP) {
  'use strict';

  /* Gerador pseudoaleatório com semente (mulberry32), para partidas reproduzíveis. */
  PNP.rng = function (a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  };
  PNP.shuffle = function (arr, r) {
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  };
  const cap = s => s[0].toUpperCase() + s.slice(1);

  /* Custos provisórios por raridade (padrões do manual, seção 6):
   * comum: Iscas, Energia, Pólen (nunca Minérios) | rara: também Minérios em algumas | exótica: qualquer, com mais. */
  let COST_ADJ = { comum: 0, rara: 0, exotica: 0 };      // ajuste de custo por raridade (aba Jogo → Ajustes)
  function makeCost(rar, r) {
    const c = makeCost0(rar, r), d = COST_ADJ[rar] | 0;
    if (d) for (const k of Object.keys(c)) c[k] = Math.max(1, c[k] + d);
    return c;
  }
  function makeCost0(rar, r) {
    if (rar === 'comum') {                          // decisão do Henrique: comuns só gastam Isca e Pólen (nunca Energia nem Minério)
      const v = r();
      return v < 0.34 ? { I: 2 } : v < 0.67 ? { P: 2 } : { I: 1, P: 1 };
    }
    const pool = ['I', 'E', 'P', 'M'];
    const pick = PNP.shuffle([...pool], r);
    const n = rar === 'rara' ? (r() < 0.5 ? 2 : 3) : 3;
    if (rar === 'exotica' && !pick.slice(0, n).includes('M')) pick[n - 1] = 'M';
    if (rar === 'rara' && r() < 0.35 && !pick.slice(0, n).includes('M')) pick[n - 1] = 'M';
    const cost = {};
    if (rar === 'rara') pick.slice(0, n).forEach(k => cost[k] = 1 + (r() < 0.4 ? 1 : 0));
    else pick.slice(0, n).forEach(k => cost[k] = 1 + (r() < 0.55 ? 1 : 0) + (r() < 0.15 ? 1 : 0));
    return cost;
  }

  /* Constrói as 4 camadas (uma por estação). Cada carta:
   * { id, name, rar, aff:[..], prod:{aff:n}, period:'dia'|'noite'|'misto', cost:{R:n}, layer, special:null } */
  PNP.buildLayers = function (seed, cfg) {
    COST_ADJ = Object.assign({ comum: 0, rara: 0, exotica: 0 }, (cfg && cfg.costAdj) || {});
    const r = PNP.rng(seed + 101), names = new Set(); let id = 0;
    const pool = PNP.shuffle([...PNP.SYLLABLES], r); let sp = 0;
    const syl = () => pool[(sp++) % pool.length];
    const species = {};
    for (const a of PNP.AFF) {
      species[a] = [];
      for (let k = 0; k < PNP.COMMON_SPECIES_PER_AFF; k++) {
        let nm; do { nm = syl() + PNP.SUFFIX[a]; } while (names.has(nm));
        names.add(nm); species[a].push({ name: cap(nm), cost: makeCost('comum', r) });
      }
    }
    const layers = [];
    for (let s = 0; s < 4; s++) {
      const layer = [];
      for (const a of PNP.AFF) {
        const [c, ra] = PNP.COMPOSITION[a][s];
        for (let k = 0; k < c; k++) {
          const sp0 = species[a][(k + s) % PNP.COMMON_SPECIES_PER_AFF];
          layer.push({ name: sp0.name, rar: 'comum', aff: [a], prod: { [a]: 1 }, period: 'misto', cost: { ...sp0.cost }, special: null });
        }
        for (let k = 0; k < ra; k++) {
          let nm; do { nm = cap(syl() + syl().toLowerCase() + PNP.SUFFIX[a]); } while (names.has(nm));
          names.add(nm);
          layer.push({ name: nm, rar: 'rara', aff: [a], prod: { [a]: 2 }, period: r() < 0.5 ? 'misto' : (r() < 0.5 ? 'dia' : 'noite'), cost: makeCost('rara', r), special: null });
        }
      }
      for (const [a, b, cnt, fam] of PNP.FAMILIES) {
        for (let k = 0; k < cnt[s]; k++) {
          let nm, t = 0;
          do { nm = fam + ' ' + PNP.EPITHETS[Math.floor(r() * PNP.EPITHETS.length)]; t++; } while (names.has(nm) && t < 40);
          names.add(nm);
          const total = r() < 0.6 ? 2 : 3, first = total === 3 && r() < 0.5 ? 2 : 1;
          const prod = total === 2 ? { [a]: 1, [b]: 1 } : { [a]: first, [b]: 3 - first };
          layer.push({ name: nm, rar: 'exotica', aff: [a, b], prod, period: r() < 0.5 ? 'dia' : 'noite', cost: makeCost('exotica', r), special: null });
        }
      }
      PNP.shuffle(layer, r);
      layer.forEach(c => { c.id = id++; c.layer = s; });
      layers.push(layer);
    }
    return layers;
  };

  /* Carta de mítica já virada (instalável na fazenda). Elemento Arcano: não produz nem faz sinergia. */
  PNP.mythCard = function (name) {
    const m = PNP.MYTHS.find(x => x.name === name), aff = m.aff || ['Arcano'], prod = {};
    if (m.aff) aff.forEach(a => prod[a] = 1);
    return { id: 'm-' + name, name, rar: 'mitica', aff, prod, period: 'misto', cost: {}, special: m.text, once: m.once, kind: m.kind };
  };

  /* Crisálidas da mesa (não contam nas 120). Devolve as cartas, já com camada de entrada, e o sorteio de míticas da mesa.
   * Pelo menos 1 por camada; a cor da sazonal é independente da camada (a Incubadora choca fora da estação). */
  PNP.buildChrysalis = function (seed, nPlayers, cfg) {
    const r = PNP.rng(seed + 303), [ns, nc] = cfg.chrysCounts[nPlayers] || [Math.ceil((nPlayers + 2) / 2), Math.floor((nPlayers + 2) / 2)];
    const saz = PNP.shuffle(PNP.MYTHS.filter(m => m.kind === 'sazonal').map(m => m.name), r).slice(0, ns);
    const com = PNP.shuffle(PNP.MYTHS.filter(m => m.kind === 'comum').map(m => m.name), r).slice(0, nc);
    const cards = []; let id = 1000;
    // Distribuição nas camadas (decisão do Henrique): 1 Crisálida por estação; as extras entram sempre no outono e no inverno
    // (4 jogadores: 6 cartas = 1,1,2,2). Com 5 cartas (3 jogadores) a extra cai no outono ou no inverno, sorteada.
    // A cor da sazonal NÃO depende da camada (uma de inverno pode estar na primavera).
    const total = ns + nc, slots = [0, 1, 2, 3].slice(0, Math.min(4, total));
    const extraLayers = PNP.shuffle([2, 3], r);
    for (let k = 0; slots.length < total; k++) slots.push(extraLayers[k % 2]);
    PNP.shuffle(slots, r);
    const sazSlots = slots.slice(0, ns), rest = slots.slice(ns);
    sazSlots.forEach(layer => {
      const color = Math.floor(r() * 4);
      cards.push({ id: id++, name: 'Crisálida sazonal', rar: 'crisalida', kind: 'sazonal', color, layer, aff: ['Arcano'], prod: {}, period: 'misto', cost: { ...cfg.chrysCost.sazonal },
        special: 'Desabrocha em ' + PNP.SEASON_NAMES[color] + ' (cor da estação). Você escolhe a mítica ao desabrochar.' });
    });
    com.forEach((n, i) => {
      cards.push({ id: id++, name: 'Crisálida comum', rar: 'crisalida', kind: 'comum', myth: n, layer: rest[i], aff: ['Arcano'], prod: {}, period: 'misto', cost: { ...cfg.chrysCost.comum },
        special: 'Ao capturar, vire a carta: nasce uma mítica na hora.' });
    });
    return { cards, pool: { sazonal: saz, comum: com } };
  };
})(window.PNP);

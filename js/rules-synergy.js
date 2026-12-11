/* =====================================================================
 * rules-synergy.js — Análise da fazenda: sinergias, capacidade, produção,
 * Aquecimento e Resfriamento. Função pura: não altera o estado.
 *
 * Ordem de processamento: Âmbar (blocos) → Faísca (cadeias retas) →
 * Maré (ramificações de Seiva) → L de Pólen (Seiva+Sopro) → Brasa.
 * Capacidade de uma carta = produtividade (expoente) em cada afinidade.
 * ===================================================================== */
(function (PNP) {
  'use strict';
  const has = (c, a) => !!c && c.aff.includes(a);
  const val = (c, a) => (c && c.prod[a]) || 0;

  /* Brasa só pode ficar ao lado de Maré/Seiva se ela mesma (ou a vizinha) também tiver Brasa. */
  PNP.brasaConflict = function (farm, r, c, card) {
    const R = farm.length, C = farm[0].length;
    const pureBrasa = x => x && x.aff.length === 1 && x.aff[0] === 'Brasa';
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const rr = r + dr, cc = c + dc; if (rr < 0 || cc < 0 || rr >= R || cc >= C) continue;
      const o = farm[rr][cc]; if (!o) continue;
      if (pureBrasa(card) && (has(o, 'Maré') || has(o, 'Seiva')) && !has(o, 'Brasa')) return o;
      if (pureBrasa(o) && (has(card, 'Maré') || has(card, 'Seiva')) && !has(card, 'Brasa')) return o;
    }
    return null;
  };

  PNP.analyzeFarm = function (p) {
    const farm = p.farm, R = farm.length, C = 6;
    const idx = (r, c) => r * C + c, cell = i => farm[Math.floor(i / C)][i % C];
    const nb = i => { const r = Math.floor(i / C), c = i % C, o = []; if (r > 0) o.push(i - C); if (r < R - 1) o.push(i + C); if (c > 0) o.push(i - 1); if (c < C - 1) o.push(i + 1); return o; };
    const N = R * C;
    const used = Array.from({ length: N }, () => ({})), syn = Array(N).fill(false), notes = Array.from({ length: N }, () => []);
    const mark = (i, a, n, note) => { used[i][a] = (used[i][a] || 0) + n; syn[i] = true; if (note && !notes[i].includes(note)) notes[i].push(note); };
    const gain = { E: 0, I: 0, M: 0, P: 0 }, lines = [];

    // 1) Âmbar: blocos retangulares completos (1x2, 2x2, 3x2, 3x3 e giros)
    const seen = new Set(); let amb = 0, ambBad = 0;
    for (let i = 0; i < N; i++) {
      if (!has(cell(i), 'Âmbar') || seen.has(i)) continue;
      const comp = [], st = [i]; seen.add(i);
      while (st.length) { const x = st.pop(); comp.push(x); for (const y of nb(x)) if (has(cell(y), 'Âmbar') && !seen.has(y)) { seen.add(y); st.push(y); } }
      const rs = comp.map(x => Math.floor(x / C)), cs = comp.map(x => x % C);
      const h = Math.max(...rs) - Math.min(...rs) + 1, w = Math.max(...cs) - Math.min(...cs) + 1;
      const ok = [[1, 2], [2, 1], [2, 2], [2, 3], [3, 2], [3, 3]].some(d => d[0] === h && d[1] === w) && h * w === comp.length;
      if (ok) { comp.forEach(x => mark(x, 'Âmbar', val(cell(x), 'Âmbar'), `Bloco de Âmbar ${h}×${w}`)); amb += comp.reduce((a, x) => a + val(cell(x), 'Âmbar'), 0); }
      else { ambBad += comp.length; comp.forEach(x => notes[x].push('Âmbar fora de bloco retangular completo: não produz')); }
    }
    if (amb) { gain.M += amb; lines.push(`Blocos de Âmbar: +${amb} Minério`); }
    if (ambBad) lines.push(`${ambBad} Âmbar fora de bloco retangular completo (0)`);

    // 2) Faísca: cadeias retas (linha ou coluna). Âmbar vizinha corta a cadeia.
    const runs = [];
    for (let r = 0; r < R; r++) { let cur = []; for (let c = 0; c <= C; c++) { if (c < C && has(farm[r][c], 'Faísca')) cur.push(idx(r, c)); else { if (cur.length) runs.push(cur); cur = []; } } }
    for (let c = 0; c < C; c++) { let cur = []; for (let r = 0; r <= R; r++) { if (r < R && has(farm[r][c], 'Faísca')) cur.push(idx(r, c)); else { if (cur.length > 1) runs.push(cur); cur = []; } } }
    let en = 0, cut = 0;
    for (const run of runs) {
      const vals = run.map(i => val(cell(i), 'Faísca'));
      // Uma Faísca sozinha já gera Energia (decisão do Henrique): sem mínimo de soma.
      // Faísca isolada na horizontal que faz parte de cadeia vertical é contada só na vertical.
      if (run.length === 1) { const i0 = run[0]; if ((i0 >= C && has(cell(i0 - C), 'Faísca')) || (i0 < N - C && has(cell(i0 + C), 'Faísca'))) continue; }
      const inRun = new Set(run); let cancelled = false;
      for (const i of run) for (const y of nb(i)) if (!inRun.has(y) && has(cell(y), 'Âmbar')) cancelled = true;
      if (cancelled) { cut++; run.forEach(i => notes[i].push('Cadeia de Faísca cortada por Âmbar vizinha')); continue; }
      const h = vals.indexOf(Math.max(...vals));
      en += vals[h] + Math.max(h, run.length - 1 - h);
      run.forEach((i, k) => mark(i, 'Faísca', vals[k], `Cadeia de Faísca (${run.length})`));
    }
    if (en) { gain.E += en; lines.push(`Cadeias de Faísca: +${en} Energia`); }
    if (cut) lines.push(`${cut} cadeia(s) de Faísca cortada(s) por Âmbar vizinha`);

    // 3) Maré: ramificações de Seiva (consomem a capacidade da Maré)
    const usedS = new Set(); let isc = 0;
    for (let i = 0; i < N; i++) {
      if (!has(cell(i), 'Maré')) continue;
      const total = val(cell(i), 'Maré'); let capM = total;
      for (const s of nb(i)) {
        if (capM <= 0) break;
        if (!has(cell(s), 'Seiva') || usedS.has(s)) continue;
        const st = [s], comp = []; usedS.add(s);
        while (st.length) { const x = st.pop(); comp.push(x); for (const y of nb(x)) if (has(cell(y), 'Seiva') && !usedS.has(y)) { usedS.add(y); st.push(y); } }
        const sumS = comp.reduce((a, x) => a + val(cell(x), 'Seiva'), 0), take = Math.min(sumS, capM);
        capM -= take; isc += take; let left = take;
        for (const x of comp) { const u = Math.min(left, val(cell(x), 'Seiva')); if (u > 0) { mark(x, 'Seiva', u, 'Ramificação de Maré'); left -= u; } }
      }
      if (capM < total) mark(i, 'Maré', total - capM, 'Maré com ramificações de Seiva');
    }
    if (isc) { gain.I += isc; lines.push(`Ramificações da Maré: +${isc} Isca`); }

    // 4) L de Pólen: Seiva e Sopro em formato de L (3 cartas)
    let pol = 0, ls = 0;
    for (let i = 0; i < N; i++) {
      const B = cell(i); if (!B) continue; const r = Math.floor(i / C), c = i % C;
      const hs = [], vs = []; if (c > 0) hs.push(i - 1); if (c < C - 1) hs.push(i + 1); if (r > 0) vs.push(i - C); if (r < R - 1) vs.push(i + C);
      for (const h of hs) for (const v of vs) {
        const A = cell(h), Cc = cell(v); if (!A || !Cc) continue; let best = 0, bx = null;
        for (const [x, y] of [['Seiva', 'Sopro'], ['Sopro', 'Seiva']]) if (has(A, x) && has(B, y) && has(Cc, x)) { const m = Math.min(val(A, x), val(B, y), val(Cc, x)); if (m > best) { best = m; bx = [x, y]; } }
        if (best) { pol += best; ls++; mark(h, bx[0], best, 'L de Pólen'); mark(i, bx[1], best, 'L de Pólen'); mark(v, bx[0], best, 'L de Pólen'); }
      }
    }
    if (pol) { gain.P += pol; lines.push(`${ls} L de Seiva e Sopro: +${pol} Pólen`); }

    // 5) Brasa amplificada por Sopros vizinhos → Aquecimento
    let heat = 0;
    for (let i = 0; i < N; i++) {
      if (!has(cell(i), 'Brasa')) continue; let s = 0;
      for (const y of nb(i)) { const v = val(cell(y), 'Sopro'); s += v; if (v) mark(y, 'Sopro', 0, 'Sopro amplifica Brasa vizinha'); }
      const e = val(cell(i), 'Brasa') + Math.floor(s / 2); heat += e;
      mark(i, 'Brasa', val(cell(i), 'Brasa'), `Brasa (Aquecimento ${e})`);
    }
    // Resfriamento: soma de Maré e Sopro na fazenda (indicador passivo)
    let cool = 0; for (let i = 0; i < N; i++) cool += val(cell(i), 'Maré') + val(cell(i), 'Sopro');

    // Terrenos especiais da fileira de expansão [EXPERIMENTAL]
    if (p.terrain) {
      const tr = R - 1;
      for (let c = 0; c < C; c++) if (farm[tr][c]) { const t = p.terrain[c]; gain[t.res] += PNP.G.cfg.terrainBonus; lines.push(`Terreno ${t.name}: +${PNP.G.cfg.terrainBonus} ${PNP.RES_SHORT[t.res]}`); }
    }

    // Míticas passivas automatizadas: Véspera (sozinha produz 1 de cada recurso) e Sostária (sozinha protege de calor e frio)
    let vesp = 0, fatuo = false;
    for (let i = 0; i < N; i++) {
      const cd = cell(i); if (!cd || cd.rar !== 'mitica') continue;
      const alone = nb(i).every(y => !cell(y));
      if (cd.name === 'Véspera' && alone) { vesp++; notes[i].push('Sozinha: produz 1 de cada recurso, sem queda no inverno'); }
      if (cd.name === 'Sostária' && alone) { fatuo = true; notes[i].push('Sozinha: protege do inverno e do calor'); }
    }
    if (vesp) lines.push(`Véspera sozinha: +${vesp} de cada recurso (sem queda no inverno)`);
    if (fatuo) { heat = Math.max(heat, PNP.G.cfg.heatNeed); cool = Math.max(cool, PNP.G.cfg.coolNeed); lines.push('Sostária sozinha: Aquecimento e Resfriamento garantidos'); }

    // Estado de cada espaço
    const cells = Array.from({ length: R }, () => Array(C).fill(null));
    for (let i = 0; i < N; i++) {
      const card = cell(i), r = Math.floor(i / C), c = i % C; if (!card) { cells[r][c] = { state: 'empty', text: 'Espaço vazio.' }; continue; }
      const capTot = Object.values(card.prod).reduce((a, b) => a + b, 0);
      const usedTot = Object.keys(card.prod).reduce((a, k) => a + Math.min(card.prod[k], used[i][k] || 0), 0);
      let state = 'inst', text = 'Instalada, sem sinergia válida.';
      if (card.rar === 'mitica' && card.aff[0] === 'Arcano') { state = 'arcano'; text = 'Mítica de elemento Arcano: não produz nem faz sinergia por conta própria. ' + card.special; }
      if (syn[i] && state !== 'arcano') {
        if (usedTot >= capTot) { state = 'full'; text = `Capacidade toda usada (${capTot}/${capTot}).`; }
        else { state = 'syn'; text = `Em sinergia válida. Capacidade livre: ${capTot - usedTot} de ${capTot}.`; }
      }
      cells[r][c] = { state, text, notes: notes[i], used: usedTot, cap: capTot };
    }
    return { gain, lines, heat, cool, cells, vesp, fatuo };
  };
})(window.PNP);

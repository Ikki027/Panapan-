/* =====================================================================
 * ui.js — Interface. Tudo é desenhado por render() a partir do estado;
 * os cliques são tratados por um único ouvinte (atributos data-a).
 * ===================================================================== */
(function (PNP) {
  'use strict';
  const UI = PNP.UI;
  const SYM = { Brasa: '🔥', Maré: '🌊', Âmbar: '💎', Sopro: '🌬️', Seiva: '🌿', Faísca: '⚡' };
  const RSYM = { E: '🔋', I: '🍎', M: '⛏️', P: '🌼' };
  const SEASON_ICON = ['🌸', '☀️', '🍂', '❄️', '🌀'];
  const PER = { dia: '☀️ Dia', noite: '🌙 Noite', misto: '☀️🌙 Dia e noite' };
  PNP.SYM = SYM;
  const sup = n => `<sup>${n}</sup>`;
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const $ = id => document.getElementById(id);
  const costChips = (c, ok) => PNP.RES.filter(k => c[k]).map(k => `<span class="chip ${ok && ok[k] === false ? 'bad' : ''}" title="${PNP.RES_NAME[k]}">${RSYM[k]} ${c[k]}</span>`).join('') || '<span class="chip">sem custo</span>';
  const affTxt = c => c.aff.map(a => `<span class="aff aff-${PNP.AFF_KEY[a]}" title="${a}">${SYM[a]}${sup(c.prod[a])}</span>`).join('');
  const rarLbl = r => r === 'exotica' ? 'Exótica' : cap(r);

  function cardHTML(c, o) {
    o = o || {};
    const cls = ['card', c.rar, 'a-' + PNP.AFF_KEY[c.aff[0]], c.aff[1] ? 'b-' + PNP.AFF_KEY[c.aff[1]] : '', o.sel ? 'sel' : ''].join(' ');
    return `<div class="${cls}"><div class="nm">${c.name}</div>
      <div class="row2"><span class="rar">${rarLbl(c.rar)}</span><span>${affTxt(c)}</span></div>
      <div class="sub">${PER[c.period]}</div>
      ${o.noCost ? '' : `<div class="cost">${costChips(c.cost, o.ok)}</div>`}
      ${c.special ? `<div class="sub">✦ ${c.special}</div>` : ''}${o.extra || ''}</div>`;
  }
  const resBar = p => `<div class="res">${PNP.RES.map(k => `<span title="${PNP.RES_NAME[k]}">${RSYM[k]} ${PNP.RES_SHORT[k]} <b>${p.res[k]}</b>/${PNP.limit(p, k)}</span>`).join('')}<span class="q" title="Quintessência">✨ Quintessência <b>${p.q}</b></span></div>`;
  const gauge = (label, v, need) => `<div class="gauge ${v >= need ? 'ok' : ''}"><span>${label} <b>${v}</b>/${need}</span><i style="width:${Math.min(100, Math.round(100 * v / need))}%"></i></div>`;

  /* ---------- cabeçalho ---------- */
  function header(g) {
    const s = PNP.seasonOf(g.round), m = g.modCurrent;
    const cur = g.over ? null : PNP.curPlayer();
    return `<header class="top">
      <div class="status">
        <span class="big">${SEASON_ICON[s]} ${PNP.seasonName(g.round)}</span>
        <span>Rodada <b>${g.round}</b>/${PNP.totalRounds()}${s < 4 ? ` · ${PNP.roundInSeason(g.round)}ª da estação` : ''}</span>
        <span>Mês <b>${PNP.monthName(g.round)}</b></span>
        <span class="per ${g.period}">${g.period === 'dia' ? '☀️ Dia' : '🌙 Noite'}</span>
        ${cur ? `<span class="turn" style="--pc:${cur.color}">Vez de <b>${cur.name}</b></span>` : '<span class="turn">Fim de jogo</span>'}
      </div>
      <div class="trait"><b>Estação:</b> ${PNP.SEASON_TRAIT[s]}${m ? ` <span class="mod">🃏 ${m.name}: ${m.text} <em>(provisório)</em></span>` : ''}</div>
      <nav class="players">${g.players.map(p => `<button data-a="view" data-i="${p.id}" class="${UI.view === p.id ? 'on' : ''}" style="--pc:${p.color}">${p.name}${!g.over && PNP.curPlayer().id === p.id ? ' ●' : ''} <small>✨${p.q}</small></button>`).join('')}</nav>
      <nav class="tabs">${[['campo', 'Campo'], ['fazenda', 'Fazenda'], ['estacao', 'Estação'], ['sazonais', 'Sazonais'], ['registro', 'Registro'], ['jogo', 'Jogo']].map(t => `<button data-a="tab" data-t="${t[0]}" class="${UI.tab === t[0] ? 'on' : ''}">${t[1]}</button>`).join('')}</nav>
    </header>`;
  }

  /* ---------- aba Campo ---------- */
  function fieldTab(g, vp, mine) {
    const C = g.cfg.fieldCols, R = g.cfg.fieldRows, cur = g.over ? null : PNP.curPlayer();
    const sel = UI.sel;
    let zone = new Set(), path = new Set(), plan = null;
    if (mine && sel != null && g.field[sel]) {
      plan = PNP.capturePlan(vp, sel, optsNow(vp));
      const t = PNP.cellRC(sel), reach = PNP.reachOf(vp, optsNow(vp).bin);
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (Math.abs(r - t.r) + Math.abs(c - t.c) <= reach) zone.add(PNP.cellIdx(r, c));
      if (plan && plan.at != null && !plan.here) {                  // caminho em L até o ponto de parada
        const a = PNP.cellRC(plan.at); let r = vp.pos ? vp.pos.r : R, c = vp.pos ? vp.pos.c : a.c;
        while (r !== a.r) { r += r < a.r ? 1 : -1; if (r < R) path.add(PNP.cellIdx(r, c)); }
        while (c !== a.c) { c += c < a.c ? 1 : -1; path.add(PNP.cellIdx(a.r, c)); }
      }
    }
    let cells = '';
    for (let i = 0; i < R * C; i++) {
      const card = g.field[i], here = g.players.filter(p => p.pos && PNP.cellIdx(p.pos.r, p.pos.c) === i);
      const mc = mine ? PNP.moveCost(vp, i) : 99, can = mine && card === null && vp.res.E >= mc;
      const cls = ['fc', card ? 'occ' : 'vazio', sel === i ? 'sel' : '', zone.has(i) ? 'zone' : '', path.has(i) ? 'path' : '', mine && vp.res.E >= mc && !(vp.pos && PNP.cellIdx(vp.pos.r, vp.pos.c) === i) ? 'reachable' : ''].join(' ');
      cells += `<div class="${cls}" data-a="cell" data-i="${i}">
        ${card ? cardHTML(card, { noCost: false }) : '<div class="empty-txt">vazio</div>'}
        <div class="tokens">${here.map(p => `<i style="background:${p.color}" title="${p.name}"></i>`).join('')}</div>
        ${mine ? `<small class="mv">${PNP.rawSteps(vp, i) === 0 ? 'aqui' : 'andar ' + mc}</small>` : ''}</div>`;
    }
    const neutral = g.players.filter(p => !p.pos);
    let panel = '';
    if (mine && sel != null) {
      const card = g.field[sel], o = optsNow(vp), t = PNP.cellRC(sel);
      panel += `<div class="panel"><h3>Espaço ${sel + 1} (linha ${t.r + 1}, coluna ${t.c + 1})</h3>`;
      if (!card) panel += `<p>Espaço vazio. Andar até aqui custa <b>${PNP.moveCost(vp, sel)}</b> 🔋 (${PNP.rawSteps(vp, sel)} espaço(s)${vp.up.botas1 ? ', Botas' : ''}${vp.freeLeft ? `, ${vp.freeLeft} passo(s) grátis` : ''}).</p>`;
      else {
        panel += `<p>Alcance de captura: <b>${PNP.reachOf(vp, o.bin)}</b>. Posições de onde dá para capturar estão em destaque azul.</p>`;
        panel += plan.ok ? `<p class="ok">✔ Dá para capturar. Andar: ${plan.mv} 🔋${plan.miss ? ` · ${plan.miss} ✨ cobrindo falta de recursos` : ''}. Custo: ${costChips(plan.need)}</p>` : `<p class="err">✖ ${plan.why}</p>`;
        panel += `<div class="opts">
          <label><input type="checkbox" data-a="useq" ${UI.useQ ? 'checked' : ''}> Cobrir faltas com Quintessência</label>
          ${['binoculos', 'ventilador', 'adaptador'].filter(id => PNP.hasItem(vp, id)).map(id => `<label><input type="checkbox" data-a="item" data-k="${id}" ${UI.items[id] ? 'checked' : ''}> Usar ${PNP.catalogItem(id).name}</label>`).join('')}</div>`;
      }
      panel += `<div class="btns"><button data-a="move" ${vp.res.E < PNP.moveCost(vp, sel) ? 'class="dis"' : ''}>Andar até aqui</button>${card ? `<button class="pri ${plan.ok ? '' : 'dis'}" data-a="capture">Capturar</button>` : ''}</div></div>`;
    }
    const lure = mine && PNP.hasItem(vp, 'lure') ? `<button data-a="lure" class="${UI.mode === 'lure' ? 'pri' : ''}">${UI.mode === 'lure' ? 'Toque numa fileira do campo…' : 'Usar Lure'}</button>` : '';
    return `<section class="card-sec"><h2>Campo ${g.cfg.fieldCols}×${g.cfg.fieldRows}</h2>
      <p class="hint">Toque num espaço para ver o custo de andar e de capturar. Pontos coloridos são pesquisadores. Capturadas aguardam o transporte para a base.</p>
      <div class="field" style="--cols:${C}">${cells}</div>
      <div class="neutral">🏠 Zona neutra: ${neutral.map(p => `<span class="tk" style="--pc:${p.color}">${p.name.replace('Jogador ', 'J')}</span>`).join('') || '—'}</div>
      ${panel}
      <div class="btns">${mine && vp.pos ? '<button data-a="leave">Voltar à zona neutra</button>' : ''}${lure}</div>
      ${cargoBlock(g, vp, mine)}
      <div class="piles">Baralho: <b>${g.deck.length}</b> · Descarte: <b>${g.discard.length}</b> · Monte Ah-Rimã: <b>${g.ahrima.length}</b> · Caixa: <b>${g.box.length}</b></div>
    </section>`;
  }
  function optsNow(p) { return { useQ: UI.useQ, bin: !!UI.items.binoculos && PNP.hasItem(p, 'binoculos'), vent: !!UI.items.ventilador && PNP.hasItem(p, 'ventilador'), adapt: !!UI.items.adaptador && PNP.hasItem(p, 'adaptador') }; }
  function cargoBlock(g, p, mine) {
    const n = p.cargo.length, cost = PNP.transportCostFor(p, n);
    return `<div class="panel"><h3>Transporte (${n}/${g.cfg.cargo})</h3>
      <div class="hand">${p.cargo.map(c => cardHTML(c, { noCost: true })).join('') || '<em>Nenhuma borboleta carregada.</em>'}</div>
      ${mine && n ? `<p>Enviar à base custa <b>${cost}</b> (${p.up.transporte ? 'Transporte aprimorado: instantâneo' : 'chega no início da próxima rodada'}).</p>
      <div class="btns"><button data-a="send" data-p="E">Enviar pagando Energia</button><button data-a="send" data-p="M">Enviar pagando Minério</button></div>` : ''}
      ${p.arriving.length ? `<p>A caminho da base: <b>${p.arriving.map(c => c.name).join(', ')}</b> (chegam na próxima rodada).</p>` : ''}</div>`;
  }

  /* ---------- aba Fazenda ---------- */
  function farmTab(g, vp, mine) {
    const a = PNP.analyzeFarm(vp), R = vp.farm.length, gz = PNP.gauges(vp);
    const hc = UI.hand != null ? vp.base[UI.hand] : null;
    let grid = '';
    for (let r = 0; r < R; r++) for (let c = 0; c < 6; c++) {
      const card = vp.farm[r][c], st = a.cells[r][c];
      let cls = 'fm st-' + st.state, extra = '';
      if (!card && hc && mine && PNP.brasaConflict(vp.farm, r, c, hc)) cls += ' blocked';
      if (!card && hc && mine && !PNP.brasaConflict(vp.farm, r, c, hc)) cls += ' free';
      if (UI.farmSel && UI.farmSel.r === r && UI.farmSel.c === c) cls += ' sel';
      if (vp.terrain && r === R - 1) extra = `<small class="terr">${RSYM[vp.terrain[c].res]} ${vp.terrain[c].name}</small>`;
      grid += `<div class="${cls}" data-a="fcell" data-r="${r}" data-c="${c}">${card ? `<div class="nm">${card.name}</div><div class="row2"><span class="rar">${rarLbl(card.rar)}</span>${affTxt(card)}</div>` : '<span class="empty-txt">·</span>'}${extra}</div>`;
    }
    let info = '';
    if (UI.farmSel) {
      const { r, c } = UI.farmSel, st = a.cells[r][c], card = vp.farm[r][c];
      if (card) info = `<div class="panel"><h3>${card.name}</h3>${cardHTML(card, { noCost: true })}<p>${st.text}</p>${st.notes && st.notes.length ? `<ul>${st.notes.map(n => `<li>${n}</li>`).join('')}</ul>` : ''}
        ${mine ? `<div class="btns"><button data-a="freecell">Libertar (ganha Quintessência conforme a raridade)</button>${PNP.hasItem(vp, 'matriz') && card.rar !== 'exotica' ? `<button data-a="matrix" class="${UI.mode === 'matrix' ? 'pri' : ''}">${UI.mode === 'matrix' ? 'Toque no destino vazio…' : 'Mover com a Matriz'}</button>` : ''}</div>` : ''}</div>`;
      else info = `<div class="panel"><p>${hc ? (PNP.brasaConflict(vp.farm, r, c, hc) ? '<span class="err">Posição bloqueada: Brasa não pode ficar ao lado de Maré ou Seiva.</span>' : 'Espaço livre: toque para instalar a borboleta escolhida.') : 'Espaço vazio.'}</p></div>`;
    }
    const gain = PNP.production(vp);
    return `<section class="card-sec"><h2>Fazenda de ${vp.name} (${R}×6)</h2>
      ${resBar(vp)}
      <div class="gauges">${gauge('🔥 Aquecimento', gz.heat, gz.heatNeed)}${gauge('🌊 Resfriamento', gz.cool, gz.coolNeed)}</div>
      <p class="hint">Aquecimento (Brasas amplificadas por Sopros) protege do inverno. Resfriamento (Maré e Sopro) protege no verão. São indicadores, não recursos.</p>
      <div class="legend"><span class="lg st-inst">sem sinergia</span><span class="lg st-syn">em sinergia, capacidade livre</span><span class="lg st-full">capacidade toda usada</span><span class="lg blocked">bloqueado</span></div>
      <div class="farm" style="--rows:${R}">${grid}</div>${info}
      <div class="panel"><h3>🌼 Jardim e produção</h3><p>Pólen natural do jardim: <b>${g.cfg.gardenPollen}</b> por rodada. Pólen total já produzido: <b>${vp.pollenTotal}</b>. Produção prevista agora: ${PNP.RES.map(k => `${RSYM[k]} ${gain.gain[k]}`).join(' · ')}</p>
        <ul class="small">${gain.lines.map(l => `<li>${l}</li>`).join('')}</ul></div>
      <div class="panel"><h3>Base (já chegaram)</h3><div class="hand">${vp.base.map((c, i) => `<div data-a="hand" data-i="${i}">${cardHTML(c, { noCost: true, sel: UI.hand === i })}</div>`).join('') || '<em>Nenhuma. Envie capturas pelo transporte.</em>'}</div></div>
    </section>`;
  }

  /* ---------- aba Estação de controle ---------- */
  function stationTab(g, vp, mine) {
    const group = (kind, title) => `<h3>${title}</h3><div class="shop">${PNP.CATALOG.filter(x => x.kind === kind).map(it => {
      const owned = it.kind !== 'item' && vp.up[it.id], chk = mine ? PNP.canBuy(vp, it.id) : { ok: false, why: 'Não é a vez deste jogador.' };
      return `<div class="shopi ${owned ? 'owned' : ''}"><b>${it.name}</b> ${owned ? '<em>✔ ativo</em>' : ''}<p>${it.short}</p><div>${costChips(it.cost)}</div>
        ${owned ? '' : `<button data-a="buy" data-id="${it.id}" class="${chk.ok ? 'pri' : 'dis'}">Comprar</button>${chk.ok ? '' : `<small class="err">${chk.why}</small>`}`}</div>`;
    }).join('')}</div>`;
    return `<section class="card-sec"><h2>Estação de controle — ${vp.name}</h2>${resBar(vp)}
      <p class="hint">Custos são provisórios (para teste). Itens são de uso único e ocupam um dos ${PNP.ITEM_SLOTS} espaços do inventário.</p>
      <div class="panel"><h3>Inventário (${vp.items.length}/${PNP.ITEM_SLOTS})</h3><div class="chips">${vp.items.map(id => `<span class="chip">${PNP.catalogItem(id).name}</span>`).join('') || '<em>vazio</em>'}</div>
      <p>Equipamentos: ${Object.keys(vp.up).map(id => PNP.catalogItem(id).name).join(', ') || 'nenhum'}.</p></div>
      ${group('personagem', 'Equipamentos do pesquisador')}${group('base', 'Melhorias da base')}${group('item', 'Itens de uso único')}</section>`;
  }

  /* ---------- aba Sazonais ---------- */
  function seasonTab(g) {
    const s = PNP.seasonOf(g.round), out = [];
    for (let k = 0; k < 4; k++) {
      const hist = g.modHistory.filter(m => m.season === k), left = g.modDecks[k];
      out.push(`<div class="panel ${k === s ? 'activeSeason' : ''}"><h3>${SEASON_ICON[k]} ${PNP.SEASON_NAMES[k]}</h3>
        <p><b>Característica fixa:</b> ${PNP.SEASON_TRAIT[k]}</p>
        <p>No baralho: <b>${left.length}</b> · Já usadas: <b>${hist.length}</b></p>
        <ul class="small">${hist.map(m => `<li class="${g.modCurrent && g.modCurrent.round === m.round ? 'cur' : ''}">Rodada ${m.round}: <b>${m.name}</b> — ${m.text}</li>`).join('') || '<li>nenhuma ainda</li>'}</ul></div>`);
    }
    return `<section class="card-sec"><h2>Cartas sazonais</h2><p class="hint">Efeitos provisórios: o manual ainda não os define. Uma carta por rodada, três por estação.</p>
      ${g.modCurrent ? `<div class="panel cur"><h3>Ativa agora: ${g.modCurrent.name}</h3><p>${g.modCurrent.text}</p></div>` : ''}${out.join('')}
      <div class="panel"><h3>Calendário</h3><p>${PNP.MONTHS.map((m, i) => `<span class="chip ${i + 1 === g.round ? 'sel' : ''}">${i + 1}. ${m}</span>`).join(' ')}</p></div></section>`;
  }

  /* ---------- aba Jogo (configuração) ---------- */
  function gameTab(g) {
    const c = g.cfg, f = (id, v, l) => `<label class="f">${l}<input id="cf_${id}" type="number" value="${v}"></label>`;
    return `<section class="card-sec"><h2>Jogo e parâmetros</h2>
      <p class="hint">Mudar aqui e tocar em “Reiniciar com estes parâmetros” começa uma partida nova. Valores marcados com * são provisórios.</p>
      <div class="panel cfgs">
        <label class="f">Jogadores<select id="cf_players">${[2, 3, 4].map(n => `<option ${c.players === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        ${f('seed', c.seed, 'Semente (0 = aleatória)')}
        ${f('s0', c.seasonLengths[0], 'Rodadas na Primavera')}${f('s1', c.seasonLengths[1], 'Rodadas no Verão')}${f('s2', c.seasonLengths[2], 'Rodadas no Outono')}${f('s3', c.seasonLengths[3], 'Rodadas no Inverno')}
        ${f('stE', c.storage.E, 'Limite de Energia')}${f('stI', c.storage.I, 'Limite de Iscas')}${f('stM', c.storage.M, 'Limite de Minérios')}${f('stP', c.storage.P, 'Limite de Pólen')}
        ${f('inE', c.start.E, 'Energia inicial')}${f('inI', c.start.I, 'Iscas iniciais *')}${f('inM', c.start.M, 'Minérios iniciais')}${f('inP', c.start.P, 'Pólen inicial *')}
        ${f('heat', c.heatNeed, 'Aquecimento p/ inverno *')}${f('cool', c.coolNeed, 'Resfriamento p/ verão *')}${f('loss', c.summerLossPct, '% perdida no verão *')}${f('cargo', c.cargo, 'Capacidade do transporte')}
      </div>
      <div class="btns"><button class="pri" data-a="applycfg">Reiniciar com estes parâmetros</button><button data-a="restart">Reiniciar (mesmos parâmetros, nova semente)</button></div>
      <p class="hint">O jogo é salvo sozinho neste navegador a cada ação.</p></section>`;
  }

  /* ---------- fim de jogo ---------- */
  function finalBlock(g) {
    if (!g.over) return '';
    return `<div class="panel final"><h2>Fim de jogo</h2><table><tr><th>#</th><th>Jogador</th><th>Quintessência</th><th>Espécies</th><th>Exóticas</th></tr>
      ${g.final.map((f, i) => `<tr><td>${i + 1}</td><td>${f.name}</td><td>${f.q}</td><td>${f.div}</td><td>${f.exo}</td></tr>`).join('')}</table>
      <p class="hint">Desempate provisório: espécies diferentes, depois exóticas (condição de vitória em aberto no manual).</p></div>`;
  }

  /* ---------- render principal ---------- */
  PNP.render = function () {
    const app = $('app'), g = PNP.G; if (!g) { app.innerHTML = ''; return; }
    const vp = g.players[Math.min(UI.view, g.players.length - 1)];
    const mine = !g.over && PNP.curPlayer().id === vp.id;
    let body = '';
    if (UI.tab === 'campo') body = (mine ? resBar(vp) : `<p class="hint">Vendo ${vp.name} (não é a vez dele).</p>${resBar(vp)}`) + fieldTab(g, vp, mine);
    else if (UI.tab === 'fazenda') body = farmTab(g, vp, mine);
    else if (UI.tab === 'estacao') body = stationTab(g, vp, mine);
    else if (UI.tab === 'sazonais') body = seasonTab(g);
    else if (UI.tab === 'registro') body = `<section class="card-sec"><h2>Registro</h2><ol class="log">${g.log.slice(0, 120).map(l => `<li>${l}</li>`).join('')}</ol></section>`;
    else body = gameTab(g);
    app.innerHTML = header(g) + `<main>${finalBlock(g)}${body}</main>` +
      (g.over ? '' : `<footer class="bar"><button class="pri" data-a="end">Terminar a vez de ${PNP.curPlayer().name}</button></footer>`) + '<div id="toast" hidden></div>';
  };

  /* ---------- cliques ---------- */
  function readCfg() {
    const n = id => Math.max(0, parseInt($('cf_' + id).value, 10) || 0);
    return {
      players: n('players'), seed: n('seed'), seasonLengths: [n('s0'), n('s1'), n('s2'), n('s3')].map(x => Math.max(1, x)),
      storage: { E: n('stE'), I: n('stI'), M: n('stM'), P: n('stP') }, start: { E: n('inE'), I: n('inI'), M: n('inM'), P: n('inP') },
      heatNeed: n('heat'), coolNeed: Math.max(1, n('cool')), summerLossPct: n('loss'), cargo: Math.max(1, n('cargo'))
    };
  }
  PNP.toastHook = t => { const el = $('toast'); if (!el) return; el.textContent = t; el.hidden = false; clearTimeout(PNP.toastT); PNP.toastT = setTimeout(() => { el.hidden = true; }, 4000); };

  PNP.onAction = function (el) {
    const a = el.dataset.a, g = PNP.G, d = el.dataset;
    if (!g) return;
    const vp = g.players[Math.min(UI.view, g.players.length - 1)];
    const mine = !g.over && PNP.curPlayer().id === vp.id;
    const needMine = () => { if (!mine) { PNP.toast('Só o jogador da vez pode fazer isso. Toque no nome dele para ver.'); return false; } return true; };
    switch (a) {
      case 'view': UI.view = +d.i; UI.sel = null; UI.hand = null; UI.farmSel = null; break;
      case 'tab': UI.tab = d.t; break;
      case 'cell': {
        const i = +d.i; if (!needMine()) break;
        if (UI.mode === 'lure') { const row = Math.floor(i / g.cfg.fieldCols); if (PNP.useLure(row)) PNP.log(`${vp.name} trocou a fileira ${row + 1} do campo.`); UI.mode = null; UI.sel = null; break; }
        UI.sel = UI.sel === i ? null : i; break;
      }
      case 'move': if (needMine() && UI.sel != null) { if (PNP.moveTo(UI.sel)) UI.sel = null; } break;
      case 'capture': if (needMine() && UI.sel != null) { if (PNP.capture(UI.sel, optsNow(vp))) { UI.sel = null; UI.items = {}; } } break;
      case 'leave': if (needMine()) PNP.leaveField(); break;
      case 'useq': UI.useQ = el.checked; break;
      case 'item': UI.items[d.k] = el.checked; break;
      case 'send': if (needMine()) PNP.sendToBase(d.p); break;
      case 'hand': UI.hand = UI.hand === +d.i ? null : +d.i; break;
      case 'fcell': {
        const r = +d.r, c = +d.c;
        if (UI.mode === 'matrix' && UI.farmSel) { if (needMine() && PNP.useMatrix(UI.farmSel.r, UI.farmSel.c, r, c)) { UI.mode = null; UI.farmSel = null; } break; }
        if (!vp.farm[r][c] && UI.hand != null && mine) { if (PNP.install(UI.hand, r, c)) UI.hand = null; break; }
        UI.farmSel = { r, c }; break;
      }
      case 'freecell': if (needMine() && UI.farmSel) { PNP.freeCell(UI.farmSel.r, UI.farmSel.c); UI.farmSel = null; } break;
      case 'matrix': if (needMine()) UI.mode = UI.mode === 'matrix' ? null : 'matrix'; break;
      case 'lure': if (needMine()) UI.mode = UI.mode === 'lure' ? null : 'lure'; break;
      case 'buy': if (needMine()) PNP.buy(d.id); break;
      case 'end': if (!g.over) { PNP.endTurn(); } break;
      case 'applycfg': PNP.newGame(readCfg()); UI.tab = 'campo'; break;
      case 'restart': PNP.newGame(Object.assign({}, g.cfg, { seed: 0 })); UI.tab = 'campo'; break;
    }
    if (g && !['useq', 'item'].includes(a)) PNP.save();
    PNP.render();
  };
})(window.PNP);

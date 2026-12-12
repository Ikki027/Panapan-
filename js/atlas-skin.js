/* =====================================================================
 * atlas-skin.js — Visual "Atlas de uma natureza alquímica" aplicado ao jogo jogável.
 * Só aparência: as regras e o estado (PNP.G) não são alterados aqui.
 * Para voltar ao visual clássico: botão "Estilo" no canto da tela (ou localStorage panapana-skin = classic).
 * ===================================================================== */
(function (PNP) {
  'use strict';
  let skinPref = 'atlas'; try { skinPref = localStorage.getItem('panapana-skin') || 'atlas'; } catch (e) { }
  const SK = PNP.skin = { on: skinPref !== 'classic', fx: 'full' };
  const SYSREDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  try { SK.fx = localStorage.getItem('panapana-fx') || (SYSREDUCED ? 'off' : 'full'); } catch (e) { }
  if (!SK.on) { document.body.insertAdjacentHTML('beforeend', '<div id="skinbar"><button data-a="skin" data-v="atlas">Estilo Atlas</button></div>'); return; }
  const A = PNP.art, $ = s => document.querySelector(s);
  const S = { tab: 0, season: 0, period: 'dia', astro: 'rubedo', layout: 'A', fx: SK.fx, ahr: 'sombrio' };
  const ak = PNP.AFF_KEY;
  const RARN = { comum: 'Comum', rara: 'Rara', exotica: 'Exótica', mitica: 'Mítica', crisalida: 'Crisálida' };
  /* troca os emojis do jogo pelos ícones do Atlas (afinidades e recursos) */
  Object.keys(PNP.SYM).forEach(a => { PNP.SYM[a] = A.affIcon(a, 16); });
  Object.keys(PNP.RSYM).forEach(k => { PNP.RSYM[k] = A.resIcon(k, 16); });

  const chips = c => c.aff.map(a => `<span class="chip pr a-${ak[a]}">${A.affIcon(a, 17)}${c.prod[a] ? '<b>' + c.prod[a] + '</b>' : ''}</span>`).join('');
  let BADK = null;
  const costs = c => PNP.RES.filter(k => c.cost[k]).map(k => `<span class="chip${BADK && BADK[k] === false ? ' bad' : ''}">${A.resIcon(k, 16)}<b>${c.cost[k]}</b></span>`).join('') || '<span class="chip free">grátis</span>';
  const perTxt = p => p === 'dia' ? 'Dia' : p === 'noite' ? 'Noite' : 'Dia e noite';
  const cls = c => ['bc', 'r-' + c.rar, 'a-' + ak[c.aff[0]], c.aff[1] ? 'b-' + ak[c.aff[1]] : '', c.rar === 'crisalida' ? (c.kind === 'sazonal' ? 'sz sz-' + c.color : 'crc') : ''].join(' ');
  function card(c) {
    const ill = c.rar === 'crisalida' ? A.chrysalis({ kind: c.kind, season: c.color }) : A.butterfly(c);
    const tag = c.rar !== 'crisalida' ? '' : c.kind === 'sazonal' ? `<span class="seatag"><i></i>Desabrocha no ${A.SZ[c.color].n}</span>` : `<span class="seatag flip">↻ Vire ao capturar</span>`;
    const abil = c.special ? `<span class="sp" title="Habilidade">✦</span><div class="abil-pop"><b>${c.name}</b>${c.special}</div>` : '';
    if (S.layout === 'B') {
      return `<article class="${cls(c)} lay-b"><h3>${c.name}</h3>
        <div class="mid"><div class="col cost" title="Custo de captura">${costs(c)}</div><figure class="ill">${ill}</figure><div class="col prod" title="Produtividade">${chips(c)}</div></div>
        <footer><span class="per">${A.perIcon(c.period, 14)}<small>${perTxt(c.period)}</small></span><span class="rar">${RARN[c.rar]}</span></footer>${abil}</article>`;
    }
    return `<article class="${cls(c)} lay-a"><header><h3>${c.name}</h3><span class="rar">${RARN[c.rar]}</span></header>
      <figure class="ill">${ill}${tag}<span class="sc">${A.scribble(54, 10, c.id * 7 + 3)}</span></figure>
      <div class="row2"><div class="prod">${chips(c)}</div><span class="per">${A.perIcon(c.period, 14)}<small>${perTxt(c.period)}</small></span></div>
      <div class="req"><small>Captura</small>${costs(c)}</div>${abil}</article>`;
  }
  const mini = (c, syn, link, tip) => `<div class="mc ${cls(c)}${syn ? ' syn' : ''}" title="${c.name} — ${tip}">${link}<figure class="ill">${A.butterfly(c)}</figure><span class="nm">${c.name}</span><span class="pp">${chips(c)}</span></div>`;
  const EVENT = {
    'dia-rubedo': ['Rubedo em plena força', 'O sol de Aster domina o céu'],
    'dia-albedo': ['Albedo em pleno dia', 'Luz prateada sobre o atlas'],
    'dia-nigredo': ['Sombra de Nigredo', 'O dia escurece, sem que a lua negra se veja'],
    'dia-eclipse': ['Eclipse', 'Nigredo cobre o sol'],
    'noite-rubedo': ['Rubedo ao entardecer', 'O sol se põe em vermelho forte'],
    'noite-albedo': ['Albedo, a lua branca', 'Plenitude prateada'],
    'noite-nigredo': ['Nigredo, a lua negra', 'Invisível: só se nota onde faltam estrelas'],
    'noite-eclipse': ['Eclipse', 'Nigredo cobre Albedo']
  };
  function sunSVG(cx, cy, r, k, ecl) {
    let rays = ''; for (let i = 0; i < 16; i++) rays += `<path d="M0,${-r - 5}v${-(i % 2 ? r * .28 : r * .5)}" transform="rotate(${i * 22.5})" stroke="${ecl ? '#fff3c8' : '#c47a16'}" stroke-width="${i % 2 ? 2 : 3}" stroke-linecap="round"/>`;
    return `<g transform="translate(${cx} ${cy})" opacity="${k}"><circle r="${r * 3}" fill="url(#hSun)" class="pulse"/><g class="spin">${rays}</g><circle r="${r}" fill="url(#dSun)" stroke="#8a4a0c" stroke-width="1.2"/><circle r="${r * .62}" fill="#fff1b0" fill-opacity=".7"/></g>`;
  }
  function moonSVG(cx, cy, r, kind) {
    if (kind === 'void') return `<g transform="translate(${cx} ${cy})"><circle r="${r}" fill="#03040a"/><circle r="${r}" fill="none" stroke="#8a7fd0" stroke-opacity=".35" stroke-width="1" stroke-dasharray="2 6" class="pulse"/><path d="M${-r * .7},${-r * .5} l${r * .35},${r * .12} M${r * .5},${r * .6} l${-r * .25},${-r * .1}" stroke="#a99cf0" stroke-opacity=".4" stroke-width="1"/></g>`;
    const fill = kind === 'red' ? 'url(#dRed)' : kind === 'dark' ? 'url(#dDark)' : 'url(#dMoon)';
    const halo = kind === 'red' ? 'url(#hRed)' : kind === 'dark' ? 'url(#hDark)' : 'url(#hMoon)';
    const cr = kind === 'dark' ? '' : `<circle cx="${-r * .3}" cy="${-r * .25}" r="${r * .17}" fill="#000" fill-opacity=".13"/><circle cx="${r * .28}" cy="${r * .22}" r="${r * .12}" fill="#000" fill-opacity=".12"/><circle cx="${r * .05}" cy="${r * .5}" r="${r * .09}" fill="#000" fill-opacity=".1"/>`;
    return `<g transform="translate(${cx} ${cy})"><circle r="${r * 2.8}" fill="${halo}" class="pulse"/><circle r="${r}" fill="${fill}" stroke="${kind === 'dark' ? '#8a7fd0' : '#4a4358'}" stroke-width="1.2"/>${cr}${kind === 'dark' ? `<circle r="${r * 1.12}" fill="none" stroke="#7a62d0" stroke-opacity=".55" stroke-width="1.4" class="pulse"/>` : ''}</g>`;
  }
  function dial() {
    const trav = S.season === 4, night = S.period === 'noite' || trav, a = trav ? 'eclipse' : S.astro;
    const skyC = night ? (a === 'rubedo' ? ['#2a0f24', '#d8502e'] : (a === 'nigredo' || a === 'eclipse') ? ['#05060e', '#1c2146'] : ['#0f1a3c', '#3a4d86'])
      : a === 'nigredo' ? ['#5a4a80', '#c9b79a'] : a === 'eclipse' ? ['#120f1d', '#4e3f5e'] : a === 'albedo' ? ['#a9c1e0', '#eef1f6'] : ['#f0a64a', '#fde6a6'];
    let stars = ''; if (night || a === 'eclipse') for (let i = 0; i < 28; i++) stars += `<circle cx="${(i * 47) % 280 + 10}" cy="${(i * 29) % 90 + 8}" r="${i % 4 ? .8 : 1.4}" fill="#fff" fill-opacity=".8" class="tw" style="animation-delay:${-(i % 6)}s"/>`;
    let body = '';
    if (trav) {
      /* Travessia: Rubedo, Albedo e Nigredo em linha reta (Grande Alinhamento) */
      body = `<path d="M10,62H290" stroke="#b9b4d6" stroke-opacity=".5" stroke-width="1" stroke-dasharray="2 5"/>
        <g class="pulse"><circle cx="88" cy="62" r="40" fill="url(#hRed)" fill-opacity=".7"/></g>
        <circle cx="88" cy="62" r="18" fill="url(#dRed)" stroke="#5a1511" stroke-width="1.2"/>
        <path d="M110,62H138" stroke="#d9a35a" stroke-opacity=".7" stroke-width="1.2" stroke-dasharray="1 4"/>
        <circle cx="190" cy="62" r="40" fill="url(#hMoon)" fill-opacity=".55"/>
        <circle cx="190" cy="62" r="29" fill="url(#dMoon)" stroke="#4a4358" stroke-width="1.2"/>
        <circle cx="206" cy="62" r="27" fill="#0b0818" stroke="#d9d4f5" stroke-opacity=".8" stroke-width="1.6"/>
        <circle cx="206" cy="62" r="34" fill="none" stroke="#7a62d0" stroke-opacity=".6" stroke-width="1.6" class="corona"/>
        <g class="pulse"><circle cx="262" cy="62" r="3" fill="#d9d0ff"/><circle cx="278" cy="62" r="2" fill="#8a7fd0"/></g>`;
    } else if (!night) {
      if (a === 'rubedo') body = sunSVG(205, 58, 30, 1);
      else if (a === 'albedo') body = sunSVG(215, 60, 16, .45) + moonSVG(90, 62, 26, 'white');
      else if (a === 'nigredo') body = sunSVG(215, 60, 15, .4) + '<rect width="300" height="150" fill="#3a2a6a" fill-opacity=".28"/>';
      else body = sunSVG(150, 62, 32, 1, true) + `<g class="pulse"><circle cx="152" cy="62" r="33" fill="#0b0814" stroke="#fff3c8" stroke-width="2.2"/></g>`;
    } else {
      if (a === 'albedo') body = moonSVG(100, 62, 34, 'white');
      else if (a === 'nigredo') body = moonSVG(215, 62, 34, 'void');
      else if (a === 'rubedo') body = moonSVG(80, 56, 12, 'white') + `<g transform="translate(205 108)"><circle r="84" fill="url(#hRed)" class="pulse"/><circle r="32" fill="url(#dRed)" stroke="#5a1511" stroke-width="1.2"/></g>`;
      else body = moonSVG(150, 62, 34, 'white') + `<g transform="translate(160 60)"><circle r="31" fill="#0b0818" stroke="#d9d4f5" stroke-opacity=".8" stroke-width="1.6"/></g><circle cx="150" cy="62" r="40" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.4" class="corona"/>`;
    }
    const hill = night ? '#0a0d1c' : a === 'nigredo' || a === 'eclipse' ? '#2a2236' : '#6b7a4a';
    let ticks = ''; for (let i = 0; i <= 36; i++) { const t = Math.PI * i / 36, x1 = 150 - Math.cos(t) * 130, y1 = 132 - Math.sin(t) * 120, l = i % 6 ? 5 : 10; ticks += `<path d="M${x1.toFixed(1)},${y1.toFixed(1)} L${(150 - Math.cos(t) * (130 - l)).toFixed(1)},${(132 - Math.sin(t) * (120 - l * .92)).toFixed(1)}" stroke="#6b5336" stroke-width="${i % 6 ? .8 : 1.4}"/>`; }
    return `<svg class="dial" viewBox="0 0 300 150" aria-label="Astros"><defs>
      <linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skyC[0]}"/><stop offset="1" stop-color="${skyC[1]}"/></linearGradient>
      <radialGradient id="hSun"><stop offset="0" stop-color="#ffd96a" stop-opacity=".85"/><stop offset="1" stop-color="#ffd96a" stop-opacity="0"/></radialGradient>
      <radialGradient id="dSun"><stop offset="0" stop-color="#fff6c0"/><stop offset=".6" stop-color="#f6b83c"/><stop offset="1" stop-color="#d9811a"/></radialGradient>
      <radialGradient id="hMoon"><stop offset="0" stop-color="#cfe0ff" stop-opacity=".8"/><stop offset="1" stop-color="#cfe0ff" stop-opacity="0"/></radialGradient>
      <radialGradient id="dMoon" cx=".38" cy=".35"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cfd2de"/></radialGradient>
      <radialGradient id="hRed"><stop offset="0" stop-color="#ff5a40" stop-opacity=".85"/><stop offset="1" stop-color="#ff5a40" stop-opacity="0"/></radialGradient>
      <radialGradient id="dRed" cx=".38" cy=".35"><stop offset="0" stop-color="#ff8a6a"/><stop offset=".6" stop-color="#c0352c"/><stop offset="1" stop-color="#6a1210"/></radialGradient>
      <radialGradient id="hDark"><stop offset="0" stop-color="#6a4ad0" stop-opacity=".7"/><stop offset="1" stop-color="#6a4ad0" stop-opacity="0"/></radialGradient>
      <radialGradient id="dDark" cx=".4" cy=".35"><stop offset="0" stop-color="#3a3560"/><stop offset="1" stop-color="#0c0a1c"/></radialGradient>
      <clipPath id="cWin"><path d="M18,132 A132,120 0 0 1 282,132 Z"/></clipPath></defs>
      <g clip-path="url(#cWin)"><rect width="300" height="150" fill="url(#gSky)"/>${stars}${body}<path d="M0,132 L0,118 Q30,100 60,114 T120,110 T180,116 T240,106 T300,116 L300,132Z" fill="${hill}" fill-opacity=".9"/></g>
      <path d="M18,132 A132,120 0 0 1 282,132" fill="none" stroke="#5a3f1c" stroke-width="2"/><path d="M12,132 A138,126 0 0 1 288,132" fill="none" stroke="#b58a3c" stroke-width="1"/>${ticks}<path d="M6,132H294" stroke="#5a3f1c" stroke-width="1.6"/></svg>`;
  }
  function tornPoly(seed, inset) {
    let r = seed * 9301 + 49297; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280, pts = [], N = 15;
    const edge = (t) => { const k = Math.floor(t * 4), u = (t * 4) % 1; return [[u, 0], [1, u], [1 - u, 1], [0, 1 - u]][k]; };
    for (let n = 0; n < N * 4; n++) { const t = n / (N * 4), [x, y] = edge(t), j = inset + rnd() * 3.4, cx = 0.5 - x, cy = 0.5 - y, m = Math.hypot(cx, cy) || 1;
      pts.push(((x * 100) + cx / m * j * 0.8).toFixed(1) + '% ' + ((y * 100) + cy / m * j).toFixed(1) + '%'); }
    return `polygon(${pts.join(',')})`;
  }
  const torn = i => `<div class="tornslot"><i class="t1" style="clip-path:${tornPoly(i + 3, 0)}"></i><i class="t2" style="clip-path:${tornPoly(i + 17, 3.2)}"></i></div>`;
  function fx() {
    const el = $('#fx'); el.innerHTML = '';
    if (S.fx === 'off') return;
    const kind = ['pt', 'pol', 'lf', 'sn', 'em'][S.season], n = Math.round((S.season === 3 ? 34 : S.season === 4 ? 30 : 20) * (S.fx === 'mod' ? .35 : 1));
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i'); s.className = 'p ' + kind;
      s.style.cssText = `left:${(i * 53) % 100}%;animation-delay:${-(i * 1.7) % 14}s;animation-duration:${9 + (i * 7) % 9}s;--dx:${(i % 5 - 2) * 22}px;--s:${.6 + (i % 4) * .22}`;
      el.appendChild(s);
    }
    if (S.period === 'noite') for (let i = 0; i < (S.fx === 'mod' ? 6 : 16); i++) {
      const s = document.createElement('i'); s.className = 'p ff';
      s.style.cssText = `left:${(i * 37 + 7) % 100}%;top:${30 + (i * 19) % 62}%;animation-delay:${-(i * 1.3) % 7}s;animation-duration:${5 + (i % 5)}s`; el.appendChild(s);
    }
  }
  const orn = () => ['tl', 'tr', 'bl', 'br'].map(k => `<svg class="orn ${k}" viewBox="0 0 60 60" aria-hidden="true"><g fill="none" stroke="#8a6420" stroke-width="1.3" stroke-linecap="round"><path d="M4,4 H40 M4,4 V40"/><path d="M10,10 H30 Q40,10 40,20 Q40,28 32,28 Q26,28 26,22 Q26,18 30,18"/><path d="M10,10 V30 Q10,40 20,40 Q28,40 28,32 Q28,26 22,26 Q18,26 18,30"/><path d="M44,4 q6,0 8,6 M4,44 q0,6 6,8"/></g><path d="M4,4 l5,-3 5,3 -5,3z" fill="#b58a3c" stroke="#8a6420" stroke-width=".8"/></svg>`).join('');
  const marg = seed => `<div class="marg">${[0, 1, 2, 3, 4].map(i => A.scribble(60 + (i * 13 + seed) % 30, 9, seed * 11 + i * 5)).join('')}</div>`;
  const cn = () => { const v = S.season === 4 && S.ahr === 'sombrio' ? 'sombrio' : ''; return `<div class="cn c1">${A.corner(S.season, 1, v)}</div><div class="cn c2">${A.corner(S.season, 2, v)}</div>`; };
  function env() {
    const b = document.body;
    b.dataset.season = S.season; b.dataset.period = S.period; b.dataset.astro = S.astro; b.dataset.layout = S.layout; b.dataset.fx = S.fx; b.dataset.ahr = S.season === 4 ? S.ahr : '';
    let stars = ''; if (S.period === 'noite' || S.astro === 'eclipse') for (let i = 0; i < 80; i++) stars += `<i style="left:${(i * 61) % 100}%;top:${(i * 29) % 100}%;animation-delay:${-(i % 7)}s"></i>`;
    $('#stars').innerHTML = stars;
  }

  /* ----- conteúdo de cada abas (cada aba é um par de páginas: em cima e embaixo) ----- */

  const SEASON_N = ['Primavera', 'Verão', 'Outono', 'Inverno', 'Ah-Rimã'];
  const ICONS_Q = () => A.resIcon('Q', 19);
  /* sincroniza o visual com o estado real da partida */
  function sync(g) {
    const s = PNP.seasonOf(g.round), am = PNP.ambientState(g);
    S.season = s; S.period = g.period === 'noite' ? 'noite' : 'dia'; S.astro = s === 4 ? 'eclipse' : (am.astro === 'nigredo' ? 'nigredo' : am.astro); S.fx = SK.fx; S.ahr = 'sombrio';
  }
  /* ----- cartas ----- */
  SK.card = function (c, o) {
    o = o || {}; BADK = o.ok || null;
    let h = card(c); BADK = null;
    if (o.noCost) h = h.replace(/<div class="req">.*?<\/div>(?=(<span class="sp"|<div class="abil-pop"|<\/article>))/s, '');
    if (o.sel) h = h.replace('class="bc ', 'class="bc sel ');
    return h;
  };
  SK.mini = c => mini(c, false, '', RARN[c.rar] || '');
  SK.resBar = p => `<section class="res">${PNP.RES.map(k => `<span class="rs">${A.resIcon(k, 26)}<span><small>${PNP.RES_NAME[k]}</small><b>${p.res[k]}</b><i>/${PNP.limit(p, k)}</i></span></span>`).join('')}
    <span class="rs q">${A.resIcon('Q', 30)}<span><small>Quintessência</small><b>${p.q}</b></span></span></section>`;
  SK.pawn = (p, active, small) => pawnP(p, PNP.G.players.indexOf(p), active, small);
    const pawnP = (p, i, active, small) => `<span class="pawn pinx${active ? ' act' : ''}${small ? ' sm' : ''}" style="--pc:${p.color}" title="${p.name}${active ? ' (jogador da vez)' : ''}"><svg viewBox="0 0 40 56" aria-hidden="true"><ellipse cx="20" cy="53.5" rx="3.6" ry="1.5" fill="rgba(35,18,8,.6)"/><ellipse cx="20" cy="53.5" rx="3.6" ry="1.5" fill="none" stroke="rgba(255,255,255,.45)" stroke-width=".6" transform="translate(.5 .6)"/><path d="M20 33V53" stroke="#6b5a3a" stroke-width="2.6" stroke-linecap="round"/><path d="M19.3 34V52" stroke="#efe3b0" stroke-width="1" stroke-linecap="round"/><ellipse cx="20" cy="33" rx="8.5" ry="3.4" fill="#b58a3c" stroke="#5a3f0e" stroke-width="1.1"/><circle cx="20" cy="18" r="15" fill="var(--pc)" stroke="#2b2630" stroke-width="1.8"/><circle cx="20" cy="18" r="15" fill="url(#pinsh)"/><circle cx="20" cy="18" r="10.5" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1" stroke-dasharray="1.5 2.5"/><ellipse cx="14.5" cy="11.5" rx="4.6" ry="2.8" fill="rgba(255,255,255,.75)" transform="rotate(-35 14.5 11.5)"/></svg><b>${i + 1}</b></span>`;
  /* ----- campo ----- */
  SK.fcell = function (o) {
    const g = PNP.G, C = g.cfg.fieldCols, i = o.i, co = 'ABC'.charAt(Math.floor(i / C)) + (i % C + 1);
    const here = g.players.filter(p => p.pos && PNP.cellIdx(p.pos.r, p.pos.c) === i);
    const cur = o.cur, st = ['fcell', o.card ? 'occ' : 'vazio', o.sel ? 'sel' : '', /zone/.test(o.cls) ? 'zone' : '', /path/.test(o.cls) ? 'path' : '', /reachable/.test(o.cls) ? 'reachable' : '', here.length ? 'here' : ''].join(' ');
    let bar = '', foot = o.mine ? (o.steps === 0 ? 'aqui' : 'andar ' + o.mc) : '';
    if (o.sel && o.mine) {
      if (o.card) { const ok = o.plan && o.plan.ok; bar = `<span class="cbar"><button class="cfm${ok ? '' : ' dis'}" data-a="capture" title="${ok ? 'Confirmar a captura desta carta' : (o.plan ? o.plan.why : '')}">Confirmar captura</button><button class="cfx" data-a="cell" data-i="${i}" title="Cancelar">×</button></span>`; if (!ok && o.plan) foot = `<span class="why">${o.plan.why}</span>`; }
      else { const ok = o.vp.res.E >= o.mc; bar = `<span class="cbar"><button class="cfm${ok ? '' : ' dis'}" data-a="move" title="Confirmar o passo">Confirmar andar</button><button class="cfx" data-a="cell" data-i="${i}" title="Cancelar">×</button></span>`; if (!ok) foot = '<span class="why">Energia insuficiente para andar</span>'; }
    }
    const pawns = here.map(p => SK.pawn(p, cur && cur.id === p.id)).join('');
    return `<div class="${st}" data-a="cell" data-i="${i}"><span class="coord">${co}</span>${pawns}${bar}${o.card ? card2(o) : torn(i)}<div class="foot"><span>${foot}</span></div></div>`;
  };
  function card2(o) { return SK.card(o.card, { sel: false }); }
  /* ----- cabeçalho ----- */
  const stackSVG = () => `<svg viewBox="0 0 34 30" width="34" height="30" aria-hidden="true"><rect class="c3" x="8" y="1" width="20" height="26" rx="3"/><rect class="c2" x="5" y="3" width="20" height="26" rx="3"/><rect class="c1" x="2" y="5" width="20" height="24" rx="3"/><path d="M12 12c-3-3-6-1-5 2 1 2 4 2 5 0 1 2 4 2 5 0 1-3-2-5-5-2z" class="bf1"/></svg>`;
  function piles(g) {
    const lay = [0, 1, 2, 3].map(l => g.deck.filter(c => c.layer === l).length), max = Math.max(...lay, 1), ah = S.season === 4;
    const bar = (i, n) => `<div class="pl"><span>${A.seasonIcon(i, 16)}${SEASON_N[i]}</span><i><u style="width:${Math.round(n / max * 100)}%"></u></i><b>${n}</b></div>`;
    return `<i class="brk"></i><div class="pilew" tabindex="0" aria-label="Pilhas de cartas">
      <span class="pile k-deck">${stackSVG()}<b>${g.deck.length}</b><small>Baralho</small></span>
      <span class="pile k-disc">${stackSVG()}<b>${g.discard.length}</b><small>Descarte</small></span>
      <span class="pile k-ahr">${stackSVG()}<b>${g.ahrima.length}</b><small>Ah-Rimã</small></span>
      <div class="pilepop"><h6>Cartas do jogo</h6>
        <p class="ph">Baralho: ainda não reveladas, por camada</p>${[0, 1, 2, 3].map(i => bar(i, lay[i])).join('')}
        <p><b>Descarte ${g.discard.length}</b><small>cartas do campo que ninguém capturou</small></p>
        <p><b>Monte do Ah-Rimã ${g.ahrima.length}</b><small>${ah ? 'já embaralhado: 12 abriram no campo e o resto foi para a caixa' : 'sobras nunca reveladas; embaralhadas e abertas na rodada 13'}</small></p>
        <p><b>Caixa ${g.box.length}</b><small>fora de jogo</small></p></div></div>`;
  }
  function header(g) {
    const s = S.season, SB = s === 4, ev = SB ? ['A Travessia', 'Rubedo, Albedo e Nigredo se alinham até o fim do livro'] : EVENT[S.period + '-' + S.astro] || ['', ''];
    const cur = g.over ? null : PNP.curPlayer(), m = g.modCurrent, UI = PNP.UI;
    return `<header class="top">${A.headerDeco(s, SB ? 'sombrio' : '')}<div class="ttl">
        <div class="seal">${A.seasonIcon(s, 44, SB ? 'sombrio' : '')}</div>
        <div><div class="kick">Atlas de Aster · Folio ${g.round}</div>
        <h1>${PNP.seasonName(g.round)}<span class="sub">Rodada ${g.round}/${PNP.totalRounds()} · ${SB ? 'rodada final' : PNP.roundInSeason(g.round) + 'ª da estação'} · Mês ${PNP.monthName(g.round)} · ${S.period === 'dia' ? 'Dia' : 'Noite'}</span></h1></div></div>
      <div class="trait"><b>Estação.</b> ${PNP.SEASON_TRAIT[s]}${m ? ` <span class="mod">${m.name}: ${m.text}</span>` : ''}</div>
      <div class="celest">${dial()}<div class="ev ev-${S.astro}"><b>${ev[0]}</b><small>${ev[1]}</small></div></div>
      <nav class="players">${g.players.map(p => `<button class="ptab${UI.view === p.id ? ' on' : ''}${cur && cur.id === p.id ? ' turn' : ''}" data-a="view" data-i="${p.id}" style="--pc:${p.color}"><i></i>${p.name}${cur && cur.id === p.id ? ' ●' : ''}<em>${A.resIcon('Q', 19)}${p.q}</em></button>`).join('')}${piles(g)}</nav></header>`;
  }
  const TABS = [['campo', 'Campo'], ['fazenda', 'Fazenda'], ['estacao', 'Estação'], ['sazonais', 'Sazonais'], ['registro', 'Registro'], ['borb', 'Borboletário'], ['jogo', 'Jogo']];
  const bms = () => `<div id="bms">${TABS.map((t, i) => `<button class="bm bm${i}${PNP.UI.tab === t[0] ? ' on' : ''}" data-a="tab" data-t="${t[0]}"><span>${t[1]}</span></button>`).join('')}</div>`;
  const ctlBar = () => `<aside id="ctl"><b>Visual</b><div class="seg">${[['full', 'Efeitos completos'], ['mod', 'Moderados'], ['off', 'Desligados']].map(o => `<button data-a="fx" data-v="${o[0]}" class="${SK.fx === o[0] ? 'on' : ''}">${o[1]}</button>`).join('')}</div><div class="seg"><button data-a="skin" data-v="classic">Estilo clássico</button></div>${SYSREDUCED ? '<small class="fxnote">sistema pede menos movimento</small>' : ''}</aside>`;
  /* ----- montagem da página ----- */
  let scaffold = false;
  function ensureScaffold() {
    if (scaffold && $('#sheetwrap')) return; scaffold = true;
    const app = $('#app'); app.classList.add('gm');
    document.body.insertAdjacentHTML('afterbegin', A.defs() + '<div id="sky"></div><div id="skyglow"></div><div id="stars"></div><div id="vig"></div>');
    app.insertAdjacentHTML('beforebegin', '');
    app.innerHTML = '<div id="sheetwrap"><div id="sheet"></div><div id="rays"></div><div id="fx"></div></div><div id="foot"></div><div id="toast" hidden></div>';
  }
  SK.render = function (g, vp, body) {
    ensureScaffold(); sync(g); env();
    const sheet = $('#sheet'), cur = g.over ? null : PNP.curPlayer();
    const scroll = window.scrollY;
    sheet.innerHTML = `${bms()}<section class="pg ptop solo">${orn()}${marg(3)}<main>${header(g)}${SK.resBar(vp)}<div class="gmbody">${body}</div></main><div class="folio">— ${g.round} —</div>${cn()}</section>`;
    $('#foot').innerHTML = g.over ? '' : `<footer class="bar"><button class="pri" data-a="end">Terminar a vez de ${cur.name}</button></footer>`;
    if (!$('#ctl')) document.body.insertAdjacentHTML('beforeend', ctlBar()); else $('#ctl').outerHTML = ctlBar();
    fx(); window.scrollTo(0, scroll);
    const t = $('#toast'); if (t && !$('#sheetwrap').contains(t)) { }
  };
  document.addEventListener('click', e => { const b = e.target.closest('.bc'); document.querySelectorAll('.bc.open').forEach(x => x !== b && x.classList.remove('open')); if (b && b.querySelector('.abil-pop')) b.classList.toggle('open'); });
  /* a ambientação antiga é substituída pelo céu do Atlas */
  PNP.ambient.update = function () { };
  document.documentElement.setAttribute('data-theme', 'light');
})(window.PNP);

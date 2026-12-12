/* =====================================================================
 * ambient.js — Ambientação visual (só aparência, não muda nenhuma regra).
 *  - Céu muda com o período (dia/noite) e a estação.
 *  - O clima vem da carta sazonal da rodada (ver WEATHER abaixo): céu limpo, nuvens,
 *    chuva, neve, neblina, vento, calor, brasas.
 *  - Astros de Aster (lore, proposta a validar com o autor do RPG): de dia, Rubedo (o sol);
 *    de noite, Albedo (lua branca) e Nigredo (lua negra, quase invisível, que cria eclipses).
 *    Cada rodada tem um astro em destaque, sorteado pela semente da partida.
 *  - Pode ser desligada na aba Jogo. Respeita "reduzir movimento" do sistema.
 * ===================================================================== */
(function (PNP) {
  'use strict';
  const LS = 'panapana-ambient';

  /* Clima de cada carta sazonal (pelo nome). kind: clear | clouds | rain | snow | fog | wind | heat | embers */
  PNP.WEATHER = {
    'Chuva fina': 'rain', 'Floração tardia': 'clouds', 'Brisa mansa': 'wind', 'Orvalho': 'fog', 'Céu limpo': 'clear', 'Manhã calma': 'clear', 'Raios de sol': 'clear',
    'Onda de calor': 'heat', 'Maré cheia': 'clouds', 'Ventania': 'wind', 'Seca breve': 'heat', 'Noite fresca': 'clear', 'Trilhas secas': 'clear', 'Fartura': 'clouds',
    'Colheita': 'clouds', 'Ventos de folha': 'wind', 'Neblina': 'fog', 'Frutos maduros': 'clear', 'Tarde quieta': 'clouds', 'Veios expostos': 'clouds',
    'Geada leve': 'snow', 'Brasas acesas': 'embers', 'Neve alta': 'snow', 'Silêncio branco': 'fog', 'Trilha congelada': 'snow', 'Despensa cheia': 'clouds'
  };
  PNP.WEATHER_LABEL = { clear: 'céu limpo', clouds: 'nublado', rain: 'chuva', snow: 'neve', fog: 'neblina', wind: 'ventania', heat: 'calor forte', embers: 'brasas no ar' };
  PNP.ASTROS = { rubedo: 'Rubedo (o sol) em força', albedo: 'Albedo (a lua branca) em força', nigredo: 'Nigredo (a lua negra) em eclipse' };

  const A = { on: true, preview: null, key: '' };
  try { if (localStorage.getItem(LS) === 'off') A.on = false; } catch (e) { }

  const hash = n => { n = (n ^ 61) ^ (n >>> 16); n = (n + (n << 3)) | 0; n ^= n >>> 4; n = Math.imul(n, 0x27d4eb2d); n ^= n >>> 15; return (n >>> 0); };
  /* Astro em destaque da rodada: determinístico (semente + rodada). Rubedo 40%, Albedo 40%, Nigredo 20%. */
  PNP.astroFor = function (g) {
    const r = hash((g.cfg.seed || 1) * 31 + g.round * 7919) % 10;
    return r < 4 ? 'rubedo' : r < 8 ? 'albedo' : 'nigredo';
  };
  /* Estado atual da ambientação (ou o da pré-visualização). */
  PNP.ambientState = function (g) {
    const p = A.preview || {};
    const season = p.season != null ? p.season : PNP.seasonOf(g.round);
    const night = p.period ? p.period === 'noite' : g.period === 'noite';
    const wx = p.weather || (g.modCurrent && PNP.WEATHER[g.modCurrent.name]) || 'clear';
    const astro = p.astro || PNP.astroFor(g);
    return { season, night, wx, astro };
  };
  PNP.astroText = g => { const s = PNP.ambientState(g); return PNP.ASTROS[s.astro] + ' · ' + (PNP.WEATHER_LABEL[s.wx] || ''); };

  /* ---------- peças em SVG ---------- */
  function sunSVG(strong) {
    let rays = ''; const n = 16;
    for (let i = 0; i < n; i++) { const a = i * 360 / n; rays += `<rect x="48" y="2" width="4" height="${strong ? 17 : 11}" rx="2" transform="rotate(${a} 50 50)"/>`; }
    return `<svg viewBox="0 0 100 100" class="sun${strong ? ' strong' : ''}"><defs><radialGradient id="sg"><stop offset="0" stop-color="#fff6c2"/><stop offset=".6" stop-color="#ffc83d"/><stop offset="1" stop-color="#ff9d1c"/></radialGradient></defs>
      <g class="rays" fill="#ffb938">${rays}</g><circle cx="50" cy="50" r="${strong ? 25 : 22}" fill="url(#sg)"/></svg>`;
  }
  function moonSVG(astro) {
    const red = astro === 'rubedo', ecl = astro === 'nigredo';
    const m1 = red ? ['#ffb4a0', '#e0614a', '#8f2217'] : ['#ffffff', '#eef1f7', '#c9d1e2'];
    const dx = ecl ? 15 : 26, dy = ecl ? -4 : 14;                      // a lua negra cobre a branca quando em eclipse
    return `<svg viewBox="0 0 120 100" class="moons ${astro}"><defs>
      <radialGradient id="mg" cx=".4" cy=".35"><stop offset="0" stop-color="${m1[0]}"/><stop offset=".7" stop-color="${m1[1]}"/><stop offset="1" stop-color="${m1[2]}"/></radialGradient>
      <radialGradient id="ng" cx=".5" cy=".5"><stop offset="0" stop-color="#1a1530"/><stop offset=".85" stop-color="#241b44"/><stop offset="1" stop-color="#4b3a82"/></radialGradient>
      <filter id="gl"><feGaussianBlur stdDeviation="${astro === 'albedo' ? 5 : 3}"/></filter></defs>
      <circle class="halo" cx="48" cy="50" r="${astro === 'albedo' ? 40 : 34}" fill="${m1[1]}" opacity="${astro === 'albedo' ? .55 : .32}" filter="url(#gl)"/>
      <circle cx="48" cy="50" r="28" fill="url(#mg)"/>
      <g fill="#000" opacity=".08"><circle cx="40" cy="42" r="5"/><circle cx="58" cy="58" r="7"/><circle cx="52" cy="38" r="3"/></g>
      <circle class="nig" cx="${48 + dx}" cy="${50 + dy}" r="${ecl ? 27 : 17}" fill="url(#ng)" opacity="${ecl ? .96 : .55}"/>
      ${ecl ? '<circle cx="54" cy="48" r="31" fill="none" stroke="#b79cff" stroke-width="1.2" opacity=".55"/>' : ''}</svg>`;
  }
  const R = (a, b, s) => { const x = Math.sin(s * 9301 + 49297) * 233280; return a + (x - Math.floor(x)) * (b - a); };    // aleatório estável
  function clouds(n, dark) {
    let h = ''; for (let i = 0; i < n; i++) {
      const top = R(2, 38, i + 1), sc = R(.7, 1.5, i + 7), dur = R(70, 140, i + 3), del = -R(0, dur, i + 11);
      h += `<svg class="cloud${dark ? ' dark' : ''}" style="top:${top}%;--s:${sc};animation-duration:${dur}s;animation-delay:${del}s" viewBox="0 0 120 50"><path d="M20 42a14 14 0 0 1 2-28 20 20 0 0 1 38-4 16 16 0 0 1 26 6 14 14 0 0 1 8 26z"/></svg>`;
    } return h;
  }
  function drops(n, cls) { let h = ''; for (let i = 0; i < n; i++) h += `<i class="${cls}" style="left:${R(0, 100, i + 2)}%;animation-duration:${cls === 'rd' ? R(.55, .9, i) : R(5, 10, i)}s;animation-delay:${-R(0, 6, i + 5)}s;--w:${R(-30, 30, i)}px"></i>`; return h; }
  function stars(n) { let h = ''; for (let i = 0; i < n; i++) h += `<i class="st" style="left:${R(0, 100, i + 4)}%;top:${R(0, 70, i + 8)}%;animation-delay:${-R(0, 5, i)}s;width:${R(1, 2.6, i + 3)}px;height:${R(1, 2.6, i + 3)}px"></i>`; return h; }

  /* Vida da estação sobre a paisagem: pétalas, borboletas, vaga-lumes, folhas, neve, lanternas. */
  function bfly(i) {
    const c = ['#f7a8c8', '#ffd36b', '#9ad0f5', '#c9a4e8', '#ffffff'][i % 5], top = R(12, 62, i + 3), dur = R(38, 70, i + 5), del = -R(0, dur, i + 9), sc = R(.7, 1.15, i + 2);
    return `<div class="bf" style="top:${top}%;animation-duration:${dur}s;animation-delay:${del}s;--s:${sc}"><svg viewBox="0 0 40 30"><g class="wg"><ellipse cx="13" cy="11" rx="11" ry="8" fill="${c}"/><ellipse cx="14" cy="21" rx="8" ry="6" fill="${c}" opacity=".85"/></g><g class="wg r"><ellipse cx="27" cy="11" rx="11" ry="8" fill="${c}"/><ellipse cx="26" cy="21" rx="8" ry="6" fill="${c}" opacity=".85"/></g><rect x="19" y="7" width="2" height="16" rx="1" fill="#5a4636"/></svg></div>`;
  }
  const fall = (n, cls, cols, dur0, dur1) => { let h = ''; for (let i = 0; i < n; i++) h += `<i class="${cls}" style="left:${R(0, 100, i + 61)}%;background:${cols[i % cols.length]};animation-duration:${R(dur0, dur1, i + 4)}s;animation-delay:${-R(0, dur1, i + 8)}s;--w:${R(-90, 90, i)}px;--r:${R(180, 720, i)}deg"></i>`; return h; };
  const flies = n => { let h = ''; for (let i = 0; i < n; i++) h += `<i class="ff" style="left:${R(2, 98, i + 71)}%;top:${R(35, 92, i + 41)}%;animation-duration:${R(5, 11, i)}s,${R(2.5, 5, i + 3)}s;animation-delay:${-R(0, 9, i)}s,${-R(0, 4, i)}s;--w:${R(-70, 70, i)}px;--v:${R(-50, 40, i + 1)}px"></i>`; return h; };
  function seasonLife(s) {
    let h = '';
    if (s.season === 0) { h += fall(s.night ? 8 : 24, 'pt', ['#ffc3d8', '#ffffff', '#ffadc9'], 9, 18); if (s.night) h += flies(10); else for (let i = 0; i < 3; i++) h += bfly(i); }
    if (s.season === 1) { if (s.night) h += flies(26); else { h += fall(16, 'pol', ['#ffe08a', '#fff2b8'], 10, 22); for (let i = 0; i < 4; i++) h += bfly(i + 2); } }
    if (s.season === 2) h += fall(s.night ? 14 : 28, 'lf2', ['#d9642b', '#e8963a', '#c2412d', '#f0b84a'], 9, 19);
    if (s.season === 3 && s.wx !== 'snow') h += fall(26, 'sn2', ['#ffffff'], 11, 22);
    if (s.season === 4) h += fall(20, 'orb', ['#ffd98a', '#ffe9b0'], 12, 24);
    return h;
  }

  /* ---------- montagem ---------- */
  function ensureDom() {
    let sky = document.getElementById('amb-sky');
    if (!sky) {
      sky = document.createElement('div'); sky.id = 'amb-sky'; sky.setAttribute('aria-hidden', 'true');
      sky.innerHTML = '<div class="amb-scenes"></div><div class="amb-grad"></div><div class="amb-fx"></div>';
      document.body.insertBefore(sky, document.body.firstChild);
      const astro = document.createElement('div'); astro.id = 'amb-astro'; astro.setAttribute('aria-hidden', 'true'); document.body.appendChild(astro);
    }
    return sky;
  }
  PNP.ambient = {
    on: () => A.on,
    toggle() { A.on = !A.on; try { localStorage.setItem(LS, A.on ? 'on' : 'off'); } catch (e) { } A.key = ''; PNP.ambient.update(); },
    preview(p) { A.preview = p; A.key = ''; PNP.ambient.update(); },
    state: () => A,
    syncControls() { const pv = A.preview || {}; document.querySelectorAll('select[data-a="ambsel"]').forEach(s => { const v = pv[s.dataset.k]; s.value = v == null ? '' : String(v); }); },
    update() {
      const g = PNP.G; if (!g || typeof document === 'undefined') return;
      const sky = ensureDom(), astroEl = document.getElementById('amb-astro');
      sky.style.display = astroEl.style.display = A.on ? '' : 'none';
      document.documentElement.classList.toggle('amb-off', !A.on);
      if (!A.on) { document.documentElement.removeAttribute('data-theme'); return; }
      const s = PNP.ambientState(g), key = [s.season, s.night, s.wx, s.astro].join('|');
      if (key === A.key) return; A.key = key;
      const fx = sky.querySelector('.amb-fx'), grad = sky.querySelector('.amb-grad');
      // paisagem em aquarela da estação (criada uma vez, troca com transição suave)
      const sc = sky.querySelector('.amb-scenes');
      if (!sc.children.length) for (let i = 0; i < 5; i++) { const d = document.createElement('div'); d.className = 'scn'; d.dataset.s = i; d.innerHTML = PNP.sceneSVG(i); sc.appendChild(d); }
      sc.querySelectorAll('.scn').forEach(d => d.classList.toggle('on', +d.dataset.s === s.season));
      // luz por cima da paisagem: período do dia + astro em destaque
      grad.className = 'amb-grad ' + (s.night ? 'night' : 'day') + ' a-' + s.astro + (s.wx === 'heat' ? ' heat' : '') + ' s' + s.season;
      let h = '';
      if (s.night && s.wx !== 'rain' && s.wx !== 'snow') h += stars(s.wx === 'clouds' || s.wx === 'fog' ? 14 : 36);
      h += seasonLife(s);
      if (s.wx === 'clear' || s.wx === 'heat') h += clouds(s.night ? 1 : 2, false);
      if (s.wx === 'clouds') h += clouds(6, false);
      if (s.wx === 'rain') h += clouds(6, true) + drops(70, 'rd');
      if (s.wx === 'snow') h += clouds(4, false) + drops(46, 'sn');
      if (s.wx === 'fog') h += '<div class="fogband f1"></div><div class="fogband f2"></div>' + clouds(2, false);
      if (s.wx === 'wind') h += clouds(4, false) + drops(14, 'lf');
      if (s.wx === 'embers') h += drops(30, 'em');
      fx.innerHTML = h;
      document.documentElement.setAttribute('data-theme', s.night ? 'dark' : 'light');      // a noite vira tema escuro, o dia tema claro
      astroEl.className = (s.night ? 'night ' : 'day ') + s.wx;
      astroEl.innerHTML = s.night ? moonSVG(s.astro) : sunSVG(s.astro === 'rubedo');
      astroEl.title = PNP.ASTROS[s.astro] + (s.night ? ' (noite)' : ' (dia)');
    }
  };
})(window.PNP);

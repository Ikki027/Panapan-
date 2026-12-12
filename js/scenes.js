/* =====================================================================
 * scenes.js — Paisagens em aquarela, uma por estação, desenhadas só com código (SVG).
 * Técnica: manchas de cor com bordas tremidas (deslocamento por ruído), camadas
 * semitransparentes que se sobrepõem como tinta, e textura de papel por cima.
 * Nada aqui muda regras; ambient.js escolhe a paisagem e aplica luz/astros por cima.
 * Estações: 0 primavera, 1 verão, 2 outono, 3 inverno, 4 Ah-Rimã.
 * ===================================================================== */
(function (PNP) {
  'use strict';
  const R = (a, b, s) => { const x = Math.sin(s * 12.9898 + 78.233) * 43758.5453; return a + (x - Math.floor(x)) * (b - a); };
  let uid = 0;

  /* filtros de aquarela: borda tremida + granulação do pigmento + papel */
  const defs = id => `<defs>
    <filter id="wc${id}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves="3" seed="${id + 3}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${id + 9}" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 1.25" result="ga"/><feComposite in="d" in2="ga" operator="in"/></filter>
    <filter id="wl${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>
    <filter id="ed${id}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="${id + 5}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="14"/><feGaussianBlur stdDeviation=".6"/></filter>
    <filter id="pp${id}"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="3" seed="${id + 21}"/><feColorMatrix type="matrix" values="0 0 0 0 .45  0 0 0 0 .4  0 0 0 0 .32  0 0 0 .22 0"/></filter></defs>`;

  const blob = (cx, cy, rx, ry, fill, op, s) => { let d = '', n = 9; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = 1 + R(-.22, .22, s + i); d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rx * k).toFixed(1) + ' ' + (cy + Math.sin(a) * ry * k).toFixed(1); } return `<path d="${d}Z" fill="${fill}" opacity="${op}"/>`; };
  const hill = (y, amp, fill, op, s, step) => { let d = `M-60 720 L-60 ${y}`; for (let x = -60; x <= 1060; x += step || 110) d += ` Q${x + 55} ${(y - amp * R(.2, 1.1, s + x)).toFixed(0)} ${x + (step || 110)} ${(y + R(-amp / 3, amp / 3, s + x * 2)).toFixed(0)}`; return `<path d="${d} L1060 720Z" fill="${fill}" opacity="${op}"/>`; };
  const tree = (x, y, h, trunk, crown, s, snow) => {
    let t = `<path d="M${x} ${y}q${R(-4, 4, s)} ${-h * .4} ${R(-3, 3, s + 1)} ${-h * .62}" stroke="${trunk}" stroke-width="${Math.max(3, h * .07)}" fill="none" stroke-linecap="round" opacity=".8"/>`;
    for (let i = 0; i < 6; i++) t += blob(x + R(-h * .3, h * .3, s + i), y - h * .62 + R(-h * .22, h * .15, s + i * 2), R(h * .16, h * .3, s + i * 3), R(h * .13, h * .22, s + i * 4), crown[i % crown.length], .55, s + i);
    return t;
  };
  const pine = (x, y, h, s, snow) => {
    let t = `<rect x="${x - 3}" y="${y - h * .12}" width="6" height="${h * .14}" fill="#4a3b36" opacity=".7"/>`;
    for (let i = 0; i < 4; i++) { const w = h * (.42 - i * .08), yy = y - h * (.12 + i * .21); t += `<path d="M${x - w} ${yy}L${x} ${yy - h * .3}L${x + w} ${yy}Z" fill="${i % 2 ? '#2f6b66' : '#3b7f74'}" opacity=".72"/>`; if (snow) t += `<path d="M${x - w * .9} ${yy - 2}L${x} ${yy - h * .3}L${x + w * .9} ${yy - 2}Q${x} ${yy - h * .16} ${x - w * .9} ${yy - 2}Z" fill="#fff" opacity=".85"/>`; }
    return t;
  };
  const flower = (x, y, r, col, s) => { let t = ''; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28 + R(0, 1, s); t += `<circle cx="${(x + Math.cos(a) * r).toFixed(1)}" cy="${(y + Math.sin(a) * r).toFixed(1)}" r="${(r * .75).toFixed(1)}" fill="${col}" opacity=".7"/>`; } return t + `<circle cx="${x}" cy="${y}" r="${(r * .55).toFixed(1)}" fill="#f6c453" opacity=".9"/>`; };
  const grass = (x, y, h, col, s) => `<path d="M${x} ${y}q${R(-9, 9, s)} ${-h * .5} ${R(-14, 14, s + 1)} ${-h}" stroke="${col}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".65"/>`;

  const SCENES = {
    0(id) {                                                          // PRIMAVERA: flores desabrochando, macieira em flor
      let g = blob(300, 120, 380, 150, '#bfe6f5', .8, 1) + blob(780, 90, 330, 130, '#f8d7e6', .7, 2) + blob(520, 240, 460, 110, '#e8f4d4', .6, 3);
      g += hill(430, 70, '#cfe7c8', .8, 4, 130) + hill(500, 60, '#a9d79b', .75, 5) + hill(590, 55, '#7fc27a', .8, 6, 100);
      for (let i = 0; i < 70; i++) { const x = R(0, 1000, i + 30), y = R(540, 700, i + 70), c = ['#f4a3c4', '#ffffff', '#f7d56a', '#c9a4e8', '#ff9fb0'][i % 5]; g += grass(x, y + 14, R(16, 34, i), '#5fa660', i) + flower(x, y - R(8, 26, i), R(3, 6.5, i), c, i); }
      let br = '<path d="M-20 80Q180 30 330 130T560 70" stroke="#6b4e41" stroke-width="9" fill="none" opacity=".75" stroke-linecap="round"/>';
      for (let i = 0; i < 34; i++) br += flower(R(20, 540, i + 200), R(55, 160, i + 230) + Math.sin(i) * 20, R(7, 13, i), ['#ffc3d8', '#ffffff', '#ffadc9'][i % 3], i);
      return `<g filter="url(#wc${id})">${g}</g><g filter="url(#ed${id})">${br}</g>`;
    },
    1(id) {                                                          // VERÃO: campo dourado sob sol quente
      let g = blob(500, 110, 560, 170, '#9fd8f2', .85, 1) + blob(820, 130, 260, 150, '#ffe9a6', .85, 2) + blob(180, 260, 340, 90, '#ffefc9', .7, 3);
      g += hill(400, 60, '#e8d49a', .8, 4, 140) + hill(470, 65, '#d9b95e', .8, 5) + hill(560, 55, '#c99c3c', .85, 6, 100);
      for (let i = 0; i < 110; i++) { const x = R(0, 1000, i + 5), y = R(520, 710, i + 9); g += grass(x, y, R(26, 62, i), ['#b8872a', '#d2a53d', '#e5c25e', '#9a7a2a'][i % 4], i); }
      for (let i = 0; i < 9; i++) { const x = R(40, 960, i + 300), y = R(560, 690, i + 330); g += `<path d="M${x} ${y + 30}L${x} ${y}" stroke="#6b8a3a" stroke-width="3" opacity=".7"/>` + flower(x, y, R(7, 11, i), '#f6c231', i + 400); }
      return `<g filter="url(#wc${id})">${g}</g>`;
    },
    2(id) {                                                          // OUTONO: árvores em fogo e névoa
      let g = blob(300, 110, 480, 150, '#f0d8c6', .8, 1) + blob(760, 140, 380, 140, '#e9c9b0', .7, 2) + blob(520, 260, 500, 100, '#f6e3c8', .6, 3);
      g += hill(420, 60, '#d9b48a', .8, 4, 130) + hill(500, 60, '#c98a52', .75, 5) + hill(590, 50, '#a8603a', .8, 6, 100);
      let t = '';
      const cr = ['#d9642b', '#e8963a', '#c2412d', '#f0b84a', '#b5532a'];
      for (let i = 0; i < 7; i++) t += tree(R(30, 970, i + 40), R(470, 600, i + 50), R(120, 230, i), '#5c4033', cr, i + 60);
      for (let i = 0; i < 60; i++) t += `<ellipse cx="${R(0, 1000, i + 90)}" cy="${R(600, 700, i + 120)}" rx="${R(5, 9, i)}" ry="${R(2.5, 4.5, i)}" fill="${cr[i % 5]}" opacity=".75" transform="rotate(${R(-40, 40, i)} 500 650)"/>`;
      return `<g filter="url(#wc${id})">${g}</g><g filter="url(#wc${id})">${t}</g>`;
    },
    3(id) {                                                          // INVERNO: colinas nevadas, pinheiros e montanhas
      let g = blob(400, 120, 520, 160, '#d7e4f2', .85, 1) + blob(800, 90, 300, 120, '#e8dff0', .7, 2) + blob(500, 260, 520, 90, '#f2f6fb', .7, 3);
      g += `<path d="M-40 440L140 300L260 400L420 260L560 410L720 290L860 400L1040 320L1040 720L-40 720Z" fill="#b9bfe0" opacity=".6"/><path d="M420 260L470 320L420 300L380 330Z" fill="#fff" opacity=".8"/>`;
      g += hill(470, 55, '#eef3f9', .9, 4, 130) + hill(540, 50, '#dfe9f4', .9, 5) + hill(620, 45, '#ffffff', .95, 6, 100) + `<path d="M-60 650Q200 600 460 650T1060 630L1060 720L-60 720Z" fill="#cdd9ec" opacity=".5"/>`;
      let t = ''; for (let i = 0; i < 12; i++) t += pine(R(20, 980, i + 10), R(520, 650, i + 20), R(90, 210, i), i, true);
      return `<g filter="url(#wc${id})">${g}</g><g filter="url(#wc${id})">${t}</g>`;
    },
    4(id) {                                                          // AH-RIMÃ: crepúsculo violeta, lanternas de crisálida
      let g = blob(500, 120, 560, 170, '#7c6fb8', .8, 1) + blob(240, 230, 380, 120, '#c58fb8', .6, 2) + blob(820, 200, 330, 120, '#e6a98f', .6, 3);
      g += hill(450, 60, '#6a5a9c', .85, 4, 130) + hill(530, 55, '#4f4285', .9, 5) + hill(610, 50, '#38306a', .95, 6, 100);
      let o = ''; for (let i = 0; i < 22; i++) o += `<circle cx="${R(30, 970, i + 4)}" cy="${R(300, 640, i + 8)}" r="${R(5, 14, i)}" fill="#ffd98a" opacity="${R(.35, .8, i)}" filter="url(#wl${id})"/>` + `<ellipse cx="${R(30, 970, i + 4)}" cy="${R(300, 640, i + 8)}" rx="3" ry="5" fill="#fff3c8" opacity=".8"/>`;
      return `<g filter="url(#wc${id})">${g}</g><g>${o}</g>`;
    }
  };

  /* Retorna o SVG completo (viewBox 1000×700) de uma estação. */
  PNP.sceneSVG = function (season) {
    const id = ++uid, body = (SCENES[season] || SCENES[0])(id);
    return `<svg class="scene" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">${defs(id)}<rect width="1000" height="700" fill="#fbf6ea"/>${body}<rect width="1000" height="700" filter="url(#pp${id})" opacity=".55" style="mix-blend-mode:multiply"/></svg>`;
  };
})(window.PNP);

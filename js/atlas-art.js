/* =====================================================================
 * atlas-art.js — Arte procedural do "Atlas de uma natureza alquímica".
 * Só desenha (SVG em texto). Não lê nem altera estado de jogo.
 *  PNP.art.butterfly(card, opt)  → SVG da borboleta (padrão único por espécie)
 *  PNP.art.affIcon(aff, px)      → glifo alquímico da afinidade
 *  PNP.art.resIcon(key, px)      → ícone de recurso (E I M P Q)
 *  PNP.art.perIcon(period, px)   → sol / lua / ambos
 *  PNP.art.corner(season)        → ramo botânico da estação (canto de página)
 *  PNP.art.scribble(w,h,seed)    → rabisco decorativo sem texto legível
 *  PNP.art.defs()                → filtros SVG compartilhados (aquarela, tinta)
 * ===================================================================== */
window.PNP = window.PNP || {};
(function (PNP) {
  'use strict';
  const INK = '#2b2630';
  const PAL = {
    Brasa:  { m: '#c0453a', l: '#eba596', d: '#7a2a24' },
    Maré:   { m: '#3a72a8', l: '#a2c8e2', d: '#1f4468' },
    Âmbar:  { m: '#b27a3a', l: '#e3c28d', d: '#6e4520' },
    Sopro:  { m: '#7f8aa0', l: '#cbd2de', d: '#475066' },
    Seiva:  { m: '#4c8a5a', l: '#add3a8', d: '#2b5a38' },
    Faísca: { m: '#d1a928', l: '#f2df8c', d: '#8a6c10' },
    Arcano: { m: '#7a4fa0', l: '#cdb2e2', d: '#3f2560' }
  };
  PNP.PAL = PAL;
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const f = n => Math.round(n * 10) / 10;
  let UID = 0;

  /* ---------- filtros compartilhados (declarados uma vez no documento) ---------- */
  PNP.art = {};
  PNP.art.defs = function () {
    return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="pinsh" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>
      <filter id="aq" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4.5"/></filter>
      <filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.6"/></filter>
      <filter id="soft"><feGaussianBlur stdDeviation="3.2"/></filter>
      <filter id="torn" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".022 .03" numOctaves="4" seed="13" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9"/></filter>
      <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .34  0 0 0 0 .2  0 0 0 .55 -.18"/></filter>
    </defs></svg>`;
  };

  /* ---------- motivos fantásticos por afinidade ---------- */
  function motif(aff, x, y, s, rot, P) {
    const t = `transform="rotate(${f(rot)} ${f(x)} ${f(y)})"`;
    const st = `stroke="${INK}" stroke-width=".8" stroke-opacity=".75"`;
    switch (aff) {
      case 'Maré': return `<g ${t}><circle cx="${f(x)}" cy="${f(y)}" r="${f(s)}" fill="${P.l}" fill-opacity=".7" ${st}/><circle cx="${f(x)}" cy="${f(y)}" r="${f(s * .64)}" fill="${P.d}" fill-opacity=".55" ${st}/><circle cx="${f(x)}" cy="${f(y)}" r="${f(s * .3)}" fill="${P.l}" ${st}/></g>`;
      case 'Brasa': return `<g ${t}><path d="M${f(x)},${f(y - s)} C${f(x + s * .95)},${f(y - s * .2)} ${f(x + s * .6)},${f(y + s)} ${f(x)},${f(y + s * .9)} C${f(x - s * .6)},${f(y + s)} ${f(x - s * .95)},${f(y - s * .2)} ${f(x)},${f(y - s)}Z" fill="${P.d}" fill-opacity=".5" ${st}/><path d="M${f(x)},${f(y - s * .3)} C${f(x + s * .4)},${f(y + s * .1)} ${f(x + s * .2)},${f(y + s * .6)} ${f(x)},${f(y + s * .55)} C${f(x - s * .2)},${f(y + s * .6)} ${f(x - s * .4)},${f(y + s * .1)} ${f(x)},${f(y - s * .3)}Z" fill="${P.l}" fill-opacity=".85"/></g>`;
      case 'Âmbar': { const pts = k => [0, 1, 2, 3, 4, 5].map(i => `${f(x + Math.cos(i * 1.0472) * s * k)},${f(y + Math.sin(i * 1.0472) * s * k)}`).join(' ');
        return `<g ${t}><polygon points="${pts(1)}" fill="${P.l}" fill-opacity=".7" ${st}/><polygon points="${pts(.55)}" fill="${P.d}" fill-opacity=".5" ${st}/><path d="M${f(x - s)},${f(y)}L${f(x + s)},${f(y)}M${f(x - s * .5)},${f(y - s * .87)}L${f(x + s * .5)},${f(y + s * .87)}" stroke="${INK}" stroke-width=".5" stroke-opacity=".5"/></g>`; }
      case 'Sopro': {
        const k = s, X = v => f(x + v * k), Y = v => f(y + v * k);
        const gust = (y0, x0, x1, r, up) => `M${X(x0)},${Y(y0)} H${X(x1)} a${f(r * k)},${f(r * k)} 0 1,${up ? 0 : 1} ${f(-r * k * .2)},${f((up ? -1 : 1) * r * k * 1.9)}`;
        return `<g ${t}><g fill="none" stroke="${P.d}" stroke-width="1.7" stroke-linecap="round" stroke-opacity=".9"><path d="${gust(-.5, -1, .35, .3, true)}"/><path d="M${X(-1)},${Y(.05)} H${X(.7)} a${f(.34 * k)},${f(.34 * k)} 0 1,0 ${f(-.1 * k)},${f(-.68 * k)}"/><path d="M${X(-.7)},${Y(.6)} H${X(.1)} a${f(.28 * k)},${f(.28 * k)} 0 1,1 ${f(-.04 * k)},${f(.56 * k)}"/></g><circle cx="${X(.62)}" cy="${Y(-.18)}" r="${f(k * .1)}" fill="${P.m}" fill-opacity=".9"/></g>`; }
      case 'Seiva': return `<g ${t}><path d="M${f(x - s)},${f(y + s * .4)} Q${f(x)},${f(y - s * 1.3)} ${f(x + s)},${f(y - s * .4)} Q${f(x)},${f(y + s * 1.1)} ${f(x - s)},${f(y + s * .4)}Z" fill="${P.d}" fill-opacity=".5" ${st}/><path d="M${f(x - s * .9)},${f(y + s * .35)} L${f(x + s * .9)},${f(y - s * .35)}" stroke="${P.l}" stroke-width=".8" stroke-opacity=".9"/></g>`;
      case 'Faísca': { let p = ''; for (let i = 0; i < 8; i++) { const r = i % 2 ? s * .32 : s; p += `${f(x + Math.cos(i * .7854) * r)},${f(y + Math.sin(i * .7854) * r)} `; }
        return `<g ${t}><polygon points="${p}" fill="${P.m}" fill-opacity=".75" ${st}/><circle cx="${f(x)}" cy="${f(y)}" r="${f(s * .18)}" fill="${P.l}"/></g>`; }
      default: { let o = '', i2 = ''; for (let i = 0; i < 16; i++) { const r = i % 2 ? s * .42 : s * 1.08, an = i * .3927 - 1.5708; o += `${f(x + Math.cos(an) * r)},${f(y + Math.sin(an) * r)} `; }
        for (let i = 0; i < 8; i++) { const an = i * .7854 - 1.5708; i2 += `M${f(x)},${f(y)}L${f(x + Math.cos(an) * s * .95)},${f(y + Math.sin(an) * s * .95)}`; }
        return `<g ${t}><polygon points="${o}" fill="${P.m}" fill-opacity=".85" stroke="${INK}" stroke-width=".8" stroke-opacity=".8" stroke-linejoin="round"/><path d="${i2}" stroke="${P.l}" stroke-width=".5" stroke-opacity=".7"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(s * .26)}" fill="${P.l}" stroke="${INK}" stroke-width=".5" stroke-opacity=".7"/></g>`; }
    }
  }

  /* ---------- a borboleta ---------- */
  PNP.art.butterfly = function (card, opt) {
    opt = opt || {};
    const id = 'b' + (++UID), rnd = PNP.rng(hash(card.name + (card.id | 0)));
    const affA = card.aff[0], affB = card.aff[1] || null, PA = PAL[affA] || PAL.Arcano, PB = affB ? PAL[affB] : PA;
    const rar = card.rar, fam = hash(card.name) % 4;
    // dimensões das asas (relativas à base de cada asa, que fica junto ao corpo)
    const fx = 98 + rnd() * 18 + (fam === 2 ? 8 : 0), ty = 48 + rnd() * 14 - (fam === 2 ? 8 : 0);
    const hx = 62 + rnd() * 22 + (fam === 1 ? 14 : 0), hy = 54 + rnd() * 14;
    const tail = fam === 0 || (rar !== 'comum' && rnd() < .35), tl = 24 + rnd() * 16;
    const scal = fam === 3;
    const fore = `M0,0 C10,${f(-ty * .9)} ${f(fx * .5)},${f(-ty * 1.28)} ${f(fx)},${f(-ty)} C${f(fx * 1.05)},${f(-ty * .5)} ${f(fx * .96)},${f(ty * .15)} ${f(fx * .68)},${f(ty * .42)} C${f(fx * .42)},${f(ty * .56)} 14,${f(ty * .34)} 0,6Z`;
    const hind = tail
      ? `M0,8 C20,4 ${f(hx * .85)},8 ${f(hx)},${f(hy * .5)} C${f(hx * 1.02)},${f(hy * .92)} ${f(hx * .62)},${f(hy * 1.08)} ${f(hx * .4)},${f(hy * 1.02)} C${f(hx * .36)},${f(hy + tl * .5)} ${f(hx * .3)},${f(hy + tl)} ${f(hx * .22)},${f(hy + tl)} C${f(hx * .16)},${f(hy + tl * .5)} ${f(hx * .1)},${f(hy * .9)} 4,${f(hy * .72)} C-2,${f(hy * .4)} -2,22 0,8Z`
      : scal
        ? `M0,8 C20,4 ${f(hx * .85)},6 ${f(hx)},${f(hy * .45)} Q${f(hx * 1.08)},${f(hy * .62)} ${f(hx * .86)},${f(hy * .74)} Q${f(hx * .9)},${f(hy * .98)} ${f(hx * .66)},${f(hy * .94)} Q${f(hx * .6)},${f(hy * 1.12)} ${f(hx * .42)},${f(hy * 1.0)} Q${f(hx * .2)},${f(hy * 1.04)} 6,${f(hy * .7)} C-2,${f(hy * .4)} -2,22 0,8Z`
        : `M0,8 C20,4 ${f(hx * .85)},8 ${f(hx)},${f(hy * .5)} C${f(hx * 1.02)},${f(hy * .98)} ${f(hx * .6)},${f(hy * 1.12)} ${f(hx * .32)},${f(hy * 1.04)} C${f(hx * .12)},${f(hy * .98)} 4,${f(hy * .7)} 0,${f(hy * .4)} C-2,26 -2,14 0,8Z`;

    // motivos
    const foreM = [], hindM = [];
    const nF = rar === 'comum' ? 4 : rar === 'rara' ? 5 : 6, nH = rar === 'comum' ? 3 : rar === 'rara' ? 4 : 5;
    /* posiciona motivos sem que se toquem: sorteio com rejeição (distância mínima entre centros) */
    const spread = (n, sMin, sMax, region, mk) => {
      const placed = [];
      for (let i = 0; i < n; i++) {
        let best = null;
        for (let tr = 0; tr < 70; tr++) {
          const sz = sMax - (sMax - sMin) * (i / Math.max(1, n - 1)) * .6 - rnd() * 1.2, pt = region(rnd(), rnd());
          if (placed.every(q => Math.hypot(q.x - pt[0], q.y - pt[1]) >= (q.s + sz) * 1.3 + 2)) { best = { x: pt[0], y: pt[1], s: sz }; break; }
        }
        if (best) { placed.push(best); mk(best, i); }
      }
    };
    spread(nF, 6.2, 9.6, (u, v) => [fx * (.2 + u * .62), -ty * (.08 + v * .62)], (q, i) => foreM.push(motif(affA, q.x, q.y, q.s, rnd() * 360, PA)));
    spread(nH, 5.6, 8.2, (u, v) => [hx * (.24 + u * .56), 8 + hy * (.14 + v * .62)], (q, i) => hindM.push(motif(affB || affA, q.x, q.y, q.s, rnd() * 360, PB)));
    // nervuras e pontos de margem
    const veins = (n, len, y0, ang0, ang1) => { let p = ''; for (let i = 0; i < n; i++) { const a = (ang0 + (ang1 - ang0) * i / (n - 1)) * Math.PI / 180; p += `M2,${y0} Q${f(Math.cos(a) * len * .5)},${f(y0 + Math.sin(a) * len * .35)} ${f(Math.cos(a) * len)},${f(y0 + Math.sin(a) * len * .8)}`; } return p; };
    const veinF = veins(7, fx * .98, 0, -66, 12), veinH = veins(6, hx * .95, 8, 8, 72);
    const dots = (n, rx, ry, a0, a1, y0) => { let o = ''; for (let i = 0; i < n; i++) { const a = (a0 + (a1 - a0) * (i + .5) / n) * Math.PI / 180; o += `<circle cx="${f(Math.cos(a) * rx)}" cy="${f(y0 + Math.sin(a) * ry)}" r="${f(1.1 + rnd() * 1.1)}" fill="${INK}" fill-opacity=".55"/>`; } return o; };
    const dotsF = dots(7, fx * .93, ty * 1.05, -56, 6, 0), dotsH = dots(5, hx * .9, hy * .95, 10, 70, 8);
    const gold = (rar === 'rara' || rar === 'exotica' || rar === 'mitica') ? `<g fill="#b58a3c" fill-opacity=".85">${dotsF.replace(/fill="[^"]+" fill-opacity="[^"]+"/g, '').replace(/<circle /g, '<circle fill="#c99a3f" ')}</g>` : '';
    // pigmento
    const blots = (w, h, P) => { let o = ''; for (let i = 0; i < 4; i++) o += `<circle cx="${f(rnd() * w)}" cy="${f(rnd() * h)}" r="${f(8 + rnd() * 14)}" fill="${rnd() < .5 ? P.d : P.l}" fill-opacity="${f(.18 + rnd() * .2)}" filter="url(#soft)"/>`; return o; };
    const gradF = `<linearGradient id="${id}gf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${PA.l}"/><stop offset=".55" stop-color="${PA.m}"/><stop offset="1" stop-color="${PA.d}"/></linearGradient>`;
    const gradH = `<linearGradient id="${id}gh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${PB.l}"/><stop offset=".55" stop-color="${PB.m}"/><stop offset="1" stop-color="${PB.d}"/></linearGradient>`;
    const wing = (side) => {
      const mir = side === 'L' ? `translate(116,80) scale(-1,1)` : `translate(124,80)`;
      return `<g transform="${mir}">
        <clipPath id="${id}cf${side}"><path d="${fore}"/></clipPath><clipPath id="${id}ch${side}"><path d="${hind}"/></clipPath>
        <g filter="url(#aq)"><path d="${hind}" fill="url(#${id}gh)" fill-opacity=".9"/><g clip-path="url(#${id}ch${side})">${blots(hx, hy, PB)}<path d="${hind}" fill="none" stroke="${PB.d}" stroke-width="7" stroke-opacity=".38"/></g>
        <path d="${fore}" fill="url(#${id}gf)" fill-opacity=".92"/><g clip-path="url(#${id}cf${side})">${blots(fx, -ty, PA).replace(/cy="(-?[\d.]+)"/g, (m, v) => `cy="${f(-Math.abs(v) * .9)}"`)}<path d="${fore}" fill="none" stroke="${PA.d}" stroke-width="7" stroke-opacity=".38"/></g></g>
        <g clip-path="url(#${id}ch${side})">${hindM.join('')}<path d="${veinH}" fill="none" stroke="${INK}" stroke-width=".6" stroke-opacity=".45"/>${dotsH}</g>
        <g clip-path="url(#${id}cf${side})">${foreM.join('')}<path d="${veinF}" fill="none" stroke="${INK}" stroke-width=".6" stroke-opacity=".45"/>${dotsF}${gold}</g>
        <g filter="url(#ink)" fill="none" stroke="${INK}" stroke-width="1.35" stroke-linejoin="round"><path d="${hind}"/><path d="${fore}"/></g></g>`;
    };
    const body = `<g filter="url(#ink)"><ellipse cx="120" cy="124" rx="5" ry="30" fill="#3d4358" stroke="${INK}" stroke-width="1.2"/><path d="M115.5,108h9M115,116h10M115.5,124h9M116,132h8M117,140h6" stroke="${INK}" stroke-opacity=".5" stroke-width=".8"/>
      <ellipse cx="120" cy="88" rx="7" ry="16" fill="#4a5470" stroke="${INK}" stroke-width="1.2"/><circle cx="120" cy="68" r="7.2" fill="#56627f" stroke="${INK}" stroke-width="1.2"/>
      <circle cx="117.4" cy="67" r="1.8" fill="#e9dcae" stroke="${INK}" stroke-width=".7"/><circle cx="122.6" cy="67" r="1.8" fill="#e9dcae" stroke="${INK}" stroke-width=".7"/><circle cx="117.4" cy="67" r=".7" fill="${INK}"/><circle cx="122.6" cy="67" r=".7" fill="${INK}"/>
      <path d="M118,62 C112,46 106,42 104,34 q-2,-6 3,-6 q4,1 2,5 M122,62 C128,46 134,42 136,34 q2,-6 -3,-6 q-4,1 -2,5" fill="none" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/></g>`;
    const aura = rar === 'mitica' ? `<circle cx="120" cy="90" r="98" fill="none" stroke="#c99a3f" stroke-opacity=".5" stroke-dasharray="2 5"/><circle cx="120" cy="90" r="108" fill="none" stroke="#c99a3f" stroke-opacity=".25"/>` : '';
    return `<svg class="bf" viewBox="0 0 240 190" role="img" aria-label="${card.name}" xmlns="http://www.w3.org/2000/svg"><defs>${gradF}${gradH}</defs>${aura}${wing('L')}${wing('R')}${body}</svg>`;
  };

  /* Crisálida mítica: casulo luminoso suspenso, com órbitas e fagulhas. opt.kind = 'sazonal' | 'comum'; opt.season = 0..3 (só sazonal) */
  const SZ = [
    { l: '#fde6ee', m: '#e58bb0', d: '#4f8f4a', n: 'Primavera' },
    { l: '#fff3b8', m: '#f0b92e', d: '#c46d14', n: 'Verão' },
    { l: '#f9cf96', m: '#d9742a', d: '#8a3a1c', n: 'Outono' },
    { l: '#eaf6ff', m: '#8ec3ea', d: '#3a6a9c', n: 'Inverno' }
  ];
  PNP.art.SZ = SZ;
  PNP.art.chrysalis = function (opt) {
    opt = opt || {}; const id = 'k' + (++UID), saz = opt.kind === 'sazonal', C = saz ? SZ[opt.season | 0] : { l: '#e6d6f4', m: '#8a5fb8', d: '#3f2560' };
    const star = (x, y, r, d) => `<path class="tw" style="animation-delay:${d}s" d="M${x},${y - r}L${x + r * .28},${y - r * .28}L${x + r},${y}L${x + r * .28},${y + r * .28}L${x},${y + r}L${x - r * .28},${y + r * .28}L${x - r},${y}L${x - r * .28},${y - r * .28}Z" fill="#fffbe0" stroke="${C.m}" stroke-width=".6"/>`;
    let orb = '';
    const N = 7;
    for (let i = 0; i < N; i++) {
      const a = i / N * 6.2832, ox = 120 + Math.cos(a) * 74, oy = 104 + Math.sin(a) * 34;
      if (!saz) orb += star(f(ox), f(oy), 3.6 + (i % 2) * 1.6, i * .3);
      else if (opt.season === 0) orb += `<ellipse transform="rotate(${f(a * 57.3)} ${f(ox)} ${f(oy)})" cx="${f(ox)}" cy="${f(oy)}" rx="5.6" ry="3.2" fill="${C.l}" stroke="${C.m}" stroke-width=".9"/><circle cx="${f(ox)}" cy="${f(oy)}" r="1" fill="#e0a93c"/>`;
      else if (opt.season === 1) orb += star(f(ox), f(oy), 4.6, i * .25) + `<circle cx="${f(ox)}" cy="${f(oy)}" r="7" fill="${C.m}" fill-opacity=".22"/>`;
      else if (opt.season === 2) orb += `<path transform="rotate(${f(a * 57.3 + 40)} ${f(ox)} ${f(oy)})" d="M${f(ox - 6)},${f(oy)} Q${f(ox)},${f(oy - 6)} ${f(ox + 6)},${f(oy)} Q${f(ox)},${f(oy + 6)} ${f(ox - 6)},${f(oy)}Z" fill="${i % 2 ? '#c4571f' : '#e0922f'}" stroke="${INK}" stroke-width=".6" stroke-opacity=".6"/>`;
      else orb += `<g transform="translate(${f(ox)} ${f(oy)}) rotate(${f(a * 57.3)})" stroke="#fff" stroke-width="1.1" stroke-linecap="round"><path d="M-5.5,0H5.5M0,-5.5V5.5M-3.9,-3.9L3.9,3.9M-3.9,3.9L3.9,-3.9" stroke="${C.m}" stroke-width="2.2" stroke-opacity=".6"/><path d="M-5.5,0H5.5M0,-5.5V5.5M-3.9,-3.9L3.9,3.9M-3.9,3.9L3.9,-3.9"/></g>`;
    }
    // símbolo da estação gravado no casulo
    const emb = !saz ? `<circle cx="120" cy="100" r="6" fill="none" stroke="#fffbe0" stroke-width="1.2"/><path d="M120,92V108M112,100H128" stroke="#fffbe0" stroke-width="1" stroke-opacity=".8"/>`
      : opt.season === 0 ? `<g fill="#fffbe0" fill-opacity=".9" stroke="${C.d}" stroke-width=".6">${[0, 1, 2, 3, 4].map(i => `<ellipse cx="120" cy="92" rx="3.2" ry="5.6" transform="rotate(${i * 72} 120 100)"/>`).join('')}<circle cx="120" cy="100" r="2.6" fill="#e0a93c"/></g>`
      : opt.season === 1 ? `<g stroke="#fffbe0" stroke-width="1.5" stroke-linecap="round">${Array.from({ length: 8 }, (_, i) => `<path d="M120,${f(100 - 5)}V${f(100 - 11)}" transform="rotate(${i * 45} 120 100)"/>`).join('')}</g><circle cx="120" cy="100" r="4.2" fill="#fffbe0"/>`
      : opt.season === 2 ? `<path d="M120,90 Q128,98 120,112 Q112,98 120,90Z" fill="#fffbe0" fill-opacity=".9" stroke="${C.d}" stroke-width=".7"/><path d="M120,92V114" stroke="${C.d}" stroke-width=".8"/>`
      : `<g stroke="#fffbe0" stroke-width="1.4" stroke-linecap="round"><path d="M120,91V109M112.2,95.5L127.8,104.5M112.2,104.5L127.8,95.5"/></g>`;
    // ramo e folhas no alto
    const twig = `<path d="M54,22 C84,12 108,16 120,26 C134,16 160,12 188,24" fill="none" stroke="#5a4a32" stroke-width="3" stroke-linecap="round"/>` + [[70, 17, -30], [96, 14, 10], [150, 14, 170], [176, 19, 200]].map(([x, y, a], i) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0,0 Q9,-7 18,0 Q9,7 0,0Z" fill="${saz ? (opt.season === 2 ? ['#c4571f', '#e0922f'][i % 2] : opt.season === 3 ? '#4a7a68' : '#7fae6c') : '#7a5fa8'}" fill-opacity=".85" stroke="${INK}" stroke-width=".6" stroke-opacity=".6"/>`).join('');
    return `<svg class="bf chr" viewBox="22 8 196 176" aria-label="Crisálida${saz ? ' sazonal, desabrocha em ' + C.n : ' mítica'}" xmlns="http://www.w3.org/2000/svg"><defs>
      <radialGradient id="${id}a" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".3" stop-color="${C.l}" stop-opacity=".85"/><stop offset=".62" stop-color="${C.m}" stop-opacity=".5"/><stop offset="1" stop-color="${C.m}" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset=".35" stop-color="${C.l}"/><stop offset=".7" stop-color="${C.m}"/><stop offset="1" stop-color="${C.d}"/></linearGradient>
      <radialGradient id="${id}c" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="${C.l}" stop-opacity="0"/></radialGradient></defs>
      <g class="rays" opacity=".5">${Array.from({ length: 14 }, (_, i) => `<path d="M120,104 L${f(120 + Math.cos(i * .4488) * 118 - Math.sin(i * .4488) * 5)},${f(104 + Math.sin(i * .4488) * 118 + Math.cos(i * .4488) * 5)} L${f(120 + Math.cos(i * .4488) * 118 + Math.sin(i * .4488) * 5)},${f(104 + Math.sin(i * .4488) * 118 - Math.cos(i * .4488) * 5)}Z" fill="${i % 2 ? C.l : C.m}" fill-opacity=".38"/>`).join('')}</g>
      <ellipse class="aura" cx="120" cy="104" rx="104" ry="84" fill="url(#${id}a)"/>
      <g class="orbit"><ellipse cx="120" cy="104" rx="74" ry="34" fill="none" stroke="${C.m}" stroke-opacity=".6" stroke-dasharray="2 4" stroke-width="1"/>${orb}</g>
      <ellipse cx="120" cy="104" rx="92" ry="46" fill="none" stroke="#c99a3f" stroke-opacity=".35" stroke-width=".8" stroke-dasharray="1 6" transform="rotate(-18 120 104)"/>
      ${twig}
      <g filter="url(#ink)"><path d="M120,26V48" stroke="${INK}" stroke-width="1.2"/><path d="M120,44 C88,60 83,112 103,152 C111,170 129,170 137,152 C157,112 152,60 120,44Z" fill="url(#${id}s)" fill-opacity=".95" stroke="${INK}" stroke-width="1.5"/>
      <path d="M96,72C112,79 128,79 144,72M91,94C110,103 130,103 149,94M93,116C112,125 128,125 147,116M99,138C113,145 127,145 141,138" fill="none" stroke="${INK}" stroke-opacity=".45" stroke-width="1"/>
      <path d="M109,66 C103,92 105,124 113,150" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3.2" stroke-linecap="round"/></g>
      <ellipse class="core" cx="120" cy="104" rx="19" ry="30" fill="url(#${id}c)"/>
      <path d="M120,118 C108,112 104,98 112,92 M120,118 C132,112 136,98 128,92" fill="none" stroke="${INK}" stroke-opacity=".28" stroke-width="1.2" stroke-linecap="round"/>
      ${emb}
      ${star(66, 56, 4.2, .1)}${star(176, 66, 3.6, .9)}${star(58, 134, 3.2, 1.4)}${star(184, 138, 4.4, .5)}</svg>`;
  };
  /* ---------- glifos pequenos ---------- */
  PNP.art.affIcon = function (aff, px) {
    const P = PAL[aff] || PAL.Arcano, s = px || 18;
    return `<svg class="gl" width="${s}" height="${s}" viewBox="-12 -12 24 24" aria-label="${aff}">${motif(aff, 0, 0, 8.4, 0, P).replace(/stroke-width="[\d.]+"/g, m => m)}</svg>`;
  };
  /* emblema da estação: 0 primavera (flor), 1 verão (sol), 2 outono (folha), 3 inverno (floco) */
  PNP.art.seasonIcon = function (season, px, variant) {
    const s = px || 40, st = `stroke="${INK}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"`;
    const g = [
      `<path d="M12 21V13" ${st} fill="none"/><path d="M12 18c-3-.2-5-1.6-5.6-4 3 0 5 1.2 5.6 4zM12 17c3-.2 5-1.6 5.6-4-3 0-5 1.2-5.6 4z" fill="#7fae6c" ${st}/>` + [0, 1, 2, 3, 4].map(i => `<ellipse cx="12" cy="5.8" rx="2.6" ry="4" transform="rotate(${i * 72} 12 10)" fill="#f6c9d8" ${st}/>`).join('') + `<circle cx="12" cy="10" r="2.4" fill="#e3b24a" ${st}/>`,
      `<g ${st} fill="none">${Array.from({ length: 12 }, (_, i) => `<path d="M12 2.2V5" transform="rotate(${i * 30} 12 12)"/>`).join('')}</g><circle cx="12" cy="12" r="5.6" fill="#f0b92e" ${st}/><circle cx="10.4" cy="10.4" r="1.7" fill="#fff3b0" fill-opacity=".85"/>`,
      `<path d="M12 21.5C5.5 19 3.6 11.8 6 5.4c1.8 1.6 4.2 1.2 6-1.4 1.8 2.6 4.2 3 6 1.4 2.4 6.4.5 13.6-6 16.1z" fill="#d9742a" ${st}/><path d="M12 22V9M12 15l-4-3M12 12.5l4-3M12 18l-3-2M12 17l3-2" fill="none" stroke="#7a2f0f" stroke-width=".9" stroke-linecap="round"/>`,
      `<g stroke="#3a6a9c" stroke-width="1.9" stroke-linecap="round" fill="none">${[0, 60, 120].map(a => `<path d="M12 2.5V21.5M9.6 4.6L12 6.4 14.4 4.6M9.6 19.4L12 17.6 14.4 19.4" transform="rotate(${a} 12 12)"/>`).join('')}</g><g stroke="#cfe8fb" stroke-width=".7" stroke-linecap="round" fill="none">${[0, 60, 120].map(a => `<path d="M12 2.5V21.5" transform="rotate(${a} 12 12)"/>`).join('')}</g><circle cx="12" cy="12" r="1.8" fill="#eaf6ff" stroke="#3a6a9c" stroke-width=".8"/>`,
      `<circle cx="12" cy="12" r="10" fill="#8e231d" ${st}/><circle cx="12" cy="12" r="8.2" fill="none" stroke="#e8b84a" stroke-width="1.1"/><polygon points="${Array.from({ length: 16 }, (_, i) => { const r = i % 2 ? 2.6 : 7, a = i * .3927 - 1.5708; return f(12 + Math.cos(a) * r) + ',' + f(12 + Math.sin(a) * r); }).join(' ')}" fill="#f4c85a" stroke="#7a4a08" stroke-width=".6" stroke-linejoin="round"/><circle cx="12" cy="12" r="1.7" fill="#fff3b0"/>`
    ];
    if (season === 4 && variant === 'sombrio') g[4] = `<circle cx="12" cy="12" r="10" fill="#1a1426" ${st}/><g stroke="#cfc8e6" stroke-width=".9" stroke-linecap="round" stroke-opacity=".85">${Array.from({ length: 12 }, (_, i) => `<path d="M12 3.2V5.2" transform="rotate(${i * 30} 12 12)"/>`).join('')}</g><circle cx="12" cy="12" r="6.2" fill="#0b0813" stroke="#e8e2ff" stroke-width="1.3"/><path d="M7.4 9.4A5.4 5.4 0 0 1 14.6 7" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>`;
    return `<svg class="gl" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${g[season | 0] || ''}</svg>`;
  };
  /* decoração do cabeçalho conforme a estação (só nas bordas, sem cobrir o texto) */
  PNP.art.headerDeco = function (season, variant) {
    const SB = season === 4 && variant === 'sombrio';
    const r = PNP.rng(500 + season * 31), W = 1100, H = 236; let o = '';
    const blade = (x, h, col) => { const lean = (r() - .5) * 14; return `<path d="M${f(x)},${H} Q${f(x + lean * .5)},${f(H - h * .55)} ${f(x + lean)},${f(H - h)} Q${f(x + lean * .5 + 3)},${f(H - h * .5)} ${f(x + 4.5)},${H}Z" fill="${col}"/>`; };
    const flower = (x, y, rr, c, mid) => { let q = ''; for (let i = 0; i < 5; i++) { const a = i * 1.2566; q += `<ellipse cx="${f(x + Math.cos(a) * rr * .8)}" cy="${f(y + Math.sin(a) * rr * .8)}" rx="${f(rr * .62)}" ry="${f(rr * .4)}" transform="rotate(${f(a * 57.3)} ${f(x + Math.cos(a) * rr * .8)} ${f(y + Math.sin(a) * rr * .8)})" fill="${c}" stroke="${INK}" stroke-width=".4" stroke-opacity=".5"/>`; } return q + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr * .38)}" fill="${mid}"/>`; };
    const leafD = (x, y, sz, a, c) => `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})" d="M0,0 Q${f(sz * .5)},${f(-sz * .55)} ${f(sz)},0 Q${f(sz * .5)},${f(sz * .55)} 0,0Z" fill="${c}" stroke="${INK}" stroke-width=".5" stroke-opacity=".5"/>`;
    let parts = '';
    if (season === 1) {                       // verão: grama alta e floreiras douradas
      const gs = ['#5f9a4a', '#7fb35a', '#4a8040', '#9bc46a'];
      for (let x = 0; x < W; x += 6.5) o += blade(x + r() * 4, 16 + r() * 30 * (.5 + Math.abs(Math.sin(x / 90))), gs[(r() * 4) | 0]);
      for (let i = 0; i < 9; i++) { const x = 40 + r() * (W - 80), h = 38 + r() * 26; o += `<path d="M${f(x)},${H}V${f(H - h)}" stroke="#4a8040" stroke-width="1.4"/>` + flower(x, H - h, 4.5 + r() * 2, '#fff3b0', '#e0a020'); }
      parts = Array.from({ length: 5 }, (_, i) => `<i class="hp glint" style="left:${(10 + r() * 80) | 0}%;top:${(8 + r() * 40) | 0}%;animation-delay:${f(r() * 4)}s"></i>`).join('');
    } else if (season === 0) {                // primavera: brotos, flores e folhinhas
      const gs = ['#8fc274', '#6fae5c', '#a6d28a'];
      for (let x = 0; x < W; x += 9) o += blade(x + r() * 5, 8 + r() * 16, gs[(r() * 3) | 0]);
      const cols = ['#f6c9d8', '#fff', '#d9c4ee', '#fbe38a', '#f4a6c0'];
      for (let i = 0; i < 26; i++) { const x = 12 + r() * (W - 24), h = 14 + r() * 34; o += `<path d="M${f(x)},${H}Q${f(x + 3)},${f(H - h * .5)} ${f(x)},${f(H - h)}" stroke="#5f9a4a" stroke-width="1.2" fill="none"/>` + leafD(x, H - h * .45, 8, -30 + r() * 20, '#7fae6c') + flower(x, H - h, 3.2 + r() * 2.2, cols[(r() * 5) | 0], '#e3b24a'); }
      const vine = (sx) => { let v = `<path d="M${sx},0 C${sx + 30 * (sx ? -1 : 1)},40 ${sx + 10 * (sx ? -1 : 1)},80 ${sx + 50 * (sx ? -1 : 1)},120" stroke="#5f9a4a" stroke-width="1.6" fill="none"/>`; for (let i = 0; i < 6; i++) { const t = i / 5, x = sx + (sx ? -1 : 1) * (t * 46 + Math.sin(t * 6) * 8), y = t * 112; v += leafD(x, y, 12, 30 + i * 40 + (sx ? 90 : 0), '#8fc274') + (i % 2 ? flower(x + 5, y + 4, 4, cols[i % 5], '#e3b24a') : ''); } return v; };
      o += vine(10) + vine(W - 10);
      parts = Array.from({ length: 6 }, () => `<i class="hp petal" style="left:${(5 + r() * 90) | 0}%;animation-delay:${f(r() * 9)}s;animation-duration:${f(9 + r() * 6)}s"></i>`).join('');
    } else if (season === 2) {                // outono: folhas caídas e um ramo
      const cols = ['#b4541f', '#cc7a2a', '#9a3a1c', '#d9a23a', '#a8461c'];
      for (let i = 0; i < 70; i++) o += leafD(r() * W, H - 2 - r() * 20, 9 + r() * 9, r() * 360, cols[(r() * 5) | 0]);
      o += `<path d="M${W - 470},4 C${W - 540},16 ${W - 600},10 ${W - 700},30" stroke="#5a4a32" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      for (let i = 0; i < 9; i++) { const t = i / 8; o += leafD(W - 470 - t * 230, 6 + t * 22 + (i % 2 ? 6 : -2), 16 + r() * 8, 60 + r() * 120 + (i % 2 ? 90 : 0), cols[(r() * 5) | 0]); }
      parts = Array.from({ length: 8 }, (_, i) => `<i class="hp leaf" style="left:${(4 + r() * 90) | 0}%;--lc:${cols[i % 5]};animation-delay:${f(r() * 10)}s;animation-duration:${f(8 + r() * 6)}s"></i>`).join('');
    } else if (season === 4) {                // Ah-Rimã: Rubedo final, ouro e carmim, brasas
      const gold = SB ? '#b9b4d6' : '#d9a93f', crim = SB ? '#6a4aa8' : '#9a2a22';
      o += `<rect x="6" y="6" width="${W - 12}" height="${H - 12}" rx="5" fill="none" stroke="${gold}" stroke-width="1.6" stroke-opacity=".85"/><rect x="12" y="12" width="${W - 24}" height="${H - 24}" rx="3" fill="none" stroke="${crim}" stroke-width="1" stroke-opacity=".55" stroke-dasharray="2 5"/>`;
      const flour = (x, y, sx, sy) => `<g transform="translate(${x} ${y}) scale(${sx} ${sy})" fill="none" stroke="${gold}" stroke-width="1.5" stroke-linecap="round"><path d="M0,0 H46 M0,0 V46 M10,10 H34 Q44,10 44,20 Q44,30 34,30 Q26,30 26,22 Q26,18 31,18"/><circle cx="52" cy="0" r="2.2" fill="${gold}"/><circle cx="0" cy="52" r="2.2" fill="${gold}"/></g>`;
      o += flour(8, 8, 1, 1) + flour(W - 8, 8, -1, 1) + flour(8, H - 8, 1, -1) + flour(W - 8, H - 8, -1, -1);
      for (let i = 0; i < 46; i++) { const x = r() * W, y = H - 6 - r() * 26; o += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(.8 + r() * 2)}" fill="${SB ? (r() < .5 ? '#d9d0ff' : '#7a5cd6') : (r() < .5 ? '#ffb347' : '#e5522f')}" fill-opacity="${f(.5 + r() * .5)}"/>`; }
      parts = Array.from({ length: 16 }, (_, i) => `<i class="hp ember" style="left:${(3 + r() * 94) | 0}%;animation-delay:${f(r() * 8)}s;animation-duration:${f(5 + r() * 5)}s;--ec:${SB ? (i % 3 ? '#d9d0ff' : '#8a6ad6') : (i % 3 ? '#ffb347' : '#ff5a36')}"></i>`).join('');
    } else {                                  // inverno: gelo nas bordas, pingentes e neve acumulada
      for (let x = 0; x < W; x += 22) { const h = 10 + r() * 36 * (.4 + Math.abs(Math.cos(x / 120))); o += `<path d="M${f(x)},0 L${f(x + 22)},0 L${f(x + 11)},${f(h)}Z" fill="#e3f3ff" fill-opacity=".92" stroke="#9fc4e6" stroke-width=".7"/>`; }
      let snow = `M0,${H}`; for (let x = 0; x <= W; x += 22) snow += ` Q${x + 11},${f(H - 14 - r() * 12)} ${x + 22},${H - 6 - ((r() * 6) | 0)}`; o += `<path d="${snow} V${H}Z" fill="#fff" fill-opacity=".95" stroke="#b9d7ee" stroke-width=".8"/>`;
      const crys = (cx, cy, sx) => { let c = ''; for (let i = 0; i < 6; i++) c += `<path d="M${cx},${cy}L${f(cx + sx * (30 + (i % 2) * 12))},${f(cy + 20 + i * 16)}M${cx},${cy}L${f(cx + sx * (14 + i * 5))},${f(cy + 40 + i * 12)}" stroke="#bfe0f8" stroke-width="${i % 2 ? .8 : 1.2}" fill="none" stroke-opacity=".85"/>`; return c; };
      o += crys(0, 0, 1) + crys(W, 0, -1);
      parts = Array.from({ length: 10 }, () => `<i class="hp snow" style="left:${(3 + r() * 94) | 0}%;animation-delay:${f(r() * 9)}s;animation-duration:${f(7 + r() * 6)}s"></i>`).join('');
    }
    return `<div class="hdeco hd-${season}${SB ? ' sb' : ''}" aria-hidden="true"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice">${o}</svg>${parts}</div>`;
  };
  PNP.art.perIcon = function (p, px) {
    const s = px || 16, sun = `<circle cx="8" cy="8" r="3.4" fill="#e0b23c" stroke="${INK}" stroke-width=".8"/><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4" stroke="${INK}" stroke-width=".9" stroke-linecap="round"/>`;
    const moon = `<path d="M11.5 10.5A5 5 0 0 1 6 3a5.6 5.6 0 1 0 5.5 7.5z" fill="#dfe6f3" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"/>`;
    if (p === 'dia') return `<svg class="gl" width="${s}" height="${s}" viewBox="0 0 16 16">${sun}</svg>`;
    if (p === 'noite') return `<svg class="gl" width="${s}" height="${s}" viewBox="0 0 16 16">${moon}</svg>`;
    return `<svg class="gl" width="${s * 1.9}" height="${s}" viewBox="0 0 32 16"><g transform="translate(-2 0) scale(.95)">${sun}</g><g transform="translate(16 0)">${moon}</g></svg>`;
  };
  PNP.art.resIcon = function (k, px) {
    const s = px || 22, st = `stroke="${INK}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"`;
    const g = {
      E: `<path d="M9 3h6M10 3v5L5 18a2.4 2.4 0 0 0 2.2 3.4h9.6A2.4 2.4 0 0 0 19 18l-5-10V3" fill="#f2df8c" fill-opacity=".8" ${st}/><path d="M11.5 11.5l-1.6 3.2h2.4l-1.2 3" fill="none" stroke="#8a6c10" stroke-width="1.3"/>`,
      I: `<circle cx="9" cy="15" r="4.6" fill="#c0453a" fill-opacity=".85" ${st}/><circle cx="16" cy="13" r="3.8" fill="#9a2f2f" fill-opacity=".85" ${st}/><path d="M9 10.4C9 7 11 5.4 13 4.6M16 9.2c0-2 1-3.4 2.6-4.2" fill="none" ${st}/><path d="M13 4.6c2-1.8 4.4-1.2 4.4-1.2s-.4 2.6-2.6 3.2" fill="#4c8a5a" ${st}/>`,
      M: `<path d="M12 2.5l6 5-2 11.5H8L6 7.5z" fill="#a2c8e2" fill-opacity=".8" ${st}/><path d="M6 7.5h12M12 2.5l-2 5 2 11.5M12 2.5l2 5-2 11.5" fill="none" stroke="${INK}" stroke-width=".7"/><path d="M4 21.5h16" ${st}/>`,
      P: `<circle cx="12" cy="12" r="2.6" fill="#d1a928" ${st}/>` + [0, 1, 2, 3, 4].map(i => { const a = i * 1.2566 - 1.57; return `<ellipse cx="${f(12 + Math.cos(a) * 5.6)}" cy="${f(12 + Math.sin(a) * 5.6)}" rx="3.2" ry="2.2" transform="rotate(${f(a * 57.3)} ${f(12 + Math.cos(a) * 5.6)} ${f(12 + Math.sin(a) * 5.6)})" fill="#f3b6c0" fill-opacity=".9" ${st}/>`; }).join('') + `<circle cx="12" cy="12" r="1" fill="#8a6c10"/>`,
      Q: `<defs><linearGradient id="qg2" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset=".45" stop-color="#d9a640"/><stop offset="1" stop-color="#7a4fa0"/></linearGradient></defs><g class="qsp" fill="#fff3b0" stroke="#7a4fa0" stroke-width=".45" stroke-linejoin="round"><path d="M20.4,3.2l.7,1.5 1.5.7-1.5.7-.7 1.5-.7-1.5-1.5-.7 1.5-.7z"/><path d="M3.6,7.2l.5,1.1 1.1.5-1.1.5-.5 1.1-.5-1.1-1.1-.5 1.1-.5z"/><path d="M20.2,17.6l.5 1.1 1.1.5-1.1.5-.5 1.1-.5-1.1-1.1-.5 1.1-.5z"/><path d="M4.4,19l.4.9.9.4-.9.4-.4.9-.4-.9-.9-.4.9-.4z"/></g><path d="M12 2.6C12 2.6 5.6 10 5.6 14.4a6.4 6.4 0 0 0 12.8 0C18.4 10 12 2.6 12 2.6z" fill="url(#qg2)" ${st}/><path d="M12 2.6L9.2 13.2 12 20.8 14.8 13.2zM5.6 14.4L9.2 13.2h5.6l3.6 1.2" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".6"/><ellipse cx="9.4" cy="10.6" rx="1.3" ry="2.6" transform="rotate(25 9.4 10.6)" fill="#fff" fill-opacity=".75"/>`,
    };
    return `<svg class="gl res-${k}" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${g[k] || ''}</svg>`;
  };

  /* ---------- rabisco decorativo (sem texto legível) ---------- */
  PNP.art.scribble = function (w, h, seed, col) {
    const r = PNP.rng(seed | 0); let d = `M2,${f(h * .6)}`; let x = 2;
    while (x < w - 6) { const dx = 4 + r() * 6; d += ` q${f(dx * .4)},${f((r() - .5) * h * 1.2)} ${f(dx)},${f((r() - .5) * h * .5)}`; x += dx; }
    let d2 = ''; if (w > 40) { let x2 = 2, y2 = h * .95; d2 = `M2,${f(y2)}`; while (x2 < w * .55) { const dx = 3 + r() * 5; d2 += ` q${f(dx * .4)},${f((r() - .5) * h * .9)} ${f(dx)},0`; x2 += dx; } }
    return `<svg class="scr" width="${w}" height="${h + 6}" viewBox="0 0 ${w} ${h + 6}" aria-hidden="true"><path d="${d}" fill="none" stroke="${col || '#6b5336'}" stroke-width="1" stroke-opacity=".6" stroke-linecap="round"/><path d="${d2}" fill="none" stroke="${col || '#6b5336'}" stroke-width=".9" stroke-opacity=".45" stroke-linecap="round"/></svg>`;
  };

  /* ---------- ramos botânicos das estações (cantos das páginas) ---------- */
  function leaf(x, y, s, a, c, o) { return `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})" d="M0,0 Q${f(s * .5)},${f(-s * .55)} ${f(s)},0 Q${f(s * .5)},${f(s * .55)} 0,0Z" fill="${c}" fill-opacity="${o || .8}" stroke="${INK}" stroke-width=".7" stroke-opacity=".6"/>`; }
  function flower(x, y, r, n, c, mid) { let p = ''; for (let i = 0; i < n; i++) { const a = i * 6.2832 / n; p += `<ellipse cx="${f(x + Math.cos(a) * r * .8)}" cy="${f(y + Math.sin(a) * r * .8)}" rx="${f(r * .62)}" ry="${f(r * .38)}" transform="rotate(${f(a * 57.3)} ${f(x + Math.cos(a) * r * .8)} ${f(y + Math.sin(a) * r * .8)})" fill="${c}" fill-opacity=".88" stroke="${INK}" stroke-width=".6" stroke-opacity=".6"/>`; } return p + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * .28)}" fill="${mid}" stroke="${INK}" stroke-width=".5"/>`; }
  PNP.art.corner = function (season, seed, variant) {
    const r = PNP.rng(1000 + season * 17 + (seed | 0)); let o = '';
    const stem = `<path d="M6,4 C60,10 110,40 150,96 S210,170 250,176" fill="none" stroke="#5a4a32" stroke-width="2.2" stroke-linecap="round"/>`;
    const pts = []; for (let i = 0; i < 12; i++) { const t = i / 11; pts.push([6 + t * 240 + (r() - .5) * 14, 4 + Math.pow(t, 1.5) * 172 + (r() - .5) * 18]); }
    if (season === 0) { pts.forEach((p, i) => { o += leaf(p[0], p[1], 20 + r() * 12, 40 + r() * 80 + (i % 2 ? 90 : 0), '#7fae6c'); if (i % 3 === 1) o += flower(p[0] + 10, p[1] + 8, 9 + r() * 4, 5, '#f6d4dc', '#e3b24a'); }); }
    else if (season === 1) { pts.forEach((p, i) => { if (i % 2) o += leaf(p[0], p[1], 24, 30 + r() * 100, '#b8a34c'); else { o += `<path d="M${f(p[0])},${f(p[1])} l0,-26" stroke="#8a6c10" stroke-width="1.2"/>`; for (let k = 0; k < 5; k++) o += leaf(p[0], p[1] - 6 - k * 4.4, 9, -60 + (k % 2) * 120, '#e0b23c', .9); } }); }
    else if (season === 2) { const cols = ['#b4541f', '#cc7a2a', '#9a3a1c', '#d9a23a']; pts.forEach((p, i) => { o += leaf(p[0], p[1], 20 + r() * 14, r() * 360, cols[i % 4], .85); }); }
    else if (season === 4) { const SBc = variant === 'sombrio', cols = SBc ? ['#3a2a5a', '#6a56a0', '#1f1830', '#b9b4d6'] : ['#a82f25', '#e0a93a', '#7a1f1a', '#f0c24f']; pts.forEach((p, i) => { o += leaf(p[0], p[1], 20 + r() * 12, r() * 360, cols[i % 4], .88); if (i % 2) o += `<circle cx="${f(p[0] + 7)}" cy="${f(p[1] + 5)}" r="3.4" fill="${SBc ? '#e8e2ff' : '#ffd35a'}" stroke="${INK}" stroke-width=".6"/><circle cx="${f(p[0] + 7)}" cy="${f(p[1] + 5)}" r="6.5" fill="${SBc ? '#8a6ad6' : '#ff9a2a'}" fill-opacity=".25"/>`; }); }
    else { pts.forEach((p, i) => { o += leaf(p[0], p[1], 22, 30 + (i % 2) * 120 + r() * 30, '#3f6a55', .85); if (i % 3 === 1) o += `<circle cx="${f(p[0] + 8)}" cy="${f(p[1] + 8)}" r="3.2" fill="#b8352f" stroke="${INK}" stroke-width=".6"/>`; o += `<circle cx="${f(p[0] + r() * 20)}" cy="${f(p[1] - r() * 12)}" r="${f(1 + r() * 1.6)}" fill="#fff" fill-opacity=".9"/>`; }); }
    return `<svg class="corner" viewBox="0 0 260 190" aria-hidden="true"><g filter="url(#ink)">${stem}${o}</g></svg>`;
  };
})(window.PNP);

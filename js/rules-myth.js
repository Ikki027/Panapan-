/* =====================================================================
 * rules-myth.js — Crisálidas, eclosão, míticas e habilidades.
 * Sazonal: capturada e guardada fechada; desabrocha na estação da cor (ou
 * no Ah-Rimã, ou com a Incubadora); ao desabrochar o jogador escolhe a
 * mítica entre as sazonais da mesa que ainda restam.
 * Comum: ao capturar, a carta é virada e a mítica já vai para o transporte.
 * Sazonal capturada na própria estação da cor: desabrocha na hora da captura (decisão do Henrique).
 * ===================================================================== */
(function (PNP) {
  'use strict';
  const G = () => PNP.G;

  PNP.hasInstalled = (p, name) => p.farm.some(row => row.some(c => c && c.name === name));

  /* Recebe cartas na base: Crisálidas sazonais ficam fechadas; o resto vai para a mão da base. */
  PNP.receive = function (p, cards) {
    for (const c of cards) { if (c.rar === 'crisalida') p.chrys.push(c); else p.base.push(c); }
    PNP.checkHatch(p);
  };
  /* Crisálidas fechadas cuja estação chegou passam para a fila de escolha. */
  PNP.checkHatch = function (p) {
    const s = PNP.seasonOf(G().round), keep = [];
    for (const c of p.chrys) {
      if (c.color === s || s === 4) { p.queue.push(c); PNP.log(`${p.name}: uma Crisálida sazonal desabrochou! Escolha a mítica.`); }
      else keep.push(c);
    }
    p.chrys = keep;
  };
  PNP.availableSazonais = () => G().myth.pool.sazonal.filter(n => !G().myth.taken.includes(n));
  PNP.chooseMyth = function (name) {
    const p = PNP.curPlayer();
    if (!p.queue.length) { PNP.toast('Nenhuma Crisálida desabrochando agora.'); return false; }
    if (!PNP.availableSazonais().includes(name)) { PNP.toast('Essa mítica não está mais disponível.'); return false; }
    const c = p.queue.shift(); G().myth.taken.push(name); p.myth++;
    if (c.viaCapture && p.cargo.length < G().cfg.cargo) { p.cargo.push(PNP.mythCard(name)); PNP.log(`${p.name} escolheu ${name}. A mítica foi para o transporte.`); }
    else { p.base.push(PNP.mythCard(name)); PNP.log(`${p.name} escolheu ${name}. A mítica foi para a base.`); } PNP.save(); return true;
  };
  PNP.useIncubator = function (idx) {
    const p = PNP.curPlayer();
    if (!PNP.hasItem(p, 'incubadora')) { PNP.toast('Você não tem Incubadora.'); return false; }
    const c = p.chrys[idx]; if (!c) { PNP.toast('Escolha uma Crisálida fechada.'); return false; }
    p.chrys.splice(idx, 1); p.queue.push(c); PNP.consumeItem(p, 'incubadora'); PNP.log(`${p.name} chocou uma Crisálida fora da estação.`); PNP.save(); return true;
  };
  /* No Ah-Rimã final: escolhe automaticamente a primeira sazonal disponível. */
  PNP.freeMythName = function () {
    const n = PNP.availableSazonais()[0]; if (n) G().myth.taken.push(n); return n || 'Mítica';
  };

  /* Habilidades. Automatizadas: Véspera, Sostária, Áurea, Dissolução (passivas) e Instância (teletransporte).
   * As demais: botão "registrar uso" que respeita o limite (por estação ou por partida); o efeito é aplicado à mão. */
  PNP.abilityState = function (p, name) {
    const m = PNP.MYTHS.find(x => x.name === name); if (!m || !m.once) return { can: false, why: 'Habilidade passiva.' };
    const key = m.once === 'estacao' ? PNP.seasonOf(G().round) : 'g';
    const last = p.used[name];
    if (m.once === 'estacao' && last === key) return { can: false, why: 'Já usada nesta estação.' };
    if (m.once === 'partida' && last) return { can: false, why: 'Já usada nesta partida.' };
    if (!PNP.hasInstalled(p, name)) return { can: false, why: 'A mítica precisa estar instalada na fazenda.' };
    return { can: true, key };
  };
  PNP.useAbility = function (name) {
    const p = PNP.curPlayer(), st = PNP.abilityState(p, name);
    if (!st.can) { PNP.toast(st.why); return false; }
    p.used[name] = st.key;
    if (name === 'Instância') { PNP.UI.mode = 'tele'; PNP.toast('Toque num espaço do campo para ir até lá sem custo.'); return true; }
    PNP.log(`${p.name} usou ${name}: ${PNP.MYTHS.find(m => m.name === name).text} (aplique o efeito à mão)`); PNP.save(); return true;
  };
  PNP.teleport = function (i) {
    const p = PNP.curPlayer(); p.pos = PNP.cellRC(i); PNP.log(`${p.name} usou Instância e foi direto ao espaço ${i + 1}.`); PNP.save(); return true;
  };
})(window.PNP);

/* =====================================================================
 * config.js — Parâmetros e dados centralizados do protótipo.
 * Tudo que é número de regra ou texto fixo mora aqui, para ajustar sem
 * mexer na lógica. Itens marcados [EXPERIMENTAL] são valores provisórios
 * que o manual ainda deixa em aberto.
 * ===================================================================== */
window.PNP = window.PNP || {};
(function (PNP) {
  'use strict';

  /* Afinidades, sufixos de nome (manual, seção 4) e chaves de cor/símbolo. */
  PNP.AFF = ['Brasa', 'Maré', 'Âmbar', 'Sopro', 'Seiva', 'Faísca'];
  PNP.SUFFIX = { Brasa: 'fira', Maré: 'aqua', Âmbar: 'lita', Sopro: 'zef', Seiva: 'flora', Faísca: 'zitra' };
  PNP.AFF_KEY = { Brasa: 'brasa', Maré: 'mare', Âmbar: 'ambar', Sopro: 'sopro', Seiva: 'seiva', Faísca: 'faisca' };

  /* Recursos acumuláveis. */
  PNP.RES = ['E', 'I', 'M', 'P'];
  PNP.RES_NAME = { E: 'Energia', I: 'Iscas Frutíferas', M: 'Minérios', P: 'Pólen' };
  PNP.RES_SHORT = { E: 'Energia', I: 'Isca', M: 'Minério', P: 'Pólen' };

  /* Calendário de Aster: 13 meses. */
  PNP.MONTHS = ['Mattiya', 'Ísana', 'Hief', 'Maresia', 'Anhangá', 'Ohirume', 'Rekh', 'Bacco', 'Mutwet', 'Marduva', 'Niod', 'Amon', 'Ah-Rimã'];
  PNP.SEASON_NAMES = ['Primavera', 'Verão', 'Outono', 'Inverno'];

  /* Característica fixa de cada estação (sempre visível). */
  PNP.SEASON_TRAIT = {
    0: 'Bônus sazonal: +1 de produção de Pólen.',
    1: 'Superaquecimento: sem Resfriamento suficiente (Maré e Sopro), perde parte do estoque no fim de cada rodada. Bônus: +1 Energia para quem já produz Energia.',
    2: 'Bônus sazonal: +1 Minério para quem já produz Minérios.',
    3: 'A produção cai pela metade (arredondando para baixo), salvo com Aquecimento suficiente (Brasa e Sopro).',
    4: 'Ah-Rimã: última coleta sem bônus de estação, campo com as sobras das camadas e libertações finais.'
  };

  /* Parâmetros padrão. A interface permite alterar todos antes de começar. */
  PNP.DEFAULTS = {
    players: 4,                                 // versão principal: 4 jogadores; aceita 2 a 4
    seed: 0,                                    // 0 = aleatória
    seasonLengths: [3, 3, 3, 3],                // manual: 4 estações de 3 rodadas + Ah-Rimã (13 rodadas). A lista de especificação cita inverno com 4; decisão: manual.
    storage: { E: 15, I: 10, M: 10, P: 10 },    // limites de estoque (decisão: Energia 15, demais 10)
    start: { E: 5, I: 2, M: 0, P: 2 },          // [EXPERIMENTAL] Energia 5 e Minérios 0 vêm do manual; Isca e Pólen iniciais são provisórios
    cargo: 3,                                   // capacidade do transporte (manual)
    gardenPollen: 1,                            // produção natural do jardim (manual)
    heatNeed: 3,                                // [EXPERIMENTAL] Aquecimento que protege do inverno
    coolNeed: 4,                                // [EXPERIMENTAL] Resfriamento necessário no verão
    summerLossPct: 25,                          // [EXPERIMENTAL] parcela do estoque perdida no verão sem resfriamento
    transportRounds: 1,                         // o retorno à base leva uma rodada (manual)
    transportCost: 1,                           // Energia ou Minério por borboleta transportada (manual)
    boxPerLayer: 5,                             // cartas devolvidas à caixa por camada (manual)
    fieldCols: 4, fieldRows: 3,                 // campo 4 x 3
    terrainBonus: 1                             // [EXPERIMENTAL] bônus fixo dos terrenos da fileira de expansão
  };

  /* Terrenos especiais da fileira de expansão [EXPERIMENTAL]:
   * cada terreno dá +terrainBonus do recurso indicado à borboleta instalada nele. */
  PNP.TERRAINS = [
    { res: 'E', name: 'Planície elétrica' }, { res: 'I', name: 'Pomar' }, { res: 'M', name: 'Veio mineral' },
    { res: 'P', name: 'Campo florido' }, { res: 'E', name: 'Planície elétrica' }, { res: 'P', name: 'Campo florido' }
  ];

  /* Catálogo de equipamentos, melhorias e itens (manual, seção 8).
   * kind: personagem | base | item. Custos são [EXPERIMENTAL]. */
  PNP.CATALOG = [
    { id: 'rede1', kind: 'personagem', name: 'Rede ampliada', short: 'Captura a 1 espaço de distância.', cost: { M: 3, E: 2 }, requires: null, group: 'rede', level: 1 },
    { id: 'rede2', kind: 'personagem', name: 'Rede longa', short: 'Captura a até 2 espaços de distância.', cost: { M: 5, I: 3 }, requires: 'rede1', group: 'rede', level: 2 },
    { id: 'botas1', kind: 'personagem', name: 'Botas de exploração', short: '1 Energia rende 2 espaços de deslocamento.', cost: { M: 2, E: 3 }, requires: null, group: 'botas', level: 1 },
    { id: 'bau', kind: 'base', name: 'Baú de campo', short: '+5 de limite para Iscas, Pólen e Minérios.', cost: { M: 4, P: 2 }, requires: null },
    { id: 'transporte', kind: 'base', name: 'Transporte aprimorado', short: 'Retorno instantâneo e sem custo de transporte.', cost: { M: 5, E: 3 }, requires: null },
    { id: 'expansao', kind: 'base', name: 'Expansão da fazenda', short: 'Fileira nova de 6 terrenos especiais (jardim 6 × 6).', cost: { M: 6, P: 4 }, requires: null },
    { id: 'armE', kind: 'base', name: 'Armazém de Energia', short: '+5 de limite de Energia.', cost: { M: 2 }, requires: null, storage: 'E' },
    { id: 'armI', kind: 'base', name: 'Armazém de Iscas', short: '+5 de limite de Iscas.', cost: { M: 2 }, requires: null, storage: 'I' },
    { id: 'armM', kind: 'base', name: 'Armazém de Minérios', short: '+5 de limite de Minérios.', cost: { M: 2 }, requires: null, storage: 'M' },
    { id: 'armP', kind: 'base', name: 'Armazém de Pólen', short: '+5 de limite de Pólen.', cost: { M: 2 }, requires: null, storage: 'P' },
    { id: 'binoculos', kind: 'item', name: 'Binóculos', short: 'Uso único: +1 de alcance e custo da captura pela metade.', cost: { I: 2, E: 1 } },
    { id: 'ventilador', kind: 'item', name: 'Ventilador de Pólen', short: 'Uso único: metade do Pólen exigido na captura.', cost: { P: 2, I: 1 } },
    { id: 'adaptador', kind: 'item', name: 'Adaptador de ciclo', short: 'Uso único: captura diurnas à noite e noturnas de dia.', cost: { E: 3 } },
    { id: 'matriz', kind: 'item', name: 'Matriz de Realocação', short: 'Uso único: reorganiza comuns e raras da fazenda.', cost: { M: 3, P: 2 } },
    { id: 'lure', kind: 'item', name: 'Lure', short: 'Uso único: troca as 4 borboletas de uma fileira do campo.', cost: { M: 2, I: 3 } }
  ];
  PNP.ITEM_SLOTS = 3;
  PNP.STORAGE_STEP = 5;

  /* Modificadores sazonais [EXPERIMENTAL]: os efeitos do manual ainda não foram definidos.
   * Efeitos suportados:  prod {R:n}  → todos ganham n de R na coleta da rodada
   *                      costMinus {R:n} → capturas custam n a menos de R (mínimo 0)
   *                      freeSteps n → os n primeiros espaços de deslocamento da vez são grátis
   *                      reach n → alcance de captura +n na rodada
   *                      none → sem efeito (rodada tranquila)                              */
  PNP.MODIFIERS = [
    [ // Primavera
      { name: 'Chuva fina', text: 'Todos ganham +1 Pólen.', fx: { prod: { P: 1 } } },
      { name: 'Floração tardia', text: 'Capturas custam 1 Isca a menos.', fx: { costMinus: { I: 1 } } },
      { name: 'Brisa mansa', text: 'Os 2 primeiros espaços andados na vez são grátis.', fx: { freeSteps: 2 } },
      { name: 'Orvalho', text: 'Todos ganham +1 Isca.', fx: { prod: { I: 1 } } },
      { name: 'Céu limpo', text: 'Alcance de captura +1.', fx: { reach: 1 } },
      { name: 'Manhã calma', text: 'Sem efeito.', fx: {} },
      { name: 'Raios de sol', text: 'Todos ganham +1 Energia.', fx: { prod: { E: 1 } } }
    ],
    [ // Verão
      { name: 'Onda de calor', text: 'Todos ganham +1 Energia.', fx: { prod: { E: 1 } } },
      { name: 'Maré cheia', text: 'Capturas custam 1 Energia a menos.', fx: { costMinus: { E: 1 } } },
      { name: 'Ventania', text: 'Alcance de captura +1.', fx: { reach: 1 } },
      { name: 'Seca breve', text: 'Capturas custam 1 Pólen a menos.', fx: { costMinus: { P: 1 } } },
      { name: 'Noite fresca', text: 'Sem efeito.', fx: {} },
      { name: 'Trilhas secas', text: 'Os 2 primeiros espaços andados na vez são grátis.', fx: { freeSteps: 2 } },
      { name: 'Fartura', text: 'Todos ganham +1 Pólen.', fx: { prod: { P: 1 } } }
    ],
    [ // Outono
      { name: 'Colheita', text: 'Todos ganham +1 Minério.', fx: { prod: { M: 1 } } },
      { name: 'Ventos de folha', text: 'Os 2 primeiros espaços andados na vez são grátis.', fx: { freeSteps: 2 } },
      { name: 'Neblina', text: 'Alcance de captura +1.', fx: { reach: 1 } },
      { name: 'Frutos maduros', text: 'Todos ganham +1 Isca.', fx: { prod: { I: 1 } } },
      { name: 'Tarde quieta', text: 'Sem efeito.', fx: {} },
      { name: 'Veios expostos', text: 'Capturas custam 1 Minério a menos.', fx: { costMinus: { M: 1 } } }
    ],
    [ // Inverno
      { name: 'Geada leve', text: 'Sem efeito.', fx: {} },
      { name: 'Brasas acesas', text: 'Todos ganham +1 Energia.', fx: { prod: { E: 1 } } },
      { name: 'Neve alta', text: 'Capturas custam 1 Pólen a menos.', fx: { costMinus: { P: 1 } } },
      { name: 'Silêncio branco', text: 'Alcance de captura +1.', fx: { reach: 1 } },
      { name: 'Trilha congelada', text: 'Os 2 primeiros espaços andados na vez são grátis.', fx: { freeSteps: 2 } },
      { name: 'Despensa cheia', text: 'Todos ganham +1 Isca.', fx: { prod: { I: 1 } } }
    ]
  ];

  /* Composição do baralho de borboletas (Pontos em aberto, proposta atual):
   * por afinidade e estação: [comuns, raras]. As exóticas vêm das famílias abaixo. */
  PNP.COMPOSITION = {
    Maré: [[3, 3], [1, 4], [0, 4], [0, 1]], Seiva: [[5, 1], [5, 1], [0, 1], [0, 3]],
    Faísca: [[5, 2], [4, 1], [4, 3], [0, 4]], Âmbar: [[2, 1], [3, 1], [5, 2], [0, 4]],
    Sopro: [[2, 1], [1, 4], [0, 2], [0, 1]], Brasa: [[1, 1], [0, 0], [1, 0], [0, 1]]
  };
  /* Famílias de exóticas (nomes do manual) e quantas entram em cada estação. */
  PNP.FAMILIES = [
    ['Maré', 'Seiva', [0, 0, 3, 0], 'Lotusaquaflora'], ['Maré', 'Faísca', [1, 0, 0, 2], 'Nuvemquazitra'],
    ['Maré', 'Âmbar', [0, 0, 1, 0], 'Coralaqualita'], ['Maré', 'Sopro', [0, 0, 0, 1], 'Brumáquazef'],
    ['Seiva', 'Faísca', [0, 0, 1, 0], 'Estelaflorazitra'], ['Seiva', 'Âmbar', [0, 0, 0, 3], 'Raizlitaflora'],
    ['Seiva', 'Sopro', [0, 0, 1, 1], 'Samambazeflora'], ['Seiva', 'Brasa', [0, 0, 0, 2], 'Rubrafiraflora'],
    ['Faísca', 'Âmbar', [0, 0, 0, 2], 'Tempestalitazitra'], ['Faísca', 'Sopro', [2, 0, 1, 2], 'Aurazefitra'],
    ['Faísca', 'Brasa', [0, 2, 0, 0], 'Pirafirazitra'], ['Âmbar', 'Sopro', [0, 3, 0, 0], 'Crislitazef'],
    ['Âmbar', 'Brasa', [0, 0, 0, 1], 'Safiralita'], ['Sopro', 'Brasa', [0, 0, 1, 2], 'Fumazefira']
  ];

  /* Sílabas para nomes originais de comuns e raras, sempre fechados com o sufixo da afinidade. */
  PNP.SYLLABLES = ['Bru', 'Cor', 'Ler', 'Nim', 'Tau', 'Vel', 'Kai', 'Sor', 'Pel', 'Mur', 'Dae', 'Ila', 'Oru', 'Fen', 'Gal', 'Hex', 'Jun', 'Lum', 'Nox', 'Qui', 'Ras', 'Syl', 'Tor', 'Ulo', 'Wyn', 'Xan', 'Yrr', 'Zel', 'Amb', 'Bel', 'Cyr', 'Dov', 'Eri', 'Fio', 'Gri', 'Hal', 'Iko', 'Jao', 'Kel', 'Lis', 'Mor', 'Nea', 'Oli', 'Pru', 'Rin', 'Sam', 'Tyr', 'Uri', 'Vor', 'Zia'];
  PNP.EPITHETS = ['Alva', 'Rubra', 'Dourada', 'Lunar', 'Veloz', 'Rara', 'Mansa', 'Antiga', 'Funda', 'Clara'];
  PNP.COMMON_SPECIES_PER_AFF = 5; // [EXPERIMENTAL] cópias de comuns: 5 espécies por afinidade
})(window.PNP);

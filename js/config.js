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
  PNP.AFF_KEY = { Brasa: 'brasa', Maré: 'mare', Âmbar: 'ambar', Sopro: 'sopro', Seiva: 'seiva', Faísca: 'faisca', Arcano: 'arcano' };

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
    expressCost: { M: 1 },                      // [EXPERIMENTAL] Minério pago na captura para a borboleta ir direto à base, sem ocupar o transporte
    transportCost: 0,                           // transportar não gasta recursos (decisão do Henrique); só há o tempo do retorno
    boxPerLayer: 5,                             // cartas devolvidas à caixa por camada (manual)
    fieldCols: 4, fieldRows: 3,                 // campo 4 x 3
    terrainBonus: 1,                            // [EXPERIMENTAL] bônus fixo dos terrenos da fileira de expansão
    chrysCounts: { 2: [2, 2], 3: [2, 3], 4: [3, 3] },        // [EXPERIMENTAL] Crisálidas por mesa: [sazonais, comuns] (soma = jogadores + 2)
    chrysCost: { sazonal: { E: 2 }, comum: {} },  // sazonal: mais cara (poder de escolha), 2 de Energia (decisão do Henrique); comum gratuita
    costAdj: { comum: 0, rara: 0, exotica: 0 }, // soma (ou subtrai) este valor de cada recurso do custo de captura, por raridade (mínimo 1 em cada recurso)
    mythLiberation: 3, auriaLiberation: 6       // Quintessência ao libertar uma mítica (Áurea: 6)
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
    { id: 'rede', kind: 'personagem', name: 'Rede ampliada', short: 'Alcance de captura passa de 1 (adjacentes) para até 2 espaços.', cost: { M: 4, I: 2 }, requires: null, group: 'rede', level: 1 },
    { id: 'botas1', kind: 'personagem', name: 'Botas de exploração', short: '1 Energia rende 2 espaços de deslocamento.', cost: { M: 2, E: 3 }, requires: null, group: 'botas', level: 1 },
    { id: 'bau', kind: 'base', name: 'Baú de campo', short: '+5 de limite para Iscas, Pólen e Minérios.', cost: { M: 4, P: 2 }, requires: null },
    { id: 'transporte', kind: 'base', name: 'Transporte aprimorado', short: 'Retorno à base instantâneo (sem esperar a próxima rodada).', cost: { M: 5, E: 3 }, requires: null },
    { id: 'expansao', kind: 'base', name: 'Expansão da fazenda', short: 'Fileira nova de 6 terrenos especiais (jardim 6 × 6).', cost: { M: 6, P: 4 }, requires: null },
    { id: 'armE', kind: 'base', name: 'Armazém de Energia', short: '+5 de limite de Energia.', cost: { M: 2 }, requires: null, storage: 'E' },
    { id: 'armI', kind: 'base', name: 'Armazém de Iscas', short: '+5 de limite de Iscas.', cost: { M: 2 }, requires: null, storage: 'I' },
    { id: 'armM', kind: 'base', name: 'Armazém de Minérios', short: '+5 de limite de Minérios.', cost: { M: 2 }, requires: null, storage: 'M' },
    { id: 'armP', kind: 'base', name: 'Armazém de Pólen', short: '+5 de limite de Pólen.', cost: { M: 2 }, requires: null, storage: 'P' },
    { id: 'binoculos', kind: 'item', name: 'Binóculos', short: 'Uso único: +1 de alcance e custo da captura pela metade.', cost: { I: 2, E: 1 } },
    { id: 'ventilador', kind: 'item', name: 'Ventilador de Pólen', short: 'Uso único: metade do Pólen exigido na captura.', cost: { P: 2, I: 1 } },
    { id: 'adaptador', kind: 'item', name: 'Adaptador de ciclo', short: 'Uso único: captura diurnas à noite e noturnas de dia.', cost: { E: 3 } },
    { id: 'matriz', kind: 'item', name: 'Matriz de Realocação', short: 'Uso único: reorganiza comuns e raras da fazenda.', cost: { M: 3, P: 2 } },
    { id: 'incubadora', kind: 'item', name: 'Incubadora', short: 'Uso único: choca uma Crisálida sazonal fora da estação da cor.', cost: { E: 2, P: 2 }, requires: null },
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
  /* As 15 míticas. kind: 'sazonal' (fortes, nascem de Crisálida sazonal) ou 'comum' (fracas, viradas na própria carta).
   * Todas têm o elemento Arcano (sem produtividade nem sinergia), exceto Sostária (Brasa, Maré e Sopro).
   * once: 'estacao' | 'partida' | null (passiva). auto: true = o jogo aplica o efeito; false = texto + botão "registrar uso". */
  PNP.MYTHS = [
    { name: 'Cronélia', kind: 'sazonal', once: null, auto: false, text: 'Eco Temporal: um conjunto de borboletas à sua escolha produz de novo na rodada, respeitando limites e estações.' },
    { name: 'Quiméria', kind: 'sazonal', once: null, auto: false, text: 'Mimetismo Essencial: copia e potencializa as capacidades das borboletas adjacentes (não copia míticas).' },
    { name: 'Véspera', kind: 'sazonal', once: null, auto: true, text: 'Santuário do Silêncio: sem nenhuma borboleta adjacente, produz 1 de cada recurso por rodada, sem queda no inverno.' },
    { name: 'Orácula', kind: 'sazonal', once: 'estacao', auto: false, text: 'Interferência na Revoada: no fim da rodada, captura de graça uma borboleta da última linha do campo direto para a fazenda (precisa de espaço livre; não vale para Crisálidas).' },
    { name: 'Ruína', kind: 'sazonal', once: 'estacao', auto: false, text: 'Degradação: retira uma borboleta da fazenda de um adversário (não vale contra míticas; cada adversário só uma vez na partida).' },
    { name: 'Prisma', kind: 'sazonal', once: 'estacao', auto: false, text: 'Transmutação: troca qualquer quantidade de um recurso acumulável por outro, 1 por 1.' },
    { name: 'Eclíptica', kind: 'sazonal', once: 'estacao', auto: false, text: 'Domínio do Ciclo: altera o campo entre dia e noite até o fim do período normal; só as borboletas dessa condição podem ser capturadas.' },
    { name: 'Instância', kind: 'comum', once: 'estacao', auto: true, text: 'Deslocamento Instantâneo: leva o pesquisador a qualquer espaço do campo, sem custo.' },
    { name: 'Errantia', kind: 'comum', once: 'partida', auto: false, text: 'Revoada Errante: reorganiza todas as borboletas da fazenda, de qualquer raridade.' },
    { name: 'Áurea', kind: 'comum', once: null, auto: true, text: 'Essência Abundante: ao ser libertada, concede 6 de Quintessência (o dobro de uma mítica normal).' },
    { name: 'Dissolução', kind: 'comum', once: null, auto: true, text: 'Transcendência: instalada, a libertação de exóticas dá +1 de Quintessência.' },
    { name: 'Concórdia', kind: 'comum', once: 'partida', auto: false, text: 'Pacto: troca até duas borboletas de cada lado com outro jogador.' },
    { name: 'Penumbra', kind: 'comum', once: 'estacao', auto: false, text: 'Véu Sombrio: impede um adversário de usar a habilidade de uma mítica na estação (cada adversário só uma vez).' },
    { name: 'Inversia', kind: 'comum', once: 'estacao', auto: false, text: 'Interferência: desloca uma borboleta da fazenda de um adversário para outro espaço vazio da mesma fazenda.' },
    { name: 'Sostária', kind: 'comum', once: null, auto: true, text: 'Fogo Fátuo: Brasa, Maré e Sopro. Sozinha, sem ninguém adjacente, protege a fazenda do inverno e do calor.', aff: ['Brasa', 'Maré', 'Sopro'] }
  ];
  PNP.COMMON_SPECIES_PER_AFF = 5; // [EXPERIMENTAL] cópias de comuns: 5 espécies por afinidade
})(window.PNP);

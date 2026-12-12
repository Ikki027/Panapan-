# Parâmetros provisórios e pendências do protótipo

Tudo abaixo foi escolhido só para permitir o teste. O manual manda; nada aqui muda regra confirmada.

## Decisões tomadas com o Henrique
- 13 rodadas: 4 estações de 3 rodadas + Ah-Rimã (a lista citava inverno com 4; valeu o manual). Duração das estações é configurável na aba Jogo.
- Limite de Energia 15; Iscas, Minérios e Pólen 10. Tudo configurável.

- Faísca sozinha já gera Energia (uma Faísca comum rende 1 Energia; antes precisava somar 2). Decisão do Henrique em 11/12.

- Empate em Quintessência na ordem de jogo: joga primeiro quem capturou menos borboletas na partida; persistindo, a ordem dos jogadores. Decisão do Henrique em 11/12.

- Rede curta inicial: alcance de captura 1 (espaço do meeple e adjacentes ortogonais). Só existe uma melhoria de rede, a Rede ampliada, que leva o alcance a 2 (custo provisório 4 Minérios + 2 Iscas). A Rede longa saiu. Decisão do Henrique em 11/12.

- Transportar borboletas à base não gasta Energia nem Minério (decisão do Henrique, 11/12). Continua o tempo do retorno: chegam no início da próxima rodada; o Transporte aprimorado torna instantâneo. DECIDIDO (11/12): o retorno leva um período do dia: enviada de dia chega à noite (mesma rodada); enviada à noite chega no início da próxima rodada.
- Envio expresso (novo, 11/12): ao capturar, pode pagar Minério (provisório: 1) para a borboleta ir direto à base e ser instalada na hora, sem ocupar espaço no transporte. Custo e se vale para toda captura são provisórios.

## Valores provisórios (marcados [EXPERIMENTAL] no config.js)
- Iscas iniciais 2 e Pólen inicial 2 (o manual fixa Energia 5 e Minérios 0).
- Aquecimento exigido no inverno: 3. Resfriamento exigido no verão: 4. Perda no verão: 25% do estoque.
- Custos de capturas (geradas por raridade) e custos de todo o catálogo da Estação de controle.
- Efeitos das cartas sazonais (6 a 7 por estação, 3 usadas por estação). Tipos suportados: bônus de produção, desconto de captura, passos grátis, alcance extra, sem efeito.
- Fileira de expansão: 6 terrenos que dão +1 de um recurso à borboleta instalada nela.
- Ordem na rodada: carta sazonal → chegada do transporte → produção → renovação do campo.
- Dia/noite: cada rodada tem um período de dia e outro de noite; todos jogam em cada um. Cartas "só de dia" ou "só de noite" respeitam isso (Adaptador de ciclo ignora).
- Entrada no campo vindo da zona neutra: 1 + distância até a borda. Andar: 1 Energia por espaço. Botas: metade, arredondando para cima.
- Captura: alcance 1 com a Rede curta (2 com a Rede ampliada), +1 Binóculos, +carta sazonal. O jogo escolhe o ponto de parada mais barato.
- Binóculos: +1 de alcance e custo de captura pela metade. Ventilador: metade do Pólen. Adaptador: ignora dia/noite.
- Matriz de Realocação: move uma comum ou rara para um espaço vazio. Lure: troca uma fileira do campo.
- Item usado libera o espaço do inventário.
- Nomes de comuns e raras são sílabas originais com o sufixo da afinidade; famílias exóticas usam os nomes do manual com um epíteto.
- Estados de cada espaço da fazenda: sem sinergia, em sinergia (capacidade livre), capacidade toda usada, bloqueado (ao escolher uma carta da base para instalar).
- Desempate no fim: espécies diferentes, depois exóticas (condição de vitória segue em aberto).

## Crisálidas e míticas (primeira versão, 11/12)
- 15 míticas: 7 sazonais (fortes: Cronélia, Quiméria, Véspera, Orácula, Ruína, Prisma, Eclíptica) e 8 comuns (fracas: Instância, Errantia, Áurea, Dissolução, Concórdia, Penumbra, Inversia, Sostária). Divisão proposta por mim; o Henrique pode trocar qualquer uma.
- Crisálidas por mesa: 2 jogadores 2 sazonais + 2 comuns; 3 jogadores 2 + 3; 4 jogadores 3 + 3. Ficam fora das 120 cartas e entram nas camadas depois das 5 devolvidas à caixa. Distribuição: 1 Crisálida por estação; as extras entram sempre no outono e no inverno (4 jogadores, 6 cartas: 1, 1, 2 e 2; com 3 jogadores a extra cai no outono ou no inverno, sorteada). Posição dentro da camada sorteada.
- Crisálida sazonal pode ter qualquer cor, inclusive primavera, porque existe a Incubadora (item novo, uso único, choca fora da estação; custo provisório 2 Energia + 2 Pólen). A cor é sorteada e não depende da camada em que a carta entra.
- Sazonal capturada na própria estação da cor: desabrocha na mesma hora (decisão do Henrique, 11/12). A mítica escolhida vai para o transporte (ou para a base, se o transporte estiver cheio).
- Borboletas comuns gastam só Isca e Pólen (2 Iscas, 2 Pólen ou 1 de cada), nunca Energia nem Minério (decisão do Henrique). Custos de captura das Crisálidas: sazonal 2 de Energia (mais cara por causa do poder de escolha; decisão do Henrique); comum gratuita (decisão do Henrique). Míticas não têm custo próprio (vêm pela Crisálida).
- Míticas têm elemento Arcano (sem produtividade nem sinergia), exceto Sostária (Brasa, Maré e Sopro, produtividade 1 cada, provisório).
- Libertar mítica: 3 de Quintessência (Áurea: 6). Mítica ou Crisálida capturada não dá o bônus de "espécie nova" (provisório).
- Automatizadas: Véspera, Sostária, Áurea, Dissolução (passivas) e Instância (teletransporte). As outras 10 têm o texto e um botão que só registra o uso (1× por estação ou por partida); o efeito é aplicado à mão.
- Ah-Rimã: Crisálidas sazonais ainda fechadas desabrocham sozinhas (primeira mítica disponível) e viram +3 de Quintessência; míticas na base também são libertadas.
- Desempate no fim: Quintessência, espécies diferentes, míticas coletadas (como no manual; antes o protótipo usava exóticas).

## Ainda não está no protótipo
Combo do Ah-Rimã, eventos sazonais definitivos, regras de cópias de comuns, efeitos automáticos das 10 míticas restantes, validação do lore com o autor do RPG.

## Ambientação visual (11/12) — só aparência, não muda regras
- Céu muda com dia/noite e a estação; de noite o tema fica escuro, de dia claro. Clima vem da carta sazonal (tabela `PNP.WEATHER` em `js/ambient.js`): céu limpo, nublado, chuva, neve, neblina, ventania, calor, brasas.
- Astros no cantinho: sol de dia; de noite Albedo (lua branca) com Nigredo (lua negra, quase invisível) ao lado; em eclipse a lua negra cobre parte da branca; com Rubedo em força a lua fica rubra e o sol é maior.
- Astro em destaque da rodada: sorteado pela semente (Rubedo 40%, Albedo 40%, Nigredo 20%) — proposta de ambientação a validar com o autor do RPG. A interpretação do pedido do Henrique (lua vermelha forte / lua branca forte / sol forte) é minha e pode ser ajustada.
- Desligar ou pré-visualizar clima/astro/estação: aba Jogo → Ambientação.
- Cartas em formato de asas; exóticas de dupla afinidade com duas cores e linha no meio.

## Ajustes (11/12)
- Aba Jogo → Ajustes: reservas, custos de itens, ajuste de custo por raridade, Crisálidas, envio expresso. Salvos no navegador; `js/ajustes-padrao.js` vale para todos. Custo por espécie individual não é editável.


## Visual Atlas (etapa 2)
- [ ] Adaptar ao celular (a tela ainda estoura na largura de 390px).
- [ ] Trocar os emojis restantes dentro dos painéis (🔥 🌊 ✨ etc.) pelos ícones do Atlas.
- [ ] Testar uma partida completa até o Ah-Rimã sombrio com capturas reais e as libertações finais.
- [ ] Validar com o autor do RPG a ligação Ah-Rimã final = Travessia.

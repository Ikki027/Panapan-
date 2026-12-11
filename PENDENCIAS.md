# Parâmetros provisórios e pendências do protótipo

Tudo abaixo foi escolhido só para permitir o teste. O manual manda; nada aqui muda regra confirmada.

## Decisões tomadas com o Henrique
- 13 rodadas: 4 estações de 3 rodadas + Ah-Rimã (a lista citava inverno com 4; valeu o manual). Duração das estações é configurável na aba Jogo.
- Limite de Energia 15; Iscas, Minérios e Pólen 10. Tudo configurável.

## Valores provisórios (marcados [EXPERIMENTAL] no config.js)
- Iscas iniciais 2 e Pólen inicial 2 (o manual fixa Energia 5 e Minérios 0).
- Aquecimento exigido no inverno: 3. Resfriamento exigido no verão: 4. Perda no verão: 25% do estoque.
- Custos de capturas (geradas por raridade) e custos de todo o catálogo da Estação de controle.
- Efeitos das cartas sazonais (6 a 7 por estação, 3 usadas por estação). Tipos suportados: bônus de produção, desconto de captura, passos grátis, alcance extra, sem efeito.
- Fileira de expansão: 6 terrenos que dão +1 de um recurso à borboleta instalada nela.
- Ordem na rodada: carta sazonal → chegada do transporte → produção → renovação do campo.
- Dia/noite: cada rodada tem um período de dia e outro de noite; todos jogam em cada um. Cartas "só de dia" ou "só de noite" respeitam isso (Adaptador de ciclo ignora).
- Entrada no campo vindo da zona neutra: 1 + distância até a borda. Andar: 1 Energia por espaço. Botas: metade, arredondando para cima.
- Captura: alcance 0 (+Rede 0/1/2, +1 Binóculos, +carta sazonal). O jogo escolhe o ponto de parada mais barato.
- Binóculos: +1 de alcance e custo de captura pela metade. Ventilador: metade do Pólen. Adaptador: ignora dia/noite.
- Matriz de Realocação: move uma comum ou rara para um espaço vazio. Lure: troca uma fileira do campo.
- Item usado libera o espaço do inventário.
- Nomes de comuns e raras são sílabas originais com o sufixo da afinidade; famílias exóticas usam os nomes do manual com um epíteto.
- Estados de cada espaço da fazenda: sem sinergia, em sinergia (capacidade livre), capacidade toda usada, bloqueado (ao escolher uma carta da base para instalar).
- Desempate no fim: espécies diferentes, depois exóticas (condição de vitória segue em aberto).

## Ainda não está no protótipo
Míticas, Crisálidas, combo do Ah-Rimã, eventos sazonais definitivos, regras de cópias de comuns, validação do lore com o autor do RPG.

# Panapaná — protótipo jogável com o visual Atlas

**Como subir no GitHub:** envie todo o conteúdo desta pasta (index.html, css/, js/, fonts/) para o repositório, substituindo os arquivos antigos, e abra com Ctrl+F5.

- O visual padrão agora é o **Atlas** (livro, estações, astros, cartas em selo, pinos dos pesquisadores, Travessia no Ah-Rimã).
- Na barra "Visual" (canto inferior) dá para ligar/desligar os efeitos (Completos, Moderados, Desligados) e voltar ao **Estilo clássico**.
- Andar e capturar pedem confirmação: toque na carta e depois no botão pequeno "Confirmar andar" / "Confirmar captura".
- As regras e os dados do jogo não foram alterados (só js/ui.js ganhou ganchos para o visual; o motor é o mesmo).
- Ainda não adaptado ao celular (desktop primeiro).

---

# Protótipo Panapaná — A Grande Obra de Aster

Protótipo jogável (2 a 4 jogadores, versão principal com 4) para testar o núcleo do jogo: campo, captura, transporte, fazenda, sinergias, estações, Estação de controle e Quintessência. Sem míticas e sem casulos nesta versão.

## Como abrir no seu computador
1. Descompacte a pasta.
2. Dê dois cliques em `index.html`. Abre no navegador, não precisa instalar nada nem de internet.
3. Alternativa: `dist/panapana-unico.html` é o jogo inteiro em um arquivo só.

O jogo salva sozinho no navegador. A aba "Jogo" reinicia e muda os parâmetros sem mexer em código.

## Como hospedar no GitHub (GitHub Pages), passo a passo
1. Crie uma conta em https://github.com (se não tiver) e entre.
2. Clique no `+` no alto à direita → **New repository**.
3. Nome do repositório: `panapana` (pode ser outro). Marque **Public**. Clique em **Create repository**.
4. Na página do repositório novo, clique em **uploading an existing file**.
5. Arraste para lá **o conteúdo da pasta** (os arquivos `index.html`, as pastas `css` e `js`, e os `.md`). Importante: o `index.html` precisa ficar na raiz, não dentro de outra pasta.
6. Role até o fim e clique em **Commit changes**.
7. Vá em **Settings** (aba do repositório) → **Pages** (menu da esquerda).
8. Em **Build and deployment → Source**, escolha **Deploy from a branch**. Em **Branch** escolha `main` e a pasta `/ (root)`. Clique em **Save**.
9. Espere de 1 a 3 minutos e atualize a página de Pages. Vai aparecer o endereço: `https://SEU-USUARIO.github.io/panapana/`.
10. Mande esse link para quem for testar. Funciona no celular.

## Como atualizar depois de mudanças no código
1. No repositório, clique no arquivo que mudou (por exemplo `js/config.js`) → ícone do lápis (**Edit**), ou **Add file → Upload files** para enviar a versão nova por cima.
2. Clique em **Commit changes**.
3. Espere 1 a 2 minutos. Atualize a página do jogo com Ctrl+F5 (no celular, feche e abra a aba) para ver a versão nova.

## Onde mudar parâmetros e regras
- `js/config.js`: todos os números (limites, custos, composição do baralho, famílias, cartas sazonais, catálogo de equipamentos). Itens `[EXPERIMENTAL]` são provisórios.
- `js/cards.js`: geração das 120 cartas e dos nomes.
- `js/state.js`: estado, jogadores, calendário, fluxo de rodadas.
- `js/rules-field.js`: baralho e renovação do campo.
- `js/rules-move.js`: movimento, captura, transporte, instalação.
- `js/rules-synergy.js`: sinergias, capacidade, Aquecimento e Resfriamento.
- `js/rules-season.js`: cartas sazonais, produção, efeitos de verão/inverno.
- `js/rules-upgrades.js`: compra de equipamentos e itens.
- `js/ui.js`, `css/style.css`: interface.
- `build.js`: gera o arquivo único (`node build.js`, precisa de Node).

Veja também `PENDENCIAS.md` (o que é provisório e o que o manual ainda não define).

## Ajustes de reservas e custos (sem mexer em código)
- Aba **Jogo → Ajustes de reservas e custos**: reserva máxima e inicial de cada recurso, custo de cada equipamento/melhoria/item, ajuste de custo de captura por raridade, custo das Crisálidas, envio expresso e outros números.
- **Salvar** grava no navegador (vale para quem estiver usando aquele navegador). **Salvar e reiniciar** também começa uma partida nova com os valores.
- Para valer para todo mundo que abrir o site: toque em **Copiar ajustes**, copie o texto e cole em `js/ajustes-padrao.js` no GitHub (lápis → Commit changes), no formato `window.PNP_AJUSTES_PADRAO = { ... };`.
- O custo de cada espécie individual não é editável um a um: o ajuste é por raridade (soma ou subtrai de cada recurso do custo).

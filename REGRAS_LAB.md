# Antevê Lab — Regras do Quebra-Cabeça

Repositório isolado para prototipar e validar a nova interface do Antevê, com demonstração fictícia no GitHub Pages e integração do motor financeiro oficial no ambiente autenticado `*.workers.dev`.

Site online (GitHub Pages): https://andre-afirmativo.github.io/anteve-lab-novo/

---

## Regras obrigatórias para qualquer agente (Antigravity, ChatGPT, etc.)

1. **Casca única (não duplicar estrutura):**
   - Existe **1 único** `index.html`, **1 único** Cabeçalho (`pecas/cabecalho/`), **1 único** Menu lateral (`pecas/menu-lateral/`), **1 único** Menu inferior (`pecas/menu-inferior/`), **1 único** Calendário (`pecas/calendario/`) e **1 única** Folha de lançamentos (`pecas/folha-lancamentos/`).
   - Nunca criar um segundo cabeçalho, segundo menu ou arquivos legados paralelos.

2. **Arquitetura de peças e telas:**
   - `base/` — Tokens de estilo (`theme.css`), estilos mestres (`components.css`), molde de tela cheia (`tela-cheia.*`) e inicialização (`layout.js`).
   - `pecas/<nome>/` — Cada peça reutilizável isolada (`.js` + `.css`). Mexeu na peça, atualiza em todo o app.
   - `telas/<nome>/` — Miolo de cada tela/setor (quando criadas).
   - **Cores:** manter paleta neutra em `base/theme.css` até a etapa final.

3. **Separação entre demonstração e conta real:**
   - No GitHub Pages (`github.io`), manter dados 100% fictícios, sem chamadas a serviços externos.
   - No ambiente oficial `*.workers.dev`, a conta autenticada pode usar exclusivamente a ponte same-origin `/api/v49/` para os dados do próprio usuário; nunca incluir tokens, chaves ou segredos no código.

4. **Casca persistente:**
   - O Cabeçalho superior e o Menu inferior permanecem visíveis em todas as telas internas do app.
   - Somente o Menu lateral (drawer) e o Antevê Inteligente podem cobrir essa casca.
   - Alertas financeiros mantém o Cabeçalho e o Menu inferior visíveis; enquanto estiver aberto, o botão do menu no cabeçalho vira `✕` no mesmo lugar e fecha os Alertas.

5. **Mudanças cirúrgicas e limpas:**
   - Alterar **somente** a peça ou tela pedida pelo proprietário.
   - Não criar branches extras desnecessárias nem documentos de fechamento/inventário sem pedido explícito. Trabalhar direto e limpo na `main`.

6. **Versão e cache:**
   - Ao concluir uma entrega, incrementar `version` e `previousVersion` em `base/layout.js` e atualizar `?v=...` em `index.html` para o navegador carregar a versão nova automaticamente.
   - A versão só aparece dentro de **Menu lateral → Sobre e versão** (nunca fora dela).


## Banco de Regras de Interface

### Regra 1 — Movimentações

Em qualquer tela que liste movimentações (Meu Mês, Atividades, Lixeira, Diários e demais listas equivalentes), cada linha deve seguir um padrão único:

- À esquerda, um quadradinho com cantos arredondados contendo o ícone do tipo: `entrada`, `saida`, `diarios`, `cartao` ou `economia`, fornecido por `base/icones.js`.
- No centro, o nome da movimentação na primeira linha e `Tipo · DD/MM` na segunda linha.
- À direita, o valor formatado em moeda, com o sinal correspondente.
- A estrutura da linha deve ser gerada pelo auxiliar reutilizável `window.LinhaMovimentacao`, definido junto aos ícones em `base/icones.js`; a aparência deve permanecer neutra e consistente entre as telas.

### Regra 2 — Calendário único

Em qualquer tela ou formulário que precise selecionar uma data, usar sempre a peça própria `pecas/calendario/`. Nunca utilizar `<input type="date">` nativo do Android ou do navegador. A seleção deve abrir o calendário compartilhado.

### Regra 3 — Teclado adequado

Campos de texto devem usar `type="text"` e abrir o teclado de texto. Campos de valores e números devem abrir o teclado numérico do aparelho, usando `inputmode="decimal"` para valores monetários ou decimais e `inputmode="numeric"` para números inteiros.

### Regra 4 — Casca persistente

O Cabeçalho superior e o Menu inferior são peças permanentes da aplicação e devem continuar visíveis ao abrir qualquer tela ou formulário interno. O conteúdo interno deve ocupar o espaço entre as duas peças, sem criar uma segunda casca nem um overlay que as cubra.

As únicas exceções autorizadas a cobrir o Cabeçalho e o Menu inferior são o Menu lateral (drawer) e o Antevê Inteligente. Alertas financeiros não é uma exceção: deve permanecer abaixo do Cabeçalho e acima do Menu inferior. Enquanto Alertas estiver aberto, o botão de menu no extremo esquerdo do Cabeçalho deve ser substituído por `✕`, no mesmo lugar, para fechar Alertas.

- **Regra 5 (Ações por ícone):** Todo **Editar**, **Excluir** e **Arquivar/Armazenar** no app deve ser representado com **ícone** (não texto), mantendo `aria-label` e `title`.
- **Regra 6 (Rolagem automática em cadastros):** Ao abrir qualquer formulário de cadastro/edição, rolar suavemente a tela até o primeiro campo de preenchimento.
- **Regra 7 (Proteção contra exclusão acidental):** Todo botão de excluir (lixeira) exige confirmação simples de toque único (1º toque muda para "Confirmar?" por ~4s; 2º toque confirma, sem `window.confirm()`).
- **Regra 8 (Topo ao navegar):** Ao abrir, sair ou voltar para qualquer página, a rolagem inicia sempre no topo (`window.scrollTo(0, 0)`).
- **Regra 9 (Voltar ao período atual):** Ao navegar entre as abas principais, o calendário do cabeçalho retorna ao dia/mês/ano atual.

- **Regra 10 (Centro do Cabeçalho Único):** O Cabeçalho único alterna o centro entre dois modos, sem duplicar a peça:
  - **Modo Calendário:** usado nas telas que dependem de período — Meu Mês, Perspectiva, Dashboard, Tela do Dia, Cartões, Diários, Economia, Cashback, Resumo, Atividades e Exportar informações. Exibe o navegador de período `‹ Dezembro ›` com o seletor `⌄`.
  - **Modo Título:** usado nas demais telas — Recursos, Contas, Objetivos, Desafios, Calculadoras e simuladores, Notas, Lista de Compras, Lixeira e telas do Menu lateral. Exibe o nome da página centralizado no mesmo eixo do calendário, ocultando o navegador de período.
  - O Menu permanece à esquerda e as ações Antevê Inteligente e Alerta Financeiro permanecem à direita em ambos os modos.

- **Regra 11 (Seletor único de campos):** Todo `<select>` do app deve ser apresentado pela peça `base/campo-selecao.js` + `base/campo-selecao.css`, em folha própria arredondada. A peça deve converter automaticamente os campos nativos, manter o `<select>` original oculto como fonte de valor e sincronizar seleção, `input` e `change` para preservar formulários existentes. A folha fecha ao escolher uma opção, tocar fora ou pressionar Escape.
- **Regra 12 (Seletor único de emojis):** Todo seletor de emojis deve usar a peça `pecas/seletor-emoji/`, aberta pelo botão de carinha. A peça única oferece categorias Finanças, Alimentação, Casa, Transporte, Saúde e Lazer e Compras, busca rápida e ação Remover; telas e formulários não devem manter grades ou listas próprias de emojis.


- **Regra 13 (Folha inferior única para seletores):** Calendário (incluindo o seletor do Cabeçalho), Menu suspenso e Seletor de Emojis devem abrir em uma folha inferior própria, fixa à viewport e acima do Menu inferior, com fundo escurecido atrás. A camada usa `position: fixed`, ocupa a largura disponível, fica ancorada em `bottom: 0` e usa `z-index: 65`. A folha deve permanecer integralmente na tela, respeitar a área segura do aparelho, permitir rolagem somente dentro de seu conteúdo e fechar ao tocar fora, pressionar Escape ou acionar o botão `✕`. As peças únicas continuam sendo `base/campo-data.js` + `pecas/calendario/`, `base/campo-selecao.js` e `pecas/seletor-emoji/`; não criar cópias por tela.

- **Regra 14 (Anti-quebra de linha e adaptação de tela):** Em larguras a partir de 360px, valores monetários, datas, botões, abas, rótulos de métricas e títulos do Cabeçalho não podem quebrar linha. Usar `white-space: nowrap` e tamanhos responsivos com `clamp(...)` nos elementos de conteúdo curto. Rótulos e nomes longos devem respeitar `min-width: 0`, `overflow: hidden` e `text-overflow: ellipsis`, sem aumentar a largura dos cards ou da página. O documento e o `body` devem impedir rolagem horizontal; áreas internas que precisem de navegação horizontal devem fazê-lo dentro do próprio componente.


### Regra 15 — Centralização de métricas
- Blocos de métricas/indicadores organizados em colunas — resumos "Inicial | Saldo | Previsto", "Entradas | Resultado", métricas de Contas, Renda Fixa e Renda Variável e cards de Perspectiva e Dashboard — devem centralizar rótulo e valor usando `text-align: center` e `align-items: center`.
- Listas, movimentações, menus e formulários mantêm o alinhamento à esquerda.

### Regra 16 — Motores independentes e sincronização
- `motor/principal.js` centraliza movimentações, resumos, Cartões, Diários, Economia e alertas sobre `window.DADOS_FICTICIOS`.
- `motor/contas.js` administra exclusivamente Contas, Renda Fixa e Renda Variável, sem dependência do MotorPrincipal.
- `motor/sync.js` mantém cache local separado por UID, debounce de 2000 ms e hash SHA-256 do JSON canônico; em `*.workers.dev`, usa `/api/v49/` com cookie de sessão, revisão/geração e recursos financeiros; em `github.io`, permanece demonstrativo.


### Regra 17 — Menu inferior sempre soberano
- A seleção de qualquer aba principal pelo Menu inferior encerra, sem restaurar camadas anteriores, todas as telas e modais abertos: `.tc--aberta`, `TelaInterna`, `AlertasFinanceiros`, `FolhaLancamentos` e `MenuLateral`.
- Após o encerramento, a aba escolhida é renderizada imediatamente; o estado ativo do Menu inferior é atualizado e a rolagem retorna ao topo.
- Cabeçalho e Menu inferior permanecem fixos e acessíveis enquanto telas internas e modais estiverem abertos. O conteúdo de fundo não pode rolar; a rolagem deve ocorrer somente no conteúdo interno da camada.
- A navegação usa a casca global existente, sem criar Cabeçalho, Menu inferior ou Menu lateral duplicados.

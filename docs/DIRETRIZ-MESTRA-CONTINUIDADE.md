# DIRETRIZ MESTRA DE CONTINUIDADE — ANTEVÊ LAB NOVO

**Documento:** referência única de continuidade operacional e histórico vivo do projeto.  
**Projeto:** ANTEVÊ LAB NOVO.  
**Repositório oficial:** `andre-afirmativo/anteve-lab-novo`.  
**Branch principal:** `main`.  
**Escopo:** exclusivamente este repositório e este projeto.

> Esta diretriz deve permanecer atualizada dentro do próprio arquivo. Todo trabalho concluído no projeto deve atualizar este documento na mesma entrega, com evidências verificáveis. O próximo chat deve começar por ele e conferir o estado real do GitHub antes de agir.

## 1. Endereços oficiais

- **GitHub — código-fonte e histórico:** https://github.com/andre-afirmativo/anteve-lab-novo
- **Web — endereço público configurado:** https://andre-afirmativo.github.io/anteve-lab-novo/

O endereço Web configurado não prova, isoladamente, que a versão mais recente foi publicada. Código integrado em `main`, workflow concluído e publicação acessível são estados diferentes.

## 2. Identidade e isolamento do projeto

O ANTEVÊ LAB NOVO é um laboratório web independente para construir e validar a nova experiência ANTEVÊ. Não confundir nem misturar com:

- o Antevê atual/privado;
- o antigo Antevê Lab em `andre-afirmativo/app-andre-lab010`;
- o ANTEVÊ VISUAL em `andre-afirmativo/anteve-visual`;
- qualquer outro repositório, branch, aplicativo ou ambiente.

Não copiar alterações, credenciais, configurações, dados ou identidade de outro projeto sem instrução expressa. Toda execução deve declarar e confirmar o repositório e a branch-alvo antes de escrever.

## 3. Estado consolidado conhecido

### 3.1 Fundação técnica

A fundação técnica foi integrada à `main` pela **PR #11**, com commit de integração registrado como `47993dbbfbda023b14f6fc4767721b8dbb4c76cc`.

O trabalho incluiu:

- **Etapa 7.4:** ajuste do mapeador arquitetural para validar as páginas-base sem bloquear módulos e páginas futuras ainda em construção; 21/21 testes do mapeador aprovados.
- **Etapa 7.5:** testes funcionais de navegador cobrindo nove rotas e elementos centrais da aplicação; 9/9 testes aprovados.
- **Etapa 7.6:** inclusão das diretrizes de arquitetura funcional em `docs/arquitetura/DIRETRIZES-ARQUITETURA-FUNCIONAL.md`.

Esses resultados são o registro da validação daquela integração. Antes de uma nova entrega, executar novamente os testes pertinentes e registrar os resultados atuais; não tratar resultados históricos como prova de que o código atual continua aprovado.

### 3.2 Registro dos endereços

A **PR #12** integrou o primeiro registro dos endereços oficiais e das regras de confirmação de publicação. A diretriz atual substitui a versão resumida anterior e amplia seu papel para referência de continuidade e histórico de mudanças.

### 3.3 Aplicativo: o que existe e o que não se deve presumir

O repositório contém uma fundação web com Shell global, navegação por hash, páginas independentes, componentes compartilhados e documentação gerada pelo mapeador.

O README e a documentação arquitetural descrevem páginas iniciais com **dados fictícios** e uma integração com o motor financeiro ainda separada. A matriz de validação gerada pelo mapeador registrou que não foi detectada persistência, API/rede ou conexão de banco no código analisado.

Portanto, não declarar como implementados sem evidência atual:

- motor financeiro real;
- persistência real e banco de dados;
- sincronização entre dispositivos ou ambientes;
- autenticação e autorização integradas a dados financeiros reais;
- integrações externas, cotações ou serviços de produção.

A interface e a fundação técnica não equivalem a essas capacidades. O desenvolvimento deve passar agora à construção das funcionalidades reais, sem criar novas etapas artificiais de preparação.

## 4. Ordem obrigatória de leitura para continuidade

Ao iniciar uma nova sessão ou retomar o projeto:

1. Ler integralmente esta diretriz.
2. Ler `README.md` para entender execução, Shell, navegação e registro de páginas.
3. Ler `docs/arquitetura/DIRETRIZES-ARQUITETURA-FUNCIONAL.md`.
4. Ler `docs/arquitetura/MAPA-GERAL.md` e `docs/arquitetura/MAPA-FUNCIONAL.md`.
5. Ler `docs/arquitetura/MAPA-TELAS-NAVEGACAO.md` e `docs/arquitetura/INVENTARIO-MODULOS-COMPONENTES.md`.
6. Ler `docs/arquitetura/MAPA-DADOS-CONECOES.md`, `MAPA-DEPENDENCIAS-IMPACTOS.md), `MAPA-ALTERACOES-ARQUIVOS.md` e `CATALOGO-COMPONENTES-GLOBAIS.md`.
7. Ler `docs/arquitetura/MATRIZ-VALIDACAO.md`.
8. Conferir no GitHub a branch `main`, o commit atual, as PRs relevantes, os workflows e os arquivos realmente presentes. Se algum nome de documento tiver mudado, localizar o documento equivalente na árvore atual; não presumir que um registro antigo ainda descreve o repositório.

Os mapas são documentos de apoio gerados/atualizados pelo mapeador. A diretriz mestra registra decisões, estado, histórico e instruções de continuidade; não substitui os mapas técnicos.

## 5. Direção visual aprovada

Preservar a direção visual definida para o ANTEVÊ:

- fundo escuro profundo `#090A0F`;
- interface aberta, sem excesso de caixas, contornos ou faixas pesadas;
- hierarquia baseada em tipografia, alinhamento e espaçamento;
- ações discretas e sutis;
- semântica de cores: âmbar para saldo/equilíbrio/estável; verde para entradas e estados positivos; vermelho/coral para saídas e alertas; ciano para Diários; roxo para Cartões;
- respeitar os três temas V13, mantendo contraste e semântica em cada tema.

Não substituir essa direção por uma estética diferente sem autorização do usuário.

## 6. Organização modular e rastreabilidade obrigatórias

Cada funcionalidade deve ter identidade arquitetural própria e ser rastreável como um módulo coerente. Um módulo pode conter vários arquivos e camadas, mas suas responsabilidades, regras e dependências devem ser explícitas.

Separar, conforme a necessidade real da funcionalidade:

- página e apresentação;
- componentes visuais próprios e compartilhados;
- casos de uso e coordenação da aplicação;
- entidades, cálculos, regras e invariantes do domínio;
- contratos, portas e interfaces;
- adaptadores e infraestrutura;
- testes e documentação.

Regras:

1. Não espalhar regras financeiras pelas páginas ou componentes visuais.
2. Não duplicar regras de negócio entre módulos.
3. Não esconder dependências em variáveis globais, eventos ou acoplamentos implícitos.
4. Não fazer páginas acessarem diretamente SDKs de banco, clientes HTTP ou provedores; usar casos de uso e contratos apropriados.
5. Reutilizar componentes compartilhados apenas quando houver responsabilidade comum clara.
6. Manter conexões entre módulos explícitas, documentadas e testáveis.
7. Não criar camadas ou abstrações sem necessidade concreta; a arquitetura deve acompanhar os casos de uso reais.

### 6.1 Critério de rastreabilidade de cada funcionalidade

Ao implementar ou alterar um módulo, registrar e conferir:

- identificador e finalidade do módulo;
- páginas e rotas envolvidas;
- arquivos e responsabilidades;
- componentes próprios e compartilhados;
- casos de uso, regras e cálculos;
- contratos, eventos e integrações;
- dependências de entrada e módulos consumidores;
- testes associados e impactos esperados.

Uma funcionalidade não está arquiteturalmente concluída apenas porque sua tela aparece ou porque um fluxo visual funciona. Deve ser possível localizar sua implementação, entender suas regras, reconhecer suas dependências e identificar seus testes.

### 6.2 Mapeador arquitetural

O mapeador atual, em `scripts/architecture-map.mjs`, faz análise estática; não executa o aplicativo e não garante descobrir todas as relações semânticas ou dinâmicas. Avisos e relações ambíguas exigem conferência manual. Não afirmar que ele detecta algo que não esteja implementado e coberto por teste.

Evoluir o mapeador quando necessário para identificar, com evidência e testes:

- identidade do módulo;
- páginas, rotas e componentes;
- casos de uso, serviços e regras;
- arquivos e responsabilidades;
- dependências, consumidores e impactos;
- eventos, contratos e integrações;
- testes e cobertura de rastreabilidade.

A cada funcionalidade, atualizar os mapas/inventários pertinentes, conferir arquivos e responsabilidades, verificar dependências e duplicações, executar os testes do mapeador e corrigir inconsistências. Não deixar a atualização de rastreabilidade para o fim do aplicativo.

## 7. Protocolo de execução e autoridade de decisão

O usuário define prioridades, escopo e decisões. O assistente deve executar o pedido autorizado sem ampliar o escopo por iniciativa própria.

Fluxo obrigatório:

1. Investigar a implementação atual na branch e no commit reais.
2. Ler os arquivos relacionados e identificar dependências, consumidores, riscos e testes.
3. Explicar o escopo e os impactos quando houver decisão a confirmar.
4. Aguardar a autorização explícita **EXECUTE** antes de modificar arquivos.
5. Após autorização, trabalhar em branch própria e seguir o fluxo de Pull Request para integrar em `main`; não fazer alterações diretas em `main`.
6. Executar testes relevantes, corrigir falhas e validar a integração.
7. Atualizar documentação, mapas e esta diretriz na mesma entrega.
8. Informar apenas resultados confirmados, incluindo arquivos, módulos, testes, PR, commit, integração e pendências.
9. Não publicar na Web nem executar publicação/entrega externa sem pedido expresso.
10. Não ocultar falhas, limitações ou verificações que não puderam ser feitas.

Não pedir ao usuário para repetir informações já presentes nesta diretriz ou confirmáveis no repositório. Se houver conflito entre este documento e o estado real do GitHub, o estado real deve ser investigado; corrigir a diretriz com evidência, sem apagar o histórico.

## 8. Atualização obrigatória desta própria diretriz

Este arquivo é um **registro vivo**. Toda entrega funcional, arquitetural, documental ou de infraestrutura concluída no ANTEVÊ LAB NOVO deve atualizar esta mesma diretriz, preferencialmente na mesma PR da alteração correspondente.

Cada entrada nova no histórico deve conter:

- data da atualização;
- resumo objetivo do que mudou;
- módulo/área afetada;
- caminhos dos arquivos relevantes;
- PR e URL;
- commit integrado na `main`;
- testes executados e resultados;
- estado da publicação, quando aplicável;
- pendências, limitações e próximo ponto de retomada.

Regras de integridade do histórico:

1. Acrescentar uma entrada nova; não apagar nem reescrever entradas históricas para esconder o estado anterior.
2. Não registrar uma alteração como concluída antes de estar integrada e confirmada no repositório.
3. Não marcar testes como aprovados sem execução e resultado verificáveis.
4. Distinguir claramente **proposto**, **em andamento**, **integrado**, **validado** e **publicado**.
5. Se uma PR for revertida ou uma funcionalidade deixar de existir, registrar a reversão como nova entrada e corrigir o estado atual, preservando o histórico.
6. Atualizar também os documentos técnicos especializados; esta diretriz resume o estado e aponta para eles, não os substitui.
7. Se uma entrega não puder atualizar este arquivo na mesma PR por motivo técnico, registrar a pendência e concluí-la na primeira alteração documental seguinte, antes de declarar a continuidade encerrada.

### 8.1 Modelo de entrada do histórico

Use este formato para cada nova atualização:

```markdown
### AAAA-MM-DD — Título curto da entrega

- **Estado:** integrado / validado / publicado / parcial / revertido.
- **Resumo:** ...
- **Módulo(s):** ...
- **Arquivos/documentos:** ...
- **PR:** #... — URL.
- **Commit integrado:** `SHA completo`.
- **Testes:** comando ou workflow; resultado observado.
- **Publicação:** não solicitada / pendente / confirmada com evidência.
- **Pendências e riscos:** ...
- **Próxima retomada:** ...
```

## 9. Verificação obrigatória de publicação Web

Quando o usuário autorizar uma publicação Web:

1. Identificar o commit exato que deve ser disponibilizado.
2. Verificar a execução do workflow **pages build and deployment** associada ao commit.
3. Confirmar que a execução terminou com sucesso.
4. Abrir e testar o endereço público.
5. Só declarar a versão publicada quando commit, workflow e acesso ao endereço tiverem sido confirmados.

Se o workflow estiver pendente, falhar ou não puder ser localizado, informar que a publicação não foi confirmada. Não confundir endereço configurado, merge na `main` e publicação efetiva.

## 10. Estado atual e ponto de retomada

**Último estado consolidado registrado nesta atualização:** fundação técnica integrada; documentação arquitetural disponível; interface inicial estruturada; desenvolvimento das funcionalidades reais é o próximo foco.

**Ponto de retomada:** antes de escolher ou implementar a próxima funcionalidade, o próximo chat deve conferir a `main` atual, ler esta diretriz e os documentos da seção 4, inspecionar o estado real da aplicação e então investigar o pedido/prioridade definido pelo usuário. Não presumir que motor financeiro, banco, persistência ou sincronização estejam prontos.

**Publicação Web:** endereço configurado na seção 1; a publicação do commit mais recente deve ser verificada no workflow e no navegador antes de ser declarada confirmada.

## 11. Histórico de atualizações

### 2026-12-12 — Consolidação da diretriz mestra e do histórico vivo

- **Estado:** integrado; PR #13 confirmada como merged.
- **Resumo:** consolidação das informações de continuidade, histórico da fundação, estado real conhecido, ordem de leitura, direção visual, modularidade, rastreabilidade, protocolo de autorização e atualização obrigatória deste próprio arquivo.
- **Módulo(s):** documentação e governança do projeto; nenhum módulo funcional alterado.
- **Arquivos/documentos:** `docs/DIRETRIZ-MESTRA-CONTINUIDADE.md`.
- **PR:** [#13 — consolidação da diretriz mestra viva](https://github.com/andre-afirmativo/anteve-lab-novo/pull/13).
- **Commit integrado:** `4139557e392851a8b0adeb7bae63975b9fa6e549` (squash merge da PR #13).
- **Testes:** alteração exclusivamente documental; conteúdo conferido na branch e PR #13 confirmada como integrada.
- **Publicação:** não solicitada; nenhuma publicação Web acionada.
- **Pendências e riscos:** a publicação do commit mais recente precisa ser verificada separadamente quando solicitada.
- **Próxima retomada:** conferir a `main` e iniciar a próxima funcionalidade real conforme prioridade do usuário.


### 2026-12-12 — Ajuste de alinhamento do calendário no cabeçalho

- **Estado:** em validação na PR #15.
- **Resumo:** centralização geométrica do seletor de calendário no cabeçalho, mantendo menu à esquerda, ações à direita e a seta centralizada abaixo do texto/número selecionado nos modos dia, mês e ano.
- **Módulo(s):** componente global de cabeçalho.
- **Arquivos/documentos:** `pecas/cabecalho/cabecalho.css`; mapas arquiteturais gerados.
- **PR:** [#15 — Ajusta alinhamento do calendário no cabeçalho](https://github.com/andre-afirmativo/anteve-lab-novo/pull/15).
- **Commit proposto:** `0a08c19b70a9c5bd0649cbf070ac502aeb7150df`.
- **Testes:** testes unitários do mapeador aprovados; validação de navegador em andamento na atualização deste registro.
- **Publicação:** não solicitada; não iniciar publicação Web.
- **Pendências e riscos:** aguardar conclusão dos workflows da PR e integração.
- **Próxima retomada:** confirmar os resultados dos workflows e o estado da integração.

### 2026-12-12 — Correção do cabeçalho e versionamento automático

- **Estado:** em validação na PR.
- **Resumo:** remoção do deslocamento vertical do seletor de período; aproximação dos botões Antevê Inteligente e alertas; criação de rotina que incrementa a versão patch, registra versão anterior/data e atualiza os identificadores de cache a cada entrega integrada na `main`.
- **Módulo(s):** cabeçalho global; inicialização do Shell; carregamento de páginas; automação de entrega.
- **Arquivos/documentos:** `pecas/cabecalho/cabecalho.css`, `scripts/version-bump.mjs`, `.github/workflows/version-bump.yml`, `base/layout.js`, `index.html`, `base/registro-paginas.js`.
- **PR:** em abertura/validação.
- **Commit integrado:** pendente.
- **Testes:** pendentes dos workflows de Pull Request; não declarar validação visual até executar os testes de navegador.
- **Publicação:** não solicitada; não publicar Web nesta entrega.
- **Pendências e riscos:** atualizar os mapas gerados e validar o comportamento responsivo e o versionamento em execução.
- **Próxima retomada:** concluir os testes, sincronizar os mapas e corrigir qualquer falha antes de integrar.



### 2026-12-12 — Organização estrutural da tela Recursos

- **Estado:** em validação na PR #17.
- **Resumo:** reorganização da tela Recursos em Financeiro, Consultas, Ferramentas e Organização; “Exportar informações” foi movido de Consultas para Ferramentas. Itens sem módulo implementado permanecem como estrutura não navegável; quando o módulo correspondente for registrado, a linha passa a abrir sua rota.
- **Módulo(s):** Recursos.
- **Arquivos/documentos:** `paginas/recursos/recursos.js`.
- **PR:** [#17 — Organiza a estrutura da tela Recursos](https://github.com/andre-afirmativo/anteve-lab-novo/pull/17).
- **Commit proposto:** `e335d680fdb3f3b4df65869247257ee432bfce87`.
- **Testes:** aguardando workflows de mapeamento arquitetural e validação no navegador; não declarar aprovado antes dos resultados.
- **Publicação:** não solicitada; não iniciar publicação Web.
- **Pendências e riscos:** confirmar que a ordem e os itens correspondem à estrutura aprovada; validar atualização de links quando novos módulos forem registrados.
- **Próxima retomada:** concluir validações da PR #17 e integrar somente após aprovação.

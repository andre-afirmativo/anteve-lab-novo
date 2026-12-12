# DIRETRIZ MESTRA DE EXECUÇÃO, CONTINUIDADE E ENTREGA — ANTEVÊ LAB NOVO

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
9. Toda modificação no aplicativo deve ser publicada na Web para teste do usuário, como etapa obrigatória da própria entrega. A publicação deve ocorrer após integração e validações técnicas, sem exigir pedido adicional a cada modificação. Não publicar alterações documentais isoladas que não modifiquem o aplicativo, salvo solicitação expressa.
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

Para toda modificação do aplicativo, a publicação Web para teste do usuário é obrigatória. Aplicar o seguinte procedimento:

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
- **Commit integrado:** `e9bf67584812577e47e9b53ff7d3b5b8ef05c830` (squash merge).
- **Testes:** pendentes dos workflows de Pull Request; não declarar validação visual até executar os testes de navegador.
- **Publicação:** não solicitada; não publicar Web nesta entrega.
- **Pendências e riscos:** atualizar os mapas gerados e validar o comportamento responsivo e o versionamento em execução.
- **Próxima retomada:** concluir os testes, sincronizar os mapas e corrigir qualquer falha antes de integrar.



## 12. Protocolo obrigatório de execução até a entrega completa

Esta seção complementa as seções 7, 8 e 9 e elimina a possibilidade de encerrar uma execução autorizada apenas porque uma PR foi aberta, um primeiro teste falhou ou uma etapa intermediária foi concluída.

### 12.1 Responsabilidade de ponta a ponta

Quando o usuário autorizar um escopo com **EXECUTE**, o assistente assume a condução operacional desse escopo até o último resultado autorizado e verificável. Isso inclui, conforme aplicável:

1. Confirmar repositório, branch-base, commit e escopo exatos.
2. Investigar o código e a documentação relacionados antes de alterar.
3. Implementar todo o escopo aprovado, sem incluir mudanças alheias.
4. Executar os testes, verificações estáticas, validações funcionais e de responsividade pertinentes.
5. Corrigir as falhas encontradas e repetir os testes afetados; não parar na primeira falha.
6. Atualizar mapas, inventários, documentação especializada e esta diretriz.
7. Criar/atualizar a branch e a Pull Request.
8. Acompanhar os checks e workflows até estados finais; investigar falhas, corrigir o que estiver dentro do escopo e reexecutar.
9. Integrar na `main` quando os critérios de validação e os checks exigidos estiverem aprovados e não houver decisão adicional reservada ao usuário.
10. Acompanhar automações pós-merge, inclusive versionamento automático, até terminarem; confirmar o commit final resultante.
11. Quando a publicação estiver autorizada, acompanhar o workflow de publicação e validar a versão efetivamente servida.
12. Entregar um relatório objetivo com evidências, links e pendências reais.

Não encerrar a execução com expressões como “PR criada”, “workflow iniciado” ou “aguardando” quando ainda houver ações possíveis dentro do escopo autorizado. Uma etapa intermediária não equivale à entrega.

### 12.2 Tratamento de falhas e impedimentos

- Falha de teste exige diagnóstico, correção e nova execução dos testes pertinentes.
- Falha de workflow exige inspeção dos logs disponíveis, identificação da causa, correção dentro do escopo e nova execução.
- Divergência nos mapas exige regeneração/atualização, conferência do diff e repetição da validação documental.
- Conflitos de integração exigem atualização segura da branch e nova validação; nunca descartar alterações alheias para forçar a integração.
- Não ignorar, desabilitar ou contornar testes/checks para obter aprovação artificial.
- Não declarar sucesso com base em workflow apenas iniciado, execução parcial ou evidência antiga.
- Se houver impedimento externo real (permissão ausente, indisponibilidade do serviço, segredo/configuração inacessível ou decisão exclusiva do usuário), registrar exatamente o bloqueio, a evidência disponível, o que já foi concluído e a única ação necessária para retomar. Não apresentar uma falha corrigível como impedimento externo.

### 12.3 Autoridade para integrar e publicar

- **EXECUTE**, após escopo definido e autorizado, permite concluir a implementação, corrigir falhas, abrir PR e integrar na `main` quando os critérios e checks estiverem aprovados. Não solicitar nova autorização para cada etapa operacional já contida no escopo.
- A integração de uma modificação do aplicativo deve ser seguida de publicação Web para teste, mesmo que o pedido original não repita a palavra “publicar”. Essa publicação é parte obrigatória do fluxo de entrega já autorizado.
- Alterações exclusivamente documentais, sem mudança no aplicativo, não exigem publicação Web. Se a documentação alterar o protocolo operacional de publicação, atualizar a diretriz e aplicar a regra às próximas modificações do aplicativo.
- Ações destrutivas, mudanças fora do escopo, alteração de credenciais, custos ou decisões irreversíveis não previstas continuam exigindo autorização específica.
- Nunca alterar outros repositórios, aplicativos ou branches fora do projeto definido.

### 12.4 Link permanente e conferência obrigatória da Web

Em toda entrega que modifique o aplicativo, a publicação Web para teste é obrigatória e a resposta final deve conter o **link permanente de acesso à aplicação**, e não apenas o link da PR, do workflow ou de um preview temporário.

Para este projeto, o endereço público permanente configurado é:

**https://andre-afirmativo.github.io/anteve-lab-novo/**

A entrega Web só pode ser marcada como publicada e validada depois de:

1. Confirmar o commit integrado que originou a publicação.
2. Confirmar que o workflow de Pages correspondente terminou com sucesso.
3. Abrir o link permanente acima após a publicação.
4. Conferir que a aplicação carrega e que a versão/alteração entregue está presente; quando possível, testar os fluxos afetados pela mudança.
5. Registrar na diretriz a URL permanente, o commit publicado, o workflow/run e o resultado observado.
6. Informar o link em destaque na resposta final, para o usuário abrir e conferir diretamente.

Se o link permanente estiver indisponível, servir conteúdo antigo ou não refletir a entrega, não declarar publicação concluída. Investigar e corrigir dentro do escopo autorizado. Se não for possível resolver por impedimento externo, explicar com precisão e manter o estado como pendente/não confirmado.

O link permanente também deve ser informado quando a Web já estiver publicada e o usuário pedir apenas conferência. Distinguir sempre:
- **Link permanente:** endereço público estável da aplicação.
- **Preview:** endereço temporário de revisão, quando existir.
- **GitHub/PR:** endereço do código e da revisão.
- **Workflow:** evidência técnica da execução da publicação.

### 12.5 Critérios de encerramento e linguagem de status

Uma execução só pode ser encerrada como:

- **EXECUTADA:** todas as alterações autorizadas foram realizadas.
- **INTEGRADA:** alterações incorporadas à `main`, com commit confirmado.
- **VALIDADA:** testes e verificações pertinentes executados e aprovados.
- **PUBLICADA:** workflow de publicação concluído com sucesso e aplicação conferida no link permanente.
- **ENTREGUE:** todos os estados exigidos pelo pedido do usuário foram atingidos, com links e evidências fornecidos.

Esses estados não são sinônimos. Usar somente os que tiverem evidência. Se o pedido exigir publicação, não declarar **ENTREGUE** enquanto publicação e conferência do link permanente estiverem pendentes.

A resposta final de uma entrega deve informar, conforme aplicável: PR, commit integrado, workflows e resultados, versão publicada, link permanente clicável, conferência realizada, testes/fluxos verificados e pendências remanescentes. Não terminar apenas com uma descrição do que foi tentado.

### 2026-12-12 — Protocolo de execução até a entrega e link permanente

- **Estado:** registrado nesta branch; aguardando validação e integração.
- **Resumo:** definição de responsabilidade de ponta a ponta após EXECUTE, correção e repetição de testes, acompanhamento de workflows e automações pós-merge, critérios de integração/publicação, critérios de encerramento e entrega obrigatória do link permanente da Web com conferência real.
- **Módulo(s):** governança, continuidade e publicação.
- **Arquivos/documentos:** `docs/DIRETRIZ-MESTRA-CONTINUIDADE.md`.
- **PR:** a registrar após abertura.
- **Commit integrado:** pendente.
- **Testes:** alteração documental; validar consistência do Markdown e conferir a diretriz após integração.
- **Publicação:** não solicitada nesta operação; nenhuma publicação Web deve ser acionada.
- **Pendências e riscos:** validar checks da PR, integrar na `main` e confirmar o conteúdo integrado.
- **Próxima retomada:** usar este protocolo em toda execução autorizada; quando uma entrega Web for solicitada, apresentar e conferir o link permanente https://andre-afirmativo.github.io/anteve-lab-novo/.


### 2026-12-12 — Publicação Web obrigatória após toda modificação do aplicativo

- **Estado:** proposta documental em branch; aguardando validação e integração.
- **Resumo:** estabelece que toda modificação do aplicativo deve ser integrada, validada e publicada na Web para teste do usuário, sem exigir novo pedido explícito de publicação a cada entrega. A exceção são alterações exclusivamente documentais que não modifiquem o aplicativo.
- **Módulo(s):** governança, continuidade e entrega Web.
- **Arquivos/documentos:** `docs/DIRETRIZ-MESTRA-CONTINUIDADE.md`.
- **PR:** [#20 — consolida diretriz mestra de execução e entrega](https://github.com/andre-afirmativo/anteve-lab-novo/pull/20).
- **Commit integrado:** pendente.
- **Testes:** conferência textual das regras e consistência das seções 7, 9, 12.3 e 12.4; checks automáticos da PR pendentes.
- **Publicação:** não aplicável a esta alteração exclusivamente documental.
- **Pendências e riscos:** integrar a atualização na `main` após checks; confirmar o texto integrado.
- **Próxima retomada:** aplicar publicação Web obrigatória a toda próxima modificação do aplicativo e entregar o link permanente verificado.


## 13. Critérios operacionais completos de implementação

Toda implementação deve respeitar o escopo autorizado e os critérios definidos pelo usuário. Antes de codificar, registrar o comportamento esperado e os critérios objetivos de aceite. A investigação deve identificar a implementação real, regras de negócio, dependências, consumidores, riscos, testes existentes e possíveis efeitos colaterais.

A implementação deve preservar funcionalidades não relacionadas, contemplar estados de carregamento, vazio, erro e sucesso quando aplicáveis, manter responsividade, acessibilidade e navegação coerentes, e evitar funcionalidades fictícias ou simulações apresentadas como capacidades reais.

## 14. Validação e correção obrigatórias

Conforme a natureza da alteração, executar testes unitários, de integração, funcionais, de navegador, navegação, responsividade, acessibilidade, mapeador, dependências e console. Testar também os fluxos existentes que possam ter sido afetados.

Uma tela abrir ou um botão responder não comprova a validação funcional. A validação deve cobrir o comportamento esperado e os critérios objetivos de aceite.

Quando houver falha:
1. Consultar o resultado e os logs.
2. Identificar a causa real.
3. Localizar o arquivo, módulo ou processo responsável.
4. Corrigir a causa, sem desabilitar testes ou reduzir critérios.
5. Reexecutar o teste afetado e as verificações relacionadas.
6. Confirmar que a correção não introduziu regressões.

Falhas corrigíveis não podem ser encerradas como impedimentos externos. Se um impedimento externo real bloquear a continuidade, registrar a evidência, a operação indisponível e a condição necessária para retomar.

## 15. Pull Request, integração e proteção da main

Toda alteração deve ser desenvolvida em branch própria e proposta por Pull Request direcionada à `main`. A PR deve descrever objetivo, escopo, arquivos, módulos, testes, resultados, atualização dos mapas, riscos e pendências.

Acompanhar todos os checks e workflows até estados finais. Não integrar com conflitos ou verificações obrigatórias pendentes. Se houver conflito, atualizar a branch com segurança, preservar alterações de terceiros e repetir as validações. Após a integração, confirmar o commit efetivamente incorporado à `main`.

Não fazer alterações diretamente na `main`. Não forçar merge, contornar proteção ou declarar integração com base apenas na existência de uma PR.

## 16. Publicação Web e controle de versão

Toda modificação funcional do aplicativo deve ser publicada na Web para teste do usuário, como parte da entrega autorizada. Não é necessário novo pedido explícito de publicação. Alterações exclusivamente documentais, sem mudança no aplicativo, não exigem publicação Web.

Endereço permanente:
https://andre-afirmativo.github.io/anteve-lab-novo/

A publicação só pode ser confirmada após verificar o commit publicado, o workflow de Pages concluído com sucesso, a aplicação acessível no endereço permanente e a presença da alteração entregue. Testar os fluxos afetados sempre que possível.

Quando houver versionamento automático, acompanhar sua execução após a integração e confirmar a versão resultante, os identificadores de cache e os arquivos servidos. Merge não comprova atualização da Web. Se a aplicação servir versão antiga, investigar cache, versionamento e publicação antes de encerrar.

## 17. Atualização do histórico e dos documentos arquiteturais

Toda entrega deve atualizar os mapas pertinentes e esta diretriz, preferencialmente na mesma PR. Registrar data, objetivo, funcionalidades e módulos afetados, arquivos, PR, commit integrado, testes e resultados, versão, workflow de publicação, link permanente, resultado da conferência Web e pendências.

Não apagar registros anteriores nem reescrever o histórico para ocultar falhas, reversões ou mudanças de estado. Acrescentar registros corretivos com evidências. Conferir os arquivos gerados pelo mapeador, diferenças em relação aos arquivos versionados e testes do mapeador. Não liberar PR com mapas inconsistentes.

## 18. Estados oficiais de conclusão

Utilizar os estados separadamente e somente com evidência:

- **EXECUTADA:** implementação autorizada realizada.
- **INTEGRADA:** alteração incorporada à `main`, com commit confirmado.
- **VALIDADA:** testes pertinentes executados e aprovados.
- **PUBLICADA:** workflow de publicação concluído com sucesso e Web conferida.
- **ENTREGUE PARA TESTE:** alteração publicada e link permanente fornecido ao usuário.
- **APROVADA PELO USUÁRIO:** usuário conferiu e aprovou o resultado.

PR aberta não é entrega. Workflow iniciado não é validação. Merge não é publicação. Endereço configurado não prova que a alteração está publicada.

## 19. Resposta obrigatória ao final de cada entrega

A resposta final deve apresentar, conforme aplicável:
1. O que foi implementado.
2. Módulos e arquivos alterados.
3. Link da PR.
4. Commit integrado.
5. Versão resultante.
6. Testes e workflows com resultados.
7. Link permanente da Web.
8. Confirmação de que a alteração está presente na Web.
9. Pendências reais.

Em entregas funcionais, destacar o endereço permanente para teste. Não encerrar com apenas um resumo de tentativas ou com a informação de que existe uma PR. Se alguma etapa não foi concluída, declarar o estado exato e a evidência do impedimento.

## 20. Continuidade entre conversas e regra final

Todo novo chat deve começar lendo esta diretriz diretamente da `main`, conferir repositório, branch, commit, PRs, workflows e publicação Web, recuperar o último ponto de trabalho e continuar a partir do estado real. Não presumir que o estado de uma conversa anterior continua válido e não exigir que o usuário reconstrua manualmente o histórico.

O objetivo é entregar um aplicativo funcional, organizado, rastreável, validado e disponível na Web para teste. Toda modificação funcional deve chegar à Web; toda entrega deve ter evidência; toda falha corrigível deve ser tratada; toda atualização deve preservar a continuidade. Nenhuma etapa intermediária pode ser apresentada como conclusão.

## 21. Registro de reconciliação da diretriz — 2026-12-12

- **Estado:** integrada à main pela PR #20; checks da PR aprovados.
- **Resumo:** consolida os critérios operacionais apresentados pelo usuário nas seções 13 a 20, preservando as seções anteriores, os mapas referenciados e o histórico já existente. O título foi alinhado ao nome completo da diretriz.
- **Repositório/branch-base:** `andre-afirmativo/anteve-lab-novo`, `main` em `90e208b010382acd3e9a8c16e10c2d74cdcd4e48`.
- **Arquivos/documentos:** `docs/DIRETRIZ-MESTRA-CONTINUIDADE.md`.
- **PR:** pendente de abertura.
- **Commit integrado:** pendente.
- **Testes:** workflow `Sincronizar mapas arquiteturais` aprovado (run [48953094289](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48953094289)); workflow `Validar execução no navegador` aprovado (run [48953094295](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48953094295)).
- **Publicação Web:** não aplicável; nenhum arquivo funcional do aplicativo foi alterado.
- **Pendências:** nenhuma pendência relativa à integração documental. O push na main também acionou automações gerais; os resultados finais de publicação e smoke pós-merge são registrados separadamente quando concluídos.
- **Próxima retomada:** utilizar esta versão consolidada como referência; conferir o estado atual da main e dos workflows antes de qualquer nova execução.


### 2026-12-12 — Reorganização e registro dinâmico da tela Recursos (PR #22)

- **Estado:** implementação atualizada na PR #22; validação, integração e publicação pendentes.
- **Resumo:** organiza os recursos em Financeiro, Consultas, Ferramentas e Organização; inclui automaticamente em “Outros recursos” qualquer módulo futuro registrado dinamicamente, atualizando a lista pelo evento `registro-paginas-atualizado`.
- **Módulo(s):** Recursos e navegação pelo RegistroPaginas.
- **Arquivos/documentos:** `paginas/recursos/recursos.js`, `paginas/recursos/recursos.css`, mapas arquiteturais gerados.
- **PR:** [#22 — Organiza a estrutura da tela Recursos](https://github.com/andre-afirmativo/anteve-lab-novo/pull/22).
- **Commit integrado:** pendente.
- **Testes:** pendentes dos workflows da PR; não declarar aprovação antecipada.
- **Publicação Web:** obrigatória após integração; pendente.
- **Pendências e riscos:** confirmar mapeador, teste de registro dinâmico, responsividade e publicação no endereço permanente.
- **Próxima retomada:** concluir checks, integrar e verificar a tela Recursos na Web.


### 2026-12-12 — Conclusão efetiva da PR #22 e publicação Web (registro corretivo)

Este registro atualiza o estado da entrada anterior da PR #22 sem apagar seu histórico de pendências e tentativas. A execução foi concluída e as evidências abaixo substituem os estados provisórios anteriores.

- **Estado:** EXECUTADA, INTEGRADA, VALIDADA, PUBLICADA e ENTREGUE PARA TESTE.
- **Resumo funcional:** tela Recursos organizada em Financeiro, Consultas, Ferramentas e Organização; recursos cadastrados apresentados conforme o registro real; módulos dinâmicos atualizam a lista por `registro-paginas-atualizado`; itens sem grupo conhecido aparecem em “Outros recursos”; entradas inválidas e IDs duplicados são descartados; lista vazia mantém os grupos e mensagens de estado; listener removido na desmontagem.
- **Módulos:** Recursos, RegistroPaginas e navegação.
- **Arquivos funcionais e testes:** `paginas/recursos/recursos.js`, `paginas/recursos/recursos.css`, `scripts/browser-smoke.test.mjs`.
- **Mapas:** `CATALOGO-COMPONENTES-GLOBAIS.md`, `INVENTARIO-MODULOS-COMPONENTES.md`, `MAPA-ALTERACOES-ARQUIVOS.md`, `MAPA-DADOS-CONECOES.md`, `MAPA-DEPENDENCIAS-IMPACTOS.md`, `MAPA-FUNCIONAL.md`, `MAPA-GERAL.md`, `MAPA-TELAS-NAVEGACAO.md` e `MATRIZ-VALIDACAO.md), sincronizados pelo procedimento oficial.
- **PR funcional:** [#22 — Organiza a estrutura da tela Recursos](https://github.com/andre-afirmativo/anteve-lab-novo/pull/22), integrada por squash merge.
- **Commit integrado da funcionalidade:** `ed753584bb47a841ae4395cdb52e82e12f402e88`.
- **PR corretiva de CI:** [#23 — Corrige a espera do smoke test pela publicação mais recente](https://github.com/andre-afirmativo/anteve-lab-novo/pull/23), integrada por squash merge.
- **Commit integrado da correção de CI:** `cda8cb7792e0f9bc029758b9d661e4d6c5397b1d`.
- **Correção operacional:** o smoke test passou a aguardar a publicação Pages correspondente ao HEAD atual da `main`, pois o versionamento automático substitui o SHA inicial do push. O versionamento também passou a ignorar alterações exclusivamente documentais em `docs/**`, evitando incrementos artificiais da versão do aplicativo.
- **Testes do mapeador:** aprovados na PR #22 (run [48956988337](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48956988337)), após integração (run [48957084023](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48957084023)) e na PR corretiva #23 (run [48957382192](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48957382192)).
- **Testes de navegador:** aprovados na PR #22 (run [48956988348](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48956988348)), na PR #23 (run [48957382194](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48957382194)) e na Web pública após a publicação final (run [48957476015](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48957476015)). O último smoke aguardou a publicação Pages do HEAD atual e executou os testes reais no endereço permanente com sucesso.
- **Versionamento:** versão final `v0.8.6`, anterior `v0.8.5`, cache/build `7`. Workflow de versionamento aprovado (run [48957476020](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48957476020)).
- **Commit do aplicativo efetivamente publicado:** `fa2b97912a98395c8c9ca596e272f1a875c2b4b9`.
- **Publicação Web:** GitHub Pages run [48957490887](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48957490887), concluído com sucesso para o commit do aplicativo publicado.
- **Endereço permanente:** https://andre-afirmativo.github.io/anteve-lab-novo/
- **Conferência pública:** smoke test de navegador no endereço permanente aprovado após confirmar a publicação da versão atual da `main`; a tela Recursos e os fluxos afetados foram exercitados sem falhas.
- **Histórico de falhas preservado:** tentativas anteriores de sincronização de mapas falharam enquanto os documentos gerados estavam divergentes; foram corrigidas pela geração oficial e sincronização dos nove mapas. A primeira publicação Pages do commit de integração foi cancelada pelo versionamento pós-merge; a publicação da versão versionada foi concluída com sucesso. A espera por SHA exato no smoke pós-merge foi corrigida na PR #23 e a execução pública final foi aprovada.
- **Pendências:** nenhuma pendência obrigatória desta entrega.
- **Sincronização documental:** os mapas arquiteturais foram regenerados pelo procedimento oficial e atualizados nesta mesma PR documental; o cache registrado no mapa de dependências corresponde ao build 7.
- **Próxima retomada:** iniciar novas atividades somente após ler esta diretriz e conferir o estado real da `main`, mantendo o endereço permanente como ambiente de teste.


### 2026-12-12 — Estrutura fixa de Recursos conforme referência do usuário

- **Estado:** implementação na branch `feat/recursos-estrutura-referencia`; validação e integração pendentes.
- **Resumo:** reproduz a ordem e os agrupamentos das capturas: Financeiro (Contas, Cartões, Diários, Economia, Objetivos, Desafios, Cashback e ANTEVÊ Inteligente), Ferramentas (Calculadoras e simuladores), Consultas (Atividades, Maiores gastos e Exportar informações) e Organização (Notas, Lista de Compras e Lixeira). As cores foram explicitamente desconsideradas: não houve alteração de paleta, tokens ou semântica cromática. Itens sem página registrada aparecem como estrutura sem link; rotas existentes continuam navegáveis. Itens fora da relação aprovada e a seção dinâmica “Outros recursos” deixam de ser exibidos.
- **Módulo(s):** Recursos e RegistroPaginas.
- **Arquivos:** `paginas/recursos/recursos.js`, `paginas/recursos/recursos.css`, `scripts/browser-smoke.test.mjs`.
- **PR:** pendente de abertura.
- **Commit integrado:** pendente.
- **Testes:** workflows de mapeamento e navegador pendentes.
- **Publicação Web:** pendente; obrigatória após integração.
- **Pendências e riscos:** os itens que ainda não possuem módulo/rota real serão apresentados sem navegação, para evitar links quebrados. Esta entrega organiza a entrada visual; não implementa as funcionalidades dessas páginas.
- **Próxima retomada:** concluir checks, corrigir falhas, integrar, acompanhar versionamento e Pages, validar a tela publicada e completar este registro com evidências.


### 2026-12-12 — Etapa 1: reconciliação do mapa com Recursos fixo

- **Estado:** em validação na PR #27.
- **Resumo:** mapeador passa a extrair os quatro grupos e 15 itens estáticos de Recursos, conferir IDs/títulos únicos e registrar quais itens possuem rota real. README e mapas deixam de afirmar que novos registros aparecem automaticamente na lista; o evento permanece descrito como atualização de disponibilidade dos destinos previstos.
- **Módulo(s):** Recursos, RegistroPaginas e mapeador arquitetural.
- **Arquivos/documentos:** `scripts/architecture-map.mjs`, `scripts/architecture-map.test.mjs`, `README.md`, nove documentos em `docs/arquitetura/`.
- **PR:** [#27 — Corrige o mapeamento da estrutura fixa de Recursos](https://github.com/andre-afirmativo/anteve-lab-novo/pull/27).
- **Commit integrado:** pendente.
- **Testes:** 22/22 testes unitários do mapeador aprovados; geração dos mapas aprovada; teste de navegador em andamento na atualização deste registro.
- **Publicação Web:** não aplicável a esta etapa, pois não altera código funcional do aplicativo.
- **Pendências e riscos:** concluir validação de navegador e sincronização final dos mapas antes de integrar.
- **Próxima retomada:** concluir PR #27; em seguida iniciar a etapa 2, auditando consumidores antes de remover qualquer código antigo.


### 13.1 Conteúdo provisório e critérios dos testes

Textos internos, títulos, descrições, rótulos, dados demonstrativos e botões/controles de apresentação das páginas em construção são provisórios e poderão ser substituídos durante a implementação funcional. Os testes automatizados não devem exigir a redação, o nome ou a composição visual desses elementos enquanto não houver especificação aprovada. Devem validar a estrutura semântica necessária, a existência de elementos principais, navegação por identificadores/rotas, comportamento funcional efetivamente especificado, acessibilidade estrutural, carregamento, integração e ausência de erros. Não usar conteúdo temporário como contrato de teste. Quando um texto, rótulo ou controle for definido como requisito funcional pelo usuário, testar esse requisito explicitamente.

### 2026-12-12 — Registro corretivo: PR #27 integrada

- **Estado:** INTEGRADA e VALIDADA.
- **Resumo:** a PR #27 corrigiu o mapeador para extrair e validar a estrutura fixa de Recursos (quatro grupos e quinze itens), mantendo o evento `registro-paginas-atualizado` apenas para atualizar a disponibilidade de destinos já previstos.
- **Arquivos/documentos:** `scripts/architecture-map.mjs`, `scripts/architecture-map.test.mjs`, `README.md` e os nove mapas em `docs/arquitetura/`.
- **PR:** [#27 — Corrige o mapeamento da estrutura fixa de Recursos](https://github.com/andre-afirmativo/anteve-lab-novo/pull/27).
- **Commit integrado:** `e5b0c295653de4abde479d50a03fcfbf4929c5fd`.
- **Testes:** 22/22 testes unitários do mapeador aprovados; checks de mapeamento e navegador da PR aprovados.
- **Publicação Web:** a alteração foi documental/mapeador; não exigiu nova publicação funcional.
- **Pendências:** nenhuma pendência da PR #27.

### 2026-12-12 — PR #28: remoção da demonstração de Meu Mês

- **Estado:** INTEGRADA, VALIDADA e PUBLICADA.
- **Resumo:** removida a demonstração fictícia da página Meu Mês; os testes deixaram de exigir textos de apresentação provisórios e mantiveram os contratos estruturais e funcionais. O teste de Recursos valida os quatro grupos, os quinze itens e a ordem aprovada.
- **Arquivos/documentos:** `paginas/meu-mes/meu-mes.js`, `scripts/browser-smoke.test.mjs`, esta diretriz e os nove mapas arquiteturais.
- **PR:** [#28 — Remove demonstração antiga de Meu Mês](https://github.com/andre-afirmativo/anteve-lab-novo/pull/28).
- **Commit integrado:** `95d7105944cab806f799b3440da5345457af445c`.
- **Testes da PR:** mapeador aprovado (run [48975097215](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48975097215)); navegador aprovado (run [48975097261](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48975097261)).
- **Pós-merge:** mapeador aprovado (run [48975186256](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48975186256)); navegador aprovado contra o endereço permanente após confirmar a publicação da `main` em `b5ce6103e70d83e251f1b2e8b34ea368d2301635` (run [48975186193](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48975186193)).
- **Versionamento:** workflow aprovado (run [48975186243](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48975186243)); versão `v0.8.10`, anterior `v0.8.9`, cache/build `11`.
- **Publicação Web:** Pages aprovado (run [48975200159](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48975200159)); commit publicado `b5ce6103e70d83e251f1b2e8b34ea368d2301635`. Smoke test confirmou resposta do endereço permanente e 10/10 testes aprovados.
- **Endereço permanente:** https://andre-afirmativo.github.io/anteve-lab-novo/
- **Pendências:** nenhuma pendência obrigatória da PR #28.

### 2026-12-12 — Etapa 2: limpeza de APIs e estilos legados comprovadamente sem uso

- **Estado:** em validação na PR #29.
- **Resumo:** após conferir consumidores nos módulos JavaScript, componentes e páginas, foi iniciada a remoção dos metadados e da listagem dinâmica antiga de Recursos (`mostrarEmRecursos` e `listarRecursos`). O registro extensível, `listar()`, a navegação SPA, `obter()`, o campo `itemMenuInferior` e o evento `registro-paginas-atualizado` permanecem. Também foram removidos estilos do scaffold antigo sem consumidores: cabeçalho/navegação antigos, hero/títulos de seção, grids, cards, badges, botão primário, agrupador de botões e espaçadores; mantidos os estilos estruturais do Shell e os botões secundários usados pelos componentes ativos. O CSS específico do Meu Mês foi limpo.
- **Módulo(s):** RegistroPaginas, estilos globais e Meu Mês.
- **Arquivos:** `base/registro-paginas.js`, `base/components.css`, `paginas/meu-mes/meu-mes.css`, `docs/DIRETRIZ-MESTRA-CONTINUIDADE.md` e mapas gerados.
- **PR:** [#29 — Remove APIs e estilos legados sem consumidores](https://github.com/andre-afirmativo/anteve-lab-novo/pull/29).
- **Commit integrado:** pendente.
- **Testes:** workflows da PR pendentes; a validação existente cobre nove rotas, Shell, menus, registro extensível, atualização de Recursos, navegação, responsividade e ausência de erros.
- **Publicação Web:** pendente após integração.
- **Pendências e riscos:** conferir a saída do gerador arquitetural, passar os dois workflows, integrar, acompanhar versionamento/Pages e validar o link permanente.
- **Próxima retomada:** concluir a PR #29, fazer uma revisão final do diff e da auditoria, e registrar a publicação efetiva.

### 2026-12-12 — Conclusão da etapa 2: limpeza de APIs e estilos legados (PR #29)

- **Estado:** EXECUTADA, INTEGRADA, VALIDADA, PUBLICADA e ENTREGUE PARA TESTE/HOMOLOGAÇÃO.
- **Resumo:** removidos do registro ativo os metadados antigos `mostrarEmRecursos` e a função `listarRecursos`, que não tinham consumidores internos. Permanecem `registrar()`, `obter()`, `listar()`, `itemMenuInferior`, a navegação SPA e o evento `registro-paginas-atualizado`. Foram retiradas regras CSS do scaffold antigo sem consumidores, preservando `.app-main`, `.app-footer`, `.btn` e `.btn--secondary`, utilizados pelo Shell e componentes ativos. O CSS específico de Meu Mês foi limpo.
- **Módulo(s):** RegistroPaginas, Shell global, estilos compartilhados, Meu Mês e validação de navegador.
- **Arquivos funcionais/testes:** `base/registro-paginas.js`, `base/components.css`, `paginas/meu-mes/meu-mes.css`, `scripts/browser-smoke.test.mjs`; nove mapas arquiteturais e esta diretriz.
- **PR:** [#29 — Remove APIs e estilos legados sem consumidores](https://github.com/andre-afirmativo/anteve-lab-novo/pull/29).
- **Commit integrado da limpeza:** `02a628469733b92d3278dacc1fe8f0d3aff11b55`.
- **Checks da PR:** mapeador aprovado (run [48975949681](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48975949681)); navegador aprovado (run [48975949720](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48975949720)).
- **Pós-merge:** mapeador aprovado (run [48976049282](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48976049282)); versão/cache atualizados com sucesso (run [48976049340](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48976049340)); teste de navegador pós-merge aprovado (run [48976049341](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48976049341)).
- **Versionamento final:** `v0.8.11`, anterior `v0.8.10`, build/cache `12`, atualização em `12/12/2026`.
- **Commit do aplicativo publicado:** `3f8add55cd0b27b5cb08e98b3a8f8a8babba94d2`.
- **Publicação Web:** Pages concluído com sucesso (run [48976061075](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48976061075)).
- **Conferência pública:** o smoke test aguardou o Pages confirmar o commit `3f8add55cd0b27b5cb08e98b3a8f8a8babba94d2`, confirmou resposta do endereço permanente e aprovou 10/10 testes, sem falhas.
- **Endereço permanente:** https://andre-afirmativo.github.io/anteve-lab-novo/
- **Pendências da limpeza:** nenhuma pendência obrigatória da etapa 2.
- **Limite desta entrega:** a limpeza não implementa o motor financeiro real, persistência, banco de dados ou sincronização. As páginas que ainda estão em estrutura inicial continuam identificadas como em construção; este encerramento valida a fundação Web, a estrutura de Recursos, a navegação e a limpeza aprovada, não a homologação de funcionalidades financeiras que ainda não existem.
- **Próxima retomada:** abrir a Web no endereço permanente e executar a homologação do escopo entregue; depois, definir a próxima funcionalidade real a desenvolver.

### 2026-12-12 — Esvaziamento da página Recursos

- **Estado:** implementação na branch `fix/recursos-pagina-vazia`; validação e integração pendentes.
- **Resumo:** remover o conteúdo interno de Recursos, mantendo a página, a rota `#/recursos` e o título “Recursos”. Removidos os quatro grupos, quinze itens, ícones, setas, links e o listener que reconstruía a lista após alterações do registro de páginas. A estrutura global, o menu inferior e as demais rotas permanecem fora do escopo.
- **Arquivos funcionais/testes:** `paginas/recursos/recursos.js`, `paginas/recursos/recursos.css`, `scripts/browser-smoke.test.mjs`, `scripts/architecture-map.mjs`, `scripts/architecture-map.test.mjs` e os nove mapas arquiteturais.
- **PR:** [#31 — Deixa a página Recursos sem conteúdo interno](https://github.com/andre-afirmativo/anteve-lab-novo/pull/31), aberta para validação.
- **Commit integrado:** pendente.
- **Testes:** validação do mapeador e teste de navegador atualizados; execução dos checks pendente.
- **Publicação Web:** pendente após integração e aprovação dos checks.
- **Pendências e riscos:** confirmar nos testes que a página exibe apenas o cabeçalho “Recursos”, que o evento `registro-paginas-atualizado` não insere conteúdo e que as demais rotas continuam funcionando.
- **Próxima retomada:** concluir checks, integrar por Pull Request, acompanhar versionamento e Pages e conferir o endereço permanente.

### 2026-12-12 — Fechamento da alteração: página Recursos vazia (PR #31)

- **Estado:** EXECUTADA, INTEGRADA, VALIDADA e PUBLICADA.
- **Correção do registro anterior:** a implementação inicialmente registrada como pendente foi concluída. A página mantém a rota `#/recursos` e apenas o título “Recursos”; não monta grupos, itens, ícones, setas, links ou conteúdo dinâmico.
- **PR:** [#31 — Deixa a página Recursos sem conteúdo interno](https://github.com/andre-afirmativo/anteve-lab-novo/pull/31), integrada.
- **Commit de integração:** `e384b828d1101d259b2b30500e47470a306d52b5`.
- **Checks da PR:** mapeador aprovado (run [48978310576](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48978310576), 22/22 testes); navegador aprovado (run [48978310566](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48978310566), 10/10 testes).
- **Pós-merge:** sincronização arquitetural aprovada (run [48978435986](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48978435986)); versionamento aprovado (run [48978435982](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48978435982)); GitHub Pages publicado com sucesso (run [48978463203](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48978463203)); smoke test contra a publicação aprovado (run [48978436029](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48978436029), 10/10 testes, sem falhas).
- **Versão publicada:** `v0.8.12`, anterior `v0.8.11`, em 12/12/2026.
- **Commit confirmado pelo Pages:** `29295090760286e732cde890064416e6db95a08f`.
- **Endereço permanente:** https://andre-afirmativo.github.io/anteve-lab-novo/
- **Pendências desta alteração:** nenhuma.


### 2026-12-12 — Reprodução inicial do menu lateral da V2 (PR #33)

- **Estado:** em validação na PR #33; ainda não integrado.
- **Resumo:** reproduz a hierarquia do menu lateral da V2 dentro da peça compartilhada existente. Inclui os três grupos e dez opções na ordem de referência, cabeçalho com avatar/saudação/nome/data fictícios, ação de acesso ao perfil e rodapé Sair separado. A opção condicional “Diferenças entre aparelhos” é controlada apenas por um sinalizador de demonstração, sem sincronização real.
- **Módulo(s):** peça compartilhada Menu Lateral e teste de navegador.
- **Arquivos:** `pecas/menu-lateral/menu-lateral.js`, `pecas/menu-lateral/menu-lateral.css`, `scripts/browser-smoke.test.mjs`, `README.md`.
- **PR:** [#33 — Reproduz a estrutura do menu lateral da V2](https://github.com/andre-afirmativo/anteve-lab-novo/pull/33).
- **Commit da branch:** `1010a1ccb68281ec63440de684b5f71b591bb4b6` (contém a implementação e o teste; documentação em atualização).
- **Testes:** 22/22 testes unitários do mapeador aprovados. Geração dos mapas aprovada; conferência da documentação apontou mapas desatualizados e está sendo corrigida. Teste de navegador da PR em execução na última verificação.
- **Publicação Web:** pendente de integração e validação final.
- **Limites:** nenhuma rota ou página foi criada ou conectada. Perfil e Sair permanecem ações de demonstração, sem autenticação. Dados continuam fictícios. Shell, cabeçalho global, menu inferior e motor financeiro não foram alterados.
- **Próxima retomada:** atualizar os mapas automáticos, concluir os testes da PR #33, integrar somente após aprovação e confirmar a publicação Web correspondente.


### 2026-12-12 — Fechamento da reprodução inicial do menu lateral da V2 (PR #33)

- **Estado:** EXECUTADA, INTEGRADA, VALIDADA e PUBLICADA.
- **Resumo:** o menu lateral existente agora reproduz os três grupos e os dez itens da V2 na ordem correta. O cabeçalho apresenta avatar genérico, saudação dinâmica, nome fictício, dia e data; o acesso ao perfil permanece uma ação separada. “Sair” permanece no rodapé como segunda ação independente. “Diferenças entre aparelhos” continua condicional e usa somente um sinalizador de demonstração.
- **Módulo(s):** peça compartilhada Menu Lateral e testes de navegador.
- **Arquivos:** `pecas/menu-lateral/menu-lateral.js`, `pecas/menu-lateral/menu-lateral.css`, `scripts/browser-smoke.test.mjs`, `README.md` e mapas arquiteturais.
- **PR:** [#33 — Reproduz a estrutura do menu lateral da V2](https://github.com/andre-afirmativo/anteve-lab-novo/pull/33), integrada por squash.
- **Commit integrado:** `5d3bdf4e4d9f9d4ccc7979bb46a4faad2bcdcd93`.
- **Testes da PR:** mapeador arquitetural aprovado (22/22 testes); smoke test de navegador aprovado.
- **Pós-merge:** sincronização dos mapas aprovada (workflow [48982018106](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48982018106)); versionamento/cache aprovado (workflow [48982018244](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48982018244)); smoke test público aprovado (workflow [48982018174](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48982018174), 11/11 testes).
- **Versão publicada:** `v0.8.13`, anterior `v0.8.12`.
- **Commit confirmado pelo Pages:** `c0bda1e61f045da25d930fa33d0267ea5e9c1e14`, confirmado pelo smoke test pós-merge antes da execução dos testes contra a Web.
- **Endereço permanente:** https://andre-afirmativo.github.io/anteve-lab-novo/
- **Limites preservados:** nenhuma rota foi criada ou conectada; as opções do menu continuam com aviso provisório enquanto as páginas não forem reproduzidas. Perfil e Sair usam identidade fictícia e não acionam autenticação. Nenhum dado real, motor financeiro, sincronização ou serviço foi integrado.
- **Próxima retomada:** continuar a reprodução isolada das telas da V2, começando por Aparência. Manter páginas e funcionalidades independentes, usando dados fictícios; somente conectar navegação e funcionalidades quando todas as peças necessárias estiverem reproduzidas.
- **Regra de sequência reafirmada:** esta etapa reproduz somente o menu; os itens continuam sem rotas próprias até que cada tela correspondente exista e tenha sido validada isoladamente. Não antecipar conexão entre módulos.

### 2026-12-12 — Reprodução da tela Aparência da V2 (PR #35)

- **Estado:** implementação na PR #35; validação documental e integração pendentes.
- **Resumo:** reproduz a tela Aparência como módulo independente, com quatro temas (Original, Claro, Escuro e Sistema), cores de destaque, controle de animações, prévia visual, estilo dos ícones, apresentação dos indicadores, ícones personalizados e restauração do padrão. As preferências são guardadas localmente no navegador, em chaves exclusivas do LAB NOVO. Somente a opção Aparência do menu lateral abre a nova rota; os demais itens continuam provisórios.
- **Módulo(s):** Aparência, preferências visuais globais, registro de páginas e navegação do menu lateral.
- **Arquivos/documentos:** `base/preferencias-aparencia.js`, `base/theme.css`, `index.html`, `base/registro-paginas.js`, `paginas/aparencia/aparencia.js`, `paginas/aparencia/aparencia.css`, `pecas/cabecalho/cabecalho.js`, `scripts/architecture-map.mjs`, `scripts/browser-smoke.test.mjs`, README e mapas arquiteturais.
- **PR:** [#35 — Reproduz a tela Aparência da V2](https://github.com/andre-afirmativo/anteve-lab-novo/pull/35).
- **Commit integrado:** pendente.
- **Testes:** primeiro teste de navegador aprovado (12/12); sincronização do mapeador aprovada após correção do inventário; repetir os checks contra o último commit da PR antes de integrar.
- **Publicação Web:** pendente; obrigatória após integração funcional.
- **Limites:** nenhum arquivo foi alterado no repositório de referência V2. Nenhuma outra tela foi criada ou conectada. Não há autenticação, conta real, persistência em servidor, banco ou sincronização; as preferências ficam no armazenamento local deste LAB.
- **Pendências e riscos:** concluir checks da PR, revisar os mapas gerados, integrar por PR, acompanhar versionamento/cache e Pages, e confirmar a tela no endereço permanente.
- **Próxima retomada:** concluir a PR #35 e entregar a versão Web publicada e conferida.

### 2026-12-12 — Fechamento da reprodução da tela Aparência da V2 (PR #35)

Este registro corretivo atualiza o estado provisório da entrada anterior, preservando o histórico da implementação e das validações.

- **Estado:** EXECUTADA, INTEGRADA, VALIDADA, PUBLICADA e ENTREGUE PARA TESTE.
- **Resumo:** a tela Aparência da V2 está reproduzida como página independente no LAB NOVO. Inclui os temas Original, Claro, Escuro e Sistema; cor de destaque; controle de animações; prévia visual; estilo dos ícones; apresentação dos indicadores; ícones personalizados; e restauração do padrão. As preferências são locais ao navegador e usam chaves próprias do LAB NOVO. Somente o item Aparência do menu lateral abre a nova rota; as demais opções continuam provisórias.
- **Módulo(s):** Aparência, preferências visuais globais, registro de páginas e navegação pelo menu lateral.
- **Arquivos funcionais:** `base/preferencias-aparencia.js`, `base/theme.css`, `index.html`, `base/registro-paginas.js`, `paginas/aparencia/aparencia.js`, `paginas/aparencia/aparencia.css` e `pecas/cabecalho/cabecalho.js`.
- **Testes e mapas:** mapeador arquitetural aprovado (22/22 testes; run [48984754544](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48984754544)); testes de navegador aprovados (12/12; run [48984754530](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48984754530)); sincronização arquitetural pós-merge aprovada (run [48985120185](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48985120185)).
- **PR funcional:** [#35 — Reproduz a tela Aparência da V2](https://github.com/andre-afirmativo/anteve-lab-novo/pull/35), integrada por squash.
- **Commit integrado:** `ebbb51a4c9a127f981f6fb56d4dfd019d3397b06`.
- **Versionamento:** workflow aprovado (run [48985120188](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48985120188)); versão final `v0.8.15`, anterior `v0.8.14`, cache/build `16`.
- **Commit do aplicativo publicado:** `81cc40df10d9367fa8d2851a9f5e17f3a7f29803`.
- **Publicação Web:** GitHub Pages aprovado (run [48985132815](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48985132815)).
- **Conferência pública:** smoke test contra o endereço permanente aguardou e confirmou a publicação do commit atual; a aplicação respondeu e 12/12 testes passaram (run [48985120199](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48985120199)).
- **Endereço permanente:** https://andre-afirmativo.github.io/anteve-lab-novo/
- **Limites preservados:** nenhum arquivo foi alterado no repositório de referência V2. Não foram criadas ou conectadas outras telas. As preferências não usam conta real, servidor, banco ou sincronização; ficam no armazenamento local deste LAB.
- **Pendências desta entrega:** nenhuma pendência funcional ou de publicação.
- **Próxima retomada:** aguardar a próxima prioridade definida pelo usuário, mantendo o escopo de cada tela isolado até sua reprodução e validação.


## 13. Diretriz específica — reprodução integral das telas V2 no LAB NOVO

Esta seção registra a orientação expressa do usuário em 12/12/2026 para a próxima frente de trabalho. Ela vale para o conjunto de reprodução das telas V2 descrito no documento `docs/arquitetura/INVENTARIO-REFERENCIA-V2-E-MENU-LATERAL.md` e prevalece sobre cadências anteriores de publicação por tela.

### 13.1 Navegação única

- **O menu lateral é o único menu global de navegação do ANTEVÊ LAB NOVO.**
- Todas as páginas independentes deverão ser acessíveis pelo menu lateral.
- Não criar nem manter menu inferior como navegação entre páginas.
- Não criar o botão `+` como segundo menu, seletor global ou navegação paralela.
- Não reproduzir o diretório `Recursos` como uma segunda estrutura de navegação.
- Um atalho no cabeçalho não pode ser um caminho concorrente para abrir páginas independentes. Controles próprios da tela, como seleção de período, filtros e ações locais, continuam permitidos.
- Abas, formulários, diálogos, folhas, detalhes e etapas internas de uma funcionalidade não são menus globais; devem permanecer contextuais à tela responsável.
- O menu lateral deverá abrigar todos os destinos independentes necessários, incluindo os destinos atualmente distribuídos na navegação inferior, no diretório Recursos e em atalhos da V2. A organização final dos grupos deve ser conferida contra o inventário antes da integração.

**Estado atual:** a `main` publicada ainda contém menu inferior e botão `+`. Esta regra está definida para a arquitetura de destino, mas só será considerada implementada após a etapa final de integração e validação. O mapeamento documental não altera o comportamento publicado.

### 13.2 Reprodução independente das telas

- Reproduzir as telas por módulos independentes, cada um com sua própria responsabilidade e estrutura visual.
- Não ligar telas entre si antecipadamente nem criar dependências financeiras só para simular integração.
- Não portar automaticamente serviços, estado, regras de negócio, autenticação, sincronização, persistência ou chamadas de API da V2.
- Validar cada tela isoladamente: conteúdo, estados, interações locais, responsividade, acessibilidade e testes pertinentes.
- Manter fluxos auxiliares (por exemplo, detalhes de um lançamento, formulário de edição e seleção de data) vinculados à tela/funcionalidade de origem; não transformar cada variação em um novo menu.
- Tratar como pendente qualquer função da V2 cuja existência esteja apenas no código ou cuja homologação não esteja documentada.

### 13.3 Cadência desta frente — uma única Web ao final

Para este conjunto amplo de reprodução, fica definida a seguinte exceção específica à regra geral de publicação por entrega funcional das seções 9 e 12.3:

1. Concluir o inventário de páginas, rotas, módulos e componentes antes de iniciar a reprodução em lote.
2. Trabalhar as telas em grupos, em uma branch dedicada de integração, preservando o isolamento de cada módulo.
3. Executar validações internas a cada grupo e corrigir falhas antes de prosseguir.
4. Não integrar telas parciais na `main` nem publicar uma Web a cada tela ou grupo.
5. Quando todas as telas necessárias estiverem reproduzidas e validadas, integrar o menu lateral único e as conexões funcionais autorizadas.
6. Executar uma rodada completa de regressão.
7. Abrir e integrar a entrega consolidada na `main` apenas quando os critérios estiverem aprovados.
8. Fazer **uma única publicação Web final** para o conjunto concluído e confirmar a versão no endereço permanente.

Essa exceção vale somente para a frente atual de reprodução integral V2 no LAB NOVO. Não altera a política de publicação para outros pedidos ou projetos independentes. Nenhuma mudança de escopo, conexão real, custo, credencial ou ação destrutiva fica autorizada por esta cadência.

### 13.4 Ponto de retomada

- O menu lateral e a tela Aparência já foram reproduzidos e publicados anteriormente.
- O inventário de referência V2 e a regra de navegação única estão sendo registrados na PR #37.
- Próxima atividade após a integração documental: usar o inventário como plano de telas, escolher o primeiro grupo de reprodução dentro do escopo, criar a branch dedicada de integração e preservar a regra de não publicar telas parciais.
- Não declarar a navegação lateral única como pronta até a integração final.


### 2026-12-12 — Inventário geral V2 e diretriz de navegação lateral única (PR #37)

- **Estado:** integrado e validado.
- **Resumo:** inventário das telas, rotas, aliases, módulos e fluxos de referência V2; definição do menu lateral como único menu global do LAB NOVO; registro da reprodução independente por grupos e de uma única publicação Web ao final do conjunto.
- **Módulo(s):** documentação de arquitetura e continuidade; nenhum módulo funcional alterado.
- **Arquivos/documentos:** `docs/arquitetura/INVENTARIO-REFERENCIA-V2-E-MENU-LATERAL.md`, `docs/DIRETRIZ-MESTRA-CONTINUIDADE.md`.
- **PR:** [#37 — Inventário das telas V2 e navegação exclusiva pelo menu lateral](https://github.com/andre-afirmativo/anteve-lab-novo/pull/37), integrada por squash.
- **Commit integrado:** `bcfd4fb9af84128c6793508f6fdc3d53e931f891`.
- **Testes:** sincronização dos mapas aprovada na PR (run [48987233780](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48987233780)) e após o merge (run [48987374970](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48987374970)); smoke test de navegador aprovado na PR (12/12, run [48987233793](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48987233793)) e após o merge (12/12, run [48987374927](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48987374927)).
- **Publicação Web:** nenhuma nova versão funcional foi solicitada ou produzida. O workflow de Pages foi acionado automaticamente no push documental e terminou com sucesso (run [48987373476](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48987373476)); nenhum arquivo funcional ou número de versão do aplicativo foi alterado.
- **Limites:** o repositório V2 foi somente consultado. A navegação lateral única ainda não foi implementada no aplicativo publicado; foi registrada como arquitetura de destino.
- **Próxima retomada:** iniciar a reprodução das telas em grupos, em branch dedicada, mantendo os módulos independentes, sem integração/publicação parcial e com uma única Web final.


### 2026-12-12 — Primeira etapa sequencial: página Notas

- **Estado:** IMPLEMENTADA e VALIDADA por testes automatizados; aguardando aprovação expressa do proprietário. Não integrada à \`main\` e não publicada.
- **Resumo:** primeira página funcional construída pelo método página por página. A rota \`#/notas\` e o item Organização → Notas foram adicionados ao menu lateral existente. A interface inclui criação, edição, pesquisa, ordenação, exclusão lógica com confirmação, recuperação da última nota excluída como cópia, proteção contra descarte de alterações não salvas e limpeza com confirmação exata \`LIMPAR\`.
- **Arquitetura:** apresentação em \`paginas/notas/\`; casos de uso em \`aplicacao/notas/\`; regras e invariantes em \`dominio/notas/\`; adaptador de persistência em \`infraestrutura/notas/\`. O IndexedDB usa o banco local \`anteve-lab-notas-v1\`; revisões esperadas impedem sobrescrita silenciosa entre abas.
- **Limite de dados:** persistência real somente neste navegador/aparelho. Não existe sincronização com nuvem, autenticação, conta ou serviço remoto implementado nesta etapa. A interface informa esse limite.
- **Arquivos funcionais/testes:** \`paginas/notas/notas.js\`, \`paginas/notas/notas.css\`, \`aplicacao/notas/servico-notas.js\`, \`dominio/notas/nota.js\`, \`infraestrutura/notas/repositorio-indexeddb.js\`, \`base/registro-paginas.js\`, \`pecas/menu-lateral/menu-lateral.js\`, \`pecas/cabecalho/cabecalho.js\`, \`scripts/notas-domain.test.mjs\` e \`scripts/browser-smoke.test.mjs\`.
- **Documentação/mapas:** README, diretrizes funcionais, inventário dedicado de Notas e os nove mapas/inventários gerados foram atualizados.
- **Branch persistente:** \`feat/notas-persistencia-local\`; commit validado \`f5012c58fe17eb1f39ba7c99dca3f70694b96218\`.
- **PR consolidada:** [#41 — Construção sequencial das páginas — primeira etapa: Notas](https://github.com/andre-afirmativo/anteve-lab-novo/pull/41), aberta em rascunho. Esta será mantida como a única PR da sequência, recebendo as próximas páginas depois de aprovadas. A PR #40 e sua branch antiga permanecem preservadas e separadas.
- **Testes:** workflow de sincronização arquitetural aprovado (run [49017561740](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/49017561740)); 30/30 testes unitários aprovados, geração dos mapas concluída e verificação dos documentos aprovada. Teste real de navegador aprovado (run [49017561732](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/49017561732)); 15/15 testes aprovados, incluindo CRUD, pesquisa, ordenação, persistência após recarga, exclusão, recuperação, proteção de alterações não salvas, confirmação de limpeza e responsividade.
- **Publicação Web:** nenhuma publicação parcial foi feita. A \`main\` permanece no commit \`9fe5fc5a79301d4b902f3ddbeaaf27dab6f07d53\`; a publicação final continua reservada à conclusão e validação de todas as páginas.
- **Pendências:** conferir e aprovar a página Notas. Não iniciar outra página antes dessa aprovação. A PR #41 deve permanecer em rascunho; não integrar nem publicar a página isoladamente.
- **Próxima retomada:** após aprovação do proprietário, continuar na mesma branch \`feat/notas-persistencia-local\` e na PR #41, iniciando somente a próxima página definida no inventário.

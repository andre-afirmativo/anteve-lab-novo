# ATUALIZAÇÃO DE CONTINUIDADE — VERSÃO 1.5
**Data:** 13/12/2026 — revisão de continuidade  
**Projeto:** ANTEVÊ LAB NOVO  
**Repositório oficial:** `andre-afirmativo/anteve-lab-novo`  
**Branch atual:** `main`  
**Versão funcional publicada:** `v0.76`  
**Estado:** fluxos de edição, exclusão e duplicação de lançamentos aprovados pelo proprietário em teste real.

> **Esta atualização é a referência vigente de continuidade.** Ela complementa e, quando necessário, prevalece sobre os registros históricos da versão 1.3, que descreviam outra fase do projeto, outra estrutura de branches e um fluxo de publicação diferente. As regras atuais de operação são as de `REGRAS_LAB.md`: trabalhar diretamente na `main`, sem branches extras desnecessárias, mantendo a separação entre GitHub Pages demonstrativo e Worker autenticado. Não reabrir tarefas já aprovadas sem evidência de regressão.

## Estado atual confirmado

- Último commit da `main`: `69c91faf0b0ef2e37ae8b88c2d732df73e9b8664` — atualização documental v1.5. Commit documental anterior: `ab4805670639633fe2e2faebd4db4c418463413d`; último commit funcional: `087d44ea5277e957c6210e3bcd58ebc8fcdb5e3e`.
- Versão do aplicativo: `v0.76`; versão anterior: `v0.75`.
- Cache da aplicação: `?v=76`.
- Ambiente real: [https://anteve-novo.appdoandre.workers.dev/](https://anteve-novo.appdoandre.workers.dev/).
- Worker: `anteve-novo`.
- Última implantação confirmada: deployment `64b14615-02d1-4d60-a67f-056f13f9adea`, versão `4cfe037f-82cf-411a-97b4-6b43c2d92cfa`, 100% do tráfego.
- Binding preservado: `OFFICIAL_APP` → serviço `app`, ambiente `production`.
- GitHub Pages `https://andre-afirmativo.github.io/anteve-lab-novo/` continua sendo somente demonstração com dados fictícios; não usar esse endereço para validar ou alterar dados reais.
- A validação final dos fluxos foi feita pelo proprietário no ambiente autenticado, que confirmou: **“Funcionando perfeitamente.”**

## Trabalho concluído e aprovado — v0.76

### 1. Edição de lançamentos
- Corrigida a normalização do tipo ao abrir um lançamento para edição: entradas permanecem entradas e saídas permanecem saídas.
- Corrigida a apresentação do valor monetário no formulário, preservando duas casas decimais. O caso observado de R$ 2,00 aparecer como R$ 0,02 foi tratado.
- O salvamento verifica o retorno da atualização/criação e não deve encerrar o formulário como sucesso quando o motor rejeitar a operação.
- **Aprovação do proprietário:** edição testada no ambiente real; valor e tipo preservados corretamente.

### 2. Exclusão e Lixeira
- Corrigido o fluxo de exclusão para o ledger real.
- A exclusão de lançamento único e de ocorrência recorrente recebe tratamento distinto.
- A exclusão de ocorrência recorrente preserva a série e registra a exceção correspondente; a proteção contempla séries identificadas por metadados de série e frequências recorrentes reconhecidas.
- O retorno da operação é verificado antes de apresentar a exclusão como concluída.
- **Aprovação do proprietário:** exclusão testada no ambiente real e confirmada como funcional.

### 3. Duplicação de lançamentos
- A duplicação deixou de ocorrer silenciosamente.
- O botão abre uma folha inferior de confirmação com resumo do lançamento, incluindo descrição, tipo, data e valor.
- A folha apresenta ações explícitas **Cancelar** e **Confirmar duplicação**.
- O novo registro só é criado após confirmação; a interface informa o resultado da operação.
- **Aprovação do proprietário:** duplicação com confirmação testada no ambiente real e confirmada como funcional.

### 4. Validação e publicação
- Sintaxe dos arquivos JavaScript alterados verificada.
- Versão e referências de cache conferidas em `v0.76`.
- Worker publicado e implantação conferida com 100% do tráfego.
- Binding de produção `OFFICIAL_APP` preservado.
- Teste integrado de navegador não foi executado pelo agente em sessão autenticada; a validação funcional final foi realizada pelo proprietário no próprio ambiente real.
- Não declarar que testes automatizados de navegador ou workflow de CI foram executados nesta entrega: a consulta de workflow para o commit mais recente não retornou execuções.

## Arquivos envolvidos no ciclo v0.76
- `pecas/detalhes-lancamento/detalhes-lancamento.js`
- `pecas/detalhes-lancamento/detalhes-lancamento.css`
- `pecas/formulario-lancamento/formulario-lancamento.js`
- `motor/principal.js`
- `base/layout.js`
- `index.html`

O ciclo anterior v0.75 também alterou arquivos do motor de sincronização, motor principal, detalhes, Lixeira, layout e HTML para concluir o tratamento da Lixeira. O estado funcional aprovado em v0.76 deve ser preservado.

## Estado de aprovação

| Funcionalidade | Estado atual | Evidência |
|---|---|---|
| Editar lançamento | **APROVADA** | Proprietário confirmou valor e tipo preservados |
| Excluir lançamento | **APROVADA** | Proprietário confirmou funcionamento no ambiente real |
| Enviar para Lixeira | **APROVADA** | Fluxo corrigido e confirmado no teste real |
| Duplicar lançamento | **APROVADA** | Folha de confirmação e duplicação confirmadas |
| Publicação Worker v0.76 | **CONFIRMADA** | Deployment com 100% do tráfego |
| Homologação integral do aplicativo | **NÃO DECLARADA** | Esta aprovação cobre somente os fluxos descritos nesta atualização |

## Regras de continuidade a partir da v1.4
1. Não reimplementar nem alterar os fluxos aprovados sem uma falha reproduzível ou autorização expressa.
2. Preservar a separação: GitHub Pages é demonstração fictícia; Worker autenticado é o ambiente de dados reais.
3. Antes de qualquer nova missão, conferir `REGRAS_LAB.md`, a branch `main`, o último commit, a versão e a implantação atual.
4. Trabalhar diretamente na `main`, conforme a regra atual do repositório. Não retomar automaticamente as antigas branches/PRs #40 e #41 descritas no histórico v1.3: aqueles registros pertencem à fase anterior e não representam a estratégia operacional atual.
5. Não criar documentos paralelos de encerramento. Esta é a atualização da diretriz de continuidade.
6. Distinguir sempre o que foi implementado, o que foi validado por automação, o que foi publicado e o que foi aprovado manualmente pelo proprietário.
7. Próximas tarefas deverão ser definidas pelo proprietário; não iniciar escopo novo por iniciativa própria.

## Ponto exato de retomada
A versão publicada e aprovada é **v0.76**. Edição, exclusão/Lixeira e duplicação de lançamentos estão aprovadas pelo proprietário. A próxima conversa deverá partir do estado real da `main` após esta atualização documental v1.5, consultar `REGRAS_LAB.md` e aguardar a próxima missão, sem reabrir os fluxos já aprovados.


## Revisão de continuidade — 13/12/2026

### Estado real do repositório
- Repositório: `andre-afirmativo/anteve-lab-novo`; branch: `main`.
- HEAD imediatamente antes desta atualização: `ab4805670639633fe2e2faebd4db4c418463413d`, mensagem `docs: atualizar diretriz de continuidade v1.4`.
- Esta revisão foi incorporada à documentação oficial da `main` por commits documentais sequenciais; conferir o HEAD atual antes da próxima missão.
- O commit funcional imediatamente anterior é `087d44ea5277e957c6210e3bcd58ebc8fcdb5e3e`.
- Não foram encontradas PRs abertas na consulta desta revisão.
- Os commits funcionais próximos de 13/12/2026 alteraram arquivos distintos do fluxo de lançamentos; as mensagens repetidas não significam, por si só, duplicação de alterações. Não foi identificada evidência de repetição idêntica nos arquivos examinados.
- A consulta de workflows para o commit funcional `087d44e` não retornou execuções; não declarar CI ou teste automatizado de workflow como aprovado para esse commit.

### Publicação e ambiente
- A implantação Cloudflare consultada permanece no Worker `anteve-novo`, deployment `64b14615-02d1-4d60-a67f-056f13f9adea`, versão `4cfe037f-82cf-411a-97b4-6b43c2d92cfa`, com 100% do tráfego.
- Binding `OFFICIAL_APP` continua apontando para o serviço `app`, ambiente `production`.
- A versão do aplicativo continua `v0.76`, anterior `v0.75`, cache `?v=76`. Não houve alteração de versão nesta revisão.
- A implantação foi consultada; não foi realizado novo deploy.

### Divergência documental/arquitetural que permanece aberta
- `REGRAS_LAB.md` é a regra operacional vigente e determina casca persistente com Cabeçalho e Menu inferior visíveis nas telas internas, além de atribuir soberania ao Menu inferior nas abas principais.
- Partes históricas desta diretriz descrevem o Menu lateral como única navegação global e preveem retirada do Menu inferior e do botão `+` na integração final.
- Para operação imediata, prevalece `REGRAS_LAB.md`; não alterar a navegação nem retirar componentes com base apenas nos trechos históricos.
- A decisão de produto sobre a arquitetura final de navegação permanece pendente de orientação expressa do proprietário. Até lá, preservar a implementação e registrar qualquer conflito antes de propor mudança.

### Escopo e integridade desta revisão
- Nenhum código de aplicação foi alterado.
- Nenhuma versão foi incrementada.
- Nenhum workflow foi executado.
- Nenhuma publicação ou alteração de configuração Cloudflare foi realizada.
- Os fluxos de edição, exclusão/Lixeira e duplicação aprovados pelo proprietário na v0.76 permanecem aprovados; não reabri-los sem falha reproduzível.

### Próximo ponto de retomada
A base funcional permanece em `v0.76`. A documentação oficial passa a esta atualização v1.5. Antes de uma nova implementação, reler `REGRAS_LAB.md`, conferir o HEAD real da `main` e a implantação vigente. A próxima funcionalidade deverá ser definida pelo proprietário. A divergência sobre navegação deverá ser resolvida antes de qualquer missão que altere a casca ou a navegação global.

---

# DIRETRIZ MESTRA DE CONTINUIDADE — CONSTRUÇÃO DO ANTEVÊ

**Versão:** 1.4\
**Data:** 12/12/2026\
**Atualização de continuidade:** v0.76 publicada; edição, exclusão/Lixeira e duplicação de lançamentos aprovadas pelo proprietário em teste real.\
**Projeto:** ANTEVÊ LAB NOVO\
**Método:** Construção sequencial, página por página\
**Objetivo:** Aplicativo Web completo, funcional, integrado e validado.

---

# 1. OBJETIVO PRINCIPAL

Construir o ANTEVÊ utilizando a V2 como referência de visual, funcionamento, organização e comportamento.

A construção deverá acontecer página por página. Cada página deverá ser reproduzida, implementada e testada individualmente antes de avançarmos para a seguinte.

Não queremos apenas reproduzir a aparência das telas. Precisamos reproduzir estrutura visual, botões e ícones, formulários, diálogos, operações, validações, salvamento, persistência, comportamentos, estados e integrações realmente disponíveis.

**REGRA FUNDAMENTAL: UMA PÁGINA SÓ ESTÁ CONCLUÍDA QUANDO SEU FUNCIONAMENTO REAL FOI COMPROVADO.**

# 2. REPOSITÓRIOS E SEPARAÇÃO

## 2.1. Projeto de destino

**ANTE VÊ LAB NOVO**

- Repositório: `andre-afirmativo/anteve-lab-novo`
- Branch principal: `main`
- Aplicação Web independente.

Toda implementação deverá acontecer exclusivamente neste projeto. A branch `main` não deverá receber alterações diretas.

## 2.2. Projeto de referência

**ANTE VÊ V2**

- Repositório: `andre-afirmativo/app-andre-lab010`
- Branch: `dev/anteve-v2-etapa-1`
- Diretório: `app-v2`

A V2 é exclusivamente referência de consulta. **PROIBIDO ALTERAR A V2.** Consultar seus componentes, telas, serviços, testes, regras e comportamentos. Não copiar indiscriminadamente sua arquitetura interna, credenciais, sessões ou integrações.

Último commit confirmado na conferência de 12/12/2026:

`2511f5a58959c5edae562a8fc2d00bd7be4a5c7a`

Esse SHA deverá ser conferido novamente no início de cada missão. A consulta de continuidade desta versão confirmou que a branch ainda aponta para esse commit.

## 2.3. Preservação do isolamento

Não misturar:

- ANTEVÊ LAB NOVO.
- ANTEVÊ V2.
- ANTEVÊ atual/privado.
- ANTEVÊ VISUAL.
- Outros aplicativos e repositórios.

Cada projeto conserva sua própria identidade e finalidade.

# 3. DOCUMENTAÇÃO OFICIAL E LEITURA INICIAL

Antes de implementar qualquer coisa, consultar a documentação vigente no repositório de destino:

1. `AGENTS.md`, caso exista.
2. `docs/DIRETRIZ-MESTRA-CONTINUIDADE.md`.
3. `README.md`.
4. `docs/arquitetura/DIRETRIZES-ARQUITETURA-FUNCIONAL.md`.
5. `docs/arquitetura/MAPA-GERAL.md`.
6. `docs/arquitetura/MAPA-FUNCIONAL.md`.
7. `docs/arquitetura/MAPA-TELAS-NAVEGACAO.md`.
8. `docs/arquitetura/INVENTARIO-MODULOS-COMPONENTES.md`.
9. `docs/arquitetura/MAPA-DADOS-CONECOES.md`.
10. `docs/arquitetura/MAPA-DEPENDENCIAS-IMPACTOS.md`.
11. `docs/arquitetura/MAPA-ALTERACOES-ARQUIVOS.md`.
12. `docs/arquitetura/CATALOGO-COMPONENTES-GLOBAIS.md`.
13. `docs/arquitetura/MATRIZ-VALIDACAO.md`.

Se algum arquivo tiver mudado de nome ou localização, identificar seu equivalente atual.

Também conferir último commit da `main`, branches, PRs relevantes, arquivos existentes, estrutura das páginas, testes disponíveis e estado real da aplicação.

Na V2, consultar os arquivos correspondentes à página que será trabalhada, seus serviços, componentes, testes e inventários de paridade.

**A documentação oficial do repositório de destino prevalece sobre esta diretriz em questões de governança e operação.** As decisões expressas do proprietário prevalecem sobre propostas anteriores, respeitando os protocolos de segurança e integração do projeto.

Após a leitura inicial, registrar nesta diretriz o cenário encontrado e atualizar as informações que tenham mudado. Nos chats seguintes, consultar os documentos pertinentes à missão atual e conferir se houve alterações desde a última leitura. Não repetir desnecessariamente toda a investigação inicial nem ignorar atualizações dos protocolos oficiais.

Nenhuma implementação deverá começar antes da leitura inicial e da identificação segura do projeto de destino.

## 3.1. Resultado da leitura inicial confirmada em 12/12/2026

- `AGENTS.md`: não existe na raiz da `main` conferida.
- Diretriz oficial do repositório: `docs/DIRETRIZ-MESTRA-CONTINUIDADE.md`, 760 linhas na leitura realizada; lida integralmente.
- `README.md` e os onze documentos/mapas arquiteturais indicados acima: encontrados e consultados.
- Inventário adicional existente: `docs/arquitetura/INVENTARIO-REFERENCIA-V2-E-MENU-LATERAL.md`.
- O repositório de destino não possui backend financeiro, API, banco de dados ou sincronização detectados pelos mapas atuais. O mapa identifica armazenamento local/IndexedDB apenas em preferências visuais.
- A diretriz oficial do destino estabelece que a navegação lateral será o único menu global e, para a frente de reconstrução integral, determina validações por grupos e uma única publicação Web final. Esta diretriz adota a sequência ainda mais estrita de página por página, sem publicação parcial, mantendo a regra de uma Web final.

# 4. ARQUITETURA E NAVEGAÇÃO OBRIGATÓRIAS

## 4.1. Menu lateral: única navegação global

O ANTEVÊ LAB NOVO deverá utilizar exclusivamente o menu lateral como navegação global do aplicativo. Essa decisão já está registrada em `docs/arquitetura/INVENTARIO-REFERENCIA-V2-E-MENU-LATERAL.md`.

O menu lateral existente deverá ser preservado e conferido em relação à V2. Não reconstruir sua estrutura desnecessariamente. Todas as páginas independentes deverão estar acessíveis por esse menu, respeitando a organização visual aprovada.

## 4.2. Elementos da V2 que NÃO deverão ser reproduzidos como navegação global

Não reproduzir:

- Navegação inferior da V2.
- Barra com Meu Mês, Perspectiva, Dashboard e Recursos.
- Botão global `+` como seletor de páginas ou operações.
- Página Recursos como segundo catálogo de navegação.
- Atalhos no cabeçalho que criem caminhos globais concorrentes para páginas independentes.

A V2 é referência de conteúdo e funcionamento, não de todos os seus mecanismos de navegação.

**Importante:** a implementação atual do LAB NOVO ainda contém a navegação inferior e o botão `+`. Isso não significa que devam permanecer no produto final. A substituição da navegação global será feita na etapa de integração, depois da reprodução e validação das páginas, conforme o inventário oficial.

## 4.3. O que pode continuar existindo

São permitidos:

- Abas internas de uma página.
- Filtros.
- Seletores de período.
- Formulários.
- Diálogos.
- Folhas e janelas.
- Botões de criação dentro da funcionalidade correspondente.
- Detalhes e fluxos contextuais.
- Controles próprios do cabeçalho, quando não criarem uma navegação global paralela.

O menu lateral é a navegação global. Os controles internos pertencem às suas respectivas funcionalidades.

## 4.4. Página Recursos

A página Recursos não deverá ser reconstruída como um segundo menu global. Os destinos existentes na V2 deverão ser distribuídos no menu lateral, conforme o inventário oficial.

A rota antiga poderá ser preservada temporariamente por compatibilidade, mas não deverá se transformar em outro catálogo de navegação.

# 5. ORGANIZAÇÃO DAS PÁGINAS

O inventário oficial da V2 é a referência para identificar as páginas independentes e seus comportamentos. Não presumir que existem exatamente 18 páginas.

O levantamento deverá distinguir:

- Páginas independentes.
- Rotas alternativas da mesma página.
- Fluxos contextuais.
- Formulários.
- Componentes compartilhados.
- Operações que não constituem páginas.

Os destinos encontrados devem ser contemplados, incluindo:

**Visão geral:** Meu Mês, Perspectiva e Dashboard.

**Financeiro:** Diários, Cartões, Contas, Economia e Atividades.

**Consultas:** Resumo do mês, Maiores gastos, Período do resumo e Exportação.

**Organização:** Notas, Objetivos, Desafios, Lista de Compras, Cashback e Lixeira.

**Ferramentas:** Calculadora, Porcentagem, Juros Compostos, Parcelas e Metas Financeiras.

**Personalização:** Aparência, Notificações e Central de Alertas.

**Segurança:** Privacidade, Bloqueio, Meus Aparelhos, Cópias de Segurança e Sincronização.

**Perfil:** Meu Perfil e Foto.

**Suporte:** Versão, Ajuda, Sugestões, Sobre e Diagnóstico.

**Assistente:** ANTEVÊ Inteligente.

**Acesso:** Login, cadastro e recuperação, conforme o funcionamento e a autorização do projeto.

O inventário oficial deverá ser conferido antes de fechar a quantidade e a ordem definitiva das páginas. Aliases não deverão gerar páginas duplicadas. Dia, Detalhe e outros fluxos contextuais deverão ser reproduzidos conforme a relação funcional com suas páginas de origem.

# 6. MÉTODO DE CONSTRUÇÃO — PÁGINA POR PÁGINA

## FASE 1 — Conferência da estrutura existente

Antes de começar a reconstrução:

1. Conferir o menu lateral.
2. Comparar com a V2.
3. Conferir cabeçalho.
4. Conferir componentes globais.
5. Conferir os três temas.
6. Conferir as páginas já existentes.
7. Identificar dependências e problemas estruturais que possam afetar várias páginas.
8. Identificar o que pode ser preservado.

Não reconstruir partes já aprovadas sem necessidade comprovada. Esta fase deverá produzir um levantamento claro do que está correto e do que precisa de trabalho.

## FASE 2 — Primeira página-piloto: NOTAS

A primeira página será Notas.

Referência principal na V2:\
`app-v2/src/screens/modules/Planning.jsx`

Serviços e dependências deverão ser identificados diretamente na branch vigente.

Notas foi escolhida por permitir testar diversos comportamentos importantes. Reproduzir:

- Listagem.
- Criação.
- Edição.
- Exclusão.
- Confirmação.
- Pesquisa.
- Ordenação.
- Estados vazios.
- Formulário.
- Validações.
- Salvamento.
- Recuperação.
- Tratamento de erros.
- Persistência.
- Tratamento de conflitos, quando houver suporte real.

A tela precisa funcionar de verdade.

A reprodução não deverá simular sincronização entre dispositivos caso o projeto ainda não tenha integração real. Toda persistência deverá respeitar a arquitetura do LAB NOVO, com adaptadores e contratos identificáveis. Persistência local não poderá ser apresentada como sincronização em nuvem.

Testar todas as operações antes da aprovação.

### 6.2.1. Referência funcional de Notas confirmada na V2

Na branch consultada em 12/12/2026:

- Interface: `app-v2/src/screens/modules/Planning.jsx` — componente `Notes`.
- Serviço de armazenamento e sincronização: `app-v2/src/services/notes.js`.
- Composição por conta: `app-v2/src/services/account-data.js`.
- A tela usa `createNoteStore` e `createNotesSync`; o armazenamento local utiliza IndexedDB com banco por UID (`andre-e5-notes-v1-${uid}`).
- A sincronização real usa `client.notes()` e `client.putNote()`, valida a sessão e as respostas remotas, controla revisões e trata conflitos de concorrência (incluindo resposta 409).
- A interface cobre listagem, pesquisa por título/conteúdo, ordenação por data/título, criação, edição, exclusão lógica, recuperação da última nota excluída como cópia, comparação e resolução de conflito local/nuvem, estado vazio, privacidade discreta e aviso de saída com edição não salva.
- “Limpar todas” exige conexão, sincroniza antes de apagar e impede a operação enquanto houver conflitos não resolvidos.

Esses comportamentos são referência. No LAB NOVO, só implementar sincronização remota se existir serviço real autorizado e verificável. Na ausência dele, implementar e identificar claramente apenas a persistência local real; não exibir mensagens que prometam sincronização posterior sem mecanismo implementado.

## FASE 3 — Demais páginas

Depois da aprovação de Notas, construir a próxima página do inventário oficial.

Para cada página, seguir obrigatoriamente esta sequência:

1. Ler integralmente a página correspondente na V2.
2. Identificar todos os elementos visuais.
3. Identificar todos os botões e ícones.
4. Identificar formulários e campos.
5. Identificar diálogos e estados.
6. Identificar operações e regras.
7. Identificar serviços e dependências.
8. Reproduzir a estrutura visual.
9. Implementar o funcionamento.
10. Implementar a persistência necessária.
11. Executar testes automatizados.
12. Testar no navegador.
13. Comparar com a referência V2.
14. Corrigir as diferenças.
15. Registrar as evidências.
16. Encerrar a página.

Não começar outra página enquanto a atual possuir pendências funcionais.

## FASE 4 — Integração geral

Depois da reprodução individual das páginas:

- Integrar todas as páginas.
- Organizar seus destinos no menu lateral único.
- Finalizar a retirada da navegação inferior como sistema global.
- Eliminar o botão `+` como menu global.
- Eliminar a navegação concorrente pelo catálogo Recursos.
- Preservar os controles internos das páginas.
- Conferir os caminhos de retorno.
- Conferir os componentes compartilhados.
- Conferir os dados e dependências.
- Conferir os três temas.

A aplicação deverá funcionar como um único aplicativo Web.

## FASE 5 — Homologação geral

Executar testes completos de navegação e funcionamento. Conferir todas as páginas, destinos do menu, botões, ícones, formulários, gravação, edição, exclusão, diálogos, persistência, recuperação de erros, navegação interna, responsividade, três temas, console, atualização da página e regressões entre módulos.

Não declarar conclusão com base apenas em testes de montagem ou testes estáticos.

# 7. ARQUITETURA E FUNCIONAMENTO

Seguir as diretrizes funcionais oficiais do projeto. As páginas não devem concentrar regras de negócio, cálculos ou acesso direto à infraestrutura.

Manter responsabilidades separadas entre:

- Apresentação.
- Aplicação e casos de uso.
- Domínio.
- Contratos e repositórios.
- Infraestrutura.
- Testes.

Componentes compartilhados só deverão ser criados quando houver responsabilidade realmente comum. Cada página deverá manter sua identidade e suas regras específicas. Não criar abstrações genéricas que dificultem a manutenção.

Não declarar como existentes banco de dados, API, autenticação real, sincronização ou persistência em nuvem sem implementação e comprovação. Essas funcionalidades deverão ser implementadas e comprovadas separadamente.

Toda operação deverá possuir comportamento consistente em caso de sucesso, falha, ausência de conexão e dados inválidos, conforme sua finalidade.

# 8. IDENTIDADE VISUAL

Utilizar a V2 como referência visual e funcional, respeitando a direção aprovada para o ANTEVÊ:

- Fundo escuro profundo `#090A0F`.
- Interface aberta.
- Evitar excesso de caixas e bordas.
- Hierarquia por tipografia e espaçamento.
- Ações discretas.
- Âmbar: saldo, equilíbrio e neutralidade.
- Verde: entradas e resultados positivos.
- Vermelho/coral: saídas e alertas.
- Ciano: Diários.
- Roxo: Cartões.

Preservar os três temas V13 e testar a legibilidade em todos eles. Na implementação consultada, V2 e LAB NOVO apresentam as opções Original, Claro, Escuro e Sistema; a opção Sistema acompanha a preferência do dispositivo. Não remover ou alterar essas opções sem necessidade técnica comprovada.

Não modificar uma identidade aprovada sem necessidade demonstrada.

# 9. CRITÉRIOS DE APROVAÇÃO

Cada página deverá passar por todos os critérios aplicáveis:

| Critério       | Exigência                        |
| -------------- | -------------------------------- |
| Visual         | Comparação com a V2              |
| Estrutura      | Elementos presentes              |
| Botões         | Funcionamento real               |
| Ícones         | Função correta                   |
| Formulários    | Campos e validações              |
| Diálogos       | Abertura e fechamento            |
| Operações      | Resultados corretos              |
| Dados          | Gravação e atualização           |
| Persistência   | Teste após recarga               |
| Integração     | Contratos e serviços verificados |
| Responsividade | Diferentes dimensões             |
| Testes         | Evidências registradas           |

Estados permitidos:

- NÃO INICIADA.
- EM INVESTIGAÇÃO.
- EM IMPLEMENTAÇÃO.
- EM TESTES.
- PENDENTE DE CORREÇÃO.
- AGUARDANDO APROVAÇÃO.
- APROVADA.

Aprovação significa que os critérios da página foram comprovados. Pendências conhecidas não podem ser escondidas nem transferidas para a homologação geral.

# 10. ORGANIZAÇÃO ENTRE OS CHATS

A construção será dividida entre várias conversas. Cada conversa deverá trabalhar na missão indicada pela diretriz atualizada.

## Ao iniciar

1. Ler integralmente esta diretriz.
2. Ler a diretriz oficial do repositório.
3. Conferir o estado real da `main` e da branch de trabalho.
4. Conferir o último commit.
5. Identificar a última página aprovada.
6. Identificar a página atual.
7. Conferir os testes e evidências anteriores.
8. Retomar exatamente do ponto registrado.

Não repetir investigações já concluídas sem motivo. Não presumir que um commit ou teste antigo continua válido quando o código mudou.

## Durante a execução

Cada chat deverá concluir a missão atribuída. Não ampliar o escopo por iniciativa própria. Não reconstruir simultaneamente várias páginas. Não avançar deixando pendências. Uma página aprovada deverá permanecer preservada durante a construção das seguintes.

## Autorização para implementação

A simples entrega desta diretriz autoriza a leitura, investigação e planejamento. Antes de alterar arquivos, respeitar a autorização expressa `EXECUTE` exigida pela diretriz oficial do projeto. Após essa autorização, seguir o fluxo operacional vigente.

## Branch, PR e publicação

Para evitar fragmentar a aplicação:

- Utilizar uma única branch de trabalho persistente para a sequência de reconstrução.
- Manter o mesmo conjunto de trabalho entre os chats.
- Não criar uma publicação Web para cada página.
- Não integrar partes isoladas na `main` enquanto a reconstrução conjunta estiver em andamento.
- Consolidar a reprodução e a documentação em uma única PR final, salvo necessidade técnica ou determinação diferente do protocolo oficial.
- Executar os checks exigidos.
- Integrar a `main` somente após a validação do conjunto.
- Realizar uma única publicação Web final, conforme o procedimento oficial.

A branch e a PR reais deverão ser registradas para que o próximo chat continue no mesmo trabalho.

**Reconciliação com o estado real em 12/12/2026:** já existe a branch `feat/reconstrucao-recursos-v2-final` e a PR #40 aberta em rascunho. Ela não é uma PR final aprovada: contém uma tentativa anterior de reconstruir várias telas em paralelo, tem 174 commits registrados e 60 arquivos modificados, e seus checks mais recentes falharam. Não integrar nem declarar essa PR como base sequencial validada. Não fechar, excluir, reescrever ou descartar seus trabalhos sem autorização específica. Antes da primeira implementação, avaliar a estratégia de continuidade da branch sem misturar as páginas nem perder alterações existentes. A situação real prevalece sobre o quadro histórico anterior.

# 11. DEVOLUÇÃO OBRIGATÓRIA DA DIRETRIZ

Ao terminar sua missão, cada chat deverá devolver esta mesma diretriz, integralmente atualizada. Não criar outra diretriz paralela. Não devolver apenas resumo. Não deixar para o proprietário reconstruir o histórico.

A atualização deverá registrar:

1. Fase atual.
2. Página trabalhada.
3. Páginas aprovadas.
4. Páginas pendentes.
5. Trabalho realizado.
6. Arquivos alterados.
7. Branch de trabalho.
8. PR existente, quando houver.
9. Commits realizados.
10. Testes executados.
11. Resultados comprovados.
12. Problemas encontrados.
13. Problemas resolvidos.
14. Pendências.
15. Próxima tarefa exata.

O histórico deverá distinguir proposto, implementado, testado, aprovado, integrado e publicado.

Não declarar uma etapa como integrada sem commit na `main`. Não declarar uma etapa como publicada sem confirmar o workflow e o endereço Web.

O documento devolvido deverá ser completo e pronto para o próximo chat.

# 12. CONTROLE DE CONTINUIDADE

**Última atualização:** 12/12/2026 — primeira página Notas implementada e validada por automação; aguardando aprovação do proprietário.\
**Projeto:** ANTEVÊ LAB NOVO.\
**Branch principal:** `main`.\
**Último commit confirmado na main:** `9fe5fc5a79301d4b902f3ddbeaaf27dab6f07d53` (sem alterações nesta missão).\
**Branch V2:** `dev/anteve-v2-etapa-1`.\
**Último commit confirmado na V2:** `2511f5a58959c5edae562a8fc2d00bd7be4a5c7a` (somente leitura).\
**Branch persistente da construção sequencial:** `feat/notas-persistencia-local`.\
**HEAD validado da branch:** `bdc88f115060dba753714f942d039c71ba2e85e9`.\
**PR consolidada:** [#41 — Construção sequencial das páginas — primeira etapa: Notas](https://github.com/andre-afirmativo/anteve-lab-novo/pull/41), aberta em rascunho; não integrada. Será mantida para receber as próximas páginas aprovadas.\
**PR preexistente preservada:** [#40 — Reconstrução funcional das 18 telas com menu lateral único](https://github.com/andre-afirmativo/anteve-lab-novo/pull/40), aberta em rascunho; não integrada nem alterada.\
**HEAD da PR #40:** `e93d1825924e7a433f685a5f367dd85931095594`.

## 12.1. Estado das etapas

| Etapa                   | Estado                     | Observação                                                                                                    |
| ----------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Leitura da documentação | CONFERIDA                  | Diretriz, README e mapas obrigatórios consultados; `AGENTS.md` ausente na raiz.                               |
| Estrutura geral         | EM INVESTIGAÇÃO            | Shell, cabeçalho, menu lateral, navegação inferior e temas identificados; falta homologação visual detalhada. |
| Menu lateral            | REPRODUZIDO PARCIALMENTE   | A branch sequencial acrescenta Organização → Notas; Aparência e Notas abrem rotas reais nessa branch. Demais itens ainda são provisórios. |
| Navegação lateral única | PENDENTE                   | Menu inferior e botão `+` ainda estão carregados na `main`; retirada reservada à integração geral.            |
| Página Notas            | AGUARDANDO APROVAÇÃO       | Implementada na branch `feat/notas-persistencia-local`; IndexedDB local real, 30/30 testes unitários e 15/15 testes de navegador aprovados. Ainda fora da main. |
| Demais páginas          | NÃO INICIADAS             | A próxima página só poderá começar depois da aprovação expressa de Notas pelo proprietário.                  |
| Integração geral        | NÃO INICIADA               | Após aprovação individual das páginas.                                                                        |
| Homologação final       | NÃO INICIADA               | Última fase.                                                                                                  |

## 12.2. Situação real da `main` e da publicação

- `main`: `9fe5fc5a79301d4b902f3ddbeaaf27dab6f07d53` — “Fecha histórico do inventário V2 integrado”.
- Árvore documentada: 51 arquivos analisados, 10 páginas e 10 rotas; a matriz atual registrava zero erros e zero avisos do mapeador.
- Na branch sequencial `feat/notas-persistencia-local`, os mapas registram 11 páginas e 11 rotas, incluindo Notas; essa contagem pertence somente à PR #41 e ainda não foi integrada à `main`.
- O mapa funcional classifica Aparência e Meu Mês como módulos encontrados que ainda exigem validação; Cartão, Dashboard, Diários, Economia, Entrada, Perspectiva e Saída como estrutura inicial/em construção; Recursos como página intencionalmente vazia.
- Publicação da `main` confirmada para o commit `9fe5fc5a79301d4b902f3ddbeaaf27dab6f07d53`: Pages run [48987610205](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48987610205) aprovado; smoke test público run [48987611243](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/48987611243) aprovado, com 12/12 testes.
- Versão identificada na aplicação: `v0.8.15`; cache/build `16`.
- Endereço permanente configurado: [https://andre-afirmativo.github.io/anteve-lab-novo/](https://andre-afirmativo.github.io/anteve-lab-novo/).

## 12.3. Situação das PRs e workflows

- PR #40 continua aberta em rascunho, base `main`, branch `feat/reconstrucao-recursos-v2-final`, HEAD `e93d1825924e7a433f685a5f367dd85931095594`, 174 commits registrados e 60 arquivos modificados.
- Último workflow de mapas consultado: [run 49013669887](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/49013669887) — falhou porque os mapas gerados não estavam sincronizados com os documentos versionados na PR.
- Último workflow de navegador consultado: [run 49013669792](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/49013669792) — 3 testes aprovados e 2 falharam: timeout ao localizar `[data-key="2"]` e seletor ambíguo que encontrou dois elementos `R$ 100,00`.
- Esses resultados são da PR e não invalidam os checks aprovados da `main`. A PR não foi integrada e nenhuma publicação foi feita a partir dela.

- PR #41 é a PR consolidada da sequência página por página, em rascunho, base `main`, branch `feat/notas-persistencia-local`, HEAD validado `bdc88f115060dba753714f942d039c71ba2e85e9`; 8 commits e 26 arquivos alterados. Não foi integrada.
- Workflow de mapas da PR #41: [run 49017878355](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/49017878355) — sucesso; 30/30 testes unitários, mapas gerados e verificação de documentação aprovada.
- Workflow de navegador da PR #41: [run 49017878316](https://github.com/andre-afirmativo/anteve-lab-novo/actions/runs/49017878316) — sucesso; 15/15 testes aprovados, incluindo os três fluxos específicos de Notas.
- A PR #40 e sua branch antiga permanecem intactas e não fazem parte da nova branch. A PR #41 deve continuar em rascunho e será a única PR da sequência.

## 12.4. Diagnóstico do menu e da estrutura geral

- O menu lateral do destino (`pecas/menu-lateral/menu-lateral.js`) conserva Personalização, Segurança e Suporte e, na branch sequencial, acrescenta Organização com o item Notas. A estrutura anterior não foi reconstruída do zero.
- Na branch `feat/notas-persistencia-local`, Aparência e Notas encaminham para rotas reais. Os demais itens permanecem provisórios; os próximos destinos serão conectados somente quando cada página for individualmente reproduzida e aprovada.
- Na `main`, `base/layout.js` ainda inicializa `MenuLateral` e `MenuInferior`; `index.html` carrega os dois. A navegação inferior e o botão `+` continuam ativos na versão publicada e só serão retirados na integração global final.
- O cabeçalho atual mantém menu, período, ANTEVÊ Inteligente e alertas. A homologação visual detalhada do Shell permanece pendente e deverá ocorrer antes da integração final.
- Preferências visuais locais suportam Original, Claro, Escuro e Sistema, além de cor de destaque, animações, estilo dos ícones, indicadores e ícones personalizados. Os três temas V13 devem ser preservados e testados em todas as páginas.

## 12.5. Diagnóstico da página Notas

- Na `main`, Notas ainda não está integrada. A rota `#/notas` e a página funcional existem somente na branch `feat/notas-persistencia-local`, dentro da PR consolidada #41.
- Na V2 de referência, a interface está em `app-v2/src/screens/modules/Planning.jsx`, componente `Notes`; os serviços principais são `app-v2/src/services/notes.js` e `app-v2/src/services/account-data.js`. A referência V2 usa IndexedDB por conta, cliente de conta e sincronização remota com revisão/concorrência e conflitos; nenhuma credencial ou serviço foi copiado.
- A nova implementação de destino separa apresentação (`paginas/notas/`), aplicação (`aplicacao/notas/`), domínio (`dominio/notas/`) e infraestrutura (`infraestrutura/notas/`).
- A persistência é real, por IndexedDB no banco local `anteve-lab-notas-v1`. Inclui criação, edição, pesquisa por título/conteúdo, ordenação, exclusão lógica com confirmação, recuperação da última nota excluída como nova cópia, proteção contra descarte de alterações não salvas e limpeza mediante digitação exata de `LIMPAR`.
- O repositório compara revisões esperadas nas gravações. Uma alteração concorrente feita em outra aba não é sobrescrita silenciosamente; a operação é rejeitada para que o usuário atualize a lista.
- O limite é explícito: os dados ficam neste navegador/aparelho. Não há sincronização com nuvem, autenticação, conta real, API ou conflitos remotos no destino.
- O protótipo de Notas antigo na PR #40 permanece preservado e separado; não foi reutilizado como mecanismo de persistência.
- A página está **AGUARDANDO APROVAÇÃO** do proprietário. Nenhuma outra página deverá começar até essa aprovação.

## 12.6. Resultado da última conversa

**O que foi feito:** revalidação da `main`, da branch V2 e da PR #40; criação da branch persistente `feat/notas-persistencia-local` a partir da `main`; implementação exclusiva da página Notas; integração da rota com o menu lateral existente; separação em apresentação, aplicação, domínio e infraestrutura; persistência local IndexedDB; atualização do README, diretrizes funcionais, inventário de Notas, nove mapas e diretriz oficial de continuidade; abertura da PR consolidada #41 em rascunho.

**O que foi validado:** regras de domínio e casos de uso, validações de campos, revisões e detecção de alterações concorrentes; persistência depois de recarregar; criação, pesquisa, ordenação, edição, exclusão, recuperação como cópia, proteção de formulário não salvo e limpeza confirmada; navegação, responsividade e acessibilidade estrutural. Workflow de mapas run `49017878355` aprovado (30/30 testes unitários); workflow de navegador run `49017878316` aprovado (15/15 testes). O endereço permanente da Web não foi alterado.

**O que ainda falta:** aprovação expressa do proprietário para a página Notas. Somente depois dessa aprovação deverá ser iniciada a próxima página do inventário. Todas as páginas deverão ser concluídas e aprovadas individualmente antes da integração geral e da única publicação Web final.

**Arquivos alterados nesta missão:** `dominio/notas/nota.js`, `aplicacao/notas/servico-notas.js`, `infraestrutura/notas/repositorio-indexeddb.js`, `paginas/notas/notas.js`, `paginas/notas/notas.css`, `base/registro-paginas.js`, `pecas/menu-lateral/menu-lateral.js`, `pecas/cabecalho/cabecalho.js`, `scripts/architecture-map.mjs`, `scripts/architecture-map.test.mjs`, `scripts/browser-smoke.test.mjs`, `scripts/notas-domain.test.mjs`, `.github/workflows/architecture-maps.yml`, `README.md`, `docs/arquitetura/DIRETRIZES-ARQUITETURA-FUNCIONAL.md`, `docs/arquitetura/INVENTARIO-NOTAS.md`, os nove mapas arquiteturais e esta diretriz oficial.

**Commits realizados nesta missão:** branch sequencial com HEAD `bdc88f115060dba753714f942d039c71ba2e85e9`; página implementada e validada, com documentação e mapas atualizados. A `main` permanece em `9fe5fc5a79301d4b902f3ddbeaaf27dab6f07d53`.

**Testes executados nesta missão:** testes unitários do mapeador e domínio/casos de uso, 30/30 aprovados; smoke test real de navegador, 15/15 aprovados; geração e verificação dos nove mapas aprovadas.

**Problemas encontrados e resolvidos:** fixture do mapeador precisou incluir a nova rota Notas nos cenários positivo e negativo; o teste do menu precisou retornar à rota inicial depois de verificar a abertura de Notas. As duas correções foram feitas e os workflows finais passaram.

**Problemas não resolvidos / limites:** sincronização remota e conflitos de servidor não existem no destino e não foram simulados; a persistência desta etapa é local ao navegador. A navegação inferior e o botão `+` permanecem na `main` até a integração geral final.

**Bloqueios:** não há bloqueio técnico conhecido. A única condição para avançar à próxima página é a aprovação expressa do proprietário.

**Estado de integração e publicação:** PR #41 em rascunho, não integrada. Nenhuma publicação funcional foi realizada. PR #40 continua preservada, sem alteração.

# 13. INSTRUÇÃO PARA O PRÓXIMO CHAT

Comece lendo integralmente esta diretriz e a documentação oficial vigente do repositório ANTEVÊ LAB NOVO. Confira a `main`, a branch persistente `feat/notas-persistencia-local`, o HEAD real da PR #41 e os workflows. A `main` permanece em `9fe5fc5a79301d4b902f3ddbeaaf27dab6f07d53`; a PR #41 permanece aberta em rascunho, sem integração. A V2 continua sendo apenas referência de consulta e seu último SHA confirmado é `2511f5a58959c5edae562a8fc2d00bd7be4a5c7a`.

A página Notas já foi implementada e passou por validação automatizada: 30/30 testes unitários e 15/15 testes de navegador. Ela utiliza IndexedDB local e informa que não há sincronização em nuvem. **Estado atual da página: AGUARDANDO APROVAÇÃO DO PROPRIETÁRIO.** Não iniciar outra página até receber aprovação expressa.

A PR #41 é a única PR consolidada da construção sequencial. Continuar usando a mesma branch e a mesma PR nas próximas páginas, após aprovação individual. Não integrar páginas parciais na `main`, não publicar Web por página e não transformar a PR #41 em merge final antes da conclusão de todas as páginas e da homologação geral.

A PR #40 e a branch `feat/reconstrucao-recursos-v2-final` devem permanecer intactas, separadas e sem merge. Não importar os módulos paralelos dessa PR para a branch sequencial sem análise e autorização específica.

Quando o proprietário aprovar Notas e autorizar a próxima missão com `EXECUTE`, investigar somente a próxima página definida no inventário V2. Seguir o método página por página: ler a referência integral, mapear elementos/serviços/estados, implementar, testar, corrigir, atualizar documentos e apresentar evidências. Não avançar com pendências funcionais.

Manter os limites já comprovados: Notas é local-only; não declarar sincronização, conta, backend ou serviço remoto inexistente. Preservar o menu lateral como única navegação global de destino e manter a retirada do menu inferior e do botão `+` para a integração global final.

Não fazer novos commits, alterações, integração ou publicação sem a autorização correspondente. A única publicação Web será feita ao final do conjunto, após a integração e homologação geral, e deverá ser confirmada no endereço permanente.

Ao terminar cada nova missão, atualizar e devolver integralmente esta mesma diretriz, preservando o histórico e registrando o próximo ponto exato de retomada.

---

# 14. RESULTADO FINAL ESPERADO

Um único aplicativo Web ANTEVÊ, com:

- Menu lateral como única navegação global.
- Todas as páginas necessárias reproduzidas.
- Identidade visual consistente.
- Três temas funcionais.
- Componentes organizados.
- Botões e ícones funcionais.
- Formulários completos.
- Operações reais.
- Persistência comprovada.
- Integrações verdadeiras, quando implementadas.
- Navegação integrada.
- Responsividade.
- Testes e evidências de validação.

**PRINCÍPIO DEFINITIVO: CONSTRUIR UMA PÁGINA, TESTAR, CORRIGIR, APROVAR E SÓ ENTÃO AVANÇAR.**

Não medir o progresso pela quantidade de telas abertas, mas pela quantidade de páginas realmente concluídas.

**A MESMA DIRETRIZ ACOMPANHARÁ TODAS AS CONVERSAS ATÉ A ENTREGA FINAL DO ANTEVÊ.**

---

# 15. HISTÓRICO DE ATUALIZAÇÃO DESTA DIRETRIZ

### 12/12/2026 — Versão 1.2: reconciliação com o estado real do GitHub

- **Estado:** documento de continuidade atualizado fora do repositório; nenhuma alteração na `main`.
- **Resumo:** correção do quadro de continuidade para registrar a branch `feat/reconstrucao-recursos-v2-final` e a PR #40 já existentes; atualização dos SHAs conferidos da `main` e da V2; registro dos resultados reais de workflows e Pages; comparação do menu lateral; diagnóstico do protótipo de Notas e dos serviços de referência V2.
- **Projeto de destino:** `andre-afirmativo/anteve-lab-novo`, `main` em `9fe5fc5a79301d4b902f3ddbeaaf27dab6f07d53`.
- **Projeto de referência:** `andre-afirmativo/app-andre-lab010`, `dev/anteve-v2-etapa-1` em `2511f5a58959c5edae562a8fc2d00bd7be4a5c7a`.
- **PR preexistente:** #40, aberta em rascunho, HEAD `e93d1825924e7a433f685a5f367dd85931095594`; não integrada.
- **Evidências:** main Pages run `48987610205` aprovado; smoke público `48987611243` aprovado (12/12); PR #40 mapas `49013669887` falhou; PR #40 navegador `49013669792` falhou (3 aprovados, 2 falhas).
- **Arquivos alterados no GitHub:** nenhum.
- **Commits criados:** nenhum.
- **Publicação:** nenhuma publicação iniciada nesta missão. A publicação já existente da `main` foi apenas conferida.
- **Próxima retomada:** concluir a decisão segura sobre a branch/PR #40 e, após `EXECUTE`, implementar somente Notas, sem avançar para outra página.
### 12/12/2026 — Versão 1.3: primeira página Notas implementada e validada

- **Estado:** página implementada e validada por automação; aguardando aprovação do proprietário. Não integrada e não publicada.
- **Resumo:** primeira página funcional construída sequencialmente, com CRUD, pesquisa, ordenação, recuperação como cópia, validações, proteção contra descarte e IndexedDB local real. A interface informa que não há sincronização em nuvem.
- **Projeto de destino:** `andre-afirmativo/anteve-lab-novo`; `main` preservada em `9fe5fc5a79301d4b902f3ddbeaaf27dab6f07d53`.
- **Branch persistente:** `feat/notas-persistencia-local`; HEAD `bdc88f115060dba753714f942d039c71ba2e85e9`.
- **PR consolidada:** [#41 — Construção sequencial das páginas — primeira etapa: Notas](https://github.com/andre-afirmativo/anteve-lab-novo/pull/41), aberta em rascunho e não integrada. PR #40 preservada sem alteração.
- **Testes:** suíte unitária do mapeador, domínio e casos de uso 30/30 aprovada (run `49017878355`); smoke test de navegador 15/15 aprovado (run `49017878316`).
- **Publicação:** nenhuma publicação funcional parcial; a publicação única permanece reservada ao encerramento de todas as páginas.
- **Pendências:** aprovação do proprietário para Notas; nenhuma outra página iniciada.
- **Próxima retomada:** após aprovação expressa, continuar na mesma branch e PR #41 com a próxima página do inventário.
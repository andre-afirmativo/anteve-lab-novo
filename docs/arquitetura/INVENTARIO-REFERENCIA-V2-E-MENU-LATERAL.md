# Inventário de referência V2 e mapa de navegação por menu lateral

**Projeto de destino:** ANTEVÊ LAB NOVO  
**Repositório de destino:** \`andre-afirmativo/anteve-lab-novo\`  
**Branch-base conferida:** \`main\` — \`31f238e83f4be4edbb42fd8336e088fa3d8e38a8\`  
**Projeto de referência (somente leitura):** \`andre-afirmativo/app-andre-lab010\`  
**Branch de referência:** \`dev/anteve-v2-etapa-1\`  
**Área de origem:** \`app-v2/src/\`  
**Inventário de paridade consultado:** \`app-v2/PARIDADE-V4.27.1472.md\`  
**Data do levantamento:** 12/12/2026

## 1. Objetivo e limite deste levantamento

Este documento organiza as telas, rotas, módulos e fluxos encontrados na V2 para orientar a reprodução no ANTEVÊ LAB NOVO. Ele registra a referência e a arquitetura desejada; não copia código, regras financeiras, credenciais, sessões ou integrações do repositório de origem.

Esta etapa é **somente mapeamento documental**. Nenhuma tela, rota, regra de negócio ou componente funcional foi modificado. O repositório V2 foi consultado em modo de leitura.

A regra de navegação definida para o LAB NOVO é:

> **O menu lateral será o único menu global de navegação do aplicativo. Todas as telas independentes deverão ser acessadas por ele.**

Consequências dessa regra:

- Não reproduzir menu inferior como navegação global.
- Não reproduzir o botão \`+\` como outro menu ou seletor global de páginas.
- Não criar uma página/catálogo “Recursos” como segundo sistema de navegação.
- Não deixar ícones do cabeçalho abrirem destinos de páginas independentes por fora do menu lateral. Ações próprias do cabeçalho, como selecionar período ou abrir controles locais, não são um menu de navegação.
- O conteúdo interno de uma tela pode ter filtros, abas locais, formulários, folhas, diálogos e detalhes relacionados. Isso é fluxo interno da própria funcionalidade, não uma segunda navegação global.
- Páginas e módulos deverão continuar independentes durante a reprodução. Não antecipar conexões financeiras, persistência, sincronização ou dependências entre telas.
- A integração final da navegação e dos fluxos compartilhados acontece depois que as telas necessárias estiverem reproduzidas e validadas individualmente.

**Importante:** a versão publicada atual do LAB NOVO ainda contém o menu inferior e o botão \`+\`, pois esta etapa não alterou o aplicativo. A regra de menu lateral único está mapeada como destino obrigatório para a etapa de integração final; não declarar que já está implementada.

## 2. Menu lateral encontrado na V2

Arquivo de referência: \`app-v2/src/screens/month/SideMenu.tsx\`.

### Cabeçalho do menu

O topo do menu contém:

- avatar/foto da sessão;
- saudação dinâmica conforme o horário: “Bom dia”, “Boa tarde” ou “Boa noite”;
- nome da pessoa;
- dia da semana e data;
- seta/ação que abre o perfil;
- botão \`×\` para fechar o menu.

No LAB NOVO, a reprodução já existente usa identidade fictícia “Usuário Lab” e avatar genérico. Não consultar sessão, foto ou conta real nesta etapa.

### Grupos e itens da origem

| Ordem | Grupo | Item | Rota V2 | Observação |
|---:|---|---|---|---|
| 1 | Personalização | Aparência | \`/aparencia\` | Reproduzida no LAB NOVO. |
| 2 | Personalização | Período do resumo | \`/resumo-periodo\` | Preferência que altera os indicadores de Meu Mês. |
| 3 | Personalização | Notificações | \`/notificacoes\` | Preferências dos avisos. |
| 4 | Segurança | Privacidade | \`/privacidade\` | Modo discreto e opções de exibição. |
| 5 | Segurança | Bloqueio | \`/bloqueio\` | PIN e opções de biometria/bloqueio. |
| 6 | Segurança | Meus aparelhos | \`/dispositivos\` | Sessões/aparelhos vinculados. |
| 7 | Segurança | Cópias de segurança | \`/backup\` | Exportação e restauração de cópia. |
| 8 | Suporte | Versão | \`/versao\` | Informações de Web, APK e OTA. |
| 9 | Suporte | Ajuda | \`/ajuda\` | Perguntas e respostas pesquisáveis. |
| 10 | Suporte | Enviar sugestões | \`/sugestoes\` | Formulário/rascunho de sugestão. |

A condição de demonstração da V2 pode acrescentar **Diferenças entre aparelhos** (\`/conflitos\`) dentro de Segurança. No código da origem, essa opção só aparece quando existe sessão e o sinalizador da sessão correspondente está ativo. No LAB NOVO, qualquer apresentação dessa opção deve continuar identificada como demonstração, sem alegar sincronização real.

### Ações fora dos grupos

- **Perfil:** o cabeçalho do menu abre Meu perfil (\`/perfil\`); a foto tem fluxo próprio (\`/foto\`).
- **Sair:** ação separada no rodapé. No LAB NOVO permanece demonstrativa, sem autenticação real.
- **Fechar:** ação local do menu, não é destino de navegação.

## 3. Destinos da V2 que também precisam ficar no único menu lateral

A V2 distribui outras telas por uma navegação inferior, por um botão \`+\`, por um diretório chamado Recursos e por atalhos no cabeçalho. Esses mecanismos são referências de onde as telas eram alcançadas na origem, **não devem ser reproduzidos como menus separados no LAB NOVO**.

O inventário desses destinos deve ser preservado e posteriormente acomodado no menu lateral único. Este documento não cria uma segunda página de catálogo nem liga essas telas antecipadamente.

### Grupos do diretório Recursos na origem

Arquivo: \`app-v2/src/screens/finance/ResourceDirectory.jsx\`.

| Grupo da V2 | Item | Rota V2 |
|---|---|---|
| Financeiro | Contas | \`/contas\` |
| Financeiro | Cartões | \`/cartoes\` |
| Financeiro | Diários | \`/previsao\` |
| Financeiro | Economia | \`/meta\` |
| Financeiro | Objetivos | \`/objetivo\` |
| Financeiro | Desafios | \`/juntar\` |
| Financeiro | Cashback | \`/cashback\` |
| Financeiro | ANTEVÊ Inteligente | \`/inteligente\` |
| Ferramentas | Calculadora | \`/calculadora\` |
| Ferramentas | Porcentagem | \`/porcentagem\` |
| Ferramentas | Juros compostos | \`/juros-compostos\` |
| Ferramentas | Parcelas | \`/parcelas\` |
| Ferramentas | Metas | \`/metas-financeiras\` |
| Consultas | Resumo do mês | \`/consolidado\` |
| Consultas | Atividades | \`/lancamentos\` |
| Consultas | Exportar informações | \`/exportacao\` |
| Organização | Notas | \`/notas\` |
| Organização | Lista de Compras | \`/lista-compras\` |
| Organização | Lixeira | \`/lixeira\` |

A classificação acima documenta a origem. No destino, os 19 itens são destinos a serem organizados dentro do menu lateral único; não manter “Recursos” como um segundo menu. A ordem e a apresentação final devem respeitar a organização visual aprovada para o menu lateral.

### Navegação inferior da origem — não reproduzir

O componente \`app-v2/src/screens/month/BottomNavigation.tsx\` apresenta:

- Meu Mês;
- Perspectiva;
- botão \`+\`;
- Dashboard;
- Recursos.

Essa barra é apenas uma característica da V2 atual. No LAB NOVO, não será a navegação global do produto final.

### Ações rápidas do cabeçalho — não criar navegação paralela

A V2 também oferece atalhos para calendário/período, alertas e ANTEVÊ Inteligente. Controles que pertencem ao contexto da tela podem continuar como controles locais. Quando um atalho abrir uma tela independente, o destino deverá estar acessível pelo menu lateral único, sem criar outro caminho global concorrente.

## 4. Catálogo de telas e fluxos encontrados

A tabela separa páginas independentes de rotas auxiliares. Aliases são endereços diferentes que reutilizam o mesmo módulo; não devem gerar telas duplicadas no LAB NOVO.

| Área | Tela ou fluxo | Rota(s) da V2 | Módulo de origem | Conteúdo principal |
|---|---|---|---|---|
| Visão geral | Meu Mês | \`/\`, \`/meu-mes\` | \`screens/MeuMes.tsx\` | Saldos, indicadores, calendário, feriados, gráfico semanal, resumo configurável e movimentações do mês. |
| Visão geral | Perspectiva | \`/perspectiva\` | \`screens/finance/Reports.tsx\` | Projeções mensais/anuais e navegação contextual entre períodos. |
| Visão geral | Dashboard | \`/dashboard\` | \`screens/finance/Reports.tsx\` | Situação financeira, previsão, movimentações por tipo, maiores gastos, ritmo diário, economia, objetivos, desafios e cashback. |
| Financeiro | Diários / Orçamentos | \`/previsao\`, \`/orcamentos\` | \`screens/finance/Reports.tsx\` | Planejamento mensal, valores registrados, disponível, média por dia e limite diário. Os dois caminhos usam o mesmo módulo. |
| Financeiro | Cartões | \`/cartoes\` | \`screens/finance/Resources.tsx\` | Cartões cadastrados, cores individuais, limites, compras, parcelas e faturas. |
| Financeiro | Contas | \`/contas\` | \`screens/finance/Resources.tsx\` | Gestão e visualização das contas de economia/contas vinculadas. Reutiliza o módulo Savings em modo de contas. |
| Financeiro | Economia | \`/meta\`, \`/economias\` | \`screens/finance/Resources.tsx\` | Meta de economia, contas, aportes, resgates, saldos e extrato. \`/meta\` abre uma visualização específica do mesmo módulo. |
| Financeiro | Atividades | \`/atividades\`, \`/lancamentos\` | \`screens/finance/Activities.tsx\` | Lista de movimentações, busca, filtros, histórico e ações sobre os lançamentos. Os dois caminhos usam o mesmo módulo. |
| Financeiro | Lançamentos de um dia | \`/dia/:day\` | \`screens/finance/DayScreen.tsx\` | Detalhe contextual do dia, totais, movimentos, faturas e ação para novo lançamento. Não é item independente do menu. |
| Financeiro | Detalhe de lançamento/compra | \`/detalhe/:kind/:id/:slot\` | \`screens/finance/MovementDetail.tsx\` | Detalhes, duplicação, edição, exclusão e alteração de sequência/recorrência. É fluxo contextual da atividade de origem. |
| Consultas | Resumo do mês | \`/consolidado\` | \`screens/finance/SecondaryReports.tsx\` | Saldo inicial/final, entradas, saídas e movimentações por tipo. |
| Consultas | Maiores gastos por descrição | \`/gastos-por-descricao\` | \`screens/finance/SecondaryReports.tsx\` | Pesquisa, filtro por tipo, ordenação e totalização por descrição. |
| Consultas | Período do resumo | \`/resumo-periodo\` | \`screens/finance/SecondaryReports.tsx\` | Define se os indicadores de Meu Mês representam dia, semana ou mês. |
| Consultas | Exportar informações | \`/exportacao\` | \`screens/modules/ReportsTools.jsx\` | Exportação mensal/anual, seleção de tipos e formatos CSV, planilha, JSON e impressão/PDF. |
| Organização | Notas | \`/notas\` | \`screens/modules/Planning.jsx\` | Criar, editar, buscar, ordenar, excluir e recuperar notas; trata versões/conflitos da nota. |
| Organização | Objetivos | \`/objetivo\` | \`screens/modules/Planning.jsx\` | Criar/editar objetivos, etapas, aportes, histórico, correções e arquivamento. |
| Organização | Desafios | \`/juntar\` | \`screens/modules/Planning.jsx\` | Criar/editar desafios, quadrinhos, aportes, progresso, filtros, encerrar/reabrir e excluir. |
| Organização | Lista de Compras | \`/lista-compras\` | \`screens/modules/Shopping.jsx\` | Itens, quantidades, unidades, categorias, busca, marcar como comprado e gerenciar categorias/ícones. |
| Organização | Cashback | \`/cashback\` | \`screens/modules/LedgerModules.jsx\` | Registrar, editar, excluir, converter em entrada, reverter conversão e consultar saldo por origem. |
| Organização | Lixeira | \`/lixeira\` | \`screens/modules/LedgerModules.jsx\` | Pesquisar, filtrar, restaurar e excluir registros definitivamente ou em lote. |
| Ferramentas | Calculadora | \`/calculadora\`, \`/ferramentas\` | \`screens/modules/ReportsTools.jsx\` | Calculadora; \`/ferramentas\` redireciona para Calculadora. |
| Ferramentas | Porcentagem | \`/porcentagem\` | \`screens/modules/ReportsTools.jsx\` | Simulador de porcentagem. |
| Ferramentas | Juros compostos | \`/juros-compostos\` | \`screens/modules/ReportsTools.jsx\` | Simulação com valor inicial, aportes, prazo e taxa. |
| Ferramentas | Parcelas | \`/parcelas\` | \`screens/modules/ReportsTools.jsx\` | Simulação/divisão de valores em parcelas. |
| Ferramentas | Metas financeiras | \`/metas-financeiras\` | \`screens/modules/ReportsTools.jsx\` | Simulação de objetivo financeiro. |
| Personalização | Aparência | \`/aparencia\` | \`screens/AppearanceScreen.tsx\` | Temas Original, Claro, Escuro e Sistema; animações; prévia; cor de destaque; ícones e indicadores. Já reproduzida no LAB NOVO. |
| Personalização | Notificações | \`/notificacoes\` | \`screens/finance/Alerts.tsx\` | Preferências de avisos no aplicativo e avisos nativos do Android. |
| Personalização | Central de alertas | \`/alertas\` | \`screens/finance/Alerts.tsx\` | Alertas ativos, não lidos, saldo em atenção, Diários em atenção e próximos dias. |
| Segurança | Privacidade | \`/privacidade\` | \`screens/security/SecuritySettings.tsx\` | Modo discreto, recolhimento de detalhes de contas e preferência de privacidade ao abrir. |
| Segurança | Bloqueio | \`/bloqueio\` | \`screens/security/SecuritySettings.tsx\` | PIN, biometria e opções de bloqueio do aplicativo/conta. |
| Segurança | Segurança geral | \`/seguranca\` | \`screens/security/SecuritySettings.tsx\` | Composição de privacidade e bloqueio no mesmo módulo. |
| Segurança | Meus aparelhos | \`/dispositivos\` | \`screens/modules/Profile.jsx\` | Aparelho atual, outros aparelhos, renomear e revogar sessões. |
| Segurança | Cópias de segurança | \`/backup\` | \`screens/finance/Resources.tsx\` | Salvar, compartilhar, importar/restaurar cópia e fluxos de atualização da nuvem. |
| Segurança / suporte | Conta e sincronização | \`/conta\`, \`/sincronizacao\` | \`screens/finance/Resources.tsx\` | Estado da conta e atualização manual. São aliases da mesma tela/área. |
| Segurança / suporte | Diferenças entre aparelhos | \`/conflitos\` | \`screens/modules/Support.tsx\` | Verificar diferenças e orientar atualização/backup. A visibilidade pode ser condicional. |
| Perfil | Meu perfil | \`/perfil\` | \`screens/modules/Profile.jsx\` | Nome, sobrenome, aniversário e acesso ao fluxo de foto. |
| Perfil | Foto de perfil | \`/foto\` | \`screens/modules/Profile.jsx\` | Escolher, salvar ou remover foto. Fluxo vinculado ao perfil. |
| Suporte | Versão | \`/versao\` | \`screens/modules/Support.tsx\` | Versões Web/APK/OTA, anteriores, atualizações e informações técnicas. |
| Suporte | Ajuda | \`/ajuda\` | \`screens/modules/ReportsTools.jsx\` | FAQ pesquisável por grupos de assunto. |
| Suporte | Enviar sugestões | \`/sugestoes\` | \`screens/modules/Support.tsx\` | Categoria e descrição; na V2 consultada, prepara/copia o texto de sugestão. |
| Suporte | Sobre | \`/sobre\` | \`screens/modules/Support.tsx\` | Descrição do aplicativo e links para informações relacionadas. |
| Suporte | Diagnóstico | \`/diagnostico\`, \`/diagnostico-beta\` | \`screens/modules/Support.tsx\` | Plataforma/versão e verificação de conexão da conta. Os dois caminhos reutilizam o mesmo componente. |
| Assistente | ANTEVÊ Inteligente | \`/inteligente\` | \`screens/finance/Intelligent.tsx\` | Conversa, texto, áudio/microfone, anexos/câmera, leitura de comprovante e prévia confirmável de lançamento. |
| Acesso | Login / cadastro / recuperação | \`/login\` e estados internos | \`screens/account/AccountGate.tsx\` | Entrar, criar conta, recuperar/redefinir senha e concluir vínculo Google conforme condições da origem. Não é item comum do menu após autenticação. |

## 5. Fluxos de criação e edição — não são páginas independentes

Arquivo principal: \`app-v2/src/screens/finance/EntrySheet.tsx\`.

Na V2, Entrada, Saída, Diários, Cartão, Economia, Resgate e Orçamento são tipos/contextos de criação ou edição em folha/formulário. Não são sete menus ou sete destinos globais equivalentes às telas independentes da tabela.

O formulário contextual contempla, conforme o tipo:

- descrição, valor, data e símbolo/ícone;
- recorrência, parcelamento e término;
- cartão e conta de economia relacionados;
- orçamento relacionado a Diários;
- edição, exclusão, duplicação e escopo de alteração quando aplicáveis.

No LAB NOVO, qualquer formulário pode ser aberto dentro da própria tela ou como componente compartilhado. Não criar uma barra de navegação só para essas operações.

## 6. Componentes e limites arquiteturais observados

| Grupo | Arquivos de referência | Responsabilidade observada |
|---|---|---|
| Aplicação e rotas | \`screens/App.tsx\`, \`screens/month/FinanceShell.tsx\` | Inicialização, rotas, título da tela, estado compartilhado e composição visual. |
| Menu lateral | \`screens/month/SideMenu.tsx\` | Grupos de navegação, cabeçalho de perfil, ação Sair e item condicional. |
| Navegação inferior de origem | \`screens/month/BottomNavigation.tsx\` | Componente existente na V2; **não transportar como navegação do LAB NOVO**. |
| Meu Mês | \`screens/MeuMes.tsx\`, \`screens/month/*\` | Tela mensal, calendário, períodos, gráficos e movimentos. |
| Formulários de lançamento | \`screens/finance/EntrySheet.tsx\` | Fluxo compartilhado de criar/editar movimentos. |
| Relatórios | \`screens/finance/Reports.tsx\`, \`screens/finance/SecondaryReports.tsx\` | Perspectiva, Dashboard, Diários, resumos e descrições. |
| Contas e Cartões | \`screens/finance/Resources.tsx\` | Contas/economia, cartões, compras, faturas, backup e conta. |
| Atividades e detalhes | \`screens/finance/Activities.tsx\`, \`DayScreen.tsx\`, \`MovementDetail.tsx\` | Listas, dia e detalhe contextual. |
| Alertas e assistente | \`screens/finance/Alerts.tsx\`, \`Intelligent.tsx\` | Central de alertas/preferências e assistente. |
| Planejamento e organização | \`screens/modules/Planning.jsx\`, \`Shopping.jsx\`, \`LedgerModules.jsx\` | Notas, objetivos, desafios, compras, cashback e lixeira. |
| Perfil | \`screens/modules/Profile.jsx\` | Perfil, foto e aparelhos. |
| Ferramentas e ajuda | \`screens/modules/ReportsTools.jsx\` | Exportação, FAQ e simuladores. |
| Suporte | \`screens/modules/Support.tsx\` | Versão, sobre, diagnóstico, sugestões e conflitos. |
| Segurança | \`screens/security/SecuritySettings.tsx\`, \`SecurityGate.tsx\`, \`UnlockScreen.tsx\` | Configurações e proteção de acesso. |
| Conta | \`screens/account/AccountGate.tsx\` | Sessão e identidade. |
| Tema e componentes | \`theme/*\` | Tokens, tema, ícones, campos monetários, folhas e componentes visuais comuns. |
| Domínio e serviços | \`core/*\`, \`services/*\` | Cálculos, livro financeiro, armazenamento, sincronização, contas e serviços. |

### Regra para a reprodução no LAB NOVO

- Cada tela independente deve permanecer em seu próprio módulo/pasta, com JavaScript e CSS próprios.
- Componentes compartilhados só devem ser extraídos quando houver responsabilidade realmente comum.
- Não reproduzir o acoplamento interno da V2 por cópia indiscriminada.
- Não conectar telas à mesma base, estado financeiro ou serviço só porque a V2 faz isso.
- Não declarar persistência, conta, banco, API, sincronização ou serviço real no LAB NOVO sem implementação e testes próprios.
- Rotas de dia, detalhe, foto, edição e confirmação são fluxos contextuais; não multiplicar páginas/menu para cada variação.

## 7. Situação no LAB NOVO na data do levantamento

Referência conferida em \`main\`: \`31f238e83f4be4edbb42fd8336e088fa3d8e38a8\`.

| Parte | Estado confirmado no LAB NOVO |
|---|---|
| Estrutura do menu lateral | Reproduzida e publicada na PR #33. Tem os três grupos, dez itens da V2, cabeçalho fictício, acesso demonstrativo ao perfil, Sair demonstrativo e item condicional de diferenças. |
| Tela Aparência | Reproduzida como módulo independente e publicada na PR #35; rota \`#/aparencia\`. |
| Demais itens do menu lateral | Ainda provisórios; não tratar como telas reproduzidas. |
| Meu Mês, Perspectiva, Dashboard, Recursos, Entrada, Saída, Diários, Cartão e Economia | Há módulos/rotas-base no LAB NOVO, mas não equivalem à reprodução integral das telas V2 descritas neste inventário. Validar cada módulo antes de considerá-lo concluído. |
| Navegação global exclusiva pelo menu lateral | **Ainda não implementada.** A versão atual ainda mantém menu inferior e botão \`+\`; a troca para menu lateral único pertence à integração final. |
| Conexões financeiras reais | Não presumir. O ambiente atual tem dados fictícios e não comprova motor financeiro, banco, persistência de dados financeiros ou sincronização real. |

## 8. Plano de execução retomado a partir deste mapa

1. Usar este inventário para reproduzir as telas em grupos de trabalho, mantendo cada módulo isolado.
2. Validar cada tela por dentro (renderização, estados, responsividade e testes próprios) antes de conectá-la a outras.
3. Continuar usando a mesma branch de trabalho para o conjunto da reprodução, em vez de publicar uma versão Web a cada tela.
4. Quando todas as telas necessárias estiverem reproduzidas e validadas, integrar a navegação global exclusivamente pelo menu lateral e ligar somente os fluxos funcionais autorizados.
5. Executar a validação geral e corrigir regressões.
6. Fazer uma única integração final em \`main\` e uma única publicação Web do conjunto concluído.

Este plano define a cadência da reprodução atual. Não autoriza copiar serviços, credenciais, regras ou conexões da V2, nem alterar outros repositórios.

## 9. Limitações e ressalvas da referência

- O inventário descreve arquivos, rotas e comportamentos encontrados na branch consultada; não equivale a homologação integral de todos os fluxos.
- \`PARIDADE-V4.27.1472.md\` e as vistorias da origem registram lacunas de paridade e testes pendentes, incluindo homologação em aparelho Android físico para determinados comportamentos.
- Uma implementação presente no código de referência não prova que todas as combinações de estados foram validadas nem que o recurso esteja disponível no ambiente de produção.
- A V2 contém aliases de rotas e componentes que servem mais de um destino. Reproduzir a função visual sem duplicar telas desnecessárias.
- A referência técnica não substitui a validação visual, funcional e de acessibilidade no LAB NOVO.

## 10. Arquivos de referência consultados

- \`app-v2/src/screens/month/SideMenu.tsx\`
- \`app-v2/src/screens/month/FinanceShell.tsx\`
- \`app-v2/src/screens/month/BottomNavigation.tsx\`
- \`app-v2/src/screens/month/FinanceShell.tsx\`
- \`app-v2/src/screens/MeuMes.tsx\`
- \`app-v2/src/screens/AppearanceScreen.tsx\`
- \`app-v2/src/screens/finance/ResourceDirectory.jsx\`
- \`app-v2/src/screens/finance/Reports.tsx\`
- \`app-v2/src/screens/finance/SecondaryReports.tsx\`
- \`app-v2/src/screens/finance/Activities.tsx\`
- \`app-v2/src/screens/finance/DayScreen.tsx\`
- \`app-v2/src/screens/finance/MovementDetail.tsx\`
- \`app-v2/src/screens/finance/EntrySheet.tsx\`
- \`app-v2/src/screens/finance/Resources.tsx\`
- \`app-v2/src/screens/finance/Alerts.tsx\`
- \`app-v2/src/screens/finance/Intelligent.tsx\`
- \`app-v2/src/screens/modules/Planning.jsx\`
- \`app-v2/src/screens/modules/Shopping.jsx\`
- \`app-v2/src/screens/modules/LedgerModules.jsx\`
- \`app-v2/src/screens/modules/Profile.jsx\`
- \`app-v2/src/screens/modules/ReportsTools.jsx\`
- \`app-v2/src/screens/modules/Support.tsx\`
- \`app-v2/src/screens/security/SecuritySettings.tsx\`
- \`app-v2/src/screens/account/AccountGate.tsx\`
- \`app-v2/PARIDADE-V4.27.1472.md\`
- \`app-v2/VISTORIA-RODADA-6.md\`
- \`app-v2/VISTORIA-RODADAS-1-A-5.md\`

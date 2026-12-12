# DIRETRIZES DE ARQUITETURA FUNCIONAL — ANTEVÊ LAB NOVO

**Status:** diretriz preparatória para orientar a implementação futura.  
**Escopo atual:** fundação e protótipo; não representa funcionalidades já implementadas.

## 1. Objetivo

Manter a interface desacoplada das regras financeiras, da persistência e das integrações externas. As páginas devem apresentar estados e encaminhar intenções do usuário; não devem se tornar donas dos cálculos, das regras de negócio ou do acesso direto aos dados persistidos.

## 2. Camadas e responsabilidades

| Camada | Responsabilidade | Não deve assumir |
| --- | --- | --- |
| Apresentação | Páginas, componentes visuais, formulários, acessibilidade e estados transitórios da interface. | Cálculos financeiros centrais, persistência direta ou chamadas a provedores. |
| Aplicação | Casos de uso, coordenação de operações, validação de entrada e sequência das ações. | Regras de domínio duplicadas em cada página ou detalhes de banco/provedor. |
| Domínio financeiro | Entidades, valores, regras, invariantes, cálculos e políticas financeiras. | DOM, CSS, roteamento ou dependência de serviços de interface. |
| Portas e contratos | Interfaces de repositórios, relógio, identificadores, sincronização e provedores. | Implementações específicas de armazenamento ou fornecedor. |
| Infraestrutura | Implementações de persistência, transporte, sincronização, autenticação e integrações. | Regras de negócio exclusivas escondidas em adaptadores. |

## 3. Direção de organização do código

A estrutura física definitiva será escolhida quando os primeiros casos de uso forem implementados. A separação lógica deverá seguir estes limites:

- **Páginas e peças:** recebem dados de apresentação e acionam casos de uso.
- **Casos de uso:** executam operações nomeadas e retornam resultados explícitos.
- **Domínio:** concentra cálculos e invariantes reutilizáveis.
- **Repositórios:** definem como entidades são carregadas e salvas, sem expor o mecanismo de armazenamento.
- **Adaptadores:** conectam contratos abstratos às tecnologias escolhidas.

Uma página não deve importar diretamente um SDK de banco, cliente HTTP ou provedor financeiro. A dependência deve passar por um caso de uso e por um contrato.

## 4. Fronteiras iniciais do domínio

Os conceitos abaixo são candidatos para modelagem; sua forma final será validada quando os requisitos de cada funcionalidade forem detalhados:

- Contas e instituições.
- Lançamentos financeiros e categorias.
- Transferências entre contas.
- Cartões, faturas e pagamentos.
- Orçamentos e diários.
- Reservas/economia e investimentos.
- Períodos, saldos e demonstrativos.

Cada conceito deverá ter identidade, regras e ciclo de vida definidos. Não tratar saldo como um campo livremente editável sem especificar a origem e a reconciliação dos movimentos que o compõem.

## 5. Integridade financeira

Antes de implementar operações reais, estabelecer e testar estas regras:

1. Valores monetários não devem depender de aritmética binária de ponto flutuante. Usar unidade monetária mínima inteira ou representação decimal exata, com política explícita de arredondamento.
2. Transferências devem ser uma única operação lógica: débito e crédito não podem ficar parcialmente aplicados.
3. Cada operação mutável deve ter validação no domínio/aplicação, não apenas no formulário.
4. Repetição de uma solicitação não pode duplicar lançamentos; definir estratégia de idempotência.
5. Exclusões, estornos e edições devem preservar histórico e consistência conforme política ainda a ser especificada.
6. Datas, períodos e fuso horário devem ter regras explícitas, sem misturar data civil com instante UTC.
7. Erros de armazenamento ou sincronização devem ser comunicados sem apresentar uma operação como concluída antes da confirmação.

## 6. Estado e comunicação

Separar claramente:

- **Estado visual transitório:** abas abertas, modal, filtro e seleção temporária.
- **Estado de aplicação:** resultado de consultas e operações em andamento.
- **Estado de domínio:** dados financeiros persistidos e regras aplicadas.

Eventos de interface podem coordenar componentes visuais. Operações financeiras devem preferir contratos/casos de uso explícitos, com entradas e resultados tipados. Não depender de eventos DOM globais como única fonte de verdade de uma operação financeira.

## 7. Persistência, sincronização e integrações

Nenhuma tecnologia de banco, armazenamento ou provedor é escolhida por este documento. Antes da implementação, comparar opções considerando:

- funcionamento offline e comportamento de reconexão;
- sincronização e resolução de conflitos;
- autenticação, autorização e isolamento por usuário/conta;
- backup, restauração e migração de esquema;
- criptografia em trânsito e em repouso;
- observabilidade, limites e custos;
- portabilidade e possibilidade de substituir fornecedores.

A camada de domínio não deve conhecer URLs, tokens, formatos de resposta ou SDKs externos. Adaptadores devem normalizar falhas e respostas para contratos internos.

## 8. Segurança e privacidade

- Aplicar autorização no servidor para toda operação protegida; ocultar controles na interface não é controle de segurança.
- Nunca colocar segredos de servidor no código entregue ao navegador.
- Minimizar dados pessoais e financeiros trafegados e registrados em logs.
- Validar dados novamente em limites de confiança.
- Planejar trilha de auditoria para operações financeiras sensíveis.
- Definir política de sessão, expiração, recuperação e encerramento de acesso antes de conectar dados reais.

## 9. Estratégia de testes por camada

| Camada | Testes mínimos antes de liberar uma funcionalidade |
| --- | --- |
| Apresentação | Renderização, acessibilidade, responsividade e estados vazios/erro/carregamento. |
| Aplicação | Casos de uso, entradas inválidas, falhas de dependências e repetição de solicitações. |
| Domínio | Testes unitários de cálculos, limites, arredondamentos e invariantes. |
| Contratos | Compatibilidade entre casos de uso, repositórios e adaptadores. |
| Infraestrutura | Persistência, migrações, sincronização, falhas de rede e segurança. |
| Integração | Fluxos completos entre interface, aplicação, domínio e armazenamento. |

## 10. Decisões que ficam deliberadamente em aberto

Não escolher prematuramente framework, banco, provedor de autenticação, estratégia offline-first, mecanismo de sincronização ou API de cotações. Essas escolhas exigem requisitos concretos, comparação documentada e validação antes de criar dependência irreversível.

## 11. Critério de entrada para a construção funcional

A fundação estará preparada para iniciar a primeira funcionalidade quando:

- as nove páginas-base e o Shell continuarem validados;
- os testes automatizados da fundação passarem;
- os contratos entre apresentação, aplicação, domínio e infraestrutura estiverem definidos para o primeiro caso de uso;
- os riscos de integridade e segurança do caso de uso estiverem documentados;
- a persistência real ainda não escolhida não for simulada como se já existisse.

A partir daí, a arquitetura evolui junto com funcionalidades reais. Não é necessário terminar o mapeamento de páginas futuras nem criar conexões que ainda não têm consumidores.


## 12. Primeiro caso de uso funcional — Notas

A página Notas é o primeiro caso de uso funcional implementado no LAB NOVO. A apresentação não acessa IndexedDB diretamente e não contém regras de domínio.

- **Apresentação:** `paginas/notas/notas.js` e `paginas/notas/notas.css`.
- **Aplicação:** `aplicacao/notas/servico-notas.js`, responsável por criação, edição, exclusão lógica, recuperação como cópia e limpeza confirmada.
- **Domínio:** `dominio/notas/nota.js`, responsável por limites de campos, validação, revisão e invariantes da nota.
- **Infraestrutura:** `infraestrutura/notas/repositorio-indexeddb.js`, adaptador IndexedDB com transações e comparação de revisão para evitar sobrescrita concorrente.
- **Persistência:** banco local `anteve-lab-notas-v1`, sem cliente remoto, autenticação ou sincronização.
- **Contrato de gravação:** atualizações enviam a revisão esperada; se outra aba já alterou a nota, a gravação é rejeitada e a informação é mantida.
- **Limite explícito:** os dados persistem neste navegador/aparelho e não são enviados à nuvem.

Toda página futura deverá manter a mesma separação entre apresentação, aplicação, domínio e infraestrutura, ajustando as camadas à necessidade real do caso de uso.

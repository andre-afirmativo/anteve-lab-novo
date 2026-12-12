# MAPA DE DEPENDÊNCIAS E IMPACTOS — ANTEVÊ LAB NOVO

## Referências locais em HTML, CSS e JavaScript

| Arquivo de origem | Referência | Tipo | Resolução |
| --- | --- | --- | --- |
| index.html | base/theme.css?v=8 | HTML/XML resource | base/theme.css |
| index.html | base/components.css?v=8 | HTML/XML resource | base/components.css |
| index.html | base/pagina-layout-teste.css?v=8 | HTML/XML resource | base/pagina-layout-teste.css |
| index.html | base/tela-cheia.css?v=8 | HTML/XML resource | base/tela-cheia.css |
| index.html | pecas/anteve-inteligente/anteve-inteligente.css?v=8 | HTML/XML resource | pecas/anteve-inteligente/anteve-inteligente.css |
| index.html | pecas/alertas/alertas.css?v=8 | HTML/XML resource | pecas/alertas/alertas.css |
| index.html | pecas/calendario/calendario.css?v=8 | HTML/XML resource | pecas/calendario/calendario.css |
| index.html | pecas/menu-lateral/menu-lateral.css?v=8 | HTML/XML resource | pecas/menu-lateral/menu-lateral.css |
| index.html | pecas/menu-inferior/menu-inferior.css?v=8 | HTML/XML resource | pecas/menu-inferior/menu-inferior.css |
| index.html | pecas/folha-lancamentos/folha-lancamentos.css?v=8 | HTML/XML resource | pecas/folha-lancamentos/folha-lancamentos.css |
| index.html | pecas/cabecalho/cabecalho.css?v=8 | HTML/XML resource | pecas/cabecalho/cabecalho.css |
| index.html | pecas/painel-acoes/painel-acoes.css?v=1 | HTML/XML resource | pecas/painel-acoes/painel-acoes.css |
| index.html | base/layout.js?v=8 | HTML/XML resource | base/layout.js |
| index.html | base/tela-cheia.js?v=8 | HTML/XML resource | base/tela-cheia.js |
| index.html | pecas/anteve-inteligente/anteve-inteligente.js?v=8 | HTML/XML resource | pecas/anteve-inteligente/anteve-inteligente.js |
| index.html | pecas/alertas/alertas.js?v=8 | HTML/XML resource | pecas/alertas/alertas.js |
| index.html | pecas/calendario/calendario.js?v=8 | HTML/XML resource | pecas/calendario/calendario.js |
| index.html | pecas/menu-lateral/menu-lateral.js?v=8 | HTML/XML resource | pecas/menu-lateral/menu-lateral.js |
| index.html | pecas/menu-inferior/menu-inferior.js?v=8 | HTML/XML resource | pecas/menu-inferior/menu-inferior.js |
| index.html | pecas/folha-lancamentos/folha-lancamentos.js?v=8 | HTML/XML resource | pecas/folha-lancamentos/folha-lancamentos.js |
| index.html | pecas/cabecalho/cabecalho.js?v=8 | HTML/XML resource | pecas/cabecalho/cabecalho.js |
| index.html | pecas/painel-acoes/painel-acoes.js?v=1 | HTML/XML resource | pecas/painel-acoes/painel-acoes.js |
| index.html | base/registro-paginas.js?v=8 | HTML/XML resource | base/registro-paginas.js |
| index.html | base/navegacao.js?v=8 | HTML/XML resource | base/navegacao.js |
| paginas/recursos/recursos.js | ../relatorios/relatorios.css | JavaScript new URL() | paginas/relatorios/relatorios.css |
| paginas/relatorios/relatorios.css | ./tema.css | CSS @import | paginas/relatorios/tema.css |
| paginas/relatorios/relatorios.css | ./componentes/resumo-relatorios.css | CSS @import | paginas/relatorios/componentes/resumo-relatorios.css |
| paginas/relatorios/relatorios.css | ./assets/relatorios.svg | CSS url() | paginas/relatorios/assets/relatorios.svg |

## Importações estáticas identificadas

| Origem | Destino | Resolução |
| --- | --- | --- |
| paginas/recursos/recursos.js | ../relatorios/relatorios.js | Local resolvido: paginas/relatorios/relatorios.js |
| paginas/relatorios/relatorios.js | ./componentes/resumo-relatorios.js | Local resolvido: paginas/relatorios/componentes/resumo-relatorios.js |

## Carregamentos dinâmicos por registro de página

| Origem | Destino inferido | Tipo |
| --- | --- | --- |
| base/registro-paginas.js | paginas/<arquivo>/<arquivo>.js | módulo de página dinâmico por registro |

## Recursos construídos dinamicamente por template literal

| Origem | Padrão de caminho | Base da URL | Tipo |
| --- | --- | --- | --- |
| base/registro-paginas.js | paginas/${arquivo}/${arquivo}.css?v=8 | raiz | stylesheet dinâmica |
| base/registro-paginas.js | paginas/${arquivo}/${arquivo}.js?v=8 | raiz | módulo dinâmico |

## Eventos

| Evento | Emissores | Consumidores |
| --- | --- | --- |
| alertas-atualizados | pecas/alertas/alertas.js | base/tela-cheia.js |
| folha-lancamentos | pecas/folha-lancamentos/folha-lancamentos.js | pecas/menu-inferior/menu-inferior.js |
| lancamento-escolhido | pecas/folha-lancamentos/folha-lancamentos.js | pecas/cabecalho/cabecalho.js |
| menu-item-selecionado | pecas/menu-lateral/menu-lateral.js | pecas/cabecalho/cabecalho.js |
| pagina-carregada | base/navegacao.js | — |
| periodo-alterado | pecas/cabecalho/cabecalho.js | — |
| registro-paginas-atualizado | base/registro-paginas.js | paginas/recursos/recursos.js |
| relatorios-atualizados | paginas/relatorios/relatorios.js | paginas/relatorios/componentes/resumo-relatorios.js |

## Contratos de eventos

| Evento | Emissor | Campos detail |
| --- | --- | --- |
| pagina-carregada | base/navegacao.js | id: expressão; titulo: expressão |
| registro-paginas-atualizado | base/registro-paginas.js | id: expressão; titulo: expressão |
| relatorios-atualizados | paginas/relatorios/relatorios.js | id: string; titulo: string; versao: number; ativo: boolean |
| alertas-atualizados | pecas/alertas/alertas.js | sem payload detail detectado |
| periodo-alterado | pecas/cabecalho/cabecalho.js | data: date; modo: expressão |
| folha-lancamentos | pecas/folha-lancamentos/folha-lancamentos.js | aberta: expressão |
| lancamento-escolhido | pecas/folha-lancamentos/folha-lancamentos.js | tipo: expressão |
| lancamento-escolhido | pecas/folha-lancamentos/folha-lancamentos.js | tipo: string |
| menu-item-selecionado | pecas/menu-lateral/menu-lateral.js | id: expressão |

## Mudanças recentes de arquivos

| Status | Caminho anterior | Caminho atual | Impacto provável |
| --- | --- | --- | --- |
| Removido | — | README.md | Arquivo de suporte: avaliar consumidores e referências. |
| Renomeado (100%) | base/pagina.css | base/pagina-layout-teste.css | Base / Shell / navegação: possível impacto global. |
| Modificado | — | base/registro-paginas.js | Base / Shell / navegação: possível impacto global. |
| Modificado | — | index.html | Entrada do aplicativo: conferir montagem do Shell e recursos globais. |
| Modificado | — | paginas/recursos/recursos.js | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/relatorios/assets/relatorios.svg | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/relatorios/componentes/resumo-relatorios.css | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/relatorios/componentes/resumo-relatorios.js | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/relatorios/relatorios.css | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/relatorios/relatorios.js | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/relatorios/tema.css | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | pecas/painel-acoes/painel-acoes.css | Componente compartilhado: verificar todas as páginas consumidoras. |
| Adicionado | — | pecas/painel-acoes/painel-acoes.js | Componente compartilhado: verificar todas as páginas consumidoras. |
| Modificado | — | scripts/architecture-map.mjs | Automação: conferir geração e validação documental. |
| Modificado | — | scripts/architecture-map.test.mjs | Automação: conferir geração e validação documental. |

## Critérios de impacto

- base/layout.js, base/navegacao.js e base/registro-paginas.js: impacto potencial em todas as páginas.
- pecas/: conferir os consumidores identificados no catálogo de componentes.

## Consumidores de componentes globais

| Componente | API global | Consumidores detectados |
| --- | --- | --- |
| alertas | AlertasFinanceiros | base/layout.js, pecas/cabecalho/cabecalho.js |
| anteve-inteligente | AnteveInteligente | base/layout.js, pecas/cabecalho/cabecalho.js |
| cabecalho | renderCabecalho | base/layout.js |
| calendario | Calendario | pecas/cabecalho/cabecalho.js |
| folha-lancamentos | FolhaLancamentos | pecas/menu-inferior/menu-inferior.js |
| menu-inferior | MenuInferior | base/layout.js, base/navegacao.js |
| menu-lateral | MenuLateral | base/layout.js, pecas/cabecalho/cabecalho.js |
| painel-acoes | PainelAcoes | paginas/relatorios/relatorios.js |
## Consumidores de componentes independentes

| Página | Componente | Arquivo | Consumidores |
| --- | --- | --- | --- |
| relatorios | resumo-relatorios | paginas/relatorios/componentes/resumo-relatorios.js | paginas/relatorios/relatorios.js |

- paginas/<slug>/: impacto primário na própria página; conferir contratos e componentes usados.
- Eventos e contratos: conferir emissores e consumidores.


<!-- Gerado automaticamente por scripts/architecture-map.mjs. -->

Fingerprint do código: 121056d5c1d061a8a854.

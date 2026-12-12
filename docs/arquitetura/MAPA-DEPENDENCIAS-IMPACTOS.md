# MAPA DE DEPENDÊNCIAS E IMPACTOS — ANTEVÊ LAB NOVO

## Referências carregadas por index.html

- base/theme.css
- base/components.css
- base/pagina.css
- base/tela-cheia.css
- pecas/anteve-inteligente/anteve-inteligente.css
- pecas/alertas/alertas.css
- pecas/calendario/calendario.css
- pecas/menu-lateral/menu-lateral.css
- pecas/menu-inferior/menu-inferior.css
- pecas/folha-lancamentos/folha-lancamentos.css
- pecas/cabecalho/cabecalho.css
- base/layout.js
- base/tela-cheia.js
- pecas/anteve-inteligente/anteve-inteligente.js
- pecas/alertas/alertas.js
- pecas/calendario/calendario.js
- pecas/menu-lateral/menu-lateral.js
- pecas/menu-inferior/menu-inferior.js
- pecas/folha-lancamentos/folha-lancamentos.js
- pecas/cabecalho/cabecalho.js
- base/registro-paginas.js
- base/navegacao.js

## Importações estáticas identificadas

| Origem | Destino | Resolução |
| --- | --- | --- |

## Carregamentos dinâmicos por registro de página

| Origem | Destino inferido | Tipo |
| --- | --- | --- |
| base/registro-paginas.js | paginas/<arquivo>/<arquivo>.js | módulo de página dinâmico por registro |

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

## Contratos de eventos

| Evento | Emissor | Campos detail |
| --- | --- | --- |
| pagina-carregada | base/navegacao.js | id: expressão; titulo: expressão |
| registro-paginas-atualizado | base/registro-paginas.js | sem payload detail detectado |
| alertas-atualizados | pecas/alertas/alertas.js | sem payload detail detectado |
| periodo-alterado | pecas/cabecalho/cabecalho.js | data: date; modo: expressão |
| folha-lancamentos | pecas/folha-lancamentos/folha-lancamentos.js | aberta: expressão |
| lancamento-escolhido | pecas/folha-lancamentos/folha-lancamentos.js | tipo: expressão |
| lancamento-escolhido | pecas/folha-lancamentos/folha-lancamentos.js | tipo: string |
| menu-item-selecionado | pecas/menu-lateral/menu-lateral.js | id: expressão |

## Mudanças recentes de arquivos

| Status | Origem | Caminho atual | Impacto provável |
| --- | --- | --- | --- |
| Modificado | — | .github/workflows/architecture-maps.yml | Automação: conferir geração e validação documental. |
| Modificado | — | scripts/architecture-map.mjs | Automação: conferir geração e validação documental. |
| Adicionado | — | scripts/architecture-map.test.mjs | Automação: conferir geração e validação documental. |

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
- paginas/<slug>/: impacto primário na própria página; conferir contratos e componentes usados.
- Eventos e contratos: conferir emissores e consumidores.


<!-- Gerado automaticamente por scripts/architecture-map.mjs. -->

Fingerprint do código: bb50b1ebdefbbd14cdfd.

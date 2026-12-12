# MAPA DE DEPENDÊNCIAS E IMPACTOS — ANTEVÊ LAB NOVO

## Referências locais em HTML, CSS e JavaScript

| Arquivo de origem | Referência | Tipo | Resolução |
| --- | --- | --- | --- |
| index.html | base/theme.css?v=16 | HTML/XML resource | base/theme.css |
| index.html | base/components.css?v=16 | HTML/XML resource | base/components.css |
| index.html | base/pagina.css?v=16 | HTML/XML resource | base/pagina.css |
| index.html | base/tela-cheia.css?v=16 | HTML/XML resource | base/tela-cheia.css |
| index.html | pecas/anteve-inteligente/anteve-inteligente.css?v=16 | HTML/XML resource | pecas/anteve-inteligente/anteve-inteligente.css |
| index.html | pecas/alertas/alertas.css?v=16 | HTML/XML resource | pecas/alertas/alertas.css |
| index.html | pecas/calendario/calendario.css?v=16 | HTML/XML resource | pecas/calendario/calendario.css |
| index.html | pecas/menu-lateral/menu-lateral.css?v=16 | HTML/XML resource | pecas/menu-lateral/menu-lateral.css |
| index.html | pecas/menu-inferior/menu-inferior.css?v=16 | HTML/XML resource | pecas/menu-inferior/menu-inferior.css |
| index.html | pecas/folha-lancamentos/folha-lancamentos.css?v=16 | HTML/XML resource | pecas/folha-lancamentos/folha-lancamentos.css |
| index.html | pecas/cabecalho/cabecalho.css?v=16 | HTML/XML resource | pecas/cabecalho/cabecalho.css |
| index.html | base/preferencias-aparencia.js?v=16 | HTML/XML resource | base/preferencias-aparencia.js |
| index.html | base/layout.js?v=16 | HTML/XML resource | base/layout.js |
| index.html | base/tela-cheia.js?v=16 | HTML/XML resource | base/tela-cheia.js |
| index.html | pecas/anteve-inteligente/anteve-inteligente.js?v=16 | HTML/XML resource | pecas/anteve-inteligente/anteve-inteligente.js |
| index.html | pecas/alertas/alertas.js?v=16 | HTML/XML resource | pecas/alertas/alertas.js |
| index.html | pecas/calendario/calendario.js?v=16 | HTML/XML resource | pecas/calendario/calendario.js |
| index.html | pecas/menu-lateral/menu-lateral.js?v=16 | HTML/XML resource | pecas/menu-lateral/menu-lateral.js |
| index.html | pecas/menu-inferior/menu-inferior.js?v=16 | HTML/XML resource | pecas/menu-inferior/menu-inferior.js |
| index.html | pecas/folha-lancamentos/folha-lancamentos.js?v=16 | HTML/XML resource | pecas/folha-lancamentos/folha-lancamentos.js |
| index.html | pecas/cabecalho/cabecalho.js?v=16 | HTML/XML resource | pecas/cabecalho/cabecalho.js |
| index.html | base/registro-paginas.js?v=16 | HTML/XML resource | base/registro-paginas.js |
| index.html | base/navegacao.js?v=16 | HTML/XML resource | base/navegacao.js |

## Importações estáticas identificadas

| Origem | Destino | Resolução |
| --- | --- | --- |
| aplicacao/notas/servico-notas.js | ../../dominio/notas/nota.js | Local resolvido: dominio/notas/nota.js |
| paginas/notas/notas.js | ../../aplicacao/notas/servico-notas.js | Local resolvido: aplicacao/notas/servico-notas.js |
| paginas/notas/notas.js | ../../infraestrutura/notas/repositorio-indexeddb.js | Local resolvido: infraestrutura/notas/repositorio-indexeddb.js |

## Carregamentos dinâmicos por registro de página

| Origem | Destino inferido | Tipo |
| --- | --- | --- |
| base/registro-paginas.js | paginas/<arquivo>/<arquivo>.js | módulo de página dinâmico por registro |

## Recursos construídos dinamicamente por template literal

| Origem | Padrão de caminho | Base da URL | Tipo |
| --- | --- | --- | --- |
| base/registro-paginas.js | paginas/${arquivo}/${arquivo}.css?v=16 | raiz | stylesheet dinâmica |
| base/registro-paginas.js | paginas/${arquivo}/${arquivo}.js?v=16 | raiz | módulo dinâmico |

## Eventos

| Evento | Emissores | Consumidores |
| --- | --- | --- |
| alertas-atualizados | pecas/alertas/alertas.js | base/tela-cheia.js |
| folha-lancamentos | pecas/folha-lancamentos/folha-lancamentos.js | pecas/menu-inferior/menu-inferior.js |
| lancamento-escolhido | pecas/folha-lancamentos/folha-lancamentos.js | pecas/cabecalho/cabecalho.js |
| menu-item-selecionado | pecas/menu-lateral/menu-lateral.js | pecas/cabecalho/cabecalho.js |
| pagina-carregada | base/navegacao.js | — |
| periodo-alterado | pecas/cabecalho/cabecalho.js | — |
| registro-paginas-atualizado | base/registro-paginas.js | — |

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
| Modificado | — | README.md | Arquivo de suporte: avaliar consumidores e referências. |
| Adicionado | — | aplicacao/notas/servico-notas.js | Arquivo de suporte: avaliar consumidores e referências. |
| Modificado | — | base/registro-paginas.js | Base / Shell / navegação: possível impacto global. |
| Modificado | — | docs/DIRETRIZ-MESTRA-CONTINUIDADE.md | Documentação: conferir referências e mapas. |
| Adicionado | — | dominio/notas/nota.js | Arquivo de suporte: avaliar consumidores e referências. |
| Adicionado | — | infraestrutura/notas/repositorio-indexeddb.js | Arquivo de suporte: avaliar consumidores e referências. |
| Adicionado | — | paginas/notas/notas.css | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/notas/notas.js | Página independente: impacto primário no próprio módulo e seus contratos. |
| Modificado | — | pecas/cabecalho/cabecalho.js | Componente compartilhado: verificar todas as páginas consumidoras. |
| Modificado | — | pecas/menu-lateral/menu-lateral.js | Componente compartilhado: verificar todas as páginas consumidoras. |
| Modificado | — | scripts/architecture-map.mjs | Automação: conferir geração e validação documental. |
| Modificado | — | scripts/architecture-map.test.mjs | Automação: conferir geração e validação documental. |
| Modificado | — | scripts/browser-smoke.test.mjs | Automação: conferir geração e validação documental. |
| Adicionado | — | scripts/notas-domain.test.mjs | Automação: conferir geração e validação documental. |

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

## Consumidores de componentes independentes

| Página | Componente | Arquivo | Consumidores |
| --- | --- | --- | --- |
- paginas/<slug>/: impacto primário na própria página; conferir contratos e componentes usados.
- Eventos e contratos: conferir emissores e consumidores.


<!-- Gerado automaticamente por scripts/architecture-map.mjs. -->

Fingerprint do código: 29149c71b0b436d6ccfa.

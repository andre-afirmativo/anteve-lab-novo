# MAPA DE DEPENDÊNCIAS E IMPACTOS — ANTEVÊ LAB NOVO

## Referências locais em HTML, CSS e JavaScript

| Arquivo de origem | Referência | Tipo | Resolução |
| --- | --- | --- | --- |
| index.html | base/theme.css?v=17 | HTML/XML resource | base/theme.css |
| index.html | base/components.css?v=17 | HTML/XML resource | base/components.css |
| index.html | pecas/ui/ui.css?v=17 | HTML/XML resource | pecas/ui/ui.css |
| index.html | base/pagina.css?v=17 | HTML/XML resource | base/pagina.css |
| index.html | base/tela-cheia.css?v=17 | HTML/XML resource | base/tela-cheia.css |
| index.html | pecas/anteve-inteligente/anteve-inteligente.css?v=17 | HTML/XML resource | pecas/anteve-inteligente/anteve-inteligente.css |
| index.html | pecas/alertas/alertas.css?v=17 | HTML/XML resource | pecas/alertas/alertas.css |
| index.html | pecas/calendario/calendario.css?v=17 | HTML/XML resource | pecas/calendario/calendario.css |
| index.html | pecas/menu-lateral/menu-lateral.css?v=17 | HTML/XML resource | pecas/menu-lateral/menu-lateral.css |
| index.html | pecas/cabecalho/cabecalho.css?v=17 | HTML/XML resource | pecas/cabecalho/cabecalho.css |
| index.html | base/preferencias-aparencia.js?v=17 | HTML/XML resource | base/preferencias-aparencia.js |
| index.html | base/layout.js?v=17 | HTML/XML resource | base/layout.js |
| index.html | pecas/ui/ui.js?v=17 | HTML/XML resource | pecas/ui/ui.js |
| index.html | base/tela-cheia.js?v=17 | HTML/XML resource | base/tela-cheia.js |
| index.html | pecas/anteve-inteligente/anteve-inteligente.js?v=17 | HTML/XML resource | pecas/anteve-inteligente/anteve-inteligente.js |
| index.html | pecas/alertas/alertas.js?v=17 | HTML/XML resource | pecas/alertas/alertas.js |
| index.html | pecas/calendario/calendario.js?v=17 | HTML/XML resource | pecas/calendario/calendario.js |
| index.html | pecas/menu-lateral/menu-lateral.js?v=17 | HTML/XML resource | pecas/menu-lateral/menu-lateral.js |
| index.html | pecas/cabecalho/cabecalho.js?v=17 | HTML/XML resource | pecas/cabecalho/cabecalho.js |
| index.html | base/registro-paginas.js?v=17 | HTML/XML resource | base/registro-paginas.js |
| index.html | base/navegacao.js?v=17 | HTML/XML resource | base/navegacao.js |

## Importações estáticas identificadas

| Origem | Destino | Resolução |
| --- | --- | --- |

## Carregamentos dinâmicos por registro de página

| Origem | Destino inferido | Tipo |
| --- | --- | --- |
| base/registro-paginas.js | paginas/<slug>/<slug>.js ou paginas/recursos/<slug>.js | módulo de página dinâmico por registro |

## Recursos construídos dinamicamente por template literal

| Origem | Padrão de caminho | Base da URL | Tipo |
| --- | --- | --- | --- |
| base/registro-paginas.js | paginas/${base}.css?v=17 | raiz | stylesheet dinâmica |
| base/registro-paginas.js | paginas/${base}.js?v=17 | raiz | módulo dinâmico |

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
| Modificado | — | README.md | Arquivo de suporte: avaliar consumidores e referências. |
| Modificado | — | base/layout.js | Base / Shell / navegação: possível impacto global. |
| Modificado | — | base/navegacao.js | Base / Shell / navegação: possível impacto global. |
| Modificado | — | base/registro-paginas.js | Base / Shell / navegação: possível impacto global. |
| Modificado | — | index.html | Entrada do aplicativo: conferir montagem do Shell e recursos globais. |
| Adicionado | — | paginas/recursos/atividades.css | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/atividades.js | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/calculadora.css | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/calculadora.js | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/cartoes.css | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/cartoes.js | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/cashback.css | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/cashback.js | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/contas.css | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/contas.js | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/desafios.css | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/desafios.js | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/diarios.css | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/diarios.js | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/economia.css | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/economia.js | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/exportar.css | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/exportar.js | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/juros-compostos.css | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/juros-compostos.js | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/lista-compras.css | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/lista-compras.js | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/lixeira.css | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/lixeira.js | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/metas.css | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/metas.js | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/notas.css | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/notas.js | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/objetivos.css | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/objetivos.js | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/parcelas.css | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/parcelas.js | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/porcentagem.css | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/porcentagem.js | Página independente: impacto primário no próprio módulo e seus contratos. |
| Removido | — | paginas/recursos/recursos.css | Página independente: impacto primário no próprio módulo e seus contratos. |
| Removido | — | paginas/recursos/recursos.js | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/resumo-mes.css | Página independente: impacto primário no próprio módulo e seus contratos. |
| Adicionado | — | paginas/recursos/resumo-mes.js | Página independente: impacto primário no próprio módulo e seus contratos. |
| Modificado | — | pecas/menu-lateral/menu-lateral.js | Componente compartilhado: verificar todas as páginas consumidoras. |
| Adicionado | — | pecas/ui/ui.css | Componente compartilhado: verificar todas as páginas consumidoras. |
| Adicionado | — | pecas/ui/ui.js | Componente compartilhado: verificar todas as páginas consumidoras. |
| Modificado | — | scripts/architecture-map.mjs | Automação: conferir geração e validação documental. |
| Modificado | — | scripts/architecture-map.test.mjs | Automação: conferir geração e validação documental. |
| Modificado | — | scripts/browser-smoke.test.mjs | Automação: conferir geração e validação documental. |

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
| menu-inferior | MenuInferior | Nenhum consumidor estático identificado |
| menu-lateral | MenuLateral | base/layout.js, pecas/cabecalho/cabecalho.js |
| ui | AnteveUI | paginas/recursos/atividades.js, paginas/recursos/calculadora.js, paginas/recursos/cartoes.js, paginas/recursos/cashback.js, paginas/recursos/desafios.js, paginas/recursos/diarios.js, paginas/recursos/economia.js, paginas/recursos/exportar.js, paginas/recursos/juros-compostos.js, paginas/recursos/lista-compras.js, paginas/recursos/lixeira.js, paginas/recursos/metas.js, paginas/recursos/notas.js, paginas/recursos/objetivos.js, paginas/recursos/parcelas.js, paginas/recursos/porcentagem.js, paginas/recursos/resumo-mes.js, pecas/menu-lateral/menu-lateral.js |

## Consumidores de componentes independentes

| Página | Componente | Arquivo | Consumidores |
| --- | --- | --- | --- |
- paginas/<slug>/: impacto primário na própria página; conferir contratos e componentes usados.
- Eventos e contratos: conferir emissores e consumidores.


<!-- Gerado automaticamente por scripts/architecture-map.mjs. -->

Fingerprint do código: 6cc8d141d2f7b307eb6b.

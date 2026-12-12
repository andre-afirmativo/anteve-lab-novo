# INVENTÁRIO DE MÓDULOS E COMPONENTES — ANTEVÊ LAB NOVO

## Páginas

| Slug | JavaScript | CSS |
| --- | --- | --- |
| aparencia | paginas/aparencia/aparencia.js | paginas/aparencia/aparencia.css |
| cartao | paginas/cartao/cartao.js | paginas/cartao/cartao.css |
| dashboard | paginas/dashboard/dashboard.js | paginas/dashboard/dashboard.css |
| diarios | paginas/diarios/diarios.js | paginas/diarios/diarios.css |
| economia | paginas/economia/economia.js | paginas/economia/economia.css |
| entrada | paginas/entrada/entrada.js | paginas/entrada/entrada.css |
| meu-mes | paginas/meu-mes/meu-mes.js | paginas/meu-mes/meu-mes.css |
| notas | paginas/notas/notas.js | paginas/notas/notas.css |
| perspectiva | paginas/perspectiva/perspectiva.js | paginas/perspectiva/perspectiva.css |
| recursos | paginas/recursos/recursos.js | paginas/recursos/recursos.css |
| saida | paginas/saida/saida.js | paginas/saida/saida.css |

## Componentes em pecas/

| Módulo | API global | Membros públicos detectados | JavaScript | CSS esperado |
| --- | --- | --- | --- | --- |
| alertas | AlertasFinanceiros | iniciar, abrir | pecas/alertas/alertas.js | pecas/alertas/alertas.css |
| anteve-inteligente | AnteveInteligente | iniciar, abrir | pecas/anteve-inteligente/anteve-inteligente.js | pecas/anteve-inteligente/anteve-inteligente.css |
| cabecalho | renderCabecalho | invocar() | pecas/cabecalho/cabecalho.js | pecas/cabecalho/cabecalho.css |
| calendario | Calendario | criar, MESES | pecas/calendario/calendario.js | pecas/calendario/calendario.css |
| folha-lancamentos | FolhaLancamentos | abrir, fechar, alternar | pecas/folha-lancamentos/folha-lancamentos.js | pecas/folha-lancamentos/folha-lancamentos.css |
| menu-inferior | MenuInferior | iniciar, ativar | pecas/menu-inferior/menu-inferior.js | pecas/menu-inferior/menu-inferior.css |
| menu-lateral | MenuLateral | iniciar, abrir, fechar | pecas/menu-lateral/menu-lateral.js | pecas/menu-lateral/menu-lateral.css |

## Componentes independentes por página

| Página | Componente | Exports | JavaScript | CSS | Consumidores |
| --- | --- | --- | --- | --- | --- |

## Base, automação e entrada

- .github/workflows/architecture-maps.yml
- .github/workflows/browser-smoke.yml
- .github/workflows/version-bump.yml
- base/components.css
- base/layout.js
- base/navegacao.js
- base/pagina.css
- base/preferencias-aparencia.js
- base/registro-paginas.js
- base/tela-cheia.css
- base/tela-cheia.js
- base/theme.css
- index.html
- scripts/architecture-map.mjs
- scripts/architecture-map.test.mjs
- scripts/browser-smoke.test.mjs
- scripts/notas-domain.test.mjs
- scripts/version-bump.mjs

Páginas futuras devem ser criadas em paginas/<slug>/. Para exibi-las em Recursos, registrar a rota com ID recursos/<slug> e incluir explicitamente o item na lista fixa de paginas/recursos/recursos.js.


<!-- Gerado automaticamente por scripts/architecture-map.mjs. -->

Fingerprint do código: 29149c71b0b436d6ccfa.

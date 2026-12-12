# INVENTÁRIO DE MÓDULOS E COMPONENTES — ANTEVÊ LAB NOVO

## Páginas

| Slug | JavaScript | CSS |
| --- | --- | --- |
| cartao | paginas/cartao/cartao.js | paginas/cartao/cartao.css |
| dashboard | paginas/dashboard/dashboard.js | paginas/dashboard/dashboard.css |
| diarios | paginas/diarios/diarios.js | paginas/diarios/diarios.css |
| economia | paginas/economia/economia.js | paginas/economia/economia.css |
| entrada | paginas/entrada/entrada.js | paginas/entrada/entrada.css |
| meu-mes | paginas/meu-mes/meu-mes.js | paginas/meu-mes/meu-mes.css |
| perspectiva | paginas/perspectiva/perspectiva.js | paginas/perspectiva/perspectiva.css |
| recursos | paginas/recursos/recursos.js | paginas/recursos/recursos.css |
| saida | paginas/saida/saida.js | paginas/saida/saida.css |

## Componentes em pecas/

| Módulo | API global | JavaScript | CSS esperado |
| --- | --- | --- | --- |
| alertas | AlertasFinanceiros | pecas/alertas/alertas.js | pecas/alertas/alertas.css |
| anteve-inteligente | AnteveInteligente | pecas/anteve-inteligente/anteve-inteligente.js | pecas/anteve-inteligente/anteve-inteligente.css |
| cabecalho | renderCabecalho | pecas/cabecalho/cabecalho.js | pecas/cabecalho/cabecalho.css |
| calendario | Calendario | pecas/calendario/calendario.js | pecas/calendario/calendario.css |
| folha-lancamentos | FolhaLancamentos | pecas/folha-lancamentos/folha-lancamentos.js | pecas/folha-lancamentos/folha-lancamentos.css |
| menu-inferior | MenuInferior | pecas/menu-inferior/menu-inferior.js | pecas/menu-inferior/menu-inferior.css |
| menu-lateral | MenuLateral | pecas/menu-lateral/menu-lateral.js | pecas/menu-lateral/menu-lateral.css |

## Base, automação e entrada

- .github/workflows/architecture-maps.yml
- base/components.css
- base/layout.js
- base/navegacao.js
- base/pagina.css
- base/registro-paginas.js
- base/tela-cheia.css
- base/tela-cheia.js
- base/theme.css
- index.html
- scripts/architecture-map.mjs

Páginas futuras devem ser criadas em paginas/<slug>/. Para integrar uma página futura em Recursos, registrá-la com ID recursos/<slug>.


<!-- Gerado automaticamente por scripts/architecture-map.mjs. -->

Commit analisado: 8ac875df324b73305944ce987af4d1f7a56c4a30.

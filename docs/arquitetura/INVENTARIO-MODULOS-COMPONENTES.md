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
| perspectiva | paginas/perspectiva/perspectiva.js | paginas/perspectiva/perspectiva.css |
| recursos/atividades | paginas/recursos/atividades.js | paginas/recursos/atividades.css |
| recursos/calculadora | paginas/recursos/calculadora.js | paginas/recursos/calculadora.css |
| recursos/cartoes | paginas/recursos/cartoes.js | paginas/recursos/cartoes.css |
| recursos/cashback | paginas/recursos/cashback.js | paginas/recursos/cashback.css |
| recursos/contas | paginas/recursos/contas.js | paginas/recursos/contas.css |
| recursos/desafios | paginas/recursos/desafios.js | paginas/recursos/desafios.css |
| recursos/diarios | paginas/recursos/diarios.js | paginas/recursos/diarios.css |
| recursos/economia | paginas/recursos/economia.js | paginas/recursos/economia.css |
| recursos/exportar | paginas/recursos/exportar.js | paginas/recursos/exportar.css |
| recursos/juros-compostos | paginas/recursos/juros-compostos.js | paginas/recursos/juros-compostos.css |
| recursos/lista-compras | paginas/recursos/lista-compras.js | paginas/recursos/lista-compras.css |
| recursos/lixeira | paginas/recursos/lixeira.js | paginas/recursos/lixeira.css |
| recursos/metas | paginas/recursos/metas.js | paginas/recursos/metas.css |
| recursos/notas | paginas/recursos/notas.js | paginas/recursos/notas.css |
| recursos/objetivos | paginas/recursos/objetivos.js | paginas/recursos/objetivos.css |
| recursos/parcelas | paginas/recursos/parcelas.js | paginas/recursos/parcelas.css |
| recursos/porcentagem | paginas/recursos/porcentagem.js | paginas/recursos/porcentagem.css |
| recursos/resumo-mes | paginas/recursos/resumo-mes.js | paginas/recursos/resumo-mes.css |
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
| ui | AnteveUI | icon, button, money, progress, field, select, textarea, checkbox, range, escape | pecas/ui/ui.js | pecas/ui/ui.css |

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
- scripts/version-bump.mjs

Páginas futuras devem ser criadas em paginas/<slug>/. Para exibi-las em Recursos, registrar a rota com ID recursos/<slug> e incluir explicitamente o item na lista fixa de paginas/recursos/recursos.js.


<!-- Gerado automaticamente por scripts/architecture-map.mjs. -->

Fingerprint do código: 6cc8d141d2f7b307eb6b.

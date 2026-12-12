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
| relatorios | paginas/relatorios/relatorios.js | paginas/relatorios/relatorios.css |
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
| painel-acoes | PainelAcoes | iniciar, atualizar | pecas/painel-acoes/painel-acoes.js | pecas/painel-acoes/painel-acoes.css |

## Componentes independentes por página

| Página | Componente | Exports | JavaScript | CSS | Consumidores |
| --- | --- | --- | --- | --- | --- |
| relatorios | resumo-relatorios | criarResumoRelatorios | paginas/relatorios/componentes/resumo-relatorios.js | paginas/relatorios/componentes/resumo-relatorios.css | paginas/relatorios/relatorios.js |

## Base, automação e entrada

- .github/workflows/architecture-maps.yml
- base/components.css
- base/layout.js
- base/navegacao.js
- base/pagina-layout-teste.css
- base/registro-paginas.js
- base/tela-cheia.css
- base/tela-cheia.js
- base/theme.css
- index.html
- scripts/architecture-map.mjs
- scripts/architecture-map.test.mjs

Páginas futuras devem ser criadas em paginas/<slug>/. Para integrar uma página futura em Recursos, registrá-la com ID recursos/<slug>.


<!-- Gerado automaticamente por scripts/architecture-map.mjs. -->

Fingerprint do código: 121056d5c1d061a8a854.

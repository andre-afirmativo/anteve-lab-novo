# MAPA GERAL — ANTEVÊ LAB NOVO

- Fingerprint do código: d7bda9692b29eae7aa31
- Arquivos analisados: 47
- Pastas de páginas detectadas: 10
- Rotas detectadas: 10

## Arquitetura observada

- Shell global: index.html, com pontos únicos app-header, app-page e app-footer.
- Inicialização: base/layout.js.
- Registro de páginas: base/registro-paginas.js.
- Navegação por hash: base/navegacao.js.
- Componentes compartilhados: pecas/.
- Páginas independentes: paginas/<slug>/ com JS e CSS próprios.
- Mapeamento automático: scripts/architecture-map.mjs, acionado pelo GitHub Actions.

## Páginas detectadas

| Slug | JavaScript | CSS |
| --- | --- | --- |
| cartao | paginas/cartao/cartao.js | paginas/cartao/cartao.css |
| dashboard | paginas/dashboard/dashboard.js | paginas/dashboard/dashboard.css |
| diarios | paginas/diarios/diarios.js | paginas/diarios/diarios.css |
| economia | paginas/economia/economia.js | paginas/economia/economia.css |
| entrada | paginas/entrada/entrada.js | paginas/entrada/entrada.css |
| fixture-nova | paginas/fixture-nova/fixture-nova.js | paginas/fixture-nova/fixture-nova.css |
| meu-mes | paginas/meu-mes/meu-mes.js | paginas/meu-mes/meu-mes.css |
| perspectiva | paginas/perspectiva/perspectiva.js | paginas/perspectiva/perspectiva.css |
| recursos | paginas/recursos/recursos.js | paginas/recursos/recursos.css |
| saida | paginas/saida/saida.js | paginas/saida/saida.css |

## Arquivos analisados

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
- paginas/cartao/cartao.css
- paginas/cartao/cartao.js
- paginas/dashboard/dashboard.css
- paginas/dashboard/dashboard.js
- paginas/diarios/diarios.css
- paginas/diarios/diarios.js
- paginas/economia/economia.css
- paginas/economia/economia.js
- paginas/entrada/entrada.css
- paginas/entrada/entrada.js
- paginas/fixture-nova/fixture-nova.css
- paginas/fixture-nova/fixture-nova.js
- paginas/meu-mes/meu-mes.css
- paginas/meu-mes/meu-mes.js
- paginas/perspectiva/perspectiva.css
- paginas/perspectiva/perspectiva.js
- paginas/recursos/recursos.css
- paginas/recursos/recursos.js
- paginas/saida/saida.css
- paginas/saida/saida.js
- pecas/alertas/alertas.css
- pecas/alertas/alertas.js
- pecas/anteve-inteligente/anteve-inteligente.css
- pecas/anteve-inteligente/anteve-inteligente.js
- pecas/cabecalho/cabecalho.css
- pecas/cabecalho/cabecalho.js
- pecas/calendario/calendario.css
- pecas/calendario/calendario.js
- pecas/componente-contrato-fase71/componente-contrato-fase71.css
- pecas/componente-contrato-fase71/componente-contrato-fase71.js
- pecas/folha-lancamentos/folha-lancamentos.css
- pecas/folha-lancamentos/folha-lancamentos.js
- pecas/menu-inferior/menu-inferior.css
- pecas/menu-inferior/menu-inferior.js
- pecas/menu-lateral/menu-lateral.css
- pecas/menu-lateral/menu-lateral.js
- scripts/architecture-map.mjs

A estrutura global deverá continuar compartilhada e expansível. Páginas independentes não devem duplicar Shell ou componentes globais.


<!-- Gerado automaticamente por scripts/architecture-map.mjs. -->

Fingerprint do código: d7bda9692b29eae7aa31.

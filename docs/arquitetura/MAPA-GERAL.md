# MAPA GERAL — ANTEVÊ LAB NOVO

- Fingerprint do código: 29149c71b0b436d6ccfa
- Arquivos analisados: 57
- Pastas de páginas detectadas: 11
- Rotas detectadas: 11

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

## Arquivos analisados

- .github/workflows/architecture-maps.yml
- .github/workflows/browser-smoke.yml
- .github/workflows/version-bump.yml
- aplicacao/notas/servico-notas.js
- base/components.css
- base/layout.js
- base/navegacao.js
- base/pagina.css
- base/preferencias-aparencia.js
- base/registro-paginas.js
- base/tela-cheia.css
- base/tela-cheia.js
- base/theme.css
- dominio/notas/nota.js
- index.html
- infraestrutura/notas/repositorio-indexeddb.js
- paginas/aparencia/aparencia.css
- paginas/aparencia/aparencia.js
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
- paginas/meu-mes/meu-mes.css
- paginas/meu-mes/meu-mes.js
- paginas/notas/notas.css
- paginas/notas/notas.js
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
- pecas/folha-lancamentos/folha-lancamentos.css
- pecas/folha-lancamentos/folha-lancamentos.js
- pecas/menu-inferior/menu-inferior.css
- pecas/menu-inferior/menu-inferior.js
- pecas/menu-lateral/menu-lateral.css
- pecas/menu-lateral/menu-lateral.js
- scripts/architecture-map.mjs
- scripts/architecture-map.test.mjs
- scripts/browser-smoke.test.mjs
- scripts/notas-domain.test.mjs
- scripts/version-bump.mjs

A estrutura global deverá continuar compartilhada e expansível. Páginas independentes não devem duplicar Shell ou componentes globais.


<!-- Gerado automaticamente por scripts/architecture-map.mjs. -->

Fingerprint do código: 29149c71b0b436d6ccfa.

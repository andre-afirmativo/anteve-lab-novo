# MAPA GERAL — ANTEVÊ LAB NOVO

- Fingerprint do código: 25d640948b102c2437f1
- Arquivos analisados: 87
- Pastas de páginas detectadas: 27
- Rotas detectadas: 27

## Arquitetura observada

- Shell global: index.html, com pontos únicos app-header, app-page e app-footer.
- Navegação global única: menu lateral; menu inferior e botão + não são carregados.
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

## Arquivos analisados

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
- paginas/perspectiva/perspectiva.css
- paginas/perspectiva/perspectiva.js
- paginas/recursos/atividades.css
- paginas/recursos/atividades.js
- paginas/recursos/calculadora.css
- paginas/recursos/calculadora.js
- paginas/recursos/cartoes.css
- paginas/recursos/cartoes.js
- paginas/recursos/cashback.css
- paginas/recursos/cashback.js
- paginas/recursos/contas.css
- paginas/recursos/contas.js
- paginas/recursos/desafios.css
- paginas/recursos/desafios.js
- paginas/recursos/diarios.css
- paginas/recursos/diarios.js
- paginas/recursos/economia.css
- paginas/recursos/economia.js
- paginas/recursos/exportar.css
- paginas/recursos/exportar.js
- paginas/recursos/juros-compostos.css
- paginas/recursos/juros-compostos.js
- paginas/recursos/lista-compras.css
- paginas/recursos/lista-compras.js
- paginas/recursos/lixeira.css
- paginas/recursos/lixeira.js
- paginas/recursos/metas.css
- paginas/recursos/metas.js
- paginas/recursos/notas.css
- paginas/recursos/notas.js
- paginas/recursos/objetivos.css
- paginas/recursos/objetivos.js
- paginas/recursos/parcelas.css
- paginas/recursos/parcelas.js
- paginas/recursos/porcentagem.css
- paginas/recursos/porcentagem.js
- paginas/recursos/resumo-mes.css
- paginas/recursos/resumo-mes.js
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
- pecas/ui/ui.css
- pecas/ui/ui.js
- scripts/architecture-map.mjs
- scripts/architecture-map.test.mjs
- scripts/browser-smoke.test.mjs
- scripts/version-bump.mjs

A estrutura global deverá continuar compartilhada e expansível. Páginas independentes não devem duplicar Shell ou componentes globais.


<!-- Gerado automaticamente por scripts/architecture-map.mjs. -->

Fingerprint do código: 25d640948b102c2437f1.

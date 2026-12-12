# MAPA FUNCIONAL — ANTEVÊ LAB NOVO

## Páginas independentes

| Página | Módulo | Estado pelo conteúdo encontrado |
| --- | --- | --- |
| aparencia | paginas/aparencia/aparencia.js | Módulo independente encontrado; validar no navegador |
| cartao | paginas/cartao/cartao.js | Estrutura inicial / em construção |
| dashboard | paginas/dashboard/dashboard.js | Estrutura inicial / em construção |
| diarios | paginas/diarios/diarios.js | Estrutura inicial / em construção |
| economia | paginas/economia/economia.js | Estrutura inicial / em construção |
| entrada | paginas/entrada/entrada.js | Estrutura inicial / em construção |
| meu-mes | paginas/meu-mes/meu-mes.js | Módulo independente encontrado; validar no navegador |
| perspectiva | paginas/perspectiva/perspectiva.js | Estrutura inicial / em construção |
| recursos/atividades | paginas/recursos/atividades.js | Tela reconstruída em módulo próprio; validar no navegador |
| recursos/calculadora | paginas/recursos/calculadora.js | Tela reconstruída em módulo próprio; validar no navegador |
| recursos/cartoes | paginas/recursos/cartoes.js | Tela reconstruída em módulo próprio; validar no navegador |
| recursos/cashback | paginas/recursos/cashback.js | Tela reconstruída em módulo próprio; validar no navegador |
| recursos/contas | paginas/recursos/contas.js | Tela reconstruída em módulo próprio; validar no navegador |
| recursos/desafios | paginas/recursos/desafios.js | Tela reconstruída em módulo próprio; validar no navegador |
| recursos/diarios | paginas/recursos/diarios.js | Tela reconstruída em módulo próprio; validar no navegador |
| recursos/economia | paginas/recursos/economia.js | Tela reconstruída em módulo próprio; validar no navegador |
| recursos/exportar | paginas/recursos/exportar.js | Tela reconstruída em módulo próprio; validar no navegador |
| recursos/juros-compostos | paginas/recursos/juros-compostos.js | Tela reconstruída em módulo próprio; validar no navegador |
| recursos/lista-compras | paginas/recursos/lista-compras.js | Tela reconstruída em módulo próprio; validar no navegador |
| recursos/lixeira | paginas/recursos/lixeira.js | Tela reconstruída em módulo próprio; validar no navegador |
| recursos/metas | paginas/recursos/metas.js | Tela reconstruída em módulo próprio; validar no navegador |
| recursos/notas | paginas/recursos/notas.js | Tela reconstruída em módulo próprio; validar no navegador |
| recursos/objetivos | paginas/recursos/objetivos.js | Tela reconstruída em módulo próprio; validar no navegador |
| recursos/parcelas | paginas/recursos/parcelas.js | Tela reconstruída em módulo próprio; validar no navegador |
| recursos/porcentagem | paginas/recursos/porcentagem.js | Tela reconstruída em módulo próprio; validar no navegador |
| recursos/resumo-mes | paginas/recursos/resumo-mes.js | Tela reconstruída em módulo próprio; validar no navegador |
| saida | paginas/saida/saida.js | Estrutura inicial / em construção |

## Peças compartilhadas detectadas

| Módulo | Exposição global | Arquivo |
| --- | --- | --- |
| alertas | AlertasFinanceiros | pecas/alertas/alertas.js |
| anteve-inteligente | AnteveInteligente | pecas/anteve-inteligente/anteve-inteligente.js |
| cabecalho | renderCabecalho | pecas/cabecalho/cabecalho.js |
| calendario | Calendario | pecas/calendario/calendario.js |
| folha-lancamentos | FolhaLancamentos | pecas/folha-lancamentos/folha-lancamentos.js |
| menu-inferior | MenuInferior | pecas/menu-inferior/menu-inferior.js |
| menu-lateral | MenuLateral | pecas/menu-lateral/menu-lateral.js |
| ui | AnteveUI | pecas/ui/ui.js |

## Fluxos conhecidos

- Menu lateral → grupos Financeiro, Ferramentas, Consultas e Organização → rotas independentes.
- Cabeçalho → Calendário, Menu Lateral, Alertas e ANTEVÊ Inteligente.
- Menu inferior e folha de lançamentos não são carregados nesta arquitetura de navegação única.
- Alertas e ANTEVÊ Inteligente utilizam TelaCheia.
- Não existe catálogo Recursos; as 18 telas de destino são acessadas pelo menu lateral único.


<!-- Gerado automaticamente por scripts/architecture-map.mjs. -->

Fingerprint do código: 6cc8d141d2f7b307eb6b.

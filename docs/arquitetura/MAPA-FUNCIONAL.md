# MAPA FUNCIONAL — ANTEVÊ LAB NOVO

## Páginas independentes

| Página | Módulo | Estado pelo conteúdo encontrado |
| --- | --- | --- |
| cartao | paginas/cartao/cartao.js | Estrutura inicial / em construção |
| dashboard | paginas/dashboard/dashboard.js | Estrutura inicial / em construção |
| diarios | paginas/diarios/diarios.js | Estrutura inicial / em construção |
| economia | paginas/economia/economia.js | Estrutura inicial / em construção |
| entrada | paginas/entrada/entrada.js | Estrutura inicial / em construção |
| meu-mes | paginas/meu-mes/meu-mes.js | Módulo encontrado; validar no navegador |
| perspectiva | paginas/perspectiva/perspectiva.js | Estrutura inicial / em construção |
| recursos | paginas/recursos/recursos.js | Estrutura fixa: 4 grupos e 15 itens; 3 destinos registrados |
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

## Fluxos conhecidos

- Menu inferior → botão + → Folha de Lançamentos.
- Folha de Lançamentos → lancamento-escolhido → cabeçalho → roteador.
- Cabeçalho → Calendário, Menu Lateral, Alertas e ANTEVÊ Inteligente.
- Alertas e ANTEVÊ Inteligente utilizam TelaCheia.
- Recursos apresenta quatro grupos fixos e 15 itens definidos em paginas/recursos/recursos.js; somente itens com rota registrada são navegáveis.


<!-- Gerado automaticamente por scripts/architecture-map.mjs. -->

Fingerprint do código: 84d015e60ad3fd9f87b9.

# MAPA FUNCIONAL — ANTEVÊ LAB NOVO

## Páginas independentes

| Página | Módulo | Estado pelo conteúdo encontrado |
| --- | --- | --- |
| cartao | paginas/cartao/cartao.js | Estrutura inicial / em construção |
| dashboard | paginas/dashboard/dashboard.js | Estrutura inicial / em construção |
| diarios | paginas/diarios/diarios.js | Estrutura inicial / em construção |
| economia | paginas/economia/economia.js | Estrutura inicial / em construção |
| entrada | paginas/entrada/entrada.js | Estrutura inicial / em construção |
| fixture-nova | paginas/fixture-nova/fixture-nova.js | Módulo encontrado; validar no navegador |
| meu-mes | paginas/meu-mes/meu-mes.js | Estrutura inicial / em construção |
| perspectiva | paginas/perspectiva/perspectiva.js | Estrutura inicial / em construção |
| recursos | paginas/recursos/recursos.js | Módulo encontrado; validar no navegador |
| saida | paginas/saida/saida.js | Estrutura inicial / em construção |

## Peças compartilhadas detectadas

| Módulo | Exposição global | Arquivo |
| --- | --- | --- |
| alertas | AlertasFinanceiros | pecas/alertas/alertas.js |
| anteve-inteligente | AnteveInteligente | pecas/anteve-inteligente/anteve-inteligente.js |
| cabecalho | renderCabecalho | pecas/cabecalho/cabecalho.js |
| calendario | Calendario | pecas/calendario/calendario.js |
| componente-contrato-fase71 | ComponenteContratoFase71 | pecas/componente-contrato-fase71/componente-contrato-fase71.js |
| folha-lancamentos | FolhaLancamentos | pecas/folha-lancamentos/folha-lancamentos.js |
| menu-inferior | MenuInferior | pecas/menu-inferior/menu-inferior.js |
| menu-lateral | MenuLateral | pecas/menu-lateral/menu-lateral.js |

## Fluxos conhecidos

- Menu inferior → botão + → Folha de Lançamentos.
- Folha de Lançamentos → lancamento-escolhido → cabeçalho → roteador.
- Cabeçalho → Calendário, Menu Lateral, Alertas e ANTEVÊ Inteligente.
- Alertas e ANTEVÊ Inteligente utilizam TelaCheia.
- Recursos lista páginas registradas como pertencentes à área Recursos.


<!-- Gerado automaticamente por scripts/architecture-map.mjs. -->

Fingerprint do código: d7bda9692b29eae7aa31.

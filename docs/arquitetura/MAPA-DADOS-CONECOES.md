# MAPA DE DADOS E CONEXÕES — ANTEVÊ LAB NOVO

## Fontes e estados identificados

- Configuração do app: window.ANTEVE_LAB em base/layout.js.
- Dados fictícios compartilhados: window.DADOS_FICTICIOS em base/tela-cheia.js.
- Alertas: coleção local em pecas/alertas/alertas.js.
- Sugestões e respostas simuladas: pecas/anteve-inteligente/anteve-inteligente.js.
- Período: estado em memória no cabeçalho.
- Calendário: estado interno do componente Calendário.
- Navegação: hash da URL e registro de páginas em memória.

## Eventos e comunicação

| Evento | Emissor(es) | Ouvinte(s) | Resultado |
| --- | --- | --- | --- |
| alertas-atualizados | pecas/alertas/alertas.js | base/tela-cheia.js | Emissão e consumo detectados |
| click | Não detectado | base/navegacao.js, base/tela-cheia.js, paginas/meu-mes/meu-mes.js, pecas/alertas/alertas.js, pecas/anteve-inteligente/anteve-inteligente.js, pecas/cabecalho/cabecalho.js, pecas/calendario/calendario.js, pecas/folha-lancamentos/folha-lancamentos.js, pecas/menu-inferior/menu-inferior.js, pecas/menu-lateral/menu-lateral.js | Sem emissor detectado |
| folha-lancamentos | pecas/folha-lancamentos/folha-lancamentos.js | pecas/menu-inferior/menu-inferior.js | Emissão e consumo detectados |
| hashchange | Não detectado | base/navegacao.js | Sem emissor detectado |
| keydown | Não detectado | base/tela-cheia.js, pecas/cabecalho/cabecalho.js, pecas/folha-lancamentos/folha-lancamentos.js, pecas/menu-lateral/menu-lateral.js | Sem emissor detectado |
| lancamento-escolhido | pecas/folha-lancamentos/folha-lancamentos.js, pecas/folha-lancamentos/folha-lancamentos.js | pecas/cabecalho/cabecalho.js | Emissão e consumo detectados |
| menu-item-selecionado | pecas/menu-lateral/menu-lateral.js | pecas/cabecalho/cabecalho.js | Emissão e consumo detectados |
| pagina-carregada | base/navegacao.js | Não detectado | Sem consumidor detectado |
| periodo-alterado | pecas/cabecalho/cabecalho.js | Não detectado | Sem consumidor detectado |
| registro-paginas-atualizado | base/registro-paginas.js | paginas/recursos/recursos.js | Emissão e consumo detectados |
| submit | Não detectado | pecas/anteve-inteligente/anteve-inteligente.js | Sem emissor detectado |

## Persistência, rede e banco

| Tipo | Arquivos |
| --- | --- |
| Armazenamento local / IndexedDB | Nenhum detectado |
| Rede / APIs / WebSocket | Nenhum detectado |
| Conexões de banco / SDK | Nenhum detectado |

A detecção é estática. Bibliotecas, chamadas indiretas ou serviços externos não representados no código analisado podem não ser reconhecidos. Ausência de ocorrência não prova inexistência fora do repositório.


<!-- Gerado automaticamente por scripts/architecture-map.mjs. -->

Commit analisado: d8c6fbeffae182d4c2f0a9e263cc3fac5bc9ac58.

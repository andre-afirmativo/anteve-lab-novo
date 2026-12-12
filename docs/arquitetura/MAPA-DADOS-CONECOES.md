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
| contrato-fixture-fase71 | pecas/componente-contrato-fase71/componente-contrato-fase71.js | pecas/componente-contrato-fase71/componente-contrato-fase71.js | Emissão e consumo detectados |
| folha-lancamentos | pecas/folha-lancamentos/folha-lancamentos.js | pecas/menu-inferior/menu-inferior.js | Emissão e consumo detectados |
| lancamento-escolhido | pecas/folha-lancamentos/folha-lancamentos.js | pecas/cabecalho/cabecalho.js | Emissão e consumo detectados |
| menu-item-selecionado | pecas/menu-lateral/menu-lateral.js | pecas/cabecalho/cabecalho.js | Emissão e consumo detectados |
| pagina-carregada | base/navegacao.js | Não detectado | Sem consumidor detectado |
| periodo-alterado | pecas/cabecalho/cabecalho.js | Não detectado | Sem consumidor detectado |
| registro-paginas-atualizado | base/registro-paginas.js | paginas/recursos/recursos.js | Emissão e consumo detectados |

## Contratos de dados dos eventos personalizados

| Evento | Emissor | Payload detail detectado |
| --- | --- | --- |
| pagina-carregada | base/navegacao.js | id: expressão; titulo: expressão |
| registro-paginas-atualizado | base/registro-paginas.js | sem payload detail detectado |
| alertas-atualizados | pecas/alertas/alertas.js | sem payload detail detectado |
| periodo-alterado | pecas/cabecalho/cabecalho.js | data: date; modo: expressão |
| contrato-fixture-fase71 | pecas/componente-contrato-fase71/componente-contrato-fase71.js | codigo: number; nome: string; ativo: boolean; tags: array; contexto: object |
| folha-lancamentos | pecas/folha-lancamentos/folha-lancamentos.js | aberta: expressão |
| lancamento-escolhido | pecas/folha-lancamentos/folha-lancamentos.js | tipo: expressão |
| lancamento-escolhido | pecas/folha-lancamentos/folha-lancamentos.js | tipo: string |
| menu-item-selecionado | pecas/menu-lateral/menu-lateral.js | id: expressão |

O scanner identifica campos literais no objeto detail e classifica tipos aparentes. Expressões, variáveis e estruturas dinâmicas permanecem sinalizadas como inferência estática, não como contrato validado em execução.

## Persistência, rede e banco

| Tipo | Arquivos |
| --- | --- |
| Armazenamento local / IndexedDB | Nenhum detectado |
| Rede / APIs / WebSocket | Nenhum detectado |
| Conexões de banco / SDK | Nenhum detectado |

A detecção é estática. Bibliotecas, chamadas indiretas ou serviços externos não representados no código analisado podem não ser reconhecidos. Ausência de ocorrência não prova inexistência fora do repositório.


<!-- Gerado automaticamente por scripts/architecture-map.mjs. -->

Fingerprint do código: d7bda9692b29eae7aa31.

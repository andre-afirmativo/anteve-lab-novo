# MAPA DE TELAS E NAVEGAÇÃO — ANTEVÊ LAB NOVO

## Menu inferior — ordem detectada

| Posição | ID | Item |
| --- | --- | --- |
| 1 | meu-mes | Meu Mês |
| 2 | perspectiva | Perspectiva |
| 3 | mais | + |
| 4 | dashboard | Dashboard |
| 5 | recursos | Recursos |

## Botão + — opções detectadas

| ID | Opção | Rota |
| --- | --- | --- |
| entrada | Entrada | #/entrada |
| saida | Saída | #/saida |
| diarios | Diários | #/diarios |
| cartao | Cartão | #/cartao |
| economia | Economia | #/economia |

## Rotas registradas

| Endereço | Título | Módulo |
| --- | --- | --- |
| #/meu-mes | Meu Mês | paginas/meu-mes/meu-mes.js |
| #/perspectiva | Perspectiva | paginas/perspectiva/perspectiva.js |
| #/dashboard | Dashboard | paginas/dashboard/dashboard.js |
| #/recursos | Recursos | paginas/recursos/recursos.js |
| #/entrada | Entrada | paginas/entrada/entrada.js |
| #/saida | Saída | paginas/saida/saida.js |
| #/diarios | Diários | paginas/diarios/diarios.js |
| #/cartao | Cartão | paginas/cartao/cartao.js |
| #/economia | Economia | paginas/economia/economia.js |

## Recursos

| Grupo | Item | ID | Destino |
| --- | --- | --- | --- |
| Financeiro | Contas | recursos/contas | Sem rota registrada |
| Financeiro | Cartões | cartao | #/cartao |
| Financeiro | Diários | diarios | #/diarios |
| Financeiro | Economia | economia | #/economia |
| Financeiro | Objetivos | recursos/objetivos | Sem rota registrada |
| Financeiro | Desafios | recursos/desafios | Sem rota registrada |
| Financeiro | Cashback | recursos/cashback | Sem rota registrada |
| Financeiro | ANTEVÊ Inteligente | recursos/anteve-inteligente | Sem rota registrada |
| Ferramentas | Calculadoras e simuladores | recursos/calculadoras-simuladores | Sem rota registrada |
| Consultas | Atividades | recursos/atividades | Sem rota registrada |
| Consultas | Maiores gastos | recursos/maiores-gastos | Sem rota registrada |
| Consultas | Exportar informações | recursos/exportar-informacoes | Sem rota registrada |
| Organização | Notas | recursos/notas | Sem rota registrada |
| Organização | Lista de Compras | recursos/lista-compras | Sem rota registrada |
| Organização | Lixeira | recursos/lixeira | Sem rota registrada |

A lista de Recursos é fixa e segue a ordem aprovada. O evento registro-paginas-atualizado atualiza a disponibilidade de destinos já previstos; não adiciona itens automaticamente.

## Ciclo de navegação

- A rota inicial é #/meu-mes.
- O hash permite links diretos e histórico de voltar/avançar.
- O Shell e os componentes globais permanecem montados.
- O roteador carrega o módulo da página e seu CSS; a página anterior pode fornecer uma função de desmontagem.


<!-- Gerado automaticamente por scripts/architecture-map.mjs. -->

Fingerprint do código: 6d181057a3474de8af96.

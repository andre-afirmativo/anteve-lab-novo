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
| #/recursos/fixture-nova | Página de Teste Fase 7.1 | paginas/fixture-nova/fixture-nova.js |

## Recursos

Recursos é o ponto de entrada destinado às páginas futuras. O registro permite adicionar novos módulos com IDs iniciados por recursos/. A tela consulta o registro e atualiza sua lista quando ocorre registro-paginas-atualizado.

## Ciclo de navegação

- A rota inicial é #/meu-mes.
- O hash permite links diretos e histórico de voltar/avançar.
- O Shell e os componentes globais permanecem montados.
- O roteador carrega o módulo da página e seu CSS; a página anterior pode fornecer uma função de desmontagem.


<!-- Gerado automaticamente por scripts/architecture-map.mjs. -->

Fingerprint do código: d7bda9692b29eae7aa31.

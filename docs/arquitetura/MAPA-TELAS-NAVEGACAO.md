# MAPA DE TELAS E NAVEGAÇÃO — ANTEVÊ LAB NOVO

## Menu lateral — grupos e destinos

| Grupo | Item | ID | Rota |
| --- | --- | --- | --- |
| Financeiro | Contas | recursos-contas | #/recursos/contas |
| Financeiro | Cartões | recursos-cartoes | #/recursos/cartoes |
| Financeiro | Diários | recursos-diarios | #/recursos/diarios |
| Financeiro | Economia | recursos-economia | #/recursos/economia |
| Financeiro | Objetivos | recursos-objetivos | #/recursos/objetivos |
| Financeiro | Desafios | recursos-desafios | #/recursos/desafios |
| Financeiro | Cashback | recursos-cashback | #/recursos/cashback |
| Ferramentas | Calculadora | recursos-calculadora | #/recursos/calculadora |
| Ferramentas | Porcentagem | recursos-porcentagem | #/recursos/porcentagem |
| Ferramentas | Juros compostos | recursos-juros-compostos | #/recursos/juros-compostos |
| Ferramentas | Parcelas | recursos-parcelas | #/recursos/parcelas |
| Ferramentas | Metas | recursos-metas | #/recursos/metas |
| Consultas | Resumo do mês | recursos-resumo-mes | #/recursos/resumo-mes |
| Consultas | Atividades | recursos-atividades | #/recursos/atividades |
| Consultas | Exportar informações | recursos-exportar | #/recursos/exportar |
| Organização | Notas | recursos-notas | #/recursos/notas |
| Organização | Lista de Compras | recursos-lista-compras | #/recursos/lista-compras |
| Organização | Lixeira | recursos-lixeira | #/recursos/lixeira |
| Personalização | Aparência | aparencia | #/aparencia |
| Personalização | Período do resumo | periodo-resumo | Ação sem rota nesta etapa |
| Personalização | Notificações | notificacoes | Ação sem rota nesta etapa |
| Segurança | Privacidade | privacidade | Ação sem rota nesta etapa |
| Segurança | Bloqueio | bloqueio | Ação sem rota nesta etapa |
| Segurança | Meus aparelhos | aparelhos | Ação sem rota nesta etapa |
| Segurança | Cópias de segurança | copias | Ação sem rota nesta etapa |
| Suporte | Versão | versao | Ação sem rota nesta etapa |
| Suporte | Ajuda | ajuda | Ação sem rota nesta etapa |
| Suporte | Enviar sugestões | sugestoes | Ação sem rota nesta etapa |

- Menu inferior: desativado.
- Botão + / folha de lançamentos: desativados.

## Rotas registradas

| Endereço | Título | Módulo |
| --- | --- | --- |
| #/meu-mes | Meu Mês | paginas/meu-mes/meu-mes.js |
| #/perspectiva | Perspectiva | paginas/perspectiva/perspectiva.js |
| #/dashboard | Dashboard | paginas/dashboard/dashboard.js |
| #/aparencia | Aparência | paginas/aparencia/aparencia.js |
| #/entrada | Entrada | paginas/entrada/entrada.js |
| #/saida | Saída | paginas/saida/saida.js |
| #/diarios | Diários | paginas/diarios/diarios.js |
| #/cartao | Cartão | paginas/cartao/cartao.js |
| #/economia | Economia | paginas/economia/economia.js |
| #/recursos/contas | Contas | paginas/recursos/contas.js |
| #/recursos/cartoes | Cartões | paginas/recursos/cartoes.js |
| #/recursos/diarios | Diários | paginas/recursos/diarios.js |
| #/recursos/economia | Economia | paginas/recursos/economia.js |
| #/recursos/objetivos | Objetivos | paginas/recursos/objetivos.js |
| #/recursos/desafios | Desafios | paginas/recursos/desafios.js |
| #/recursos/cashback | Cashback | paginas/recursos/cashback.js |
| #/recursos/calculadora | Calculadora | paginas/recursos/calculadora.js |
| #/recursos/porcentagem | Porcentagem | paginas/recursos/porcentagem.js |
| #/recursos/juros-compostos | Juros compostos | paginas/recursos/juros-compostos.js |
| #/recursos/parcelas | Parcelas | paginas/recursos/parcelas.js |
| #/recursos/metas | Metas | paginas/recursos/metas.js |
| #/recursos/resumo-mes | Resumo do mês | paginas/recursos/resumo-mes.js |
| #/recursos/atividades | Atividades | paginas/recursos/atividades.js |
| #/recursos/exportar | Exportar informações | paginas/recursos/exportar.js |
| #/recursos/notas | Notas | paginas/recursos/notas.js |
| #/recursos/lista-compras | Lista de Compras | paginas/recursos/lista-compras.js |
| #/recursos/lixeira | Lixeira | paginas/recursos/lixeira.js |

## Organização dos destinos

Não existe página/catálogo Recursos. Os destinos independentes ficam agrupados diretamente no único menu lateral.

## Ciclo de navegação

- A rota inicial é #/meu-mes.
- O hash permite links diretos e histórico de voltar/avançar.
- O Shell e os componentes globais permanecem montados.
- O roteador carrega o módulo da página e seu CSS; a página anterior pode fornecer uma função de desmontagem.


<!-- Gerado automaticamente por scripts/architecture-map.mjs. -->

Fingerprint do código: 6cc8d141d2f7b307eb6b.

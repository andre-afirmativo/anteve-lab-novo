# Inventário funcional — Recursos da V2 no ANTEVÊ LAB NOVO

**Referência somente leitura:** andre-afirmativo/app-andre-lab010, branch dev/anteve-v2-etapa-1.  
**Destino:** andre-afirmativo/anteve-lab-novo, branch feat/reconstrucao-recursos-v2-final.  
**Limite desta etapa:** reconstrução visual e funcional local, sem banco, API financeira, sincronização ou dados reais.

## Estrutura global

- Um único Shell persistente, cabeçalho e menu lateral.
- O menu lateral é a única navegação entre telas.
- Menu inferior, botão global + e página/catálogo Recursos não são carregados.
- Componentes repetidos de botões, ícones, campos, listas, indicadores, progresso e folhas de ação ficam em pecas/ui/.
- Cada destino mantém módulo JavaScript e CSS próprios.
- Componentes genéricos só são compartilhados quando estrutura e comportamento são equivalentes.

## Menu lateral — 18 destinos

| Grupo | Destino | Rota |
|---|---|---|
| Financeiro | Contas | recursos/contas |
| Financeiro | Cartões | recursos/cartoes |
| Financeiro | Diários | recursos/diarios |
| Financeiro | Economia | recursos/economia |
| Financeiro | Objetivos | recursos/objetivos |
| Financeiro | Desafios | recursos/desafios |
| Financeiro | Cashback | recursos/cashback |
| Ferramentas | Calculadora | recursos/calculadora |
| Ferramentas | Porcentagem | recursos/porcentagem |
| Ferramentas | Juros compostos | recursos/juros-compostos |
| Ferramentas | Parcelas | recursos/parcelas |
| Ferramentas | Metas | recursos/metas |
| Consultas | Resumo do mês | recursos/resumo-mes |
| Consultas | Atividades | recursos/atividades |
| Consultas | Exportar informações | recursos/exportar |
| Organização | Notas | recursos/notas |
| Organização | Lista de Compras | recursos/lista-compras |
| Organização | Lixeira | recursos/lixeira |

### Exceções obrigatórias

- **Contas:** somente o título “Contas”. Sem formulário, botão, menu interno ou funcionalidade.
- **ANTEVÊ Inteligente:** excluído do conjunto Recursos; não tem item ou rota neste menu.
- Não existe uma página intermediária “Recursos” como segunda navegação.

## Inventário por tela

### 1. Contas
- Cabeçalho de página com o título Contas.
- Nenhum outro elemento interno, conforme exceção aprovada.

### 2. Cartões
- Ação para cadastrar cartão e seção “Meus cartões”.
- Filtro quando há mais de um cartão.
- Cartão visual com instituição, nome, cor individual e tonalidade.
- Limite total, disponível, utilizado, fechamento e vencimento.
- Indicador de utilização do limite.
- Faturas por período e compras registradas, com expansão da lista.
- Gestão: registrar compra, editar e arquivar; cartões arquivados podem ser restaurados ou excluídos definitivamente.
- Formulário: nome, instituição, limite opcional, fechamento, vencimento, cor, tonalidade e data de vigência na edição.

### 3. Diários
- Seleção de mês.
- Indicadores: Média por dia, Disponível hoje, Gastos no mês e Disponível.
- Cores: identidade de Diários em ciano; Disponível hoje verde quando maior ou igual à média e vermelho quando menor; Gastos no mês sempre vermelho; Disponível sempre verde.
- Indicador de utilização do orçamento.
- Ação “Adicionar Orçamento”.
- Lista “Orçamentos cadastrados”, com edição e exclusão.
- O texto “Adicionar Diários” não é usado no destino.

### 4. Economia
- Meta percentual aplicada às entradas do mês, com controle deslizante e estado bloqueado/desbloqueado.
- Entradas do mês, meta estimada, líquido do mês e valor que falta para a meta.
- Saldo disponível, rendimento demonstrativo e data de referência.
- Ações Guardar e Retirar.
- Total retirado no período.
- Listas expansíveis de Registros de Economias e Retiradas de Economias.
- Possibilidade de reverter uma retirada demonstrativa.
- A tela Economia não incorpora a tela Contas, que permanece título-only.

### 5. Objetivos
- Criar e editar objetivo com nome, início, prazo e valor-alvo.
- Valor acumulado, progresso, percentual e prazo restante.
- Arquivar, reabrir e excluir.
- Avançar no objetivo por valor.
- Histórico de avanços com correção de valor.
- Jornada por etapas: adicionar, marcar como concluída, editar e excluir etapa.

### 6. Desafios
- Abas por estado: ativos, agendados, alcançados e encerrados.
- Criar desafio com alvo, início, prazo, quantidade de quadradinhos e distribuição igual ou crescente.
- Progresso total, prazo e valor restante.
- Orientação de valor por dia, semana e mês.
- Quadro de quadradinhos com estados pendente, parcial, concluído e não realizado.
- Cada quadradinho permite registrar aporte total ou parcial, ajustar alvo, marcar como não realizado ou voltar a pendente.
- Gestão para editar, aumentar, encerrar, reabrir e excluir.
- Histórico geral de aportes com possibilidade de reversão.

### 7. Cashback
- Seleção de mês e saldo disponível.
- Registros por origem, data e valor; filtro por origem.
- Cadastro e edição de registros.
- Saldo calculado por origem.
- Conversão em entrada com origem, valor, data e confirmação.
- Histórico de conversões e reversão de conversão.
- A exclusão de registros respeita conversões já vinculadas.

### 8. Calculadora
- Modos básico e científico.
- Operações aritméticas, parênteses, porcentagem, sinal e apagamento.
- Funções científicas: seno, cosseno, tangente, inversas, raiz, logaritmos, potência, fatorial, inverso, pi e e.
- Alternância graus/radianos e funções de segunda camada.
- Teclado físico como atalho.

### 9. Porcentagem
- Valor-base e percentual.
- Cálculo do valor correspondente ao percentual.
- Resultado monetário e expressão do cálculo.

### 10. Juros compostos
- Valor inicial, aporte mensal, taxa mensal e prazo.
- Valor futuro estimado, total investido e rendimento estimado.
- Aportes considerados ao fim de cada mês.

### 11. Parcelas
- Valor da compra, quantidade de parcelas e taxa mensal.
- Valor de cada parcela, total pago e juros.
- Ajuste de arredondamento da última parcela quando necessário.

### 12. Metas
- Valor-alvo, valor já guardado e prazo em meses.
- Valor restante e quanto guardar por mês.
- Arredondamento do aporte mensal para cima ao centavo.

### 13. Resumo do mês
- Seleção do mês.
- Saldo inicial, entradas, saídas e saldo final.
- Movimentações demonstrativas por tipo.

### 14. Atividades
- Abas Movimentações e Histórico.
- Seleção de mês, pesquisa e filtros por tipo.
- Totais de entradas, saídas e resultado do período.
- Movimentações agrupadas por dia, com detalhes expansíveis.
- Exibir mais/recolher e acesso à Lixeira.

### 15. Exportar informações
- Formatos locais: CSV, JSON e impressão/salvar em PDF.
- Período: mês atual, outro mês ou ano inteiro.
- Filtros por tipo financeiro.
- Prévia antes de imprimir.
- O conteúdo gerado nesta etapa é demonstrativo.

### 16. Notas
- Criar, editar, pesquisar e ordenar por data ou título.
- Histórico local de versões e restauração de versão anterior.
- Exclusão com possibilidade de recuperar a última nota como cópia.
- Limpeza geral exige digitar exatamente LIMPAR.
- Não há comparação de sincronização entre aparelhos nesta etapa, pois não existe integração de nuvem.

### 17. Lista de Compras
- Cadastro de item, quantidade, unidade e categoria.
- Marcar como comprado, editar e excluir item.
- Itens agrupados por categoria e seção de comprados.
- Criar, editar e excluir categorias; escolher ícone e pesquisar opções.
- Gerenciar lista, alternar ícones, limpar comprados e pesquisar.
- Exportar lista em CSV.

### 18. Lixeira
- Retenção demonstrativa de 30 dias.
- Pesquisa e filtros por tipo.
- Seleção individual ou em massa.
- Restaurar, excluir seleção definitivamente e esvaziar.
- Itens expirados não podem ser restaurados.
- Acesso à tela Atividades.

## Regras de validação

1. Cada rota deve abrir diretamente e após atualização do navegador.
2. Cada tela deve manter o cabeçalho e menu lateral únicos.
3. Nenhuma tela deve carregar menu inferior ou botão +.
4. Contas deve conter somente o título.
5. ANTEVÊ Inteligente não deve aparecer entre os 18 destinos.
6. Campos, botões e controles devem ter nome acessível.
7. Validar estados vazios, formulários, cálculos, filtros, edição, exclusão e confirmações.
8. Validar larguras móveis e ausência de rolagem horizontal.
9. Nenhuma Web será gerada ou publicada até a validação completa de todos os destinos.

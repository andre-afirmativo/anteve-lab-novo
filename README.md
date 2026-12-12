# ANTEVÊ LAB NOVO

Laboratório web isolado para reconstruir e validar as telas da V2 com módulos independentes e dados demonstrativos.

## Arquitetura de navegação

- Um único Shell persistente.
- Um cabeçalho global e um único menu lateral global.
- O menu lateral é a única navegação entre telas independentes.
- Menu inferior, botão global + e catálogo/página Recursos não são carregados.
- Calendário e alertas continuam como controles globais do cabeçalho.
- Cada tela independente possui seu próprio módulo JavaScript e CSS.
- As telas do conjunto Recursos usam rotas #/recursos/<slug> e arquivos em paginas/recursos/<slug>.js e paginas/recursos/<slug>.css.
- Componentes realmente repetidos (botões, ícones, campos, indicadores e padrões de diálogo) são compartilhados pela biblioteca pecas/ui/; elementos e comportamentos exclusivos permanecem no módulo da tela.
- O menu lateral agrupa os destinos em Financeiro, Ferramentas, Consultas, Organização, Personalização, Segurança e Suporte.

## Destinos reconstruídos

**Financeiro:** Contas, Cartões, Diários, Economia, Objetivos, Desafios e Cashback.

**Ferramentas:** Calculadora, Porcentagem, Juros compostos, Parcelas e Metas.

**Consultas:** Resumo do mês, Atividades e Exportar informações.

**Organização:** Notas, Lista de Compras e Lixeira.

Regras específicas:
- **Contas** é uma exceção: a tela contém somente o título “Contas”.
- **ANTEVÊ Inteligente** não faz parte do conjunto de Recursos e não recebe rota ou item nesse grupo.
- O antigo catálogo “Recursos” não é uma segunda tela de navegação; os 18 destinos ficam diretamente no menu lateral.

## Componentes compartilhados

A biblioteca pecas/ui/ui.js e pecas/ui/ui.css padroniza:
- botões e suas variantes;
- ícones SVG;
- campos e formulários;
- indicadores, barras de progresso e listas;
- folhas de ação e estados de interface.

A reutilização é feita somente quando estrutura e comportamento são equivalentes. Não se força telas diferentes a usar o mesmo componente genérico.

## Dados e limites desta etapa

- As telas usam dados locais/demonstrativos.
- Não há conexão com banco, API financeira, sincronização ou contas reais.
- Cálculos e ações são executados localmente para validação visual e funcional.
- A branch V2 de referência é somente leitura.
- O trabalho deste conjunto fica isolado na branch feat/reconstrucao-recursos-v2-final.
- Não gerar nem publicar Web durante a reconstrução parcial.

## Entrega e publicação

As telas serão validadas por grupo e por rota, incluindo responsividade, acessibilidade básica, navegação e interações. A Web será gerada e publicada uma única vez, somente depois que o conjunto estiver completo e validado. Depois da publicação, o usuário fará a validação final e indicará os ajustes.

## Mapeamento arquitetural

O arquivo scripts/architecture-map.mjs analisa o código sem executar o aplicativo e gera a documentação em docs/arquitetura/.

- Execução local: node scripts/architecture-map.mjs.
- Testes do analisador: node --test scripts/architecture-map.test.mjs.
- Testes de navegador: node --test scripts/browser-smoke.test.mjs.

A análise estática não substitui os testes reais no navegador. A documentação e os mapas devem ser atualizados junto com a integração do código.

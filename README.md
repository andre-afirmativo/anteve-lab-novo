# ANTEVÊ LAB NOVO

Laboratório web isolado para prototipar e testar novas ideias do Antevê com dados fictícios.

## Arquitetura

- Um Shell global persistente por aplicação.
- Cabeçalho, menu inferior, menu lateral, calendário, alertas, ANTEVÊ Inteligente e folha de lançamentos permanecem como componentes globais.
- Cada página possui módulo JavaScript e CSS próprios em `paginas/<pagina>/`.
- A navegação usa hash routes (`#/meu-mes`, `#/perspectiva`, etc.) para permitir acesso direto e histórico do navegador no GitHub Pages.
- O menu inferior permanece: Meu Mês, Perspectiva, +, Dashboard e Recursos.
- O botão + abre Entrada, Saída, Diários, Cartão e Economia.
- Páginas futuras devem ser registradas em Recursos, com IDs no formato `recursos/<nome-da-pagina>`.

## Adicionar uma página futura em Recursos

1. Criar `paginas/<slug>/<slug>.js` exportando `montar({ container, navegar, id, registro })`.
2. Criar `paginas/<slug>/<slug>.css`.
3. Registrar a página em `base/registro-paginas.js` por meio de `RegistroPaginas.registrar({ id: 'recursos/<slug>', titulo, descricao, css, carregar })`.
4. A página aparecerá automaticamente na área Recursos e utilizará o mesmo Shell global.
5. Não criar outro menu inferior, cabeçalho ou Shell.

## Ambiente

As páginas atuais são estruturas iniciais e utilizam dados fictícios. A integração com o motor financeiro permanece separada e não faz parte desta implementação.

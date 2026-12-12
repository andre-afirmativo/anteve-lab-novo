# ANTEVÊ LAB NOVO

Laboratório web isolado para prototipar e testar novas ideias do Antevê com dados fictícios.

## Arquitetura do aplicativo

- Um Shell global persistente por aplicação.
- Cabeçalho, menu inferior, menu lateral, calendário, alertas, ANTEVÊ Inteligente e folha de lançamentos são componentes compartilhados.
- Cada página possui módulo JavaScript e CSS próprios em paginas/<slug>/.
- Navegação por hash routes (#/meu-mes, #/perspectiva etc.).
- Menu inferior: Meu Mês, Perspectiva, +, Dashboard e Recursos.
- Aparência possui módulo próprio em `paginas/aparencia/`, rota `#/aparencia` e entrada pelo item correspondente do menu lateral.
- O botão + abre Entrada, Saída, Diários, Cartão e Economia.
- Recursos apresenta uma lista fixa de quatro grupos e 15 itens, na ordem definida em paginas/recursos/recursos.js.
- Um item só fica navegável quando sua rota já está registrada. Itens sem módulo permanecem visíveis, sem link.
- O registro de páginas futuras continua extensível, mas registrar um módulo não cria automaticamente um novo item na lista de Recursos.
- O evento registro-paginas-atualizado atualiza a disponibilidade de navegação dos itens já previstos.

## Adicionar uma página futura em Recursos

1. Criar paginas/<slug>/<slug>.js exportando montar({ container, navegar, id, registro }).
2. Criar paginas/<slug>/<slug>.css.
3. Registrar a página com ID iniciado por recursos/ usando RegistroPaginas.registrar({ id: 'recursos/<slug>', titulo, descricao, css, carregar }).
4. Para que a página apareça em Recursos, adicionar explicitamente o item correspondente à estrutura fixa em paginas/recursos/recursos.js.
5. Não criar outro menu inferior, cabeçalho ou Shell.

## Menu lateral — reprodução da V2

O menu lateral compartilhado está sendo reproduzido a partir da estrutura da V2: Personalização (Aparência, Período do resumo e Notificações), Segurança (Privacidade, Bloqueio, Meus aparelhos e Cópias de segurança) e Suporte (Versão, Ajuda e Enviar sugestões). O cabeçalho de perfil e a opção Sair são ações independentes e usam identidade fictícia no LAB NOVO.

O cabeçalho usa o avatar genérico e o nome fictício “Usuário Lab”; nenhum arquivo de foto, conta ou sessão é consultado. A tela Aparência já possui módulo independente e é a única opção de configuração conectada à sua rota. As demais opções permanecem sem navegação e exibem o aviso provisório “em breve”. A opção condicional “Diferenças entre aparelhos” pode ser exibida no estado de demonstração com `window.ANTEVE_LAB.showDeviceDifferences = true`; ela não consulta sincronização real.

## Tela Aparência

A tela `#/aparencia` reproduz as opções de tema, cor de destaque, animações, estilo dos ícones, apresentação dos indicadores e ícones personalizados. As preferências ficam no armazenamento local do navegador, sem conta, banco ou sincronização. O gerenciador global está em `base/preferencias-aparencia.js` e aplica o tema antes da montagem do Shell.

## Mapeamento arquitetural automático

O arquivo scripts/architecture-map.mjs analisa os arquivos do repositório sem executar o aplicativo e gera a documentação em docs/arquitetura/.

O workflow .github/workflows/architecture-maps.yml:
- executa após alterações na branch main;
- gera mapas, inventário, catálogo de componentes e matriz de verificações;
- grava uma atualização documental quando houver diferenças;
- verifica em Pull Requests se os mapas estão atualizados;
- não altera arquivos funcionais do aplicativo.

Execução local: node scripts/architecture-map.mjs

A automação usa análise estática. Relações ambíguas são sinalizadas para conferência; testes visuais, de responsividade e funcionais continuam exigindo validação própria.

## Ambiente

As páginas iniciais usam dados fictícios. A integração com o motor financeiro permanece separada. A reprodução das telas V2 deve manter os módulos isolados e não pressupõe conexão antecipada entre rotas.

## Página Notas — primeiro módulo funcional

A página Notas está disponível pela opção **Organização → Notas** no menu lateral e pela rota `#/notas`. Sua apresentação fica em `paginas/notas/`, as regras em `dominio/notas/`, os casos de uso em `aplicacao/notas/` e o adaptador de armazenamento em `infraestrutura/notas/`.

As notas são persistidas no IndexedDB do navegador, no banco `anteve-lab-notas-v1`. Criação, edição, exclusão lógica, pesquisa, ordenação, recuperação como cópia e limpeza confirmada permanecem após atualizar a página. O armazenamento pertence ao perfil deste navegador/aparelho: **não existe sincronização com nuvem, conta ou outro dispositivo nesta entrega**.


A página Notas é acessada pelo menu lateral em **Organização → Notas**. Para validar a persistência, recarregue o navegador: as anotações continuam armazenadas localmente neste aparelho.

/* Registro único de rotas. Páginas independentes usam módulos próprios. */
(function () {
  const scriptAtual = document.currentScript;
  const raiz = new URL('../', scriptAtual.src);

  function criarRegistro(id, titulo, descricao, arquivo, itemMenuInferior) {
    const base = arquivo.includes('/') ? arquivo : arquivo + '/' + arquivo;
    return {
      id, titulo, descricao,
      itemMenuInferior: itemMenuInferior || null,
      css: new URL('paginas/' + base + '.css?v=16', raiz).href,
      carregar: () => import(new URL('paginas/' + base + '.js?v=16', raiz).href)
    };
  }

  const paginas = new Map([
    ['meu-mes', criarRegistro('meu-mes', 'Meu Mês', 'Resumo mensal do aplicativo.', 'meu-mes', 'meu-mes')],
    ['perspectiva', criarRegistro('perspectiva', 'Perspectiva', 'Visão de planejamento e acompanhamento.', 'perspectiva', 'perspectiva')],
    ['dashboard', criarRegistro('dashboard', 'Dashboard', 'Painel de indicadores do aplicativo.', 'dashboard', 'dashboard')],
    ['recursos', criarRegistro('recursos', 'Recursos', 'Rota histórica sem catálogo de navegação.', 'recursos', null)],
    ['aparencia', criarRegistro('aparencia', 'Aparência', 'Preferências visuais do aplicativo.', 'aparencia', null)],
    ['entrada', criarRegistro('entrada', 'Entrada', 'Registro de entradas.', 'entrada', null)],
    ['saida', criarRegistro('saida', 'Saída', 'Registro de saídas.', 'saida', null)],
    ['diarios', criarRegistro('diarios', 'Diários', 'Atalho de lançamento de Diários.', 'diarios', null)],
    ['cartao', criarRegistro('cartao', 'Cartão', 'Atalho de lançamento de compra.', 'cartao', null)],
    ['economia', criarRegistro('economia', 'Economia', 'Atalho de lançamento de economia.', 'economia', null)],
    ['recursos/contas', criarRegistro('recursos/contas', 'Contas', 'Título somente, conforme exceção aprovada.', 'recursos/contas', null)],
    ['recursos/cartoes', criarRegistro('recursos/cartoes', 'Cartões', 'Cartões, limites, compras e faturas.', 'recursos/cartoes', null)],
    ['recursos/diarios', criarRegistro('recursos/diarios', 'Diários', 'Acompanhamento e orçamentos.', 'recursos/diarios', null)],
    ['recursos/economia', criarRegistro('recursos/economia', 'Economia', 'Reservas e movimentações.', 'recursos/economia', null)],
    ['recursos/objetivos', criarRegistro('recursos/objetivos', 'Objetivos', 'Metas, avanços e etapas.', 'recursos/objetivos', null)],
    ['recursos/desafios', criarRegistro('recursos/desafios', 'Desafios', 'Desafios e acompanhamento de progresso.', 'recursos/desafios', null)],
    ['recursos/cashback', criarRegistro('recursos/cashback', 'Cashback', 'Registros, saldos e conversões.', 'recursos/cashback', null)],
    ['recursos/calculadora', criarRegistro('recursos/calculadora', 'Calculadora', 'Calculadora básica e científica.', 'recursos/calculadora', null)],
    ['recursos/porcentagem', criarRegistro('recursos/porcentagem', 'Porcentagem', 'Cálculos percentuais.', 'recursos/porcentagem', null)],
    ['recursos/juros-compostos', criarRegistro('recursos/juros-compostos', 'Juros compostos', 'Simulação de juros compostos.', 'recursos/juros-compostos', null)],
    ['recursos/parcelas', criarRegistro('recursos/parcelas', 'Parcelas', 'Simulação de parcelamento.', 'recursos/parcelas', null)],
    ['recursos/metas', criarRegistro('recursos/metas', 'Metas', 'Cálculo de valor mensal para uma meta.', 'recursos/metas', null)],
    ['recursos/resumo-mes', criarRegistro('recursos/resumo-mes', 'Resumo do mês', 'Consolidação demonstrativa do mês.', 'recursos/resumo-mes', null)],
    ['recursos/atividades', criarRegistro('recursos/atividades', 'Atividades', 'Movimentações e histórico.', 'recursos/atividades', null)],
    ['recursos/exportar', criarRegistro('recursos/exportar', 'Exportar informações', 'Exportação de dados de demonstração.', 'recursos/exportar', null)],
    ['recursos/notas', criarRegistro('recursos/notas', 'Notas', 'Anotações locais.', 'recursos/notas', null)],
    ['recursos/lista-compras', criarRegistro('recursos/lista-compras', 'Lista de Compras', 'Lista e organização de itens.', 'recursos/lista-compras', null)],
    ['recursos/lixeira', criarRegistro('recursos/lixeira', 'Lixeira', 'Restauração e exclusão de itens locais.', 'recursos/lixeira', null)]
  ]);

  function registrar(definicao) {
    if (!definicao || typeof definicao !== 'object') throw new TypeError('Informe a definição da página.');
    const id = String(definicao.id || '').trim().replace(/^\\/+|\\/+$/g, '');
    if (!id.startsWith('recursos/')) throw new Error('Páginas futuras devem usar o namespace recursos/nome-da-pagina.');
    if (paginas.has(id)) throw new Error('A página "' + id + '" já está registrada.');
    if (!definicao.titulo || typeof definicao.carregar !== 'function') throw new Error('A página precisa de titulo e função carregar().');
    const pagina = {id,titulo:String(definicao.titulo),descricao:String(definicao.descricao||''),css:definicao.css||null,carregar:definicao.carregar,itemMenuInferior:null};
    paginas.set(id,pagina);
    document.dispatchEvent(new CustomEvent('registro-paginas-atualizado'));
    return pagina;
  }
  function obter(id){return paginas.get(id)||null;}
  function listar(){return Array.from(paginas.values());}
  window.RegistroPaginas={registrar,obter,listar};
})();

/* ==========================================================================
   REGISTRO EXTENSÍVEL DE PÁGINAS
   Páginas principais e fluxos do botão +. Páginas futuras são registradas
   em Recursos, usando IDs no formato recursos/nome-da-pagina.
   ========================================================================== */

(function () {
  const scriptAtual = document.currentScript;
  const raiz = new URL('../', scriptAtual.src);

  function criarRegistro(id, titulo, descricao, arquivo, itemMenuInferior, mostrarEmRecursos) {
    return {
      id,
      titulo,
      descricao,
      itemMenuInferior: itemMenuInferior || null,
      mostrarEmRecursos: Boolean(mostrarEmRecursos),
      css: new URL(`paginas/${arquivo}/${arquivo}.css?v=8`, raiz).href,
      carregar: () => import(new URL(`paginas/${arquivo}/${arquivo}.js?v=8`, raiz).href)
    };
  }

  const paginas = new Map([
    ['meu-mes', criarRegistro('meu-mes', 'Meu Mês', 'Resumo mensal do aplicativo.', 'meu-mes', 'meu-mes', false)],
    ['perspectiva', criarRegistro('perspectiva', 'Perspectiva', 'Visão de planejamento e acompanhamento.', 'perspectiva', 'perspectiva', false)],
    ['dashboard', criarRegistro('dashboard', 'Dashboard', 'Painel de indicadores do aplicativo.', 'dashboard', 'dashboard', false)],
    ['recursos', criarRegistro('recursos', 'Recursos', 'Área destinada às páginas e ferramentas futuras.', 'recursos', 'recursos', false)],
    ['entrada', criarRegistro('entrada', 'Entrada', 'Registro de entradas.', 'entrada', null, false)],
    ['saida', criarRegistro('saida', 'Saída', 'Registro de saídas.', 'saida', null, false)],
    ['diarios', criarRegistro('diarios', 'Diários', 'Acompanhamento dos gastos diários.', 'diarios', null, false)],
    ['cartao', criarRegistro('cartao', 'Cartão', 'Área de cartões e faturas.', 'cartao', null, false)],
    ['economia', criarRegistro('economia', 'Economia', 'Área de economia e reservas.', 'economia', null, false)]
  ]);

  function registrar(definicao) {
    if (!definicao || typeof definicao !== 'object') throw new TypeError('Informe a definição da página.');
    const id = String(definicao.id || '').trim().replace(/^\/+|\/+$/g, '');
    if (!id.startsWith('recursos/')) {
      throw new Error('Páginas futuras devem ser registradas dentro de Recursos: recursos/nome-da-pagina.');
    }
    if (paginas.has(id)) throw new Error(`A página "${id}" já está registrada.`);
    if (!definicao.titulo || typeof definicao.carregar !== 'function') {
      throw new Error('A página precisa de titulo e função carregar().');
    }

    const pagina = {
      id,
      titulo: String(definicao.titulo),
      descricao: String(definicao.descricao || ''),
      css: definicao.css || null,
      carregar: definicao.carregar,
      itemMenuInferior: 'recursos',
      mostrarEmRecursos: true
    };

    paginas.set(id, pagina);
    document.dispatchEvent(new CustomEvent('registro-paginas-atualizado', { detail: { id, titulo: pagina.titulo } }));
    return pagina;
  }

  function obter(id) {
    return paginas.get(id) || null;
  }

  function listar() {
    return Array.from(paginas.values());
  }

  function listarRecursos() {
    return listar().filter(pagina => pagina.mostrarEmRecursos);
  }

  window.RegistroPaginas = { registrar, obter, listar, listarRecursos };
})();

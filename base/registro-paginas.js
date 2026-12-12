/* ==========================================================================
   REGISTRO EXTENSÍVEL DE PÁGINAS
   Páginas principais e fluxos do botão +. Páginas futuras são registradas
   em Recursos, usando IDs no formato recursos/nome-da-pagina.
   ========================================================================== */

(function () {
  const scriptAtual = document.currentScript;
  const raiz = new URL('../', scriptAtual.src);

  function criarRegistro(id, titulo, descricao, arquivo, itemMenuInferior) {
    return {
      id,
      titulo,
      descricao,
      itemMenuInferior: itemMenuInferior || null,
      css: new URL(`paginas/${arquivo}/${arquivo}.css?v=16`, raiz).href,
      carregar: () => import(new URL(`paginas/${arquivo}/${arquivo}.js?v=16`, raiz).href)
    };
  }

  const paginas = new Map([
    ['meu-mes', criarRegistro('meu-mes', 'Meu Mês', 'Resumo mensal do aplicativo.', 'meu-mes', 'meu-mes')],
    ['perspectiva', criarRegistro('perspectiva', 'Perspectiva', 'Visão de planejamento e acompanhamento.', 'perspectiva', 'perspectiva')],
    ['dashboard', criarRegistro('dashboard', 'Dashboard', 'Painel de indicadores do aplicativo.', 'dashboard', 'dashboard')],
    ['recursos', criarRegistro('recursos', 'Recursos', 'Área destinada às páginas e ferramentas futuras.', 'recursos', 'recursos')],
    ['aparencia', criarRegistro('aparencia', 'Aparência', 'Preferências visuais do aplicativo.', 'aparencia', null)],
    ['notas', criarRegistro('notas', 'Notas', 'Anotações pessoais salvas neste aparelho.', 'notas', null)],
    ['entrada', criarRegistro('entrada', 'Entrada', 'Registro de entradas.', 'entrada', null)],
    ['saida', criarRegistro('saida', 'Saída', 'Registro de saídas.', 'saida', null)],
    ['diarios', criarRegistro('diarios', 'Diários', 'Acompanhamento dos gastos diários.', 'diarios', null)],
    ['cartao', criarRegistro('cartao', 'Cartão', 'Área de cartões e faturas.', 'cartao', null)],
    ['economia', criarRegistro('economia', 'Economia', 'Área de economia e reservas.', 'economia', null)]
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
      itemMenuInferior: 'recursos'
    };

    paginas.set(id, pagina);
    document.dispatchEvent(new CustomEvent('registro-paginas-atualizado'));
    return pagina;
  }

  function obter(id) {
    return paginas.get(id) || null;
  }

  function listar() {
    return Array.from(paginas.values());
  }

  window.RegistroPaginas = { registrar, obter, listar };
})();

/* ==========================================================================
   NAVEGAÇÃO SPA LEVE
   Mantém o Shell e os componentes globais montados; troca somente o módulo
   de página. O hash permite acesso direto e navegação voltar/avançar no Pages.
   ========================================================================== */

(function () {
  let container;
  let iniciado = false;
  let sequencia = 0;
  let desmontarPagina = null;
  let estiloAtivo = null;
  let paginaAtual = null;

  function normalizarHash(hash) {
    return String(hash || '').replace(/^#\/?/, '').replace(/\/+$/, '');
  }

  function estadoAtivo(pagina, id) {
    if (pagina && pagina.itemMenuInferior) return pagina.itemMenuInferior;
    if (String(id).startsWith('recursos/')) return 'recursos';
    return null;
  }

  function mostrarErro(titulo, mensagem) {
    container.innerHTML = `
      <section class="pagina pagina--erro" role="alert">
        <div class="pagina__cabecalho">
          <span class="pagina__rotulo">Navegação</span>
          <h1 class="pagina__titulo">${titulo}</h1>
          <p class="pagina__descricao">${mensagem}</p>
        </div>
        <button type="button" class="btn btn--secondary" data-navegacao-voltar>Voltar para Meu Mês</button>
      </section>`;
    container.querySelector('[data-navegacao-voltar]')?.addEventListener('click', () => navegar('meu-mes'));
  }

  function carregarEstilo(url) {
    if (!url) return Promise.resolve(null);
    return new Promise(resolve => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = url;
      link.dataset.estiloPagina = 'ativo';
      link.onload = () => resolve(link);
      link.onerror = () => {
        link.remove();
        resolve(null);
      };
      document.head.appendChild(link);
    });
  }

  async function renderizar(id) {
    const atual = ++sequencia;
    const registro = window.RegistroPaginas.obter(id);

    if (!registro) {
      if (desmontarPagina) desmontarPagina();
      desmontarPagina = null;
      if (estiloAtivo) estiloAtivo.remove();
      estiloAtivo = null;
      paginaAtual = null;
      container.setAttribute('aria-busy', 'false');
      mostrarErro('Página não encontrada', 'Este endereço ainda não está registrado no aplicativo.');
      window.MenuInferior?.ativar(null);
      document.title = 'Página não encontrada — Antevê Lab';
      return;
    }

    container.setAttribute('aria-busy', 'true');

    try {
      const modulo = await registro.carregar();
      if (atual !== sequencia) return;

      const novoEstilo = await carregarEstilo(registro.css);
      if (atual !== sequencia) {
        if (novoEstilo) novoEstilo.remove();
        return;
      }

      if (desmontarPagina) {
        try { desmontarPagina(); } catch (erro) { console.error('Erro ao desmontar página:', erro); }
      }
      if (estiloAtivo) estiloAtivo.remove();
      estiloAtivo = novoEstilo;
      desmontarPagina = null;
      container.replaceChildren();

      if (!modulo || typeof modulo.montar !== 'function') {
        throw new Error(`O módulo "${id}" não exporta montar().`);
      }

      const resultado = await modulo.montar({
        container,
        id,
        navegar,
        registro
      });

      if (atual !== sequencia) {
        if (typeof resultado === 'function') resultado();
        return;
      }

      desmontarPagina = typeof resultado === 'function' ? resultado : null;
      paginaAtual = id;
      container.setAttribute('aria-busy', 'false');
      window.MenuInferior?.ativar(estadoAtivo(registro, id));
      document.title = `${registro.titulo} — Antevê Lab`;
      document.dispatchEvent(new CustomEvent('pagina-carregada', {
        detail: { id, titulo: registro.titulo }
      }));
    } catch (erro) {
      if (atual !== sequencia) return;
      console.error('Falha ao carregar página:', erro);
      container.setAttribute('aria-busy', 'false');
      mostrarErro('Não foi possível abrir esta página', 'O módulo apresentou um erro ao ser carregado. Tente novamente ou volte para Meu Mês.');
      window.MenuInferior?.ativar(estadoAtivo(registro, id));
    }
  }

  function navegar(id) {
    const destino = String(id || '').trim().replace(/^#\/?/, '').replace(/^\/+|\/+$/g, '');
    if (!window.RegistroPaginas.obter(destino)) return false;

    const hash = `#/${destino}`;
    if (window.location.hash === hash) {
      if (paginaAtual !== destino) renderizar(destino);
      return true;
    }
    window.location.hash = hash;
    return true;
  }

  function aoMudarHash() {
    const id = normalizarHash(window.location.hash) || 'meu-mes';
    renderizar(id);
  }

  function iniciar() {
    if (iniciado) return;
    container = document.getElementById('app-page');
    if (!container || !window.RegistroPaginas) {
      throw new Error('Navegação não inicializada: app-page ou RegistroPaginas ausente.');
    }

    iniciado = true;
    window.addEventListener('hashchange', aoMudarHash);

    if (!normalizarHash(window.location.hash)) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#/meu-mes`);
    }
    aoMudarHash();
  }

  window.Navegacao = {
    iniciar,
    navegar,
    paginaAtual: () => paginaAtual
  };
})();

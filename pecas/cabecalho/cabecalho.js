/* ==========================================================================
   PEÇA: CABEÇALHO
   Menu • Mês (setas + seletor) • Antevê Inteligente • Alerta Financeiro
   Dados fictícios — sem conexão com banco de dados.
   ========================================================================== */

(function () {
  const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

  const ICONES = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
    esq: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
    dir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    baixo: '<svg class="cab__mes-seta" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
    ia: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M10 3l1.8 5.2L17 10l-5.2 1.8L10 17l-1.8-5.2L3 10l5.2-1.8z"/><path d="M18 3v4M16 5h4"/></svg>',
    sino: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 1112 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 003.4 0"/></svg>'
  };

  const estado = {
    data: new Date(),
    modo: 'mes', // 'dia' | 'mes' | 'ano'
    alertas: 5 // fictício
  };

  let raiz, calendario;

  function toast(msg) {
    const el = raiz.querySelector('.cab__toast');
    el.textContent = msg;
    el.classList.add('cab__toast--visivel');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('cab__toast--visivel'), 2200);
  }

  function avisarMudanca() {
    document.dispatchEvent(new CustomEvent('periodo-alterado', {
      detail: { data: new Date(estado.data), modo: estado.modo }
    }));
  }

  function atualizarMes() {
    const d = estado.data;
    const nome = raiz.querySelector('.cab__mes-nome');
    const sub = raiz.querySelector('.cab__mes-ano');
    if (estado.modo === 'dia') {
      nome.textContent = `${d.getDate()} de ${MESES[d.getMonth()].toLowerCase()}`;
      sub.textContent = `${d.toLocaleDateString('pt-BR', { weekday: 'long' })}, ${d.getFullYear()}`;
    } else if (estado.modo === 'mes') {
      nome.textContent = MESES[d.getMonth()];
      sub.textContent = d.getFullYear();
    } else {
      nome.textContent = d.getFullYear();
      sub.textContent = 'Ano';
    }
    avisarMudanca();
  }

  function mudarMes(delta) {
    const d = estado.data;
    if (estado.modo === 'dia') estado.data = new Date(d.getFullYear(), d.getMonth(), d.getDate() + delta);
    else if (estado.modo === 'mes') estado.data = new Date(d.getFullYear(), d.getMonth() + delta, 1);
    else estado.data = new Date(d.getFullYear() + delta, 0, 1);
    atualizarMes();
  }

  function alternarSeletor(abrir) {
    const btn = raiz.querySelector('.cab__mes-btn');
    const painel = raiz.querySelector('.cab__seletor');
    const aberto = abrir ?? btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', aberto);
    painel.classList.toggle('cab__seletor--aberto', aberto);
    if (aberto) calendario.abrir(estado.data, estado.modo);
  }
  window.renderCabecalho = function (paginaAtiva) {
    const montagem = document.getElementById('app-header');
    if (!montagem) return;
    const setores = (window.ANTEVE_LAB && window.ANTEVE_LAB.sectors) || [];

    montagem.innerHTML = `
      <header class="cab">
        <div class="cab__inner">
          <button class="cab__icon-btn" data-acao="menu" aria-label="Abrir menu">${ICONES.menu}</button>

          <div class="cab__mes">
            <button class="cab__icon-btn" data-acao="anterior" aria-label="Mês anterior">${ICONES.esq}</button>
            <button class="cab__mes-btn" data-acao="seletor" aria-expanded="false" aria-label="Abrir calendário">
              <span class="cab__mes-nome"></span>
              <span class="cab__mes-ano"></span>
              ${ICONES.baixo}
            </button>
            <button class="cab__icon-btn" data-acao="proximo" aria-label="Próximo mês">${ICONES.dir}</button>
          </div>

          <div class="cab__acoes">
            <button class="cab__icon-btn cab__icon-btn--ia" data-acao="ia" aria-label="Antevê Inteligente" title="Antevê Inteligente">${ICONES.ia}</button>
            <button class="cab__icon-btn" data-acao="alertas" aria-label="Alerta Financeiro" title="Alerta Financeiro">
              ${ICONES.sino}
              ${estado.alertas ? `<span class="cab__badge">${estado.alertas}</span>` : ''}
            </button>
          </div>
        </div>

        <div class="cab__seletor"></div>

        <div class="cab__menu-fundo" data-acao="fechar-menu"></div>
        <nav class="cab__menu" aria-label="Menu de setores">
          <div class="cab__menu-titulo">${(window.ANTEVE_LAB && window.ANTEVE_LAB.appName) || 'Antevê'}</div>
          ${setores.map(s => `<a class="cab__menu-link${s.id === paginaAtiva ? ' cab__menu-link--ativo' : ''}" href="${s.href}">${s.label}</a>`).join('')}
        </nav>

        <div class="cab__toast" role="status"></div>
      </header>
    `;

    raiz = montagem.querySelector('.cab');

    calendario = window.Calendario.criar(raiz.querySelector('.cab__seletor'), {
      valor: estado.data,
      modo: estado.modo,
      onModo: (modo) => { estado.modo = modo; atualizarMes(); },
      onSelecionar: (data, modo) => {
        estado.data = data; estado.modo = modo;
        atualizarMes(); alternarSeletor(false);
      },
      onFechar: () => alternarSeletor(false)
    });

    raiz.addEventListener('click', (e) => {
      const alvo = e.target.closest('[data-acao]');
      if (!alvo) return;
      switch (alvo.dataset.acao) {
        case 'menu': raiz.classList.add('cab--menu-aberto'); break;
        case 'fechar-menu': raiz.classList.remove('cab--menu-aberto'); break;
        case 'anterior': mudarMes(-1); break;
        case 'proximo': mudarMes(1); break;
        case 'seletor': alternarSeletor(); break;
        case 'ia': toast('Antevê Inteligente — em breve'); break;
        case 'alertas': toast(`Alerta Financeiro — ${estado.alertas} alertas (fictícios)`); break;
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { raiz.classList.remove('cab--menu-aberto'); alternarSeletor(false); }
    });

    atualizarMes();
  };
})();

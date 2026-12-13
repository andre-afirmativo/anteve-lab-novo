/* ==========================================================================
   MAPA ÚNICO DO APP
   Define as quatro abas do Menu inferior e troca somente o miolo do <main>.
   ========================================================================== */

(function () {
  const ABAS = [
    { id: 'meu-mes', label: 'Meu Mês', icone: 'mes', padrao: true },
    { id: 'perspectiva', label: 'Perspectiva', icone: 'perspectiva' },
    { id: 'dashboard', label: 'Dashboard', icone: 'dashboard' },
    { id: 'recursos', label: 'Recursos', icone: 'recursos' }
  ].map(function (aba) {
    return Object.freeze(aba);
  });
  Object.freeze(ABAS);

  let abaAtiva = 'meu-mes';
  let iniciado = false;

  function atualizarMenuInferior(id) {
    const menu = document.querySelector('.mi');
    if (!menu) return;

    menu.querySelectorAll('.mi__item').forEach(function (botao) {
      const ativo = botao.getAttribute('data-mi') === id;
      botao.classList.toggle('mi__item--ativo', ativo);
      if (ativo) botao.setAttribute('aria-current', 'page');
      else botao.removeAttribute('aria-current');
    });
  }

  function trocarTela(id) {
    const aba = ABAS.find(function (item) {
      return item.id === id;
    });
    const principal = document.getElementById('app-main');

    if (!aba || !principal || !principal.classList.contains('app-main')) {
      return false;
    }

    abaAtiva = aba.id;

    if (aba.id === 'meu-mes') {
      if (window.MeuMes && typeof window.MeuMes.render === 'function') {
        window.MeuMes.render(principal);
      } else {
        principal.textContent = 'A tela Meu Mês não foi carregada.';
      }
    } else {
      principal.innerHTML = ''
        + '<section class="card mapa__placeholder" role="status">'
        + '<h1 class="card__title">Em construção — Fase 3</h1>'
        + '<p class="card__text">Esta área será construída na próxima fase.</p>'
        + '</section>';
    }

    atualizarMenuInferior(abaAtiva);
    return true;
  }

  function iniciar() {
    if (iniciado) return true;

    const principal = document.getElementById('app-main');
    if (!principal || !principal.classList.contains('app-main')) {
      return false;
    }

    document.addEventListener('menu-inferior-selecionado', function (evento) {
      if (evento.detail && evento.detail.id) {
        trocarTela(evento.detail.id);
      }
    });

    iniciado = true;
    return trocarTela('meu-mes');
  }

  window.MapaApp = {
    abas: ABAS,
    iniciar: iniciar,
    trocarTela: trocarTela,
    get abaAtiva() {
      return abaAtiva;
    }
  };
})();

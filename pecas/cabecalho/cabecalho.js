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
    modo: 'mes',
    alertas: 5
  };

  let raiz, calendario;

  function toast(msg) {
    const el = raiz.querySelector('.cab__toast');
    el.textContent = msg;
    el.classList.add('cab__toast--visivel');
    clearTimeout(el._t);
    el._t = setTimeout(function () {
      el.classList.remove('cab__toast--visivel');
    }, 2200);
  }

  function avisarMudanca() {
    document.dispatchEvent(new CustomEvent('periodo-alterado', {
      detail: { data: new Date(estado.data), modo: estado.modo }
    }));
  }

  function atualizarMes() {
    const d = estado.data;
    const nome = raiz.querySelector('.cab__mes-nome');
    nome.classList.toggle('cab__mes-nome--dia', estado.modo === 'dia');

    if (estado.modo === 'dia') {
      nome.textContent = d.getDate() + ' de ' + MESES[d.getMonth()].toLowerCase() + ' de ' + d.getFullYear();
    } else if (estado.modo === 'mes') {
      nome.textContent = MESES[d.getMonth()];
    } else {
      nome.textContent = d.getFullYear();
    }
    avisarMudanca();
  }

  function mudarMes(delta) {
    const d = estado.data;
    if (estado.modo === 'dia') {
      estado.data = new Date(d.getFullYear(), d.getMonth(), d.getDate() + delta);
    } else if (estado.modo === 'mes') {
      estado.data = new Date(d.getFullYear(), d.getMonth() + delta, 1);
    } else {
      estado.data = new Date(d.getFullYear() + delta, 0, 1);
    }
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

    montagem.innerHTML = ''
      + '<header class="cab">'
      + '<div class="cab__inner">'
      + '<button class="cab__icon-btn" data-acao="menu" aria-label="Abrir menu">' + ICONES.menu + '</button>'
      + '<div class="cab__mes">'
      + '<button class="cab__icon-btn" data-acao="anterior" aria-label="Período anterior">' + ICONES.esq + '</button>'
      + '<button class="cab__mes-btn" data-acao="seletor" aria-expanded="false" aria-label="Abrir calendário">'
      + '<span class="cab__mes-nome"></span>' + ICONES.baixo + '</button>'
      + '<button class="cab__icon-btn" data-acao="proximo" aria-label="Próximo período">' + ICONES.dir + '</button>'
      + '</div>'
      + '<div class="cab__acoes">'
      + '<button class="cab__icon-btn cab__icon-btn--ia" data-acao="ia" aria-label="Antevê Inteligente" title="Antevê Inteligente">' + ICONES.ia + '</button>'
      + '<button class="cab__icon-btn" data-acao="alertas" aria-label="Alerta Financeiro" title="Alerta Financeiro">'
      + ICONES.sino
      + '<span class="cab__badge" data-badge-alertas>'
      + ((window.DADOS_FICTICIOS && window.DADOS_FICTICIOS.alertasNaoLidos) || '')
      + '</span></button></div></div>'
      + '<div class="cab__seletor"></div><div class="cab__toast" role="status"></div>'
      + '</header>';

    raiz = montagem.querySelector('.cab');

    calendario = window.Calendario.criar(raiz.querySelector('.cab__seletor'), {
      valor: estado.data,
      modo: estado.modo,
      onModo: function (modo) {
        estado.modo = modo;
        atualizarMes();
      },
      onSelecionar: function (data, modo) {
        estado.data = data;
        estado.modo = modo;
        atualizarMes();
        alternarSeletor(false);
      },
      onFechar: function () {
        alternarSeletor(false);
      }
    });

    raiz.addEventListener('click', function (evento) {
      const alvo = evento.target.closest('[data-acao]');
      if (!alvo) return;

      switch (alvo.dataset.acao) {
        case 'menu': window.MenuLateral && window.MenuLateral.abrir(); break;
        case 'anterior': mudarMes(-1); break;
        case 'proximo': mudarMes(1); break;
        case 'seletor': alternarSeletor(); break;
        case 'ia': window.AnteveInteligente && window.AnteveInteligente.abrir(); break;
        case 'alertas': window.AlertasFinanceiros && window.AlertasFinanceiros.abrir(); break;
      }
    });

    document.addEventListener('menu-item-selecionado', function (evento) {
      toast(evento.detail.id.charAt(0).toUpperCase() + evento.detail.id.slice(1) + ' — em breve');
    });

    const NOMES = {
      entrada: 'Entrada',
      saida: 'Saída',
      diarios: 'Diários',
      cartao: 'Cartão',
      economia: 'Economia',
      ia: 'Antevê Inteligente'
    };

    document.addEventListener('lancamento-escolhido', function (evento) {
      if (evento.detail.tipo === 'ia') {
        return window.AnteveInteligente && window.AnteveInteligente.abrir();
      }
      toast((NOMES[evento.detail.tipo] || evento.detail.tipo) + ' — em breve');
    });

    document.addEventListener('keydown', function (evento) {
      if (evento.key === 'Escape') alternarSeletor(false);
    });

    atualizarMes();
  };
})();

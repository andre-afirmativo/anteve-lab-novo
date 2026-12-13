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
    alertas: 5,
    centro: 'calendario',
    titulo: ''
  };

  let raiz, calendario, overlayCalendario, alertasAberto=false;

  function toast(msg) {
    const el = raiz.querySelector('.cab__toast');
    el.textContent = msg;
    el.classList.add('cab__toast--visivel');
    clearTimeout(el._t);
    el._t = setTimeout(function () {
      el.classList.remove('cab__toast--visivel');
    }, 2200);
  }

  function aplicarCentro(){
    if(!raiz)return;
    const tituloAtivo=estado.centro==='titulo';
    const navegador=raiz.querySelector('.cab__mes');
    const titulo=raiz.querySelector('.cab__titulo-pagina');
    if(navegador)navegador.classList.toggle('cab__mes--oculto',tituloAtivo);
    if(titulo){titulo.hidden=!tituloAtivo;titulo.textContent=estado.titulo||'';}
  }

  function atualizarBotaoMenu(){
    if(!raiz)return;
    const botao=raiz.querySelector('[data-acao="menu"],[data-acao="alertas-fechar"]');if(!botao)return;
    botao.dataset.acao=alertasAberto?'alertas-fechar':'menu';botao.innerHTML=alertasAberto?'✕':ICONES.menu;
    botao.setAttribute('aria-label',alertasAberto?'Fechar alertas financeiros':'Abrir menu');botao.setAttribute('title',alertasAberto?'Fechar alertas financeiros':'Abrir menu');
  }
  document.addEventListener('tela-cheia-aberta',function(evento){alertasAberto=!!(evento.detail&&evento.detail.id==='alertas');atualizarBotaoMenu();});
  document.addEventListener('tela-cheia-fechada',function(evento){if(evento.detail&&evento.detail.id==='alertas'){alertasAberto=false;atualizarBotaoMenu();}});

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
      nome.textContent = d.getFullYear() + ' – ' + (d.getFullYear() + 1);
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
    const btn = raiz && raiz.querySelector('.cab__mes-btn');
    const painel = overlayCalendario && overlayCalendario.querySelector('.cab__seletor');
    if (!btn || !overlayCalendario || !painel) return;
    const aberto = abrir ?? btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(aberto));
    overlayCalendario.hidden = !aberto;
    painel.classList.toggle('cab__seletor--aberto', aberto);
    if (aberto) calendario.abrir(estado.data, estado.modo);
  }

  window.renderCabecalho = function (paginaAtiva) {
    const montagem = document.getElementById('app-header');
    if (!montagem) return;
    const setores = (window.ANTEVE_LAB && window.ANTEVE_LAB.sectors) || [];

    document.querySelectorAll('.cab__seletor-overlay').forEach(function (el) { el.remove(); });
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
      + '<span class="cab__titulo-pagina" hidden></span>'
      + '<div class="cab__acoes">'
      + '<button class="cab__icon-btn cab__icon-btn--ia" data-acao="ia" aria-label="Antevê Inteligente" title="Antevê Inteligente">' + ICONES.ia + '</button>'
      + '<button class="cab__icon-btn" data-acao="alertas" aria-label="Alerta Financeiro" title="Alerta Financeiro">'
      + ICONES.sino
      + '<span class="cab__badge" data-badge-alertas>'
      + ((window.MotorPrincipal ? window.MotorPrincipal.alertas().naoLidos : (window.DADOS_FICTICIOS && window.DADOS_FICTICIOS.alertasNaoLidos)) || '')
      + '</span></button></div></div>'
      + '<div class="cab__toast" role="status"></div>'
      + '</header>'
      + '<div class="cab__seletor-overlay" hidden><section class="cab__seletor-folha" role="dialog" aria-modal="true" aria-label="Selecionar período"><div class="cab__seletor"></div></section></div>';

    raiz = montagem.querySelector('.cab');
    overlayCalendario = montagem.querySelector('.cab__seletor-overlay');
    if (overlayCalendario) {
      document.body.appendChild(overlayCalendario);
      overlayCalendario.addEventListener('click', function (evento) {
        if (evento.target === overlayCalendario) alternarSeletor(false);
      });
    }

    calendario = window.Calendario.criar(overlayCalendario.querySelector('.cab__seletor'), {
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
        case 'alertas-fechar': window.AlertasFinanceiros && window.AlertasFinanceiros.fechar(); break;
        case 'anterior': mudarMes(-1); break;
        case 'proximo': mudarMes(1); break;
        case 'seletor': alternarSeletor(); break;
        case 'ia': window.AnteveInteligente && window.AnteveInteligente.abrir(); break;
        case 'alertas': window.AlertasFinanceiros && (window.AlertasFinanceiros.alternar ? window.AlertasFinanceiros.alternar() : window.AlertasFinanceiros.abrir()); break;
      }
    });

    document.addEventListener('menu-item-selecionado', function (evento) {
      toast(evento.detail.id.charAt(0).toUpperCase() + evento.detail.id.slice(1) + ' — em breve');
    });

    document.addEventListener('lancamento-escolhido', function (evento) {
      if (evento.detail && evento.detail.tipo === 'ia') {
        window.AnteveInteligente && window.AnteveInteligente.abrir();
      }
    });

    document.addEventListener('keydown', function (evento) {
      if (evento.key === 'Escape') alternarSeletor(false);
    });

    aplicarCentro();
    atualizarMes();
  };

  function dataDoPeriodo(valor){
    if(valor instanceof Date)return new Date(valor.getFullYear(),valor.getMonth(),valor.getDate());
    const p=String(valor||'').split('-').map(Number);
    if(p.length===3&&p.every(Number.isFinite))return new Date(p[0],p[1]-1,p[2]);
    const d=new Date(valor);return Number.isFinite(d.getTime())?d:new Date();
  }
  window.CabecalhoApp={
    definirCentro:function(modo,titulo){estado.centro=modo==='titulo'?'titulo':'calendario';estado.titulo=estado.centro==='titulo'?String(titulo||''):'';aplicarCentro();return true;},
    definirPeriodo:function(data,modo){if(data)estado.data=dataDoPeriodo(data);if(modo)estado.modo=modo;atualizarMes();return true;},
    obterData:function(){return new Date(estado.data.getFullYear(),estado.data.getMonth(),estado.data.getDate());},
    obterModo:function(){return estado.modo;}
  };
})();

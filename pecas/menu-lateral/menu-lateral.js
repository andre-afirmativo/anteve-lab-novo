/* ==========================================================================
   PEÇA: MENU LATERAL
   Reprodução da estrutura de menu da V2.
   Identidade, conta e estados permanecem 100% fictícios no LAB NOVO.
   As opções ainda não navegam: cada clique mantém o aviso provisório "em breve".
   ========================================================================== */

(function () {
  const IC = {
    seta: '<svg class="menu__item-seta" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    usuario: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0114 0"/></svg>',
    aparencia: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3v18"/></svg>',
    periodo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M8 14h3M8 17h7"/></svg>',
    notificacoes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0112 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 003.4 0"/></svg>',
    privacidade: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    bloqueio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>',
    aparelhos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/></svg>',
    copias: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z"/><path d="M9 12l2 2 4-4"/></svg>',
    versao: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
    ajuda: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 014.5 1.5c0 1.5-2 2-2 3M12 17h.01"/></svg>',
    sugestoes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 01-9 8.4 9 9 0 01-4-.9L3 21l1.5-4.2A8 8 0 013 11.5a8.4 8.4 0 018.5-8.5 8.4 8.4 0 019.5 8.5z"/><path d="M8 12h8M8 8.5h5"/></svg>',
    diferencas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l9 16H3L12 3z"/><path d="M12 9v4M12 16h.01"/></svg>',
    sair: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></svg>'
  };

  const icon = name => window.AnteveUI ? window.AnteveUI.icon(name) : '';
  const grupos = [
    { titulo: 'Financeiro', itens: [
      { id: 'recursos-contas', texto: 'Contas', icone: icon('wallet'), rota: 'recursos/contas' },
      { id: 'recursos-cartoes', texto: 'Cartões', icone: icon('cards'), rota: 'recursos/cartoes' },
      { id: 'recursos-diarios', texto: 'Diários', icone: icon('calendar'), rota: 'recursos/diarios' },
      { id: 'recursos-economia', texto: 'Economia', icone: icon('piggy'), rota: 'recursos/economia' },
      { id: 'recursos-objetivos', texto: 'Objetivos', icone: icon('target'), rota: 'recursos/objetivos' },
      { id: 'recursos-desafios', texto: 'Desafios', icone: icon('trophy'), rota: 'recursos/desafios' },
      { id: 'recursos-cashback', texto: 'Cashback', icone: icon('coins'), rota: 'recursos/cashback' }
    ]},
    { titulo: 'Ferramentas', itens: [
      { id: 'recursos-calculadora', texto: 'Calculadora', icone: icon('calculator'), rota: 'recursos/calculadora' },
      { id: 'recursos-porcentagem', texto: 'Porcentagem', icone: icon('percent'), rota: 'recursos/porcentagem' },
      { id: 'recursos-juros-compostos', texto: 'Juros compostos', icone: icon('chart'), rota: 'recursos/juros-compostos' },
      { id: 'recursos-parcelas', texto: 'Parcelas', icone: icon('cards'), rota: 'recursos/parcelas' },
      { id: 'recursos-metas', texto: 'Metas', icone: icon('flag'), rota: 'recursos/metas' }
    ]},
    { titulo: 'Consultas', itens: [
      { id: 'recursos-resumo-mes', texto: 'Resumo do mês', icone: icon('chart'), rota: 'recursos/resumo-mes' },
      { id: 'recursos-atividades', texto: 'Atividades', icone: icon('activity'), rota: 'recursos/atividades' },
      { id: 'recursos-exportar', texto: 'Exportar informações', icone: icon('file'), rota: 'recursos/exportar' }
    ]},
    { titulo: 'Organização', itens: [
      { id: 'recursos-notas', texto: 'Notas', icone: icon('note'), rota: 'recursos/notas' },
      { id: 'recursos-lista-compras', texto: 'Lista de Compras', icone: icon('cart'), rota: 'recursos/lista-compras' },
      { id: 'recursos-lixeira', texto: 'Lixeira', icone: icon('trash'), rota: 'recursos/lixeira' }
    ]},
    { titulo: 'Personalização', itens: [
      { id: 'aparencia', texto: 'Aparência', icone: IC.aparencia, rota: 'aparencia' },
      { id: 'periodo-resumo', texto: 'Período do resumo', icone: IC.periodo },
      { id: 'notificacoes', texto: 'Notificações', icone: IC.notificacoes }
    ]},
    { titulo: 'Segurança', itens: [
      { id: 'privacidade', texto: 'Privacidade', icone: IC.privacidade },
      { id: 'bloqueio', texto: 'Bloqueio', icone: IC.bloqueio },
      { id: 'aparelhos', texto: 'Meus aparelhos', icone: IC.aparelhos },
      { id: 'copias', texto: 'Cópias de segurança', icone: IC.copias }
    ]},
    { titulo: 'Suporte', itens: [
      { id: 'versao', texto: 'Versão', icone: IC.versao },
      { id: 'ajuda', texto: 'Ajuda', icone: IC.ajuda },
      { id: 'sugestoes', texto: 'Enviar sugestões', icone: IC.sugestoes }
    ]}
  ];

  function saudacao() {
    const hora = new Date().getHours();
    if (hora >= 5 && hora < 12) return 'Bom dia,';
    if (hora >= 12 && hora < 18) return 'Boa tarde,';
    return 'Boa noite,';
  }

  function diaSemana() {
    const dia = new Date().toLocaleDateString('pt-BR', { weekday: 'long' });
    return dia.charAt(0).toUpperCase() + dia.slice(1);
  }

  function dataHoje() {
    return new Date().toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  let raiz;

  function item(definicao) {
    return '<button type="button" class="menu__item" data-menu-item="' + definicao.id + '"' + (definicao.rota ? ' data-menu-rota="' + definicao.rota + '"' : '') + '>' +
      '<span class="menu__item-icone">' + definicao.icone + '</span>' +
      '<span class="menu__item-texto">' + definicao.texto + '</span>' +
      IC.seta +
      '</button>';
  }

  function renderizarGrupos(exibirDiferencas) {
    return grupos.map(function (grupo) {
      const itens = grupo.itens.slice();
      if (grupo.titulo === 'Segurança' && exibirDiferencas) {
        itens.push({
          id: 'diferencas',
          texto: 'Diferenças entre aparelhos',
          icone: IC.diferencas
        });
      }

      return '<section class="menu__grupo">' +
        '<h2 class="menu__grupo-titulo">' + grupo.titulo + '</h2>' +
        itens.map(item).join('') +
        '</section>';
    }).join('');
  }

  function abrir() {
    if (!raiz) return;
    raiz.classList.add('menu-raiz--aberto');
  }

  function fechar() {
    if (!raiz) return;
    raiz.classList.remove('menu-raiz--aberto');
  }

  function iniciar() {
    if (raiz) return;

    const lab = window.ANTEVE_LAB || {};
    const exibirDiferencas = lab.showDeviceDifferences === true;

    raiz = document.createElement('div');
    raiz.className = 'menu-raiz';
    raiz.innerHTML =
      '<div class="menu-fundo" data-menu-acao="fechar"></div>' +
      '<aside class="menu-drawer" aria-label="Menu principal">' +
        '<header class="menu__perfil">' +
          '<button type="button" class="menu__perfil-info" data-menu-item="perfil" aria-label="Abrir Meu perfil">' +
            '<span class="menu__avatar">' + IC.usuario + '</span>' +
            '<span class="menu__perfil-texto">' +
              '<span class="menu__saudacao">' + saudacao() + ' <strong class="menu__nome">Usuário Lab!</strong></span>' +
              '<span class="menu__dia">' + diaSemana() + '</span>' +
              '<span class="menu__data">' + dataHoje() + '</span>' +
            '</span>' +
            '<span class="menu__perfil-seta">' + IC.seta + '</span>' +
          '</button>' +
          '<button type="button" class="menu__fechar" data-menu-acao="fechar" aria-label="Fechar menu">×</button>' +
        '</header>' +
        '<nav class="menu__corpo" aria-label="Atalhos do ANTEVÊ">' +
          renderizarGrupos(exibirDiferencas) +
        '</nav>' +
        '<div class="menu__rodape">' +
          '<button type="button" class="menu__sair" data-menu-item="sair">' +
            '<span class="menu__item-icone">' + IC.sair + '</span>' +
            '<span class="menu__sair-textos">' +
              '<span class="menu__sair-titulo">Sair</span>' +
              '<span class="menu__sair-email">usuario@anteve.lab</span>' +
            '</span>' +
          '</button>' +
        '</div>' +
      '</aside>';

    document.body.appendChild(raiz);

    raiz.addEventListener('click', function (evento) {
      const acao = evento.target.closest('[data-menu-acao]');
      if (acao) {
        if (acao.dataset.menuAcao === 'fechar') fechar();
        return;
      }

      const selecionado = evento.target.closest('[data-menu-item]');
      if (!selecionado) return;

      const rota = selecionado.dataset.menuRota;
      if (rota && window.Navegacao) {
        window.Navegacao.navegar(rota);
        fechar();
        return;
      }
      document.dispatchEvent(new CustomEvent('menu-item-selecionado', {
        detail: { id: selecionado.dataset.menuItem }
      }));
      fechar();
    });

    document.addEventListener('keydown', function (evento) {
      if (evento.key === 'Escape') fechar();
    });
  }

  window.MenuLateral = { iniciar: iniciar, abrir: abrir, fechar: fechar };
})();

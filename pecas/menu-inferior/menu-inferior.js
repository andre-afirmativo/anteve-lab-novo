/* ==========================================================================
   PEÇA: MENU INFERIOR
   A lista de abas vem do MapaApp; o botão + abre a Folha de lançamentos.
   ========================================================================== */

(function () {
  const IC = {
    mes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    perspectiva: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>',
    dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 20h16M6 20v-6M11 20V9M16 20V4"/></svg>',
    recursos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>',
    mais: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01"/><path d="M8.5 14.5a4 4 0 007 0"/></svg>'
  };

  const ABAS = (window.MapaApp && window.MapaApp.abas) || [];
  const ITENS = ABAS.slice(0, 2).map(function (aba) {
    return { id: aba.id, label: aba.label, icone: IC[aba.icone] };
  });
  ITENS.push(null);
  ABAS.slice(2).forEach(function (aba) {
    ITENS.push({ id: aba.id, label: aba.label, icone: IC[aba.icone] });
  });

  let raiz;

  function iniciar(ativo) {
    if (raiz) return;
    ativo = ativo || 'meu-mes';
    raiz = document.createElement('nav');
    raiz.className = 'mi';
    raiz.setAttribute('aria-label', 'Menu inferior');
    raiz.innerHTML = ''
      + '<div class="mi__barra"></div>'
      + '<div class="mi__itens">'
      + ITENS.map(function (item) {
        return item ? ''
          + '<button type="button" class="mi__item' + (item.id === ativo ? ' mi__item--ativo' : '')
          + '" data-mi="' + item.id + '">'
          + item.icone + '<span>' + item.label + '</span>'
          + '</button>' : '<span></span>';
      }).join('')
      + '<button type="button" class="mi__mais" data-mi="mais" aria-label="Novo lançamento" aria-expanded="false">'
      + IC.mais + '</button>'
      + '</div>';

    document.body.appendChild(raiz);
    document.body.classList.add('tem-menu-inferior');

    raiz.addEventListener('click', function (evento) {
      const botao = evento.target.closest('[data-mi]');
      if (!botao) return;

      if (botao.dataset.mi === 'mais') {
        window.FolhaLancamentos && window.FolhaLancamentos.alternar();
        return;
      }

      raiz.querySelectorAll('.mi__item').forEach(function (item) {
        item.classList.toggle('mi__item--ativo', item === botao);
      });
      document.dispatchEvent(new CustomEvent('menu-inferior-selecionado', {
        detail: { id: botao.dataset.mi }
      }));
    });

    document.addEventListener('folha-lancamentos', function (evento) {
      raiz.querySelector('.mi__mais').setAttribute('aria-expanded', evento.detail.aberta);
    });
  }

  window.MenuInferior = { iniciar: iniciar };
})();

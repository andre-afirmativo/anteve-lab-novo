/* ==========================================================================
   PEÇA: MENU INFERIOR
   Meu Mês • Perspectiva • (+) • Dashboard • Recursos
   O botão + abre a peça "Folha de lançamentos".
   ========================================================================== */

(function () {
  const IC = {
    mes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    perspectiva: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>',
    dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 20h16M6 20v-6M11 20V9M16 20V4"/></svg>',
    recursos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>',
    mais: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'
  };

  const ITENS = [
    { id: 'meu-mes', label: 'Meu Mês', icone: IC.mes },
    { id: 'perspectiva', label: 'Perspectiva', icone: IC.perspectiva },
    null, // espaço do botão +
    { id: 'dashboard', label: 'Dashboard', icone: IC.dashboard },
    { id: 'recursos', label: 'Recursos', icone: IC.recursos }
  ];

  let raiz;

  function iniciar(ativo) {
    if (raiz) return;
    ativo = ativo || 'meu-mes';
    raiz = document.createElement('nav');
    raiz.className = 'mi';
    raiz.setAttribute('aria-label', 'Menu inferior');
    raiz.innerHTML = `
      <div class="mi__barra"></div>
      <div class="mi__itens">
        ${ITENS.map(it => it ? `
          <button type="button" class="mi__item${it.id === ativo ? ' mi__item--ativo' : ''}" data-mi="${it.id}">
            ${it.icone}<span>${it.label}</span>
          </button>` : '<span></span>').join('')}
        <button type="button" class="mi__mais" data-mi="mais" aria-label="Novo lançamento" aria-expanded="false">${IC.mais}</button>
      </div>`;
    document.body.appendChild(raiz);
    document.body.classList.add('tem-menu-inferior');

    raiz.addEventListener('click', (e) => {
      const b = e.target.closest('[data-mi]');
      if (!b) return;
      if (b.dataset.mi === 'mais') {
        window.FolhaLancamentos && window.FolhaLancamentos.alternar();
        return;
      }
      raiz.querySelectorAll('.mi__item').forEach(x => x.classList.toggle('mi__item--ativo', x === b));
      document.dispatchEvent(new CustomEvent('menu-inferior-selecionado', { detail: { id: b.dataset.mi } }));
    });

    document.addEventListener('folha-lancamentos', (e) => {
      raiz.querySelector('.mi__mais').setAttribute('aria-expanded', e.detail.aberta);
    });
  }

  window.MenuInferior = { iniciar };
})();

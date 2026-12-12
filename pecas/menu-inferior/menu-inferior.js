/* ==========================================================================
   PEÇA GLOBAL: MENU INFERIOR
   Ordem fixa: Meu Mês • Perspectiva • (+) • Dashboard • Recursos.
   O botão + abre a Folha de Lançamentos; os demais itens navegam no Shell.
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
    { id: 'dashboard', label: 'Dashboard', icone: IC.dashboard },
    null,
    { id: 'perspectiva', label: 'Perspectiva', icone: IC.perspectiva },
    { id: 'recursos', label: 'Recursos', icone: IC.recursos }
  ];

  let raiz;

  function ativar(id) {
    if (!raiz) return;
    raiz.querySelectorAll('.mi__item').forEach(botao => {
      botao.classList.toggle('mi__item--ativo', Boolean(id) && botao.dataset.mi === id);
      if (botao.dataset.mi === id) botao.setAttribute('aria-current', 'page');
      else botao.removeAttribute('aria-current');
    });
  }

  function iniciar(ativo) {
    if (raiz) {
      if (ativo !== undefined) ativar(ativo);
      return;
    }

    raiz = document.createElement('nav');
    raiz.className = 'mi';
    raiz.setAttribute('aria-label', 'Menu inferior');
    raiz.innerHTML = `
      <div class="mi__barra"></div>
      <div class="mi__itens">
        ${ITENS.map(item => item ? `
          <button type="button" class="mi__item" data-mi="${item.id}" aria-label="${item.label}">
            ${item.icone}<span>${item.label}</span>
          </button>` : '<span aria-hidden="true"></span>').join('')}
        <button type="button" class="mi__mais" data-mi="mais" aria-label="Novo lançamento" aria-expanded="false">${IC.mais}</button>
      </div>`;
    document.body.appendChild(raiz);
    document.body.classList.add('tem-menu-inferior');
    ativar(ativo || null);

    raiz.addEventListener('click', evento => {
      const botao = evento.target.closest('[data-mi]');
      if (!botao) return;

      if (botao.dataset.mi === 'mais') {
        window.FolhaLancamentos && window.FolhaLancamentos.alternar();
        return;
      }

      if (window.Navegacao) {
        window.Navegacao.navegar(botao.dataset.mi);
      }
    });

    document.addEventListener('folha-lancamentos', evento => {
      const botaoMais = raiz && raiz.querySelector('.mi__mais');
      if (botaoMais) botaoMais.setAttribute('aria-expanded', String(Boolean(evento.detail.aberta)));
    });
  }

  window.MenuInferior = { iniciar, ativar };
})();

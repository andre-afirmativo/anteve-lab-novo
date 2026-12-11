/* ==========================================================================
   MOLDE: TELA CHEIA + DADOS FICTÍCIOS COMPARTILHADOS
   ========================================================================== */

(function () {
  const ICONES = {
    ia: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M10 3l1.8 5.2L17 10l-5.2 1.8L10 17l-1.8-5.2L3 10l5.2-1.8z"/><path d="M18 3v4M16 5h4"/></svg>',
    sino: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 1112 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 003.4 0"/></svg>'
  };

  // Dados fictícios (nada conecta ao banco)
  window.DADOS_FICTICIOS = window.DADOS_FICTICIOS || {
    usuario: { nome: 'Usuário' },
    alertasNaoLidos: 6
  };

  const telas = {};

  function contagem() {
    const n = window.DADOS_FICTICIOS.alertasNaoLidos;
    return n > 0 ? String(n) : '';
  }

  function atualizarBadges() {
    document.querySelectorAll('[data-badge-alertas]').forEach(el => { el.textContent = contagem(); });
  }

  /** Cria uma tela cheia. Retorna { el, corpo, abrir, fechar } */
  function criar(id, titulo) {
    const el = document.createElement('section');
    el.className = 'tc';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', titulo);
    el.innerHTML = `
      <div class="tc__barra">
        <button type="button" class="tc__btn" data-tc="fechar" aria-label="Fechar">✕</button>
        <div class="tc__titulo">${titulo}</div>
        <div class="tc__acoes">
          <button type="button" class="tc__btn${id === 'ia' ? ' tc__btn--ativo' : ''}" data-tc="ia" aria-label="Antevê Inteligente">${ICONES.ia}</button>
          <button type="button" class="tc__btn${id === 'alertas' ? ' tc__btn--ativo' : ''}" data-tc="alertas" aria-label="Alertas financeiros">
            ${ICONES.sino}<span class="tc__badge" data-badge-alertas>${contagem()}</span>
          </button>
        </div>
      </div>
      <div class="tc__corpo"></div>`;
    document.body.appendChild(el);

    const tela = {
      el,
      corpo: el.querySelector('.tc__corpo'),
      abrir() {
        Object.values(telas).forEach(t => t !== tela && t.el.classList.remove('tc--aberta'));
        el.classList.add('tc--aberta');
        document.body.classList.add('tc-bloqueio');
        tela.aoAbrir && tela.aoAbrir();
      },
      fechar() {
        el.classList.remove('tc--aberta');
        document.body.classList.remove('tc-bloqueio');
      }
    };

    el.querySelector('.tc__barra').addEventListener('click', (e) => {
      const b = e.target.closest('[data-tc]');
      if (!b) return;
      if (b.dataset.tc === 'fechar') return tela.fechar();
      if (b.dataset.tc === id) return;
      telas[b.dataset.tc] && telas[b.dataset.tc].abrir();
    });

    telas[id] = tela;
    return tela;
  }

  function abrir(id) { telas[id] && telas[id].abrir(); }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') Object.values(telas).forEach(t => t.fechar());
  });

  document.addEventListener('alertas-atualizados', atualizarBadges);

  window.TelaCheia = { criar, abrir, ICONES, atualizarBadges };
})();

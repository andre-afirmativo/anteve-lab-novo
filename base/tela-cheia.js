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
    const excecaoCasca = id === 'ia' || id === 'formulario-lancamento' || id === 'detalhes-lancamento';
    const recursoSemTopo = String(id).indexOf('recurso-') === 0;
    const el = document.createElement('section');
    el.className = 'tc' + (recursoSemTopo ? ' tc--recurso-sem-topo' : '');
      if (excecaoCasca) el.classList.add('tc--casca-excecao');
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', titulo);
    el.innerHTML = `
      <div class="tc__barra">
        <span></span>
        <div class="tc__titulo">${titulo}</div>
        <button type="button" class="tc__btn" data-tc="fechar" aria-label="Fechar">✕</button>
      </div>
      <div class="tc__corpo"></div>`;
    document.body.appendChild(el);

    const tela = {
      el,
      corpo: el.querySelector('.tc__corpo'),
      anterior: null,
      abrir() {
        const aberta = Object.values(telas).find(t => t !== tela && t.el.classList.contains('tc--aberta'));
        if (aberta) tela.anterior = aberta;
        Object.values(telas).forEach(t => t !== tela && t.el.classList.remove('tc--aberta'));
        el.classList.add('tc--aberta');
        document.body.classList.add('tc-bloqueio');
        document.dispatchEvent(new CustomEvent('tela-cheia-aberta',{detail:{id:id}}));
        tela.aoAbrir && tela.aoAbrir();
      },
      fechar() {
        const retorno = tela.anterior;
        tela.anterior = null;
        el.classList.remove('tc--aberta');
        document.dispatchEvent(new CustomEvent('tela-cheia-fechada',{detail:{id:id}}));
        if (retorno) {
          retorno.abrir();
        } else if (!Object.values(telas).some(t => t.el.classList.contains('tc--aberta'))) {
          document.body.classList.remove('tc-bloqueio');
        }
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
  function fecharTodas() {
    Object.entries(telas).forEach(([id, tela]) => {
      const estavaAberta = tela.el.classList.contains('tc--aberta');
      tela.anterior = null;
      tela.el.classList.remove('tc--aberta');
      if (estavaAberta) document.dispatchEvent(new CustomEvent('tela-cheia-fechada', { detail: { id } }));
    });
    document.querySelectorAll('.tc--aberta').forEach(el => el.classList.remove('tc--aberta'));
    document.body.classList.remove('tc-bloqueio');
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const aberta = Object.values(telas).find(t => t.el.classList.contains('tc--aberta'));
    if (aberta) aberta.fechar();
  });

  document.addEventListener('alertas-atualizados', atualizarBadges);

  window.TelaCheia = { criar, abrir, fecharTodas, ICONES, atualizarBadges };
})();

/* ==========================================================================
   PEÇA: FOLHA DE LANÇAMENTOS
   Antevê Inteligente • Entrada • Saída • Diários • Cartão • Economia
   Para incluir/alterar um tipo, basta editar a lista TIPOS abaixo.
   ========================================================================== */

(function () {
  const SETA = '<svg class="fl__seta" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
  const IA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M10 3l1.8 5.2L17 10l-5.2 1.8L10 17l-1.8-5.2L3 10l5.2-1.8z"/><path d="M18 3v4M16 5h4"/></svg>';

  const TIPOS = [
    {
      id: 'entrada', titulo: 'Entrada', texto: 'Salário, PIX ou ganho extra',
      icone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 7L7 17M7 9v8h8"/></svg>'
    },
    {
      id: 'saida', titulo: 'Saída', texto: 'Contas, boletos e despesas fixas',
      icone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M9 7h8v8"/></svg>'
    },
    {
      id: 'diarios', titulo: 'Diários', texto: 'Gastos do dia e acompanhamento do limite',
      icone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01"/></svg>'
    },
    {
      id: 'cartao', titulo: 'Cartão', texto: 'Compra à vista ou parcelada na fatura',
      icone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/></svg>'
    },
    {
      id: 'economia', titulo: 'Economia', texto: 'Reserva, poupança ou dinheiro guardado',
      icone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 10c0-3.3-3.1-6-7-6S5 6.7 5 10c0 2 1 3.7 2.5 4.8V18h3v-1.5h3V18h3v-3.2C18 13.7 19 12 19 10z"/><path d="M15 9h.01"/></svg>'
    }
  ];

  let raiz;

  function aviso(aberta) {
    document.dispatchEvent(new CustomEvent('folha-lancamentos', { detail: { aberta } }));
  }

  function abrir() { iniciar(); raiz.classList.add('fl-raiz--aberta'); document.body.classList.add('fl-bloqueio'); aviso(true); }
  function fechar() { if (!raiz) return; raiz.classList.remove('fl-raiz--aberta'); document.body.classList.remove('fl-bloqueio'); aviso(false); }
  function alternar() { iniciar(); raiz.classList.contains('fl-raiz--aberta') ? fechar() : abrir(); }

  function iniciar() {
    if (raiz) return;
    raiz = document.createElement('div');
    raiz.className = 'fl-raiz';
    raiz.innerHTML = `
      <div class="fl-fundo" data-fl="fechar"></div>
      <section class="fl" role="dialog" aria-label="Novo lançamento">
        <div class="fl__puxador"></div>
        <div class="fl__topo">
          <button type="button" class="fl__ia" data-fl="ia">${IA} ANTEVÊ Inteligente</button>
          <button type="button" class="fl__fechar" data-fl="fechar" aria-label="Fechar">✕</button>
        </div>
        ${TIPOS.map(t => `
          <button type="button" class="fl__item" data-fl-tipo="${t.id}">
            <span class="fl__icone">${t.icone}</span>
            <span>
              <div class="fl__titulo">${t.titulo}</div>
              <div class="fl__texto">${t.texto}</div>
            </span>
            ${SETA}
          </button>`).join('')}
      </section>`;
    document.body.appendChild(raiz);

    raiz.addEventListener('click', (e) => {
      const tipo = e.target.closest('[data-fl-tipo]');
      if (tipo) {
        document.dispatchEvent(new CustomEvent('lancamento-escolhido', { detail: { tipo: tipo.dataset.flTipo } }));
        fechar();
        return;
      }
      const a = e.target.closest('[data-fl]');
      if (!a) return;
      if (a.dataset.fl === 'fechar') fechar();
      if (a.dataset.fl === 'ia') {
        document.dispatchEvent(new CustomEvent('lancamento-escolhido', { detail: { tipo: 'ia' } }));
        fechar();
      }
    });

    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fechar(); });
  }

  window.FolhaLancamentos = { abrir, fechar, alternar };
})();

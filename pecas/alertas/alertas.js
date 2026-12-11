/* ==========================================================================
   PEÇA: ALERTAS FINANCEIROS
   Avisos ativos • Atenção no saldo • Próximos 3 dias • Ver mês completo
   Dados 100% fictícios, com datas relativas a hoje.
   ========================================================================== */

(function () {
  const brl = (v) => (v < 0 ? '-' : '') + 'R$ ' + Math.abs(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const dataBR = (d) => d.toLocaleDateString('pt-BR');
  const emDias = (n) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d; };

  // Fictício: lido = já visto (ponto vazio)
  const DADOS = {
    saldo: [
      { id: 's1', nome: 'Primeiro saldo negativo', valor: -746.03, data: emDias(4), lido: false },
      { id: 's2', nome: 'Previsão de fechamento', valor: -6540.75, data: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0), lido: false }
    ],
    proximos: [
      { id: 'p1', nome: 'Combustível', valor: -120.00, dia: 0, lido: false },
      { id: 'p2', nome: 'Restaurante', valor: -28.00, dia: 0, lido: false },
      { id: 'p3', nome: 'Assinatura nuvem', valor: -14.99, dia: 1, lido: true },
      { id: 'p4', nome: 'Aluguel de carro', valor: -115.16, dia: 1, lido: true },
      { id: 'p5', nome: 'Aluguel de carro', valor: -115.16, dia: 2, lido: false },
      { id: 'p6', nome: 'Aluguel de carro', valor: -115.16, dia: 3, lido: false }
    ]
  };

  let tela;

  function todos() { return [...DADOS.saldo, ...DADOS.proximos]; }

  function sincronizar() {
    window.DADOS_FICTICIOS.alertasNaoLidos = todos().filter(a => !a.lido).length;
    document.dispatchEvent(new CustomEvent('alertas-atualizados'));
  }

  function card(a, comData) {
    return `
      <button type="button" class="al__card${a.lido ? ' al__card--lido' : ''}" data-al-id="${a.id}">
        <span class="al__ponto"></span>
        <span class="al__nome">${a.nome}</span>
        <span class="al__valor-neg">${brl(a.valor)}</span>
        ${comData ? `<span class="al__data">${dataBR(a.data)}</span>` : ''}
      </button>`;
  }

  function render() {
    const dias = [0, 1, 2, 3].map(n => {
      const itens = DADOS.proximos.filter(p => p.dia === n);
      if (!itens.length) return '';
      const total = itens.reduce((s, p) => s + p.valor, 0);
      return `
        <div class="al__dia">${dataBR(emDias(n))}${n === 0 ? ' (hoje)' : ''} · <span class="al__valor-neg">${brl(total)}</span></div>
        ${itens.map(i => card(i, false)).join('')}`;
    }).join('');

    tela.corpo.innerHTML = `
      <div class="al__topo">
        <span class="al__titulo">Avisos ativos</span>
        <button type="button" class="al__info" data-al="info" aria-label="Sobre os alertas">i</button>
      </div>
      <div class="al__acoes">
        <button type="button" class="btn btn--secondary" data-al="marcar">Marcar lidos</button>
        <button type="button" class="btn btn--secondary" data-al="configurar">Configurar</button>
      </div>

      <div class="al__grupo">
        <div class="al__grupo-titulo">Atenção no saldo</div>
        ${DADOS.saldo.map(s => card(s, true)).join('')}
      </div>

      <div class="al__secao">Próximos 3 dias</div>
      <div class="al__legenda">
        <span><i class="al__ponto"></i> Não lido</span>
        <span><i class="al__ponto al__ponto--vazio"></i> Lido</span>
      </div>
      ${dias || '<p class="al__vazio">Nenhum lançamento nos próximos dias.</p>'}

      <button type="button" class="al__link" data-al="mes">Ver mês completo em Atividades →</button>`;
  }

  function iniciar() {
    if (tela) return;
    tela = window.TelaCheia.criar('alertas', 'Alertas');
    tela.aoAbrir = render;

    tela.corpo.addEventListener('click', (e) => {
      const c = e.target.closest('[data-al-id]');
      if (c) {
        const a = todos().find(x => x.id === c.dataset.alId);
        a.lido = !a.lido; sincronizar(); render();
        return;
      }
      const b = e.target.closest('[data-al]');
      if (!b) return;
      if (b.dataset.al === 'marcar') { todos().forEach(a => { a.lido = true; }); sincronizar(); render(); }
      if (b.dataset.al === 'configurar') alert('Configurar alertas — em breve (fictício).');
      if (b.dataset.al === 'info') alert('Alertas avisam saldo negativo previsto e contas dos próximos 3 dias. Toque em um aviso para marcar como lido/não lido.');
      if (b.dataset.al === 'mes') alert('Atividades — em breve.');
    });

    sincronizar();
  }

  function abrir() { iniciar(); tela.abrir(); }

  window.AlertasFinanceiros = { iniciar, abrir };
})();

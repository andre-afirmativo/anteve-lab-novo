/* SUBTELA: RESUMO — consolidação mensal com dados fictícios. */
(function () {
  let tela = null;
  const MOEDA = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  function mesSelecionado() {
    const iso = window.MeuMes && window.MeuMes.dataSelecionada ? window.MeuMes.dataSelecionada() : new Date().toISOString().slice(0, 10);
    const p = String(iso).split('-').map(Number), raiz = window.DADOS_FICTICIOS || {};
    return (raiz.meses || []).find(function (m) { return m.ano === p[0] && m.mes === p[1]; }) || null;
  }
  function render() {
    const mes = mesSelecionado(), t = { entrada: 0, saida: 0, diarios: 0, cartao: 0, economia: 0 };
    (mes && mes.movimentacoes || []).forEach(function (item) {
      const k = window.LinhaMovimentacao.tipo(item), v = Math.abs(Number(item.valor) || 0);
      if (k === 'entrada') t.entrada += v; else t[k] += v;
    });
    const saldo = mes && mes.resumo ? Number(mes.resumo.saldo) || 0 : 0;
    const d = mes ? new Date(mes.ano, mes.mes - 1, 1) : new Date();
    const periodo = d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    const linhas = [['Entradas',t.entrada],['Saídas',t.saida],['Diários',t.diarios],['Cartão',t.cartao],['Economia',t.economia]];
    tela.corpo.innerHTML = '<section class="rf"><p class="rf__apoio">Consolidado fictício de ' + periodo + '.</p>'
      + '<div class="rf__resumo rf__resumo--consultas">' + linhas.map(function (i) { return '<div><span>' + i[0] + '</span><strong>' + MOEDA.format(i[1]) + '</strong></div>'; }).join('')
      + '</div><div class="rf__destaque"><span>Saldo final</span><strong>' + MOEDA.format(saldo) + '</strong></div></section>';
  }
  function abrir() { if (!tela) tela = window.TelaCheia.criar('recurso-resumo', 'Resumo'); render(); tela.abrir(); }
  window.SubtelaResumo = { abrir: abrir };
})();
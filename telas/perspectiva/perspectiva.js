(function () {
  const DADOS = window.DADOS_FICTICIOS || {};
  const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const MOEDA = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const estado = { ano: new Date().getFullYear(), mes: new Date().getMonth() + 1, container: null };

  function previsao(ano, mes) {
    return (DADOS.previsoesMensais || []).find(function (item) { return item.ano === ano && item.mes === mes; });
  }

  function abrirLancamentosDoMes(ano, mes) {
    if (window.CabecalhoApp && typeof window.CabecalhoApp.definirPeriodo === 'function') {
      window.CabecalhoApp.definirPeriodo(new Date(ano, mes - 1, 1), 'mes');
    }
    const tela = window.TelaInterna && window.TelaInterna.abrir(MESES[mes - 1] + ' ' + ano, 'perspectiva-mes');
    if (!tela) return;
    const reg = (DADOS.meses || []).find(function (m) { return m.ano === ano && m.mes === mes; });
    const movs = (reg && reg.movimentacoes ? reg.movimentacoes : []).slice().sort(function (a, b) {
      return String(b.data || '').localeCompare(String(a.data || ''));
    });
    const prev = previsao(ano, mes);
    const itens = movs.map(function (item) {
      return '<li class="lm__item">' + (window.LinhaMovimentacao ? window.LinhaMovimentacao.render(item, { clicavel: true }) : item.nome) + '</li>';
    }).join('');
    tela.corpo.innerHTML = '<section class="rf">'
      + '<div class="ct-det__metricas">'
      + '<div class="ct-det__metrica"><span>Período</span><strong>' + MESES[mes - 1] + ' ' + ano + '</strong></div>'
      + '<div class="ct-det__metrica"><span>Previsto</span><strong>' + (prev ? MOEDA.format(prev.previsto) : 'R$ 0,00') + '</strong></div>'
      + '<div class="ct-det__metrica"><span>Lançamentos</span><strong>' + movs.length + '</strong></div>'
      + '</div>'
      + (movs.length ? '<ul class="lm__lista">' + itens + '</ul>' : '<p class="rf__vazio">Nenhum lançamento fictício cadastrado neste mês.</p>')
      + '</section>';
    tela.corpo.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-lm-id]');
      if (!btn) return;
      const mov = movs.find(function (x) { return x.id === btn.dataset.lmId; });
      if (mov && window.DetalhesLancamento && typeof window.DetalhesLancamento.abrir === 'function') {
        window.DetalhesLancamento.abrir(mov);
      }
    });
    window.scrollTo(0, 0);
  }

  function desenhar() {
    const cards = MESES.map(function (nome, indice) {
      const mes = indice + 1, item = previsao(estado.ano, mes);
      return '<button type="button" class="persp__mes' + (mes === estado.mes ? ' persp__mes--ativo' : '') + '" data-persp-mes="' + mes + '"><span class="persp__mes-nome">' + nome + '</span><strong>' + (item ? MOEDA.format(item.previsto) : 'Sem previsão') + '</strong></button>';
    }).join('');
    return '<section class="perspectiva" aria-label="Perspectiva anual"><div class="persp__grade">' + cards + '</div></section>';
  }

  function render(container) {
    if (!container) return false;
    estado.container = container;
    container.innerHTML = desenhar();
    const grade = container.querySelector('.persp__grade');
    if (grade) {
      grade.addEventListener('click', function (e) {
        const b = e.target.closest('[data-persp-mes]');
        if (b) abrirLancamentosDoMes(estado.ano, Number(b.dataset.perspMes));
      });
    }
    return true;
  }

  document.addEventListener('periodo-alterado', function (evento) {
    if (!evento.detail || !evento.detail.data) return;
    const data = evento.detail.data instanceof Date ? evento.detail.data : new Date(evento.detail.data);
    if (Number.isNaN(data.getTime())) return;
    estado.ano = data.getFullYear();
    estado.mes = data.getMonth() + 1;
    if (estado.container && estado.container.querySelector('.perspectiva')) render(estado.container);
  });

  window.Perspectiva = { render: render };
})();

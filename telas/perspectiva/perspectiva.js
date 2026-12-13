/* TELA: PERSPECTIVA — 2 anos dinâmicos empilhados no padrão V2 */
(function () {
  const DADOS = window.DADOS_FICTICIOS || {};
  const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const MOEDA = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const hoje = new Date();
  const estado = { ano: hoje.getFullYear(), mes: hoje.getMonth() + 1, container: null };

  function previsao(ano, mes) {
    return (DADOS.previsoesMensais || []).find(function (item) { return item.ano === ano && item.mes === mes; });
  }

  function abrirLancamentosDoMes(ano, mes) {
    const dataMes = new Date(ano, mes - 1, 1);
    if (window.CabecalhoApp && typeof window.CabecalhoApp.definirPeriodo === 'function') {
      window.CabecalhoApp.definirPeriodo(dataMes, 'mes');
    }
    const tela = window.TelaInterna && window.TelaInterna.abrir(MESES[mes - 1] + ' ' + ano, 'perspectiva-mes');
    if (!tela) return;
    if (window.MeuMes && typeof window.MeuMes.render === 'function') {
      window.MeuMes.render(tela.corpo, { simplificado: true, data: dataMes });
    }
    window.scrollTo(0, 0);
  }

  function faixaSaldo(v) {
    const c = Math.round((Number(v) || 0) * 100);
    return c < -50000 ? 'vermelho-intenso' : c < 0 ? 'vermelho-claro' : c === 0 ? 'amarelo-muito-claro' : c < 100000 ? 'amarelo-forte' : c < 200000 ? 'verde-claro' : 'verde-escuro';
  }

  function desenharAno(ano) {
    const mesHoje = new Date().getMonth() + 1, anoHoje = new Date().getFullYear();
    const cards = MESES.map(function (nome, indice) {
      const mes = indice + 1, item = previsao(ano, mes);
      const bandCls = item ? ' band-bg--' + faixaSaldo(item.previsto) : '';
      const ativo = ano === anoHoje && mes === mesHoje;
      const valStr = item ? ((Number(item.previsto) < 0 ? '− ' : '') + MOEDA.format(Math.abs(Number(item.previsto) || 0))) : 'Sem previsão';
      return '<button type="button" class="persp__mes' + bandCls + (ativo ? ' persp__mes--ativo' : '') + '" data-persp-ano="' + ano + '" data-persp-mes="' + mes + '"><span class="persp__mes-nome">' + nome + '</span><strong>' + valStr + '</strong></button>';
    }).join('');
    return '<section class="persp__bloco"><h2 class="persp__ano-titulo">' + ano + '</h2><div class="persp__grade">' + cards + '</div></section>';
  }

  function desenhar() {
    const ano1 = estado.ano, ano2 = estado.ano + 1;
    const legenda = '<div class="persp__legenda" aria-label="Legenda de faixas"><span><i style="background:#c62828"></i>Negativo</span><span><i style="background:#e5cf46"></i>Atenção</span><span><i style="background:#16a34a"></i>Confortável</span></div>';
    return '<section class="perspectiva" aria-label="Perspectiva anual">' + desenharAno(ano1) + legenda + desenharAno(ano2) + '</section>';
  }

  function render(container) {
    if (!container) return false;
    estado.container = container;
    container.innerHTML = desenhar();
    container.onclick = function (e) {
      const b = e.target.closest('[data-persp-mes]');
      if (b) abrirLancamentosDoMes(Number(b.dataset.perspAno) || estado.ano, Number(b.dataset.perspMes));
    };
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

  document.addEventListener('motor-principal-atualizado', function () {
    if (estado.container && estado.container.querySelector('.perspectiva')) render(estado.container);
  });
  document.addEventListener('motor-sync-dados-carregados', function () {
    if (estado.container && estado.container.querySelector('.perspectiva')) render(estado.container);
  });
  window.Perspectiva = { render: render };
})();

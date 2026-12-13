/* SUBTELA: ATIVIDADES — movimentações do mês, filtros e detalhes. */
(function () {
  let tela = null, filtro = 'todos';
  const FILTROS = [['todos','Todos'],['entrada','Entrada'],['saida','Saída'],['diarios','Diários'],['cartao','Cartão'],['economia','Economia']];
  function mesSelecionado() {
    const iso = window.MeuMes && window.MeuMes.dataSelecionada ? window.MeuMes.dataSelecionada() : new Date().toISOString().slice(0, 10);
    const p = String(iso).split('-').map(Number), raiz = window.DADOS_FICTICIOS || {};
    return (raiz.meses || []).find(function (m) { return m.ano === p[0] && m.mes === p[1]; }) || null;
  }
  function render() {
    if (!tela) return;
    const mes = mesSelecionado(), todos = (mes && mes.movimentacoes || []).slice().sort(function (a,b) {
      return a.data !== b.data ? b.data.localeCompare(a.data) : String(b.id).localeCompare(String(a.id));
    });
    const itens = filtro === 'todos' ? todos : todos.filter(function (i) { return window.LinhaMovimentacao.tipo(i) === filtro; });
    const linhas = itens.length ? itens.map(function (i) {
      return '<li class="lm__item">' + window.LinhaMovimentacao.render(i,{clicavel:true}) + '</li>';
    }).join('') : '<li class="rf__vazio">Nenhuma movimentação encontrada neste filtro.</li>';
    const p = mes ? new Date(mes.ano,mes.mes-1,1) : new Date(), periodo = p.toLocaleDateString('pt-BR',{month:'long',year:'numeric'});
    tela.corpo.innerHTML = '<section class="rf"><p class="rf__apoio">Movimentações de ' + periodo + '.</p>'
      + '<nav class="rf__filtros" aria-label="Filtrar atividades">' + FILTROS.map(function (f) {
        return '<button type="button" data-atividade-filtro="' + f[0] + '" aria-pressed="' + (filtro===f[0]) + '" class="' + (filtro===f[0]?'rf__filtro--ativo':'') + '">' + f[1] + '</button>';
      }).join('') + '</nav><ul class="lm__lista">' + linhas + '</ul><p class="rf__nota">' + itens.length + (itens.length===1?' movimentação':' movimentações') + '</p></section>';
  }
  function clicar(evento) {
    const f = evento.target.closest('[data-atividade-filtro]');
    if (f) { filtro = f.getAttribute('data-atividade-filtro'); render(); return; }
    const m = evento.target.closest('[data-lm-movimento]');
    if (m && window.DetalhesLancamento) window.DetalhesLancamento.abrir(m.getAttribute('data-lm-movimento'));
  }
  function abrir() {
    if (!tela) { tela = window.TelaCheia.criar('recurso-atividades','Atividades'); tela.corpo.addEventListener('click',clicar); }
    filtro = 'todos'; render(); tela.abrir();
  }
  document.addEventListener('movimentacoes-atualizadas',function(){if(tela)render();});
  window.SubtelaAtividades = { abrir: abrir };
})();
/* MOTOR PRINCIPAL — movimentações e recursos do dia a dia sobre DADOS_FICTICIOS. */
(function () {
  'use strict';

  function dados() {
    if (!window.DADOS_FICTICIOS || typeof window.DADOS_FICTICIOS !== 'object') window.DADOS_FICTICIOS = {};
    return window.DADOS_FICTICIOS;
  }

  function recursos() {
    const raiz = dados();
    if (!raiz.recursos || typeof raiz.recursos !== 'object') raiz.recursos = {};
    return raiz.recursos;
  }

  function normalizarReferencia(referencia) {
    if (referencia instanceof Date) {
      return { ano: referencia.getFullYear(), mes: referencia.getMonth() + 1 };
    }
    if (typeof referencia === 'string' && /^\d{4}-\d{2}/.test(referencia)) {
      const partes = referencia.slice(0, 7).split('-').map(Number);
      return { ano: partes[0], mes: partes[1] };
    }
    const agora = new Date();
    return { ano: agora.getFullYear(), mes: agora.getMonth() + 1 };
  }

  function obterMes(referencia, criar) {
    const periodo = normalizarReferencia(referencia);
    const raiz = dados();
    if (!Array.isArray(raiz.meses)) raiz.meses = [];
    let mes = raiz.meses.find(function (item) { return item.ano === periodo.ano && item.mes === periodo.mes; });
    if (!mes && criar) {
      mes = { ano: periodo.ano, mes: periodo.mes, resumo: { inicial: 0, saldo: 0, previsto: 0 }, serieSaldo: [], movimentacoes: [] };
      raiz.meses.push(mes);
    }
    if (mes && !Array.isArray(mes.movimentacoes)) mes.movimentacoes = [];
    if (mes && !Array.isArray(mes.serieSaldo)) mes.serieSaldo = [];
    return mes || null;
  }

  function marcarAlteracao() {
    if (window.MotorSync && typeof window.MotorSync.agendar === 'function') window.MotorSync.agendar();
    document.dispatchEvent(new CustomEvent('motor-principal-atualizado'));
    return true;
  }

  function listarMovimentacoes(filtros) {
    const filtro = filtros || {};
    const lista = [];
    (dados().meses || []).forEach(function (mes) {
      (mes.movimentacoes || []).forEach(function (item) {
        if (filtro.ano && mes.ano !== Number(filtro.ano)) return;
        if (filtro.mes && mes.mes !== Number(filtro.mes)) return;
        if (filtro.data && item.data !== filtro.data) return;
        if (filtro.tipo && item.tipoLancamento !== filtro.tipo && item.tipo !== filtro.tipo) return;
        lista.push(item);
      });
    });
    return lista;
  }

  function obterResumo(referencia) {
    const mes = obterMes(referencia, false);
    return mes && mes.resumo ? mes.resumo : { inicial: 0, saldo: 0, previsto: 0 };
  }

  function adicionarMovimentacao(item) {
    if (!item || !/^\d{4}-\d{2}-\d{2}$/.test(String(item.data || ''))) return null;
    const mes = obterMes(item.data, true);
    const registro = Object.assign({ id: 'mov-' + Date.now() }, item);
    mes.movimentacoes.push(registro);
    marcarAlteracao();
    return registro;
  }

  function atualizarMovimentacao(id, alteracoes) {
    const atual = localizarMovimentacao(id);
    if (!atual) return null;
    Object.assign(atual.item, alteracoes || {});
    marcarAlteracao();
    return atual.item;
  }

  function localizarMovimentacao(id) {
    for (const mes of (dados().meses || [])) {
      const indice = (mes.movimentacoes || []).findIndex(function (item) { return item.id === id; });
      if (indice >= 0) return { mes: mes, indice: indice, item: mes.movimentacoes[indice] };
    }
    return null;
  }

  function excluirMovimentacao(id) {
    const atual = localizarMovimentacao(id);
    if (!atual) return false;
    atual.mes.movimentacoes.splice(atual.indice, 1);
    marcarAlteracao();
    return true;
  }

  function cartoes() {
    const r = recursos();
    if (!Array.isArray(r.cartoes)) r.cartoes = [];
    return r.cartoes;
  }

  function diarios() {
    const r = recursos();
    if (!r.diarios || typeof r.diarios !== 'object') r.diarios = { limite: window.MODO_DADOS_REAIS ? 0 : 180 };
    return r.diarios;
  }

  function economia() {
    const r = recursos();
    if (!r.economia || typeof r.economia !== 'object') {
      r.economia = {
        totalGuardado: window.MODO_DADOS_REAIS ? 0 : 4250,
        metaMensal: window.MODO_DADOS_REAIS ? 0 : 600,
        realizadoMes: window.MODO_DADOS_REAIS ? 0 : 350,
        aportes: window.MODO_DADOS_REAIS ? [] : [
          { id: 'aporte-01', descricao: 'Aporte inicial', valor: 500, data: '2026-12-02' },
          { id: 'aporte-02', descricao: 'Reserva mensal', valor: 250, data: '2026-12-08' }
        ],
        registros: [],
        saques: [],
        goalPercent: 10,
        rendimentoLiquido: 75
      };
    }
    if (!Array.isArray(r.economia.registros)) r.economia.registros = [];
    if (!Array.isArray(r.economia.saques)) r.economia.saques = [];
    return r.economia;
  }

  function alertas() {
    const raiz = dados();
    return {
      naoLidos: Math.max(0, Number(raiz.alertasNaoLidos) || 0),
      itens: Array.isArray(raiz.alertas) ? raiz.alertas : []
    };
  }

  function dashboard() {
    return dados().dashboard || { receitas: 0, despesas: 0, saldo: 0, economia: 0, categorias: [] };
  }

  document.addEventListener('movimentacoes-atualizadas', marcarAlteracao);

  window.MotorPrincipal = Object.freeze({
    obterDados: dados,
    obterRecursos: recursos,
    obterMes: obterMes,
    obterMeses: function () { return Array.isArray(dados().meses) ? dados().meses : []; },
    obterResumo: obterResumo,
    listarMovimentacoes: listarMovimentacoes,
    adicionarMovimentacao: adicionarMovimentacao,
    atualizarMovimentacao: atualizarMovimentacao,
    excluirMovimentacao: excluirMovimentacao,
    cartoes: cartoes,
    diarios: diarios,
    economia: economia,
    alertas: alertas,
    dashboard: dashboard,
    marcarAlteracao: marcarAlteracao
  });
})();

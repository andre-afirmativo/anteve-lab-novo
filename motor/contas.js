/* MOTOR DE CONTAS — domínio independente para Contas, Renda Fixa e Renda Variável. */
(function () {
  'use strict';

  function colecao() {
    const raiz = window.DADOS_FICTICIOS || (window.DADOS_FICTICIOS = {});
    if (!raiz.recursos || typeof raiz.recursos !== 'object') raiz.recursos = {};
    if (!Array.isArray(raiz.recursos.contas)) {
      raiz.recursos.contas = window.MODO_DADOS_REAIS ? [] : [
        { id: 'conta-demo-01', nome: 'Conta principal', tipo: 'banco', cor: 'verde', tonalidade: 45, arquivada: false, rendaFixa: [], rendaVariavel: [] },
        { id: 'conta-demo-02', nome: 'Carteira do dia a dia', tipo: 'carteira', cor: 'azul', tonalidade: 50, arquivada: false, rendaFixa: [], rendaVariavel: [] }
      ];
    }
    raiz.recursos.contas.forEach(function (conta) {
      if (!Array.isArray(conta.rendaFixa)) conta.rendaFixa = [];
      if (!Array.isArray(conta.rendaVariavel)) conta.rendaVariavel = [];
    });
    return raiz.recursos.contas;
  }

  function sincronizar() {
    if (window.MotorSync && typeof window.MotorSync.agendar === 'function') window.MotorSync.agendar();
    document.dispatchEvent(new CustomEvent('motor-contas-atualizado'));
  }

  function porId(id) {
    return colecao().find(function (conta) { return conta.id === id; }) || null;
  }

  function salvarConta(dadosConta, id) {
    const lista = colecao();
    const atual = id ? porId(id) : null;
    const valores = Object.assign({}, dadosConta || {});
    if (atual) {
      Object.assign(atual, valores);
      sincronizar();
      return atual;
    }
    const nova = Object.assign({
      id: 'conta-' + Date.now(),
      arquivada: false,
      rendaFixa: [],
      rendaVariavel: []
    }, valores);
    lista.push(nova);
    sincronizar();
    return nova;
  }

  function excluirConta(id) {
    const lista = colecao();
    const indice = lista.findIndex(function (conta) { return conta.id === id; });
    if (indice < 0) return false;
    lista.splice(indice, 1);
    sincronizar();
    return true;
  }

  function arquivar(id, estado) {
    const conta = porId(id);
    if (!conta) return false;
    conta.arquivada = estado !== false;
    sincronizar();
    return true;
  }

  function renda(contaId, chave) {
    const conta = porId(contaId);
    if (!conta) return [];
    if (!Array.isArray(conta[chave])) conta[chave] = [];
    return conta[chave];
  }

  function salvarInvestimento(contaId, chave, registro, registroId, prefixo) {
    const lista = renda(contaId, chave);
    if (!porId(contaId)) return null;
    const atual = registroId ? lista.find(function (item) { return item.id === registroId; }) : null;
    if (atual) {
      Object.assign(atual, registro || {});
      sincronizar();
      return atual;
    }
    const novo = Object.assign({ id: prefixo + Date.now() }, registro || {});
    lista.push(novo);
    sincronizar();
    return novo;
  }

  function excluirInvestimento(contaId, chave, registroId) {
    const lista = renda(contaId, chave);
    const indice = lista.findIndex(function (item) { return item.id === registroId; });
    if (indice < 0) return false;
    lista.splice(indice, 1);
    sincronizar();
    return true;
  }

  window.MotorContas = Object.freeze({
    listar: colecao,
    obter: porId,
    salvar: salvarConta,
    excluir: excluirConta,
    arquivar: function (id) { return arquivar(id, true); },
    reativar: function (id) { return arquivar(id, false); },
    rendaFixa: function (id) { return renda(id, 'rendaFixa'); },
    rendaVariavel: function (id) { return renda(id, 'rendaVariavel'); },
    salvarRendaFixa: function (contaId, registro, registroId) { return salvarInvestimento(contaId, 'rendaFixa', registro, registroId, 'rf-'); },
    excluirRendaFixa: function (contaId, registroId) { return excluirInvestimento(contaId, 'rendaFixa', registroId); },
    salvarRendaVariavel: function (contaId, registro, registroId) { return salvarInvestimento(contaId, 'rendaVariavel', registro, registroId, 'rv-'); },
    excluirRendaVariavel: function (contaId, registroId) { return excluirInvestimento(contaId, 'rendaVariavel', registroId); }
  });
})();

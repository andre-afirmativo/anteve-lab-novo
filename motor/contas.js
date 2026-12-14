/* MOTOR DE CONTAS — domínio independente para Contas, Saldo Interno, Transferências, Renda Fixa e Renda Variável. */
(function () {
  'use strict';

  function hojeISO() {
    if (window.CampoData && typeof window.CampoData.dataISO === 'function') return window.CampoData.dataISO(new Date());
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function colecao() {
    const raiz = window.DADOS_FICTICIOS || (window.DADOS_FICTICIOS = {});
    if (!raiz.recursos || typeof raiz.recursos !== 'object') raiz.recursos = {};
    if (!Array.isArray(raiz.recursos.contas)) {
      raiz.recursos.contas = [];
    }
    raiz.recursos.contas.forEach(function (conta) {
      if (!Array.isArray(conta.rendaFixa)) conta.rendaFixa = [];
      if (!Array.isArray(conta.rendaVariavel)) conta.rendaVariavel = [];
      if (!Array.isArray(conta.extrato)) conta.extrato = [];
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

  function ativas() {
    return colecao().filter(function (c) { return !c.arquivada; });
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
      rendaVariavel: [],
      extrato: []
    }, valores);
    lista.push(nova);
    sincronizar();
    return nova;
  }

  function excluirConta(id) {
    if (!porId(id)) return false;
    if (window.MODO_DADOS_REAIS && window.MotorSync && typeof window.MotorSync.mutarLedger === 'function') {
      window.MotorSync.mutarLedger(function (l) {
        if (Array.isArray(l.bankAccounts)) l.bankAccounts = l.bankAccounts.filter(function (a) { return a && a.id !== id; });
      });
    }
    const lista = colecao();
    const indice = lista.findIndex(function (conta) { return conta.id === id; });
    if (indice >= 0) lista.splice(indice, 1);
    if (window.MotorSync && typeof window.MotorSync.salvarAgora === 'function') window.MotorSync.salvarAgora();
    else sincronizar();
    document.dispatchEvent(new CustomEvent('motor-contas-atualizado'));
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

  function chaveExtrato() {
    const u = window.MotorSync && typeof window.MotorSync.obterSessao === 'function' ? window.MotorSync.obterSessao() : null;
    return 'anteve-contas-extrato-v1:' + (u && u.uid ? u.uid : 'local');
  }
  function lerExtratos() {
    try { return JSON.parse(window.localStorage.getItem(chaveExtrato()) || '{}') || {}; } catch (_) { return {}; }
  }
  function gravarExtratos(mapa) {
    try { window.localStorage.setItem(chaveExtrato(), JSON.stringify(mapa || {})); } catch (_) {}
  }

  function extrato(contaId) {
    const conta = porId(contaId);
    if (!conta) return [];
    const mapa = lerExtratos();
    if (!Array.isArray(conta.extrato) || (!conta.extrato.length && Array.isArray(mapa[contaId]) && mapa[contaId].length)) {
      conta.extrato = Array.isArray(mapa[contaId]) ? mapa[contaId].slice() : [];
    }
    return conta.extrato;
  }

  function saldoLivreCents(contaId) {
    const itens = extrato(contaId);
    return itens.reduce(function (s, ev) {
      const v = Math.round(Number(ev && ev.valorCents) || 0);
      return s + (ev && ev.sinal === '-' ? -v : v);
    }, 0);
  }

  function persistirExtrato(contaId, lista) {
    const conta = porId(contaId);
    if (conta) conta.extrato = lista;
    const mapa = lerExtratos();
    mapa[contaId] = lista;
    gravarExtratos(mapa);
  }

  function registrarMovimentoInterno(contaId, ev) {
    const conta = porId(contaId);
    if (!conta) return null;
    const lista = extrato(contaId);
    const item = Object.assign({
      id: 'ext-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      data: hojeISO(),
      sinal: '+',
      tipo: 'economia',
      descricao: '',
      valorCents: 0
    }, ev || {});
    lista.push(item);
    persistirExtrato(contaId, lista);
    sincronizar();
    return item;
  }

  function excluirMovimentoExtrato(contaId, movId) {
    if (!contaId || !movId) return false;
    const lista = extrato(contaId);
    const idx = lista.findIndex(function (ev) { return ev && ev.id === movId; });
    if (idx < 0) return false;
    lista.splice(idx, 1);
    persistirExtrato(contaId, lista);
    sincronizar();
    return true;
  }

  function registrarEconomia(contaId, valorCents, descricao, data, origemId) {
    const v = Math.round(Number(valorCents) || 0);
    if (v <= 0) return null;
    let alvo = contaId ? porId(contaId) : null;
    if (!alvo) {
      const list = ativas();
      if (list.length === 1) alvo = list[0];
    }
    if (!alvo) return null;
    return registrarMovimentoInterno(alvo.id, {
      data: data || hojeISO(),
      sinal: '+',
      tipo: 'economia',
      descricao: descricao || 'Depósito de Economia',
      valorCents: v,
      origemId: origemId || ''
    });
  }

  function transferir(origemId, destinoId, valorCents, data, descricao) {
    const v = Math.round(Number(valorCents) || 0);
    if (!origemId || !destinoId || origemId === destinoId || v <= 0) return { ok: false, erro: 'Dados de transferência inválidos.' };
    const orig = porId(origemId), dest = porId(destinoId);
    if (!orig || !dest) return { ok: false, erro: 'Conta não encontrada.' };
    const disp = saldoLivreCents(origemId);
    if (v > disp) return { ok: false, erro: 'Saldo insuficiente na conta de origem.' };
    const dt = data || hojeISO();
    const desc = descricao ? String(descricao).trim() : '';
    registrarMovimentoInterno(origemId, {
      data: dt, sinal: '-', tipo: 'transf_saida',
      descricao: desc || ('Transferência para ' + dest.nome),
      valorCents: v, destinoId: destinoId
    });
    registrarMovimentoInterno(destinoId, {
      data: dt, sinal: '+', tipo: 'transf_entrada',
      descricao: desc || ('Transferência de ' + orig.nome),
      valorCents: v, origemId: origemId
    });
    return { ok: true };
  }

  function resgatarParaApp(contaId, valorCents, data, descricao) {
    const v = Math.round(Number(valorCents) || 0);
    const conta = porId(contaId);
    if (!conta || v <= 0) return { ok: false, erro: 'Informe um valor válido.' };
    const disp = saldoLivreCents(contaId);
    if (v > disp) return { ok: false, erro: 'Saldo insuficiente na conta.' };
    const dt = data || hojeISO();
    const nome = descricao ? String(descricao).trim() : ('Resgate — ' + conta.nome);
    registrarMovimentoInterno(contaId, {
      data: dt, sinal: '-', tipo: 'resgate_app',
      descricao: nome, valorCents: v
    });
    if (window.MODO_DADOS_REAIS && window.MotorSync && typeof window.MotorSync.mutarLedger === 'function') {
      window.MotorSync.mutarLedger(function (l) {
        if (!Array.isArray(l.records)) l.records = [];
        l.records.push({
          id: 'conta-resgate-' + Date.now(),
          type: 'Entrada',
          description: nome,
          date: dt,
          amountCents: v,
          frequency: 'unico',
          sourceAccountId: contaId
        });
      });
    } else if (window.MotorPrincipal && typeof window.MotorPrincipal.adicionarMovimentacao === 'function') {
      window.MotorPrincipal.adicionarMovimentacao({
        nome: nome, data: dt, valor: v / 100, tipo: 'entrada', tipoLancamento: 'normal'
      });
    }
    return { ok: true };
  }

  function comprarAtivo(contaId, dadosAtivo) {
    const conta = porId(contaId);
    if (!conta) return { ok: false, erro: 'Conta não encontrada.' };
    const ticker = String(dadosAtivo.ticker || '').trim().toUpperCase();
    const nome = String(dadosAtivo.nome || ticker).trim();
    const classe = String(dadosAtivo.classe || 'Ação').trim();
    const qtd = Number(dadosAtivo.quantidade) || 0;
    const precoCents = Math.round((Number(dadosAtivo.preco) || 0) * 100);
    const totalCents = Math.round(qtd * precoCents);
    const dt = dadosAtivo.data || hojeISO();
    if (!ticker || qtd <= 0 || precoCents <= 0 || totalCents <= 0) return { ok: false, erro: 'Preencha ticker, quantidade e preço válidos.' };
    const disp = saldoLivreCents(contaId);
    if (totalCents > disp) return { ok: false, erro: 'Saldo insuficiente na conta (disponível: R$ ' + (disp / 100).toFixed(2).replace('.', ',') + ').' };
    const lista = renda(contaId, 'rendaVariavel');
    let ativo = lista.find(function (x) { return String(x.ticker || '').toUpperCase() === ticker; });
    if (ativo) {
      const oldQtd = Number(ativo.quantidade) || 0;
      const oldPm = Number(ativo.precoMedioCents) || 0;
      const novaQtd = oldQtd + qtd;
      ativo.quantidade = novaQtd;
      ativo.precoMedioCents = novaQtd > 0 ? Math.round(((oldQtd * oldPm) + totalCents) / novaQtd) : precoCents;
      if (nome) ativo.nome = nome;
      if (classe) ativo.classe = classe;
    } else {
      ativo = {
        id: 'rv-' + Date.now(),
        ticker: ticker,
        nome: nome,
        classe: classe,
        quantidade: qtd,
        precoMedioCents: precoCents
      };
      lista.push(ativo);
    }
    registrarMovimentoInterno(contaId, {
      data: dt, sinal: '-', tipo: 'compra_rv',
      descricao: 'Compra ' + qtd + '× ' + ticker,
      valorCents: totalCents, ticker: ticker, qtd: qtd, precoCents: precoCents,
      refId: ativo && ativo.id ? ativo.id : ''
    });
    return { ok: true, ativo: ativo };
  }

  function venderAtivo(contaId, ativoId, qtd, preco, data) {
    const conta = porId(contaId);
    if (!conta) return { ok: false, erro: 'Conta não encontrada.' };
    const lista = renda(contaId, 'rendaVariavel');
    const ativo = lista.find(function (x) { return x.id === ativoId; });
    if (!ativo) return { ok: false, erro: 'Ativo não encontrado.' };
    const q = Number(qtd) || 0;
    const precoCents = Math.round((Number(preco) || 0) * 100);
    const totalCents = Math.round(q * precoCents);
    if (q <= 0 || q > (Number(ativo.quantidade) || 0) || precoCents <= 0) return { ok: false, erro: 'Quantidade ou preço inválido.' };
    ativo.quantidade = Number(((Number(ativo.quantidade) || 0) - q).toFixed(6));
    if (ativo.quantidade <= 0) {
      const idx = lista.indexOf(ativo);
      if (idx >= 0) lista.splice(idx, 1);
    }
    registrarMovimentoInterno(contaId, {
      data: data || hojeISO(), sinal: '+', tipo: 'venda_rv',
      descricao: 'Venda ' + q + '× ' + ativo.ticker,
      valorCents: totalCents, ticker: ativo.ticker, qtd: q, precoCents: precoCents
    });
    return { ok: true };
  }

  function aplicarRendaFixa(contaId, registro) {
    const conta = porId(contaId);
    if (!conta) return { ok: false, erro: 'Conta não encontrada.' };
    const vCents = Math.round((Number(registro && registro.valorAplicado) || 0) * 100);
    if (vCents <= 0) return { ok: false, erro: 'Informe um valor válido.' };
    const disp = saldoLivreCents(contaId);
    if (vCents > disp) return { ok: false, erro: 'Saldo insuficiente na conta (disponível: R$ ' + (disp / 100).toFixed(2).replace('.', ',') + ').' };
    const novo = salvarInvestimento(contaId, 'rendaFixa', registro, null, 'rf-');
    registrarMovimentoInterno(contaId, {
      data: (registro && registro.dataAplicacao) || hojeISO(),
      sinal: '-', tipo: 'aplicacao_rf',
      descricao: 'Aplicação RF · ' + (registro.nome || registro.tipo || 'Renda Fixa'),
      valorCents: vCents,
      refId: novo && novo.id ? novo.id : ''
    });
    return { ok: true, item: novo };
  }

  function resgatarRendaFixa(contaId, rfId, valorResgate, data) {
    const lista = renda(contaId, 'rendaFixa');
    const idx = lista.findIndex(function (x) { return x.id === rfId; });
    if (idx < 0) return { ok: false, erro: 'Aplicação não encontrada.' };
    const item = lista[idx];
    const vCents = Math.round((Number(valorResgate) || Number(item.valorAplicado) || 0) * 100);
    if (vCents <= 0) return { ok: false, erro: 'Valor de resgate inválido.' };
    lista.splice(idx, 1);
    registrarMovimentoInterno(contaId, {
      data: data || hojeISO(), sinal: '+', tipo: 'resgate_rf',
      descricao: 'Resgate RF · ' + (item.nome || item.tipo || 'Renda Fixa'),
      valorCents: vCents
    });
    return { ok: true };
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
    const removido = lista[indice];
    lista.splice(indice, 1);

    const ext = extrato(contaId);
    let alterouExtrato = false;
    if (chave === 'rendaFixa') {
      const idxPorRef = ext.findIndex(function (ev) {
        return ev && ev.tipo === 'aplicacao_rf' && ev.refId && ev.refId === registroId;
      });
      if (idxPorRef >= 0) {
        ext.splice(idxPorRef, 1);
        alterouExtrato = true;
      } else {
        const descAlvo = 'Aplicação RF · ' + (removido.nome || removido.tipo || 'Renda Fixa');
        const vCents = Math.round((Number(removido.valorAplicado || removido.valor) || 0) * 100);
        for (let i = ext.length - 1; i >= 0; i -= 1) {
          const ev = ext[i];
          if (ev && ev.tipo === 'aplicacao_rf' && ev.descricao === descAlvo && (!vCents || Number(ev.valorCents) === vCents)) {
            ext.splice(i, 1);
            alterouExtrato = true;
            break;
          }
        }
      }
    } else if (chave === 'rendaVariavel') {
      const tk = String(removido && removido.ticker || '').toUpperCase();
      for (let i = ext.length - 1; i >= 0; i -= 1) {
        const ev = ext[i];
        if (!ev || ev.tipo !== 'compra_rv') continue;
        if ((ev.refId && ev.refId === registroId) || (!ev.refId && tk && String(ev.ticker || '').toUpperCase() === tk)) {
          ext.splice(i, 1);
          alterouExtrato = true;
        }
      }
    }
    if (alterouExtrato) persistirExtrato(contaId, ext);
    sincronizar();
    return true;
  }

  function atualizarCotacoesRV(contaId, mapaCotacoes) {
    if (!contaId || !mapaCotacoes || typeof mapaCotacoes !== 'object') return false;
    const lista = renda(contaId, 'rendaVariavel');
    let alterou = false;
    lista.forEach(function (ativo) {
      const tk = String(ativo && ativo.ticker || '').trim().toUpperCase();
      const info = tk ? mapaCotacoes[tk] : null;
      const preco = Number(info && info.price);
      if (!Number.isFinite(preco) || preco <= 0) return;
      const q = Number(ativo.quantidade) || 0;
      ativo.cotacaoAtual = preco;
      ativo.valorAtual = q > 0 ? Number((q * preco).toFixed(2)) : preco;
      ativo.cotacaoAtualizadaEm = (info && info.fetchedAt) || new Date().toISOString();
      if (info && info.source) ativo.cotacaoFonte = String(info.source);
      alterou = true;
    });
    if (alterou) sincronizar();
    return alterou;
  }

  window.MotorContas = Object.freeze({
    listar: colecao,
    ativas: ativas,
    obter: porId,
    salvar: salvarConta,
    excluir: excluirConta,
    arquivar: function (id) { return arquivar(id, true); },
    reativar: function (id) { return arquivar(id, false); },
    extrato: extrato,
    excluirMovimentoExtrato: excluirMovimentoExtrato,
    saldoLivreCents: saldoLivreCents,
    registrarEconomia: registrarEconomia,
    transferir: transferir,
    resgatarParaApp: resgatarParaApp,
    comprarAtivo: comprarAtivo,
    venderAtivo: venderAtivo,
    aplicarRendaFixa: aplicarRendaFixa,
    resgatarRendaFixa: resgatarRendaFixa,
    atualizarCotacoesRV: atualizarCotacoesRV,
    rendaFixa: function (id) { return renda(id, 'rendaFixa'); },
    rendaVariavel: function (id) { return renda(id, 'rendaVariavel'); },
    salvarRendaFixa: function (contaId, registro, registroId) { return salvarInvestimento(contaId, 'rendaFixa', registro, registroId, 'rf-'); },
    excluirRendaFixa: function (contaId, registroId) { return excluirInvestimento(contaId, 'rendaFixa', registroId); },
    salvarRendaVariavel: function (contaId, registro, registroId) { return salvarInvestimento(contaId, 'rendaVariavel', registro, registroId, 'rv-'); },
    excluirRendaVariavel: function (contaId, registroId) { return excluirInvestimento(contaId, 'rendaVariavel', registroId); }
  });
})();

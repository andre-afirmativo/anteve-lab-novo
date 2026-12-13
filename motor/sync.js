/* MOTOR DE SINCRONIZAÇÃO — cache local demonstrativo, sem requisições externas. */
(function () {
  'use strict';
  const CHAVE = 'anteve-lab-motor-sync-v1';
  const ENDPOINT_PREPARADO = '/api/v49/';
  let temporizador = null;
  let status = 'ocioso';
  let ultimaGravacao = null;
  let pendente = false;
  let erro = '';

  function avisar(novoStatus) {
    status = novoStatus;
    document.dispatchEvent(new CustomEvent('motor-sync-estado', {
      detail: { estado: status, pendente: pendente, ultimaGravacao: ultimaGravacao, erro: erro }
    }));
  }

  function dados() {
    return window.DADOS_FICTICIOS && typeof window.DADOS_FICTICIOS === 'object'
      ? window.DADOS_FICTICIOS : null;
  }

  function salvarAgora() {
    if (temporizador !== null) {
      window.clearTimeout(temporizador);
      temporizador = null;
    }
    const fonte = dados();
    if (!fonte) { pendente = false; avisar('ocioso'); return false; }
    pendente = true;
    erro = '';
    avisar('salvando');
    try {
      const pacote = { versao: 1, atualizadoEm: new Date().toISOString(), dados: JSON.parse(JSON.stringify(fonte)) };
      window.localStorage.setItem(CHAVE, JSON.stringify(pacote));
      ultimaGravacao = pacote.atualizadoEm;
      pendente = false;
      avisar('salvo');
      return true;
    } catch (falha) {
      erro = 'Não foi possível gravar o cache local.';
      pendente = false;
      avisar('ocioso');
      return false;
    }
  }

  function agendar() {
    if (temporizador !== null) window.clearTimeout(temporizador);
    pendente = true;
    avisar('ocioso');
    temporizador = window.setTimeout(function () {
      temporizador = null;
      salvarAgora();
    }, 1500);
    return true;
  }

  function restaurar() {
    try {
      const bruto = window.localStorage.getItem(CHAVE);
      if (!bruto) return false;
      const pacote = JSON.parse(bruto);
      if (!pacote || pacote.versao !== 1 || !pacote.dados || typeof pacote.dados !== 'object') return false;
      const destino = dados();
      if (!destino) return false;
      Object.keys(pacote.dados).forEach(function (chave) {
        destino[chave] = pacote.dados[chave];
      });
      ultimaGravacao = pacote.atualizadoEm || null;
      pendente = false;
      avisar('salvo');
      return true;
    } catch (falha) {
      erro = 'O cache local não pôde ser restaurado.';
      avisar('ocioso');
      return false;
    }
  }

  function cancelar() {
    if (temporizador !== null) window.clearTimeout(temporizador);
    temporizador = null;
    pendente = false;
    avisar('ocioso');
  }

  function limpar() {
    cancelar();
    try { window.localStorage.removeItem(CHAVE); return true; }
    catch (falha) { erro = 'Não foi possível limpar o cache local.'; avisar('ocioso'); return false; }
  }

  function obterEstado() {
    return Object.freeze({
      estado: status,
      pendente: pendente,
      ultimaGravacao: ultimaGravacao,
      erro: erro,
      endpointPreparado: ENDPOINT_PREPARADO,
      conectado: false
    });
  }

  window.MotorSync = Object.freeze({
    agendar: agendar,
    salvarAgora: salvarAgora,
    restaurar: restaurar,
    cancelar: cancelar,
    limpar: limpar,
    obterEstado: obterEstado,
    endpoint: ENDPOINT_PREPARADO
  });

  if (window.DADOS_FICTICIOS) restaurar();
})();

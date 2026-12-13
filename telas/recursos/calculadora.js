/* SUBTELA: CALCULADORA — operações básicas. */
(function () {
  let tela = null;
  let estado = { atual: '0', anterior: null, operador: null, limparProximo: false };

  function numeroAtual() {
    return Number(String(estado.atual).replace(',', '.'));
  }

  function exibirResultado(valor) {
    if (!Number.isFinite(valor)) {
      estado.atual = 'Erro';
      estado.anterior = null;
      estado.operador = null;
      estado.limparProximo = true;
      return;
    }
    estado.atual = String(Number(valor.toFixed(8))).replace('.', ',');
    estado.limparProximo = true;
  }

  function calcular() {
    if (estado.anterior === null || !estado.operador) return;
    const a = estado.anterior;
    const b = numeroAtual();
    let resultado;
    if (estado.operador === '+') resultado = a + b;
    if (estado.operador === '−') resultado = a - b;
    if (estado.operador === '×') resultado = a * b;
    if (estado.operador === '÷') resultado = b === 0 ? NaN : a / b;
    exibirResultado(resultado);
    estado.anterior = null;
    estado.operador = null;
  }

  function render() {
    const teclas = [
      ['7', '8', '9', '÷'],
      ['4', '5', '6', '×'],
      ['1', '2', '3', '−'],
      ['C', '0', ',', '+']
    ];
    tela.corpo.innerHTML = '<section class="rf">'
      + '<p class="rf__apoio">Faça operações matemáticas básicas.</p>'
      + '<div class="rf__calculadora">'
      + '<div class="rf__calc-visor"><output aria-live="polite" aria-atomic="true">' + estado.atual + '</output></div>'
      + '<div class="rf__calc-grade">'
      + teclas.map(function (linha) {
        return linha.map(function (tecla) {
          const classe = tecla === 'C' ? ' rf__calc-tecla--acao' : (['+', '−', '×', '÷'].indexOf(tecla) >= 0 ? ' rf__calc-tecla--operador' : '');
          return '<button type="button" class="rf__calc-tecla' + classe + '" data-calc="' + tecla + '">' + tecla + '</button>';
        }).join('');
      }).join('')
      + '<button type="button" class="rf__calc-tecla rf__calc-tecla--igual" data-calc="=">=</button>'
      + '</div></div></section>';
  }

  function obterTela() {
    if (!tela) {
      tela = window.TelaCheia.criar('recurso-calculadora', 'Calculadora');
      tela.corpo.addEventListener('click', function (evento) {
        const botao = evento.target.closest('[data-calc]');
        if (!botao) return;
        const tecla = botao.getAttribute('data-calc');

        if (tecla === 'C') {
          estado = { atual: '0', anterior: null, operador: null, limparProximo: false };
        } else if (tecla === ',') {
          if (estado.limparProximo || estado.atual === 'Erro') estado.atual = '0';
          if (estado.atual.indexOf(',') < 0) estado.atual += ',';
          estado.limparProximo = false;
        } else if (/^\d$/.test(tecla)) {
          if (estado.atual === 'Erro' || estado.limparProximo) estado.atual = tecla;
          else if (estado.atual.length < 14) estado.atual = estado.atual === '0' ? tecla : estado.atual + tecla;
          estado.limparProximo = false;
        } else if (tecla === '=') {
          calcular();
        } else if (['+', '−', '×', '÷'].indexOf(tecla) >= 0) {
          if (estado.atual === 'Erro') estado = { atual: '0', anterior: null, operador: null, limparProximo: false };
          if (estado.operador && !estado.limparProximo) calcular();
          estado.anterior = numeroAtual();
          estado.operador = tecla;
          estado.limparProximo = true;
        }
        render();
      });
    }
    return tela;
  }

  function abrir() {
    estado = { atual: '0', anterior: null, operador: null, limparProximo: false };
    obterTela();
    render();
    tela.abrir();
  }

  window.SubtelaCalculadora = { abrir: abrir };
})();
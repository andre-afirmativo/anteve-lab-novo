/* ==========================================================================
   TELA: MEU MÊS
   Miolo isolado: resumos, gráfico, seleção semanal/mensal e movimentações.
   ========================================================================== */
(function () {
  const DADOS = window.DADOS_FICTICIOS || { meses: [] };
  const MOEDA = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const CABECALHO_MES = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
  const FERIADOS_FICTICIOS = { '12': { dia: 25, nome: 'Natal' } };
  const estado = { data: new Date(), visao: 'mes', modoCabecalho: 'mes', container: null, limiteMovimentacoes: 10 };

  function escapar(valor) {
    return String(valor).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function dataLocal(iso) {
    const p = String(iso).split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2]);
  }
  function dataISO(data) {
    return [data.getFullYear(), String(data.getMonth() + 1).padStart(2, '0'), String(data.getDate()).padStart(2, '0')].join('-');
  }
  function inicioDaSemana(data) {
    const d = new Date(data.getFullYear(), data.getMonth(), data.getDate());
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return d;
  }
  function mesFicticio(data) {
    return (DADOS.meses || []).find(function (m) { return m.ano === data.getFullYear() && m.mes === data.getMonth() + 1; }) || null;
  }
  function formatarData(data, opcoes) {
    return data.toLocaleDateString('pt-BR', opcoes || { day: '2-digit', month: 'short' }).replace('.', '');
  }
  function formatarValor(valor) {
    const n = Number(valor) || 0;
    return n < 0 ? '− ' + MOEDA.format(Math.abs(n)) : n > 0 ? '+ ' + MOEDA.format(n) : MOEDA.format(0);
  }
  function rotuloPeriodo() {
    if (estado.visao === 'dia') return formatarData(estado.data, { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
    if (estado.visao === 'semana') {
      const inicio = inicioDaSemana(estado.data), fim = new Date(inicio);
      fim.setDate(fim.getDate() + 6);
      return formatarData(inicio) + ' a ' + formatarData(fim) + ' de ' + fim.getFullYear();
    }
    return estado.data.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  }
  function movimentacoesDoPeriodo() {
    const mes = mesFicticio(estado.data);
    if (!mes) return [];
    const todas = mes.movimentacoes || [];
    if (estado.visao === 'dia') {
      const selecionada = dataISO(estado.data);
      return todas.filter(function (item) { return item.data === selecionada; });
    }
    if (estado.visao === 'semana') {
      const inicio = inicioDaSemana(estado.data), fim = new Date(inicio);
      fim.setDate(fim.getDate() + 6);
      const a = dataISO(inicio), b = dataISO(fim);
      return todas.filter(function (item) { return item.data >= a && item.data <= b; });
    }
    return todas.slice();
  }
  function resumoMensal() {
    const mes = mesFicticio(estado.data);
    return mes ? mes.resumo : { inicial: 0, saldo: 0, previsto: 0 };
  }
  function desenharGrafico() {
    const mes = mesFicticio(estado.data), pontos = mes && mes.serieSaldo ? mes.serieSaldo : [];
    if (pontos.length < 2) return '<p class="mm__sem-dados">Sem série fictícia disponível para este mês.</p>';
    const valores = pontos.map(function (p) { return p.saldo; });
    const min = Math.min.apply(null, valores), max = Math.max.apply(null, valores), amplitude = max - min || 1;
    const coords = pontos.map(function (p, i) {
      return { x: 12 + i / (pontos.length - 1) * 296, y: 110 - (p.saldo - min) / amplitude * 88, data: p.data };
    });
    const path = coords.map(function (p, i) { return (i ? 'L ' : 'M ') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); }).join(' ');
    const circles = coords.map(function (p) {
      return '<circle class="mm__grafico-ponto' + (p.data === dataISO(estado.data) ? ' mm__grafico-ponto--ativo' : '') + '" cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="3"></circle>';
    }).join('');
    return '<svg class="mm__grafico-svg" viewBox="0 0 320 126" role="img" aria-label="Curva fictícia de evolução do saldo">'
      + '<line class="mm__grafico-grade" x1="0" y1="16" x2="320" y2="16"></line>'
      + '<line class="mm__grafico-grade" x1="0" y1="63" x2="320" y2="63"></line>'
      + '<line class="mm__grafico-grade" x1="0" y1="110" x2="320" y2="110"></line>'
      + '<path class="mm__grafico-linha" d="' + path + '"></path>' + circles + '</svg>';
  }
  function desenharSemana() {
    const inicio = inicioDaSemana(estado.data), dias = [];
    for (let i = 0; i < 7; i += 1) {
      const dia = new Date(inicio);
      dia.setDate(inicio.getDate() + i);
      const iso = dataISO(dia), ativo = iso === dataISO(estado.data);
      dias.push('<button type="button" class="mm__dia' + (ativo ? ' mm__dia--ativo' : '') + '" data-mm-dia="' + iso + '" aria-pressed="' + ativo + '">'
        + '<span class="mm__dia-nome">' + DIAS[dia.getDay()] + '</span><span class="mm__dia-numero">' + String(dia.getDate()).padStart(2, '0') + '</span></button>');
    }
    return '<div class="mm__semana"><button type="button" class="mm__semana-nav" data-mm-deslocamento="-7" aria-label="Semana anterior">‹</button>'
      + '<div class="mm__dias">' + dias.join('') + '</div><button type="button" class="mm__semana-nav" data-mm-deslocamento="7" aria-label="Próxima semana">›</button></div>';
  }
  function desenharCalendarioMensal() {
    const ano = estado.data.getFullYear(), mes = estado.data.getMonth();
    const primeiro = new Date(ano, mes, 1), total = new Date(ano, mes + 1, 0).getDate();
    const deslocamento = (primeiro.getDay() + 6) % 7;
    const celulas = [];
    CABECALHO_MES.forEach(function (dia) { celulas.push('<span class="mm__cal-semana-dia" aria-hidden="true">' + dia + '</span>'); });
    for (let i = 0; i < deslocamento; i += 1) celulas.push('<span class="mm__cal-vazio" aria-hidden="true"></span>');
    for (let dia = 1; dia <= total; dia += 1) {
      const data = new Date(ano, mes, dia), iso = dataISO(data), ativo = iso === dataISO(estado.data);
      celulas.push('<button type="button" class="mm__cal-dia' + (ativo ? ' mm__cal-dia--ativo' : '') + '" data-mm-cal-dia="' + iso + '" aria-pressed="' + ativo + '" aria-label="' + dia + ' de ' + data.toLocaleDateString('pt-BR', { month: 'long' }) + '">' + dia + '</button>');
    }
    const sobras = (7 - (celulas.length % 7)) % 7;
    for (let i = 0; i < sobras; i += 1) celulas.push('<span class="mm__cal-vazio" aria-hidden="true"></span>');
    const feriado = FERIADOS_FICTICIOS[String(mes + 1)];
    const linhaFeriado = feriado
      ? String(feriado.dia).padStart(2, '0') + '/' + String(mes + 1).padStart(2, '0') + ' · ' + feriado.nome
      : 'Nenhum feriado fictício cadastrado neste mês';
    return '<section class="mm__calendario-mensal" aria-label="Calendário mensal">'
      + '<div class="mm__cal-titulo"><h2>' + estado.data.toLocaleDateString('pt-BR', { month: 'long' }) + '</h2><span>' + ano + '</span></div>'
      + '<div class="mm__grade-mes">' + celulas.join('') + '</div>'
      + '<p class="mm__feriado">' + escapar(linhaFeriado) + '</p></section>';
  }
  function desenharMovimentacoes() {
    const itens = movimentacoesDoPeriodo().slice().sort(function (a, b) {
      return a.data !== b.data ? b.data.localeCompare(a.data) : String(b.id).localeCompare(String(a.id));
    });
    if (!itens.length) return '<li class="mm__vazio">Nenhuma movimentação fictícia neste período.</li>';
    const visiveis = itens.slice(0, estado.limiteMovimentacoes);
    const linhas = visiveis.map(function (item) {
      const data = dataLocal(item.data), tipo = item.tipo === 'entrada' ? 'entrada' : 'saida';
      return '<li class="mm__movimento"><button type="button" class="mm__movimento-acionavel" data-mm-movimento="' + escapar(item.id) + '" aria-label="Ver detalhes de ' + escapar(item.nome) + '">'
        + '<span class="mm__movimento-info"><strong>' + escapar(item.nome) + '</strong>'
        + '<span>' + escapar(formatarData(data)) + ' · ' + escapar(item.categoria || 'Outros') + '</span></span>'
        + '<strong class="mm__movimento-valor" data-tipo="' + tipo + '">' + escapar(formatarValor(item.valor)) + '</strong></button></li>';
    }).join('');
    const mais = itens.length > estado.limiteMovimentacoes
      ? '<li class="mm__mais-linha"><button type="button" class="mm__mostrar-mais" data-mm-mais>Mostrar mais movimentações</button></li>'
      : '';
    return linhas + mais;
  }
  function somarPeriodo() {
    return movimentacoesDoPeriodo().reduce(function (total, item) {
      total.entradas += item.valor > 0 ? item.valor : 0;
      total.resultado += item.valor;
      return total;
    }, { entradas: 0, resultado: 0 });
  }
  function desenhar() {
    const resumo = resumoMensal(), totais = somarPeriodo();
    return '<section class="meu-mes" aria-label="Meu Mês">'
      + '<div class="mm__resumo" aria-label="Resumo de saldos">'
      + '<article class="mm__saldo"><span>Inicial</span><strong>' + MOEDA.format(resumo.inicial) + '</strong></article>'
      + '<article class="mm__saldo"><span>Saldo</span><strong>' + MOEDA.format(resumo.saldo) + '</strong></article>'
      + '<article class="mm__saldo"><span>Previsto</span><strong>' + MOEDA.format(resumo.previsto) + '</strong></article></div>'
      + '<section class="mm__grafico" aria-label="Evolução do saldo">' + desenharGrafico() + '</section>'
      + '<section class="mm__calendario" aria-label="Dias da semana">' + desenharSemana() + '</section>'
      + '<nav class="mm__visoes" aria-label="Visão das movimentações">'
      + '<button type="button" data-mm-visao="dia" class="' + (estado.visao === 'dia' ? 'mm__visao--ativa' : '') + '">Dia</button>'
      + '<button type="button" data-mm-visao="semana" class="' + (estado.visao === 'semana' ? 'mm__visao--ativa' : '') + '">Semana</button>'
      + '<button type="button" data-mm-visao="mes" class="' + (estado.visao === 'mes' ? 'mm__visao--ativa' : '') + '">Mês</button></nav>'
      + '<section class="mm__periodo" aria-label="Resumo do período"><div class="mm__periodo-titulo">Resumo do período <span>' + escapar(rotuloPeriodo()) + '</span></div>'
      + '<div class="mm__metricas"><article class="mm__metrica"><span>Entradas</span><strong>' + MOEDA.format(totais.entradas) + '</strong></article>'
      + '<article class="mm__metrica"><span>Resultado</span><strong>' + formatarValor(totais.resultado) + '</strong></article></div></section>'
      + desenharCalendarioMensal()
      + '<section class="mm__movimentacoes" aria-label="Movimentações do período">'
      + '<div class="mm__movimentacoes-cabecalho"><h2>Movimentações diárias do mês</h2><button type="button" class="mm__atividades" data-mm-atividades>Atividades</button></div>'
      + '<p class="mm__atividades-aviso" data-mm-atividades-aviso role="status" aria-live="polite"></p>'
      + '<ul class="mm__lista">' + desenharMovimentacoes() + '</ul></section></section>';
  }
  function renderizar(container) {
    if (!container) return false;
    if (estado.container !== container) { estado.container = container; container.addEventListener('click', aoClicar); }
    container.innerHTML = desenhar();
    return true;
  }
  function aoClicar(evento) {
    const movimento = evento.target.closest('[data-mm-movimento]');
    if (movimento && estado.container.contains(movimento)) {
      if (window.DetalhesLancamento) window.DetalhesLancamento.abrir(movimento.dataset.mmMovimento);
      return;
    }
    const mostrarMais = evento.target.closest('[data-mm-mais]');
    if (mostrarMais && estado.container.contains(mostrarMais)) {
      estado.limiteMovimentacoes += 10;
      renderizar(estado.container);
      return;
    }
    const atividades = evento.target.closest('[data-mm-atividades]');
    if (atividades && estado.container.contains(atividades)) {
      const aviso = estado.container.querySelector('[data-mm-atividades-aviso]');
      if (aviso) aviso.textContent = 'Em breve';
      return;
    }
    const botaoVisao = evento.target.closest('[data-mm-visao]');
    if (botaoVisao && estado.container.contains(botaoVisao)) { estado.visao = botaoVisao.dataset.mmVisao; estado.limiteMovimentacoes = 10; renderizar(estado.container); return; }
    const botaoCalendario = evento.target.closest('[data-mm-cal-dia]');
    if (botaoCalendario && estado.container.contains(botaoCalendario)) {
      estado.data = dataLocal(botaoCalendario.dataset.mmCalDia);
      estado.visao = 'dia';
      estado.limiteMovimentacoes = 10;
      renderizar(estado.container);
      return;
    }
    const botaoDia = evento.target.closest('[data-mm-dia]');
    if (botaoDia && estado.container.contains(botaoDia)) { estado.data = dataLocal(botaoDia.dataset.mmDia); estado.limiteMovimentacoes = 10; renderizar(estado.container); return; }
    const deslocamento = evento.target.closest('[data-mm-deslocamento]');
    if (deslocamento && estado.container.contains(deslocamento)) {
      const novaData = new Date(estado.data);
      novaData.setDate(novaData.getDate() + Number(deslocamento.dataset.mmDeslocamento));
      estado.data = novaData; estado.limiteMovimentacoes = 10; renderizar(estado.container);
    }
  }
  document.addEventListener('periodo-alterado', function (evento) {
    if (!evento.detail || !evento.detail.data) return;
    const novaData = evento.detail.data instanceof Date ? new Date(evento.detail.data) : dataLocal(evento.detail.data);
    if (Number.isNaN(novaData.getTime())) return;
    estado.data = novaData;
    estado.limiteMovimentacoes = 10;
    estado.modoCabecalho = evento.detail.modo || 'mes';
    if (estado.modoCabecalho === 'dia') estado.visao = 'dia';
    else estado.visao = 'mes';
    if (estado.container && estado.container.querySelector('.meu-mes')) renderizar(estado.container);
  });
  window.MeuMes = {
    render: renderizar,
    atualizar: function (data) {
      if (data) estado.data = dataLocal(data);
      estado.visao = 'mes';
      estado.limiteMovimentacoes = 10;
      if (estado.container) renderizar(estado.container);
      return true;
    },
    dataSelecionada: function () { return dataISO(estado.data); }
  };
})();

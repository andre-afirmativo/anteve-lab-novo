/* ==========================================================================
   TELA: MEU MÊS
   Renderiza somente o conteúdo recebido dentro de #app-main.
   ========================================================================== */

(function () {
  const DADOS = window.DADOS_FICTICIOS || { meses: [] };
  const MOEDA = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
  const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

  const estado = {
    data: new Date(),
    visao: 'mes',
    modoCabecalho: 'mes',
    container: null
  };

  function escapar(valor) {
    return String(valor).replace(/[&<>"']/g, function (caractere) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[caractere];
    });
  }

  function dataLocal(iso) {
    const partes = String(iso).split('-').map(Number);
    return new Date(partes[0], partes[1] - 1, partes[2]);
  }

  function dataISO(data) {
    return [
      data.getFullYear(),
      String(data.getMonth() + 1).padStart(2, '0'),
      String(data.getDate()).padStart(2, '0')
    ].join('-');
  }

  function inicioDaSemana(data) {
    const inicio = new Date(data.getFullYear(), data.getMonth(), data.getDate());
    inicio.setDate(inicio.getDate() - ((inicio.getDay() + 6) % 7));
    return inicio;
  }

  function mesFicticio(data) {
    return (DADOS.meses || []).find(function (mes) {
      return mes.ano === data.getFullYear() && mes.mes === data.getMonth() + 1;
    }) || null;
  }

  function formatarMoeda(valor) {
    const numero = Number(valor) || 0;
    if (numero < 0) return '− ' + MOEDA.format(Math.abs(numero));
    if (numero > 0) return '+ ' + MOEDA.format(numero);
    return MOEDA.format(0);
  }

  function formatarData(data, opcoes) {
    return data.toLocaleDateString('pt-BR', opcoes || {
      day: '2-digit',
      month: 'short'
    }).replace('.', '');
  }

  function rotuloPeriodo() {
    if (estado.visao === 'dia') {
      return formatarData(estado.data, {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      });
    }

    if (estado.visao === 'semana') {
      const inicio = inicioDaSemana(estado.data);
      const fim = new Date(inicio);
      fim.setDate(fim.getDate() + 6);
      return formatarData(inicio) + ' a ' + formatarData(fim) + ' de ' + fim.getFullYear();
    }

    return estado.data.toLocaleDateString('pt-BR', {
      month: 'long',
      year: 'numeric'
    });
  }

  function movimentacoesDoPeriodo() {
    const mes = mesFicticio(estado.data);
    if (!mes) return [];

    const todas = mes.movimentacoes || [];
    if (estado.visao === 'dia') {
      const selecionada = dataISO(estado.data);
      return todas.filter(function (item) {
        return item.data === selecionada;
      });
    }

    if (estado.visao === 'semana') {
      const inicio = inicioDaSemana(estado.data);
      const fim = new Date(inicio);
      fim.setDate(fim.getDate() + 6);
      const inicioISO = dataISO(inicio);
      const fimISO = dataISO(fim);
      return todas.filter(function (item) {
        return item.data >= inicioISO && item.data <= fimISO;
      });
    }

    return todas.slice();
  }

  function resumoMensal() {
    const mes = mesFicticio(estado.data);
    return mes ? mes.resumo : { inicial: 0, saldo: 0, previsto: 0 };
  }

  function desenharGrafico() {
    const mes = mesFicticio(estado.data);
    const pontos = mes && mes.serieSaldo ? mes.serieSaldo : [];

    if (pontos.length < 2) {
      return '<p class="mm__sem-dados">Sem série fictícia disponível para este mês.</p>';
    }

    const largura = 320;
    const altura = 126;
    const margemX = 12;
    const margemY = 16;
    const valores = pontos.map(function (ponto) {
      return ponto.saldo;
    });
    const minimo = Math.min.apply(null, valores);
    const maximo = Math.max.apply(null, valores);
    const amplitude = maximo - minimo || 1;

    const coordenadas = pontos.map(function (ponto, indice) {
      return {
        x: margemX + (indice / (pontos.length - 1)) * (largura - margemX * 2),
        y: altura - margemY - ((ponto.saldo - minimo) / amplitude) * (altura - margemY * 2),
        data: ponto.data
      };
    });

    let caminho = 'M ' + coordenadas[0].x.toFixed(1) + ' ' + coordenadas[0].y.toFixed(1);
    for (let i = 0; i < coordenadas.length - 1; i += 1) {
      const anterior = coordenadas[Math.max(0, i - 1)];
      const atual = coordenadas[i];
      const proximo = coordenadas[i + 1];
      const seguinte = coordenadas[Math.min(coordenadas.length - 1, i + 2)];
      const controle1X = atual.x + (proximo.x - anterior.x) / 6;
      const controle1Y = atual.y + (proximo.y - anterior.y) / 6;
      const controle2X = proximo.x - (seguinte.x - atual.x) / 6;
      const controle2Y = proximo.y - (seguinte.y - atual.y) / 6;
      caminho += ' C '
        + controle1X.toFixed(1) + ' ' + controle1Y.toFixed(1) + ' '
        + controle2X.toFixed(1) + ' ' + controle2Y.toFixed(1) + ' '
        + proximo.x.toFixed(1) + ' ' + proximo.y.toFixed(1);
    }

    const circulos = coordenadas.map(function (ponto) {
      const ativo = ponto.data === dataISO(estado.data) ? ' mm__grafico-ponto--ativo' : '';
      return '<circle class="mm__grafico-ponto' + ativo + '" cx="' + ponto.x.toFixed(1)
        + '" cy="' + ponto.y.toFixed(1) + '" r="3.2"></circle>';
    }).join('');

    return ''
      + '<svg class="mm__grafico-svg" viewBox="0 0 ' + largura + ' ' + altura
      + '" role="img" aria-label="Curva fictícia de evolução do saldo no mês">'
      + '<line class="mm__grafico-grade" x1="0" y1="16" x2="' + largura + '" y2="16"></line>'
      + '<line class="mm__grafico-grade" x1="0" y1="63" x2="' + largura + '" y2="63"></line>'
      + '<line class="mm__grafico-grade" x1="0" y1="110" x2="' + largura + '" y2="110"></line>'
      + '<path class="mm__grafico-linha" d="' + caminho + '"></path>'
      + circulos
      + '</svg>'
      + '<div class="mm__grafico-legenda"><span>01</span><span>12</span><span>31</span></div>';
  }

  function desenharSemana() {
    const inicio = inicioDaSemana(estado.data);
    const dias = [];

    for (let i = 0; i < 7; i += 1) {
      const dia = new Date(inicio);
      dia.setDate(inicio.getDate() + i);
      const iso = dataISO(dia);
      const ativo = iso === dataISO(estado.data);
      dias.push(
        '<button type="button" class="mm__dia' + (ativo ? ' mm__dia--ativo' : '')
        + '" data-mm-dia="' + iso + '" aria-pressed="' + (ativo ? 'true' : 'false')
        + '" aria-label="' + escapar(dia.toLocaleDateString('pt-BR', {
          weekday: 'long',
          day: '2-digit',
          month: 'long'
        })) + '">'
        + '<span class="mm__dia-nome">' + DIAS[dia.getDay()] + '</span>'
        + '<span class="mm__dia-numero">' + String(dia.getDate()).padStart(2, '0') + '</span>'
        + '</button>'
      );
    }

    return ''
      + '<div class="mm__semana">'
      + '<button type="button" class="mm__semana-nav" data-mm-deslocamento="-7" aria-label="Semana anterior">‹</button>'
      + '<div class="mm__dias">' + dias.join('') + '</div>'
      + '<button type="button" class="mm__semana-nav" data-mm-deslocamento="7" aria-label="Próxima semana">›</button>'
      + '</div>';
  }

  function desenharMovimentacoes() {
    const itens = movimentacoesDoPeriodo().sort(function (a, b) {
      if (a.data !== b.data) return b.data.localeCompare(a.data);
      return b.id.localeCompare(a.id);
    });

    if (!itens.length) {
      return '<li class="mm__vazio">Nenhuma movimentação fictícia neste período.</li>';
    }

    return itens.map(function (item) {
      const data = dataLocal(item.data);
      const tipo = item.tipo === 'entrada' ? 'entrada' : 'saida';
      return ''
        + '<li class="mm__movimento">'
        + '<div class="mm__movimento-info">'
        + '<strong>' + escapar(item.nome) + '</strong>'
        + '<span>' + escapar(formatarData(data)) + ' · ' + escapar(item.categoria) + '</span>'
        + '</div>'
        + '<strong class="mm__movimento-valor" data-tipo="' + tipo + '">'
        + escapar(formatarMoeda(item.valor))
        + '</strong>'
        + '</li>';
    }).join('');
  }

  function somarPeriodo() {
    const itens = movimentacoesDoPeriodo();
    return itens.reduce(function (total, item) {
      total.entradas += item.valor > 0 ? item.valor : 0;
      total.resultado += item.valor;
      return total;
    }, { entradas: 0, resultado: 0 });
  }

  function desenhar() {
    const resumo = resumoMensal();
    const totais = somarPeriodo();

    return ''
      + '<section class="meu-mes" aria-label="Meu Mês">'
      + '<div class="mm__resumo" aria-label="Resumo de saldos">'
      + '<article class="mm__saldo"><span>Inicial</span><strong>' + MOEDA.format(resumo.inicial) + '</strong></article>'
      + '<article class="mm__saldo"><span>Saldo</span><strong>' + MOEDA.format(resumo.saldo) + '</strong></article>'
      + '<article class="mm__saldo"><span>Previsto</span><strong>' + MOEDA.format(resumo.previsto) + '</strong></article>'
      + '</div>'

      + '<section class="mm__grafico" aria-label="Evolução do saldo">'
      + '<div class="mm__secao-cabecalho"><h2>Saldo ao longo do mês</h2></div>'
      + desenharGrafico()
      + '</section>'

      + '<section class="mm__calendario" aria-label="Dias da semana">'
      + desenharSemana()
      + '</section>'

      + '<nav class="mm__visoes" aria-label="Visão das movimentações">'
      + '<button type="button" data-mm-visao="dia" class="' + (estado.visao === 'dia' ? 'mm__visao--ativa' : '') + '">Dia</button>'
      + '<button type="button" data-mm-visao="semana" class="' + (estado.visao === 'semana' ? 'mm__visao--ativa' : '') + '">Semana</button>'
      + '<button type="button" data-mm-visao="mes" class="' + (estado.visao === 'mes' ? 'mm__visao--ativa' : '') + '">Mês</button>'
      + '</nav>'

      + '<section class="mm__periodo" aria-label="Resumo do período">'
      + '<div class="mm__periodo-titulo">Resumo do período <span>' + escapar(rotuloPeriodo()) + '</span></div>'
      + '<div class="mm__metricas">'
      + '<article class="mm__metrica"><span>Entradas</span><strong>' + MOEDA.format(totais.entradas) + '</strong></article>'
      + '<article class="mm__metrica"><span>Resultado</span><strong>' + formatarMoeda(totais.resultado) + '</strong></article>'
      + '</div>'
      + '</section>'

      + '<section class="mm__movimentacoes" aria-label="Movimentações do período">'
      + '<div class="mm__secao-cabecalho"><h2>Movimentações</h2><span>' + movimentacoesDoPeriodo().length + '</span></div>'
      + '<ul class="mm__lista">' + desenharMovimentacoes() + '</ul>'
      + '</section>'
      + '</section>';
  }

  function renderizar(container) {
    if (!container) return false;

    if (estado.container !== container) {
      estado.container = container;
      container.addEventListener('click', aoClicar);
    }

    container.innerHTML = desenhar();
    return true;
  }

  function aoClicar(evento) {
    const botaoVisao = evento.target.closest('[data-mm-visao]');
    if (botaoVisao && estado.container.contains(botaoVisao)) {
      estado.visao = botaoVisao.getAttribute('data-mm-visao');
      renderizar(estado.container);
      return;
    }

    const botaoDia = evento.target.closest('[data-mm-dia]');
    if (botaoDia && estado.container.contains(botaoDia)) {
      estado.data = dataLocal(botaoDia.getAttribute('data-mm-dia'));
      renderizar(estado.container);
      return;
    }

    const deslocamento = evento.target.closest('[data-mm-deslocamento]');
    if (deslocamento && estado.container.contains(deslocamento)) {
      const novaData = new Date(estado.data);
      novaData.setDate(novaData.getDate() + Number(deslocamento.getAttribute('data-mm-deslocamento')));
      estado.data = novaData;
      renderizar(estado.container);
    }
  }

  document.addEventListener('periodo-alterado', function (evento) {
    if (!evento.detail || !evento.detail.data) return;

    const novaData = evento.detail.data instanceof Date
      ? new Date(evento.detail.data)
      : dataLocal(evento.detail.data);

    if (Number.isNaN(novaData.getTime())) return;

    estado.data = novaData;
    estado.modoCabecalho = evento.detail.modo || 'mes';

    if (estado.modoCabecalho === 'dia') estado.visao = 'dia';
    else if (estado.modoCabecalho === 'mes') estado.visao = 'mes';
    else if (estado.modoCabecalho === 'ano') estado.visao = 'mes';

    if (estado.container && estado.container.querySelector('.meu-mes')) {
      renderizar(estado.container);
    }
  });

  window.MeuMes = {
    render: renderizar
  };
})();

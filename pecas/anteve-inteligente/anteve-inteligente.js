/* ==========================================================================
   PEÇA: ANTEVÊ INTELIGENTE
   Consultas reais ao motor financeiro • Registro por texto/voz • Microfone real
   ========================================================================== */

(function () {
  const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

  const IC = {
    carteira: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/></svg>',
    tendencia: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>',
    calendario: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    barras: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 20h16M6 20v-6M11 20V9M16 20V4"/></svg>',
    seta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    mais: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg>',
    enviar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M21 3L3 10.5l7 2.5 2.5 7L21 3z"/><path d="M10 13l4-4"/></svg>'
  };

  const SUGESTOES = [
    { icone: IC.carteira, texto: 'Quero registrar uma compra', acao: 'dica-compra' },
    { icone: IC.tendencia, texto: 'Como está meu mês?', acao: 'mes' },
    { icone: IC.calendario, texto: 'Quais contas vencem este mês?', acao: 'contas' },
    { icone: IC.barras, texto: 'Quanto posso gastar por dia?', acao: 'diario' }
  ];

  let tela = null;
  let reconhecimento = null;
  let ouvindo = false;

  function hojeISO() {
    if (window.PeriodoApp && typeof window.PeriodoApp.dataISO === 'function') return window.PeriodoApp.dataISO();
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function adicionarDias(iso, delta) {
    const p = iso.split('-').map(Number);
    const d = new Date(p[0], p[1] - 1, p[2] + delta);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function obterMesAtual() {
    const iso = hojeISO();
    if (window.MotorPrincipal && typeof window.MotorPrincipal.obterMes === 'function') {
      return window.MotorPrincipal.obterMes(iso, false);
    }
    const p = iso.split('-').map(Number);
    const meses = (window.DADOS_FICTICIOS && window.DADOS_FICTICIOS.meses) || [];
    return meses.find(function (m) { return m.ano === p[0] && m.mes === p[1]; }) || null;
  }

  function responderMes() {
    const m = obterMesAtual();
    if (!m) return 'Ainda não encontrei movimentações para este mês.';
    const movs = m.movimentacoes || [];
    const entradas = movs.filter(function (x) { return Number(x.valor) > 0; }).reduce(function (s, x) { return s + Number(x.valor); }, 0);
    const saidas = movs.filter(function (x) { return Number(x.valor) < 0; }).reduce(function (s, x) { return s + Math.abs(Number(x.valor)); }, 0);
    const r = m.resumo || { inicial: 0, saldo: 0, previsto: 0 };
    return 'Resumo do mês:\n• Inicial: ' + moeda.format(r.inicial || 0)
      + '\n• Entradas: ' + moeda.format(entradas)
      + '\n• Saídas: ' + moeda.format(saidas)
      + '\n• Saldo atual: ' + moeda.format(r.saldo || 0)
      + '\n• Previsto: ' + moeda.format(r.previsto || 0);
  }

  function responderContas() {
    const m = obterMesAtual();
    if (!m || !Array.isArray(m.movimentacoes)) return 'Nenhuma conta prevista para este mês.';
    const iso = hojeISO();
    const futuras = m.movimentacoes
      .filter(function (x) { return Number(x.valor) < 0 && String(x.data || '') >= iso; })
      .sort(function (a, b) { return String(a.data).localeCompare(String(b.data)); })
      .slice(0, 6);
    if (!futuras.length) return 'Nenhuma conta pendente a partir de hoje neste mês.';
    return 'Próximas contas do mês:\n' + futuras.map(function (x) {
      const dia = String(x.data || '').slice(8, 10) + '/' + String(x.data || '').slice(5, 7);
      return '• ' + dia + ' — ' + (x.nome || 'Lançamento') + ': ' + moeda.format(Math.abs(Number(x.valor) || 0));
    }).join('\n');
  }

  function responderDiario() {
    const iso = hojeISO();
    const ano = Number(iso.slice(0, 4)), mes = Number(iso.slice(5, 7)), dia = Number(iso.slice(8, 10));
    const diasMes = new Date(ano, mes, 0).getDate();
    const restantes = Math.max(1, diasMes - dia + 1);
    const m = obterMesAtual();
    const previsto = m && m.resumo ? Number(m.resumo.previsto) || 0 : 0;
    const porDia = Math.max(0, previsto / restantes);
    const diarios = window.DADOS_FICTICIOS && window.DADOS_FICTICIOS.recursos && window.DADOS_FICTICIOS.recursos.diarios;
    const limite = diarios && Number(diarios.limite) > 0 ? Number(diarios.limite) : 0;
    if (limite > 0) {
      return 'Seu orçamento diário configurado é de ' + moeda.format(limite) + '/dia.\nCom o saldo previsto de ' + moeda.format(previsto) + ' para os ' + restantes + ' dias restantes, a média livre é ' + moeda.format(porDia) + '/dia.';
    }
    return 'Com o saldo previsto de ' + moeda.format(previsto) + ' e ' + restantes + ' dias restantes no mês, você pode gastar em média ' + moeda.format(porDia) + ' por dia.';
  }

  function tentarRegistrar(texto) {
    const valorMatch = texto.match(/(?:r\$\s*)?(\d+(?:[.,]\d{1,2})?)\s*(?:reais|real)?/i);
    if (!valorMatch) return null;
    const valor = Number(valorMatch[1].replace(',', '.'));
    if (!Number.isFinite(valor) || valor <= 0) return null;
    const isEntrada = /\b(recebi|ganhei|entrada|sal[aá]rio|pix recebido|renda)\b/i.test(texto);
    const isDiario = /\b(di[aá]rio|mercado|padaria|lanche|almo[cç]o|caf[eé]|uber|farm[aá]cia)\b/i.test(texto);
    const isEconomia = /\b(guardei|economia|economias|poupei|reserva)\b/i.test(texto);
    const tipo = isEntrada ? 'entrada' : isEconomia ? 'economia' : isDiario ? 'diarios' : 'saida';
    const hoje = hojeISO();
    const data = /\bontem\b/i.test(texto) ? adicionarDias(hoje, -1) : /\bamanh[aã]\b/i.test(texto) ? adicionarDias(hoje, 1) : hoje;
    let desc = texto
      .replace(/\b(registre|registra|anote|anota|lan[cç]a|lan[cç]ar|coloca|adiciona|adicionar|uma|um|de|no|na|em|hoje|ontem|amanh[aã]|reais|real|compra|gasto|gastei|paguei|recebi|ganhei|r\$)\b/gi, ' ')
      .replace(/\d+(?:[.,]\d{1,2})?/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!desc) desc = isEntrada ? 'Entrada via Antevê Inteligente' : isEconomia ? 'Economia' : 'Compra';
    desc = desc.charAt(0).toUpperCase() + desc.slice(1);
    if (window.MotorPrincipal && typeof window.MotorPrincipal.adicionarMovimentacao === 'function') {
      window.MotorPrincipal.adicionarMovimentacao({
        nome: desc,
        valor: tipo === 'entrada' ? valor : -valor,
        data: data,
        tipo: tipo === 'entrada' ? 'entrada' : 'saida',
        tipoLancamento: tipo,
        frequencia: 'unico'
      });
      const labelTipo = { entrada: 'Entrada', saida: 'Saída', diarios: 'Diários', economia: 'Economia' }[tipo] || 'Saída';
      return 'Pronto! Registrei ' + labelTipo + ' "' + desc + '" de ' + moeda.format(valor) + ' em ' + data.split('-').reverse().join('/') + '.';
    }
    return null;
  }

  function processarTexto(texto) {
    const t = String(texto || '').trim();
    if (!t) return '';
    if (/\b(como est[aá]|resumo|saldo|m[eê]s)\b/i.test(t) && !/\d/.test(t)) return responderMes();
    if (/\b(contas|vencem|vence|pagar|fatura|compromissos)\b/i.test(t) && !/\d/.test(t)) return responderContas();
    if (/\b(por dia|di[aá]rio|posso gastar)\b/i.test(t) && !/\d/.test(t)) return responderDiario();
    if (/\b(registr|anot|lan[cç]|compr|gast|pagu|receb|ganh|guard)\w*/i.test(t) && /\d/.test(t)) {
      const reg = tentarRegistrar(t);
      if (reg) return reg;
    }
    return 'Posso consultar seu mês, contas a vencer, limite por dia ou registrar lançamentos. Experimente dizer: "Registre uma compra de 25 reais no mercado hoje".';
  }

  function adicionarMsg(texto, quem) {
    const conversa = tela.corpo.querySelector('.ia__conversa');
    const m = document.createElement('div');
    m.className = 'ia__msg ia__msg--' + quem;
    m.style.whiteSpace = 'pre-line';
    m.textContent = texto;
    conversa.appendChild(m);
    tela.corpo.scrollTop = tela.corpo.scrollHeight;
  }

  function perguntar(texto, respostaFixa) {
    if (!String(texto || '').trim()) return;
    adicionarMsg(texto, 'eu');
    const resposta = respostaFixa || processarTexto(texto);
    setTimeout(function () { adicionarMsg(resposta, 'ia'); }, 220);
  }

  function alternarMicrofone(btn, input) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      adicionarMsg('Seu navegador não suporta reconhecimento de voz. Você pode digitar seu pedido no campo abaixo.', 'ia');
      return;
    }
    if (ouvindo && reconhecimento) {
      try { reconhecimento.stop(); } catch (_) {}
      return;
    }
    try {
      reconhecimento = new SR();
      reconhecimento.lang = 'pt-BR';
      reconhecimento.interimResults = false;
      reconhecimento.maxAlternatives = 1;
      reconhecimento.onstart = function () {
        ouvindo = true;
        btn.classList.add('ia__campo-btn--ouvindo');
        input.placeholder = 'Ouvindo... fale agora';
      };
      reconhecimento.onresult = function (ev) {
        const fala = ev.results && ev.results[0] && ev.results[0][0] ? ev.results[0][0].transcript : '';
        if (fala) {
          input.value = fala;
          perguntar(fala);
          input.value = '';
        }
      };
      reconhecimento.onerror = function (ev) {
        const err = ev && ev.error;
        if (err === 'not-allowed' || err === 'service-not-allowed') {
          adicionarMsg('Permissão de microfone negada. Libere o acesso ao microfone nas configurações do navegador.', 'ia');
        } else if (err !== 'aborted') {
          adicionarMsg('Não consegui ouvir. Tente falar novamente ou digite seu pedido.', 'ia');
        }
      };
      reconhecimento.onend = function () {
        ouvindo = false;
        btn.classList.remove('ia__campo-btn--ouvindo');
        input.placeholder = 'Escreva ou fale seu pedido';
      };
      reconhecimento.start();
    } catch (_) {
      ouvindo = false;
      btn.classList.remove('ia__campo-btn--ouvindo');
      adicionarMsg('Não foi possível iniciar o microfone neste aparelho.', 'ia');
    }
  }

  function iniciar() {
    if (tela) return;
    tela = window.TelaCheia.criar('ia', 'ANTEVÊ Inteligente');
    const nome = (window.DADOS_FICTICIOS && window.DADOS_FICTICIOS.usuario && window.DADOS_FICTICIOS.usuario.nome) || 'Usuário';

    tela.corpo.innerHTML = ''
      + '<div class="ia__dicas">Dicas rápidas</div>'
      + '<div class="ia__ola">Olá, ' + nome + '!</div>'
      + '<p class="ia__sub">Fale ou escreva direto — ex.: “registre uma compra hoje de 15 reais”.</p>'
      + '<div>'
      + SUGESTOES.map(function (s, i) {
        return '<button type="button" class="ia__sugestao" data-ia-sug="' + i + '">'
          + s.icone + '<span>' + s.texto + '</span>' + IC.seta + '</button>';
      }).join('')
      + '</div>'
      + '<div class="ia__conversa"></div>';

    const entrada = document.createElement('div');
    entrada.className = 'ia__entrada';
    entrada.innerHTML = ''
      + '<form class="ia__campo">'
      + '<button type="button" class="ia__campo-btn" data-ia="anexo" aria-label="Anexar">' + IC.mais + '</button>'
      + '<input type="text" placeholder="Escreva ou fale seu pedido" aria-label="Mensagem" />'
      + '<button type="button" class="ia__campo-btn" data-ia="mic" aria-label="Falar">' + IC.mic + '</button>'
      + '<button type="submit" class="ia__campo-btn ia__campo-btn--enviar" aria-label="Enviar">' + IC.enviar + '</button>'
      + '</form>';
    tela.el.appendChild(entrada);

    const input = entrada.querySelector('input');

    tela.el.addEventListener('click', function (e) {
      const sug = e.target.closest('[data-ia-sug]');
      if (sug) {
        const s = SUGESTOES[Number(sug.dataset.iaSug)];
        if (!s) return;
        if (s.acao === 'dica-compra') return perguntar(s.texto, 'Claro! Me diga o valor e onde comprou. Ex.: "Registre uma compra de 25 reais no mercado hoje".');
        if (s.acao === 'mes') return perguntar(s.texto, responderMes());
        if (s.acao === 'contas') return perguntar(s.texto, responderContas());
        if (s.acao === 'diario') return perguntar(s.texto, responderDiario());
        return;
      }
      const a = e.target.closest('[data-ia]');
      if (!a) return;
      if (a.dataset.ia === 'anexo') adicionarMsg('Anexos (foto de nota, comprovante) — em breve.', 'ia');
      if (a.dataset.ia === 'mic') alternarMicrofone(a, input);
    });

    entrada.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      const t = input.value;
      input.value = '';
      perguntar(t);
    });
  }

  function abrir() { iniciar(); tela.abrir(); }

  window.AnteveInteligente = { iniciar: iniciar, abrir: abrir };
})();

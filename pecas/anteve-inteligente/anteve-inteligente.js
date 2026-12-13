/* ==========================================================================
   PEÇA: ANTEVÊ INTELIGENTE
   Motor conversacional inspirado no V2 (assistant-engine.ts + assistant.js)
   Consultas reais • Rascunho multi-turno com chips • Desfazer • Voz real com ondas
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

  const LABELS_TIPO = { entrada: 'Entrada', saida: 'Saída', diarios: 'Diários', cartao: 'Cartão', economia: 'Economia' };

  let tela = null;
  let reconhecimento = null;
  let ouvindo = false;
  let audioCtx = null;
  let audioStream = null;
  let audioRaf = null;
  let pending = null;
  let lastEntry = null;

  function norm(v) {
    return String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  }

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

  function fmtDataBR(iso) {
    return /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso.split('-').reverse().join('/') : iso;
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

  function obterCartoes() {
    return (window.DADOS_FICTICIOS && window.DADOS_FICTICIOS.recursos && Array.isArray(window.DADOS_FICTICIOS.recursos.cartoes))
      ? window.DADOS_FICTICIOS.recursos.cartoes : [];
  }

  /* ── Consultas financeiras (fórmulas oficiais V2) ── */
  function responderMes() {
    const m = obterMesAtual();
    if (!m) return { texto: 'Ainda não encontrei movimentações para este mês.' };
    const movs = m.movimentacoes || [];
    const entradas = movs.filter(function (x) { return Number(x.valor) > 0; }).reduce(function (s, x) { return s + Number(x.valor); }, 0);
    const saidas = movs.filter(function (x) { return Number(x.valor) < 0; }).reduce(function (s, x) { return s + Math.abs(Number(x.valor)); }, 0);
    const r = m.resumo || { inicial: 0, saldo: 0, previsto: 0 };
    return {
      texto: 'Resumo do mês:\n• Inicial: ' + moeda.format(r.inicial || 0)
        + '\n• Entradas: ' + moeda.format(entradas)
        + '\n• Saídas: ' + moeda.format(saidas)
        + '\n• Saldo atual: ' + moeda.format(r.saldo || 0)
        + '\n• Saldo previsto: ' + moeda.format(r.previsto || 0)
    };
  }

  function responderContas() {
    const m = obterMesAtual();
    if (!m || !Array.isArray(m.movimentacoes)) return { texto: 'Nenhuma conta prevista para este mês.' };
    const iso = hojeISO();
    const futuras = m.movimentacoes
      .filter(function (x) { return Number(x.valor) < 0 && String(x.data || '') >= iso; })
      .sort(function (a, b) { return String(a.data).localeCompare(String(b.data)); })
      .slice(0, 7);
    if (!futuras.length) return { texto: 'Nenhuma conta pendente a partir de hoje neste mês.' };
    const total = futuras.reduce(function (s, x) { return s + Math.abs(Number(x.valor) || 0); }, 0);
    return {
      texto: 'Próximas contas do mês (' + moeda.format(total) + '):\n' + futuras.map(function (x) {
        return '• ' + String(x.data || '').slice(8, 10) + '/' + String(x.data || '').slice(5, 7) + ' — ' + (x.nome || 'Lançamento') + ': ' + moeda.format(Math.abs(Number(x.valor) || 0));
      }).join('\n')
    };
  }

  function responderDiario() {
    const iso = hojeISO(), ym = iso.slice(0, 7);
    const ano = Number(iso.slice(0, 4)), mes = Number(iso.slice(5, 7)), dia = Number(iso.slice(8, 10));
    const diasMes = new Date(ano, mes, 0).getDate();
    const restantes = Math.max(1, diasMes - dia + 1);
    const m = obterMesAtual();
    const movs = (m && m.movimentacoes) || [];
    const diariosObj = window.DADOS_FICTICIOS && window.DADOS_FICTICIOS.recursos && window.DADOS_FICTICIOS.recursos.diarios;
    const budgets = (diariosObj && Array.isArray(diariosObj.budgets)) ? diariosObj.budgets.filter(function (b) { return b && b.period === ym; }) : [];
    const orcamentoMes = budgets.reduce(function (s, b) { return s + (Number(b.amountCents) || 0) / 100; }, 0);
    const gastoDiarios = movs.filter(function (x) { return Number(x.valor) < 0 && (x.tipoLancamento === 'diarios' || (window.LinhaMovimentacao && window.LinhaMovimentacao.tipo(x) === 'diarios')); }).reduce(function (s, x) { return s + Math.abs(Number(x.valor) || 0); }, 0);
    const previsto = m && m.resumo ? Number(m.resumo.previsto) || 0 : 0;

    if (orcamentoMes > 0) {
      const disponivel = orcamentoMes - gastoDiarios;
      const porDia = Math.max(0, disponivel / restantes);
      const linhas = [
        'Orçamento de Diários do mês: ' + moeda.format(orcamentoMes),
        '• Gasto nos Diários: ' + moeda.format(gastoDiarios),
        '• Disponível no orçamento: ' + moeda.format(disponivel),
        '• Média para os ' + restantes + ' dias restantes: ' + moeda.format(porDia) + '/dia'
      ];
      if (previsto < 0) linhas.push('Atenção: o saldo previsto geral do mês está em ' + moeda.format(previsto) + '.');
      return { texto: linhas.join('\n') };
    }
    if (previsto <= 0) {
      return { texto: 'Você não tem um orçamento de Diários configurado neste mês e o saldo previsto está em ' + moeda.format(previsto) + '. Não há margem livre para novos gastos.' };
    }
    return { texto: 'Sem orçamento de Diários configurado. Com saldo previsto de ' + moeda.format(previsto) + ' para ' + restantes + ' dias restantes, a média disponível é ' + moeda.format(previsto / restantes) + '/dia.' };
  }

  function responderBuscaGastos(termo) {
    const m = obterMesAtual();
    const movs = (m && m.movimentacoes) || [];
    const alvo = norm(termo);
    const achados = movs.filter(function (x) { return Number(x.valor) < 0 && norm(x.nome).includes(alvo); });
    if (!achados.length) return { texto: 'Não encontrei gastos com "' + termo + '" neste mês.' };
    const total = achados.reduce(function (s, x) { return s + Math.abs(Number(x.valor) || 0); }, 0);
    return {
      texto: 'Gastos com "' + termo + '" neste mês: ' + moeda.format(total) + ' (' + achados.length + (achados.length === 1 ? ' lançamento' : ' lançamentos') + ').'
    };
  }

  /* ── Extração inteligente PT-BR (inspirada no V2 assistant-engine.ts) ── */
  function extrairValor(texto) {
    const m = String(texto).match(/(?:r\$\s*)(\d{1,3}(?:\.\d{3})*(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)|(\d{1,3}(?:\.\d{3})*,\d{1,2}|\d+(?:[.,]\d{1,2})?)\s*(?:reais|real|conto|pila)\b|\b(\d+(?:[.,]\d{1,2})?)\b/i);
    if (!m) return null;
    const raw = m[1] || m[2] || m[3];
    if (!raw) return null;
    const num = Number(raw.includes(',') ? raw.replace(/\./g, '').replace(',', '.') : raw);
    return Number.isFinite(num) && num > 0 ? Math.round(num * 100) : null;
  }

  function extrairData(texto) {
    const t = norm(texto), hoje = hojeISO();
    if (/\bontem\b/.test(t)) return adicionarDias(hoje, -1);
    if (/\bamanha\b/.test(t)) return adicionarDias(hoje, 1);
    if (/\bhoje\b/.test(t)) return hoje;
    const br = t.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);
    if (br) {
      const dd = String(Number(br[1])).padStart(2, '0');
      const mm = String(Number(br[2])).padStart(2, '0');
      const yy = br[3] ? (br[3].length === 2 ? '20' + br[3] : br[3]) : hoje.slice(0, 4);
      return yy + '-' + mm + '-' + dd;
    }
    const dia = t.match(/\bdia\s+(\d{1,2})\b/);
    if (dia) {
      const dd = String(Math.min(31, Math.max(1, Number(dia[1])))).padStart(2, '0');
      return hoje.slice(0, 8) + dd;
    }
    return null;
  }

  function extrairParcelas(texto) {
    const m = norm(texto).match(/\b(?:em\s+)?(\d{1,2})\s*(?:x|vezes|parcelas?)\b/);
    if (!m) return 1;
    const n = Number(m[1]);
    return n >= 2 && n <= 48 ? n : 1;
  }

  function extrairCartao(texto) {
    const t = norm(texto);
    const cartoes = obterCartoes();
    return cartoes.find(function (c) { return c && c.name && t.includes(norm(c.name)); }) || null;
  }

  function extrairTipo(texto, cartao) {
    const t = norm(texto);
    if (cartao || /\b(cartao|credito|fatura)\b/.test(t)) return 'cartao';
    if (/\b(entrada|recebi|ganhei|salario|pix recebido|renda|freela)\b/.test(t)) return 'entrada';
    if (/\b(economia|economias|guardei|poupei|reserva)\b/.test(t)) return 'economia';
    if (/\b(diario|diarios)\b/.test(t)) return 'diarios';
    if (/\b(saida|conta|boleto|paguei)\b/.test(t)) return 'saida';
    return null;
  }

  function restaurarAcentos(original, limpo) {
    const mapa = new Map();
    String(original).replace(/[.,;:!?()[\]{}"'`]+/g, ' ').split(/\s+/).filter(Boolean).forEach(function (tok) {
      const k = norm(tok);
      if (k && !mapa.has(k)) mapa.set(k, tok.toLowerCase());
    });
    const out = limpo.split(' ').filter(Boolean).map(function (w) { return mapa.get(w) || w; }).join(' ');
    return out ? out.charAt(0).toUpperCase() + out.slice(1) : '';
  }

  function extrairDescricao(texto, cartao) {
    let t = norm(texto);
    if (cartao && cartao.name) t = t.replace(new RegExp('\\b' + norm(cartao.name).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g'), ' ');
    t = t
      .replace(/\b(no\s+valor\s+de|valor\s+de|no\s+dia\s+de\s+hoje|no\s+dia|para\s+o\s+dia|na\s+data\s+de)\b/g, ' ')
      .replace(/\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b/g, ' ')
      .replace(/\bdia\s+\d{1,2}\b/g, ' ')
      .replace(/\b(?:em\s+)?\d{1,2}\s*(?:x|vezes|parcelas?)\b/g, ' ')
      .replace(/(?:r\$\s*)?\d{1,3}(?:\.\d{3})*(?:[.,]\d{1,2})?\s*(?:reais|real|conto|pila)?/g, ' ')
      .replace(/\br\$\b|r\$/g, ' ')
      .replace(/\b(registre|registra|registrar|incluir|inclua|inclui|lancamento|lancamentos|anote|anota|anotar|lanca|lancar|coloca|colocar|adiciona|adicionar|quero|preciso|por\s+favor|uma|um|uns|umas|compra|gasto|gastei|paguei|recebi|ganhei|guardei|poupei|valor|reais|real|hoje|ontem|amanha|dia|no|na|nos|nas|de|do|da|dos|das|em|para|pra|com|pelo|pela|cartao|credito|debito|pix|dinheiro|saida|entrada|diarios|diario|economia|economias)\b/g, ' ')
      .replace(/[^\w\s-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!t || t.length < 2) return '';
    return restaurarAcentos(texto, t);
  }

  function commitarRascunho(draft) {
    const tipo = draft.kind || 'saida';
    const valor = draft.amountCents / 100;
    const data = draft.date || hojeISO();
    const desc = draft.description;

    if (tipo === 'cartao' && draft.cardId && window.MODO_DADOS_REAIS && window.MotorSync && typeof window.MotorSync.mutarLedger === 'function') {
      const id = 'purchase-' + Date.now();
      window.MotorSync.mutarLedger(function (l) {
        if (!Array.isArray(l.purchases)) l.purchases = [];
        l.purchases.push({
          id: id,
          cardId: draft.cardId,
          description: desc,
          date: data,
          amountCents: draft.amountCents,
          installments: draft.installments || 1,
          amountMode: 'total'
        });
      });
      lastEntry = { id: id, kind: 'cartao', description: desc, amountCents: draft.amountCents };
      const c = obterCartoes().find(function (x) { return x.id === draft.cardId; });
      pending = null;
      return {
        texto: 'Pronto! Registrei no cartão ' + (c ? c.name : '') + ' "' + desc + '" de ' + moeda.format(valor) + (draft.installments > 1 ? ' em ' + draft.installments + 'x' : '') + ' em ' + fmtDataBR(data) + '.',
        chips: [{ label: 'Desfazer', action: 'undo' }]
      };
    }

    if (window.MotorPrincipal && typeof window.MotorPrincipal.adicionarMovimentacao === 'function') {
      const criado = window.MotorPrincipal.adicionarMovimentacao({
        nome: desc,
        valor: tipo === 'entrada' ? valor : -valor,
        data: data,
        tipo: tipo === 'entrada' ? 'entrada' : 'saida',
        tipoLancamento: tipo === 'cartao' ? 'saida' : tipo,
        frequencia: 'unico'
      });
      lastEntry = { id: criado && criado.id ? criado.id : null, kind: tipo, description: desc, amountCents: draft.amountCents };
      pending = null;
      return {
        texto: 'Pronto! Registrei ' + (LABELS_TIPO[tipo] || 'Saída') + ' "' + desc + '" de ' + moeda.format(valor) + ' em ' + fmtDataBR(data) + '.',
        chips: [{ label: 'Desfazer', action: 'undo' }]
      };
    }
    pending = null;
    return { texto: 'Não foi possível salvar agora.' };
  }

  function avancarRascunho(draft) {
    if (!draft.amountCents) {
      draft.awaiting = 'amount';
      pending = draft;
      return { texto: 'Qual é o valor desse lançamento?', chips: [{ label: 'Cancelar', action: 'cancel' }] };
    }
    if (!draft.description) {
      draft.awaiting = 'description';
      pending = draft;
      return { texto: 'Qual é a descrição desse lançamento de ' + moeda.format(draft.amountCents / 100) + '?', chips: [{ label: 'Cancelar', action: 'cancel' }] };
    }
    if (!draft.kind) {
      draft.awaiting = 'kind';
      pending = draft;
      return {
        texto: 'Onde devo lançar "' + draft.description + '" (' + moeda.format(draft.amountCents / 100) + ')?',
        chips: [
          { label: 'Saída', value: 'saida' },
          { label: 'Diários', value: 'diarios' },
          { label: 'Cartão', value: 'cartao' },
          { label: 'Entrada', value: 'entrada' },
          { label: 'Economia', value: 'economia' },
          { label: 'Cancelar', action: 'cancel' }
        ]
      };
    }
    if (draft.kind === 'cartao' && !draft.cardId) {
      const cartoes = obterCartoes();
      if (cartoes.length === 1) {
        draft.cardId = cartoes[0].id;
      } else if (cartoes.length > 1) {
        draft.awaiting = 'card';
        pending = draft;
        return {
          texto: 'Em qual cartão devo lançar "' + draft.description + '"?',
          chips: cartoes.map(function (c) { return { label: c.name, value: c.name }; }).concat([{ label: 'Cancelar', action: 'cancel' }])
        };
      }
    }
    return commitarRascunho(draft);
  }

  function desfazerUltimo() {
    if (!lastEntry || !lastEntry.id) return { texto: 'Não há lançamento recente para desfazer.' };
    const alvo = lastEntry;
    lastEntry = null;
    if (alvo.kind === 'cartao' && window.MODO_DADOS_REAIS && window.MotorSync && typeof window.MotorSync.mutarLedger === 'function') {
      window.MotorSync.mutarLedger(function (l) {
        if (Array.isArray(l.purchases)) l.purchases = l.purchases.filter(function (p) { return p.id !== alvo.id; });
      });
      return { texto: 'Desfeito! Removi "' + alvo.description + '" (' + moeda.format(alvo.amountCents / 100) + ').' };
    }
    if (window.MotorPrincipal && typeof window.MotorPrincipal.excluirMovimentacao === 'function') {
      window.MotorPrincipal.excluirMovimentacao(alvo.id);
      return { texto: 'Desfeito! Removi "' + alvo.description + '" (' + moeda.format(alvo.amountCents / 100) + ').' };
    }
    return { texto: 'Não consegui desfazer automaticamente.' };
  }

  function processarTexto(texto) {
    const raw = String(texto || '').trim();
    const t = norm(raw);
    if (!t) return { texto: '' };

    if (/^(cancelar|cancela|esquece|deixa pra la)$/.test(t)) {
      pending = null;
      return { texto: 'Tudo bem, cancelei o lançamento em andamento.' };
    }
    if (/^(desfaz|desfazer|apagar ultimo|remover ultimo)$/.test(t)) {
      return desfazerUltimo();
    }

    /* Se estamos aguardando resposta de um rascunho em andamento */
    if (pending) {
      const draft = pending;
      if (draft.awaiting === 'amount') {
        const val = extrairValor(raw);
        if (!val) return { texto: 'Não entendi o valor. Pode informar apenas o número? Ex.: 25,50', chips: [{ label: 'Cancelar', action: 'cancel' }] };
        draft.amountCents = val;
        return avancarRascunho(draft);
      }
      if (draft.awaiting === 'description') {
        const desc = raw.replace(/\s+/g, ' ').trim();
        if (desc.length < 2) return { texto: 'Me diga uma descrição curta (ex.: Mercado, Almoço, Farmácia).', chips: [{ label: 'Cancelar', action: 'cancel' }] };
        draft.description = desc.charAt(0).toUpperCase() + desc.slice(1);
        return avancarRascunho(draft);
      }
      if (draft.awaiting === 'kind') {
        const k = extrairTipo(raw, extrairCartao(raw));
        if (!k) return { texto: 'Escolha uma opção abaixo: Saída, Diários, Cartão, Entrada ou Economia.', chips: [{ label: 'Saída', value: 'saida', primary: true }, { label: 'Diários', value: 'diarios' }, { label: 'Cartão', value: 'cartao' }, { label: 'Entrada', value: 'entrada' }, { label: 'Economia', value: 'economia' }, { label: 'Cancelar', action: 'cancel' }] };
        draft.kind = k;
        return avancarRascunho(draft);
      }
      if (draft.awaiting === 'card') {
        const c = extrairCartao(raw);
        if (!c) return { texto: 'Não encontrei esse cartão. Toque em um dos cartões abaixo:', chips: obterCartoes().map(function (x) { return { label: x.name, value: x.name }; }).concat([{ label: 'Cancelar', action: 'cancel' }]) };
        draft.cardId = c.id;
        return avancarRascunho(draft);
      }
    }

    /* Simulação ("se eu gastar 300...") */
    if (/\b(se eu gastar|simular|simula)\b/.test(t)) {
      const val = extrairValor(raw);
      if (val) {
        const m = obterMesAtual();
        const previsto = m && m.resumo ? Number(m.resumo.previsto) || 0 : 0;
        const novo = previsto - val / 100;
        return { texto: 'Simulação: com um gasto de ' + moeda.format(val / 100) + ', seu saldo previsto iria de ' + moeda.format(previsto) + ' para ' + moeda.format(novo) + (novo < 0 ? ' (negativo).' : ' (positivo).') };
      }
    }

    /* Busca de gastos ("quanto gastei no mercado?") */
    const busca = t.match(/quanto\s+gastei\s+(?:no|na|com|em)\s+(.+)/);
    if (busca && busca[1]) return responderBuscaGastos(busca[1].replace(/[?!.]+$/, '').trim());

    /* Consultas rápidas */
    if (/\b(como esta|resumo|saldo)\b/.test(t) && !/\d/.test(t)) return responderMes();
    if (/\b(contas|vencem|vence|pagar|fatura|compromissos)\b/.test(t) && !/\d/.test(t)) return responderContas();
    if (/\b(por dia|posso gastar)\b/.test(t) && !/\d/.test(t)) return responderDiario();

    /* Registro de lançamento */
    if (/\b(registr|anot|lanc|compr|gast|pagu|receb|ganh|guard|poup)\w*/.test(t) || extrairValor(raw)) {
      const cartao = extrairCartao(raw);
      const draft = {
        amountCents: extrairValor(raw),
        date: extrairData(raw) || hojeISO(),
        installments: extrairParcelas(raw),
        cardId: cartao ? cartao.id : null,
        kind: extrairTipo(raw, cartao),
        description: extrairDescricao(raw, cartao)
      };
      return avancarRascunho(draft);
    }

    return { texto: 'Posso consultar seu mês, contas a vencer, orçamento diário, simular gastos ou registrar lançamentos. Experimente dizer: "Registre 25 reais no mercado hoje".' };
  }

  /* ── Interface da conversa ── */
  function adicionarMsg(texto, quem, chips) {
    const conversa = tela.corpo.querySelector('.ia__conversa');
    const m = document.createElement('div');
    m.className = 'ia__msg ia__msg--' + quem;
    m.style.whiteSpace = 'pre-line';
    m.textContent = texto;
    conversa.appendChild(m);
    if (Array.isArray(chips) && chips.length) {
      const box = document.createElement('div');
      box.className = 'ia__chips';
      chips.forEach(function (c) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ia__chip' + (c.primary ? ' ia__chip--primary' : '');
        b.textContent = c.label;
        if (c.action) b.dataset.iaChipAction = c.action;
        if (c.value) b.dataset.iaChipValue = c.value;
        box.appendChild(b);
      });
      conversa.appendChild(box);
    }
    tela.corpo.scrollTop = tela.corpo.scrollHeight;
  }

  function perguntar(texto, respostaFixa) {
    if (!String(texto || '').trim()) return;
    adicionarMsg(texto, 'eu');
    const res = respostaFixa ? { texto: respostaFixa } : processarTexto(texto);
    setTimeout(function () {
      if (res && res.texto) adicionarMsg(res.texto, 'ia', res.chips);
    }, 180);
  }

  /* ── Ondas de voz em tempo real (Web Audio API) ── */
  function iniciarOndas(formEl) {
    const barras = Array.from(formEl.querySelectorAll('.ia__onda'));
    if (!barras.length || !navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') return;
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      if (!ouvindo) { stream.getTracks().forEach(function (tr) { tr.stop(); }); return; }
      audioStream = stream;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.65;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      function tick() {
        if (!ouvindo) return;
        analyser.getByteFrequencyData(data);
        barras.forEach(function (bar, idx) {
          const v = data[idx + 1] || 0;
          const h = Math.max(6, Math.min(28, 6 + Math.round((v / 255) * 24)));
          bar.style.height = h + 'px';
        });
        audioRaf = requestAnimationFrame(tick);
      }
      tick();
    }).catch(function () {});
  }

  function pararOndas(formEl) {
    if (audioRaf) { cancelAnimationFrame(audioRaf); audioRaf = null; }
    if (audioStream) { audioStream.getTracks().forEach(function (tr) { tr.stop(); }); audioStream = null; }
    if (audioCtx) { try { audioCtx.close(); } catch (_) {} audioCtx = null; }
    if (formEl) {
      formEl.classList.remove('ia__campo--ouvindo');
      formEl.querySelectorAll('.ia__onda').forEach(function (b) { b.style.height = '6px'; });
    }
  }

  function alternarMicrofone(btn, input, formEl) {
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
        formEl.classList.add('ia__campo--ouvindo');
        input.placeholder = 'Ouvindo... fale agora';
        iniciarOndas(formEl);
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
        pararOndas(formEl);
      };
      reconhecimento.start();
    } catch (_) {
      ouvindo = false;
      btn.classList.remove('ia__campo-btn--ouvindo');
      pararOndas(formEl);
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
      + '<p class="ia__sub">Fale ou escreva direto — ex.: “registre 25 reais no mercado hoje”.</p>'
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
      + '<div class="ia__ondas" aria-hidden="true"><span class="ia__onda"></span><span class="ia__onda"></span><span class="ia__onda"></span><span class="ia__onda"></span><span class="ia__onda"></span><span class="ia__onda"></span><span class="ia__onda"></span></div>'
      + '<button type="button" class="ia__campo-btn" data-ia="mic" aria-label="Falar">' + IC.mic + '</button>'
      + '<button type="submit" class="ia__campo-btn ia__campo-btn--enviar" aria-label="Enviar">' + IC.enviar + '</button>'
      + '</form>';
    tela.el.appendChild(entrada);

    const formEl = entrada.querySelector('form');
    const input = entrada.querySelector('input');

    tela.el.addEventListener('click', function (e) {
      const chip = e.target.closest('.ia__chip');
      if (chip) {
        const act = chip.dataset.iaChipAction;
        const val = chip.dataset.iaChipValue;
        if (act === 'undo') {
          const r = desfazerUltimo();
          adicionarMsg(r.texto, 'ia');
          return;
        }
        if (act === 'cancel') {
          pending = null;
          adicionarMsg('Cancelado.', 'ia');
          return;
        }
        if (val) perguntar(val);
        return;
      }
      const sug = e.target.closest('[data-ia-sug]');
      if (sug) {
        const s = SUGESTOES[Number(sug.dataset.iaSug)];
        if (!s) return;
        if (s.acao === 'dica-compra') return perguntar(s.texto, 'Claro! Me diga o valor e onde comprou. Ex.: "Registre 25 reais no mercado hoje".');
        if (s.acao === 'mes') return perguntar(s.texto, responderMes().texto);
        if (s.acao === 'contas') return perguntar(s.texto, responderContas().texto);
        if (s.acao === 'diario') return perguntar(s.texto, responderDiario().texto);
        return;
      }
      const a = e.target.closest('[data-ia]');
      if (!a) return;
      if (a.dataset.ia === 'anexo') adicionarMsg('Anexos (foto de nota, comprovante) — em breve.', 'ia');
      if (a.dataset.ia === 'mic') alternarMicrofone(a, input, formEl);
    });

    formEl.addEventListener('submit', function (e) {
      e.preventDefault();
      const t = input.value;
      input.value = '';
      perguntar(t);
    });
  }

  function limparConversa() {
    pending = null;
    lastEntry = null;
    if (ouvindo && reconhecimento) { try { reconhecimento.stop(); } catch (_) {} }
    if (tela) {
      const c = tela.corpo.querySelector('.ia__conversa');
      if (c) c.innerHTML = '';
      const f = tela.el.querySelector('.ia__campo');
      pararOndas(f);
    }
  }

  document.addEventListener('tela-cheia-fechada', function (ev) {
    if (ev && ev.detail && ev.detail.id === 'ia') limparConversa();
  });

  function abrir() { iniciar(); tela.abrir(); }

  window.AnteveInteligente = { iniciar: iniciar, abrir: abrir };
})();

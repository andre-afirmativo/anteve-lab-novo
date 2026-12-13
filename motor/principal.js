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

  function resolverIdFonte(id) {
    const s = String(id || '');
    if (s.startsWith('["registro",')) {
      const end=s.indexOf(']');
      if(end>=0){try { const p=JSON.parse(s.slice(0,end+1)); if(Array.isArray(p)&&typeof p[1]==='string')return p[1]; } catch (_) {}}
    }
    return s;
  }

  function tipoParaV2(item) {
    if (item.tipoLancamento === 'diarios') return 'Diários';
    if (item.tipoLancamento === 'economia') return 'Economias';
    return (item.tipo === 'entrada' || Number(item.valor) > 0) ? 'Entrada' : 'Saída';
  }

  function simboloValido(v) {
    const s = String(v || '').trim();
    return !!s && s.length <= 8 && !/[A-Za-zÀ-ÿ0-9]/.test(s);
  }

  function adicionarMovimentacao(item) {
    if (!item || !/^\d{4}-\d{2}-\d{2}$/.test(String(item.data || ''))) return null;
    if (window.MODO_DADOS_REAIS && window.MotorSync && typeof window.MotorSync.mutarLedger === 'function') {
      const id = String(item.id || ('mov-' + Date.now()));
      const sym = item.simbolo || item.icone || item.symbol;
      if (item.tipoLancamento === 'cartao' || item.tipo === 'cartao') {
        const cardId = String(item.cartao || item.cardId || '');
        const installments = Math.max(1, Math.min(36, parseInt(item.parcelas || item.installments || 1, 10) || 1));
        const compra = {
          id: 'compra-' + Date.now(),
          cardId: cardId,
          description: String(item.nome || 'Compra no cartão').trim(),
          date: String(item.data),
          amountCents: Math.max(1, Math.round(Math.abs(Number(item.valor) || 0) * 100)),
          installments: installments,
          amountMode: (item.modalidade === 'parcela' || item.amountMode === 'parcela') ? 'parcela' : 'total'
        };
        if (simboloValido(sym)) compra.symbol = String(sym).trim();
        const okC = window.MotorSync.mutarLedger(function (l) {
          if (!Array.isArray(l.purchases)) l.purchases = [];
          if (!compra.cardId && Array.isArray(l.cards) && l.cards[0]) compra.cardId = l.cards[0].id;
          l.purchases.push(compra);
        });
        return okC ? Object.assign({ id: compra.id }, item) : null;
      }
      const freq = item.frequencia || 'unico';
      const novo = {
        id: id,
        type: tipoParaV2(item),
        description: String(item.nome || 'Lançamento').trim(),
        date: String(item.data),
        amountCents: Math.max(1, Math.round(Math.abs(Number(item.valor) || 0) * 100)),
        frequency: freq
      };
      if (item.termino && /^\d{4}-\d{2}-\d{2}$/.test(String(item.termino))) novo.endDate = String(item.termino);
      if (freq === 'parcelado') {
        novo.installments = Math.max(2, Math.min(360, parseInt(item.parcelas || item.installments || 2, 10) || 2));
        novo.amountMode = (item.modalidade === 'parcela' || item.amountMode === 'parcela') ? 'parcela' : 'total';
      }
      if (item.orcamento && novo.type === 'Diários') novo.budgetId = String(item.orcamento);
      if (simboloValido(sym)) novo.symbol = String(sym).trim();
      const ok=window.MotorSync.mutarLedger(function (l) {
        if (!Array.isArray(l.records)) l.records = [];
        l.records.forEach(function (r) { if (r && r.symbol !== undefined && !simboloValido(r.symbol)) delete r.symbol; });
        l.records.push(novo);
      });
      return ok ? Object.assign({ id: id }, item) : null;
    }
    const mes = obterMes(item.data, true);
    const registro = Object.assign({ id: 'mov-' + Date.now() }, item);
    mes.movimentacoes.push(registro);
    marcarAlteracao();
    return registro;
  }

  function atualizarMovimentacao(id, alteracoes) {
    if (window.MODO_DADOS_REAIS && window.MotorSync && typeof window.MotorSync.mutarLedger === 'function') {
      const alvoId = resolverIdFonte(id);
      if (alvoId.startsWith('["fatura",')) return null;
      let encontrado = null;
      window.MotorSync.mutarLedger(function (l) {
        (l.records || []).forEach(function (r) { if (r && r.symbol !== undefined && !simboloValido(r.symbol)) delete r.symbol; });
        const rec = (l.records || []).find(function (r) { return String(r.id) === alvoId; });
        if (!rec) return;
        const alt = alteracoes || {};
        if (alt.nome !== undefined) rec.description = String(alt.nome).trim();
        if (alt.data !== undefined && /^\d{4}-\d{2}-\d{2}$/.test(String(alt.data))) rec.date = String(alt.data);
        if (alt.valor !== undefined) rec.amountCents = Math.max(1, Math.round(Math.abs(Number(alt.valor) || 0) * 100));
        if (alt.tipo !== undefined || alt.tipoLancamento !== undefined) rec.type = tipoParaV2(Object.assign({ valor: rec.amountCents / 100, tipo: rec.type==='Entrada'?'entrada':'saida' }, alt));
        if (alt.frequencia !== undefined) rec.frequency = String(alt.frequencia||'unico');
        if (alt.icone !== undefined || alt.symbol !== undefined) {
          const sym = alt.icone !== undefined ? alt.icone : alt.symbol;
          if (simboloValido(sym)) rec.symbol = String(sym).trim(); else delete rec.symbol;
        }
        encontrado = rec;
      });
      return encontrado;
    }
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
    if (window.MODO_DADOS_REAIS && window.MotorSync && typeof window.MotorSync.mutarLedger === 'function') {
      const atual=localizarMovimentacao(id),ocorrencia=atual&&atual.item;
      const alvoId=resolverIdFonte(ocorrencia&&ocorrencia.serieId?ocorrencia.serieId:id);
      if(alvoId.startsWith('["fatura",'))return false;
      let removido=false;
      try{
        const ok=window.MotorSync.mutarLedger(function(l){
          if(!Array.isArray(l.records))l.records=[];
          const idx=l.records.findIndex(function(r){return String(r.id)===alvoId;});if(idx<0)return;
          const source=l.records[idx],slot=ocorrencia&&Number.isInteger(ocorrencia.ocorrencia)?ocorrencia.ocorrencia:null;
          const frequency=String(source.frequency||'').toLowerCase();
          const recorrente=!!source.series||['diaria','semanal','mensal','daily','weekly','monthly'].indexOf(frequency)>=0;
          if(recorrente){if(slot===null)return;source.series=source.series||{};source.series.exceptions=source.series.exceptions||{};source.series.exceptions[slot]=Object.assign({},source.series.exceptions[slot]||{},{deleted:true});}
          else l.records.splice(idx,1);
          removido=true;
        });
        return !!ok&&removido;
      }catch(_){return false;}
    }
    const atual=localizarMovimentacao(id);if(!atual)return false;atual.mes.movimentacoes.splice(atual.indice,1);marcarAlteracao();return true;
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


/* MOTOR FINANCEIRO — projeção oficial do V2 (core/ledger.js + month-view.ts). */
(function(){
'use strict';
// Motor de projeção de engine/motor-financeiro.js, na revisão da Web 4.27.1472.
const TYPES = Object.freeze([
  'Entrada',
  'Saída',
  'Diários',
  'Economias',
  'Cartão',
]);
const FREQ = Object.freeze([
  'unico',
  'diaria',
  'semanal',
  'mensal',
  'parcelado',
]);
const DAY = 86400000;
const MIN_DATE = '2016-01-01',
  MIN_YEAR = 2016,
  MAX_DATE = '9999-12-31',
  LEGACY_MIN_DATE = '2026-01-01';
// Compatibilidade dos defaults legados: fontes >=2026 conservam a mesma prévia implícita.
// Apenas contexto de datas; não calcula valores ou altera fontes.
function defaultCutoff(ledger) {
  let first = LEGACY_MIN_DATE;
  function inspect(value, key = '') {
    if (value && typeof value === 'object') {
      for (const [k, v] of Object.entries(value))
        if (k !== 'description' && k !== 'name') inspect(v, k);
    } else if (
      typeof value === 'string' &&
      ['date', 'endDate', 'effectiveDate', 'fromCycle'].includes(key) &&
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      value < first
    )
      first = value;
    else if (
      typeof value === 'string' &&
      key === 'period' &&
      /^\d{4}-\d{2}$/.test(value) &&
      value + '-01' < first
    )
      first = value + '-01';
  }
  inspect(ledger);
  date(first);
  return first;
}

function safe(n) {
  if (!Number.isSafeInteger(n))
    throw Error('Valor excede a precisão segura em centavos.');
  return n;
}
function defaultThrough(cutoff) {
  date(cutoff);
  return cutoff < LEGACY_MIN_DATE ? addMonths(cutoff, 24) : '2027-12-31';
}
function date(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s))
    throw Error('Data inválida.');
  const d = new Date(s + 'T00:00:00Z');
  if (
    !Number.isFinite(+d) ||
    d.toISOString().slice(0, 10) !== s ||
    s < MIN_DATE
  )
    throw Error('Data inválida ou anterior a 2016.');
  return d;
}
function iso(d) {
  const s = d.toISOString().slice(0, 10);
  date(s);
  return s;
}
function days(y, m) {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}
function addDays(s, n) {
  return iso(new Date(+date(s) + n * DAY));
}
function addMonths(s, n) {
  const d = date(s),
    y = d.getUTCFullYear(),
    m = d.getUTCMonth() + n;
  const t = new Date(Date.UTC(y, m, 1));
  t.setUTCDate(
    Math.min(d.getUTCDate(), days(t.getUTCFullYear(), t.getUTCMonth() + 1)),
  );
  return iso(t);
}
function validate(records) {
  if (!Array.isArray(records)) throw Error('Lista inválida.');
  const ids = new Set();
  for (const r of records) {
    if (!r || typeof r.id !== 'string' || !r.id.trim() || ids.has(r.id))
      throw Error('Identificador ausente ou duplicado.');
    ids.add(r.id);
    if (!TYPES.includes(r.type) || !FREQ.includes(r.frequency))
      throw Error('Tipo ou frequência inválidos.');
    date(r.date);
    if (typeof r.description !== 'string' || !r.description.trim())
      throw Error('Descrição obrigatória.');
    if (!Number.isSafeInteger(r.amountCents) || r.amountCents < 0)
      throw Error('Valor inválido em centavos.');
    if (r.endDate) {
      date(r.endDate);
      if (r.endDate < r.date) throw Error('Término anterior ao início.');
    }
    if (
      r.frequency === 'parcelado' &&
      (!Number.isInteger(r.installments) ||
        r.installments < 1 ||
        r.installments > 600)
    )
      throw Error('Parcelas devem estar entre 1 e 600.');
    if (
      r.frequency === 'parcelado' &&
      !['total', 'parcela'].includes(r.amountMode)
    )
      throw Error('Informe valor total ou da parcela.');
    validateStructure(r);
    validateSeries(r);
  }
  return true;
}
function baseOccurrence(r, slot) {
  let d;
  if (r.structure) d = nominalDate(r, slot);
  else if (r.frequency === 'unico') {
    if (slot) return null;
    d = r.date;
  } else if (r.frequency === 'diaria' || r.frequency === 'semanal')
    d = addDays(r.date, slot * (r.frequency === 'diaria' ? 1 : 7));
  else {
    if (r.frequency === 'parcelado' && slot >= r.installments) return null;
    d = addMonths(r.date, slot);
  }
  d = nominalDate(r, slot);
  if (!r.structure && r.endDate && d > r.endDate) return null;
  let amount = r.amountCents;
  if (r.frequency === 'parcelado' && r.amountMode === 'total') {
    const base = Number(BigInt(amount) / BigInt(r.installments));
    amount =
      slot === r.installments - 1 ? amount - base * (r.installments - 1) : base;
  }
  if (r.allocation) amount = r.allocation.amounts[slot];
  return {
    id: r.id + ':' + slot,
    seriesId: r.id,
    slot,
    date: d,
    type: r.type,
    description: r.description,
    amountCents: amount,
    deltaCents: r.type === 'Entrada' ? amount : -amount,
    installment: r.frequency === 'parcelado' ? slot + 1 : null,
    ...(r.symbol ? { symbol: r.symbol } : {}),
    ...(r.budgetId ? { budgetId: r.budgetId } : {}),
  };
}
/**
 * @param {import('./types').LedgerRecord[]} records
 * @param {string} from
 * @param {string} to
 * @returns {import('./types').Occurrence[]}
 */
function occurrences(records, from, to) {
  validate(records);
  date(from);
  date(to);
  if (from > to) throw Error('Período invertido.');
  const result = [];
  for (const r of records)
    for (const slot of candidateSlots(r, from, to)) {
      const o = effectiveRecord(r, slot);
      if (o && o.date >= from && o.date <= to) result.push(o);
      if (result.length > 200000)
        throw Error(
          'A consulta ultrapassa 200 mil lançamentos. Escolha um período menor.',
        );
    }
  return result.sort(
    (a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id),
  );
}
function project(records, from, to, initialCents = 0) {
  safe(initialCents);
  date(from);
  date(to);
  if (from > to) throw Error('Período invertido.');
  // Todo o histórico participa da abertura; o filtro de consulta nunca reinicia o saldo.
  const all = occurrences(records, MIN_DATE, to);
  let balance = initialCents,
    opening = initialCents;
  const selected = [];
  const totals = Object.fromEntries(TYPES.map((t) => [t, 0]));
  for (const o of all) {
    balance = safe(balance + o.deltaCents);
    if (o.date < from) opening = balance;
    else {
      totals[o.type] = safe(totals[o.type] + o.amountCents);
      selected.push({ ...o, balanceCents: balance });
    }
  }
  const grouped = new Map();
  for (const o of selected)
    grouped.set(o.date, safe((grouped.get(o.date) || 0) + o.deltaCents));
  const daily = [];
  let b = opening;
  for (let d = from; d <= to; ) {
    b = safe(b + (grouped.get(d) || 0));
    daily.push({ date: d, deltaCents: grouped.get(d) || 0, balanceCents: b });
    if (d === to) break;
    d = addDays(d, 1);
    if (daily.length > 100000)
      throw Error('Consulta excede 100 mil dias; reduza o período.');
  }
  return {
    openingCents: opening,
    closingCents: balance,
    deltaCents: safe(balance - opening),
    totals,
    occurrences: selected,
    daily,
  };
}
// Cartões: compras são fonte; faturas são derivadas, nunca lançadas novamente.
function validateCards(cards) {
  if (!Array.isArray(cards)) throw Error('Lista de cartões inválida.');
  const ids = new Set();
  for (const c of cards) {
    if (!c || typeof c.id !== 'string' || !c.id.trim() || ids.has(c.id))
      throw Error('ID de cartão ausente ou duplicado.');
    ids.add(c.id);
    if (typeof c.name !== 'string' || !c.name.trim())
      throw Error('Nome de cartão obrigatório.');
    for (const key of ['closingDay', 'dueDay'])
      if (!Number.isInteger(c[key]) || c[key] < 1 || c[key] > 31)
        throw Error('Fechamento e vencimento devem estar entre 1 e 31.');
    if (
      c.limitCents !== undefined &&
      (!Number.isSafeInteger(c.limitCents) || c.limitCents < 0)
    )
      throw Error(
        'Limite do cartão inválido. Informe um valor em reais, sem letras.',
      );
    validateCardHistory(c);
  }
  return true;
}
function validatePurchases(purchases, cards) {
  validateCards(cards);
  if (!Array.isArray(purchases)) throw Error('Lista de compras inválida.');
  const ids = new Set();
  for (const p of purchases) {
    if (!p || typeof p.id !== 'string' || !p.id.trim() || ids.has(p.id))
      throw Error('ID de compra ausente ou duplicado.');
    ids.add(p.id);
    if (!cards.some((c) => c.id === p.cardId))
      throw Error('Compra vinculada a cartão inexistente.');
    date(p.date);
    if (typeof p.description !== 'string' || !p.description.trim())
      throw Error('Descrição da compra obrigatória.');
    if (!Number.isSafeInteger(p.amountCents) || p.amountCents < 0)
      throw Error('Valor da compra inválido.');
    if (
      !Number.isInteger(p.installments) ||
      p.installments < 1 ||
      p.installments > 600
    )
      throw Error('Compras aceitam 1 a 600 parcelas.');
    if (!['total', 'parcela'].includes(p.amountMode))
      throw Error('Informe valor total ou da parcela.');
    if (p.amountMode === 'parcela') safe(p.amountCents * p.installments);
    validateStructure(p, 'purchase');
    validateSeries(p, 'purchase', cards);
  }
  return true;
}
function calendarDay(month, day) {
  const d = date(month);
  return (
    month.slice(0, 8) +
    String(
      Math.min(day, days(d.getUTCFullYear(), d.getUTCMonth() + 1)),
    ).padStart(2, '0')
  );
}
function cardCycle(purchaseDate, card) {
  date(purchaseDate);
  validateCards([card]);
  let cycle = purchaseDate.slice(0, 7) + '-01';
  // Compra no fechamento pertence à fatura que fecha nesse dia.
  if (purchaseDate > calendarDay(cycle, cardConfig(card, cycle).closingDay))
    cycle = addMonths(cycle, 1);
  return cycle;
}
/**
 * @param {import('./types').CreditCard[]} cards
 * @param {import('./types').CardPurchase[]} purchases
 * @returns {import('./types').Invoice[]}
 */
function invoiceSchedule(cards, purchases) {
  validatePurchases(purchases, cards);
  const invoices = new Map();
  let lineCount = 0;
  for (const p of purchases) {
    // Cada posição mantém sua identidade mesmo quando muda de ciclo ou cartão.
    for (let slot = 0; slot < p.installments; slot++) {
      if (++lineCount > 200000)
        throw Error(
          'Mais de 200 mil parcelas de cartão; reduza os dados de teste.',
        );
      if (isDeleted(p, slot)) continue;
      const { state, anchor } = stateAt(p, slot),
        exception = p.series?.exceptions?.[slot]?.patch || {};
      const effective = { ...state, ...exception },
        activeCard = cards.find((c) => c.id === effective.cardId);
      const cal = calendarAt(p, slot, 'purchase');
      const structuredAnchor =
        p.structure &&
        (cal.slot !== 0 || cal.date !== p.date || cal.editOffset !== 0);
      const editedDate = exception.date
        ? { date: exception.date, slot }
        : structuredAnchor
          ? { date: cal.date, slot: cal.slot }
          : anchor;
      const cycle = editedDate
        ? addMonths(
            cardCycle(editedDate.date, activeCard),
            slot - editedDate.slot,
          )
        : addMonths(cardCycle(p.date, activeCard), slot);
      const cfg = cardConfig(activeCard, cycle),
        closingDate = calendarDay(cycle, cfg.closingDay);
      // Configuração nominal determina o mês; ajuste de fevereiro não muda a relação.
      const dueMonth =
        cfg.dueDay <= cfg.closingDay ? addMonths(cycle, 1) : cycle;
      const dueDate = calendarDay(dueMonth, cfg.dueDay),
        id = JSON.stringify([activeCard.id, cycle.slice(0, 7)]);
      const base = Number(BigInt(p.amountCents) / BigInt(p.installments));
      const amountCents =
        effective.amountCents ??
        p.allocation?.amounts[slot] ??
        (p.amountMode === 'parcela'
          ? p.amountCents
          : slot === p.installments - 1
            ? p.amountCents - base * (p.installments - 1)
            : base);
      const line = {
        id: JSON.stringify([p.id, slot]),
        purchaseId: p.id,
        slot,
        installment: slot + 1,
        installments: p.allocation?.counts[slot] ?? p.installments,
        purchaseDate: p.date,
        referenceDate: editedDate
          ? addMonths(editedDate.date, slot - editedDate.slot)
          : closingDate,
        description: effective.description,
        amountCents,
      };
      if (!invoices.has(id))
        invoices.set(id, {
          id,
          cardId: activeCard.id,
          cardName: activeCard.name,
          cycle: cycle.slice(0, 7),
          closingDate,
          dueDate,
          amountCents: 0,
          lines: [],
        });
      const bill = invoices.get(id);
      bill.amountCents = safe(bill.amountCents + amountCents);
      bill.lines.push(line);
    }
  }
  // O marco legado2026 permanece compatível sem inventar ciclos anteriores.
  // Ao adicionar compras históricas, faturas efetivamente existentes não podem se sobrepor.
  const ordered = [...invoices.values()].sort(
    (a, b) =>
      a.cardId.localeCompare(b.cardId) || a.cycle.localeCompare(b.cycle),
  );
  for (let i = 1; i < ordered.length; i++) {
    const a = ordered[i - 1],
      b = ordered[i];
    if (
      a.cardId === b.cardId &&
      (b.closingDate <= a.closingDate || b.dueDate <= a.dueDate)
    )
      throw Error(
        'Há faturas anteriores com períodos sobrepostos. Mantenha as compras associadas e revise as datas.',
      );
  }
  return [...invoices.values()].sort(
    (a, b) => a.dueDate.localeCompare(b.dueDate) || a.id.localeCompare(b.id),
  );
}
/**
 * @param {import('./types').Ledger} ledger
 * @param {string} from
 * @param {string} to
 * @param {number} [initialCents]
 * @returns {import('./types').Projection}
 */
function projectLedger(ledger, from, to, initialCents = 0) {
  if (!ledger || typeof ledger !== 'object')
    throw Error('Laboratório inválido.');
  const { records, cards, purchases } = ledger;
  validate(records);
  if (records.some((r) => r.type === 'Cartão'))
    throw Error('Cartão deve vir de compras; faturas manuais não são aceitas.');
  const bills = invoiceSchedule(cards, purchases);
  // Fontes e derivados usam espaços de IDs distintos, mesmo quando o usuário repete textos.
  const financial = records.map((r) => ({
    ...r,
    id: JSON.stringify(['registro', r.id]),
  }));
  for (const bill of bills)
    financial.push({
      id: JSON.stringify(['fatura', bill.id]),
      type: 'Cartão',
      description: 'Fatura · ' + bill.cardName,
      date: bill.dueDate,
      amountCents: bill.amountCents,
      frequency: 'unico',
    });
  const result = project(financial, from, to, initialCents);
  return {
    ...result,
    recordOccurrences: occurrences(records, from, to),
    invoices: bills.filter((b) => b.dueDate >= from && b.dueDate <= to),
  };
}

function advance(d, n, f) {
  return f === 'unico'
    ? d
    : f === 'diaria' || f === 'semanal'
      ? addDays(d, n * (f === 'diaria' ? 1 : 7))
      : addMonths(d, n);
}
function structureAt(r, slot, kind = 'record') {
  let a = {
    slot: 0,
    date: r.date,
    frequency: kind === 'purchase' ? 'mensal' : r.frequency,
    editOffset: 0,
  };
  for (const e of r.structure?.segments || [])
    if (e.slot <= slot) a = e;
    else break;
  return a;
}
function calendarAt(r, slot, kind = 'record') {
  const a = structureAt(r, slot, kind);
  let result = { ...a };
  for (const [index, e] of (r.series?.edits || []).entries())
    if (e.slot <= slot && e.patch.date) {
      if (r.structure && index < a.editOffset && e.slot <= a.slot) continue;
      result = { ...a, date: e.patch.date, slot: e.anchorSlot };
    }
  return result;
}
function validateStructure(r, kind = 'record') {
  if (r.structure !== undefined) {
    const s = r.structure;
    if (
      !s ||
      typeof s !== 'object' ||
      Array.isArray(s) ||
      Object.keys(s).some(
        (k) => !['version', 'limit', 'segments', 'endDate'].includes(k),
      ) ||
      s.version !== 1 ||
      !(
        s.limit === null ||
        (Number.isSafeInteger(s.limit) && s.limit >= 1 && s.limit <= 200000)
      ) ||
      !Array.isArray(s.segments) ||
      !s.segments.length ||
      s.segments.length > 2000
    )
      throw Error('Calendário estrutural inválido.');
    if (
      (kind === 'purchase' || r.frequency === 'parcelado') &&
      s.limit !== r.installments
    )
      throw Error('Limite estrutural diverge das parcelas.');
    let last = -1;
    for (const e of s.segments) {
      if (
        !e ||
        Object.keys(e).some(
          (k) => !['slot', 'date', 'frequency', 'editOffset'].includes(k),
        ) ||
        !Number.isSafeInteger(e.slot) ||
        e.slot <= last ||
        e.slot >= (s.limit ?? Infinity) ||
        !FREQ.includes(e.frequency) ||
        !Number.isInteger(e.editOffset) ||
        e.editOffset < 0 ||
        e.editOffset > (r.series?.edits?.length || 0)
      )
        throw Error('Referência estrutural órfã ou inválida.');
      date(e.date);
      last = e.slot;
    }
    if (s.endDate !== undefined && s.endDate !== null) date(s.endDate);
    if (s.segments[0].slot !== 0)
      throw Error('Calendário sem referência original.');
    for (let i = 0; i < s.segments.length; i++) {
      const e = s.segments[i],
        end = s.segments[i + 1]?.slot ?? s.limit ?? Infinity;
      if (e.frequency === 'unico' && end > e.slot + 1)
        throw Error('Frequência única contém posições duplicadas.');
      if (
        e.frequency === 'parcelado' &&
        kind !== 'purchase' &&
        r.frequency !== 'parcelado'
      )
        throw Error('Calendário não pode inventar um contrato parcelado.');
    }
    if (
      s.endDate !== undefined &&
      s.endDate !== null &&
      (s.limit === null || nominalDate(r, s.limit - 1) > s.endDate)
    )
      throw Error('Calendário excede o término informado.');
  }
  if (r.allocation !== undefined) {
    const a = r.allocation;
    if (
      !(kind === 'purchase' || r.frequency === 'parcelado') ||
      !a ||
      typeof a !== 'object' ||
      Array.isArray(a) ||
      Object.keys(a).some((k) => !['amounts', 'counts'].includes(k)) ||
      !Array.isArray(a.amounts) ||
      !Array.isArray(a.counts) ||
      a.amounts.length !== r.installments ||
      a.counts.length !== r.installments ||
      r.installments < 1 ||
      r.installments > 600
    )
      throw Error('Distribuição de parcelas inválida.');
    let total = 0;
    for (let i = 0; i < a.amounts.length; i++) {
      const v = a.amounts[i];
      if (
        !Number.isSafeInteger(v) ||
        v < 0 ||
        !Number.isInteger(a.counts[i]) ||
        a.counts[i] <= i ||
        a.counts[i] > 600
      )
        throw Error('Centavos ou identidade de parcela inválidos.');
      total = safe(total + v);
    }
    if (r.amountMode === 'total' && total !== r.amountCents)
      throw Error('Distribuição diverge do total contratado.');
  }
}
function cardConfig(card, cycle) {
  let cfg = card;
  for (const h of card.history || [])
    if (h.fromCycle <= cycle) cfg = h;
    else break;
  return cfg;
}
function cycleDates(card, cycle) {
  const cfg = cardConfig(card, cycle);
  return {
    closingDate: calendarDay(cycle, cfg.closingDay),
    dueDate: calendarDay(
      cfg.dueDay <= cfg.closingDay ? addMonths(cycle, 1) : cycle,
      cfg.dueDay,
    ),
  };
}
function validateCardHistory(c) {
  if (c.history === undefined) return;
  if (!Array.isArray(c.history) || !c.history.length || c.history.length > 2000)
    throw Error('Histórico de cartão inválido.');
  let priorDate = '',
    priorCycle = '';
  const previous = { ...c, history: [] };
  for (const h of c.history) {
    if (
      !h ||
      Object.keys(h).some(
        (k) =>
          !['effectiveDate', 'fromCycle', 'closingDay', 'dueDay'].includes(k),
      )
    )
      throw Error('Configuração histórica inválida.');
    date(h.effectiveDate);
    date(h.fromCycle);
    if (
      !h.fromCycle.endsWith('-01') ||
      h.effectiveDate <= priorDate ||
      h.fromCycle <= priorCycle
    )
      throw Error('A data de início já passou ou está repetida.');
    for (const k of ['closingDay', 'dueDay'])
      if (!Number.isInteger(h[k]) || h[k] < 1 || h[k] > 31)
        throw Error('Dia histórico inválido.');
    const boundary =
      h.fromCycle === MIN_DATE
        ? '2015-12-31'
        : !previous.history.length && h.fromCycle === LEGACY_MIN_DATE
          ? '2025-12-31'
          : null;
    const prior = boundary
        ? { closingDate: boundary, dueDate: boundary }
        : cycleDates(previous, addMonths(h.fromCycle, -1)),
      old = cycleDates(previous, h.fromCycle),
      now = {
        closingDate: calendarDay(h.fromCycle, h.closingDay),
        dueDate: calendarDay(
          h.dueDay <= h.closingDay ? addMonths(h.fromCycle, 1) : h.fromCycle,
          h.dueDay,
        ),
      };
    if (
      old.closingDate <= h.effectiveDate ||
      now.closingDate <= h.effectiveDate ||
      now.closingDate <= prior.closingDate ||
      now.dueDate <= prior.dueDate
    )
      throw Error(
        'Configuração criaria sobreposição ou alteraria ciclo fechado.',
      );
    previous.history.push(h);
    priorDate = h.effectiveDate;
    priorCycle = h.fromCycle;
  }
}

const SCOPES = Object.freeze(['one', 'future', 'all']);
function limitOf(r, kind = 'record') {
  if (r.structure)
    return r.structure.limit === null ? Infinity : r.structure.limit;
  let n =
    kind === 'purchase'
      ? r.installments
      : r.frequency === 'unico'
        ? 1
        : r.frequency === 'parcelado'
          ? r.installments
          : Infinity;
  if (kind === 'record' && r.endDate) {
    let k = slotEstimate(r.endDate, r.date, r.frequency);
    while (k >= 0 && nominalDate(r, k) > r.endDate) k--;
    n = Math.min(n, k + 1);
  }
  return n;
}
function nominalDate(r, slot) {
  const a = structureAt(r, slot);
  return advance(a.date, slot - a.slot, a.frequency);
}
function slotEstimate(target, anchor, frequency) {
  if (frequency === 'unico') return 0;
  if (frequency === 'diaria' || frequency === 'semanal')
    return Math.floor(
      (+date(target) - +date(anchor)) / DAY / (frequency === 'diaria' ? 1 : 7),
    );
  const a = date(target),
    b = date(anchor);
  return (
    (a.getUTCFullYear() - b.getUTCFullYear()) * 12 +
    a.getUTCMonth() -
    b.getUTCMonth()
  );
}
function validPatch(p, kind) {
  if (!p || typeof p !== 'object' || Array.isArray(p))
    throw Error('Alteração inválida.');
  const allowed =
    kind === 'purchase'
      ? ['date', 'description', 'amountCents', 'cardId', 'symbol']
      : ['date', 'description', 'amountCents', 'type', 'symbol', 'budgetId'];
  for (const [key, value] of Object.entries(p)) {
    if (!allowed.includes(key))
      throw Error('Campo de alteração não permitido: ' + key);
    if (key === 'date') date(value);
    if (key === 'amountCents' && (!Number.isSafeInteger(value) || value < 0))
      throw Error('Centavos da alteração inválidos.');
    if (key === 'description' && (typeof value !== 'string' || !value.trim()))
      throw Error('Descrição obrigatória.');
    if (key === 'type' && (!TYPES.includes(value) || value === 'Cartão'))
      throw Error('Tipo da alteração inválido.');
    if (key === 'cardId' && (typeof value !== 'string' || !value.trim()))
      throw Error('Cartão da alteração inválido.');
    if (key === 'symbol' && (typeof value !== 'string' || value.length > 16))
      throw Error('Símbolo inválido.');
    if (key === 'budgetId' && (typeof value !== 'string' || value.length > 120))
      throw Error('Orçamento da alteração inválido.');
  }
}
function validateSeries(r, kind = 'record', cards = []) {
  if (r.series === undefined) return;
  const s = r.series,
    n = limitOf(r, kind),
    validSlot = (k) => Number.isSafeInteger(k) && k >= 0 && k < n;
  if (
    !s ||
    typeof s !== 'object' ||
    Array.isArray(s) ||
    Object.keys(s).some(
      (k) => !['exceptions', 'edits', 'deletedFrom', 'deleted'].includes(k),
    )
  )
    throw Error('Estrutura de série inválida.');
  if (s.deleted !== undefined && typeof s.deleted !== 'boolean')
    throw Error('Exclusão inválida.');
  if (s.deletedFrom !== undefined && !validSlot(s.deletedFrom))
    throw Error('Ponto de exclusão inválido.');
  if (
    s.exceptions !== undefined &&
    (!s.exceptions ||
      typeof s.exceptions !== 'object' ||
      Array.isArray(s.exceptions))
  )
    throw Error('Exceções inválidas.');
  function inspect(p) {
    validPatch(p, kind);
    if (p.cardId && !cards.some((c) => c.id === p.cardId))
      throw Error('Cartão da alteração inexistente.');
  }
  for (const [key, e] of Object.entries(s.exceptions || {})) {
    if (
      !/^(0|[1-9]\d*)$/.test(key) ||
      !validSlot(Number(key)) ||
      !e ||
      typeof e !== 'object' ||
      Array.isArray(e) ||
      Object.keys(e).some((k) => !['patch', 'deleted'].includes(k))
    )
      throw Error('Exceção inválida.');
    if (e.deleted !== undefined && typeof e.deleted !== 'boolean')
      throw Error('Exclusão individual inválida.');
    if (e.patch) inspect(e.patch);
  }
  if (s.edits !== undefined && !Array.isArray(s.edits))
    throw Error('Alterações futuras inválidas.');
  for (const e of s.edits || []) {
    if (
      !e ||
      !validSlot(e.slot) ||
      !validSlot(e.anchorSlot) ||
      Object.keys(e).some((k) => !['slot', 'anchorSlot', 'patch'].includes(k))
    )
      throw Error('Alteração futura inválida.');
    inspect(e.patch);
  }
}
function stateAt(r, slot) {
  const state = {
    description: r.description,
    type: r.type,
    cardId: r.cardId,
    ...(r.symbol !== undefined ? { symbol: r.symbol } : {}),
    ...(r.budgetId !== undefined ? { budgetId: r.budgetId } : {}),
  };
  let anchor = null;
  for (const e of r.series?.edits || [])
    if (slot >= e.slot) {
      for (const [k, v] of Object.entries(e.patch))
        if (k === 'date') anchor = { date: v, slot: e.anchorSlot };
        else state[k] = v;
    }
  return { state, anchor };
}
function isDeleted(r, slot) {
  return !!(
    r.series?.deleted ||
    slot >= (r.series?.deletedFrom ?? Infinity) ||
    r.series?.exceptions?.[slot]?.deleted
  );
}
function effectiveRecord(r, slot) {
  if (slot < 0 || slot >= limitOf(r) || isDeleted(r, slot)) return null;
  const o = baseOccurrence(r, slot);
  if (!o) return null;
  const { state, anchor } = stateAt(r, slot),
    exception = r.series?.exceptions?.[slot]?.patch || {};
  const cal = calendarAt(r, slot);
  let d = advance(cal.date, slot - cal.slot, cal.frequency);
  const merged = { ...o, ...state, date: d, ...exception };
  merged.deltaCents =
    merged.type === 'Entrada' ? merged.amountCents : -merged.amountCents;
  return merged;
}
function candidateSlots(r, from, to) {
  const n = Math.min(limitOf(r), r.series?.deletedFrom ?? Infinity);
  if (r.series?.deleted) return [];
  const boundaries = [
      ...new Set([
        0,
        ...(r.series?.edits || []).map((e) => e.slot),
        ...(r.structure?.segments || []).map((e) => e.slot),
      ]),
    ].sort((a, b) => a - b),
    slots = new Set();
  for (let i = 0; i < boundaries.length; i++) {
    const start = boundaries[i],
      end = Math.min(n, boundaries[i + 1] ?? Infinity);
    if (start >= end) continue;
    const a = calendarAt(r, start);
    const low = Math.max(
        start,
        a.slot + slotEstimate(from, a.date, a.frequency) - 1,
      ),
      high = Math.min(
        end - 1,
        a.slot + slotEstimate(to, a.date, a.frequency) + 1,
        a.slot + slotEstimate(MAX_DATE, a.date, a.frequency),
      );
    if (high - low > 200000)
      throw Error(
        'A consulta ultrapassa 200 mil lançamentos. Escolha um período menor.',
      );
    for (let k = low; k <= high; k++) slots.add(k);
  }
  // Exceções deslocadas entram mesmo fora do intervalo das datas nominais.
  for (const key of Object.keys(r.series?.exceptions || {}))
    if (Number(key) < n) slots.add(Number(key));
  return [...slots].sort((a, b) => a - b);
}
/**
 * @param {import('./types').Ledger} ledger
 * @param {'record'|'purchase'} kind
 * @param {string} id
 * @param {number} slot
 * @param {import('./types').SeriesScope} scope
 * @param {import('./types').SeriesPatch|null} [patch]
 * @returns {import('./types').Ledger}
 */
function change(ledger, kind, id, slot, scope, patch = null) {
  if (
    !['record', 'purchase'].includes(kind) ||
    !SCOPES.includes(scope) ||
    !Number.isSafeInteger(slot) ||
    slot < 0
  )
    throw Error('Operação ou alcance inválido.');
  validate(ledger.records);
  validatePurchases(ledger.purchases, ledger.cards);
  const key = kind === 'record' ? 'records' : 'purchases',
    source = ledger[key].find((r) => r.id === id);
  if (!source || slot >= limitOf(source, kind))
    throw Error('Lançamento não encontrado.');
  if (patch !== null) {
    validPatch(patch, kind);
    if (isDeleted(source, slot))
      throw Error('Não é possível editar um lançamento excluído.');
  }
  const next = JSON.parse(JSON.stringify(ledger)),
    r = next[key].find((r) => r.id === id);
  r.series ??= {};
  const s = r.series;
  if (patch === null) {
    if (scope === 'all') s.deleted = true;
    else if (scope === 'future')
      s.deletedFrom = Math.min(s.deletedFrom ?? Infinity, slot);
    else {
      s.exceptions ??= {};
      s.exceptions[slot] = { ...(s.exceptions[slot] || {}), deleted: true };
    }
  } else if (scope === 'one') {
    s.exceptions ??= {};
    s.exceptions[slot] = {
      ...(s.exceptions[slot] || {}),
      patch: { ...(s.exceptions[slot]?.patch || {}), ...patch },
    };
  } else {
    s.edits ??= [];
    s.edits.push({
      slot: scope === 'all' ? 0 : slot,
      anchorSlot: slot,
      patch: { ...patch },
    });
  }
  validate(next.records);
  validatePurchases(next.purchases, next.cards);
  // Verifica datas deslocadas e centavos antes de devolver qualquer alteração.
  if (kind === 'purchase') invoiceSchedule(next.cards, next.purchases);
  else if (!s.deleted) {
    const points = new Set([
      0,
      slot,
      ...(s.edits || []).map((e) => e.slot),
      ...Object.keys(s.exceptions || {}).map(Number),
    ]);
    for (const start of [0, ...(s.edits || []).map((e) => e.slot)]) {
      let first = start;
      const bound = Math.min(limitOf(r), s.deletedFrom ?? Infinity);
      while (first < bound && isDeleted(r, first)) first++;
      if (first < bound) points.add(first);
    }
    if (Number.isFinite(limitOf(r))) points.add(limitOf(r) - 1);
    for (const k of points) if (k >= 0 && k < limitOf(r)) effectiveRecord(r, k);
  }
  return next;
}

function dataLocalISO(reference){
 if(typeof reference==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(reference)){date(reference);return reference;}
 const d=reference instanceof Date?reference:new Date();
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
function mesInicio(ano,mes){return String(ano).padStart(4,'0')+'-'+String(mes).padStart(2,'0')+'-01';}
function mesFim(ano,mes){return String(ano).padStart(4,'0')+'-'+String(mes).padStart(2,'0')+'-'+String(days(ano,mes)).padStart(2,'0');}
const ECONOMIAS_RESGATE_PREFIX='economias-resgate-';
function sourceRecordId(row){
 const value=row&&typeof row==='object'?(row.seriesId||row.id):row;
 if(typeof value!=='string')return '';
 if(value.startsWith(ECONOMIAS_RESGATE_PREFIX))return value;
 try{const key=JSON.parse(value);if(Array.isArray(key)&&key[0]==='registro'&&typeof key[1]==='string')return key[1];}catch(_){}
 return value;
}
function isSavingsWithdrawal(row){return sourceRecordId(row).startsWith(ECONOMIAS_RESGATE_PREFIX);}
function monthlyReportType(row){
 const id=sourceRecordId(row);
 if(row.type==='Entrada'&&isSavingsWithdrawal({id}))return 'Economias';
 if(row.type==='Saída'&&(row.description||'').normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('pt-BR')==='cartão')return 'Cartão';
 return row.type;
}
function monthlyFinancialReport(data,start,end,projection){
 const totals={...projection.totals};
 const moved=projection.recordOccurrences.filter(row=>row.type==='Saída'&&monthlyReportType(row)==='Cartão').reduce((sum,row)=>sum+BigInt(row.amountCents),0n);
 if(moved>BigInt(totals['Saída'])||BigInt(totals.Cartão)+moved>BigInt(Number.MAX_SAFE_INTEGER))throw Error('Totais de Cartão fora dos limites.');
 totals['Saída']=Number(BigInt(totals['Saída'])-moved);
 totals.Cartão=Number(BigInt(totals.Cartão)+moved);
 const taken=(data.records||[]).filter(row=>isSavingsWithdrawal(row)&&row.date>=start&&row.date<=end).reduce((sum,row)=>sum+BigInt(row.amountCents),0n);
 const netEconomies=BigInt(projection.totals.Economias||0)-taken;
 const externalIncome=BigInt(projection.totals.Entrada||0)-taken;
 const limit=BigInt(Number.MAX_SAFE_INTEGER);
 if(netEconomies>limit||netEconomies< -limit||externalIncome<0n||externalIncome>limit)throw Error('Os valores de Economias não conferem. Revise os depósitos e retiradas.');
 totals.Entrada=Number(externalIncome);
 totals.Economias=Number(netEconomies);
 const delta=BigInt(totals.Entrada)-BigInt(totals['Saída'])-BigInt(totals['Diários'])-BigInt(totals.Economias)-BigInt(totals.Cartão);
 if(delta!==BigInt(projection.closingCents)-BigInt(projection.openingCents))throw Error('Não foi possível conferir o resumo das suas finanças.');
 return totals;
}
function calcularDadosFinanceiros(source,reference){
 if(!source||typeof source!=='object')throw Error('Base financeira ausente.');
 const today=dataLocalISO(reference),year=Number(today.slice(0,4));
 if(year<MIN_YEAR||year>9998)throw Error('Ano de referência fora do intervalo do motor financeiro.');
 const input={records:Array.isArray(source.records)?source.records:[],cards:Array.isArray(source.cards)?source.cards:[],purchases:Array.isArray(source.purchases)?source.purchases:[],...(Array.isArray(source.budgets)?{budgets:source.budgets}:{})};
 const finalDate=(year+1)+'-12-31',projection=projectLedger(input,MIN_DATE,finalDate,0);
 const saldoPorDia=new Map(projection.daily.map(day=>[day.date,day.balanceCents])),eventosPorMes=new Map();
 projection.occurrences.forEach(row=>{const key=row.date.slice(0,7);if(!eventosPorMes.has(key))eventosPorMes.set(key,[]);eventosPorMes.get(key).push(row);});
 const meses=[],mesesPorChave=new Map();
 for(let ano=MIN_YEAR;ano<=year+1;ano++)for(let mes=1;mes<=12;mes++){
  const start=mesInicio(ano,mes),end=mesFim(ano,mes),previous=start===MIN_DATE?null:addDays(start,-1);
  const initialCents=previous===null?projection.openingCents:(saldoPorDia.get(previous)??projection.openingCents);
  const forecastCents=saldoPorDia.get(end);
  if(!Number.isSafeInteger(forecastCents))throw Error('O motor não gerou o saldo de fechamento de '+start.slice(0,7)+'.');
  const currentCents=today<start?null:today>end?forecastCents:(saldoPorDia.get(today)??initialCents);
  const serieSaldo=projection.daily.filter(day=>day.date>=start&&day.date<=end).map(day=>({data:day.date,saldo:day.balanceCents/100}));
  const movimentacoes=(eventosPorMes.get(start.slice(0,7))||[]).map(row=>{
   const reportType=monthlyReportType(row),entrada=row.type==='Entrada';
   const tipoLancamento=reportType==='Diários'?'diarios':reportType==='Economias'?'economia':reportType==='Cartão'?'cartao':'normal';
   return {id:String(row.id),data:row.date,nome:row.description,categoria:row.symbol||'Outros',tipo:entrada?'entrada':'saida',tipoLancamento:tipoLancamento,valor:(entrada?1:-1)*row.amountCents/100,serieId:row.seriesId||null,ocorrencia:Number.isInteger(row.slot)?row.slot:null,parcela:Number.isInteger(row.installment)?row.installment:null};
  });
  const item={ano:ano,mes:mes,resumo:{inicial:initialCents/100,saldo:currentCents===null?null:currentCents/100,previsto:forecastCents/100},serieSaldo:serieSaldo,movimentacoes:movimentacoes};
  meses.push(item);mesesPorChave.set(start.slice(0,7),item);
 }
 const previsoesMensais=[];
 for(let ano=Math.max(MIN_YEAR,year-1);ano<=year+1;ano++)for(let mes=1;mes<=12;mes++){const key=String(ano).padStart(4,'0')+'-'+String(mes).padStart(2,'0'),item=mesesPorChave.get(key);previsoesMensais.push({ano:ano,mes:mes,previsto:item?item.resumo.previsto:0});}
 const atual=mesesPorChave.get(today.slice(0,7)),startAtual=mesInicio(year,Number(today.slice(5,7))),endAtual=mesFim(year,Number(today.slice(5,7)));
 const projecaoAtual=projectLedger(input,startAtual,endAtual,0);
 const relatorioAtual=monthlyFinancialReport(input,startAtual,endAtual,projecaoAtual);
 const porDesc=new Map();
 (projecaoAtual.occurrences||[]).forEach(row=>{
  if(row.type==='Entrada'||row.type==='Economias')return;
  const nome=String(row.description||row.type||'Outros').trim();
  porDesc.set(nome,(porDesc.get(nome)||0)+(Number(row.amountCents)||0));
 });
 const categorias=Array.from(porDesc.entries()).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([nome,cents])=>({nome:nome,valor:cents/100}));
 const dashboard={receitas:relatorioAtual.Entrada/100,despesas:(relatorioAtual['Saída']+relatorioAtual['Diários']+relatorioAtual.Cartão)/100,saldo:atual&&atual.resumo.saldo!==null?atual.resumo.saldo:0,economia:relatorioAtual.Economias/100,categorias:categorias};
 return {meses:meses,previsoesMensais:previsoesMensais,dashboard:dashboard,projection:projection};
}
function validarLedgerOficial(source){
 if(!source||typeof source!=='object'||Array.isArray(source))throw Error('Base financeira oficial inválida.');
 const records=Array.isArray(source.records)?source.records:null;
 const cards=Array.isArray(source.cards)?source.cards:null;
 const purchases=Array.isArray(source.purchases)?source.purchases:null;
 if(!records||!cards||!purchases)throw Error('Estrutura oficial incompleta (records, cards ou purchases ausente).');
 for(const r of records){
  if(!r||typeof r!=='object')throw Error('Registro inválido no ledger.');
  const id=String(r.id||''),desc=String(r.description||'');
  if(r.type==='Cartão')throw Error('Cartão deve vir de compras; faturas manuais não são aceitas.');
  if(id.startsWith('["fatura",')||id.startsWith('["registro",'))throw Error('Registro projetado não pode ser gravado na fonte: '+id);
  if(r.type==='Saída'&&/^Fatura\s*[·•-]\s*/i.test(desc))throw Error('Fatura duplicada como Saída bloqueada antes do envio.');
 }
 validate(records);
 validatePurchases(purchases,cards);
 invoiceSchedule(cards,purchases);
 const cbList=Array.isArray(source.cashbackConversions)?source.cashbackConversions:(source.cashback&&Array.isArray(source.cashback.conversions)?source.cashback.conversions:[]);
 if(cbList.length){
  const ids=new Set(records.map(r=>String(r.id)));
  for(const conv of cbList){
   if(conv&&conv.recordId&&!conv.reversedAt&&!ids.has(String(conv.recordId)))throw Error('Conversão Cashback sem lançamento financeiro correspondente.');
  }
 }
 return true;
}
window.MotorFinanceiroV2=Object.freeze({projectLedger:projectLedger,invoiceSchedule:invoiceSchedule,occurrences:occurrences,days:days,addDays:addDays,MIN_DATE:MIN_DATE,calcularDadosFinanceiros:calcularDadosFinanceiros,monthlyFinancialReport:monthlyFinancialReport,validarLedgerOficial:validarLedgerOficial});
const api=window.MotorPrincipal||{};
window.MotorPrincipal=Object.freeze(Object.assign({},api,{calcularDadosFinanceiros:calcularDadosFinanceiros,validarLedgerOficial:validarLedgerOficial}));

})();
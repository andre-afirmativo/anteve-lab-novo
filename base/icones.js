/* ÍCONES CENTRAIS — SVGs de traço único, reutilizáveis em peças e subtelas. */
(function () {
  const base = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  const fim = '</svg>';
  window.ICONES = Object.freeze({
    entrada: base + '<path d="M17 7L7 17M7 9v8h8"/>' + fim,
    saida: base + '<path d="M7 17L17 7M9 7h8v8"/>' + fim,
    diarios: base + '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01"/>' + fim,
    cartao: base + '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>' + fim,
    calendario: base + '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>' + fim,
    economia: base + '<path d="M12 3v18M17 7.5c0-1.4-1.9-2.5-5-2.5S7 6.1 7 7.5s2.2 2.2 5 2.5 5 1.1 5 2.5-1.9 2.5-5 2.5-5-1.1-5-2.5"/>' + fim,
    alvo: base + '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>' + fim,
    desafio: base + '<path d="M12 3l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>' + fim,
    cashback: base + '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.5 9a7 7 0 0111.8-2L20 12M4 12l2.7 5a7 7 0 0011.8-2"/>' + fim,
    carteira: base + '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 9h18M16 14h2"/><path d="M6 6V4h11"/>' + fim,
    mais: base + '<path d="M12 5v14M5 12h14"/>' + fim,
    check: base + '<path d="M5 12l4 4L19 6"/>' + fim,
    dinheiro: base + '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 9h.01M18 15h.01"/>' + fim,
    seta: base + '<path d="M5 12h14M13 6l6 6-6 6"/>' + fim,
    calendarioCheck: base + '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 15l2 2 5-5"/>' + fim,
    bolsa: base + '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2M3 12h18"/>' + fim
  });


/* AUXILIAR ÚNICO — linha padrão de movimentação do Antevê Lab. */
(function () {
  const MOEDA = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const ROTULOS = { entrada: 'Entrada', saida: 'Saída', diarios: 'Diários', cartao: 'Cartão', economia: 'Economia' };
  function escapar(valor) {
    return String(valor == null ? '' : valor).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function tipo(item) {
    const declarado = String(item && (item.tipoLancamento || '')).toLowerCase();
    if (ROTULOS[declarado]) return declarado;
    const categoria = String(item && item.categoria || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (categoria.indexOf('diar') >= 0) return 'diarios';
    if (categoria.indexOf('cartao') >= 0) return 'cartao';
    if (categoria.indexOf('economia') >= 0 || categoria.indexOf('reserva') >= 0) return 'economia';
    return item && item.tipo === 'entrada' ? 'entrada' : 'saida';
  }
  function dataCurta(iso) {
    const partes = String(iso || '').split('-');
    if (partes.length === 3 && partes[0].length === 4) return partes[2] + '/' + partes[1];
    const br = String(iso || '').match(/^(\d{2})\/(\d{2})\/\d{4}$/);
    return br ? br[1] + '/' + br[2] : String(iso || '—');
  }
  function valor(item) {
    const n = Number(item && item.valor) || 0;
    return (n < 0 ? '− ' : n > 0 ? '+ ' : '') + MOEDA.format(Math.abs(n));
  }
  function render(item, opcoes) {
    const config = opcoes || {}, chave = tipo(item);
    const icone = window.ICONES && window.ICONES[chave] ? window.ICONES[chave] : '';
    const nome = escapar(item && item.nome || 'Movimentação');
    const identificador = escapar(item && item.id || '');
    const descricao = nome + ', ' + ROTULOS[chave] + ', ' + dataCurta(item && item.data);
    const conteudo = '<span class="lm__icone" aria-hidden="true">' + icone + '</span>'
      + '<span class="lm__texto"><strong>' + nome + '</strong><small>' + ROTULOS[chave] + ' · ' + dataCurta(item && item.data) + '</small></span>'
      + '<strong class="lm__valor">' + escapar(valor(item)) + '</strong>';
    if (config.clicavel) return '<button type="button" class="lm__linha lm__linha--clicavel" data-lm-movimento="' + identificador + '" aria-label="Abrir ' + escapar(descricao) + '">' + conteudo + '</button>';
    return '<div class="lm__linha">' + conteudo + '</div>';
  }
  window.LinhaMovimentacao = Object.freeze({
    tipo: tipo,
    rotulo: function (item) { return ROTULOS[tipo(item)]; },
    dataCurta: dataCurta,
    valor: valor,
    render: render
  });
})();
})();
/* ÍCONES CENTRAIS — SVGs de traço único, reutilizáveis em peças e subtelas. */
(function () {
  const base = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  const fim = '</svg>';
  window.ICONES = Object.freeze({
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
})();
/* ==========================================================================
   TELA: RECURSOS — catálogo V2, sem subtelas nesta etapa.
   ========================================================================== */
(function () {
  const SECOES = [
    { titulo: 'Financeiro', itens: ['Contas', 'Cartões', 'Diários', 'Economia', 'Objetivos', 'Desafios', 'Cashback'] },
    { titulo: 'Ferramentas', itens: ['Calculadora', 'Porcentagem', 'Juros compostos', 'Parcelas', 'Metas'] },
    { titulo: 'Consultas', itens: ['Resumo', 'Atividades', 'Exportar informações'] },
    { titulo: 'Organização', itens: ['Notas', 'Lista de Compras', 'Lixeira'] }
  ];

  function escapar(valor) {
    return String(valor).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function render(container) {
    if (!container) return false;
    container.innerHTML = '<section class="recursos" aria-label="Recursos">'
      + '<header class="rec__cabecalho"><h1>Recursos</h1><p>Acesse as áreas e ferramentas do Antevê.</p></header>'
      + SECOES.map(function (secao) {
        return '<section class="rec__secao"><h2>' + escapar(secao.titulo) + '</h2><div class="rec__itens">'
          + secao.itens.map(function (nome) {
            return '<button type="button" class="rec__item" data-recurso="' + escapar(nome) + '">'
              + '<span class="rec__item-texto"><strong>' + escapar(nome) + '</strong></span>'
              + '<span class="rec__seta" aria-hidden="true">›</span></button>';
          }).join('') + '</div></section>';
      }).join('')
      + '<p class="rec__aviso" role="status" aria-live="polite"></p></section>';

    if (!container._recursosDelegado) {
      container.addEventListener('click', function (evento) {
        const item = evento.target.closest('[data-recurso]');
        if (!item || !container.contains(item)) return;
        const aviso = container.querySelector('.rec__aviso');
        if (aviso) aviso.textContent = item.getAttribute('data-recurso') + ' — Em breve';
        if (aviso) aviso.classList.add('rec__aviso--visivel');
      });
      container._recursosDelegado = true;
    }
    return true;
  }

  window.Recursos = { render: render };
})();

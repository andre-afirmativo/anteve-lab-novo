/* CAMPO DE DATA — interface compartilhada sobre a peça Calendario. */
(function () {
  function escapar(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
    });
  }
  function dataISO(d) {
    return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
  }
  function dataBR(iso) {
    const p = String(iso || '').split('-');
    return p.length === 3 ? p[2]+'/'+p[1]+'/'+p[0] : 'Selecionar data';
  }
  function html(name, label, value) {
    const hoje = dataISO(new Date());
    const inicial = /^\d{4}-\d{2}-\d{2}$/.test(String(value || '')) ? value : hoje;
    return '<div class="rf__campo-data" data-campo-data>'
      + '<span class="rf__campo-data-label">'+escapar(label || 'Data')+'</span>'
      + '<input type="hidden" name="'+escapar(name)+'" value="'+inicial+'">'
      + '<button type="button" class="rf__campo-data-botao" data-campo-data-abrir aria-haspopup="dialog" aria-expanded="false">'
      + '<span data-campo-data-valor>'+dataBR(inicial)+'</span><span aria-hidden="true">⌄</span></button>'
      + '<div class="rf__campo-data-painel" data-campo-data-painel hidden></div></div>';
  }
  function iniciar(container) {
    if (!container || container._campoDataDelegado) return;
    container._campoDataDelegado = true;
    container.addEventListener('click', function (evento) {
      const botao = evento.target.closest('[data-campo-data-abrir]');
      if (!botao || !container.contains(botao)) return;
      const campo = botao.closest('[data-campo-data]');
      const oculto = campo && campo.querySelector('input[type="hidden"]');
      const painel = campo && campo.querySelector('[data-campo-data-painel]');
      if (!campo || !oculto || !painel || !window.Calendario) return;
      if (!painel.hidden) {
        painel.hidden = true;
        botao.setAttribute('aria-expanded', 'false');
        return;
      }
      painel.hidden = false;
      botao.setAttribute('aria-expanded', 'true');
      const atualizar = function (data) {
        oculto.value = dataISO(data);
        const texto = campo.querySelector('[data-campo-data-valor]');
        if (texto) texto.textContent = dataBR(oculto.value);
        painel.hidden = true;
        botao.setAttribute('aria-expanded', 'false');
        oculto.dispatchEvent(new Event('change', { bubbles: true }));
      };
      if (!campo._calendario) {
        campo._calendario = window.Calendario.criar(painel, {
          valor: new Date(oculto.value+'T12:00:00'),
          modo: 'dia',
          onSelecionar: atualizar,
          onFechar: function () {
            painel.hidden = true;
            botao.setAttribute('aria-expanded', 'false');
          }
        });
      }
      campo._calendario.abrir(new Date(oculto.value+'T12:00:00'), 'dia');
    });
  }
  window.CampoData = Object.freeze({ html: html, iniciar: iniciar, dataISO: dataISO, dataBR: dataBR });
})();
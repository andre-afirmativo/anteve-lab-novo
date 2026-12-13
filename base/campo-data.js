/* CAMPO DE DATA — botão próprio integrado ao Calendário compartilhado. */
(function () {
  function escapar(valor) {
    return String(valor == null ? '' : valor).replace(/[&<>"']/g, function (c) {
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
    });
  }

  function dataISO(data) {
    const d = data instanceof Date ? data : new Date(data);
    if (!Number.isFinite(d.getTime())) return '';
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  }

  function normalizarISO(valor) {
    if (valor instanceof Date) return dataISO(valor);
    const texto = String(valor == null ? '' : valor).trim();
    let partes = texto.match(/^(\d{4})-(\d{2})-(\d{2})(?:$|T)/);
    if (partes) {
      const ano = Number(partes[1]), mes = Number(partes[2]), dia = Number(partes[3]);
      const teste = new Date(ano, mes - 1, dia);
      return teste.getFullYear() === ano && teste.getMonth() === mes - 1 && teste.getDate() === dia
        ? partes[1] + '-' + partes[2] + '-' + partes[3] : '';
    }
    partes = texto.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (partes) {
      const dia = Number(partes[1]), mes = Number(partes[2]), ano = Number(partes[3]);
      const teste = new Date(ano, mes - 1, dia);
      return teste.getFullYear() === ano && teste.getMonth() === mes - 1 && teste.getDate() === dia
        ? partes[3] + '-' + partes[2] + '-' + partes[1] : '';
    }
    return '';
  }

  function dataBR(valor) {
    const iso = normalizarISO(valor);
    return iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : 'Selecionar data';
  }

  function html(nome, rotulo, valor, opcoes) {
    const config = opcoes || {};
    const inicial = valor == null ? dataISO(new Date()) : normalizarISO(valor);
    const texto = inicial ? dataBR(inicial) : (config.placeholder || 'Selecionar data');
    const label = rotulo || 'Data';
    const requerido = config.required ? ' data-campo-data-required="true" aria-required="true"' : '';
    const desabilitado = config.disabled ? ' disabled aria-disabled="true"' : '';
    const id = config.id ? ' id="' + escapar(config.id) + '"' : '';
    const aria = config.ariaLabel || label;
    return '<div class="rf__campo-data" data-campo-data>'
      + '<span class="rf__campo-data-label">' + escapar(label) + '</span>'
      + '<input type="hidden" name="' + escapar(nome || 'data') + '" value="' + escapar(inicial) + '" data-campo-data-valor-input>'
      + '<button type="button" class="rf__campo-data-botao" data-campo-data-abrir aria-haspopup="dialog" aria-expanded="false" aria-label="' + escapar(aria) + '" data-placeholder="' + escapar(config.placeholder || 'Selecionar data') + '"' + requerido + desabilitado + id + '>'
      + '<span data-campo-data-valor>' + escapar(texto) + '</span><span class="campo-selecao__seta" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></span></button>'
      + '<div class="rf__campo-data-painel" data-campo-data-painel hidden></div></div>';
  }

  function render(configuracao) {
    const config = configuracao || {};
    const nome = config.nome || config.name || 'data';
    const label = config.label || config.rotulo || 'Data';
    const valor = Object.prototype.hasOwnProperty.call(config, 'valor') ? config.valor : config.value;
    return html(nome, label, valor, config);
  }

  function ocultoDo(campo) {
    return campo && (campo.querySelector('[data-campo-data-valor-input]') || campo.querySelector('input[type="hidden"]'));
  }

  function atualizarCampo(campo) {
    if (!campo || !campo.matches || !campo.matches('[data-campo-data]')) return;
    const oculto = ocultoDo(campo);
    const botao = campo.querySelector('[data-campo-data-abrir]');
    const texto = campo.querySelector('[data-campo-data-valor]');
    if (!oculto || !botao || !texto) return;
    texto.textContent = oculto.value ? dataBR(oculto.value) : (botao.dataset.placeholder || 'Selecionar data');
    botao.setAttribute('aria-expanded', 'false');
  }

  function converterDataNativa(input) {
    if (!input || input.tagName !== 'INPUT' || input.type !== 'date' || input.dataset.campoDataConvertido === 'true') return;
    const valor = normalizarISO(input.value);
    const label = input.getAttribute('aria-label') || input.getAttribute('title') || input.dataset.label || input.placeholder || 'Data';
    const campo = document.createElement('div');
    campo.className = 'rf__campo-data';
    campo.setAttribute('data-campo-data', '');

    const legenda = document.createElement('span');
    legenda.className = 'rf__campo-data-label';
    legenda.textContent = label;
    campo.appendChild(legenda);

    const oculto = document.createElement('input');
    oculto.type = 'hidden';
    if (input.name) oculto.name = input.name;
    oculto.value = valor;
    oculto.setAttribute('data-campo-data-valor-input', '');
    if (input.disabled) oculto.disabled = true;
    if (input.hasAttribute('form')) oculto.setAttribute('form', input.getAttribute('form'));
    campo.appendChild(oculto);

    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'rf__campo-data-botao';
    if (input.id) botao.id = input.id;
    botao.setAttribute('data-campo-data-abrir', '');
    botao.setAttribute('aria-haspopup', 'dialog');
    botao.setAttribute('aria-expanded', 'false');
    botao.setAttribute('aria-label', label);
    if (input.required) {
      botao.setAttribute('data-campo-data-required', 'true');
      botao.setAttribute('aria-required', 'true');
    }
    if (input.disabled) {
      botao.disabled = true;
      botao.setAttribute('aria-disabled', 'true');
    }
    if (input.title) botao.title = input.title;
    const texto = document.createElement('span');
    texto.setAttribute('data-campo-data-valor', '');
    texto.textContent = valor ? dataBR(valor) : (input.placeholder || 'Selecionar data');
    botao.dataset.placeholder = input.placeholder || 'Selecionar data';
    const seta = document.createElement('span');
    seta.setAttribute('aria-hidden', 'true');
    seta.textContent = '⌄';
    botao.appendChild(texto);
    botao.appendChild(seta);
    campo.appendChild(botao);

    const painel = document.createElement('div');
    painel.className = 'rf__campo-data-painel';
    painel.setAttribute('data-campo-data-painel', '');
    painel.hidden = true;
    campo.appendChild(painel);
    input.replaceWith(campo);
  }

  function prepararRaiz(raiz) {
    if (!raiz) return;
    if (raiz.nodeType === 1 && raiz.matches && raiz.matches('input[type="date"]')) converterDataNativa(raiz);
    if (raiz.querySelectorAll) raiz.querySelectorAll('input[type="date"]').forEach(converterDataNativa);
    if (raiz.nodeType === 1 && raiz.matches && raiz.matches('[data-campo-data]')) atualizarCampo(raiz);
    if (raiz.querySelectorAll) raiz.querySelectorAll('[data-campo-data]').forEach(atualizarCampo);
  }

  let overlayData = null, conteudoOverlayData = null;
  let campoDataAtivo = null, painelDataAtivo = null, botaoDataAtivo = null;

  function garantirOverlayData() {
    if (overlayData) return overlayData;
    overlayData = document.createElement('div');
    overlayData.className = 'rf__campo-data-overlay';
    overlayData.hidden = true;
    overlayData.innerHTML = '<section class="rf__campo-data-folha" role="dialog" aria-modal="true" aria-label="Selecionar data">'
      + '<header class="rf__campo-data-topo"><strong data-campo-data-titulo>Selecionar data</strong>'
      + '<button type="button" class="rf__campo-data-fechar" data-campo-data-fechar aria-label="Fechar calendário">×</button></header>'
      + '<div class="rf__campo-data-conteudo" data-campo-data-conteudo></div></section>';
    conteudoOverlayData = overlayData.querySelector('[data-campo-data-conteudo]');
    overlayData.addEventListener('click', function (evento) {
      if (evento.target === overlayData || evento.target.closest('[data-campo-data-fechar]')) fecharCampoData(true);
    });
    document.body.appendChild(overlayData);
    return overlayData;
  }

  function teclaEscapeData(evento) {
    if (evento.key === 'Escape' && overlayData && !overlayData.hidden) {
      evento.preventDefault();
      fecharCampoData(true);
    }
  }

  function fecharCampoData(devolverFoco) {
    if (!overlayData || overlayData.hidden) return;
    const campo = campoDataAtivo, painel = painelDataAtivo, botao = botaoDataAtivo;
    overlayData.hidden = true;
    overlayData.classList.remove('rf__campo-data-overlay--aberto');
    if (painel && campo) {
      painel.hidden = true;
      campo.appendChild(painel);
    }
    if (botao) botao.setAttribute('aria-expanded', 'false');
    document.removeEventListener('keydown', teclaEscapeData, true);
    campoDataAtivo = null;
    painelDataAtivo = null;
    botaoDataAtivo = null;
    if (devolverFoco && botao && document.contains(botao)) botao.focus();
  }

  function abrirCampo(botao) {
    const campo = botao && botao.closest('[data-campo-data]');
    const oculto = ocultoDo(campo);
    const painel = campo && campo.querySelector('[data-campo-data-painel]');
    if (!campo || !oculto || !painel || botao.disabled || !window.Calendario) return;

    if (overlayData && !overlayData.hidden) {
      if (botaoDataAtivo === botao) { fecharCampoData(false); return; }
      fecharCampoData(false);
    }

    const overlay = garantirOverlayData();
    campoDataAtivo = campo;
    painelDataAtivo = painel;
    botaoDataAtivo = botao;
    overlay.querySelector('[data-campo-data-titulo]').textContent = botao.getAttribute('aria-label') || 'Selecionar data';
    conteudoOverlayData.appendChild(painel);
    painel.hidden = false;
    overlay.hidden = false;
    overlay.classList.add('rf__campo-data-overlay--aberto');
    botao.setAttribute('aria-expanded', 'true');
    document.addEventListener('keydown', teclaEscapeData, true);

    const atualizar = function (data) {
      oculto.value = dataISO(data);
      const texto = campo.querySelector('[data-campo-data-valor]');
      if (texto) texto.textContent = dataBR(oculto.value);
      oculto.dispatchEvent(new Event('input', { bubbles: true }));
      oculto.dispatchEvent(new Event('change', { bubbles: true }));
      fecharCampoData(false);
    };

    if (!campo._calendario) {
      campo._calendario = window.Calendario.criar(painel, {
        valor: normalizarISO(oculto.value) ? new Date(oculto.value + 'T12:00:00') : new Date(),
        modo: 'dia',
        onSelecionar: atualizar,
        onFechar: function () { fecharCampoData(true); }
      });
    }
    const inicial = normalizarISO(oculto.value) ? new Date(oculto.value + 'T12:00:00') : new Date();
    campo._calendario.abrir(inicial, 'dia');
  }

  let observer = null;
  let bodyDelegado = false;

  function iniciar(container) {
    const corpo = document.body;
    if (!corpo) return;
    prepararRaiz(container || corpo);

    if (!bodyDelegado) {
      corpo.addEventListener('click', function (evento) {
        const botao = evento.target.closest && evento.target.closest('[data-campo-data-abrir]');
        if (botao && corpo.contains(botao)) abrirCampo(botao);
      });
      corpo.addEventListener('submit', function (evento) {
        const form = evento.target;
        if (!form || form.tagName !== 'FORM') return;
        const obrigatorios = Array.from(form.querySelectorAll('[data-campo-data-required="true"]'));
        for (const botao of obrigatorios) {
          const campo = botao.closest('[data-campo-data]');
          const oculto = ocultoDo(campo);
          const invalido = !oculto || !normalizarISO(oculto.value);
          botao.setAttribute('aria-invalid', invalido ? 'true' : 'false');
          if (invalido) {
            evento.preventDefault();
            evento.stopImmediatePropagation();
            botao.focus();
            return;
          }
        }
      }, true);
      bodyDelegado = true;
    }

    if (!observer && window.MutationObserver) {
      observer = new MutationObserver(function (registros) {
        registros.forEach(function (registro) {
          if (registro.type === 'childList') {
            registro.addedNodes.forEach(function (no) {
              if (no.nodeType === 1) prepararRaiz(no);
            });
          } else if (registro.type === 'attributes' && registro.target.tagName === 'INPUT'
              && registro.target.type === 'date') {
            converterDataNativa(registro.target);
          }
        });
      });
      observer.observe(corpo, { childList: true, subtree: true, attributes: true, attributeFilter: ['type'] });
    }
  }

  window.CampoData = Object.freeze({
    html: html,
    render: render,
    iniciar: iniciar,
    vincular: iniciar,
    dataISO: dataISO,
    dataBR: dataBR
  });

  if (document.body) iniciar(document.body);
  else document.addEventListener('DOMContentLoaded', function () { iniciar(document.body); }, { once: true });
})();

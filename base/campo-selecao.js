/* PEÇA ÚNICA: CAMPO DE SELEÇÃO — folha própria, mantendo o select como fonte de valor. */
(function () {
  let observer = null, overlay = null, selectAtivo = null, botaoAtivo = null;

  function escapar(valor) {
    return String(valor == null ? '' : valor).replace(/[&<>"']/g, function (c) {
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
    });
  }

  function rotulo(select) {
    return select.getAttribute('aria-label') || select.getAttribute('title') ||
      (select.name ? select.name.replace(/[-_]/g, ' ') : 'Selecionar opção');
  }

  function opcoesSelecionadas(select) {
    return Array.from(select.options).filter(function (opcao) { return opcao.selected; });
  }

  function atualizar(select) {
    if (!select || !select.classList.contains('campo-selecao__nativo')) return;
    const wrapper = select.parentElement;
    const botao = wrapper && wrapper.querySelector('.campo-selecao__botao');
    const texto = botao && botao.querySelector('.campo-selecao__texto');
    if (!botao || !texto) return;
    const selecionadas = opcoesSelecionadas(select);
    const placeholder = select.getAttribute('data-placeholder') ||
      (select.options.length && select.options[0].value === '' ? select.options[0].textContent.trim() : 'Selecionar');
    texto.textContent = selecionadas.length
      ? selecionadas.map(function (opcao) { return opcao.textContent.trim(); }).join(', ')
      : placeholder;
    botao.disabled = select.disabled;
    botao.setAttribute('aria-label', rotulo(select) + ': ' + texto.textContent);
    botao.setAttribute('aria-required', select.required ? 'true' : 'false');
    botao.setAttribute('aria-invalid', select.getAttribute('aria-invalid') || 'false');
    if (select.disabled) botao.setAttribute('aria-disabled', 'true');
    else botao.removeAttribute('aria-disabled');
  }

  function criarOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement('div');
    overlay.className = 'campo-selecao__overlay';
    overlay.hidden = true;
    overlay.innerHTML = '<section class="campo-selecao__folha" role="dialog" aria-modal="true" aria-label="Escolher opção">'
      + '<header class="campo-selecao__topo"><strong data-cs-titulo>Selecionar</strong>'
      + '<button type="button" class="campo-selecao__fechar" data-cs-fechar aria-label="Fechar">×</button></header>'
      + '<div class="campo-selecao__opcoes" data-cs-opcoes role="listbox"></div></section>';
    overlay.addEventListener('click', function (evento) {
      const fechar = evento.target.closest('[data-cs-fechar]');
      if (fechar || evento.target === overlay) { fecharFolha(true); return; }
      const opcao = evento.target.closest('[data-cs-indice]');
      if (opcao) escolher(Number(opcao.dataset.csIndice));
    });
    overlay.addEventListener('keydown', function (evento) {
      if (evento.key === 'Escape') { evento.preventDefault(); fecharFolha(true); }
    });
    document.body.appendChild(overlay);
    return overlay;
  }

  function renderizarOpcoes() {
    if (!selectAtivo || !overlay) return;
    const titulo = overlay.querySelector('[data-cs-titulo]');
    const lista = overlay.querySelector('[data-cs-opcoes]');
    titulo.textContent = rotulo(selectAtivo);
    lista.innerHTML = '';
    let grupoAtual = '';
    Array.from(selectAtivo.options).forEach(function (opcao, indice) {
      const grupo = opcao.parentElement && opcao.parentElement.tagName === 'OPTGROUP'
        ? opcao.parentElement.label : '';
      if (grupo && grupo !== grupoAtual) {
        const cabecalho = document.createElement('div');
        cabecalho.className = 'campo-selecao__grupo';
        cabecalho.textContent = grupo;
        lista.appendChild(cabecalho);
        grupoAtual = grupo;
      }
      const linha = document.createElement('button');
      linha.type = 'button';
      linha.className = 'campo-selecao__opcao';
      linha.dataset.csIndice = String(indice);
      linha.disabled = opcao.disabled || (opcao.parentElement && opcao.parentElement.disabled);
      linha.setAttribute('role', 'option');
      linha.setAttribute('aria-selected', opcao.selected ? 'true' : 'false');
      const marcador = document.createElement('span');
      marcador.className = 'campo-selecao__marcador';
      marcador.textContent = opcao.selected ? '✓' : '';
      const texto = document.createElement('span');
      texto.className = 'campo-selecao__opcao-texto';
      texto.textContent = opcao.textContent.trim();
      linha.appendChild(marcador);
      linha.appendChild(texto);
      lista.appendChild(linha);
    });
  }

  function abrir(select, botao) {
    if (!select || select.disabled) return;
    if (selectAtivo === select && overlay && !overlay.hidden) { fecharFolha(false); return; }
    selectAtivo = select;
    botaoAtivo = botao;
    criarOverlay();
    renderizarOpcoes();
    overlay.hidden = false;
    botao.setAttribute('aria-expanded', 'true');
    document.addEventListener('keydown', teclaGlobal, true);
    requestAnimationFrame(function () {
      if (overlay && !overlay.hidden) overlay.classList.add('campo-selecao__overlay--aberto');
    });
  }

  function teclaGlobal(evento) {
    if (evento.key === 'Escape' && overlay && !overlay.hidden) {
      evento.preventDefault();
      fecharFolha(true);
    }
  }

  function fecharFolha(devolverFoco) {
    if (!overlay || overlay.hidden) return;
    overlay.classList.remove('campo-selecao__overlay--aberto');
    overlay.hidden = true;
    document.removeEventListener('keydown', teclaGlobal, true);
    if (botaoAtivo) {
      botaoAtivo.setAttribute('aria-expanded', 'false');
      if (devolverFoco && document.contains(botaoAtivo)) botaoAtivo.focus();
    }
    selectAtivo = null;
    botaoAtivo = null;
  }

  function escolher(indice) {
    if (!selectAtivo || !selectAtivo.options[indice]) return;
    const opcao = selectAtivo.options[indice];
    if (opcao.disabled) return;
    const select = selectAtivo;
    let mudou = false;
    if (select.multiple) {
      opcao.selected = !opcao.selected;
      mudou = true;
    } else if (select.selectedIndex !== indice) {
      select.selectedIndex = indice;
      mudou = true;
    }
    atualizar(select);
    if (mudou) {
      select.dispatchEvent(new Event('input', { bubbles: true }));
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
    renderizarOpcoes();
    fecharFolha(true);
  }

  function transformar(select) {
    if (!select || select.tagName !== 'SELECT' || select.classList.contains('campo-selecao__nativo')) return;
    if (select.dataset.campoSelecaoIgnorar === 'true') return;
    const pai = select.parentNode;
    if (!pai) return;
    const wrapper = document.createElement('span');
    wrapper.className = 'campo-selecao';
    const classeOriginal = select.className;
    if (classeOriginal) wrapper.classList.add.apply(wrapper.classList, classeOriginal.split(/\s+/).filter(Boolean));
    pai.insertBefore(wrapper, select);
    wrapper.appendChild(select);

    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'campo-selecao__botao';
    botao.setAttribute('aria-haspopup', 'dialog');
    botao.setAttribute('aria-expanded', 'false');
    botao.innerHTML = '<span class="campo-selecao__texto"></span><span class="campo-selecao__seta" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></span>';
    wrapper.appendChild(botao);

    select.classList.add('campo-selecao__nativo');
    select.setAttribute('aria-hidden', 'true');
    select.tabIndex = -1;
    botao.addEventListener('click', function (evento) {
      evento.preventDefault();
      evento.stopPropagation();
      abrir(select, botao);
    });
    select.addEventListener('change', function () { atualizar(select); });
    select.addEventListener('invalid', function (evento) {
      evento.preventDefault();
      botao.setAttribute('aria-invalid', 'true');
      botao.focus();
    });
    if (select.form) select.form.addEventListener('reset', function () {
      requestAnimationFrame(function () { atualizar(select); });
    });
    atualizar(select);
  }

  function vincular(container) {
    const raiz = container || document;
    if (raiz.nodeType === 1 && raiz.tagName === 'SELECT') transformar(raiz);
    if (raiz.querySelectorAll) raiz.querySelectorAll('select').forEach(transformar);
    return raiz;
  }

  function iniciar(container) {
    const raiz = container || document.body;
    if (!raiz) return;
    vincular(raiz);

    // A observação é sempre global: chamadas feitas por telas não podem
    // desconectar o observer do body nem limitar a conversão ao formulário.
    if (observer || !document.body || !window.MutationObserver) return;
    observer = new MutationObserver(function (registros) {
      registros.forEach(function (registro) {
        if (registro.type === 'childList') {
          registro.addedNodes.forEach(function (no) {
            if (no.nodeType === 1) vincular(no);
          });
        } else if (registro.type === 'attributes') {
          const alvo = registro.target;
          if (alvo.tagName === 'SELECT') atualizar(alvo);
          else if (alvo.tagName === 'OPTION' && alvo.parentElement && alvo.parentElement.tagName === 'SELECT') atualizar(alvo.parentElement);
        }
      });
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['disabled', 'selected', 'label', 'value']
    });
  }

  window.CampoSelecao = { iniciar: iniciar, vincular: vincular, atualizar: atualizar, fechar: function () { fecharFolha(false); } };
  if (document.body) iniciar(document.body);
  else document.addEventListener('DOMContentLoaded', function () { iniciar(document.body); }, { once: true });
})();
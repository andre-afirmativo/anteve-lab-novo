/* SUBTELA: LISTA DE COMPRAS — fiel ao V2 (Shopping.jsx), Regras 3, 5 e 7, em memória. */
(function () {
  let tela = null, busca = '', mostrarMais = false, editando = null, gerenciar = false, iconeSelecionado = '';
  let confirmarExcluir = null, confirmarTimer = null;

  const UNIDADES = ['un.', 'kg', 'g', 'L', 'ml', 'pacote', 'caixa', 'dúzia'];

  const IC = {
    editar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4 12.5-12.5z"/></svg>',
    excluir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14a2 2 0 002 2h6a2 2 0 002-2l1-14"/></svg>',
    carinha: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01M8.5 14.5a4 4 0 007 0"/></svg>'
  };

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function norm(v) {
    return String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
  }

  function dados() {
    const raiz = window.DADOS_FICTICIOS || (window.DADOS_FICTICIOS = {});
    raiz.recursos = raiz.recursos || {};
    let list = raiz.recursos.listaCompras;
    if (Array.isArray(list) && list.length === 1 && list[0] && Array.isArray(list[0].entries)) {
      list = list[0];
      raiz.recursos.listaCompras = list;
    }
    if (!list || !Array.isArray(list.entries) || !Array.isArray(list.categories)) {
      if (window.MODO_DADOS_REAIS) {
        list = { id: 'main', categories: [], entries: Array.isArray(list) ? list : [] };
      } else {
        list = {
          id: 'main',
          categories: [
            { id: 'cat-horti', name: 'Hortifruti' },
            { id: 'cat-mercearia', name: 'Mercearia' },
            { id: 'cat-laticinios', name: 'Laticínios' },
            { id: 'cat-limpeza', name: 'Limpeza' }
          ],
          entries: [
            { id: 'demo-shop-01', name: 'Banana', icon: '🍎', quantity: 1, unit: 'dúzia', categoryId: 'cat-horti', checked: false },
            { id: 'demo-shop-02', name: 'Arroz', icon: '🍚', quantity: 2, unit: 'kg', categoryId: 'cat-mercearia', checked: false },
            { id: 'demo-shop-03', name: 'Leite', icon: '🥛', quantity: 2, unit: 'L', categoryId: 'cat-laticinios', checked: false },
            { id: 'demo-shop-04', name: 'Detergente', icon: '🧼', quantity: 1, unit: 'un.', categoryId: 'cat-limpeza', checked: true }
          ]
        };
      }
      raiz.recursos.listaCompras = list;
    }
    return list;
  }

  function salvarLista() {
    const list = dados();
    if (window.MODO_DADOS_REAIS && window.MotorSync && typeof window.MotorSync.salvarNota === 'function') {
      window.MotorSync.salvarNota('shopping-list-v1', [list]);
    }
  }

  function pedirConfirmacao(chave, fn) {
    if (confirmarExcluir === chave) {
      clearTimeout(confirmarTimer);
      confirmarExcluir = null;
      fn();
      return;
    }
    confirmarExcluir = chave;
    clearTimeout(confirmarTimer);
    confirmarTimer = setTimeout(function () { confirmarExcluir = null; render(); }, 4000);
    render();
  }

  function render() {
    if (!tela) return;
    const list = dados();
    const filtro = norm(busca.trim());
    const itens = list.entries.filter(function (i) { return !filtro || norm(i.name).includes(filtro); });
    const comprados = list.entries.filter(function (i) { return i.checked; }).length;
    const editItem = editando ? list.entries.find(function (x) { return x.id === editando; }) : null;

    const catOpts = '<option value="">Sem categoria</option>' + list.categories.map(function (c) {
      const sel = editItem && editItem.categoryId === c.id ? ' selected' : '';
      return '<option value="' + esc(c.id) + '"' + sel + '>' + esc(c.name) + '</option>';
    }).join('');
    const unOpts = '<option value="">Unidade</option>' + UNIDADES.map(function (u) {
      const sel = editItem && editItem.unit === u ? ' selected' : '';
      return '<option value="' + esc(u) + '"' + sel + '>' + esc(u) + '</option>';
    }).join('');
    const emojiBotao = iconeSelecionado || IC.carinha;

    // Agrupar por categoria
    const grupos = {};
    itens.forEach(function (it) {
      const cat = list.categories.find(function (c) { return c.id === it.categoryId; });
      const nomeCat = cat ? cat.name : 'Outros';
      if (!grupos[nomeCat]) grupos[nomeCat] = [];
      grupos[nomeCat].push(it);
    });

    const gruposHtml = Object.keys(grupos).map(function (nomeCat) {
      const linhas = grupos[nomeCat].map(function (it) {
        const id = esc(it.id), chave = 'shop:' + it.id, conf = confirmarExcluir === chave;
        const qtd = it.quantity ? ' · ' + it.quantity + (it.unit ? ' ' + it.unit : '') : '';
        return '<li class="lc__item' + (it.checked ? ' lc__item--ok' : '') + '">'
          + '<label class="lc__check"><input type="checkbox" data-shop-check="' + id + '"' + (it.checked ? ' checked' : '') + '>'
          + '<span>' + (it.icon ? it.icon + ' ' : '') + esc(it.name) + '<small>' + esc(qtd) + '</small></span></label>'
          + '<div class="lc__acoes">'
          + '<button type="button" class="ct__btn-icone" data-shop-editar="' + id + '" aria-label="Editar item" title="Editar">' + IC.editar + '</button>'
          + '<button type="button" class="ct__btn-icone' + (conf ? ' ct__btn-icone--confirmar' : '') + '" data-shop-excluir="' + id + '" aria-label="' + (conf ? 'Confirmar exclusão' : 'Excluir item') + '" title="' + (conf ? 'Confirmar' : 'Excluir') + '">' + IC.excluir + (conf ? '<span class="ct__confirmar-txt">Confirmar?</span>' : '') + '</button>'
          + '</div></li>';
      }).join('');
      return '<div class="lc__grupo"><h4 class="lc__cat">' + esc(nomeCat) + '</h4><ul class="lc__lista">' + linhas + '</ul></div>';
    }).join('');

    const gerenciarHtml = gerenciar ? '<div class="lc__cats">'
      + '<form class="lc__cat-form" data-shop-cat-form><input type="text" name="catNome" placeholder="Nova categoria" required><button type="submit" class="rf__botao">Adicionar</button></form>'
      + '<ul class="lc__lista">' + list.categories.map(function (c) {
        const id = esc(c.id), chave = 'cat:' + c.id, conf = confirmarExcluir === chave;
        return '<li class="lc__item"><span>' + esc(c.name) + '</span><button type="button" class="ct__btn-icone' + (conf ? ' ct__btn-icone--confirmar' : '') + '" data-shop-cat-excluir="' + id + '" aria-label="Excluir categoria">' + IC.excluir + (conf ? '<span class="ct__confirmar-txt">Confirmar?</span>' : '') + '</button></li>';
      }).join('') + '</ul></div>' : '';

    tela.corpo.innerHTML = '<section class="rf lc">'
      + '<form class="lc__form" data-shop-form>'
      + '<div class="lc__linha-add"><input type="text" name="nome" placeholder="Adicionar item na lista..." required value="' + esc(editItem ? editItem.name : '') + '">'
      + '<button type="submit" class="rf__botao">' + (editItem ? 'Salvar' : 'Adicionar') + '</button></div>'
      + '<div class="lc__extras-bar"><button type="button" class="lc__link" data-shop-mais>' + (mostrarMais || editItem ? 'Menos campos' : 'Mais campos') + '</button>'
      + (editItem ? '<button type="button" class="lc__link" data-shop-cancelar>Cancelar edição</button>' : '') + '</div>'
      + (mostrarMais || editItem
        ? '<div class="lc__extras"><input type="text" inputmode="decimal" name="quantidade" placeholder="Qtd" value="' + esc(editItem && editItem.quantity != null ? editItem.quantity : '') + '">'
          + '<select name="unidade">' + unOpts + '</select>'
          + '<select name="categoria">' + catOpts + '</select>'
          + '<button type="button" class="lc__emoji-botao" data-shop-emoji aria-label="Escolher emoji" title="Escolher emoji">' + emojiBotao + '</button></div>'
        : '')
      + '</form>'
      + '<input type="text" class="lc__busca" data-shop-busca placeholder="Buscar na lista..." value="' + esc(busca) + '">'
      + '<div class="lc__ferramentas">'
      + '<button type="button" class="rf__botao rf__botao--secundario" data-shop-cats>' + (gerenciar ? 'Fechar categorias' : 'Categorias') + '</button>'
      + (comprados ? '<button type="button" class="rf__botao rf__botao--secundario" data-shop-limpar>Limpar comprados (' + comprados + ')</button>' : '')
      + '<button type="button" class="rf__botao rf__botao--secundario" data-shop-exportar>Exportar</button>'
      + '</div>'
      + (confirmarLimpar && comprados ? '<div class="rf__confirmar"><p>Remover ' + comprados + ' ' + (comprados === 1 ? 'item comprado' : 'itens comprados') + '?</p><button type="button" class="rf__texto-botao" data-shop-limpar-cancelar>Cancelar</button><button type="button" class="rf__texto-botao" data-shop-limpar-confirmar>Confirmar exclusão</button></div>' : '')
      + gerenciarHtml
      + (gruposHtml || '<p class="rf__vazio">Nenhum item na lista de compras.</p>')
      + '</section>';
    if (window.CampoSelecao) window.CampoSelecao.vincular(tela.corpo);
  }

  function submit(e) {
    const fCat = e.target.closest('[data-shop-cat-form]');
    if (fCat) {
      e.preventDefault();
      const nome = fCat.elements.catNome.value.trim();
      if (!nome) return;
      dados().categories.push({ id: 'cat-' + Date.now(), name: nome });
      salvarLista();
      render();
      return;
    }
    const f = e.target.closest('[data-shop-form]');
    if (!f) return;
    e.preventDefault();
    const nome = f.elements.nome.value.trim();
    if (!nome) return;
    const list = dados();
    const qtd = f.elements.quantidade && f.elements.quantidade.value ? Number(String(f.elements.quantidade.value).replace(',', '.')) : null;
    const unit = f.elements.unidade ? f.elements.unidade.value || null : null;
    const catId = f.elements.categoria ? f.elements.categoria.value || null : null;
    const icon = iconeSelecionado;
    const atual = editando ? list.entries.find(function (x) { return x.id === editando; }) : null;
    if (atual) {
      atual.name = nome; atual.quantity = qtd; atual.unit = unit; atual.categoryId = catId; atual.icon = icon;
      editando = null;
    } else {
      list.entries.unshift({ id: 'shop-' + Date.now(), name: nome, icon: icon, quantity: qtd, unit: unit, categoryId: catId, checked: false });
    }
    iconeSelecionado = '';
    salvarLista();
    render();
  }

  let confirmarLimpar = false;
  function clicar(e) {
    if (e.target.closest('[data-shop-mais]')) { mostrarMais = !mostrarMais; render(); return; }
    if (e.target.closest('[data-shop-cancelar]')) { editando = null; iconeSelecionado = ''; render(); return; }
    if (e.target.closest('[data-shop-cats]')) { gerenciar = !gerenciar; render(); return; }
    if (e.target.closest('[data-shop-limpar]')) { confirmarLimpar = true; render(); return; }
    if (e.target.closest('[data-shop-limpar-cancelar]')) { confirmarLimpar = false; render(); return; }
    if (e.target.closest('[data-shop-limpar-confirmar]')) {
      confirmarLimpar = false;
      const list = dados();
      list.entries = list.entries.filter(function (x) { return !x.checked; });
      salvarLista();
      render();
      return;
    }
    if (e.target.closest('[data-shop-exportar]')) {
      const texto = dados().entries.map(function (x) {
        return (x.checked ? '[x] ' : '[ ] ') + (x.icon ? x.icon + ' ' : '') + x.name + (x.quantity ? ' (' + x.quantity + (x.unit ? ' ' + x.unit : '') + ')' : '');
      }).join('\n');
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
        alert('Não foi possível copiar automaticamente. Verifique as permissões do navegador ou copie os itens manualmente.');
        return;
      }
      navigator.clipboard.writeText(texto).then(function () {
        alert('Lista copiada!\n\n' + (texto || 'Lista vazia.'));
      }).catch(function () {
        alert('Não foi possível copiar a lista. Verifique as permissões do navegador e tente novamente.');
      });
      return;
    }
    const emoji = e.target.closest('[data-shop-emoji]');
    if (emoji) {
      if (window.SeletorEmoji) window.SeletorEmoji.abrir({ valor:iconeSelecionado, onSelecionar:function(valor){iconeSelecionado=valor;render();} });
      return;
    }
    const ed = e.target.closest('[data-shop-editar]');
    if (ed) {
      editando = ed.dataset.shopEditar;
      const item = dados().entries.find(function (x) { return x.id === editando; });
      iconeSelecionado = item && item.icon || '';
      mostrarMais = true; render(); return;
    }
    const ex = e.target.closest('[data-shop-excluir]');
    if (ex) {
      const id = ex.dataset.shopExcluir;
      pedirConfirmacao('shop:' + id, function () {
        const list = dados();
        list.entries = list.entries.filter(function (x) { return x.id !== id; });
        salvarLista();
        render();
      });
      return;
    }
    const catEx = e.target.closest('[data-shop-cat-excluir]');
    if (catEx) {
      const id = catEx.dataset.shopCatExcluir;
      pedirConfirmacao('cat:' + id, function () {
        const list = dados();
        list.categories = list.categories.filter(function (c) { return c.id !== id; });
        list.entries.forEach(function (r) { if (r.categoryId === id) r.categoryId = null; });
        salvarLista();
        render();
      });
    }
  }

  function alterar(e) {
    const chk = e.target.closest('[data-shop-check]');
    if (chk) {
      const row = dados().entries.find(function (x) { return x.id === chk.dataset.shopCheck; });
      if (row) { row.checked = chk.checked; salvarLista(); }
      render();
      return;
    }
    const b = e.target.closest('[data-shop-busca]');
    if (b) {
      busca = b.value;
      const pos = busca.length;
      render();
      const inp = tela.corpo.querySelector('[data-shop-busca]');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    }
  }

  function abrir() {
    tela = window.TelaInterna.abrir('Lista de Compras', 'lista-compras');
    if (!tela) return;
    tela.corpo.addEventListener('submit', submit);
    tela.corpo.addEventListener('click', clicar);
    tela.corpo.addEventListener('change', alterar);
    tela.corpo.addEventListener('input', alterar);
    busca = ''; mostrarMais = false; editando = null; gerenciar = false; iconeSelecionado = '';
    render();
  }

  window.SubtelaListaCompras = { abrir: abrir };
})();
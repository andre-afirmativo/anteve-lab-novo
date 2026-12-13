/* SUBTELA: CONTAS — identidade em faixa colorida, ações por ícone (Regra 5) e Acessar conta. */
(function () {
  let tela = null, modo = '', contaId = null, rascunho = null, contaAbertaId = null, abaInvest = 'variavel';

  const CORES = [
    { id: 'cinza', nome: 'Cinza', hex: '#858B94' }, { id: 'vermelho', nome: 'Vermelho', hex: '#D65B61' },
    { id: 'verde', nome: 'Verde', hex: '#3E9B75' }, { id: 'roxo', nome: 'Roxo', hex: '#8A69B5' },
    { id: 'azul', nome: 'Azul', hex: '#4F83C2' }, { id: 'laranja', nome: 'Laranja', hex: '#D98745' },
    { id: 'amarelo', nome: 'Amarelo', hex: '#D6B84C' }, { id: 'dourado', nome: 'Dourado', hex: '#B58A3A' },
    { id: 'prata', nome: 'Prata', hex: '#AEB5BD' }, { id: 'rosa', nome: 'Rosa', hex: '#D17FA6' },
    { id: 'marinho', nome: 'Azul-marinho', hex: '#405A82' }
  ];

  const TIPOS = [
    { id: 'banco', nome: 'Banco', icone: 'carteira' },
    { id: 'carteira', nome: 'Carteira', icone: 'dinheiro' },
    { id: 'reserva', nome: 'Reserva', icone: 'bolsa' }
  ];

  const IC_ACAO = {
    editar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4 12.5-12.5z"/></svg>',
    arquivar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a2 2 0 002 2h10a2 2 0 002-2V8"/><path d="M10 12h4"/></svg>',
    reativar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
    excluir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14a2 2 0 002 2h6a2 2 0 002-2l1-14"/></svg>',
    voltar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
    grafico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/></svg>',
    historico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>'
  };

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function dados() {
    const raiz = window.DADOS_FICTICIOS || (window.DADOS_FICTICIOS = {});
    raiz.recursos = raiz.recursos || {};
    if (!Array.isArray(raiz.recursos.contas)) {
      raiz.recursos.contas = [
        { id: 'conta-demo-01', nome: 'Conta principal', tipo: 'banco', cor: 'verde', tonalidade: 45, arquivada: false },
        { id: 'conta-demo-02', nome: 'Carteira do dia a dia', tipo: 'carteira', cor: 'azul', tonalidade: 50, arquivada: false }
      ];
    }
    return raiz.recursos.contas;
  }

  function cor(id) { return CORES.find(function (c) { return c.id === id; }) || CORES[0]; }

  function tom(hex, nivel) {
    const h = hex.replace('#', ''), r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    const fator = nivel < 50 ? (50 - nivel) / 50 * 0.48 : (nivel - 50) / 50 * 0.48, alvo = nivel < 50 ? 0 : 255;
    const canal = function (v) { return Math.round(v + (alvo - v) * fator).toString(16).padStart(2, '0'); };
    return '#' + canal(r) + canal(g) + canal(b);
  }

  function contraste(hex) {
    const h = hex.replace('#', ''), r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) > 165 ? '#0f172a' : '#ffffff';
  }

  function corAtual(item) { return tom(cor(item.cor).hex, Number(item.tonalidade == null ? 50 : item.tonalidade)); }
  function icone(tipo) { const t = TIPOS.find(function (x) { return x.id === tipo; }) || TIPOS[0]; return (window.ICONES && window.ICONES[t.icone]) || ''; }

  function faixaIdentidade(item, isPreview) {
    const bg = corAtual(item), fg = contraste(bg);
    const nome = item.nome && item.nome.trim() ? item.nome.trim() : 'Nome da conta';
    return '<div class="ct__faixa"' + (isPreview ? ' data-conta-preview-faixa' : '') + ' style="background:' + bg + ';color:' + fg + '">'
      + '<span class="ct__faixa-icone">' + icone(item.tipo) + '</span>'
      + '<strong' + (isPreview ? ' data-conta-preview-nome' : '') + '>' + esc(nome) + '</strong>'
      + '</div>';
  }

  function formulario() {
    const c = rascunho, selecionada = cor(c.cor), tons = Number(c.tonalidade == null ? 50 : c.tonalidade);
    const swatches = CORES.map(function (x) {
      return '<button type="button" class="ct__cor' + (x.id === c.cor ? ' ct__cor--ativa' : '') + '" data-conta-cor="' + x.id + '" aria-label="' + x.nome + '" aria-pressed="' + (x.id === c.cor) + '" title="' + x.nome + '" style="--ct-cor:' + tom(x.hex, 50) + '"></button>';
    }).join('');
    const tipos = TIPOS.map(function (x) {
      return '<button type="button" class="ct__tipo' + (x.id === c.tipo ? ' ct__tipo--ativo' : '') + '" data-conta-tipo="' + x.id + '" aria-pressed="' + (x.id === c.tipo) + '"><span>' + icone(x.id) + '</span>' + x.nome + '</button>';
    }).join('');
    return '<form class="ct__form" data-conta-form>'
      + '<label class="ct__campo">Nome da conta<input type="text" name="nome" maxlength="60" required placeholder="Ex.: Conta principal" value="' + esc(c.nome) + '"></label>'
      + '<fieldset class="ct__grupo"><legend>Tipo da conta</legend><div class="ct__tipos">' + tipos + '</div></fieldset>'
      + '<fieldset class="ct__grupo"><legend>Cor da conta</legend><div class="ct__paleta">' + swatches + '</div><div class="ct__cor-selecionada"><span>Cor selecionada</span><strong data-conta-cor-nome>' + selecionada.nome + '</strong></div></fieldset>'
      + '<div class="ct__tom"><div class="ct__tom-topo"><label for="conta-tonalidade">Tonalidade</label><button type="button" data-conta-restaurar>Restaurar</button></div><div class="ct__slider"><span>Escura</span><input id="conta-tonalidade" type="range" name="tonalidade" min="0" max="100" step="1" value="' + tons + '"><span>Clara</span></div></div>'
      + '<div class="ct__preview-area"><span class="ct__legenda">Prévia</span>' + faixaIdentidade(c, true) + '</div>'
      + '<div class="ct__acoes"><button type="button" class="rf__botao rf__botao--secundario" data-conta-cancelar>Cancelar</button><button type="submit" class="rf__botao">' + (modo === 'editar' ? 'Salvar alterações' : 'Cadastrar conta') + '</button></div>'
      + '</form>';
  }

  function linha(c) {
    const id = esc(c.id);
    return '<article class="ct__item ct__item--coluna">'
      + '<div class="ct__item-topo">'
      + faixaIdentidade(c, false)
      + (!c.arquivada ? '<button type="button" class="ct__acessar" data-conta-acessar="' + id + '">Acessar conta</button>' : '')
      + '</div>'
      + '<div class="ct__barra-icones">'
      + (c.arquivada
        ? '<button type="button" class="ct__btn-icone" data-conta-reativar="' + id + '" aria-label="Reativar conta" title="Reativar">' + IC_ACAO.reativar + '</button>'
        : '<button type="button" class="ct__btn-icone" data-conta-editar="' + id + '" aria-label="Editar conta" title="Editar">' + IC_ACAO.editar + '</button>'
          + '<button type="button" class="ct__btn-icone" data-conta-arquivar="' + id + '" aria-label="Arquivar conta" title="Arquivar">' + IC_ACAO.arquivar + '</button>')
      + '<button type="button" class="ct__btn-icone" data-conta-excluir="' + id + '" aria-label="Excluir conta" title="Excluir">' + IC_ACAO.excluir + '</button>'
      + '</div></article>';
  }

  function telaAcessoConta(c) {
    return '<section class="rf ct-det">'
      + '<div class="ct-det__topo">'
      + '<button type="button" class="ct__btn-icone" data-conta-voltar aria-label="Voltar para Contas" title="Voltar">' + IC_ACAO.voltar + '</button>'
      + faixaIdentidade(c, false)
      + '</div>'
      + '<div class="ct-det__abas" role="tablist">'
      + '<button type="button" class="ct-det__aba' + (abaInvest === 'variavel' ? ' ct-det__aba--ativa' : '') + '" data-inv-aba="variavel">Renda Variável</button>'
      + '<button type="button" class="ct-det__aba' + (abaInvest === 'fixa' ? ' ct-det__aba--ativa' : '') + '" data-inv-aba="fixa">Renda Fixa</button>'
      + '</div>'
      + '</section>';
  }

  function render() {
    if (!tela) return;
    const lista = dados();
    if (contaAbertaId) {
      const c = lista.find(function (x) { return x.id === contaAbertaId; });
      if (c) { tela.corpo.innerHTML = telaAcessoConta(c); return; }
      contaAbertaId = null;
    }
    const ativas = lista.filter(function (c) { return !c.arquivada; });
    const arquivadas = lista.filter(function (c) { return c.arquivada; });
    tela.corpo.innerHTML = '<section class="rf ct"><button type="button" class="rf__botao" data-conta-nova>+ Nova conta</button>'
      + '<h3 class="rf__titulo-secao">Contas ativas</h3><div class="ct__lista">' + (ativas.map(linha).join('') || '<p class="rf__vazio">Nenhuma conta ativa cadastrada.</p>') + '</div>'
      + '<details class="ct__arquivadas"><summary>Contas arquivadas <span>' + arquivadas.length + '</span></summary><div class="ct__lista">' + (arquivadas.map(linha).join('') || '<p class="rf__vazio">Nenhuma conta arquivada.</p>') + '</div></details>'
      + (modo ? '<section class="ct__editor"><h3 class="rf__titulo-secao">' + (modo === 'editar' ? 'Editar conta' : 'Nova conta') + '</h3>' + formulario() + '</section>' : '') + '</section>';
  }

  function atualizarPreview() {
    if (!tela || !rascunho) return;
    const form = tela.corpo.querySelector('[data-conta-form]'); if (!form) return;
    rascunho.nome = form.elements.nome.value; rascunho.tonalidade = Number(form.elements.tonalidade.value);
    const bg = corAtual(rascunho), fg = contraste(bg);
    const faixa = tela.corpo.querySelector('[data-conta-preview-faixa]');
    const nome = tela.corpo.querySelector('[data-conta-preview-nome]');
    if (faixa) faixa.setAttribute('style', 'background:' + bg + ';color:' + fg);
    if (nome) nome.textContent = rascunho.nome.trim() || 'Nome da conta';
  }

  function abrirFormulario(tipo, id) {
    modo = tipo; contaId = id || null;
    const existente = id ? dados().find(function (c) { return c.id === id; }) : null;
    rascunho = existente
      ? { nome: existente.nome, tipo: existente.tipo, cor: existente.cor, tonalidade: Number(existente.tonalidade == null ? 50 : existente.tonalidade) }
      : { nome: '', tipo: 'banco', cor: 'verde', tonalidade: 50 };
    render();
  }

  function clicar(e) {
    const acessar = e.target.closest('[data-conta-acessar]'); if (acessar) { contaAbertaId = acessar.dataset.contaAcessar; abaInvest = 'variavel'; render(); return; }
    if (e.target.closest('[data-conta-voltar]')) { contaAbertaId = null; render(); return; }
    const aba = e.target.closest('[data-inv-aba]'); if (aba) { abaInvest = aba.dataset.invAba; render(); return; }
    const breve = e.target.closest('[data-inv-breve]'); if (breve) { alert(breve.dataset.invBreve + ' — em breve'); return; }

    const novo = e.target.closest('[data-conta-nova]'); if (novo) { abrirFormulario('novo'); return; }
    const editar = e.target.closest('[data-conta-editar]'); if (editar) { abrirFormulario('editar', editar.dataset.contaEditar); return; }
    const arquivar = e.target.closest('[data-conta-arquivar]'); if (arquivar) { const c = dados().find(function (x) { return x.id === arquivar.dataset.contaArquivar; }); if (c) c.arquivada = true; render(); return; }
    const reativar = e.target.closest('[data-conta-reativar]'); if (reativar) { const c = dados().find(function (x) { return x.id === reativar.dataset.contaReativar; }); if (c) c.arquivada = false; render(); return; }
    const excluir = e.target.closest('[data-conta-excluir]'); if (excluir) { const lista = dados(), idx = lista.findIndex(function (x) { return x.id === excluir.dataset.contaExcluir; }); if (idx >= 0) lista.splice(idx, 1); render(); return; }

    const tipo = e.target.closest('[data-conta-tipo]'); if (tipo && rascunho) { rascunho.tipo = tipo.dataset.contaTipo; render(); return; }
    const corBotao = e.target.closest('[data-conta-cor]'); if (corBotao && rascunho) { rascunho.cor = corBotao.dataset.contaCor; render(); return; }
    if (e.target.closest('[data-conta-restaurar]') && rascunho) { rascunho.tonalidade = 50; render(); return; }
    if (e.target.closest('[data-conta-cancelar]')) { modo = ''; contaId = null; rascunho = null; render(); }
  }

  function entrada(e) { if (e.target.closest('[data-conta-form]') && (e.target.name === 'nome' || e.target.name === 'tonalidade')) atualizarPreview(); }

  function submit(e) {
    const f = e.target.closest('[data-conta-form]'); if (!f) return; e.preventDefault();
    const nome = f.elements.nome.value.trim(); if (!nome) return;
    const item = { nome: nome, tipo: rascunho.tipo, cor: rascunho.cor, tonalidade: Number(f.elements.tonalidade.value), arquivada: false };
    const lista = dados(), atual = lista.find(function (c) { return c.id === contaId; });
    if (atual) Object.assign(atual, item); else lista.push(Object.assign({ id: 'conta-' + Date.now() }, item));
    modo = ''; contaId = null; rascunho = null; render();
  }

  function abrir() {
    tela = window.TelaInterna.abrir('Contas', 'contas'); if (!tela) return;
    tela.el.addEventListener('click', clicar); tela.el.addEventListener('input', entrada); tela.el.addEventListener('submit', submit);
    modo = ''; contaId = null; rascunho = null; contaAbertaId = null; render();
  }

  window.SubtelaContas = { abrir: abrir };
})();
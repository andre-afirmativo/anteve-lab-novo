/* SUBTELA: CONTAS — faixa colorida, ações por ícone (Regra 5), rolagem (Regra 6),
   proteção contra exclusão acidental (Regra 7) e Renda Fixa (sem Conta de origem). */
(function () {
  let tela = null, modo = '', contaId = null, rascunho = null;
  let contaAbertaId = null, abaInvest = 'variavel';
  let rfModo = '', rfEditId = null;
  let rvModo = '', rvEditId = null, rvVenderId = null;
  let acaoConta = '', erroConta = '', b3Timer = null;
  let rvCotando = false, rvCotacaoStatus = '';
  const rvUltimaBuscaPorConta = {};
  const TTL_COTACAO_MS = 15 * 60 * 1000;
  let confirmarExcluir = null, confirmarTimer = null;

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

  const MODALIDADES_RF = [
    'Prefixado', 'Pós-fixado CDI', 'Tesouro Selic', 'Poupança', 'LCI / LCA', 'IPCA+'
  ];

  const IC_ACAO = {
    editar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4 12.5-12.5z"/></svg>',
    arquivar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a2 2 0 002 2h10a2 2 0 002-2V8"/><path d="M10 12h4"/></svg>',
    reativar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
    excluir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14a2 2 0 002 2h6a2 2 0 002-2l1-14"/></svg>',
    carteira: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/></svg>'
  };

  const MOEDA = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function parseValor(txt) {
    let limpo = String(txt || '').trim().replace(/[^\d,.-]/g, '');
    if (!limpo) return 0;
    const temVirgula = limpo.indexOf(',') >= 0;
    const temPonto = limpo.indexOf('.') >= 0;
    if (temVirgula && temPonto) {
      limpo = limpo.replace(/\./g, '').replace(',', '.');
    } else if (temVirgula) {
      limpo = limpo.replace(',', '.');
    } else if (temPonto) {
      const partes = limpo.split('.');
      if (partes.length === 2 && partes[1].length >= 1 && partes[1].length <= 2) {
        // Ponto usado como separador decimal (ex.: 10.90 ou 1.5)
      } else {
        limpo = limpo.replace(/\./g, '');
      }
    }
    const n = Number(limpo);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  function hojeISO() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function dataBR(iso) {
    if (!iso || iso.length < 10) return '';
    return iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4);
  }

  function dados() {
    return window.MotorContas ? window.MotorContas.listar() : [];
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

  function rolarParaFormulario() {
    if (!tela) return;
    setTimeout(function () {
      const alvo = tela.corpo.querySelector('form input, form select');
      if (alvo) {
        alvo.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (alvo.tagName === 'INPUT' && alvo.type === 'text') alvo.focus({ preventScroll: true });
      }
    }, 40);
  }

  function pedirConfirmacao(chave, aoConfirmar) {
    if (confirmarExcluir === chave) {
      clearTimeout(confirmarTimer);
      confirmarExcluir = null;
      aoConfirmar();
      return;
    }
    confirmarExcluir = chave;
    clearTimeout(confirmarTimer);
    confirmarTimer = setTimeout(function () { confirmarExcluir = null; render(); }, 4000);
    render();
  }

  function faixaIdentidade(item, isPreview) {
    const bg = corAtual(item), fg = contraste(bg);
    const nome = item.nome && item.nome.trim() ? item.nome.trim() : 'Nome da conta';
    return '<div class="ct__faixa"' + (isPreview ? ' data-conta-preview-faixa' : '') + ' style="background:' + bg + ';color:' + fg + '">'
      + '<span class="ct__faixa-icone">' + icone(item.tipo) + '</span>'
      + '<strong' + (isPreview ? ' data-conta-preview-nome' : '') + '>' + esc(nome) + '</strong>'
      + '</div>';
  }

  function formularioConta() {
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

  function linhaConta(c) {
    const id = esc(c.id), chave = 'conta:' + c.id, conf = confirmarExcluir === chave;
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
      + '<button type="button" class="ct__btn-icone' + (conf ? ' ct__btn-icone--confirmar' : '') + '" data-conta-excluir="' + id + '" aria-label="' + (conf ? 'Toque novamente para confirmar exclusão' : 'Excluir conta') + '" title="' + (conf ? 'Confirmar exclusão' : 'Excluir') + '">' + IC_ACAO.excluir + (conf ? '<span class="ct__confirmar-txt">Confirmar?</span>' : '') + '</button>'
      + '</div></article>';
  }

  function formularioRendaFixa(c) {
    const listaRendaFixa = window.MotorContas ? window.MotorContas.rendaFixa(c.id) : (c.rendaFixa || []);
    const edit = rfEditId ? listaRendaFixa.find(function (x) { return x.id === rfEditId; }) : null;
    const mod = edit ? edit.modalidade : 'Pós-fixado CDI';
    const opts = MODALIDADES_RF.map(function (m) {
      return '<option value="' + esc(m) + '"' + (m === mod ? ' selected' : '') + '>' + esc(m) + '</option>';
    }).join('');
    const dataAp = edit ? edit.data : hojeISO();
    const venc = edit && edit.vencimento ? edit.vencimento : '';
    const campoData = window.CampoData && typeof window.CampoData.render === 'function';
    return '<form class="ct__form ct-rf__form" data-rf-form>'
      + '<label class="ct__campo">Nome da aplicação<input type="text" name="nome" required placeholder="Ex.: CDB liquidez diária" value="' + esc(edit ? edit.nome : '') + '"></label>'
      + '<label class="ct__campo">Instituição / emissor<input type="text" name="emissor" placeholder="Ex.: Banco emissor" value="' + esc(edit ? edit.emissor : '') + '"></label>'
      + '<label class="ct__campo">Modalidade<select name="modalidade">' + opts + '</select></label>'
      + '<label class="ct__campo">Valor aplicado (R$)<input type="text" inputmode="decimal" name="valor" required placeholder="Ex.: 5.000,00" value="' + esc(edit ? String(edit.valor.toFixed(2)).replace('.', ',') : '') + '"></label>'
      + '<div class="ct__campo">' + (campoData ? window.CampoData.render({ nome: 'data', valor: dataAp, label: 'Data da aplicação' }) : '<input type="text" name="data" value="' + esc(dataAp) + '">') + '</div>'
      + '<label class="ct__campo">Taxa contratada (% da referência ou ao ano)<input type="text" inputmode="decimal" name="taxa" value="' + esc(edit ? edit.taxa : '100') + '"></label>'
      + '<div class="ct__campo">' + (campoData ? window.CampoData.render({ nome: 'vencimento', valor: venc, label: 'Vencimento', placeholder: 'Selecionar data' }) : '<input type="text" name="vencimento" placeholder="Selecionar data" value="' + esc(venc) + '">') + '</div>'
      + '<div class="ct__acoes"><button type="button" class="rf__botao rf__botao--secundario" data-rf-cancelar>Cancelar</button><button type="submit" class="rf__botao">' + (edit ? 'Salvar alterações' : 'Salvar aplicação') + '</button></div>'
      + '</form>';
  }

  function blocoRendaFixa(c) {
    const lista = window.MotorContas ? window.MotorContas.rendaFixa(c.id) : (c.rendaFixa || []);
    const totalAplicado = lista.reduce(function (s, x) { return s + (Number(x.valor) || 0); }, 0);
    const rendimentoBruto = totalAplicado * 0.012; // estimativa fictícia
    const saldoLiquido = totalAplicado + rendimentoBruto * 0.825;

    const itensHtml = lista.map(function (ap) {
      const id = esc(ap.id), chave = 'rf:' + ap.id, conf = confirmarExcluir === chave;
      return '<article class="ct__item ct__item--coluna">'
        + '<div class="ct__item-topo">'
        + '<div><strong>' + esc(ap.nome) + '</strong><div class="ct-rf__meta">' + esc(ap.modalidade) + (ap.emissor ? ' · ' + esc(ap.emissor) : '') + ' · ' + esc(ap.taxa) + '%</div></div>'
        + '<strong>' + MOEDA.format(ap.valor) + '</strong>'
        + '</div>'
        + '<div class="ct__barra-icones">'
        + '<span class="ct-rf__data">' + dataBR(ap.data) + (ap.vencimento ? ' → ' + dataBR(ap.vencimento) : '') + '</span>'
        + '<button type="button" class="rf__texto-botao" data-rf-resgatar="' + id + '">Resgatar</button>'
        + '<button type="button" class="ct__btn-icone" data-rf-editar="' + id + '" aria-label="Editar aplicação" title="Editar">' + IC_ACAO.editar + '</button>'
        + '<button type="button" class="ct__btn-icone' + (conf ? ' ct__btn-icone--confirmar' : '') + '" data-rf-excluir="' + id + '" aria-label="' + (conf ? 'Confirmar exclusão' : 'Excluir aplicação') + '" title="' + (conf ? 'Confirmar exclusão' : 'Excluir') + '">' + IC_ACAO.excluir + (conf ? '<span class="ct__confirmar-txt">Confirmar?</span>' : '') + '</button>'
        + '</div></article>';
    }).join('');

    return '<div class="ct-det__metricas">'
      + '<div class="ct-det__metrica"><span>Valor aplicado</span><strong>' + MOEDA.format(totalAplicado) + '</strong></div>'
      + '<div class="ct-det__metrica"><span>Rendimento bruto</span><strong>' + MOEDA.format(rendimentoBruto) + '</strong></div>'
      + '<div class="ct-det__metrica"><span>Saldo líquido estimado</span><strong>' + MOEDA.format(saldoLiquido) + '</strong></div>'
      + '</div>'
      + '<hr class="ct-det__divisoria" />'
      + '<h3 class="ct-det__secao">Renda Fixa</h3>'
      + '<button type="button" class="rf__botao ct-det__adicionar" data-rf-nova>+ Nova aplicação</button>'
      + (erroConta && rfModo ? '<p class="ct-erro">' + esc(erroConta) + '</p>' : '')
      + (rfModo ? '<section class="ct__editor"><h3 class="rf__titulo-secao">' + (rfEditId ? 'Editar aplicação' : 'Nova aplicação de renda fixa') + '</h3>' + formularioRendaFixa(c) + '</section>' : '')
      + (lista.length
        ? '<div class="ct__lista">' + itensHtml + '</div>'
        : '<div class="ct-det__vazio">' + IC_ACAO.carteira + '<strong>Nenhuma aplicação cadastrada</strong><p>Cadastre CDB, CDI, Tesouro Selic, poupança, LCI/LCA ou IPCA+ nesta conta.</p></div>');
  }

  function formularioRendaVariavel(c) {
    const listaRendaVariavel = window.MotorContas ? window.MotorContas.rendaVariavel(c.id) : (c.rendaVariavel || []);
    const edit = rvEditId ? listaRendaVariavel.find(function (x) { return x.id === rvEditId; }) : null;
    const classeAtual = edit ? edit.classe : '';
    const classes = [
      ['acao', 'Ação'],
      ['fii', 'Fundo imobiliário (FII)'],
      ['etf', 'ETF'],
      ['bdr', 'BDR']
    ];
    const opcoes = '<option value=""' + (!classeAtual ? ' selected' : '') + ' disabled>Selecione uma classe</option>'
      + classes.map(function (item) {
        return '<option value="' + item[0] + '"' + (item[0] === classeAtual ? ' selected' : '') + '>' + item[1] + '</option>';
      }).join('');
    return '<form class="ct__form ct-rv__form" data-rv-form>'
      + (!edit ? '<label class="ct__campo">Buscar na B3 por ticker ou nome<input type="text" name="busca" data-b3-busca placeholder="Ex.: PETR4 ou Petrobras" autocomplete="off"></label><div class="ct-b3-lista" data-b3-lista hidden></div>' : '')
      + '<label class="ct__campo">Ticker<input type="text" name="ticker" required maxlength="16" placeholder="Ex.: PETR4, HGLG11, BOVA11" value="' + esc(edit ? edit.ticker : '') + '" autocomplete="off"></label>'
      + '<label class="ct__campo">Nome do ativo<input type="text" name="nome" required maxlength="100" placeholder="Ex.: Petrobras PN" value="' + esc(edit ? edit.nome : '') + '"></label>'
      + '<label class="ct__campo">Classe<select name="classe" required aria-label="Classe do ativo">' + opcoes + '</select></label>'
      + (!edit ? '<div class="ct__acoes"><label class="ct__campo">Quantidade<input type="number" inputmode="decimal" name="quantidade" min="0.0001" step="any" required placeholder="Ex.: 1"></label>'
        + '<label class="ct__campo">Preço unitário (R$)<input type="text" inputmode="decimal" name="preco" required placeholder="Ex.: 10,90"></label></div>'
        + '<div class="ct__campo">' + (window.CampoData && typeof window.CampoData.render === 'function' ? window.CampoData.render({ nome: 'dataCompra', valor: hojeISO(), label: 'Data da compra' }) : '<label class="ct__campo">Data da compra<input type="date" name="dataCompra" value="' + esc(hojeISO()) + '"></label>') + '</div>' : '')
      + (erroConta ? '<p class="ct-erro">' + esc(erroConta) + '</p>' : '')
      + '<div class="ct__acoes"><button type="button" class="rf__botao rf__botao--secundario" data-rv-cancelar>Cancelar</button>'
      + '<button type="submit" class="rf__botao">' + (edit ? 'Salvar alterações' : 'Comprar ativo') + '</button></div>'
      + '</form>';
  }

  function blocoRendaVariavel(c) {
    const lista = window.MotorContas ? window.MotorContas.rendaVariavel(c.id) : (c.rendaVariavel || []);
    const valorInvestido = lista.reduce(function (s, x) {
      const q = Number(x.quantidade) || 0, pm = (Number(x.precoMedioCents) || 0) / 100;
      return s + (q > 0 && pm > 0 ? q * pm : (Number(x.valorInvestido) || 0));
    }, 0);
    const valorAtual = lista.reduce(function (s, x) {
      const q = Number(x.quantidade) || 0, pm = (Number(x.precoMedioCents) || 0) / 100;
      const cot = Number(x.cotacaoAtual) || 0;
      return s + (cot > 0 && q > 0 ? (q * cot) : (Number(x.valorAtual) || (q * pm)));
    }, 0);
    const resultadoAberto = valorAtual - valorInvestido;

    const itensHtml = lista.map(function (ativo) {
      const id = esc(ativo.id), chave = 'rv:' + ativo.id, conf = confirmarExcluir === chave;
      const q = Number(ativo.quantidade) || 0, pm = (Number(ativo.precoMedioCents) || 0) / 100;
      const tot = q * pm;
      const cot = Number(ativo.cotacaoAtual) || 0;
      const valAt = cot > 0 && q > 0 ? (q * cot) : (Number(ativo.valorAtual) || tot);
      const diff = valAt - tot;
      const pct = tot > 0 ? (diff / tot) * 100 : 0;
      const corRes = diff > 0.005 ? 'var(--positive)' : (diff < -0.005 ? 'var(--negative)' : 'var(--color-text-muted)');
      const vendendo = rvVenderId === ativo.id;
      return '<article class="ct-rv__item" style="flex-direction:column;align-items:stretch;gap:8px">'
        + '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px">'
        + '<div class="ct-rv__identidade"><strong>' + esc(ativo.ticker) + '</strong>'
        + '<span>' + esc(ativo.nome) + ' · ' + esc(ativo.classeNome || ativo.classe) + '</span>'
        + (q > 0 ? '<span>' + q + ' un · PM ' + MOEDA.format(pm) + ' · Invest. ' + MOEDA.format(tot) + '</span>' : '')
        + (cot > 0 && q > 0 ? '<span style="color:' + corRes + '">Cotação ' + MOEDA.format(cot) + ' · Atual ' + MOEDA.format(valAt) + ' (' + (diff >= 0 ? '+' : '') + MOEDA.format(diff) + ' / ' + (pct >= 0 ? '+' : '') + pct.toFixed(2).replace('.', ',') + '%)</span>' : '')
        + '</div>'
        + '<div class="ct-rv__acoes">'
        + (q > 0 ? '<button type="button" class="rf__texto-botao" data-rv-vender="' + id + '">Vender</button>' : '')
        + '<button type="button" class="ct__btn-icone" data-rv-editar="' + id + '" aria-label="Editar ativo ' + esc(ativo.ticker) + '" title="Editar">' + IC_ACAO.editar + '</button>'
        + '<button type="button" class="ct__btn-icone' + (conf ? ' ct__btn-icone--confirmar' : '') + '" data-rv-excluir="' + id + '" aria-label="' + (conf ? 'Toque novamente para confirmar exclusão' : 'Excluir ativo ' + esc(ativo.ticker)) + '" title="' + (conf ? 'Confirmar exclusão' : 'Excluir') + '">' + IC_ACAO.excluir + (conf ? '<span class="ct__confirmar-txt">Confirmar?</span>' : '') + '</button>'
        + '</div></div>'
        + (vendendo ? '<form class="ct__form" data-rv-venda-form="' + id + '"><div class="ct__acoes"><label class="ct__campo">Qtd (máx ' + q + ')<input type="number" inputmode="decimal" name="quantidade" min="0.0001" max="' + q + '" step="any" required value="' + q + '"></label><label class="ct__campo">Preço venda (R$)<input type="text" inputmode="decimal" name="preco" required value="' + (cot > 0 ? cot : pm).toFixed(2).replace('.', ',') + '"></label></div>'
          + (erroConta ? '<p class="ct-erro">' + esc(erroConta) + '</p>' : '')
          + '<div class="ct__acoes"><button type="button" class="rf__botao rf__botao--secundario" data-rv-venda-cancelar>Cancelar</button><button type="submit" class="rf__botao">Confirmar venda</button></div></form>' : '')
        + '</article>';
    }).join('');

    let ultimaIso = '';
    lista.forEach(function (x) {
      if (x && x.cotacaoAtualizadaEm && (!ultimaIso || x.cotacaoAtualizadaEm > ultimaIso)) ultimaIso = x.cotacaoAtualizadaEm;
    });
    const textoStatus = rvCotando
      ? 'Atualizando cotações...'
      : (rvCotacaoStatus || (ultimaIso ? 'Cotações atualizadas às ' + horaBR(ultimaIso) : ''));

    return '<div class="ct-det__metricas ct-rv__metricas">'
      + '<div class="ct-det__metrica"><span>Valor investido</span><strong>' + MOEDA.format(valorInvestido) + '</strong></div>'
      + '<div class="ct-det__metrica"><span>Valor atual</span><strong>' + MOEDA.format(valorAtual) + '</strong></div>'
      + '<div class="ct-det__metrica"><span>Resultado aberto</span><strong>' + MOEDA.format(resultadoAberto) + '</strong></div>'
      + '</div>'
      + '<hr class="ct-det__divisoria" />'
      + '<div class="ct-rv__titulo" style="flex-wrap:wrap;gap:8px"><h3 class="ct-det__secao" style="margin:0">Renda Variável</h3>'
      + '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;width:100%">'
      + (lista.length && podeConsultarCotacoes() ? '<button type="button" class="rf__botao rf__botao--secundario" style="flex:1" data-rv-atualizar' + (rvCotando ? ' disabled' : '') + '>' + (rvCotando ? 'Atualizando...' : 'Atualizar cotações') + '</button>' : '')
      + '<button type="button" class="rf__botao" style="flex:1" data-rv-novo>+ Comprar ativo</button></div></div>'
      + (textoStatus ? '<p style="margin:-4px 0 10px;font-size:var(--font-size-xs);color:var(--color-text-muted)">' + esc(textoStatus) + '</p>' : '')
      + (rvModo ? '<section class="ct__editor"><h3 class="rf__titulo-secao">' + (rvEditId ? 'Editar ativo' : 'Comprar / adicionar ativo') + '</h3>' + formularioRendaVariavel(c) + '</section>' : '')
      + (lista.length
        ? '<div class="ct-rv__lista">' + itensHtml + '</div>'
        : '<div class="ct-det__vazio">' + IC_ACAO.carteira + '<strong>Nenhum ativo cadastrado</strong><p>Busque ações, FIIs, ETFs ou BDRs da B3 e compre usando o saldo disponível desta conta.</p></div>');
  }

  function blocoExtrato(c) {
    const itens = (window.MotorContas ? window.MotorContas.extrato(c.id) : (c.extrato || [])).slice().reverse();
    if (!itens.length) return '<div class="ct-det__vazio">' + IC_ACAO.carteira + '<strong>Sem movimentações internas</strong><p>Depósitos de Economia, transferências, compras, vendas e resgates desta conta aparecerão aqui.</p></div>';
    return '<ul class="lm__lista">' + itens.map(function (ev) {
      const pos = ev.sinal !== '-';
      const cor = pos ? 'var(--positive)' : 'var(--negative)';
      const id = esc(ev.id || '');
      const conf = confirmarExcluir === ('ext:' + ev.id);
      return '<li class="lm__item" style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 4px;border-bottom:1px solid var(--color-border)">'
        + '<div style="min-width:0;flex:1"><strong style="display:block;font-size:var(--font-size-sm)">' + esc(ev.descricao || 'Movimentação') + '</strong><span style="font-size:var(--font-size-xs);color:var(--color-text-muted)">' + dataBR(ev.data) + '</span></div>'
        + '<div style="display:flex;align-items:center;gap:6px">'
        + '<strong style="color:' + cor + ';white-space:nowrap">' + (pos ? '+' : '−') + ' ' + MOEDA.format((Number(ev.valorCents) || 0) / 100) + '</strong>'
        + (id ? '<button type="button" class="ct__btn-icone' + (conf ? ' ct__btn-icone--confirmar' : '') + '" data-extrato-excluir="' + id + '" aria-label="' + (conf ? 'Confirmar exclusão do lançamento' : 'Excluir lançamento') + '" title="' + (conf ? 'Confirmar exclusão' : 'Excluir lançamento') + '">' + IC_ACAO.excluir + (conf ? '<span class="ct__confirmar-txt">Confirmar?</span>' : '') + '</button>' : '')
        + '</div></li>';
    }).join('') + '</ul>';
  }

  function telaAcessoConta(c) {
    const saldoCents = window.MotorContas ? window.MotorContas.saldoLivreCents(c.id) : 0;
    const ativas = window.MotorContas ? window.MotorContas.ativas() : dados().filter(function (x) { return !x.arquivada; });
    const outras = ativas.filter(function (x) { return x.id !== c.id; });
    const podeTransf = outras.length > 0;
    const icTransf = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 16V4m0 0L3 8m4-4l4 4"/><path d="M17 8v12m0 0l4-4m-4 4l-4-4"/></svg>';

    let formAcao = '';
    if (acaoConta === 'transf' && podeTransf) {
      formAcao = '<section class="ct__editor"><h3 class="rf__titulo-secao">Transferir entre contas</h3><form class="ct__form" data-conta-transf-form>'
        + '<label class="ct__campo">Conta de destino<select name="destino" required>' + outras.map(function (o) { return '<option value="' + esc(o.id) + '">' + esc(o.nome) + '</option>'; }).join('') + '</select></label>'
        + '<label class="ct__campo">Valor (R$)<input type="text" inputmode="decimal" name="valor" required placeholder="Ex.: 50,00"></label>'
        + (erroConta ? '<p class="ct-erro">' + esc(erroConta) + '</p>' : '')
        + '<div class="ct__acoes"><button type="button" class="rf__botao rf__botao--secundario" data-acao-conta-cancelar>Cancelar</button><button type="submit" class="rf__botao">Transferir</button></div></form></section>';
    } else if (acaoConta === 'resgate') {
      formAcao = '<section class="ct__editor"><h3 class="rf__titulo-secao">Resgatar para o app (Entrada)</h3><form class="ct__form" data-conta-resgate-form>'
        + '<label class="ct__campo">Valor (R$) — disponível: ' + MOEDA.format(saldoCents / 100) + '<input type="text" inputmode="decimal" name="valor" required placeholder="Ex.: 50,00"></label>'
        + '<label class="ct__campo">Descrição (opcional)<input type="text" name="descricao" maxlength="80" placeholder="Resgate — ' + esc(c.nome) + '"></label>'
        + (erroConta ? '<p class="ct-erro">' + esc(erroConta) + '</p>' : '')
        + '<div class="ct__acoes"><button type="button" class="rf__botao rf__botao--secundario" data-acao-conta-cancelar>Cancelar</button><button type="submit" class="rf__botao">Enviar para o app</button></div></form></section>';
    }

    return '<section class="rf ct-det">'
      + '<div class="ct-det__topo">' + faixaIdentidade(c, false) + '</div>'
      + '<div class="ct-saldo">'
      + '<div class="ct-saldo__info"><span>Saldo disponível</span><strong>' + MOEDA.format(saldoCents / 100) + '</strong></div>'
      + '<div class="ct-saldo__acoes">'
      + '<button type="button" class="ct-saldo__btn" data-conta-transf' + (podeTransf ? '' : ' disabled') + ' aria-label="Transferir entre contas" title="' + (podeTransf ? 'Transferir para outra conta' : 'Cadastre outra conta para transferir') + '">' + icTransf + '</button>'
      + '<button type="button" class="rf__botao rf__botao--secundario" data-conta-resgate' + (saldoCents > 0 ? '' : ' disabled') + '>↗ Resgatar</button>'
      + '</div></div>'
      + formAcao
      + '<div class="ct-det__abas" role="tablist">'
      + '<button type="button" class="ct-det__aba' + (abaInvest === 'variavel' ? ' ct-det__aba--ativa' : '') + '" data-inv-aba="variavel">Renda Variável</button>'
      + '<button type="button" class="ct-det__aba' + (abaInvest === 'fixa' ? ' ct-det__aba--ativa' : '') + '" data-inv-aba="fixa">Renda Fixa</button>'
      + '<button type="button" class="ct-det__aba' + (abaInvest === 'extrato' ? ' ct-det__aba--ativa' : '') + '" data-inv-aba="extrato">Extrato</button>'
      + '</div>'
      + (abaInvest === 'fixa' ? blocoRendaFixa(c) : (abaInvest === 'extrato' ? blocoExtrato(c) : blocoRendaVariavel(c)))
      + '</section>';
  }

  function render() {
    if (!tela) return;
    const lista = dados();
    if (contaAbertaId) {
      const c = lista.find(function (x) { return x.id === contaAbertaId; });
      if (c) {
        tela.corpo.innerHTML = telaAcessoConta(c);
        if (window.CampoData && typeof window.CampoData.vincular === 'function') window.CampoData.vincular(tela.corpo);
        if (window.CampoSelecao && typeof window.CampoSelecao.vincular === 'function') window.CampoSelecao.vincular(tela.corpo);
        return;
      }
      contaAbertaId = null;
    }
    const ativas = lista.filter(function (c) { return !c.arquivada; });
    const arquivadas = lista.filter(function (c) { return c.arquivada; });
    tela.corpo.innerHTML = '<section class="rf ct"><button type="button" class="rf__botao" data-conta-nova>+ Nova conta</button>'
      + '<h3 class="rf__titulo-secao">Contas ativas</h3><div class="ct__lista">' + (ativas.map(linhaConta).join('') || '<p class="rf__vazio">Nenhuma conta ativa cadastrada.</p>') + '</div>'
      + '<details class="ct__arquivadas"><summary>Contas arquivadas <span>' + arquivadas.length + '</span></summary><div class="ct__lista">' + (arquivadas.map(linhaConta).join('') || '<p class="rf__vazio">Nenhuma conta arquivada.</p>') + '</div></details>'
      + (modo ? '<section class="ct__editor"><h3 class="rf__titulo-secao">' + (modo === 'editar' ? 'Editar conta' : 'Nova conta') + '</h3>' + formularioConta() + '</section>' : '') + '</section>';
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
    rolarParaFormulario();
  }

  function mapClasseB3(raw) {
    const t = String(raw || '').toLowerCase();
    if (t.indexOf('fii') >= 0 || t.indexOf('imob') >= 0) return 'fii';
    if (t.indexOf('etf') >= 0) return 'etf';
    if (t.indexOf('bdr') >= 0) return 'bdr';
    return 'acao';
  }

  function buscarB3(input) {
    const q = String(input.value || '').trim();
    const box = tela && tela.corpo.querySelector('[data-b3-lista]');
    if (!box) return;
    clearTimeout(b3Timer);
    if (q.length < 2) { box.hidden = true; box.innerHTML = ''; return; }
    b3Timer = setTimeout(function () {
      box.hidden = false;
      box.innerHTML = '<div class="ct-b3-vazio">Buscando na B3...</div>';
      fetch('/api/v49/notes?resource=investment-search-v1&q=' + encodeURIComponent(q), { credentials: 'include' })
        .then(function (r) { if (!r.ok) throw new Error('Busca indisponível'); return r.json(); })
        .then(function (data) {
          const list = Array.isArray(data && data.candidates) ? data.candidates : [];
          if (!list.length) { box.innerHTML = '<div class="ct-b3-vazio">Nenhum ativo encontrado. Preencha manualmente abaixo.</div>'; return; }
          box.innerHTML = list.slice(0, 12).map(function (c) {
            const tk = esc(c.ticker || c.symbol || '');
            const nm = esc(c.name || c.shortName || tk);
            const cl = esc(c.assetClass || c.class || 'Ação');
            return '<button type="button" class="ct-b3-item" data-b3-item data-ticker="' + tk + '" data-nome="' + nm + '" data-classe="' + esc(mapClasseB3(cl)) + '">'
              + '<div><strong>' + tk + '</strong><span>' + nm + '</span></div><em>' + cl + '</em></button>';
          }).join('');
        })
        .catch(function () {
          box.innerHTML = '<div class="ct-b3-vazio">Não foi possível consultar a B3 agora. Preencha manualmente abaixo.</div>';
        });
    }, 280);
  }

  function podeConsultarCotacoes() {
    if (window.MODO_DADOS_REAIS) return true;
    try {
      return !/github\.io$/i.test(String(window.location && window.location.hostname || ''));
    } catch (_) {
      return false;
    }
  }

  function horaBR(iso) {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      if (isNaN(d.getTime())) return '';
      return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    } catch (_) {
      return '';
    }
  }

  function atualizarCotacoesConta(contaId, forcar) {
    if (!contaId || !podeConsultarCotacoes() || rvCotando) return;
    if (!window.MotorContas || typeof window.MotorContas.rendaVariavel !== 'function') return;
    const lista = window.MotorContas.rendaVariavel(contaId);
    if (!lista || !lista.length) return;
    const agora = Date.now();
    if (!forcar && rvUltimaBuscaPorConta[contaId] && (agora - rvUltimaBuscaPorConta[contaId]) < TTL_COTACAO_MS) return;

    const tickers = [];
    lista.forEach(function (a) {
      const tk = String(a && a.ticker || '').trim().toUpperCase();
      if (tk && tickers.indexOf(tk) < 0) tickers.push(tk);
    });
    if (!tickers.length) return;

    rvCotando = true;
    rvCotacaoStatus = 'Atualizando cotações...';
    if (contaAbertaId === contaId && abaInvest === 'variavel' && !rvModo && !rvVenderId) render();

    Promise.all(tickers.map(function (tk) {
      return fetch('/api/v49/notes?resource=investment-quote-v1&symbol=' + encodeURIComponent(tk), { credentials: 'include' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) {
          const preco = Number(data && data.price);
          return (Number.isFinite(preco) && preco > 0) ? { tk: tk, data: data } : { tk: tk, data: null };
        })
        .catch(function () { return { tk: tk, data: null }; });
    })).then(function (resultados) {
      const mapa = {};
      let okCount = 0;
      resultados.forEach(function (r) {
        if (r && r.data) { mapa[r.tk] = r.data; okCount += 1; }
      });
      if (okCount > 0 && typeof window.MotorContas.atualizarCotacoesRV === 'function') {
        window.MotorContas.atualizarCotacoesRV(contaId, mapa);
      }
      rvUltimaBuscaPorConta[contaId] = Date.now();
      rvCotando = false;
      if (okCount === tickers.length) {
        rvCotacaoStatus = 'Cotações atualizadas às ' + horaBR(new Date().toISOString());
      } else if (okCount > 0) {
        rvCotacaoStatus = okCount + ' de ' + tickers.length + ' cotações atualizadas às ' + horaBR(new Date().toISOString());
      } else {
        rvCotacaoStatus = 'Não foi possível atualizar as cotações agora.';
      }
      if (contaAbertaId === contaId && abaInvest === 'variavel' && !rvModo && !rvVenderId) render();
    });
  }

  function inferirClassePorTicker(tk) {
    const t = String(tk || '').trim().toUpperCase();
    if (!t) return '';
    if (/(34|35|39)$/.test(t)) return 'bdr';
    if (/11$/.test(t)) return 'etf';
    if (/[3456]$/.test(t)) return 'acao';
    return '';
  }

  function definirClasseSelect(form, valor) {
    if (!form || !form.elements.classe || !valor) return;
    if (form.elements.classe.value !== valor) {
      form.elements.classe.value = valor;
      form.elements.classe.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  function clicar(e) {
    const b3Item = e.target.closest('[data-b3-item]');
    if (b3Item) {
      const form = tela && tela.corpo.querySelector('[data-rv-form]');
      if (form) {
        if (form.elements.ticker) form.elements.ticker.value = b3Item.dataset.ticker || '';
        if (form.elements.nome) form.elements.nome.value = b3Item.dataset.nome || '';
        definirClasseSelect(form, b3Item.dataset.classe || inferirClassePorTicker(b3Item.dataset.ticker) || 'acao');
        if (form.elements.busca) form.elements.busca.value = b3Item.dataset.ticker || '';
      }
      const box = tela && tela.corpo.querySelector('[data-b3-lista]');
      if (box) { box.hidden = true; box.innerHTML = ''; }
      return;
    }

    const acessar = e.target.closest('[data-conta-acessar]');
    if (acessar) { const id = acessar.dataset.contaAcessar; const abrirConta = function(){ contaAbertaId = id; abaInvest = 'variavel'; rfModo = ''; rfEditId = null; rvModo = ''; rvEditId = null; rvVenderId = null; acaoConta = ''; erroConta = ''; rvCotacaoStatus = ''; render(); atualizarCotacoesConta(id, false); }; if (window.SegurancaApp && typeof window.SegurancaApp.autorizarConta === 'function') { window.SegurancaApp.autorizarConta().then(function(ok){ if(ok) abrirConta(); }); } else abrirConta(); return; }

    if (e.target.closest('[data-conta-transf]')) { acaoConta = acaoConta === 'transf' ? '' : 'transf'; erroConta = ''; render(); return; }
    if (e.target.closest('[data-conta-resgate]')) { acaoConta = acaoConta === 'resgate' ? '' : 'resgate'; erroConta = ''; render(); return; }
    if (e.target.closest('[data-acao-conta-cancelar]')) { acaoConta = ''; erroConta = ''; render(); return; }

    const aba = e.target.closest('[data-inv-aba]');
    if (aba) { abaInvest = aba.dataset.invAba; rfModo = ''; rfEditId = null; rvModo = ''; rvEditId = null; rvVenderId = null; erroConta = ''; confirmarExcluir = null; clearTimeout(confirmarTimer); render(); if (abaInvest === 'variavel') atualizarCotacoesConta(contaAbertaId, false); return; }

    if (e.target.closest('[data-rv-atualizar]')) { atualizarCotacoesConta(contaAbertaId, true); return; }
    if (e.target.closest('[data-rv-novo]')) { rvModo = 'novo'; rvEditId = null; rvVenderId = null; rfModo = ''; rfEditId = null; erroConta = ''; render(); rolarParaFormulario(); return; }
    const rvEdit = e.target.closest('[data-rv-editar]');
    if (rvEdit) { rvModo = 'editar'; rvEditId = rvEdit.dataset.rvEditar; rvVenderId = null; rfModo = ''; rfEditId = null; erroConta = ''; render(); rolarParaFormulario(); return; }
    if (e.target.closest('[data-rv-cancelar]')) { rvModo = ''; rvEditId = null; erroConta = ''; render(); return; }
    const rvVend = e.target.closest('[data-rv-vender]');
    if (rvVend) { rvVenderId = rvVenderId === rvVend.dataset.rvVender ? null : rvVend.dataset.rvVender; erroConta = ''; render(); return; }
    if (e.target.closest('[data-rv-venda-cancelar]')) { rvVenderId = null; erroConta = ''; render(); return; }
    const rvExc = e.target.closest('[data-rv-excluir]');
    if (rvExc) {
      const id = rvExc.dataset.rvExcluir;
      pedirConfirmacao('rv:' + id, function () {
        if (window.MotorContas) window.MotorContas.excluirRendaVariavel(contaAbertaId, id);
        render();
      });
      return;
    }

    if (e.target.closest('[data-rf-nova]')) { rfModo = 'novo'; rfEditId = null; erroConta = ''; render(); rolarParaFormulario(); return; }
    const rfEdit = e.target.closest('[data-rf-editar]');
    if (rfEdit) { rfModo = 'editar'; rfEditId = rfEdit.dataset.rfEditar; erroConta = ''; render(); rolarParaFormulario(); return; }
    if (e.target.closest('[data-rf-cancelar]')) { rfModo = ''; rfEditId = null; erroConta = ''; render(); return; }
    const rfResg = e.target.closest('[data-rf-resgatar]');
    if (rfResg) {
      const id = rfResg.dataset.rfResgatar;
      if (window.MotorContas && typeof window.MotorContas.resgatarRendaFixa === 'function') {
        window.MotorContas.resgatarRendaFixa(contaAbertaId, id, null, hojeISO());
      }
      render();
      return;
    }
    const rfExc = e.target.closest('[data-rf-excluir]');
    if (rfExc) {
      const id = rfExc.dataset.rfExcluir;
      pedirConfirmacao('rf:' + id, function () {
        if (window.MotorContas) window.MotorContas.excluirRendaFixa(contaAbertaId, id);
        render();
      });
      return;
    }

    const extExc = e.target.closest('[data-extrato-excluir]');
    if (extExc) {
      const id = extExc.dataset.extratoExcluir;
      pedirConfirmacao('ext:' + id, function () {
        if (window.MotorContas && typeof window.MotorContas.excluirMovimentoExtrato === 'function') {
          window.MotorContas.excluirMovimentoExtrato(contaAbertaId, id);
        }
        render();
      });
      return;
    }

    const novo = e.target.closest('[data-conta-nova]'); if (novo) { abrirFormulario('novo'); return; }
    const editar = e.target.closest('[data-conta-editar]'); if (editar) { abrirFormulario('editar', editar.dataset.contaEditar); return; }
    const arquivar = e.target.closest('[data-conta-arquivar]'); if (arquivar) { if (window.MotorContas) window.MotorContas.arquivar(arquivar.dataset.contaArquivar); render(); return; }
    const reativar = e.target.closest('[data-conta-reativar]'); if (reativar) { if (window.MotorContas) window.MotorContas.reativar(reativar.dataset.contaReativar); render(); return; }
    const excluir = e.target.closest('[data-conta-excluir]');
    if (excluir) {
      const id = excluir.dataset.contaExcluir;
      pedirConfirmacao('conta:' + id, function () {
        if (window.MotorContas) window.MotorContas.excluir(id);
        render();
      });
      return;
    }

    const tipo = e.target.closest('[data-conta-tipo]'); if (tipo && rascunho) { rascunho.tipo = tipo.dataset.contaTipo; render(); return; }
    const corBotao = e.target.closest('[data-conta-cor]'); if (corBotao && rascunho) { rascunho.cor = corBotao.dataset.contaCor; render(); return; }
    if (e.target.closest('[data-conta-restaurar]') && rascunho) { rascunho.tonalidade = 50; render(); return; }
    if (e.target.closest('[data-conta-cancelar]')) { modo = ''; contaId = null; rascunho = null; render(); }
  }

  function entrada(e) {
    if (e.target && e.target.matches('[data-b3-busca]')) { buscarB3(e.target); return; }
    if (e.target && e.target.name === 'ticker' && e.target.closest('[data-rv-form]')) {
      const form = e.target.closest('[data-rv-form]');
      if (form && form.elements.classe && !form.elements.classe.value) {
        const inf = inferirClassePorTicker(e.target.value);
        if (inf) definirClasseSelect(form, inf);
      }
      return;
    }
    if (e.target.closest('[data-conta-form]') && (e.target.name === 'nome' || e.target.name === 'tonalidade')) atualizarPreview();
  }

  function mostrarErroNoForm(form, msg) {
    erroConta = msg || '';
    if (!form) { render(); return; }
    let el = form.querySelector('.ct-erro');
    if (!el) {
      el = document.createElement('p');
      el.className = 'ct-erro';
      const acoes = form.querySelector('.ct__acoes:last-of-type');
      if (acoes) form.insertBefore(el, acoes);
      else form.appendChild(el);
    }
    el.textContent = erroConta;
  }

  function submit(e) {
    const fTransf = e.target.closest('[data-conta-transf-form]');
    if (fTransf) {
      e.preventDefault();
      const dest = fTransf.elements.destino.value;
      const val = parseValor(fTransf.elements.valor.value);
      const res = window.MotorContas.transferir(contaAbertaId, dest, Math.round(val * 100), hojeISO());
      if (!res.ok) { mostrarErroNoForm(fTransf, res.erro); return; }
      acaoConta = ''; erroConta = ''; render(); return;
    }

    const fResg = e.target.closest('[data-conta-resgate-form]');
    if (fResg) {
      e.preventDefault();
      const val = parseValor(fResg.elements.valor.value);
      const desc = fResg.elements.descricao ? fResg.elements.descricao.value.trim() : '';
      const res = window.MotorContas.resgatarParaApp(contaAbertaId, Math.round(val * 100), hojeISO(), desc);
      if (!res.ok) { mostrarErroNoForm(fResg, res.erro); return; }
      acaoConta = ''; erroConta = ''; render(); return;
    }

    const fVenda = e.target.closest('[data-rv-venda-form]');
    if (fVenda) {
      e.preventDefault();
      const ativoId = fVenda.dataset.rvVendaForm;
      const q = Number(fVenda.elements.quantidade.value);
      const p = parseValor(fVenda.elements.preco.value);
      const res = window.MotorContas.venderAtivo(contaAbertaId, ativoId, q, p, hojeISO());
      if (!res.ok) { mostrarErroNoForm(fVenda, res.erro); return; }
      rvVenderId = null; erroConta = ''; render(); return;
    }

    const fRf = e.target.closest('[data-rf-form]');
    if (fRf) {
      e.preventDefault();
      const c = dados().find(function (x) { return x.id === contaAbertaId; });
      if (!c) return;
      const nome = fRf.elements.nome.value.trim();
      const valor = parseValor(fRf.elements.valor.value);
      if (!nome || !valor) return;
      const item = {
        nome: nome,
        emissor: fRf.elements.emissor.value.trim(),
        modalidade: fRf.elements.modalidade.value,
        valor: valor,
        valorAplicado: valor,
        data: (fRf.elements.data && fRf.elements.data.value) || hojeISO(),
        dataAplicacao: (fRf.elements.data && fRf.elements.data.value) || hojeISO(),
        taxa: fRf.elements.taxa.value.trim() || '100',
        vencimento: (fRf.elements.vencimento && fRf.elements.vencimento.value) || ''
      };
      if (rfEditId) {
        if (window.MotorContas) window.MotorContas.salvarRendaFixa(c.id, item, rfEditId);
      } else if (window.MotorContas && typeof window.MotorContas.aplicarRendaFixa === 'function') {
        const res = window.MotorContas.aplicarRendaFixa(c.id, item);
        if (!res.ok) { mostrarErroNoForm(fRf, res.erro); return; }
      }
      rfModo = ''; rfEditId = null; erroConta = ''; render();
      return;
    }

    const fRv = e.target.closest('[data-rv-form]');
    if (fRv) {
      e.preventDefault();
      const c = dados().find(function (x) { return x.id === contaAbertaId; });
      if (!c) return;
      const ticker = fRv.elements.ticker.value.trim().toLocaleUpperCase('pt-BR');
      const nome = fRv.elements.nome.value.trim();
      const classe = fRv.elements.classe.value;
      const nomesClasse = { acao:'Ação', fii:'Fundo imobiliário (FII)', etf:'ETF', bdr:'BDR' };
      if (!ticker || !nome || !nomesClasse[classe]) return;
      if (rvEditId) {
        const item = { ticker:ticker, nome:nome, classe:classe, classeNome:nomesClasse[classe] };
        if (window.MotorContas) window.MotorContas.salvarRendaVariavel(c.id, item, rvEditId);
      } else {
        const qtd = Number(fRv.elements.quantidade && fRv.elements.quantidade.value);
        const preco = parseValor(fRv.elements.preco && fRv.elements.preco.value);
        const dtCompra = (fRv.elements.dataCompra && fRv.elements.dataCompra.value) || hojeISO();
        const res = window.MotorContas.comprarAtivo(c.id, { ticker: ticker, nome: nome, classe: nomesClasse[classe], quantidade: qtd, preco: preco, data: dtCompra });
        if (!res.ok) { mostrarErroNoForm(fRv, res.erro); return; }
      }
      rvModo = ''; rvEditId = null; erroConta = ''; render();
      return;
    }

    const f = e.target.closest('[data-conta-form]'); if (!f) return; e.preventDefault();
    const nome = f.elements.nome.value.trim(); if (!nome) return;
    const item = { nome: nome, tipo: rascunho.tipo, cor: rascunho.cor, tonalidade: Number(f.elements.tonalidade.value), arquivada: false };
    if (window.MotorContas) window.MotorContas.salvar(item, contaId);
    modo = ''; contaId = null; rascunho = null; render();
  }

  function abrir() {
    tela = window.TelaInterna.abrir('Contas', 'contas'); if (!tela) return;
    tela.el.addEventListener('click', clicar); tela.el.addEventListener('input', entrada); tela.el.addEventListener('submit', submit);
    modo = ''; contaId = null; rascunho = null; contaAbertaId = null; rfModo = ''; rfEditId = null; rvModo = ''; rvEditId = null; rvVenderId = null; acaoConta = ''; erroConta = ''; render();
  }

  window.SubtelaContas = { abrir: abrir };
})();
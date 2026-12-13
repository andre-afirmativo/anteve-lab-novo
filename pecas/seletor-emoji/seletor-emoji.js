/* PEÇA ÚNICA: SELETOR DE EMOJIS — categorias, busca e remoção. */
(function () {
  const CATEGORIAS = [
    { nome:'Finanças', busca:'dinheiro saldo banco carteira moeda pagamento conta investimento economia orçamento', emojis:'💰 💵 💶 💷 💴 💳 🏦 🪙 💸 📈 📉 🧾 🧮 💹 🏧 💲 🗂️ 🪪' },
    { nome:'Alimentação', busca:'comida alimento mercado feira refeição fruta frutas legumes verdura bebida café almoço jantar lanche', emojis:'🍎 🍐 🍊 🍋 🍌 🍉 🍇 🍓 🫐 🍒 🍑 🥭 🍍 🥥 🥝 🍅 🥑 🥦 🥬 🥒 🌽 🥕 🧄 🧅 🥔 🍠 🥐 🍞 🥖 🥨 🧀 🥚 🍳 🥞 🧇 🥓 🍗 🥩 🌭 🍔 🍟 🍕 🌮 🌯 🥗 🍝 🍜 🍣 🍱 🍚 🍙 🥟 🍤 🍦 🍨 🍩 🍪 🍫 🎂 🧁 ☕ 🍵 🥤 🧃' },
    { nome:'Casa', busca:'casa moradia aluguel condomínio móveis reforma limpeza manutenção jardim decoração', emojis:'🏠 🏡 🏢 🏘️ 🛋️ 🪑 🛏️ 🛁 🚿 🧹 🧺 🧻 🧼 🪣 🧽 🪴 🌱 🪟 🚪 🔑 💡 🛠️ 🔧 🪛 🧰 🧯 🧱 🪜' },
    { nome:'Transporte', busca:'transporte carro ônibus viagem combustível gasolina passagem aplicativo bicicleta moto trem metrô avião barco', emojis:'🚗 🚕 🚙 🚌 🚎 🏎️ 🚓 🚑 🚒 🚚 🚛 🚲 🛵 🏍️ 🚆 🚇 🚉 ✈️ 🛫 🛬 🚢 ⛴️ 🚤 ⛽ 🛣️ 🧳 🚦 🛴' },
    { nome:'Saúde e Lazer', busca:'saúde médico farmácia remédio consulta esporte academia lazer diversão passeio viagem livro música cinema jogo', emojis:'💊 🩺 🏥 🦷 🧴 🧘 🏃 🚴 🏋️ 🤸 ⚽ 🏀 🎾 🏐 🏈 🏓 🎮 🎲 🎸 🎨 🎬 🎧 🎤 📚 🏖️ 🏕️ 🌳 🐶 🐱 🐾 🧠 🛌' },
    { nome:'Compras', busca:'compras loja supermercado presente pacote entrega roupa calçado eletrônicos acessórios', emojis:'🛒 🛍️ 🎁 📦 🏷️ 👕 👖 👗 👟 👠 👜 💄 📱 💻 🖥️ ⌚ 📷 🔌 🔋 🧸 🪀 🧢 🧥 🧦 🕶️' }
  ];
  let raiz = null, selecionado = '', callback = null, categoriaAtiva = 'Finanças';

  function normalizar(valor) {
    return String(valor || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
  }

  function garantirRaiz() {
    if (raiz) return raiz;
    raiz = document.createElement('div');
    raiz.className = 'seletor-emoji-overlay';
    raiz.hidden = true;
    raiz.innerHTML = '<section class="seletor-emoji__folha" role="dialog" aria-modal="true" aria-label="Escolher emoji">'
      + '<header class="seletor-emoji__topo"><div><strong>Escolher emoji</strong><small>Selecione um símbolo para identificar o item</small></div>'
      + '<button type="button" class="seletor-emoji__fechar" data-emoji-fechar aria-label="Fechar">×</button></header>'
      + '<label class="seletor-emoji__busca"><span aria-hidden="true">⌕</span><input type="search" data-emoji-busca placeholder="Buscar emoji ou categoria..." autocomplete="off"></label>'
      + '<nav class="seletor-emoji__categorias" data-emoji-categorias aria-label="Categorias"></nav>'
      + '<div class="seletor-emoji__resultados" data-emoji-resultados></div>'
      + '<footer class="seletor-emoji__rodape"><button type="button" data-emoji-remover>Remover</button><button type="button" data-emoji-fechar>Fechar</button></footer></section>';
    raiz.addEventListener('click', function (evento) {
      if (evento.target === raiz || evento.target.closest('[data-emoji-fechar]')) { fechar(); return; }
      const categoria = evento.target.closest('[data-emoji-categoria]');
      if (categoria) { categoriaAtiva = categoria.dataset.emojiCategoria; renderizarCategorias(); renderizarResultados(); return; }
      const botao = evento.target.closest('[data-emoji-valor]');
      if (botao) { escolher(botao.dataset.emojiValor); return; }
      if (evento.target.closest('[data-emoji-remover]')) { escolher(''); }
    });
    raiz.addEventListener('input', function (evento) {
      if (evento.target.matches('[data-emoji-busca]')) renderizarResultados();
    });
    raiz.addEventListener('keydown', function (evento) {
      if (evento.key === 'Escape') { evento.preventDefault(); fechar(); }
    });
    document.body.appendChild(raiz);
    return raiz;
  }

  function renderizarCategorias() {
    const nav = raiz.querySelector('[data-emoji-categorias]');
    nav.innerHTML = [{ id: 'todos', titulo: 'Todos' }].concat(CATEGORIAS).map(function (categoria) {
      const ativo = categoria.nome === categoriaAtiva;
      return '<button type="button" data-emoji-categoria="' + categoria.nome + '" aria-pressed="' + ativo + '" class="' + (ativo ? 'seletor-emoji__categoria seletor-emoji__categoria--ativa' : 'seletor-emoji__categoria') + '">' + categoria.nome + '</button>';
    }).join('');
  }

  function todosEmojis() {
    return CATEGORIAS.reduce(function (todos, categoria) {
      categoria.emojis.split(' ').filter(Boolean).forEach(function (emoji) {
        todos.push({ emoji:emoji, categoria:categoria.nome, busca:categoria.busca });
      });
      return todos;
    }, []);
  }

  const RECENT_KEY = 'anteve-lab-recent-emojis-v1';
  function lerRecentes() {
    try { const a = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]'); return Array.isArray(a) ? a.filter(Boolean).slice(0, 12) : []; } catch (_) { return []; }
  }
  function salvarRecente(v) {
    if (!v) return;
    try {
      const lista = [v].concat(lerRecentes().filter(function (x) { return x !== v; })).slice(0, 12);
      localStorage.setItem(RECENT_KEY, JSON.stringify(lista));
    } catch (_) {}
  }

  function renderizarResultados() {
    const destino = raiz.querySelector('[data-emoji-resultados]');
    const busca = normalizar(raiz.querySelector('[data-emoji-busca]').value.trim());
    const fonte = busca ? todosEmojis().filter(function (item) {
      return normalizar(item.emoji + ' ' + item.categoria + ' ' + item.busca).includes(busca);
    }) : todosEmojis().filter(function (item) { return item.categoria === categoriaAtiva; });
    if (!fonte.length) {
      destino.innerHTML = '<p class="seletor-emoji__vazio">Nenhum emoji encontrado.</p>';
      return;
    }
    const grupos = (busca || categoriaAtiva === 'todos') ? CATEGORIAS.map(function (cat) {
      return { nome:cat.nome, itens:fonte.filter(function (item) { return item.categoria === cat.nome; }) };
    }).filter(function (grupo) { return grupo.itens.length; }) : [{ nome:categoriaAtiva, itens:fonte }];
    const recentes = !busca ? lerRecentes() : [];
    if (recentes.length) grupos.unshift({ nome: 'Recentes', itens: recentes.map(function (e) { return { emoji: e }; }) });
    destino.innerHTML = grupos.map(function (grupo) {
      return '<section class="seletor-emoji__grupo"><h3>' + grupo.nome + '</h3><div class="seletor-emoji__grade">'
        + grupo.itens.map(function (item) {
          return '<button type="button" class="seletor-emoji__opcao' + (item.emoji === selecionado ? ' seletor-emoji__opcao--ativa' : '') + '" data-emoji-valor="' + item.emoji + '" aria-label="' + item.emoji + '" aria-pressed="' + (item.emoji === selecionado) + '">' + item.emoji + '</button>';
        }).join('') + '</div></section>';
    }).join('');
  }

  function abrir(opcoes) {
    const config = opcoes || {};
    selecionado = String(config.valor || '');
    callback = typeof config.onSelecionar === 'function' ? config.onSelecionar : (typeof config.onSelect === 'function' ? config.onSelect : null);
    categoriaAtiva = 'Finanças';
    const elemento = garantirRaiz();
    elemento.hidden = false;
    renderizarCategorias();
    renderizarResultados();
    const busca = elemento.querySelector('[data-emoji-busca]');
    busca.value = '';
    requestAnimationFrame(function () { if (!elemento.hidden) busca.focus(); });
  }

  function escolher(valor) {
    salvarRecente(valor);
    const fn = callback;
    callback = null;
    fechar();
    if (fn) fn(valor);
  }

  function fechar() {
    if (!raiz || raiz.hidden) return;
    raiz.hidden = true;
    callback = null;
  }

  window.SeletorEmoji = { abrir: abrir, fechar: fechar };
})();
/* Recursos: catálogo fixo organizado conforme a referência visual aprovada. */
const secoes = [
  {
    titulo: 'Financeiro',
    itens: [
      { id: 'contas', titulo: 'Contas', icone: 'contas', cor: '#d9dce4' },
      { id: 'cartao', titulo: 'Cartões', rota: 'cartao', icone: 'cartoes', cor: '#b79aff' },
      { id: 'diarios', titulo: 'Diários', rota: 'diarios', icone: 'diarios', cor: '#55c9bd' },
      { id: 'economia', titulo: 'Economia', rota: 'economia', icone: 'economia', cor: '#e8c85c' },
      { id: 'objetivos', titulo: 'Objetivos', icone: 'objetivos', cor: '#6fa8ff' },
      { id: 'desafios', titulo: 'Desafios', icone: 'desafios', cor: '#d6a17f' },
      { id: 'cashback', titulo: 'Cashback', icone: 'cashback', cor: '#d77db4' },
      { id: 'anteve-inteligente', titulo: 'ANTEVÊ Inteligente', acao: 'inteligente', icone: 'inteligente', cor: '#f2ce55' }
    ]
  },
  {
    titulo: 'Ferramentas',
    itens: [
      { id: 'calculadoras-simuladores', titulo: 'Calculadoras e simuladores', icone: 'calculadora', cor: '#8dc6a8' }
    ]
  },
  {
    titulo: 'Consultas',
    itens: [
      { id: 'atividades', titulo: 'Atividades', icone: 'atividades', cor: '#a8cf72' },
      { id: 'maiores-gastos', titulo: 'Maiores gastos', icone: 'gastos', cor: '#75a9e8' },
      { id: 'exportar-informacoes', titulo: 'Exportar informações', icone: 'exportar', cor: '#dca05e' }
    ]
  },
  {
    titulo: 'Organização',
    itens: [
      { id: 'notas', titulo: 'Notas', icone: 'notas', cor: '#b69add' },
      { id: 'lista-compras', titulo: 'Lista de Compras', icone: 'compras', cor: '#78c6d0' },
      { id: 'lixeira', titulo: 'Lixeira', icone: 'lixeira', cor: '#d77d8d' }
    ]
  }
];

const icones = {
  contas: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18M7 15h3"/>',
  cartoes: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
  diarios: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18M8 14h2m4 0h2m-8 3h2"/>',
  economia: '<path d="M5 10c1-3 4-5 8-5 4 0 7 2 8 6l1 4-3 2h-2l-1-2H8l-1 2H5l-2-3 1-4z"/><path d="M8 8h.01M17 10h.01M7 18v2m11-2v2M2 11l3 1"/>',
  objetivos: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/><path d="m13 11 7-7m-4 0h4v4"/>',
  desafios: '<path d="M8 4H4v5c0 3 2 5 5 5m7-10h4v5c0 3-2 5-5 5M8 4h8v7a4 4 0 0 1-8 0V4zm4 11v4m-4 1h8"/>',
  cashback: '<ellipse cx="8" cy="8" rx="5" ry="3"/><path d="M3 8v4c0 2 10 2 10 0V8M13 10c3-2 8-1 8 2v4c0 3-10 3-10 0v-3"/><path d="M3 12v4c0 2 10 2 10 0m0-4c0 2 8 2 8 0"/>',
  inteligente: '<path d="m12 2 2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2L12 2z"/><path d="m19 2 .7 2.3L22 5l-2.3.7L19 8l-.7-2.3L16 5l2.3-.7L19 2z"/>',
  calculadora: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8v4H8zM8 14h2m4 0h2m-8 4h2m4 0h2"/>',
  atividades: '<path d="M3 12a9 9 0 1 0 2.6-6.4L3 8"/><path d="M3 3v5h5m4-1v5l3 2"/>',
  gastos: '<path d="M3 20h18M5 20v-6h4v6m2 0V9h4v11m2 0V4h4v16"/>',
  exportar: '<path d="M5 2h9l5 5v15H5z"/><path d="M14 2v6h5m-11 4h7m-7 4h7m-7 4h4"/>',
  notas: '<path d="M4 3h16v15H9l-5 3z"/><path d="M8 8h8m-8 4h8m-8 4h4"/>',
  compras: '<path d="M2 3h2l2.5 13h12L21 7H5"/><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/>',
  lixeira: '<path d="M4 7h16m-14 0 1 14h10l1-14M9 7V4h6v3m-5 4v6m4-6v6"/>'
};

function criarIcone(tipo, cor) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.innerHTML = icones[tipo] || '';
  svg.style.color = cor;
  return svg;
}

export function montar({ container }) {
  if (!container || typeof container.replaceChildren !== 'function') {
    throw new TypeError('A página Recursos precisa de um container válido.');
  }

  document.body.classList.add('recursos-ativo');

  const pagina = document.createElement('section');
  pagina.className = 'pagina pagina--recursos';

  const cabecalho = document.createElement('header');
  cabecalho.className = 'recursos__cabecalho';
  const titulo = document.createElement('h1');
  titulo.className = 'recursos__titulo-principal';
  titulo.textContent = 'Recursos';
  cabecalho.appendChild(titulo);

  const lista = document.createElement('div');
  lista.className = 'recursos__lista';
  pagina.append(cabecalho, lista);

  for (const secao of secoes) {
    const grupo = document.createElement('section');
    grupo.className = 'recursos__secao';
    const subtitulo = document.createElement('h2');
    subtitulo.className = 'recursos__titulo-secao';
    subtitulo.textContent = secao.titulo;
    const itens = document.createElement('div');
    itens.className = 'recursos__itens';

    for (const item of secao.itens) {
      const destino = item.rota && window.RegistroPaginas?.obter(item.rota);
      const acaoDisponivel = item.acao === 'inteligente'
        && typeof window.AnteveInteligente?.abrir === 'function';
      const elemento = destino || acaoDisponivel
        ? document.createElement(destino ? 'a' : 'button')
        : document.createElement('div');

      elemento.className = 'recursos__item';
      elemento.dataset.recursoId = item.id;
      if (destino) elemento.href = '#/' + item.rota;
      if (acaoDisponivel) {
        elemento.type = 'button';
        elemento.addEventListener('click', () => window.AnteveInteligente.abrir());
      }
      if (!destino && !acaoDisponivel) {
        elemento.classList.add('recursos__item--indisponivel');
        elemento.setAttribute('aria-disabled', 'true');
      }

      const icone = document.createElement('span');
      icone.className = 'recursos__icone';
      icone.appendChild(criarIcone(item.icone, item.cor));
      const texto = document.createElement('span');
      texto.className = 'recursos__nome';
      texto.textContent = item.titulo;
      elemento.append(icone, texto);

      if (destino || acaoDisponivel) {
        const seta = document.createElement('span');
        seta.className = 'recursos__seta';
        seta.setAttribute('aria-hidden', 'true');
        seta.textContent = '›';
        elemento.appendChild(seta);
      }
      itens.appendChild(elemento);
    }

    grupo.append(subtitulo, itens);
    lista.appendChild(grupo);
  }

  container.replaceChildren(pagina);

  return () => {
    document.body.classList.remove('recursos-ativo');
    lista.replaceChildren();
  };
}

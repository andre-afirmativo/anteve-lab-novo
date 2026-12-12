/* Recursos apresenta somente a estrutura aprovada da referência. */

const secoes = [
  {
    titulo: 'Financeiro',
    itens: [
      { id: 'recursos/contas', titulo: 'Contas', icone: '▱' },
      { id: 'cartao', titulo: 'Cartões', icone: '▰' },
      { id: 'diarios', titulo: 'Diários', icone: '▦' },
      { id: 'economia', titulo: 'Economia', icone: '♧' },
      { id: 'recursos/objetivos', titulo: 'Objetivos', icone: '◎' },
      { id: 'recursos/desafios', titulo: 'Desafios', icone: '♜' },
      { id: 'recursos/cashback', titulo: 'Cashback', icone: '◉' },
      { id: 'recursos/anteve-inteligente', titulo: 'ANTE VÊ Inteligente', icone: '✧' }
    ]
  },
  {
    titulo: 'Ferramentas',
    itens: [
      { id: 'recursos/calculadoras-simuladores', titulo: 'Calculadoras e simuladores', icone: '▦' }
    ]
  },
  {
    titulo: 'Consultas',
    itens: [
      { id: 'recursos/atividades', titulo: 'Atividades', icone: '◴' },
      { id: 'recursos/maiores-gastos', titulo: 'Maiores gastos', icone: '▥' },
      { id: 'recursos/exportar-informacoes', titulo: 'Exportar informações', icone: '▤' }
    ]
  },
  {
    titulo: 'Organização',
    itens: [
      { id: 'recursos/notas', titulo: 'Notas', icone: '▣' },
      { id: 'recursos/lista-compras', titulo: 'Lista de Compras', icone: '▱' },
      { id: 'recursos/lixeira', titulo: 'Lixeira', icone: '♧' }
    ]
  }
];

export function montar({ container }) {
  if (!container || typeof container.replaceChildren !== 'function') {
    throw new TypeError('A página Recursos precisa de um container válido.');
  }

  const pagina = document.createElement('section');
  pagina.className = 'pagina pagina--recursos';

  const cabecalho = document.createElement('header');
  cabecalho.className = 'pagina__cabecalho';
  const titulo = document.createElement('h1');
  titulo.className = 'pagina__titulo';
  titulo.textContent = 'Recursos';
  cabecalho.append(titulo);

  const lista = document.createElement('div');
  lista.className = 'pagina__lista-recursos';
  pagina.append(cabecalho, lista);
  container.replaceChildren(pagina);

  function criarItem(item) {
    const destino = window.RegistroPaginas?.obter?.(item.id);
    const elemento = destino
      ? document.createElement('a')
      : document.createElement('div');

    elemento.className = destino
      ? 'pagina__recurso-link recursos__item'
      : 'pagina__recurso-link recursos__item recursos__item--indisponivel';

    if (destino) {
      elemento.href = '#/' + item.id;
      elemento.dataset.recursoId = item.id;
    } else {
      elemento.setAttribute('aria-disabled', 'true');
    }

    const icone = document.createElement('span');
    icone.className = 'recursos__icone';
    icone.setAttribute('aria-hidden', 'true');
    icone.textContent = item.icone;

    const texto = document.createElement('span');
    texto.className = 'recursos__nome';
    texto.textContent = item.titulo;

    const seta = document.createElement('span');
    seta.className = 'recursos__seta';
    seta.setAttribute('aria-hidden', 'true');
    seta.textContent = '›';

    elemento.append(icone, texto, seta);
    return elemento;
  }

  function atualizarLista() {
    const fragmento = document.createDocumentFragment();

    for (const secao of secoes) {
      const grupo = document.createElement('section');
      grupo.className = 'recursos__secao';

      const subtitulo = document.createElement('h2');
      subtitulo.className = 'recursos__titulo-secao';
      subtitulo.textContent = secao.titulo;

      const itens = document.createElement('div');
      itens.className = 'recursos__itens';
      secao.itens.forEach(item => itens.appendChild(criarItem(item)));

      grupo.append(subtitulo, itens);
      fragmento.appendChild(grupo);
    }

    lista.replaceChildren(fragmento);
  }

  document.addEventListener('registro-paginas-atualizado', atualizarLista);
  atualizarLista();

  return () => {
    document.removeEventListener('registro-paginas-atualizado', atualizarLista);
    lista.replaceChildren();
  };
}

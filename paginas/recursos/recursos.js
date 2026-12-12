/* Recursos organiza os módulos por área e acompanha o registro extensível. */

const secoes = [
  { titulo: 'Financeiro', itens: [
    ['Contas', 'recursos/contas'], ['Cartões', 'recursos/cartoes'],
    ['Diários', 'recursos/diarios'], ['Economia', 'recursos/economia'],
    ['Objetivos', 'recursos/objetivos'], ['Desafios', 'recursos/desafios'],
    ['Cashback', 'recursos/cashback'], ['ANTEVÊ Inteligente', 'recursos/anteve-inteligente']
  ]},
  { titulo: 'Consultas', itens: [
    ['Atividades', 'recursos/atividades'], ['Maiores gastos', 'recursos/maiores-gastos']
  ]},
  { titulo: 'Ferramentas', itens: [
    ['Calculadoras e simuladores', 'recursos/calculadoras-simuladores'],
    ['Exportar informações', 'recursos/exportar-informacoes']
  ]},
  { titulo: 'Organização', itens: [
    ['Notas', 'recursos/notas'], ['Lista de Compras', 'recursos/lista-compras'],
    ['Lixeira', 'recursos/lixeira']
  ]}
];

export function montar({ container }) {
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

  function criarSecao(nome, registros) {
    if (!registros.length) return null;
    const grupo = document.createElement('section');
    grupo.className = 'recursos__secao';
    const subtitulo = document.createElement('h2');
    subtitulo.className = 'recursos__titulo-secao';
    subtitulo.textContent = nome;
    const itens = document.createElement('div');
    itens.className = 'recursos__itens';

    registros.forEach(registro => {
      const link = document.createElement('a');
      link.className = 'pagina__recurso-link';
      link.href = '#/' + registro.id;
      link.dataset.recursoId = registro.id;
      const texto = document.createElement('span');
      texto.textContent = registro.titulo;
      const seta = document.createElement('span');
      seta.setAttribute('aria-hidden', 'true');
      seta.textContent = '›';
      link.append(texto, seta);
      itens.appendChild(link);
    });
    grupo.append(subtitulo, itens);
    return grupo;
  }

  function atualizarLista() {
    const registrados = window.RegistroPaginas.listarRecursos();
    const porId = new Map(registrados.map(registro => [registro.id, registro]));
    const exibidos = new Set();
    const fragmento = document.createDocumentFragment();

    for (const secao of secoes) {
      const registros = secao.itens
        .map(([rotulo, id]) => {
          const registro = porId.get(id);
          if (!registro) return null;
          exibidos.add(id);
          return { ...registro, titulo: rotulo };
        })
        .filter(Boolean);
      const elemento = criarSecao(secao.titulo, registros);
      if (elemento) fragmento.appendChild(elemento);
    }

    // Qualquer módulo registrado dinamicamente aparece sem exigir alteração nesta tela.
    const adicionais = registrados.filter(registro => !exibidos.has(registro.id));
    const outras = criarSecao('Outros recursos', adicionais);
    if (outras) fragmento.appendChild(outras);

    lista.replaceChildren(fragmento);
  }

  document.addEventListener('registro-paginas-atualizado', atualizarLista);
  atualizarLista();
  return () => document.removeEventListener('registro-paginas-atualizado', atualizarLista);
}

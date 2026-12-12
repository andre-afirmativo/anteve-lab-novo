/* Recursos organiza os módulos por área e acompanha o registro extensível. */

const secoes = [
  { titulo: 'Financeiro', ids: [
    'recursos/contas', 'recursos/cartoes', 'recursos/diarios',
    'recursos/economia', 'recursos/objetivos', 'recursos/desafios',
    'recursos/cashback', 'recursos/anteve-inteligente'
  ]},
  { titulo: 'Consultas', ids: [
    'recursos/atividades', 'recursos/maiores-gastos'
  ]},
  { titulo: 'Ferramentas', ids: [
    'recursos/calculadoras-simuladores', 'recursos/exportar-informacoes'
  ]},
  { titulo: 'Organização', ids: [
    'recursos/notas', 'recursos/lista-compras', 'recursos/lixeira'
  ]}
];

function obterRecursosValidos() {
  const registro = window.RegistroPaginas;
  if (!registro || typeof registro.listarRecursos !== 'function') return [];

  let resultado;
  try {
    resultado = registro.listarRecursos();
  } catch (erro) {
    console.error('Não foi possível consultar os recursos registrados:', erro);
    return [];
  }

  if (!Array.isArray(resultado)) return [];

  const ids = new Set();
  return resultado.filter(item => {
    if (!item || typeof item !== 'object') return false;
    const id = typeof item.id === 'string' ? item.id.trim() : '';
    const titulo = typeof item.titulo === 'string' ? item.titulo.trim() : '';
    // O roteador aceita IDs de recursos no formato recursos/<slug>.
    if (!/^recursos\/[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(id) || !titulo || ids.has(id)) return false;
    ids.add(id);
    return true;
  }).map(item => ({ id: item.id.trim(), titulo: item.titulo.trim() }));
}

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

  function criarSecao(nome, registros) {
    const grupo = document.createElement('section');
    grupo.className = 'recursos__secao';
    const subtitulo = document.createElement('h2');
    subtitulo.className = 'recursos__titulo-secao';
    subtitulo.textContent = nome;
    grupo.appendChild(subtitulo);

    if (!registros.length) {
      const vazio = document.createElement('p');
      vazio.className = 'recursos__vazio';
      vazio.textContent = 'Nenhum recurso cadastrado nesta seção.';
      grupo.appendChild(vazio);
      return grupo;
    }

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
    grupo.appendChild(itens);
    return grupo;
  }

  function atualizarLista() {
    const registrados = obterRecursosValidos();
    const porId = new Map(registrados.map(registro => [registro.id, registro]));
    const exibidos = new Set();
    const fragmento = document.createDocumentFragment();

    for (const secao of secoes) {
      const registros = secao.ids
        .map(id => porId.get(id))
        .filter(Boolean);
      registros.forEach(registro => exibidos.add(registro.id));
      fragmento.appendChild(criarSecao(secao.titulo, registros));
    }

    const adicionais = registrados.filter(registro => !exibidos.has(registro.id));
    if (adicionais.length) {
      fragmento.appendChild(criarSecao('Outros recursos', adicionais));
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

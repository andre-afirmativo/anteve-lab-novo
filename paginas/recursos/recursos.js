/* Recursos organiza os módulos por área e mantém o Shell global. */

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

  for (const secao of secoes) {
    const grupo = document.createElement('section');
    grupo.className = 'recursos__secao';

    const tituloSecao = document.createElement('h2');
    tituloSecao.className = 'recursos__titulo-secao';
    tituloSecao.textContent = secao.titulo;

    const itens = document.createElement('div');
    itens.className = 'recursos__itens';

    for (const [nome, id] of secao.itens) {
      const link = document.createElement('a');
      link.className = 'pagina__recurso-link';
      link.dataset.recursoId = id;
      link.textContent = nome;
      itens.appendChild(link);
    }

    grupo.append(tituloSecao, itens);
    lista.appendChild(grupo);
  }

  pagina.append(cabecalho, lista);
  container.replaceChildren(pagina);

  function atualizarLinks() {
    lista.querySelectorAll('[data-recurso-id]').forEach(item => {
      const registro = window.RegistroPaginas.obter(item.dataset.recursoId);
      if (registro) item.href = `#/${registro.id}`;
      else item.removeAttribute('href');
    });
  }

  document.addEventListener('registro-paginas-atualizado', atualizarLinks);
  atualizarLinks();

  return () => document.removeEventListener('registro-paginas-atualizado', atualizarLinks);
}

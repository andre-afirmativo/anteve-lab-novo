/* Recursos organiza os módulos por área e mantém o Shell global. */

const secoes = [
  {
    titulo: 'Financeiro',
    itens: [
      ['Contas', 'recursos/contas'],
      ['Cartões', 'recursos/cartoes'],
      ['Diários', 'recursos/diarios'],
      ['Economia', 'recursos/economia'],
      ['Objetivos', 'recursos/objetivos'],
      ['Desafios', 'recursos/desafios'],
      ['Cashback', 'recursos/cashback'],
      ['ANTEVÊ Inteligente', 'recursos/anteve-inteligente']
    ]
  },
  {
    titulo: 'Consultas',
    itens: [
      ['Atividades', 'recursos/atividades'],
      ['Maiores gastos', 'recursos/maiores-gastos']
    ]
  },
  {
    titulo: 'Ferramentas',
    itens: [
      ['Calculadoras e simuladores', 'recursos/calculadoras-simuladores'],
      ['Exportar informações', 'recursos/exportar-informacoes']
    ]
  },
  {
    titulo: 'Organização',
    itens: [
      ['Notas', 'recursos/notas'],
      ['Lista de Compras', 'recursos/lista-compras'],
      ['Lixeira', 'recursos/lixeira']
    ]
  }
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

  const secoesRenderizadas = secoes.map(secao => {
    const grupo = document.createElement('section');
    grupo.className = 'recursos__secao';

    const tituloSecao = document.createElement('h2');
    tituloSecao.className = 'recursos__titulo-secao';
    tituloSecao.textContent = secao.titulo;

    const itens = document.createElement('div');
    itens.className = 'recursos__itens';

    const linhas = secao.itens.map(([nome, id]) => {
      const linha = document.createElement('div');
      linha.className = 'recursos__item';
      linha.dataset.recursoId = id;
      linha.textContent = nome;
      itens.appendChild(linha);
      return linha;
    });

    grupo.append(tituloSecao, itens);
    lista.appendChild(grupo);
    return { secao, linhas };
  });

  pagina.append(cabecalho, lista);
  container.replaceChildren(pagina);

  function atualizarLinks() {
    for (const { secao, linhas } of secoesRenderizadas) {
      secao.itens.forEach(([nome, id], index) => {
        const registro = window.RegistroPaginas.obter(id);
        const linhaAtual = linhas[index];
        const elemento = registro ? document.createElement('a') : document.createElement('div');
        elemento.className = 'recursos__item';
        elemento.textContent = nome;

        if (registro) elemento.href = `#/${registro.id}`;
        linhaAtual.replaceWith(elemento);
        linhas[index] = elemento;
      });
    }
  }

  document.addEventListener('registro-paginas-atualizado', atualizarLinks);
  atualizarLinks();

  return () => document.removeEventListener('registro-paginas-atualizado', atualizarLinks);
}

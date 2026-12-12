/* Página Meu Mês: estrutura limpa, sem dados fictícios ou controles de demonstração. */

export function montar({ container }) {
  const pagina = document.createElement('section');
  pagina.className = 'pagina pagina--meu-mes';

  const cabecalho = document.createElement('header');
  cabecalho.className = 'pagina__cabecalho';

  const titulo = document.createElement('h1');
  titulo.className = 'pagina__titulo';
  titulo.textContent = 'Meu Mês';

  const descricao = document.createElement('p');
  descricao.className = 'pagina__descricao';
  descricao.textContent = 'Área principal do acompanhamento mensal.';

  cabecalho.append(titulo, descricao);
  pagina.append(cabecalho);
  container.replaceChildren(pagina);
}

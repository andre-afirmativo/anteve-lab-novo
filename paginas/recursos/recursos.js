/* A página Recursos permanece intencionalmente sem conteúdo interno. */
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
  pagina.append(cabecalho);
  container.replaceChildren(pagina);
}
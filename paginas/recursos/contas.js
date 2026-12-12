/* Contas — exceção aprovada: somente o título, sem conteúdo interno. */
export function montar({ container }) {
  const page = document.createElement('section');
  page.className = 'ui-page ui-page--contas';
  const heading = document.createElement('h1');
  heading.textContent = 'Contas';
  page.append(heading);
  container.replaceChildren(page);
}

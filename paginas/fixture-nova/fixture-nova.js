export function montar({ container }) {
  const heading = document.createElement('h1');
  heading.textContent = 'Fixture de rota dinâmica';
  container.replaceChildren(heading);
}

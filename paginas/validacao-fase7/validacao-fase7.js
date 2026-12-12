import { montarComponenteTesteFase7 } from '../../pecas/componente-teste-fase7/componente-teste-fase7.js';

export function montar({ container }) {
  const pagina = document.createElement('section');
  pagina.className = 'pagina pagina--validacao-fase7';
  const titulo = document.createElement('h1');
  titulo.textContent = 'Validação da arquitetura';
  const texto = document.createElement('p');
  texto.textContent = 'Página independente de teste, fora da versão principal.';
  pagina.append(titulo, texto);
  container.replaceChildren(pagina);
  const desmontarComponente = montarComponenteTesteFase7(pagina);
  return () => desmontarComponente();
}

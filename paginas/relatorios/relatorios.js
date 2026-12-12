import { criarResumoRelatorios } from './componentes/resumo-relatorios.js';

const EVENTO_BASE = 'relatorios-atualizados';
const EVENTO = EVENTO_BASE;

export function montar({ container }) {
  const pagina = document.createElement('section');
  pagina.className = 'pagina pagina--relatorios';

  const titulo = document.createElement('h1');
  titulo.textContent = 'Relatórios';

  const resumo = criarResumoRelatorios();
  pagina.append(titulo, resumo);
  container.replaceChildren(pagina);

  window.PainelAcoes?.iniciar();
  document.dispatchEvent(new CustomEvent(EVENTO, {
    detail: {
      id: 'relatorios',
      titulo: 'Relatórios',
      versao: 3,
      ativo: true
    }
  }));

  return () => pagina.remove();
}

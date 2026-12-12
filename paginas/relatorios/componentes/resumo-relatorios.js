const EVENTO_BASE = 'relatorios-atualizados';
const EVENTO = EVENTO_BASE;

export function criarResumoRelatorios() {
  const resumo = document.createElement('p');
  resumo.className = 'relatorios__resumo';
  resumo.textContent = 'Aguardando atualização do relatório.';

  const atualizar = (evento) => {
    resumo.textContent = evento.detail.titulo + ' — versão ' + evento.detail.versao;
  };
  document.addEventListener(EVENTO, atualizar);

  return resumo;
}

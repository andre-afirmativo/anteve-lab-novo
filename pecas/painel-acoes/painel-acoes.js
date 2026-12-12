/* Componente global independente de página. */
window.PainelAcoes = {
  iniciar() {
    document.documentElement.dataset.painelAcoes = 'ativo';
  },
  atualizar() {
    document.documentElement.dataset.painelAcoes = 'atualizado';
  }
};

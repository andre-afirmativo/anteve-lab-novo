export function montarComponenteTesteFase7(container) {
  const no = document.createElement('div');
  no.className = 'componente-teste-fase7';
  no.textContent = 'Componente independente de validação';
  container.appendChild(no);

  const consumir = event => {
    no.dataset.versaoContrato = String(event.detail.versao);
  };
  document.addEventListener('contrato-fase7-atualizado', consumir);
  document.dispatchEvent(new CustomEvent('contrato-fase7-atualizado', {
    detail: { versao: 2, recurso: 'validacao-fase7', origem: 'componente-teste-fase7' }
  }));

  return () => document.removeEventListener('contrato-fase7-atualizado', consumir);
}

window.ComponenteTesteFase7 = {
  montar: montarComponenteTesteFase7,
  contrato: { versao: 2, evento: 'contrato-fase7-atualizado' }
};

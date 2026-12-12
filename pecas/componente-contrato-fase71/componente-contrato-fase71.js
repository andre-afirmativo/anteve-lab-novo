const EVENTO_CONTRATO_FASE71 = 'contrato-fixture-fase71';

function atualizar(evento) {
  window.ultimoContratoFase71 = evento.detail;
}

function iniciar() { return true; }
function encerrar() { return false; }

document.addEventListener(EVENTO_CONTRATO_FASE71, atualizar);
document.dispatchEvent(new CustomEvent(EVENTO_CONTRATO_FASE71, {
  detail: {
    codigo: 71,
    nome: 'Contrato dinâmico',
    ativo: true,
    tags: ['arquitetura', 'fase71'],
    contexto: { origem: 'fixture' }
  }
}));

window.ComponenteContratoFase71 = { iniciar, encerrar, contrato: { versao: 2 } };

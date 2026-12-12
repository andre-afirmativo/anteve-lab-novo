export const LIMITE_TITULO_NOTA = 120;
export const LIMITE_CONTEUDO_NOTA = 12000;

function normalizarCampos({ title = '', content = '' } = {}) {
  const titulo = String(title).trim();
  const conteudo = String(content);
  if (titulo.length > LIMITE_TITULO_NOTA) {
    throw new Error('O título deve ter no máximo 120 caracteres.');
  }
  if (conteudo.length > LIMITE_CONTEUDO_NOTA) {
    throw new Error('O conteúdo deve ter no máximo 12.000 caracteres.');
  }
  if (!titulo && !conteudo.trim()) {
    throw new Error('Escreva um título ou o conteúdo da nota antes de salvar.');
  }
  return { title: titulo, content: conteudo };
}

function validarNotaAtiva(nota) {
  if (!nota || typeof nota !== 'object' || typeof nota.id !== 'string' || !nota.id) {
    throw new Error('Nota inválida.');
  }
  if (nota.deleted) throw new Error('Esta nota já foi excluída.');
  if (!Number.isSafeInteger(nota.revision) || nota.revision < 1) {
    throw new Error('A revisão da nota é inválida.');
  }
}

export function criarNota(campos, { id, agora = Date.now() } = {}) {
  if (typeof id !== 'string' || !id.startsWith('note-')) {
    throw new Error('Não foi possível gerar a identificação da nota.');
  }
  const values = normalizarCampos(campos);
  return {
    id,
    ...values,
    deleted: false,
    createdAt: agora,
    updatedAt: agora,
    revision: 1
  };
}

export function atualizarNota(atual, campos, agora = Date.now()) {
  validarNotaAtiva(atual);
  const values = normalizarCampos(campos);
  return {
    ...atual,
    ...values,
    updatedAt: agora,
    revision: atual.revision + 1
  };
}

export function excluirNota(atual, agora = Date.now()) {
  validarNotaAtiva(atual);
  return {
    ...atual,
    deleted: true,
    updatedAt: agora,
    revision: atual.revision + 1
  };
}

export function restaurarNotaComoCopia(excluida, { id, agora = Date.now() } = {}) {
  if (!excluida || excluida.deleted !== true) {
    throw new Error('Não existe uma nota excluída para recuperar.');
  }
  return criarNota(
    { title: excluida.title, content: excluida.content },
    { id, agora }
  );
}

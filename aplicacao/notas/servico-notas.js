import {
  criarNota,
  atualizarNota,
  excluirNota,
  restaurarNotaComoCopia
} from '../../dominio/notas/nota.js';

function idAleatorio() {
  if (!globalThis.crypto?.randomUUID) {
    throw new Error('Este navegador não oferece geração segura de identificadores.');
  }
  return globalThis.crypto.randomUUID();
}

export function criarServicoNotas({ repositorio, relogio = () => Date.now(), gerarId = idAleatorio }) {
  if (!repositorio) throw new TypeError('O repositório de notas é obrigatório.');

  async function criar(campos) {
    const nota = criarNota(campos, { id: 'note-' + gerarId(), agora: relogio() });
    return repositorio.salvar(nota, null);
  }

  async function atualizar(id, revisaoEsperada, campos) {
    const atual = await repositorio.obter(id);
    if (!atual || atual.deleted) throw new Error('Esta nota não está mais disponível.');
    const nota = atualizarNota(atual, campos, relogio());
    return repositorio.salvar(nota, revisaoEsperada);
  }

  async function excluir(id, revisaoEsperada) {
    const atual = await repositorio.obter(id);
    if (!atual || atual.deleted) throw new Error('Esta nota já não está disponível.');
    const nota = excluirNota(atual, relogio());
    return repositorio.salvar(nota, revisaoEsperada);
  }

  async function restaurarUltimaComoCopia() {
    const excluidas = (await repositorio.listar())
      .filter(nota => nota.deleted)
      .sort((a, b) => b.updatedAt - a.updatedAt);
    if (!excluidas.length) throw new Error('Não há notas excluídas para recuperar.');
    const copia = restaurarNotaComoCopia(excluidas[0], {
      id: 'note-' + gerarId(),
      agora: relogio()
    });
    return repositorio.salvar(copia, null);
  }

  async function limparTodas(confirmacao) {
    if (confirmacao !== 'LIMPAR') {
      throw new Error('Digite exatamente LIMPAR para confirmar a exclusão de todas as notas.');
    }
    const agora = relogio();
    return repositorio.atualizarTodas(notas => {
      const ativas = notas.filter(nota => !nota.deleted);
      const atualizadas = notas.map(nota => nota.deleted
        ? nota
        : excluirNota(nota, agora));
      return { itens: atualizadas, valor: ativas.length };
    });
  }

  return {
    listar: () => repositorio.listar(),
    criar,
    atualizar,
    excluir,
    restaurarUltimaComoCopia,
    limparTodas
  };
}

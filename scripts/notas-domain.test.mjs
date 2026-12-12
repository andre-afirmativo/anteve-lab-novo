import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LIMITE_TITULO_NOTA,
  LIMITE_CONTEUDO_NOTA,
  criarNota,
  atualizarNota,
  excluirNota,
  restaurarNotaComoCopia
} from '../dominio/notas/nota.js';
import { criarServicoNotas } from '../aplicacao/notas/servico-notas.js';

function repositorioEmMemoria() {
  const dados = new Map();
  return {
    async listar() { return [...dados.values()].map(nota => ({ ...nota })); },
    async obter(id) { return dados.has(id) ? { ...dados.get(id) } : null; },
    async salvar(nota, revisaoEsperada) {
      const atual = dados.get(nota.id);
      if (revisaoEsperada === null && atual) throw new Error('Identificação duplicada.');
      if (Number.isSafeInteger(revisaoEsperada) && (!atual || atual.revision !== revisaoEsperada)) {
        throw new Error('Esta nota foi alterada em outra aba.');
      }
      dados.set(nota.id, { ...nota });
      return { ...nota };
    },
    async atualizarTodas(transformar) {
      const resultado = transformar([...dados.values()].map(nota => ({ ...nota })));
      resultado.itens.forEach(nota => dados.set(nota.id, { ...nota }));
      return resultado.valor;
    }
  };
}

test('criarNota normaliza o título e cria uma revisão inicial', () => {
  const nota = criarNota(
    { title: '  Ideias  ', content: 'Linha 1\nLinha 2' },
    { id: 'note-1', agora: 100 }
  );
  assert.deepEqual(nota, {
    id: 'note-1',
    title: 'Ideias',
    content: 'Linha 1\nLinha 2',
    deleted: false,
    createdAt: 100,
    updatedAt: 100,
    revision: 1
  });
});

test('criarNota rejeita nota vazia e ultrapassagem dos limites de campo', () => {
  assert.throws(() => criarNota({ title: '   ', content: '  ' }, { id: 'note-1' }), /Escreva um título/);
  assert.throws(() => criarNota({ title: 'x'.repeat(LIMITE_TITULO_NOTA + 1), content: 'texto' }, { id: 'note-1' }), /120 caracteres/);
  assert.throws(() => criarNota({ title: 'Título', content: 'x'.repeat(LIMITE_CONTEUDO_NOTA + 1) }, { id: 'note-1' }), /12.000 caracteres/);
  assert.throws(() => criarNota({ title: 'Título' }, { id: 'inválido' }), /identificação/);
});

test('atualizarNota mantém a criação e incrementa a revisão', () => {
  const original = criarNota({ title: 'Inicial', content: 'Texto' }, { id: 'note-1', agora: 100 });
  const atualizada = atualizarNota(original, { title: 'Alterada', content: 'Novo texto' }, 200);
  assert.equal(atualizada.title, 'Alterada');
  assert.equal(atualizada.createdAt, 100);
  assert.equal(atualizada.updatedAt, 200);
  assert.equal(atualizada.revision, 2);
});

test('excluirNota conserva o conteúdo para recuperação e impede edição após exclusão', () => {
  const original = criarNota({ title: 'Importante', content: 'Guardar este texto.' }, { id: 'note-1', agora: 100 });
  const excluida = excluirNota(original, 200);
  assert.equal(excluida.deleted, true);
  assert.equal(excluida.content, 'Guardar este texto.');
  assert.equal(excluida.revision, 2);
  assert.throws(() => atualizarNota(excluida, { title: 'Outra', content: 'x' }), /excluída/);
  assert.throws(() => excluirNota(excluida), /excluída/);
});

test('restaurarNotaComoCopia cria identidade nova e não reativa a original', () => {
  const original = criarNota({ title: 'Cópia', content: 'Conteúdo' }, { id: 'note-original', agora: 100 });
  const excluida = excluirNota(original, 200);
  const copia = restaurarNotaComoCopia(excluida, { id: 'note-copy', agora: 300 });
  assert.equal(copia.id, 'note-copy');
  assert.equal(copia.deleted, false);
  assert.equal(copia.revision, 1);
  assert.equal(copia.title, original.title);
  assert.equal(copia.content, original.content);
  assert.equal(excluida.deleted, true);
  assert.equal(excluida.id, 'note-original');
});

test('serviço executa criação, edição, exclusão e recuperação como cópia', async () => {
  const repositorio = repositorioEmMemoria();
  let instante = 100;
  let sequencia = 0;
  const servico = criarServicoNotas({
    repositorio,
    relogio: () => ++instante,
    gerarId: () => 'id-' + (++sequencia)
  });

  const criada = await servico.criar({ title: 'Lista', content: 'Leite e pão' });
  assert.equal(criada.id, 'note-id-1');
  const atualizada = await servico.atualizar(criada.id, criada.revision, { title: 'Compras', content: 'Leite, pão e fruta' });
  assert.equal(atualizada.revision, 2);
  const excluida = await servico.excluir(atualizada.id, atualizada.revision);
  assert.equal(excluida.deleted, true);
  const copia = await servico.restaurarUltimaComoCopia();
  assert.equal(copia.id, 'note-id-2');
  assert.equal(copia.title, 'Compras');
  assert.equal(copia.deleted, false);
  assert.equal((await servico.listar()).filter(nota => !nota.deleted).length, 1);
});

test('serviço rejeita edição concorrente em vez de sobrescrever a revisão mais recente', async () => {
  const repositorio = repositorioEmMemoria();
  let sequencia = 0;
  const servico = criarServicoNotas({
    repositorio,
    relogio: () => 100 + sequencia,
    gerarId: () => 'id-' + (++sequencia)
  });
  const criada = await servico.criar({ title: 'Original', content: 'Texto inicial' });
  await repositorio.salvar({ ...criada, title: 'Edição de outra aba', revision: 2, updatedAt: 200 }, criada.revision);
  await assert.rejects(
    servico.atualizar(criada.id, criada.revision, { title: 'Edição antiga', content: 'Não deve substituir' }),
    /outra aba/
  );
  assert.equal((await repositorio.obter(criada.id)).title, 'Edição de outra aba');
});

test('limparTodas exige a palavra de confirmação e mantém tombstones recuperáveis', async () => {
  const repositorio = repositorioEmMemoria();
  let sequencia = 0;
  const servico = criarServicoNotas({
    repositorio,
    relogio: () => 500 + sequencia,
    gerarId: () => 'id-' + (++sequencia)
  });
  await servico.criar({ title: 'Uma', content: 'Primeira' });
  await servico.criar({ title: 'Duas', content: 'Segunda' });
  await assert.rejects(servico.limparTodas('limpar'), /exatamente LIMPAR/);
  assert.equal(await servico.limparTodas('LIMPAR'), 2);
  assert.equal((await servico.listar()).filter(nota => !nota.deleted).length, 0);
  assert.equal((await servico.listar()).filter(nota => nota.deleted).length, 2);
  const recuperada = await servico.restaurarUltimaComoCopia();
  assert.equal(recuperada.deleted, false);
});

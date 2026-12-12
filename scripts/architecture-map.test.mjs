import test from 'node:test';
import assert from 'node:assert/strict';

import {
  cssError,
  extractBalanced,
  extractImportSpecifiers,
  collectObjectConstants,
  parseTopLevelProperties,
  readStringLiteral,
  collectStringConstants,
  resolveStringExpression,
  inferExpressionType,
  parseComponentApi,
  extractDynamicRoutes,
  extractEventCommunication,
  parseGitNameStatus,
  keepCustomEventListeners,
  resolveRelativeImport
} from './architecture-map.mjs';

test('extractBalanced respeita objetos aninhados, strings e comentários', () => {
  const source = "registrar({ id: 'x', nested: { value: '}' }, texto: '/* não é comentário */' /* } */ });";
  const start = source.indexOf('{');
  assert.equal(extractBalanced(source, start), "{ id: 'x', nested: { value: '}' }, texto: '/* não é comentário */' /* } */ }");
});

test('parseTopLevelProperties separa propriedades, shorthand e métodos', () => {
  const props = parseTopLevelProperties('{ id: "x", nested: { a: 1, b: [1, 2] }, iniciar() {}, titulo, "data-tag": true }');
  assert.deepEqual(props.map(prop => prop.name), ['id', 'nested', 'iniciar', 'titulo', 'data-tag']);
});

test('resolveStringExpression resolve literais e constantes locais', () => {
  const tick = String.fromCharCode(96);
  const constants = collectStringConstants("const EVENTO = 'evento-teste'; let TITULO = \"Título de teste\"; const TEMPLATE = " + tick + "evento-template" + tick + ";");
  assert.equal(readStringLiteral("'texto'"), 'texto');
  assert.equal(readStringLiteral(tick + "texto-template" + tick), 'texto-template');
  assert.equal(resolveStringExpression('EVENTO', constants), 'evento-teste');
  assert.equal(resolveStringExpression('TITULO', constants), 'Título de teste');
  assert.equal(resolveStringExpression('TEMPLATE', constants), 'evento-template');
  assert.equal(resolveStringExpression("'literal'", constants), 'literal');
  assert.equal(resolveStringExpression('valorDinamico', constants), null);
});

test('inferExpressionType classifica tipos literais sem fingir conhecer expressões', () => {
  assert.equal(inferExpressionType("'texto'"), 'string');
  assert.equal(inferExpressionType('42'), 'number');
  assert.equal(inferExpressionType('true'), 'boolean');
  assert.equal(inferExpressionType('new Date()'), 'date');
  assert.equal(inferExpressionType('[1, 2]'), 'array');
  assert.equal(inferExpressionType('{ chave: 1 }'), 'object');
  assert.equal(inferExpressionType('estado.valor'), 'expressão');
});

test('parseComponentApi reconhece APIs em objeto e função global', () => {
  const objectApi = parseComponentApi('window.Menu = { iniciar, fechar() {}, estado: true };', 'menu');
  assert.deepEqual({ exposed: objectApi.exposed, kind: objectApi.kind, members: objectApi.members },
    { exposed: 'Menu', kind: 'objeto', members: ['iniciar', 'fechar', 'estado'] });

  const functionApi = parseComponentApi('window.renderCabecalho = function () { return true; };', 'cabecalho');
  assert.deepEqual({ exposed: functionApi.exposed, kind: functionApi.kind, members: functionApi.members },
    { exposed: 'renderCabecalho', kind: 'função', members: ['invocar()'] });
});

test('parseComponentApi reconhece função de seta', () => {
  const arrowApi = parseComponentApi('window.acao = () => true;', 'acao');
  assert.deepEqual({ exposed: arrowApi.exposed, kind: arrowApi.kind, members: arrowApi.members },
    { exposed: 'acao', kind: 'função', members: ['invocar()'] });
});

test('extractDynamicRoutes encontra ID e título em constantes e propriedades shorthand', () => {
  const source = [
    "const paginaId = 'recursos/relatorios';",
    "const tituloDaPagina = 'Relatórios';",
    "RegistroPaginas.registrar({",
    "  id: paginaId,",
    "  titulo: tituloDaPagina,",
    "  descricao: 'Página futura',",
    "  carregar: () => import('./relatorios.js')",
    "});"
  ].join('\n');
  assert.deepEqual(extractDynamicRoutes(source, 'paginas/recursos/recursos.js'), [
    { id: 'recursos/relatorios', title: 'Relatórios', source: 'registro-dinâmico-estático', file: 'paginas/recursos/recursos.js' }
  ]);
});

test('extractEventCommunication reconhece nome de evento por constante e contrato detail', () => {
  const source = [
    "const NOME_EVENTO = 'contrato-atualizado';",
    "document.addEventListener(NOME_EVENTO, receber);",
    "document.dispatchEvent(new CustomEvent(NOME_EVENTO, {",
    "  detail: { codigo: 7, titulo: 'Teste', ativo: true, valores: [1, 2], contexto: { origem: 'lab' } }",
    "}));"
  ].join('\n');
  const result = extractEventCommunication(source, 'pecas/fixture.js');
  assert.deepEqual(result.emitted, ['contrato-atualizado']);
  assert.deepEqual(result.listened, ['contrato-atualizado']);
  assert.deepEqual(result.contracts[0].fields, [
    { name: 'codigo', type: 'number' },
    { name: 'titulo', type: 'string' },
    { name: 'ativo', type: 'boolean' },
    { name: 'valores', type: 'array' },
    { name: 'contexto', type: 'object' }
  ]);
  assert.deepEqual(result.unresolved, []);
});

test('extractEventCommunication resolve payload armazenado em objeto local', () => {
  const source = [
    "const NOME_EVENTO = 'payload-por-referencia';",
    "const dados = { codigo: 71, titulo: 'Payload', ativo: false };",
    "document.dispatchEvent(new CustomEvent(NOME_EVENTO, { detail: dados }));"
  ].join('\\n');
  const collected = collectObjectConstants(source);
  assert.deepEqual([...collected.keys()], ['dados']);
  const result = extractEventCommunication(source, 'pecas/payload.js');
  assert.equal(result.contracts[0].detailState, 'codigo: number; titulo: string; ativo: boolean');
  assert.deepEqual(result.contracts[0].fields, [
    { name: 'codigo', type: 'number' },
    { name: 'titulo', type: 'string' },
    { name: 'ativo', type: 'boolean' }
  ]);
});

test('filtro de comunicação exclui eventos nativos sem emissor CustomEvent', () => {
  const emitted = new Map([['evento-app', ['pecas/a.js']]]);
  const listened = new Map([
    ['evento-app', ['pecas/b.js']],
    ['click', ['pecas/c.js']],
    ['keydown', ['pecas/c.js']]
  ]);
  keepCustomEventListeners(emitted, listened);
  assert.deepEqual([...listened.keys()], ['evento-app']);
});

test('parseGitNameStatus classifica adição, modificação, remoção e renomeação', () => {
  const changes = parseGitNameStatus([
    'A\tpaginas/nova/nova.js',
    'M\tbase/navegacao.js',
    'D\tREADME-antigo.md',
    'R100\tREADME.md\tdocs/README.md'
  ].join('\n'));
  assert.deepEqual(changes.map(change => change.status), [
    'Adicionado', 'Modificado', 'Removido', 'Renomeado (100%)'
  ]);
  assert.equal(changes[3].oldPath, 'README.md');
  assert.equal(changes[3].path, 'docs/README.md');
  assert.match(changes[1].impact, /impacto global/i);
});

test('extractImportSpecifiers inclui imports de efeito colateral, estáticos, exportações e dinâmicos', () => {
  const source = [
    "import './setup.js';",
    "import ferramenta from './ferramenta.js';",
    "import('./modulo-lazy.js');",
    "export { valor } from '../shared/valor.js';"
  ].join('\\n');
  assert.deepEqual(extractImportSpecifiers(source), [
    './setup.js', './ferramenta.js', './modulo-lazy.js', '../shared/valor.js'
  ]);
});

test('resolveRelativeImport valida somente caminhos relativos e reconhece extensão implícita', () => {
  const available = new Set(['paginas/meu-mes/meu-mes.js', 'pecas/menu/menu.js']);
  assert.deepEqual(resolveRelativeImport('paginas/meu-mes/meu-mes.js', '../../pecas/menu/menu', available), {
    target: '../../pecas/menu/menu', local: true, resolved: true, path: 'pecas/menu/menu.js'
  });
  assert.equal(resolveRelativeImport('base/app.js', 'https://cdn.example/app.js', available).local, false);
  assert.equal(resolveRelativeImport('base/app.js', './missing.js', available).resolved, false);
});

test('cssError ignora chaves em comentários e strings e detecta desequilíbrio real', () => {
  assert.equal(cssError(".a { content: '}'; } /* } */"), null);
  assert.match(cssError('.a { color: red;'), /desbalanceadas/);
  assert.match(cssError('.a }}'), /fechamento sem abertura/);
});

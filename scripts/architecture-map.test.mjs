import test from 'node:test';
import assert from 'node:assert/strict';

import {
  cssError,
  extractBalanced,
  extractResourceSections,
  extractMenuGroups,
  extractImportSpecifiers,
  discoverPageModules,
  discoverIndependentComponents,
  extractDynamicUrlTemplates,
  extractLocalResourceReferences,
  resolveLocalReference,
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
  validateRequiredPageModules,
  resolveRelativeImport
} from './architecture-map.mjs';

test('extractBalanced respeita objetos aninhados, strings e comentários', () => {
  const source = "registrar({ id: 'x', nested: { value: '}' }, texto: '/* não é comentário */' /* } */ });";
  const start = source.indexOf('{');
  assert.equal(extractBalanced(source, start), "{ id: 'x', nested: { value: '}' }, texto: '/* não é comentário */' /* } */ }");
});

test('extractResourceSections identifica os grupos e itens fixos sem confundir vírgulas aninhadas', () => {
  const source = `
    const secoes = [
      { titulo: 'Financeiro', itens: [
        { id: 'cartao', titulo: 'Cartões', icone: '▰' },
        { id: 'recursos/contas', titulo: 'Contas, investimentos', icone: '▱' }
      ] },
      { titulo: 'Ferramentas', itens: [{ id: 'recursos/calculadoras', titulo: 'Calculadoras' }] }
    ];
  `;
  assert.deepEqual(extractResourceSections(source), [
    { title: 'Financeiro', items: [
      { id: 'cartao', title: 'Cartões' },
      { id: 'recursos/contas', title: 'Contas, investimentos' }
    ] },
    { title: 'Ferramentas', items: [
      { id: 'recursos/calculadoras', title: 'Calculadoras' }
    ] }
  ]);
  assert.deepEqual(extractResourceSections('const secoes = obterSecoes();'), []);
  assert.deepEqual(extractResourceSections('const secoes = [];'), []);
});

test('extractMenuGroups identifica os grupos e rotas do menu lateral único', () => {
  const source = `
    const grupos = [
      { titulo: 'Financeiro', itens: [
        { id: 'cartoes', texto: 'Cartões', icone: icon('cards'), rota: 'recursos/cartoes' },
        { id: 'perfil', texto: 'Perfil', icone: icon('user') }
      ] },
      { titulo: 'Ferramentas', itens: [{ id: 'calculadora', texto: 'Calculadora', rota: 'recursos/calculadora' }] }
    ];
  `;
  assert.deepEqual(extractMenuGroups(source), [
    { title: 'Financeiro', items: [
      { id: 'cartoes', title: 'Cartões', route: 'recursos/cartoes' },
      { id: 'perfil', title: 'Perfil', route: null }
    ] },
    { title: 'Ferramentas', items: [
      { id: 'calculadora', title: 'Calculadora', route: 'recursos/calculadora' }
    ] }
  ]);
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
  ].join('\n');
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

test('extractEventCommunication resolve aliases encadeados para nomes de evento', () => {
  const source = [
    "const EVENTO_BASE = 'evento-alias';",
    "const EVENTO_INTERMEDIARIO = EVENTO_BASE;",
    "const EVENTO_FINAL = EVENTO_INTERMEDIARIO;",
    "document.addEventListener(EVENTO_FINAL, receber);",
    "document.dispatchEvent(new CustomEvent(EVENTO_FINAL));"
  ].join('\n');
  const result = extractEventCommunication(source, 'pecas/alias.js');
  assert.deepEqual(result.emitted, ['evento-alias']);
  assert.deepEqual(result.listened, ['evento-alias']);
  assert.deepEqual(result.unresolved, []);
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
    "export { valor } from '../shared/valor.js';",
    "const common = require('./common.js');"
  ].join('\n');
  assert.deepEqual(extractImportSpecifiers(source), [
    './setup.js', './ferramenta.js', './modulo-lazy.js', '../shared/valor.js', './common.js'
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

test('discoverPageModules reconhece páginas-base e módulos independentes do grupo Recursos', () => {
  const files = [
    'paginas/relatorios/relatorios.js',
    'paginas/relatorios/relatorios.css',
    'paginas/relatorios/tema.css',
    'paginas/relatorios/componentes/resumo-relatorios.css',
    'paginas/meu-mes/meu-mes.js',
    'paginas/meu-mes/meu-mes.css',
    'paginas/recursos/cartoes.js',
    'paginas/recursos/cartoes.css',
    'paginas/recursos/contas.js',
    'paginas/recursos/contas.css'
  ];
  assert.deepEqual([...discoverPageModules(files).entries()], [
    ['relatorios', {
      js: 'paginas/relatorios/relatorios.js',
      css: 'paginas/relatorios/relatorios.css'
    }],
    ['meu-mes', {
      js: 'paginas/meu-mes/meu-mes.js',
      css: 'paginas/meu-mes/meu-mes.css'
    }],
    ['recursos/cartoes', {
      js: 'paginas/recursos/cartoes.js',
      css: 'paginas/recursos/cartoes.css'
    }],
    ['recursos/contas', {
      js: 'paginas/recursos/contas.js',
      css: 'paginas/recursos/contas.css'
    }]
  ]);
});

test('discoverIndependentComponents identifica componente da página, CSS, exports e importadores', () => {
  const file = 'paginas/relatorios/componentes/resumo-relatorios.js';
  const css = 'paginas/relatorios/componentes/resumo-relatorios.css';
  const importer = 'paginas/relatorios/relatorios.js';
  const content = new Map([[file, 'export function criarResumoRelatorios() {}']]);
  const imports = [{
    file: importer,
    target: './componentes/resumo-relatorios.js',
    local: true,
    resolved: true,
    path: file
  }];
  assert.deepEqual(discoverIndependentComponents([file, css, importer], imports, content), [{
    page: 'relatorios',
    name: 'resumo-relatorios',
    file,
    css,
    exports: ['criarResumoRelatorios'],
    consumers: [importer]
  }]);
});

test('extractDynamicUrlTemplates documenta os caminhos JS e CSS de páginas independentes', () => {
  const tick = String.fromCharCode(96);
  const source = [
    "css: new URL(" + tick + "paginas/${arquivo}/${arquivo}.css?v=8" + tick + ", raiz).href,",
    "carregar: () => import(new URL(" + tick + "paginas/${arquivo}/${arquivo}.js?v=8" + tick + ", raiz).href)"
  ].join('\\n');
  assert.deepEqual(extractDynamicUrlTemplates(source, 'base/registro-paginas.js'), [
    {
      file: 'base/registro-paginas.js',
      target: 'paginas/${arquivo}/${arquivo}.css?v=8',
      base: 'raiz',
      kind: 'stylesheet dinâmica'
    },
    {
      file: 'base/registro-paginas.js',
      target: 'paginas/${arquivo}/${arquivo}.js?v=8',
      base: 'raiz',
      kind: 'módulo dinâmico'
    }
  ]);
});

test('extractLocalResourceReferences mapeia HTML, srcset, CSS e URL de módulos', () => {
  const html = extractLocalResourceReferences('paginas/inicio/inicio.html',
    '<link href="./inicio.css"><img src="../assets/logo.png"><img srcset="../assets/1.webp 1x, ../assets/2.webp 2x"><a href="#/meu-mes">');
  assert.deepEqual(html.map(item => item.target), ['./inicio.css', '../assets/logo.png', '../assets/1.webp', '../assets/2.webp']);

  const css = extractLocalResourceReferences('paginas/inicio/inicio.css',
    '@import "./tema.css"; .logo { background: url("../assets/fundo.svg"); mask: url(#recorte); }');
  assert.deepEqual(css.map(item => [item.target, item.kind]), [
    ['./tema.css', 'CSS @import'],
    ['../assets/fundo.svg', 'CSS url()']
  ]);

  const js = extractLocalResourceReferences('paginas/inicio/inicio.js',
    "const icone = new URL('../assets/icone.svg', import.meta.url);");
  assert.deepEqual(js.map(item => item.target), ['../assets/icone.svg']);
});

test('resolveLocalReference resolve caminhos absolutos locais e ignora URLs externas', () => {
  const files = new Set(['assets/logo.svg', 'paginas/inicio/inicio.css']);
  assert.deepEqual(resolveLocalReference('index.html', '/assets/logo.svg', files), {
    target: '/assets/logo.svg', local: true, resolved: true, path: 'assets/logo.svg'
  });
  assert.equal(resolveLocalReference('index.html', 'data:image/png;base64,abc', files).local, false);
  assert.equal(resolveLocalReference('index.html', 'https://example.com/logo.svg', files).local, false);
});

test('cssError ignora chaves em comentários e strings e detecta desequilíbrio real', () => {
  assert.equal(cssError(".a { content: '}'; } /* } */"), null);
  assert.match(cssError('.a { color: red;'), /desbalanceadas/);
  assert.match(cssError('.a }}'), /fechamento sem abertura/);
});


test('validação estrutural exige apenas as páginas-base; módulos em construção não bloqueiam', () => {
  const required = ['meu-mes', 'dashboard'];
  const pages = new Map([
    ['meu-mes', { js: 'paginas/meu-mes/meu-mes.js', css: 'paginas/meu-mes/meu-mes.css' }],
    ['dashboard', { js: 'paginas/dashboard/dashboard.js', css: 'paginas/dashboard/dashboard.css' }],
    ['rascunho', { js: 'paginas/rascunho/rascunho.js', css: '' }],
    ['futura', { js: '', css: '' }]
  ]);
  const routes = new Set(['meu-mes', 'dashboard']);
  const content = new Map([
    ['paginas/meu-mes/meu-mes.js', 'export function montar() {}'],
    ['paginas/dashboard/dashboard.js', 'export function montar() {}']
  ]);
  assert.deepEqual(validateRequiredPageModules(required, pages, routes, content), []);
  assert.deepEqual(validateRequiredPageModules(
    required,
    new Map([['meu-mes', pages.get('meu-mes')]]),
    new Set(['meu-mes']),
    content
  ), [
    'Rota-base ausente: dashboard.',
    'Página-base dashboard: JS ou CSS ausente.'
  ]);
});

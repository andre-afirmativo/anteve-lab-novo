#!/usr/bin/env node
/**
 * Sincronizador da documentação arquitetural do ANTEVÊ LAB NOVO.
 * Apenas módulos nativos do Node.js. Lê o código; não o executa nem o modifica.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const DOCS = path.join(ROOT, 'docs', 'arquitetura');
const IGNORE_DIRS = new Set(['.git', 'node_modules', 'dist', 'coverage']);
const EXTENSIONS = new Set(['.html', '.js', '.mjs', '.css', '.json', '.yml', '.yaml', '.svg', '.xml', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif', '.ico', '.woff', '.woff2', '.ttf', '.otf', '.mp4', '.webm', '.pdf']);
const TEXT_EXTENSIONS = new Set(['.html', '.js', '.mjs', '.css', '.json', '.yml', '.yaml', '.svg', '.xml']);
const GENERATED = '<!-- Gerado automaticamente por scripts/architecture-map.mjs. -->';

const rel = file => path.relative(ROOT, file).split(path.sep).join('/');
const list = items => items.length ? items.map(item => '- ' + item).join('\n') : '- Nenhum item detectado.';
const table = (headers, rows) => {
  const clean = value => String(value == null ? '' : value).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
  return [
    '| ' + headers.map(clean).join(' | ') + ' |',
    '| ' + headers.map(() => '---').join(' | ') + ' |',
    ...rows.map(row => '| ' + row.map(clean).join(' | ') + ' |')
  ].join('\n');
};

async function walk(root) {
  const found = [];
  async function visit(dir) {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      const relative = rel(full);
      if (entry.isDirectory()) {
        if (IGNORE_DIRS.has(entry.name) || relative === 'docs/arquitetura') continue;
        await visit(full);
      } else if (entry.isFile() && EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
        found.push(full);
      }
    }
  }
  await visit(root);
  return found.sort((a, b) => rel(a).localeCompare(rel(b)));
}

function syntaxError(source, filename) {
  const result = spawnSync(process.execPath, ['--check', '--input-type=module'], {
    input: source, encoding: 'utf8'
  });
  if (result.status === 0) return null;
  return filename + ': ' + String(result.stderr || result.stdout).trim().split('\n').slice(-3).join(' ');
}

function cssError(source, filename = 'fixture.css') {
  let depth = 0, quote = null, escaped = false, lineComment = false, blockComment = false;
  for (let i = 0; i < source.length; i++) {
    const ch = source[i], next = source[i + 1];
    if (lineComment) { if (ch === '\n') lineComment = false; continue; }
    if (blockComment) { if (ch === '*' && next === '/') { blockComment = false; i++; } continue; }
    if (quote) {
      if (escaped) { escaped = false; continue; }
      if (ch === '\\') { escaped = true; continue; }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '/' && next === '*') { blockComment = true; i++; continue; }
    if (ch === '"' || ch === "'") { quote = ch; continue; }
    if (ch === '{') depth++;
    if (ch === '}' && --depth < 0) return filename + ': chave de fechamento sem abertura.';
  }
  return depth === 0 ? null : filename + ': chaves CSS desbalanceadas.';
}


function extractBalanced(source, openIndex, openChar = '{', closeChar = '}') {
  if (openIndex < 0 || source[openIndex] !== openChar) return '';
  let depth = 0, quote = null, escaped = false, lineComment = false, blockComment = false;
  for (let i = openIndex; i < source.length; i++) {
    const ch = source[i], next = source[i + 1];
    if (lineComment) { if (ch === '\n') lineComment = false; continue; }
    if (blockComment) { if (ch === '*' && next === '/') { blockComment = false; i++; } continue; }
    if (quote) {
      if (escaped) { escaped = false; continue; }
      if (ch === '\\') { escaped = true; continue; }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '/' && next === '/') { lineComment = true; i++; continue; }
    if (ch === '/' && next === '*') { blockComment = true; i++; continue; }
    if (ch === '"' || ch === "'" || ch.charCodeAt(0) === 96) { quote = ch; continue; }
    if (ch === openChar) depth++;
    if (ch === closeChar && --depth === 0) return source.slice(openIndex, i + 1);
  }
  return '';
}

function parseTopLevelProperties(objectSource) {
  const properties = [];
  if (!objectSource || objectSource[0] !== '{') return properties;
  let start = 1, curly = 0, round = 0, square = 0;
  let quote = null, escaped = false, lineComment = false, blockComment = false;
  const add = end => {
    const segment = objectSource.slice(start, end).trim();
    const match = segment.match(/^([A-Za-z_$][\w$]*|['"][^'"]+['"])\s*:\s*([\s\S]*)$/);
    if (match) properties.push({ name: match[1].replace(/^['"]|['"]$/g, ''), value: match[2].trim() });
    else {
      const method = segment.match(/^(?:async\s+)?([A-Za-z_$][\w$]*)\s*\(/);
      const shorthand = segment.match(/^([A-Za-z_$][\w$]*)$/);
      if (method) properties.push({ name: method[1], value: 'method' });
      else if (shorthand) properties.push({ name: shorthand[1], value: shorthand[1] });
    }
  };
  for (let i = 1; i < objectSource.length - 1; i++) {
    const ch = objectSource[i], next = objectSource[i + 1];
    if (lineComment) { if (ch === '\n') lineComment = false; continue; }
    if (blockComment) { if (ch === '*' && next === '/') { blockComment = false; i++; } continue; }
    if (quote) {
      if (escaped) { escaped = false; continue; }
      if (ch === '\\') { escaped = true; continue; }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '/' && next === '/') { lineComment = true; i++; continue; }
    if (ch === '/' && next === '*') { blockComment = true; i++; continue; }
    if (ch === '"' || ch === "'" || ch.charCodeAt(0) === 96) { quote = ch; continue; }
    if (ch === '{') curly++;
    else if (ch === '}') curly--;
    else if (ch === '(') round++;
    else if (ch === ')') round--;
    else if (ch === '[') square++;
    else if (ch === ']') square--;
    else if (ch === ',' && curly === 0 && round === 0 && square === 0) { add(i); start = i + 1; }
  }
  add(objectSource.length - 1);
  return properties;
}

function splitTopLevelArray(arraySource) {
  if (!arraySource || arraySource[0] !== '[' || arraySource[arraySource.length - 1] !== ']') return [];
  const items = [];
  let start = 1, curly = 0, square = 0, round = 0;
  let quote = null, escaped = false, lineComment = false, blockComment = false;
  for (let i = 1; i < arraySource.length - 1; i++) {
    const ch = arraySource[i], next = arraySource[i + 1];
    if (lineComment) { if (ch === '\n') lineComment = false; continue; }
    if (blockComment) { if (ch === '*' && next === '/') { blockComment = false; i++; } continue; }
    if (quote) {
      if (escaped) { escaped = false; continue; }
      if (ch === '\\') { escaped = true; continue; }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '/' && next === '/') { lineComment = true; i++; continue; }
    if (ch === '/' && next === '*') { blockComment = true; i++; continue; }
    if (ch === "'" || ch === '"' || ch.charCodeAt(0) === 96) { quote = ch; continue; }
    if (ch === '{') curly++;
    else if (ch === '}') curly--;
    else if (ch === '[') square++;
    else if (ch === ']') square--;
    else if (ch === '(') round++;
    else if (ch === ')') round--;
    else if (ch === ',' && curly === 0 && square === 0 && round === 0) {
      const value = arraySource.slice(start, i).trim();
      if (value) items.push(value);
      start = i + 1;
    }
  }
  const last = arraySource.slice(start, -1).trim();
  if (last) items.push(last);
  return items;
}

function extractResourceSections(source) {
  const match = String(source || '').match(/\bconst\s+secoes\s*=\s*\[/);
  if (!match) return [];
  const openIndex = match.index + match[0].lastIndexOf('[');
  const arraySource = extractBalanced(source, openIndex, '[', ']');
  if (!arraySource) return [];
  return splitTopLevelArray(arraySource).map(sectionSource => {
    const properties = parseTopLevelProperties(sectionSource);
    const titleExpression = properties.find(item => item.name === 'titulo')?.value;
    const itemsExpression = properties.find(item => item.name === 'itens')?.value || '';
    const itemsStart = itemsExpression.indexOf('[');
    const itemsSource = itemsStart >= 0 ? extractBalanced(itemsExpression, itemsStart, '[', ']') : '';
    const items = splitTopLevelArray(itemsSource).map(itemSource => {
      const fields = parseTopLevelProperties(itemSource);
      return {
        id: readStringLiteral(fields.find(item => item.name === 'id')?.value),
        title: readStringLiteral(fields.find(item => item.name === 'titulo')?.value)
      };
    });
    return { title: readStringLiteral(titleExpression), items };
  });
}

function extractMenuGroups(source) {
  const match = String(source || '').match(/\\bconst\\s+grupos\\s*=\\s*\\[/);
  if (!match) return [];
  const openIndex = match.index + match[0].lastIndexOf('[');
  const arraySource = extractBalanced(source, openIndex, '[', ']');
  if (!arraySource) return [];
  return splitTopLevelArray(arraySource).map(groupSource => {
    const props = parseTopLevelProperties(groupSource);
    const title = readStringLiteral(props.find(item => item.name === 'titulo')?.value);
    const itemsExpression = props.find(item => item.name === 'itens')?.value || '';
    const itemsStart = itemsExpression.indexOf('[');
    const itemsSource = itemsStart >= 0 ? extractBalanced(itemsExpression, itemsStart, '[', ']') : '';
    const items = splitTopLevelArray(itemsSource).map(itemSource => {
      const fields = parseTopLevelProperties(itemSource);
      return {
        id: readStringLiteral(fields.find(item => item.name === 'id')?.value),
        title: readStringLiteral(fields.find(item => item.name === 'texto')?.value),
        route: readStringLiteral(fields.find(item => item.name === 'rota')?.value)
      };
    });
    return { title, items };
  });
}

function readStringLiteral(expression) {
  const value = String(expression || '').trim();
  const quote = value[0];
  const backtick = String.fromCharCode(96);
  if (!['"', "'", backtick].includes(quote) || value[value.length - 1] !== quote) return null;
  const body = value.slice(1, -1);
  if (quote === backtick && body.includes('$' + '{')) return null;
  return body.replace(/\\(['"\\])/g, '$1');
}

function collectStringConstants(source) {
  const constants = new Map();
  const pattern = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:([\x60'"])((?:\\.|(?!\2)[\s\S])*)\2|([A-Za-z_$][\w$]*))\s*;?/g;
  for (const match of source.matchAll(pattern)) {
    if (match[2] === String.fromCharCode(96) && match[3].includes('$' + '{')) continue;
    constants.set(match[1], match[2] ? match[2] + match[3] + match[2] : match[4]);
  }
  return constants;
}

function resolveStringExpression(expression, constants) {
  let value = String(expression || '').trim();
  const visited = new Set();
  while (constants.has(value) && !visited.has(value)) {
    visited.add(value);
    const resolved = readStringLiteral(constants.get(value));
    if (resolved !== null) return resolved;
    value = String(constants.get(value) || '').trim();
  }
  return readStringLiteral(value);
}

function collectObjectConstants(source) {
  const constants = new Map();
  const pattern = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*\{/g;
  for (const match of source.matchAll(pattern)) {
    const objectStart = source.indexOf('{', match.index + match[0].length - 1);
    const objectSource = extractBalanced(source, objectStart, '{', '}');
    if (objectSource) constants.set(match[1], objectSource);
  }
  return constants;
}

function extractImportSpecifiers(source) {
  const targets = [];
  const pattern = /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)|\bimport\s+['"]([^'"]+)['"]|\bfrom\s*['"]([^'"]+)['"]|\brequire\s*\(\s*['"]([^'"]+)['"]\s*\)/g;
  for (const match of source.matchAll(pattern)) {
    const target = match[1] || match[2] || match[3] || match[4];
    if (target) targets.push(target);
  }
  return [...new Set(targets)];
}


function inferExpressionType(expression) {
  const value = String(expression || '').trim();
  if (/^(['"\\x60])/.test(value)) return 'string';
  if (/^(true|false)\b/.test(value)) return 'boolean';
  if (/^null\b/.test(value)) return 'null';
  if (/^-?\d+(?:\.\d+)?\b/.test(value)) return 'number';
  if (/^new\s+Date\b/.test(value)) return 'date';
  if (/^\[/.test(value)) return 'array';
  if (/^\{/.test(value)) return 'object';
  if (/^new\s+/.test(value)) return 'instância';
  return 'expressão';
}

function classifyFileImpact(file) {
  if (file.startsWith('base/')) return 'Base / Shell / navegação: possível impacto global.';
  if (file.startsWith('pecas/')) return 'Componente compartilhado: verificar todas as páginas consumidoras.';
  if (file.startsWith('paginas/')) return 'Página independente: impacto primário no próprio módulo e seus contratos.';
  if (file === 'index.html') return 'Entrada do aplicativo: conferir montagem do Shell e recursos globais.';
  if (file.startsWith('docs/')) return 'Documentação: conferir referências e mapas.';
  if (file.startsWith('scripts/') || file.startsWith('.github/')) return 'Automação: conferir geração e validação documental.';
  return 'Arquivo de suporte: avaliar consumidores e referências.';
}


function parseComponentApi(source, filename = '') {
  const assignments = [...source.matchAll(/window\.([A-Za-z_$][\w$]*)\s*=\s*/g)];
  const objectAssignment = assignments.find(match => source[match.index + match[0].length] === '{');
  const assignment = objectAssignment || assignments[0] || null;
  if (!assignment) return { name: filename, exposed: 'exposição não identificada', kind: 'não identificada', members: [] };

  const valueStart = assignment.index + assignment[0].length;
  const first = source[valueStart] || '';
  if (first === '{') {
    const objectSource = extractBalanced(source, valueStart, '{', '}');
    const members = parseTopLevelProperties(objectSource).map(prop => prop.name);
    return { name: filename, exposed: assignment[1], kind: 'objeto', members };
  }
  if (/^(?:async\s+)?function\b/.test(source.slice(valueStart)) || /^(?:async\s*)?\(?[\w\s,{}]*\)?\s*=>/.test(source.slice(valueStart))) {
    return { name: filename, exposed: assignment[1], kind: 'função', members: ['invocar()'] };
  }
  return { name: filename, exposed: assignment[1], kind: 'valor', members: [] };
}

function extractDynamicRoutes(source, file = '') {
  const routes = [];
  const constants = collectStringConstants(source);
  for (const match of source.matchAll(/RegistroPaginas\.registrar\s*\(/g)) {
    const objectStart = source.indexOf('{', match.index + match[0].length);
    const objectSource = extractBalanced(source, objectStart, '{', '}');
    const props = parseTopLevelProperties(objectSource);
    const id = resolveStringExpression(props.find(prop => prop.name === 'id')?.value, constants);
    const title = resolveStringExpression(props.find(prop => prop.name === 'titulo')?.value, constants);
    if (id) routes.push({ id, title: title || id, source: 'registro-dinâmico-estático', file });
  }
  return routes;
}

function extractEventCommunication(source, file = '') {
  const constants = collectStringConstants(source);
  const objectConstants = collectObjectConstants(source);
  const emitted = [], listened = [], contracts = [], unresolved = [];
  for (const match of source.matchAll(/new\s+CustomEvent\s*\(\s*([^,)]+)/g)) {
    const event = resolveStringExpression(match[1], constants);
    if (!event) {
      unresolved.push({ kind: 'emissão', file, expression: match[1].trim() });
      continue;
    }
    emitted.push(event);
    const callStart = source.indexOf('(', match.index);
    const callSource = extractBalanced(source, callStart, '(', ')');
    const detailMatch = callSource.match(/\bdetail\s*:\s*\{/);
    let fields = [], detailState = 'sem payload detail detectado';
    if (detailMatch) {
      const objectStart = callSource.indexOf('{', detailMatch.index);
      const detailObject = extractBalanced(callSource, objectStart, '{', '}');
      fields = parseTopLevelProperties(detailObject).map(prop => ({
        name: prop.name, type: inferExpressionType(prop.value)
      }));
      detailState = fields.length ? fields.map(field => field.name + ': ' + field.type).join('; ')
        : 'detail vazio ou não interpretado';
    } else {
      const detailRef = callSource.match(/\bdetail\s*:\s*([A-Za-z_$][\w$]*)/);
      if (detailRef && objectConstants.has(detailRef[1])) {
        fields = parseTopLevelProperties(objectConstants.get(detailRef[1])).map(prop => ({
          name: prop.name, type: inferExpressionType(prop.value)
        }));
        detailState = fields.length ? fields.map(field => field.name + ': ' + field.type).join('; ')
          : 'payload em objeto, campos não interpretados';
      } else if (detailRef) {
        detailState = 'referência/expressão: ' + detailRef[1];
      } else {
        const complexDetail = callSource.match(/\bdetail\s*:\s*([^,}]+)/);
        if (complexDetail) detailState = 'expressão dinâmica: ' + complexDetail[1].trim();
      }
    }
    contracts.push({ event, file, detailState, fields });
  }
  for (const match of source.matchAll(/addEventListener\s*\(\s*([^,)]+)/g)) {
    const event = resolveStringExpression(match[1], constants);
    if (!event) {
      unresolved.push({ kind: 'consumo', file, expression: match[1].trim() });
      continue;
    }
    listened.push(event);
  }
  return { emitted, listened, contracts, unresolved };
}


function keepCustomEventListeners(emitted, listened) {
  for (const event of [...listened.keys()]) {
    if (!emitted.has(event)) listened.delete(event);
  }
  for (const [event, sources] of emitted) emitted.set(event, [...new Set(sources)]);
  for (const [event, sources] of listened) listened.set(event, [...new Set(sources)]);
  return { emitted, listened };
}

function extractDynamicUrlTemplates(source, file = '') {
  const references = [];
  const pattern = /new\s+URL\s*\(\s*\x60([^\x60]*)\x60\s*,\s*([^)]+)\)/g;
  for (const match of source.matchAll(pattern)) {
    if (!match[1].includes('$' + '{')) continue;
    const pathOnly = match[1].split(/[?#]/, 1)[0];
    references.push({
      file,
      target: match[1],
      base: match[2].trim(),
      kind: pathOnly.endsWith('.css') ? 'stylesheet dinâmica' :
        pathOnly.endsWith('.js') || pathOnly.endsWith('.mjs') ? 'módulo dinâmico' : 'recurso dinâmico'
    });
  }
  return references;
}

function discoverPageModules(filePaths) {
  const pages = new Map();
  for (const file of filePaths) {
    const match = String(file).match(/^paginas\/([^/]+)\/([^/]+)\.(js|mjs|css)$/);
    if (!match) continue;
    const folder = match[1];
    const filename = match[2];
    // Páginas-base usam paginas/<slug>/<slug>.*. As telas de Recursos
    // ficam independentes em paginas/recursos/<slug>.*.
    if (folder !== filename && folder !== 'recursos') continue;
    const slug = folder === 'recursos' && filename !== 'recursos' ? 'recursos/' + filename : folder;
    const kind = match[3] === 'css' ? 'css' : 'js';
    if (!pages.has(slug)) pages.set(slug, {});
    pages.get(slug)[kind] = file;
  }
  return pages;
}

function discoverIndependentComponents(filePaths, imports, content) {
  const availableFiles = new Set(filePaths);
  const componentFiles = filePaths.filter(file =>
    /^paginas\/[^/]+\/componentes\/.+\.(?:js|mjs)$/.test(file)
  );
  return componentFiles.map(file => {
    const match = file.match(/^paginas\/([^/]+)\/componentes\/(.+)\.(?:js|mjs)$/);
    const source = content.get(file) || '';
    const exports = [...source.matchAll(/\bexport\s+(?:(?:async\s+)?function|class|const|let|var)\s+([A-Za-z_$][\w$]*)/g)]
      .map(item => item[1]);
    const consumers = imports
      .filter(item => item.local && item.resolved && item.path === file)
      .map(item => item.file);
    const css = file.replace(/\.(?:js|mjs)$/, '.css');
    return {
      page: match ? match[1] : '',
      name: match ? path.posix.basename(match[2]) : path.posix.basename(file),
      file,
      css: availableFiles.has(css) ? css : '',
      exports,
      consumers: [...new Set(consumers)]
    };
  });
}

function validateRequiredPageModules(requiredRoutes, pages, routeIds, content) {
  const errors = [];
  for (const id of requiredRoutes) {
    const page = pages.get(id);
    if (!routeIds.has(id)) errors.push('Rota-base ausente: ' + id + '.');
    if (!page || !page.js || !page.css) errors.push('Página-base ' + id + ': JS ou CSS ausente.');
    if (page && page.js && !/\bexport\s+(?:async\s+)?function\s+montar\b/.test(content.get(page.js) || '')) {
      errors.push('Página-base ' + id + ': não exporta montar().');
    }
  }
  return errors;
}

function parseGitNameStatus(output) {
  return String(output || '').split(/\r?\n/).filter(Boolean).flatMap(line => {
    const [status, first, second] = line.split('\t');
    if (!first) return [];
    if (status.startsWith('R') || status.startsWith('C')) {
      return [{ status: status.startsWith('R') ? 'Renomeado (' + status.slice(1) + '%)' : 'Copiado',
        oldPath: first, path: second || first, impact: classifyFileImpact(second || first) }];
    }
    const action = status === 'A' ? 'Adicionado' : status === 'D' ? 'Removido' : 'Modificado';
    return [{ status: action, oldPath: '', path: first, impact: classifyFileImpact(first) }];
  });
}

function resolveLocalReference(sourceFile, target, availableFiles) {
  const raw = String(target || '').trim();
  if (!raw || raw.startsWith('#') || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(raw)) {
    return { target: raw, local: false, resolved: true, path: '' };
  }
  const clean = raw.split(/[?#]/, 1)[0].replace(/\\/g, '/');
  if (!clean) return { target: raw, local: false, resolved: true, path: '' };
  const base = clean.startsWith('/')
    ? path.posix.normalize(clean.slice(1))
    : path.posix.normalize(path.posix.join(path.posix.dirname(sourceFile), clean));
  const candidates = [base, base + '.js', base + '.mjs', base + '.json', base + '.css',
    path.posix.join(base, 'index.html'), path.posix.join(base, 'index.js'), path.posix.join(base, 'index.mjs')];
  const resolvedPath = candidates.find(candidate => availableFiles.has(candidate));
  return { target: raw, local: true, resolved: Boolean(resolvedPath), path: resolvedPath || base };
}

function resolveRelativeImport(sourceFile, target, availableFiles) {
  return resolveLocalReference(sourceFile, target, availableFiles);
}

function extractLocalResourceReferences(sourceFile, source) {
  const ext = path.posix.extname(sourceFile).toLowerCase();
  const references = [];
  const add = (target, kind, position = source.indexOf(target)) => {
    const value = String(target || '').trim();
    if (!value || value.startsWith('#') || /^var\(/i.test(value)) return;
    const existing = references.find(reference => reference.target === value);
    if (existing) {
      if (kind === 'CSS @import') existing.kind = kind;
      existing.position = Math.min(existing.position, position);
      return;
    }
    references.push({ file: sourceFile, target: value, kind, position });
  };

  if (ext === '.html' || ext === '.svg' || ext === '.xml') {
    const attributes = /\b(?:src|href|xlink:href|poster|data-src)\s*=\s*(["'])(.*?)\1/gi;
    for (const match of source.matchAll(attributes)) add(match[2], 'HTML/XML resource', match.index);
    const srcset = /\bsrcset\s*=\s*(["'])(.*?)\1/gi;
    for (const match of source.matchAll(srcset)) {
      const value = match[2].replace(/data:[^,\s]+,[^\s]+/gi, '');
      for (const entry of value.split(',')) {
        const target = entry.trim().split(/\s+/)[0];
        if (target) add(target, 'srcset resource', match.index);
      }
    }
  }

  if (ext === '.css') {
    const urls = /url\(\s*(?:(["'])(.*?)\1|([^)'\"]+))\s*\)/gi;
    for (const match of source.matchAll(urls)) add(match[2] || match[3], 'CSS url()', match.index);
    const imports = /@import\s+(?:url\(\s*)?(["'])(.*?)\1\s*\)?/gi;
    for (const match of source.matchAll(imports)) add(match[2], 'CSS @import', match.index);
  }

  if (ext === '.js' || ext === '.mjs') {
    const urls = /new\s+URL\(\s*(["'])(.*?)\1\s*,\s*import\.meta\.url\s*\)/g;
    for (const match of source.matchAll(urls)) add(match[2], 'JavaScript new URL()', match.index);
  }

  return references
    .sort((a, b) => a.position - b.position)
    .map(({ position, ...reference }) => reference);
}

function detectFileChanges() {
  let base = process.env.MAP_BASE_SHA || process.env.GITHUB_EVENT_BEFORE || '';
  const branch = process.env.MAP_BRANCH_NAME || process.env.GITHUB_REF_NAME || '';
  // Em pushes de branches de trabalho, compara com a base comum de main.
  // Isso mantém o mapa idêntico entre execução por push e validação do Pull Request.
  if (process.env.GITHUB_EVENT_NAME === 'push' && branch && branch !== 'main') {
    try { base = execFileSync('git', ['merge-base', 'HEAD', 'origin/main'], { encoding: 'utf8' }).trim(); }
    catch {}
  }
  if (!base || /^0+$/.test(base)) {
    try { base = execFileSync('git', ['rev-parse', 'HEAD^'], { encoding: 'utf8' }).trim(); }
    catch { return []; }
  }
  try {
    const output = execFileSync('git', ['diff', '--find-renames', '--name-status', base, 'HEAD', '--'], { encoding: 'utf8' });
    return parseGitNameStatus(output).filter(change =>
      !change.path.startsWith('docs/arquitetura/') && !(change.oldPath || '').startsWith('docs/arquitetura/')
    );
  } catch {
    return [{ status: 'Indisponível', oldPath: '', path: 'Não foi possível comparar com ' + base,
      impact: 'Conferir histórico Git e permissões de checkout.' }];
  }
}

async function main() {
  const files = await walk(ROOT);
  const content = new Map();
  for (const file of files) {
    if (TEXT_EXTENSIONS.has(path.extname(file).toLowerCase())) {
      content.set(rel(file), await fs.readFile(file, 'utf8'));
    }
  }

  let sha = process.env.GITHUB_SHA || 'não disponível';
  if (sha === 'não disponível') {
    try { sha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(); } catch {}
  }
  const branch = process.env.MAP_BRANCH_NAME || process.env.GITHUB_HEAD_REF || process.env.GITHUB_REF_NAME || 'execução local';
  const index = content.get('index.html') || '';
  const registry = content.get('base/registro-paginas.js') || '';
  const menu = index.includes('pecas/menu-inferior/menu-inferior.js') ? (content.get('pecas/menu-inferior/menu-inferior.js') || '') : '';
  const sheet = index.includes('pecas/folha-lancamentos/folha-lancamentos.js') ? (content.get('pecas/folha-lancamentos/folha-lancamentos.js') || '') : '';
  const sideMenu = content.get('pecas/menu-lateral/menu-lateral.js') || '';
  const sideMenuGroups = extractMenuGroups(sideMenu);

  const pages = discoverPageModules(files.map(rel));

  const routes = [];
  const routePattern = /\['([^']+)',\s*criarRegistro\(\s*'([^']+)'\s*,\s*'([^']+)'/g;
  for (const match of registry.matchAll(routePattern)) {
    routes.push({ id: match[1], title: match[3], source: 'registro-base' });
  }
  for (const [file, source] of content) {
    if (!/\.(js|mjs)$/.test(file)) continue;
    for (const route of extractDynamicRoutes(source, file)) {
      if (!routes.some(existing => existing.id === route.id)) routes.push(route);
    }
  }

  const plusItems = [];
  for (const match of sheet.matchAll(/id:\s*'([^']+)',\s*titulo:\s*'([^']+)'/g)) {
    plusItems.push({ id: match[1], title: match[2] });
  }

  const bottomItems = [];
  const menuArray = (menu.match(/const ITENS = \[([\s\S]*?)\n  \];/) || [])[1] || '';
  const orderedMenuItems = [];
  for (const match of menuArray.matchAll(/\{\s*id:\s*'([^']+)',\s*label:\s*'([^']+)'/g)) {
    orderedMenuItems.push({ index: match.index, id: match[1], title: match[2] });
  }
  for (const match of menuArray.matchAll(/\bnull\b/g)) {
    orderedMenuItems.push({ index: match.index, id: 'mais', title: '+' });
  }
  orderedMenuItems.sort((a, b) => a.index - b.index);
  bottomItems.push(...orderedMenuItems);

  const components = files.map(rel)
    .filter(file => /^pecas\/[^/]+\/[^/]+\.js$/.test(file))
    .map(file => {
      const source = content.get(file) || '';
      const api = parseComponentApi(source, file.split('/')[1]);
      const description = (source.split(/\r?\n/).slice(0, 8).find(line => /^\s*\*\s*[A-ZÁÉÍÓÚÂÊÔÃÕÇ0-9]/i.test(line)) || '')
        .replace(/^\s*\*\s*/, '').trim();
      return { ...api, file, apiMembers: api.members, description };
    });

  const emitted = new Map();
  const listened = new Map();
  const eventContracts = new Map();
  const unresolvedEvents = [];
  for (const [file, source] of content) {
    if (!/\.(js|mjs)$/.test(file) || file.startsWith('scripts/')) continue;
    const communication = extractEventCommunication(source, file);
    for (const event of communication.emitted) {
      if (!emitted.has(event)) emitted.set(event, []);
      emitted.get(event).push(file);
    }
    for (const event of communication.listened) {
      if (!listened.has(event)) listened.set(event, []);
      listened.get(event).push(file);
    }
    for (const contract of communication.contracts) {
      if (!eventContracts.has(contract.event)) eventContracts.set(contract.event, []);
      eventContracts.get(contract.event).push(contract);
    }
    unresolvedEvents.push(...communication.unresolved);
  }
  // O mapa de comunicação inclui somente eventos personalizados com emissor conhecido.
  // Nomes literais e constantes locais de string são aceitos; eventos nativos são descartados.
  keepCustomEventListeners(emitted, listened);

  const fileChanges = detectFileChanges();

  const dataSignals = { storage: [], network: [], database: [] };
  for (const [file, source] of content) {
    if (!/\.(html|js|mjs)$/.test(file) || file.startsWith('scripts/')) continue;
    if (/\blocalStorage\b|\bsessionStorage\b|\bindexedDB\b/.test(source)) dataSignals.storage.push(file);
    if (/\bfetch\s*\(|\bXMLHttpRequest\b|\bWebSocket\b|\bEventSource\b/.test(source)) dataSignals.network.push(file);
    if (/\bIDBDatabase\b|\bopenDatabase\b|\bsupabase\b|\bfirebase\b/i.test(source)) dataSignals.database.push(file);
  }

  const availableFiles = new Set(files.map(rel));
  const localResourceReferences = [...content.entries()]
    .filter(([file]) => !file.startsWith('scripts/'))
    .flatMap(([file, source]) => extractLocalResourceReferences(file, source).map(reference => {
      const resolved = resolveLocalReference(file, reference.target, availableFiles);
      return { ...reference, resolved: resolved.resolved, path: resolved.path };
    }));
  const missingRefs = localResourceReferences.filter(reference => !reference.resolved);

  const imports = [];
  const missingImports = [];
  const dynamicImports = [];
  const dynamicResources = [];
  for (const [file, source] of content) {
    if (!/\.(js|mjs)$/.test(file) || file.startsWith('scripts/')) continue;
    for (const target of extractImportSpecifiers(source)) {
      const result = resolveRelativeImport(file, target, availableFiles);
      imports.push({ file, target, resolved: result.resolved, local: result.local, path: result.path || '' });
      if (result.local && !result.resolved) missingImports.push({ file, target });
    }
    if (/import\s*\(\s*new\s+URL\s*\(\s*\x60paginas\/\$\{base\}\.js/.test(source)) {
      dynamicImports.push({ file, target: 'paginas/<slug>/<slug>.js ou paginas/recursos/<slug>.js', type: 'módulo de página dinâmico por registro' });
    }
    dynamicResources.push(...extractDynamicUrlTemplates(source, file));
  }

  const componentConsumers = components.map(component => {
    const expression = component.exposed && component.exposed !== 'exposição não identificada'
      ? new RegExp('\\bwindow\\.' + component.exposed + '\\b')
      : null;
    const consumers = [];
    if (expression) {
      for (const [file, source] of content) {
        if (file === component.file || !/\.(js|mjs)$/.test(file) || file.startsWith('scripts/')) continue;
        if (expression.test(source)) consumers.push(file);
      }
    }
    return { ...component, consumers };
  });

  const independentComponents = discoverIndependentComponents(
    files.map(rel), imports, content
  );
  const resourcesSource = content.get('paginas/recursos/recursos.js') || '';
  const resourceSections = extractResourceSections(resourcesSource);
  const resourceItemCount = resourceSections.reduce((total, section) => total + section.items.length, 0);
  const resourceIds = resourceSections.flatMap(section => section.items.map(item => item.id));
  const resourceTitles = resourceSections.map(section => section.title);
  const expectedResourceSections = ['Financeiro', 'Ferramentas', 'Consultas', 'Organização'];
  const resourcesPageIntentionallyEmpty = resourceSections.length === 0 &&
    /A página Recursos permanece intencionalmente sem conteúdo interno\./.test(resourcesSource);
  const resourceStructurePass = resourcesPageIntentionallyEmpty || (
    resourceSections.length === 4 && resourceItemCount === 15 &&
    JSON.stringify(resourceTitles) === JSON.stringify(expectedResourceSections) &&
    resourceSections.every(section => section.title && section.items.every(item => item.id && item.title)) &&
    new Set(resourceIds).size === resourceIds.length
  );

  const errors = [];
  const warnings = [];
  const requiredRoutes = [
    'meu-mes', 'perspectiva', 'dashboard', 'recursos', 'entrada', 'saida', 'diarios', 'cartao', 'economia', 'aparencia',
    'recursos/contas', 'recursos/cartoes', 'recursos/diarios', 'recursos/economia', 'recursos/objetivos', 'recursos/desafios', 'recursos/cashback',
    'recursos/calculadora', 'recursos/porcentagem', 'recursos/juros-compostos', 'recursos/parcelas', 'recursos/metas',
    'recursos/resumo-mes', 'recursos/atividades', 'recursos/exportar', 'recursos/notas', 'recursos/lista-compras', 'recursos/lixeira'
  ];
  const expectedBottomItems = [];
  const expectedPlusItems = [];
  const routeIds = new Set(routes.map(route => route.id));
  if (!resourceStructurePass) errors.push('Estrutura de Recursos inválida: esperado página intencionalmente vazia ou a estrutura aprovada de quatro grupos e quinze itens.');

  if (!index) errors.push('index.html não encontrado.');
  errors.push(...validateRequiredPageModules(requiredRoutes, pages, routeIds, content));

  const bottomIds = bottomItems.map(item => item.id);
  const plusIds = plusItems.map(item => item.id);
  if (JSON.stringify(bottomIds) !== JSON.stringify(expectedBottomItems)) {
    errors.push('Menu inferior fora da ordem definida. Esperado: ' + expectedBottomItems.join(' → ') + '; encontrado: ' + bottomIds.join(' → ') + '.');
  }
  if (JSON.stringify(plusIds) !== JSON.stringify(expectedPlusItems)) {
    errors.push('Opções do botão + fora da ordem definida. Esperado: ' + expectedPlusItems.join(', ') + '; encontrado: ' + plusIds.join(', ') + '.');
  }
  for (const item of plusItems) {
    if (!routeIds.has(item.id)) errors.push('Opção do botão + sem rota registrada: ' + item.id + '.');
  }

  for (const id of ['app-header', 'app-page', 'app-footer']) {
    const count = (index.match(new RegExp('id="' + id + '"', 'g')) || []).length;
    if (count !== 1) errors.push('index.html deve ter um ponto de montagem ' + id + '; encontrado: ' + count + '.');
  }
  if (!index.includes('base/registro-paginas.js') || !index.includes('base/navegacao.js')) {
    errors.push('index.html não carrega registro de páginas e roteador.');
  }
  if (index.includes('pecas/menu-inferior/menu-inferior.js') || index.includes('pecas/folha-lancamentos/folha-lancamentos.js')) {
    errors.push('A navegação global deve usar somente o menu lateral; menu inferior e botão + não devem ser carregados.');
  }
  for (const group of sideMenuGroups) for (const item of group.items) {
    if (item.route && !routeIds.has(item.route)) errors.push('Item do menu lateral sem rota registrada: ' + item.title + ' → ' + item.route + '.');
  }
  if (missingRefs.length) errors.push('Referências locais não resolvidas: ' + missingRefs.map(item => item.file + ' → ' + item.target + ' (' + item.kind + ')').join('; ') + '.');
  if (missingImports.length) {
    for (const item of missingImports) errors.push('Importação local não resolvida em ' + item.file + ': ' + item.target + '.');
  }

  for (const file of files) {
    const name = rel(file);
    const source = content.get(name);
    if (/\.(js|mjs)$/.test(name)) {
      const error = syntaxError(source, name);
      if (error) errors.push(error);
    }
    if (/\.css$/.test(name)) {
      const error = cssError(source, name);
      if (error) errors.push(error);
    }
  }

  if (unresolvedEvents.length) {
    warnings.push('Há nomes de eventos em expressões dinâmicas que não puderam ser resolvidos estaticamente: ' +
      unresolvedEvents.map(item => item.file + ' (' + item.kind + ': ' + item.expression + ')').join('; ') + '.');
  }
  if (!dataSignals.storage.length && !dataSignals.network.length && !dataSignals.database.length) {
    warnings.push('Nenhuma persistência, API/rede ou conexão de banco foi detectada no código analisado.');
  }

  await fs.mkdir(DOCS, { recursive: true });
  const sourceSnapshot = [...content.entries()]
    .filter(([name]) => !name.startsWith('docs/arquitetura/') && !name.startsWith('scripts/') && !name.startsWith('.github/'))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, source]) => name + '\n' + source)
    .join('\n--FILE--\n');
  const sourceFingerprint = createHash('sha256').update(sourceSnapshot).digest('hex').slice(0, 20);
  const footer = '\n\n' + GENERATED + '\n\nFingerprint do código: ' + sourceFingerprint + '.\n';

  const general = [
    '# MAPA GERAL — ANTEVÊ LAB NOVO',
    '',
    '- Fingerprint do código: ' + sourceFingerprint,
    '- Arquivos analisados: ' + files.length,
    '- Pastas de páginas detectadas: ' + pages.size,
    '- Rotas detectadas: ' + routes.length,
    '',
    '## Arquitetura observada',
    '',
    '- Shell global: index.html, com pontos únicos app-header, app-page e app-footer.',
    '- Navegação global única: menu lateral; menu inferior e botão + não são carregados.',
    '- Inicialização: base/layout.js.',
    '- Registro de páginas: base/registro-paginas.js.',
    '- Navegação por hash: base/navegacao.js.',
    '- Componentes compartilhados: pecas/.',
    '- Páginas independentes: paginas/<slug>/ com JS e CSS próprios.',
    '- Mapeamento automático: scripts/architecture-map.mjs, acionado pelo GitHub Actions.',
    '',
    '## Páginas detectadas',
    '',
    table(['Slug', 'JavaScript', 'CSS'], [...pages.entries()].map(([slug, files]) => [slug, files.js || 'ausente', files.css || 'ausente'])),
    '',
    '## Arquivos analisados',
    '',
    list(files.map(rel)),
    '',
    'A estrutura global deverá continuar compartilhada e expansível. Páginas independentes não devem duplicar Shell ou componentes globais.',
    footer
  ].join('\n');

  const navigation = [
    '# MAPA DE TELAS E NAVEGAÇÃO — ANTEVÊ LAB NOVO',
    '',
    '## Menu lateral — grupos e destinos',
    '',
    table(['Grupo', 'Item', 'ID', 'Rota'], sideMenuGroups.flatMap(group => group.items.map(item => [group.title, item.title, item.id, item.route ? '#/' + item.route : 'Ação sem rota nesta etapa']))),
    '',
    '- Menu inferior: desativado.',
    '- Botão + / folha de lançamentos: desativados.',
    '',
    '## Rotas registradas',
    '',
    table(['Endereço', 'Título', 'Módulo'], routes.map(route => {
      const slug = route.id.split('/').pop();
      const page = pages.get(route.id) || pages.get(slug);
      return ['#/' + route.id, route.title, page ? (page.js || 'JS ausente') : 'módulo não localizado'];
    })),
    '',
    '## Recursos',
    '',
    resourcesPageIntentionallyEmpty
      ? 'A página Recursos está intencionalmente sem conteúdo interno; apenas o título e a rota permanecem.'
      : [
        table(['Grupo', 'Item', 'ID', 'Destino'], resourceSections.flatMap(section => section.items.map(item =>
          [section.title, item.title, item.id, routeIds.has(item.id) ? '#/' + item.id : 'Sem rota registrada']
        ))),
        '',
        'A lista de Recursos é fixa e segue a ordem aprovada. O evento registro-paginas-atualizado atualiza a disponibilidade de destinos já previstos; não adiciona itens automaticamente.'
      ].join('\\n'),
    '',
    '## Ciclo de navegação',
    '',
    '- A rota inicial é #/meu-mes.',
    '- O hash permite links diretos e histórico de voltar/avançar.',
    '- O Shell e os componentes globais permanecem montados.',
    '- O roteador carrega o módulo da página e seu CSS; a página anterior pode fornecer uma função de desmontagem.',
    footer
  ].join('\n');

  const functional = [
    '# MAPA FUNCIONAL — ANTEVÊ LAB NOVO',
    '',
    '## Páginas independentes',
    '',
    table(['Página', 'Módulo', 'Estado pelo conteúdo encontrado'], [...pages.entries()].map(([slug, page]) => {
      const source = page.js ? (content.get(page.js) || '') : '';
      const state = slug === 'recursos'
        ? (resourcesPageIntentionallyEmpty ? 'Página intencionalmente vazia; somente título e rota' : resourceStructurePass ? 'Estrutura fixa: 4 grupos e 15 itens; 3 destinos registrados' : 'Estrutura de Recursos inválida')
        : (/em construção|estrutura inicial|não.*registrad|não.*registra/i.test(source)
          ? 'Estrutura inicial / em construção' : (page.js ? 'Módulo encontrado; validar no navegador' : 'Não implementado'));
      return [slug, page.js || 'ausente', state];
    })),
    '',
    '## Peças compartilhadas detectadas',
    '',
    table(['Módulo', 'Exposição global', 'Arquivo'], components.map(item => [item.name, item.exposed, item.file])),
    '',
    '## Fluxos conhecidos',
    '',
    '- Menu lateral → grupos Financeiro, Ferramentas, Consultas e Organização → rotas independentes.',
    '- Cabeçalho → Calendário, Menu Lateral, Alertas e ANTEVÊ Inteligente.',
    '- Menu inferior e folha de lançamentos não são carregados nesta arquitetura de navegação única.',
    '- Alertas e ANTEVÊ Inteligente utilizam TelaCheia.',
    resourcesPageIntentionallyEmpty ? '- Recursos mantém apenas a página, o título e a rota; não há conteúdo interno.' : '- Recursos apresenta quatro grupos fixos e 15 itens definidos em paginas/recursos/recursos.js; somente itens com rota registrada são navegáveis.',
    footer
  ].join('\n');

  const events = [...new Set([...emitted.keys(), ...listened.keys()])].sort();
  const dataMap = [
    '# MAPA DE DADOS E CONEXÕES — ANTEVÊ LAB NOVO',
    '',
    '## Fontes e estados identificados',
    '',
    '- Configuração do app: window.ANTEVE_LAB em base/layout.js.',
    '- Dados fictícios compartilhados: window.DADOS_FICTICIOS em base/tela-cheia.js.',
    '- Alertas: coleção local em pecas/alertas/alertas.js.',
    '- Sugestões e respostas simuladas: pecas/anteve-inteligente/anteve-inteligente.js.',
    '- Período: estado em memória no cabeçalho.',
    '- Calendário: estado interno do componente Calendário.',
    '- Navegação: hash da URL e registro de páginas em memória.',
    '',
    '## Eventos e comunicação',
    '',
    table(['Evento', 'Emissor(es)', 'Ouvinte(s)', 'Resultado'], events.map(event => [
      event,
      (emitted.get(event) || []).join(', ') || 'Não detectado',
      (listened.get(event) || []).join(', ') || 'Não detectado',
      emitted.has(event) && listened.has(event) ? 'Emissão e consumo detectados' : emitted.has(event) ? 'Sem consumidor detectado' : 'Sem emissor detectado'
    ])),
    '',
    '## Contratos de dados dos eventos personalizados',
    '',
    table(['Evento', 'Emissor', 'Payload detail detectado'], [...eventContracts.entries()].flatMap(([event, contracts]) =>
      contracts.map(contract => [event, contract.file, contract.detailState])
    )),
    '',
    'O scanner identifica campos literais no objeto detail e classifica tipos aparentes. Expressões, variáveis e estruturas dinâmicas permanecem sinalizadas como inferência estática, não como contrato validado em execução.',
    '',
    '## Persistência, rede e banco',
    '',
    table(['Tipo', 'Arquivos'], [
      ['Armazenamento local / IndexedDB', dataSignals.storage.join(', ') || 'Nenhum detectado'],
      ['Rede / APIs / WebSocket', dataSignals.network.join(', ') || 'Nenhum detectado'],
      ['Conexões de banco / SDK', dataSignals.database.join(', ') || 'Nenhum detectado']
    ]),
    '',
    'A detecção é estática. Bibliotecas, chamadas indiretas ou serviços externos não representados no código analisado podem não ser reconhecidos. Ausência de ocorrência não prova inexistência fora do repositório.',
    footer
  ].join('\n');

  const dependencies = [
    '# MAPA DE DEPENDÊNCIAS E IMPACTOS — ANTEVÊ LAB NOVO',
    '',
    '## Referências locais em HTML, CSS e JavaScript',
    '',
    table(['Arquivo de origem', 'Referência', 'Tipo', 'Resolução'], localResourceReferences.map(reference =>
      [reference.file, reference.target, reference.kind, reference.resolved ? reference.path : 'ERRO: não localizado']
    )),
    '',
    '## Importações estáticas identificadas',
    '',
    table(['Origem', 'Destino', 'Resolução'], imports.map(item => [item.file, item.target, item.local ? (item.resolved ? 'Local resolvido: ' + item.path : 'ERRO: não localizado') : 'Dependência externa'])),
    '',
    '## Carregamentos dinâmicos por registro de página',
    '',
    table(['Origem', 'Destino inferido', 'Tipo'], dynamicImports.map(item => [item.file, item.target, item.type])),
    '',
    '## Recursos construídos dinamicamente por template literal',
    '',
    table(['Origem', 'Padrão de caminho', 'Base da URL', 'Tipo'], dynamicResources.map(item =>
      [item.file, item.target, item.base, item.kind]
    )),
    '',
    '## Eventos',
    '',
    table(['Evento', 'Emissores', 'Consumidores'], events.map(event => [
      event, (emitted.get(event) || []).join(', ') || '—', (listened.get(event) || []).join(', ') || '—'
    ])),
    '',
    '## Contratos de eventos',
    '',
    table(['Evento', 'Emissor', 'Campos detail'], [...eventContracts.entries()].flatMap(([event, contracts]) =>
      contracts.map(contract => [event, contract.file, contract.detailState])
    )),
    '',
    '## Mudanças recentes de arquivos',
    '',
    table(['Status', 'Origem', 'Caminho atual', 'Impacto provável'], fileChanges.map(change =>
      [change.status, change.oldPath || '—', change.path, change.impact]
    )),
    '',
    '## Critérios de impacto',
    '',
    '- base/layout.js, base/navegacao.js e base/registro-paginas.js: impacto potencial em todas as páginas.',
    '- pecas/: conferir os consumidores identificados no catálogo de componentes.',
    '',
    '## Consumidores de componentes globais',
    '',
    table(['Componente', 'API global', 'Consumidores detectados'], componentConsumers.map(item => [
      item.name, item.exposed, item.consumers.join(', ') || 'Nenhum consumidor estático identificado'
    ])),
    '',
    '## Consumidores de componentes independentes',
    '',
    table(['Página', 'Componente', 'Arquivo', 'Consumidores'], independentComponents.map(item => [
      item.page, item.name, item.file, item.consumers.join(', ') || 'Nenhum importador estático identificado'
    ])),
    '- paginas/<slug>/: impacto primário na própria página; conferir contratos e componentes usados.',
    '- Eventos e contratos: conferir emissores e consumidores.',
    footer
  ].join('\n');

  const inventory = [
    '# INVENTÁRIO DE MÓDULOS E COMPONENTES — ANTEVÊ LAB NOVO',
    '',
    '## Páginas',
    '',
    table(['Slug', 'JavaScript', 'CSS'], [...pages.entries()].map(([slug, page]) => [slug, page.js || 'ausente', page.css || 'ausente'])),
    '',
    '## Componentes em pecas/',
    '',
    table(['Módulo', 'API global', 'Membros públicos detectados', 'JavaScript', 'CSS esperado'], components.map(item => [
      item.name, item.exposed, item.apiMembers.join(', ') || 'não identificado', item.file, item.file.replace(/\.js$/, '.css')
    ])),
    '',
    '## Componentes independentes por página',
    '',
    table(['Página', 'Componente', 'Exports', 'JavaScript', 'CSS', 'Consumidores'], independentComponents.map(item => [
      item.page, item.name, item.exports.join(', ') || 'não identificado', item.file,
      item.css || 'CSS próprio não identificado', item.consumers.join(', ') || 'Nenhum importador estático identificado'
    ])),
    '',
    '## Base, automação e entrada',
    '',
    list(files.map(rel).filter(file => file.startsWith('base/') || file.startsWith('scripts/') || file.startsWith('.github/') || file === 'index.html')),
    '',
    'Páginas futuras devem ser criadas em paginas/<slug>/. Para exibi-las em Recursos, registrar a rota com ID recursos/<slug> e incluir explicitamente o item na lista fixa de paginas/recursos/recursos.js.',
    footer
  ].join('\n');

  const catalog = [
    '# CATÁLOGO DE COMPONENTES GLOBAIS — ANTEVÊ LAB NOVO',
    '',
    'Relação inferida dos módulos em pecas/. A API é identificada pela exposição window.* encontrada no arquivo.',
    '',
    table(['Componente', 'Exposição global', 'Tipo de API', 'Membros públicos detectados', 'Arquivo', 'Descrição inicial'], components.map(item => [
      item.name, item.exposed, item.kind, item.apiMembers.join(', ') || 'API sem membros listáveis', item.file,
      item.description || 'Descrição funcional deve ser conferida.'
    ])),
    '',
    'A classificação definitiva e os contratos completos devem ser mantidos no registro de decisões e revisados quando novos consumidores forem adicionados.',
    footer
  ].join('\n');

  const requiredPagesPass = requiredRoutes.every(id => {
    const page = pages.get(id);
    return routeIds.has(id) && page && page.js && page.css &&
      /export\s+(?:async\s+)?function\s+montar\b/.test(content.get(page.js) || '');
  });
  const mountsPass = ['app-header', 'app-page', 'app-footer'].every(id =>
    (index.match(new RegExp('id="' + id + '"', 'g')) || []).length === 1
  );
  const matrix = [
    '# MATRIZ DE VALIDAÇÃO — MAPEAMENTO AUTOMÁTICO',
    '',
    '- Fingerprint do código: ' + sourceFingerprint,
    '- Arquivos analisados: ' + files.length,
    '- Mudanças de arquivos detectadas: ' + fileChanges.length,
    '- Eventos personalizados detectados: ' + emitted.size,
    '- Contratos de eventos documentados: ' + eventContracts.size,
    '- Importações locais validadas: ' + imports.filter(item => item.local && item.resolved).length,
    '- Recursos locais validados: ' + localResourceReferences.filter(item => item.resolved).length,
    '- Recursos dinâmicos identificados: ' + dynamicResources.length,
    '- Componentes com análise de consumidores: ' + componentConsumers.length,
    '- Componentes independentes por página: ' + independentComponents.length,
    '- Nomes de eventos não resolvidos estaticamente: ' + unresolvedEvents.length,
    '- Erros encontrados: ' + errors.length,
    '- Avisos: ' + warnings.length,
    '',
    table(['Verificação', 'Resultado'], [
      ['index.html presente', index ? 'Aprovado' : 'Falhou'],
      ['Pontos únicos do Shell', mountsPass ? 'Aprovado' : 'Falhou'],
      ['Dez páginas-base e módulos JS/CSS', requiredPagesPass ? 'Aprovado' : 'Falhou'],
      ['Correspondência entre páginas e rotas dinâmicas', errors.some(error => /Módulo paginas\//.test(error) || /Rota dinâmica/.test(error)) ? 'Falhou' : 'Aprovado'],
      ['Ordem exata do menu inferior', errors.some(error => /Menu inferior fora da ordem/.test(error)) ? 'Falhou' : 'Aprovado'],
      ['Opções e rotas do botão +', errors.some(error => /Opções do botão \+ fora|Opção do botão \+ sem rota/.test(error)) ? 'Falhou' : 'Aprovado'],
      ['Recursos vazio ou estrutura fixa válida', resourceStructurePass ? 'Aprovado' : 'Falhou'],
      ['Referências locais HTML/CSS/JavaScript', missingRefs.length ? 'Falhou' : 'Aprovado'],
      ['Importações relativas', missingImports.length ? 'Falhou' : 'Aprovado'],
      ['Sintaxe JavaScript (inclui scripts de automação e testes)', errors.some(error => /\.(js|mjs):/.test(error)) ? 'Falhou' : 'Aprovado'],
      ['Equilíbrio de chaves CSS (ignorando strings e comentários)', errors.some(error => /\.css:/.test(error)) ? 'Falhou' : 'Aprovado']
    ]),
    '',
    '## Erros',
    '',
    list(errors),
    '',
    '## Avisos e verificações manuais',
    '',
    list(warnings),
    '',
    'A automação não substitui testes visuais, de responsividade, acessibilidade ou de interação real.',
    footer
  ].join('\n');

  const generated = new Map([
    ['MAPA-GERAL.md', general],
    ['MAPA-TELAS-NAVEGACAO.md', navigation],
    ['MAPA-FUNCIONAL.md', functional],
    ['MAPA-DADOS-CONECOES.md', dataMap],
    ['MAPA-DEPENDENCIAS-IMPACTOS.md', dependencies],
    ['INVENTARIO-MODULOS-COMPONENTES.md', inventory],
    ['CATALOGO-COMPONENTES-GLOBAIS.md', catalog],
    ['MATRIZ-VALIDACAO.md', matrix],
    ['MAPA-ALTERACOES-ARQUIVOS.md', [
      '# MAPA DE ALTERAÇÕES DE ARQUIVOS — ANTEVÊ LAB NOVO',
      '',
      'Registro das alterações identificadas pelo histórico Git no intervalo analisado. Renomeações são detectadas com similaridade pelo Git; remoções são mantidas mesmo quando o arquivo já não existe na árvore atual.',
      '',
      table(['Status', 'Caminho anterior', 'Caminho atual', 'Impacto provável'], fileChanges.map(change =>
        [change.status, change.oldPath || '—', change.path, change.impact]
      )),
      '',
      'A identificação depende do histórico Git disponível no checkout e do commit-base fornecido ao scanner. Quando não houver base comparável, confira a matriz e os logs.',
      footer
    ].join('\n')]
  ]);

  for (const [filename, markdown] of generated) {
    await fs.writeFile(path.join(DOCS, filename), markdown, 'utf8');
  }

  console.log(JSON.stringify({
    branch, sha, sourceFingerprint, files: files.length, pages: pages.size, routes: routes.length,
    dynamicRoutes: routes.filter(route => route.source === 'registro-dinâmico-estático'),
    events: [...emitted.keys()], contracts: [...eventContracts.entries()].map(([event, values]) => ({ event, contracts: values })),
    imports, dynamicImports, dynamicResources, localResourceReferences, unresolvedEvents, missingImports, fileChanges,
    components: componentConsumers.map(item => ({ name: item.name, api: item.apiMembers, consumers: item.consumers })),
    independentComponents,
    generated: [...generated.keys()], errors, warnings
  }, null, 2));

  if (errors.length) process.exitCode = 1;
}

export {
  cssError,
  extractBalanced,
  splitTopLevelArray,
  extractResourceSections,
  extractMenuGroups,
  parseTopLevelProperties,
  readStringLiteral,
  collectStringConstants,
  resolveStringExpression,
  inferExpressionType,
  collectObjectConstants,
  extractImportSpecifiers,
  discoverPageModules,
  discoverIndependentComponents,
  extractDynamicUrlTemplates,
  parseComponentApi,
  extractDynamicRoutes,
  extractEventCommunication,
  parseGitNameStatus,
  keepCustomEventListeners,
  validateRequiredPageModules,
  resolveRelativeImport,
  resolveLocalReference,
  extractLocalResourceReferences,
  classifyFileImpact
};

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch(error => {
    console.error('Falha no mapeamento arquitetural:', error);
    process.exitCode = 1;
  });
}

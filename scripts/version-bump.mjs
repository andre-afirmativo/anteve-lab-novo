#!/usr/bin/env node
/**
 * Incrementa o patch da versão do ANTEVÊ LAB NOVO e atualiza cache-busting.
 * Executado pelo workflow após cada push humano na main.
 */
import fs from 'node:fs';

const layoutPath = 'base/layout.js';
const indexPath = 'index.html';
const registryPath = 'base/registro-paginas.js';
const buildId = process.env.BUILD_ID;

if (!buildId || !/^\d+$/.test(buildId)) {
  throw new Error('BUILD_ID numérico é obrigatório para cache-busting.');
}

const layout = fs.readFileSync(layoutPath, 'utf8');
const match = layout.match(/version: 'v(\d+)\.(\d+)(?:\.(\d+))?'/);
if (!match) throw new Error('Versão atual não encontrada em base/layout.js.');

const major = Number(match[1]);
const minor = Number(match[2]);
const patch = Number(match[3] || 0);
const current = `v${major}.${minor}${match[3] === undefined ? '' : '.' + patch}`;
const next = `v${major}.${minor}.${patch + 1}`;
const date = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  day: '2-digit', month: '2-digit', year: 'numeric'
}).format(new Date());

const updatedLayout = layout
  .replace(/version: 'v\d+\.\d+(?:\.\d+)?'/, `version: '${next}'`)
  .replace(/previousVersion: 'v[^']+'/, `previousVersion: '${current}'`)
  .replace(/updatedAt: '[^']+'/, `updatedAt: '${date}'`);

const index = fs.readFileSync(indexPath, 'utf8');
const registry = fs.readFileSync(registryPath, 'utf8');
if (!index.includes('?v=') || !registry.includes('?v=')) {
  throw new Error('Referências de cache-busting não encontradas nos pontos esperados.');
}

fs.writeFileSync(layoutPath, updatedLayout.replace(/\n?$/, '\n'));
fs.writeFileSync(indexPath, index.replace(/\?v=[^"'\x60]+/g, `?v=${buildId}`));
fs.writeFileSync(registryPath, registry.replace(/\?v=[^"'\x60]+/g, `?v=${buildId}`));

console.log(`Versão ${current} → ${next}; build/cache ${buildId}; data ${date}.`);

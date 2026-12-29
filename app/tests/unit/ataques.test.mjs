import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { catalogJson } from '../../src/core/gororoba-core.mjs';

const src = (f) => readFileSync(new URL(`../../src/art/${f}.ts`, import.meta.url), 'utf8');
const catalog = JSON.parse(catalogJson()), all = [...catalog.weapons, ...catalog.premiumWeapons];
const list = Object.fromEntries([...src('attack-list').matchAll(/^ {2}(\w+): '([^']+)',$/gm)].map((m) => [m[1], m[2]]));
const block = (text, start) => { const a = text.indexOf(start); return text.slice(a, text.indexOf('\n};', a)); };
const names = (text) => new Set([...text.matchAll(/^ {2}(\w+): /gm)].map((m) => m[1]));
const engine = src('attacks'), moves = names(block(engine, 'export const moves')), paints = names(block(engine, 'export const paints')), props = names(block(src('props'), 'const table'));
const flights = new Set([...block(engine, 'export const flights').matchAll(/(\w+): \(/g)].map((m) => m[1]));
const of = (w) => list[w.id.replace(/^arma_/, '')];
/** O que resta quando se ignora cor, tamanho e quantidade: trocar só a cor não conta como animação nova. */
const bare = (s) => s.replace(/#[0-9a-f]{6}|@[\d.]+|\*\d+/g, '').replace(/\s+/g, ' ').trim();

test('toda arma tem o seu ataque, e nenhum sobra', () => {
  for (const w of all) assert.ok(of(w), `sem ataque: ${w.id}`);
  assert.equal(Object.keys(list).length, all.length);
});
test('nenhum ataque repete outro, nem trocando só a cor ou o tamanho', () => {
  const seen = new Map(); for (const w of all) { const k = bare(of(w)); assert.ok(!seen.has(k), `${w.id} igual a ${seen.get(k)}`); seen.set(k, w.id); }
});
test('ataques só usam movimentos, padrões, voos e objetos que existem', () => {
  for (const w of all) {
    const [move, hit, fly = '', land = ''] = of(w).split('|').map((s) => s.trim()); assert.ok(moves.has(move), `${w.id}: movimento ${move}`); assert.ok(hit, w.id);
    for (const t of `${hit} ${land}`.split(' ').filter(Boolean)) { const [, how, what] = /^([a-z]+)(?::([^*@#]+))?(?:\*\d+)?(?:@[\d.]+)?(?:#[0-9a-f]{6})?$/.exec(t) ?? []; assert.ok(paints.has(how), `${w.id}: ${t}`); if (what && how !== 'fala') assert.ok(props.has(what), `${w.id}: ${t}`); }
    const flies = ['shot', 'lob', 'boomerang'].includes(w.kind); assert.equal(!!fly, flies, `${w.id}: voo`);
    if (flies) { const [f, tr] = fly.split(' '); const [how, what] = f.split(/[:#]/); assert.ok(flights.has(how), `${w.id}: ${how}`); if (w.kind !== 'boomerang') { assert.ok(props.has(what), `${w.id}: ${f}`); assert.ok(land, `${w.id}: sem impacto`); } if (tr) assert.ok(props.has(tr.split(/[:#]/)[1]), `${w.id}: ${tr}`); }
  }
});
test('toda arma tem a sua imagem e está na folha de miniaturas', () => {
  const arms = JSON.parse(readFileSync(new URL('../../src/art/arms.json', import.meta.url), 'utf8'));
  for (const w of all) { assert.ok(arms[w.id], w.id); assert.ok(existsSync(new URL(`../../public/armas/${w.id}.webp`, import.meta.url)), w.id); }
});

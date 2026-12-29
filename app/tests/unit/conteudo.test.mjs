import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { catalogJson, mapJson, LocalWorld, routeOf } from '../../src/core/gororoba-core.mjs';

const src = (f, ext = 'ts') => readFileSync(new URL(`../../src/art/${f}.${ext}`, import.meta.url), 'utf8');
const catalog = JSON.parse(catalogJson()), map = JSON.parse(mapJson());
const items = src('items'), hero = src('hero'), foes = src('foes');

test('todo item do catálogo tem desenho explícito ou gerado por tier', () => {
  for (const l of ['parts', 'powers']) for (const i of catalog[l]) assert.match(items, new RegExp(`\\n  ${i.id}: \\(`), `${l}: ${i.id}`);
  const generated = /for \(const w of catalog\.weapons\) if \(!weapons\[w\.id\]\) weapons\[w\.id\] = \(c, t\) => generatedWeapon\(c, t, w\)/.test(items);
  for (const w of catalog.weapons) assert.ok(items.includes(`\n  ${w.id}: (`) || generated, `weapons: ${w.id}`);
});
test('catálogo tem exatamente cinquenta armas por raridade', () => {
  assert.equal(catalog.weapons.length, 200);
  for (const rarity of ['common', 'rare', 'epic', 'legendary']) assert.equal(catalog.weapons.filter((w) => w.rarity === rarity).length, 50, rarity);
  assert.ok(catalog.parts.some((p) => p.id === 'engrenagem'));
  assert.ok(catalog.parts.some((p) => p.id === 'cristal'));
  assert.ok(catalog.parts.some((p) => p.id === 'gema'));
  assert.ok(catalog.cosmetics.some((c) => c.rarity === 'legendary' && c.health > 0 && c.strength > 0));
});
test('todo inimigo tem desenho', () => { for (const e of catalog.enemies) assert.match(foes, new RegExp(`[ {]${e.id}: \\[`), e.id); });
test('todo inimigo, em todas as cores, tem a sua morte animada', () => {
  const sheets = JSON.parse(src('deaths', 'json')); const skins = { zumbi: 6, apressado: 3, bujao: 3 };
  for (const e of catalog.enemies) for (let i = 0; i < (skins[e.id] ?? 1); i++) { const key = sheets[`${e.id}_${i}`] ? `${e.id}_${i}` : e.id; assert.ok(sheets[key]?.f.length % 6 === 0, key); assert.ok(existsSync(new URL(`../../public/mortes/${key}.webp`, import.meta.url)), key); }
});
test('toda peça de visual tem desenho', () => {
  const plain = new Set(['olhos.normal', 'boca.sorriso', 'bota.branca']);
  for (const c of catalog.cosmetics) { const id = c.id.split('.')[1]; if (id === 'nenhum' || c.slot === 'cor' || plain.has(c.id)) continue; assert.ok(hero.includes(`case '${id}'`) || new RegExp(`\\n  ${id}: \\{ d:`).test(hero), c.id); }
});
test('existe bastante coisa para conquistar', () => { assert.ok(catalog.weapons.length >= 24); assert.ok(catalog.cosmetics.length >= 100); assert.ok(catalog.achievements.length >= 45); assert.ok(map.w * map.h >= 4e8, 'mundo aberto grande'); });
test('novos biomas fazem parte do mapa renderizável', () => {
  assert.ok(map.districts.some((d) => d.id === 8 && d.name.includes('Castelo')));
  assert.ok(map.districts.some((d) => d.id === 9 && d.name.includes('Montanha')));
  assert.ok(map.regions.includes('8') && map.regions.includes('9'));
});
test('tudo que existe no mapa sabe se desenhar', () => {
  const nature = src('nature'), build = src('build'), scene = readFileSync(new URL('../../src/game/scene.ts', import.meta.url), 'utf8');
  for (const k of map.kinds) assert.ok(new RegExp(`case '${k}'|\\n  ${k}: \\[|=== '${k}'`).test(nature + build + scene), k); for (const l of map.landmarks) assert.ok(build.includes(`case '${l[0]}'`), l[0]);
});
test('dá para ir a pé de qualquer base a qualquer outra', () => { for (const a of map.bases) for (const b of map.bases) { if (a === b) continue; const r = routeOf(a.x, a.y, b.x, b.y); assert.ok(r.length >= 2 && Math.hypot(r[r.length - 2] - b.x, r[r.length - 1] - b.y) < 80, `${a.name} até ${b.name}`); } });
test('a pupila nunca sai do olho nem some embaixo da pálpebra', async () => {
  const { eye } = await import('../../src/art/pen.ts'); let ovals = []; const c = new Proxy({}, { get: (o, k) => (k === 'ellipse' ? (x, y, rx, ry) => ovals.push([x, y, rx, ry]) : k in o ? o[k] : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
  for (let a = 0; a < 6.28; a += 0.2) for (const lid of [0, 0.3, 0.6]) { ovals = []; eye(c, 0, 0, 10, Math.cos(a) * 2, Math.sin(a) * 2, lid); const p = ovals[1]; assert.ok(p, 'tem pupila'); assert.ok(Math.hypot(p[0], p[1]) + p[2] * 0.85 <= 10.5, `dentro do globo em ${a.toFixed(1)}`); const lidY = lid ? (-1 + 2 * lid * 0.52) * 10 : -10; assert.ok(p[1] + p[3] - lidY > 5, `aparece embaixo da pálpebra ${lid} em ${a.toFixed(1)}`); }
});
test('partida local roda, salva e continua', () => {
  const run = (saved) => { const w = new LocalWorld('eu', 'Você', 0, 9); if (saved) { for (const k in saved.n) w.loadNumber(k, saved.n[k]); for (const k in saved.s) w.loadText(k, saved.s[k]); } w.start(); for (let i = 0; i < 1200; i++) { if (i % 40 === 0) w.command(`mv:${900 + i}:0`); w.tick(0.05, i * 50); if (i % 2) w.snapshot(0.1); } return w; };
  const a = JSON.parse(run().save()); assert.ok(a.n['stat:metros'] > 0); const b = JSON.parse(run(a).save()); assert.ok(b.n['stat:metros'] > a.n['stat:metros']);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { catalogJson, mapJson, LocalWorld, routeOf } from '../../src/core/gororoba-core.mjs';

const src = (f, ext = 'ts') => readFileSync(new URL(`../../src/art/${f}.${ext}`, import.meta.url), 'utf8');
const catalog = JSON.parse(catalogJson()), map = JSON.parse(mapJson());
/** O Larápio é bicho de acontecimento: corre em vez de atacar e usa as peças do mapa, não boneco de inimigo. */
const BICHOS = ['larapio'], inimigos = catalog.enemies.filter((e) => !BICHOS.includes(e.id));
const vila = JSON.parse(src('vila', 'json')), bairros = JSON.parse(src('bairros', 'json')), temPeca = (k) => k in vila || k in bairros.pecas;
const items = src('items'), hero = src('hero'), foes = src('foes');

test('toda peça do catálogo tem desenho', () => { for (const i of catalog.parts) assert.match(items, new RegExp(`\\n  ${i.id}: \\(`), i.id); });
const magias = src('magias-1') + src('magias-2'), doPoder = (id) => magias.match(new RegExp(`\\n  ${id}: \\{ cor: '(#\\w+)', diz: '([^']+)', som: \\[([\\s\\S]*?)\\n  (?=\\w+: \\{ cor|// -----|\\})`)) ?? magias.match(new RegExp(`\\n  ${id}: \\{ cor: '(#\\w+)', diz: '([^']+)', som: \\[([\\s\\S]*)`));
test('cada personagem da loja tem dois poderes só dele, com ícone, animação e grito próprios', () => {
  const icones = src('icones-poder'), donos = new Map(), gritos = new Set();
  for (const p of catalog.presets) { assert.equal(p.powers.length, 2, p.id); assert.equal(new Set(p.powers).size, 2, p.id); if (!p.price) assert.deepEqual(p.powers, ['arroto', 'turbo'], p.id); else for (const id of p.powers) { assert.ok(!donos.has(id), `poder repetido: ${id}`); donos.set(id, p.id); } }
  for (const q of catalog.powers) {
    if (q.hero) assert.equal(donos.get(q.id), q.hero, q.id); assert.match(icones, new RegExp(`\\n  ${q.id}: \\[`), `ícone: ${q.id}`);
    const m = doPoder(q.id); assert.ok(m, `animação: ${q.id}`); assert.ok(!gritos.has(m[2]), `grito repetido: ${m[2]}`); gritos.add(m[2]);
    if (q.acts.some((a) => a.from === 'caca')) assert.match(m[3], /\n    cai: |, cai: /, `golpe que cai: ${q.id}`);
    assert.equal(q.dur.length, 10, q.id); for (const a of q.acts) assert.ok(a.at + (a.n - 1) * a.gap < q.dur[0], `o golpe sai depois do fim da animação: ${q.id}`);
  }
  for (const velho of ['bolha', 'caldinho', 'pimenta', 'ima', 'gelatina', 'queijo']) assert.ok(!catalog.powers.some((q) => q.id === velho), velho);
});
test('todo objeto e todo som usado nos poderes existe', () => {
  const a = JSON.parse(src('objetos', 'json')), b = JSON.parse(src('objetos-poderes', 'json')), texto = magias + src('selos') + src('icones-poder'), usados = new Set();
  for (const m of texto.matchAll(/obj\(c, '(\w+)'/g)) usados.add(m[1]); for (const m of src('icones-poder').matchAll(/\['(\w+)', -?\d/g)) usados.add(m[1]);
  for (const m of texto.matchAll(/\[('\w+'(?:, '\w+')+)\]/g)) if (!m[1].includes('#')) for (const w of m[1].matchAll(/'(\w+)'/g)) usados.add(w[1]);
  assert.ok(usados.size > 60); for (const id of usados) assert.ok(a[id] || b[id], `objeto: ${id}`); for (const id of Object.keys(b)) assert.ok(usados.has(id), `objeto parado: ${id}`);
  const som = readFileSync(new URL('../../src/audio/poderes.ts', import.meta.url), 'utf8') + readFileSync(new URL('../../src/audio/audio.ts', import.meta.url), 'utf8');
  for (const m of magias.matchAll(/\[[\d.]+, '(\w+)'\]|caiSom: '(\w+)'/g)) assert.ok(som.includes(`case '${m[1] ?? m[2]}'`), `som: ${m[1] ?? m[2]}`);
});
test('o aviso da queda e as marcas nos inimigos são iguais aos do servidor', () => {
  const k = readFileSync(new URL('../../../shared/src/commonMain/kotlin/br/com/gororoba/core/Poderes.kt', import.meta.url), 'utf8'), app = readFileSync(new URL('../../src/game/magias.ts', import.meta.url), 'utf8');
  assert.equal(app.match(/AVISO = ([\d.]+)/)[1], k.match(/AVISO = ([\d.]+)/)[1]); let n = 0; for (const m of src('selos').matchAll(/\b([A-Z]{4,6}) = (\d)/g)) { n++; assert.match(k, new RegExp(`${m[1]} = ${m[2]}\\b`), m[1]); } assert.equal(n, 6);
});
test('catálogo tem pelo menos cinquenta armas por raridade, sem nome nem dano repetido', () => {
  const all = [...catalog.weapons, ...catalog.premiumWeapons]; for (const rarity of ['common', 'rare', 'epic', 'legendary']) assert.ok(catalog.weapons.filter((w) => w.rarity === rarity).length >= 50, rarity);
  assert.equal(new Set(all.map((w) => w.name)).size, all.length); assert.equal(new Set(all.map((w) => w.dmg)).size, all.length);
  for (const id of ['engrenagem', 'cristal', 'gema']) assert.ok(catalog.parts.some((p) => p.id === id), id);
  assert.ok(catalog.cosmetics.some((c) => c.rarity === 'legendary' && c.health > 0 && c.strength > 0));
});
test('todo inimigo tem desenho', () => { for (const e of inimigos) assert.match(foes, new RegExp(`[ {]${e.id}: \\[`), e.id); });
const cores = { zumbi: 6, apressado: 3, bujao: 3 }, bonecos = JSON.parse(src('bonecos', 'json')), objetos = JSON.parse(src('objetos', 'json'));
const imagem = (id) => existsSync(new URL(`../../public/bonecos/${id}.webp`, import.meta.url));
test('todo inimigo, em todas as cores, tem boneco, morte animada e um poder só dele', () => {
  const poderes = src('poderes') + src('poderes-podres'), mortes = src('mortes') + src('mortes-podres'), vistos = new Set();
  for (const e of inimigos) for (let i = 0; i < (cores[e.id] ?? 1); i++) {
    const key = cores[e.id] ? `${e.id}_${i}` : e.id; assert.ok(bonecos[key]?.f && bonecos[key]?.c && imagem(key), `boneco: ${key}`); assert.match(mortes, new RegExp(`\\n  ${e.id}: \\[`), `morte: ${e.id}`);
    const p = poderes.match(new RegExp(`\\n  ${key}: \\{ sai:[\\s\\S]*?\\n    bate: ([^\\n]+)`)); assert.ok(p, `poder: ${key}`); assert.ok(!vistos.has(p[1]), `poder repetido: ${key}`); vistos.add(p[1]);
  }
});
test('todo personagem do jogo tem boneco e todo objeto dos poderes existe', () => {
  const ids = JSON.parse(src('bonecos-ids', 'json')); for (const p of catalog.presets) { const id = ids[p.look]; assert.ok(id && bonecos[id] && imagem(id), p.id); }
  for (const f of ['poderes', 'mortes', 'poderes-podres', 'mortes-podres', 'podre-vivo']) for (const m of src(f).matchAll(/(?:obj|pula)\(c, '(\w+)'/g)) assert.ok(objetos[m[1]], `${f}: ${m[1]}`); assert.ok(imagem('objetos'));
});
test('o poder chega junto com o dano: alcance e preparo iguais aos do servidor', () => {
  const golpes = readFileSync(new URL('../../src/game/golpes.ts', import.meta.url), 'utf8'), k = readFileSync(new URL('../../../shared/src/commonMain/kotlin/br/com/gororoba/core/Catalog.kt', import.meta.url), 'utf8');
  const tempo = { TANK: 0.7, SHOOTER: 0.7, BOSS: 0.85, MINIBOSS: 0.72, BOMBER: 0.9, FLYER: 0.5 }; let n = 0;
  for (const m of k.matchAll(/EnemyKind\("(\w+)", "[^"]+", \w+, Brain\.(\w+), [\d.]+, [\d.]+, [\d.]+, ([\d.]+)/g)) { if (BICHOS.includes(m[1])) continue; n++; assert.ok(golpes.includes(`${m[1]}: [${+m[3]}, ${tempo[m[2]] ?? 0.45}]`), m[1]); } assert.equal(n, inimigos.length);
});
test('toda peça de visual tem desenho', () => {
  const plain = new Set(['olhos.normal', 'boca.sorriso', 'bota.branca']);
  for (const c of catalog.cosmetics) { const id = c.id.split('.')[1]; if (id === 'nenhum' || c.slot === 'cor' || plain.has(c.id)) continue; assert.ok(hero.includes(`case '${id}'`) || new RegExp(`\\n  ${id}: \\{ d:`).test(hero), c.id); }
});
test('as salas de dinâmicas têm mapa, rua, pisos e água pintados', () => {
  assert.deepEqual(map.salas.map((s) => s.tipo), ['pescaria', 'ladrao', 'tesouro']); const sala = src('chao-salas'), bairro = src('chao-bairros');
  for (const s of map.salas) { for (const q of ['RUA', 'PONTE', 'BEIRA']) assert.ok(sala.includes(`${q}[${s.id}] = `), `${q} da sala ${s.nome}`); assert.ok(s.y1 > map.h && s.y2 < map.total, `${s.nome} fora da cidade`); assert.ok(map.things.filter((t) => t[2] > s.y1 && t[2] < s.y2 && t[1] > s.x1 && t[1] < s.x2).length > 90, `${s.nome} vazia`); }
  const pinta = (t) => new RegExp(`\\n\\s*${t}: \\(p`).test(sala) || new RegExp(`\\n\\s*${t}: \\(p`).test(bairro); for (const p of map.pisos) if (p[2] > map.h) assert.ok(pinta(p[0]), `piso ${p[0]}`);
  for (const a of map.aguas) if (a[5] > map.h) assert.ok(new RegExp(`\\b${a[0]}: \\{ beira`).test(sala), `água ${a[0]}`);
});
test('existe bastante coisa para conquistar', () => { assert.ok(catalog.weapons.length >= 24); assert.ok(catalog.cosmetics.length >= 100); assert.ok(catalog.achievements.length >= 45); assert.ok(map.w * map.h >= 4e8, 'mundo aberto grande'); });
test('novos biomas fazem parte do mapa renderizável', () => {
  assert.ok(map.districts.some((d) => d.id === 8 && d.name.includes('Castelo')));
  assert.ok(map.districts.some((d) => d.id === 9 && d.name.includes('Montanha')));
  assert.ok(map.regions.includes('8') && map.regions.includes('9'));
});
test('tudo que existe no mapa tem peça desenhada, e toda peça tem folha', () => {
  assert.ok(Object.keys(vila).length > 120); assert.ok(Object.keys(bairros.pecas).length > 500);
  for (const k of map.kinds) assert.ok(temPeca(k), `objeto: ${k}`); for (const b of map.buildings) assert.ok(temPeca(b.st), `casa: ${b.st}`);
  const folha = (n) => existsSync(new URL(`../../public/vila/${n}.webp`, import.meta.url)); for (const [k, p] of Object.entries(vila)) assert.ok(folha(p[0]), `folha de ${k}`); for (const n of bairros.folhas) assert.ok(folha(`b${n}`), `folha b${n}`); assert.ok(folha('mini'));
  for (const [k, p] of Object.entries(bairros.pecas)) assert.ok(bairros.folhas[p[0]], k); for (const k of Object.keys(bairros.mini)) assert.ok(temPeca(k), `reserva: ${k}`);
});
test('cada bairro tem chão próprio e casas só dele', () => {
  const n = map.districts.length, solo = src('ground').split('export const SOIL = [')[1].split('Fronteira')[0].match(/\['#/g).length; assert.equal(n, 13); assert.ok(solo >= n, 'chão');
  const cidade = (map.w / 200) * (map.h / 200); assert.equal(map.regions.length, (map.w / 200) * (map.total / 200)); for (const c of new Set(map.regions.slice(0, cidade))) assert.ok(parseInt(c, 36) < n, c);
  // embaixo da cidade só existem as salas de dinâmicas, cada uma com chão, água e piso próprios
  assert.deepEqual([...new Set(map.regions.slice(cidade))].map((c) => parseInt(c, 36)).sort((a, b) => a - b), map.salas.map((s) => s.id)); assert.ok(solo > Math.max(...map.salas.map((s) => s.id)), 'chão das salas');
  const dono = new Map(); for (const b of map.buildings) { const d = dono.get(b.st) ?? b.d; assert.equal(d, b.d, `a casa ${b.st} aparece em dois bairros`); dono.set(b.st, d); }
});
test('os acontecimentos e as brincadeiras têm nome, explicação e desenho, e nenhum é esporte', () => {
  const ler = (f) => readFileSync(new URL(`../../src/game/${f}.ts`, import.meta.url), 'utf8'), ev = ler('eventos').match(/EVENTOS[^=]*= \{([\s\S]*?)\n\};/)[1], jg = ler('festa').match(/JOGOS[^=]*= \{([\s\S]*?)\n\};/)[1];
  const nomes = (t) => [...t.matchAll(/(\w+): \{ nome: '/g)].map((m) => m[1]); assert.deepEqual(nomes(ev).sort(), ['caixa', 'cacada', 'chuva', 'crianca', 'ladrao', 'pescaria', 'tesouro'].sort()); assert.ok(nomes(jg).length >= 8);
  for (const t of [ev, jg]) for (const m of t.matchAll(/peca: '(\w+)'/g)) assert.ok(temPeca(m[1]), `ícone: ${m[1]}`); assert.doesNotMatch(ev + jg, /v[oô]lei|futebol|basquete|\bgol\b|p[eê]nalti/i); for (const k of ['13_lar_a', '13_lar_b', '13_lar_c', '13_pao_a', '13_mamae', '13_minhoca']) assert.ok(temPeca(k), k);
});
test('a vila tem casas únicas, telhado e luz em cada uma', () => {
  const casas = map.buildings.filter((b) => b.st.startsWith('c_')); assert.equal(casas.length, 18); assert.equal(new Set(casas.map((b) => b.st)).size, 18); for (const b of casas) { assert.ok(vila[b.st], b.st); assert.ok(vila[b.st][9]?.luz?.length, `luz: ${b.st}`); }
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
test('os 25 chefões da invasão têm poder, grito, projétil, morte e passo só deles', () => {
  const raids = catalog.enemies.filter((e) => e.raid), poderes = src('poderes-podres'), mortes = src('mortes-podres'), vivo = src('podre-vivo'), gritos = new Set(), passos = new Set(); assert.equal(raids.length, 25);
  for (const e of raids) { const p = poderes.match(new RegExp(`\\n  ${e.id}: \\{ sai:[\\s\\S]*?\\n    bate: [^\\n]+`))?.[0]; assert.ok(p, e.id); assert.match(p, /\n    tiro: /, `tiro: ${e.id}`); const diz = p.match(/diz: '([^']+)'/)?.[1]; assert.ok(diz && !gritos.has(diz), `grito: ${e.id}`); gritos.add(diz); assert.match(mortes, new RegExp(`\\n  ${e.id}: \\[`)); const passo = vivo.match(new RegExp(`case '${e.id}': (return [^\\n]+)`))?.[1]; assert.ok(passo && !passos.has(passo), `passo: ${e.id}`); passos.add(passo); }
  for (const m of (poderes + mortes).matchAll(/\[((?:'\w+'(?:, )?){3,})\]/g)) for (const n of m[1].match(/\w+/g)) if (!/^[0-9a-f]{6}$/.test(n) && !bonecos[n]) assert.ok(objetos[n], n);
});
test('cada poder muda de cara em todos os níveis, do 2 ao 10, e o final é só dele', () => {
  const r = src('roteiros'), a = JSON.parse(src('objetos', 'json')), b = JSON.parse(src('objetos-poderes', 'json')), finais = new Set(), pilares = src('evolucao').match(/export type Pilar = ([^;]+);/)[1], formas = [...src('evolucao').matchAll(/o === '(\*\w+)'/g)].map((m) => m[1]).concat('*estrela');
  for (const q of catalog.powers) {
    const m = r.match(new RegExp(`\\n  ${q.id}: \\[\\n([\\s\\S]*?)\\n  \\],`)); assert.ok(m, `roteiro: ${q.id}`);
    const passos = [...m[1].matchAll(/^    \['([^']+)', (\w+)\(/gm)]; assert.equal(passos.length, 9, `níveis de ${q.id}`); assert.equal(new Set(passos.map((p) => p[1])).size, 9, `novidade repetida em ${q.id}`);
    assert.ok(passos.slice(0, 8).every((p) => p[2] !== 'final') && passos[8][2] === 'final', `final só no 10: ${q.id}`); assert.ok(!finais.has(passos[8][1]), `final repetido: ${passos[8][1]}`); finais.add(passos[8][1]);
    assert.equal(new Set(m[1].split('\n').slice(0, 8).map((l) => l.match(/', (.+)\],$/)?.[1])).size, 8, `camada repetida em ${q.id}`);
  }
  assert.equal(finais.size, catalog.powers.length);
  for (const m of r.matchAll(/(?:orbita|carga|chuva|turma|marca|tapete)\((?:'(?:eu|aqui|alvo|linha)', )?(?:\d+, '#\w+', |'#\w+', '#\w+', )?'(\*?\w+)'/g)) assert.ok(m[1][0] === '*' ? formas.includes(m[1]) : a[m[1]] || b[m[1]], `objeto: ${m[1]}`);
  for (const m of r.matchAll(/colunas\('\w+', '(\w+)'/g)) assert.ok(pilares.includes(`'${m[1]}'`), `coluna: ${m[1]}`);
});
test('o dano do poder sobe em todo nível e o tamanho do desenho cresce igual ao do servidor', () => {
  for (const q of catalog.powers) assert.equal(q.dur.length, 10); const k = readFileSync(new URL('../../../shared/src/commonMain/kotlin/br/com/gororoba/core/Poderes.kt', import.meta.url), 'utf8');
  assert.ok(k.includes('0.035') && src('magia-base').includes('0.035')); const f = k.match(/([\d.]+, 1\.18[\d., ]+)/)[1].split(',').map(Number).filter((n) => n > 0); assert.equal(f.length, 10); assert.ok(f.every((v, i) => !i || v > f[i - 1])); assert.ok(f[9] >= 5, 'o último nível vale muito mais');
});
test('prestígio: as contas do app são as do servidor e nada fica sem desenho', () => {
  const k = readFileSync(new URL('../../../shared/src/commonMain/kotlin/br/com/gororoba/core/Prestigio.kt', import.meta.url), 'utf8'), app = readFileSync(new URL('../../src/core/index.ts', import.meta.url), 'utf8');
  assert.equal(app.match(/VOLTA = (\d+)/)[1], k.match(/VOLTA = (\d+)/)[1]); assert.equal(app.match(/MESTRE = (\d+)/)[1], k.match(/MESTRE = (\d+)/)[1]);
  const d = JSON.parse(src('prestigio', 'json')); assert.equal(catalog.emblemas.length, 11); assert.equal(new Set(catalog.emblemas.map((e) => e.name)).size, 11); for (const e of catalog.emblemas) for (const t of ['grande', 'mini', 'aro']) assert.ok(d[t][e.id], `${t}: ${e.id}`);
  for (const f of ['emblemas', 'mini', 'molduras']) assert.ok(existsSync(new URL(`../../public/prestigio/${f}.webp`, import.meta.url)), f);
  const tela = readFileSync(new URL('../../src/ui/prestigio.ts', import.meta.url), 'utf8'); assert.equal(catalog.rastros.length, 6); for (const r of catalog.rastros) if (r.id !== 'estrelas') assert.ok(tela.includes(`id === '${r.id}'`), `rastro: ${r.id}`);
});
test('as peças soltas das armas existem e são de armas do jogo', () => {
  const v = JSON.parse(src('armas-vivas', 'json')), armas = new Set([...catalog.weapons, ...catalog.premiumWeapons].map((w) => w.id)); assert.ok(Object.keys(v).length >= 70);
  for (const id of Object.keys(v)) { assert.ok(armas.has(id), id); assert.ok(existsSync(new URL(`../../public/armas/vivas/${id}.webp`, import.meta.url)), id); } assert.ok(v.furia_estrelas, 'Fúria das Estrelas');
});

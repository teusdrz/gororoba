import { chama, cos, obj, risco, sin } from './efeitos';
import { coracao, faisca, foice, petala } from './magia-base';
import { type Ctx, ell, spark, star } from './pen';

/** Peça do ícone: objeto do estúdio, posição, tamanho, giro e lado. */
type Peca = [nome: string, x: number, y: number, s: number, rot?: number, lado?: number] | ((c: Ctx) => void);
const estalo = (cor: string) => (c: Ctx) => star(c, 0, 1, 28, cor, 11, 0.74, 3.4, 0.2);
const roda = (cor: string) => (c: Ctx) => ell(c, 0, 1, 25, 25, cor, 3.4);
const gotasEm = (cor: string, p: number[]) => (c: Ctx) => { for (let i = 0; i < p.length; i += 3) ell(c, p[i], p[i + 1], p[i + 2], p[i + 2], cor, 2.4); };
const vento = (cor: string) => (c: Ctx) => { for (const [y, a, b] of [[-14, -27, -12], [0, -29, -9], [14, -27, -14]]) risco(c, [a, y, b, y], cor, 4, 3.4); };
const fogo = (x: number, y: number, r: number, rot = 0, cor?: string[]) => (c: Ctx) => chama(c, x, y, r, rot, 0.4, x, cor);

/** Ícone de cada poder numa caixa de 60 por 60, com a origem no meio. */
const icones: Record<string, Peca[]> = {
  arroto: [estalo('#a9dc4a'), ['bocao', 0, 1, 0.58]],
  turbo: [estalo('#ffd21a'), ['cafe', 1, 1, 0.55]],
  trivela: [fogo(-13, 8, 12, -1.1), fogo(-17, -4, 10, -1.3), ['bola', 6, 1, 0.52]],
  golaco: [roda('#58c95a'), ['trave', 0, -5, 0.42], ['bola', 9, 13, 0.27]],
  pirueta: [(c) => foice(c, 0, 2, 27, 2.4, 4.8, 11, '#ff8fc4', 1), ['sapatilha', 1, 1, 0.5, -0.35]],
  cisnes: [roda('#63c4f7'), ['cisne', 0, -1, 0.56]],
  laco: [['laco', 0, 0, 0.66]],
  boiada: [gotasEm('#e8d3ac', [-23, 14, 7, -17, 20, 6, -26, 5, 5]), ['touro', 3, -1, 0.56]],
  petalas: [(c) => { for (let i = 0; i < 7; i++) petala(c, cos(i * 0.9) * 22, sin(i * 0.9) * 22, 8, i * 0.9 + 1.2, ['#ff9cd0', '#ffe58a', '#c9a8ff'][i % 3]); }, ['varinha', 0, 1, 0.6]],
  jardim: [roda('#74cf5e'), ['florazul', -11, 6, 0.36], ['florrosa', 6, -3, 0.5]],
  meialua: [['meialua', 0, 0, 0.66]],
  axe: [roda('#ffd21a'), ['berimbau', -4, -2, 0.6], ['pandeiro', 12, 11, 0.32]],
  caldeirao: [gotasEm('#8be04a', [-20, -14, 6, 19, -17, 7, 23, 1, 4]), ['caldeirao', 0, 2, 0.62]],
  sapo: [roda('#b46af0'), ['sapo', 0, 1, 0.58]],
  soco: [vento('#ffffff'), ['punhofoguete', 2, 0, 0.66, -0.3]],
  laser: [estalo('#ff5a6a'), ['robolaser', 0, 0, 0.6]],
  canto: [['concha', 0, 2, 0.6], ['nota', 12, -13, 0.4, 0.2], ['nota', -15, -10, 0.3, -0.2]],
  onda: [roda('#bfeaff'), ['ondona', 0, 1, 0.58]],
  empinada: [vento('#ff9cd0'), ['capacete', 5, 0, 0.56]],
  zerinho: [fogo(-19, 9, 9), fogo(19, 9, 9), fogo(0, 18, 9), ['pneufogo', 0, -2, 0.62]],
  espinhos: [roda('#d8f4ff'), ['espinhos', 0, 0, 0.6]],
  palacio: [roda('#ffffff'), ['castelo', 0, -1, 0.36], ['floco', -19, 14, 0.26], ['floco', 19, 14, 0.26]],
  flambado: [['frigideira', 1, 1, 0.66]],
  banquete: [estalo('#ffd21a'), ['mesa', 0, 2, 0.42]],
  canhao: [gotasEm('#e4e9f2', [22, -16, 7, 27, -7, 4]), ['canhao', -2, 2, 0.58, -0.2], ['balacanhao', 17, -13, 0.24]],
  kraken: [roda('#2f7fa8'), ['tentaculo', -8, 1, 0.52, -0.1, -1], ['tentaculo', 10, 3, 0.5, 0.1]],
  shuriken: [['shurikenn', -11, -8, 0.34, 0.3], ['shurikenn', 14, -13, 0.26, 0.8], ['shurikenn', 4, 8, 0.52]],
  sombras: [roda('#8a78c0'), ['mascara', 0, 0, 0.58]],
  peixeira: [(c) => foice(c, 0, 0, 27, 1.2, 2.6, 7, '#fff3c8', 1), (c) => foice(c, 0, 0, 27, 4.3, 2.6, 7, '#fff3c8', 1), ['peixeira', 0, 0, 0.62, -0.7]],
  saojoao: [['fogueira', -2, 8, 0.44], ['balaojunino', 13, -11, 0.36, 0.1], ['rojao', -15, -10, 0.36, -0.3]],
  torta: [estalo('#ff8fc4'), ['torta', 0, 1, 0.58]],
  surpresa: [['caixa', 0, 11, 0.4], ['bobo', 0, -10, 0.5, 0.1]],
  nota: [(c) => { coracao(c, -17, -12, 7); star(c, 19, -14, 9, '#ffd21a', 5, 0.52, 3); star(c, -18, 14, 7, '#ffd21a', 5, 0.52, 3); }, ['microfone', 2, 1, 0.62]],
  show: [roda('#5a3ad0'), ['globo', 0, 0, 0.56], (c) => { spark(c, 17, -15, 8, '#fff', 2.4); spark(c, -17, 13, 6, '#fff', 2.4); }],
  solo: [(c) => { faisca(c, -22, -20, -8, 14, 0.3, 1, '#a4ff3a', 5); faisca(c, 24, -14, 12, 16, 0.3, 2, '#a4ff3a', 5); }, ['guitarrona', 0, 1, 0.62]],
  parede: [['caixasom', -11, 6, 0.42], ['caixasom', 11, 6, 0.42], ['caixasom', 0, -12, 0.42]],
  torpedo: [gotasEm('#7fd0ff', [-20, 16, 6, -8, 21, 5, 6, 22, 4]), ['tubarao', 0, -2, 0.64, -0.35]],
  abismo: [roda('#1f5fa0'), ['abissalb', 0, 12, 0.5], ['abissalc', 0, -7, 0.5]],
  meteoros: [estalo('#ffb52e'), ['meteoro', 0, 1, 0.58]],
  buraco: [roda('#3a1f70'), ['buraco', 0, 0, 0.6]],
  bafo: [fogo(19, 13, 11, 1.7), ['dragaofogo', -2, -2, 0.62]],
  furia: [estalo('#ff7a2a'), ['dragaofogo', 0, 0, 0.5, 0.6], ['labareda', -13, 13, 0.26]],
  espada: [estalo('#fff0b0'), ['espadareal', 0, 0, 0.66, 0.5]],
  xeque: [roda('#5a3a8a'), ['rainha', 0, 3, 0.54], ['coroareal', 0, -18, 0.26]],
};
export const iconesPoder: Record<string, (c: Ctx, t: number) => void> = Object.fromEntries(Object.entries(icones).map(([id, p]) => [id, (c: Ctx) => { for (const q of p) { c.save(); if (typeof q === 'function') q(c); else obj(c, q[0], q[1], q[2], q[3], q[4] ?? 0, q[5] ?? 1, 1); c.restore(); } }]));

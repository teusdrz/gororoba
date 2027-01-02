import type { Ctx } from './pen';
import dados from './vila.json';
import resto from './bairros.json';

/** Peças do mapa: desenhos 3D cartoon guardados em poucas folhas, com o ponto do chão de cada um em 0,0. */
type Marca = Record<string, [number, number][]>;
type Peca = [folha: number, x: number, y: number, w: number, h: number, mx: number, my: number, mw: number, mh: number, marcas?: Marca];
const VILA = dados as unknown as Record<string, Peca>, BAIRROS = resto as unknown as { folhas: string[]; mini: Record<string, [number, number, number, number]>; pecas: Record<string, Peca> };
const DAVILA = 1 + Math.max(...Object.values(VILA).map((p) => p[0])), NOMES = [...Array.from({ length: DAVILA }, (_, i) => String(i)), ...BAIRROS.folhas.map((f) => `b${f}`)];
const P: Record<string, Peca> = { ...VILA }; for (const [k, p] of Object.entries(BAIRROS.pecas)) P[k] = [p[0] + DAVILA, ...p.slice(1)] as unknown as Peca;
export const VX = 9000, VY = 14600;
/** Mesmo contorno de VilaPanela.dentro: menor que 1 está dentro da vila. */
export const dentro = (x: number, y: number) => { const a = (x - VX) / 2950, b = (y - VY) / 3050; return a * a * a * a + b * b * b * b; };
export const temPeca = (k: string) => k in P;
export const marcas = (k: string) => P[k]?.[9];
/** Quanto a peça ocupa a partir do ponto do chão, já achatado: esquerda, cima, direita, baixo. */
export const caixa = (k: string): [number, number, number, number] => { const p = P[k]; return [-p[5], -p[6], p[5] + p[7], p[6] + p[8]]; };

const folhas: { img: ImageBitmap | null; pedida: boolean; longe: number }[] = NOMES.map(() => ({ img: null, pedida: false, longe: 0 }));
const traz = (nome: string) => fetch(`${import.meta.env.BASE_URL}vila/${nome}.webp`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.blob(); }).then((b) => createImageBitmap(b));
function pede(i: number) { const f = folhas[i]; if (f.pedida) return; f.pedida = true; traz(NOMES[i]).then((img) => { if (f.pedida) f.img = img; else img.close(); }).catch(() => setTimeout(() => { f.pedida = false; }, 3000)); }
/** Todas as peças em miniatura: chega primeiro e nunca sai da memória, para tudo ter desenho mesmo antes da folha grande. */
let mini: ImageBitmap | null = null; const pedeMini = () => { traz('mini').then((i) => { mini = i; }).catch(() => setTimeout(pedeMini, 2500)); };
if (typeof createImageBitmap === 'function') pedeMini();
/** Que folhas cada canto do mapa usa: assim só fica na memória o que está por perto. */
const CANTO = 1000, usos = new Map<number, Set<number>>();
const partes = new Map<string, number[]>();
/** Desenhos que uma peça troca enquanto se brinca. */
const TROCA: Record<string, string[]> = { '4g_batatona': ['4g_batacostas', '4g_bataolho'], '5_galinheiro': ['5_galinha_a', '5_galinha_b', '5_galinhaouro_a', '5_galinhaouro_b'] };
function folhasDe(k: string): number[] { let l = partes.get(k); if (l) return l; const p = P[k]; if (!p) return []; const s = new Set([p[0]]); for (const m of Object.keys(p[9] ?? {})) { const q = P[m.split(':')[1]]; if (q) s.add(q[0]); } if (k === 'c_torradeira') s.add(P.torrada[0]); for (const q of TROCA[k] ?? []) if (P[q]) s.add(P[q][0]); partes.set(k, (l = [...s])); return l; }
export function usa(k: string, x: number, y: number) { const c = Math.floor(y / CANTO) * 100 + Math.floor(x / CANTO); let s = usos.get(c); if (!s) usos.set(c, (s = new Set())); for (const f of folhasDe(k)) s.add(f); }
const emVolta = (x: number, y: number, r: number) => { const s = new Set<number>(); for (let j = Math.floor((y - r) / CANTO); j <= Math.floor((y + r) / CANTO); j++) for (let i = Math.floor((x - r) / CANTO); i <= Math.floor((x + r) / CANTO); i++) usos.get(j * 100 + i)?.forEach((f) => s.add(f)); return s; };
/** Traz as folhas antes de a pessoa chegar e devolve a memória quando ela vai para longe. */
export function cuidaFolhas(x: number, y: number) { const perto = emVolta(x, y, 2600), ainda = emVolta(x, y, 4200); perto.forEach(pede); folhas.forEach((f, i) => { if (!f.pedida || ainda.has(i) || presos.has(i)) { f.longe = 0; return; } if (++f.longe > 6) { f.pedida = false; f.img?.close(); f.img = null; f.longe = 0; } }); }
/** Folha de um grupo que aparece em qualquer lugar do mapa: fica na memória só enquanto precisa. */
const presos = new Set<number>();
export function cuidaGrupo(g: string, liga: boolean) { NOMES.forEach((n, i) => { if (!n.startsWith(`${g}-`)) return; if (liga) { presos.add(i); pede(i); } else presos.delete(i); }); }
/** O mesmo, só com as folhas destas peças: para quadros desenhados fora do jogo. Devolve o que solta tudo. */
export function cuidaPecas(ks: string[]) { const l = [...new Set(ks.flatMap(folhasDe))]; for (const i of l) { presos.add(i); pede(i); } return () => l.forEach((i) => presos.delete(i)); }
/** Folhas de perto já chegaram? Serve para a tela de entrada e para os testes. */
export const vilaPronta = (x = VX, y = VY) => !!mini && [...emVolta(x, y, 1500)].every((i) => folhas[i].img);

/** Desenha a peça com o ponto do chão em x,y (y já achatado). Enquanto a folha não chega, mostra a miniatura no lugar: nada fica invisível. */
export function pinta(c: Ctx, k: string, x: number, y: number, s = 1, skew = 0) {
  const p = P[k]; if (!p) return; const f = folhas[p[0]]; let img = f.img, a = p[1], b = p[2], w = p[3], h = p[4]; if (!img) { const m = BAIRROS.mini[k]; if (!mini || !m) { vulto(c, p, x, y, s); return; } img = mini; [a, b, w, h] = m; }
  if (skew) { c.save(); c.transform(s, 0, -skew, s, x, y); c.drawImage(img, a, b, w, h, p[5], p[6], p[7], p[8]); c.restore(); } else c.drawImage(img, a, b, w, h, x + p[5] * s, y + p[6] * s, p[7] * s, p[8] * s);
}
function vulto(c: Ctx, p: Peca, x: number, y: number, s: number) { const w = p[7] * s, h = p[8] * s; c.save(); c.globalAlpha *= 0.35; c.fillStyle = '#6b4a34'; c.beginPath(); c.roundRect(x + p[5] * s + w * 0.08, y + p[6] * s + h * 0.05, w * 0.84, h * 0.9, Math.min(w, h) * 0.3); c.fill(); c.restore(); }

/** Peças baixas, por cima das quais se anda: vão logo depois do chão. */
const CHAO = new Set(['15_bueiro', '15_bueirof', '16_bolacha', 'arena_c', 'coreto_c', 'r_marmita_c', 'r_geladeira_c', 'r_assadeira_c', 'r_ovos_c', 'ponte_tabua', 'ponte_rolo', 'ponte_picole', 'peneira']);
export const noChao = (k: string) => CHAO.has(k) || /^\d+r_\w+_c$/.test(k) || k === '3g_pier' || k === '7_batente';
/** Distância da câmera de peças que ficam para trás ou para a frente do próprio ponto. */
const FUNDO: Record<string, number> = { r_marmita_t: -175, r_geladeira_t: -175, r_assadeira_t: -175, r_ovos_t: -175, r_marmita_f: 222, r_geladeira_f: 222, r_assadeira_f: 222, r_ovos_f: 222, ponte_tabua_f: 88, ponte_picole_f: 92, coreto: 176, cercah: 0, varal: 4 };
/** Toda sala aberta tem o mesmo tamanho: parede de trás e parede da frente ficam sempre na mesma distância. */
export const fundo = (k: string) => FUNDO[k] ?? (/^\d+r_\w+_t$/.test(k) ? -175 : /^\d+r_\w+_f$/.test(k) ? 222 : 0);
const MEXE = new Set(['brocolis1', 'brocolis2', 'brocolis3', 'couveflor1', 'couveflor2', 'aspargo1', 'aspargo2', 'mandioca', 'salsa1', 'salsa2', 'salsa3', 'pimenteira', 'tomateiro', 'milho1', 'milho2', 'vaso', 'varal']);
/** Plantas de cada bairro que balançam com o vento, e quanto. */
const VENTO: Record<string, number> = {}; for (const [q, l] of [[0.022, '14_chorao 15_moita 15_vasoflor 16_palmeira 16_cacau 16_moita 16_hibisco 1_bananeira 1_mamoeiro 1_pitanga 1_alface 1_cheiro 2_batateira 2_alfacao 3_coqueiro 3_cocobaixo 3_macarrao 4_laranjeira 4_macieira 4_algodoeira 4_jabuticaba 4_moitafruta 5_pinho1 5_pinho2 5_queijeira 5_moita 7_arvcano 7_pinhoporca 8_arvalgodao 8_pinhocreme 9_pinhoneve1 9_pinhoneve2 10_arvbrasa 10_arvpimenta 11_arvlilas 11_arvrosa 11_samambaia 12_arvroxa 12_pimentaz'], [0.04, '14_junco 14_agriao 14_florcaldo 3_alga 4_flor 5_capim 6_brotos 7_mato 8_florcup 10_capimfogo 11_floresbravas 11_chorao 2_guardanapo'], [0.012, '15_repolhao 2_cebolao 6_arvmofo 8_arvpirulito 9_arvpicole 12_arvseca']] as const) for (const k of l.split(' ')) VENTO[k] = q;
/** Coisas leves que sobem e descem no ar: altura e pressa. */
const FLUTUA: Record<string, [number, number]> = { '4_balao': [7, 1.3], '6_cupom': [9, 2.1], '9_cristal': [5, 1.2], '11_borboleta': [16, 2.4], '12_fantasma': [14, 1.5], '12_cogufantasma': [3, 1.6], '8_presente': [2, 1.4] };
const SEMSOMBRA = /^(15_bueirof?$|14_(canoa|boiona|folhao|folhinha|sapo|estaca)$|16_(barco|bolacha|pegadinha)$|arena_|r_|ponte_|coreto|peneira|lataMolho|cerca|linguica|\d+r_|3g_pier|7_batente|3_letra|3_boia)/;

/** Sombra macia no chão, caindo para a direita. */
let mancha: HTMLCanvasElement | null = null;
export function sombra(c: Ctx, x: number, y: number, w: number, a = 0.3) {
  if (!mancha) { mancha = document.createElement('canvas'); mancha.width = 128; mancha.height = 64; const q = mancha.getContext('2d')!; q.scale(1, 0.5); const g = q.createRadialGradient(64, 64, 20, 64, 64, 64); g.addColorStop(0, 'rgba(38,34,60,1)'); g.addColorStop(0.72, 'rgba(38,34,60,.82)'); g.addColorStop(1, 'rgba(38,34,60,0)'); q.fillStyle = g; q.fillRect(0, 0, 128, 128); }
  const o = c.globalAlpha; c.globalAlpha = o * a; c.drawImage(mancha, x - w * 0.46, y - w * 0.2, w * 1.12, w * 0.46); c.globalAlpha = o;
}
export function sombraPeca(c: Ctx, k: string, x: number, y: number, s: number) { const p = P[k]; if (!p || SEMSOMBRA.test(k)) return; const alta = p[6] < -200 && p[7] < 330; sombra(c, x + (p[5] + p[7] / 2) * s * (alta ? 0.4 : 1) + p[7] * 0.07 * s, y + (k === 'panelao' ? 60 : 2), p[7] * s * (alta ? 0.72 : 0.96)); }

/** Bolinha de vapor: três gomos com contorno, no traço do jogo. */
let gomo: HTMLCanvasElement | null = null;
const nuvem = () => { if (gomo) return gomo; gomo = document.createElement('canvas'); gomo.width = 120; gomo.height = 104; const q = gomo.getContext('2d')!; for (const [e, cor] of [[4, 'rgba(60,60,84,.55)'], [0, '#ffffff']] as const) { q.fillStyle = cor; for (const [x, y, r] of [[42, 60, 28], [76, 62, 26], [60, 40, 28]]) { q.beginPath(); q.arc(x, y, r + e, 0, 7); q.fill(); } } q.fillStyle = 'rgba(190,200,226,.75)'; q.beginPath(); q.ellipse(60, 78, 32, 8, 0, 0, 7); q.fill(); return gomo; };
const fumaca = (c: Ctx, x: number, y: number, t: number, f: number, s = 1) => { const o = c.globalAlpha; for (let i = 0; i < 4; i++) { const q = (t * 0.34 + i / 4 + f) % 1, r = (13 + q * 25) * s; c.globalAlpha = o * Math.sin(q * 3.1416) * 0.62; const px = x + Math.sin(q * 5 + f * 9 + i) * 15 * s, py = y - q * 118 * s; c.drawImage(nuvem(), px - r * 1.5, py - r * 1.3, r * 3, r * 2.6); } c.globalAlpha = o; };
const bolha = (c: Ctx, x: number, y: number, r: number, cor = '#8f4a24') => { c.beginPath(); c.ellipse(x, y, r, r * 0.8, 0, 0, 7); c.fillStyle = cor; c.fill(); c.lineWidth = 2; c.strokeStyle = '#17141c'; c.stroke(); c.fillStyle = 'rgba(255,220,180,.7)'; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.3, r * 0.24, 0, 7); c.fill(); };

/** Partes que mexem, escritas no próprio desenho: gira, roda-gigante, pêndulo, flutua, martelo e borbulha. */
function mexe(c: Ctx, n: string, x: number, y: number, s: number, t: number, f: number) {
  const [tipo, a, b, d, e] = n.split(':');
  if (tipo === 'g') { c.save(); c.translate(x, y); c.rotate(t * +b); pinta(c, a, 0, 0, s); c.restore(); }
  else if (tipo === 'o') { const N = +e, r = +d * s; for (let i = 0; i < N; i++) { const q = t * +b + (i / N) * 6.2832; pinta(c, a, x + Math.cos(q) * r, y + Math.sin(q) * r, s, Math.sin(t * 1.3 + i) * 0.05); } }
  else if (tipo === 'p') { c.save(); c.translate(x, y); c.rotate(Math.sin(t * +d + f) * +b); pinta(c, a, 0, 0, s); c.restore(); }
  else if (tipo === 'b') pinta(c, a, x, y - 8 - Math.sin(t * 1.7 + f) * 8, s, Math.sin(t * 0.9 + f) * 0.05);
  else if (tipo === 'm') pinta(c, a, x, y + martelo(t, +d) * +b * s, s);
  else if (tipo === 'l') { const N = +e; for (let i = 0; i < N; i++) { const q = t * 0.6 + i * 0.37, u = q % 1, g = i * 2.4 + Math.floor(q) * 1.7, R = Math.sqrt(((i * 0.618) % 1) * 0.8 + 0.05); if (u < 0.82) bolha(c, x + Math.cos(g) * +b * R * s, y + Math.sin(g) * +d * R * s, (3 + u * Math.min(12, +b * 0.16)) * s, a); } }
}
/** Relógio do servidor: a prensa que se vê é a mesma que bate (Brincadeiras.fasePrensa faz a mesma conta). */
export const relogio = { s: 0 };
/** Batatona: 1 canta de costas, 2 olha para a turma, 3 espera; `virou` é a hora em que mudou. */
export const boneca = { e: 0, q: 0, virou: -9 };
const fasePrensa = (x: number, y: number) => (Math.floor(Math.floor(x + y + 0.5) / 10) % 4) * 0.65;
/** Prensa: sobe devagar, treme e desce de uma vez. 0 é em cima, 1 é embaixo. */
export const martelo = (t: number, periodo: number) => { const q = (t / periodo) % 1; return q < 0.1 ? (q / 0.1) ** 2 : q < 0.26 ? 1 : q < 0.7 ? 1 - (q - 0.26) / 0.44 : q > 0.88 ? Math.sin(q * 260) * 0.012 : 0; };

/** Peça inteira: desenho, partes que mexem e fumaça. `f` muda o ritmo de cada uma. */
export function vive(c: Ctx, k: string, x: number, y: number, s: number, t: number) {
  const f = (x * 0.013 + y * 0.007) % 7, m = P[k]?.[9];
  if (m) for (const n in m) if (n.startsWith('m:')) for (const [px, py] of m[n]) mexe(c, n, x + px * s, y + py * s, s, relogio.s + fasePrensa(x, y / 0.8), 0);
  if (k === '4g_batatona') { const q = Math.min(1, (t - boneca.virou) / 0.16), l = Math.max(0.1, Math.abs(1 - 2 * q)), novo = boneca.e === 1 ? '4g_batacostas' : boneca.e === 2 ? '4g_bataolho' : k, canta = boneca.e === 1 ? Math.sin(t * 6) : 0; c.save(); c.translate(x, y - Math.abs(canta) * 8); c.scale(q < 1 ? l : 1, 1); pinta(c, novo, 0, 0, s, canta * 0.035 + (boneca.e ? 0 : Math.sin(t * 1.6) * 0.012)); c.restore(); }
  else if (k === 'c_pressao') { const chia = Math.sin(t * 0.8 + f) > 0.2, v = m!.valvula[0]; pinta(c, k, x, y, s); pinta(c, 'valvula', x + v[0] + (chia ? Math.sin(t * 46) * 1.6 : 0), y + v[1] - (chia ? 5 + Math.sin(t * 23) * 2 : 0)); if (!chia) return; }
  else if (k === 'c_torradeira') { const q = (t * 0.25 + f) % 1, sobe = q < 0.6 ? 0 : Math.sin(((q - 0.6) / 0.4) * 3.1416); const v = m!.torrada; if (sobe > 0.02) for (const [px, py] of v) { const Y = y + py + 74 - sobe * 128; c.save(); c.beginPath(); c.rect(x + px - 90, y + py - 400, 180, 412); c.clip(); pinta(c, k === 'c_torradeira' ? 'torrada' : k, x + px, Y); c.restore(); } pinta(c, k, x, y, s); if (sobe > 0.3) for (const [px, py] of v) { const Y = y + py + 74 - sobe * 128; c.save(); c.beginPath(); c.rect(x + px - 90, y + py - 400, 180, 412); c.clip(); pinta(c, 'torrada', x + px, Y); c.restore(); } }
  else if (k in FLUTUA) { const [h, v] = FLUTUA[k]; y -= h + Math.sin(t * v + f * 3) * h; if (k === '11_borboleta') x += Math.sin(t * 0.7 + f) * 40; pinta(c, k, x, y, s, Math.sin(t * v * 0.7 + f) * 0.05); }
  else if (k in VENTO) { const v = VENTO[k]; pinta(c, k, x, y, s, Math.sin(t * 1.1 + x * 0.013 + y * 0.009) * v + Math.sin(t * 2.7 + x * 0.05) * v * 0.25); }
  else pinta(c, k, x, y, s, MEXE.has(k) ? Math.sin(t * 1.1 + x * 0.013 + y * 0.009) * (k === 'varal' ? 0.012 : 0.02) + Math.sin(t * 2.7 + x * 0.05) * 0.005 : 0);
  if (k === 'panelao') { const v = m!.colher[0]; for (let i = 0; i < 7; i++) { const q = (t * 0.55 + i * 0.37) % 1, a = i * 2.4 + Math.floor(t * 0.55 + i * 0.37) * 1.7; if (q < 0.8) bolha(c, x + Math.cos(a) * 128, y - 340 + Math.sin(a) * 62, 4 + q * 13); } const a = t * 0.9; c.save(); c.translate(x + v[0] + Math.cos(a) * 66, y + v[1] + 14 + Math.sin(a) * 30); c.rotate(Math.cos(a) * 0.2 + 0.1); pinta(c, 'colherona', 0, 0); c.restore(); }
  if (k === 'moinho') { const v = m!.helice[0]; c.save(); c.translate(x + v[0], y + v[1]); c.rotate(t * 0.55); pinta(c, 'helice', 0, 0); c.restore(); }
  if (k === 'filtro') { const v = m!.agua[0]; const o = c.globalAlpha; for (let i = 0; i < 3; i++) { const q = (t * 0.6 + i / 3) % 1; c.globalAlpha = o * (1 - q) * 0.9; c.lineWidth = 3; c.strokeStyle = '#ffffff'; c.beginPath(); c.ellipse(x + v[0], y + v[1] + 58, 10 + q * 58, 4 + q * 24, 0, 0, 7); c.stroke(); } c.globalAlpha = o; const g = (t * 1.6) % 1; c.fillStyle = '#5cc8f0'; c.beginPath(); c.ellipse(x + v[0], y + v[1] + g * g * 56, 5, 8, 0, 0, 7); c.fill(); }
  if (m) for (const n in m) if (n.length > 6 && n[1] === ':' && n[0] !== 'm') for (const [px, py] of m[n]) mexe(c, n, x + px * s, y + py * s, s, t, f);
  if (m?.vapor) m.vapor.forEach(([px, py], i) => { if (py < 0) fumaca(c, x + px * s, y + py * s, t, f + i * 0.41, k === 'xicaras' || k === 'fogareiro' || /^\d+_/.test(k) ? 0.45 : k === 'panelao' ? 1.35 : 0.85); });
}

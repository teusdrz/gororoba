import type { P, Snap } from '../net/session';
import { parts } from '../art/items';
import { K } from '../art/paint';
import { type Ctx, INK, box, ell, spark, star } from '../art/pen';
import { cuidaGrupo, pinta, sombra } from '../art/vila';

/**
 * Acontecimentos do mundo na tela. Quem decide tudo é o servidor (Eventos.kt): W traz o que está valendo, G as coisas soltas.
 * Nome, chamada, explicação, desenho e cor de cada um: aviso, cartão, mapa e ajuda usam a mesma lista.
 */
export const EVENTOS: Record<string, { nome: string; chama: string; como: string; naSala?: string; peca: string; cor: string }> = {
  crianca: { nome: 'Ajude o Pãozinho', chama: 'Leve ele até a mamãe e não deixe zumbi chegar perto. Quem ajuda ganha!', como: 'Fique perto do Pãozinho perdido e afaste os zumbis até ele chegar na mamãe. Todo mundo que ajudou ganha peça boa.', peca: '13_pao_a', cor: '#ffb52e' },
  cacada: { nome: 'Caçada aos zumbis', chama: 'Quem derrotar mais zumbis leva o prêmio maior!', como: 'Vale em qualquer lugar do mapa. Quem derrotar mais em 100 segundos vence. Reforçados e gigantes valem mais.', peca: '13_caca', cor: '#e2382c' },
  pescaria: { nome: 'Campeonato de pesca', chama: 'Quem pescar mais ganha. Vale em qualquer água!', como: 'Ache os peixes pulando, jogue a linha ali perto e puxe na hora certa. No fim aparece o cardume dourado, que vale em dobro.', naSala: 'Jogue a linha onde os peixes estão pulando e puxe na hora certa. Quem somar mais peixe vence!', peca: '13_taca', cor: '#2f9fd8' },
  caixa: { nome: 'Caixote do céu', chama: 'Fique no círculo com a turma para ele abrir!', como: 'O caixote cai de paraquedas. Fique no círculo e tire os zumbis dali: com mais gente ele abre mais rápido.', peca: '13_caixote', cor: '#c9863a' },
  chuva: { nome: 'Chuva de peças', chama: 'Corra e pegue o máximo que conseguir!', como: 'Peças descem de paraquedas por 45 segundos. As que brilham em dourado são as boas e valem 3 pontos.', peca: '13_guarda', cor: '#3fae8c' },
  ladrao: { nome: 'Pega Larápio!', chama: 'Ele roubou um saco de peças. Bata nele para soltar tudo!', como: 'Os larápios fogem do banco e pulam de bueiro em bueiro. Encoste neles até prender. Todos correm igual: nível e arma não contam.', naSala: 'Encoste nos larápios até prender. Cuidado: eles fogem pelos bueiros!', peca: '13_lar_a', cor: '#7f6ad8' },
  tesouro: { nome: 'Caça ao tesouro', chama: 'Siga o quente e frio e cave no lugar certo!', como: 'Ande e repare na borda da tela: gelo é longe, vermelho é perto. Virou brasa, cave! No fim uma luz dourada mostra o lado dos baús que sobraram, valendo em dobro.', naSala: 'Ande e repare na borda da tela: com gelo você está longe, vermelha você está perto. Virou brasa, cave!', peca: '13_bauzinho', cor: '#e8873a' },
};
/** Desenho dentro do selo redondo: tamanho e deslocamento de cada um. */
export const SELO: Record<string, [number, number, number]> = { '13_pao_a': [0.42, 0, 24], '13_caca': [0.4, 0, 30], '13_taca': [0.3, 0, 17], '13_caixote': [0.27, 0, 14], '13_guarda': [0.36, 0, 22], '13_lar_a': [0.31, 8, 26], '13_bauzinho': [0.38, 0, 13], '5_galinha_a': [0.5, 0, 21], '4g_batatona': [0.145, 0, 26] };

type Lugar = (id: string | number, kind: string, x: number, y: number, z: number) => [number, number, number];
type Poe = (y: number, draw: () => void) => void;
type Ve = (x: number, y: number, r: number, h?: number) => boolean;
const BOAS = new Set(['engrenagem', 'cristal', 'gema']), RODA = 240, AREA = 640, TESOURO = 1150, AJUDA = 380;
const agora = () => performance.now() / 1000;

/** Anel tracejado no chão: mostra até onde a brincadeira vale. */
export function anel(c: Ctx, x: number, y: number, r: number, cor: string, t: number, a = 0.9, cheio = 0.16) { c.globalAlpha = a * cheio; c.fillStyle = cor; c.beginPath(); c.ellipse(x, y * K, r, r * K, 0, 0, 7); c.fill(); c.globalAlpha = a; c.lineWidth = 9; c.strokeStyle = INK; c.setLineDash([46, 30]); c.lineDashOffset = -t * 60; c.beginPath(); c.ellipse(x, y * K, r, r * K, 0, 0, 7); c.stroke(); c.lineWidth = 5; c.strokeStyle = cor; c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
const arco = (c: Ctx, x: number, y: number, r: number, q: number, cor: string) => { if (q <= 0) return; c.lineCap = 'round'; for (const [w, k] of [[18, INK], [11, cor]] as const) { c.beginPath(); c.ellipse(x, y * K, r, r * K, 0, -1.571, -1.571 + 6.283 * Math.min(1, q)); c.lineWidth = w; c.strokeStyle = k; c.stroke(); } };
/** Balãozinho de fala de quem não é jogador. */
export function balao(c: Ctx, x: number, y: number, texto: string, cor = '#fffdf6', tinta = INK, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); c.font = "860 24px 'Archivo Variable', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(texto).width + 32; c.beginPath(); c.moveTo(-9, -8); c.lineTo(0, 12); c.lineTo(11, -8); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); box(c, -w / 2, -46, w, 42, 20, cor, 4); c.fillStyle = cor; c.beginPath(); c.moveTo(-8, -9); c.lineTo(0, 9); c.lineTo(10, -9); c.fill(); c.fillStyle = tinta; c.fillText(texto, 0, -24); c.restore(); }

export class Eventos {
  w: Snap['W'] | null = null; private visto = new Map<number | string, [number, number, number, number]>(); private nasceu = new Map<number, number>(); private abraco = -99; private efeitos: { tipo: string; x: number; y: number; t0: number }[] = [];
  guarda(s: Snap) {
    this.w = s.W ?? null; cuidaGrupo('b13', !!s.W || !!s.sala || (s.G ?? []).some((g) => g[1] === 'mamae') || (s.L ?? []).some((l) => l[1] === 'paraq'));
    const vivos = new Set<number>(); for (const g of s.G ?? []) { vivos.add(g[0]); if (!this.nasceu.has(g[0])) this.nasceu.set(g[0], agora()); } if (this.nasceu.size > 200) for (const id of this.nasceu.keys()) if (!vivos.has(id)) { this.nasceu.delete(id); this.visto.delete(id); }
  }
  /** Para que lado a coisa anda e o quanto: tirado do próprio movimento na tela. */
  private anda(id: number | string, x: number, y: number, dt: number): [lado: number, pressa: number] { let v = this.visto.get(id); if (!v) this.visto.set(id, (v = [x, y, 1, 0])); if (dt > 0) { const dx = x - v[0], d = Math.hypot(dx, y - v[1]) / dt; if (Math.abs(dx) > 0.4) v[2] = dx < 0 ? -1 : 1; v[3] += (Math.min(500, d) - v[3]) * 0.2; v[0] = x; v[1] = y; } return [v[2], v[3]]; }

  chao(c: Ctx, ve: Ve, t: number, s: Snap, at: Lugar) {
    const w = this.w; if (w?.lugar) { const cor = EVENTOS[w.k]?.cor ?? '#ffd23a';
      if (w.k === 'caixa' && ve(w.x, w.y, RODA + 40)) { const abre = w.t > 0 && w.z <= 0; anel(c, w.x, w.y, RODA, w.est === 1 ? '#ff4a3a' : abre ? '#7be06a' : '#ffd23a', t, 0.95, 0.2); arco(c, w.x, w.y, RODA, w.q, w.est === 1 ? '#ff8a7a' : '#7be06a'); if (w.z > 0 || w.t < 0) { const g = w.t < 0 ? 0.3 : 1 - w.z / 1700; sombra(c, w.x, w.y * K, 90 + 130 * g, 0.2 + 0.3 * g); if (w.t < 0) pinta(c, '13_xis', w.x, w.y * K + 16, 1.7 + Math.sin(t * 5) * 0.1); } }
      else if (w.k === 'chuva' && ve(w.x, w.y, AREA + 40)) anel(c, w.x, w.y, AREA, cor, t, 0.8, 0.1);
      else if (w.k === 'tesouro' && ve(w.x, w.y, TESOURO + 40)) anel(c, w.x, w.y, TESOURO, cor, t, 0.8, 0.06);
      else if (w.k === 'crianca' && w.t > 0) { const g = s.G?.find((q) => q[1] === 'crianca'); if (g) { const [x, y] = at(g[0], 'G', g[2], g[3], 0); if (ve(x, y, AJUDA + 40)) anel(c, x, y, AJUDA, w.est === 2 ? '#ff4a3a' : w.est ? '#7be06a' : '#ffd23a', t, 0.6, 0.12); } } }
    for (const [id, tipo, x0, y0, z0] of s.G ?? []) { const [x, y, z] = at(id, 'G', x0, y0, z0);
      if (tipo.startsWith('peca:')) { if (!ve(x, y, 90)) continue; const boa = BOAS.has(tipo.slice(5)), g = 1 / (1 + z / 420); sombra(c, x, y * K, 66 * (0.5 + g * 0.5), 0.2 + g * 0.24); c.globalAlpha = 0.35 + g * 0.55; c.lineWidth = 4; c.strokeStyle = boa ? '#ffd23a' : '#ffffff'; c.beginPath(); c.ellipse(x, y * K, 34 + z * 0.05, (34 + z * 0.05) * K, 0, 0, 7); c.stroke(); c.globalAlpha = 1; }
      else if (tipo === 'crianca' || tipo === 'mamae' || tipo.startsWith('galinha')) { if (ve(x, y, 120)) sombra(c, x, y * K, tipo === 'mamae' ? 130 : 74, 0.32); }
      else if (tipo.startsWith('cardume')) { if (ve(x, y, 260)) this.agua(c, x, y * K, tipo === 'cardumeouro', t, id); }
      else if (tipo === 'buraco' && ve(x, y, 100)) { const q = Math.min(1, (t - (this.nasceu.get(id) ?? t)) / 0.2); pinta(c, '13_buraco', x, y * K, 0.86 * q); } }
  }

  objetos(poe: Poe, c: Ctx, ve: Ve, t: number, dt: number, s: Snap, at: Lugar) {
    const w = this.w; this.efeitos = this.efeitos.filter((e) => t - e.t0 < (e.tipo === 'tonto' ? 3.4 : 1.5));
    if (w?.lugar && w.k !== 'crianca' && w.k !== 'ladrao' && ve(w.x, w.y, 160, 1500)) poe(w.y - 40, () => this.luz(c, w.x, w.y * K, EVENTOS[w.k]?.cor ?? '#ffd23a', t));
    if (w?.k === 'caixa' && w.t > 0 && ve(w.x, w.y, 260, w.z + 520)) poe(w.y, () => { const y = w.y * K; if (w.z > 0) { const sw = Math.sin(t * 1.9) * 0.09; pinta(c, '13_pano', w.x + sw * 60, y - w.z - 128, 1.15, sw); pinta(c, '13_caixote', w.x, y - w.z, 1.05, sw); } else if (w.est === 2) { for (let i = 0; i < 12; i++) { const a = i * 0.5236 + t * 0.7; c.globalAlpha = 0.34; c.fillStyle = '#ffe27a'; c.beginPath(); c.moveTo(w.x, y - 110); c.lineTo(w.x + Math.cos(a - 0.12) * 190, y - 110 + Math.sin(a - 0.12) * 170); c.lineTo(w.x + Math.cos(a + 0.12) * 190, y - 110 + Math.sin(a + 0.12) * 170); c.fill(); } c.globalAlpha = 1; pinta(c, '13_caixoteab', w.x, y, 1.05); for (let i = 0; i < 4; i++) spark(c, w.x + Math.cos(t * 1.4 + i * 1.57) * 80, y - 160 + Math.sin(t * 2 + i * 1.57) * 40, 9 + Math.sin(t * 6 + i) * 4, '#fff3b0', 2); } else { const f = w.q > 0 && w.est === 0 ? w.q : 0; pinta(c, '13_caixote', w.x + Math.sin(t * 38) * f * 4, y - Math.abs(Math.sin(t * 9)) * f * 7, 1.05, Math.sin(t * 24) * 0.05 * f); } });
    for (const [id, tipo, x0, y0, z0] of s.G ?? []) { const [x, y, z] = at(id, 'G', x0, y0, z0); if (!ve(x, y, 160, z + 260)) continue; const Y = y * K;
      if (tipo === 'crianca') { const [lado, pressa] = this.anda(id, x, y, dt); poe(y, () => this.menino(c, x, Y, lado, pressa, t)); }
      else if (tipo === 'mamae') poe(y, () => { const feliz = !w || w.k !== 'crianca', p = Math.abs(Math.sin(t * (feliz ? 6 : 2.2))) * (feliz ? 14 : 3); pinta(c, Math.sin(t * 5) > 0 || feliz ? '13_mamae_b' : '13_mamae', x, Y - p, 0.92, Math.sin(t * 2.2) * 0.03); if (!feliz) balao(c, x, Y - 222, 'Pãozinho!'); });
      else if (tipo.startsWith('galinha')) { const [lado, pressa] = this.anda(id, x, y, dt), ouro = tipo === 'galinhaouro', corre = pressa > 120; poe(y, () => { const q = pressa > 8 && Math.sin(t * (corre ? 30 : 12) + id) > 0 ? 'b' : 'a', cisca = pressa <= 8 && Math.sin(t * 1.4 + id) > 0.5 ? Math.abs(Math.sin(t * 7)) * 0.22 : 0; c.save(); c.translate(x, Y - (corre ? Math.abs(Math.sin(t * 15 + id)) * 12 : 0)); c.scale(lado, 1); c.rotate(cisca + (corre ? 0.1 : 0)); pinta(c, `5_${tipo}_${q}`, 0, 0, 0.82); c.restore(); if (ouro) for (let i = 0; i < 2; i++) spark(c, x + Math.cos(t * 2 + i * 3.1) * 44, Y - 50 + Math.sin(t * 2.6 + i * 3.1) * 28, 7 + Math.sin(t * 7 + i) * 3, '#fff3b0', 1.8); }); }
      else if (tipo.startsWith('peca:')) poe(z > 40 ? y + 400 : y, () => this.peca(c, tipo.slice(5), x, Y, z, id, t));
      else if (tipo.startsWith('cardume')) poe(y - 60, () => this.peixes(c, x, Y, tipo === 'cardumeouro', t, id));
      else if (tipo === 'preso') poe(y, () => { c.save(); c.translate(x, Y); c.scale(id % 2 ? -1 : 1, 1); pinta(c, Math.sin(t * 1.3 + id) > 0.7 ? '13_lar_c' : '13_lar_a', 0, -Math.abs(Math.sin(t * 2.6 + id)) * 5, 0.66, Math.sin(t * 1.7 + id) * 0.05); c.restore(); this.grade(c, x, Y); if (Math.sin(t * 0.7 + id * 2.1) > 0.55) balao(c, x, Y - 150, ['Foi sem querer!', 'Me solta!', 'Cadê meu doce?'][id % 3], '#fffdf6', INK, 0.72); });
      else if (tipo === 'bauzinho') poe(y, () => { const q = Math.min(1, (t - (this.nasceu.get(id) ?? t)) / 0.28); pinta(c, '13_bauzinho', x, Y, 0.95 * (q < 1 ? q * (2.4 - 1.4 * q) : 1)); spark(c, x + 40, Y - 90, 8 + Math.sin(t * 6) * 4, '#fff3b0', 2); }); }
    for (const e of this.efeitos) { const q = t - e.t0, Y = e.y * K; if (!ve(e.x, e.y, 200, 300)) continue;
      if (e.tipo === 'minhoca') poe(e.y + 3, () => { const h = q < 0.2 ? q / 0.2 : q > 1.2 ? Math.max(0, 1 - (q - 1.2) / 0.3) : 1; c.save(); c.beginPath(); c.rect(e.x - 80, Y - 200, 160, 196); c.clip(); pinta(c, '13_minhoca', e.x, Y + (1 - h) * 90, 1, Math.sin(t * 9) * 0.16); c.restore(); });
      else if (e.tipo === 'tonto') poe(e.y, () => { const pulo = q < 0.5 ? Math.sin((q / 0.5) * 3.1416) * 90 : 0; c.globalAlpha = q > 2.9 ? Math.max(0, 1 - (q - 2.9) / 0.5) : 1; sombra(c, e.x, Y, 130, 0.3); c.save(); c.translate(e.x, Y - pulo); c.rotate(Math.sin(t * 5) * 0.08); pinta(c, '13_lar_c', 0, 0, 0.94); c.restore(); for (let i = 0; i < 4; i++) star(c, e.x + 20 + Math.cos(t * 5 + i * 1.57) * 52, Y - 176 - pulo + Math.sin(t * 5 + i * 1.57) * 13, 11, '#ffd23a', 5, 0.5, 3); c.globalAlpha = 1; }); }
  }
  /** Cardume: água borbulhando e o círculo que mostra onde jogar a linha. O dourado chama de longe. */
  private agua(c: Ctx, x: number, Y: number, ouro: boolean, t: number, id: number) {
    const cor = ouro ? '#ffd23a' : '#ffffff', r = ouro ? 168 : 132; for (let i = 0; i < 3; i++) { const q = (t * 0.45 + i / 3) % 1; c.globalAlpha = (1 - q) * (ouro ? 0.95 : 0.75); c.lineWidth = 6; c.strokeStyle = cor; c.beginPath(); c.ellipse(x, Y, r * (0.3 + q * 0.7), r * (0.3 + q * 0.7) * K * 0.6, 0, 0, 7); c.stroke(); }
    c.globalAlpha = ouro ? 0.3 : 0.16; c.fillStyle = cor; c.beginPath(); c.ellipse(x, Y, r, r * K * 0.6, 0, 0, 7); c.fill();
    // sombras dos peixes rodando debaixo da água
    c.globalAlpha = 0.45; for (let i = 0; i < 5; i++) { const a = t * (i % 2 ? 0.9 : -0.75) + i * 1.257 + id, R = r * (0.34 + (i % 3) * 0.17), px = x + Math.cos(a) * R, py = Y + Math.sin(a) * R * 0.5, d = a + (i % 2 ? 1.571 : -1.571); c.save(); c.translate(px, py); c.scale(1, 0.55); c.rotate(d); c.fillStyle = ouro ? '#b87a10' : '#0f5f78'; c.beginPath(); c.ellipse(0, 0, 24, 9, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(-20, 0); c.lineTo(-36, -9); c.lineTo(-36, 9); c.closePath(); c.fill(); c.restore(); }
    c.globalAlpha = 1;
  }
  /** Peixes que pulam para fora da água, um depois do outro. */
  private peixes(c: Ctx, x: number, Y: number, ouro: boolean, t: number, id: number) {
    for (let i = 0; i < (ouro ? 4 : 3); i++) { const T = 1.9, q = ((t + i * 0.63 + (id % 7) * 0.3) % T) / T; if (q > 0.46) continue; const k = q / 0.46, lado = i % 2 ? -1 : 1, px = x + (i - 1) * 44 + lado * (k - 0.5) * 92, py = Y - Math.sin(k * 3.1416) * (ouro ? 128 : 96); if (k < 0.16 || k > 0.84) for (let g = -1; g < 2; g++) ell(c, px + g * 15, Y - 9 - (1 - Math.abs(g)) * 13, 6, 8, '#d9f6ff', 2.6); peixinho(c, px, py, lado, (k - 0.5) * 2.1, ouro ? 1.25 : 1, ouro ? ['#ffc52f', '#ffe68a', '#e8902a'] : ([['#ff8a5a', '#ffd0b0', '#e2552e'], ['#5fb6ff', '#cfe9ff', '#2f7fd8'], ['#7ad06a', '#d6f5c0', '#3f9a4a']] as const)[(i + id) % 3]); }
    if (ouro) for (let i = 0; i < 4; i++) spark(c, x + Math.cos(t * 1.5 + i * 1.57) * 120, Y - 50 + Math.sin(t * 2.1 + i * 1.57) * 40, 10 + Math.sin(t * 6 + i) * 4, '#fff3b0', 2);
  }
  /** Grade na frente de quem está preso. */
  private grade(c: Ctx, x: number, Y: number) { c.lineCap = 'round'; for (const [w, cor] of [[10, INK], [5.5, '#b9c6d8']] as const) { c.lineWidth = w; c.strokeStyle = cor; for (let i = -1; i < 2; i++) { c.beginPath(); c.moveTo(x + i * 24, Y + 8); c.lineTo(x + i * 24, Y - 104); c.stroke(); } } }
  /** Coluna de luz: mostra de longe onde o acontecimento está. */
  private luz(c: Ctx, x: number, y: number, cor: string, t: number) { const g = c.createLinearGradient(0, y, 0, y - 1400); g.addColorStop(0, cor); g.addColorStop(0.55, cor); g.addColorStop(1, 'rgba(255,255,255,0)'); for (const [l, a] of [[92, 0.12], [54, 0.16], [22, 0.3]] as const) { const w = l * (1 + Math.sin(t * 2.4 + l) * 0.08); c.globalAlpha = a; c.fillStyle = l === 22 ? '#fffbe6' : g; if (l === 22) { const h = c.createLinearGradient(0, y, 0, y - 1400); h.addColorStop(0, '#fffbe6'); h.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = h; } c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + w * 0.5, x + w, y); c.lineTo(x + w * 1.25, y - 1400); c.lineTo(x - w * 1.25, y - 1400); c.fill(); } c.globalAlpha = 1; for (let i = 0; i < 7; i++) { const q = (t * 0.28 + i / 7) % 1; spark(c, x + Math.sin(i * 2.6 + t) * 62, y - q * 760, 9 * (1 - q), '#fffbe6', 1.8); } }
  private menino(c: Ctx, x: number, Y: number, lado: number, pressa: number, t: number) {
    const w = this.w, meu = w?.k === 'crianca' ? w : null, feliz = !meu, est = meu ? (meu.t < 0 ? 0 : meu.est) : 1;
    if (feliz) { pinta(c, '13_pao_d', x, Y - Math.abs(Math.sin(t * 7)) * 26, 1); if (t - this.abraco < 5) for (let i = 0; i < 3; i++) { const q = (t * 0.7 + i / 3) % 1; c.globalAlpha = 1 - q; coracao(c, x + Math.sin(i * 2.4 + t) * 44, Y - 120 - q * 90, 13 + i * 3); } c.globalAlpha = 1; return; }
    if (est === 1 && pressa > 20) { c.save(); c.translate(x, Y - Math.abs(Math.sin(t * 9)) * 8); c.scale(lado, 1); pinta(c, Math.sin(t * 9) > 0 ? '13_pao_a' : '13_pao_b', 0, 0, 1, Math.sin(t * 9) * 0.05); c.restore(); return; }
    if (est === 1) { pinta(c, '13_pao_a', x, Y, 1, Math.sin(t * 2) * 0.03); return; }
    pinta(c, '13_pao_c', x + (est === 2 ? Math.sin(t * 40) * 3 : 0), Y, est === 2 ? 0.94 : 1, Math.sin(t * 3) * 0.04); for (const q of [-1, 1]) { const k = (t * 1.5 + (q > 0 ? 0.5 : 0)) % 1; c.globalAlpha = 1 - k; ell(c, x + q * (30 + k * 34), Y - 66 - Math.sin(k * 3.1416) * 26, 6, 8, '#7ad0ff', 2.4); } c.globalAlpha = 1; balao(c, x, Y - 142, est === 2 ? 'Socorro!' : Math.sin(t * 1.1) > 0 ? 'Mamãe!' : 'Buááá!', est === 2 ? '#ff5a4e' : '#fffdf6', est === 2 ? '#ffffff' : INK, 0.92);
  }
  private peca(c: Ctx, id: string, x: number, y: number, z: number, n: number, t: number) { const boa = BOAS.has(id), sw = z > 0 ? Math.sin(t * 1.8 + n) * 0.2 : 0, Y = y - z - (z > 0 ? 30 : 34 + Math.sin(t * 4 + n) * 6); if (z > 0) pinta(c, '13_pano', x + sw * 20, Y - 18, 0.36, sw); if (boa) { c.globalAlpha = 0.5 + Math.sin(t * 6 + n) * 0.2; ell(c, x, Y, 36, 36, '#ffe27a', 0); c.globalAlpha = 1; } ell(c, x, Y, 27, 27, boa ? '#fff3c0' : '#fbf6ea', 4); c.save(); c.translate(x, Y); c.scale(0.84, 0.84); parts[id]?.(c, 0); c.restore(); if (boa) star(c, x + 22, Y - 22, 10, '#ffd23a', 5, 0.5, 3); }
  /** O Larápio usa as próprias folhas de desenho; vem com 0,0 nos pés. */
  larapio(c: Ctx, lado: number, mv: number, t: number, bravo: boolean) { const p = mv > 0.1 ? Math.abs(Math.sin(t * 11)) * 12 : 0; c.save(); c.translate(0, -p); c.scale(lado, 1); c.rotate(mv > 0.1 ? 0.05 : 0); pinta(c, bravo ? '13_lar_c' : mv > 0.1 && Math.sin(t * 11) > 0 ? '13_lar_b' : '13_lar_a', 0, 0, 0.94); c.restore(); }
  /** Selo do acontecimento bem acima dele. */
  selo(c: Ctx, mx: number, my: number, t: number, icone: (c: Ctx, k: string, x: number, y: number, s: number) => void) { const w = this.w; if (!w?.lugar || w.k === 'crianca' && w.est === 1) return; const d = Math.hypot(w.x - mx, w.y - my); if (d > 2400 || d < (w.k === 'pescaria' ? 200 : 520) && w.t > 0) return; const alto = w.k === 'ladrao' ? 250 : w.k === 'crianca' ? 240 : w.k === 'caixa' ? 330 : 260, Y = w.y * K - alto + Math.sin(t * 3) * 10, cor = EVENTOS[w.k].cor, s = 1.2 + Math.sin(t * 5) * 0.05; c.save(); c.translate(w.x, Y); c.scale(s, s); c.beginPath(); c.moveTo(-15, 28); c.lineTo(0, 54); c.lineTo(15, 28); c.closePath(); c.fillStyle = INK; c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.fillStyle = cor; c.fill(); ell(c, 0, 0, 40, 40, cor, 4.5); ell(c, 0, 0, 32, 32, '#fffaf0', 0); c.beginPath(); c.arc(0, 0, 32, 0, 7); c.clip(); icone(c, w.k, 0, 0, 0.92); c.restore(); }
  tonto(x: number, y: number) { this.efeitos.push({ tipo: 'tonto', x, y, t0: agora() }); }
  minhoca(x: number, y: number) { this.efeitos.push({ tipo: 'minhoca', x, y, t0: agora() }); }
  abracou() { this.abraco = agora(); }
  /** Quem carrega galinha, cava ou desce de paraquedas. */
  atras(c: Ctx, m: string, t: number) { if (m === 'paraq') pinta(c, '13_pano', 0, -84, 0.98, Math.sin(t * 1.7) * 0.07); }
  frente(c: Ctx, p: P, m: string, t: number, lado: number, anda: number, pulo: number) {
    if (m === 'galinha' || m === 'galinhaouro') { c.save(); c.translate(0, -112 - anda); c.scale(lado, 1); c.rotate(Math.sin(t * 19) * 0.12); pinta(c, `5_${m}_${Math.sin(t * 22) > 0 ? 'a' : 'b'}`, 0, 0, 0.74 * pulo); c.restore(); for (let i = 0; i < 2; i++) { const k = (t * 0.9 + i / 2) % 1; c.globalAlpha = 1 - k; c.save(); c.translate(Math.sin(k * 5 + i * 3) * 34, -130 + k * 80); c.rotate(k * 5 + i); ell(c, 0, 0, 9, 4, m === 'galinha' ? '#ffffff' : '#ffd23a', 2); c.restore(); } c.globalAlpha = 1; }
    else if (m === 'cava') { const k = (t * 2.6 + p[8]) % 1, a = k < 0.4 ? k / 0.4 : 1 - (k - 0.4) / 0.6; c.save(); c.translate(lado * 34, 2 - a * 16); c.rotate(lado * (0.22 + a * 0.4)); pinta(c, '13_pa', 0, 0, 0.92); c.restore(); for (let i = 0; i < 4; i++) { const q = (k + i * 0.11) % 1; ell(c, lado * (38 + q * 40 + i * 5), 2 - Math.sin(q * 3.1416) * 62, 8 - q * 4, 7 - q * 4, i % 2 ? '#8a5a34' : '#b07a48', 2.6); } }
  }
}
/** Peixe de desenho animado: corpo, barriga clara, rabo e olho grande. */
function peixinho(c: Ctx, x: number, y: number, lado: number, gira: number, s: number, [cor, claro, escuro]: readonly string[]) { c.save(); c.translate(x, y); c.scale(lado * s, s); c.rotate(gira); c.lineJoin = 'round'; c.lineWidth = 4.5; c.strokeStyle = INK; c.beginPath(); c.moveTo(-22, 0); c.lineTo(-42, -15); c.quadraticCurveTo(-35, 0, -42, 15); c.closePath(); c.fillStyle = escuro; c.fill(); c.stroke(); c.beginPath(); c.moveTo(-6, -15); c.quadraticCurveTo(2, -29, 13, -14); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.ellipse(0, 0, 28, 17, 0, 0, 7); c.fillStyle = cor; c.fill(); c.stroke(); c.beginPath(); c.ellipse(1, 7, 20, 7.500, 0, 0, 7); c.fillStyle = claro; c.fill(); c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.ellipse(-3, -9, 11, 3, -0.15, 0, 7); c.fill(); ell(c, 14, -4, 6.5, 6.5, '#ffffff', 2.4); ell(c, 15.5, -3.5, 2.8, 2.8, INK, 0); c.restore(); }
export function coracao(c: Ctx, x: number, y: number, r: number) { c.save(); c.translate(x, y); c.scale(r / 16, r / 16); c.beginPath(); c.moveTo(0, 14); c.bezierCurveTo(-24, -4, -12, -20, 0, -8); c.bezierCurveTo(12, -20, 24, -4, 0, 14); c.closePath(); c.fillStyle = '#ff5a7a'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.restore(); }

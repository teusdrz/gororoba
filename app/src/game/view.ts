import { city, enemyBy, isRanged, routeOf, weaponBy, type House, MESTRE, nivelDe, prestigioDe } from '../core';
import { CORES, emblemaNome } from '../art/prestigio';
import { Rastros } from './rastros';
import type { E, P, Session, Snap } from '../net/session';
import { C, Ctx, INK, begin, box, ell, ink, poly, spark, star, svg, tone } from '../art/pen';
import { K, mix, put, setRes, sprite } from '../art/paint';
import { regionAt, SOIL } from '../art/ground';
import { drawHero, parseLook, type Look } from '../art/hero';
import { drawFoe } from '../art/foes';
import { adiantar, foeId, inimigosComuns } from '../art/bonecos';
import { morteTempo, pintaMorte } from '../art/mortes';
import { chavePoder, poder } from '../art/poderes';
import { drawNpc, drawSurvivor } from '../art/npc';
import { chest, coin, food, parts } from '../art/items';
import { weapons } from '../art/arms';
import { attackOf, paintAttack, paintFlight, type Fx as Strike, type Place } from '../art/attacks';
import { sound } from '../audio/audio';
import { Floor, boiando, drawStill, isTall, stillShadow, tamanho, visible, water, type Still } from './scene';
import { cuidaFolhas, marcas, sombra, vive } from '../art/vila';
import { cabos, chaoVivo, noAr } from './vida';
import { Festa } from './festa';
import { Fx, up } from './fx';
import { Golpes } from './golpes';
import { Magias } from './magias';
import { posar } from './palco';
import { alfinete, CORES_BONDE, TINTA_BONDE, ICONE_PEGADAS, ICONE_POMBA } from './bonde';
import { aura } from '../art/magia-base';
import { obj, pedirObjetos } from '../art/efeitos';
import { GELO, SAPO, selar } from '../art/selos';
import { TERR_CELL, TERR_COLORS, TERR_BORDER } from './territory';

export const DAY = 3 * 3600_000;
const CH = 0.86; // tamanho dos personagens no mundo
const POMBA = typeof Path2D === 'undefined' ? null! : new Path2D(ICONE_POMBA), PEGADAS = typeof Path2D === 'undefined' ? null! : new Path2D(ICONE_PEGADAS);
const TALHERES = typeof Path2D === 'undefined' ? null! : new Path2D('M3.500 20.500 12.500 11.500M12.500 11.500C13 7.500 16 4 20.500 3.500 20 8 16.500 11 12.500 11.500M20.500 20.500 9.500 9.500M9.500 9.500C6.500 10 4 8 3.500 5M9.500 9.500C10 6.500 8 4 5 3.500M4.200 4.200 7 7');
const SPLAT: Record<string, string> = { zumbi: '#86c95f', apressado: '#dd8544', bujao: '#a893d6', coxinha: '#d98a33', pastel: '#e6bb52', brigadeiro: '#5f3018', milho: '#f2cf66', bule: '#4d95b8', gelatina: '#62bfae', gelatininha: '#62bfae', jaca: '#a3bf4a', olhudo: '#eeb334' };
export const EMOTES = ['', 'Bora!', 'Socorro!', 'Valeu!', 'Vem cá!', 'Haha!', 'Cuidado!', 'Eita!', 'Tô com fome'];

/** 0 = dia, 1 = noite, com dez minutos de transição. */
/** O Beco do Cofre é sempre de madrugada; as outras salas, sempre de dia. */
const HORA: Record<string, number> = { ladrao: 0.82 };
export function nightness(now: number) { const p = (now % (2 * DAY)) / DAY; const m = 10 / 180; if (p < m / 2) return 0.5 - p / m; if (p < 1 - m / 2) return 0; if (p < 1 + m / 2) return (p - 1 + m / 2) / m; if (p < 2 - m / 2) return 1; return 1 - (p - 2 + m / 2) / m; }

/** Movimento suavizado de cada personagem: virar, começar e parar de andar nunca é seco. */
interface Motion { x: number; y: number; z: number; turn: number; dir: number; mv: number; ph: number; up: boolean; still: number; attacks: number; at: number; dur: number; dust: number; seen: number; front: number; sq: number; born: number; guarda: number; selo: number; seloEm: number }
interface Corpse { id: string; x: number; y: number; z: number; t: number; dir: number; skin: number; k: number; eid: number; filme: boolean; bomba: boolean; life: number; burst: number; boss: boolean; fly: boolean }
interface Item { y: number; draw: () => void }
interface Blow { at: Place; list: Strike[]; t: number; life: number }
interface Flying { x: number; y: number; a: number; past: number[]; t0: number; seen: number; w: string; kind: string }
const GRAND: Record<string, number> = { common: 0.95, rare: 1.08, epic: 1.24, legendary: 1.45 };

export class GameView {
  private c: Ctx; private w = 0; private h = 0; private s = 1; private dpr = 1; private cap = 2; private raf = 0;
  private snaps: { at: number; s: Snap }[] = []; private camX = 0; private camY = 0; private camReady = false; private ahead = [0, 0];
  private looks = new Map<string, Look>(); private motion = new Map<string, Motion>(); private corpses: Corpse[] = []; private floor = new Floor(); private roofA = new Map<number, number>();
  private pointer: { x: number; y: number; t: number; x0: number; y0: number; id: number; sent: number; done: boolean; quem: string | null; dir: boolean } | null = null;
  private trail: number[] = []; private trailKey = ''; private trailAt = 0; private vig: HTMLCanvasElement | null = null; private glow: HTMLCanvasElement | null = null; private grain: HTMLCanvasElement | null = null; private shadowGrad: HTMLCanvasElement | null = null;
  private keys = new Set<string>(); private keySent = 0;
  private stick: { x: number; y: number } | null = null; private stickSent = 0; private stickHold = 0;
  fx = new Fx(); snap: Snap | null = null; running = false; private last = 0; private coinRun = 0; private coinAt = 0; private heavy = 0; private light = 0;
  /** Quem está falando pelo microfone agora. */
  falando: (id: string) => boolean = () => false;
  /** Segurou o dedo em alguém, tocou no nome ou clicou com o botão direito. */
  onPessoa: (id: string) => void = () => {};
  onNpc: (id: string) => void = () => {}; onEvent: (e: (string | number)[]) => void = () => {}; onHud: (s: Snap, night: number) => void = () => {};
  /** Tocou em quem está protegido: abre a roda de escolhas em vez de bater. */
  onAmigo: (id: string) => void = () => {}; onToque: () => void = () => {};
  onInput: (kind: 'move' | 'attack' | 'head' | 'dash') => void = () => {};
  private blows: Blow[] = []; private flying = new Map<number | string, Flying>(); private blowSeed = 1; private golpes = new Golpes(); private magias = new Magias(); private rastros = new Rastros(); readonly festa = new Festa(); private vistos = new Set<string>();
  frames = 0; slow = 0; cost = 0;
  /** Destino do tutorial: vale mais que o da missão. */
  hint: [number, number, number] | null = null;
  /** Lugar que a pessoa marcou no mapa: a trilha leva até lá e some na chegada. */
  marco: [number, number, number] | null = null;

  constructor(private cv: HTMLCanvasElement, public session: Session) {
    this.c = cv.getContext('2d', { alpha: false })!;
    // Som e tremida de poder dos outros só chegam se for perto.
    const perto = (x: number, y: number) => Math.hypot(x - this.camX, y - this.camY); this.magias.toca = (id, x, y) => { const d = perto(x, y); if (d < 1000) sound.poder(id, 1 - d / 1100); }; this.magias.treme = (k, x, y) => { const d = perto(x, y); if (d < 800) this.fx.shake = Math.min(16, this.fx.shake + k * (1 - d / 900)); };
    this.resize = this.resize.bind(this); addEventListener('resize', this.resize); this.resize();
    cv.addEventListener('pointerdown', this.down); cv.addEventListener('pointermove', this.move); cv.addEventListener('pointerup', this.up); cv.addEventListener('pointercancel', this.cancel);
    addEventListener('keydown', this.keyDown); addEventListener('keyup', this.keyUp);
  }
  destroy() { this.running = false; tone.shadow = 1; cancelAnimationFrame(this.raf); removeEventListener('resize', this.resize); removeEventListener('keydown', this.keyDown); removeEventListener('keyup', this.keyUp); this.cv.removeEventListener('pointerdown', this.down); this.cv.removeEventListener('pointermove', this.move); this.cv.removeEventListener('pointerup', this.up); this.cv.removeEventListener('pointercancel', this.cancel); this.keys.clear(); }
  start() { if (this.running) return; this.running = true; this.last = performance.now(); this.raf = requestAnimationFrame(this.frame); }
  pause() { this.running = false; this.stick = null; tone.shadow = 1; cancelAnimationFrame(this.raf); }
  resize() {
    const r = this.cv.getBoundingClientRect(); this.w = Math.max(200, r.width); this.h = Math.max(200, r.height); this.dpr = Math.min(this.cap, devicePixelRatio || 1);
    this.cv.width = Math.round(this.w * this.dpr); this.cv.height = Math.round(this.h * this.dpr);
    this.s = Math.max(this.w / 1750, Math.min(this.w / 800, this.h / 1040)); setRes(this.s * this.dpr); this.vig = null;
  }
  push(s: Snap) { if (this.marco) { const eu = s.P.find((p) => p[0] === s.me.id); if (eu && Math.hypot(eu[2] - this.marco[0], eu[3] - this.marco[1]) < 330) this.marco = null; } if (this.hint) s.me.goal = this.hint; else if (this.marco && !s.me.festa) s.me.goal = this.marco; this.snap = s; this.festa.guarda(s); this.snaps.push({ at: performance.now(), s }); if (this.snaps.length > 8) this.snaps.shift(); for (const e of s.ev) this.event(e, s); this.golpes.confere(s); this.prepara(s); }
  /** Vai buscando os bonecos antes de eles aparecerem: primeiro quem é comum, depois os chefões que estão no mapa. */
  private prepara(s: Snap) { const ids: string[] = []; if (!this.vistos.size) { pedirObjetos(); this.vistos.add('*'); ids.push(...inimigosComuns); } const eu = s.P.find((p) => p[0] === s.me.id); for (const q of s.X) { const id = foeId(q[2], 0); if (id && eu && !this.vistos.has(id) && Math.hypot(q[0] - eu[2], q[1] - eu[3]) < 5000) { this.vistos.add(id); ids.unshift(id); } } if (ids.length) void adiantar(ids); }

  // ---------- eventos do servidor viram som, partícula e texto ----------
  private event(e: (string | number)[], s: Snap) {
    const me = s.me.id, fx = this.fx; const n = (i: number) => e[i] as number, who = (id: unknown) => s.P.find((q) => q[0] === id);
    switch (e[0]) {
      case 'hit': { const f = n(3), head = (f & 1) > 0, crit = (f & 2) > 0, burn = (f & 4) > 0, block = (f & 8) > 0; const y = up(n(5), n(6)); if (!burn) { fx.pow(n(4), y - 10, head && !block); sound.sfx(block ? 'clang' : head ? 'head' : n(7) ? 'zombie-hit' : 'hit'); } fx.text(n(4), y + 16, head && !block ? `${n(2)}!` : String(n(2)), block ? '#c4ccd8' : burn ? '#f0a05a' : head ? '#f6d04a' : crit ? '#f09ac0' : '#fff', head || crit ? 33 : burn || block ? 19 : 24); if (head && !block) fx.shake = Math.min(7, fx.shake + 2.5); break; }
      case 'die': {
        const eid = n(1), id = e[2] as string, k = enemyBy.get(id), boss = !!k?.boss; if (id === 'larapio') break; const live = this.snaps.map((q) => q.s.E.find((f) => f[0] === eid)).find(Boolean), skin = live?.[9] ?? 0, m = this.motion.get('E' + eid);
        const film = morteTempo(id, skin), bomba = this.golpes.morre(eid);
        // A animação começa onde o inimigo estava desenhado, virado para o mesmo lado.
        const q: Corpse = { id, x: m?.x ?? n(3), y: m?.y ?? n(4), z: m?.z ?? n(5), t: 0, dir: m ? (m.turn < 0 ? -1 : 1) : Math.random() < 0.5 ? 1 : -1, skin, k: Number(e[7]) > 1.3 ? 1.35 : 1, eid, filme: !!film, bomba, life: bomba ? 0.3 : film?.life ?? 0.42, burst: bomba ? -1 : film?.burst ?? 0, boss, fly: !!k?.fly };
        if (n(8)) sound.sfx('zombie-die'); if (!film && !bomba) { fx.splat(q.x, up(q.y, q.z) + 40, SPLAT[id] ?? '#c4434c', boss ? 32 : 10, boss ? 2.2 : 1); this.burst(q, !n(8)); q.burst = -1; }
        this.corpses.push(q); if (this.corpses.length > 24) this.corpses.shift(); break;
      }
      case 'atk': {
        const w = weaponBy.get(e[2] as string), p = who(e[1]); if (!p || !w) break; const m = this.motion.get('P' + p[0]); const hx = p[2], hy = up(p[3], p[4]) + 46; const tx = n(3), ty = up(n(4), n(5)); if (m && Math.abs(tx - hx) > 6) m.dir = tx > hx ? 1 : -1; if (m) { m.up = n(4) < p[3] - Math.abs(tx - hx) * 1.4; m.still = 0; }
        sound.sfx(w.kind === 'melee' || w.kind === 'spin' ? 'swing' : 'shoot');
        const far = Math.hypot(tx - hx, ty - hy) || 1, reach = w.kind === 'melee' || w.kind === 'spin' ? far : Math.min(far, w.range), at: Place = { hx, hy: -hy, tx: hx + ((tx - hx) / far) * reach, ty: -(hy + ((ty - hy) / far) * reach), fx: p[2], fy: -up(p[3], p[4]), range: w.range, aoe: Math.max(90, w.aoe), round: w.kind === 'spin', size: GRAND[w.rarity] ?? 1, seed: this.blowSeed++, art: (q) => weapons[w.id]?.(q, 0) };
        this.strike(at, attackOf(w.id).hit, w.rarity === 'legendary'); if (w.rarity === 'legendary' && e[1] === me) fx.shake = Math.min(6, fx.shake + 2.5); break; }
      case 'zap': fx.zap(n(1), up(n(2), n(3)), n(4), up(n(5), n(6))); sound.sfx('zap'); break;
      case 'wind': { const d = this.golpes.comeca(n(1), s, n(2), n(3), String(e[4] ?? '')), m = this.motion.get('E' + e[1]); if (d && m) { m.dir = d; m.up = false; } break; }
      case 'bite': { const g = this.golpes.bate(n(1)); if (g) { fx.text(g.x, g.y + 70, g.diz, g.cor, 36); fx.shake = Math.min(9, fx.shake + 4); } break; }
      case 'quake': { const Y = n(3) * K - n(4), g = this.golpes.abala(e[6] as string, n(2), Y, n(5)); if (g) fx.text(n(2), -Y + 330, g.diz, g.cor, 40); fx.shake = Math.min(16, fx.shake + 11); sound.sfx('boom'); break; }
      case 'guard': { const q = s.E.find((f) => f[0] === e[1]); if (q) fx.text(q[2], up(q[3], q[4]) + (enemyBy.get(q[1])?.h ?? 200) * 0.95, 'DEFESA!', '#dfe5f0', 34); sound.sfx('clang'); break; }
      case 'hop': { const q = s.E.find((f) => f[0] === e[1]); if (q) fx.text(q[2], up(q[3], q[4]) + (enemyBy.get(q[1])?.h ?? 200) * 0.9, 'ERROU!', '#9fe0c8', 32); sound.sfx('dodge'); break; }
      case 'puff': fx.splat(n(1), up(n(2)) + 40, '#b9d850', 8, 1.2); break;
      case 'boom': if ((e[5] === 'fire' && this.golpes.explode(n(1), n(2))) || [...this.flying.values()].some((q) => (q.kind === 'lob' || q.kind === 'elob') && Math.hypot(q.x - n(1), q.y + up(n(2), n(3))) < 260)) fx.shake = Math.min(12, fx.shake + n(4) / 24); else fx.boom(n(1), up(n(2), n(3)) + 20, n(4), e[5] as string); sound.sfx('boom'); break;
      case 'aim': fx.aim(n(1), up(n(2), n(3)), n(4), n(5)); break;
      case 'crack': fx.stars(n(1), up(n(2), n(3)), 6, ['#aab2c4', '#8b94a8']); fx.text(n(1), up(n(2), n(3)) + 20, 'QUEBROU!', '#dfe5f0', 26); sound.sfx('clang'); break;
      case 'got': { if (e[1] === 'coin') { const t = performance.now(); this.coinRun = t - this.coinAt < 500 ? this.coinRun + 1 : 0; this.coinAt = t; sound.sfx('coin', this.coinRun); } else sound.sfx(e[1] as string); fx.fly(n(3), up(n(4), n(5)) + 40, e[1] as string, String(e[2])); break; }
      case 'coin': fx.fly(n(2), up(n(3), n(4)) + 30, 'coin', String(n(1))); sound.sfx('coin'); break;
      case 'chest': fx.stars(n(2), up(n(3), n(4)) + 50, 6); sound.sfx('chest'); break;
      case 'ouch': fx.text(n(3), up(n(4), n(5)), `-${n(2)}`, '#f0625c', 27); if (e[1] === me) { fx.shake = Math.min(11, fx.shake + 6); sound.sfx('ouch'); } break;
      case 'dodge': fx.text(n(2), up(n(3), n(4)) + 80, 'LISO!', '#9fe0c8', 29); fx.stars(n(2), up(n(3), n(4)) + 40, 6); sound.sfx('dodge'); break;
      case 'conquest': { const p = who(e[1]); if (p) { const y = up(p[3], p[4]); fx.wave(p[2], y, 300, '#f6d04a'); fx.stars(p[2], y + 60, 14); fx.text(p[2], y + 120, 'TERRITÓRIO!', '#f6d04a', 34); } if (e[1] === me) sound.sfx('mission'); break; }
      case 'duelou': { const y = up(n(4), n(5)); fx.wave(n(3), y, 230, '#ffc52f'); fx.stars(n(3), y + 70, 20); if (e[1] !== me && e[2] !== me) fx.text(n(3), y + 190, 'VENCEU!', '#ffc52f', 40); break; }
      case 'toca': { const y = up(n(4), n(5)), agora = performance.now(); for (const [id, o] of [[e[1], e[2]], [e[2], e[1]]]) { const a = who(id), b = who(o), mo = this.motion.get('P' + id); this.palmas.set(String(id), agora); if (a && b && mo) { mo.dir = b[2] < a[2] ? -1 : 1; mo.up = false; } }
        setTimeout(() => { fx.wave(n(3), y + 78, 90, '#ffe08a'); fx.stars(n(3), y + 88, 12); fx.text(n(3), y + 178, 'TOCA AQUI!', '#ffc52f', 30); if (Math.hypot(n(3) - this.camX, n(4) * K - this.camY) < 1000) sound.festa('palma'); }, 190); break; }
      case 'dash': sound.sfx('dash'); break;
      case 'level': { const p = who(e[1]); if (p) { const y = up(p[3], p[4]); fx.stars(p[2], y + 70, 16); fx.wave(p[2], y, 170, '#f6d04a'); if (nivelDe(n(2)) > 1 || !prestigioDe(n(2))) fx.text(p[2], y + 140, 'NÍVEL ' + nivelDe(n(2)), '#f6d04a', 38); } if (e[1] === me) sound.sfx('level'); break; }
      case 'prest': { const p = who(e[1]); if (p) { const y = up(p[3], p[4]), cor = CORES[n(2) - 1] ?? '#f6d04a'; fx.stars(p[2], y + 80, 30); for (const r of [180, 300, 430]) fx.wave(p[2], y, r, cor); fx.text(p[2], y + 190, n(2) >= MESTRE ? 'MESTRE GOROROBA!' : `PRESTÍGIO ${n(2)}!`, cor, 52); fx.shake = Math.min(12, fx.shake + 8); } if (e[1] !== me) sound.sfx('prestigio'); break; }
      case 'down': sound.sfx('down'); break;
      case 'revive': { const p = who(e[1]); if (p) fx.stars(p[2], up(p[3], p[4]) + 60, 12); sound.sfx('revive'); break; }
      case 'trip': { const p = who(e[1]); if (p) fx.wave(p[2], up(p[3], p[4]), 130, '#fff'); if (e[1] === me) this.camReady = false; break; }
      case 'saved': fx.stars(n(2), up(n(3), n(4)) + 60, 12); fx.text(n(2), up(n(3), n(4)) + 110, 'SALVO!', '#9fe0c8', 33); sound.sfx('revive'); break;
      case 'follow': sound.sfx('part'); break;
      case 'power': { const p = who(e[1]), m = this.magias.lanca(String(e[1]), String(e[2]), n(7) || 1, n(3), n(4), n(5), n(6), n(8) ?? n(3), n(9) ?? n(4), p?.[10] ?? ''), mo = this.motion.get('P' + e[1]); if (mo && Math.abs(Math.cos(n(6))) > 0.1) { mo.dir = Math.cos(n(6)) < 0 ? -1 : 1; mo.up = false; } if (m) fx.text(n(3), up(n(4), n(5)) + 150, m.diz, m.cor, 36); else { sound.sfx('power'); fx.stars(n(3), up(n(4), n(5)) + 60, 10); } break; }
      case 'festa': this.festa.acontece(e, fx, (id, x, y, v = 1) => { const d = Math.hypot(x - this.camX, y * K - this.camY); if (d < 1400) sound.festa(id, v * (1 - d / 1500)); }, me); break;
      case 'cai': this.magias.cai(String(e[1]), String(e[2]), n(3), n(4), n(5), n(6), n(7), n(8), n(9), who(e[1])?.[10] ?? ''); break;
    }
    this.onEvent(e);
  }

  // ---------- toque: um dedo faz tudo ----------
  /** Tela para mundo projetado: X é o x do mundo; Y já vem achatado pela câmera. */
  private at2(px: number, py: number) {
    return { X: (px - this.w / 2) / this.s + this.camX, Y: (py - this.mid()) / this.s + this.camY };
  }
  private mid() { return this.h * 0.53; }
  private down = (e: PointerEvent) => {
    if (this.pointer) return; sound.unlock();
    this.cv.setPointerCapture(e.pointerId); const r = this.cv.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top; this.pointer = { x, y, x0: x, y0: y, t: performance.now(), id: e.pointerId, sent: 0, done: false, quem: this.pessoa(x, y), dir: e.button === 2 };
  };
  private move = (e: PointerEvent) => {
    const p = this.pointer; if (!p || p.id !== e.pointerId) return;
    const r = this.cv.getBoundingClientRect(); const nx = e.clientX - r.left, ny = e.clientY - r.top;
    p.x = nx; p.y = ny; const dx = p.x - p.x0, dy = p.y - p.y0, d = Math.hypot(dx, dy);
    if (!p.done && !p.sent && d > 46 && performance.now() - p.t < 260) { p.done = true; const y = dy / K, l = Math.hypot(dx, y); this.session.send(`dash:${(dx / l).toFixed(2)}:${(y / l).toFixed(2)}`); this.onInput('dash'); }
  };
  private up = (e: PointerEvent) => {
    const p = this.pointer; if (!p || p.id !== e.pointerId) return; this.pointer = null;
    if (p.done || p.sent) return; if (!p.dir) this.tap(p.x0, p.y0); else if (p.quem) this.onPessoa(p.quem);
  };
  private cancel = (e: PointerEvent) => { if (this.pointer?.id === e.pointerId) this.pointer = null; };
  private keyDown = (e: KeyboardEvent) => { if (e.repeat || (e.target as HTMLElement).tagName === 'INPUT') return; this.keys.add(e.code); };
  private keyUp = (e: KeyboardEvent) => { this.keys.delete(e.code); };
  private keyMove(dt: number) {
    const k = this.keys; if (!k.size || !this.snap) return;
    const me = this.snap.P.find((q) => q[0] === this.snap!.me.id); if (!me) return;
    let dx = 0, dy = 0;
    if (k.has('KeyW') || k.has('ArrowUp')) dy = -1;
    if (k.has('KeyS') || k.has('ArrowDown')) dy = 1;
    if (k.has('KeyA') || k.has('ArrowLeft')) dx = -1;
    if (k.has('KeyD') || k.has('ArrowRight')) dx = 1;
    if (dx || dy) {
      const len = Math.hypot(dx, dy), d = 200, t = performance.now();
      if (t - this.keySent > 140) { this.keySent = t; this.session.send(`mv:${(me[2] + (dx / len) * d).toFixed(0)}:${(me[3] + (dy / len) * d).toFixed(0)}`); }
    }
  }
  /** Direção do analógico, como ela aparece na tela. null = soltou: para logo ali na frente, sem continuar andando sozinho. */
  setStick(d: { x: number; y: number } | null) { if (d) { if (!this.stick) this.onInput('move'); this.stick = d; return; } if (!this.stick) return; this.lead(this.stick, 24); this.stick = null; this.stickSent = 0; }
  private stickMove() { const t = performance.now(); if (!this.stick || t < this.stickHold || t - this.stickSent < 120) return; this.stickSent = t; this.lead(this.stick, 200); }
  /** Manda andar para um ponto à frente. No telhado, segue nele até a beirada. */
  private lead(d: { x: number; y: number }, far: number) {
    const me = this.snap?.P.find((q) => q[0] === this.snap!.me.id); if (!me) return; const wy = d.y / K, l = Math.hypot(d.x, wy) || 1, x = me[2] + (d.x / l) * far, y = me[3] + (wy / l) * far;
    const roof = me[4] > 40 ? this.roofOf(me[2], me[3]) : undefined, stay = roof && x >= roof.x && x <= roof.x + roof.w && y <= roof.y && y >= roof.y - roof.dep;
    this.session.send(`mv:${x.toFixed(0)}:${y.toFixed(0)}${stay ? `:${roof.h}` : ''}`);
  }
  private hold() {
    const p = this.pointer; if (!p || p.done) return;
    const t = performance.now(); if (p.quem && !p.sent && (this.snap?.me.tense ?? 0) < 0.5) { if (Math.hypot(p.x - p.x0, p.y - p.y0) > 18) p.quem = null; else { if (t - p.t > 460) { p.done = true; navigator.vibrate?.(12); this.onPessoa(p.quem); } return; } }
    if (t - p.t > 280 && t - p.sent > 160) {
      p.sent = t;
      const w = this.at2(p.x, p.y); this.go(w.X, w.Y, true); this.onInput('move');
    }
  }
  /** Descobre se o toque caiu no chão, na parede (vai para a porta) ou num telhado. */
  private go(X: number, Y: number, quiet = false) {
    let x = X, y = Y / K, z = 0; const mine = this.mineLevel();
    for (const b of city.buildings) { if (X < b.x - 8 || X > b.x + b.w + 8 || (this.roofA.get(b.id) ?? 1) < 0.7) continue; const f = b.y * K, ry = f - b.h; if (Y <= ry && Y >= ry - b.dep * K) { if (quiet && mine !== b.id) continue; x = X; y = (Y + b.h) / K; z = b.h; break; } if (Y > ry && Y < f - 6) { y = b.y + 32; z = 0; } }
    this.session.send(`mv:${x.toFixed(0)}:${y.toFixed(0)}${z ? `:${z.toFixed(0)}` : ''}`); if (!quiet) this.fx.tapMark(x, up(y, z));
  }
  private mineLevel() { const m = this.snap?.P.find((q) => q[0] === this.snap!.me.id); if (!m || m[4] < 40) return -1; return this.roofOf(m[2], m[3])?.id ?? -1; }
  private roofOf(x: number, y: number): House | undefined { return city.buildings.find((b) => x > b.x - 12 && x < b.x + b.w + 12 && y > b.y - b.dep - 12 && y < b.y + 12); }

  /** Quem está debaixo do dedo. Com vários juntos, o mais perto. */
  private pessoa(px: number, py: number): string | null {
    const s = this.snap; if (!s) return null; const w = this.at2(px, py); let best: string | null = null, perto = 1e9;
    for (const p of s.P) { if (p[0] === s.me.id) continue; const [x, y, z] = this.at(p[0], 'P', p[2], p[3], p[4]); const dx = Math.abs(w.X - x), dy = y * K - z - w.Y; if (dx < 42 && dy > -20 && dy < 150) { const d = dx + Math.abs(dy - 60) * 0.4; if (d < perto) { perto = d; best = p[0]; } } }
    return best ?? this.nomeEm(px, py);
  }
  /** Onde ficou a etiqueta de nome de cada um no último desenho: centro, altura, meia largura e quadro. */
  private placas = new Map<string, [number, number, number, number]>();
  private nomeEm(px: number, py: number): string | null { const w = this.at2(px, py), folga = 7 / this.s; for (const [id, [x, y, meia, q]] of this.placas) { if (this.frames - q > 3) { this.placas.delete(id); continue; } if (Math.abs(w.X - x) < meia + folga && w.Y > y - 11 - folga && w.Y < y + 11) return id; } return null; }

  /** Para de andar: a roda de escolhas fica quieta na tela, fácil de apertar. */
  private para() { const m = this.snap?.P.find((q) => q[0] === this.snap!.me.id); if (m?.[6] === 1) this.session.send(`mv:${m[2].toFixed(0)}:${m[3].toFixed(0)}:${m[4].toFixed(0)}`); }
  /** Onde a pessoa está na tela agora, na altura do peito. Nulo quando ela sai do mundo ou do quadro. */
  onde(id: string): [number, number] | null { const p = this.snap?.P.find((q) => q[0] === id); if (!p) return null; const [x, y, z] = this.at(id, 'P', p[2], p[3], p[4]), px = (x - this.camX) * this.s + this.w / 2, py = (y * K - z - 62 - this.camY) * this.s + this.mid(); return px < 0 || py < 0 || px > this.w || py > this.h ? null : [px, py]; }

  private tap(px: number, py: number) {
    const s = this.snap; if (!s) return; this.onToque(); const w = this.at2(px, py); let best: E | null = null, score = 1e9, bh = 0, by = 0, bx = 0;
    for (const q of s.E) { const [x, y, z] = this.at(q[0], 'E', q[2], q[3], q[4]); const k = enemyBy.get(q[1])!, g = (q[11] === 3 ? 1.35 : 1) * CH, h = k.h * g; const foot = y * K - z, dx = Math.abs(w.X - x), dy = foot - w.Y; const pad = 24 / this.s; if (dx < (k.w * g) / 2 + pad && dy > -pad && dy < h + pad) { const d = dx + Math.abs(dy - h / 2) * 0.4; if (d < score) { score = d; best = q; bh = h; by = foot; bx = x; } } }
    if (best) { this.stickHold = performance.now() + 350; const head = by - w.Y > bh * 0.58; this.session.send(`atk:${best[0]}:${head ? 1 : 0}`); this.fx.tapMark(bx, -by, head ? '#f6d04a' : '#f0625c'); sound.sfx('tap'); this.onInput(head ? 'head' : 'attack'); return; }
    // Bicho debaixo do dedo vem antes: no meio da briga, tocar perto de um nome não abre cartão.
    const nome = this.nomeEm(px, py); if (nome) { sound.sfx('click'); this.onPessoa(nome); return; }
    // Tocar em outro jogador bate nele. Amigo está protegido: em vez de bater, abre a roda.
    for (const p of s.P) { if (p[0] === s.me.id) continue; const [x, y, z] = this.at(p[0], 'P', p[2], p[3], p[4]); const foot = y * K - z, dx = Math.abs(w.X - x), dy = foot - w.Y; if (dx < 42 && dy > -20 && dy < 140) { if (p[17] === 1 && s.me.duelo?.[0] !== p[0] && s.R?.[0] !== p[0]) { if (!s.me.segue) this.para(); this.onAmigo(p[0]); return; } this.stickHold = performance.now() + 350; const head = dy > 80; this.session.send(`pvp:${p[0]}:${head ? 1 : 0}`); if ((p[12] & 128) || s.me.paz?.[0]) return; this.fx.tapMark(x, -foot, head ? '#f6d04a' : '#ff6a5e'); sound.sfx('tap'); this.onInput(head ? 'head' : 'attack'); return; } }
    for (const b of city.bases) if (Math.abs(w.X - b.x) < 60 && b.y * K - w.Y > -16 && b.y * K - w.Y < 150) { const me = s.P.find((q) => q[0] === s.me.id); if (me && Math.hypot(me[2] - b.x, me[3] - b.y) < 460) { this.onNpc(b.npc); return; } }
    this.go(w.X, w.Y); sound.sfx('tap'); this.onInput('move');
  }

  // ---------- suavização entre fotos do servidor ----------
  private pair() { const t = performance.now() - 125; let i = this.snaps.length - 1; while (i > 0 && this.snaps[i].at > t) i--; const a = this.snaps[i], b = this.snaps[Math.min(i + 1, this.snaps.length - 1)]; const k = b.at > a.at ? Math.max(0, Math.min(1, (t - a.at) / (b.at - a.at))) : 1; return { a: a.s, b: b.s, k }; }
  private cur: { a: Snap; b: Snap; k: number } | null = null; private idx: Record<string, Map<string | number, number[]>> = {};
  /** Sala de dinâmica: a câmera não sai dela, e cada uma tem a própria hora do dia. */
  private get lar() { return this.session.sala ? city.salas.find((q) => q.tipo === this.session.sala) : undefined; }
  private noite(now: number) { const s = this.session.sala; return s ? HORA[s] ?? 0 : nightness(now); }
  private index() { const p = this.pair(); this.cur = p; const m = (l: (string | number | undefined)[][], i: number) => new Map(l.map((q) => [q[0] as string | number, [q[i] as number, q[i + 1] as number, q[i + 2] as number]])); this.idx = { E: m(p.a.E, 2), P: m(p.a.P, 2), B: m(p.a.B, 3), K: m(p.a.K, 2), S: m(p.a.S, 2), G: m(p.a.G ?? [], 2) }; this.festa.relogio(p.a.t, p.b.t, p.k); }
  private at(id: string | number, kind: string, x: number, y: number, z: number): [number, number, number] { const p = this.idx[kind]?.get(id); if (!p || !this.cur || Math.abs(p[0] - x) + Math.abs(p[1] - y) > 500) return [x, y, z]; const k = this.cur.k; return [p[0] + (x - p[0]) * k, p[1] + (y - p[1]) * k, p[2] + (z - p[2]) * k]; }
  private mot(key: string, x: number, y: number, z: number, ang: number, dt: number, step = 0.078): Motion {
    let m = this.motion.get(key); const cs = Math.cos(ang), sn = Math.sin(ang);
    if (!m) { m = { x, y, z, turn: cs < 0 ? -1 : 1, dir: cs < 0 ? -1 : 1, mv: 0, ph: Math.random() * 6, up: false, still: 1, attacks: -1, at: 0, dur: 0.28, dust: 0, seen: 0, front: 0, sq: 0, born: performance.now() / 1000, guarda: 0, selo: 0, seloEm: 0 }; this.motion.set(key, m); }
    const d = Math.hypot(x - m.x, y - m.y); if (dt > 0 && d > 400) { m.x = x; m.y = y; } const v = dt > 0 ? Math.min(600, d / dt) : 0; const go = v > 14; m.mv += ((go ? Math.min(1, 0.35 + v / 170) : 0) - m.mv) * Math.min(1, dt * (go ? 9 : 7)); if (go) { m.still = 0; m.ph += Math.min(d * step, 14.5 * dt); } else { m.still += dt; if (m.mv > 0.05) m.ph += dt * 5 * m.mv; }
    if (go) { if (Math.abs(cs) > 0.2) m.dir = cs < 0 ? -1 : 1; if (sn < -0.62) m.up = true; else if (sn > -0.42) m.up = false; } else if (m.still > 0.55) m.up = false;
    m.front += ((go ? Math.abs(sn) : 0.35) - m.front) * Math.min(1, dt * 6); m.turn += (m.dir - m.turn) * Math.min(1, dt * 13); if (Math.abs(m.dir - m.turn) < 0.02) m.turn = m.dir; if (dt > 0) { m.x = x; m.y = y; m.z = z; } m.seen = this.frames; return m;
  }
  private flip(m: Motion) { const a = Math.abs(m.turn); return (m.turn < 0 ? -1 : 1) * (0.3 + 0.7 * a); }

  // ---------- quadro ----------
  private frame = (now: number) => {
    if (!this.running) return; this.raf = requestAnimationFrame(this.frame); const raw = (now - this.last) / 1000, dt = Math.min(0.05, raw); this.last = now; this.frames++; if (raw > 0.025) this.slow++;
    this.hold(); this.keyMove(dt); this.stickMove(); if (!this.snaps.length) return; const t0 = performance.now(); this.index(); this.fx.step(dt); this.golpes.passo(dt); this.magias.passo(dt); this.rastros.passo(dt); for (const q of this.blows) q.t += dt; this.blows = this.blows.filter((q) => q.t < q.life);
    tone.shadow = 0.42; this.render(now / 1000, dt); tone.shadow = 1;
    if (this.snap) this.onHud(this.snap, this.noite(this.snap.now)); this.cost += (performance.now() - t0 - this.cost) * 0.05;
    // Aparelho engasgando? Baixa a nitidez antes de baixar a fluidez.
    if (this.frames > 90) { if (raw > 0.024 && raw < 0.2) this.heavy++; else this.light++; if (this.heavy + this.light >= 150) { if (this.heavy > 70 && this.cap > 1) { this.cap = Math.max(1, Math.min(this.cap, devicePixelRatio || 1) - 0.35); this.resize(); } this.heavy = this.light = 0; } }
    if (this.frames % 300 === 0) for (const [k, m] of this.motion) if (this.frames - m.seen > 200) this.motion.delete(k);
  };

  /** Um desenho com defeito nunca apaga o resto da tela: ele é pulado, a tinta volta ao normal e o quadro continua. */
  private falhas = new Set<string>(); private base: DOMMatrix | null = null;
  private seguro(nome: string, f: () => void) { try { f(); } catch (e) { const c = this.c; for (let i = 0; i < 8; i++) c.restore(); if (this.base) c.setTransform(this.base); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; const k = `${nome}: ${(e as Error).message}`; if (!this.falhas.has(k)) { this.falhas.add(k); console.warn('desenho pulado', k); } } }

  private render(t: number, dt: number) {
    const c = this.c, { b } = this.cur!; const me = b.P.find((p) => p[0] === b.me.id); if (!me) return; const [mx, my, mz] = this.at(me[0], 'P', me[2], me[3], me[4]); const mm = this.mot('P' + me[0], mx, my, mz, me[5], 0);
    const ax = me[6] === 1 ? Math.cos(me[5]) * 70 : 0, ay = me[6] === 1 ? Math.sin(me[5]) * 60 : 0; this.ahead[0] += (ax - this.ahead[0]) * Math.min(1, dt * 1.8); this.ahead[1] += (ay - this.ahead[1]) * Math.min(1, dt * 1.8);
    const wx = mx + this.ahead[0], wy = (my + this.ahead[1]) * K - mz * 0.8 - 30; if (!this.camReady) { this.camX = wx; this.camY = wy; this.camReady = true; } this.camX += (wx - this.camX) * Math.min(1, dt * 5.5); this.camY += (wy - this.camY) * Math.min(1, dt * 5.5);
    const hw = this.w / 2 / this.s, top = this.mid() / this.s, bot = (this.h - this.mid()) / this.s; const q = this.lar, x1 = q?.x1 ?? 0, x2 = q?.x2 ?? city.w, y1 = (q?.y1 ?? 0) * K, y2 = (q?.y2 ?? city.h) * K; this.camX = x2 - x1 < hw * 2 ? (x1 + x2) / 2 : Math.max(x1 + hw, Math.min(x2 - hw, this.camX)); this.camY = y2 - y1 < top + bot ? (y1 + y2) / 2 : Math.max(y1 + top, Math.min(y2 - bot, this.camY));
    const night = this.noite(b.now), L = this.camX - hw, R = this.camX + hw, T = this.camY - top, B = this.camY + bot; // T e B já achatados
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); const sh = this.fx.shake; c.translate(this.w / 2 + (Math.random() - 0.5) * sh, this.mid() + (Math.random() - 0.5) * sh); c.scale(this.s, this.s); c.translate(-this.camX, -this.camY); this.base = c.getTransform(); begin(c);
    this.floor.draw(c, L - 8, (T - 8) / K, R + 8, (B + 8) / K, Math.cos(me[5]) * mm.mv, Math.sin(me[5]) * mm.mv); water(c, L, T / K, R, B / K, t);
    if (this.frames % 40 === 1) cuidaFolhas(mx, my); boiando(c, L, T / K, R, B / K, t); visible(L, T / K, R, B / K, (o) => { if (o.chao) this.seguro(o.k, () => drawStill(c, o, t)); }); this.seguro('chao vivo', () => chaoVivo(c, L, T, R, B, t));
    if (b.T && b.tc) { const pidMap = new Map(b.P.map((p, i) => [p[0], i])); const tc = b.tc; const hr = TERR_CELL * 0.62, pulse = 1 + Math.sin(t * 1.8) * 0.04; for (const [pid, cells] of b.T) { const ci = pidMap.get(pid) ?? -1; if (ci < 0) continue; c.fillStyle = TERR_COLORS[ci % TERR_COLORS.length]; c.beginPath(); for (const idx of cells) { const cx = (idx % tc) * TERR_CELL + TERR_CELL / 2, cy = Math.floor(idx / tc) * TERR_CELL + TERR_CELL / 2; if (cx < L - TERR_CELL || cx > R + TERR_CELL || cy * K < T - TERR_CELL || cy * K > B + TERR_CELL) continue; c.moveTo(cx + hr * pulse, cy * K); c.arc(cx, cy * K, hr * pulse, 0, 6.283); } c.fill(); c.strokeStyle = TERR_BORDER[ci % TERR_BORDER.length]; c.lineWidth = 3; c.stroke(); } }
    begin(c);
    const onde = (id: string | number, tipo: string, x: number, y: number, z: number) => this.at(id, tipo, x, y, z); this.seguro('festa no chão', () => this.festa.chao(c, L, T, R, B, t, onde));
    this.guide(c, b, mx, my, mz, t); this.fx.draw(c, true); this.golpes.chao(c, b.N, t);
    const leve = this.cap < 1.5; for (const p of b.P) if (this.magias.tem(p[0])) { const [x, y, z] = this.at(p[0], 'P', p[2], p[3], p[4]); this.magias.segue(p[0], x, y * K - z); } if (this.magias.tem(b.me.id)) this.magias.cerca(b.E.filter((e) => Math.abs(e[2] - mx) < 700 && Math.abs(e[3] - my) < 700).flatMap((e) => { const [x, y, z] = this.at(e[0], 'E', e[2], e[3], e[4]); return [x, y * K - z, enemyBy.get(e[1])?.h ?? 100]; }));
    this.rastros.pinta(c, performance.now() / 1000, L, R); this.magias.chao(c, L, R, T, B, leve);

    // ---------- junta tudo que fica em pé e ordena pela distância da câmera ----------
    const items: Item[] = []; const put2 = (y: number, draw: () => void) => { items.push({ y, draw }); }; const onRoof = mz > 40 ? this.roofOf(mx, my) : undefined; const mySy = my * K - mz;
    const near = b.E.filter((e) => Math.abs(e[2] - mx) < 420 && Math.abs(e[3] - my) < 420 && e[4] < 30).slice(0, 12).map((e) => [e[2], e[3]]);
    visible(L - 230, T / K - 20, R + 230, (B + 470) / K, (o: Still) => {
      if (o.chao) return; const sy = o.y * K; if (!o.boia) stillShadow(c, o);
      if (isTall(o)) { const [wide, tall] = tamanho(o), gz = o.k === 'coreto', hide = (gz ? Math.abs(my - o.y) < 190 || (my < o.y && mySy > sy - tall) : o.fy > my + 4 && sy - mySy < tall) && Math.abs(o.x - mx) < wide && mz < 40; const foe = !hide && near.some((e) => o.fy > e[1] + 4 && Math.abs(o.x - e[0]) < wide && sy - e[1] * K < tall); o.a += ((hide ? (gz ? 0.42 : 0.26) : foe ? 0.5 : 1) - o.a) * Math.min(1, dt * 9); }
      put2(o.fy, () => drawStill(c, o, t));
    });
    for (const q of city.buildings) {
      const f = q.y * K, rt = f - q.h - q.dep * K; if (q.x > R + 210 || q.x + q.w < L - 210 || rt - 380 > B || f < T - 90) continue;
      const hide = onRoof?.id !== q.id && my < q.y - 6 && mx > q.x - 26 && mx < q.x + q.w + 26 && mySy > rt - 12 && mySy < f; let a = this.roofA.get(q.id) ?? 1; a += ((hide ? 0.3 : 1) - a) * Math.min(1, dt * 9); this.roofA.set(q.id, a);
      const cx = q.x + q.w / 2, cy = (q.y - q.dep / 2) * K; sombra(c, cx + 26, cy + q.dep * 0.2, q.w * 1.12, 0.34); put2(q.y, () => { if (a < 0.99) c.globalAlpha = a; vive(c, q.st, cx, cy, 1, t); c.globalAlpha = 1; });
    }
    /** Quem está num telhado é desenhado logo depois da casa. */
    const depth = (x: number, y: number, z: number, st = 0) => { if (z < 30) return y; const r = this.roofOf(x, y); return r ? r.y + (st ? 30 : 1 + (y - r.y + r.dep) / 2000) : y; };
    for (const q of city.bases) if (Math.abs(q.x - this.camX) < hw + 320 && q.y * K > T - 60 && q.y * K < B + 320) { sombra(c, q.x - 280, (q.y - 128) * K, 320, 0.34); sombra(c, q.x + 180, (q.y - 56) * K, 130, 0.34); put2(q.y - 96, () => vive(c, q.id ? `${q.id}_base` : 'barraca', q.x - 290, (q.y - 140) * K, 1, t)); put2(q.y - 50, () => vive(c, q.id ? `${q.id}_fogo` : 'fogareiro', q.x + 170, (q.y - 60) * K, 1, t)); put2(q.y, () => { c.save(); c.translate(q.x, q.y * K); c.scale(CH, CH); drawNpc(c, q.npc, t); c.restore(); this.bubble(c, q.x + 30, q.y * K - 152 + Math.sin(t * 3) * 4, '!'); }); }
    this.seguro('festa', () => this.festa.objetos(put2, c, L, T, R, B, t, dt, onde));
    const open = new Set(b.O); city.chests.forEach((q, i) => { const Y = q[1] * K - q[2]; if (q[0] < L - 60 || q[0] > R + 60 || Y < T - 30 || Y > B + 110) return; put2(depth(q[0], q[1], q[2]), () => { c.save(); c.translate(q[0], Y); const o = open.has(i); c.scale(0.84, 0.84); chest(c, q[3], o); if (!o) { if (b.me.chest > 0 && Math.abs(q[0] - mx) < 66 && Math.abs(q[1] - my) < 66 && Math.abs(q[2] - mz) < 40) { c.beginPath(); c.arc(0, -118, 17, 0, 7); c.lineWidth = 10; c.strokeStyle = 'rgba(20,20,30,.55)'; c.stroke(); c.beginPath(); c.arc(0, -118, 17, -1.57, -1.57 + 6.28 * Math.min(1, b.me.chest)); c.lineWidth = 6; c.strokeStyle = '#f6d04a'; c.stroke(); } else spark(c, 24 + Math.sin(t * 3 + i) * 3, -68, 7 + Math.sin(t * 4 + i) * 2, '#fff6d0', 2.4); } c.restore(); }); });
    for (const s of b.S) { const [x, y, z] = this.at(s[0], 'S', s[2], s[3], s[4]); if (x < L - 60 || x > R + 60) continue; const p = this.idx.S.get(s[0]); const m = this.mot('S' + s[0], x, y, z, p ? Math.atan2(s[3] - p[1], s[2] - p[0]) : 0, dt, 0.1); put2(depth(x, y, z), () => { c.save(); c.translate(x, y * K - z); c.save(); c.scale(this.flip(m) * CH, CH); drawSurvivor(c, s[1], t, m.mv, s[5] === '', m.ph); c.restore(); if (s[5] === '') { c.translate(0, -112); this.tag(c, 'AJUDA!', '#c4434c'); } c.restore(); }); }
    // Isca do palhaço: a caixa é desenhada pelo poder. Quem chegou no meio vê a caixa simples.
    for (const q of b.D) { const Y = q[1] * K - q[2]; if (!this.magias.isca(q[0], Y)) put2(depth(q[0], q[1], q[2]), () => obj(c, 'caixa', q[0], Y - 74, 2, 0.05 * Math.sin(t * 11))); }
    const dying = new Set(this.corpses.map((q) => q.eid));
    for (const q of this.corpses) {
      q.t += dt; if (q.burst >= 0 && q.t >= q.burst) { q.burst = -1; this.burst(q, true); } if (q.t >= q.life || q.bomba) continue;
      const Y = q.y * K - q.z; if (q.x < L - 700 || q.x > R + 700 || Y < T - 300 || Y > B + 1300) continue;
      if (q.filme) { const fall = q.fly ? 60 * Math.min(1, q.t / (q.life * 0.5)) : 0; put2(depth(q.x, q.y, q.z), () => { c.save(); c.translate(q.x, Y + fall); c.scale(q.dir * CH * q.k, CH * q.k); pintaMorte(c, q.id, q.skin, q.t); c.restore(); }); }
      else { const k = q.t / q.life; put2(depth(q.x, q.y, q.z), () => { c.save(); c.translate(q.x + q.dir * 54 * k, Y - Math.sin(k * 3.14) * 56); c.rotate(q.dir * k * 1.7); c.globalAlpha = 1 - k * k; const z = CH * q.k * (1 - k * 0.3); c.scale(z, z); drawFoe(c, q.id, { t, state: 3, hurt: true, skin: q.skin, moving: false }); c.restore(); }); }
    }
    this.corpses = this.corpses.filter((q) => q.t < q.life);
    const alvo = (id: string): [number, number, number] | null => { const p = b.P.find((q) => q[0] === id); return p ? this.at(p[0], 'P', p[2], p[3], p[4]) : null; };
    for (const e of b.E) { if (dying.has(e[0])) continue; const [x, y, z] = this.at(e[0], 'E', e[2], e[3], e[4]); const Y = y * K - z; this.golpes.segue(e[0], x, y, z, (this.motion.get('E' + e[0])?.dir ?? 1) < 0 ? -1 : 1, CH, alvo); if (x < L - 170 || x > R + 170 || Y < T - 40 || Y > B + 320) continue; const m = this.mot('E' + e[0], x, y, z, e[5], dt); if (e[6] === 2 && (m.dust += dt) > 0.06) { m.dust = 0; this.golpes.marca(e[1], e[9], x, Y, CH * 0.8); } put2(depth(x, y, z, e[6] === 4 ? 1 : 0), () => this.foe(c, e, x, Y, m, t, b.me.target)); }
    for (const p of b.P) { const [x, y, z] = this.at(p[0], 'P', p[2], p[3], p[4]); const m = this.mot('P' + p[0], x, y, z, p[5], dt); put2(this.festa.voando(p[0]) && z > 60 ? 1e6 + y : depth(x, y, z, p[6] === 2 ? 1 : 0) + (p[0] === b.me.id ? 0.4 : 0), () => this.hero(c, p, x, y * K - z, m, t, dt, p[0] === b.me.id, b)); }
    for (const k of b.K) { const [x, y, z] = this.at(k[0], 'K', k[2], k[3], k[4]); if (x < L - 40 || x > R + 40) continue; put2(depth(x, y, z), () => { const [kind, arg] = k[1].split(':'); const Y = y * K - z; ell(c, x + 4, Y + 2, 14, 5, 'rgba(20,30,40,.35)', 0); c.save(); c.translate(x, Y - 17 + Math.sin(t * 3 + k[0]) * 3); if (kind === 'coin') coin(c, +arg, t * 2.6 + k[0], +arg >= 10 ? 18 : +arg >= 5 ? 16 : 13); else { ell(c, 0, 0, 20, 20, '#fbf6ea', 3.4); c.scale(0.6, 0.6); if (kind === 'part') parts[arg]?.(c, t); else food(c); } c.restore(); }); }
    this.magias.meio(c, L, R, T, B, leve, (Y, z, x, chao, pinta) => put2(z < 30 ? Y : depth(x, chao, z) + (Y - chao) / 4000, pinta));
    items.sort((p, q) => p.y - q.y); for (const i of items) this.seguro('item', i.draw);
    // tiros e partículas ficam por cima
    for (const q of b.B) { const [x, y, z] = this.at(q[0], 'B', q[3], q[4], q[5]); const g = Math.max(0, z - 20); ell(c, x + 4, y * K + 2, 13 / (1 + g / 300), 5 / (1 + g / 300), 'rgba(20,30,40,.28)', 0); c.save(); c.translate(x, y * K - z); this.shot(c, q[0], q[1], q[2], t, x, y * K - z); c.restore(); }
    this.landed(t); this.golpes.pinta(c, L, R, leve); this.magias.cima(c, L, R, T, B, leve); for (const q of this.blows) if (q.at.tx > L - 700 && q.at.tx < R + 700) paintAttack(c, q.list, q.at, q.t / q.life);
    this.seguro('cabos', () => cabos(c, L, T, R, B, t, this.festa.bonde)); this.seguro('placas', () => this.festa.placas(c, mx, my, t)); this.fx.draw(c, false); this.air(c, t, L, T, R, B, night);

    // ---------- luz: noite azulada (nunca preta), lampiões e borda macia ----------
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); if (night > 0.01) { c.globalCompositeOperation = 'multiply'; c.fillStyle = mix('#ffffff', '#acb7ea', night); c.fillRect(0, 0, this.w, this.h); c.globalCompositeOperation = 'source-over'; c.setTransform(this.dpr * this.s, 0, 0, this.dpr * this.s, this.dpr * (this.w / 2 - this.camX * this.s), this.dpr * (this.mid() - this.camY * this.s)); this.lights(c, L, T, R, B, night, mx, mySy, t); c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); }
    if (!this.vig) this.vig = this.makeVig(); c.drawImage(this.vig, 0, 0, this.w, this.h);
    // Procedural noise grain overlay — adds roughness/texture
    if (!this.grain) this.grain = this.makeGrain(); c.globalCompositeOperation = 'overlay'; const gSz = 128; for (let gy = 0; gy < this.h; gy += gSz) for (let gx = 0; gx < this.w; gx += gSz) c.drawImage(this.grain, gx, gy); c.globalCompositeOperation = 'source-over';
    const hp = b.me.hp / b.me.max; if (hp < 0.35 && b.me.hp > 0) { c.globalAlpha = (0.35 - hp) * (1.1 + Math.sin(t * 5.5) * 0.5); c.strokeStyle = '#c4303c'; c.lineWidth = 26; c.strokeRect(0, 0, this.w, this.h); c.globalAlpha = 1; }
    this.pointers(c, b, mx, my, t);
  }

  // ---------- trilha dourada até a missão ----------
  private guide(c: Ctx, b: Snap, mx: number, my: number, mz: number, t: number) {
    const g = b.me.goal; if (!g || mz > 40 || Math.hypot(g[0] - mx, g[1] - my) < 110) { this.trail = []; this.trailKey = ''; return; }
    const key = `${Math.round(g[0] / 60)},${Math.round(g[1] / 60)}`; if (key !== this.trailKey ? t - this.trailAt > 0.5 : t - this.trailAt > 1.6) { this.trailKey = key; this.trailAt = t; this.trail = [mx, my, ...routeOf(mx, my, g[0], g[1])]; }
    const p = this.trail; if (p.length < 4) return; let i = 0, bd = 1e12; for (let q = 0; q < p.length - 2; q += 2) { const vx = p[q + 2] - p[q], vy = p[q + 3] - p[q + 1], k = Math.max(0, Math.min(1, ((mx - p[q]) * vx + (my - p[q + 1]) * vy) / (vx * vx + vy * vy || 1))), d = (p[q] + vx * k - mx) ** 2 + (p[q + 1] + vy * k - my) ** 2; if (d < bd) { bd = d; i = q; } }
    // pontos a cada 26 unidades, já amaciados
    const pts: number[] = [mx, my]; let x = mx, y = my, left = 26; for (i += 2; i < p.length && pts.length < 72; i += 2) { const dx = p[i] - x, dy = p[i + 1] - y, l = Math.hypot(dx, dy); if (l < 1) continue; let k = left; while (k <= l) { pts.push(x + (dx * k) / l, y + (dy * k) / l); k += 26; } left = k - l; x = p[i]; y = p[i + 1]; } for (let r = 0; r < 4; r++) for (let q = 2; q < pts.length - 2; q += 2) { pts[q] = (pts[q - 2] + pts[q] * 2 + pts[q + 2]) / 4; pts[q + 1] = (pts[q - 1] + pts[q + 1] * 2 + pts[q + 3]) / 4; }
    const n = pts.length / 2; if (n < 5) return; const at = (q: number, f: number, amp: number) => { const a = Math.min(n - 1, q + 1), b2 = Math.max(0, q - 1), dx = pts[a * 2] - pts[b2 * 2], dy = pts[a * 2 + 1] - pts[b2 * 2 + 1], l = Math.hypot(dx, dy) || 1, w = Math.sin(q * 0.55 - t * 2.2 + f) * amp; return [pts[q * 2] - (dy / l) * w, (pts[q * 2 + 1] + (dx / l) * w) * K]; };
    c.lineCap = 'round'; for (const [f, amp, w, col, al] of [[0, 3, 15, '#ffcf6a', 0.16], [0, 7, 3, '#ffd98a', 0.9], [2.1, 9, 2, '#ffb84a', 0.8], [4.2, 6, 1.6, '#fff0c4', 0.85]] as const) for (let q = 2; q < n - 1; q++) { const [ax, ay] = at(q, f, amp), [bx, by] = at(q + 1, f, amp); c.globalAlpha = al * Math.min(1, (q - 1) / 3) * Math.max(0, 1 - q / n); c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
    for (let k = 0; k < 6; k++) { const q = 2 + ((k * 6 + t * 5) % (n - 3)), z = Math.floor(q), [sx, sy] = at(z, k, 9), r = 6 + Math.sin(t * 6 + k * 2) * 2.5; c.globalAlpha = Math.max(0, 1 - q / n); spark(c, sx, sy, r, '#fff6d8', 0); } c.globalAlpha = 1;
  }

  // ---------- ar: folhas, vaga-lumes e sombra de nuvem ----------
  private air(c: Ctx, t: number, L: number, T: number, R: number, B: number, night: number) {
    const W = R - L + 200, H = B - T + 200; for (let i = 0; i < 3; i++) { const x = L - 500 + (((i * 1300 + t * 26 - L) % (W + 1200)) + W + 1200) % (W + 1200), y = T - 200 + (((i * 740 + t * 9 - T) % (H + 600)) + H + 600) % (H + 600); c.globalAlpha = 0.08; c.fillStyle = '#1d3340'; for (const [ox, oy, r] of [[0, 0, 210], [170, 30, 160], [-160, 40, 150], [60, -70, 150]]) { c.beginPath(); c.ellipse(x + ox, y + oy, r, r * 0.55, 0, 0, 7); c.fill(); } }
    const reg = regionAt(city, this.camX, this.camY / K); noAr(c, reg, t, L, T, R, B);
    if (night > 0.4) for (let i = 0; i < 16; i++) { const x = L + (((i * 613 - L * 1) % W) + W) % W + Math.sin(t * 0.7 + i * 2) * 40, y = T + (((i * 421 - T) % H) + H) % H + Math.cos(t * 0.9 + i) * 26, a = Math.max(0, Math.sin(t * 1.7 + i * 1.9)); c.globalAlpha = a * night; ell(c, x, y, 3, 3, '#f6f0a0', 0); c.globalAlpha = a * 0.25 * night; ell(c, x, y, 11, 11, '#e8e88a', 0); } c.globalAlpha = 1;
  }
  private makeGlow() { const g = document.createElement('canvas'); g.width = g.height = 128; const q = g.getContext('2d')!, r = q.createRadialGradient(64, 64, 2, 64, 64, 64); r.addColorStop(0, 'rgba(255,214,140,.85)'); r.addColorStop(0.35, 'rgba(255,190,110,.36)'); r.addColorStop(1, 'rgba(255,170,90,0)'); q.fillStyle = r; q.fillRect(0, 0, 128, 128); return g; }
  private lights(c: Ctx, L: number, T: number, R: number, B: number, n: number, mx: number, my: number, t: number) {
    if (!this.glow) this.glow = this.makeGlow(); const g = this.glow; c.globalCompositeOperation = 'lighter'; const l = (x: number, y: number, r: number, a: number) => { c.globalAlpha = a * n; c.drawImage(g, x - r, y - r * 0.85, r * 2, r * 1.7); }; l(mx, my - 30, 210, 0.3);
    visible(L - 200, T / K - 200, R + 200, (B + 300) / K, (o) => { const m = marcas(o.k)?.luz, poste = o.k === 'lumi' || o.k.endsWith('_poste'); if (m) for (const [px, py] of m) l(o.x + px * o.s, o.y * K + py * o.s, poste ? 120 : /^\d+g_/.test(o.k) ? 170 : 130, 0.9); if (poste) l(o.x + 30, o.y * K, 230, 0.55); else if (o.k === 'panelao') { l(o.x, o.y * K + 100, 420 + Math.sin(t * 7) * 10, 0.75); l(o.x, o.y * K - 330, 230, 0.35); } else if (o.k === 'gemona') l(o.x, o.y * K, 560, 0.5); else if (o.k === 'filtro') l(o.x, o.y * K, 200, 0.4); else if (/^\d+g_/.test(o.k)) l(o.x, o.y * K, 420, 0.45); });
    for (const [tipo, , , , ...p] of city.aguas) if (tipo === 'lava') for (let i = 0; i < p.length; i += 4) if (p[i] > L - 260 && p[i] < R + 260 && p[i + 1] * K > T - 260 && p[i + 1] * K < B + 260) l(p[i], p[i + 1] * K, 250 + Math.sin(t * 3 + i) * 14, 0.42);
    for (const q of city.bases) if (Math.abs(q.x - this.camX) < 1600) { l(q.x + 170, (q.y - 46) * K - 20, 270 + Math.sin(t * 9) * 8, 0.95); l(q.x - 290, (q.y - 90) * K - 110, 150, 0.7); }
    for (const q of city.buildings) if (q.x < R && q.x + q.w > L && q.y * K > T && q.y * K - q.h < B && (this.roofA.get(q.id) ?? 1) > 0.7) { const luz = marcas(q.st)?.luz; if (luz) { for (const [px, py] of luz) l(q.x + q.w / 2 + px, (q.y - q.dep / 2) * K + py, 96, 0.8); } }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  }
  private makeVig() { const cv = document.createElement('canvas'); cv.width = 180; cv.height = Math.round((180 * this.h) / this.w); const q = cv.getContext('2d')!, w = cv.width, h = cv.height; q.scale(w / 100, h / 100); const r = q.createRadialGradient(50, 48, 34, 50, 50, 76); r.addColorStop(0, 'rgba(24,34,44,0)'); r.addColorStop(0.6, 'rgba(24,34,44,.10)'); r.addColorStop(1, 'rgba(20,28,40,.46)'); q.fillStyle = r; q.fillRect(0, 0, 100, 100); return cv; }
  /** Procedural noise grain texture — adds roughness/texture to the scene. */
  private makeGrain() { const sz = 128, cv = document.createElement('canvas'); cv.width = cv.height = sz; const q = cv.getContext('2d')!, d = q.createImageData(sz, sz); let s = 91731; for (let i = 0; i < d.data.length; i += 4) { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; const v = (s >>> 0) & 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 18; } q.putImageData(d, 0, 0); return cv; }
  /** Soft radial gradient shadow for entities (cached). */
  private makeShadow() { const sz = 64, cv = document.createElement('canvas'); cv.width = sz; cv.height = Math.round(sz * 0.5); const q = cv.getContext('2d')!, g = q.createRadialGradient(sz / 2, cv.height / 2, 0, sz / 2, cv.height / 2, sz / 2); g.addColorStop(0, 'rgba(18,22,30,.38)'); g.addColorStop(0.5, 'rgba(18,22,30,.22)'); g.addColorStop(1, 'rgba(18,22,30,0)'); q.fillStyle = g; q.fillRect(0, 0, sz, cv.height); return cv; }
  /** Draw a soft elliptical shadow at world position. */
  private softShadow(c: Ctx, x: number, y: number, w: number, h: number) { if (!this.shadowGrad) this.shadowGrad = this.makeShadow(); c.drawImage(this.shadowGrad, x - w, y - h, w * 2, h * 2); }

  /** Momento do estouro: som, e tremida se for chefão. */
  private burst(q: Corpse, splat: boolean) { if (splat) sound.sfx('splat'); if (!q.boss) return; this.fx.shake = 18; this.fx.stars(q.x, up(q.y, q.z) + 120, 18); sound.sfx('boom'); }

  // ---------- personagens ----------
  private foe(c: Ctx, e: E, x: number, Y: number, m: Motion, t: number, target: number) {
    const k = enemyBy.get(e[1])!, g = CH * (e[11] === 3 ? 1.35 : 1), H = k.h * g, W = k.w * g; const age = t - m.born, spawn = Math.min(1, age / 0.45); c.save(); c.translate(x, Y); if (spawn < 1) { const sc = 0.3 + 0.7 * spawn * (2 - spawn); c.globalAlpha = spawn; c.translate(0, (1 - sc) * H * 0.5); c.scale(1, sc); }
    this.softShadow(c, 2, 3, W * 0.52, W * 0.24);
    if (e[0] === target) { c.beginPath(); c.ellipse(0, 2, W * 0.72, W * 0.34, 0, 0, 7); c.lineWidth = 6; c.strokeStyle = 'rgba(30,10,20,.45)'; c.stroke(); c.lineWidth = 3.4; c.strokeStyle = '#ff7a6e'; c.stroke(); }
    if (e[11] === 2) { c.globalAlpha = 0.22 + Math.sin(t * 7) * 0.06; ell(c, 0, 2, W * 0.95, W * 0.46, '#d9434f', 0); c.globalAlpha = 1; }
    const selo = e[12] ?? 0; if (selo !== m.selo) { if (m.selo) this.magias.solta(m.selo, x, Y, e[4], W, H); m.selo = selo; m.seloEm = t; } const relogio = selo === GELO ? m.seloEm : t;
    if (selo !== SAPO) { c.save(); c.scale(this.flip(m) * g, g); if (e[10] & 1) { c.translate(-4, 0); c.scale(1.06, 0.95); } if (e[1] === 'larapio') this.festa.mundo.larapio(c, 1, m.mv, t, (e[10] & 1) > 0); const golpe = this.golpes.pose(e[0]); m.guarda += ((e[10] & 16 ? 1 : 0) - m.guarda) * 0.22; if (e[1] !== 'larapio') drawFoe(c, e[1], { t: relogio + (e[0] % 50) * 0.37, ...golpe, state: e[6], hurt: (e[10] & 1) > 0, skin: e[9], moving: m.mv > 0.1, mv: e[6] === 3 ? 0 : m.mv, ph: m.ph, up: m.up && e[6] === 0 && !golpe ? 1 : 0, front: m.front, mod: e[11], armor: (e[10] & 8) > 0, guarda: m.guarda }, k.fly ? 60 : 0); c.restore(); }
    if (selo) selar(c, selo, W, H, t - m.seloEm, t, e[0] % 50);
    if (e[6] === 1) { const j = Math.sin(t * 40) * 1.5; c.save(); c.translate(j, -H - 34); c.beginPath(); c.moveTo(-6, -27); c.lineTo(6, -27); c.lineTo(3.500, -6); c.lineTo(-3.500, -6); c.closePath(); ink(c, '#f0525a', 4); ell(c, 0, 4, 4.500, 4.500, '#f0525a', 3.600); c.restore(); }
    if (e[6] === 3 && !selo) for (let i = 0; i < 3; i++) star(c, Math.cos(t * 4 + i * 2.1) * W * 0.4, -H - 10 + Math.sin(t * 4 + i * 2.1) * 6, 7, '#f6d04a', 5, 0.5, 2.8);
    if (e[10] & 2) for (let i = 0; i < 2; i++) { const q = Math.round(Math.sin(t * 14 + i) * 5); svg(c, `M${-12 + i * 22} -20 q-10 -20 2 ${-38 + q} q12 18 4 ${38 - q}Z`, i ? '#f6d04a' : '#e8873a', 3); }
    if (e[7] < 0.999 && !k.boss) { const w = Math.max(46, W * 0.75), y = -H - 20; box(c, -w / 2 - 2, y - 2, w + 4, 9, 4.500, 'rgba(18,18,26,.72)', 0); box(c, -w / 2, y, Math.max(5, w * e[7]), 5, 2.500, e[11] ? '#f0884a' : '#ef5a5a', 0); }
    c.restore();
  }

  private hero(c: Ctx, p: P, x: number, Y: number, m: Motion, t: number, dt: number, mine: boolean, s: Snap) {
    let l = this.looks.get(p[10]); if (!l) { l = parseLook(p[10]); this.looks.set(p[10], l); }
    if (m.attacks < 0) m.attacks = p[11]; if (m.attacks !== p[11]) { m.attacks = p[11]; m.dur = Math.min(0.55, (weaponBy.get(p[9])?.cd ?? 0.4) * 0.92); m.at = m.dur; } m.at = Math.max(0, m.at - dt);
    const st = (['idle', 'walk', 'climb', 'fall', 'dash', 'down'] as const)[p[6]] ?? 'idle'; if ((st === 'walk' || st === 'dash') && p[4] < 30 && (m.dust += dt) > (st === 'dash' ? 0.03 : 0.24)) { m.dust = 0; this.fx.dust(x, -Y, Math.cos(p[5]), Math.sin(p[5]), mix(SOIL[regionAt(city, p[2], p[3])][2], '#ffffff', 0.2)); }
    if (p[15] && (st === 'walk' || st === 'dash') && p[4] < 30 && !(p[12] & 16)) this.rastros.anda(p[0], p[15], x, (Y + m.z) / K, this.cap < 1.5);
    const mk = this.festa.marca(p[0]); if (mk === 'bonde' && p[4] > 60) { this.festa.cabine(c, x, l, t, mine ? null : p[1]); return; }
    c.save(); c.translate(x, Y); if (this.festa.voando(p[0])) { const g = 1 / (1 + m.z / 700); this.softShadow(c, 2, 3 + m.z, 40 * g, 16 * g); } else this.softShadow(c, 2, 3, 36, 14); if (mk) this.festa.atras(c, p, mk, t); if (mine) { c.beginPath(); c.ellipse(2, 1, 40, 17, 0, 0, 7); c.lineWidth = 2.600; c.strokeStyle = 'rgba(255,248,225,.75)'; c.stroke(); } else if (s.me.duelo?.[0] === p[0]) { const r = 1 + Math.sin(t * 6) * 0.05; c.beginPath(); c.ellipse(2, 1, 46 * r, 20 * r, 0, 0, 7); c.lineWidth = 5; c.strokeStyle = 'rgba(28,24,30,.7)'; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#ff4b55'; c.stroke(); }
    const f = this.flip(m), pose = { t: t + (p[0].length % 7) * 0.3, state: st, mv: st === 'walk' || st === 'idle' ? m.mv : undefined, ph: m.ph, up: m.up && st !== 'down' ? 1 : 0, front: m.front } as const; const look = m.mv > 0.2 ? [0.42, Math.sin(p[5]) * 0.35] : [0.3 + Math.sin(t * 0.6 + p[8]) * 0.2, Math.sin(t * 0.37 + p[8]) * 0.18];
    const j = st === 'down' ? null : this.magias.jeito(p[0]), sumido = (p[12] & 16) > 0; c.save(); if (p[12] & 8) aura(c, t, p[8]); posar(c, j); if (sumido) c.globalAlpha = mine ? 0.42 : 0.12; if (mk) c.globalAlpha *= this.festa.corpo(c, p, mk, t); const corpo = c.globalAlpha; c.scale(f * CH * (j?.vira ?? 1), CH); if (p[12] & 2) for (const [q, a] of [[-30, 0.14], [-16, 0.24]]) { c.globalAlpha = a; c.save(); c.translate(q, 0); drawHero(c, l, { ...pose, noShadow: true }); c.restore(); } c.globalAlpha = corpo;
    const gente = (q: Ctx) => drawHero(q, l, { ...pose, ...(j?.anda ? { state: 'walk', mv: 1 } : {}), ...(j?.costas ? { up: 1 } : {}), palma: st === 'down' ? 0 : this.palma(p[0]), cheer: !!j?.bracos || mk === 'paraq', noShadow: !!j?.alto || sumido, lookX: look[0], lookY: look[1], attack: m.at / m.dur, weapon: p[9], prest: prestigioDe(p[8]), nivelArma: p[16], ouro: !!p[14], ranged: isRanged(p[9]), blink: Math.max(0, Math.sin(t * 0.8 + p[8]) - 0.975) * 40, hurt: (p[12] & 4) > 0 && Math.sin(t * 50) > 0.2 }); if (mk === 'tostado') this.festa.tostado(c, gente); else gente(c); c.restore(); if (mk) this.festa.frente(c, p, mk, t, f < 0 ? -1 : 1); const acima = /^(batata|caixa|ing:|rei|galinha)/.test(mk) ? 64 : mk === 'fantasma' ? 16 : 0;
    if ((p[12] & 1) && !this.magias.cobre(p[0])) { const r = 62 + Math.sin(t * 4) * 2; c.globalAlpha = 0.25; ell(c, 0, -52, r, r + 2, '#cfe8f4', 0); c.globalAlpha = 0.9; c.beginPath(); c.ellipse(0, -52, r, r + 2, 0, 0, 7); c.lineWidth = 3; c.strokeStyle = '#e8f6fc'; c.stroke(); c.beginPath(); c.arc(0, -52, r - 10, 3.500, 4.400); c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke(); c.globalAlpha = 1; }
    if (!mine) { c.save(); c.translate(0, -acima); c.save(); c.translate(0, -142); const doBonde = CORES_BONDE[p[18] ?? -1]; this.tag(c, p[1], doBonde ?? 'rgba(22,28,36,.72)', doBonde && TINTA_BONDE); const meia = c.measureText(p[1]).width / 2; this.placas.set(p[0], [x, Y - acima - 142, meia + 9, this.frames]); const fala = this.falando(p[0]); if (fala) this.ondas(c, meia + 25, t); let lado = meia + (fala ? 52 : 25); if (p[12] & 32) { this.talheres(c, lado); lado += 27; } if (p[12] & 128) { this.selo(c, lado, '#3b8fd9', POMBA); lado += 27; } if (s.me.segue === p[0]) this.selo(c, lado, '#17141c', PEGADAS); emblemaNome(c, p[8], -meia - 21, -2, 34); c.restore(); box(c, -27, -128, 54, 8, 4, 'rgba(18,18,26,.72)', 0); box(c, -25, -126, Math.max(4, 50 * p[7]), 4, 2, '#8fce6a', 0); c.restore(); }
    if (st === 'down' && !(p[12] & 64)) { c.save(); c.translate(0, -84); this.tag(c, mine ? (s.me.revive > 0 ? 'LEVANTANDO…' : `${Math.max(0, Math.ceil(6 - s.me.down))}`) : 'ME LEVANTA!', '#c4434c'); c.restore(); }
    if (p[13]) this.speech(c, 24, (mine ? -136 : -172) - acima, EMOTES[p[13]]); c.restore();
  }

  /** Um golpe por vez de cada autor basta: o limite só protege aparelhos fracos em sala cheia. */
  private strike(at: Place, list: Strike[], grand: boolean) { if (!list.length) return; if (this.blows.length > 26) this.blows.shift(); this.blows.push({ at, list, t: 0, life: grand ? 0.62 : 0.5 }); }
  /** Projétil que sumiu acertou alguma coisa: aqui entra o impacto da arma que o lançou. */
  private landed(t: number) {
    for (const [id, q] of this.flying) { if (q.seen === t) continue; this.flying.delete(id); if (t - q.seen > 0.25) continue; if (q.kind === 'eshot' || q.kind === 'elob') { this.golpes.pousa(q.w, q.x, q.y, q.kind === 'elob' ? q.y + 6 : q.y + 40, q.a, CH * (enemyBy.get(q.w)?.boss ? 0.72 : 1)); continue; } const list = attackOf(q.w).land, w = weaponBy.get(q.w); if (!list.length || !w) continue;
      this.strike({ hx: q.x - Math.cos(q.a) * 60, hy: q.y - Math.sin(q.a) * 60, tx: q.x, ty: q.y, fx: q.x, fy: q.y + 40, range: w.range, aoe: Math.max(90, w.aoe), round: false, size: GRAND[w.rarity] ?? 1, seed: this.blowSeed++, art: (c) => weapons[w.id]?.(c, 0) }, list, w.rarity === 'legendary'); }
  }
  private shot(c: Ctx, id: number | string, kind: string, w: string, t: number, x: number, y: number) {
    const arm = kind === 'boom' || kind === 'lob' || kind === 'shot' ? weaponBy.get(w) : undefined;
    if (arm) {
      let q = this.flying.get(id); if (!q) this.flying.set(id, q = { x, y, a: 0, past: [], t0: t, seen: t, w, kind }); const dx = x - q.x, dy = y - q.y; if (Math.hypot(dx, dy) > 1.5) { q.a = Math.atan2(dy, dx); q.past.unshift(x, y); if (q.past.length > 16) q.past.length = 16; } q.x = x; q.y = y; q.seen = t;
      paintFlight(c, w, t - q.t0, q.a, GRAND[arm.rarity] ?? 1, q.past.map((v, i) => v - (i % 2 ? y : x)), (g) => weapons[w]?.(g, t), kind === 'boom'); return;
    }
    const p = kind === 'eshot' || kind === 'elob' ? poder(chavePoder(w, 0)) : undefined;
    if (p?.tiro) {
      let q = this.flying.get(id); if (!q) this.flying.set(id, q = { x, y, a: 0, past: [], t0: t, seen: t, w, kind }); const dx = x - q.x, dy = y - q.y; if (Math.hypot(dx, dy) > 1.5) q.a = Math.atan2(dy, dx); q.x = x; q.y = y; q.seen = t; p.tiro(c, t - q.t0, q.a, CH * (enemyBy.get(w)?.boss ? 1.5 : 1.1)); return;
    }
    if (kind === 'lob' || kind === 'boom') { ell(c, 0, 0, 14, 13, '#5a6070'); star(c, 0, 1, 7, '#e8873a', 7, 0.6, 3); }
    else if (kind === 'eshot') { ell(c, 0, 0, 10, 8, '#f2cf66', 3); ell(c, -3, -2, 3, 2, '#fff', 0); }
    else if (kind === 'elob') { ell(c, 0, 0, 16, 16, w === 'bule' ? '#7a4a28' : '#8dbb4a', 3.6); ell(c, -5, -6, 4, 3, '#fff', 0); }
    else { c.rotate(t * 15); c.scale(0.68, 0.68); food(c); }
  }
  /** Selo verde com ondinhas ao lado do nome de quem está falando. */
  private ondas(c: Ctx, x: number, t: number) { ell(c, x, 0, 12, 12, '#2f9e62', 0); c.fillStyle = '#fff'; for (let i = -1; i < 2; i++) { const a = 4 + 4.5 * Math.abs(Math.sin(t * 9 + i * 1.7)); c.beginPath(); c.roundRect(x + i * 5 - 1.5, -a, 3, a * 2, 1.5); c.fill(); } }
  /** Garfo e faca cruzados: esta pessoa está num duelo. */
  private talheres(c: Ctx, x: number) { ell(c, x, 0, 12.5, 12.5, '#e2343f', 0); c.save(); c.translate(x - 8.4, -8.4); c.scale(0.7, 0.7); c.lineWidth = 2.900; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.stroke(TALHERES); c.restore(); }
  /** Selo redondo ao lado do nome: pomba (Modo paz) e pegadas (estou seguindo esta pessoa). */
  private selo(c: Ctx, x: number, cor: string, d: Path2D) { ell(c, x, 0, 12.5, 12.5, cor, 0); c.save(); c.translate(x - 9, -9); c.scale(0.75, 0.75); c.fillStyle = '#fff'; c.fill(d); c.restore(); }
  private tag(c: Ctx, text: string, color: string, tinta = '#fff') { c.font = "800 15px 'Archivo Variable', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(text).width + 18; box(c, -w / 2, -11, w, 22, 11, color, 0); c.fillStyle = tinta; c.fillText(text, 0, 1); }
  private bubble(c: Ctx, x: number, y: number, text: string) { const s = sprite('balao' + text, 70, 90, 35, 45, (q) => { begin(q); svg(q, 'M-17-18 Q0-25 17-18 Q24 0 17 16 L4 18 L-5 30 L-7 18 L-17 16 Q-24 0-17-18Z', '#fff', 3.8); q.font = "900 24px 'Archivo Variable', sans-serif"; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = C.tomate; q.fillText(text, 0, 1); }); put(c, s, x, y); }
  private speech(c: Ctx, x: number, y: number, text: string) { c.font = "850 19px 'Archivo Variable', sans-serif"; const w = c.measureText(text).width + 26; c.save(); c.translate(x, y); poly(c, [2, 10, -10, 27, 18, 12], '#fff', 3.6); box(c, -14, -22, w, 36, 13, '#fff', 3.6); c.fillStyle = '#fff'; c.fillRect(3, 6, 13, 6); c.fillStyle = INK; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(text, -1, -4); c.restore(); }

  /** Ponto da borda para a seta. Em pé fica entre o topo e os botões; deitado, sobe e desce mais no meio, onde não há nada. */
  private borda(sx: number, sy: number, m: number): [number, number] {
    const X = Math.max(m, Math.min(this.w - m, sx)); if (this.h >= 520) return [X, Math.max(190, Math.min(this.h - 190, sy))];
    const livre = X > 250 && X < this.w - 250; return [X, Math.max(livre ? m + 8 : 190, Math.min(this.h - (livre ? m + 22 : 136), sy))];
  }
  /** Dá para ver na tela, sem contar o que fica atrás dos botões. */
  private vista(sx: number, sy: number) { const baixa = this.h < 520; return sx > 20 && sx < this.w - 20 && sy > (baixa ? 20 : 80) && sy < this.h - (baixa ? 24 : 130); }
  private usadas: [number, number][] = [];
  /** Quem está batendo as mãos agora e desde quando. */
  private palmas = new Map<string, number>();
  private palma(id: string) { const t = this.palmas.get(id); if (t === undefined) return 0; const q = (performance.now() - t) / 760; if (q >= 1) { this.palmas.delete(id); return 0; } return q < 0.25 ? Math.sin((q / 0.25) * Math.PI / 2) : q < 0.55 ? 1 : 1 - ((q - 0.55) / 0.45) ** 2; }
  /** Alguém do bonde caiu fora da tela: rosto, seta e distância, até levantar. */
  private socorro(c: Ctx, p: P, sx: number, sy: number, longe: string, t: number) {
    let [X, Y] = this.borda(sx, sy, 38); const a = Math.atan2(sy - Y, sx - X), cor = '#ff5a50', passo = this.h >= 520 ? [0, Y > this.h / 2 ? -70 : 70] : [X > this.w / 2 ? -62 : 62, 0];
    while (this.usadas.some(([x, y]) => Math.abs(x - X) < 56 && Math.abs(y - Y) < 64)) { X += passo[0]; Y += passo[1]; } this.usadas.push([X, Y]); let l = this.looks.get(p[10]); if (!l) { l = parseLook(p[10]); this.looks.set(p[10], l); }
    c.save(); c.translate(X, Y); c.save(); c.rotate(a); c.translate(Math.sin(t * 6) * 2, 0); poly(c, [34, 0, 21, -9, 21, 9], cor, 0); c.restore(); c.save(); c.beginPath(); c.arc(0, 0, 20, 0, 7); c.fillStyle = '#cbb583'; c.fill(); c.clip(); c.translate(-1, 27); c.scale(0.32, 0.32); drawHero(c, l, { t, state: 'idle', noShadow: true, lookX: Math.cos(a) * 0.4, lookY: Math.sin(a) * 0.3, prest: prestigioDe(p[8]) }); c.restore();
    c.beginPath(); c.arc(0, 0, 20, 0, 7); c.lineWidth = 3; c.strokeStyle = cor; c.stroke(); c.font = "800 12px 'Archivo Variable', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(longe).width + 16; c.fillStyle = 'rgba(19,24,32,.82)'; c.beginPath(); const e = Math.sin(a) > 0.6 ? -45 : 26; c.roundRect(-w / 2, e, w, 19, 10); c.fill(); c.fillStyle = '#fff'; c.fillText(longe, 0, e + 10); c.restore();
  }
  /** Marcas na borda: missão (dourada), jogadores (azul, ou a cor de cada um do bonde), ponto marcado e chefões (vermelha). */
  private pointers(c: Ctx, s: Snap, mx: number, my: number, t: number) {
    begin(c); const arrow = (x: number, y: number, z: number, color: string, label: string) => {
      const sx = (x - this.camX) * this.s + this.w / 2, sy = this.mid() + (y * K - z - this.camY - 40) * this.s; if (this.vista(sx, sy)) { if (color !== '#f0c14b') return; c.save(); c.translate(sx, sy - 78 * this.s - 14 + Math.sin(t * 4) * 4); poly(c, [0, -12, 10, 0, 0, 12, -10, 0], '#ffe08a', 0); c.lineWidth = 2; c.strokeStyle = 'rgba(110,70,10,.7)'; c.stroke(); c.restore(); return; }
      const [X, Y] = this.borda(sx, sy, 34), a = Math.atan2(sy - Y, sx - X); c.save(); c.translate(X, Y); c.save(); c.rotate(a); c.translate(Math.sin(t * 4) * 2, 0); poly(c, [27, 0, 15, -8, 15, 8], color, 0); c.restore(); ell(c, 0, 0, 17, 17, 'rgba(22,28,36,.74)', 0); c.beginPath(); c.arc(0, 0, 17, 0, 7); c.lineWidth = 2.200; c.strokeStyle = color; c.stroke(); c.font = "800 11px 'Archivo Variable', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(label, 0, 1); c.restore();
    };
    const meters = (x: number, y: number) => `${Math.max(1, Math.round(Math.hypot(x - mx, y - my) / 100))}m`;
    const naTela = (x: number, y: number, z: number): [number, number, boolean] => { const sx = (x - this.camX) * this.s + this.w / 2, sy = this.mid() + (y * K - z - this.camY - 40) * this.s; return [sx, sy, this.vista(sx, sy)]; }; this.usadas.length = 0;
    for (const p of s.P) if (p[0] !== s.me.id) { const cor = CORES_BONDE[p[18] ?? -1]; if (cor && p[6] === 5 && !(p[12] & 64)) { const [sx, sy, v] = naTela(p[2], p[3], p[4]); if (!v) this.socorro(c, p, sx, sy, meters(p[2], p[3]).replace('m', ' m'), t); } else arrow(p[2], p[3], p[4], cor ?? '#7fc4e8', p[1].slice(0, 2).toUpperCase()); }
    const q = s.me.ponto; if (q) { const [sx, sy, v] = naTela(q[0], q[1], 0), cor = CORES_BONDE[q[2]] ?? '#fff'; if (!v) arrow(q[0], q[1], 0, cor, meters(q[0], q[1])); else { c.save(); c.translate(sx, sy + 40 * this.s + Math.min(0, Math.sin(t * 4) * 5)); alfinete(c, cor, 12); c.restore(); } }
    for (const b of s.X) if (Math.hypot(b[0] - mx, b[1] - my) < 6000) arrow(b[0], b[1], 0, '#f0625c', meters(b[0], b[1]));
    if (s.R && s.R[0] !== s.me.id && Math.hypot(s.R[1] - mx, s.R[2] - my) < 9000) arrow(s.R[1], s.R[2], 0, '#ff8ad0', 'REI');
    if (s.me.goal && Math.hypot(s.me.goal[0] - mx, s.me.goal[1] - my) > 90) arrow(s.me.goal[0], s.me.goal[1], s.me.goal[2] ?? 0, '#f0c14b', meters(s.me.goal[0], s.me.goal[1]));
  }
}

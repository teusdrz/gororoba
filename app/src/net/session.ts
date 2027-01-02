import { city, LocalWorld, type Profile } from '../core';
import { api, SERVER, type Invite, type Mate, type News, type Ticket } from './api';

/** id, nome, x, y, z, ângulo, estado, vida, nível, arma, visual, golpes, sinais, fala. */
/** Os últimos só vêm do servidor novo: arma de ouro, rastro, nível da arma, se um não machuca o outro (1) e a cor no meu bonde (-1: não é do bonde). Sinais: 32 em duelo, 64 levantando de um duelo. */
export type P = [string, string, number, number, number, number, number, number, number, string, string, number, number, number, number?, string?, number?, number?, number?];
/** id, tipo, x, y, z, ângulo, estado, vida, nível, pele, sinais, reforço (1 capacete, 2 fúria, 3 gigante), marca de poder (selos.ts). */
export type E = [number, string, number, number, number, number, number, number, number, number, number, number, number];
export interface Snap {
  t: number; now: number;
  me: { id: string; hp: number; max: number; dash: number; combo: number; comboT: number; tense: number; pw: [number, number]; target: number; down: number; revive: number; chest: number; goal?: [number, number, number];
    /** Botão da vez (o que é, texto, se já dá para usar) e quadro da brincadeira (ícone, título, texto, segundos ou -1). */
    acao?: [string, string, number]; festa?: [string, string, string, number];
    /** Duelo em andamento: com quem, segundos da contagem (0 = valendo) e segundos que faltam. Desafio esperando resposta: de quem e segundos. */
    duelo?: [string, number, number]; desafio?: [string, number];
    /** Ponto marcado no mapa por alguém do bonde: x, y, cor, quem marcou e o nome. */
    ponto?: [number, number, number, string, string];
    /** Modo paz: ligado, segundos até poder ligar, segundos de proteção depois de desligar. Só vem de servidor que conhece Toca aqui, Seguir e Modo paz. */
    paz?: [number, number, number]; segue?: string };
  P: P[]; E: E[]; B: [number, string, string, number, number, number][]; K: [number, string, number, number, number][]; S: [number, number, number, number, number, string][];
  Z: [number, number, number, number][]; D: [number, number, number][]; O: number[]; X: [number, number, string][]; ev: (string | number)[][]; profile?: Profile;
  T?: [string, number[]][]; tc?: number;
  /** Nuvens tóxicas dos chefões: de quem é, x, y, z, raio e segundos que faltam. */
  N?: [string, number, number, number, number, number][];
  /** Versão do mapa que o servidor está usando. */
  mapa?: number;
  /** Brincadeiras: coisas soltas (id, tipo, x, y, z), o que cada um carrega ou virou, onde está o rei e o caldo do Panelão. */
  G?: [number, string, number, number, number][]; L?: [string, string][]; R?: [string, number, number]; F?: [number, number];
  /** Acontecimento do mundo: qual é, segundos (negativo = falta começar), lugar, altura, situação, texto, meus pontos, minha colocação, se dá para ir de paraquedas, andamento e os três primeiros. */
  W?: { k: string; t: number; x: number; y: number; z: number; lugar: number; est: number; txt: string; meu: number; pos: number; ir: number; q: number; top: [string, string, number][];
    /** Só nas salas: quanto dura a rodada, larápios presos e tesouros que ainda estão enterrados. */
    dura?: number; presos?: number; faltam?: number; todos?: number };
  /** Dinâmica da sala; não vem no mundo aberto. */
  sala?: string;
  /** Batatona: 1 cantando de costas, 2 olhando, 3 esperando a turma; e o andamento da cantiga. */
  Q?: [number, number];
}
export interface ActResult { ok: boolean; message: string }
export interface Session {
  readonly online: boolean; readonly code: string;
  /** Dinâmica desta sala (pescaria, ladrao, tesouro) ou vazio no mundo aberto. */
  readonly sala: string;
  onSnap: (s: Snap) => void; onProfile: (p: Profile) => void; onStatus: (s: 'open' | 'retry' | 'closed', why?: string) => void;
  /** Voz de outro jogador: 1 byte com o tamanho do nome, o nome e o som. Só online. */
  onVoice: (b: Uint8Array) => void;
  /** Recado de outro jogador (pedido de amizade, resposta de convite) enquanto se joga. Só online. */
  onNews: (e: News) => void;
  /** Convite para jogar junto. Nulo: o que estava na tela deixou de valer. Só online. */
  onInvite: (i: Invite | null) => void;
  /** Como está o bonde. Nulo: não estou em nenhum, e às vezes o porquê. Só online, e só de servidor que tem bonde. */
  onBonde: (l: Mate[] | null, porque?: string) => void;
  start(): void; stop(): void; send(cmd: string): void; voice(b: Uint8Array): void; act(action: string, arg: string, arg2?: string): Promise<ActResult>;
}
const nothing = () => {};

/** Partida no próprio aparelho: modo visitante. O progresso fica salvo só aqui. */
const SAVE = 'gororoba.visitante.v1';
export class LocalSession implements Session {
  readonly online = false; readonly code = ''; readonly sala = '';
  onSnap: Session['onSnap'] = nothing; onProfile: Session['onProfile'] = nothing; onStatus: Session['onStatus'] = nothing;
  private w = new LocalWorld('visitante', 'Você', Date.now(), Math.floor(Math.random() * 1e9)); private timer = 0; private n = 0; private last = 0; playing = false;
  /** Quem joga como visitante começa de dia: o ciclo de 3 h + 3 h conta da primeira vez que a pessoa abriu. */
  shift = LocalSession.clock();
  private static clock() { const k = 'gororoba.relogio', cycle = 6 * 3600_000; let t = Date.now(); try { t = Number(localStorage.getItem(k)) || t; localStorage.setItem(k, String(t)); } catch { /* começa de dia sempre */ } return 600_000 - (t % cycle); }
  constructor() {
    try { const s = JSON.parse(localStorage.getItem(SAVE) ?? 'null') as { n: Record<string, number>; s: Record<string, string> } | null; if (s) { for (const k in s.n) this.w.loadNumber(k, s.n[k]); for (const k in s.s) this.w.loadText(k, s.s[k]); } } catch { /* começa do zero */ }
  }
  profile(): Profile { return JSON.parse(this.w.profileJson()) as Profile; }
  start() {
    if (!this.playing) this.w.start(); this.playing = true; this.last = performance.now(); this.onStatus('open'); clearInterval(this.timer);
    this.timer = window.setInterval(() => {
      const now = performance.now(); let dt = Math.min(0.25, (now - this.last) / 1000); this.last = now;
      while (dt > 0.001) { const s = Math.min(0.05, dt); this.w.tick(s, Date.now() + this.shift); dt -= s; }
      if (++this.n % 2 === 0) { const s = JSON.parse(this.w.snapshot(0.1)) as Snap; if (s.profile) this.onProfile(s.profile); this.onSnap(s); }
      if (this.n % 100 === 0) this.save();
    }, 50);
  }
  stop() { clearInterval(this.timer); this.save(); }
  onVoice: Session['onVoice'] = nothing; onNews: Session['onNews'] = nothing; onInvite: Session['onInvite'] = nothing; onBonde: Session['onBonde'] = nothing;
  send(cmd: string) { this.w.command(cmd); }
  voice() { /* sozinho não tem com quem falar */ }
  async act(action: string, arg: string, arg2 = '') { const r = JSON.parse(this.w.act(action, arg, arg2)) as ActResult; this.onProfile(this.profile()); this.save(); return r; }
  private save() { try { localStorage.setItem(SAVE, this.w.save()); } catch { /* armazenamento bloqueado */ } }
  static wipe() { try { localStorage.removeItem(SAVE); } catch { /* idem */ } }
}

/** Partida online. Reconecta sozinha se a internet piscar. */
export class OnlineSession implements Session {
  readonly online = true; code: string; readonly sala: string;
  onSnap: Session['onSnap'] = nothing; onProfile: Session['onProfile'] = nothing; onStatus: Session['onStatus'] = nothing;
  private ws: WebSocket | null = null; private dead = false; private tries = 0; private heard = 0; private busy = false; private velho = false; private watch = 0; private actGuard = 0;
  constructor(private ticket: Ticket) { this.code = ticket.code; this.sala = ticket.sala ?? ''; }
  start() { this.open(); clearInterval(this.watch); this.watch = window.setInterval(() => this.check(), 1000); }
  /** Rede que morre em silêncio não avisa: 4 s sem notícia do servidor já conta como queda. */
  private check() { if (this.dead || this.busy || !this.ws || performance.now() - this.heard < 4000) return; const old = this.ws; this.ws = null; old.close(); void this.retry(); }
  private open() {
    this.heard = performance.now() + 2000;
    const ws = new WebSocket(`${SERVER.replace(/^http/, 'ws')}/ws/game?ticket=${encodeURIComponent(this.ticket.ticket)}`); this.ws = ws; ws.binaryType = 'arraybuffer';
    ws.onopen = () => { this.heard = performance.now(); this.velho = false; this.send(`mapa:${city.versao}`); this.send('social:1'); this.send('social:2'); this.send('roda:1'); this.send('social:3'); this.onStatus('open'); };
    ws.onmessage = (m) => { if (this.ws !== ws) return; this.heard = performance.now(); this.tries = 0; if (typeof m.data !== 'string') { this.onVoice(new Uint8Array(m.data as ArrayBuffer)); return; } const s = JSON.parse(m.data) as Snap & { social?: News; invite?: Invite | null; bonde?: Mate[] | null; why?: string }; if (s.social) { this.onNews(s.social); return; } if (s.invite !== undefined) { this.onInvite(s.invite); return; } if (s.bonde !== undefined) { this.onBonde(s.bonde, s.why); return; } if (s.profile && performance.now() - this.actGuard > 3000) this.onProfile(s.profile); if (this.mesmoMapa(s.mapa ?? 1)) this.onSnap(s); };
    ws.onclose = (e) => { if (this.dead || this.ws !== ws) return; if (e.code === 4001) { this.dead = true; this.onStatus('closed', 'Sua conta entrou em outro aparelho.'); return; } void this.retry(); };
  }
  /** Site e servidor sobem em minutos diferentes: enquanto os mapas não batem, ninguém anda por dentro de parede. */
  private mesmoMapa(v: number) {
    if (v === city.versao) { if (this.velho) { this.velho = false; this.onStatus('open'); } return true; }
    if (v > city.versao) { const k = 'gororoba.recarrega'; let foi = ''; try { foi = sessionStorage.getItem(k) ?? ''; sessionStorage.setItem(k, String(v)); } catch { foi = String(v); } if (foi !== String(v)) { this.stop(); location.reload(); } else if (!this.dead) { this.stop(); this.onStatus('closed', 'O mapa mudou. Feche e abra o jogo para ver o novo.'); } return false; }
    if (!this.velho) { this.velho = true; this.onStatus('retry', 'O mundo está recebendo o mapa novo. Leva uns minutinhos.'); } return false;
  }
  private async retry() {
    if (this.busy) return; this.busy = true; this.onStatus('retry');
    try {
      while (!this.dead && this.tries < 8) {
        await new Promise((r) => setTimeout(r, Math.min(6000, 500 * 2 ** this.tries++)));
        if (this.dead) return;
        try { this.ticket = await api.join(this.code); if (!this.dead) this.open(); return; } catch { /* tenta de novo */ }
      }
    } finally { this.busy = false; }
    if (!this.dead) { this.dead = true; clearInterval(this.watch); this.onStatus('closed', 'A conexão caiu. Seu progresso está salvo.'); }
  }
  stop() { this.dead = true; clearInterval(this.watch); this.send('bye'); this.ws?.close(1000); }
  onVoice: Session['onVoice'] = nothing; onNews: Session['onNews'] = nothing; onInvite: Session['onInvite'] = nothing; onBonde: Session['onBonde'] = nothing;
  send(cmd: string) { if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(cmd); }
  /** Internet engasgada: a voz espera a vez dela e não atrasa os comandos do jogo. */
  voice(b: Uint8Array) { if (this.ws?.readyState === WebSocket.OPEN && this.ws.bufferedAmount < 6000) this.ws.send(b as Uint8Array<ArrayBuffer>); }
  async act(action: string, arg: string, arg2 = '') { this.actGuard = performance.now(); const r = await api.act(action, arg, arg2); this.actGuard = performance.now(); this.onProfile(r.profile as Profile); return r; }
}

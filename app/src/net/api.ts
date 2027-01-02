import { Capacitor } from '@capacitor/core';
import { SecureStorage } from '@aparajita/capacitor-secure-storage';

export const SERVER: string = (import.meta.env.VITE_SERVER_URL as string | undefined) ?? (import.meta.env.MODE === 'production' ? 'https://gororoba.onrender.com' : 'http://localhost:8080');
export const TERMS_VERSION = '2026-12-24';

export interface Tokens { accessToken: string; refreshToken: string; expiresIn: number; player: Account }
export interface Account { id: string; username: string; friendCode: string }
/** Onde a pessoa está: no mesmo mundo, em outro, no menu, fora do jogo ou vazio (ela escolheu não mostrar, ou não é amiga). */
export type Place = 'aqui' | 'mundo' | 'menu' | 'fora' | '';
/** Os quatro últimos só vêm do servidor novo. */
export interface Friend { id: string; username: string; level: number; look: string; status: 'friend' | 'sent' | 'received'; online: boolean; room: string | null; place?: Place; players?: number; visit?: boolean; seen?: number; call?: boolean }
export interface Card { id: string; username: string; level: number; look: string; weapon: string; weaponLevel: number; kills: number; tie: 'eu' | 'amigo' | 'enviado' | 'recebido' | 'bloqueado' | ''; place: Place; players: number; capacity: number; visit: boolean; seen: number;
  /** Dá para chamar, dá para pedir para entrar, segundos do convite em aberto e segundos até poder chamar de novo. */
  call?: boolean; ask?: boolean; open?: number; wait?: number;
  /** Bonde: "chama" (dá para chamar), "junto" (já é do meu), "lider" (é do meu e eu posso tirar). [go]: está em outro mundo e dá para ir até lá. */
  squad?: '' | 'chama' | 'junto' | 'lider'; go?: boolean }
/** Alguém do bonde, e onde está: no meu mundo, em outro, sem conexão ou fora do mundo. */
export interface Mate { id: string; username: string; look: string; color: number; leader: boolean; state: 'aqui' | 'mundo' | 'caiu' | 'fora' }
/** Convite na tela: "chama" para o mundo da pessoa, "pede" para entrar no meu, "abre" (ela deixou eu entrar), "bonde" (entra no bonde dela) ou "junto" (o líder foi para outro mundo). Falta em milissegundos. */
export interface Invite { n: number; kind: 'chama' | 'pede' | 'abre' | 'bonde' | 'junto'; id: string; username: string; look: string; players: number; left: number }
export interface Called { message: string; full: boolean; ticket: Ticket | null }
export interface News { n: number; kind: 'pedido' | 'amigo' | 'nao' | 'cheio'; id: string; username: string; look: string }
export interface Prefs { voice: 'todos' | 'amigos' | 'ninguem'; visit: 'amigos' | 'ninguem'; call?: 'todos' | 'amigos' | 'ninguem'; online: boolean; guarded: boolean; message: string }
export interface Ticket { code: string; ticket: string; /** Dinâmica da sala, quando não é o mundo aberto. */ sala?: string }
export interface PublicRoom { code: string; name: string; owner: string; ownerId?: string; players: number; capacity: number }
export class ApiError extends Error { constructor(public status: number, message: string, public fields: Record<string, string> = {}) { super(message); } }

/**
 * O token de acesso vive só na memória. O de renovação fica no cofre do aparelho
 * (Keychain no iPhone, Keystore no Android); no navegador, usado só em desenvolvimento,
 * fica no sessionStorage.
 */
const native = Capacitor.isNativePlatform();
const KEY = 'gororoba.refresh';
const vault = {
  async get(): Promise<string | null> { try { return native ? ((await SecureStorage.get(KEY)) as string | null) : sessionStorage.getItem(KEY); } catch { return null; } },
  async set(v: string | null) { try { if (native) { if (v) await SecureStorage.set(KEY, v); else await SecureStorage.remove(KEY); } else if (v) sessionStorage.setItem(KEY, v); else sessionStorage.removeItem(KEY); } catch { /* sem cofre: a pessoa entra de novo */ } },
};

let access: string | null = null;
let renewing: Promise<boolean> | null = null;
export let account: Account | null = null;
export let onSignedOut: () => void = () => {};
export const setOnSignedOut = (f: () => void) => { onSignedOut = f; };

async function raw(method: string, path: string, body?: unknown): Promise<Response> {
  const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 30000);
  try {
    return await fetch(SERVER + path, { method, signal: ctl.signal, headers: { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(access ? { Authorization: `Bearer ${access}` } : {}) }, body: body !== undefined ? JSON.stringify(body) : undefined });
  } catch { throw new ApiError(0, 'Sem conexão com o servidor. Confira sua internet e tente de novo.'); } finally { clearTimeout(timer); }
}
async function read<T>(r: Response): Promise<T> {
  const text = await r.text(); let data: unknown = null; try { data = text ? JSON.parse(text) : null; } catch { /* resposta sem JSON */ }
  if (!r.ok) { const p = data as { message?: string; fields?: Record<string, string> } | null; throw new ApiError(r.status, p?.message ?? 'Algo deu errado. Tente de novo.', p?.fields); }
  return data as T;
}
async function keep(t: Tokens) { access = t.accessToken; account = t.player; await vault.set(t.refreshToken); return t.player; }

function renew(): Promise<boolean> {
  renewing ??= (async () => {
    try { const rt = await vault.get(); if (!rt) return false; const r = await raw('POST', '/api/auth/refresh', { refreshToken: rt }); if (!r.ok) { if (r.status === 401) await vault.set(null); return false; } await keep(await read<Tokens>(r)); return true; }
    finally { renewing = null; }
  })();
  return renewing;
}
async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  let r = await raw(method, path, body);
  if (r.status === 401 && access) { access = null; if (await renew()) r = await raw(method, path, body); else { account = null; onSignedOut(); throw new ApiError(401, 'Sua sessão terminou. Entre de novo.'); } }
  return read<T>(r);
}

export const api = {
  /** Envia um GET leve para acordar o servidor (Render free tier dorme). */
  wake: () => { void fetch(SERVER, { method: 'HEAD' }).catch(() => {}); },
  resume: async () => { try { return (await renew()) ? account : null; } catch { return null; } },
  register: async (b: { username: string; email: string; password: string; acceptTerms: boolean; acceptPrivacy: boolean }) => keep(await call<Tokens>('POST', '/api/auth/register', { ...b, termsVersion: TERMS_VERSION })),
  login: async (login: string, password: string) => keep(await call<Tokens>('POST', '/api/auth/login', { login, password })),
  logout: async () => { const rt = await vault.get(); access = null; account = null; await vault.set(null); if (rt) try { await raw('POST', '/api/auth/logout', { refreshToken: rt }); } catch { /* já saiu daqui */ } },
  forgot: (email: string) => call<void>('POST', '/api/auth/forgot', { email }),
  reset: (email: string, code: string, password: string) => call<void>('POST', '/api/auth/reset', { email, code, password }),
  profile: () => call<unknown>('GET', '/api/profile'),
  act: (action: string, arg: string, arg2 = '') => call<{ ok: boolean; message: string; profile: unknown }>('POST', '/api/profile/actions', { action, arg, arg2 }),
  friends: () => call<Friend[]>('GET', '/api/friends'),
  addFriend: (who: string) => call<{ message: string }>('POST', '/api/friends', { who }),
  acceptFriend: (id: string) => call<void>('POST', `/api/friends/${id}/accept`),
  removeFriend: (id: string) => call<void>('DELETE', `/api/friends/${id}`),
  blockFriend: (id: string) => call<void>('POST', `/api/friends/${id}/block`),
  room: (mode: 'private' | 'public', name = '') => call<Ticket>('POST', '/api/rooms', { mode, name }),
  rooms: () => call<PublicRoom[]>('GET', '/api/rooms'),
  join: (code: string) => call<Ticket>('POST', `/api/rooms/${encodeURIComponent(code)}/join`),
  quick: () => call<Ticket>('POST', '/api/rooms/quick'),
  /** Dinâmicas que o servidor tem abertas e quanta gente joga cada uma. */
  halls: () => call<{ halls: { type: string; name: string; players: number }[] }>('GET', '/api/halls'),
  hall: (type: string, mode: 'private' | 'public') => call<Ticket>('POST', `/api/halls/${encodeURIComponent(type)}`, { mode }),
  joinFriend: (id: string) => call<Ticket>('POST', `/api/friends/${id}/join`),
  ping: (since: number) => call<{ n: number; waiting: number; news: News[]; invite?: Invite | null }>('POST', '/api/social/ping', { since, version: 3 }),
  prefs: () => call<Prefs>('GET', '/api/social/prefs'),
  choose: (key: string, value: string) => call<Prefs>('POST', '/api/social/prefs', { key, value }),
  guardian: (code: string) => call<Prefs>('POST', '/api/social/guardian', { code }),
  blocked: () => call<{ id: string; username: string; look: string }[]>('GET', '/api/social/blocked'),
  card: (id: string) => call<Card>('GET', `/api/players/${id}`),
  call: (id: string, novo = false) => call<Called>('POST', `/api/players/${id}/call`, { world: novo ? 'novo' : '' }),
  ask: (id: string) => call<Called>('POST', `/api/players/${id}/ask`),
  squad: (id: string) => call<Called>('POST', `/api/players/${id}/bonde`),
  expel: (id: string) => call<void>('DELETE', `/api/players/${id}/bonde`),
  leaveSquad: () => call<void>('DELETE', '/api/bonde'),
  answer: (n: number, sim: boolean) => call<Called>('POST', `/api/invites/${n}`, { answer: sim ? 'sim' : 'nao' }),
  befriend: (id: string) => call<{ message: string }>('POST', `/api/players/${id}/friend`),
  unblock: (id: string) => call<void>('DELETE', `/api/players/${id}/block`),
  report: (id: string, reason: string) => call<{ message: string }>('POST', `/api/players/${id}/report`, { reason }),
  ranking: () => call<{ id?: string; username: string; level: number; look: string; kills: number; me: boolean }[]>('GET', '/api/ranking'),
  exportData: () => call<unknown>('GET', '/api/me/export'),
  deleteAccount: async (password: string) => { await call<void>('DELETE', '/api/me', { password }); access = null; account = null; await vault.set(null); },
};

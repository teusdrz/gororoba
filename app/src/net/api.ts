import { Capacitor } from '@capacitor/core';
import { SecureStorage } from '@aparajita/capacitor-secure-storage';

export const SERVER: string = (import.meta.env.VITE_SERVER_URL as string | undefined) ?? (import.meta.env.MODE === 'production' ? 'https://gororoba.onrender.com' : 'http://localhost:8080');
export const TERMS_VERSION = '2026-12-24';

export interface Tokens { accessToken: string; refreshToken: string; expiresIn: number; player: Account }
export interface Account { id: string; username: string; friendCode: string }
export interface Friend { id: string; username: string; level: number; look: string; status: 'friend' | 'sent' | 'received'; online: boolean; room: string | null }
export interface Ticket { code: string; ticket: string }
export interface PublicRoom { code: string; name: string; owner: string; players: number; capacity: number }
export class ApiError extends Error { constructor(public status: number, message: string) { super(message); } }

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
  if (!r.ok) throw new ApiError(r.status, (data as { message?: string } | null)?.message ?? 'Algo deu errado. Tente de novo.');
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
  register: async (b: { username: string; email: string; password: string; birthDate: string; guardianEmail?: string; acceptTerms: boolean; acceptPrivacy: boolean }) => keep(await call<Tokens>('POST', '/api/auth/register', { ...b, termsVersion: TERMS_VERSION })),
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
  joinFriend: (id: string) => call<Ticket>('POST', `/api/friends/${id}/join`),
  ranking: () => call<{ username: string; level: number; look: string; kills: number; me: boolean }[]>('GET', '/api/ranking'),
  exportData: () => call<unknown>('GET', '/api/me/export'),
  deleteAccount: async (password: string) => { await call<void>('DELETE', '/api/me', { password }); access = null; account = null; await vault.set(null); },
  shopPix: (itemId: string, email: string) => call<{ purchaseId: string; qrCode: string; pixCode: string; centavos: number }>('POST', '/api/shop/pix', { itemId, email }),
  shopStatus: (purchaseId: string) => call<{ id: string; status: string; item: string; credited: boolean }>('GET', `/api/shop/status/${encodeURIComponent(purchaseId)}`),
};

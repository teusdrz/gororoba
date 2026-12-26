import type { Profile } from '../core';
import { account, api } from '../net/api';
import { LocalSession, type Session } from '../net/session';
import { sound } from '../audio/audio';
import { toast } from './dom';

export const DEMO = import.meta.env.MODE === 'demo';
/** Estado do app. Quem manda nos números é sempre o servidor (ou o mundo local, no modo visitante). */
export const S = { profile: null as Profile | null, guest: null as LocalSession | null, session: null as Session | null };
const listeners = new Set<(p: Profile) => void>();
export const onProfile = (f: (p: Profile) => void) => { listeners.add(f); return () => listeners.delete(f); };
export function setProfile(p: Profile) { S.profile = p; listeners.forEach((f) => f(p)); }
export const isGuest = () => !account;
export function guest() { S.guest ??= new LocalSession(); S.guest.onProfile = setProfile; setProfile(S.guest.profile()); return S.guest; }
export async function loadProfile() { setProfile((await api.profile()) as Profile); }

const loud: Record<string, string> = { craft: 'craft', boost: 'craft', buy: 'level', buypreset: 'level', upgrade: 'level', claim: 'mission', wear: 'click', weapon: 'click', power: 'click', swapjob: 'click' };
export async function act(action: string, arg: string, arg2 = '') {
  try {
    const r = S.session ? await S.session.act(action, arg, arg2) : isGuest() ? await guest().act(action, arg, arg2) : await api.act(action, arg, arg2).then((q) => { setProfile(q.profile as Profile); return q; });
    if (action !== 'tutorial') { sound.sfx(r.ok ? (loud[action] ?? 'click') : 'no'); if (r.message) toast(r.message); }
    return r.ok;
  } catch (e) { toast((e as Error).message); return false; }
}
export const num = (k: string) => S.profile?.nums[k] ?? 0;
export function tierReady() { return (S.profile?.ach ?? []).filter((a) => a[3] > 0 && a[2] >= a[3]).length; }

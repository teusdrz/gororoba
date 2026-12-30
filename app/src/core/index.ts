/** Dados do jogo vindos do módulo Kotlin (o mesmo código que roda no servidor). */
import { catalogJson, mapJson, LocalWorld, routeOf } from './gororoba-core.mjs';
import type { House } from '../art/build';

export interface Part { id: string; name: string }
export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';
export interface Weapon { id: string; name: string; desc: string; kind: string; rarity: Rarity; dmg: number; cd: number; range: number; aoe: number; fx: string; lvl: number; price: number; recipe: Record<string, number> }
/** Uma ação do poder: o que faz, em que segundo, raio, quantas vezes e de quanto em quanto tempo. */
export interface Act { do: string; at: number; r: number; n: number; gap: number; from: 'aqui' | 'comigo' | 'alvo' | 'caca'; time: number; w: number; hit: boolean; grow: boolean; sweep: boolean; back: boolean; mark: number; stun: number }
/** `hero` é o personagem dono do poder ('' = quem está começando). `dur` é a duração da animação em cada nível. */
export interface Power { id: string; name: string; desc: string; hero: string; lvl: number; cd: number; dur: number[]; acts: Act[] }
/** Poder do personagem em uso, com o nível, o preço do próximo (-1 = máximo) e a ficha [nome, agora, próximo nível]. */
export interface MyPower { id: string; lvl: number; max: number; cost: number; cd: number; ficha: [string, string, string][] }
export interface Upgrade { id: string; name: string; desc: string; max: number }
export interface Cosmetic { id: string; slot: string; name: string; rarity: Rarity; strength: number; health: number; price: number; cloth: number; lvl: number }
export interface Enemy { id: string; name: string; h: number; w: number; boss: boolean; miniboss: boolean; zombie: boolean; fly: boolean; raid: boolean }
export interface Achievement { id: string; stat: string; name: string; text: string }
export interface Preset { id: string; name: string; desc: string; price: number; lvl: number; look: string; powers: [string, string] }
export interface Catalog { parts: Part[]; weapons: Weapon[]; powers: Power[]; upgrades: Upgrade[]; cosmetics: Cosmetic[]; enemies: Enemy[]; achievements: Achievement[]; presets: Preset[]; premiumCosmetics: Cosmetic[]; premiumWeapons: Weapon[] }
/** Mundo visto de cima. `y` cresce para baixo (para perto da câmera) e `z` é a altura do telhado. */
export interface CityMap {
  w: number; h: number; cell: number; districts: { id: number; name: string; x: number; y: number }[]; regions: string; ground: string; roads: number[][]; river: number[]; shore: number[]; fields: number[][];
  buildings: House[]; kinds: string[]; things: [number, number, number, number, number][]; landmarks: [string, number, number][]; chests: [number, number, number, string][]; bases: { id: number; x: number; y: number; name: string; npc: string }[];
}
/** Cor de cada bairro no mapa e nos menus. */
export const DISTRICT_COLOR = ['#9db25c', '#d2a63e', '#9a9d94', '#6fa7a8', '#d592a4', '#c9753a', '#7f97a8', '#a08672', '#9a8162', '#b6c8c8', '#c74b3a', '#7cba7a', '#8b7d9a'];
export interface Goal { kind: string; target: string; amount: number; text: string }
export interface Mission { key: string; title: string; npc: string; intro: string; outro: string; coins: number; xp: number; strict: boolean; step: number; have: number; slot: number; goals: Goal[]; parts: Record<string, number> }
export interface Profile {
  id: string; name: string; level: number; xp: number; xpNext: number; coins: number; weapon: string; look: string; powers: [string, string]; poderes?: MyPower[];
  stats: Record<string, number>; costs: Record<string, number>; nums: Record<string, number>; story: Mission; jobs: Mission[]; ach: [string, number, number, number, number][];
}

export const catalog: Catalog = JSON.parse(catalogJson());
export const city: CityMap = JSON.parse(mapJson());
const by = <T extends { id: string }>(l: T[]) => new Map(l.map((i) => [i.id, i]));
export const weaponBy = by([...catalog.weapons, ...catalog.premiumWeapons]), partBy = by(catalog.parts), powerBy = by(catalog.powers), cosmeticBy = by([...catalog.cosmetics, ...catalog.premiumCosmetics]), enemyBy = by(catalog.enemies), achBy = by(catalog.achievements);
export const RANGED = new Set(['shot', 'lob', 'beam', 'spread', 'boomerang']);
export const isRanged = (w: string) => RANGED.has(weaponBy.get(w)?.kind ?? '');
export { LocalWorld, routeOf };

/** Mesmo cálculo de custo de turbinar que está em Rules.kt (só para mostrar o preço). */
export function boostCost(w: Weapon, lvl: number) {
  const parts = Object.keys(w.recipe).length ? w.recipe : { cabo: 1 };
  return { coins: Math.floor((20 + w.price * 0.35) * Math.pow(1.22, Math.min(lvl - 1, 100))), parts: Object.fromEntries(Object.entries(parts).map(([k, q]) => [k, q + Math.floor((lvl - 1) / 2)])) };
}

/** Dados do jogo vindos do módulo Kotlin (o mesmo código que roda no servidor). */
import { catalogJson, mapJson, LocalWorld, precoTurbinar, routeOf } from './gororoba-core.mjs';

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
/** Emblema de cada prestígio e rastros que se compram com ficha. */
export interface Emblema { id: string; name: string; desc: string }
export interface Rastro { id: string; name: string; desc: string; desde: number }
export interface Catalog { emblemas: Emblema[]; rastros: Rastro[]; parts: Part[]; weapons: Weapon[]; powers: Power[]; upgrades: Upgrade[]; cosmetics: Cosmetic[]; enemies: Enemy[]; achievements: Achievement[]; presets: Preset[]; premiumCosmetics: Cosmetic[]; premiumWeapons: Weapon[] }
/** Casa: x é a parede da esquerda, y a parede da frente; `st` é o desenho e `lx` onde fica a escada. */
export interface House { id: number; d: number; x: number; y: number; w: number; dep: number; h: number; st: string; lx: number; v: number }
/** Mundo visto de cima. `y` cresce para baixo (para perto da câmera) e `z` é a altura do telhado. */
export interface CityMap {
  /** Muda quando o desenho do mapa muda; o servidor manda a dele em cada foto do mundo. */
  versao: number; w: number;
  /** Altura da cidade; `total` conta também as salas de dinâmicas, que ficam embaixo dela. */
  h: number; total: number; salas: { tipo: string; nome: string; id: number; x1: number; y1: number; x2: number; y2: number }[]; cell: number; districts: { id: number; name: string; x: number; y: number }[]; regions: string; ground: string; roads: number[][]; river: number[]; shore: number[]; pisos: [string, number, number, number, number][];
  buildings: House[]; kinds: string[]; things: [number, number, number, number, number][]; aguas: [string, number, number, number, ...number[]][];
  /** Chão que age em quem pisa: tipo, x, y, largura, altura (0 = redondo, largura é o raio) e direção. */
  zonas: [string, number, number, number, number, number, number][];
  /** Lugares das brincadeiras: nome, bairro, x, y e raio. */
  pontos: [string, number, number, number, number][]; chests: [number, number, number, string][]; bases: { id: number; x: number; y: number; name: string; npc: string }[];
}
/** Cor de cada bairro no mapa e nos menus. */
export const DISTRICT_COLOR = ['#e2382c', '#e8892a', '#ffb81f', '#2fa9c9', '#4fb84a', '#e8a51c', '#5fae8c', '#6c7c94', '#ff7ab0', '#5fb6e2', '#ff6a1c', '#b06ad8', '#7d6aa8'];
export interface Goal { kind: string; target: string; amount: number; text: string }
export interface Mission { key: string; title: string; npc: string; intro: string; outro: string; coins: number; xp: number; strict: boolean; step: number; have: number; slot: number; goals: Goal[]; parts: Record<string, number> }
export interface Profile {
  id: string; name: string; level: number; xp: number; xpNext: number; coins: number; weapon: string; look: string; powers: [string, string]; poderes?: MyPower[];
  stats: Record<string, number>; costs: Record<string, number>; nums: Record<string, number>; story: Mission; jobs: Mission[]; ach: [string, number, number, number, number][];
  /** Tabela de preços do servidor (2 = a nova), fichas de prestígio guardadas, rastro em uso e pontos que cada melhoria dá na próxima compra. */
  regra?: number; fichas?: number; rastro?: string; passos?: Record<string, number>;
}
/** Prestígio: o número do servidor é o nível total; a tela mostra em que volta a pessoa está. As mesmas contas de Prestigio.kt. */
export const VOLTA = 49, MESTRE = 11;
export const prestigioDe = (total: number) => Math.max(0, Math.min(MESTRE, Math.floor((total - 1) / VOLTA)));
export const nivelDe = (total: number) => { const p = prestigioDe(total); return p === MESTRE ? total - MESTRE * VOLTA + 49 : total - p * VOLTA; };
/** "nível 12", "prestígio 2, nível 5"… para um nível total. */
export const nomeNivel = (total: number) => { const p = prestigioDe(total); return p ? (p === MESTRE ? `Mestre ${nivelDe(total)}` : `prestígio ${p}, nível ${nivelDe(total)}`) : `nível ${total}`; };

export const catalog: Catalog = JSON.parse(catalogJson());
export const city: CityMap = JSON.parse(mapJson());
const by = <T extends { id: string }>(l: T[]) => new Map(l.map((i) => [i.id, i]));
export const weaponBy = by([...catalog.weapons, ...catalog.premiumWeapons]), partBy = by(catalog.parts), powerBy = by(catalog.powers), cosmeticBy = by([...catalog.cosmetics, ...catalog.premiumCosmetics]), enemyBy = by(catalog.enemies), achBy = by(catalog.achievements);
export const RANGED = new Set(['shot', 'lob', 'beam', 'spread', 'boomerang']);
export const isRanged = (w: string) => RANGED.has(weaponBy.get(w)?.kind ?? '');
export { LocalWorld, routeOf };

/** Preço de turbinar que o servidor cobra. `regra` diz qual tabela ele usa: site e servidor não trocam de versão no mesmo segundo. */
export function boostCost(w: Weapon, lvl: number, regra = 1) {
  if (regra >= 2) return JSON.parse(precoTurbinar(w.id, lvl)) as { coins: number; parts: Record<string, number> };
  const parts = Object.keys(w.recipe).length ? w.recipe : { cabo: 1 };
  return { coins: Math.floor((20 + w.price * 0.35) * Math.pow(1.22, Math.min(lvl - 1, 100))), parts: Object.fromEntries(Object.entries(parts).map(([k, q]) => [k, q + Math.floor((lvl - 1) / 2)])) };
}

/** O que aconteceu na partida e não precisa ficar na frente do jogo: vai para a lista que abre no rosto. */
export interface Novidade { texto: string; desenho?: string; em: number }
const MAX = 20; let lista: Novidade[] = [], novas = 0; const ouvem = new Set<() => void>(); const avisa = () => ouvem.forEach((f) => f());
export const novidades = {
  lista: () => lista, novas: () => novas,
  poe(texto: string, desenho?: string) { if (!texto) return; if (lista[0]?.texto === texto) lista[0].em = Date.now(); else lista = [{ texto, desenho, em: Date.now() }, ...lista].slice(0, MAX); novas++; avisa(); },
  viu() { if (!novas) return; novas = 0; avisa(); }, limpa() { lista = []; novas = 0; avisa(); },
  ouve(f: () => void) { ouvem.add(f); return () => { ouvem.delete(f); }; },
};

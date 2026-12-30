import { SEM_FILTROS } from '../regras/listas';
import type { Filtros } from '../tipos';
import { estado, muda, mudaJa, PAGINA } from './painel';

export const filtraPor = (chave: keyof Filtros, valor: string) =>
  muda({ f: { ...estado().f, [chave]: valor }, limite: PAGINA });

/** Como `filtraPor`, para quem move o foco em seguida. */
export const tiraFiltro = (chave: keyof Filtros) => mudaJa({ f: { ...estado().f, [chave]: '' }, limite: PAGINA });

export function limpaFiltros() {
  mudaJa({ f: { ...SEM_FILTROS, ord: estado().f.ord }, limite: PAGINA });
  document.getElementById('f-q')?.focus();
}

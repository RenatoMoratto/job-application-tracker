import type { Decisao, Situacao, Vaga } from '../../tipos';

/** Tudo o que a tela da vaga mostra, menos os rascunhos. */
export interface Vista {
  v: Vaga;
  d?: Decisao;
  /** -1 quando a vaga aberta não está na lista. */
  posicao: number;
  total: number;
  corte: number;
  /** A carta pode ir como PDF (Perfil e busca > Carta em arquivo). */
  cartaEmArquivo: boolean;
}

/** O que as seções da vaga recebem. */
export interface DaVaga {
  v: Vaga;
  d?: Decisao;
  s: Situacao;
}

/** O Renato ainda precisa fazer algo antes do envio. */
export const naFila = (s: Situacao) => s === 'precisa' || s === 'aguardando' || s === 'manual';
export const antesDoEnvio = (s: Situacao) => naFila(s) || s === 'aprovada' || s === 'respondida';

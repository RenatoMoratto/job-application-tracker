/* O que o painel usa de window.claude. Fora do Claude o objeto não existe. */

export interface ErroClaude {
  code?: string;
}
export interface Documento {
  id: string;
  exists: boolean;
  data(): Record<string, unknown> | undefined;
}
export interface Consulta {
  docs: Documento[];
  metadata?: { fromCache?: boolean };
}
type Ouvir<T> = (chegou: (s: T) => void, falhou: (e: ErroClaude) => void) => () => void;

export interface Banco {
  doc(caminho: string): { set(dados: object): Promise<void>; onSnapshot: Ouvir<Documento> };
  collection(caminho: string): { onSnapshot: Ouvir<Consulta> };
}
export interface Comentarios {
  canSendToClaude(): Promise<string>;
  anchorFor(el: Element): Promise<unknown>;
  sendToClaude(p: { anchor: unknown; text: string }): Promise<unknown>;
}
export interface Claude {
  use(nome: 'db'): Promise<Banco | null>;
  use(nome: 'comments'): Promise<Comentarios | null>;
  /** Preserva o estado da tela quando uma versão nova recarrega a página. */
  hot?: {
    data?: unknown;
    snapshot?(tira: () => unknown): void;
    ready?(pronto: (dados: unknown) => void): void;
  };
}

declare global {
  interface Window {
    claude?: Claude;
  }
  interface WindowEventMap {
    'claude:export': CustomEvent<{ setRows(alvo: string, linhas: object[]): void }>;
  }
}

export async function abreBanco(): Promise<Banco | null> {
  try {
    return (await window.claude?.use('db')) ?? null;
  } catch {
    return null;
  }
}

export async function abreComentarios(): Promise<Comentarios | null> {
  try {
    return (await window.claude?.use('comments')) ?? null;
  } catch {
    return null;
  }
}

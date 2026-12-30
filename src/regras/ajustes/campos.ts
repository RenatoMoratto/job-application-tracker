import type { Vaga } from '../../tipos';

/* Tipos de campo do formulário Perfil e busca. A tela só desenha o que está descrito em partes.ts. */

export interface Contexto {
  vagas: Vaga[];
  corte: number;
}

interface Base {
  /** Caminho do dado dentro do documento. */
  k: string;
  rotulo: string;
  ajuda?: string;
  obrigatorio?: boolean;
}
export interface CampoTexto extends Base { t: 'texto'; tipo?: 'email' | 'tel' | 'url' }
export interface CampoNumero extends Base { t: 'numero'; max?: number; aceitaZero?: boolean }
export interface CampoArea extends Base { t: 'area' }
export interface CampoLinhas extends Base { t: 'linhas' }
export interface CampoEtiquetas extends Base { t: 'etiquetas'; dica: string }
export interface CampoMarcar { t: 'marcar'; k: string; rotulo: string }
export interface CampoMultipla { t: 'multipla'; k: string; rotulo: string; opcoes: [valor: string, nome: string][] }
export interface CampoEscolha { t: 'escolha'; k: string; rotulo: string; opcoes: [valor: string, nome: string, ajuda: string][] }
export interface CampoPares {
  t: 'pares';
  k: string;
  a: [chave: string, nome: string];
  b: [chave: string, nome: string];
  adicionar: string;
  ajuda?: string;
}
export interface CampoItens<T = unknown> {
  t: 'itens';
  k: string;
  /** Usado em "Remover cargo". */
  nome: string;
  adicionar: string;
  titulo(i: T): string;
  detalhe(i: T, c: Contexto): string;
  novo(): T;
  campos: Campo[] | ((i: T) => Campo[]);
  fixo?(i: T): boolean;
  liga?: boolean;
  move?: boolean;
  busca?: boolean;
  /** Itens novos entram no começo da lista. */
  topo?: boolean;
}
export interface CampoDupla { t: 'dupla'; campos: Campo[] }
export interface CampoAtalho { t: 'atalho'; parte: string; texto: string; rotulo: string }
export interface CampoFixo { t: 'soma-pesos' | 'nome-arquivo' }
export interface CampoObservacao { t: 'observacao'; texto: string }

export type Campo =
  | CampoTexto | CampoNumero | CampoArea | CampoLinhas | CampoEtiquetas | CampoMarcar | CampoMultipla
  | CampoEscolha | CampoPares | CampoItens | CampoDupla | CampoAtalho | CampoFixo | CampoObservacao;

type Extra<C> = Partial<Omit<C, 't' | 'k' | 'rotulo' | 'ajuda'>>;
export const texto = (k: string, rotulo: string, ajuda = '', x?: Extra<CampoTexto>): Campo => ({ t: 'texto', k, rotulo, ajuda, ...x });
export const numero = (k: string, rotulo: string, ajuda = '', x?: Extra<CampoNumero>): Campo => ({ t: 'numero', k, rotulo, ajuda, ...x });
export const area = (k: string, rotulo: string, ajuda = '', x?: Extra<CampoArea>): Campo => ({ t: 'area', k, rotulo, ajuda, ...x });
export const linhas = (k: string, rotulo: string, ajuda = '', x?: Extra<CampoLinhas>): Campo => ({ t: 'linhas', k, rotulo, ajuda, ...x });
export const etiquetas = (k: string, rotulo: string, dica: string, ajuda = ''): Campo => ({ t: 'etiquetas', k, rotulo, dica, ajuda });
export const dupla = (...campos: Campo[]): Campo => ({ t: 'dupla', campos });
/** O tipo do item só importa em quem descreve a lista. */
export const itens = <T>(c: Omit<CampoItens<T>, 't'>) => ({ t: 'itens', ...c }) as unknown as Campo;

export const camposDoItem = (f: CampoItens, item: unknown): Campo[] =>
  typeof f.campos === 'function' ? f.campos(item) : f.campos;

import type { DadosForm } from '../../tipos';

export const clona = <T>(x: T): T => JSON.parse(JSON.stringify(x));

type No = Record<string, unknown> | undefined;

export const pega = (dados: DadosForm, caminho: string): unknown =>
  caminho.split('.').reduce<unknown>((a, k) => (a as No)?.[k], dados);

export const pegaLista = <T = unknown>(dados: DadosForm, caminho: string): T[] => {
  const v = pega(dados, caminho);
  return Array.isArray(v) ? v : [];
};

/** Altera `dados`: use só em cópias. */
export function poe(dados: DadosForm, caminho: string, valor: unknown) {
  const chaves = caminho.split('.');
  const ultima = chaves.pop()!;
  let a = dados;
  for (const k of chaves) a = (a[k] ??= {}) as DadosForm;
  a[ultima] = valor;
}

/** "itens.3" → ["itens", 3] */
export function separa(caminho: string): [lista: string, indice: number] {
  const m = /^(.*)\.(\d+)$/.exec(caminho)!;
  return [m[1], +m[2]];
}

export const idDoCampo = (caminho: string) => 'c-' + caminho.replace(/\./g, '-');

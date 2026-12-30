export const cap = (s?: string) => (s ? s[0].toUpperCase() + s.slice(1) : '');

/** Sem acentos e em minúsculas, para comparar e buscar. */
export const simples = (s: unknown) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export const num = (n: number) => Number(n).toLocaleString('pt-BR');

export const linkSeguro = (u?: string) => (typeof u === 'string' && u.startsWith('https://') ? u : '');

/** Separa por ponto e vírgula, sem quebrar o que está entre parênteses. */
export function itens(s?: string): string[] {
  const partes: string[] = [];
  let nivel = 0;
  let atual = '';
  for (const c of String(s || '')) {
    if (c === '(') nivel++;
    if (c === ')') nivel--;
    if (c === ';' && nivel <= 0) {
      partes.push(atual);
      atual = '';
    } else atual += c;
  }
  partes.push(atual);
  return partes.map((x) => cap(x.trim().replace(/\.$/, ''))).filter(Boolean);
}

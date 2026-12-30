export const DIA = 864e5;

/** Datas sem hora (AAAA-MM-DD) valem no fuso local, não em UTC. */
export function paraData(s?: string | null): Date | null {
  if (!s) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  const d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

export const tempo = (s?: string | null) => paraData(s)?.getTime() ?? 0;

const inicioDoDia = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** Quantos dias se passaram. Negativo no futuro, null sem data. */
export function dias(s?: string | null): number | null {
  const d = paraData(s);
  return d ? Math.round((inicioDoDia(new Date()) - inicioDoDia(d)) / DIA) : null;
}

export function dia(s?: string | null): string {
  const n = dias(s);
  if (n === null) return '';
  if (n === 0) return 'hoje';
  if (n === 1) return 'ontem';
  if (n === -1) return 'amanhã';
  return paraData(s)!.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' }).replace('.', '');
}

export const hora = (s?: string | null) =>
  /T/.test(s || '') ? (paraData(s)?.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) ?? '') : '';

export const quando = (s?: string | null) => [dia(s), hora(s)].filter(Boolean).join(', ');

export function faz(s?: string | null): string {
  const n = dias(s);
  return n === null ? '' : n <= 0 ? 'hoje' : n === 1 ? 'ontem' : `há ${n} dias`;
}

export const nosUltimos7Dias = (s?: string | null) => {
  const d = paraData(s);
  return !!d && Date.now() - d.getTime() < 7 * DIA;
};

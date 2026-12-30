import type { Aba, Config, Decisao, Evento, Filtros, Situacao, Vaga } from '../tipos';
import { dia, dias, paraData, tempo } from './datas';
import { cap, simples } from './texto';
import { corteDe, emMoedaForte, enviadaEm, faltaFalar, motivoDe, origem, porValor, situacao } from './vaga';

/** O que as listas precisam do estado. */
export interface DadosListas {
  vagas: Vaga[];
  decisoes: Record<string, Decisao>;
  config: Config;
  tab: Aba;
  f: Filtros;
}

/** `contato` não é uma situação: é a vaga enviada em que falta falar com o recrutador. */
type Chave = Situacao | 'contato';

const GRUPOS_DA_ABA: Record<Aba, [titulo: string, chaves: Chave[]][] | null> = {
  'para-voce': [
    ['Responder ao agente', ['precisa']],
    ['Aprovar ou recusar', ['aguardando']],
    ['Enviar você mesmo', ['manual']],
    ['Falar com o recrutador', ['contato']],
  ],
  andamento: [
    ['Envio não confirmado', ['erro']],
    ['Prontas para enviar', ['aprovada', 'respondida']],
    ['Testes e entrevistas', ['proposta', 'entrevista', 'teste']],
    ['Enviadas', ['enviada']],
  ],
  historico: null,
  conexoes: [],
  ajustes: [],
};
export const ABAS = Object.keys(GRUPOS_DA_ABA) as Aba[];
export const ehAba = (x: unknown): x is Aba => ABAS.includes(x as Aba);

export const SEM_FILTROS: Filtros = {
  q: '', sit: '', moeda: '', nota: '', site: '', regime: '', motivo: '', dias: '', ord: '',
};

export const SITUACOES: [chave: string, nome: string, inclui?: Situacao[]][] = [
  ['', 'Todas'],
  ['aberto', 'Em aberto', ['precisa', 'aguardando', 'manual', 'aprovada', 'respondida', 'erro']],
  ['enviadas', 'Enviadas', ['enviada', 'teste', 'entrevista', 'proposta']],
  ['quase', 'Quase passaram'],
  ['descartada', 'Descartadas', ['descartada']],
  ['recusada', 'Recusadas por você', ['recusada']],
  ['nao_seguiu', 'Não seguiram', ['nao_seguiu']],
];

const pertence = (v: Vaga, d: Decisao | undefined, chaves: Chave[]) =>
  chaves.includes(situacao(v, d)) || (chaves.includes('contato') && faltaFalar(v, d));

/** Até 15 pontos abaixo do corte. */
const quasePassou = (v: Vaga, corte: number) => (v.nota ?? 0) >= corte - 15 && (v.nota ?? 0) < corte;

function passaNaNota(v: Vaga, faixa: string, corte: number): boolean {
  const nota = v.nota ?? 0;
  if (faixa === '65') return nota >= corte;
  if (faixa === '50') return quasePassou(v, corte);
  if (faixa === '1') return nota > 0 && nota < corte - 15;
  return !nota;
}

function passaNaMoeda(v: Vaga, moeda: string): boolean {
  if (moeda === 'fx') return emMoedaForte(v);
  if (moeda === 'nd') return !['USD', 'EUR', 'BRL'].includes(v.moeda ?? '');
  return !moeda || v.moeda === moeda;
}

export function filtra(s: DadosListas, sit = s.f.sit): Vaga[] {
  const { f } = s;
  const corte = corteDe(s.config);
  const palavras = simples(f.q.trim()).split(/\s+/).filter(Boolean);
  const inclui = SITUACOES.find((x) => x[0] === sit)?.[2];
  return s.vagas.filter((v) => {
    if (sit === 'quase' ? !(v.status === 'descartada' && quasePassou(v, corte)) : inclui && !inclui.includes(situacao(v, s.decisoes[v.id])))
      return false;
    if (!passaNaMoeda(v, f.moeda)) return false;
    if (f.nota && !passaNaNota(v, f.nota, corte)) return false;
    if (f.site && origem(v) !== f.site) return false;
    if (f.regime && v.regime !== f.regime) return false;
    if (f.motivo && motivoDe(v, corte) !== f.motivo) return false;
    if (f.dias !== '' && !((dias(v.encontrada_em) ?? 0) <= +f.dias)) return false;
    if (!palavras.length) return true;
    const texto = simples([v.empresa, v.cargo, origem(v), v.recrutador?.nome, v.local, v.motivo, v.lacunas].join(' '));
    return palavras.every((p) => texto.includes(p));
  });
}

export type Grupo = [titulo: string, vagas: Vaga[]];

export function grupos(s: DadosListas, tab = s.tab): Grupo[] {
  const daAba = GRUPOS_DA_ABA[tab];
  if (daAba) {
    const envio = (v: Vaga) => paraData(enviadaEm(v, s.decisoes[v.id]))?.toISOString() || '';
    const maisNova = (a: Vaga, b: Vaga) => envio(b).localeCompare(envio(a));
    return daAba
      .map(([titulo, chaves]): Grupo => [
        titulo,
        s.vagas.filter((v) => pertence(v, s.decisoes[v.id], chaves)).sort(chaves[0] === 'enviada' ? maisNova : porValor),
      ])
      .filter(([, l]) => l.length);
  }
  const porNota = s.f.ord === 'nota';
  const nota = (a: Vaga, b: Vaga) => (b.nota || 0) - (a.nota || 0);
  const lista = filtra(s).sort(
    (a, b) => (porNota ? nota(a, b) : 0) || tempo(b.encontrada_em) - tempo(a.encontrada_em) || nota(a, b),
  );
  if (porNota) return lista.length ? [['', lista]] : [];
  const porDia = new Map<string, Vaga[]>();
  for (const v of lista) {
    const k = cap(dia(v.encontrada_em)) || 'Sem data';
    const l = porDia.get(k);
    if (l) l.push(v);
    else porDia.set(k, [v]);
  }
  return [...porDia];
}

export const ordem = (s: DadosListas) => grupos(s).flatMap(([, l]) => l);

/** Quantas vagas há na aba. A mesma vaga pode contar em dois grupos. */
export const contaAba = (s: DadosListas, tab: Aba) => grupos(s, tab).reduce((a, [, l]) => a + l.length, 0);

export const prontasParaEnviar = (s: DadosListas) =>
  s.vagas.filter((v) => ['aprovada', 'respondida'].includes(situacao(v, s.decisoes[v.id]))).length;

/** A aba em que a vaga aparece, sem contar o grupo do recrutador. */
export const abaDaVaga = (v: Vaga, d?: Decisao): Aba =>
  ABAS.find((t) => GRUPOS_DA_ABA[t]?.some(([, chaves]) => chaves.includes(situacao(v, d)))) ?? 'historico';

/* ---------- eventos por e-mail ---------- */

export const NOME_EVENTO: Record<string, string> = {
  teste: 'Teste', entrevista: 'Entrevista', prazo: 'Prazo', retorno: 'Retorno',
};

export function separaEventos(eventos: Evento[]): { proximos: Evento[]; passados: Evento[] } {
  const t = (e: Evento) => paraData(e.quando)?.getTime() ?? 9e15;
  const futuro = (e: Evento) => e.tipo !== 'retorno' && !((dias(e.quando) ?? 0) > 0);
  return {
    proximos: eventos.filter(futuro).sort((a, b) => t(a) - t(b)),
    passados: eventos.filter((e) => !futuro(e)).sort((a, b) => t(b) - t(a)).slice(0, 8),
  };
}

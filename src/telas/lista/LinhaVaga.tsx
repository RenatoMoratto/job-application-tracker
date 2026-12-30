import type { ReactNode } from 'react';
import { abre } from '../../estado/navegacao';
import { faz } from '../../regras/datas';
import {
  aberta, curriculoDe, emMoedaForte, enviadaEm, motivoDe, NOME_MOTIVO, NOME_SITUACAO, passa, recrutadorDe, simbolo,
  situacao, TOM, travadaPeloCurriculo,
} from '../../regras/vaga';
import type { Aba, Decisao, Vaga } from '../../tipos';

interface Props {
  vaga: Vaga;
  decisao?: Decisao;
  tab: Aba;
  /** Histórico ordenado por nota: a data aparece na linha, porque não há grupos por dia. */
  porNota: boolean;
  corte: number;
  atual: boolean;
}

/** O que vem depois do nome da empresa: a informação que muda a prioridade da vaga naquela aba. */
function complemento({ vaga: v, decisao: d, tab, corte }: Props): ReactNode {
  const s = situacao(v, d);
  if (tab === 'historico') {
    const m = motivoDe(v, corte);
    return <span className={`st ${TOM[s] || ''}`}>{m ? NOME_MOTIVO[m] : NOME_SITUACAO[s] || s}</span>;
  }
  if (['teste', 'entrevista', 'proposta', 'respondida'].includes(s)) return NOME_SITUACAO[s];
  const recrutador = s === 'enviada' && recrutadorDe(v);
  if (recrutador && tab === 'para-voce') return recrutador.nome;
  if (recrutador && d?.contato === 'enviada') return 'mensagem enviada';
  if (aberta(v) && travadaPeloCurriculo(v, d))
    return (
      <span className="st hot">{curriculoDe(v, d) === 'espera' ? 'Currículo pedido' : 'Currículo para revisar'}</span>
    );
  return null;
}

export function LinhaVaga(p: Props) {
  const { vaga: v, decisao: d, tab, porNota, corte, atual } = p;
  const historico = tab === 'historico';
  const enviada = situacao(v, d) === 'enviada';
  const data =
    enviada && !historico
      ? faz(enviadaEm(v, d))
      : tab === 'para-voce' || (historico && porNota)
        ? faz(v.encontrada_em)
        : '';
  const extra = complemento(p);
  return (
    <button className="row" data-id={v.id} aria-current={atual} onClick={() => abre(v.id)}>
      <span className={passa(v, corte) ? 'n' : 'n lo'} aria-label={v.nota ? `nota ${v.nota}` : 'eliminada pelas regras'}>
        {v.nota || '–'}
      </span>
      <span className="c">{v.cargo}</span>
      <span className="w">
        {data && !enviada && <span className="vh">encontrada </span>}
        {data}
      </span>
      <span className="e">
        {v.empresa}
        {emMoedaForte(v) && (
          <>
            {' · '}
            <i className="fx">{simbolo(v)}</i>
          </>
        )}
        {extra && <> · {extra}</>}
      </span>
    </button>
  );
}

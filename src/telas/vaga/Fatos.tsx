import { dia, quando } from '../../regras/datas';
import { cap } from '../../regras/texto';
import { emMoedaForte, enviadaEm, passa, simbolo } from '../../regras/vaga';
import type { Decisao, Vaga } from '../../tipos';

const falta = (x?: string) => !x || /^não informad/i.test(x);

function salario(v: Vaga): string {
  if (falta(v.salario)) return emMoedaForte(v) ? `Não informado (${simbolo(v)})` : 'Não informado';
  // Espaço que não quebra entre a moeda e o valor.
  return cap(v.salario).replace(/(R\$|US\$|€|USD|EUR|GBP|CAD) (?=\d)/g, '$1\u00a0');
}

function Medidor({ v, corte }: { v: Vaga; corte: number }) {
  return (
    <dd style={{ fontWeight: 400 }}>
      <div className={passa(v, corte) ? 'med' : 'med lo'} aria-hidden="true">
        <i style={{ width: `${Number(v.nota) || 0}%` }} />
        <u style={{ left: `${corte}%` }} />
      </div>
      <span className="fine">Corte: {corte}</span>
    </dd>
  );
}

export function Fatos({ v, d, corte }: { v: Vaga; d?: Decisao; corte: number }) {
  const envio = enviadaEm(v, d);
  const outros = [
    ['Salário', salario(v)],
    ['Contrato', falta(v.regime) ? 'Não informado' : v.regime],
    envio ? ['Enviada', cap(quando(envio))] : ['Encontrada', cap(dia(v.encontrada_em))],
  ];
  return (
    <dl className="facts">
      <div>
        <dt>Nota</dt>
        <dd>{v.nota ? `${v.nota} de 100` : 'Eliminada'}</dd>
        {!!v.nota && <Medidor v={v} corte={corte} />}
      </div>
      {outros.map(([nome, valor]) => (
        <div key={nome}>
          <dt>{nome}</dt>
          <dd>{valor}</dd>
        </div>
      ))}
    </dl>
  );
}

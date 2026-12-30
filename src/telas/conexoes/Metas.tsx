import type { ReactNode } from 'react';
import { LIMITE_SEMANA, META, PERTO_DO_LIMITE } from '../../regras/conexoes';
import { dia } from '../../regras/datas';
import { num } from '../../regras/texto';
import type { Rede } from '../../tipos';

interface MetaProps {
  valor: number;
  maximo: number;
  legenda: string;
  alerta?: boolean;
  children: ReactNode;
}
const Meta = ({ valor, maximo, legenda, alerta, children }: MetaProps) => (
  <section className="goal">
    <p>
      <b>{num(valor)}</b> <span className="mut">{legenda}</span>
    </p>
    <div className={alerta ? 'tr al' : 'tr'} aria-hidden="true">
      <i style={{ width: `${Math.min(100, (valor / maximo) * 100)}%` }} />
    </div>
    <p className="fine">{children}</p>
  </section>
);

export function Metas({ rede, semana }: { rede: Rede | null; semana: number }) {
  // A meta é passar de META, por isso o + 1.
  const falta = META + 1 - (rede?.total ?? 0);
  return (
    <div className="goals">
      {!!rede?.total && (
        <Meta valor={rede.total} maximo={META} legenda={`de ${num(META)} conexões`}>
          {falta > 0 ? `Faltam ${num(falta)} para passar de ${num(META)}.` : 'Meta alcançada.'} Contado {dia(rede.em)}.
        </Meta>
      )}
      <Meta
        valor={semana}
        maximo={LIMITE_SEMANA}
        legenda={`${semana === 1 ? 'convite' : 'convites'} em 7 dias`}
        alerta={semana >= PERTO_DO_LIMITE}
      >
        O LinkedIn costuma limitar a cerca de {LIMITE_SEMANA} por semana.
      </Meta>
    </div>
  );
}

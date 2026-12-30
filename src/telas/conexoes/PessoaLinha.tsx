import { LinkExterno } from '../../componentes/basicos';
import { Icone } from '../../componentes/Icone';
import { marcaConvite } from '../../estado/convites';
import { copia } from '../../estado/toast';
import { copiaJa } from '../../plataforma/navegador';
import { dia } from '../../regras/datas';
import { num } from '../../regras/texto';
import { linkConvite } from '../../regras/vaga';
import type { Conexao } from '../../tipos';

const Nome = ({ c }: { c: Conexao }) => (
  <h3>
    <LinkExterno href={c.perfil!}>{c.nome}</LinkExterno>
  </h3>
);

function conecta(c: Conexao) {
  if (c.nota && !copiaJa(c.nota)) void copia(c.nota, 'Nota copiada');
  // Depois do clique: a linha some da lista, e o link precisa abrir antes.
  setTimeout(() => void marcaConvite(c.id, 'enviado', c.nota ? 'Nota copiada. Marcada como convidada.' : 'Marcada como convidada'));
}

export function Sugestao({ c }: { c: Conexao }) {
  const onde = [c.local, c.comum ? `${num(c.comum)} em comum` : ''].filter(Boolean).join(' · ');
  return (
    <div className="per">
      <div>
        <Nome c={c} />
        <p className="t">{c.titulo}</p>
        <p className="fine">{onde}</p>
        {c.grupo === 'lead' && c.motivo && <p className="fine">{c.motivo}</p>}
      </div>
      <div className="acts">
        <LinkExterno
          className="btn ton"
          href={linkConvite(c.perfil!)}
          rotulo={`${c.nota ? 'Copiar nota e conectar com' : 'Conectar com'} ${c.nome}`}
          aoClicar={() => conecta(c)}
        >
          {c.nota ? 'Copiar nota e conectar' : 'Conectar'} <Icone nome="externo" />
        </LinkExterno>
        <button
          className="quiet"
          aria-label={`Pular ${c.nome}`}
          onClick={() => void marcaConvite(c.id, 'pulada', 'Sugestão pulada')}
        >
          Pular
        </button>
      </div>
      {c.nota && <p className="quote">{c.nota}</p>}
    </div>
  );
}

export const Convidada = ({ c, em }: { c: Conexao; em?: string }) => (
  <div className="per">
    <div>
      <Nome c={c} />
      <p className="mut">{c.aceita_em ? <span className="st ok">Aceitou</span> : `Convite enviado ${dia(em)}`}</p>
    </div>
    {!c.aceita_em && (
      <button className="link" aria-label={`Desfazer convite de ${c.nome}`} onClick={() => void marcaConvite(c.id, '')}>
        Desfazer
      </button>
    )}
  </div>
);

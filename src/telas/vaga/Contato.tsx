import { LinkExterno } from '../../componentes/basicos';
import { Icone } from '../../componentes/Icone';
import { TextoElastico } from '../../componentes/TextoElastico';
import { marcaContato } from '../../estado/decisoes';
import { estado, usePainel } from '../../estado/painel';
import { digita, guarda, poeRascunho } from '../../estado/rascunhos';
import { copiaAoAbrir } from '../../estado/toast';
import { porId } from '../../plataforma/navegador';
import { dia } from '../../regras/datas';
import { custoDoContato, ehConvite, linkRecrutador, mensagemDe, recrutadorDe } from '../../regras/vaga';
import type { Recrutador } from '../../tipos';
import { Pessoa } from './Pessoa';
import { antesDoEnvio, type DaVaga } from './vista';

/** Limite do LinkedIn para a nota do convite. */
const MAXIMO_NOTA = 300;

function Mensagem({ v, d, r }: Pick<DaVaga, 'v' | 'd'> & { r: Recrutador }) {
  const texto = mensagemDe(v, d, usePainel((s) => s.msg[v.id]));
  const restaura = () => {
    poeRascunho('msg', v.id, v.mensagem);
    guarda();
    porId('msg')?.focus();
  };
  return (
    <div className="msg">
      <TextoElastico
        id="msg"
        aria-label={ehConvite(r) ? 'Nota do convite' : 'Mensagem'}
        value={texto}
        onChange={(e) => digita('msg', v.id, e.target.value)}
      />
      <p className="fine">
        <span>
          {texto === v.mensagem ? (
            'Edite direto no texto.'
          ) : (
            <>
              Editada por você.{' '}
              <button className="link" onClick={restaura}>
                Restaurar original
              </button>
            </>
          )}
        </span>
        <span>
          {ehConvite(r) && (
            <span className={texto.length > MAXIMO_NOTA ? 'over' : ''}>
              {texto.length} de {MAXIMO_NOTA} caracteres
            </span>
          )}
        </span>
      </p>
    </div>
  );
}

function JaResolvido({ v, d, r }: Pick<DaVaga, 'v' | 'd'> & { r: Recrutador }) {
  const texto = mensagemDe(v, d, usePainel((s) => s.msg[v.id]));
  const falou = d?.contato === 'enviada';
  return (
    <section className="txt">
      <h3>{falou ? `Você falou com ${r.nome} ${dia(d.contato_em)}` : `Você decidiu não falar com ${r.nome}`}</h3>
      {falou && <p className="quote mut">{texto}</p>}
      <button className="link" onClick={() => void marcaContato(v.id, '')}>
        Desfazer
      </button>
    </section>
  );
}

/** Mensagem ao recrutador: o agente escreve, o Renato manda, depois do envio. */
export function Contato({ v, d, s }: DaVaga) {
  const r = recrutadorDe(v);
  if (!r)
    return v.sem_recrutador ? (
      <section className="txt">
        <h3>Recrutador</h3>
        <p className="mut">{v.sem_recrutador}</p>
      </section>
    ) : null;
  const convite = ehConvite(r);
  if (antesDoEnvio(s))
    return (
      <details className="old">
        <summary>
          Depois do envio: {convite ? 'convite' : 'mensagem'} para {r.nome}
        </summary>
        <div className="task">
          <Pessoa r={r} />
          <Mensagem v={v} d={d} r={r} />
        </div>
      </details>
    );
  if (d?.contato) return <JaResolvido v={v} d={d} r={r} />;
  if (s !== 'enviada') return null;
  return (
    <section className="task">
      <h3>{r.papel === 'publicou' ? 'Fale com o contato da vaga' : 'Fale com um recrutador da empresa'}</h3>
      <Pessoa r={r} />
      <p>{custoDoContato(r)}</p>
      <Mensagem v={v} d={d} r={r} />
      <div className="acts">
        <LinkExterno
          className="btn pri"
          href={linkRecrutador(r)}
          aoClicar={() => copiaAoAbrir(mensagemDe(v, d, estado().msg[v.id]), 'Mensagem copiada')}
        >
          {convite ? 'Copiar e abrir convite' : 'Copiar e abrir perfil'} <Icone nome="externo" />
        </LinkExterno>
        <button onClick={() => void marcaContato(v.id, 'enviada')}>Já mandei</button>
        <button className="quiet" onClick={() => void marcaContato(v.id, 'dispensada')}>
          Não vou mandar
        </button>
      </div>
      <p className="fine">No LinkedIn, clique em “{convite ? 'Add a note' : 'Message'}”, cole o texto e envie.</p>
    </section>
  );
}

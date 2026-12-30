import { Icone } from '../../componentes/Icone';
import { TextoElastico } from '../../componentes/TextoElastico';
import { usePainel } from '../../estado/painel';
import { digita, guarda, poeRascunho } from '../../estado/rascunhos';
import { copia } from '../../estado/toast';
import { cartaDe, contatoDireto, semCarta } from '../../regras/vaga';
import { naFila, type DaVaga } from './vista';

export function Carta({ v, d, s, emArquivo }: DaVaga & { emArquivo: boolean }) {
  const rascunho = usePainel((x) => x.drafts[v.id]);
  if (!v.carta && !d?.carta) return null;
  const texto = cartaDe(v, d, rascunho);
  const edita = naFila(s);

  if (semCarta(v) && edita)
    return (
      <details className="old">
        <summary>Ver a carta do agente (não use nesta vaga)</summary>
        <div className="sheet">
          <div>{texto}</div>
        </div>
      </details>
    );

  // Na candidatura por mensagem, a carta é o texto da mensagem.
  const contato = contatoDireto(v);
  const comoSeUsa =
    s === 'manual'
      ? contato
        ? ''
        : 'Depois, copie e cole na candidatura.'
      : emArquivo
        ? 'O agente usa exatamente este texto, colado ou em PDF.'
        : 'O agente usa exatamente o que estiver aqui.';
  const restaura = () => {
    poeRascunho('drafts', v.id, v.carta || '');
    guarda();
  };
  return (
    <section className="letter">
      <div className="lh">
        <h3>{contato ? `Mensagem para ${contato.nome}` : 'Carta de apresentação'}</h3>
        <button className="link" onClick={() => void copia(texto, 'Texto copiado')}>
          <Icone nome="copiar" />
          Copiar
        </button>
      </div>
      <div className="sheet">
        {edita ? (
          <TextoElastico
            id="carta"
            aria-label={contato ? 'Mensagem' : 'Carta de apresentação'}
            value={texto}
            onChange={(e) => digita('drafts', v.id, e.target.value)}
          />
        ) : (
          <div>{texto}</div>
        )}
      </div>
      {edita && (
        <p className="fine">
          {texto === (v.carta || '') ? (
            <span>Edite direto no texto. {comoSeUsa}</span>
          ) : (
            <span>
              Editada por você.{' '}
              <button className="link" style={{ minHeight: 0 }} onClick={restaura}>
                Restaurar original
              </button>
            </span>
          )}
          {v.estilo_provisorio && ' Estilo provisório: faltam amostras da sua escrita.'}
        </p>
      )}
    </section>
  );
}

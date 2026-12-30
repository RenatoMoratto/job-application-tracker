import { decide } from '../../estado/decisoes';
import { porId } from '../../plataforma/navegador';
import { curriculoDe, travadaPeloCurriculo } from '../../regras/vaga';
import type { Decisao, Vaga } from '../../tipos';

function vaiParaOCurriculo() {
  const cv = porId('cv');
  cv?.scrollIntoView({ block: 'start' });
  cv?.querySelector('h3')?.focus({ preventScroll: true });
}

export function BarraDecisao({ v, d, cartaEmArquivo }: { v: Vaga; d?: Decisao; cartaEmArquivo: boolean }) {
  const travada = travadaPeloCurriculo(v, d);
  const curriculo = curriculoDe(v, d);
  return (
    <div className="bar">
      <div>
        <div className="acts">
          <button className="pri" disabled={travada} onClick={() => void decide(v.id, 'aprovar')}>
            Aprovar envio
          </button>
          <button onClick={() => void decide(v.id, 'recusar')}>Recusar</button>
          <button className="quiet" onClick={() => void decide(v.id, 'enviei')}>
            Já enviei
          </button>
        </div>
        <p className="fine">
          {travada ? (
            <>
              Para aprovar,{' '}
              {curriculo === 'espera'
                ? 'espere o currículo adaptado ou cancele o pedido'
                : 'escolha antes qual currículo vai'}
              .{' '}
              <button className="link" style={{ minHeight: 24 }} onClick={vaiParaOCurriculo}>
                Ir para o currículo
              </button>
            </>
          ) : (
            `Autoriza currículo${curriculo === 'usar' ? ' adaptado' : ''}, esta carta${cartaEmArquivo ? ' (texto ou PDF)' : ''}, seus contatos e o termo de privacidade, só nesta vaga. Nada é enviado agora.`
          )}
        </p>
      </div>
    </div>
  );
}

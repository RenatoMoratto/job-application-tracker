import { useShallow } from 'zustand/shallow';
import { Icone } from '../../componentes/Icone';
import { dadosDoForm, descarta, salva } from '../../estado/ajustes';
import { fecha } from '../../estado/navegacao';
import { usePainel } from '../../estado/painel';
import { parteDe, type Parte } from '../../regras/ajustes/partes';
import { quando } from '../../regras/datas';
import { CampoAjuste } from './CampoAjuste';

function BarraSalvar({ visivel }: { visivel: boolean }) {
  const { salvando, conflito, erro } = usePainel(
    useShallow((s) => ({ salvando: !!s.salvando, conflito: !!s.conflito, erro: s.erroCfg })),
  );
  return (
    <div className="bar" id="c-bar" hidden={!visivel}>
      <div>
        {erro && (
          <p className="er" role="alert">
            {erro}
          </p>
        )}
        <div className="acts">
          <button className="pri" disabled={salvando} onClick={() => void salva()}>
            {salvando ? 'Salvando…' : conflito ? 'Salvar mesmo assim' : 'Salvar'}
          </button>
          <button disabled={salvando} onClick={descarta}>
            Descartar
          </button>
        </div>
      </div>
    </div>
  );
}

function Formulario({ parte }: { parte: Parte }) {
  const s = usePainel(useShallow(({ config, cfg }) => ({ config, cfg })));
  const d = dadosDoForm(s, parte.doc);
  const salvoEm = s.config[parte.doc]?.em;
  return (
    <>
      <div className="frm">
        {parte.secoes.map(([titulo, campos], i) => (
          <fieldset key={i}>
            {titulo && <legend>{titulo}</legend>}
            {campos.map((c, j) => (
              <CampoAjuste key={j} campo={c} base="" d={d} />
            ))}
          </fieldset>
        ))}
      </div>
      {parte.rodape && <p className="fine">{parte.rodape}</p>}
      <p className="fine">
        {salvoEm && `Salvo ${quando(salvoEm)}. `}Vale a partir da próxima busca.
      </p>
    </>
  );
}

export function TelaAjustes() {
  const id = usePainel((s) => s.sel.ajustes);
  const parte = parteDe(id);
  const pronta = usePainel((s) => s.configPronta);
  const existe = usePainel((s) => !!parte && !!s.config[parte.doc]);
  const editada = usePainel((s) => !!parte && !!s.cfg[parte.doc]);
  if (!parte) return null;
  return (
    <>
      <div className="in">
        <div className="step">
          <button className="back" onClick={fecha}>
            <Icone nome="esquerda" />
            Voltar
          </button>
        </div>
        <header className="head">
          <h2 tabIndex={-1} id="titulo">
            {parte.nome}
          </h2>
          <p className="mut">{parte.explica}</p>
        </header>
        {pronta && existe ? (
          <Formulario key={id} parte={parte} />
        ) : (
          <p className="note calm">
            {pronta
              ? 'Estes dados ainda não foram criados. Peça ao Claude para carregar seu perfil no painel.'
              : 'Carregando…'}
          </p>
        )}
      </div>
      {existe && <BarraSalvar visivel={editada} />}
    </>
  );
}

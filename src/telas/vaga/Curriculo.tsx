import { BotaoCopiar, Lista } from '../../componentes/basicos';
import { escolheCurriculo, type AcaoCurriculo } from '../../estado/decisoes';
import { usePainel } from '../../estado/painel';
import { digita } from '../../estado/rascunhos';
import { curriculoDe, depois, semCarta, travadaPeloCurriculo } from '../../regras/vaga';
import type { CurriculoAdaptado } from '../../tipos';
import { PEDIDO_CURRICULO } from './pedidos';
import { antesDoEnvio, type DaVaga } from './vista';

interface BotaoProps {
  id: string;
  acao: AcaoCurriculo;
  className?: string;
  children: string;
}
const Botao = ({ id, acao, className, children }: BotaoProps) => (
  <button className={className} onClick={() => void escolheCurriculo(id, acao)}>
    {children}
  </button>
);

function Pedido({ id, rotulo, botao }: { id: string; rotulo: string; botao: string }) {
  const nota = usePainel((s) => s.cvn[id] ?? '');
  return (
    <>
      <div className="fld">
        <label htmlFor="cv-nota">{rotulo}</label>
        <input
          id="cv-nota"
          value={nota}
          maxLength={300}
          autoComplete="off"
          onChange={(e) => digita('cvn', id, e.target.value)}
        />
      </div>
      <div className="acts">
        <Botao id={id} acao="pedido">
          {botao}
        </Botao>
      </div>
    </>
  );
}

function Inteiro({ p }: { p: CurriculoAdaptado }) {
  const cargos = Object.entries(p.cargos || {}).sort(([, a], [, b]) => a.ordem - b.ordem);
  return (
    <details className="old">
      <summary>Ver o currículo inteiro</summary>
      <div className="full">
        {cargos.map(([k, c]) => (
          <div key={k}>
            <h4>
              {c.cargo}, {String(c.empresa).split(' | ')[0]}
            </h4>
            <Lista itens={c.itens} />
            <p className="fine">{(c.skills || []).join(', ')}</p>
            {!!c.omitidos?.length && (
              <>
                <p className="fine">Fora desta versão:</p>
                <div className="out">
                  <Lista itens={c.omitidos} />
                </div>
              </>
            )}
          </div>
        ))}
        <div>
          <h4>Habilidades</h4>
          <p>{(p.habilidades || []).join(', ')}</p>
          {!!p.habilidades_omitidas?.length && (
            <p className="fine">Fora desta versão: {p.habilidades_omitidas.join(', ')}</p>
          )}
        </div>
      </div>
    </details>
  );
}

function Amostra({ p }: { p?: CurriculoAdaptado }) {
  if (!p) return null;
  return (
    <>
      <div>
        <h4>O que muda</h4>
        <Lista itens={p.mudancas || []} />
      </div>
      <div>
        <h4>Título</h4>
        <p>{p.titulo}</p>
      </div>
      <div>
        <h4>Resumo</h4>
        <p>{p.resumo}</p>
      </div>
      <Inteiro p={p} />
    </>
  );
}

function Conteudo({ v, d, s }: DaVaga) {
  const p = v.curriculo;
  const escolha = curriculoDe(v, d);
  // Depois de aprovada, a escolha não muda mais por aqui.
  const decidido = (s === 'aprovada' || s === 'respondida') && !travadaPeloCurriculo(v, d);
  if (decidido)
    return escolha === 'usar' ? (
      <>
        <p>Vai o currículo adaptado para esta vaga.</p>
        <Amostra p={p} />
      </>
    ) : (
      <p>Vai o currículo normal.</p>
    );

  switch (escolha) {
    case 'espera':
      return (
        <>
          <p>
            <span className="st hot">Pedido feito.</span> O agente prepara na próxima busca, e você revisa aqui antes de
            aprovar.
          </p>
          {d?.curriculo_nota && <p className="quote mut">{d.curriculo_nota}</p>}
          {v.curriculo_erro && depois(v.curriculo_erro.em, d?.curriculo_em) && (
            <p className="note">
              <b>Atenção.</b> {v.curriculo_erro.texto}
            </p>
          )}
          <p className="fine">Para não esperar, abra o Claude no Mac e diga “{PEDIDO_CURRICULO}”.</p>
          <div className="acts">
            <BotaoCopiar texto={PEDIDO_CURRICULO} />
            <Botao id={v.id} acao="" className="quiet">
              Cancelar e usar o normal
            </Botao>
          </div>
        </>
      );
    case 'revisar':
      return (
        <>
          <p>
            <span className="st hot">Pronto para revisar.</span> Escolha qual currículo vai nesta vaga.
          </p>
          <Amostra p={p} />
          <div className="acts">
            <Botao id={v.id} acao="usar" className="pri">
              Usar o adaptado
            </Botao>
            <Botao id={v.id} acao="">
              Usar o normal
            </Botao>
          </div>
          <details className="old">
            <summary>Pedir outra versão</summary>
            <div className="full">
              <Pedido id={v.id} rotulo="O que você quer diferente?" botao="Pedir outra versão" />
            </div>
          </details>
        </>
      );
    case 'usar':
      return (
        <>
          <p>
            Vai o <b>adaptado para esta vaga</b>.
          </p>
          {s === 'manual' && p && (
            <p className="fine">O PDF está no Mac, em Documents/agente-candidatura/curriculos/adaptados/{v.id}.</p>
          )}
          <Amostra p={p} />
          <div className="acts">
            <Botao id={v.id} acao="">
              Voltar para o normal
            </Botao>
          </div>
        </>
      );
    default:
      return (
        <>
          <p>
            Vai o currículo normal.{' '}
            {p
              ? 'Você já tem uma versão adaptada para esta vaga.'
              : 'Se quiser, o agente adapta o título, o resumo e a ordem dos itens para esta vaga, sem inventar nada.'}
          </p>
          {p ? (
            <div className="acts">
              <Botao id={v.id} acao="ver">
                Rever o adaptado
              </Botao>
            </div>
          ) : (
            <Pedido id={v.id} rotulo="O que destacar (opcional)" botao="Adaptar para esta vaga" />
          )}
        </>
      );
  }
}

export function Curriculo(p: DaVaga) {
  if (!antesDoEnvio(p.s) || semCarta(p.v)) return null;
  return (
    <section className="cv" id="cv">
      <h3 tabIndex={-1}>Currículo</h3>
      <Conteudo {...p} />
    </section>
  );
}

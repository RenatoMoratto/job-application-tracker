import { BotaoCopiar, LinkExterno, Lista } from '../../componentes/basicos';
import { Icone } from '../../componentes/Icone';
import { abreVizinha, fecha } from '../../estado/navegacao';
import { itens, linkSeguro } from '../../regras/texto';
import { faltaFalar, motivoDe, NOME_MOTIVO, NOME_SITUACAO, origem, publicacao, situacao, TOM } from '../../regras/vaga';
import type { Situacao, Vaga } from '../../tipos';
import { BarraDecisao } from './BarraDecisao';
import { Carta } from './Carta';
import { Contato } from './Contato';
import { Curriculo } from './Curriculo';
import { Fatos } from './Fatos';
import { Tarefa } from './Tarefa';
import { TextoAbrir } from './TextoAbrir';
import { naFila, type Vista } from './vista';

function Passos({ v, posicao, total }: Pick<Vista, 'v' | 'posicao' | 'total'>) {
  return (
    <div className="step">
      <button className="back" onClick={fecha}>
        <Icone nome="esquerda" />
        Voltar
      </button>
      {total > 1 && posicao >= 0 && (
        <div>
          <span>
            {posicao + 1} de {total}
          </span>
          <button aria-label="Vaga anterior" disabled={posicao === 0} onClick={() => abreVizinha(v.id, -1)}>
            <Icone nome="esquerda" />
          </button>
          <button aria-label="Próxima vaga" disabled={posicao === total - 1} onClick={() => abreVizinha(v.id, 1)}>
            <Icone nome="direita" />
          </button>
        </div>
      )}
    </div>
  );
}

function Cabecalho({ v, s, corte }: { v: Vaga; s: Situacao; corte: number }) {
  const link = linkSeguro(v.link);
  const post = publicacao(v);
  const motivo = motivoDe(v, corte);
  return (
    <header className="head">
      <p className={`pill st ${TOM[s] || ''}`}>
        {NOME_SITUACAO[s] || s}
        {motivo && `: ${NOME_MOTIVO[motivo].toLowerCase()}`}
      </p>
      <h2 tabIndex={-1} id="titulo">
        {v.cargo}
      </h2>
      <p className="co">
        <b>{v.empresa}</b>
        {[v.local, origem(v)].filter(Boolean).map((x) => ` · ${x}`)}
      </p>
      <div className="go">
        {link && s !== 'manual' && s !== 'erro' && (
          <LinkExterno className="btn" href={link}>
            <TextoAbrir v={v} />
          </LinkExterno>
        )}
        {post && post !== link && (
          <LinkExterno className="btn" href={post}>
            Ver publicação <Icone nome="externo" />
          </LinkExterno>
        )}
      </div>
    </header>
  );
}

function Alerta({ texto, urgente }: { texto: string; urgente: boolean }) {
  return (
    <p className={urgente ? 'note' : 'note calm'}>
      <b>
        {urgente && <Icone nome="alerta" />}
        {urgente ? 'Atenção.' : 'Observação.'}
      </b>{' '}
      {texto}
    </p>
  );
}

function Avaliacao({ v, s }: { v: Vaga; s: Situacao }) {
  const faltas = itens(v.lacunas);
  if (!v.motivo && !faltas.length) return null;
  return (
    <div className="two">
      {v.motivo && (
        <section>
          <h3>{s === 'descartada' ? 'Por que foi descartada' : 'Por que combina'}</h3>
          <p>{v.motivo}</p>
        </section>
      )}
      {faltas.length > 0 && (
        <section>
          <h3>O que falta</h3>
          <Lista itens={faltas} />
        </section>
      )}
    </div>
  );
}

const SeguirMesmoAssim = ({ v }: { v: Vaga }) => (
  <section className="txt">
    <h3>Quer seguir mesmo assim?</h3>
    <p className="mut">Copie o pedido e cole numa conversa com o Claude no Mac.</p>
    <BotaoCopiar
      className="link"
      texto={`Quero seguir com a vaga "${v.cargo}" (${v.empresa}), que o agente de candidatura descartou. id no painel: ${v.id}`}
    />
  </section>
);

export function VagaAberta({ vista }: { vista: Vista }) {
  const { v, d, corte, cartaEmArquivo } = vista;
  const s = situacao(v, d);
  // Quando falta falar com o recrutador, essa é a tarefa: sobe para o topo.
  const falar = faltaFalar(v, d);
  return (
    <>
      <div className="in">
        <Passos {...vista} />
        <Cabecalho v={v} s={s} corte={corte} />
        <Tarefa v={v} d={d} s={s} />
        {falar && <Contato v={v} d={d} s={s} />}
        {v.alerta && <Alerta texto={v.alerta} urgente={naFila(s)} />}
        <Fatos v={v} d={d} corte={corte} />
        {v.resumo && (
          <section className="txt">
            <h3>A vaga</h3>
            <p>{v.resumo}</p>
          </section>
        )}
        <Avaliacao v={v} s={s} />
        <Carta v={v} d={d} s={s} emArquivo={cartaEmArquivo} />
        <Curriculo v={v} d={d} s={s} />
        {!falar && <Contato v={v} d={d} s={s} />}
        {s === 'descartada' && motivoDe(v, corte) !== 'encerrada' && <SeguirMesmoAssim v={v} />}
      </div>
      {s === 'aguardando' && <BarraDecisao v={v} d={d} cartaEmArquivo={cartaEmArquivo} />}
    </>
  );
}

import { Fragment } from 'react';
import { useShallow } from 'zustand/shallow';
import { BotaoCopiar, TituloGrupo, Vazio } from '../../componentes/basicos';
import { limpaFiltros } from '../../estado/filtros';
import { vaiParaAba } from '../../estado/navegacao';
import { muda, PAGINA, usePainel } from '../../estado/painel';
import { contaAba, grupos, prontasParaEnviar, separaEventos, type Grupo } from '../../regras/listas';
import { corteDe } from '../../regras/vaga';
import type { Aba } from '../../tipos';
import { PEDIDO_ENVIO } from '../vaga/pedidos';
import { Compromisso } from './Compromisso';
import { LinhaVaga } from './LinhaVaga';

const Prontas = ({ n }: { n: number }) => (
  <div className="next">
    <h3>{n === 1 ? '1 pronta' : n + ' prontas'} para enviar</h3>
    <p>Abra o Claude no Mac e peça: “{PEDIDO_ENVIO}”.</p>
    <BotaoCopiar className="link" texto={PEDIDO_ENVIO} />
  </div>
);

function IrPara({ aba, tem, children }: { aba: Aba; tem: boolean; children: string }) {
  if (!tem) return null;
  const vai = () => {
    vaiParaAba(aba);
    document.querySelector<HTMLElement>('#tabs [aria-current]')?.focus();
  };
  return <button onClick={vai}>{children}</button>;
}

/** Só as primeiras `limite` vagas, sem quebrar os títulos dos grupos. */
function corta(gs: Grupo[], limite: number): [titulo: string, total: number, vagas: Grupo[1]][] {
  let resta = limite;
  const saida: ReturnType<typeof corta> = [];
  for (const [titulo, l] of gs) {
    if (resta <= 0) break;
    saida.push([titulo, l.length, l.slice(0, resta)]);
    resta -= l.length;
  }
  return saida;
}

export function ListaVagas() {
  const s = usePainel(
    useShallow(({ vagas, decisoes, config, tab, f, eventos, limite, sel }) => ({
      vagas, decisoes, config, tab, f, eventos, limite, sel,
    })),
  );
  const { tab, limite } = s;
  const historico = tab === 'historico';
  const corte = corteDe(s.config);
  const gs = grupos(s);
  const total = gs.reduce((a, [, l]) => a + l.length, 0);
  const prontas = prontasParaEnviar(s);
  const { proximos, passados } = separaEventos(s.eventos);

  let vazio = null;
  if (!total) {
    if (historico)
      vazio = s.vagas.length ? (
        <Vazio
          icone="lupa"
          titulo="Nenhuma vaga com esses filtros"
          acao={<button onClick={limpaFiltros}>Limpar filtros</button>}
        >
          Tente outra busca ou tire um filtro.
        </Vazio>
      ) : (
        <Vazio icone="lupa" titulo="O histórico está vazio">
          As vagas aparecem aqui depois da primeira busca do agente.
        </Vazio>
      );
    else if (tab === 'andamento')
      vazio = (
        <Vazio
          icone="direita"
          titulo="Nada para acompanhar"
          acao={
            <IrPara aba="para-voce" tem={contaAba(s, 'para-voce') > 0 || proximos.length > 0}>
              Ver o que espera você
            </IrPara>
          }
        >
          As vagas que você aprovar ou enviar aparecem aqui, com a data do envio.
        </Vazio>
      );
    else if (!proximos.length && !prontas)
      vazio = (
        <Vazio
          icone="certo"
          titulo="Tudo em dia"
          acao={
            <IrPara aba="andamento" tem={contaAba(s, 'andamento') > 0}>
              Acompanhar candidaturas
            </IrPara>
          }
        >
          Quando o agente achar uma vaga com nota {corte} ou mais, ela aparece aqui com a carta pronta.
        </Vazio>
      );
  }

  return (
    <>
      {tab === 'para-voce' && proximos.length > 0 && (
        <>
          <TituloGrupo titulo="Próximos compromissos" total={proximos.length} />
          {proximos.map((e) => (
            <Compromisso key={e.id} evento={e} proximo />
          ))}
        </>
      )}
      {corta(gs, historico ? limite : Infinity).map(([titulo, n, vagas]) => (
        <Fragment key={titulo}>
          <TituloGrupo titulo={titulo} total={n} />
          {vagas.map((v) => (
            <LinhaVaga
              key={v.id}
              vaga={v}
              decisao={s.decisoes[v.id]}
              tab={tab}
              porNota={s.f.ord === 'nota'}
              corte={corte}
              atual={s.sel[tab] === v.id}
            />
          ))}
        </Fragment>
      ))}
      {vazio}
      {historico && total > limite && (
        <div className="none">
          <button onClick={() => muda({ limite: limite + PAGINA })}>Mostrar mais {Math.min(PAGINA, total - limite)}</button>
          <span className="fine">
            {limite} de {total} vagas
          </span>
        </div>
      )}
      {tab === 'para-voce' && prontas > 0 && <Prontas n={prontas} />}
      {tab === 'andamento' && passados.length > 0 && (
        <>
          <TituloGrupo titulo="Retornos por e-mail" total={passados.length} />
          {passados.map((e) => (
            <Compromisso key={e.id} evento={e} />
          ))}
        </>
      )}
    </>
  );
}

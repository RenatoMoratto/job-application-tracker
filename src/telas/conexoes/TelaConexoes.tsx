import { Fragment } from 'react';
import { useShallow } from 'zustand/shallow';
import { TituloGrupo, Vazio } from '../../componentes/basicos';
import { Icone } from '../../componentes/Icone';
import { usePainel } from '../../estado/painel';
import { convitesEm7Dias, estadoDaConexao, GRUPOS_CONEXAO, PERTO_DO_LIMITE, sugestoes } from '../../regras/conexoes';
import { Metas } from './Metas';
import { Convidada, Sugestao } from './PessoaLinha';

const MAXIMO_CONVIDADAS = 100;

export function TelaConexoes() {
  const { conexoes, convites, vagas, decisoes, rede } = usePainel(
    useShallow((s) => ({
      conexoes: s.conexoes, convites: s.convites, vagas: s.vagas, decisoes: s.decisoes, rede: s.rede,
    })),
  );
  const novas = sugestoes(conexoes, convites);
  const grupos = GRUPOS_CONEXAO.map(([grupo, titulo]) => ({
    titulo,
    pessoas: novas.filter((c) => c.grupo === grupo).sort((a, b) => (b.comum || 0) - (a.comum || 0)),
  })).filter((g) => g.pessoas.length);
  const quandoFoi = (id: string) => String(convites[id]?.em || '');
  const convidadas = conexoes
    .filter((c) => ['enviado', 'aceita'].includes(estadoDaConexao(c, convites)))
    .sort((a, b) => quandoFoi(b.id).localeCompare(quandoFoi(a.id)));
  const aceitas = convidadas.filter((c) => c.aceita_em).length;
  const semana = convitesEm7Dias(convites, vagas, decisoes);

  return (
    <div className="net">
      <Metas rede={rede} semana={semana} />
      {semana >= PERTO_DO_LIMITE && (
        <p className="note">
          <b>
            <Icone nome="alerta" />
            Atenção.
          </b>{' '}
          Você está perto do limite do LinkedIn. Espere alguns dias antes de convidar mais gente.
        </p>
      )}
      {grupos.map(({ titulo, pessoas }) => (
        <Fragment key={titulo}>
          <TituloGrupo titulo={titulo} total={pessoas.length} />
          {pessoas.map((c) => (
            <Sugestao key={c.id} c={c} />
          ))}
        </Fragment>
      ))}
      {!grupos.length && (
        <Vazio icone="certo" titulo={convidadas.length ? 'Você viu todas as sugestões' : 'Nenhuma sugestão ainda'}>
          O agente traz até 20 pessoas por dia útil.
        </Vazio>
      )}
      {convidadas.length > 0 && (
        <details className="old" style={{ marginTop: 20 }}>
          <summary>
            Convidadas: {convidadas.length}
            {aceitas > 0 && `, ${aceitas} ${aceitas === 1 ? 'aceitou' : 'aceitaram'}`}
          </summary>
          {convidadas.slice(0, MAXIMO_CONVIDADAS).map((c) => (
            <Convidada key={c.id} c={c} em={convites[c.id]?.em} />
          ))}
        </details>
      )}
    </div>
  );
}

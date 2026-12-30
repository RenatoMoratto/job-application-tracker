import type { ReactNode } from 'react';
import { BotaoCopiar, LinkExterno } from '../../componentes/basicos';
import { Icone } from '../../componentes/Icone';
import { decide, type Acao } from '../../estado/decisoes';
import { estado, usePainel } from '../../estado/painel';
import { digita, guarda, poeRascunho } from '../../estado/rascunhos';
import { copiaAoAbrir } from '../../estado/toast';
import { porId } from '../../plataforma/navegador';
import { dia } from '../../regras/datas';
import { linkSeguro } from '../../regras/texto';
import { aberta, cartaDe, contatoDireto, custoDoContato, respostasRapidas, semPedidoDeEnviei } from '../../regras/vaga';
import type { Recrutador, Vaga } from '../../tipos';
import { PEDIDO_ENVIO } from './pedidos';
import { Pessoa } from './Pessoa';
import { TextoAbrir } from './TextoAbrir';
import type { DaVaga } from './vista';

const Botao = ({ v, acao, className, children }: { v: Vaga; acao: Acao; className?: string; children: ReactNode }) => (
  <button className={className} onClick={() => void decide(v.id, acao)}>
    {children}
  </button>
);

const JaEnvieiOuDesistir = ({ v }: { v: Vaga }) => (
  <>
    <Botao v={v} acao="enviei">Já enviei</Botao>
    <Botao v={v} acao="recusar" className="quiet">Desistir da vaga</Botao>
  </>
);

function Pergunta({ v }: { v: Vaga }) {
  const resposta = usePainel((s) => s.resp[v.id] ?? '');
  const rapidas = respostasRapidas(v.pergunta);
  const usa = (r: string) => {
    poeRascunho('resp', v.id, r);
    guarda();
    porId('resp')?.focus();
  };
  return (
    <section className="task">
      <h3>O agente parou e precisa de uma resposta</h3>
      <p>{v.pergunta}</p>
      <label htmlFor="resp">Sua resposta</label>
      <textarea id="resp" value={resposta} onChange={(e) => digita('resp', v.id, e.target.value)} />
      {rapidas.length > 0 && (
        <div className="chips">
          {rapidas.map((r) => (
            <button key={r} onClick={() => usa(r)}>
              {r}
            </button>
          ))}
        </div>
      )}
      <div className="acts">
        <Botao v={v} acao="responder" className="pri">Salvar resposta</Botao>
        <JaEnvieiOuDesistir v={v} />
      </div>
      <p className="fine">O agente usa a resposta só nesta vaga, quando você pedir o envio.</p>
    </section>
  );
}

function EnviePorMensagem({ v, d, r }: Pick<DaVaga, 'v' | 'd'> & { r: Recrutador }) {
  const link = linkSeguro(v.link);
  return (
    <section className="task">
      <h3>Esta candidatura é por mensagem</h3>
      <Pessoa r={r} />
      <p>{custoDoContato(r)}</p>
      <div className="acts">
        <LinkExterno
          className="btn pri"
          href={r.perfil}
          aoClicar={() => copiaAoAbrir(cartaDe(v, d, estado().drafts[v.id]), 'Mensagem copiada')}
        >
          Copiar e abrir perfil <Icone nome="externo" />
        </LinkExterno>
        <JaEnvieiOuDesistir v={v} />
      </div>
      <p className="fine">
        O texto está abaixo: edite antes de copiar, se quiser. No LinkedIn, clique em “Message”, cole e envie.
        {link && (
          <>
            {' '}
            <LinkExterno href={link}>Abrir publicação</LinkExterno>
          </>
        )}
      </p>
    </section>
  );
}

const AbrirVaga = ({ v }: { v: Vaga }) => {
  const link = linkSeguro(v.link);
  return link ? (
    <LinkExterno className="btn pri" href={link}>
      <TextoAbrir v={v} />
    </LinkExterno>
  ) : null;
};

const EnvieVoceMesmo = ({ v }: { v: Vaga }) => (
  <section className="task">
    <h3>Esta candidatura é com você</h3>
    <p>
      {semPedidoDeEnviei(v.pergunta) ||
        'O agente não consegue enviar esta. Siga as instruções abaixo e marque aqui quando terminar.'}
    </p>
    <div className="acts">
      <AbrirVaga v={v} />
      <JaEnvieiOuDesistir v={v} />
    </div>
  </section>
);

const Pronta = ({ v, d, s }: DaVaga) => (
  <section className="task">
    <h3>Pronta para enviar</h3>
    {s === 'respondida' && (
      <p>
        <span className="mut">{v.pergunta}</span>
        <br />
        Sua resposta: {d?.resposta}
      </p>
    )}
    <p>Falta pedir o envio: abra o Claude no Mac e diga “{PEDIDO_ENVIO}”.</p>
    <div className="acts">
      <BotaoCopiar texto={PEDIDO_ENVIO} />
      <Botao v={v} acao="desfazer" className="quiet">
        {s === 'respondida' ? 'Mudar resposta' : 'Desfazer aprovação'}
      </Botao>
    </div>
  </section>
);

const NaoConfirmada = ({ v }: { v: Vaga }) => (
  <section className="task">
    <h3>O envio não foi confirmado</h3>
    <p>Veja no site se a candidatura chegou e conte ao Claude o resultado.</p>
    <div className="acts">
      <AbrirVaga v={v} />
    </div>
  </section>
);

/** Dá para voltar atrás enquanto o agente não registrou a decisão na vaga. */
const JaDecidida = ({ v, d, s }: DaVaga) => (
  <section className="task">
    <h3>
      {s === 'recusada' ? 'Você recusou esta vaga' : 'Você marcou como enviada'} {dia(d?.em)}
    </h3>
    <div className="acts">
      <Botao v={v} acao="desfazer">Desfazer</Botao>
    </div>
  </section>
);

/** O próximo passo do Renato nesta vaga. */
export function Tarefa({ v, d, s }: DaVaga) {
  switch (s) {
    case 'precisa':
      return <Pergunta v={v} />;
    case 'manual': {
      const r = contatoDireto(v);
      return r ? <EnviePorMensagem v={v} d={d} r={r} /> : <EnvieVoceMesmo v={v} />;
    }
    case 'aprovada':
    case 'respondida':
      return <Pronta v={v} d={d} s={s} />;
    case 'erro':
      return <NaoConfirmada v={v} />;
    case 'recusada':
    case 'enviada':
      return aberta(v) ? <JaDecidida v={v} d={d} s={s} /> : null;
    default:
      return null;
  }
}

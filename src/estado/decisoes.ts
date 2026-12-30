import type { ErroClaude } from '../plataforma/claude';
import { focaTitulo, largo, porId, tiraFoco } from '../plataforma/navegador';
import { tempo } from '../regras/datas';
import { ordem } from '../regras/listas';
import { cartaDe, mensagemDe, travadaPeloCurriculo } from '../regras/vaga';
import type { Decisao, Vaga } from '../tipos';
import { bancoAtual } from './dados';
import { abre, fecha } from './navegacao';
import { estado, muda, mudaJa } from './painel';
import { guarda, poeRascunho } from './rascunhos';
import { avisa } from './toast';

const agora = () => new Date().toISOString();
const vazia = (em: string): Decisao => ({ decisao: '', em });

/** A vaga, se der para decidir agora: há conexão e nenhuma gravação dela em andamento. */
function livre(id: string): Vaga | undefined {
  const s = estado();
  return bancoAtual() && !s.decisoesPendentes[id] ? s.vagas.find((v) => v.id === id) : undefined;
}

/** Mostra a decisão na hora e desfaz sozinho se o banco recusar. */
async function grava(id: string, nova: Decisao): Promise<boolean> {
  if (estado().decisoesPendentes[id]) return false;
  muda({ decisoesPendentes: { ...estado().decisoesPendentes, [id]: nova } });
  let salvas = estado().decisoesSalvas;
  try {
    await bancoAtual()!.doc('decisoes/' + id).set(nova);
    salvas = { ...estado().decisoesSalvas, [id]: nova };
    return true;
  } catch (e) {
    salvas = estado().decisoesSalvas;
    avisa(
      (e as ErroClaude | undefined)?.code === 'invalid_argument'
        ? 'Você não tem permissão para mudar este painel.'
        : 'Não deu para salvar. Sua decisão não foi registrada, tente de novo.',
    );
    return false;
  } finally {
    const decisoesPendentes = { ...estado().decisoesPendentes };
    delete decisoesPendentes[id];
    muda({ decisoesPendentes, decisoesSalvas: salvas });
  }
}

interface Rascunhos {
  /** Apaga os rascunhos que acabaram de ser salvos. */
  limpa(): void;
  /** Devolve os rascunhos se o Renato desfizer. */
  volta(): void;
}

/** Grava e, se a vaga saiu da lista, abre a próxima. */
async function aplica(id: string, nova: Decisao, mensagem: string, rascunhos: Rascunhos) {
  const { tab, decisoes } = estado();
  const anterior = decisoes[id];
  const lista = ordem(estado());
  const i = lista.findIndex((v) => v.id === id);
  const seguinte = (lista[i + 1] || lista[i - 1])?.id;
  tiraFoco();

  const gravacao = grava(id, nova);
  const saiu = !ordem(estado()).some((v) => v.id === id);
  if (!saiu) {
    mudaJa({});
    porId('det')!.scrollTop = 0;
    if (!largo.matches) scrollTo(0, 0);
    focaTitulo();
  } else if (seguinte) abre(seguinte, { troca: true, foco: true });
  else {
    muda({ sel: { ...estado().sel, [tab]: undefined } });
    if (estado().open) fecha();
  }

  if (!(await gravacao)) {
    if (saiu && estado().tab === tab) abre(id, { troca: true });
    return;
  }
  rascunhos.limpa();
  guarda();
  avisa(mensagem, async () => {
    rascunhos.volta();
    if (!(await grava(id, anterior ? { ...anterior } : vazia(agora())))) return;
    guarda();
    muda({ tab });
    abre(id, { troca: estado().open });
    avisa('Desfeito');
  });
}

export type Acao = 'aprovar' | 'recusar' | 'enviei' | 'responder' | 'desfazer';

const FEITO: Record<Exclude<Acao, 'desfazer'>, string> = {
  aprovar: 'Envio aprovado',
  recusar: 'Vaga recusada',
  enviei: 'Marcada como enviada',
  responder: 'Resposta salva',
};

export async function decide(id: string, acao: Acao) {
  const v = livre(id);
  if (!v) return;
  const s = estado();
  const atual = s.decisoes[id];
  if (acao === 'aprovar' && travadaPeloCurriculo(v, atual)) return;
  const em = agora();

  if (acao === 'desfazer') {
    if (v.status === 'precisa' && atual?.resposta) poeRascunho('resp', id, atual.resposta);
    const nova: Decisao =
      v.status === 'precisa' ? { ...atual, decisao: 'aprovar', resposta: '', em } : { ...atual, decisao: '', em };
    if (await grava(id, nova)) {
      guarda();
      avisa('Desfeito');
    }
    return;
  }

  const nova: Decisao = { ...atual };
  if (acao === 'responder') {
    const resposta = (s.resp[id] || '').trim();
    if (!resposta) {
      porId('resp')?.focus();
      avisa('Escreva a resposta antes de salvar.');
      return;
    }
    Object.assign(nova, { resposta, resposta_para: v.pergunta || '', resposta_em: em } satisfies Partial<Decisao>);
  } else {
    nova.decisao = acao;
    nova.em = em;
    if (acao !== 'recusar') {
      const carta = cartaDe(v, atual, s.drafts[id]);
      if (carta !== (v.carta ?? '')) nova.carta = carta;
      else delete nova.carta;
    }
  }

  const { [id]: carta } = s.drafts;
  const { [id]: resposta } = s.resp;
  await aplica(id, nova, FEITO[acao], {
    limpa() {
      poeRascunho('resp', id, undefined);
      if (acao !== 'recusar') poeRascunho('drafts', id, undefined);
    },
    volta() {
      if (carta != null) poeRascunho('drafts', id, carta);
      if (resposta != null) poeRascunho('resp', id, resposta);
    },
  });
}

/** Marca se o Renato falou com o recrutador. '' desfaz. */
export async function marcaContato(id: string, contato: '' | 'enviada' | 'dispensada') {
  const v = livre(id);
  if (!v) return;
  const s = estado();
  const em = agora();
  const nova: Decisao = { ...(s.decisoes[id] ?? vazia(em)), contato, contato_em: em };
  if (!contato) {
    delete nova.contato_em;
    if (await grava(id, nova)) {
      if (nova.mensagem) poeRascunho('msg', id, nova.mensagem);
      guarda();
      avisa('Desfeito');
    }
    return;
  }
  const rascunho = s.msg[id];
  if (contato === 'enviada') {
    const texto = mensagemDe(v, s.decisoes[id], rascunho);
    if (texto !== v.mensagem) nova.mensagem = texto;
    else delete nova.mensagem;
  }
  await aplica(id, nova, contato === 'enviada' ? 'Mensagem marcada como enviada' : 'Mensagem dispensada', {
    limpa: () => poeRascunho('msg', id, undefined),
    volta: () => {
      if (rascunho != null) poeRascunho('msg', id, rascunho);
    },
  });
}

/** '' volta ao normal | pedido | ver = rever o que já foi adaptado | usar */
export type AcaoCurriculo = '' | 'pedido' | 'ver' | 'usar';

const CAMPOS_CURRICULO = ['curriculo', 'curriculo_em', 'curriculo_nota', 'curriculo_versao'] as const;

/** Uma cópia de `d` com os campos do currículo como estavam em `antes`. */
function comCurriculoDe(d: Decisao | undefined, antes: Decisao | undefined): Decisao {
  const x: Decisao = { ...d };
  const alvo = x as Record<string, unknown>;
  for (const k of CAMPOS_CURRICULO) {
    if (antes && k in antes) alvo[k] = antes[k];
    else delete alvo[k];
  }
  return x;
}

export async function escolheCurriculo(id: string, acao: AcaoCurriculo) {
  const v = livre(id);
  if (!v) return;
  const s = estado();
  const anterior = s.decisoes[id];
  const em = agora();
  const nova: Decisao = { ...(anterior ?? vazia(em)) };
  if (acao === 'usar') {
    if (!v.curriculo) return;
    nova.curriculo = 'usar';
    nova.curriculo_versao = v.curriculo.em;
  } else {
    delete nova.curriculo_versao;
    if (acao === 'pedido')
      Object.assign(nova, { curriculo: 'pedido', curriculo_em: em, curriculo_nota: (s.cvn[id] || '').trim() } satisfies Partial<Decisao>);
    else if (acao === 'ver')
      // Um pedido feito logo antes da versão pronta deixa a vaga em "revisar".
      Object.assign(nova, { curriculo: 'pedido', curriculo_em: new Date(tempo(v.curriculo?.em) - 1).toISOString() } satisfies Partial<Decisao>);
    else nova.curriculo = '';
  }
  tiraFoco();
  if (!(await grava(id, nova))) return;
  poeRascunho('cvn', id, undefined);
  if (acao === 'ver') return;
  const mensagem =
    acao === 'pedido' ? 'Adaptação pedida' : acao === 'usar' ? 'Vai o currículo adaptado' : 'Vai o currículo normal';
  avisa(mensagem, async () => {
    if (await grava(id, comCurriculoDe(estado().decisoes[id], anterior))) avisa('Desfeito');
  });
}

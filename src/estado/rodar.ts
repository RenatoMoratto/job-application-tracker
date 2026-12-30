import { abreComentarios, type Comentarios, type ErroClaude } from '../plataforma/claude';
import { porId } from '../plataforma/navegador';
import { dia, hora, paraData } from '../regras/datas';
import type { Execucao } from '../tipos';
import { estado, muda, type Estado } from './painel';
import { guarda } from './rascunhos';
import { avisa, copia } from './toast';

/* O app não deixa a página chamar tarefas agendadas. O botão envia um comentário ao Claude
   (capacidade comments) e a conversa do Claude Code ligada a este painel inicia a tarefa.
   Sem conversa ligada, o botão vira "Copiar pedido". */

const PEDIDO = 'Rode agora a tarefa agendada agente-candidatura.';
const ESPERA = 45 * 60_000;
const SEM_CANAL =
  'Nenhuma conversa do Claude está ligada ao painel agora. O pedido foi copiado: cole numa conversa do Claude Code no Mac.';
/** Erros em que tentar de novo não adianta: melhor copiar o pedido. */
const SEM_ALCANCE = ['claude_unavailable', 'forbidden', 'not_granted', 'capability_disabled', 'capability_removed', 'thread_limit'];

let comentarios: Promise<Comentarios | null> = Promise.resolve(null);

type DoPedido = Pick<Estado, 'run' | 'execucao' | 'agora'>;

const jaRespondido = (run: string, e: Execucao | null) =>
  !!e?.em && (paraData(e.em)?.getTime() ?? 0) > new Date(run).getTime();

/** '' sem pedido em aberto | sim = enviado há pouco | demora = enviado e sem resultado */
export function pedidoEmAberto({ run, execucao, agora }: DoPedido): '' | 'sim' | 'demora' {
  if (!run || jaRespondido(run, execucao)) return '';
  return agora - new Date(run).getTime() < ESPERA ? 'sim' : 'demora';
}

export const textoDaDemora = (run: string) =>
  `O pedido saiu ${dia(run)} às ${hora(run)} e ainda não trouxe resultado. Confira a tarefa “Agente de candidatura” no app Claude.`;

export function conheceExecucao(execucao: Execucao | null) {
  const { run } = estado();
  const respondido = !!run && jaRespondido(run, execucao);
  muda(respondido ? { execucao, run: '' } : { execucao });
  if (respondido) guarda();
}

async function confereCanal() {
  let canal: 'ok' | 'fora' = 'fora';
  try {
    if ((await (await comentarios)?.canSendToClaude()) === 'available') canal = 'ok';
  } catch {
    /* fica fora */
  }
  if (canal !== estado().canal) muda({ canal });
}

export function ligaCanal() {
  comentarios = abreComentarios();
  void confereCanal();
}

/** Confere o canal e o prazo do pedido a cada minuto e quando a página volta a aparecer. */
export function vigiaCanal() {
  setInterval(() => {
    void confereCanal();
    if (estado().run) muda({ agora: Date.now() });
  }, 60_000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) void confereCanal();
  });
}

const comLimite = <T>(p: Promise<T>, ms: number) =>
  Promise.race([p, new Promise<undefined>((r) => setTimeout(r, ms))]);

export async function roda() {
  const s = estado();
  if (s.chamando || pedidoEmAberto({ ...s, agora: Date.now() }) === 'sim') return;
  muda({ run: '', avisoRodar: '' });
  if (s.canal === 'fora') {
    await copia(PEDIDO, 'Pedido copiado');
    muda({ avisoRodar: SEM_CANAL, rodarAberto: true });
    return;
  }
  muda({ chamando: true });
  let erro = '';
  try {
    const k = await comLimite(comentarios, 8000);
    if (!k) throw { code: 'forbidden' } satisfies ErroClaude;
    await k.sendToClaude({ anchor: await k.anchorFor(porId('rodar')!), text: PEDIDO });
    muda({ run: new Date().toISOString(), agora: Date.now() });
    guarda();
    avisa('Pedido enviado ao Claude. A busca leva cerca de 15 minutos e o painel atualiza sozinho.');
  } catch (e) {
    const codigo = (e as ErroClaude | undefined)?.code ?? '';
    if (codigo === 'consent_required')
      erro = 'Falta sua permissão para o painel comentar em seu nome. Clique em Rodar agente de novo e permita.';
    else if (SEM_ALCANCE.includes(codigo)) {
      muda({ canal: 'fora' });
      erro = 'O pedido não foi enviado: o painel não alcançou o Claude. Clique em Copiar pedido e cole numa conversa do Claude Code no Mac.';
    } else
      erro = 'Não deu para confirmar se o pedido chegou ao Claude. Veja os comentários do painel antes de tentar de novo.';
  } finally {
    muda({ chamando: false });
  }
  if (erro) muda({ avisoRodar: erro, rodarAberto: true });
}

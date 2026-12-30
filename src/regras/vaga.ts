import type { Config, Decisao, Motivo, Recrutador, Situacao, Vaga } from '../tipos';
import { dias, paraData, tempo } from './datas';

export const NOME_SITUACAO: Record<Situacao, string> = {
  precisa: 'Esperando sua resposta',
  aguardando: 'Esperando sua decisão',
  manual: 'Você envia',
  aprovada: 'Aprovada, falta enviar',
  respondida: 'Respondida, falta enviar',
  enviada: 'Enviada',
  teste: 'Teste',
  entrevista: 'Entrevista',
  proposta: 'Proposta',
  erro: 'Envio não confirmado',
  nao_seguiu: 'Não seguiu',
  recusada: 'Recusada por você',
  descartada: 'Descartada',
};

/** Classe de cor: hot espera o Renato, bad é erro, ok é andamento bom. */
export const TOM: Partial<Record<Situacao, 'hot' | 'bad' | 'ok'>> = {
  precisa: 'hot',
  aguardando: 'hot',
  manual: 'hot',
  erro: 'bad',
  enviada: 'ok',
  teste: 'ok',
  entrevista: 'ok',
  proposta: 'ok',
};

/** As mesmas chaves estão no SKILL.md do agente (motivo_tipo): mude os dois juntos. */
export const NOME_MOTIVO: Record<Motivo, string> = {
  nota: 'Nota abaixo do corte',
  stack: 'Stack fora do perfil',
  local: 'Não é remoto para o Brasil',
  duplicada: 'Candidatura parecida na empresa',
  encerrada: 'Vaga encerrada',
  funcao: 'Função fora do alvo',
  salario: 'Salário abaixo do mínimo',
  nivel: 'Nível abaixo do que você busca',
  idioma: 'Idioma fora do perfil',
  outros: 'Outro motivo',
};

/** Vagas antigas não têm motivo_tipo: o motivo sai do texto. `null` testa a nota. A ordem importa. */
const MOTIVO_PELO_TEXTO: [Motivo, RegExp | null][] = [
  ['duplicada', /já há candidatura parecida|já se candidatou|anúncio repetido|mesma vaga/i],
  ['encerrada', /^vaga encerrada/i],
  ['nota', null],
  ['local', /restrit[oa]|não é (100% )?remoto|híbrid|presencial|idas ao escritório|on-site|residir|o anúncio é para/i],
  ['salario', /salário.*abaixo|abaixo do (seu )?mínimo|mínimo de R\$/i],
  ['stack', /stack|requisito principal|fora do perfil|não est[áã]o? no perfil/i],
  ['funcao', /função fora|fora do alvo|back-end puro/i],
];

export const corteDe = (config: Config) => Number(config.busca?.corte) || 65;

export const emMoedaForte = (v: Vaga) => v.moeda === 'USD' || v.moeda === 'EUR';
export const simbolo = (v: Vaga) => (v.moeda === 'USD' ? 'US$' : '€');

const avisos = (v: Vaga) => `${v.alerta || ''} ${v.pergunta || ''}`;
const enviaEle = (v: Vaga) =>
  v.envio === 'voce' ||
  (v.envio !== 'agente' &&
    /envie você|você escolheu enviar|enviada por você|o agente não (vai|deve) enviar/i.test(avisos(v)));
export const semCarta = (v: Vaga) => /não cole a carta/i.test(avisos(v));
export const aberta = (v: Vaga) => v.status === 'aguardando' || v.status === 'precisa';

export function situacao(v: Vaga, d?: Decisao): Situacao {
  if (!aberta(v)) return v.status;
  if (d?.decisao === 'recusar') return 'recusada';
  if (d?.decisao === 'enviei') return 'enviada';
  if (v.status === 'precisa' && d?.resposta && d.resposta_para === (v.pergunta || '')) return 'respondida';
  if (enviaEle(v)) return 'manual';
  if (v.status === 'precisa') return 'precisa';
  return d?.decisao === 'aprovar' ? 'aprovada' : 'aguardando';
}

export function motivoDe(v: Vaga, corte: number): Motivo | '' {
  if (v.status !== 'descartada') return '';
  if (Object.hasOwn(NOME_MOTIVO, v.motivo_tipo || '')) return v.motivo_tipo as Motivo;
  const nota = v.nota ?? 0;
  for (const [motivo, texto] of MOTIVO_PELO_TEXTO)
    if (texto ? texto.test(v.motivo || '') : nota > 0 && nota < corte) return motivo;
  return 'outros';
}

export const passa = (v: Vaga, corte: number) => (v.nota ?? 0) >= corte;

export const enviadaEm = (v: Vaga, d?: Decisao) => v.enviada_em || (d?.decisao === 'enviei' ? d.em || '' : '');

/** Dólar e euro primeiro, depois a maior nota. */
export const porValor = (a: Vaga, b: Vaga) =>
  Number(emMoedaForte(b)) - Number(emMoedaForte(a)) || (b.nota || 0) - (a.nota || 0);

/* ---------- pergunta do agente ---------- */

export const semPedidoDeEnviei = (p?: string) =>
  String(p || '')
    .replace(/\s*Quando terminar, responda ["“']enviei["”'][^.]*\.?/i, '')
    .trim();

export function respostasRapidas(p?: string): string[] {
  const opcoes = /sim ou n[ãa]o/i.test(p || '') ? ['Sim', 'Não'] : [];
  const m = /respond[ae] ['"“]([^'"”]{1,20})['"”]/i.exec(p || '');
  if (m) opcoes.push(m[1]);
  return opcoes;
}

/* ---------- origem ---------- */

export const PUBLICACAO = 'Publicação no LinkedIn';
export function publicacao(v: Vaga): string {
  const u = v.post || v.link || '';
  return /^https:\/\/www\.linkedin\.com\/feed\/update\//.test(u) ? u : '';
}
export const origem = (v: Vaga) => (publicacao(v) ? PUBLICACAO : v.site);

/* ---------- recrutador: o agente acha a pessoa e escreve; quem manda é o Renato, depois do envio ---------- */

/** Depois destes dias o painel para de sugerir a mensagem. */
const JANELA = 14;
export const PERFIL_LINKEDIN = /^https:\/\/www\.linkedin\.com\/in\/[^/?#]+\/?$/;

const pessoa = (v: Vaga): Recrutador | null =>
  v.recrutador?.nome && PERFIL_LINKEDIN.test(v.recrutador.perfil || '') ? v.recrutador : null;

export const recrutadorDe = (v: Vaga) => (v.mensagem ? pessoa(v) : null);

/** Candidatura feita por mensagem: tem a pessoa, mas não uma mensagem à parte. O texto é a carta. */
export const contatoDireto = (v: Vaga) => (!v.mensagem && v.envio === 'voce' ? pessoa(v) : null);

export const ehConvite = (r: { canal?: string }) => r.canal === 'convite';

export const linkConvite = (perfil: string) =>
  `https://www.linkedin.com/preload/custom-invite/?vanityName=${perfil.split('/in/')[1].replace(/\/$/, '')}`;
export const linkRecrutador = (r: Recrutador) => (ehConvite(r) ? linkConvite(r.perfil) : r.perfil);

export function custoDoContato(r: Recrutador): string {
  if (ehConvite(r))
    return 'Trabalha com recrutamento na empresa. Vocês não são conexão, então vai como nota no convite, sem gastar crédito.';
  if (r.canal === 'inmail')
    return 'É o contato desta vaga. Vocês não são conexão, então a mensagem gasta 1 crédito de InMail.';
  return `${r.papel === 'publicou' ? 'É o contato desta vaga' : 'Trabalha na empresa'} e já é sua conexão. A mensagem é grátis.`;
}

export const faltaFalar = (v: Vaga, d?: Decisao) =>
  !!recrutadorDe(v) &&
  situacao(v, d) === 'enviada' &&
  !d?.contato &&
  !((dias(enviadaEm(v, d)) ?? 0) > JANELA);

/* ---------- textos editáveis: rascunho local, depois o que foi salvo, depois o do agente ---------- */

export const cartaDe = (v: Vaga, d?: Decisao, rascunho?: string) => rascunho ?? d?.carta ?? v.carta ?? '';
export const mensagemDe = (v: Vaga, d?: Decisao, rascunho?: string) => rascunho ?? d?.mensagem ?? v.mensagem ?? '';

/* ---------- currículo adaptado: só quando o Renato pede, e só vai se ele escolher ---------- */

/** '' = normal | espera = pedido feito | revisar = pronto, falta escolher | usar = adaptado escolhido */
export type EscolhaCurriculo = '' | 'espera' | 'revisar' | 'usar';

export function curriculoDe(v: Vaga, d?: Decisao): EscolhaCurriculo {
  const pronto = v.curriculo;
  if (d?.curriculo === 'pedido') return pronto && depois(pronto.em, d.curriculo_em) ? 'revisar' : 'espera';
  if (d?.curriculo === 'usar') {
    if (pronto?.em === d.curriculo_versao) return 'usar';
    return pronto ? 'revisar' : 'espera';
  }
  return '';
}
export const depois = (a?: string, b?: string) => !!paraData(a) && tempo(a) > tempo(b);

/** Enquanto isto for verdade, não dá para aprovar o envio. */
export const travadaPeloCurriculo = (v: Vaga, d?: Decisao) => ['espera', 'revisar'].includes(curriculoDe(v, d));

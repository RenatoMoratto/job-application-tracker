import { abreBanco, type Banco, type Consulta, type Documento, type ErroClaude } from '../plataforma/claude';
import { clona } from '../regras/ajustes/caminhos';
import { aberta } from '../regras/vaga';
import type { Conexao, Config, Convite, Decisao, Evento, Execucao, NomeDoc, Rede, Vaga } from '../tipos';
import { segueEndereco } from './navegacao';
import { estado, muda } from './painel';
import { guarda } from './rascunhos';
import { conheceExecucao, ligaCanal } from './rodar';

let banco: Banco | null = null;
/** null enquanto não há conexão: quem grava precisa conferir. */
export const bancoAtual = () => banco;

const DEMORA = 10_000;
let relogio: ReturnType<typeof setTimeout> | undefined;
let inscricoes: (() => void)[] = [];

/* Os documentos são JSON do agente: o formato está em tipos.ts e no SKILL.md. */
const comId = <T>(s: Consulta) => s.docs.map((d) => ({ ...d.data(), id: d.id }) as T);
const porChave = <T>(s: Consulta) => Object.fromEntries(s.docs.map((d) => [d.id, clona(d.data()) as T]));
const conteudo = <T>(s: Documento) => (s.exists ? (s.data() as T) : null);

function falhou(e?: ErroClaude) {
  clearTimeout(relogio);
  muda({
    semConexao: true,
    aviso:
      e?.code === 'revoked'
        ? 'O painel perdeu a conexão com os dados. Abra de novo para ver o estado atual.'
        : 'Não deu para carregar os dados. Confira sua internet e tente de novo.',
  });
}

/** Rascunhos de vagas que já saíram das mãos do Renato não servem mais. */
function limpaRascunhosVelhos() {
  const s = estado();
  const drafts = { ...s.drafts };
  const resp = { ...s.resp };
  for (const v of s.vagas)
    if (!aberta(v)) {
      delete drafts[v.id];
      delete resp[v.id];
    }
  muda({ drafts, resp });
  guarda();
}

function recebeConfig(s: Consulta) {
  if (!s.docs.length && s.metadata?.fromCache) return;
  const config = porChave(s) as Config;
  const cfg = { ...estado().cfg };
  for (const k of Object.keys(cfg) as NomeDoc[]) if (!config[k] || !cfg[k]?.d) delete cfg[k];
  muda({ config, cfg, configPronta: true });
}

export async function conecta() {
  for (const solta of inscricoes) {
    try {
      solta();
    } catch {
      /* já estava solta */
    }
  }
  inscricoes = [];
  ligaCanal();
  banco = await abreBanco();
  if (!banco) {
    muda({ semConexao: true, aviso: 'Abra este painel no Claude, com a sua conta, para ver e aprovar as vagas.' });
    return;
  }
  relogio = setTimeout(
    () => muda({ aviso: 'Os dados estão demorando. Eles aparecem aqui assim que a conexão responder.' }),
    DEMORA,
  );

  // A tela só aparece quando vagas e decisões chegaram: uma sem a outra mostraria decisões já tomadas como pendentes.
  let temVagas = false;
  let temDecisoes = false;
  let primeira = true;
  const chegou = () => {
    if (!temVagas || !temDecisoes) return;
    clearTimeout(relogio);
    muda({ carregado: true, semConexao: false, aviso: '' });
    if (!primeira) return;
    primeira = false;
    limpaRascunhosVelhos();
    segueEndereco();
  };

  const colecao = (nome: string, recebe: (s: Consulta) => void) =>
    inscricoes.push(banco!.collection(nome).onSnapshot(recebe, falhou));
  const documento = (caminho: string, recebe: (s: Documento) => void) =>
    inscricoes.push(banco!.doc(caminho).onSnapshot(recebe, falhou));

  colecao('decisoes', (s) => {
    muda({ decisoesSalvas: porChave<Decisao>(s) });
    temDecisoes = true;
    chegou();
  });
  colecao('vagas', (s) => {
    muda({ vagas: comId<Vaga>(s) });
    if (s.docs.length || !s.metadata?.fromCache) temVagas = true;
    chegou();
  });
  colecao('eventos', (s) => muda({ eventos: comId<Evento>(s) }));
  colecao('conexoes', (s) => muda({ conexoes: comId<Conexao>(s) }));
  colecao('convites', (s) => muda({ convites: porChave<Convite>(s) }));
  colecao('config', recebeConfig);
  documento('meta/rede', (s) => muda({ rede: conteudo<Rede>(s) }));
  documento('meta/execucao', (s) => conheceExecucao(conteudo<Execucao>(s)));
}

export function tentaDeNovo() {
  muda({ aviso: '' });
  void conecta();
}

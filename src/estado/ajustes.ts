import { porId } from '../plataforma/navegador';
import { clona, idDoCampo, pegaLista, poe, separa } from '../regras/ajustes/caminhos';
import type { CampoItens } from '../regras/ajustes/campos';
import { listaDaParte, parteDe } from '../regras/ajustes/partes';
import { apara, guardaEspacos, primeiroProblema } from '../regras/ajustes/validacao';
import type { DadosForm, NomeDoc } from '../tipos';
import { bancoAtual } from './dados';
import { estado, muda, mudaJa, type Estado } from './painel';
import { guarda } from './rascunhos';
import { avisa } from './toast';

/* Perfil e busca: só o Renato edita; o agente lê antes de cada busca. */

const docAberto = () => parteDe(estado().sel.ajustes)?.doc;

/** O que o formulário mostra: o rascunho, se houver, ou o que está salvo. */
export const dadosDoForm = (s: Pick<Estado, 'cfg' | 'config'>, doc: NomeDoc): DadosForm =>
  s.cfg[doc]?.d ?? (s.config[doc] as DadosForm | undefined) ?? {};

const semRascunho = (doc: NomeDoc) => {
  const cfg = { ...estado().cfg };
  delete cfg[doc];
  return cfg;
};

/** Aplica uma mudança no rascunho do documento aberto. Se voltar a ser igual ao salvo, o rascunho some. */
function edita(altera: (d: DadosForm) => void, mais: Partial<Estado> = {}) {
  const doc = docAberto();
  const s = estado();
  if (!doc || !s.config[doc]) return;
  const d = clona(dadosDoForm(s, doc));
  altera(d);
  const igual = JSON.stringify(d) === JSON.stringify(s.config[doc]);
  const cfg = igual ? semRascunho(doc) : { ...s.cfg, [doc]: { base: s.cfg[doc]?.base ?? s.config[doc].em ?? '', d } };
  muda({ cfg, erroCfg: '', conflito: '', campoComErro: '', ...mais });
  guarda();
}

const foca = (id: string) => porId(id)?.focus();
/** Espera a tela mostrar a mudança antes de mover o foco. */
const depoisDeMostrar = (f: () => void) => {
  mudaJa({});
  f();
};

export const poeValor = (caminho: string, valor: unknown) => edita((d) => poe(d, caminho, valor));

export function poeEtiquetas(caminho: string, texto: string) {
  const novas = texto
    .split('\n')
    .map((t) => (guardaEspacos(caminho) ? t.trimStart() : t.trim()))
    .filter((t) => t.trim());
  if (!novas.length) return;
  edita((d) => {
    const lista = pegaLista<string>(d, caminho);
    for (const t of novas) if (!lista.some((x) => x.toLowerCase() === t.toLowerCase())) lista.push(t);
    poe(d, caminho, lista);
  });
}

export function tiraEtiqueta(caminho: string, i: number) {
  edita((d) => pegaLista(d, caminho).splice(i, 1));
  depoisDeMostrar(() => {
    const botoes = porId(idDoCampo(caminho) + '-etiquetas')?.querySelectorAll('button') ?? [];
    (botoes[Math.min(i, botoes.length - 1)] ?? porId(idDoCampo(caminho)))?.focus();
  });
}

export function poePar(caminho: string, vazio: Record<string, string>) {
  let ultimo = 0;
  edita((d) => {
    const lista = [...pegaLista(d, caminho), vazio];
    ultimo = lista.length - 1;
    poe(d, caminho, lista);
  });
  depoisDeMostrar(() => foca(`${idDoCampo(caminho)}-${ultimo}-a`));
}

/* ---------- listas de itens que abrem e fecham ---------- */

export function abreItem(caminho: string) {
  const itensAbertos = new Set(estado().itensAbertos);
  if (!itensAbertos.delete(caminho)) itensAbertos.add(caminho);
  muda({ itensAbertos });
}

/** Leva os itens abertos junto quando os índices da lista mudam. `null` fecha o item. */
function reindexa(lista: string, novo: (i: number) => number | null): ReadonlySet<string> {
  const abertos = new Set<string>();
  for (const caminho of estado().itensAbertos) {
    const [l, i] = separa(caminho);
    const j = l === lista ? novo(i) : i;
    if (j !== null) abertos.add(`${l}.${j}`);
  }
  return abertos;
}

export function tiraItem(caminho: string) {
  const [lista, i] = separa(caminho);
  edita((d) => pegaLista(d, lista).splice(i, 1), {
    itensAbertos: reindexa(lista, (j) => (j === i ? null : j > i ? j - 1 : j)),
  });
}

export function poeItem(campo: CampoItens) {
  const doc = docAberto();
  if (!doc) return;
  const lista = campo.k;
  const i = campo.topo ? 0 : pegaLista(dadosDoForm(estado(), doc), lista).length;
  const novo = `${lista}.${i}`;
  const itensAbertos = new Set(campo.topo ? reindexa(lista, (j) => j + 1) : estado().itensAbertos).add(novo);
  edita((d) => poe(d, lista, pegaLista(d, lista).toSpliced(i, 0, campo.novo())), { itensAbertos, buscaNaLista: '' });
  depoisDeMostrar(() => porId(idDoCampo(novo) + '-corpo')?.querySelector<HTMLElement>('input,textarea')?.focus());
}

export function moveItem(caminho: string, passo: 1 | -1) {
  const [lista, i] = separa(caminho);
  const j = i + passo;
  const doc = docAberto();
  if (!doc || !pegaLista(dadosDoForm(estado(), doc), lista)[j]) return;
  edita(
    (d) => {
      const l = pegaLista(d, lista);
      [l[i], l[j]] = [l[j], l[i]];
    },
    { itensAbertos: reindexa(lista, (x) => (x === i ? j : x === j ? i : x)) },
  );
  depoisDeMostrar(() => {
    // Na ponta da lista o botão fica desativado: o foco vai para o cabeçalho do item.
    const id = idDoCampo(`${lista}.${j}`);
    foca(id + (passo === 1 ? '-desce' : '-sobe'));
    if (document.activeElement?.id !== id + (passo === 1 ? '-desce' : '-sobe')) foca(id + '-abre');
  });
}

/* ---------- salvar ---------- */

export async function salva() {
  const doc = docAberto();
  const banco = bancoAtual();
  // Etiqueta digitada e não adicionada: sair do campo a inclui.
  if (document.activeElement instanceof HTMLInputElement && document.activeElement.matches('[data-etiqueta-nova]'))
    document.activeElement.blur();
  const s = estado();
  const rascunho = doc && s.cfg[doc];
  if (!doc || !banco || s.salvando || !rascunho) return;

  const d = apara(rascunho.d) as DadosForm;
  const problema = primeiroProblema(doc, d, s.config);
  if (problema) {
    const { caminho, mensagem, parte, sufixo = '' } = problema;
    const campoComErro = idDoCampo(caminho) + sufixo;
    const itensAbertos = new Set(parte === s.sel.ajustes ? s.itensAbertos : []);
    const item = /^(itens|posts)\.\d+(?=\.)/.exec(caminho);
    if (item && listaDaParte(parteDe(parte)!)) itensAbertos.add(item[0]);
    mudaJa({
      cfg: { ...s.cfg, [doc]: { ...rascunho, d } },
      sel: { ...s.sel, ajustes: parte },
      erroCfg: mensagem,
      campoComErro,
      itensAbertos,
    });
    foca(campoComErro);
    return;
  }

  if ((s.config[doc]?.em || '') !== rascunho.base && s.conflito !== doc) {
    muda({
      conflito: doc,
      erroCfg: 'Estes dados mudaram em outra janela depois que você começou a editar. Salvar vai substituir a outra versão.',
    });
    return;
  }

  const antes = clona(s.config[doc]) as DadosForm;
  const grava = async (dados: DadosForm) => {
    const novo = { ...dados, em: new Date().toISOString() };
    await banco.doc('config/' + doc).set(novo);
    muda({ config: { ...estado().config, [doc]: novo }, cfg: semRascunho(doc) });
    guarda();
  };
  muda({ salvando: doc, erroCfg: '' });
  try {
    await grava(d);
    muda({ conflito: '' });
    avisa('Salvo. Vale a partir da próxima busca.', async () => {
      try {
        await grava(antes);
        muda({ itensAbertos: new Set() });
        avisa('Desfeito');
      } catch {
        avisa('Não deu para desfazer. Tente de novo.');
      }
    });
  } catch {
    muda({ erroCfg: 'Não deu para salvar. Suas mudanças continuam aqui: tente de novo.' });
  }
  muda({ salvando: '' });
}

export function descarta() {
  const doc = docAberto();
  if (!doc) return;
  const rascunho = estado().cfg[doc];
  muda({ cfg: semRascunho(doc), erroCfg: '', conflito: '', campoComErro: '', itensAbertos: new Set() });
  guarda();
  avisa('Mudanças descartadas', () => {
    muda({ cfg: { ...estado().cfg, [doc]: rascunho } });
    guarda();
  });
}

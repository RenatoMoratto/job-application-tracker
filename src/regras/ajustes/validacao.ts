import type { Config, DadosForm, ItemEmpresa, NomeDoc } from '../../tipos';
import { simples } from '../texto';
import { camposDoItem, type Campo } from './campos';
import { pega, pegaLista } from './caminhos';
import { TODAS_AS_PARTES, type IdParte } from './partes';

export interface Problema {
  caminho: string;
  mensagem: string;
  /** Tela em que o campo aparece. */
  parte: IdParte;
  /** Completa o id do campo que recebe o foco. */
  sufixo?: string;
}

export const somaDosPesos = (d: DadosForm) =>
  Object.values((d.pesos as Record<string, unknown>) || {}).reduce<number>((a, n) => a + (Number(n) || 0), 0);

const vazio = (v: unknown) => !(Array.isArray(v) ? v.length : String(v || '').trim());
const enderecoValido = (u: unknown) => /^https:\/\/[^\s"<>]+\.[^\s"<>]+$/.test(String(u || ''));

function confereCampos(campos: Campo[], base: string, d: DadosForm, parte: IdParte): Problema[] {
  return campos.flatMap((f): Problema[] => {
    if (f.t === 'dupla') return confereCampos(f.campos, base, d, parte);
    if (!('k' in f)) return [];
    const caminho = base + f.k;
    const v = pega(d, caminho);
    const erro = (mensagem: string): Problema[] => [{ caminho, mensagem, parte }];
    switch (f.t) {
      case 'itens':
        return pegaLista(d, caminho).flatMap((x, i) => confereCampos(camposDoItem(f, x), `${caminho}.${i}.`, d, parte));
      case 'pares':
        return pegaLista<Record<string, unknown>>(d, caminho).flatMap((x, i) =>
          vazio(x[f.a[0]])
            ? [{ caminho: `${caminho}.${i}`, mensagem: `Preencha ou remova a linha sem ${f.a[1].toLowerCase()}.`, parte, sufixo: '-a' }]
            : [],
        );
      case 'numero': {
        const n = v as number | '' | null | undefined;
        const bom = n !== '' && n != null && (f.aceitaZero ? n >= 0 : n > 0) && !(f.max && n > f.max) && n % 1 === 0;
        const faixa = f.max ? `de 1 a ${f.max}` : f.aceitaZero ? 'inteiro, a partir de 0' : 'maior que zero';
        return bom ? [] : erro(`“${f.rotulo}” precisa ser um número ${faixa}.`);
      }
      case 'texto':
      case 'area':
      case 'linhas':
      case 'etiquetas':
        if (f.obrigatorio && vazio(v)) return erro(`Preencha “${f.rotulo}”.`);
        if (f.t === 'texto' && f.tipo === 'url' && v && !enderecoValido(v))
          return erro(`“${f.rotulo}” precisa ser um endereço que começa com https://.`);
        if (f.t === 'texto' && f.tipo === 'email' && v && !/^\S+@\S+\.\S+$/.test(String(v))) return erro('Confira o e-mail.');
        return [];
      default:
        return [];
    }
  });
}

/** Regras que envolvem mais de um campo. */
function confereDocumento(doc: NomeDoc, d: DadosForm, salvo: Config): Problema[] {
  const p: Problema[] = [];
  const junta = (caminho: string, mensagem: string, parte: IdParte) => p.push({ caminho, mensagem, parte });
  if (doc === 'busca') {
    const soma = somaDosPesos(d);
    if (soma !== 100) junta('pesos.requisitos', `Os pesos somam ${soma} e precisam somar 100.`, 'nota');
    if (!pegaLista(d, 'modalidades').length) junta('modalidades', 'Marque pelo menos uma modalidade.', 'condicoes');
    if (!pegaLista(d, 'termos_pt').length && !pegaLista(d, 'termos_en').length)
      junta('termos_pt', 'Deixe pelo menos um termo de busca.', 'vagas');
  }
  if (doc === 'sites' || doc === 'empresas') {
    const lista = pegaLista<ItemEmpresa>(d, 'itens');
    if (doc === 'sites' && !lista.some((i) => i.ativo)) junta('itens.0', 'Deixe pelo menos um site ligado.', 'sites');
    const nomes = lista.map((i) => simples(i.nome).trim());
    const repetido = nomes.findIndex((x, i) => x && nomes.indexOf(x) < i);
    if (repetido >= 0) junta(`itens.${repetido}.nome`, `“${lista[repetido].nome}” está repetido na lista.`, doc);
    if (doc === 'empresas') {
      const conhecidas = salvo.empresas?.itens || [];
      const semEndereco = lista.findIndex((x) => !x.url && !conhecidas.some((y) => y.nome === x.nome));
      if (semEndereco >= 0) junta(`itens.${semEndereco}.url`, 'Informe a página de vagas da empresa nova.', 'empresas');
      if (!pegaLista(d, 'titulo_sim').length) junta('titulo_sim', 'Deixe pelo menos uma palavra de título.', 'empresas');
    }
  }
  return p;
}

export function primeiroProblema(doc: NomeDoc, d: DadosForm, salvo: Config): Problema | undefined {
  const dosCampos = TODAS_AS_PARTES.filter(([, p]) => p.doc === doc).flatMap(([id, p]) =>
    confereCampos(p.secoes.flatMap(([, campos]) => campos), '', d, id),
  );
  return [...dosCampos, ...confereDocumento(doc, d, salvo)][0];
}

/** Filtros de título guardam o espaço no fim: "Java " não bloqueia JavaScript. */
export const guardaEspacos = (chave: string) => /titulo_(sim|nao)/.test(chave);

/** Tira espaços das pontas e linhas vazias, menos nos filtros de título. */
export function apara(x: unknown, chave = ''): unknown {
  if (Array.isArray(x)) return x.map((v) => apara(v, chave)).filter((v) => typeof v !== 'string' || v.trim());
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, apara(v, k)]));
  return typeof x === 'string' && !guardaEspacos(chave) ? x.trim() : x;
}

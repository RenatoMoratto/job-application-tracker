import { flushSync } from 'react-dom';
import { create } from 'zustand';
import { largo, porId } from '../plataforma/navegador';
import { PARTE_INICIAL, parteDe } from '../regras/ajustes/partes';
import { ordem, SEM_FILTROS } from '../regras/listas';
import type {
  Aba, Conexao, Config, Convite, Decisao, Evento, Execucao, Filtros, NomeDoc, RascunhoConfig, Rede, Vaga,
} from '../tipos';

export const PAGINA = 60;

/** O que sobrevive a uma versão nova da página. Os nomes são os da versão anterior: não mude, ou os rascunhos se perdem. */
export interface Preservado {
  drafts: Record<string, string>;
  resp: Record<string, string>;
  msg: Record<string, string>;
  cvn: Record<string, string>;
  cfg: Partial<Record<NomeDoc, RascunhoConfig>>;
  /** Quando o último pedido de busca saiu. */
  run: string;
  f: Filtros;
  tab: Aba;
  sel: Partial<Record<Aba, string>>;
  open: boolean;
}

export interface Toast {
  texto: string;
  ruim: boolean;
  desfazer?: () => void;
}

export interface Estado extends Preservado {
  /* dados do banco */
  vagas: Vaga[];
  eventos: Evento[];
  conexoes: Conexao[];
  convites: Record<string, Convite>;
  config: Config;
  rede: Rede | null;
  execucao: Execucao | null;
  decisoesSalvas: Record<string, Decisao>;
  /** Gravações em andamento: valem na tela antes de o banco confirmar. */
  decisoesPendentes: Record<string, Decisao>;
  /** Derivado: salvas + pendentes. */
  decisoes: Record<string, Decisao>;

  /* conexão */
  carregado: boolean;
  configPronta: boolean;
  semConexao: boolean;
  aviso: string;

  /* lista */
  limite: number;
  eventosAbertos: ReadonlySet<string>;

  /* Perfil e busca */
  parteAberta: string;
  itensAbertos: ReadonlySet<string>;
  buscaNaLista: string;
  salvando: NomeDoc | '';
  conflito: NomeDoc | '';
  erroCfg: string;
  campoComErro: string;

  /* rodar o agente */
  canal: '' | 'ok' | 'fora';
  chamando: boolean;
  avisoRodar: string;
  rodarAberto: boolean;
  agora: number;

  toast: Toast | null;
}

export const usePainel = create<Estado>()(() => ({
  drafts: {}, resp: {}, msg: {}, cvn: {}, cfg: {}, run: '',
  f: SEM_FILTROS, tab: 'para-voce', sel: {}, open: false,
  vagas: [], eventos: [], conexoes: [], convites: {}, config: {}, rede: null, execucao: null,
  decisoesSalvas: {}, decisoesPendentes: {}, decisoes: {},
  carregado: false, configPronta: false, semConexao: false, aviso: '',
  limite: PAGINA, eventosAbertos: new Set(),
  parteAberta: '', itensAbertos: new Set(), buscaNaLista: '', salvando: '', conflito: '', erroCfg: '', campoComErro: '',
  canal: '', chamando: false, avisoRodar: '', rodarAberto: false, agora: Date.now(),
  toast: null,
}));

export const estado = usePainel.getState;

const escrevendoNaVaga = () => {
  const el = document.activeElement;
  return el instanceof HTMLTextAreaElement && !!porId('det')?.contains(el);
};

/** Mantém coerente o que depende de outros campos. Roda em toda mudança. */
function ajusta(antes: Estado, s: Estado): Estado {
  if (s.decisoesSalvas !== antes.decisoesSalvas || s.decisoesPendentes !== antes.decisoesPendentes)
    s.decisoes = { ...s.decisoesSalvas, ...s.decisoesPendentes };

  // Na tela larga sempre há algo aberto à direita.
  if (largo.matches) {
    if (s.tab === 'ajustes') {
      if (!parteDe(s.sel.ajustes)) s.sel = { ...s.sel, ajustes: PARTE_INICIAL };
    } else if (s.carregado) {
      const lista = ordem(s);
      if (!lista.some((v) => v.id === s.sel[s.tab]) && !escrevendoNaVaga()) s.sel = { ...s.sel, [s.tab]: lista[0]?.id };
    }
  }

  // Ao trocar de parte em Perfil e busca, os itens voltam fechados, a não ser que haja um erro para mostrar.
  const parte = s.tab === 'ajustes' && parteDe(s.sel.ajustes) ? s.sel.ajustes! : '';
  if (parte !== s.parteAberta) {
    s.parteAberta = parte;
    if (parte && !s.erroCfg) {
      s.itensAbertos = new Set();
      s.buscaNaLista = '';
    }
  }
  return s;
}

export const muda = (parcial: Partial<Estado>) => usePainel.setState((s) => ajusta(s, { ...s, ...parcial }));

/** Como `muda`, mas a tela já está atualizada na linha seguinte. Para quem vai focar ou rolar. */
export const mudaJa = (parcial: Partial<Estado>) => flushSync(() => muda(parcial));

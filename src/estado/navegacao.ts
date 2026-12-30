import { focaTitulo, largo, linhaDaLista, porId } from '../plataforma/navegador';
import { parteDe } from '../regras/ajustes/partes';
import { abaDaVaga, ehAba, ordem, SEM_FILTROS } from '../regras/listas';
import type { Aba } from '../tipos';
import { estado, muda, mudaJa, PAGINA } from './painel';

/** Altura da lista antes de abrir uma vaga, na tela estreita. */
let topoLista = 0;

function marcaEndereco(h: string, troca = false) {
  try {
    if (troca) history.replaceState(null, '', '#' + h);
    else if (location.hash !== '#' + h) location.hash = h;
  } catch {
    /* sem histórico, a navegação segue sem endereço */
  }
}

interface Opcoes {
  /** Leva o foco ao título. */
  foco?: boolean;
  /** Substitui a entrada do histórico em vez de criar outra. */
  troca?: boolean;
}

/** Abre uma vaga ou, em Perfil e busca, uma parte. */
export function abre(id: string, { foco, troca }: Opcoes = {}) {
  const s = estado();
  const sel = { ...s.sel, [s.tab]: id };
  if (!largo.matches) {
    if (!s.open) topoLista = scrollY;
    marcaEndereco((s.tab === 'ajustes' ? 'ajustes-' : 'vaga-') + id, troca);
    mudaJa({ sel, open: true });
  } else if (s.tab === 'ajustes') {
    marcaEndereco('ajustes-' + id, true);
    mudaJa({ sel, erroCfg: '' });
  } else mudaJa({ sel });
  if (foco) focaTitulo();
}

/** Garante que a linha da vaga esteja na lista (o histórico mostra uma parte por vez) e à vista. */
export function mostra(id: string) {
  const s = estado();
  const i = ordem(s).findIndex((v) => v.id === id);
  if (s.tab === 'historico' && i >= s.limite) mudaJa({ limite: Math.ceil((i + 1) / PAGINA) * PAGINA });
  if (largo.matches) linhaDaLista(id)?.scrollIntoView({ block: 'nearest' });
}

export function fecha() {
  const { tab, sel } = estado();
  marcaEndereco(tab, true);
  mudaJa({ open: false });
  scrollTo(0, topoLista);
  const id = sel[tab];
  if (id) linhaDaLista(id)?.focus({ preventScroll: true });
}

export function vaiParaAba(tab: Aba) {
  marcaEndereco(tab);
  mudaJa({ tab, open: false, limite: PAGINA });
  const lista = porId('painel-lista');
  if (lista) lista.scrollTop = 0;
  document.querySelector('#tabs [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  if (!largo.matches) scrollTo(0, 0);
}

/** Vaga vizinha na lista atual. */
export function abreVizinha(id: string, passo: 1 | -1) {
  const l = ordem(estado());
  const v = l[l.findIndex((x) => x.id === id) + passo];
  if (!v) return;
  abre(v.id, { troca: true, foco: true });
  mostra(v.id);
}

/** Abre a vaga de um compromisso, mesmo que ela não esteja na aba atual. */
export function abreDeQualquerAba(id: string) {
  const s = estado();
  if (!s.vagas.some((v) => v.id === id)) return;
  if (!ordem(s).some((v) => v.id === id)) muda({ tab: 'historico', f: SEM_FILTROS });
  abre(id, { foco: true });
  mostra(id);
}

/** Acompanha o endereço: voltar e avançar do navegador, e links diretos. */
export function segueEndereco() {
  const h = location.hash.slice(1);
  const s = estado();
  if (!h) {
    if (!s.open) return;
    mudaJa({ open: false });
    scrollTo(0, topoLista);
  } else if (ehAba(h)) {
    if (s.tab === h && !s.open) return;
    mudaJa({ tab: h, open: false });
    if (!largo.matches) scrollTo(0, topoLista);
  } else if (h.startsWith('ajustes-')) {
    const id = h.slice(8);
    if (!parteDe(id) || (s.tab === 'ajustes' && s.sel.ajustes === id && (s.open || largo.matches))) return;
    muda({ tab: 'ajustes', sel: { ...s.sel, ajustes: id }, open: !largo.matches });
  } else if (h.startsWith('vaga-')) {
    const id = h.slice(5);
    const v = s.vagas.find((x) => x.id === id);
    if (!v || (s.open && s.sel[s.tab] === id)) return;
    const tab = ordem(s).some((x) => x.id === id) ? s.tab : abaDaVaga(v, s.decisoes[id]);
    muda({ tab, sel: { ...s.sel, [tab]: id }, open: !largo.matches });
  }
}

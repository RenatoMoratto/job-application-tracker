import { largo } from '../plataforma/navegador';
import { parteDe } from '../regras/ajustes/partes';
import { linhasParaExportar } from '../regras/exportacao';
import { ehAba, SEM_FILTROS } from '../regras/listas';
import { conecta } from './dados';
import { segueEndereco } from './navegacao';
import { estado, muda, type Preservado } from './painel';
import { lidos } from './rascunhos';
import { vigiaCanal } from './rodar';

/** Junta o que ficou neste navegador, o que veio da versão anterior da página e o endereço. */
function restaura(anterior: unknown) {
  const ls = lidos();
  const d = (anterior ?? {}) as Partial<Preservado>;
  const h = location.hash.slice(1);
  const inicial: Preservado = {
    cvn: {},
    drafts: { ...ls.drafts, ...d.drafts },
    resp: { ...ls.resp, ...d.resp },
    msg: { ...ls.msg, ...d.msg },
    cfg: { ...ls.cfg, ...d.cfg },
    run: d.run || ls.run || '',
    f: { ...SEM_FILTROS, ...d.f },
    tab: ehAba(d.tab) ? d.tab : 'para-voce',
    sel: { ...d.sel },
    open: !!d.open && !largo.matches,
  };
  if (ehAba(h)) inicial.tab = h;
  else if (h.startsWith('ajustes-') && parteDe(h.slice(8))) {
    inicial.tab = 'ajustes';
    inicial.sel.ajustes = h.slice(8);
    inicial.open = !largo.matches;
  }
  muda(inicial);
}

function preserva(): Preservado {
  const { drafts, resp, msg, cvn, cfg, run, f, tab, sel, open } = estado();
  return { drafts, resp, msg, cvn, cfg, run, f, tab, sel, open };
}

/** Liga o painel ao navegador e ao Claude. Chame uma vez. */
export function inicia() {
  addEventListener('hashchange', segueEndereco);
  largo.addEventListener('change', () => muda({ open: false }));
  addEventListener('claude:export', (e) => {
    const { vagas, decisoes } = estado();
    e.detail.setRows('#lista', linhasParaExportar(vagas, decisoes));
  });
  vigiaCanal();

  const hot = window.claude?.hot;
  hot?.snapshot?.(preserva);
  const liga = (anterior: unknown) => {
    restaura(anterior);
    void conecta();
  };
  if (hot?.ready) hot.ready(liga);
  else liga(hot?.data);
}

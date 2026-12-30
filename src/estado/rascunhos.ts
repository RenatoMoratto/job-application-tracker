import type { Preservado } from './painel';
import { estado, usePainel } from './painel';

type Texto = 'drafts' | 'resp' | 'msg' | 'cvn';

/** A chave também é a da versão anterior. */
const CHAVE = 'candidaturas:v1';

/** Textos ainda não salvos ficam neste navegador. */
export function guarda() {
  const { drafts, resp, msg, cfg, run } = estado();
  try {
    localStorage.setItem(CHAVE, JSON.stringify({ drafts, resp, msg, cfg, run }));
  } catch {
    /* sem armazenamento: os rascunhos valem só até fechar a página */
  }
}

export function lidos(): Partial<Preservado> {
  try {
    return JSON.parse(localStorage.getItem(CHAVE) ?? 'null') || {};
  } catch {
    return {};
  }
}

let espera: ReturnType<typeof setTimeout> | undefined;
export function guardaDepois() {
  clearTimeout(espera);
  espera = setTimeout(guarda, 400);
}

/** `undefined` apaga o rascunho. */
export function poeRascunho(tipo: Texto, id: string, texto: string | undefined) {
  usePainel.setState((s) => {
    const novo = { ...s[tipo] };
    if (texto === undefined) delete novo[id];
    else novo[id] = texto;
    return { [tipo]: novo };
  });
}

export function digita(tipo: Texto, id: string, texto: string) {
  poeRascunho(tipo, id, texto);
  guardaDepois();
}

import { copiaJa } from '../plataforma/navegador';
import { usePainel } from './painel';

export const avisa = (
  texto: string,
  desfazer?: () => void,
  ruim = /^(Não deu|Você não tem|Escreva)/.test(texto),
) => usePainel.setState({ toast: { texto, ruim, desfazer } });

export const fechaToast = () => usePainel.setState({ toast: null });

export async function copia(texto: string, mensagem: string) {
  try {
    await navigator.clipboard.writeText(texto);
    avisa(mensagem);
  } catch {
    avisa(copiaJa(texto) ? mensagem : 'Não deu para copiar. Selecione o texto e copie.');
  }
}

/** Para o clique que também abre um link: tenta primeiro a cópia que não espera. */
export function copiaAoAbrir(texto: string, mensagem: string) {
  if (copiaJa(texto)) avisa(mensagem);
  else void copia(texto, mensagem);
}

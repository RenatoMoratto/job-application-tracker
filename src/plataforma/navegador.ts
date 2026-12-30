/** Tela larga: lista e vaga lado a lado. Na estreita, a vaga aberta cobre a lista. */
export const largo = matchMedia('(min-width:860px)');

export const porId = (id: string) => document.getElementById(id);

export const focaTitulo = () => porId('titulo')?.focus({ preventScroll: true });

export const linhaDaLista = (id: string) =>
  document.querySelector<HTMLElement>(`#lista .row[data-id="${CSS.escape(id)}"]`);

export function tiraFoco() {
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}

/** Cópia síncrona: funciona no mesmo clique que abre um link. */
export function copiaJa(texto: string): boolean {
  const x = document.createElement('textarea');
  const antes = document.activeElement;
  x.value = texto;
  x.style.cssText = 'position:fixed;opacity:0';
  document.body.append(x);
  x.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    /* fica false */
  }
  x.remove();
  if (antes instanceof HTMLElement) antes.focus({ preventScroll: true });
  return ok;
}

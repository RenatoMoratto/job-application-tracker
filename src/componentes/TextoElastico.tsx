import { useLayoutEffect, useRef, type ComponentProps } from 'react';

const JA_CRESCE = CSS.supports('field-sizing', 'content');

/** Textarea que cresce com o texto, também onde o navegador não faz isso sozinho. */
export function TextoElastico(props: ComponentProps<'textarea'>) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const t = ref.current;
    if (!t || JA_CRESCE) return;
    t.style.height = 'auto';
    t.style.height = t.scrollHeight + 'px';
  }, [props.value]);
  return <textarea ref={ref} spellCheck={false} {...props} />;
}

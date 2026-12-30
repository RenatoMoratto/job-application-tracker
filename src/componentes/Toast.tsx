import { useEffect, useRef } from 'react';
import { usePainel } from '../estado/painel';
import { fechaToast } from '../estado/toast';
import { Icone } from './Icone';

export function Toast() {
  const toast = usePainel((s) => s.toast);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!toast) return;
    let relogio: ReturnType<typeof setTimeout>;
    // O aviso não some enquanto o ponteiro ou o foco estiver nele.
    const conta = () => {
      relogio = setTimeout(
        () => (ref.current?.matches(':hover,:focus-within') ? conta() : fechaToast()),
        toast.desfazer ? 9000 : 5000,
      );
    };
    conta();
    return () => clearTimeout(relogio);
  }, [toast]);

  const desfaz = () => {
    fechaToast();
    toast?.desfazer?.();
  };

  return (
    <div className={toast?.ruim ? 'toast bad' : 'toast'} id="toast" role="status" hidden={!toast} ref={ref}>
      {toast && (
        <>
          <Icone nome={toast.ruim ? 'alerta' : 'certo'} />
          <span>{toast.texto}</span>
          {toast.desfazer && <button onClick={desfaz}>Desfazer</button>}
        </>
      )}
    </div>
  );
}

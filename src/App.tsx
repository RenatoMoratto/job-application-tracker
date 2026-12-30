import { useLayoutEffect, useRef } from 'react';
import { Toast } from './componentes/Toast';
import { usePainel, type Estado } from './estado/painel';
import { largo, porId } from './plataforma/navegador';
import { TelaAjustes } from './telas/ajustes/TelaAjustes';
import { PainelLista } from './telas/lista/PainelLista';
import { Topo } from './telas/topo/Topo';
import { PainelVaga } from './telas/vaga/PainelVaga';

/** O que está aberto à direita: uma parte de Perfil e busca, uma vaga ou nada. */
function aberto(s: Estado): string {
  if (s.tab === 'ajustes') return s.parteAberta && 'ajustes-' + s.parteAberta;
  const id = s.sel[s.tab];
  return s.vagas.some((v) => v.id === id) ? 'vaga-' + id : '';
}

function PainelDetalhe() {
  const ajustes = usePainel((s) => s.tab === 'ajustes');
  const chave = usePainel(aberto);
  const ref = useRef<HTMLElement>(null);
  // Outra vaga ou outra parte começa do topo.
  useLayoutEffect(() => {
    if (!chave) return;
    ref.current!.scrollTop = 0;
    if (!largo.matches) scrollTo(0, 0);
  }, [chave]);
  return (
    <section className="det" id="det" ref={ref} aria-label={ajustes ? 'Editar perfil e busca' : 'Vaga aberta'}>
      {ajustes ? <TelaAjustes /> : <PainelVaga />}
    </section>
  );
}

export function App() {
  const rede = usePainel((s) => s.tab === 'conexoes');
  const cobreALista = usePainel((s) => s.open && !!aberto(s));
  return (
    <>
      <a
        className="pula"
        href="#painel-lista"
        onClick={(e) => {
          e.preventDefault();
          porId('painel-lista')?.focus();
        }}
      >
        Ir para o conteúdo
      </a>
      <div className={['app', rede && 'rede', cobreALista && 'open'].filter(Boolean).join(' ')} id="app">
        <Topo />
        <main className="cols">
          <PainelLista />
          <PainelDetalhe />
        </main>
      </div>
      <Toast />
    </>
  );
}

import { useState, type FocusEvent } from 'react';
import { useShallow } from 'zustand/shallow';
import { Esqueleto } from '../../componentes/basicos';
import { muda, usePainel } from '../../estado/painel';
import { ordem } from '../../regras/listas';
import { corteDe } from '../../regras/vaga';
import type { Vista } from './vista';
import { VagaAberta } from './VagaAberta';

/** A vaga aberta e a posição dela na lista atual. */
function useVista(): Vista | null {
  const s = usePainel(
    useShallow(({ vagas, decisoes, config, tab, f, sel }) => ({ vagas, decisoes, config, tab, f, sel })),
  );
  const id = s.sel[s.tab];
  const v = s.vagas.find((x) => x.id === id);
  if (!v) return null;
  const lista = ordem(s);
  return {
    v,
    d: s.decisoes[v.id],
    posicao: lista.findIndex((x) => x.id === v.id),
    total: lista.length,
    corte: corteDe(s.config),
    cartaEmArquivo: !!s.config.carta && s.config.carta.modo !== 'texto',
  };
}

/** Enquanto o Renato escreve, o que chega do banco espera: a tela não muda debaixo do cursor. */
function VagaEstavel({ vista }: { vista: Vista }) {
  const [parada, setParada] = useState<Vista | null>(null);
  const entrou = (e: FocusEvent) => {
    if (e.target instanceof HTMLTextAreaElement) setParada((p) => p ?? vista);
  };
  const saiu = (e: FocusEvent) => {
    if (!(e.target instanceof HTMLTextAreaElement)) return;
    const caixa = e.currentTarget;
    // Depois do clique que tirou o foco, para o botão clicado não sair do lugar antes da hora.
    setTimeout(() => {
      const el = document.activeElement;
      if (el instanceof HTMLTextAreaElement && caixa.contains(el)) return;
      setParada(null);
      muda({});
    });
  };
  return (
    <div style={{ display: 'contents' }} onFocus={entrou} onBlur={saiu}>
      <VagaAberta vista={parada ?? vista} />
    </div>
  );
}

export function PainelVaga() {
  const vista = useVista();
  const esperando = usePainel((s) => !s.carregado && !s.aviso);
  const aviso = usePainel((s) => s.aviso);
  if (vista) return <VagaEstavel key={vista.v.id} vista={vista} />;
  if (esperando)
    return (
      <div className="in">
        <Esqueleto texto="Carregando…" />
      </div>
    );
  return <p className="vazio">{!aviso && 'Quando houver uma vaga na lista, os detalhes aparecem aqui.'}</p>;
}

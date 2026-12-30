import { useShallow } from 'zustand/shallow';
import { vaiParaAba } from '../../estado/navegacao';
import { usePainel } from '../../estado/painel';
import { sugestoes } from '../../regras/conexoes';
import { contaAba, separaEventos } from '../../regras/listas';
import type { Aba } from '../../tipos';
import { BotaoRodar } from './BotaoRodar';
import { ResumoBusca } from './ResumoBusca';

/** O nome curto aparece no celular. */
const NOMES: [aba: Aba, nome: string, curto?: string][] = [
  ['para-voce', 'A fazer'],
  ['andamento', 'Acompanhar'],
  ['historico', 'Histórico'],
  ['conexoes', 'Conexões', 'Rede'],
  ['ajustes', 'Perfil e busca', 'Perfil'],
];
/** Ids usados pelo CSS dos contadores. */
const ID_CONTADOR: Partial<Record<Aba, string>> = {
  'para-voce': 'n-voce', andamento: 'n-and', historico: 'n-his', conexoes: 'n-con',
};

function useContadores(): Partial<Record<Aba, number>> {
  return usePainel(
    useShallow((s) =>
      s.carregado
        ? {
            'para-voce': contaAba(s, 'para-voce') + separaEventos(s.eventos).proximos.length,
            andamento: contaAba(s, 'andamento'),
            historico: s.vagas.length,
            // Sem sugestões novas, a aba fica sem número.
            conexoes: sugestoes(s.conexoes, s.convites).length || undefined,
          }
        : {},
    ),
  );
}

function Abas() {
  const atual = usePainel((s) => s.tab);
  const naoSalvo = usePainel((s) => Object.keys(s.cfg).length > 0);
  const total = useContadores();
  return (
    <nav className="tabs" id="tabs" aria-label="Seções">
      {NOMES.map(([aba, nome, curto]) => (
        <button key={aba} aria-current={aba === atual ? 'page' : undefined} onClick={() => vaiParaAba(aba)}>
          {curto ? (
            <>
              <span className="lg">{nome}</span>
              <span className="sm">{curto}</span>
            </>
          ) : (
            nome
          )}{' '}
          {aba === 'ajustes' ? (
            <span className="st hot" id="n-aj" hidden={!naoSalvo}>
              <span aria-hidden="true">●</span>
              <span className="vh">mudanças não salvas</span>
            </span>
          ) : (
            <b id={ID_CONTADOR[aba]} className={aba === 'para-voce' && total[aba] ? 'on' : undefined}>
              {total[aba]}
            </b>
          )}
        </button>
      ))}
    </nav>
  );
}

export const Topo = () => (
  <header className="top">
    <h1>Candidaturas</h1>
    <Abas />
    <ResumoBusca />
    <BotaoRodar />
  </header>
);

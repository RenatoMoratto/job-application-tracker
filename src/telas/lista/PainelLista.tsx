import type { KeyboardEvent } from 'react';
import { Esqueleto, Vazio } from '../../componentes/basicos';
import { tentaDeNovo } from '../../estado/dados';
import { abre } from '../../estado/navegacao';
import { usePainel } from '../../estado/painel';
import { largo } from '../../plataforma/navegador';
import type { Aba } from '../../tipos';
import { ListaPartes } from '../ajustes/ListaPartes';
import { TelaConexoes } from '../conexoes/TelaConexoes';
import { Filtros } from './Filtros';
import { ListaVagas } from './ListaVagas';

const ROTULOS: Partial<Record<Aba, string>> = {
  conexoes: 'Conexões sugeridas',
  ajustes: 'Partes do perfil e da busca',
};

function Aviso({ texto, carregado }: { texto: string; carregado: boolean }) {
  return (
    <div role="alert">
      <Vazio
        icone="alerta"
        titulo={carregado ? 'Os dados podem estar desatualizados' : 'Sem dados por enquanto'}
        acao={<button onClick={tentaDeNovo}>Tentar de novo</button>}
      >
        {texto}
      </Vazio>
    </div>
  );
}

function Conteudo() {
  const tab = usePainel((s) => s.tab);
  const aviso = usePainel((s) => s.aviso);
  const carregado = usePainel((s) => s.carregado);
  const alerta = aviso && <Aviso texto={aviso} carregado={carregado} />;
  if (tab === 'ajustes') return alerta || <ListaPartes />;
  if (!carregado) return alerta || <Esqueleto texto="Carregando vagas…" />;
  if (tab === 'conexoes') return alerta || <TelaConexoes />;
  return (
    <>
      {alerta}
      <ListaVagas />
    </>
  );
}

/** Setas andam pelas linhas. Na tela larga, também abrem. */
function andaComSetas(e: KeyboardEvent<HTMLElement>) {
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  const atual = (e.target as HTMLElement).closest<HTMLElement>('.row');
  if (!atual) return;
  e.preventDefault();
  const linhas = [...e.currentTarget.querySelectorAll<HTMLElement>('.row')];
  const outra = linhas[linhas.indexOf(atual) + (e.key === 'ArrowDown' ? 1 : -1)];
  if (!outra) return;
  outra.focus();
  if (largo.matches) abre(outra.dataset.id!);
}

export function PainelLista() {
  const tab = usePainel((s) => s.tab);
  return (
    <section className="list" id="painel-lista" tabIndex={-1} aria-label={ROTULOS[tab] ?? 'Lista de vagas'}>
      <Filtros />
      <div id="lista" onKeyDown={andaComSetas}>
        <Conteudo />
      </div>
    </section>
  );
}

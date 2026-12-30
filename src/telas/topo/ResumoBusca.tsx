import { useEffect, useRef } from 'react';
import { useShallow } from 'zustand/shallow';
import { Icone } from '../../componentes/Icone';
import { estado, muda, usePainel } from '../../estado/painel';
import { pedidoEmAberto, textoDaDemora } from '../../estado/rodar';
import { hora, quando } from '../../regras/datas';
import type { Execucao } from '../../tipos';

function Situacao() {
  const { carregado, semConexao, execucao, run, pedido } = usePainel(
    useShallow((s) => ({
      carregado: s.carregado,
      semConexao: s.semConexao,
      execucao: s.execucao,
      run: s.run,
      pedido: pedidoEmAberto(s),
    })),
  );
  if (semConexao) return 'Sem conexão';
  if (!carregado) return 'Carregando…';
  if (!execucao) return 'Nenhuma busca ainda';
  return (
    <>
      {pedido === 'sim' ? (
        `Pedido enviado às ${hora(run)}`
      ) : (
        <>
          <span className="lg">Última busca: </span>
          {quando(execucao.em)}
        </>
      )}
      {execucao.gmail === 'desconectado' && <span className="lg"> · e-mail desconectado</span>}
    </>
  );
}

function Detalhes({ e }: { e: Execucao }) {
  const numeros = [
    e.lidas != null && `${e.lidas} vagas lidas`,
    e.descartadas != null && `${e.descartadas} descartadas`,
    e.novas_para_aprovar != null && `${e.novas_para_aprovar} novas para você`,
  ].filter(Boolean);
  // Uma frase por linha.
  const frases = String(e.obs || '')
    .replace(/([.!?])\s+(?=[A-ZÀ-Ú\d])/g, '$1\n')
    .split('\n')
    .filter(Boolean);
  return (
    <>
      <h3>{numeros.join(', ')}</h3>
      {e.gmail === 'desconectado' && <p>O Gmail está desconectado, então testes e entrevistas não aparecem aqui.</p>}
      {frases.length > 0 && (
        <ul style={{ marginTop: 10 }}>
          {frases.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ul>
      )}
    </>
  );
}

export function ResumoBusca() {
  const aberto = usePainel((s) => s.rodarAberto);
  const execucao = usePainel((s) => (s.carregado ? s.execucao : null));
  const aviso = usePainel((s) => (pedidoEmAberto(s) === 'demora' ? textoDaDemora(s.run) : s.avisoRodar));
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const clicou = (e: MouseEvent) => {
      if (estado().rodarAberto && !ref.current?.contains(e.target as Node)) muda({ rodarAberto: false });
    };
    const teclou = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !estado().rodarAberto) return;
      muda({ rodarAberto: false });
      ref.current?.querySelector('summary')?.focus();
    };
    // Na captura, antes dos botões: um deles pode abrir este balão no mesmo clique.
    document.addEventListener('click', clicou, true);
    addEventListener('keydown', teclou);
    return () => {
      document.removeEventListener('click', clicou, true);
      removeEventListener('keydown', teclou);
    };
  }, []);

  return (
    <details
      className="run"
      id="run"
      ref={ref}
      open={aberto}
      onToggle={(e) => muda({ rodarAberto: e.currentTarget.open })}
    >
      <summary>
        <span id="run-s" role="status">
          <Situacao />
        </span>
        <Icone nome="baixo" />
      </summary>
      <div className="pop">
        <div id="run-e" role="alert" hidden={!aviso}>
          {aviso}
        </div>
        <div id="run-b">{execucao && <Detalhes e={execucao} />}</div>
        <p className="fine">
          O agente busca vagas em dias úteis, às 8h e às 16h, com o Claude aberto no Mac, ou quando você clicar em Rodar
          agente. O que ele procura, e onde, você muda em Perfil e busca. As outras regras ficam em{' '}
          <code>Documents/agente-candidatura/regras.md</code>.
        </p>
      </div>
    </details>
  );
}

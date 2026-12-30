import { Icone } from '../../componentes/Icone';
import { usePainel } from '../../estado/painel';
import { pedidoEmAberto, roda } from '../../estado/rodar';

export function BotaoRodar() {
  const chamando = usePainel((s) => s.chamando);
  const semCanal = usePainel((s) => s.canal === 'fora');
  const enviado = usePainel((s) => pedidoEmAberto(s) === 'sim');
  const copiar = semCanal && !chamando && !enviado;
  const texto = chamando ? 'Enviando…' : enviado ? 'Pedido enviado' : copiar ? 'Copiar pedido' : 'Rodar agente';
  return (
    <button
      id="rodar"
      disabled={chamando || enviado}
      title={copiar ? 'Copiar o pedido para rodar o agente' : texto}
      onClick={() => void roda()}
    >
      <Icone nome={copiar ? 'copiar' : 'rodar'} />
      <span>{texto}</span>
    </button>
  );
}

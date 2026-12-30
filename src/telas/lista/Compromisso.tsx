import { Icone } from '../../componentes/Icone';
import { abreDeQualquerAba } from '../../estado/navegacao';
import { estado, muda, usePainel } from '../../estado/painel';
import { dias, quando } from '../../regras/datas';
import { NOME_EVENTO } from '../../regras/listas';
import { cap } from '../../regras/texto';
import type { Evento } from '../../tipos';

function lembraAberto(id: string, aberto: boolean) {
  const eventosAbertos = new Set(estado().eventosAbertos);
  if (eventosAbertos.has(id) === aberto) return;
  if (aberto) eventosAbertos.add(id);
  else eventosAbertos.delete(id);
  muda({ eventosAbertos });
}

export function Compromisso({ evento: e, proximo = false }: { evento: Evento; proximo?: boolean }) {
  const aberto = usePainel((s) => s.eventosAbertos.has(e.id));
  const vagaId = usePainel((s) => s.vagas.find((v) => v.id === e.vaga_id)?.id);
  const n = dias(e.quando);
  // Vermelho só para hoje, amanhã ou atrasado.
  const perto = proximo && n !== null && n >= -1;
  const tipo = NOME_EVENTO[e.tipo] || e.tipo;
  return (
    <details
      className={perto ? 'ev due' : 'ev'}
      open={aberto}
      onToggle={(x) => lembraAberto(e.id, x.currentTarget.open)}
    >
      <summary>
        <h3>{e.empresa}</h3>
        <span className="when">{cap(quando(e.quando)) || 'Sem prazo'}</span>
        <Icone nome="baixo" />
        <span className="um">
          {tipo}
          {e.resumo && ` · ${e.resumo}`}
        </span>
      </summary>
      <div>
        <p>
          <b style={{ fontWeight: 500, color: 'var(--ink)' }}>{tipo}.</b> {e.resumo}
        </p>
        {vagaId && (
          <button className="link" onClick={() => abreDeQualquerAba(vagaId)}>
            Ver vaga
          </button>
        )}
      </div>
    </details>
  );
}

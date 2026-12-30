import { Icone } from '../../componentes/Icone';
import { abreItem, moveItem, poeItem, poeValor, tiraItem } from '../../estado/ajustes';
import { muda, usePainel } from '../../estado/painel';
import { idDoCampo, pegaLista } from '../../regras/ajustes/caminhos';
import { camposDoItem, type CampoItens, type Contexto } from '../../regras/ajustes/campos';
import { simples } from '../../regras/texto';
import { corteDe } from '../../regras/vaga';
import type { DadosForm } from '../../tipos';
import { CampoAjuste } from './CampoAjuste';

type Item = Record<string, unknown>;

interface ItemProps {
  campo: CampoItens;
  item: Item;
  caminho: string;
  indice: number;
  total: number;
  aberto: boolean;
  contexto: Contexto;
  d: DadosForm;
}

function ItemAberto({ campo: f, item, caminho, indice, total, d }: ItemProps) {
  const id = idDoCampo(caminho);
  return (
    <div className="bd" id={`${id}-corpo`}>
      {camposDoItem(f, item).map((c, i) => (
        <CampoAjuste key={i} campo={c} base={caminho + '.'} d={d} />
      ))}
      <div className="mv">
        {f.move && total > 1 && (
          <>
            <button id={`${id}-sobe`} disabled={indice === 0} onClick={() => moveItem(caminho, -1)}>
              Subir
            </button>
            <button id={`${id}-desce`} disabled={indice === total - 1} onClick={() => moveItem(caminho, 1)}>
              Descer
            </button>
          </>
        )}
        {!f.fixo?.(item) && <button onClick={() => tiraItem(caminho)}>Remover {f.nome}</button>}
      </div>
    </div>
  );
}

function ItemDaLista(p: ItemProps) {
  const { campo: f, item, caminho, aberto, contexto } = p;
  const titulo = f.titulo(item);
  return (
    <div className={f.liga && !item.ativo ? 'it off' : 'it'}>
      <div className="hd">
        {f.liga && (
          <label className="sw">
            <input
              type="checkbox"
              role="switch"
              aria-label={titulo}
              checked={!!item.ativo}
              onChange={(e) => poeValor(caminho + '.ativo', e.target.checked)}
            />
          </label>
        )}
        <button
          className="op"
          id={`${idDoCampo(caminho)}-abre`}
          aria-expanded={aberto}
          onClick={() => abreItem(caminho)}
        >
          <span>
            <span className="ti">{titulo}</span>
            <span className="su">{f.detalhe(item, contexto)}</span>
          </span>
          <Icone nome="baixo" />
        </button>
      </div>
      {aberto && <ItemAberto {...p} />}
    </div>
  );
}

export function ListaItens({ campo: f, caminho, d }: { campo: CampoItens; caminho: string; d: DadosForm }) {
  const vagas = usePainel((s) => s.vagas);
  const corte = usePainel((s) => corteDe(s.config));
  const abertos = usePainel((s) => s.itensAbertos);
  const buscado = usePainel((s) => s.buscaNaLista);
  const contexto = { vagas, corte };
  const q = f.busca ? simples(buscado.trim()) : '';
  const todos = pegaLista<Item>(d, caminho);
  // Um item aberto continua à vista mesmo fora da busca.
  const visiveis = todos
    .map((item, indice) => ({ item, indice, caminho: `${caminho}.${indice}` }))
    .filter(
      (x) => !q || simples(f.titulo(x.item) + ' ' + f.detalhe(x.item, contexto)).includes(q) || abertos.has(x.caminho),
    );
  const adicionar = (
    <div>
      <button onClick={() => poeItem(f)}>{f.adicionar}</button>
    </div>
  );
  return (
    <>
      {f.busca && (
        <div className="fld">
          <label htmlFor="c-achar">Buscar na lista</label>
          <input
            type="search"
            id="c-achar"
            value={buscado}
            onChange={(e) => muda({ buscaNaLista: e.target.value })}
          />
        </div>
      )}
      {f.topo && adicionar}
      <div className="its">
        {visiveis.map((x) => (
          <ItemDaLista
            key={x.indice}
            {...x}
            campo={f}
            total={todos.length}
            aberto={abertos.has(x.caminho)}
            contexto={contexto}
            d={d}
          />
        ))}
        {!visiveis.length && (
          <p className="mut" style={{ padding: '16px 0' }}>
            {q ? 'Nada encontrado com esse nome.' : 'A lista está vazia.'}
          </p>
        )}
      </div>
      {!f.topo && adicionar}
    </>
  );
}

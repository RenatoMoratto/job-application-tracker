import { useState, type ReactNode } from 'react';
import { Icone } from '../../componentes/Icone';
import { poePar, poeValor, tiraItem } from '../../estado/ajustes';
import { abre } from '../../estado/navegacao';
import { usePainel } from '../../estado/painel';
import { idDoCampo, pega, pegaLista } from '../../regras/ajustes/caminhos';
import type { Campo, CampoEscolha, CampoLinhas, CampoMultipla, CampoPares } from '../../regras/ajustes/campos';
import { somaDosPesos } from '../../regras/ajustes/validacao';
import type { DadosForm } from '../../tipos';
import { Etiquetas } from './Etiquetas';
import { ListaItens } from './ListaItens';

interface Props<C = Campo> {
  campo: C;
  /** Prefixo do caminho: vazio no documento, "itens.2." dentro de um item. */
  base: string;
  d: DadosForm;
}

/** Atributos comuns aos campos de texto. */
function useAtributos(caminho: string, f: { ajuda?: string; obrigatorio?: boolean }) {
  const id = idDoCampo(caminho);
  const comErro = usePainel((s) => s.campoComErro === id);
  return {
    id,
    required: f.obrigatorio,
    'aria-describedby': f.ajuda ? `${id}-ajuda` : undefined,
    'aria-invalid': comErro || undefined,
  };
}

const Moldura = ({ id, rotulo, ajuda, children }: { id: string; rotulo: string; ajuda?: string; children: ReactNode }) => (
  <div className="fld">
    <label htmlFor={id}>{rotulo}</label>
    {children}
    {ajuda && (
      <p className="fine" id={`${id}-ajuda`}>
        {ajuda}
      </p>
    )}
  </div>
);

type CampoSimples = Extract<Campo, { t: 'texto' | 'numero' | 'area' }>;
function Simples({ campo: f, base, d }: Props<CampoSimples>) {
  const caminho = base + f.k;
  const atributos = useAtributos(caminho, f);
  const valor = (pega(d, caminho) ?? '') as string | number;
  return (
    <Moldura id={atributos.id} rotulo={f.rotulo} ajuda={f.ajuda}>
      {f.t === 'area' ? (
        <textarea {...atributos} value={valor} onChange={(e) => poeValor(caminho, e.target.value)} />
      ) : f.t === 'numero' ? (
        <input
          {...atributos}
          type="number"
          inputMode="numeric"
          min={0}
          max={f.max}
          value={valor}
          onChange={(e) => poeValor(caminho, e.target.value === '' ? '' : +e.target.value)}
        />
      ) : (
        <input
          {...atributos}
          type={f.tipo ?? 'text'}
          autoComplete="off"
          value={valor}
          onChange={(e) => poeValor(caminho, e.target.value)}
        />
      )}
    </Moldura>
  );
}

const emLinhas = (texto: string) => texto.split('\n').filter((x) => x.trim());

/** Uma lista editada como texto. As linhas em branco existem só enquanto se digita. */
function Linhas({ campo: f, base, d }: Props<CampoLinhas>) {
  const caminho = base + f.k;
  const atributos = useAtributos(caminho, f);
  const salvo = pegaLista<string>(d, caminho).join('\n');
  const [digitado, setDigitado] = useState(salvo);
  return (
    <Moldura id={atributos.id} rotulo={f.rotulo} ajuda={f.ajuda}>
      <textarea
        {...atributos}
        value={emLinhas(digitado).join('\n') === salvo ? digitado : salvo}
        onChange={(e) => {
          setDigitado(e.target.value);
          poeValor(caminho, emLinhas(e.target.value));
        }}
      />
    </Moldura>
  );
}

function Pares({ campo: f, base, d }: Props<CampoPares>) {
  const caminho = base + f.k;
  const id = idDoCampo(caminho);
  const erro = usePainel((s) => s.campoComErro);
  const [chaveA, nomeA] = f.a;
  const [chaveB, nomeB] = f.b;
  return (
    <div className="fld">
      {pegaLista<Record<string, string>>(d, caminho).map((x, i) => (
        <div className="lr" key={i}>
          <input
            id={`${id}-${i}-a`}
            aria-label={nomeA}
            aria-invalid={erro === `${id}-${i}-a` || undefined}
            placeholder={nomeA}
            value={x[chaveA] ?? ''}
            onChange={(e) => poeValor(`${caminho}.${i}.${chaveA}`, e.target.value)}
          />
          <input
            id={`${id}-${i}-b`}
            aria-label={`${nomeB}: ${x[chaveA] ?? ''}`}
            placeholder={nomeB}
            value={x[chaveB] ?? ''}
            onChange={(e) => poeValor(`${caminho}.${i}.${chaveB}`, e.target.value)}
          />
          <button aria-label={`Remover ${x[chaveA] || 'linha'}`} onClick={() => tiraItem(`${caminho}.${i}`)}>
            <Icone nome="fechar" />
          </button>
        </div>
      ))}
      <div>
        <button onClick={() => poePar(caminho, { [chaveA]: '', [chaveB]: '' })}>{f.adicionar}</button>
      </div>
      {f.ajuda && <p className="fine">{f.ajuda}</p>}
    </div>
  );
}

function Multipla({ campo: f, base, d }: Props<CampoMultipla>) {
  const caminho = base + f.k;
  const id = idDoCampo(caminho);
  const marcadas = pegaLista<string>(d, caminho);
  // Na ordem das opções, não na dos cliques.
  const alterna = (valor: string, sim: boolean) =>
    poeValor(caminho, f.opcoes.map(([v]) => v).filter((v) => (v === valor ? sim : marcadas.includes(v))));
  return (
    <div className="fld" role="group" aria-label={f.rotulo}>
      <span className="lb">{f.rotulo}</span>
      <div className="cks" id={id} tabIndex={-1}>
        {f.opcoes.map(([valor, nome]) => (
          <label className="ck" key={valor}>
            <input type="checkbox" checked={marcadas.includes(valor)} onChange={(e) => alterna(valor, e.target.checked)} />
            <span>{nome}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

function Escolha({ campo: f, base, d }: Props<CampoEscolha>) {
  const caminho = base + f.k;
  const atual = pega(d, caminho);
  return (
    <div role="radiogroup" aria-label={f.rotulo}>
      {f.opcoes.map(([valor, nome, ajuda]) => (
        <label className="ck" key={valor}>
          <input
            type="radio"
            name={idDoCampo(caminho)}
            checked={atual === valor}
            onChange={() => poeValor(caminho, valor)}
          />
          <span>
            <b style={{ fontWeight: 500 }}>{nome}</b>
            <br />
            <span className="fine">{ajuda}</span>
          </span>
        </label>
      ))}
    </div>
  );
}

function SomaPesos({ d }: { d: DadosForm }) {
  const soma = somaDosPesos(d);
  return (
    <p className="fine" role="status">
      {soma === 100 ? (
        'A soma está em 100.'
      ) : (
        <span className="er">A soma está em {soma}. Ela precisa dar 100.</span>
      )}
    </p>
  );
}

function NomeArquivo({ d }: { d: DadosForm }) {
  const nome = String(d.nome_arquivo || '');
  return (
    <p className="fine">
      Fica “{nome} - Cover Letter.pdf” em inglês e “{nome} - Carta de Apresentação.pdf” em português.
    </p>
  );
}

/** Desenha um campo descrito em regras/ajustes/partes.ts. */
export function CampoAjuste({ campo: f, base, d }: Props) {
  switch (f.t) {
    case 'dupla':
      return (
        <div className="duo">
          {f.campos.map((c, i) => (
            <CampoAjuste key={i} campo={c} base={base} d={d} />
          ))}
        </div>
      );
    case 'texto':
    case 'numero':
    case 'area':
      return <Simples campo={f} base={base} d={d} />;
    case 'linhas':
      return <Linhas campo={f} base={base} d={d} />;
    case 'etiquetas':
      return <Etiquetas campo={f} caminho={base + f.k} lista={pegaLista<string>(d, base + f.k)} />;
    case 'pares':
      return <Pares campo={f} base={base} d={d} />;
    case 'marcar':
      return (
        <label className="ck">
          <input
            type="checkbox"
            checked={!!pega(d, base + f.k)}
            onChange={(e) => poeValor(base + f.k, e.target.checked)}
          />
          <span>{f.rotulo}</span>
        </label>
      );
    case 'multipla':
      return <Multipla campo={f} base={base} d={d} />;
    case 'escolha':
      return <Escolha campo={f} base={base} d={d} />;
    case 'soma-pesos':
      return <SomaPesos d={d} />;
    case 'nome-arquivo':
      return <NomeArquivo d={d} />;
    case 'observacao':
      return <p className="fine">{f.texto}</p>;
    case 'atalho':
      return (
        <>
          <p>{f.texto}</p>
          <div>
            <button onClick={() => abre(f.parte, { foco: true, troca: true })}>{f.rotulo}</button>
          </div>
        </>
      );
    case 'itens':
      return <ListaItens campo={f} caminho={base + f.k} d={d} />;
  }
}

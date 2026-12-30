import { useShallow } from 'zustand/shallow';
import { Icone } from '../../componentes/Icone';
import { filtraPor, limpaFiltros, tiraFiltro } from '../../estado/filtros';
import { usePainel } from '../../estado/painel';
import { filtra, SITUACOES } from '../../regras/listas';
import { corteDe, motivoDe, NOME_MOTIVO, origem } from '../../regras/vaga';
import type { Filtros as Valores } from '../../tipos';

type Opcao = [valor: string, nome: string];
type ChaveSelecao = 'moeda' | 'nota' | 'site' | 'regime' | 'motivo' | 'dias';

/** O que muda conforme as vagas: origem e motivo só oferecem o que existe. */
function selecoes(sites: string[], motivos: Opcao[]): [chave: ChaveSelecao, nome: string, opcoes: Opcao[]][] {
  return [
    ['moeda', 'Pagamento', [['', 'Qualquer'], ['fx', 'Dólar ou euro'], ['BRL', 'Real'], ['nd', 'Não informado']]],
    ['nota', 'Nota', [
      ['', 'Qualquer'], ['65', 'Acima do corte'], ['50', 'Até 15 pontos abaixo'], ['1', 'Mais de 15 abaixo'],
      ['0', 'Eliminada pelas regras'],
    ]],
    ['site', 'Origem', [['', 'Todos'], ...sites.map((x): Opcao => [x, x])]],
    ['regime', 'Contrato', [
      ['', 'Qualquer'], ['CLT', 'CLT'], ['PJ', 'PJ'], ['Internacional', 'Internacional'], ['não informado', 'Não informado'],
    ]],
    ['motivo', 'Motivo do descarte', [['', 'Qualquer'], ...motivos]],
    ['dias', 'Encontrada', [['', 'Qualquer data'], ['0', 'Hoje'], ['7', 'Últimos 7 dias'], ['30', 'Últimos 30 dias']]],
  ];
}

const Selecao = ({ chave, valor, opcoes, rotulo }: { chave: keyof Valores; valor: string; opcoes: Opcao[]; rotulo?: string }) => (
  <select id={`f-${chave}`} value={valor} aria-label={rotulo} onChange={(e) => filtraPor(chave, e.target.value)}>
    {opcoes.map(([v, nome]) => (
      <option key={v} value={v}>
        {nome}
      </option>
    ))}
  </select>
);

export function Filtros() {
  const s = usePainel(useShallow(({ vagas, decisoes, config, tab, f }) => ({ vagas, decisoes, config, tab, f })));
  const { f, vagas } = s;
  const corte = corteDe(s.config);
  const motivos = new Set<string>(vagas.map((v) => motivoDe(v, corte)));
  const campos = selecoes(
    [...new Set(vagas.map(origem).filter((x): x is string => !!x))].sort(),
    Object.entries(NOME_MOTIVO).filter(([k]) => motivos.has(k)),
  );
  const emUso = campos.filter(([k]) => f[k] !== '');
  const n = filtra(s).length;
  const usando = emUso.length > 0 || !!f.q || !!f.sit;

  const tira = (chave: ChaveSelecao) => {
    tiraFiltro(chave);
    (document.querySelector<HTMLElement>('#tfs button') ?? document.querySelector<HTMLElement>('#mais-f summary'))?.focus();
  };

  return (
    // Fica montado nas outras abas para não perder a gaveta de filtros aberta.
    <div className="tools" id="tools" hidden={s.tab !== 'historico'}>
      <div className="busca">
        <Icone nome="lupa" />
        <input
          id="f-q"
          type="search"
          placeholder="Buscar empresa, cargo ou motivo"
          aria-label="Buscar no histórico"
          value={f.q}
          onChange={(e) => filtraPor('q', e.target.value)}
        />
      </div>
      <div className="chips" id="chips" role="group" aria-label="Situação">
        {SITUACOES.map(([k, nome]) => {
          const total = filtra(s, k).length;
          if (k && !total && k !== f.sit) return null;
          return (
            <button key={k} aria-pressed={f.sit === k} onClick={() => filtraPor('sit', k)}>
              {nome} <b>{total}</b>
            </button>
          );
        })}
      </div>
      <div className="ctl">
        <details className="more" id="mais-f">
          <summary>
            <span>{emUso.length ? `Filtros (${emUso.length} em uso)` : 'Filtros'}</span>
            <Icone nome="baixo" />
          </summary>
          <div>
            {campos.map(([chave, nome, opcoes]) => (
              <label key={chave}>
                {nome}
                <Selecao chave={chave} valor={f[chave]} opcoes={opcoes} />
              </label>
            ))}
          </div>
        </details>
        <Selecao chave="ord" valor={f.ord} opcoes={[['', 'Mais recentes'], ['nota', 'Maior nota']]} rotulo="Ordenar por" />
      </div>
      <div className={usando ? 'res' : 'res vh'}>
        <span role="status">{n === 1 ? '1 vaga' : `${n} vagas`}</span>
        <span id="tfs" style={{ display: 'contents' }}>
          {emUso.map(([chave, nome, opcoes]) => {
            const valor = opcoes.find(([v]) => v === f[chave])?.[1] ?? f[chave];
            return (
              <button key={chave} className="tf" aria-label={`Tirar filtro ${nome}: ${valor}`} onClick={() => tira(chave)}>
                {valor}
                <Icone nome="fechar" />
              </button>
            );
          })}
        </span>
        <button className="link" hidden={!usando} onClick={limpaFiltros}>
          Limpar tudo
        </button>
      </div>
    </div>
  );
}

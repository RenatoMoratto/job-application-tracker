import { Fragment } from 'react';
import { Esqueleto, TituloGrupo } from '../../componentes/basicos';
import { dadosDoForm } from '../../estado/ajustes';
import { abre } from '../../estado/navegacao';
import { usePainel } from '../../estado/painel';
import { useShallow } from 'zustand/shallow';
import { TODAS_AS_PARTES } from '../../regras/ajustes/partes';

export function ListaPartes() {
  const s = usePainel(
    useShallow(({ config, cfg, configPronta, sel }) => ({ config, cfg, configPronta, atual: sel.ajustes })),
  );
  if (!s.configPronta) return <Esqueleto texto="Carregando seu perfil…" />;
  return TODAS_AS_PARTES.map(([id, p], i) => {
    const naoSalva = !!s.cfg[p.doc];
    // O resumo já reflete o que está sendo editado.
    const resumo = p.resumo(s.config[p.doc] ? { ...s.config, [p.doc]: dadosDoForm(s, p.doc) } : s.config);
    return (
      <Fragment key={id}>
        {p.grupo !== TODAS_AS_PARTES[i - 1]?.[1].grupo && <TituloGrupo titulo={p.grupo} />}
        <button className="row cf" data-id={id} aria-current={s.atual === id} onClick={() => abre(id)}>
          <span className="c">{p.nome}</span>
          <span className="w">{naoSalva && <span className="st hot">Não salvo</span>}</span>
          <span className="e">{resumo}</span>
        </button>
      </Fragment>
    );
  });
}

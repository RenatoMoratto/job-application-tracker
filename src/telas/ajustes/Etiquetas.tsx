import { useRef, useState } from 'react';
import { Icone } from '../../componentes/Icone';
import { poeEtiquetas, tiraEtiqueta } from '../../estado/ajustes';
import { usePainel } from '../../estado/painel';
import { idDoCampo } from '../../regras/ajustes/caminhos';
import type { CampoEtiquetas } from '../../regras/ajustes/campos';

export function Etiquetas({ campo: f, caminho, lista }: { campo: CampoEtiquetas; caminho: string; lista: string[] }) {
  const id = idDoCampo(caminho);
  const comErro = usePainel((s) => s.campoComErro === id);
  const [nova, setNova] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  const adiciona = () => {
    if (!nova.trim()) return;
    setNova('');
    poeEtiquetas(caminho, nova);
  };
  return (
    <div className="fld">
      <label htmlFor={id}>{f.rotulo}</label>
      <div className="tags" id={`${id}-etiquetas`}>
        {lista.map((t, i) => (
          <span key={i}>
            {t}
            <button aria-label={`Remover ${t.trim()}`} onClick={() => tiraEtiqueta(caminho, i)}>
              <Icone nome="fechar" />
            </button>
          </span>
        ))}
      </div>
      <div className="add">
        <input
          id={id}
          ref={ref}
          data-etiqueta-nova
          placeholder={f.dica}
          autoComplete="off"
          aria-describedby={f.ajuda ? `${id}-ajuda` : undefined}
          aria-invalid={comErro || undefined}
          value={nova}
          onChange={(e) => setNova(e.target.value)}
          onBlur={adiciona}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
            e.preventDefault();
            adiciona();
          }}
        />
        <button
          aria-label={`Adicionar em ${f.rotulo}`}
          onClick={() => {
            adiciona();
            ref.current?.focus();
          }}
        >
          Adicionar
        </button>
      </div>
      {f.ajuda && (
        <p className="fine" id={`${id}-ajuda`}>
          {f.ajuda}
        </p>
      )}
    </div>
  );
}

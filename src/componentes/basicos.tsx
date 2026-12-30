import type { ReactNode } from 'react';
import { copia } from '../estado/toast';
import { Icone, type NomeIcone } from './Icone';

/** Linhas cinzas enquanto os dados não chegam. */
export const Esqueleto = ({ texto }: { texto: string }) => (
  <div className="sk" role="status">
    <span className="vh">{texto}</span>
    {Array.from({ length: 6 }, (_, i) => (
      <div key={i} aria-hidden="true">
        <i />
        <i />
      </div>
    ))}
  </div>
);

interface VazioProps {
  icone: NomeIcone;
  titulo: string;
  children: ReactNode;
  acao?: ReactNode;
}
export const Vazio = ({ icone, titulo, children, acao }: VazioProps) => (
  <div className="none">
    <span className={icone === 'alerta' ? 'ic bad' : 'ic'}>
      <Icone nome={icone} />
    </span>
    <h3>{titulo}</h3>
    <p className="mut">{children}</p>
    {acao}
  </div>
);

export const TituloGrupo = ({ titulo, total }: { titulo: string; total?: number }) =>
  titulo ? (
    <h2 className="grp">
      <span>{titulo}</span>
      <span>{total}</span>
    </h2>
  ) : null;

export const BotaoCopiar = ({ texto, className }: { texto: string; className?: string }) => (
  <button className={className} onClick={() => void copia(texto, 'Pedido copiado')}>
    <Icone nome="copiar" />
    Copiar pedido
  </button>
);

interface LinkExternoProps {
  href: string;
  children: ReactNode;
  className?: string;
  rotulo?: string;
  aoClicar?: () => void;
}
export const LinkExterno = ({ href, children, className, rotulo, aoClicar }: LinkExternoProps) => (
  <a className={className} href={href} target="_blank" rel="noopener" aria-label={rotulo} onClick={aoClicar}>
    {children}
  </a>
);

export const Lista = ({ itens }: { itens: string[] }) => (
  <ul>
    {itens.map((x, i) => (
      <li key={i}>{x}</li>
    ))}
  </ul>
);

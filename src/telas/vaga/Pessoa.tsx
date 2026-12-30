import { LinkExterno } from '../../componentes/basicos';
import type { Recrutador } from '../../tipos';

export const Pessoa = ({ r }: { r: Recrutador }) => (
  <p className="who">
    <LinkExterno href={r.perfil}>{r.nome}</LinkExterno>
    {r.cargo && (
      <>
        <br />
        <span className="mut">{r.cargo}</span>
      </>
    )}
  </p>
);

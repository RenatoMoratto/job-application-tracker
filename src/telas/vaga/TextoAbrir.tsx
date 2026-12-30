import { Icone } from '../../componentes/Icone';
import { publicacao } from '../../regras/vaga';
import type { Vaga } from '../../tipos';

export const TextoAbrir = ({ v }: { v: Vaga }) => (
  <>
    {publicacao(v) && publicacao(v) === v.link ? 'Abrir publicação' : 'Abrir vaga'} <Icone nome="externo" />
  </>
);

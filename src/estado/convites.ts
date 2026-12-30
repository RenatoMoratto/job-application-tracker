import type { Convite } from '../tipos';
import { bancoAtual } from './dados';
import { estado, muda } from './painel';
import { avisa } from './toast';

const gravando = new Set<string>();

/** O agente sugere, quem convida é o Renato. '' devolve a pessoa às sugestões. */
export async function marcaConvite(id: string, novo: Convite['estado'], mensagem = '') {
  const banco = bancoAtual();
  if (!banco || gravando.has(id)) return;
  const antes = estado().convites[id];
  const convite: Convite = { estado: novo, em: new Date().toISOString() };
  gravando.add(id);
  muda({ convites: { ...estado().convites, [id]: convite } });
  try {
    await banco.doc('convites/' + id).set(convite);
  } catch {
    const convites = { ...estado().convites };
    if (antes) convites[id] = antes;
    else delete convites[id];
    muda({ convites });
    avisa('Não deu para salvar. Tente de novo.');
    return;
  } finally {
    gravando.delete(id);
  }
  if (novo) avisa(mensagem, () => void marcaConvite(id, ''));
  else avisa('Desfeito');
}

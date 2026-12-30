import type { Banco, Claude, Comentarios, Consulta, Documento } from '../plataforma/claude';
import { exemplo } from './exemplo';

/* Um window.claude em memória, só para `npm run dev`. Recarregar a página volta aos dados de exemplo. */

type Dados = Record<string, unknown>;

function simulaBanco(): Banco {
  const banco: Record<string, Record<string, Dados>> = structuredClone(exemplo());
  const ouvintes = new Map<string, Set<() => void>>();

  const documento = (colecao: string, id: string): Documento => {
    const dados = banco[colecao]?.[id];
    return { id, exists: !!dados, data: () => dados };
  };
  const ouve = (colecao: string, avisa: () => void) => {
    const grupo = ouvintes.get(colecao) ?? new Set();
    ouvintes.set(colecao, grupo.add(avisa));
    setTimeout(avisa, 150);
    return () => void grupo.delete(avisa);
  };

  return {
    collection: (colecao) => ({
      onSnapshot: (chegou: (s: Consulta) => void) =>
        ouve(colecao, () =>
          chegou({
            docs: Object.keys(banco[colecao] ?? {}).map((id) => documento(colecao, id)),
            metadata: { fromCache: false },
          }),
        ),
    }),
    doc: (caminho) => {
      const [colecao, id] = caminho.split('/');
      return {
        onSnapshot: (chegou: (s: Documento) => void) => ouve(colecao, () => chegou(documento(colecao, id))),
        async set(dados) {
          await new Promise((r) => setTimeout(r, 150));
          (banco[colecao] ??= {})[id] = structuredClone(dados) as Dados;
          console.info('[simulado] gravou', caminho, dados);
          ouvintes.get(colecao)?.forEach((avisa) => avisa());
        },
      };
    },
  };
}

const comentarios: Comentarios = {
  canSendToClaude: async () => 'available',
  anchorFor: async () => null,
  sendToClaude: async ({ text }) => console.info('[simulado] comentário ao Claude:', text),
};

export function simulaClaude(): Claude {
  const partes = { db: simulaBanco(), comments: comentarios };
  return { use: (async (nome: keyof typeof partes) => partes[nome] ?? null) as Claude['use'] };
}

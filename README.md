# Painel de candidaturas

React, TypeScript e Vite. O painel roda dentro do Claude, como artifact, e lê e grava no banco do artifact (`window.claude.use('db')`).

## Comandos

| Comando | O que faz |
| --- | --- |
| `npm install` | instala as dependências (Node 22.12 ou mais novo) |
| `npm run dev` | abre em http://localhost:5173 com dados de exemplo, em memória |
| `npm run verifica` | lint, tipos e build |
| `npm run build` | tipos e build em `dist/index.html` |
| `npm run preview` | serve o build. Fora do Claude ele só mostra "Abra este painel no Claude" |

## Publicar

O build é um único arquivo, `dist/index.html`, com JS e CSS embutidos. Publique por cima do artifact
`125d9bfa-9721-46d7-a51a-21bbb60936f4` (peça ao Claude: "publique o painel"). As permissões `db` e `comments` já estão
declaradas no artifact e continuam valendo.

## Ambiente

`VITE_DADOS_SIMULADOS=true` (em `.env.development`) liga o Claude de mentira de `src/dev`. Só vale no `npm run dev`: o
build não leva esse código. Não há segredos nem chaves.

## Pastas

- `src/tipos.ts`: formato dos documentos do banco.
- `src/regras`: regras puras, sem tela nem banco (situação da vaga, listas, filtros, datas, conexões).
  - `ajustes/partes.ts` descreve as telas de Perfil e busca; `ajustes/validacao.ts` confere antes de salvar.
- `src/estado`: o estado (Zustand) e as ações, uma área por arquivo. `dados.ts` recebe do banco; `decisoes.ts`,
  `convites.ts` e `ajustes.ts` gravam.
- `src/telas`: topo, lista, vaga, conexões e ajustes.
- `src/componentes`: peças usadas em mais de uma tela.
- `src/plataforma`: `window.claude` e funções do navegador.
- `src/estilos`: o CSS do painel, dividido por área.

## Cuidados

- Campo novo em Perfil e busca entra em `src/regras/ajustes/partes.ts` **e** em `../configuracao.mjs`.
- Os motivos de descarte (`NOME_MOTIVO`, em `src/regras/vaga.ts`) são os mesmos do SKILL.md do agente.
- Não mude os nomes em `Preservado` (`src/estado/painel.ts`) nem a chave do `localStorage`: os rascunhos se perderiam.

import type { Conexao, Convite, Decisao, Vaga } from '../tipos';
import { nosUltimos7Dias } from './datas';
import { PERFIL_LINKEDIN } from './vaga';

export const META = 1800;
export const LIMITE_SEMANA = 100;
export const PERTO_DO_LIMITE = LIMITE_SEMANA - 10;

export const GRUPOS_CONEXAO: [chave: string, titulo: string][] = [
  ['recrutador', 'Recrutadores que contratam na LATAM'],
  ['lead', 'Tech leads no exterior'],
  ['dev', 'Devs no exterior'],
];

type Convites = Record<string, Convite>;

export const estadoDaConexao = (c: Conexao, convites: Convites) => (c.aceita_em ? 'aceita' : convites[c.id]?.estado || '');

export const sugestoes = (conexoes: Conexao[], convites: Convites) =>
  conexoes.filter((c) => PERFIL_LINKEDIN.test(c.perfil || '') && !estadoDaConexao(c, convites));

/** Conta também os convites mandados a recrutadores de vagas. */
export const convitesEm7Dias = (convites: Convites, vagas: Vaga[], decisoes: Record<string, Decisao>) =>
  Object.values(convites).filter((k) => k.estado === 'enviado' && nosUltimos7Dias(k.em)).length +
  vagas.filter((v) => {
    const d = decisoes[v.id];
    return d?.contato === 'enviada' && v.recrutador?.canal === 'convite' && nosUltimos7Dias(d.contato_em);
  }).length;

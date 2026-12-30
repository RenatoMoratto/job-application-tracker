import type { Decisao, Vaga } from '../tipos';
import { enviadaEm, NOME_SITUACAO, publicacao, recrutadorDe, situacao } from './vaga';

/** Linhas da planilha que o Claude oferece ao exportar o painel. */
export const linhasParaExportar = (vagas: Vaga[], decisoes: Record<string, Decisao>) =>
  vagas.map((v) => {
    const d = decisoes[v.id];
    return {
      Data: v.encontrada_em || '',
      Empresa: v.empresa || '',
      Cargo: v.cargo || '',
      Site: v.site || '',
      Publicação: publicacao(v),
      Local: v.local || '',
      Salário: v.salario || '',
      Moeda: v.moeda || '',
      Contrato: v.regime || '',
      Nota: v.nota ?? '',
      Situação: NOME_SITUACAO[situacao(v, d)] || v.status || '',
      Motivo: v.motivo || '',
      Lacunas: v.lacunas || '',
      Enviada: enviadaEm(v, d) || '',
      Recrutador: recrutadorDe(v)?.nome || '',
      Link: v.link || '',
    };
  });

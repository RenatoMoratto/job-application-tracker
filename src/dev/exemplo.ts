import type { Conexao, Convite, Decisao, Evento, Execucao, Rede, Vaga } from '../tipos';

/* Dados fictícios que passam por todas as telas. Nada aqui é real. */

const daqui = (dias: number) => new Date(Date.now() + dias * 864e5).toISOString();
const dia = (dias: number) => daqui(dias).slice(0, 10);

const CARTA = 'Olá, time.\n\nTrabalho há oito anos com React e TypeScript e gostei do produto de vocês.\n\nAbraço,\nPessoa de Exemplo';

const base = {
  local: 'Remoto, Brasil', regime: 'PJ', resumo: 'Produto web com React, TypeScript e testes automatizados.',
  motivo: 'React e TypeScript são o centro da vaga.', lacunas: 'GraphQL (desejável); Inglês fluente',
};

const vagas: Vaga[] = [
  { ...base, id: 'ex-1', status: 'aguardando', empresa: 'Acme', cargo: 'Senior Frontend Engineer', site: 'Site da empresa', link: 'https://example.com/1', moeda: 'USD', salario: 'US$ 6000 por mês', nota: 86, envio: 'agente', carta: CARTA, encontrada_em: dia(0) },
  { ...base, id: 'ex-2', status: 'aguardando', empresa: 'Globex', cargo: 'Desenvolvedor React', site: 'Gupy', link: 'https://example.com/2', moeda: 'BRL', salario: 'não informado', nota: 72, envio: 'agente', carta: CARTA, encontrada_em: dia(-1),
    curriculo: { em: daqui(-0.1), titulo: 'Frontend Engineer', resumo: 'Resumo adaptado de exemplo.', mudancas: ['Título', 'Ordem dos itens'], cargos: { a: { ordem: 1, cargo: 'Dev', empresa: 'Exemplo | SP', itens: ['Item um'], omitidos: ['Item fora'], skills: ['React'] } }, habilidades: ['React'], habilidades_omitidas: ['PHP'] } },
  { ...base, id: 'ex-3', status: 'precisa', empresa: 'Initech', cargo: 'Frontend Engineer', site: 'Indeed', link: 'https://example.com/3', moeda: 'EUR', nota: 78, envio: 'agente', carta: CARTA, pergunta: 'A vaga pede disponibilidade imediata. Responda sim ou não.', encontrada_em: dia(-1) },
  { ...base, id: 'ex-4', status: 'precisa', empresa: 'Umbrella', cargo: 'Tech Lead', site: 'LinkedIn', link: 'https://www.linkedin.com/feed/update/exemplo', moeda: 'BRL', nota: 70, envio: 'voce', carta: CARTA, alerta: 'Só aceita candidatura por mensagem: envie você e clique em Já enviei.', recrutador: { nome: 'Pessoa Recrutadora', cargo: 'Recruiter', papel: 'publicou', canal: 'inmail', perfil: 'https://www.linkedin.com/in/exemplo/' }, encontrada_em: dia(-2) },
  { ...base, id: 'ex-5', status: 'enviada', empresa: 'Hooli', cargo: 'Mobile Engineer', site: 'Site da empresa', link: 'https://example.com/5', moeda: 'USD', nota: 81, carta: CARTA, mensagem: 'Olá! Acabei de me candidatar à vaga de Mobile.', recrutador: { nome: 'Outra Pessoa', cargo: 'Talent Partner', papel: 'empresa', canal: 'convite', perfil: 'https://www.linkedin.com/in/exemplo-2/' }, encontrada_em: dia(-4), enviada_em: daqui(-2) },
  { ...base, id: 'ex-6', status: 'erro', empresa: 'Stark', cargo: 'Full Stack Engineer', site: 'Catho', link: 'https://example.com/6', moeda: 'BRL', nota: 68, carta: CARTA, encontrada_em: dia(-3) },
  { ...base, id: 'ex-7', status: 'teste', empresa: 'Wayne', cargo: 'React Developer', site: 'Gupy', link: 'https://example.com/7', moeda: 'BRL', nota: 75, encontrada_em: dia(-9), enviada_em: daqui(-8) },
  { ...base, id: 'ex-8', status: 'descartada', empresa: 'Cyberdyne', cargo: 'Dev Java', site: 'Indeed', link: 'https://example.com/8', moeda: 'BRL', nota: 58, motivo_tipo: 'nota', motivo: 'Nota abaixo do corte.', encontrada_em: dia(-1) },
  { ...base, id: 'ex-9', status: 'descartada', empresa: 'Soylent', cargo: 'Frontend híbrido', site: 'Gupy', link: 'https://example.com/9', moeda: 'não informada', nota: 0, motivo: 'Trabalho híbrido em São Paulo.', encontrada_em: dia(-6) },
];

const decisoes: Record<string, Decisao> = {
  'ex-2': { decisao: '', em: daqui(-1), curriculo: 'pedido', curriculo_em: daqui(-1), curriculo_nota: '' },
};

const eventos: Evento[] = [
  { id: 'ev-1', tipo: 'teste', empresa: 'Wayne', quando: dia(1), resumo: 'Teste técnico de React.', vaga_id: 'ex-7' },
  { id: 'ev-2', tipo: 'retorno', empresa: 'Hooli', quando: dia(-1), resumo: 'Confirmaram o recebimento.', vaga_id: 'ex-5' },
];

const conexoes: Conexao[] = [
  { id: 'co-1', nome: 'Recrutadora de Exemplo', perfil: 'https://www.linkedin.com/in/co-1/', grupo: 'recrutador', titulo: 'Recruiter LATAM', local: 'Bogotá', comum: 12, nota: 'Olá! Vi que você contrata devs na LATAM.' },
  { id: 'co-2', nome: 'Líder de Exemplo', perfil: 'https://www.linkedin.com/in/co-2/', grupo: 'lead', titulo: 'Engineering Manager', local: 'Berlim', comum: 3, motivo: 'Lidera um time de React.' },
  { id: 'co-3', nome: 'Dev de Exemplo', perfil: 'https://www.linkedin.com/in/co-3/', grupo: 'dev', titulo: 'Senior Engineer', local: 'Lisboa', comum: 0 },
];
const convites: Record<string, Convite> = { 'co-3': { estado: 'enviado', em: daqui(-1) } };

const em = daqui(-3);
const config: Record<string, Record<string, unknown>> = {
  perfil: { nome: 'Pessoa de Exemplo', email: 'pessoa@example.com', telefone: '', linkedin: '', github: '', cidade: 'São Paulo', fuso: 'UTC-3', resumo: 'Resumo de exemplo.', tempos: [{ tecnologia: 'React', tempo: '8 anos' }], idiomas: [{ idioma: 'Inglês', nivel: 'Avançado' }], formacao: ['Curso de exemplo'], observacoes: [], titulo: 'Engenheiro Frontend', habilidades: ['React', 'TypeScript'], em },
  experiencias: { itens: [{ cargo: 'Dev Frontend', empresa: 'Exemplo', local: 'Remoto', inicio: 'Março 2020', fim: '', contexto: 'Produto web', feitos: ['Entreguei o exemplo'], skills: ['React'] }], em },
  respostas: { itens: [{ pergunta: 'Aceita PJ?', resposta: 'Sim' }, { pergunta: 'Pretensão?', resposta: '' }], em },
  busca: { niveis: ['Sênior'], secundario: [], adjacente: [], fora: ['Java'], sem_salario: true, prioriza_fx: true, aceita: [], recusa: [], max_lidas: 100, max_boas: 20, principal: ['Frontend Engineer'], termos_pt: ['desenvolvedor react'], termos_en: ['react developer'], clt: 10000, pj: 14000, usd: 4000, modalidades: ['remoto'], corte: 65, pesos: { requisitos: 40, funcao: 20, senioridade: 15, desejaveis: 10, condicoes: 10, qualidade: 5 }, posts: [{ texto: 'hiring "react" remote', semana: false, ativo: true }], em },
  sites: { itens: [{ id: 'linkedin-posts', nome: 'LinkedIn', url: '', ativo: true, obs: '' }, { id: 'empresas', nome: 'Sites de empresas', url: '', ativo: true, obs: '' }, { id: 'gupy', nome: 'Gupy', url: 'https://example.com/gupy', ativo: false, obs: '' }], em },
  empresas: { titulo_nao: ['Java '], locais: ['Remote'], idade_max: 30, titulo_sim: ['Frontend'], itens: [{ nome: 'Acme', url: 'https://example.com/acme', ativo: true }], em },
  carta: { modo: 'arquivo', nome_arquivo: 'Pessoa de Exemplo', em },
};

const execucao: Execucao = { em: daqui(-0.2), lidas: 42, descartadas: 38, novas_para_aprovar: 2, gmail: 'ok', obs: 'Li três sites. A Gupy pediu login.' };
const rede: Rede = { total: 1500, em: daqui(-1) };

const porId = <T extends { id: string }>(l: T[]) => Object.fromEntries(l.map((x) => [x.id, x]));

export const exemplo = () =>
  ({
    vagas: porId(vagas), decisoes, eventos: porId(eventos), conexoes: porId(conexoes), convites, config,
    meta: { execucao, rede },
  }) as unknown as Record<string, Record<string, Record<string, unknown>>>;

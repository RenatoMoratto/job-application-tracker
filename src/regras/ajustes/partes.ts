import type {
  Config, ConfigBusca, ConfigCarta, ConfigItens, ConfigPerfil, ItemBusca, ItemCargo, ItemEmpresa, ItemResposta, ItemSite,
  MapaConfig, NomeDoc,
} from '../../tipos';
import { num } from '../texto';
import { origem, passa, PUBLICACAO } from '../vaga';
import { area, dupla, etiquetas, itens, linhas, numero, texto, type Campo, type Contexto } from './campos';

/* As telas de Perfil e busca. Campo novo aqui também precisa entrar em ../../../../configuracao.mjs. */

export interface Parte {
  grupo: string;
  nome: string;
  doc: NomeDoc;
  explica: string;
  resumo(c: Config): string;
  secoes: [titulo: string, campos: Campo[]][];
  rodape?: string;
}

const parte = <D extends NomeDoc>(
  doc: D,
  p: Omit<Parte, 'doc' | 'resumo'> & { resumo(d: MapaConfig[D]): string },
): Parte => ({ ...p, doc, resumo: (c) => (c[doc] ? p.resumo(c[doc]) || '' : 'Sem dados') });

const ligados = (l: { ativo: boolean }[] = []) => l.filter((i) => i.ativo).length;
const dominio = (u?: string) => String(u || '').replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '');

/** Estes dois não são sites comuns: têm tela própria e não podem ser removidos. */
const SITES_FIXOS = ['linkedin-posts', 'empresas'];

function rendimentoDoSite(i: ItemSite, { vagas, corte }: Contexto): string {
  const nome = i.id === 'empresas' ? 'Site da empresa' : i.id === 'linkedin-posts' ? PUBLICACAO : i.nome;
  const lidas = vagas.filter((v) => origem(v) === nome);
  if (!lidas.length) return 'Nenhuma vaga lida ainda';
  return `${num(lidas.length)} vagas lidas, ${num(lidas.filter((v) => passa(v, corte)).length)} acima do corte`;
}

const PARTES = {
  dados: parte('perfil', {
    grupo: 'Seu perfil',
    nome: 'Dados e resumo',
    resumo: (d: ConfigPerfil) => d.titulo ?? '',
    explica: 'O agente usa estes dados para dar nota às vagas, escrever as cartas e preencher seus contatos. O que não estiver no perfil, ele considera que você não tem.',
    secoes: [
      ['Contato', [
        texto('nome', 'Nome completo', '', { obrigatorio: true }),
        dupla(texto('email', 'E-mail', '', { obrigatorio: true, tipo: 'email' }), texto('telefone', 'Telefone', '', { tipo: 'tel' })),
        dupla(texto('linkedin', 'LinkedIn', '', { tipo: 'url' }), texto('github', 'GitHub', '', { tipo: 'url' })),
        dupla(texto('cidade', 'Cidade'), texto('fuso', 'Fuso horário')),
      ]],
      ['Apresentação', [texto('titulo', 'Título profissional', '', { obrigatorio: true }), area('resumo', 'Resumo')]],
    ],
    rodape: 'Os currículos em PDF não mudam por aqui. Se mudar algo importante, troque também os arquivos na pasta do agente.',
  }),
  saber: parte('perfil', {
    grupo: 'Seu perfil',
    nome: 'Habilidades e formação',
    resumo: (d: ConfigPerfil) => `${(d.habilidades || []).length} habilidades`,
    explica: 'Os requisitos de cada vaga são comparados com estas listas.',
    secoes: [
      ['Habilidades', [etiquetas('habilidades', 'Habilidades', 'Nova habilidade')]],
      ['Tempo de experiência', [{
        t: 'pares', k: 'tempos', a: ['tecnologia', 'Tecnologia'], b: ['tempo', 'Tempo'], adicionar: 'Adicionar tecnologia',
        ajuda: 'Arredonde para baixo. O agente responde perguntas de formulário com estes tempos.',
      }]],
      ['Idiomas', [{ t: 'pares', k: 'idiomas', a: ['idioma', 'Idioma'], b: ['nivel', 'Nível'], adicionar: 'Adicionar idioma' }]],
      ['Formação', [linhas('formacao', 'Cursos', 'Um por linha.')]],
      ['Observações', [linhas('observacoes', 'O que o agente pode ou não afirmar', 'Uma por linha.')]],
    ],
  }),
  experiencias: parte('experiencias', {
    grupo: 'Seu perfil',
    nome: 'Experiência',
    resumo: (d: ConfigItens<ItemCargo>) => `${(d.itens || []).length} cargos`,
    explica: 'As cartas só citam resultados e números que estão aqui.',
    secoes: [['', [itens<ItemCargo>({
      k: 'itens',
      nome: 'cargo',
      adicionar: 'Adicionar cargo',
      move: true,
      topo: true,
      titulo: (i) => i.cargo || 'Novo cargo',
      detalhe: (i) => [i.empresa, [i.inicio, i.fim || 'atual'].filter(Boolean).join(' a ')].filter(Boolean).join(' · '),
      novo: () => ({ cargo: '', empresa: '', local: '', inicio: '', fim: '', contexto: '', feitos: [], skills: [] }),
      campos: [
        dupla(texto('cargo', 'Cargo', '', { obrigatorio: true }), texto('empresa', 'Empresa', '', { obrigatorio: true })),
        dupla(texto('inicio', 'Início', 'Ex.: Março 2025'), texto('fim', 'Fim', 'Vazio se for o atual.')),
        texto('local', 'Local'),
        texto('contexto', 'Produto e time'),
        linhas('feitos', 'O que você fez', 'Um resultado por linha.'),
        etiquetas('skills', 'Tecnologias', 'Nova tecnologia'),
      ],
    })]]],
  }),
  respostas: parte('respostas', {
    grupo: 'Seu perfil',
    nome: 'Respostas prontas',
    resumo: (d: ConfigItens<ItemResposta>) =>
      `${(d.itens || []).filter((i) => i.resposta).length} de ${(d.itens || []).length} preenchidas`,
    explica: 'O agente usa estas respostas nos formulários sem perguntar. Se a resposta estiver vazia, ele pergunta toda vez.',
    secoes: [['', [{
      t: 'pares', k: 'itens', a: ['pergunta', 'Pergunta'], b: ['resposta', 'Resposta'], adicionar: 'Adicionar pergunta',
    }]]],
    rodape: 'Não coloque CPF, outros documentos nem senhas aqui. Esses dados você digita direto no formulário.',
  }),
  vagas: parte('busca', {
    grupo: 'O que buscar',
    nome: 'Cargos e termos',
    resumo: (d: ConfigBusca) => d.principal?.[0] || '',
    explica: 'Define quais vagas entram na fila e quais são descartadas de cara.',
    secoes: [
      ['Cargos', [
        etiquetas('niveis', 'Níveis', 'Ex.: Sênior'),
        linhas('principal', 'Alvo principal', 'Um por linha. Vale a pontuação cheia de função.', { obrigatorio: true }),
        linhas('secundario', 'Alvo secundário', 'Vale 70% dos pontos de função.'),
        linhas('adjacente', 'Também aceito', 'Vale 40% dos pontos de função.'),
        linhas('fora', 'Descartar direto', 'Um por linha: funções, níveis e tecnologias que você não quer.'),
      ]],
      ['Termos digitados nos sites', [
        etiquetas('termos_pt', 'Em português', 'Novo termo'),
        etiquetas('termos_en', 'Em inglês', 'Novo termo'),
      ]],
    ],
  }),
  condicoes: parte('busca', {
    grupo: 'O que buscar',
    nome: 'Salário e local',
    resumo: (d: ConfigBusca) => `CLT ${num(d.clt || 0)}, PJ ${num(d.pj || 0)}, US$ ${num(d.usd || 0)}`,
    explica: 'Vagas que não cumprem estas condições são eliminadas, sem receber nota.',
    secoes: [
      ['Salário mínimo por mês', [
        dupla(
          numero('clt', 'CLT (R$)', '', { obrigatorio: true }),
          numero('pj', 'PJ (R$)', '', { obrigatorio: true }),
          numero('usd', 'Exterior (US$)', '', { obrigatorio: true }),
        ),
        { t: 'marcar', k: 'sem_salario', rotulo: 'Manter vagas que não informam o salário' },
        { t: 'marcar', k: 'prioriza_fx', rotulo: 'Buscar e mostrar primeiro as vagas em dólar ou euro' },
      ]],
      ['Local', [
        {
          t: 'multipla', k: 'modalidades', rotulo: 'Modalidades aceitas',
          opcoes: [['remoto', '100% remoto'], ['hibrido', 'Híbrido'], ['presencial', 'Presencial']],
        },
        linhas('aceita', 'Aceitar', 'Um por linha.'),
        linhas('recusa', 'Descartar', 'Um por linha.'),
      ]],
    ],
  }),
  nota: parte('busca', {
    grupo: 'O que buscar',
    nome: 'Nota e limites',
    resumo: (d: ConfigBusca) => `Corte em ${d.corte}`,
    explica: 'Cada vaga recebe uma nota de 0 a 100. Só as que alcançam o corte ganham carta e aparecem em A fazer.',
    secoes: [
      ['Corte', [numero('corte', 'Nota mínima', 'Vagas já avaliadas não mudam.', { obrigatorio: true, max: 100 })]],
      ['Peso de cada critério', [
        dupla(
          numero('pesos.requisitos', 'Requisitos obrigatórios', '', { aceitaZero: true }),
          numero('pesos.funcao', 'Tipo de função', '', { aceitaZero: true }),
          numero('pesos.senioridade', 'Senioridade', '', { aceitaZero: true }),
          numero('pesos.desejaveis', 'Requisitos desejáveis', '', { aceitaZero: true }),
          numero('pesos.condicoes', 'Salário, idioma e fuso', '', { aceitaZero: true }),
          numero('pesos.qualidade', 'Qualidade do anúncio', '', { aceitaZero: true }),
        ),
        { t: 'soma-pesos' },
      ]],
      ['Limites por busca', [
        dupla(
          numero('max_lidas', 'Vagas avaliadas', '', { obrigatorio: true }),
          numero('max_boas', 'Vagas acima do corte', '', { obrigatorio: true }),
        ),
        { t: 'observacao', texto: 'A busca para no limite que chegar primeiro. O resto fica na fila para a próxima.' },
      ]],
    ],
  }),
  sites: parte('sites', {
    grupo: 'Onde procurar',
    nome: 'Sites',
    resumo: (d: ConfigItens<ItemSite>) => `${ligados(d.itens)} ligados de ${(d.itens || []).length}`,
    explica: 'O agente pesquisa nos sites ligados, nesta ordem.',
    secoes: [['', [itens<ItemSite>({
      k: 'itens',
      nome: 'site',
      adicionar: 'Adicionar site',
      liga: true,
      move: true,
      titulo: (i) => i.nome || 'Novo site',
      detalhe: rendimentoDoSite,
      fixo: (i) => SITES_FIXOS.includes(i.id),
      novo: () => ({ id: 'site-' + Date.now().toString(36), nome: '', url: '', ativo: true, obs: '' }),
      campos: (i) => {
        if (i.id === 'empresas')
          return [{ t: 'atalho', parte: 'empresas', texto: 'O agente lê direto a página de vagas de cada empresa.', rotulo: 'Ver empresas e filtros' }];
        if (i.id === 'linkedin-posts')
          return [{ t: 'atalho', parte: 'posts', texto: 'Publicações de quem está contratando. O agente não usa a aba Vagas do LinkedIn.', rotulo: 'Ver as buscas' }];
        return [
          texto('nome', 'Nome', '', { obrigatorio: true }),
          texto('url', 'Página de busca de vagas', 'Comece com https://', { obrigatorio: true, tipo: 'url' }),
          area('obs', 'Instruções para o agente', 'Opcional. Ex.: usar o filtro “Home office”.'),
        ];
      },
    })]]],
    rodape: 'Se um site pedir login ou verificação, o agente pula e avisa no resumo da busca.',
  }),
  posts: parte('busca', {
    grupo: 'Onde procurar',
    nome: 'Buscas no LinkedIn',
    resumo: (d: ConfigBusca) => `${ligados(d.posts)} ligadas de ${(d.posts || []).length}`,
    explica: 'Frases pesquisadas nas publicações do LinkedIn, nesta ordem.',
    secoes: [['', [itens<ItemBusca>({
      k: 'posts',
      nome: 'busca',
      adicionar: 'Adicionar busca',
      liga: true,
      move: true,
      titulo: (i) => i.texto || 'Nova busca',
      detalhe: (i) => (i.semana ? 'Última semana' : 'Últimas 24 horas'),
      novo: () => ({ texto: '', semana: false, ativo: true }),
      campos: [
        area('texto', 'Frase de busca', 'Use aspas, AND, OR e parênteses. Buscas longas costumam voltar vazias.', { obrigatorio: true }),
        { t: 'marcar', k: 'semana', rotulo: 'Sempre olhar a última semana' },
      ],
    })]]],
  }),
  empresas: parte('empresas', {
    grupo: 'Onde procurar',
    nome: 'Empresas e filtros',
    resumo: (d: ConfigItens<ItemEmpresa>) => `${ligados(d.itens)} ligadas de ${(d.itens || []).length}`,
    explica: 'Empresas cuja página de vagas o agente lê direto, e os filtros que valem só para elas.',
    secoes: [
      ['Filtros', [
        etiquetas('titulo_sim', 'Título precisa ter um destes', 'Nova palavra'),
        etiquetas('titulo_nao', 'Título não pode ter', 'Nova palavra', '“word:” antes da palavra exige a palavra inteira.'),
        etiquetas('locais', 'Local precisa citar um destes', 'Novo local'),
        numero('idade_max', 'Idade máxima do anúncio, em dias', '', { obrigatorio: true }),
      ]],
      ['Empresas', [itens<ItemEmpresa>({
        k: 'itens',
        nome: 'empresa',
        adicionar: 'Adicionar empresa',
        liga: true,
        busca: true,
        topo: true,
        titulo: (i) => i.nome || 'Nova empresa',
        detalhe: (i) => dominio(i.url) || 'Endereço definido no buscador',
        novo: () => ({ nome: '', url: '', ativo: true }),
        campos: [
          texto('nome', 'Nome', '', { obrigatorio: true }),
          texto('url', 'Página de vagas', 'Funciona melhor com Greenhouse, Ashby, Lever, Workable e Recruitee.', { tipo: 'url' }),
        ],
      })]],
    ],
  }),
  carta: parte('carta', {
    grupo: 'Candidatura',
    nome: 'Carta em arquivo',
    resumo: (d: ConfigCarta) =>
      ({ arquivo: 'Anexa em PDF', ambos: 'Anexa e cola o texto', texto: 'Só cola o texto' })[d.modo!] || '',
    explica: 'Quando o formulário aceita anexos, a carta aprovada pode ir como PDF, com seu nome e contatos no topo. O texto não muda.',
    secoes: [
      ['Como enviar', [{
        t: 'escolha', k: 'modo', rotulo: 'Como enviar',
        opcoes: [
          ['arquivo', 'Anexar em PDF', 'Se não houver campo de arquivo, o agente cola o texto.'],
          ['ambos', 'Anexar e colar', 'Usa os dois campos quando o formulário tiver os dois.'],
          ['texto', 'Só colar o texto', 'A carta nunca vai como arquivo.'],
        ],
      }]],
      ['Nome do arquivo', [texto('nome_arquivo', 'Seu nome no arquivo', '', { obrigatorio: true }), { t: 'nome-arquivo' }]],
    ],
  }),
} satisfies Record<string, Parte>;

export type IdParte = keyof typeof PARTES;
export const TODAS_AS_PARTES = Object.entries(PARTES) as [IdParte, Parte][];
export const PARTE_INICIAL: IdParte = 'dados';
export const parteDe = (id?: string): Parte | undefined =>
  id && Object.hasOwn(PARTES, id) ? PARTES[id as IdParte] : undefined;
export const listaDaParte = (p: Parte) => p.secoes.flatMap(([, campos]) => campos).find((c) => c.t === 'itens');

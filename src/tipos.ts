/* Formato dos documentos do banco do painel. Os textos vêm do agente e podem faltar em vagas antigas. */

export type Status =
  | 'precisa'
  | 'aguardando'
  | 'enviada'
  | 'teste'
  | 'entrevista'
  | 'proposta'
  | 'erro'
  | 'nao_seguiu'
  | 'recusada'
  | 'descartada';

/** O status gravado pelo agente combinado com o que o Renato já decidiu. */
export type Situacao = Status | 'manual' | 'aprovada' | 'respondida';

export type Motivo =
  | 'nota'
  | 'stack'
  | 'local'
  | 'duplicada'
  | 'encerrada'
  | 'funcao'
  | 'salario'
  | 'nivel'
  | 'idioma'
  | 'outros';

export interface Recrutador {
  nome: string;
  perfil: string;
  cargo?: string;
  papel?: string;
  canal?: string;
  grau?: string;
}

export interface CargoAdaptado {
  ordem: number;
  cargo: string;
  empresa: string;
  itens: string[];
  omitidos?: string[];
  skills?: string[];
}

export interface CurriculoAdaptado {
  em: string;
  titulo?: string;
  resumo?: string;
  mudancas?: string[];
  cargos?: Record<string, CargoAdaptado>;
  habilidades?: string[];
  habilidades_omitidas?: string[];
}

/** Coleção `vagas`: só o agente escreve. */
export interface Vaga {
  id: string;
  status: Status;
  empresa?: string;
  cargo?: string;
  site?: string;
  link?: string;
  post?: string;
  local?: string;
  regime?: string;
  salario?: string;
  moeda?: string;
  nota?: number;
  resumo?: string;
  motivo?: string;
  motivo_tipo?: string;
  lacunas?: string;
  alerta?: string;
  pergunta?: string;
  envio?: string;
  carta?: string;
  estilo_provisorio?: boolean;
  recrutador?: Recrutador;
  sem_recrutador?: string;
  mensagem?: string;
  curriculo?: CurriculoAdaptado;
  curriculo_erro?: { em: string; texto: string };
  encontrada_em?: string;
  enviada_em?: string;
}

/** Coleção `decisoes`: só o Renato escreve, por este painel. */
export interface Decisao {
  decisao?: '' | 'aprovar' | 'recusar' | 'enviei';
  em?: string;
  carta?: string;
  resposta?: string;
  resposta_para?: string;
  resposta_em?: string;
  contato?: '' | 'enviada' | 'dispensada';
  contato_em?: string;
  mensagem?: string;
  curriculo?: '' | 'pedido' | 'usar';
  curriculo_em?: string;
  curriculo_nota?: string;
  curriculo_versao?: string;
}

export interface Evento {
  id: string;
  tipo: string;
  empresa?: string;
  quando?: string;
  resumo?: string;
  vaga_id?: string;
}

export interface Conexao {
  id: string;
  nome: string;
  perfil?: string;
  grupo?: string;
  titulo?: string;
  local?: string;
  comum?: number;
  motivo?: string;
  nota?: string;
  aceita_em?: string;
}

/** Coleção `convites`: só o Renato escreve. */
export interface Convite {
  estado: '' | 'enviado' | 'pulada';
  em: string;
}

/** Documento `meta/rede`. */
export interface Rede {
  total?: number;
  em?: string;
}

/** Documento `meta/execucao`. */
export interface Execucao {
  em?: string;
  lidas?: number;
  descartadas?: number;
  novas_para_aprovar?: number;
  gmail?: string;
  obs?: string;
}

/* ---------- coleção `config`: a aba Perfil e busca ---------- */

export interface ConfigPerfil {
  titulo?: string;
  habilidades?: string[];
}
export interface ConfigBusca {
  principal?: string[];
  clt?: number;
  pj?: number;
  usd?: number;
  corte?: number;
  pesos?: Record<string, number | ''>;
  modalidades?: string[];
  termos_pt?: string[];
  termos_en?: string[];
  posts?: ItemBusca[];
}
export interface ConfigCarta {
  modo?: 'arquivo' | 'ambos' | 'texto';
  nome_arquivo?: string;
}
export interface ConfigItens<T> {
  itens?: T[];
}
export interface ConfigEmpresas extends ConfigItens<ItemEmpresa> {
  titulo_sim?: string[];
}
export interface ItemCargo {
  cargo: string;
  empresa: string;
  local: string;
  inicio: string;
  fim: string;
  contexto: string;
  feitos: string[];
  skills: string[];
}
export interface ItemResposta {
  pergunta: string;
  resposta: string;
}
export interface ItemSite {
  id: string;
  nome: string;
  url: string;
  ativo: boolean;
  obs: string;
}
export interface ItemBusca {
  texto: string;
  semana: boolean;
  ativo: boolean;
}
export interface ItemEmpresa {
  nome: string;
  url: string;
  ativo: boolean;
}

export interface MapaConfig {
  perfil: ConfigPerfil;
  experiencias: ConfigItens<ItemCargo>;
  respostas: ConfigItens<ItemResposta>;
  busca: ConfigBusca;
  sites: ConfigItens<ItemSite>;
  empresas: ConfigEmpresas;
  carta: ConfigCarta;
}
export type NomeDoc = keyof MapaConfig;
/** `em` guarda quando o documento foi salvo. */
export type Config = { [K in NomeDoc]?: MapaConfig[K] & { em?: string } };

/** O formulário lê e grava por caminho ("pesos.funcao", "itens.0.nome"), então o conteúdo é genérico. */
export type DadosForm = Record<string, unknown>;

/** `base` é o `em` do documento quando a edição começou: serve para notar mudanças feitas em outra janela. */
export interface RascunhoConfig {
  base: string;
  d: DadosForm;
}

export type Aba = 'para-voce' | 'andamento' | 'historico' | 'conexoes' | 'ajustes';

export interface Filtros {
  q: string;
  sit: string;
  moeda: string;
  nota: string;
  site: string;
  regime: string;
  motivo: string;
  dias: string;
  ord: string;
}

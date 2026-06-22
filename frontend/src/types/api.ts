/**
 * Tipos espelhando o contrato da API backend (Fase 1 — Fundação).
 * Ver `.claude/specs/sdd/02-autenticacao.md`.
 */

export type Papel = "ADMIN" | "MESA" | "ELEITOR";

export interface TokenResponse {
  access_token: string;
  refresh_token: string | null;
  token_type: "bearer";
  papel: Papel;
  redirect: string;
}

export interface EleitorLoginPayload {
  cpf: string;
  nascimento: string;
}

export interface StaffLoginPayload {
  email: string;
  senha: string;
}

export interface ImportResultado {
  criados: number;
  ignorados: number;
  total: number;
}

export interface ErrorResponse {
  detail: string;
}

/**
 * Tipos do módulo de Chapas (Fase 2 — Cadastro de chapas).
 * Ver `.claude/specs/sdd/03-cadastro-chapas.md`.
 */

export type Cargo = "PRESIDENTE" | "VICE" | "SECRETARIO" | "TESOUREIRO";

export interface Candidato {
  id: string;
  nome: string;
  cargo: Cargo;
  ordem: number;
}

export interface Chapa {
  id: string;
  numero: number;
  nome: string;
  slogan: string | null;
  cor_destaque: string | null;
  foto_url: string | null;
  ativa: boolean;
  candidatos: Candidato[];
}

export interface CandidatoCreate {
  nome: string;
  cargo: Cargo;
  ordem: number;
}

export interface ChapaCreate {
  eleicao_id: string;
  numero: number;
  nome: string;
  slogan?: string | null;
  cor_destaque?: string | null;
  candidatos: CandidatoCreate[];
}

export interface ChapaUpdate {
  numero?: number;
  nome?: string;
  slogan?: string | null;
  cor_destaque?: string | null;
}

/**
 * Tipos do módulo de Votação (Fase 3 — Urna).
 * Ver `.claude/specs/sdd/04-votacao.md`.
 */

export type ModoVoto = "NUMERO" | "NOME";

export interface EleitorStatus {
  ja_votou: boolean;
  comprovante_hash: string | null;
  pode_votar: boolean;
}

export interface VotoCreate {
  eleicao_id: string;
  chapa_id: string;
  modo: ModoVoto;
}

export interface VotoResponse {
  comprovante_hash: string;
  votado_em: string;
}

/**
 * Tipos do módulo de Apuração e Gestão (Fase 4).
 * Ver `.claude/specs/sdd/04-votacao.md` (RB-V03).
 */

export type StatusEleicao = "rascunho" | "aberta" | "fechada";

export interface Eleicao {
  id: string;
  ano: number;
  nome: string;
  status: StatusEleicao;
  modo_terminal_habilitado: boolean;
}

export interface EleicaoCreate {
  ano: number;
  nome: string;
}

export interface EleicaoUpdate {
  ano: number;
  nome: string;
  modo_terminal_habilitado: boolean;
}

export interface ApuracaoChapa {
  chapa_id: string;
  numero: number;
  nome: string;
  votos: number;
  percentual: number;
}

export interface ApuracaoResponse {
  eleicao_id: string;
  total_votos: number;
  chapas: ApuracaoChapa[];
  atualizado_em: string;
}

export interface EleitorGestao {
  id: string;
  nome: string;
  turma: string | null;
  matricula: string | null;
  ja_votou: boolean;
  ativo: boolean;
}

/**
 * Usuários staff (admin / mesa) — portal admin.
 */
export type PapelStaff = "ADMIN" | "MESA";

export interface UsuarioStaff {
  id: string;
  nome: string;
  email: string;
  papel: PapelStaff;
  ativo: boolean;
  created_at?: string;
}

export interface UsuarioStaffCreate {
  nome: string;
  email: string;
  senha: string;
  papel: PapelStaff;
}

/**
 * Tipos do "Modo Terminal" de votação (urna física compartilhada, aberta
 * por um membro de ADMIN/MESA e usada por eleitores sem login individual).
 */

export interface TerminalAbrirResponse {
  access_token: string;
  eleicao_id: string;
}

export interface VotoTerminalCreate {
  chapa_id: string;
}

export interface VotoTerminalResponse {
  mensagem: string;
}

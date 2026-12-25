// Conversa com o Supabase do Verbo só pelas funções vb_* (contas com usuário e senha, sem e-mail).
const URL_BASE = 'https://pdhlkfybdfiyaecvgyjh.supabase.co/rest/v1/rpc/';
const CHAVE = 'sb_publishable_M20KhNUa8KMA5DquZ7e1rw_iWNzUpxC';

export class ErroNuvem extends Error {}

const MSG: Record<string, string> = {
  login_invalido: 'Usuário ou senha errados.',
  bloqueada: 'Muitas tentativas. Espere 15 minutos.',
  usuario_existe: 'Esse usuário já existe. Escolha outro.',
  usuario_invalido: 'Use de 3 a 24 caracteres: letra sem acento, número, ponto ou _.',
  senha_curta: 'A senha precisa de pelo menos 6 caracteres.',
  muitas_contas: 'Muitas contas criadas agora. Tente mais tarde.',
  sessao_invalida: 'Sua sessão expirou. Entre de novo.',
  codigo_errado: 'Não achei essa sala. Confira as três palavras, na ordem.',
  versao_diferente: 'Os dois celulares precisam da mesma versão do Verbo.',
  muitas_tentativas: 'Muitas tentativas seguidas. Espere uma hora.',
  sem_dupla: 'Joguem uma vez pelas três palavras. Depois dá pra chamar direto.',
  sala_fechou: 'A sala fechou.',
  PGRST202: 'O duelo ainda não está ligado no servidor.',
};

const FALHOU = 'Não deu pra falar com o servidor. Tente de novo.';
/** `limite`: quanto esperar o servidor, em ms. */
async function rpc<T>(nome: string, corpo: object, limite = 12000): Promise<T> {
  const corta = new AbortController(), t = setTimeout(() => corta.abort(), limite);
  let r: Response, txt: string, dado: any;
  try {
    r = await fetch(URL_BASE + nome, { method: 'POST', headers: { apikey: CHAVE, 'Content-Type': 'application/json' }, body: JSON.stringify(corpo), signal: corta.signal });
    txt = await r.text();
  } catch {
    throw new ErroNuvem(corta.signal.aborted ? 'O servidor demorou demais pra responder. Tente de novo.' : 'Sem conexão com a internet.');
  } finally { clearTimeout(t); }
  try { dado = txt ? JSON.parse(txt) : null; } catch { throw new ErroNuvem(FALHOU); }
  if (!r.ok) {
    const cod = dado?.code === 'PGRST202' ? dado.code : String(dado?.message ?? '');
    const e = new ErroNuvem(MSG[cod] ?? FALHOU);
    (e as any).codigo = cod;
    throw e;
  }
  if (dado && dado.erro) { const e = new ErroNuvem(MSG[dado.erro] ?? FALHOU); (e as any).codigo = dado.erro; throw e; }
  return dado as T;
}

export type Sessao = { token: string; usuario: string; nome: string };
export const criarConta = (usuario: string, senha: string, nome: string) => rpc<Sessao>('vb_criar_conta', { p_usuario: usuario, p_senha: senha, p_nome: nome });
export const entrar = (usuario: string, senha: string) => rpc<Sessao>('vb_entrar', { p_usuario: usuario, p_senha: senha });
export const sair = (token: string) => rpc<null>('vb_sair', { p_token: token }).catch(() => null);
export const carregar = (token: string) => rpc<{ estado: any; versao: number; nome: string; usuario: string }>('vb_carregar', { p_token: token }, 30000);
export const salvar = (token: string, estado: object, versao: number) => rpc<{ ok: boolean; versao: number; estado?: any }>('vb_salvar', { p_token: token, p_estado: estado, p_versao: versao }, 30000);
export const trocarSenha = (token: string, atual: string, nova: string) => rpc<null>('vb_trocar_senha', { p_token: token, p_atual: atual, p_nova: nova });

// ---- duelo ao vivo
export type Pessoa = { nome: string; usuario: string };
/** A sala como o servidor vê agora: respostas dos dois (1 certa, 0 errada) e o relógio dele, em ms. */
export type Sala = { id: string; codigo: string | null; semente: number; ate: number; agora: number; comeca: number | null; meu: number[]; dele: number[]; sumiu: number | null; outro: Pessoa | null };
export const dueloInicio = (token: string) => rpc<{ parceiros: Pessoa[]; convite: Pessoa | null }>('vb_duelo_inicio', { p_token: token });
export const dueloCriar = (token: string, ate: number, versao: string) => rpc<Sala>('vb_duelo_criar', { p_token: token, p_ate: ate, p_versao: versao });
export const dueloEntrar = (token: string, codigo: string, ate: number, versao: string) => rpc<Sala>('vb_duelo_entrar', { p_token: token, p_codigo: codigo, p_ate: ate, p_versao: versao });
export const dueloChamar = (token: string, usuario: string, ate: number, versao: string) => rpc<Sala>('vb_duelo_chamar', { p_token: token, p_usuario: usuario, p_ate: ate, p_versao: versao });
export const dueloPasso = (token: string, id: string, jogo: number[]) => rpc<Sala>('vb_duelo_passo', { p_token: token, p_id: id, p_jogo: jogo });
export const dueloSair = (token: string, id: string) => rpc<null>('vb_duelo_sair', { p_token: token, p_id: id }).catch(() => null);
export const dueloEsquecer = (token: string, usuario: string) => rpc<null>('vb_duelo_esquecer', { p_token: token, p_usuario: usuario });

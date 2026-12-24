// Conversa com o Supabase do Verbo só pelas funções vb_* (contas com usuário e senha, sem e-mail).
const URL_BASE = 'https://pdhlkfybdfiyaecvgyjh.supabase.co/rest/v1/rpc/';
const CHAVE = 'sb_publishable_M20KhNUa8KMA5DquZ7e1rw_iWNzUpxC';

export class ErroNuvem extends Error {}

const MSG: Record<string, string> = {
  login_invalido: 'Usuário ou senha errados.',
  bloqueada: 'Muitas tentativas. Espere 15 minutos.',
  usuario_existe: 'Esse usuário já existe. Escolha outro.',
  usuario_invalido: 'Use de 3 a 24 letras sem acento, números, ponto ou _.',
  senha_curta: 'A senha precisa de pelo menos 6 caracteres.',
  muitas_contas: 'Muitas contas criadas agora. Tente mais tarde.',
  sessao_invalida: 'Sua sessão expirou. Entre de novo.',
};

async function rpc<T>(nome: string, corpo: object): Promise<T> {
  let r: Response;
  try {
    r = await fetch(URL_BASE + nome, { method: 'POST', headers: { apikey: CHAVE, 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
  } catch {
    throw new ErroNuvem('Sem conexão com a internet.');
  }
  const txt = await r.text();
  const dado = txt ? JSON.parse(txt) : null;
  if (!r.ok) {
    const cod = String(dado?.message ?? '');
    const e = new ErroNuvem(MSG[cod] ?? 'Não deu para falar com o servidor.');
    (e as any).codigo = cod;
    throw e;
  }
  if (dado && dado.erro) { const e = new ErroNuvem(MSG[dado.erro] ?? 'Erro.'); (e as any).codigo = dado.erro; throw e; }
  return dado as T;
}

export type Sessao = { token: string; usuario: string; nome: string };
export const criarConta = (usuario: string, senha: string, nome: string) => rpc<Sessao>('vb_criar_conta', { p_usuario: usuario, p_senha: senha, p_nome: nome });
export const entrar = (usuario: string, senha: string) => rpc<Sessao>('vb_entrar', { p_usuario: usuario, p_senha: senha });
export const sair = (token: string) => rpc<null>('vb_sair', { p_token: token }).catch(() => null);
export const carregar = (token: string) => rpc<{ estado: any; versao: number; nome: string; usuario: string }>('vb_carregar', { p_token: token });
export const salvar = (token: string, estado: object, versao: number) => rpc<{ ok: boolean; versao: number; estado?: any }>('vb_salvar', { p_token: token, p_estado: estado, p_versao: versao });
export const trocarSenha = (token: string, atual: string, nova: string) => rpc<null>('vb_trocar_senha', { p_token: token, p_atual: atual, p_nova: nova });

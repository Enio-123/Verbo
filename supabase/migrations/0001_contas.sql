-- Verbo: contas com usuário e senha (sem e-mail) e progresso na nuvem.
-- Tabelas no schema "verbo" (não exposto pela API). O app só fala com as funções public.vb_*.
create extension if not exists pgcrypto with schema extensions;
create schema if not exists verbo;
revoke all on schema verbo from public, anon, authenticated;

create table verbo.contas (
  id uuid primary key default gen_random_uuid(),
  usuario text not null unique check (usuario ~ '^[a-z0-9_.]{3,24}$'),
  nome text not null check (char_length(nome) between 1 and 40),
  senha_hash text not null,
  criada_em timestamptz not null default now(),
  falhas int not null default 0,
  bloqueada_ate timestamptz
);
create table verbo.sessoes (
  token_hash text primary key,
  conta uuid not null references verbo.contas(id) on delete cascade,
  criada_em timestamptz not null default now(),
  usada_em timestamptz not null default now()
);
create index on verbo.sessoes (conta);
create table verbo.progresso (
  conta uuid primary key references verbo.contas(id) on delete cascade,
  estado jsonb not null default '{}'::jsonb check (pg_column_size(estado) < 3000000),
  versao int not null default 0,
  atualizado_em timestamptz not null default now()
);
alter table verbo.contas enable row level security;
alter table verbo.sessoes enable row level security;
alter table verbo.progresso enable row level security;

-- Cria sessão e devolve o token (só o hash fica guardado).
create or replace function verbo._nova_sessao(p_conta uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare t text := encode(extensions.gen_random_bytes(32), 'hex');
begin
  insert into verbo.sessoes(token_hash, conta) values (encode(extensions.digest(t, 'sha256'), 'hex'), p_conta);
  delete from verbo.sessoes where conta = p_conta and token_hash not in (
    select token_hash from verbo.sessoes where conta = p_conta order by usada_em desc limit 10);
  return t;
end $$;

create or replace function verbo._conta_do_token(p_token text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare c uuid;
begin
  update verbo.sessoes set usada_em = now()
   where token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex')
     and usada_em > now() - interval '365 days'
  returning conta into c;
  if c is null then raise exception 'sessao_invalida' using errcode = 'P0001'; end if;
  return c;
end $$;

create or replace function public.vb_criar_conta(p_usuario text, p_senha text, p_nome text) returns json
language plpgsql security definer set search_path = '' as $$
declare u text := lower(trim(p_usuario)); c uuid;
begin
  if char_length(coalesce(p_senha, '')) < 6 then raise exception 'senha_curta' using errcode = 'P0001'; end if;
  if u !~ '^[a-z0-9_.]{3,24}$' then raise exception 'usuario_invalido' using errcode = 'P0001'; end if;
  if (select count(*) from verbo.contas where criada_em > now() - interval '1 hour') >= 20 then
    raise exception 'muitas_contas' using errcode = 'P0001'; end if;
  if exists (select 1 from verbo.contas where usuario = u) then raise exception 'usuario_existe' using errcode = 'P0001'; end if;
  insert into verbo.contas(usuario, nome, senha_hash)
    values (u, left(trim(coalesce(nullif(trim(p_nome), ''), u)), 40), extensions.crypt(p_senha, extensions.gen_salt('bf', 10)))
    returning id into c;
  insert into verbo.progresso(conta) values (c);
  return json_build_object('token', verbo._nova_sessao(c), 'usuario', u, 'nome', (select nome from verbo.contas where id = c));
end $$;

create or replace function public.vb_entrar(p_usuario text, p_senha text) returns json
language plpgsql security definer set search_path = '' as $$
declare r verbo.contas;
begin
  select * into r from verbo.contas where usuario = lower(trim(p_usuario));
  -- Erros de login voltam como json (sem exceção) para a contagem de falhas não ser desfeita.
  if r.id is null then return json_build_object('erro', 'login_invalido'); end if;
  if r.bloqueada_ate is not null and r.bloqueada_ate > now() then return json_build_object('erro', 'bloqueada'); end if;
  if r.senha_hash <> extensions.crypt(coalesce(p_senha, ''), r.senha_hash) then
    update verbo.contas set
      bloqueada_ate = case when falhas + 1 >= 10 then now() + interval '15 minutes' else null end,
      falhas = case when falhas + 1 >= 10 then 0 else falhas + 1 end
     where id = r.id;
    return json_build_object('erro', 'login_invalido');
  end if;
  update verbo.contas set falhas = 0, bloqueada_ate = null where id = r.id;
  return json_build_object('token', verbo._nova_sessao(r.id), 'usuario', r.usuario, 'nome', r.nome);
end $$;

create or replace function public.vb_sair(p_token text) returns void
language sql security definer set search_path = '' as $$
  delete from verbo.sessoes where token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex');
$$;

create or replace function public.vb_carregar(p_token text) returns json
language plpgsql security definer set search_path = '' as $$
declare c uuid := verbo._conta_do_token(p_token); p verbo.progresso;
begin
  select * into p from verbo.progresso where conta = c;
  return json_build_object('estado', p.estado, 'versao', p.versao, 'nome', (select nome from verbo.contas where id = c), 'usuario', (select usuario from verbo.contas where id = c));
end $$;

-- Salva só se a versão base for a atual; senão devolve o que está na nuvem para mesclar.
create or replace function public.vb_salvar(p_token text, p_estado jsonb, p_versao int) returns json
language plpgsql security definer set search_path = '' as $$
declare c uuid := verbo._conta_do_token(p_token); p verbo.progresso;
begin
  update verbo.progresso set estado = p_estado, versao = versao + 1, atualizado_em = now()
   where conta = c and versao = p_versao returning * into p;
  if p.conta is null then
    select * into p from verbo.progresso where conta = c;
    return json_build_object('ok', false, 'estado', p.estado, 'versao', p.versao);
  end if;
  return json_build_object('ok', true, 'versao', p.versao);
end $$;

create or replace function public.vb_trocar_senha(p_token text, p_atual text, p_nova text) returns void
language plpgsql security definer set search_path = '' as $$
declare c uuid := verbo._conta_do_token(p_token); r verbo.contas;
begin
  select * into r from verbo.contas where id = c;
  if r.senha_hash <> extensions.crypt(coalesce(p_atual, ''), r.senha_hash) then raise exception 'login_invalido' using errcode = 'P0001'; end if;
  if char_length(coalesce(p_nova, '')) < 6 then raise exception 'senha_curta' using errcode = 'P0001'; end if;
  update verbo.contas set senha_hash = extensions.crypt(p_nova, extensions.gen_salt('bf', 10)) where id = c;
  delete from verbo.sessoes where conta = c and token_hash <> encode(extensions.digest(p_token, 'sha256'), 'hex');
end $$;

revoke all on all functions in schema verbo from public, anon, authenticated;
revoke all on function public.vb_criar_conta(text, text, text), public.vb_entrar(text, text), public.vb_sair(text),
  public.vb_carregar(text), public.vb_salvar(text, jsonb, int), public.vb_trocar_senha(text, text, text) from public;
grant execute on function public.vb_criar_conta(text, text, text), public.vb_entrar(text, text), public.vb_sair(text),
  public.vb_carregar(text), public.vb_salvar(text, jsonb, int), public.vb_trocar_senha(text, text, text) to anon, authenticated;

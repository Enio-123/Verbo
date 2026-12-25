-- Verbo: duelo ao vivo de um minuto entre duas contas.
-- Os dois se acham por um código de três palavras ditas em voz alta. Quem já jogou junto pode se chamar sem código.
-- Nada de ranking nem de histórico: a sala some depois de uma hora.
create table verbo.duelos (
  id uuid primary key default gen_random_uuid(),
  codigo text,                                                  -- só enquanto espera alguém
  para uuid references verbo.contas(id) on delete cascade,      -- convite direto pra quem já jogou junto
  a uuid not null references verbo.contas(id) on delete cascade,
  b uuid references verbo.contas(id) on delete cascade,
  versao text not null check (char_length(versao) between 1 and 40),
  semente int not null default (floor(random() * 1000000000))::int,
  ate_a int not null check (ate_a between 0 and 1000),
  ate_b int check (ate_b between 0 and 1000),
  criado_em timestamptz not null default now(),
  comeca_em timestamptz,
  jogo_a jsonb not null default '[]'::jsonb,
  jogo_b jsonb not null default '[]'::jsonb,
  visto_a timestamptz not null default now(),
  visto_b timestamptz,
  check (a <> b)
);
create unique index duelos_codigo on verbo.duelos (codigo) where codigo is not null and b is null;
create index on verbo.duelos (a);
create index on verbo.duelos (b);
create index on verbo.duelos (para);
create table verbo.duplas (
  a uuid not null references verbo.contas(id) on delete cascade,
  b uuid not null references verbo.contas(id) on delete cascade,
  em timestamptz not null default now(),
  primary key (a, b), check (a < b)
);
create index on verbo.duplas (b);
create table verbo.duelo_erros (
  conta uuid not null references verbo.contas(id) on delete cascade,
  em timestamptz not null default now()
);
create index on verbo.duelo_erros (conta, em);
alter table verbo.duelos enable row level security;
alter table verbo.duplas enable row level security;
alter table verbo.duelo_erros enable row level security;

-- O que cada um enxerga da sala: a própria jogada, a do outro e o relógio do servidor.
create or replace function verbo._duelo_json(d verbo.duelos, eu uuid) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'id', d.id, 'codigo', d.codigo, 'semente', d.semente, 'ate', least(d.ate_a, coalesce(d.ate_b, d.ate_a)),
    'agora', floor(extract(epoch from clock_timestamp()) * 1000), 'comeca', floor(extract(epoch from d.comeca_em) * 1000),
    'meu', case when d.a = eu then d.jogo_a else d.jogo_b end,
    'dele', case when d.a = eu then d.jogo_b else d.jogo_a end,
    'sumiu', case when d.b is null then null else floor(extract(epoch from clock_timestamp() - (case when d.a = eu then d.visto_b else d.visto_a end)) * 1000) end,
    'outro', (select json_build_object('nome', c.nome, 'usuario', c.usuario) from verbo.contas c
              where c.id = case when d.a = eu then coalesce(d.b, d.para) else d.a end));
$$;

create or replace function verbo._duelo_limpar(eu uuid) returns void
language sql security definer set search_path = '' as $$
  delete from verbo.duelos where criado_em < now() - interval '1 hour' or (a = eu and b is null);
  delete from verbo.duelo_erros where em < now() - interval '1 hour';
$$;

-- Entra numa sala que está esperando. Devolve nulo se alguém entrou antes.
create or replace function verbo._duelo_entrar(p_id uuid, eu uuid, p_ate int) returns verbo.duelos
language plpgsql security definer set search_path = '' as $$
declare d verbo.duelos;
begin
  update verbo.duelos set b = eu, ate_b = p_ate, visto_b = now(), codigo = null, comeca_em = clock_timestamp() + interval '5 seconds'
   where id = p_id and b is null and a <> eu returning * into d;
  if d.id is not null then
    delete from verbo.duelos where a = eu and b is null;
    insert into verbo.duplas(a, b) values (least(d.a, d.b), greatest(d.a, d.b)) on conflict (a, b) do update set em = now();
  end if;
  return d;
end $$;

-- Quem já jogou com você e se alguém está chamando agora.
create or replace function public.vb_duelo_inicio(p_token text) returns json
language plpgsql security definer set search_path = '' as $$
declare eu uuid := verbo._conta_do_token(p_token);
begin
  return json_build_object(
    'parceiros', coalesce((select json_agg(json_build_object('nome', c.nome, 'usuario', c.usuario) order by p.em desc)
      from verbo.duplas p join verbo.contas c on c.id = case when p.a = eu then p.b else p.a end where p.a = eu or p.b = eu), '[]'::json),
    'convite', (select json_build_object('nome', c.nome, 'usuario', c.usuario)
      from verbo.duelos d join verbo.contas c on c.id = d.a
      where d.para = eu and d.b is null and d.visto_a > now() - interval '8 seconds' order by d.criado_em desc limit 1));
end $$;

-- Abre uma sala com três palavras de uma grade de dezesseis (0 a 15).
create or replace function public.vb_duelo_criar(p_token text, p_ate int, p_versao text) returns json
language plpgsql security definer set search_path = '' as $$
declare eu uuid := verbo._conta_do_token(p_token); d verbo.duelos; c text;
begin
  perform verbo._duelo_limpar(eu);
  for i in 1..30 loop
    select string_agg(n::text, '-') into c from (select n from generate_series(0, 15) n order by random() limit 3) x;
    begin
      insert into verbo.duelos(codigo, a, ate_a, versao) values (c, eu, p_ate, p_versao) returning * into d;
      return verbo._duelo_json(d, eu);
    exception when unique_violation then null;
    end;
  end loop;
  raise exception 'sem_sala' using errcode = 'P0001';
end $$;

-- Erros voltam como json (sem exceção) para a contagem de tentativas não ser desfeita.
create or replace function public.vb_duelo_entrar(p_token text, p_codigo text, p_ate int, p_versao text) returns json
language plpgsql security definer set search_path = '' as $$
declare eu uuid := verbo._conta_do_token(p_token); d verbo.duelos;
begin
  if (select count(*) from verbo.duelo_erros where conta = eu and em > now() - interval '1 hour') >= 20 then return json_build_object('erro', 'muitas_tentativas'); end if;
  select * into d from verbo.duelos where codigo = p_codigo and b is null and a <> eu and visto_a > now() - interval '12 seconds';
  if d.id is null then
    insert into verbo.duelo_erros(conta) values (eu);
    return json_build_object('erro', 'codigo_errado');
  end if;
  if d.versao <> p_versao then return json_build_object('erro', 'versao_diferente'); end if;
  d := verbo._duelo_entrar(d.id, eu, p_ate);
  if d.id is null then return json_build_object('erro', 'codigo_errado'); end if;
  return verbo._duelo_json(d, eu);
end $$;

-- Chama quem já jogou com você. Se a pessoa também está chamando, os dois caem na mesma sala.
create or replace function public.vb_duelo_chamar(p_token text, p_usuario text, p_ate int, p_versao text) returns json
language plpgsql security definer set search_path = '' as $$
declare eu uuid := verbo._conta_do_token(p_token); ela uuid; d verbo.duelos;
begin
  select c.id into ela from verbo.contas c join verbo.duplas p on p.a = least(c.id, eu) and p.b = greatest(c.id, eu) where c.usuario = lower(trim(p_usuario)) and c.id <> eu;
  if ela is null then return json_build_object('erro', 'sem_dupla'); end if;
  -- os dois tocando no mesmo instante: um espera o outro terminar
  perform pg_advisory_xact_lock(hashtextextended(least(eu, ela)::text || greatest(eu, ela)::text, 0));
  select * into d from verbo.duelos where a = ela and para = eu and b is null and visto_a > now() - interval '8 seconds' order by criado_em desc limit 1;
  if d.id is not null then
    if d.versao <> p_versao then return json_build_object('erro', 'versao_diferente'); end if;
    d := verbo._duelo_entrar(d.id, eu, p_ate);
    if d.id is not null then return verbo._duelo_json(d, eu); end if;
  end if;
  perform verbo._duelo_limpar(eu);
  insert into verbo.duelos(para, a, ate_a, versao) values (ela, eu, p_ate, p_versao) returning * into d;
  return verbo._duelo_json(d, eu);
end $$;

-- A cada segundo: manda as próprias respostas (1 certa, 0 errada) e recebe as do outro.
create or replace function public.vb_duelo_passo(p_token text, p_id uuid, p_jogo jsonb) returns json
language plpgsql security definer set search_path = '' as $$
declare eu uuid := verbo._conta_do_token(p_token); d verbo.duelos; j jsonb := null;
begin
  if jsonb_typeof(p_jogo) = 'array' and jsonb_array_length(p_jogo) between 1 and 120 and p_jogo <@ '[0, 1]'::jsonb then j := p_jogo; end if;
  update verbo.duelos set
    jogo_a = case when a = eu and jsonb_array_length(coalesce(j, '[]'::jsonb)) > jsonb_array_length(jogo_a) and comeca_em > now() - interval '70 seconds' then j else jogo_a end,
    jogo_b = case when b = eu and jsonb_array_length(coalesce(j, '[]'::jsonb)) > jsonb_array_length(jogo_b) and comeca_em > now() - interval '70 seconds' then j else jogo_b end,
    visto_a = case when a = eu then now() else visto_a end,
    visto_b = case when b = eu then now() else visto_b end
   where id = p_id and (a = eu or b = eu) returning * into d;
  if d.id is null then return json_build_object('erro', 'sala_fechou'); end if;
  return verbo._duelo_json(d, eu);
end $$;

create or replace function public.vb_duelo_sair(p_token text, p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare eu uuid := verbo._conta_do_token(p_token);
begin
  delete from verbo.duelos where id = p_id and a = eu and b is null;
  update verbo.duelos set visto_a = case when a = eu then now() - interval '1 minute' else visto_a end, visto_b = case when b = eu then now() - interval '1 minute' else visto_b end
   where id = p_id and (a = eu or b = eu);
end $$;

create or replace function public.vb_duelo_esquecer(p_token text, p_usuario text) returns void
language plpgsql security definer set search_path = '' as $$
declare eu uuid := verbo._conta_do_token(p_token); ela uuid;
begin
  select id into ela from verbo.contas where usuario = lower(trim(p_usuario));
  delete from verbo.duplas where a = least(eu, ela) and b = greatest(eu, ela);
  delete from verbo.duelos where b is null and ((a = eu and para = ela) or (a = ela and para = eu));
end $$;

revoke all on all functions in schema verbo from public, anon, authenticated;
revoke all on function public.vb_duelo_inicio(text), public.vb_duelo_criar(text, int, text), public.vb_duelo_entrar(text, text, int, text), public.vb_duelo_chamar(text, text, int, text),
  public.vb_duelo_passo(text, uuid, jsonb), public.vb_duelo_sair(text, uuid), public.vb_duelo_esquecer(text, text) from public;
grant execute on function public.vb_duelo_inicio(text), public.vb_duelo_criar(text, int, text), public.vb_duelo_entrar(text, text, int, text), public.vb_duelo_chamar(text, text, int, text),
  public.vb_duelo_passo(text, uuid, jsonb), public.vb_duelo_sair(text, uuid), public.vb_duelo_esquecer(text, text) to anon, authenticated;

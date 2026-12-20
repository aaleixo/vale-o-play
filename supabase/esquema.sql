-- Será que vale o play? Esquema proposto para guardar as fichas no Supabase (Postgres)
-- Rodado no projeto do Supabase (São Paulo) em 20/12/2026.
-- Decisão da Ale (20/12): as fichas saem dos arquivos do repositório e o Supabase
-- passa a ser a fonte da verdade. Edição: só a Ale agora; moderadores no futuro.
-- Espelha guia/schema/titulo.schema.json e as regras de scripts/validar.mjs
-- (conferido contra o main do GitHub em 20/12/2026: igual à cópia de 18/12),
-- mais o status 'novo' para obras identificadas e ainda não pesquisadas.
-- A nota NÃO é guardada: continua calculada por perfil, como hoje.

-- ---------------------------------------------------------------
-- Taxonomia: a lista fechada de tags (hoje guia/taxonomia.yaml)
-- ---------------------------------------------------------------
create table categorias (
  id    text primary key,              -- ex.: 'temas_e_ritmo'
  nome  text not null,
  ordem int  not null default 0
);

-- Escala de intensidade e faixas de nota (também em taxonomia.yaml)
create table escala (
  valor     int primary key check (valor between 0 and 3),
  nome      text not null,
  descricao text not null
);
create table veredictos (
  id     text primary key,               -- 'vale', 'ressalvas', 'pense', 'pular'
  minimo int  not null unique check (minimo between 0 and 100),
  nome   text not null
);

create table tags (
  id         text primary key,          -- ex.: 'beijo_mesmo_sexo'
  categoria  text not null references categorias(id),
  nome       text not null,
  definicao  text not null,             -- tag nova só entra com definição escrita
  polaridade text not null check (polaridade in ('preocupacao', 'positivo'))
);

-- ---------------------------------------------------------------
-- Obras e fichas (hoje guia/titulos/*.yaml). Uma linha por ficha.
-- ---------------------------------------------------------------
create type tipo_obra   as enum ('filme', 'serie');
-- novo: obra identificada, nada pesquisado ainda (não aparece no site)
-- compilado: reunida de fontes públicas, ninguém do projeto assistiu
-- assistido: uma pessoa do projeto assistiu (antes chamado 'rascunho', renomeado pela Ale em 20/12)
-- verificado: segunda conferência por outra pessoa
create type status_ficha as enum ('novo', 'compilado', 'assistido', 'verificado');

create table obras (
  id              text primary key check (id ~ '^[0-9]{4}-[a-z0-9]+(-[a-z0-9]+)*$'),
  exemplo         boolean not null default false,   -- ficha fictícia de demonstração
  titulo_br       text not null check (titulo_br <> ''),
  titulo_original text not null check (titulo_original <> ''),
  tipo            tipo_obra not null,
  ano             int  not null check (ano between 1900 and 2100),
  wikidata_id     text check (wikidata_id ~ '^Q[0-9]+$'),
  tmdb_id         int  unique check (tmdb_id >= 1),
  tmdb_poster     text check (tmdb_poster ~ '^/[A-Za-z0-9_-]+\.(jpg|png)$'),
  sinopse         text check (char_length(sinopse) between 20 and 500),
  direcao         text[] check (cardinality(direcao) <= 4),
  criacao         text[] check (cardinality(criacao) <= 4),
  elenco          text[] check (cardinality(elenco)  <= 8),
  generos         text[] check (cardinality(generos) <= 4),
  pais            text[] check (cardinality(pais)    <= 4),
  duracao_min     int  check (duracao_min between 1 and 600),
  temporadas      int  check (temporadas >= 1),
  classind        text not null default 'a confirmar'
                  check (classind in ('L','6','10','12','14','16','18','a confirmar')),
  escopo          text check (escopo <> ''),
  avaliado_por    text check (avaliado_por <> ''),
  avaliado_em     date,
  status          status_ficha not null,
  qualidade_nota   int  check (qualidade_nota between 1 and 5),
  qualidade_resumo text,
  conversa        text[],
  nota_pendente   boolean not null default false,
  criado_em       timestamptz not null default now(),
  atualizado_em   timestamptz not null default now(),

  -- Regras do validador que cabem numa linha só:
  constraint qualidade_completa
    check ((qualidade_nota is null) = (qualidade_resumo is null)),
  constraint avaliacao_preenchida check (
    status = 'novo'
    or (escopo is not null and avaliado_por is not null and avaliado_em is not null)
  ),
  constraint novo_sem_qualidade check (
    status <> 'novo' or (qualidade_nota is null and not nota_pendente)
  ),
  constraint compilado_regras check (
    status <> 'compilado'
    or (sinopse is not null and not exemplo and qualidade_nota is null)
  ),
  constraint assistido_tem_qualidade check (
    status in ('novo', 'compilado') or qualidade_nota is not null
  ),
  constraint nota_pendente_so_compilado check (
    not nota_pendente or status = 'compilado'
  )
);

-- Fontes públicas da ficha (lista `fontes`)
create table fontes (
  obra_id text not null references obras(id) on delete cascade,
  url     text not null check (url ~ '^https://'),
  primary key (obra_id, url)
);

-- Tag aplicada a uma obra, com intensidade
create table obra_tags (
  obra_id     text not null references obras(id) on delete cascade,
  tag_id      text not null references tags(id),      -- só tags da taxonomia
  intensidade int  not null check (intensidade between 1 and 3),
  primary key (obra_id, tag_id)
);

-- Evidências de cada tag (minuto/episódio, ou trecho da fonte)
create table evidencias (
  id        bigint generated always as identity primary key,
  obra_id   text not null,
  tag_id    text not null,
  onde      text not null check (onde <> ''),
  descricao text not null check (descricao <> ''),
  fonte_url text,
  foreign key (obra_id, tag_id) references obra_tags(obra_id, tag_id) on delete cascade,
  -- a fonte da evidência precisa estar na lista de fontes da mesma obra
  foreign key (obra_id, fonte_url) references fontes(obra_id, url)
);

-- ---------------------------------------------------------------
-- Regras que envolvem mais de uma tabela (gatilhos no fim da transação)
--  * toda tag tem ao menos uma evidência
--  * compilado: fontes >= 1 e toda evidência tem fonte
--  * com nota_pendente não há tags; sem tags precisa de nota_pendente
-- ---------------------------------------------------------------
create or replace function conferir_ficha(p_obra text) returns void
language plpgsql as $$
declare o obras%rowtype; n_tags int; n_fontes int;
begin
  select * into o from obras where id = p_obra;
  if not found then return; end if;
  select count(*) into n_tags   from obra_tags where obra_id = p_obra;
  select count(*) into n_fontes from fontes    where obra_id = p_obra;

  if o.status = 'novo' then
    if n_tags > 0 then
      raise exception '%: obra nova ainda não pode ter tags', p_obra; end if;
    return;
  end if;

  if o.nota_pendente and n_tags > 0 then
    raise exception '%: ficha com nota_pendente não pode ter tags', p_obra; end if;
  if not o.nota_pendente and n_tags = 0 then
    raise exception '%: ficha sem tags precisa de nota_pendente', p_obra; end if;
  if exists (select 1 from obra_tags t where t.obra_id = p_obra
             and not exists (select 1 from evidencias e
                             where e.obra_id = t.obra_id and e.tag_id = t.tag_id)) then
    raise exception '%: toda tag precisa de ao menos uma evidência', p_obra; end if;
  if o.status = 'compilado' then
    if n_fontes = 0 then
      raise exception '%: ficha compilada precisa de fontes', p_obra; end if;
    if exists (select 1 from evidencias where obra_id = p_obra and fonte_url is null) then
      raise exception '%: em ficha compilada toda evidência precisa de fonte', p_obra; end if;
  end if;
end $$;

create or replace function gatilho_conferir() returns trigger
language plpgsql as $$
begin
  perform conferir_ficha(coalesce(new.obra_id, old.obra_id));
  return null;
end $$;

create or replace function gatilho_conferir_obra() returns trigger
language plpgsql as $$
begin
  new.atualizado_em := now();
  return new;
end $$;

create trigger obras_atualizado before update on obras
  for each row execute function gatilho_conferir_obra();

create or replace function gatilho_conferir_obra_fim() returns trigger
language plpgsql as $$
begin perform conferir_ficha(new.id); return null; end $$;

create constraint trigger obras_conferir after insert or update on obras
  deferrable initially deferred for each row execute function gatilho_conferir_obra_fim();
create constraint trigger obra_tags_conferir after insert or update or delete on obra_tags
  deferrable initially deferred for each row execute function gatilho_conferir();
create constraint trigger evidencias_conferir after insert or update or delete on evidencias
  deferrable initially deferred for each row execute function gatilho_conferir();
create constraint trigger fontes_conferir after insert or update or delete on fontes
  deferrable initially deferred for each row execute function gatilho_conferir();

-- ---------------------------------------------------------------
-- Perfis (hoje guia/perfis/*.yaml). Opcional nesta primeira etapa.
-- ---------------------------------------------------------------
create table perfis (
  id      text primary key,              -- 'crianca-pequena', 'crianca', ...
  nome    text not null,
  publico text,                          -- ex.: '7 a 11 anos'
  ordem   int  not null default 0,
  k       numeric not null default 2
);
create table perfil_tags (
  perfil_id text not null references perfis(id) on delete cascade,
  tag_id    text not null references tags(id),
  peso      numeric,                     -- preocupação: entra em pesos
  bonus     numeric,                     -- positivo: entra em bonus
  bloqueada boolean not null default false,
  primary key (perfil_id, tag_id)
);

-- ---------------------------------------------------------------
-- Histórico de status: cada mudança fica registrada com quem e quando
-- ---------------------------------------------------------------
create table historico_status (
  id        bigint generated always as identity primary key,
  obra_id   text not null references obras(id) on delete cascade,
  de        status_ficha,
  para      status_ficha not null,
  por       uuid default auth.uid(),
  em        timestamptz not null default now()
);

create or replace function registrar_status() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into historico_status(obra_id, de, para)
    values (new.id, case when tg_op = 'UPDATE' then old.status end, new.status);
  end if;
  return null;
end $$;

create trigger obras_historico after insert or update of status on obras
  for each row execute function registrar_status();

-- ---------------------------------------------------------------
-- Quem edita: só a Ale agora (papel 'admin'); moderadores depois.
-- Cada pessoa entra pelo login do Supabase (Auth) e é cadastrada aqui.
-- ---------------------------------------------------------------
create table editores (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nome    text not null,
  papel   text not null check (papel in ('admin', 'moderador'))
);

create or replace function eh_editor() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from editores where user_id = auth.uid())
$$;

create or replace function eh_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from editores where user_id = auth.uid() and papel = 'admin')
$$;

-- ---------------------------------------------------------------
-- Acesso (Row Level Security). Público só lê fichas reais e já pesquisadas.
-- Editores leem e escrevem tudo; taxonomia, perfis e editores só a admin.
-- A chave de serviço nunca vai para o código do site.
-- ---------------------------------------------------------------
alter table escala      enable row level security;
alter table veredictos  enable row level security;
create policy leitura_publica on escala     for select using (true);
create policy leitura_publica on veredictos for select using (true);
create policy edicao on escala     for all to authenticated using (eh_admin()) with check (eh_admin());
create policy edicao on veredictos for all to authenticated using (eh_admin()) with check (eh_admin());
alter table categorias  enable row level security;
alter table tags        enable row level security;
alter table obras       enable row level security;
alter table fontes      enable row level security;
alter table obra_tags   enable row level security;
alter table evidencias  enable row level security;
alter table perfis      enable row level security;
alter table perfil_tags enable row level security;

create policy leitura_publica on categorias  for select using (true);
create policy leitura_publica on tags        for select using (true);
create policy leitura_publica on perfis      for select using (true);
create policy leitura_publica on perfil_tags for select using (true);
create policy leitura_publica on obras       for select
  using (not exemplo and status <> 'novo');
create policy leitura_publica on fontes      for select
  using (exists (select 1 from obras o where o.id = obra_id and not o.exemplo and o.status <> 'novo'));
create policy leitura_publica on obra_tags   for select
  using (exists (select 1 from obras o where o.id = obra_id and not o.exemplo and o.status <> 'novo'));
create policy leitura_publica on evidencias  for select
  using (exists (select 1 from obras o where o.id = obra_id and not o.exemplo and o.status <> 'novo'));

alter table historico_status enable row level security;
alter table editores         enable row level security;

-- editores: fichas
create policy edicao on obras      for all to authenticated using (eh_editor()) with check (eh_editor());
create policy edicao on fontes     for all to authenticated using (eh_editor()) with check (eh_editor());
create policy edicao on obra_tags  for all to authenticated using (eh_editor()) with check (eh_editor());
create policy edicao on evidencias for all to authenticated using (eh_editor()) with check (eh_editor());
create policy leitura_editor on historico_status for select to authenticated using (eh_editor());
-- só a admin: taxonomia (tag nova é decisão da Ale), perfis e lista de editores
create policy edicao on categorias  for all to authenticated using (eh_admin()) with check (eh_admin());
create policy edicao on tags        for all to authenticated using (eh_admin()) with check (eh_admin());
create policy edicao on perfis      for all to authenticated using (eh_admin()) with check (eh_admin());
create policy edicao on perfil_tags for all to authenticated using (eh_admin()) with check (eh_admin());
create policy edicao on editores    for all to authenticated using (eh_admin()) with check (eh_admin());

-- Permissões de tabela explícitas (o RLS acima é quem decide linha a linha)
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to authenticated;

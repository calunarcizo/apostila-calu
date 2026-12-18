-- Login com Google: lista de quem pode entrar na apostila.
-- Cole no Supabase (SQL Editor) e rode uma vez. Antes, troque SEU_EMAIL_AQUI pelo seu Gmail de docente.

create table if not exists public.docentes (
  email text primary key check (email = lower(email))
);

create table if not exists public.acessos (
  email     text primary key check (email = lower(email)),
  nome      text not null default '',
  ativo     boolean not null default true,
  criado_em timestamptz not null default now()
);

alter table public.docentes enable row level security;  -- sem regras: ninguém lê pela internet
alter table public.acessos  enable row level security;

create or replace function public.email_atual() returns text
language sql stable as $$ select lower(coalesce(auth.jwt() ->> 'email', '')) $$;

create or replace function public.sou_docente() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.docentes where email = public.email_atual() and public.email_atual() <> '')
$$;

-- Uma chamada só para o site saber se a pessoa logada pode entrar.
create or replace function public.minha_situacao() returns text
language sql stable security definer set search_path = public as $$
  select case
    when public.email_atual() = '' then 'sem_login'
    when public.sou_docente() then 'docente'
    when exists (select 1 from public.acessos where email = public.email_atual() and ativo) then 'estudante'
    when exists (select 1 from public.acessos where email = public.email_atual()) then 'pausado'
    else 'sem_acesso'
  end
$$;

revoke all on function public.sou_docente()    from public, anon;
revoke all on function public.minha_situacao() from public, anon;
grant execute on function public.sou_docente()    to authenticated;
grant execute on function public.minha_situacao() to authenticated;

-- Projetos novos do Supabase não dão acesso às tabelas automaticamente: as regras abaixo decidem quem faz o quê.
grant select, insert, update, delete on public.acessos to authenticated;
revoke all on public.acessos, public.docentes from anon;

drop policy if exists "ver acessos"      on public.acessos;
drop policy if exists "docente cadastra" on public.acessos;
drop policy if exists "docente altera"   on public.acessos;
drop policy if exists "docente apaga"    on public.acessos;
create policy "ver acessos"      on public.acessos for select to authenticated using (public.sou_docente() or email = public.email_atual());
create policy "docente cadastra" on public.acessos for insert to authenticated with check (public.sou_docente());
create policy "docente altera"   on public.acessos for update to authenticated using (public.sou_docente()) with check (public.sou_docente());
create policy "docente apaga"    on public.acessos for delete to authenticated using (public.sou_docente());

insert into public.docentes (email) values (lower('SEU_EMAIL_AQUI')) on conflict do nothing;

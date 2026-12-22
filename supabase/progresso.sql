-- Painel de progresso: respostas dos exercícios e notas por tema de cada estudante.
-- Rode uma vez no Supabase (SQL Editor), depois de supabase/acesso.sql. Pode rodar de novo sem perder dados.
-- Quem estuda só grava e lê o que é seu; só a conta docente lê tudo.
-- Remover a pessoa da lista de acesso apaga também o progresso dela (on delete cascade). Pausar não apaga.

create table if not exists public.respostas (
  id        uuid primary key,
  email     text not null default public.email_atual() references public.acessos (email) on delete cascade on update cascade,
  unidade   text not null check (length(unidade) <= 20),
  tema      text not null default '' check (length(tema) <= 40),
  exercicio text not null default '' check (length(exercicio) <= 160),
  item      text not null check (length(item) <= 40),
  pergunta  text not null default '' check (length(pergunta) <= 500),
  resposta  text not null default '' check (length(resposta) <= 500),
  certo     boolean not null,
  dica      text not null default '' check (length(dica) <= 600),
  feito_em  timestamptz not null default now()
);
create index if not exists respostas_email_data on public.respostas (email, feito_em desc);

create table if not exists public.progresso (
  email         text not null default public.email_atual() references public.acessos (email) on delete cascade on update cascade,
  aparelho      text not null check (length(aparelho) <= 40),
  chave         text not null check (length(chave) <= 80),
  dados         jsonb not null check (pg_column_size(dados) <= 20000),
  atualizado_em timestamptz not null default now(),
  primary key (email, aparelho, chave)
);

alter table public.respostas enable row level security;
alter table public.progresso enable row level security;
revoke all on public.respostas, public.progresso from anon, authenticated;
grant select, insert         on public.respostas to authenticated;
grant select, insert, update on public.progresso to authenticated;

-- Só grava quem está na lista de acesso e não está em pausa.
create or replace function public.posso_registrar() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.acessos where email = public.email_atual() and ativo)
$$;
revoke all on function public.posso_registrar() from public, anon;
grant execute on function public.posso_registrar() to authenticated;

drop policy if exists "ver respostas"    on public.respostas;
drop policy if exists "gravar respostas" on public.respostas;
drop policy if exists "ver progresso"    on public.progresso;
drop policy if exists "gravar progresso" on public.progresso;
drop policy if exists "mudar progresso"  on public.progresso;
create policy "ver respostas"    on public.respostas for select to authenticated using (public.sou_docente() or email = public.email_atual());
create policy "gravar respostas" on public.respostas for insert to authenticated with check (email = public.email_atual() and public.posso_registrar());
create policy "ver progresso"    on public.progresso for select to authenticated using (public.sou_docente() or email = public.email_atual());
create policy "gravar progresso" on public.progresso for insert to authenticated with check (email = public.email_atual() and public.posso_registrar());
create policy "mudar progresso"  on public.progresso for update to authenticated using (email = public.email_atual()) with check (email = public.email_atual() and public.posso_registrar());

-- Uma linha por estudante para a lista do painel (respeita as regras acima).
create or replace view public.resumo_estudantes with (security_invoker = true) as
  select email, count(*)::int as respostas, max(feito_em) as ultima from public.respostas group by email;
revoke all on public.resumo_estudantes from anon, authenticated;
grant select on public.resumo_estudantes to authenticated;

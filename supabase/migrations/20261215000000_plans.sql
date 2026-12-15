-- Plano anual de cada usuário: um documento JSON por pessoa, protegido por RLS.
-- A validação completa do conteúdo fica no app (zod); o banco garante o dono,
-- o formato (objeto) e um tamanho máximo.

create table public.plans (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null
    constraint plans_data_is_object check (jsonb_typeof(data) = 'object')
    constraint plans_data_max_size check (pg_column_size(data) < 262144),
  schema_version smallint not null
    constraint plans_schema_version_range check (schema_version between 1 and 100),
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

comment on table public.plans is 'Plano anual (onboarding e metas) de cada usuário, um documento por pessoa.';

-- O carimbo de atualização é do servidor, nunca do cliente; o dono não muda.
create function public.plans_before_write()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    if new.user_id is distinct from old.user_id then
      raise exception 'user_id não pode ser alterado';
    end if;
    new.created_at := old.created_at;
  else
    new.created_at := now();
  end if;
  new.updated_at := clock_timestamp();
  return new;
end;
$$;

create trigger plans_before_write
before insert or update on public.plans
for each row execute function public.plans_before_write();

-- Privilégios: anônimos não tocam na tabela; autenticados só leem, criam e atualizam.
revoke all on table public.plans from anon, authenticated, public;
grant select, insert, update on table public.plans to authenticated;
revoke execute on function public.plans_before_write() from anon, authenticated, public;

-- RLS: cada pessoa só enxerga e altera a própria linha.
alter table public.plans enable row level security;
alter table public.plans force row level security;

create policy "plans: dono lê"
on public.plans for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "plans: dono cria a própria linha"
on public.plans for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "plans: dono atualiza"
on public.plans for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

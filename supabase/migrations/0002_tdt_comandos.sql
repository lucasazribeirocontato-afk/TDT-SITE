create table if not exists public.tdt_comandos (
  id bigint generated always as identity primary key,
  comando jsonb not null,
  status text not null default 'pendente',
  erro text,
  criado_em timestamptz not null default now()
);
alter table public.tdt_comandos enable row level security;
revoke all on table public.tdt_comandos from anon, authenticated;
grant select, insert, update on table public.tdt_comandos to service_role;

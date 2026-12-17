create table if not exists public.tdt_panel_state (
  id integer primary key check (id = 1),
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.tdt_panel_state enable row level security;

-- O navegador nunca acessa esta tabela diretamente. A Pages Function usa a
-- SUPABASE_SERVICE_ROLE_KEY no servidor para ler/escrever os dados.
revoke all on table public.tdt_panel_state from anon, authenticated;

-- Opsbraze initial schema: pipelines, pipeline_runs, RLS and dashboard stats.
-- Run once in the Supabase SQL Editor, or with `supabase db push`.

create extension if not exists pgcrypto with schema extensions;

-- Tables ----------------------------------------------------------------------

create table public.pipelines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  description text,
  type text default 'lead_triage'
    check (type in ('lead_triage', 'support_triage', 'custom')),
  system_prompt text not null,
  destination_webhook_url text,
  api_key text unique not null
    default 'obz_' || encode(extensions.gen_random_bytes(24), 'hex'),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.pipeline_runs (
  id uuid primary key default gen_random_uuid(),
  pipeline_id uuid not null references public.pipelines (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  input_payload jsonb not null,
  ai_output jsonb,
  intent text,
  urgency text check (urgency in ('low', 'medium', 'high', 'critical')),
  sentiment text check (sentiment in ('positive', 'neutral', 'negative')),
  draft_reply text,
  webhook_status integer,
  latency_ms integer,
  status text not null check (status in ('success', 'failed')),
  error_message text,
  created_at timestamptz not null default now()
);

comment on column public.pipeline_runs.webhook_status is
  'HTTP status from the destination webhook. NULL: no destination was called. 0: called, but no HTTP response (timeout, DNS or connection error; see error_message).';

-- Indexes ---------------------------------------------------------------------

create index pipelines_user_id_idx on public.pipelines (user_id);
create index pipelines_api_key_idx on public.pipelines (api_key);
create index pipeline_runs_pipeline_id_created_at_idx
  on public.pipeline_runs (pipeline_id, created_at desc);
create index pipeline_runs_user_id_created_at_idx
  on public.pipeline_runs (user_id, created_at desc);

-- Row Level Security ----------------------------------------------------------

alter table public.pipelines enable row level security;
alter table public.pipeline_runs enable row level security;

create policy "Users can view their own pipelines"
  on public.pipelines for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own pipelines"
  on public.pipelines for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own pipelines"
  on public.pipelines for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own pipelines"
  on public.pipelines for delete to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can view their own runs"
  on public.pipeline_runs for select to authenticated
  using ((select auth.uid()) = user_id);

-- Runs must also point at a pipeline the user owns, otherwise a user could
-- attach rows to someone else's pipeline id.
create policy "Users can create runs on their own pipelines"
  on public.pipeline_runs for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.pipelines p
      where p.id = pipeline_id and p.user_id = (select auth.uid())
    )
  );

create policy "Users can update their own runs"
  on public.pipeline_runs for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.pipelines p
      where p.id = pipeline_id and p.user_id = (select auth.uid())
    )
  );

create policy "Users can delete their own runs"
  on public.pipeline_runs for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Data API privileges. Explicit, because newer Supabase projects do not grant
-- them automatically. Signed-out visitors get nothing.
revoke all on public.pipelines, public.pipeline_runs from anon;
grant select, insert, update, delete
  on public.pipelines, public.pipeline_runs to authenticated, service_role;

-- Dashboard stats -------------------------------------------------------------

-- Aggregated in Postgres because the Data API caps how many rows it returns.
-- SECURITY INVOKER keeps RLS in force, so callers only ever count their own runs.
create function public.dashboard_stats()
returns table (
  total_runs bigint,
  runs_this_month bigint,
  avg_latency_ms integer,
  urgent_runs bigint,
  webhooks_sent bigint,
  webhooks_delivered bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    count(*),
    count(*) filter (where created_at >= date_trunc('month', now())),
    round(avg(latency_ms) filter (where status = 'success'))::integer,
    count(*) filter (where urgency in ('high', 'critical')),
    count(*) filter (where webhook_status is not null),
    count(*) filter (where webhook_status between 200 and 299)
  from public.pipeline_runs
  where user_id = (select auth.uid());
$$;

revoke execute on function public.dashboard_stats() from public, anon;
grant execute on function public.dashboard_stats() to authenticated;

begin;

-- The versioned curriculum ships with the app. Each user's immutable events
-- describe reviews, lessons, assessments, sessions, notes and preferences.
create table public.study_events (
  user_id uuid not null references auth.users(id) on delete cascade,
  id uuid not null,
  kind text not null check (kind ~ '^[a-zA-Z][a-zA-Z0-9_-]{0,63}$'),
  event_key text not null check (length(event_key) between 1 and 512),
  happened_at timestamptz not null,
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  primary key (user_id, id)
);
create index study_events_history on public.study_events(user_id, kind, happened_at, id);
alter table public.study_events enable row level security;
revoke all on public.study_events from public, anon, authenticated;
grant select, insert on public.study_events to authenticated;
create policy study_events_read on public.study_events for select to authenticated
  using (user_id = (select auth.uid()));
create policy study_events_insert on public.study_events for insert to authenticated
  with check (user_id = (select auth.uid()));

-- Atomic daily budgets survive cold starts and concurrent Vercel requests.
-- UTC date boundaries keep each account's limit independent of its devices.
create table public.tutor_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  used_on date not null,
  calls integer not null check (calls between 1 and 30),
  last_call_at timestamptz not null,
  primary key (user_id, used_on)
);
alter table public.tutor_usage enable row level security;
revoke all on public.tutor_usage from public, anon, authenticated;
create function public.reserve_tutor_request() returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  moment timestamptz := clock_timestamp();
  reserved integer;
begin
  if actor is null then return false; end if;
  insert into public.tutor_usage (user_id,used_on,calls,last_call_at)
    values (actor, (moment at time zone 'UTC')::date, 1, moment)
    on conflict (user_id,used_on) do update
      set calls = public.tutor_usage.calls + 1, last_call_at = moment
      where public.tutor_usage.calls < 30
        and public.tutor_usage.last_call_at <= moment - interval '4 seconds'
    returning calls into reserved;
  return reserved is not null;
end;
$$;
revoke all on function public.reserve_tutor_request() from public, anon;
grant execute on function public.reserve_tutor_request() to authenticated;
commit;

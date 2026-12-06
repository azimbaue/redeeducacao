begin;
create table public.course_metrics (
  day date not null,
  event text not null check(event in ('whatsapp_click','course_view','course_interest')),
  course_slug text not null default '',
  total bigint not null check(total > 0),
  primary key(day,event,course_slug)
);
create table public.metric_windows (
  key text primary key,
  recorded_at timestamptz not null default now()
);
create index metric_windows_recorded on public.metric_windows(recorded_at);
alter table public.course_metrics enable row level security;
alter table public.metric_windows enable row level security;
revoke all on public.course_metrics, public.metric_windows from public, anon, authenticated;
grant select on public.course_metrics to authenticated;
create policy owner_metrics on public.course_metrics for select to authenticated using((select public.admin_role()) = 'owner');
create function public.record_course_metric(p_event text,p_course text,p_key text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_event not in ('whatsapp_click','course_view','course_interest') or p_key !~ '^[a-f0-9]{64}$' then
    raise exception 'Invalid metric';
  end if;
  if p_course <> '' and not exists(select 1 from public.courses where status='active' and slug=p_course) then return; end if;
  if p_event <> 'whatsapp_click' and p_course = '' then return; end if;
  insert into public.metric_windows(key) values(p_key) on conflict do nothing;
  if not found then return; end if;
  delete from public.metric_windows where recorded_at < now()-interval '1 day';
  insert into public.course_metrics(day,event,course_slug,total) values((now() at time zone 'America/Sao_Paulo')::date,p_event,p_course,1)
  on conflict(day,event,course_slug) do update set total=public.course_metrics.total+1;
end
$$;
revoke all on function public.record_course_metric(text,text,text) from public,anon,authenticated;
grant execute on function public.record_course_metric(text,text,text) to service_role;
create function public.metrics_summary() returns jsonb language sql stable set search_path = '' as $$
  with recent as (
    select event,course_slug,sum(total) as count from public.course_metrics
      where day >= (now() at time zone 'America/Sao_Paulo')::date - 29
      group by event,course_slug
  )
  select jsonb_build_object(
    'whatsapp',coalesce((select sum(count) from recent where event='whatsapp_click'),0),
    'views',coalesce((select jsonb_agg(entry) from (select course_slug,count from recent where event='course_view' order by count desc,course_slug limit 5) entry),'[]'),
    'interests',coalesce((select jsonb_agg(entry) from (select course_slug,count from recent where event='course_interest' order by count desc,course_slug limit 5) entry),'[]')
  )
$$;
revoke all on function public.metrics_summary() from public,anon;
grant execute on function public.metrics_summary() to authenticated;
commit;

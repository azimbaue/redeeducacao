begin;
create unique index one_manual_enrollment_per_lead on public.enrollments(lead_id) where checkout_reference is null;
create function public.save_lead_enrollment(p_lead uuid,p_status text) returns void
language plpgsql set search_path = '' as $$
declare target uuid;
begin
  if public.admin_role() is null or public.admin_role() not in ('owner','support') then raise exception 'Access denied'; end if;
  perform 1 from public.leads where id=p_lead for update;
  if not found then raise exception 'Unknown lead'; end if;
  select course_id into target from public.leads where id=p_lead;
  insert into public.enrollments(course_id,lead_id,status) values(target,p_lead,p_status)
  on conflict (lead_id) where checkout_reference is null do update set status=excluded.status;
  if p_status='complete' then update public.leads set status='enrolled' where id=p_lead; end if;
end
$$;
revoke all on function public.save_lead_enrollment(uuid,text) from public,anon;
grant execute on function public.save_lead_enrollment(uuid,text) to authenticated;
commit;

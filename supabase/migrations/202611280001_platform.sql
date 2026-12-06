begin;

create table public.categories (
  id uuid primary key default gen_random_uuid(), slug text unique not null check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null, active boolean not null default true, display_order integer not null default 0
);
create table public.courses (
  id uuid primary key default gen_random_uuid(), title text not null, slug text unique not null check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  short_description text, full_description text, objectives text, duration_minutes integer check(duration_minutes > 0),
  lesson_count integer check(lesson_count > 0), target_audience text, minimum_age integer check(minimum_age between 0 and 120),
  requires_guardian boolean not null default false,
  prerequisites text, tools text, language text, modality text not null default 'EAD' check(modality = 'EAD'), version text, image_url text,
  certificate_information text, price_cents integer check(price_cents >= 0),
  promotional_price_cents integer check(promotional_price_cents is null or (price_cents is not null and promotional_price_cents between 0 and price_cents)),
  enrollment_url text, is_featured boolean not null default false, display_order integer not null default 0,
  status text not null default 'review' check(status in ('review','active','inactive')),
  seo_title text, seo_description text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.course_categories (course_id uuid references public.courses on delete cascade, category_id uuid references public.categories on delete cascade, primary key(course_id,category_id));
create table public.course_modules (id uuid primary key default gen_random_uuid(), course_id uuid not null references public.courses on delete cascade, title text not null, description text, display_order integer not null default 0);
create table public.course_lessons (id uuid primary key default gen_random_uuid(), module_id uuid not null references public.course_modules on delete cascade, title text not null, display_order integer not null default 0);
create table public.private_course_sources (source text not null, external_code text not null, course_id uuid not null references public.courses on delete cascade, payload jsonb not null, updated_at timestamptz not null default now(), primary key(source,external_code));
create table public.leads (id uuid primary key default gen_random_uuid(), name text not null, telephone text not null, email text, course_id uuid references public.courses on delete set null, origin text not null default 'site', owner text, status text not null default 'new' check(status in ('new','in_service','proposal','enrolled','not_interested','waiting')), notes text, created_at timestamptz not null default now());
create table public.enrollments (id uuid primary key default gen_random_uuid(), course_id uuid references public.courses, lead_id uuid references public.leads on delete set null, status text not null default 'pending' check(status in ('pending','complete','cancelled')), checkout_reference text unique, created_at timestamptz not null default now());
create table public.promotions (id uuid primary key default gen_random_uuid(), title text not null, course_id uuid references public.courses on delete cascade, price_cents integer check(price_cents >= 0), starts_at timestamptz, ends_at timestamptz, active boolean not null default false, check(ends_at is null or starts_at is null or ends_at > starts_at));
create table public.testimonials (id uuid primary key default gen_random_uuid(), author text not null, quote text not null, published boolean not null default false, display_order integer not null default 0);
create table public.faqs (id uuid primary key default gen_random_uuid(), question text not null, answer text not null, published boolean not null default false, display_order integer not null default 0);
create table public.site_settings (key text primary key check(key in ('whatsapp','whatsapp_display','facebook_url','instagram_url','portal_url','checkout_url','payment_methods','legal_information','privacy_text','terms_text','logo_url','hero_url','institutional_text','seo_title','seo_description','ga_id','gtm_id','meta_id')), value text not null);
create table public.media_assets (id uuid primary key default gen_random_uuid(), path text unique not null, alt_text text, created_at timestamptz not null default now());
create table public.admin_profiles (user_id uuid primary key references auth.users on delete cascade, role text not null check(role in ('owner','editor','support')));
create table public.audit_logs (id bigint generated always as identity primary key, actor uuid, entity text not null, operation text not null, created_at timestamptz not null default now());
create table public.import_logs (id bigint generated always as identity primary key, actor uuid default auth.uid(), report jsonb not null, created_at timestamptz not null default now());
create table public.consent_records (id uuid primary key default gen_random_uuid(), lead_id uuid references public.leads on delete cascade, purpose text not null, policy_version text not null, created_at timestamptz not null default now());
create table public.lead_rate_limits (rate_key text primary key, window_start timestamptz not null, attempts integer not null);
create index courses_filters on public.courses(status, display_order, duration_minutes, version);
create index course_categories_category on public.course_categories(category_id);
create index course_modules_course on public.course_modules(course_id,display_order);
create index course_lessons_module on public.course_lessons(module_id,display_order);
create index sources_course on public.private_course_sources(course_id);
create index leads_course on public.leads(course_id);
create index enrollments_lead on public.enrollments(lead_id);
create index consent_lead on public.consent_records(lead_id);

alter table public.categories enable row level security;
revoke all on public.categories from public, anon, authenticated;
alter table public.courses enable row level security;
revoke all on public.courses from public, anon, authenticated;
alter table public.course_categories enable row level security;
revoke all on public.course_categories from public, anon, authenticated;
alter table public.course_modules enable row level security;
revoke all on public.course_modules from public, anon, authenticated;
alter table public.course_lessons enable row level security;
revoke all on public.course_lessons from public, anon, authenticated;
alter table public.private_course_sources enable row level security;
revoke all on public.private_course_sources from public, anon, authenticated;
alter table public.leads enable row level security;
revoke all on public.leads from public, anon, authenticated;
alter table public.enrollments enable row level security;
revoke all on public.enrollments from public, anon, authenticated;
alter table public.promotions enable row level security;
revoke all on public.promotions from public, anon, authenticated;
alter table public.testimonials enable row level security;
revoke all on public.testimonials from public, anon, authenticated;
alter table public.faqs enable row level security;
revoke all on public.faqs from public, anon, authenticated;
alter table public.site_settings enable row level security;
revoke all on public.site_settings from public, anon, authenticated;
alter table public.media_assets enable row level security;
revoke all on public.media_assets from public, anon, authenticated;
alter table public.admin_profiles enable row level security;
revoke all on public.admin_profiles from public, anon, authenticated;
alter table public.audit_logs enable row level security;
revoke all on public.audit_logs from public, anon, authenticated;
alter table public.import_logs enable row level security;
revoke all on public.import_logs from public, anon, authenticated;
alter table public.consent_records enable row level security;
revoke all on public.consent_records from public, anon, authenticated;
alter table public.lead_rate_limits enable row level security;
revoke all on public.lead_rate_limits from public, anon, authenticated;
create function public.admin_role() returns text language sql stable security definer set search_path = '' as $$
  select role from public.admin_profiles where user_id = auth.uid()
$$;
revoke all on function public.admin_role() from public;
grant execute on function public.admin_role() to authenticated;
grant select on public.admin_profiles to authenticated;
create policy profile_self on public.admin_profiles for select to authenticated using(user_id = auth.uid());
grant select, insert, update, delete on public.categories to authenticated;
create policy editor_access on public.categories to authenticated using((select public.admin_role()) in ('owner','editor')) with check((select public.admin_role()) in ('owner','editor'));
grant select, insert, update, delete on public.courses to authenticated;
create policy editor_access on public.courses to authenticated using((select public.admin_role()) in ('owner','editor')) with check((select public.admin_role()) in ('owner','editor'));
grant select, insert, update, delete on public.course_categories to authenticated;
create policy editor_access on public.course_categories to authenticated using((select public.admin_role()) in ('owner','editor')) with check((select public.admin_role()) in ('owner','editor'));
grant select, insert, update, delete on public.course_modules to authenticated;
create policy editor_access on public.course_modules to authenticated using((select public.admin_role()) in ('owner','editor')) with check((select public.admin_role()) in ('owner','editor'));
grant select, insert, update, delete on public.course_lessons to authenticated;
create policy editor_access on public.course_lessons to authenticated using((select public.admin_role()) in ('owner','editor')) with check((select public.admin_role()) in ('owner','editor'));
grant select, insert, update, delete on public.private_course_sources to authenticated;
create policy editor_access on public.private_course_sources to authenticated using((select public.admin_role()) in ('owner','editor')) with check((select public.admin_role()) in ('owner','editor'));
grant select, insert, update, delete on public.promotions to authenticated;
create policy editor_access on public.promotions to authenticated using((select public.admin_role()) in ('owner','editor')) with check((select public.admin_role()) in ('owner','editor'));
grant select, insert, update, delete on public.testimonials to authenticated;
create policy editor_access on public.testimonials to authenticated using((select public.admin_role()) in ('owner','editor')) with check((select public.admin_role()) in ('owner','editor'));
grant select, insert, update, delete on public.faqs to authenticated;
create policy editor_access on public.faqs to authenticated using((select public.admin_role()) in ('owner','editor')) with check((select public.admin_role()) in ('owner','editor'));
grant select, insert, update, delete on public.media_assets to authenticated;
create policy editor_access on public.media_assets to authenticated using((select public.admin_role()) in ('owner','editor')) with check((select public.admin_role()) in ('owner','editor'));
grant select, insert, update, delete on public.import_logs to authenticated;
create policy editor_access on public.import_logs to authenticated using((select public.admin_role()) in ('owner','editor')) with check((select public.admin_role()) in ('owner','editor'));
grant select on public.categories, public.testimonials, public.faqs, public.site_settings to anon;
create policy visible_categories on public.categories for select to anon, authenticated using(active);
create policy visible_testimonials on public.testimonials for select to anon, authenticated using(published);
create policy visible_faqs on public.faqs for select to anon, authenticated using(published);
grant select, insert, update on public.site_settings to authenticated;
create policy settings_read on public.site_settings for select to anon, authenticated using(true);
create policy settings_add on public.site_settings for insert to authenticated with check((select public.admin_role()) = 'owner');
create policy settings_edit on public.site_settings for update to authenticated using((select public.admin_role()) = 'owner') with check((select public.admin_role()) = 'owner');
grant select, update on public.leads to authenticated;
grant select, insert, update on public.enrollments to authenticated;
create policy leads_read on public.leads for select to authenticated using((select public.admin_role()) in ('owner','support'));
create policy leads_edit on public.leads for update to authenticated using((select public.admin_role()) in ('owner','support')) with check((select public.admin_role()) in ('owner','support'));
create policy enrollments_read on public.enrollments for select to authenticated using((select public.admin_role()) in ('owner','support'));
create policy enrollments_add on public.enrollments for insert to authenticated with check((select public.admin_role()) in ('owner','support'));
create policy enrollments_edit on public.enrollments for update to authenticated using((select public.admin_role()) in ('owner','support')) with check((select public.admin_role()) in ('owner','support'));
grant delete on public.leads to authenticated;
create policy owner_delete_lead on public.leads for delete to authenticated using((select public.admin_role()) = 'owner');
grant select on public.audit_logs, public.consent_records to authenticated;
create policy audit_read on public.audit_logs for select to authenticated using((select public.admin_role()) = 'owner');
create policy consent_read on public.consent_records for select to authenticated using((select public.admin_role()) = 'owner');

create function public.public_catalog() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(row order by display_order,title,slug),'[]') from (
    select c.slug,c.title,c.short_description,c.full_description,c.duration_minutes,c.lesson_count,c.price_cents,
      (select min(discount) from (
        select c.promotional_price_cents as discount
        union all select p.price_cents from public.promotions p
        where p.course_id=c.id and p.active and p.price_cents <= c.price_cents
          and (p.starts_at is null or p.starts_at <= now()) and (p.ends_at is null or p.ends_at > now())
      ) discounts) as promotional_price_cents,c.version,c.image_url,c.certificate_information,
      c.objectives,c.target_audience,c.prerequisites,c.tools,c.language,c.minimum_age,c.requires_guardian,c.is_featured,c.display_order,c.seo_title,c.seo_description,
      coalesce((select jsonb_agg(jsonb_build_object('slug',a.slug,'title',a.title) order by a.display_order,a.slug)
        from public.course_categories ca join public.categories a on a.id = ca.category_id where ca.course_id=c.id and a.active),'[]') as categories,
      coalesce((select jsonb_agg(jsonb_build_object('title',m.title,'description',m.description,
        'lessons',coalesce((select jsonb_agg(jsonb_build_object('title',l.title) order by l.display_order,l.id) from public.course_lessons l where l.module_id=m.id),'[]'))
        order by m.display_order,m.id) from public.course_modules m where m.course_id=c.id),'[]') as modules
    from public.courses c where c.status='active'
  ) row
$$;
revoke all on function public.public_catalog() from public;
grant execute on function public.public_catalog() to anon, authenticated;

create function public.register_lead(p_name text,p_phone text,p_email text,p_course text,p_rate_key text,p_policy_version text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare n integer; new_lead uuid; target uuid;
begin
  if p_rate_key !~ '^[a-f0-9]{64}$' or length(p_name) not between 2 and 100 or p_phone !~ '^[0-9]{10,13}$' or length(p_email)>200 then
    raise exception 'Invalid input';
  end if;
  if p_course is not null then
    select id into target from public.courses where slug=p_course and status='active' and not requires_guardian;
    if target is null then raise exception 'Unknown course'; end if;
  end if;
  delete from public.lead_rate_limits where window_start < now()-interval '2 days';
  insert into public.lead_rate_limits(rate_key,window_start,attempts) values(p_rate_key,now(),1)
  on conflict(rate_key) do update set
    attempts = case when public.lead_rate_limits.window_start < now()-interval '1 hour' then 1 else least(public.lead_rate_limits.attempts+1,4) end,
    window_start = case when public.lead_rate_limits.window_start < now()-interval '1 hour' then now() else public.lead_rate_limits.window_start end
  returning attempts into n;
  if n > 3 then return false; end if;
  insert into public.leads(name,telephone,email,course_id) values(p_name,p_phone,p_email,target) returning id into new_lead;
  insert into public.consent_records(lead_id,purpose,policy_version) values(new_lead,'lead_contact',p_policy_version);
  return true;
end
$$;
revoke all on function public.register_lead(text,text,text,text,text,text) from public,anon,authenticated;
grant execute on function public.register_lead(text,text,text,text,text,text) to service_role;

create function public.save_course_relations(p_course uuid,p_categories uuid[],p_modules jsonb)
returns void language plpgsql set search_path = '' as $$
declare module jsonb; module_id_value uuid; module_position integer := 0;
begin
  delete from public.course_categories where course_id=p_course;
  insert into public.course_categories(course_id,category_id) select p_course, unnest(p_categories);
  delete from public.course_modules where course_id=p_course;
  for module in select value from jsonb_array_elements(p_modules) loop
    insert into public.course_modules(course_id,title,description,display_order)
      values(p_course,module->>'title',module->>'description',module_position) returning id into module_id_value;
    insert into public.course_lessons(module_id,title,display_order)
      select module_id_value, value, position::integer from jsonb_array_elements_text(coalesce(module->'lessons','[]')) with ordinality t(value,position);
    module_position := module_position+1;
  end loop;
end
$$;
create function public.save_course(p_id uuid,p_data jsonb,p_categories uuid[],p_modules jsonb)
returns uuid language plpgsql set search_path = '' as $$
declare course_id_value uuid; data public.courses;
begin
  data := jsonb_populate_record(null::public.courses,p_data);
  if p_id is null then
    insert into public.courses(title,slug,short_description,full_description,objectives,duration_minutes,lesson_count,target_audience,minimum_age,requires_guardian,prerequisites,tools,language,version,image_url,certificate_information,price_cents,promotional_price_cents,is_featured,display_order,status,seo_title,seo_description)
      values(data.title,data.slug,data.short_description,data.full_description,data.objectives,data.duration_minutes,data.lesson_count,data.target_audience,data.minimum_age,coalesce(data.requires_guardian,false),data.prerequisites,data.tools,data.language,data.version,data.image_url,data.certificate_information,data.price_cents,data.promotional_price_cents,data.is_featured,data.display_order,data.status,data.seo_title,data.seo_description)
      returning id into course_id_value;
  else
    update public.courses set title=data.title,slug=data.slug,short_description=data.short_description,full_description=data.full_description,
      objectives=data.objectives,duration_minutes=data.duration_minutes,lesson_count=data.lesson_count,target_audience=data.target_audience,
      minimum_age=data.minimum_age,requires_guardian=coalesce(data.requires_guardian,false),prerequisites=data.prerequisites,tools=data.tools,language=data.language,version=data.version,image_url=data.image_url,
      certificate_information=data.certificate_information,price_cents=data.price_cents,promotional_price_cents=data.promotional_price_cents,
      is_featured=data.is_featured,display_order=data.display_order,status=data.status,seo_title=data.seo_title,seo_description=data.seo_description,updated_at=now()
      where id=p_id returning id into course_id_value;
  end if;
  if course_id_value is null then raise exception 'Course not found'; end if;
  perform public.save_course_relations(course_id_value,p_categories,p_modules);
  return course_id_value;
end
$$;
revoke all on function public.save_course_relations(uuid,uuid[],jsonb), public.save_course(uuid,jsonb,uuid[],jsonb) from public,anon;
grant execute on function public.save_course_relations(uuid,uuid[],jsonb), public.save_course(uuid,jsonb,uuid[],jsonb) to authenticated;

create function public.import_catalog(p_source text,p_records jsonb) returns jsonb language plpgsql
set search_path = '' as $$
declare item jsonb; old_payload jsonb; course_id_value uuid; new_count integer := 0; changed_count integer := 0; same_count integer := 0; incomplete_count integer := 0; changes jsonb := '[]'; result jsonb;
begin
  if (select public.admin_role()) not in ('owner','editor') or (select public.admin_role()) is null then raise exception 'Access denied'; end if;
  if jsonb_array_length(p_records)>1000 then raise exception 'Too many records'; end if;
  perform pg_advisory_xact_lock(hashtextextended('rede_catalog_import',0));
  for item in select value from jsonb_array_elements(p_records) loop
    if item->>'duration_minutes' is null or item->>'lesson_count' is null then incomplete_count := incomplete_count+1; end if;
    select course_id,payload into course_id_value,old_payload from public.private_course_sources where source=p_source and external_code=item->>'external_code';
    if course_id_value is null then
      insert into public.courses(title,slug,duration_minutes,lesson_count,version)
        values(item->>'title',item->>'slug',(item->>'duration_minutes')::integer,(item->>'lesson_count')::integer,item->>'version')
        on conflict(slug) do nothing returning id into course_id_value;
      if course_id_value is null then raise exception 'Duplicate slug'; end if;
      insert into public.private_course_sources(source,external_code,course_id,payload) values(p_source,item->>'external_code',course_id_value,item);
      insert into public.course_categories(course_id,category_id)
        select course_id_value,id from public.categories where slug in (select jsonb_array_elements_text(item->'categories'));
      new_count := new_count+1;
    elsif old_payload is distinct from item then
      changes := changes || jsonb_build_array(jsonb_build_object('code',item->>'external_code','before',old_payload,'after',item));
      update public.private_course_sources set payload=item,updated_at=now() where source=p_source and external_code=item->>'external_code';
      changed_count := changed_count+1;
    else
      same_count := same_count+1;
    end if;
  end loop;
  result := jsonb_build_object('new',new_count,'changed',changed_count,'unchanged',same_count,'incomplete',incomplete_count);
  insert into public.import_logs(report) values(result || jsonb_build_object('source',p_source,'changes',changes));
  return result;
end
$$;
revoke all on function public.import_catalog(text,jsonb) from public,anon;
grant execute on function public.import_catalog(text,jsonb) to authenticated;
grant usage on sequence public.import_logs_id_seq to authenticated;

create function public.log_admin_change() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.audit_logs(actor,entity,operation) values(auth.uid(),tg_table_name,tg_op);
  return null;
end
$$;
revoke all on function public.log_admin_change() from public;
create trigger audit_courses after insert or update or delete on public.courses for each row execute function public.log_admin_change();
create trigger audit_course_categories after insert or update or delete on public.course_categories for each row execute function public.log_admin_change();
create trigger audit_course_modules after insert or update or delete on public.course_modules for each row execute function public.log_admin_change();
create trigger audit_course_lessons after insert or update or delete on public.course_lessons for each row execute function public.log_admin_change();
create trigger audit_categories after insert or update or delete on public.categories for each row execute function public.log_admin_change();
create trigger audit_leads after insert or update or delete on public.leads for each row execute function public.log_admin_change();
create trigger audit_enrollments after insert or update or delete on public.enrollments for each row execute function public.log_admin_change();
create trigger audit_promotions after insert or update or delete on public.promotions for each row execute function public.log_admin_change();
create trigger audit_testimonials after insert or update or delete on public.testimonials for each row execute function public.log_admin_change();
create trigger audit_faqs after insert or update or delete on public.faqs for each row execute function public.log_admin_change();
create trigger audit_site_settings after insert or update or delete on public.site_settings for each row execute function public.log_admin_change();
create trigger audit_private_course_sources after insert or update or delete on public.private_course_sources for each row execute function public.log_admin_change();
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
  values('site-media','site-media',true,5242880,array['image/webp','image/png','image/jpeg','image/avif']);
create policy editor_media_upload on storage.objects for insert to authenticated
  with check(bucket_id='site-media' and (select public.admin_role()) in ('owner','editor'));
insert into public.categories(title,slug,display_order) values
 ('Administração e Gestão','administracao-e-gestao',1),('Informática e Tecnologia','informatica-e-tecnologia',2),
 ('Saúde e Bem-estar','saude-e-bem-estar',3),('Marketing Digital','marketing-digital',4),('Inteligência Artificial','inteligencia-artificial',5),
 ('Design Gráfico','design-grafico',6),('Programação e Desenvolvimento','programacao-e-desenvolvimento',7),('Segurança do Trabalho','seguranca-do-trabalho',8),
 ('Computação Gráfica','computacao-grafica',9),('Idiomas','idiomas',10),('Kids e Games','kids-e-games',11),
 ('Desenvolvimento Pessoal','desenvolvimento-pessoal',12),('Comércio e Atendimento','comercio-e-atendimento',13),('Logística e Serviços','logistica-e-servicos',14);
commit;

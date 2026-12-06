import { PGlite } from "@electric-sql/pglite";
import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("migrations, acesso, importação idempotente, catálogo público e consentimento", async () => {
  test.setTimeout(60000);
  const db = await PGlite.create();
  const owner = "10000000-0000-4000-8000-000000000001";
  const support = "10000000-0000-4000-8000-000000000002";
  const category = "10000000-0000-4000-8000-000000000003";
  const record = {external_code:"external-123",title:"Formação de teste",slug:"formacao-de-teste",duration_minutes:450,lesson_count:5,version:null,categories:["teste"]};
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role;
      create schema auth; create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
      grant usage on schema auth to authenticated;
      create schema storage;
      create table storage.buckets(id text primary key,name text,public boolean,file_size_limit integer,allowed_mime_types text[]);
      create table storage.objects(id uuid,bucket_id text);
      alter table storage.objects enable row level security;
    `);
    for (const file of ["202611280001_platform.sql","202611280002_enrollments.sql","202611280003_metrics.sql"]) {
      await db.exec(await readFile(`supabase/migrations/${file}`,"utf8"));
    }
    await db.query("insert into auth.users(id) values ($1),($2)",[owner,support]);
    await db.query("insert into public.admin_profiles values ($1,'owner'),($2,'support')",[owner,support]);
    await db.query("insert into public.categories(id,slug,title) values ($1,'teste','Teste')",[category]);
    await db.exec("set role anon");
    await expect(db.query("select * from public.private_course_sources")).rejects.toThrow(/permission denied/);
    await expect(db.query("select * from public.leads")).rejects.toThrow(/permission denied/);
    await expect(db.query("select public.import_catalog('autorizada','[]')")).rejects.toThrow(/permission denied/);
    expect((await db.query("select public.public_catalog() as courses")).rows).toEqual([{courses:[]}]);
    await db.exec("reset role; set role authenticated");
    await db.query("select set_config('request.jwt.claim.sub',$1,false)",[support]);
    await expect(db.query("select public.import_catalog('autorizada','[]')")).rejects.toThrow(/Access denied/);
    await db.query("select set_config('request.jwt.claim.sub',$1,false)",[owner]);
    const importRow = (row:typeof record) => db.query<{report:{new:number;changed:number;unchanged:number}}>(
      "select public.import_catalog('autorizada',$1::jsonb) as report",[JSON.stringify([row])]);
    expect((await importRow(record)).rows[0].report.new).toBe(1);
    expect((await importRow(record)).rows[0].report.unchanged).toBe(1);
    expect((await importRow({...record,lesson_count:7})).rows[0].report.changed).toBe(1);
    expect((await db.query("select report from public.import_logs order by id desc limit 1")).rows).toMatchObject([{report:{changes:[{code:record.external_code,before:{lesson_count:5},after:{lesson_count:7}}]}}]);
    expect((await db.query("select lesson_count,status from public.courses")).rows).toEqual([{lesson_count:5,status:"review"}]);
    const course = (await db.query<{id:string}>("select id from public.courses")).rows[0].id;
    await db.query("select public.save_course($1,$2,$3,$4)",[
      course,JSON.stringify({...record,display_order:1,is_featured:true,status:"active",short_description:"Texto original",price_cents:12000}),
      [category],JSON.stringify([{title:"Módulo 1",lessons:["Aula 1"]}]),
    ]);
    await db.exec("reset role; set role anon");
    const visible = (await db.query("select public.public_catalog() as courses")).rows;
    expect(visible).toMatchObject([{courses:[{slug:"formacao-de-teste",modules:[{title:"Módulo 1",lessons:[{title:"Aula 1"}]}],price_cents:12000}]}]);
    expect(JSON.stringify(visible)).not.toContain("external-123");
    const register = () => db.query("select public.register_lead($1,$2,$3,$4,$5,$6) as accepted",["Aluna Teste","98912345678",null,record.slug,"a".repeat(64),"policy-hash"]);
    await expect(register()).rejects.toThrow(/permission denied/);
    await db.exec("reset role; set role service_role");
    for (let i=0;i<3;i++) expect((await register()).rows).toEqual([{accepted:true}]);
    expect((await register()).rows).toEqual([{accepted:false}]);
    for (let i=0;i<2;i++) await db.query("select public.record_course_metric($1,$2,$3)",["course_view",record.slug,"b".repeat(64)]);
    await db.exec("reset role; set role authenticated");
    expect((await db.query("select public.metrics_summary() as summary")).rows).toMatchObject([{summary:{views:[{course_slug:record.slug,count:1}]}}]);
    expect((await db.query("select policy_version from public.consent_records")).rows).toHaveLength(3);
    const lead = (await db.query<{id:string}>("select id from public.leads limit 1")).rows[0].id;
    await db.query("select public.save_lead_enrollment($1,'complete')",[lead]);
    await db.query("select public.save_lead_enrollment($1,'complete')",[lead]);
    expect((await db.query("select status from public.enrollments")).rows).toEqual([{status:"complete"}]);
    await db.query("update public.courses set requires_guardian=true where id=$1",[course]);
    await db.exec("reset role; set role service_role");
    await expect(register()).rejects.toThrow(/Unknown course/);
  } finally {
    await db.close();
  }
});

"use server";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin, sessionDb } from "@/lib/supabase";
import { assetUrl, httpsUrl, slugify } from "@/lib/shared";
import { normalizeImport } from "@/lib/import-catalog";

const value = (data:FormData,key:string) => String(data.get(key) ?? "").trim();
const optional = (data:FormData,key:string) => value(data,key) || null;
const int = (data:FormData,key:string) => optional(data,key) === null ? null : Number(value(data,key));
const fields = ["short_description","full_description","objectives","target_audience","prerequisites","tools","language","version","certificate_information","seo_title","seo_description"] as const;
const slug = z.string().max(150).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const amount = z.number().int().min(0).max(100000000).nullable();
const order = z.number().int().min(0).max(100000);
const date = z.string().refine((str) => !Number.isNaN(Date.parse(str))).nullable();
const modules = z.array(z.object({title:z.string().trim().min(1).max(200),description:z.string().max(10000).optional(),lessons:z.array(z.string().min(1).max(200)).max(200).optional()})).max(100);
function finish(section:string,ok:boolean,detail = ""): never {
  if (ok) updateTag("catalog");
  redirect(`/admin/${section}?${new URLSearchParams({status:ok ? "ok" : "erro", ...(detail ? {detail}: {})})}`);
}
export async function signIn(data:FormData) {
  const db = await sessionDb();
  const input = z.object({email:z.email().max(200),password:z.string().min(1).max(200)}).safeParse({email:value(data,"email"),password:String(data.get("password") ?? "")});
  if (!db || !input.success) redirect("/admin?login=erro");
  const {error} = await db.auth.signInWithPassword(input.data);
  redirect(error ? "/admin?login=erro" : "/admin");
}
export async function signOut() { await (await sessionDb())?.auth.signOut(); redirect("/admin"); }
export async function saveCourse(data:FormData) {
  const {db,role} = await requireAdmin();
  if (role === "support") finish("cursos",false);
  const title = value(data,"title");
  const id = optional(data,"id");
  const image = optional(data,"image_url");
  const translated = Object.fromEntries(fields.map((key) => [key,optional(data,key)]));
  const input = z.object({
    title:z.string().min(2).max(150),slug,
    duration_minutes:z.number().int().positive().max(100000).nullable(),
    lesson_count:z.number().int().positive().max(10000).nullable(),minimum_age:z.number().int().min(0).max(120).nullable(),
    price_cents:amount,promotional_price_cents:amount,image_url:z.string().max(2000).refine((url) => Boolean(assetUrl(url))).nullable(),
    requires_guardian:z.boolean(),is_featured:z.boolean(),display_order:order,status:z.enum(["review","active","inactive"]),
  }).refine((course) => course.promotional_price_cents === null || (course.price_cents !== null && course.price_cents >= course.promotional_price_cents))
    .safeParse({title,slug:value(data,"slug") || slugify(title),duration_minutes:int(data,"duration_minutes"),lesson_count:int(data,"lesson_count"),
      minimum_age:int(data,"minimum_age"),price_cents:int(data,"price_cents"),promotional_price_cents:int(data,"promotional_price_cents"),image_url:image,
      requires_guardian:data.has("requires_guardian"),is_featured:data.has("is_featured"),display_order:int(data,"display_order") ?? 0,status:value(data,"status")});
  if (!input.success || Object.values(translated).some((item) => item && String(item).length > 12000) || (id && !z.uuid().safeParse(id).success)) finish("cursos",false);
  if (input.data.status === "active" && !data.has("approved")) finish("cursos",false,"Confirme a revisão e a autorização de publicação.");
  const areas = z.array(z.uuid()).max(30).safeParse(data.getAll("categories"));
  let curriculum: z.infer<typeof modules>;
  try { curriculum = modules.parse(JSON.parse(value(data,"modules") || "[]")); }
  catch { finish("cursos",false,"Confira o formato dos módulos."); }
  if (!areas.success) finish("cursos",false);
  const {error} = await db.rpc("save_course",{p_id:id,p_data:{...input.data,...translated},p_categories:[...new Set(areas.data)],p_modules:curriculum});
  finish("cursos",!error);
}
export async function uploadMedia(data:FormData) {
  const {db, role} = await requireAdmin();
  if (role === "support") finish("cursos",false);
  const file = data.get("file");
  const types: Record<string,string> = {"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/avif":"avif"};
  if (!(file instanceof File) || !types[file.type] || !file.size || file.size > 5*1024*1024) finish("cursos",false,"Escolha uma imagem JPEG, PNG, WebP ou AVIF de até 5 MB.");
  const path = `${crypto.randomUUID()}.${types[file.type]}`;
  const {error} = await db.storage.from("site-media").upload(path,file,{contentType:file.type});
  if (error) finish("cursos",false);
  await db.from("media_assets").insert({path,alt_text:optional(data,"alt_text")});
  finish("cursos",true,db.storage.from("site-media").getPublicUrl(path).data.publicUrl);
}
export async function importCourses(data:FormData) {
  const {db,role} = await requireAdmin();
  if (role === "support" || !data.has("authorized")) finish("cursos",false);
  let payload: ReturnType<typeof normalizeImport>;
  const file = data.get("catalog");
  try {
    if (!(file instanceof File) || !file.size || file.size > 1024*1024) throw new Error();
    payload = normalizeImport(await file.text());
  } catch { finish("cursos",false,"Confira o arquivo JSON autorizado e procure códigos ou endereços duplicados."); }
  const result = await db.rpc("import_catalog",{p_source:payload.source,p_records:payload.records});
  finish("cursos",!result.error,result.error ? "" : `Novos: ${result.data.new}. Alterados para conferência: ${result.data.changed}. Sem alterações: ${result.data.unchanged}. Incompletos: ${result.data.incomplete}.`);
}
export async function saveArea(data:FormData) {
  const {db,role} = await requireAdmin();
  if (role === "support") finish("categorias",false);
  const title = value(data,"title");
  const input = z.object({id:z.uuid().nullable(),title:z.string().min(2).max(120),slug,active:z.boolean(),display_order:order})
    .safeParse({id:optional(data,"id"),title,slug:value(data,"slug") || slugify(title),active:data.has("active"),display_order:int(data,"display_order") ?? 0});
  if (!input.success) finish("categorias",false);
  const {id,...payload} = input.data;
  const result = id ? await db.from("categories").update(payload).eq("id",id) : await db.from("categories").insert(payload);
  finish("categorias",!result.error);
}
export async function saveLead(data:FormData) {
  const {db,role} = await requireAdmin();
  if (role === "editor") finish("leads",false);
  const input = z.object({id:z.uuid(),name:z.string().min(2).max(100),telephone:z.string().regex(/^\d{10,13}$/),email:z.email().max(200).nullable(),owner:z.string().max(100).nullable(),
    notes:z.string().max(4000).nullable(),status:z.enum(["new","in_service","proposal","enrolled","not_interested","waiting"])})
    .safeParse({id:value(data,"id"),name:value(data,"name"),telephone:value(data,"telephone").replace(/\D/g,""),email:optional(data,"email"),owner:optional(data,"owner"),notes:optional(data,"notes"),status:value(data,"status")});
  if (!input.success) finish("leads",false);
  const {id,...payload} = input.data;
  const result = await db.from("leads").update(payload).eq("id",id);
  finish("leads",!result.error);
}
export async function deleteLead(data:FormData) {
  const {db,role} = await requireAdmin();
  const id = value(data,"id");
  if (role !== "owner" || !data.has("confirm") || !z.uuid().safeParse(id).success) finish("leads",false);
  const result = await db.from("leads").delete().eq("id",id);
  finish("leads",!result.error);
}
export async function saveEnrollment(data:FormData) {
  const {db,role} = await requireAdmin();
  const input = z.object({lead_id:z.uuid(),status:z.enum(["pending","complete","cancelled"])}).safeParse({lead_id:value(data,"lead_id"),status:value(data,"status")});
  if (role === "editor" || !input.success) finish("leads",false);
  const result = await db.rpc("save_lead_enrollment",{p_lead:input.data.lead_id,p_status:input.data.status});
  finish("leads",!result.error);
}
export async function savePromotion(data:FormData) {
  const {db,role} = await requireAdmin();
  if (role === "support") finish("promocoes",false);
  const input = z.object({id:z.uuid().nullable(),title:z.string().min(2).max(120),course_id:z.uuid(),price_cents:amount,
    starts_at:date,ends_at:date,active:z.boolean()}).refine((row) => row.price_cents !== null && (!row.starts_at || !row.ends_at || Date.parse(row.ends_at) > Date.parse(row.starts_at)))
    .safeParse({id:optional(data,"id"),title:value(data,"title"),course_id:value(data,"course_id"),price_cents:int(data,"price_cents"),starts_at:optional(data,"starts_at"),ends_at:optional(data,"ends_at"),active:data.has("active")});
  if (!input.success) finish("promocoes",false);
  const {id,...payload} = input.data;
  const result = id ? await db.from("promotions").update(payload).eq("id",id) : await db.from("promotions").insert(payload);
  finish("promocoes",!result.error);
}
export async function saveSettings(data:FormData) {
  const {db,role} = await requireAdmin();
  if (role !== "owner") finish("configuracoes",false);
  const settings = Object.fromEntries([...data.entries()].filter(([key]) => !key.startsWith("$ACTION_")));
  for (const [key,item] of Object.entries(settings)) {
    if (typeof item !== "string" || item.length > 20000) finish("configuracoes",false);
    const text = item.trim();
    if (text && key.endsWith("_url") && !(["logo_url","hero_url"].includes(key) ? assetUrl(text) : httpsUrl(text))) finish("configuracoes",false,`Confira o endereço em ${key}.`);
    if (key === "whatsapp" && text && !/^\d{10,15}$/.test(text)) finish("configuracoes",false,"Informe o WhatsApp com DDI e DDD, usando apenas dígitos.");
  }
  const result = await db.from("site_settings").upsert(Object.entries(settings).map(([key,item]) => ({key,value:String(item).trim()})));
  finish("configuracoes",!result.error);
}
export async function saveCommunity(data:FormData) {
  const {db,role} = await requireAdmin();
  if (role === "support") finish("configuracoes",false);
  const id = optional(data,"id");
  const kind = value(data,"kind");
  const first = value(data,"first");
  const second = value(data,"second");
  const position = int(data,"display_order") ?? 0;
  if ((kind !== "faqs" && kind !== "testimonials") || !first || first.length > 200 || !second || second.length > 5000 ||
      (id && !z.uuid().safeParse(id).success) || !order.safeParse(position).success) finish("configuracoes",false);
  const columns: Record<string,string> = kind === "faqs" ? {question:first,answer:second} : {author:first,quote:second};
  const payload: Record<string,string|boolean|number> = {...columns,published:data.has("published"),display_order:position};
  const result = id ? await db.from(kind).update(payload).eq("id",id) : await db.from(kind).insert(payload);
  finish("configuracoes",!result.error);
}

import { categories, httpsUrl, type Category, type Course } from "./shared";
import { createClient } from "@supabase/supabase-js";
import { courseCover } from "./course-covers";
import { withCourseContent } from "./course-content";

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const internalMetricsConfigured = Boolean(supabaseUrl && process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.LEAD_RATE_LIMIT_SECRET);
export function publicDb() {
  return supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, next: { revalidate: 60, tags: ["catalog"] } }) },
  }) : null;
}
const hydrateCourse = (course: Course) => {
  const merged = withCourseContent(course);
  return { ...merged, image_url: merged.image_url || courseCover(merged.categories) };
};
export async function getCatalog() {
  const db = publicDb();
  if (!db) {
    const preview = process.env.NODE_ENV === "development";
    const courses = preview ? (await import("./portfolio-preview")).getPreviewCourses().map(hydrateCourse) : [];
    return { courses, categories, unavailable: false, preview };
  }
  const [list, areas] = await Promise.all([
    db.rpc("public_catalog"),
    db.from("categories").select("slug,title").eq("active", true).order("display_order"),
  ]);
  const courses = ((list.data ?? []) as Course[]).map(hydrateCourse);
  return { courses, categories: (areas.data ?? categories) as Category[], unavailable: Boolean(list.error || areas.error), preview: false };
}
const defaults = {
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "5598985190410",
  whatsapp_display: process.env.NEXT_PUBLIC_WHATSAPP_DISPLAY || "(98) 98519-0410",
  facebook_url: httpsUrl(process.env.NEXT_PUBLIC_FACEBOOK_URL) || "https://www.facebook.com/redeeduc",
  instagram_url: "",
  portal_url: httpsUrl(process.env.NEXT_PUBLIC_STUDENT_PORTAL_URL),
  checkout_url: "", payment_methods: "", legal_information: "", privacy_text: "", terms_text: "",
  logo_url: "", hero_url: "", institutional_text: "",
  seo_title: "Rede Educação | Cursos Profissionalizantes",
  seo_description: "Conheça os cursos profissionalizantes da Rede Educação. Desenvolva novas habilidades e prepare-se para novas oportunidades profissionais.",
  ga_id: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "",
  gtm_id: process.env.NEXT_PUBLIC_GTM_ID || "",
  meta_id: process.env.NEXT_PUBLIC_META_PIXEL_ID || "",
};
export async function getSettings() {
  const db = publicDb();
  const response = await db?.from("site_settings").select("key,value");
  const result = { ...defaults };
  for (const row of response?.data ?? []) {
    const key = row.key as keyof typeof defaults;
    if (Object.hasOwn(defaults, key) && typeof row.value === "string") result[key] = row.value || defaults[key];
  }
  return result;
}
export async function getCommunity() {
  const db = publicDb();
  if (!db) return { testimonials: [], questions: [] };
  const [testimonials, questions] = await Promise.all([
    db.from("testimonials").select("author,quote").eq("published", true).order("display_order"),
    db.from("faqs").select("question,answer").eq("published", true).order("display_order"),
  ]);
  return { testimonials: testimonials.data ?? [], questions: questions.data ?? [] };
}
export const siteUrl = httpsUrl(process.env.NEXT_PUBLIC_SITE_URL)?.replace(/\/$/, "");

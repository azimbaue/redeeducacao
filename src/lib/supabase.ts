import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { supabaseKey, supabaseUrl } from "./supabase-config";
export async function sessionDb() {
  if (!supabaseUrl || !supabaseKey) return null;
  const jar = await cookies();
  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: { getAll: () => jar.getAll(), setAll: (values) => {
      try { values.forEach(({name,value,options}) => jar.set(name,value,options)); } catch { /* Proxy refreshes cookies before rendering. */ }
    } },
  });
}
export async function getAdmin() {
  const db = await sessionDb();
  if (!db) return null;
  const {data: auth} = await db.auth.getUser();
  if (!auth.user) return null;
  const {data} = await db.from("admin_profiles").select("role").eq("user_id", auth.user.id).maybeSingle();
  return data ? { db, role: String(data.role) } : null;
}
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin");
  return admin;
}

import { createHmac } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { getSettings, supabaseUrl } from "@/lib/catalog";
import { readSmallJson, validOrigin } from "@/lib/server-http";

const metric = z.object({
  event:z.enum(["whatsapp_click","course_view","course_interest"]),
  course:z.string().max(150).regex(/^[a-z0-9-]*$/).default(""),
  visitor:z.uuid(),
});
export async function POST(request:Request) {
  if (!validOrigin(request) || !request.headers.get("content-type")?.startsWith("application/json")) return new Response(null,{status:403});
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const secret = process.env.LEAD_RATE_LIMIT_SECRET;
  if (!key || !supabaseUrl || !secret || !(await getSettings()).privacy_text) return new Response(null,{status:503});
  let data:unknown;
  try { data = await readSmallJson(request,1024); } catch { return new Response(null,{status:400}); }
  const result = metric.safeParse(data);
  if (!result.success) return new Response(null,{status:422});
  const {event,course,visitor} = result.data;
  const window = Math.floor(Date.now()/30000);
  const dedup = createHmac("sha256",secret).update(JSON.stringify(["metric",visitor,event,course,window])).digest("hex");
  const db = createClient(supabaseUrl,key,{auth:{persistSession:false,autoRefreshToken:false}});
  const {error} = await db.rpc("record_course_metric",{p_event:event,p_course:course,p_key:dedup});
  return new Response(null,{status:error ? 503 : 204});
}

import { createHash, createHmac } from "node:crypto";
import { leadSchema } from "@/lib/lead";
import { createClient } from "@supabase/supabase-js";
import { getSettings, supabaseUrl } from "@/lib/catalog";
import { readSmallJson, validOrigin } from "@/lib/server-http";
export async function POST(request: Request) {
  if (!validOrigin(request)) return Response.json({message:"Origem inválida."},{status:403});
  if (!request.headers.get("content-type")?.startsWith("application/json")) return Response.json({message:"Formato inválido."},{status:415});
  let body: unknown;
  try { body = await readSmallJson(request); } catch (error) {
    return error instanceof RangeError ? Response.json({message:"Formulário muito longo."},{status:413}) : Response.json({message:"Formulário inválido."},{status:400});
  }
  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) return Response.json({message:"Confira os dados do formulário."},{status:422});
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const secret = process.env.LEAD_RATE_LIMIT_SECRET;
  const settings = await getSettings();
  if (!key || !supabaseUrl || !secret || !settings.privacy_text) return Response.json({message:"Fale com nossa equipe pelo WhatsApp."},{status:503});
  const db = createClient(supabaseUrl,key,{auth:{persistSession:false,autoRefreshToken:false}});
  const input = parsed.data;
  const hash = createHmac("sha256",secret).update(input.telephone).digest("hex");
  const {data,error} = await db.rpc("register_lead",{p_name:input.name,p_phone:input.telephone,p_email:input.email || null,p_course:input.course || null,p_rate_key:hash,p_policy_version:createHash("sha256").update(settings.privacy_text).digest("hex")});
  if (error) return Response.json({message:"Não foi possível registrar. Fale pelo WhatsApp."},{status:503});
  if (!data) return Response.json({message:"Já recebemos solicitações recentes. Tente mais tarde."},{status:429});
  return Response.json({message:"Recebemos seu interesse. Nossa equipe poderá entrar em contato."},{status:201});
}

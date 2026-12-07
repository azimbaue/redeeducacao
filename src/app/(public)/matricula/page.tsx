import { getCatalog, getSettings } from "@/lib/catalog";
import { supabaseKey, supabaseUrl } from "@/lib/supabase-config";
import { httpsUrl, whatsapp } from "@/lib/shared";
import { Action } from "@/components/ui/button";
import { LeadForm } from "@/components/forms/lead";
import { Subpage, pageMetadata } from "@/components/layout/subpage";

export const metadata = pageMetadata("Matrícula", "/matricula");
export default async function Enrollment({searchParams}: {searchParams:Promise<{curso?:string}>}) {
  const [{curso},catalog,settings] = await Promise.all([searchParams,getCatalog(),getSettings()]);
  const course = catalog.courses.find((item) => item.slug === curso);
  const checkout = httpsUrl(settings.checkout_url);
  const methods = settings.payment_methods.split(",").map((method) => method.trim()).filter((method) => ["PIX","Boleto","Cartão de crédito","Checkout externo"].includes(method));
  const useCheckout = Boolean(checkout && methods.includes("Checkout externo") && !course?.requires_guardian);
  const leadEnabled = Boolean(!course?.requires_guardian && supabaseUrl && supabaseKey && process.env.LEAD_RATE_LIMIT_SECRET && process.env.SUPABASE_SERVICE_ROLE_KEY && settings.privacy_text);
  return <><Subpage title="Quero me matricular" subtitle={course?.title || "Converse com a Rede Educação sobre sua próxima formação."}/>
    <div className="wrap section two-cols"><section className="panel"><h2>Inicie sua matrícula</h2>
    <p>{useCheckout ? "Acesse o checkout para conferir os detalhes da matrícula." : "Nossa equipe confirma a disponibilidade, as condições comerciais e os próximos passos."}</p>
    {course?.requires_guardian && <p>O responsável deve iniciar o atendimento pelo WhatsApp para receber orientações de matrícula.</p>}
    {useCheckout && <p>{methods.join(" · ")}</p>}
    <a className="button button-primary" href={useCheckout ? checkout : whatsapp(settings.whatsapp,course?.title)} data-event="enrollment_start" data-course={course?.slug}>{useCheckout ? "Acessar checkout" : "Iniciar pelo WhatsApp"}</a>
    <div className="actions"><Action href="/cursos" variant="outline">Consultar catálogo</Action></div></section>
    {leadEnabled && <section className="panel"><h2>Receba nosso contato</h2><LeadForm course={course?.slug ?? ""}/></section>}</div></>;
}

import { notFound } from "next/navigation";
import { getSettings } from "@/lib/catalog";
import { supabaseKey, supabaseUrl } from "@/lib/supabase-config";
import { about, steps, whatsapp } from "@/lib/shared";
import { Subpage, pageMetadata } from "@/components/layout/subpage";
import { Action } from "@/components/ui/button";
import { LeadForm } from "@/components/forms/lead";

const titles: Record<string,string> = {sobre:"Sobre a Rede Educação","como-funciona":"Como funciona",certificados:"Certificados",contato:"Contato","politica-de-privacidade":"Política de privacidade","termos-de-uso":"Termos de uso"};
type Props = {params:Promise<{pagina:string}>};
export function generateStaticParams() { return Object.keys(titles).map((pagina) => ({pagina})); }
export async function generateMetadata({params}:Props) {
  const {pagina} = await params;
  return Object.hasOwn(titles,pagina) ? pageMetadata(titles[pagina],`/${pagina}`) : {};
}
export default async function Institutional({params}:Props) {
  const {pagina} = await params;
  if (!Object.hasOwn(titles,pagina)) notFound();
  const settings = await getSettings();
  const wa = whatsapp(settings.whatsapp);
  const leadEnabled = Boolean(supabaseUrl && supabaseKey && process.env.LEAD_RATE_LIMIT_SECRET && process.env.SUPABASE_SERVICE_ROLE_KEY && settings.privacy_text);
  return <><Subpage title={titles[pagina]}/><article className="wrap section prose">
    {pagina === "sobre" && <><p>{settings.institutional_text || about}</p><p>São Luís, Maranhão · Atendimento nacional</p><strong>Conectando conhecimento, construindo futuros.</strong></>}
    {pagina === "como-funciona" && <><ol className="steps">{steps.map((step,index) => <li key={step}><span>{index+1}</span>{step}</li>)}</ol><Action href="/cursos">Conheça os cursos</Action></>}
    {pagina === "certificados" && <><h2>Valorize suas conquistas profissionais.</h2><p>As regras de certificação dependem da formação. Consulte as condições e requisitos na página do curso ou com a equipe da Rede Educação.</p><Action href="/cursos">Consultar cursos</Action></>}
    {pagina === "contato" && <><h2>Fale com a nossa equipe</h2><p>WhatsApp {settings.whatsapp_display}</p><Action href={wa}>Falar pelo WhatsApp</Action>{leadEnabled && <div className="panel" style={{marginTop:"1rem"}}><h2>Receba nosso contato</h2><LeadForm course=""/></div>}</>}
    {pagina === "politica-de-privacidade" && <><p>{settings.privacy_text || "A Rede Educação atende pelo WhatsApp. Você pode usar esse canal para solicitar informações sobre o tratamento de dados pessoais, correção ou exclusão. Quando ferramentas de medição e publicidade estiverem configuradas no site, você poderá escolher se deseja habilitá-las nas preferências de cookies."}</p><Action href={wa} variant="outline">Fale com a Rede Educação</Action></>}
    {pagina === "termos-de-uso" && <><p>{settings.terms_text || "O site apresenta informações sobre a Rede Educação. Antes de se matricular, confirme com a equipe a oferta, o preço e as condições aplicáveis ao curso escolhido."}</p><Action href={wa} variant="outline">Consultar condições</Action></>}
  </article></>;
}

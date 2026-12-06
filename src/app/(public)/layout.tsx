import { UsersRound, MessageCircle } from "lucide-react";
import Link from "next/link";
import { localLogo } from "@/lib/assets";
import { Brand, Header } from "@/components/layout/header";
import { Analytics } from "@/components/layout/analytics";
import { getCatalog, getSettings, internalMetricsConfigured } from "@/lib/catalog";
import { assetUrl, httpsUrl, whatsapp } from "@/lib/shared";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [settings, catalog] = await Promise.all([getSettings(), getCatalog()]);
  const wa = whatsapp(settings.whatsapp);
  const portal = httpsUrl(settings.portal_url);
  const logo = assetUrl(settings.logo_url) || localLogo;
  return <><a className="skip" href="#conteudo">Ir para o conteúdo</a>
    <Header logo={logo} whatsapp={wa} display={settings.whatsapp_display} facebook={httpsUrl(settings.facebook_url)} portal={portal}/>
    <main id="conteudo" tabIndex={-1}>{catalog.preview && <div className="wrap notice">Prévia do portfólio. Confirme a disponibilidade dos cursos com a Rede Educação.</div>}{children}</main>
    <footer><div className="wrap footer-grid">
      <div><Brand logo={logo}/><p>Conectando conhecimento, construindo futuros.</p><p>São Luís, Maranhão · Atendimento nacional</p></div>
      <div><h2>Rede Educação</h2><Link href="/sobre">Sobre nós</Link><Link href="/como-funciona">Como funciona</Link><Link href="/certificados">Certificados</Link>{portal && <a href={portal}>Portal do aluno</a>}</div>
      <div><h2>Áreas de formação</h2>{catalog.categories.slice(0, 4).map((area) => <Link key={area.slug} href={`/categorias/${area.slug}`}>{area.title}</Link>)}<Link href="/cursos">Ver todos os cursos</Link></div>
      <div><h2>Atendimento</h2><a href={wa}><MessageCircle size={17}/> {settings.whatsapp_display}</a><a href={httpsUrl(settings.facebook_url)}><UsersRound size={17}/> Facebook</a>{httpsUrl(settings.instagram_url) && <a href={httpsUrl(settings.instagram_url)}>Instagram</a>}<Link href="/contato">Contato</Link>{settings.legal_information && <p>{settings.legal_information}</p>}</div>
    </div><div className="wrap footer-bottom"><span>© {new Date().getFullYear()} Rede Educação</span><Link href="/politica-de-privacidade">Política de privacidade</Link><Link href="/termos-de-uso">Termos de uso</Link></div></footer>
    <a href={wa} className="floating" aria-label="Fale com a Rede Educação pelo WhatsApp"><MessageCircle size={25}/></a>
    <Analytics ga={settings.ga_id} gtm={settings.gtm_id} meta={settings.meta_id} internal={internalMetricsConfigured && Boolean(settings.privacy_text)}/>
  </>;
}

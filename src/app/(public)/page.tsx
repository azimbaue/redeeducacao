import Image from "next/image";
import { localHero } from "@/lib/assets";
import Link from "next/link";
import { BadgeCheck, BookOpen, BriefcaseBusiness, Clock3, Code2, Gamepad2, GraduationCap, HandHeart, HardHat, Headset, Languages, Laptop, Megaphone, MessageCircle, Monitor, Palette, ShoppingBag, Sparkles, Truck, Workflow } from "lucide-react";
import { getCatalog, getCommunity, getSettings, siteUrl } from "@/lib/catalog";
import { about, assetUrl, faq, steps, whatsapp } from "@/lib/shared";
import { Action } from "@/components/ui/button";
import { Cards, Catalog } from "@/components/courses/catalog";

const benefits = [
  [Laptop, "Aprendizagem", "Desenvolva novas habilidades."],
  [Clock3, "Flexibilidade de horários", "Organize seus estudos no seu ritmo."],
  [BookOpen, "Diversidade de cursos", "Explore áreas de formação profissional."],
  [BriefcaseBusiness, "Qualificação profissional", "Desenvolva novas competências."],
  [BadgeCheck, "Certificação", "Confira as condições de cada curso."],
  [Headset, "Atendimento ao aluno", "Fale com a nossa equipe."],
] as const;
const icons = [BriefcaseBusiness, Monitor, HandHeart, Megaphone, Sparkles, Palette, Code2, HardHat, Workflow, Languages, Gamepad2, GraduationCap, ShoppingBag, Truck];
export async function generateMetadata() {
  const settings = await getSettings();
  return { title: { absolute: settings.seo_title }, description: settings.seo_description, alternates: { canonical: siteUrl || undefined }, openGraph: { title: settings.seo_title, description: settings.seo_description, locale: "pt_BR", url: siteUrl || undefined } };
}
export default async function Home() {
  const [catalog, settings, community] = await Promise.all([getCatalog(), getSettings(), getCommunity()]);
  const featured = catalog.courses.filter((course) => course.is_featured).sort((a,b) => a.display_order - b.display_order);
  const wa = whatsapp(settings.whatsapp);
  const hero = assetUrl(settings.hero_url) || localHero;
  return <>
    <section className="hero"><div className="wrap hero-grid"><div className="hero-copy">
      <p className="eyebrow"><span/> CURSOS PROFISSIONALIZANTES</p>
      <h1>Seu futuro começa com <strong>conhecimento!</strong></h1>
      <p>Desenvolva novas habilidades, fortaleça seu currículo e prepare-se para novas oportunidades profissionais com os cursos da Rede Educação.</p>
      <p className="hero-note"><Clock3 size={18}/> Estude no seu ritmo.</p>
      <div className="actions"><Action href="/cursos">Conheça nossos cursos</Action><Action href={wa} variant="outline"><MessageCircle size={18}/> Fale com um consultor</Action></div>
    </div><div className="hero-visual">
      <div className="hero-photo">{hero ? <Image src={hero} alt={hero === localHero ? "Grupo de estudantes com um notebook sob a marca Rede Educação" : ""} fill sizes="(max-width: 850px) 100vw, 50vw" loading="eager" fetchPriority="high" unoptimized={!hero.startsWith("/")} style={hero === localHero ? {objectPosition:"center top"} : undefined} /> : <GraduationCap size={90} aria-hidden="true"/>}</div>
      <div className="hero-card"><span><GraduationCap size={24}/></span><div><strong>Qualificação profissional</strong><small>Aprendizado no seu ritmo</small></div></div>
    </div></div></section>
    <section className="benefits" aria-label="Benefícios"><div className="wrap benefit-grid">{benefits.map(([Icon, title, text]) => <div key={title}><Icon size={22}/><strong>{title}</strong><p>{text}</p></div>)}</div></section>
    <section className="wrap section" id="areas"><div className="section-heading"><div><p className="eyebrow">ÁREAS DE FORMAÇÃO</p><h2>Explore por área de interesse</h2></div><Action href="/cursos" variant="outline">Ver catálogo</Action></div>
      <div className="category-grid">{catalog.categories.map((area, index) => { const Icon = icons[index % icons.length]; return <Link className="category" href={`/categorias/${area.slug}`} key={area.slug}><span><Icon size={21}/></span><strong>{area.title}</strong></Link>; })}</div>
    </section>
    <section className="soft section"><div className="wrap"><p className="eyebrow">CATÁLOGO DE CURSOS</p><h2>Encontre seu próximo curso</h2><Catalog {...catalog} full={false}/></div></section>
    {featured.length > 0 && <section className="wrap section"><h2>Cursos em destaque</h2><Cards courses={featured}/></section>}
    <section className="wrap section"><p className="eyebrow">COMO FUNCIONA</p><h2>Da escolha à conclusão</h2><ol className="steps">{steps.map((step, index) => <li key={step}><span>{index + 1}</span>{step}</li>)}</ol></section>
    <section className="soft section"><div className="wrap two-cols"><div><h2>Por que estudar na Rede Educação?</h2><p>Encontre formações em diversas áreas e desenvolva novas competências. Organize seus horários e conte com orientação da nossa equipe.</p><Action href="/sobre" variant="outline">Conheça a Rede Educação</Action></div><div className="certificate"><BadgeCheck size={38}/><h2>Valorize suas conquistas profissionais.</h2><p>As condições de certificação variam de acordo com o curso escolhido.</p><Action href="/certificados" variant="light">Ver certificação</Action></div></div></section>
    <section className="wrap section prose"><h2>Sobre a Rede Educação</h2><p>{settings.institutional_text || about}</p><strong>Conectando conhecimento, construindo futuros.</strong></section>
    {community.testimonials.length > 0 && <section className="wrap section"><h2>Depoimentos</h2>{community.testimonials.map(({author,quote}, index) => <blockquote key={index}><p>{quote}</p><cite>{author}</cite></blockquote>)}</section>}
    <section className="soft section"><div className="wrap faq"><h2>Perguntas frequentes</h2>{(community.questions.length ? community.questions.map(({question,answer}) => [question,answer]) : faq).map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></section>
    <section className="wrap section"><div className="closing"><h2>Invista em você. Transforme seu futuro.</h2><p>Escolha seu próximo curso e dê um novo passo em sua jornada profissional.</p><div className="actions"><Action href="/matricula">Quero estudar na Rede Educação</Action><Action href={wa} variant="light">Falar pelo WhatsApp</Action></div></div></section>
    {siteUrl && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({"@context":"https://schema.org","@type":"Organization",name:"Rede Educação",url:siteUrl}).replace(/</g,"\\u003c") }}/>}
  </>;
}

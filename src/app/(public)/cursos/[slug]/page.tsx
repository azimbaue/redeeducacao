import { notFound } from "next/navigation";
import { getCatalog, getSettings, siteUrl } from "@/lib/catalog";
import { assetUrl, currency, duration, whatsapp } from "@/lib/shared";
import { Cards } from "@/components/courses/catalog";
import { CourseCover } from "@/components/courses/cover";
import { Subpage, pageMetadata } from "@/components/layout/subpage";
import { Action } from "@/components/ui/button";
type Props = {params: Promise<{slug:string}>};
export async function generateMetadata({params}: Props) {
  const {slug} = await params;
  const course = (await getCatalog()).courses.find((item) => item.slug === slug);
  return course ? pageMetadata(course.seo_title || course.title, `/cursos/${slug}`, course.seo_description || course.short_description || undefined) : {};
}
export default async function CoursePage({params}: Props) {
  const {slug} = await params;
  const [catalog, settings] = await Promise.all([getCatalog(), getSettings()]);
  const course = catalog.courses.find((item) => item.slug === slug);
  if (!course) notFound();
  const cover = assetUrl(course.image_url);
  const related = catalog.courses.filter((item) => item.slug !== slug && item.categories.some((area) => course.categories.some((category) => category.slug === area.slug))).slice(0,3);
  const sections = [["Objetivos de aprendizagem",course.objectives],["Público-alvo",course.target_audience],["Pré-requisitos",course.prerequisites],["Ferramentas utilizadas",course.tools],["Certificação",course.certificate_information]];
  return <><Subpage title={course.title} subtitle={course.short_description || undefined} trail={[["/cursos","Cursos"]]}/>
    <div className="wrap section two-cols course-detail"><div>
      {cover && <div className="detail-media"><CourseCover src={cover} sizes="(max-width: 780px) 100vw, 50vw"/></div>}
      <h2>Sobre o curso</h2><p>{course.full_description || course.short_description || "Consulte nossa equipe para saber mais sobre esta formação."}</p>
      {sections.map(([title,text]) => text && <section className="prose" key={title}><h3>{title}</h3><p>{text}</p></section>)}
      {course.modules.length > 0 && <section className="modules"><h3>Conteúdo programático</h3>{course.modules.map((module,index) => <details key={index} open={module.expanded}><summary>{module.title}</summary>{module.description && <p>{module.description}</p>}{module.lessons.map((lesson,i) => <p key={i}>{lesson.title}</p>)}</details>)}</section>}
      <div className="faq"><h3>Perguntas frequentes</h3><details><summary>Como confirmo as condições de matrícula?</summary><p>Fale com a equipe da Rede Educação pelo WhatsApp.</p></details></div>
    </div><aside className="panel"><h2>Informações do curso</h2>
      {course.categories.length > 0 && <p>{course.categories.map((area) => area.title).join(" · ")}</p>}
      {course.duration_minutes && <p>Carga horária de {duration(course.duration_minutes)}</p>}{course.lesson_count && <p>{course.lesson_count} aulas</p>}
      {course.version && <p>Versão {course.version}</p>}{course.language && <p>Idioma {course.language}</p>}{course.minimum_age !== null && <p>Idade mínima de {course.minimum_age} anos</p>}
      {course.requires_guardian && <p>A matrícula exige atendimento com o responsável.</p>}
      {course.price_cents !== null && <p><strong>{currency(course.promotional_price_cents ?? course.price_cents)}</strong></p>}
      <div className="actions"><Action href={whatsapp(settings.whatsapp,course.title)}>Quero me matricular/dúvidas!</Action></div>
    </aside></div>
    {related.length > 0 && <section className="wrap section"><h2>Cursos relacionados</h2><Cards courses={related}/></section>}
    {siteUrl && <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"Course",name:course.title,description:course.short_description || undefined,url:`${siteUrl}/cursos/${slug}`,provider:{"@type":"Organization",name:"Rede Educação",url:siteUrl}}).replace(/</g,"\\u003c")}}/>}
  </>;
}

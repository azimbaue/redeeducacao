import Link from "next/link";
import {notFound} from "next/navigation";
import {requireAdmin} from "@/lib/supabase";
import {getSettings} from "@/lib/catalog";
import {deleteLead,importCourses,saveArea,saveCommunity,saveCourse,saveEnrollment,saveLead,savePromotion,saveSettings,uploadMedia} from "../actions";

type Row = Record<string, unknown>;
const status: Record<string,string> = {new:"Novo",in_service:"Em atendimento",proposal:"Proposta enviada",enrolled:"Matrícula realizada",not_interested:"Sem interesse",waiting:"Aguardando retorno"};
const types: Record<string,string> = {review:"Em revisão",active:"Publicado",inactive:"Inativo"};
const text = (row:Row,key:string) => row[key] == null ? "" : String(row[key]);
const textInput = (row:Row,key:string,label:string,type="text",required=false) => <label key={key}>{label}<input name={key} type={type} required={required} defaultValue={text(row,key)}/></label>;
const areaInput = (row:Row,key:string,label:string) => <label key={key}>{label}<textarea name={key} rows={3} defaultValue={text(row,key)}/></label>;
const check = (key:string,label:string,selected=false) => <label className="check"><input type="checkbox" name={key} defaultChecked={selected}/>{label}</label>;
const submit = <button className="button button-primary">Salvar</button>;
const hidden = (row:Row) => <input type="hidden" name="id" value={text(row,"id")}/>;
const dbTextFields = [["short_description","Descrição resumida"],["full_description","Descrição completa"],["objectives","Objetivos"],["target_audience","Público-alvo"],["prerequisites","Pré-requisitos"],["tools","Ferramentas"],["certificate_information","Certificação"],["seo_description","Descrição SEO"]];
const dbNumbers = [["duration_minutes","Carga horária em minutos"],["lesson_count","Aulas"],["minimum_age","Idade mínima"],["price_cents","Preço em centavos"],["promotional_price_cents","Preço promocional em centavos"],["display_order","Ordem"]];
const settingsLabels:Record<string,string> = {whatsapp:"WhatsApp com DDI e DDD",whatsapp_display:"WhatsApp para exibição",facebook_url:"Facebook",instagram_url:"Instagram",portal_url:"Portal do aluno",checkout_url:"Endereço do checkout externo",payment_methods:"Meios de pagamento separados por vírgulas",legal_information:"Informações legais",privacy_text:"Política de privacidade",terms_text:"Termos de uso",logo_url:"Endereço da logomarca",hero_url:"Endereço do banner",institutional_text:"Texto institucional",seo_title:"Título SEO",seo_description:"Descrição SEO",ga_id:"ID do Google Analytics",gtm_id:"ID do Google Tag Manager",meta_id:"ID do Meta Pixel"};
const titles = {cursos:"Cursos",categorias:"Categorias",leads:"Leads",promocoes:"Promoções",configuracoes:"Configurações"};
function CourseEditor({row, areas}: {row:Row; areas:Row[]}) {
  const selected = (row.course_categories as {category_id:string}[] | undefined) ?? [];
  const curriculum = ((row.course_modules as Row[] | undefined) ?? []).sort((a,b) => Number(a.display_order)-Number(b.display_order)).map((item) => ({
    title:item.title,description:item.description ?? "",lessons:((item.course_lessons as Row[]) ?? []).sort((a,b) => Number(a.display_order)-Number(b.display_order)).map((lesson) => lesson.title),
  }));
  return <form className="form" action={saveCourse}>{hidden(row)}<div className="admin-grid">
    {textInput(row,"title","Nome","text",true)}{textInput(row,"slug","Endereço amigável")}{textInput(row,"image_url","Endereço da imagem")}
    {textInput(row,"version","Versão")}{textInput(row,"language","Idioma")}{textInput(row,"seo_title","Título SEO")}
    {dbNumbers.map(([key,label]) => textInput(row,key,label,"number"))}
    </div><div className="admin-grid">{dbTextFields.map(([key,label]) => areaInput(row,key,label))}</div>
    <fieldset><legend>Categorias</legend><div className="admin-grid">{areas.map((area) => <label key={text(area,"id")} className="check"><input type="checkbox" name="categories" value={text(area,"id")} defaultChecked={selected.some((item) => item.category_id === area.id)}/>{text(area,"title")}</label>)}</div></fieldset>
    <label>Módulos em JSON<textarea name="modules" rows={6} defaultValue={JSON.stringify(curriculum,null,2)} aria-describedby={row.id ? undefined : "formato-modulos"}/></label>
    {!row.id && <p id="formato-modulos">Cada módulo aceita title, description e lessons com uma lista dos títulos das aulas.</p>}
    <label>Status<select name="status" defaultValue={text(row,"status") || "review"}>{Object.entries(types).map(([key,label]) => <option key={key} value={key}>{label}</option>)}</select></label>
    {check("requires_guardian","Matrícula exige contato do responsável",Boolean(row.requires_guardian))}
    {check("is_featured","Exibir em destaque",Boolean(row.is_featured))}{check("approved","Confirmei os dados e a autorização para publicação")}{submit}
  </form>;
}
function AreaEditor({row}:{row:Row}) {
  return <form className="form" action={saveArea}>{hidden(row)}{textInput(row,"title","Nome","text",true)}{textInput(row,"slug","Endereço amigável")}{textInput(row,"display_order","Ordem","number")}{check("active","Visível no catálogo",row.active !== false)}{submit}</form>;
}
function LeadEditor({row, enrollment}: {row:Row; enrollment:Row}) {
  return <><p>Origem {text(row,"origin")} · {new Intl.DateTimeFormat("pt-BR",{timeZone:"America/Sao_Paulo",dateStyle:"medium",timeStyle:"short"}).format(new Date(text(row,"created_at")))}</p>
    {text(row,"course_id") && <p>Curso registrado sob a referência {text(row,"course_id")}</p>}
    <form className="form" action={saveLead}>{hidden(row)}<div className="admin-grid">{textInput(row,"name","Nome","text",true)}{textInput(row,"telephone","Telefone","tel",true)}{textInput(row,"email","E-mail","email")}{textInput(row,"owner","Responsável")}</div>
    {areaInput(row,"notes","Observações")}<label>Status<select name="status" defaultValue={text(row,"status")}>{Object.entries(status).map(([key,label]) => <option key={key} value={key}>{label}</option>)}</select></label>{submit}</form>
    <form className="form admin-actions" action={saveEnrollment}><input type="hidden" name="lead_id" value={text(row,"id")}/><label>Matrícula<select name="status" defaultValue={text(enrollment,"status") || "pending"}><option value="pending">Pendente</option><option value="complete">Confirmada</option><option value="cancelled">Cancelada</option></select></label><button className="button button-outline">Registrar matrícula</button></form></>;
}
function PromotionEditor({row,courses}:{row:Row;courses:Row[]}) {
  const item = row;
  return <form className="form" action={savePromotion}>{hidden(item)}{textInput(item,"title","Nome","text",true)}
    <label>Curso<select name="course_id" required defaultValue={text(item,"course_id")}><option value="">Selecione</option>{courses.map((course) => <option key={text(course,"id")} value={text(course,"id")}>{text(course,"title")}</option>)}</select></label>
    {textInput(item,"price_cents","Preço em centavos","number",true)}{textInput(item,"starts_at","Início em ISO 8601 com fuso")}{textInput(item,"ends_at","Fim em ISO 8601 com fuso")}{check("active","Promoção ativa",Boolean(item.active))}{submit}
  </form>;
}
function CommunityEditor({row,kind}:{row:Row;kind:"faqs"|"testimonials"}) {
  const faq = kind === "faqs";
  return <form className="form" action={saveCommunity}>{hidden(row)}<input type="hidden" name="kind" value={kind}/>
    {textInput({first:row[faq ? "question":"author"]},"first",faq ? "Pergunta":"Autor","text",true)}
    {areaInput({second:row[faq ? "answer":"quote"]},"second",faq ? "Resposta":"Depoimento")}
    {textInput(row,"display_order","Ordem","number")}{check("published","Publicar conteúdo verificado e autorizado",Boolean(row.published))}{submit}
  </form>;
}
export default async function Section({params,searchParams}:{params:Promise<{section:string}>;searchParams:Promise<{status?:string;detail?:string}>}) {
  const [{section},feedback,{db,role}] = await Promise.all([params,searchParams,requireAdmin()]);
  if (!Object.hasOwn(titles,section) || (role === "support" && section !== "leads") || (role === "editor" && section === "leads")) notFound();
  let content:React.ReactNode;
  if (section === "cursos") {
    const [courseList,areaList,sources,imports] = await Promise.all([
      db.from("courses").select("*,course_categories(category_id),course_modules(*,course_lessons(*))").order("title"),
      db.from("categories").select("id,title").order("display_order"),
      db.from("private_course_sources").select("course_id,source,external_code,payload,updated_at"),
      db.from("import_logs").select("id,report,created_at").order("created_at",{ascending:false}).limit(10),
    ]);
    const rows:Row[] = courseList.data ?? [];
    const areas:Row[] = areaList.data ?? [];
    content = <><div className="admin-actions"><Link className="button button-outline" href="/admin/exportar" prefetch={false} download>Exportar cursos (JSON)</Link></div>
      <div className="admin-list"><details><summary>Novo curso</summary><CourseEditor row={{}} areas={areas}/></details>
      <details><summary>Importar arquivo autorizado</summary><form className="form" action={importCourses}><label>Arquivo JSON<input type="file" name="catalog" accept=".json,application/json" required/></label><label className="check"><input type="checkbox" name="authorized" required/>Tenho autorização para usar esta exportação.</label><button className="button button-primary">Importar para revisão</button></form></details>
      <details><summary>Enviar imagem autorizada</summary><form className="form" action={uploadMedia}><label>Imagem<input type="file" name="file" accept="image/jpeg,image/png,image/webp,image/avif" required/></label><label>Descrição da imagem<input name="alt_text" maxLength={200}/></label><button className="button button-primary">Enviar imagem</button></form></details>
      {imports.data?.length ? <details><summary>Últimas importações</summary><div className="admin-list">{imports.data.map((entry) => <details key={entry.id}>
        <summary>{new Intl.DateTimeFormat("pt-BR",{timeZone:"America/Sao_Paulo",dateStyle:"medium",timeStyle:"short"}).format(new Date(entry.created_at))}</summary>
        <pre className="source-payload">{JSON.stringify(entry.report,null,2)}</pre>
      </details>)}</div></details> : null}
      {rows.map((row) => <details key={text(row,"id")}><summary>{text(row,"title")} · {types[text(row,"status")]}</summary><CourseEditor row={row} areas={areas}/>
      {sources.data?.filter((item) => item.course_id === row.id).map((item) => <details key={item.external_code}><summary>Registro interno da origem</summary><pre className="source-payload">{JSON.stringify(item,null,2)}</pre></details>)}</details>)}</div></>;
  } else if (section === "categorias") {
    const {data} = await db.from("categories").select("*").order("display_order");
    content = <div className="admin-list"><details><summary>Nova categoria</summary><AreaEditor row={{}}/></details>{data?.map((row) => <details key={row.id}><summary>{row.title}</summary><AreaEditor row={row}/></details>)}</div>;
  } else if (section === "leads") {
    const [leads,enrollments] = await Promise.all([db.from("leads").select("*").order("created_at",{ascending:false}),db.from("enrollments").select("lead_id,status").is("checkout_reference",null)]);
    content = <div className="admin-list">{!leads.data?.length && <p>Sem interessados registrados.</p>}{leads.data?.map((row) => <details key={row.id}><summary>{row.name} · {status[row.status]}</summary>
      <LeadEditor row={row} enrollment={enrollments.data?.find((entry) => entry.lead_id === row.id) ?? {}}/>
      {role === "owner" && <form className="form admin-actions" action={deleteLead}>{hidden(row)}{check("confirm","Confirmo a exclusão do registro e do consentimento vinculado")}<button className="button button-outline">Excluir interessado</button></form>}</details>)}</div>;
  } else if (section === "promocoes") {
    const [promotions,courses] = await Promise.all([db.from("promotions").select("*").order("title"),db.from("courses").select("id,title").order("title")]);
    content = <div className="admin-list"><details><summary>Nova promoção</summary><PromotionEditor row={{}} courses={courses.data ?? []}/></details>{promotions.data?.map((row) => <details key={row.id}><summary>{row.title}</summary><PromotionEditor row={row} courses={courses.data ?? []}/></details>)}</div>;
  } else {
    const [settings,faqs,testimonials] = await Promise.all([getSettings(),db.from("faqs").select("*").order("display_order"),db.from("testimonials").select("*").order("display_order")]);
    content = <div className="admin-list">{role === "owner" && <details><summary>Dados institucionais, pagamentos e rastreamento</summary><form className="form" action={saveSettings}>
      <div className="admin-grid">{Object.entries(settingsLabels).map(([key,label]) => ["privacy_text","terms_text","institutional_text","legal_information"].includes(key) ? areaInput(settings,key,label) : textInput(settings,key,label))}</div>{submit}</form></details>}
      {(["faqs","testimonials"] as const).map((kind) => <details key={kind}><summary>{kind === "faqs" ? "Perguntas frequentes" : "Depoimentos"}</summary><div className="admin-list">
      <details><summary>Novo registro</summary><CommunityEditor row={{}} kind={kind}/></details>
      {(kind === "faqs" ? faqs.data : testimonials.data)?.map((row) => <details key={row.id}><summary>{row.question ?? row.author}</summary><CommunityEditor row={row} kind={kind}/></details>)}</div></details>)}</div>;
  }
  return <section className="section"><Link className="text-link" href="/admin">Visão geral</Link><h2>{titles[section as keyof typeof titles]}</h2>
  {feedback.status && <p className="notice" role="status">{feedback.status === "ok" ? "Operação concluída." : "Não foi possível concluir a operação."} {feedback.detail}</p>}{content}</section>;
}

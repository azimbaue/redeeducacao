import { getSettings, internalMetricsConfigured } from "@/lib/catalog";
import { getAdmin } from "@/lib/supabase";
import { supabaseKey, supabaseUrl } from "@/lib/supabase-config";
import { signIn } from "./actions";
export default async function AdminHome({searchParams}:{searchParams:Promise<{login?:string}>}) {
  const admin = await getAdmin();
  if (!admin) return <section className="section prose"><h2>Acesso administrativo</h2>
    {supabaseUrl && supabaseKey ? <form action={signIn} className="form">
      <label>E-mail<input name="email" type="email" autoComplete="username" required/></label><label>Senha<input name="password" type="password" autoComplete="current-password" required/></label>
      {(await searchParams).login && <p role="alert" className="error">Confira as credenciais de acesso.</p>}<button className="button button-primary">Entrar</button>
    </form> : <p>Configure o Supabase para habilitar o acesso administrativo.</p>}</section>;
  const counts = [
    ...(admin.role !== "support" ? [
      ["Total de cursos",admin.db.from("courses").select("id",{count:"exact",head:true})],
      ...([["Ativos","active"],["Em revisão","review"],["Inativos","inactive"]].map(([label,status]) => [label,admin.db.from("courses").select("id",{count:"exact",head:true}).eq("status",status)])),
    ]:[]),
    ...(admin.role !== "editor" ? [
      ["Interessados",admin.db.from("leads").select("id",{count:"exact",head:true})],
      ["Matrículas registradas",admin.db.from("enrollments").select("id",{count:"exact",head:true}).eq("status","complete")],
    ]:[]),
  ] as [string, PromiseLike<{count:number|null;error:unknown}>][];
  const metricsEnabled = admin.role === "owner" && internalMetricsConfigured && Boolean((await getSettings()).privacy_text);
  const [results, measurement] = await Promise.all([Promise.all(counts.map(([,request]) => request)), metricsEnabled ? admin.db.rpc("metrics_summary") : null]);
  type Metric = {course_slug:string;count:number};
  const summary = measurement?.data as {whatsapp:number;views:Metric[];interests:Metric[]} | undefined;
  return <section className="section"><h2>Visão geral</h2><div className="admin-grid">{counts.map(([label],i) => <article className="panel" key={label}><h3>{label}</h3><p>{results[i].error ? "Indisponível" : results[i].count ?? "Indisponível"}</p></article>)}</div>
  {summary && <section className="section"><h2>Interações com consentimento</h2><p>Últimos 30 dias</p><div className="admin-grid">
    <article className="panel"><h3>Cliques no WhatsApp</h3><p>{summary.whatsapp}</p></article>
    {([["Cursos mais visualizados",summary.views],["Cursos com maior interesse",summary.interests]] as const).map(([label,rows]) => <article className="panel" key={label}><h3>{label}</h3>{rows.length ? <ul>{rows.map((row) => <li key={row.course_slug}>{row.course_slug} · {row.count}</li>)}</ul> : <p>Sem interações registradas.</p>}</article>)}
  </div></section>}{measurement?.error && <p>Indicadores de tráfego temporariamente indisponíveis.</p>}</section>;
}

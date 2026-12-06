import { getAdmin } from "@/lib/supabase";
export async function GET() {
  const admin = await getAdmin();
  if (!admin || admin.role === "support") return new Response(null,{status:403});
  const {data,error} = await admin.db.from("courses").select("*,course_categories(categories(slug)),course_modules(*,course_lessons(*))").order("title");
  if (error) return new Response(null,{status:503});
  return Response.json({courses:data},{headers:{"Content-Disposition":'attachment; filename="cursos-rede-educacao.json"',"Cache-Control":"private, no-store"}});
}

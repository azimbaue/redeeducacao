import { getCatalog, siteUrl } from "@/lib/catalog";
export default async function sitemap() {
  if (!siteUrl) return [];
  const catalog = await getCatalog();
  return ["", "/cursos", "/sobre", "/como-funciona", "/certificados", "/contato", "/matricula", "/politica-de-privacidade", "/termos-de-uso",
    ...catalog.courses.map((course) => `/cursos/${course.slug}`), ...catalog.categories.map((area) => `/categorias/${area.slug}`)].map((path) => ({url:`${siteUrl}${path}`}));
}

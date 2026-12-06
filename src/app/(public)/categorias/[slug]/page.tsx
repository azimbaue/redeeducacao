import { notFound } from "next/navigation";
import { Catalog } from "@/components/courses/catalog";
import { Subpage, pageMetadata } from "@/components/layout/subpage";
import { getCatalog } from "@/lib/catalog";
type Props = {params: Promise<{slug:string}>};
export async function generateMetadata({params}: Props) {
  const {slug} = await params;
  const area = (await getCatalog()).categories.find((category) => category.slug === slug);
  return area ? pageMetadata(area.title, `/categorias/${slug}`, `Cursos profissionalizantes na área de ${area.title}.`) : {};
}
export default async function Category({params}: Props) {
  const {slug} = await params;
  const catalog = await getCatalog();
  const area = catalog.categories.find((category) => category.slug === slug);
  if (!area) notFound();
  return <><Subpage title={area.title} trail={[["/cursos","Cursos"]]}/><section className="wrap section"><Catalog key={slug} {...catalog} initial={slug}/></section></>;
}

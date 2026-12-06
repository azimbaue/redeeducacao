import { Catalog } from "@/components/courses/catalog";
import { Subpage, pageMetadata } from "@/components/layout/subpage";
import { getCatalog } from "@/lib/catalog";
export const metadata = pageMetadata("Cursos profissionalizantes", "/cursos", "Explore áreas de formação e encontre seu próximo curso profissionalizante.");
export default async function Courses() {
  return <><Subpage title="Cursos profissionalizantes" subtitle="Encontre uma formação para desenvolver novas habilidades."/><section className="wrap section"><Catalog {...await getCatalog()}/></section></>;
}

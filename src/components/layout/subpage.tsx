import Link from "next/link";
import { siteUrl } from "@/lib/catalog";

export function Subpage({title, subtitle, trail = []}: {title: string; subtitle?: string; trail?: [string,string][]}) {
  return <section className="subhero"><div className="wrap">
    <nav aria-label="Caminho da página" className="breadcrumb"><Link href="/">Início</Link>{trail.map(([href, label]) => <span key={href}> / <Link href={href}>{label}</Link></span>)}<span aria-current="page"> / {title}</span></nav>
    <h1>{title}</h1>{subtitle && <p>{subtitle}</p>}
  </div></section>;
}
export function pageMetadata(title: string, path: string, description?: string) {
  const canonical = siteUrl ? `${siteUrl}${path}` : undefined;
  return { title, description, alternates: {canonical}, openGraph: {title, description, url:canonical, locale:"pt_BR"} };
}

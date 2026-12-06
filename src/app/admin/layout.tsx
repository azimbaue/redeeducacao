import Link from "next/link";
import { getAdmin } from "@/lib/supabase";
import { signOut } from "./actions";
export const metadata = { title:"Administração", robots:{index:false,follow:false} };
export default async function AdminLayout({children}:{children:React.ReactNode}) {
  const admin = await getAdmin();
  return <main className="wrap section"><Link className="text-link" href="/">Rede Educação</Link><h1>Administração</h1>{admin && <>
    <nav className="admin-nav" aria-label="Menu administrativo"><Link href="/admin">Visão geral</Link>
    {admin.role !== "support" && <><Link href="/admin/cursos">Cursos</Link><Link href="/admin/categorias">Categorias</Link><Link href="/admin/promocoes">Promoções</Link><Link href="/admin/configuracoes">Configurações</Link></>}
    {admin.role !== "editor" && <Link href="/admin/leads">Leads</Link>}</nav>
    <form action={signOut}><button className="button button-outline">Sair</button></form></>}{children}</main>;
}

"use client";
import Link from "next/link";
import Image from "next/image";
import { Menu, MessageCircle, UsersRound } from "lucide-react";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { Action } from "@/components/ui/button";

const links = [["/", "Início"], ["/cursos", "Cursos"], ["/sobre", "Sobre nós"], ["/como-funciona", "Como funciona"], ["/certificados", "Certificados"], ["/contato", "Contato"]];
export function Brand({ logo }: { logo: string }) {
  return <Link href="/" className="brand" aria-label="Rede Educação, início">
    {logo ? <Image src={logo} alt="Rede Educação" width={132} height={85} loading="eager" unoptimized={!logo.startsWith("/")} /> : <span>Rede<span> Educação</span></span>}
  </Link>;
}
export function Header({logo, whatsapp, display, facebook, portal}: {logo: string; whatsapp: string; display: string; facebook: string; portal: string}) {
  const path = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);
  const navigation = (label: string) => <nav aria-label={label}>
    {links.map(([url, text]) => <Link key={url} href={url} aria-current={path === url ? "page" : undefined} onClick={() => { if (menu.current) menu.current.open = false; }}>{text}</Link>)}
    {portal && <a href={portal}>Portal do aluno</a>}
  </nav>;
  return <header>
    <div className="topbar"><div className="wrap top-row"><span>Cursos profissionalizantes</span><div><a href={whatsapp}><MessageCircle size={15} /> {display}</a><Link className="top-support" href="/contato">Atendimento</Link><a href={facebook} aria-label="Facebook da Rede Educação"><UsersRound size={15}/></a></div></div></div>
    <div className="wrap main-nav"><Brand logo={logo} /><div className="desktop-nav">{navigation("Menu principal")}</div><Action href="/matricula" className="enroll-nav">Quero me matricular</Action>
    <details ref={menu} className="mobile-menu"><summary aria-label="Menu de navegação"><Menu /></summary><div>{navigation("Menu móvel")}<Action href="/matricula">Quero me matricular</Action></div></details></div>
  </header>;
}

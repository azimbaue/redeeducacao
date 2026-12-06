"use client";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export function track(event: string, detail: Record<string,string> = {}) {
  window.dispatchEvent(new CustomEvent("rede-analytics", { detail: { event, ...detail } }));
}
export function Analytics({ga, gtm, meta, internal}: {ga:string; gtm:string; meta:string; internal:boolean}) {
  const path = usePathname();
  const gaId = /^G-[A-Z0-9]+$/.test(ga) ? ga : "";
  const gtmId = /^GTM-[A-Z0-9]+$/.test(gtm) ? gtm : "";
  const pixel = /^\d+$/.test(meta) ? meta : "";
  const [choice, setChoice] = useState("");
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setChoice(localStorage.getItem("rede-consent-v1") || "pending"), 0);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (choice !== "allow") return;
    const windowAnalytics = window as typeof window & { dataLayer?: unknown[]; fbq?: (...args: unknown[]) => void };
    windowAnalytics.dataLayer ??= [];
    const send = (data: Record<string, string>) => {
      const { event, ...params } = data;
      windowAnalytics.dataLayer?.push(gaId && !gtmId ? ["event", event, params] : { event, ...params });
      windowAnalytics.fbq?.("trackCustom", event, params);
      if (internal && ["whatsapp_click","course_view","course_interest"].includes(event)) {
        const visitor = sessionStorage.getItem("rede-visit") || crypto.randomUUID();
        sessionStorage.setItem("rede-visit",visitor);
        void fetch("/api/metrics",{method:"POST",keepalive:true,headers:{"Content-Type":"application/json"},body:JSON.stringify({event,course:params.course,visitor})}).catch(() => {});
      }
    };
    const onEvent = (event: Event) => send((event as CustomEvent).detail);
    const click = (event: MouseEvent) => {
      const anchor = (event.target as Element | null)?.closest("a");
      const course = anchor?.dataset.course || /^\/cursos\/([a-z0-9-]+)$/.exec(path)?.[1] || "";
      if (anchor?.dataset.event) send({ event: anchor.dataset.event, course });
      if (anchor?.hostname === "wa.me") send({ event: "whatsapp_click", course });
    };
    const viewed = /^\/cursos\/([a-z0-9-]+)$/.exec(path)?.[1];
    if (viewed) send({event:"course_view",course:viewed});
    window.addEventListener("rede-analytics", onEvent);
    document.addEventListener("click", click);
    return () => { window.removeEventListener("rede-analytics", onEvent); document.removeEventListener("click", click); };
  }, [choice, gaId, gtmId, internal, path]);
  if (!gaId && !gtmId && !pixel && !internal) return null;
  const choose = (value: string) => {
    localStorage.setItem("rede-consent-v1", value);
    if (value === "deny") sessionStorage.removeItem("rede-visit");
    setChoice(value);
    setOpened(false);
    if (choice === "allow" && value === "deny") window.location.reload();
  };
  return <>
    <button className="privacy-trigger" onClick={() => setOpened(!opened)}>Preferências de cookies</button>
    {(choice === "pending" || opened) && <aside className="consent" aria-label="Preferências de cookies"><p>Permitir cookies de métricas e publicidade?</p><button className="button button-outline" onClick={() => choose("deny")}>Recusar</button>{" "}<button className="button button-primary" onClick={() => choose("allow")}>Permitir</button></aside>}
    {choice === "allow" && <>
      {gaId && !gtmId && <><Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}/><Script id="rede-ga">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`}</Script></>}
      {gtmId && <Script id="rede-gtm">{`window.dataLayer=window.dataLayer||[];dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});var s=document.createElement('script');s.src='https://www.googletagmanager.com/gtm.js?id=${gtmId}';document.head.appendChild(s);`}</Script>}
      {pixel && <Script id="rede-meta">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixel}');fbq('track','PageView');`}</Script>}
    </>}
  </>;
}


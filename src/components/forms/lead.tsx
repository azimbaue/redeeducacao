"use client";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { track } from "@/components/layout/analytics";
import { leadSchema } from "@/lib/lead";
type Fields = {name:string; telephone:string; email:string; consent:boolean; website:string};
export function LeadForm({course}: {course:string}) {
  const {register, handleSubmit, setError, reset, formState:{errors,isSubmitting}} = useForm<Fields>({defaultValues:{name:"",telephone:"",email:"",consent:false,website:""}});
  const [feedback,setFeedback] = useState<{ok:boolean; text:string}>();
  return <form className="form" onSubmit={handleSubmit(async (fields) => {
    setFeedback(undefined);
    const result = leadSchema.safeParse({...fields,course});
    if (!result.success) {
      for (const issue of result.error.issues) setError(issue.path[0] as keyof Fields,{message:issue.message});
      return;
    }
    try {
      const response = await fetch("/api/leads",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(result.data)});
      const body = await response.json();
      setFeedback({ok:response.ok,text:body.message});
      if (response.ok) { track("lead_submit"); reset(); }
    } catch { setFeedback({ok:false,text:"Conexão indisponível. Fale pelo WhatsApp."}); }
  })}>
    <label>Nome<input autoComplete="name" maxLength={100} required {...register("name")}/>{errors.name && <span className="error">{errors.name.message}</span>}</label>
    <label>Telefone<input type="tel" autoComplete="tel" maxLength={25} required {...register("telephone")}/>{errors.telephone && <span className="error">{errors.telephone.message}</span>}</label>
    <label>E-mail (opcional)<input type="email" autoComplete="email" maxLength={200} {...register("email")}/>{errors.email && <span className="error">{errors.email.message}</span>}</label>
    <div hidden><label>Site<input tabIndex={-1} autoComplete="off" {...register("website")}/></label></div>
    <label className="check"><input type="checkbox" required {...register("consent")}/> Autorizo o contato da Rede Educação sobre meu interesse.</label>
    {errors.consent && <p className="error">{errors.consent.message}</p>}
    <Link className="text-link" href="/politica-de-privacidade">Política de privacidade</Link>
    <button className="button button-primary" disabled={isSubmitting}>{isSubmitting ? "Enviando…" : "Enviar interesse"}</button>
    {feedback && <p role={feedback.ok ? "status" : "alert"} className={feedback.ok ? "success" : "error"}>{feedback.text}</p>}
  </form>;
}

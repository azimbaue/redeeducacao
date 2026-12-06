import {z} from "zod";
export const leadSchema = z.object({
  name: z.string().trim().min(2,"Informe seu nome").max(100),
  telephone: z.string().trim().max(25).transform((value) => value.replace(/\D/g,"")).pipe(z.string().regex(/^\d{10,13}$/,"Informe um número de telefone válido")),
  email: z.union([z.literal(""), z.email("Informe um e-mail válido").max(200)]),
  course: z.string().max(150).regex(/^[a-z0-9-]*$/),
  consent: z.literal(true,{error:"Autorize o contato para continuar"}),
  website: z.literal(""),
});

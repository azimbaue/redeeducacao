export const normalize = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
export const slugify = (value: string) => normalize(value).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export function httpsUrl(value: unknown): string {
  if (typeof value !== "string") return "";
  try { const url = new URL(value); return url.protocol === "https:" && !url.username && !url.password ? url.href : ""; }
  catch { return ""; }
}
export const assetUrl = (value: unknown) => typeof value === "string" && /^\/(?:images|brand)\/[a-zA-Z0-9._-]+$/.test(value) ? value : httpsUrl(value);
export const phone = (value: string) => value.replace(/\D/g, "");
export function whatsapp(number: string, course?: string) {
  const message = course
    ? `Olá, equipe Rede Educação! Tenho interesse no curso de ${course}. Gostaria de receber informações sobre valores, formas de pagamento e matrícula.`
    : "Olá! Vim pelo site da Rede Educação e gostaria de conhecer os cursos profissionalizantes disponíveis, valores e condições de matrícula.";
  return `https://wa.me/${phone(number)}?text=${encodeURIComponent(message)}`;
}
export const currency = (value: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value / 100);
export const duration = (minutes: number) => [Math.floor(minutes / 60) ? `${Math.floor(minutes / 60)} h` : "", minutes % 60 ? `${minutes % 60} min` : ""].filter(Boolean).join(" ");
export const categories = [
  "Administração e Gestão", "Informática e Tecnologia", "Saúde e Bem-estar", "Marketing Digital",
  "Inteligência Artificial", "Design Gráfico", "Programação e Desenvolvimento", "Segurança do Trabalho",
  "Computação Gráfica", "Idiomas", "Kids e Games", "Desenvolvimento Pessoal", "Comércio e Atendimento", "Logística e Serviços",
].map((title) => ({ slug: slugify(title), title }));
export type Category = (typeof categories)[number];
export type Course = {
  slug: string; title: string; short_description: string | null; full_description: string | null;
  duration_minutes: number | null; lesson_count: number | null; price_cents: number | null;
  promotional_price_cents: number | null; version: string | null; image_url: string | null;
  certificate_information: string | null; objectives: string | null; target_audience: string | null;
  prerequisites: string | null; tools: string | null; language: string | null; minimum_age: number | null;
  requires_guardian?: boolean; is_featured: boolean; display_order: number; seo_title: string | null; seo_description: string | null;
  categories: Category[]; modules: { title: string; description: string | null; expanded?: boolean; lessons: {title: string}[] }[];
};
export const about = "A Rede Educação nasceu com o propósito de ampliar o acesso à qualificação profissional, oferecendo oportunidades de aprendizagem para pessoas que desejam desenvolver novas habilidades, fortalecer seus conhecimentos e construir novas possibilidades de crescimento.\n\nBuscamos tornar a educação mais acessível, flexível e conectada às necessidades do mundo profissional.";
export const steps = ["Escolha seu curso", "Realize sua matrícula", "Acesse o portal do aluno", "Estude e conclua sua formação"];
export const faq = [
  ["Como funcionam os cursos?", "Na página de cada curso, você encontra a carga horária, o conteúdo e as informações de matrícula."],
  ["Como faço minha matrícula?", "Abra a página de matrícula e fale com a equipe da Rede Educação para receber orientação."],
  ["Posso estudar pelo celular?", "Confirme com a equipe quais dispositivos são compatíveis com o curso de seu interesse."],
  ["Quanto tempo dura cada curso?", "A carga horária varia por curso e é apresentada quando confirmada."],
  ["Os cursos oferecem certificados?", "Consulte as regras de certificação da formação escolhida."],
  ["Quais são as formas de pagamento?", "Consulte nossa equipe para confirmar valores e formas de pagamento disponíveis."],
  ["Como acesso o portal do aluno?", "A equipe orienta sobre o acesso ao portal durante a matrícula."],
  ["Como entro em contato com o suporte?", "Use o WhatsApp oficial da Rede Educação."],
  ["Existe idade mínima para realizar os cursos?", "As condições variam por formação. Consulte a equipe antes da matrícula."],
  ["Posso realizar mais de um curso?", "Consulte a equipe sobre disponibilidade e condições de matrícula."],
];

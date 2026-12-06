import type { Category } from "./shared";

const covers: Record<string, string> = {
  "administracao-e-gestao": "gestao",
  "comercio-e-atendimento": "gestao",
  "logistica-e-servicos": "gestao",
  "informatica-e-tecnologia": "tecnologia",
  "inteligencia-artificial": "tecnologia",
  "programacao-e-desenvolvimento": "tecnologia",
  "computacao-grafica": "tecnologia",
  "design-grafico": "tecnologia",
  "marketing-digital": "tecnologia",
  "saude-e-bem-estar": "saude",
};

export function courseCover(categories: Category[]) {
  const category = categories.find((item) => covers[item.slug]);
  return `/images/curso-${category ? covers[category.slug] : "geral"}.webp`;
}

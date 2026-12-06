import manifest from "../../scripts/import/portfolio-revisao.json";
import { categories, slugify, type Course } from "./shared";

const highlighted = ["Administrativo Informatizado", "Excel Fundamental", "Gestão de RH", "Departamento Pessoal", "Logística", "Atendente de Farmácia", "Cuidador de Idosos", "Marketing Digital", "Inteligência Artificial", "ChatGPT", "Canva + IA", "Operador de Caixa"];

export function getPreviewCourses(): Course[] {
  return manifest.records.map((record, index) => {
    const areas = record.categories.flatMap((slug) => categories.filter((area) => area.slug === slug));
    const order = highlighted.indexOf(record.title);
    return {
      slug: slugify(record.title), title: record.title, categories: areas, version: record.version,
      duration_minutes: record.duration_minutes, lesson_count: record.lesson_count,
      short_description: null,
      full_description: null,
      objectives: null,
      tools: null,
      language: null,
      target_audience: null, minimum_age: null, prerequisites: null,
      image_url: null, price_cents: null, promotional_price_cents: null, certificate_information: null,
      is_featured: order >= 0, display_order: order >= 0 ? order : highlighted.length + index,
      seo_title: null, seo_description: null, modules: [],
    };
  });
}

import { test, expect } from "@playwright/test";
import { normalize, slugify, whatsapp, assetUrl } from "../src/lib/shared";
import { normalizeImport } from "../src/lib/import-catalog";
import { leadSchema } from "../src/lib/lead";
import { filterCourses, filterDefaults, coursesPerPage } from "../src/lib/course-search";
import { withCourseContent } from "../src/lib/course-content";
import { type Course } from "../src/lib/shared";
test("normalização da busca, slugs e texto do WhatsApp", () => {
  expect(normalize("  INGLÊS  ")).toBe("ingles");
  expect(slugify("Saúde e Bem-estar")).toBe("saude-e-bem-estar");
  const link = new URL(whatsapp("(98) 98519-0410","Excel & IA"));
  expect(link.pathname).toBe("/98985190410");
  expect(link.searchParams.get("text")).toContain("Excel & IA");
  expect(assetUrl("//example.com/image.png")).toBe("");
  expect(assetUrl("javascript:alert(1)")).toBe("");
});
test("importação normaliza fatos, preserva versões e rejeita colisões", () => {
  const row = {external_code:" 31 ",title:"Formação Kids Fast",duration_hours:"7,5",lesson_count:5,categories:["kids-e-games","kids-e-games"]};
  const manifest = (records:unknown[]) => JSON.stringify({source:" Exportação ",records});
  expect(normalizeImport(manifest([row])).records[0]).toMatchObject({external_code:"31",duration_minutes:450,version:"Kids Fast",slug:"formacao-kids-fast",categories:["kids-e-games"]});
  expect(() => normalizeImport(manifest([row,{...row,title:"Outra formação"}]))).toThrow();
  expect(() => normalizeImport(manifest([{...row,duration_hours:"0"}]))).toThrow();
  expect(() => normalizeImport(manifest([row,{...row,external_code:"32",title:"Formacao Kids Fast"}]))).toThrow();
});
test("pesquisa, combinação de filtros, ordenação e tamanho da página", () => {
  const base = {short_description:null,full_description:null,lesson_count:5,promotional_price_cents:null,image_url:null,certificate_information:null,objectives:null,target_audience:null,prerequisites:null,tools:null,language:null,minimum_age:null,is_featured:false,seo_title:null,seo_description:null,modules:[]};
  const courses:Course[] = [
    {...base,slug:"v1",title:"Gestão de Projetos",categories:[{slug:"gestao",title:"Gestão"}],version:"V1",duration_minutes:2400,price_cents:20000,display_order:1},
    {...base,slug:"fast",title:"Gestão de Projetos Fast",categories:[{slug:"gestao",title:"Gestão"}],version:"Fast",duration_minutes:600,price_cents:10000,promotional_price_cents:5000,display_order:2},
    {...base,slug:"excel",title:"Excel",categories:[{slug:"informatica",title:"Informática"}],version:null,duration_minutes:null,price_cents:null,display_order:3},
  ];
  expect(filterCourses(courses,"GESTAO",filterDefaults).map((c) => c.slug)).toEqual(["v1","fast"]);
  expect(filterCourses(courses,"gestão",{...filterDefaults,category:"gestao",hours:"short",version:"Fast",price:"low"}).map((c) => c.slug)).toEqual(["fast"]);
  expect(filterCourses(courses,"",{...filterDefaults,sort:"duration"}).map((c) => c.slug)).toEqual(["fast","v1","excel"]);
  expect(filterCourses(courses,"",{...filterDefaults,sort:"alpha"}).map((c) => c.slug)).toEqual(["excel","v1","fast"]);
  expect(coursesPerPage).toBe(9);
});
test("formulário exige autorização e rejeita spam e número inválido", () => {
  const lead = {name:"Aluna Teste",telephone:"(98) 91234-5678",email:"",course:"excel",consent:true,website:""};
  expect(leadSchema.parse(lead).telephone).toBe("98912345678");
  expect(leadSchema.safeParse({...lead,consent:false}).success).toBe(false);
  expect(leadSchema.safeParse({...lead,website:"bot"}).success).toBe(false);
  expect(leadSchema.safeParse({...lead,telephone:"1"}).success).toBe(false);
});
test("dados do banco têm prioridade sobre o conteúdo estático de apoio", () => {
  const edited: Course = {
    slug: "administrativo-informatizado",
    title: "Administrativo Informatizado",
    short_description: "Descrição personalizada do painel.",
    full_description: null,
    duration_minutes: 1800,
    lesson_count: 20,
    price_cents: 29900,
    promotional_price_cents: null,
    version: "V5",
    image_url: "https://cdn.exemplo.com/capa-custom.webp",
    certificate_information: null,
    objectives: null,
    target_audience: null,
    prerequisites: null,
    tools: null,
    language: null,
    minimum_age: null,
    is_featured: true,
    display_order: 1,
    seo_title: null,
    seo_description: null,
    categories: [{ slug: "administracao-e-gestao", title: "Administração e Gestão" }],
    modules: [{ title: "Módulo personalizado", description: null, lessons: [{ title: "Aula 1" }] }],
  };
  const hydrated = withCourseContent(edited);
  expect(hydrated.short_description).toBe("Descrição personalizada do painel.");
  expect(hydrated.duration_minutes).toBe(1800);
  expect(hydrated.lesson_count).toBe(20);
  expect(hydrated.version).toBe("V5");
  expect(hydrated.image_url).toBe("https://cdn.exemplo.com/capa-custom.webp");
  expect(hydrated.modules).toEqual([{ title: "Módulo personalizado", description: null, lessons: [{ title: "Aula 1" }] }]);
  expect(hydrated.full_description).toContain("Windows 11");
  expect(hydrated.certificate_information).toBe("O curso oferece certificado.");
});

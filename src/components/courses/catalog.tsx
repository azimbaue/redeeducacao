"use client";
import Link from "next/link";
import { BookOpen, Clock3, Search, SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState } from "react";
import { coursesPerPage, filterCourses, filterDefaults } from "@/lib/course-search";
import { Action } from "@/components/ui/button";
import { track } from "@/components/layout/analytics";
import { assetUrl, currency, duration, normalize, type Category, type Course } from "@/lib/shared";
import { CourseCover } from "./cover";

export function Cards({ courses }: { courses: Course[] }) {
  return <div className="course-grid">{courses.map((course) => <article className="course-card" key={course.slug}>
    <div className="course-art"><CourseCover src={assetUrl(course.image_url)} sizes="(max-width: 650px) 100vw, (max-width: 1024px) 50vw, 33vw"/></div>
    <div className="course-body"><span className="course-category">{course.categories[0]?.title ?? "Qualificação profissional"}</span>
    <h3><Link href={`/cursos/${course.slug}`}>{course.title}</Link></h3>{course.short_description && <p>{course.short_description}</p>}
    <div className="course-meta">{course.duration_minutes && <span><Clock3 size={16}/> {duration(course.duration_minutes)}</span>}{course.lesson_count && <span><BookOpen size={16}/> {course.lesson_count} aulas</span>}</div>
    {course.price_cents !== null && <strong>{currency(course.promotional_price_cents ?? course.price_cents)}</strong>}
    <div className="course-actions"><Action variant="outline" href={`/cursos/${course.slug}`}>Saiba mais</Action><Link className="button button-primary" data-event="course_interest" data-course={course.slug} href={`/matricula?curso=${encodeURIComponent(course.slug)}`}>Tenho interesse</Link></div></div>
  </article>)}</div>;
}
export function Catalog({ courses, categories, initial = "", full = true, unavailable = false }: {
  courses: Course[]; categories: Category[]; initial?: string; full?: boolean; unavailable?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState({ ...filterDefaults, category: initial });
  const [limit, setLimit] = useState(coursesPerPage);
  const [expanded, setExpanded] = useState(full);
  const versions = [...new Set(courses.flatMap((course) => course.version || []))].sort();
  const search = normalize(query);
  const matching = useMemo(() => filterCourses(courses, search, filters), [courses, filters, search]);
  const change = (key: keyof typeof filterDefaults, value: string) => { setFilters({ ...filters, [key]: value }); setLimit(coursesPerPage); };
  return <>
    <form className="search-panel" onSubmit={(event) => { event.preventDefault(); if (search) track("course_search"); }}>
      <div className="search-row"><label className="search-input"><Search size={21}/><span className="sr-only">Pesquisar cursos</span><input placeholder="Pesquisar por nome ou área de interesse" value={query} onChange={(event) => { setQuery(event.target.value); setLimit(coursesPerPage); }} list="sugestoes-cursos"/>
      {query && <button type="button" aria-label="Limpar pesquisa" onClick={() => { setQuery(""); setLimit(coursesPerPage); }}><X size={18}/></button>}</label>
      <datalist id="sugestoes-cursos">{search.length > 1 && matching.slice(0, 8).map((course) => <option key={course.slug} value={course.title}/>)}</datalist>
      <button type="button" className="button button-outline filter-toggle" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}><SlidersHorizontal size={17}/> Filtros</button>
      <button type="submit" className="button button-primary">Buscar</button></div>
      {expanded && <div className="filters">
        <label>Categoria<select value={filters.category} onChange={(event) => change("category", event.target.value)}><option value="">Todas as categorias</option>{categories.map((area) => <option key={area.slug} value={area.slug}>{area.title}</option>)}</select></label>
        <label>Carga horária<select value={filters.hours} onChange={(event) => change("hours", event.target.value)}><option value="">Qualquer duração</option><option value="short">Até 20 h</option><option value="long">Acima de 20 h</option></select></label>
        {versions.length > 0 && <label>Versão<select value={filters.version} onChange={(event) => change("version", event.target.value)}><option value="">Todas</option>{versions.map((version) => <option key={version}>{version}</option>)}</select></label>}
        {courses.some((course) => course.price_cents !== null) && <label>Preço<select value={filters.price} onChange={(event) => change("price", event.target.value)}><option value="">Qualquer preço</option><option value="low">Até R$ 100</option><option value="high">Acima de R$ 100</option></select></label>}
        <label>Ordenação<select value={filters.sort} onChange={(event) => change("sort", event.target.value)}><option value="relevance">Relevância</option><option value="alpha">Nome de A a Z</option><option value="duration">Menor duração</option></select></label>
      </div>}
    </form>
    <p className="results" aria-live="polite">{matching.length} {matching.length === 1 ? "curso encontrado" : "cursos encontrados"}</p>
    {matching.length ? <Cards courses={matching.slice(0, limit)}/> : <div className="empty"><BookOpen size={28}/><h3>{unavailable ? "Catálogo temporariamente indisponível" : courses.length ? "Nenhum curso corresponde à busca" : "Consulte as turmas disponíveis"}</h3>
      {courses.length && !unavailable ? <button className="button button-outline" onClick={() => { setQuery(""); setFilters(filterDefaults); setLimit(coursesPerPage); }}>Limpar filtros</button> : <Action href="/contato" variant="outline">Fale com a Rede Educação</Action>}</div>}
    {limit < matching.length && <button className="button button-outline load-more" onClick={() => setLimit(limit + coursesPerPage)}>Carregar mais cursos</button>}
  </>;
}

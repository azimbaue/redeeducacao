import { normalize, type Course } from "./shared";
export const filterDefaults = { category: "", hours: "", version: "", price: "", sort: "relevance" };
export const coursesPerPage = 9;

export function filterCourses(courses: Course[], query: string, filters: typeof filterDefaults) {
  const search = normalize(query);
  return courses.filter((course) => {
    const price = course.promotional_price_cents ?? course.price_cents;
    const minutes = course.duration_minutes;
    return (!search || normalize([course.title, course.short_description, ...course.categories.map((category) => category.title)].join(" ")).includes(search)) &&
      (!filters.category || course.categories.some((category) => category.slug === filters.category)) &&
      (!filters.hours || (minutes !== null && (filters.hours === "short" ? minutes <= 1200 : minutes > 1200))) &&
      (!filters.version || filters.version === course.version) &&
      (!filters.price || (price !== null && (filters.price === "low" ? price <= 10000 : price > 10000)));
  }).sort((a, b) => {
    if (filters.sort === "alpha") return a.title.localeCompare(b.title, "pt-BR");
    if (filters.sort === "duration") return (a.duration_minutes ?? Infinity) - (b.duration_minutes ?? Infinity) || a.title.localeCompare(b.title, "pt-BR");
    return Number(normalize(b.title).startsWith(search)) - Number(normalize(a.title).startsWith(search)) || a.display_order - b.display_order;
  });
}

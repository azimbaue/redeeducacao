import { z } from "zod";
import { normalize, slugify } from "./shared";
const number = (maximum:number) => z.number().int().positive().max(maximum).nullish();
const record = z.object({
  external_code:z.string().trim().min(1).max(100),
  title:z.string().trim().min(2).max(150),
  duration_minutes:number(100000),
  duration_hours:z.union([z.number(),z.string().trim().regex(/^\d+(?:[,.]\d+)?$/)]).nullish(),
  lesson_count:number(10000),
  version:z.string().trim().max(80).nullish(),
  categories:z.array(z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)).max(20).default([]),
  source_updated_at:z.iso.date().nullish(),
});
const manifest = z.object({source:z.string().trim().min(2).max(100), records:z.array(record).min(1).max(1000)});
export function normalizeImport(text:string) {
  const data = manifest.parse(JSON.parse(text));
  const codes = new Set<string>();
  const slugs = new Set<string>();
  const records = data.records.map(({duration_hours,version,...row}) => {
    const slug = slugify(row.title);
    const code = normalize(row.external_code);
    if (!slug || codes.has(code) || slugs.has(slug)) throw new Error("Há códigos ou endereços de curso duplicados no arquivo.");
    codes.add(code); slugs.add(slug);
    const minutes = row.duration_minutes ?? (duration_hours == null ? null : Math.round(Number(String(duration_hours).replace(",","."))*60));
    if (minutes !== null && (minutes < 1 || minutes > 100000)) throw new Error("Carga horária fora do intervalo aceito.");
    return { ...row, external_code:code, slug, duration_minutes:minutes, lesson_count:row.lesson_count ?? null, source_updated_at:row.source_updated_at ?? null,
      version:version || row.title.match(/\b(?:V\d+|Fast|Lite|Kids)(?:\s+(?:V\d+|Fast|Lite|Kids))*$/i)?.[0] || null,
      categories:[...new Set(row.categories)].sort(),
    };
  });
  return {source:normalize(data.source),records};
}

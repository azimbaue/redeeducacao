import { readFile, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";

function parseCsv(text, delimiter) {
  const lines = [];
  const field = new RegExp(`(?:"((?:[^"]|"")*)"|([^"\\r\\n${delimiter}]*))(${delimiter}|\\r?\\n|$)`, "y");
  let row = [];
  while (field.lastIndex < text.length) {
    const match = field.exec(text);
    if (!match) throw new Error(`CSV inválido no registro ${lines.length + 1}.`);
    row.push(match[1]?.replaceAll('""','"') ?? match[2]);
    if (match[3] !== delimiter) {
      if (row.some((value) => value.trim())) lines.push(row);
      row = [];
    }
    if (!match[3]) break;
  }
  if (row.length) lines.push([...row,""]);
  return lines;
}

function count(value, pattern, label, n) {
  if (!value?.trim()) return null;
  const match = pattern.exec(value.trim());
  if (!match) throw new Error(`Valor inválido no campo ${label}, registro ${n}.`);
  return match[1];
}

const {positionals, values} = parseArgs({allowPositionals:true,options:{
  delimiter:{type:"string",default:";"},
  codigo:{type:"string",default:"#"},
  titulo:{type:"string",default:"Curso"},
  aulas:{type:"string",default:"Aulas"},
  horas:{type:"string",default:"Carga Horária"},
  categorias:{type:"string",default:"Categorias comerciais"},
}});
const [input,output,source] = positionals;
if (!input || !output || !source || positionals.length !== 3 || ![",",";","\t"].includes(values.delimiter)) {
  throw new Error("Uso: node scripts/import/converter-catalogo.mjs entrada.csv destino.json identificador [--delimiter ';']");
}
const [headers, ...rows] = parseCsv((await readFile(input,"utf8")).replace(/^\uFEFF/,""),values.delimiter);
if (!headers || !rows.length) throw new Error("O CSV não contém registros.");
const columns = headers.map((header) => header.trim());
const indices = Object.fromEntries(["codigo","titulo","aulas","horas","categorias"].map((field) => [field,columns.indexOf(values[field])]));
if (indices.codigo < 0 || indices.titulo < 0) throw new Error("Confira os cabeçalhos de código e título.");
const records = [];
let pending = 0;
for (const [index,row] of rows.entries()) {
  const n = index + 1;
  if (row.length !== columns.length) throw new Error(`Quantidade de colunas incorreta no registro ${n}.`);
  const external_code = row[indices.codigo]?.trim();
  const title = row[indices.titulo]?.trim();
  if (!external_code || !title) {
    console.warn(`Registro ${n} separado para revisão por falta de código ou título.`);
    pending++;
    continue;
  }
  const lessons = count(row[indices.aulas],/^(\d+)(?:\s+aulas?)?$/i,"aulas",n);
  records.push({external_code,title,lesson_count:lessons ? Number(lessons) : null,
    duration_hours:count(row[indices.horas],/^(\d+(?:[.,]\d+)?)(?:\s+(?:h|horas?))?$/i,"horas",n),
    categories:(row[indices.categorias] ?? "").split(",").map((category) => category.trim()).filter(Boolean)});
}
if (!records.length || records.length > 1000) throw new Error("O painel aceita de 1 a 1000 registros por arquivo.");
await writeFile(output,JSON.stringify({source,records},null,2) + "\n",{encoding:"utf8",flag:"wx"});
console.log(`${records.length} registro(s) preparados de ${rows.length}. ${pending} separado(s) para revisão.`);

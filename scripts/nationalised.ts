import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
const root = "https://tamildigitallibrary.in/nationalisedbooks/";
const folder = process.argv[2];
async function load(path: string) {
  if (folder) return readFile(join(folder, path.split("/").pop()!), "utf8");
  const r = await fetch(root + path, { signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw Error(path + " " + r.status);
  return r.text();
}
const index = await load("years-list");
const years = [
  ...index.matchAll(
    /year-title font-inter">(\d{4})<\/h3>\s*<p[^>]*>.*?<span class="font-inter">(\d+)<\/span>/g,
  ),
];
if (years.length < 26) throw Error("Check year index");
const authors: { id: number; year: number; name: string }[] = [];
for (const [, year, count] of years) {
  const page = await load("year-authors/" + year);
  const rows = [
    ...page.matchAll(
      /<h3 [^>]*>([^<]+)<\/h3>\s*<div [^>]*>\s*<a href="https:\/\/tamildigitallibrary\.in\/nationalisedbooks\/author-detail\/(\d+)"/g,
    ),
  ];
  if (rows.length !== Number(count))
    throw Error([year, count, rows.length].join(" "));
  for (const [, name, id] of rows)
    authors.push({
      year: Number(year),
      name: name.trim().normalize("NFC"),
      id: Number(id),
    });
}
if (new Set(authors.map((a) => a.id)).size !== authors.length)
  throw Error("Duplicate ID");
console.log(years.length, authors.length);
await writeFile(
  "public/data/v1/nationalised.json",
  JSON.stringify(
    {
      source: root + "years-list",
      accessed: new Date().toISOString().slice(0, 10),
      authors,
    },
    null,
    2,
  ) + "\n",
);

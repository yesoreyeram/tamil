import { readFile, writeFile } from "node:fs/promises";
import { source } from "../src/lib/schema";
import { extract, digest } from "./parse";
const html = process.argv[2]
  ? await readFile(process.argv[2], "utf8")
  : await fetch(source, {
      redirect: "error",
      signal: AbortSignal.timeout(30000),
    }).then((r) => {
      if (!r.ok) throw Error(r.statusText);
      return r.text();
    });
const { rows, rejected } = extract(html);
if (
  rows.length < 1200 ||
  rows.filter((r) => !r.read.length && !r.pdf.length).length > 5
)
  throw Error("Coverage regression, inspect import");
const meta = {
  source,
  accessed: new Date().toISOString().split("T")[0],
  sha256: digest(html),
  records: rows.length,
  read: rows.filter((r) => r.read.length).length,
  pdf: rows.filter((r) => r.pdf.length).length,
  rejected,
};
console.log(meta);
await writeFile(
  "public/data/v1/works.json",
  "[\n" + rows.map((r) => JSON.stringify(r)).join(",\n") + "\n]\n",
);
await writeFile(
  "public/data/v1/source.json",
  JSON.stringify(meta, null, 2) + "\n",
);

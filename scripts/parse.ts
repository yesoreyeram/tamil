import { createHash } from "node:crypto";
import { parse, type DefaultTreeAdapterMap } from "parse5";
import { catalogue, formats } from "../src/lib/schema";
type Node = DefaultTreeAdapterMap["node"];
function find(node: Node, name: string): Node[] {
  if (node.nodeName === name) return [node];
  return "childNodes" in node
    ? node.childNodes.flatMap((c) => find(c, name))
    : [];
}
function attribute(node: Node, name: string) {
  return "attrs" in node
    ? node.attrs.find((a) => a.name === name)?.value
    : undefined;
}
function label(node: Node) {
  return find(node, "#text")
    .map((n) => ("value" in n ? n.value : ""))
    .join("")
    .normalize("NFC")
    .replace(/\s+/gu, " ")
    .trim();
}
export const digest = (s: string) =>
  createHash("sha256").update(s).digest("hex");
export function extract(html: string) {
  const table = find(parse(html), "table").find(
    (t) => attribute(t, "id") === "sortabletable",
  );
  if (!table) throw Error("Missing Project Madurai catalogue");
  const rejected: string[] = [];
  function links(cell: Node, kind: keyof typeof formats) {
    const base = "/pm_etexts/" + (kind === "pdf" ? "pdf" : "utf8") + "/";
    const paths = find(cell, "a").flatMap((a) => {
      const url = attribute(a, "href")?.trim() ?? "";
      if (url.startsWith(base) && formats[kind].test(url.slice(base.length)))
        return [url.slice(base.length)];
      rejected.push(url || label(a));
      return [];
    });
    return [...new Set(paths)];
  }
  const rows = find(table, "tr")
    .filter((r) => !find(r, "th").length)
    .map((r) => {
      const cells = find(r, "td");
      if (cells.length !== 6) throw Error("Source column count changed");
      const [no, title, author, genre] = cells.map(label);
      const id = "pm-" + digest([no, title, author].join("|")).slice(0, 12);
      return {
        id,
        no,
        title,
        author,
        genre,
        pdf: links(cells[4], "pdf"),
        read: links(cells[5], "read"),
      };
    });
  return { rows: catalogue.parse(rows), rejected };
}
